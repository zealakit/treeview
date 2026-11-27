import assert from "node:assert/strict";
import { test } from "node:test";

test("[scaffold] @zealakit/treeview-vanilla imports without touching the DOM", async () => {
  const entry = await import("../dist/index.js");
  assert.equal(typeof entry, "object");
});
