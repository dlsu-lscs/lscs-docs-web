# lscs-docs-web

The website for LSCS Docs, the tech division's documentation. The pages come from [`lscs-docs-api`](../lscs-docs-api), which decides who can open what. No pages are stored here.

It uses the same stack as `lscs-tech-dashboard`: Next.js, TypeScript, Tailwind CSS, shadcn/ui, and TanStack Query.

## Run it

You need Node.js 26. Set up and start `lscs-docs-api` first.

```bash
npm ci
git config core.hooksPath .githooks   # quick checks before each commit
npm run dev          # http://localhost:3000
```

To sign in without Google, run `npm run dev:session` in `lscs-docs-api`, open http://localhost:3998, and choose who to be.

If the API isn't at `http://127.0.0.1:4100`, set `API_URL`, both when building and when running.

## Check your changes

```bash
npm run check        # format, lint, types, tests, and build
```

The browser tests run on made-up data, separate from what you work with. Run `npx cypress install` once first, then use three terminals:

```bash
npm run sample       # in lscs-docs-api
npm run sample       # here. Builds the site and runs it on port 3100
npm run test:e2e     # here
```

To check that the real pages fit every screen, run `npm run test:layout` while the site is running on port 3000.

## Deploy

The `Dockerfile` builds the standalone server. Set `API_URL` to the API's address inside the server's network, both as a build argument and when it runs. The full steps are in [`lscs-docs-api/docs/deploy-dokploy.md`](https://github.com/dlsu-lscs/lscs-docs-api/blob/dev/docs/deploy-dokploy.md).

## Where things are

| Path | What's there |
|---|---|
| `src/proxy.ts` | Sends signed-out people to the sign-in page |
| `src/lib/api.ts` | Reads from the API as the person viewing the page |
| `src/features/docs` | How a page and its diagrams are shown |
| `src/features/projects` | The Projects page |
| `src/features/search` | Search |
| `src/components/ui` | shadcn/ui components, copied from the dashboard |

Mermaid is pinned to 12.4.1. Version 13.0.0 drew two-line labels on top of each other.

## License

[Apache 2.0](LICENSE). The pages in `lscs-docs-content` are not covered: they stay private to LSCS.
