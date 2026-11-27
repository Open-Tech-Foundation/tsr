import { Navbar } from "@opentf/afw-docs";
import config from "../afw.config.js";
import SiteFooter from "../components/SiteFooter.jsx";

// Single-element root: shared navbar + org-template footer on every page. The
// docs section renders `DocsLayout frame={false}` inside, so it doesn't render
// a second navbar/footer. (No conditional root → hydration can adopt it.)
export default function RootLayout({ children }) {
  return (
    <div class="app">
      <Navbar config={config.docs} />

      <main class="main">{children}</main>

      <SiteFooter />
    </div>
  );
}
