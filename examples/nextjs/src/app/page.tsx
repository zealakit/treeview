import { TreeDemo } from "./tree-demo";

export default function Page() {
  return (
    <main>
      <h1>Zealakit TreeView in Next.js</h1>
      <p>
        The default-expanded tree below is server rendered; the second tree is
        interactive after hydration.
      </p>
      <TreeDemo />
    </main>
  );
}
