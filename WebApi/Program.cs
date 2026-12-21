using System.Collections.Immutable;
using System.Security.Cryptography;

if (args.Contains("--healthcheck"))
{
    return await RunHealthCheckAsync().ConfigureAwait(false);
}

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddOpenApi();
builder.Services.AddProblemDetails();
builder.Services.AddHealthChecks();
builder.Services.AddSingleton(TimeProvider.System);

var app = builder.Build();

app.UseExceptionHandler();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.MapHealthChecks("/health");

app.MapGet("/WeatherForecast", (TimeProvider timeProvider) =>
{
    DateOnly today = DateOnly.FromDateTime(timeProvider.GetLocalNow().DateTime);
    WeatherForecast[] forecast =
    [
        .. Enumerable.Range(1, 5).Select(index =>
            new WeatherForecast(
                today.AddDays(index),
                RandomNumberGenerator.GetInt32(-20, 55),
                WeatherForecast.Summaries[RandomNumberGenerator.GetInt32(WeatherForecast.Summaries.Length)])),
    ];
    return TypedResults.Ok(forecast);
})
.WithName("GetWeatherForecast");

await app.RunAsync().ConfigureAwait(false);
return 0;

static async Task<int> RunHealthCheckAsync()
{
    try
    {
        string port = Environment.GetEnvironmentVariable("ASPNETCORE_HTTP_PORTS")
            ?.Split(';', StringSplitOptions.RemoveEmptyEntries)
            .FirstOrDefault() ?? "8080";
        using HttpClient client = new() { Timeout = TimeSpan.FromSeconds(3) };
        using HttpResponseMessage response = await client
            .GetAsync(new Uri($"http://127.0.0.1:{port}/health"))
            .ConfigureAwait(false);
        return response.IsSuccessStatusCode ? 0 : 1;
    }
    catch (HttpRequestException)
    {
        return 1;
    }
    catch (TaskCanceledException)
    {
        return 1;
    }
}

internal sealed record WeatherForecast(DateOnly Date, int TemperatureC, string? Summary)
{
    internal static readonly ImmutableArray<string> Summaries =
    [
        "Freezing", "Bracing", "Chilly", "Cool", "Mild",
        "Warm", "Balmy", "Hot", "Sweltering", "Scorching",
    ];

    public int TemperatureF => 32 + (int)(TemperatureC / 0.5556);
}

public partial class Program;
