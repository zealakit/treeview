# Changelog

All notable changes to this project are documented here. Every package shares one version;
`@zealakit/treeview` is the public, framework-independent core shared across all four adapters.

## 1.0.0-beta.3

### Fixed

- **Performance & traversal:** Eliminated the `rowSnapshot` DFS bottleneck, replaced recursive tree traversal with iterative traversal, fixed keyboard outdent and `expandSiblings`, and hardened controlled prop invariants.

### Changed

- **Engine peer updated to `@zealakit/ui-engine@^1.0.0-beta.2`** across all 5 packages (`core`, `vanilla`, `react`, `vue`, `svelte`).
- **DevDependency upgrades:** upgraded `@types/node` (`^26.6.11`), `oxlint` (`1.96.0`), `oxfmt` (`0.81.0`), `@types/react` (`^19.3.3`), `@sveltejs/package` (`^3.0.3`), `svelte` (`^5.60.2`), `svelte-check` (`^4.7.9`), `@vue/server-renderer` (`^3.5.47`), and `vue` (`^3.5.47`), and exposed `customElements` in `packages/svelte/tests/setup.ts` for Svelte `5.60.2`.

## 1.0.0-beta.2

### Added

- Pointer drag-and-drop over `@zealakit/ui-engine/drag` with opt-in floating GPU-composited drag preview (`dragPreview`) and smooth transitions across all 5 example apps.
- Horizontal orientation, Vietnamese-aware filtering (`hide` / `highlight`), RTL direction (`ltr` / `rtl` / `auto`), animated collapse, and row virtualization.
- Runnable showcases under `examples/{vanilla,react,vue,svelte,nextjs}` and trilingual adapter READMEs (`README.md`, `README_VI.md`, `README_CN.md`).
- Local dependency monitor (`monitor/`).

### Fixed

- Resolve collapse animation timing, auto-scroll handling, and virtualized row focus restoration.
