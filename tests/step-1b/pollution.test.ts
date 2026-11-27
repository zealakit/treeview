import assert from "node:assert/strict";
import { test } from "node:test";

/**
 * [NS10]: a hostile snapshot must never reach `Object.prototype`.
 *
 * This is the scaffold half of the guard: it proves the fixture really carries
 * `__proto__`/`constructor`/`prototype` as own keys, and that a `null`-prototype
 * container does not inherit them. Plan 04 extends this file with the real
 * `restore()` assertions.
 */
test("[NS10] hostile JSON keeps dangerous keys as own data, never on the prototype", () => {
  const hostile = JSON.parse(
    '{"v":1,"expanded":["__proto__","constructor","prototype"],"__proto__":{"polluted":1}}',
  ) as Record<string, unknown>;

  assert.equal(
    Object.getPrototypeOf(hostile),
    Object.prototype,
    "JSON.parse returns an ordinary object",
  );
  assert.equal(
    Object.getOwnPropertyDescriptor(hostile, "__proto__")?.value === undefined,
    false,
  );
  assert.equal(({} as { polluted?: number }).polluted, undefined);

  const safe = Object.create(null) as Record<string, unknown>;
  safe.expanded = hostile.expanded;
  assert.equal(Object.getPrototypeOf(safe), null);
  assert.equal(({} as { polluted?: number }).polluted, undefined);
  assert.deepEqual(safe.expanded, ["__proto__", "constructor", "prototype"]);
});
