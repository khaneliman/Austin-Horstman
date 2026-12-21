# Homelab deployment controls

Repository controls cannot protect Unraid shares if the live container mounts them. Verify each running container after every template change.

## Security boundary

- WebApp serves static files over HTTP on container port `8080`.
- WebApi is an optional template demo, disabled by default. When enabled, Production Compose gives it no host port.
- Neither service needs host files, Docker control sockets, devices, or elevated privileges.
- A reverse proxy must provide public TLS. The containers do not terminate TLS.

## Compose deployment

Start the frontend with the secure defaults:

```bash
docker compose up --build --detach
```

Opt in to the demo API only when needed:

```bash
docker compose --profile demo up --build --detach
```

It stays on the internal network with no host API port. The portfolio does not need it.

The WebApp binds to `127.0.0.1:8080` by default. Set a different trusted bind address only when the reverse proxy requires it:

```bash
WEBAPP_BIND_ADDRESS=192.0.2.10 WEBAPP_PORT=8080 docker compose up --build --detach
```

If the host port binds to `0.0.0.0`, restrict it with the host firewall. Do not forward that port from the router.

Use the explicit development file for local development:

```bash
docker compose -f docker-compose.development.yml up --build
```

`docker-compose.production.yml` includes `docker-compose.yml` for compatibility so production settings stay in one file.

## Unraid template

The Unraid template is outside this repository. Apply these settings in the live template:

| Control | Required setting |
| --- | --- |
| Image | Use `ghcr.io/khaneliman/austin-horstman-webapp@sha256:<digest>`. Avoid `latest`. |
| User | Keep the image user. WebApp uses `nginx` UID `101`. WebApi uses UID `1654`. |
| Network | Use a custom bridge network. Do not use host networking. |
| WebApp port | Connect the reverse proxy to container port `8080`. Do not expose it directly to the internet. |
| WebApi port | Publish no host port. Keep WebApi on an internal network. |
| Volumes | Configure no host volume mappings. |
| Privileged mode | Disable it. |
| Devices | Configure no device mappings. |
| Capabilities | Drop all Linux capabilities. |
| Root filesystem | Make it read-only. Mount only `/tmp` as a temporary filesystem. |
| Privilege escalation | Set `no-new-privileges`. |
| Resources | Limit WebApp to 128 MiB, 64 processes, and 0.5 CPU. |
| TLS | Terminate HTTPS at the reverse proxy. Redirect HTTP to HTTPS there. |

Never mount `/mnt/user`, `/mnt/cache`, `/boot`, or `/var/run/docker.sock` into either container. If a future feature needs storage, mount one narrow directory read-only.

Use these WebApp extra parameters when the Unraid fields do not expose equivalent controls:

```text
--read-only --cap-drop=ALL --security-opt=no-new-privileges --pids-limit=64 --memory=128m --cpus=0.5 --tmpfs /tmp:rw,noexec,nosuid,size=16m
```

For the optional WebApi demo, use `--pids-limit=128 --memory=256m --cpus=0.5`. Keep the other controls unchanged. The container exposes `/health` and supports `dotnet WebApi.dll --healthcheck` for read-only health probes without `curl` or `wget`.

## WebApp deployment channels

- **Dev** follows successful pushes to `main`. Angular checks run on every push so even a release at a documentation commit has an image. The Docker workflow publishes `tested-<full commit>` only after checking the image revision, `/health`, and `/projects`.
- **Production** follows the [latest published stable GitHub release](https://docs.github.com/en/rest/releases/releases#get-the-latest-release). Publish the release at a tested `main` commit. The workflow [copies the manifest](https://docs.docker.com/reference/cli/docker/buildx/imagetools/create/) to the version tag without rebuilding. Drafts, prereleases, and manual builds do not deploy.

Every 15 minutes the host updater checks each running service. It pins the manifest digest in Compose, never a moving tag such as `latest`. Production requires the release tag and the tested commit to resolve to the same digest. An older release cannot roll production back. Missing images or failed checks leave the current pin in place; a failed rollout restores the previous image for that service.

To verify a release, set `VERSION` to its tag and `COMMIT_SHA` to its full commit ID. Both commands must report the same digest:

```bash
image=ghcr.io/khaneliman/austin-horstman-webapp
docker buildx imagetools inspect "$image:tested-$COMMIT_SHA" --format '{{.Manifest.Digest}}'
docker buildx imagetools inspect "$image:$VERSION" --format '{{.Manifest.Digest}}'
```

## Live verification

Run these checks after deployment:

```bash
webapp_container=austin-horstman-webapp

docker inspect --format 'User={{.Config.User}} Privileged={{.HostConfig.Privileged}} ReadOnly={{.HostConfig.ReadonlyRootfs}} CapDrop={{json .HostConfig.CapDrop}} SecurityOpt={{json .HostConfig.SecurityOpt}}' "$webapp_container"
docker inspect --format '{{json .Mounts}}' "$webapp_container"
docker port "$webapp_container"
docker exec "$webapp_container" id

curl --fail --silent --show-error https://austinhorstman.khaneliman.com/health
```

Expected results:

- The WebApp mount list is empty.
- `Privileged` is `false`.
- `ReadOnly` is `true`.
- WebApp runs as UID `101`.
- The public health request returns `healthy`.

If you enabled the demo, also check its mounts and ports:

```bash
webapi_container=austin-horstman-webapi
docker inspect --format '{{json .Mounts}}' "$webapi_container"
docker port "$webapi_container"
```

Its mount list must be empty and it must publish no host port.

Container isolation does not replace backups. Keep versioned backups of personal shares outside the Unraid server.

## Unverified controls

Repository tests cannot inspect the live Unraid template, reverse proxy, firewall, router, NAS ACLs, or running image digest. Export the template and container inspection output for a live deployment review.
