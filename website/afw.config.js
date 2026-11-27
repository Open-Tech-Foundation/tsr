import { defineDocsConfig } from "@opentf/afw-docs/config";

// Site-wide configuration for @opentf/afw-docs.
//
// `site.url` drives canonical URLs + sitemap; `docs` configures the themed
// shell (navbar, sidebar, TOC, search) shared by the marketing navbar and the
// /docs section.
export default defineDocsConfig({
  // TODO: set to the real production domain — drives canonical URLs + sitemap.
  site: { url: "https://tsr.opentechf.org" },
  docs: {
    title: "tsr",
    version: "v0.6.0",
    // Content lives under app/docs (routes under /docs).
    dir: "docs",
    homeUrl: "/",
    github: "https://github.com/Open-Tech-Foundation/tsr",
    repoUrl: "https://github.com/Open-Tech-Foundation/tsr",
    // Top-level navbar links — shared by the marketing shell (Navbar) and the
    // docs chrome (DocsLayout), so the whole site carries one navbar. GitHub is
    // rendered separately from `github` above.
    nav: [
      { label: "Home", href: "/" },
      { label: "Docs", href: "/docs" },
    ],
    // Static search indexed from the built HTML after prerender (`_search/`).
    search: { provider: "afw" },
  },
});
