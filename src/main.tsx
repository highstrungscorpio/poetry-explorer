import React from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import PoetryExplorer from "./components/PoetryExplorer";

const container = document.getElementById("app");
if (!container) throw new Error("#root element not found");

const root = createRoot(container);
root.render(
    <BrowserRouter>
        <PoetryExplorer />
    </BrowserRouter>
);