using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;
using Xunit;

namespace WebApi.Tests;

public sealed class EndpointsTests : IClassFixture<EndpointsTests.ProductionApiFactory>
{
    private readonly ProductionApiFactory _productionFactory;

    public EndpointsTests(ProductionApiFactory productionFactory)
    {
        _productionFactory = productionFactory;
    }

    [Fact]
    public async Task WeatherForecastReturnsFiveDatedForecastsWithValidValues()
    {
        using HttpClient client = _productionFactory.CreateClient();

        using HttpResponseMessage response = await client.GetAsync(new Uri("/WeatherForecast", UriKind.Relative));

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal("application/json", response.Content.Headers.ContentType?.MediaType);

        WeatherForecast[]? forecasts = await response.Content.ReadFromJsonAsync<WeatherForecast[]>();
        Assert.NotNull(forecasts);
        Assert.Equal(5, forecasts.Length);

        DateOnly baseDate = new(2026, 12, 20);
        for (int index = 0; index < forecasts.Length; index++)
        {
            WeatherForecast forecast = forecasts[index];
            Assert.Equal(baseDate.AddDays(index + 1), forecast.Date);
            Assert.InRange(forecast.TemperatureC, -20, 54);
            Assert.Equal(32 + (int)(forecast.TemperatureC / 0.5556), forecast.TemperatureF);
            Assert.NotNull(forecast.Summary);
            Assert.Contains(forecast.Summary, WeatherForecast.Summaries);
        }
    }

    [Fact]
    public async Task HealthReturnsHealthy()
    {
        using HttpClient client = _productionFactory.CreateClient();

        using HttpResponseMessage response = await client.GetAsync(new Uri("/health", UriKind.Relative));

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        string body = await response.Content.ReadAsStringAsync();
        Assert.Equal("Healthy", body);
    }

    [Theory]
    [InlineData("/openapi/v1.json")]
    [InlineData("/swagger/index.html")]
    [InlineData("/swagger/v1/swagger.json")]
    public async Task ProductionDoesNotExposeOpenApiOrSwagger(string path)
    {
        using HttpClient client = _productionFactory.CreateClient();

        using HttpResponseMessage response = await client.GetAsync(new Uri(path, UriKind.Relative));

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    [Fact]
    public async Task DevelopmentExposesOpenApiDocument()
    {
        await using WebApplicationFactory<Program> factory = _productionFactory.WithWebHostBuilder(builder =>
            builder.UseEnvironment("Development"));
        using HttpClient client = factory.CreateClient();

        using HttpResponseMessage response = await client.GetAsync(new Uri("/openapi/v1.json", UriKind.Relative));

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal("application/json", response.Content.Headers.ContentType?.MediaType);

        using JsonDocument document = JsonDocument.Parse(await response.Content.ReadAsStringAsync());
        JsonElement paths = document.RootElement.GetProperty("paths");
        Assert.True(paths.TryGetProperty("/WeatherForecast", out JsonElement weatherPath));
        Assert.Equal("GetWeatherForecast", weatherPath.GetProperty("get").GetProperty("operationId").GetString());
    }

    public sealed class ProductionApiFactory : WebApplicationFactory<Program>
    {
        private static readonly DateTimeOffset FixedUtcNow = new(2026, 12, 20, 12, 0, 0, TimeSpan.Zero);

        protected override void ConfigureWebHost(IWebHostBuilder builder)
        {
            builder.UseEnvironment("Production");
            builder.ConfigureServices(services =>
            {
                services.RemoveAll<TimeProvider>();
                services.AddSingleton<TimeProvider>(new FixedTimeProvider(FixedUtcNow));
            });
        }
    }

    private sealed class FixedTimeProvider(DateTimeOffset utcNow) : TimeProvider
    {
        public override DateTimeOffset GetUtcNow() => utcNow;

        public override TimeZoneInfo LocalTimeZone => TimeZoneInfo.Utc;
    }
}
