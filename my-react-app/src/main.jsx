import React from "react";
import ReactDOM from "react-dom/client";

async function mount() {
  const admin = location.pathname.startsWith("/admin");
  if (admin) await import("./index.css");
  const { default: Page } = admin ? await import("./App") : await import("./Store");
  ReactDOM.createRoot(document.getElementById("root")).render(<React.StrictMode><Page /></React.StrictMode>);
}
mount();
