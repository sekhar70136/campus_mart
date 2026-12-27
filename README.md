# Campus Mart

Campus Mart is a student marketplace built with React, Vite, Express, Socket.IO and MongoDB. Students can list items, search their own campus or all campuses, save favourites, message sellers, mark items sold and leave reviews.

## Local development

Use Node 24 and MongoDB 8. From the repository root run:

```sh
npm run setup
cp -n server/.env.example server/.env
```

Generate a random signing key with `openssl rand -hex 32` and set it as `JWT_SECRET` in the local server environment. Keep the key private. Set `MONGO_URI` to your own database. The example uses localhost. If you need a local MongoDB instance, Docker can run one:

```sh
docker run -d --name campus-db -p 127.0.0.1:27017:27017 -v campus-data:/data/db mongo:8.0
```

Run `npm run api` in one terminal and `npm run dev` in another. Open http://localhost:5173. Vite forwards API requests, uploads and sockets to port 5000. Leave VITE_API_URL and VITE_SERVER_URL unset for this layout. Existing clones should remove obsolete frontend overrides from their local environment.

## Checks

- `npm run lint` checks React code.
- `npm run build` produces the static client in client/dist.
- `npm test` starts a test API on port 5189, uses a unique disposable database on local MongoDB port 27017 and removes that database afterward. It checks account persistence across restart and a sale between two students.
- `GET /api/health` should return HTTP 200 and UP. Startup waits for MongoDB. A lost connection returns 503 once detected.

## Deploy on Render

[Deploy Campus Mart](https://render.com/deploy?repo=https://github.com/sekhar70136/campus_mart)

Sign in, connect the repository and supply a fresh Atlas connection string as MONGO_URI in Render. The Blueprint selects a free Docker service in Singapore and generates JWT_SECRET. Render supplies RENDER_EXTERNAL_URL. Allow the service’s outbound IP ranges in Atlas and retry the deploy if it started before network access was ready. Check /api/health on the assigned URL.

Free service storage is temporary. Use this setup for demonstrations. Before accepting real listings, configure persistent storage for uploads and set up email as described below.

## Deploy one service

Build from the repository root with Docker BuildKit. The container runs as a non-root user and serves the client, API, uploads and WebSocket endpoint together. Alternatively, run the setup and build commands above, set NODE_ENV to production and run `npm start`.

```sh
docker build -t campus-mart .
docker run -d --name campus-mart --env-file /secure/path/campus.env \
  -p 127.0.0.1:5000:5000 -v campus-uploads:/app/server/uploads campus-mart
```

Set the following in your hosting provider or a private env file outside the repository.

| Variable | Purpose |
| --- | --- |
| MONGO_URI | Persistent MongoDB database reachable by the app. Localhost inside Docker refers to the container. |
| JWT_SECRET | Stable random signing key of at least 32 characters. |
| CLIENT_URL | Public HTTPS origin. For multiple origins use CLIENT_URLS as a comma-separated list with the primary origin first. |
| PORT | Defaults to 5000. |
| SMTP_URL and MAIL_FROM | Authenticated SMTP connection URL and verified sender for recovery email. Without these, recovery returns a configuration error. |

Terminate HTTPS at the host or reverse proxy, forward WebSocket upgrades for /socket.io and allow up to five 5 MiB images per listing. Production cookies require HTTPS. Use a persistent writable uploads volume and back it up alongside MongoDB. Run one app instance with this filesystem and socket setup. Scaling to multiple instances requires shared file storage and a Socket.IO adapter.

Before a public launch, rotate secrets previously committed to Git, configure request limits at the proxy, test email delivery and restore a backup in staging. Reviews apply to sold items and do not prove who completed the purchase.

If Docker runs behind a TLS-inspecting proxy, use its trusted CA bundle at build time. For example, on this cloud machine:

```sh
docker build --secret id=ca,src=/etc/ssl/certs/ca-certificates.crt -t campus-mart .
```
