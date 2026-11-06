import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import "@fontsource-variable/archivo";
import "@fontsource/dm-mono/300.css";
import "@fontsource/dm-mono/400.css";
import "./styles.css";
import "./design.css";

const root = document.getElementById("root");
if (root) {
  createRoot(root).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}
