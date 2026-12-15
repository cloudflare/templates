# gRPC Container

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/cloudflare/templates/tree/main/grpc-container-template)

> [!NOTE]
> This template isn't listed in the Cloudflare dashboard for now.

![gRPC logo](./preview.png)

<!-- dash-content-start -->

Run a bidirectional streaming gRPC service inside a Cloudflare Container and
proxy its raw bytes through a Worker and Durable Object.

This template combines:

- A Worker `connect()` handler for inbound TCP streams.
- A Durable Object `connect()` handler that owns the Container instance.
- The low-level Container TCP port API for reaching the gRPC server.

The Worker does not parse or terminate gRPC. It streams bytes in both directions,
leaving HTTP/2 and gRPC handling to the service inside the Container.

<!-- dash-content-end -->

Outside of this repository, create a new project from the template with
[C3](https://developers.cloudflare.com/pages/get-started/c3/) (`create-cloudflare`):

```sh
npm create cloudflare@latest -- --template=cloudflare/templates/grpc-container-template
```

## Architecture

```text
gRPC client
    │
    │ raw TCP
    ▼
Worker.connect()
    │
    │ GRPC_CONTAINER.getByName(...).connect()
    ▼
GrpcContainer.connect()
    │
    │ ctx.container.getTcpPort(50051).connect()
    ▼
gRPC server in the Container
```

The gRPC listener uses port `8788` during local development.

## Prerequisites

- Node.js 20.16 or newer
- Docker running locally
- Access to Cloudflare Containers for deployment
- A Cloudflare zone on a Pro or Business plan for inbound TCP access

## Getting Started

Install dependencies:

```sh
npm install
```

Start the Worker, Durable Object, and Container:

```sh
npm run dev
```

Wrangler listens for local gRPC traffic at `127.0.0.1:8788`.

In another terminal, run the included streaming client:

```sh
npm run grpc:client
```

The client receives a greeting, sends a sequence of byte payloads, receives an
echo for each payload, half-closes its request stream, and receives a final
goodbye.

## Testing

Run the Worker unit tests:

```sh
npm test
```

Run the complete local tunnel smoke test:

```sh
npm run test:e2e
```

The end-to-end test starts Wrangler, connects the included gRPC client to port
`8788`, and verifies traffic traverses the Worker, Durable Object, and Container.
Docker must be running.

## Deploying

Deploy the Worker and Container:

```sh
npm run deploy
```

Inbound TCP is available for Workers attached to a Cloudflare zone on a Pro or
Business plan. The public hostname and port for the raw TCP listener depend on
the inbound TCP configuration for your zone. The Worker's normal HTTP URL
returns only a plain-text status response for live-demo and health checks; it
does not serve a browser UI.

## Caveats

The included client uses an unencrypted connection for local testing. Use a
TLS-enabled endpoint and configure the client with TLS credentials before
sending traffic over an untrusted network.

## Project Structure

- `src/index.ts` implements the raw TCP Worker and Durable Object handlers plus
  the plain-text HTTP status response.
- `container/server.js` implements the bidirectional gRPC service.
- `container/client.js` is a small test client.
- `proto/bytes.proto` defines the streaming service.
- `scripts/smoke-test.mjs` verifies the complete local data path.

## Learn More

- [Cloudflare Containers](https://developers.cloudflare.com/containers/)
- [Durable Object Container API](https://developers.cloudflare.com/durable-objects/api/container/)
- [Workers TCP sockets](https://developers.cloudflare.com/workers/runtime-apis/tcp-sockets/)
- [Workers protocol support](https://developers.cloudflare.com/workers/reference/protocols/)

## Toolchain

This starter uses [Vite+](https://viteplus.dev). Use Node.js 22.18 or later in
Node.js 22, Node.js 24.11 or later in Node.js 24, or Node.js 26 or later. Install
the dependencies with `npm install`. A global `vp` installation is optional.

- `npm run check:toolchain` checks formatting and runs the
  [Cloudflare Workers lint rules](https://github.com/cloudflare/oxlint-config#vite).
- `npm run format` formats the project.
- `npm run check` runs formatting, lint rules, and the project's other checks.

Use the documented development, build, and deployment scripts for this starter.
Framework commands and resource setup remain part of those scripts. Keep the
Vite alias and Vitest override aligned with the installed Vite+ release.
