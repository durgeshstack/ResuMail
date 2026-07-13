import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.tsx";
import { BrowserRouter, } from "react-router-dom";
import AppPersistWrapper from "./wrapper/AppPersistWrapper.tsx";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <AppPersistWrapper>
    <BrowserRouter>
      <App />
    </BrowserRouter>
    </AppPersistWrapper>
  </StrictMode>,
);
