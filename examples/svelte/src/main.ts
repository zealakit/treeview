import { mount } from "svelte";
import App from "./app.svelte";
import "./styles.css";

const target = document.getElementById("app");
if (target === null) {
  throw new Error("Root element #app not found");
}

mount(App, { target });
