import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import EGovArticleWidget from "./EGovArticleWidget";

const rootElement = document.getElementById("e-gov-article-root");
if (rootElement) {
  createRoot(rootElement).render(
    <StrictMode>
      <EGovArticleWidget />
    </StrictMode>
  );
}

