<script lang="ts">
  import {
    Tree,
    TreeEmpty,
    TreeItem,
    TreeItemCheckbox,
    TreeItemDragHandle,
    TreeItemLabel,
    TreeItemRenameError,
    TreeItemRenameInput,
    TreeItemToggle,
    TreeItems,
  } from "@zealakit/treeview-svelte";
  import type {
    TreeController,
    TreeKey,
    TreeRow,
  } from "@zealakit/treeview-svelte";

  type Node = {
    readonly id: string;
    readonly name: string;
    readonly children?: readonly Node[];
    readonly lazy?: boolean;
  };

  type ContextMenuInfo = {
    readonly id: TreeKey;
    readonly clientX: number;
    readonly clientY: number;
  };

  const docs: readonly Node[] = [
    {
      id: "reports",
      name: "Reports",
      children: [
        { id: "bao-cao", name: "Báo cáo" },
        { id: "huong-dan", name: "Hướng dẫn" },
        { id: "archive", name: "Archive" },
      ],
    },
    {
      id: "guides",
      name: "Guides",
      children: [
        { id: "intro", name: "Introduction" },
        { id: "api", name: "API reference" },
      ],
    },
    { id: "changelog", name: "Changelog" },
  ];

  const architecture: readonly Node[] = [
    {
      id: "platform",
      name: "Zealakit Platform",
      children: [
        {
          id: "engine",
          name: "Core Engine",
          children: [
            { id: "focus", name: "Focus" },
            { id: "layers", name: "Layers" },
          ],
        },
        {
          id: "components",
          name: "Components",
          children: [
            { id: "treeview", name: "TreeView" },
            { id: "other", name: "Other primitives" },
          ],
        },
        { id: "tooling", name: "Tooling" },
      ],
    },
  ];

  const initialFolders: readonly Node[] = [
    {
      id: "src",
      name: "src",
      children: [
        { id: "components", name: "components" },
        { id: "index", name: "index.ts" },
      ],
    },
    {
      id: "cloud",
      name: "Cloud Drives",
      lazy: true,
    },
    { id: "readme", name: "README.md" },
  ];

  const interactiveItems: readonly Node[] = [
    {
      id: "team",
      name: "Team",
      children: [
        { id: "design", name: "Design" },
        { id: "engineering", name: "Engineering" },
      ],
    },
    { id: "shared", name: "Shared" },
  ];

  let docsQuery = $state("");
  let docsController: TreeController<Node> | null = null;

  let folderItems = $state<readonly Node[]>(initialFolders);
  let folderStatus = $state("Ready");
  let menu = $state<{
    readonly x: number;
    readonly y: number;
    readonly id: string;
  } | null>(null);
  let folderController: TreeController<Node> | null = null;
  const loadAttempts = new Map<string, number>();

  let dir = $state<"ltr" | "rtl">("ltr");
  let animate = $state(true);
  let checked = $state<readonly string[]>([]);
  let interactiveStatus = $state(
    "Drag a row, press Ctrl/Cmd+X / V, or use the checkboxes.",
  );

  function updateName(
    items: readonly Node[],
    id: string,
    name: string,
  ): readonly Node[] {
    return items.map((item) =>
      item.id === id
        ? { ...item, name }
        : item.children === undefined
          ? item
          : { ...item, children: updateName(item.children, id, name) },
    );
  }

  function removeNode(items: readonly Node[], id: string): readonly Node[] {
    return items
      .filter((item) => item.id !== id)
      .map((item) =>
        item.children === undefined
          ? item
          : { ...item, children: removeNode(item.children, id) },
      );
  }

  function onFolderContextMenu(event: ContextMenuInfo): void {
    menu = { x: event.clientX, y: event.clientY, id: String(event.id) };
  }

  function onFolderLoadError(): void {
    folderStatus = "Cloud load failed — expand again to retry";
  }

  async function loadFolderChildren(id: TreeKey): Promise<readonly Node[]> {
    await new Promise((resolve) => {
      setTimeout(resolve, 300);
    });
    const count = loadAttempts.get(String(id)) ?? 0;
    loadAttempts.set(String(id), count + 1);
    if (count === 0) throw new Error("Network unavailable");
    return [
      { id: "drive-a", name: "Drive A" },
      { id: "drive-b", name: "Drive B" },
    ];
  }

  function renameFolder(id: TreeKey, name: string): boolean {
    const node = folderController?.getItem(id);
    if (node === undefined || node === null) return false;
    folderItems = updateName(folderItems, String(id), name);
    folderStatus = `Renamed to ${name}`;
    return true;
  }

  function formatChecked(ids: readonly TreeKey[]): void {
    checked = ids.map(String);
  }
</script>

<svelte:head>
  <title>Zealakit TreeView — showcase</title>
</svelte:head>

{#snippet chevron()}
  <svg width="10" height="10" viewBox="0 0 12 12" aria-hidden="true">
    <path d="M4 2l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.6" />
  </svg>
{/snippet}

{#snippet folderIcon(open: boolean, leaf: boolean)}
  {#if leaf}
    <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true">
      <path d="M4 1h5l4 4v10H4z" fill="none" stroke="currentColor" stroke-width="1.2" />
      <path d="M9 1v4h4" fill="none" stroke="currentColor" stroke-width="1.2" />
    </svg>
  {:else}
    <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true">
      <path
        d={open ? "M1 4h6l1.5 2H15l-2 8H2z" : "M1 3h6l1.5 2H15v9H1z"}
        fill="none"
        stroke="currentColor"
        stroke-width="1.2"
      />
    </svg>
  {/if}
{/snippet}

{#snippet docsRow(row: TreeRow<Node>)}
  <TreeItem {row}>
    <TreeItemToggle />
    <TreeItemLabel>{row.item.name}</TreeItemLabel>
  </TreeItem>
{/snippet}

{#snippet folderRow(row: TreeRow<Node>)}
  <TreeItem {row}>
    <TreeItemToggle>{@render chevron()}</TreeItemToggle>
    <span aria-hidden="true">
      {@render folderIcon(row.expanded, !row.hasChildren)}
    </span>
    <TreeItemLabel>{row.item.name}</TreeItemLabel>
    {#if row.renaming}
      <TreeItemRenameInput />
      <TreeItemRenameError />
    {/if}
  </TreeItem>
{/snippet}

{#snippet interactiveRow(row: TreeRow<Node>)}
  <TreeItem {row}>
    <TreeItemDragHandle />
    <TreeItemToggle>{@render chevron()}</TreeItemToggle>
    <TreeItemCheckbox />
    <TreeItemLabel>{row.item.name}</TreeItemLabel>
  </TreeItem>
{/snippet}

<main>
  <h1>Zealakit TreeView</h1>
  <p class="lead">
    Four polished modes on one headless core: vertical, horizontal, folder
    explorer and an interactive drag-and-drop tree.
  </p>
  <div class="grid">
    <section class="card" id="demo-vertical">
      <h2>Vertical tree</h2>
      <p>Document outline with Vietnamese-aware filtering.</p>
      <div class="toolbar">
        <input
          id="vertical-filter"
          type="search"
          placeholder="Filter (try “bao”)"
          aria-label="Filter documents"
          value={docsQuery}
          oninput={(event) => {
            docsQuery = event.currentTarget.value;
            docsController?.setFilterQuery(docsQuery);
          }}
        />
        <button type="button" onclick={() => docsController?.expandAll()}>
          Expand all
        </button>
        <button type="button" onclick={() => docsController?.collapseAll()}>
          Collapse all
        </button>
        {#if docsQuery.length > 0}
          <button
            type="button"
            onclick={() => {
              docsQuery = "";
              docsController?.setFilterQuery("");
            }}
          >
            Clear
          </button>
        {/if}
      </div>
      <Tree
        aria-label="Documents"
        items={docs}
        getId={(item: Node) => item.id}
        getTextValue={(item: Node) => item.name}
        getChildren={(item: Node) => item.children ?? []}
        defaultExpanded={["reports"]}
        selectionMode="single"
        onController={(value) => {
          docsController = value;
        }}
      >
        <TreeItems>
          {#snippet children(row: TreeRow<Node>)}
            {@render docsRow(row)}
          {/snippet}
        </TreeItems>
        <TreeEmpty>No matching documents</TreeEmpty>
      </Tree>
    </section>

    <section class="card" id="demo-horizontal">
      <h2>Horizontal tree</h2>
      <p>Architecture branching diagram; Left/Right expand and dive.</p>
      <Tree
        aria-label="Architecture"
        items={architecture}
        getId={(item: Node) => item.id}
        getTextValue={(item: Node) => item.name}
        getChildren={(item: Node) => item.children ?? []}
        orientation="horizontal"
        defaultExpanded={["platform"]}
        selectionMode="single"
      >
        <TreeItems>
          {#snippet children(row: TreeRow<Node>)}
            {@render docsRow(row)}
          {/snippet}
        </TreeItems>
      </Tree>
    </section>

    <section class="card" id="demo-folders">
      <h2>Folder structure</h2>
      <p>Lazy cloud drives with retry, F2 rename and a context menu.</p>
      <div class="toolbar">
        <button
          type="button"
          onclick={() => {
            const focused = folderController?.getFocusedId();
            if (focused === undefined || focused === null) return;
            folderController?.startRename(focused);
          }}
        >
          Rename (F2)
        </button>
        <span class="hint" aria-live="polite">{folderStatus}</span>
      </div>
      <div class="tree-folders">
        <Tree
          aria-label="Folders"
          items={folderItems}
          getId={(item: Node) => item.id}
          getTextValue={(item: Node) => item.name}
          getChildren={(item: Node) =>
            item.lazy === true ? null : (item.children ?? [])}
          defaultExpanded={["src"]}
          selectionMode="single"
          keyboardMove
          validateName={(name: string) =>
            name.trim().length === 0 ? "A name is required" : null}
          onRename={renameFolder}
          loadChildren={loadFolderChildren}
          onLoadError={onFolderLoadError}
          onContextMenu={onFolderContextMenu}
          onController={(value) => {
            folderController = value;
          }}
        >
          <TreeItems>
            {#snippet children(row: TreeRow<Node>)}
              {@render folderRow(row)}
            {/snippet}
          </TreeItems>
          <TreeEmpty>No folders</TreeEmpty>
        </Tree>
        {#if menu !== null}
          {@const menuId = menu.id}
          <div
            class="menu"
            role="menu"
            style:left={`${menu.x}px`}
            style:top={`${menu.y}px`}
          >
            <button
              type="button"
              role="menuitem"
              onclick={() => {
                folderController?.startRename(menuId);
                menu = null;
              }}
            >
              Rename
            </button>
            <button
              type="button"
              role="menuitem"
              onclick={() => {
                menu = null;
              }}
            >
              New folder
            </button>
            <button
              type="button"
              role="menuitem"
              onclick={() => {
                folderItems = removeNode(folderItems, menuId);
                menu = null;
              }}
            >
              Delete
            </button>
          </div>
        {/if}
      </div>
    </section>

    <section class="card" class:tree-animated={animate} id="demo-interactive">
      <h2>Interactive tree</h2>
      <p>
        Pointer drag &amp; drop, tri-state checks, keyboard move, RTL and
        animated collapse.
      </p>
      <div class="toolbar">
        <button
          type="button"
          id="interactive-dir"
          onclick={() => {
            dir = dir === "ltr" ? "rtl" : "ltr";
          }}
        >
          Toggle RTL ({dir})
        </button>
        <button
          type="button"
          id="interactive-animate"
          onclick={() => {
            animate = !animate;
          }}
        >
          Animation: {animate ? "on" : "off"}
        </button>
        <span class="hint" id="interactive-status">{interactiveStatus}</span>
      </div>
      {#key `${dir}-${animate}`}
        <Tree
          aria-label="Interactive tree"
          {dir}
          items={interactiveItems}
          getId={(item: Node) => item.id}
          getTextValue={(item: Node) => item.name}
          getChildren={(item: Node) => item.children ?? []}
          defaultExpanded={["team"]}
          checkable
          draggable
          keyboardMove
          {animate}
          onCheckedChange={formatChecked}
          onMove={(event) => {
            interactiveStatus = `Moved ${event.ids.length} row(s) with ${event.source}`;
            return true;
          }}
        >
          <TreeItems>
            {#snippet children(row: TreeRow<Node>)}
              {@render interactiveRow(row)}
            {/snippet}
          </TreeItems>
          <TreeEmpty>Nothing here</TreeEmpty>
        </Tree>
      {/key}
      <p class="readout" id="interactive-readout">checked: {JSON.stringify(checked)}</p>
    </section>
  </div>
</main>
