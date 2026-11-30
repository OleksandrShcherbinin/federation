import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { createBrowserRouter, RouterProvider } from "react-router";

import "../../../designs/tokens/fonts.css";
import "../../../designs/tokens/tokens.css";
import "./admin.css";
import { Dashboard, dashboardLoader } from "./pages/dashboard";

const router = createBrowserRouter([{ path: "/", Component: Dashboard, loader: dashboardLoader }], {
  basename: "/admin",
});

const root = document.getElementById("root");
if (root === null) {
  throw new Error("index.html has no #root element");
}

createRoot(root).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
);
