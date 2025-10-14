import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import EGovSearchWidget from "./EGovSearchWidget";

const rootElement = document.getElementById("e-gov-search-root");
if (rootElement) {
  createRoot(rootElement).render(
    <StrictMode>
      <EGovSearchWidget />
    </StrictMode>
  );
}

