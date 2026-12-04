---
name: treeview
description: >-
  Use when implementing, reviewing or debugging anything in the TreeView monorepo: the
  framework-free core, the vanilla/React/Vue/Svelte adapters, ARIA and keyboard behavior, lazy
  loading, tri-state checkboxes, move rules, persistence, packaging and verification.
---

# TreeView architecture skill

## Package map

| Package | Path | Notes |
| --- | --- | --- |
| `@zealakit/treeview` | `packages/core` | Public peer dependency. Model, flattening, selection, checks, lazy loading, move rules, persistence, keyboard mapping, interaction layer, ARIA. |
| `@zealakit/treeview-vanilla` | `packages/vanilla` | Programmatic `createTree(root, options)`; keyed DOM; no declarative scanner (Q-SPEC-6). |
| `@zealakit/treeview-react` | `packages/react` | `useTree` + wrapper parts; `useSyncExternalStore`; `useId`. |
| `@zealakit/treeview-vue` | `packages/vue` | `useTree` + `defineComponent`/`h()` parts. No `.vue` SFCs. |
| `@zealakit/treeview-svelte` | `packages/svelte` | Svelte 5 runes; `.svelte` parts; `svelte-package`. |

Each adapter declares `@zealakit/treeview` and `@zealakit/ui-engine` as `peerDependencies`
(and `@zealakit/treeview` as a workspace `devDependency` for local builds and tests).

## Engine usage map

Import only from the verified subpaths (`_plans-treeview/00-ui-engine-ref.md`):

| Need | Engine API |
| --- | --- |
| Roving tabindex | `createRovingFocus` (`@zealakit/ui-engine/keyboard`, index mode) |
| Typeahead incl. Vietnamese folding | `createTypeahead` (`/keyboard`, index mode) |
| IME composition guard | `isImeComposing`, `createCompositionGuard` (`/keyboard`) |
| Rename layer / Escape ownership | `createLayer` (`@zealakit/ui-engine`) |
| Context menu, long press | `onContextMenu`, `createLongPress`, `isPrimaryPointer` (`/pointer`) |
| Announcements | `announce` (never create a live region) |
| Client-only IDs | `createId` (adapters use framework `useId`/`$props.id()` for SSR) |
| Modality | `getModality`, `subscribeModality` |
| F6 region | `createRegion`, `getOwningRegion` (engine root — hidden from public types) |
| Focus helpers | `focusElement`, `getFocusableElements`, `isFocusable` |

Do **not** write a second roving-focus, typeahead, Vietnamese folder, live region or layer stack.

## Feature surface

Implemented: flat/nested data, incremental flatten, expand/collapse, lazy loading with
abort/retry, selection (none/single/multiple), tri-state checks (`all`/`leaves`/`parents`), pure
move validation, optimistic pointer/keyboard DnD with revert, snapshot/restore, APG keyboard,
typeahead, programmatic vanilla, React/Vue/Svelte wrappers, shared contract suite, inline rename,
context-menu event, opt-in F6 region, Fenwick virtualization (`SizeIndex`, `aria-activedescendant`),
RTL (`dir="auto"`/`"rtl"`), filtering (`hide`/`highlight`, diacritic folding), expand/collapse
animation (`waitForExit`), examples.

## Invariants

- `model/`, `store/`, `selection/`, `check/`, `keyboard/`, `dnd/`, `persist/`, `a11y/` and
  `create-tree-controller.ts` are DOM-free; engine types are `import type` only there.
- Flat visible-row list is the source of truth; incremental splices must equal a full DFS
  recompute (property-tested).
- Row DOM id: `${treeId}-n-${key with "s"/"n" prefix and hex escapes}`; `1` and `"1"` differ.
- Leaves never get `aria-expanded`; `aria-selected` is absent when `selectionMode: "none"` or
  `checkable`; `role="group"` carries no `aria-label`.
- `TreeController` state is controlled/uncontrolled per field; controlled fields change only
  after `sync(props)` delivers the value.
- A failed `onMove` reverts exactly to the previous state and announces `moveRejected`.
- `restore()` treats input as hostile: no prototype keys, bounded ids, validated shape.

## Verification

Run each command separately and record its exit code:

`pnpm build`, `pnpm typecheck`, `pnpm test`, `pnpm test:step-1b`,
`pnpm lint`, `pnpm format:check`, `pnpm check:engine-usage`, `pnpm check:dom-private`,
`pnpm check:html-sinks`, `pnpm check:internal-leak`, `pnpm check:file-names`,
`pnpm check:size-regression`, `pnpm check:isolation`, `pnpm check:local-engine`,
`pnpm test:scripts`, `pnpm readme:check`.

Examples build with `pnpm --filter @zealakit/treeview-<framework>-example build`. Browser work
uses ui-engine's Playwright install (no network install).
