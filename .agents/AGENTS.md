# Agent instructions (TreeView)

This repo is a **pnpm monorepo** of headless tree-view primitives for React, Vue, Svelte and
vanilla JavaScript. Shared, framework-free rules live in the public `packages/core`
(`@zealakit/treeview`, `"private": false`), declared as a peer dependency by each adapter.

This file is the root agent guidance. `.agents/` is the single source of truth for
repository-specific AI instructions: `AGENTS.md`, `CLAUDE.md` and `.cursor/` are symlinks into
it — never duplicate instruction content outside `.agents/`.

## Always follow

- **Architecture:** [.agents/skills/treeview/SKILL.md](skills/treeview/SKILL.md) — layout,
  package boundaries, engine usage, keyboard and ARIA conventions
- **README skill:** [.agents/skills/readme-system/SKILL.md](skills/readme-system/SKILL.md)
  (load it before touching any README)
- **Rules:** [.agents/rules/](rules/)
- **Binding plans:** `../_plans-treeview/00-rules.md` and `../_plans-treeview/00-ui-engine-ref.md`

## Quick map

| Area | Path |
| --- | --- |
| Shared core | `packages/core/` (`@zealakit/treeview`) |
| React package | `packages/react/` (`@zealakit/treeview-react`) |
| Vue package | `packages/vue/` (`@zealakit/treeview-vue`) |
| Svelte package | `packages/svelte/` (`@zealakit/treeview-svelte`) |
| Vanilla package | `packages/vanilla/` (`@zealakit/treeview-vanilla`) |
| Examples | `examples/{react,vue,svelte,vanilla,nextjs}/` |
| Specs (approved) | `docs/specs/` |
| Docs | `README.md` (symlinked at `README.md`), `docs/overview/`, `docs/packages/`, and per-package `packages/*/README.md` npm cards |
| User-facing integration skills | `skills/treeview-*.md` |
| Agent skills | `.agents/skills/{treeview,readme-system}/SKILL.md` |
| Publish script | `scripts/npm-publish.ts` |
| Packaging helper | `scripts/pack-packages.mjs` |
| README structure check | `scripts/check-readmes.mjs` |
| NFR scaffold tests | `tests/step-1b/` |
| Shared adapter contract | `tests/contract/tree-contract.ts` |

## Commands

```bash
pnpm install --offline
pnpm build            # build core, then every adapter (tsc; svelte-package for Svelte)
pnpm test             # Node test runner + happy-dom; builds each package first
pnpm test:step-1b     # SSR import + prototype-pollution NFR scaffolds
pnpm typecheck        # source + tests type check
pnpm lint             # oxlint
pnpm lint:fix         # oxlint --fix
pnpm format           # oxfmt (write)
pnpm format:check     # oxfmt --check (CI)
pnpm check            # full gate: build, guards, typecheck, tests, lint, format
pnpm check:engine-usage  # engine peer/range and duplicate-functional rules
pnpm check:dom-private   # no private dom/ path in a published surface
pnpm check:html-sinks    # zero HTML-string sinks (G5)
pnpm check:internal-leak # no /internal type in a public .d.ts (G6)
pnpm check:file-names    # kebab-case code files (G8)
pnpm check:isolation     # no other component named (X36)
pnpm check:local-engine  # publish-time only: link:/file: must be switched first
pnpm check:size-regression # gzip size within budget (X31)
pnpm size:baseline       # rewrite size-baseline.json deliberately
pnpm pack:packages       # pack five tarballs into artifacts/ (no publish)
pnpm readme:check        # README structure and absolute links
pnpm release:check       # full checks + tarballs (no publish)
```

## Hard boundaries

- **Engine peer & local link (X23):** every package keeps the exact
  `"@zealakit/ui-engine": "^1.0.0-beta.2"` peer. The F6
  region now comes from the engine root (`createRegion`, D30); `/internal` is never imported and
  must never appear in a public type.
- **Package independence (X36):** adapters never import each other. The one shared package is
  the public `packages/core` (`@zealakit/treeview`), declared as a peer dependency by every adapter. Never name `overlay`, `disclosure`,
  `omniselect`, `notice`, `pattern-input`, `chrono`, `datagrid` or `quill`.
- **Headless:** no colors, icons or layout opinions. Structural `data-*` hooks only.
- **Vanilla is programmatic only** (`createTree(root, options)`); no declarative DOM scanner
  (Q-SPEC-6).
- **Engine APIs:** use only the exports in `../_plans-treeview/00-ui-engine-ref.md`. `/drag`,
  `createDragSession`, `createActiveDescendant` and `/clipboard` do **not** exist.
- **SSR safety:** never touch `window`, `document`, `navigator` or `matchMedia` at module init
  or during React/Vue/Svelte render. Guard DOM work behind lifecycle effects.
- **No HTML sinks (G5):** no `innerHTML`, `dangerouslySetInnerHTML`, `v-html`, `{@html}`,
  `eval`, `new Function`, `style.cssText` or `setAttribute("style", ...)`.
- **TypeScript (NQ5, X30):** `type` aliases, `import type`, strict flags, ESM with explicit
  `.js` specifiers, kebab-case files, zero `any`, zero `!`, zero `@ts-ignore` without a reason.
- **Vue has no `.vue` SFCs:** `defineComponent` + `h()` in `.ts`.
- **Build:** `tsc` for React/Vue/Vanilla, `svelte-package` for Svelte. No bundler. ESM only.
- **Tests:** Node test runner + happy-dom against `dist`; every rule ships a test named after
  its spec code (`TV-*`, `APG-tree-*`, `TV-CT-*`).
- **Package surface:** never export speculative or unimplemented APIs.
- **Docs:** product documentation lives in `README.md`, `docs/overview/`, `docs/packages/` (9 locales), and per-package `packages/*/README.md` npm cards. `examples/` are runnable integration references.

## Definition of done

`pnpm check` exits `0`, every example builds, and `pnpm pack:packages` produces five clean
tarballs with no `devDependencies`, `link:`, or `workspace:` references. Update this
file and the [skill](skills/treeview/SKILL.md) when boundaries, commands or workflows change.
