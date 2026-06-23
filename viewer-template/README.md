# vblueprint docs viewer

A minimal [Fumadocs](https://fumadocs.dev) + Next.js (App Router) site that renders
your project's Markdown docs as a browsable, searchable site — including Mermaid
diagrams.

## What this is

This folder is the `vblueprint` viewer template. The `vblueprint-view` skill copies it into
your repo at **`docs/.viewer/`** and runs it. It is **auto-copied** and is **gitignored
by the host repo** — you do not commit it, and you do not edit it by hand. Re-running
the skill refreshes it.

It does **not** copy your docs. It reads them **in place** from the sibling folders one
level up:

- `../system` — architecture, data-model, decisions, wireframes
- `../requests` — per-request `spec.md` / `design.md` / `plan.md` / `review.md` / `qa.md`

Everything is mounted under the `/docs` route.

## Run it (one command)

From inside `docs/.viewer/`:

```bash
npm install && npm run dev
```

Then open <http://localhost:3000> (it redirects to `/docs`).

- `npm install` also runs `fumadocs-mdx` (via `postinstall`) to generate the content map.
- First run downloads dependencies, so it is the slow one; subsequent `npm run dev` is fast.

For a production build instead: `npm run build && npm run start`.

## How it works

- **`source.config.ts`** declares two Fumadocs MDX collections whose `dir` points at the
  sibling folders `['../system', '../requests']`. fumadocs-mdx scans those paths in place
  and emits a `.source/` map. No content is duplicated.
- **`lib/source.ts`** combines both collections with `createMDXSource(...)` and feeds them
  to Fumadocs' `loader()` under `baseUrl: '/docs'`.
- **Mermaid**: a tiny remark plugin (`lib/remark-mermaid.mjs`) rewrites ` ```mermaid `
  fenced code blocks into a `<Mermaid />` element; the client component
  (`components/mermaid.tsx`) renders it with the `mermaid` library and follows the light/
  dark theme.
- **Frontmatter**: YAML frontmatter is parsed by Fumadocs (title/description drive the
  page), so it never leaks into the rendered body.

## Pinned versions (important)

The Fumadocs packages are **pinned to exact versions** on purpose:

| package        | version  |
| -------------- | -------- |
| next           | 15.5.4   |
| react/react-dom| 19.1.0   |
| fumadocs-core  | 15.6.12  |
| fumadocs-ui    | 15.6.12  |
| fumadocs-mdx   | 11.10.1  |

`fumadocs-core`/`fumadocs-ui` are pinned to `15.6.12` (not `^`) because the content
source API changed in `15.8.x` in a way that is incompatible with `fumadocs-mdx@11.x`.
Do not bump these without testing — keep the trio in sync.
