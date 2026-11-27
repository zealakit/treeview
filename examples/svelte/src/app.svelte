<script lang="ts">
  import {
    Tree,
    TreeEmpty,
    TreeItem,
    TreeItemCheckbox,
    TreeItemIndent,
    TreeItemLabel,
    TreeItemStatus,
    TreeItemToggle,
    TreeItems,
  } from "@zealakit/treeview-svelte";
  import type { TreeRow } from "@zealakit/treeview-svelte";

  type Folder = {
    readonly id: string;
    readonly label: string;
    readonly children?: readonly Folder[];
    readonly disabled?: boolean;
  };

  type Permission = {
    readonly id: string;
    readonly label: string;
    readonly children?: readonly Permission[];
    readonly disabled?: boolean;
  };

  type Category = {
    readonly id: string;
    readonly label: string;
    readonly children?: readonly Category[];
  };

  const folders: readonly Folder[] = [
    {
      id: "workspace",
      label: "workspace",
      children: [
        {
          id: "src",
          label: "src",
          children: [
            { id: "src-app", label: "app.svelte" },
            { id: "src-main", label: "main.ts" },
            { id: "src-styles", label: "styles.css" },
          ],
        },
        { id: "readme", label: "README.md" },
        { id: "gitignore", label: ".gitignore", disabled: true },
      ],
    },
    {
      id: "guides",
      label: "guides",
      children: [
        { id: "getting-started", label: "getting-started.md" },
        { id: "api", label: "api.md" },
      ],
    },
    { id: "archive", label: "archive", children: [] },
  ];

  const permissions: readonly Permission[] = [
    {
      id: "documents",
      label: "Documents",
      children: [
        { id: "read", label: "Read" },
        { id: "write", label: "Write" },
        { id: "delete", label: "Delete", disabled: true },
      ],
    },
    {
      id: "members",
      label: "Members",
      children: [
        { id: "invite", label: "Invite" },
        { id: "remove", label: "Remove" },
      ],
    },
  ];

  const categories: readonly Category[] = [
    {
      id: "design",
      label: "Design",
      children: [
        { id: "design-ui", label: "UI" },
        { id: "design-brand", label: "Brand" },
      ],
    },
    {
      id: "engineering",
      label: "Engineering",
      children: [
        { id: "eng-frontend", label: "Frontend" },
        { id: "eng-backend", label: "Backend" },
      ],
    },
    { id: "operations", label: "Operations" },
  ];

  let folderSelection = $state<readonly string[]>(["getting-started"]);
  let checked = $state<readonly string[]>(["read"]);
  let categorySelection = $state<readonly string[]>(["design-ui"]);

  const checkedCount = $derived(checked.length);
  const chosenCategory = $derived(
    categorySelection.length === 0
      ? "Nothing selected"
      : categorySelection.join(", "),
  );
</script>

<main class="page">
  <header>
    <p class="eyebrow">@zealakit/treeview-svelte</p>
    <h1>One core, three trees</h1>
    <p class="lede">
      Headless TreeView primitives rendered with Svelte 5 runes. Every tree below
      shares the same framework-free controller; only the markup and the bound
      state differ.
    </p>
  </header>

  <section>
    <h2>1. Folder tree</h2>
    <p class="hint">
      Expand and collapse with the pointer or the keyboard. Disabled rows cannot
      be selected. Selection: <strong>{folderSelection.join(", ") || "none"}</strong>
    </p>
    <div class="surface">
      <Tree
        items={folders}
        getId={(item: Folder) => item.id}
        getTextValue={(item: Folder) => item.label}
        getChildren={(item: Folder) => item.children ?? []}
        isDisabled={(item: Folder) => item.disabled === true}
        defaultExpanded={["workspace", "src", "guides"]}
        selectionMode="single"
        bind:selected={folderSelection}
        aria-label="Project files"
      >
        <TreeItems>
          {#snippet children(row: TreeRow<Folder>)}
            <TreeItem {row}>
              <TreeItemIndent />
              <TreeItemToggle />
              <TreeItemLabel>{row.item.label}</TreeItemLabel>
              <TreeItemStatus>
                {row.loadState === "loading"
                  ? "Loading…"
                  : row.loadState === "error"
                    ? "Error"
                    : ""}
              </TreeItemStatus>
            </TreeItem>
          {/snippet}
        </TreeItems>
        <TreeEmpty>No files yet.</TreeEmpty>
      </Tree>
    </div>
  </section>

  <section>
    <h2>2. Permission tree</h2>
    <p class="hint">
      Tri-state checkboxes cascade to descendants. Disabled rows stay untouched.
      Checked: <strong>{checkedCount}</strong>
    </p>
    <div class="surface">
      <Tree
        items={permissions}
        getId={(item: Permission) => item.id}
        getTextValue={(item: Permission) => item.label}
        getChildren={(item: Permission) => item.children ?? []}
        isDisabled={(item: Permission) => item.disabled === true}
        defaultExpanded={["documents", "members"]}
        checkable
        bind:checked={checked}
        aria-label="Permissions"
      >
        <TreeItems>
          {#snippet children(row: TreeRow<Permission>)}
            <TreeItem {row}>
              <TreeItemIndent />
              <TreeItemCheckbox />
              <TreeItemLabel>{row.item.label}</TreeItemLabel>
            </TreeItem>
          {/snippet}
        </TreeItems>
      </Tree>
    </div>
    <pre>{JSON.stringify(checked, null, 2)}</pre>
  </section>

  <section>
    <h2>3. Category picker</h2>
    <p class="hint">
      Single selection with the current choice mirrored into page state.
      Selected: <strong>{chosenCategory}</strong>
    </p>
    <div class="surface">
      <Tree
        items={categories}
        getId={(item: Category) => item.id}
        getTextValue={(item: Category) => item.label}
        getChildren={(item: Category) => item.children ?? []}
        defaultExpanded={["design", "engineering"]}
        selectionMode="single"
        bind:selected={categorySelection}
        aria-label="Categories"
      >
        <TreeItems>
          {#snippet children(row: TreeRow<Category>)}
            <TreeItem {row}>
              <TreeItemIndent />
              <TreeItemToggle />
              <TreeItemLabel>{row.item.label}</TreeItemLabel>
            </TreeItem>
          {/snippet}
        </TreeItems>
      </Tree>
    </div>
  </section>
</main>
