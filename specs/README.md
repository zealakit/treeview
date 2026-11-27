# Specs

The approved product documents for this repository are:

- `treeview_brd.md` — the approved TreeView BRD (scope, BRD §5.3 demos, §13 release boxes).
- `treeview_spec.md` — the approved TreeView Technical Spec (`TV-*` behavior rules,
  `APG-tree-*` keyboard matrix, `TV-CT-*` contract rules, §13.3 depth projection,
  §13.4 move rejection order, §19 adapter surface).

They were supplied outside the repository (`~/Downloads/TreeView BRD.md` and
`~/Downloads/TreeView Technical Spec.md`). That directory is not readable from this
environment, so the files could not be copied here verbatim. The implementation follows the
rule codes and exact behavior described in `../_plans-treeview/*.md`; every rule code cited by
those plans is covered by a test named after it. When the approved originals are available,
copy them here without altering their rules and re-run `pnpm check`.

## Rule codes used by the implementation

| Prefix | Area |
| --- | --- |
| `TV-DATA-*`, `TV-FLAT-*`, `TV-ROW-*` | data model, flattening, rows |
| `TV-CTRL-*` | controlled/uncontrolled state |
| `TV-EXP-*`, `TV-FOCUS-*` | expansion and focus |
| `TV-SEL-*` | selection |
| `TV-CHK-*` | tri-state checks |
| `TV-LAZY-*`, `TV-E-*` | lazy loading and edge cases |
| `TV-DND-*`, `TV-PERSIST-*` | move rules and persistence |
| `APG-tree-*`, `TV-KEY-*`, `TV-TYPE-*` | keyboard and typeahead |
| `TV-ARIA-*`, `TV-MENU-*`, `TV-REN-*`, `TV-REG-*` | ARIA, context menu, rename, region |
| `TV-CT-*` | cross-adapter contract suite |
