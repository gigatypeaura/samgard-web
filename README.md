# Samgard

The hub site for Samgard, the umbrella company behind the projects at [www.samgard.com](https://www.samgard.com).

Pages are static HTML. A small Node server serves the build and listens on `$PORT`.

## Requirements

Node.js 20 or newer.

## Commands

```bash
npm install
npm run build
PORT=4321 npm start
```

`npm start` runs `node server.js`. That is the production command. It serves `dist/` and answers `GET /healthz` with `ok`.

Open http://127.0.0.1:4321/

`npm run dev` is the Astro dev server for local writing. Use `npm start` after a build when you want the same process Railway runs.

## Check

After a build:

```bash
npm run check
```

This starts the server, requests every sitemap URL, parses the JSON-LD, checks internal links, and scans the built files for contact and privacy problems.

## Railway

`railway.toml` builds with `npm run build`, starts with `npm start`, and sets the health check to `/healthz`. Railway sets `$PORT`. The process listens on `0.0.0.0`.

This repository does not change DNS.

## Edit the project list

See [CONTRIBUTING.md](CONTRIBUTING.md). `data/projects.json` drives the project pages, the index, the ventures directory, the sitemap, the JSON-LD, and the project sections of the llms files.
