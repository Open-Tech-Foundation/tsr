import { mountApp } from "@opentf/afw";
import { guard, loaderRoutes, pages } from "@afw/routes";
import { highlightAll } from "@opentf/syntax-highlighter";

import "./app/global.css";

await mountApp({ pages, guard, loaders: loaderRoutes, target: document.getElementById("app") });

// Syntax-highlight custom code blocks (e.g. the landing page's `language-toml`
// snippet) with @opentf/syntax-highlighter. `mode: "html"` emits `sh-*` spans;
// unknown languages are skipped. Docs pages are already highlighted at build time.
await highlightAll({ mode: "html", root: document });
