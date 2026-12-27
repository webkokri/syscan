import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import "@fontsource-variable/inter";
import "@fontsource-variable/inter-tight";
import App from "./App";
import { loadSite } from "./lib/site";
import "./index.css";
import "./content.css";
import "./cms/cms.css";

// Settings come first so the header never changes under the visitor. A missing server is not an error.
loadSite().catch(() => {}).finally(() => createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
));
