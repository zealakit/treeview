# Changelog

> Per `D23` / `D18`, the maintainer owns all version numbers and publication dates. No version is set and nothing here is published until release.

## Unreleased

### Added

- Pointer drag-and-drop over `@zealakit/ui-engine/drag` with opt-in floating GPU-composited drag preview (`dragPreview`) and smooth transitions across all 5 example apps.
- Horizontal orientation, Vietnamese-aware filtering (`hide` / `highlight`), RTL direction (`ltr` / `rtl` / `auto`), animated collapse, and row virtualization.
- Runnable showcases under `examples/{vanilla,react,vue,svelte,nextjs}` and trilingual adapter READMEs (`README.md`, `README_VI.md`, `README_CN.md`).
- Local dependency monitor (`monitor/`).

### Fixed

- Resolve collapse animation timing, auto-scroll handling, and virtualized row focus restoration.
