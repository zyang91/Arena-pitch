import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Deck } from "./deck";
import { LightboxProvider } from "./lightbox";
import { slides } from "./slides";
import "./styles.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <LightboxProvider>
      <Deck slides={slides} />
    </LightboxProvider>
  </StrictMode>,
);
