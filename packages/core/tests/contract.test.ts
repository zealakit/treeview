import assert from "node:assert/strict";
import { test } from "node:test";
import { PRIMITIVE_CONTRACT, toReactProps } from "../dist/index.js";
import * as attachExports from "../dist/attach/index.js";

test("toReactProps maps HTML aliases and prefers explicit camelCase keys", () => {
  assert.deepEqual(
    toReactProps({
      id: "tree-1",
      tabindex: -1,
      readonly: true,
      class: "tree-row",
      for: "rename-input",
      "aria-expanded": true,
    }),
    {
      id: "tree-1",
      tabIndex: -1,
      readOnly: true,
      className: "tree-row",
      htmlFor: "rename-input",
      "aria-expanded": true,
    },
  );

  assert.deepEqual(toReactProps({ tabindex: -1, tabIndex: 0 }), {
    tabIndex: 0,
  });
});

test("toReactProps ignores Object.prototype keys during alias lookup", () => {
  const result = toReactProps({
    toString: "custom-to-string",
    constructor: "custom-constructor",
    valueOf: "custom-value-of",
  });
  assert.equal(Object.hasOwn(result, "toString"), true);
  assert.equal(result.toString, "custom-to-string");
  assert.equal(Object.hasOwn(result, "constructor"), true);
  assert.equal(result.constructor, "custom-constructor");
  assert.equal(Object.hasOwn(result, "valueOf"), true);
  assert.equal(result.valueOf, "custom-value-of");
  assert.deepEqual(Object.keys(result), ["toString", "constructor", "valueOf"]);
  assert.equal(PRIMITIVE_CONTRACT.version, "1.0.0");
});

test("@zealakit/treeview/attach exports DOM interaction helpers", () => {
  assert.equal(typeof attachExports.attachTreeInteractions, "function");
  assert.equal(typeof attachExports.attachTreeDrag, "function");
  assert.equal(typeof attachExports.attachTreeRegion, "function");
  assert.equal(typeof attachExports.attachVirtualTreeFocus, "function");
});
