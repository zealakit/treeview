import assert from "node:assert/strict";
import { test } from "node:test";

/**
 * [NQ9] / [NQ11]: importing a package entry in Node without a DOM must not touch
 * `window`, `document` or `navigator` at module scope. The test runner runs with
 * no DOM registration, so a module-scope access would throw here.
 */
test("[NQ9] core and vanilla entries import without browser globals", async () => {
  assert.equal(typeof globalThis.window, "undefined");
  assert.equal(typeof globalThis.document, "undefined");

  const core = await import("../../packages/core/dist/index.js");
  const vanilla = await import("../../packages/vanilla/dist/index.js");

  assert.equal(typeof core, "object");
  assert.equal(typeof vanilla, "object");
  assert.equal(typeof globalThis.window, "undefined");
  assert.equal(typeof globalThis.document, "undefined");
});
