import { ServerOutline } from "./server-outline";
import { Showcase } from "./showcase";

export default function Page() {
  return (
    <main>
      <h1>Zealakit TreeView</h1>
      <p className="lead">
        Four polished modes on one headless core: vertical, horizontal, folder
        explorer and an interactive drag-and-drop tree.
      </p>
      <section
        className="card"
        id="demo-server"
        style={{ marginBlockEnd: "1rem" }}
      >
        <h2>Server-rendered outline</h2>
        <p>
          This default-expanded tree is rendered during SSR before any client
          JavaScript runs.
        </p>
        <ServerOutline />
      </section>
      <Showcase />
    </main>
  );
}
