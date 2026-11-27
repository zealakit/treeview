import { readFileSync } from "node:fs";
import { registerHooks } from "node:module";
import { fileURLToPath } from "node:url";
import { compile, compileModule } from "svelte/compiler";

/**
 * Compile Svelte sources for a server render in a process with no DOM
 * (`[NQ9]`, `[NQ11]`). Used by `tests/step-1b/hydration-svelte.test.ts`.
 */
registerHooks({
  load(url, context, nextLoad) {
    if (url.endsWith(".svelte")) {
      const filename = fileURLToPath(url);
      const { js } = compile(readFileSync(filename, "utf8"), {
        generate: "server",
        filename,
      });
      return { format: "module", source: js.code, shortCircuit: true };
    }
    if (/\.svelte\.js$/.test(url)) {
      // Rune modules (`*.svelte.js`) need the Svelte compiler as well.
      const filename = fileURLToPath(url);
      const { js } = compileModule(readFileSync(filename, "utf8"), {
        generate: "server",
        filename,
      });
      return { format: "module", source: js.code, shortCircuit: true };
    }
    return nextLoad(url, context);
  },
});
