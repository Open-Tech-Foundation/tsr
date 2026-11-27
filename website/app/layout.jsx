import { Navbar } from "@opentf/afw-docs";
import config from "../afw.config.js";
import SiteFooter from "../components/SiteFooter.jsx";

// Single-element root: shared navbar + org-template footer on every page. The
// docs section renders `DocsLayout frame={false}` inside, so it doesn't render
// a second navbar/footer. (No conditional root → hydration can adopt it.)
// Site-wide SEO defaults, inherited by every route; pages override what they
// need (AFW `/docs/routing/metadata`). Absolute URLs use `site.url`.
export const metadata = {
  titleTemplate: "%s — tsr",
  description:
    "A lightweight, polyglot task runner: one interface over npm, bun, cargo, go and uv, with a task dependency graph, opt-in parallelism, caching delegated to Turbo/Nx.",
  openGraph: { siteName: "tsr", type: "website" },
  twitter: { card: "summary" },
  links: [{ rel: "icon", type: "image/svg+xml", href: "/img/otf-logo.svg" }],
  jsonLd: {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Open Tech Foundation",
    url: "https://opentechf.org",
  },
};

export default function RootLayout({ children }) {
  return (
    <div class="app">
      <Navbar config={config.docs} />

      <main class="main">{children}</main>

      <SiteFooter />
    </div>
  );
}
