// The documentation section frame. Full `DocsLayout` chrome — its own navbar,
// sidebar, TOC, and footer. RootLayout (app/layout.jsx) omits the marketing
// nav/footer on /docs so there's no double navbar. DocsLayout sources the
// generated sidebar itself (from `_meta.js` + page frontmatter under app/docs).

import { DocsLayout } from "@opentf/afw-docs";
import config from "../../afw.config.js";

export default function DocsSectionLayout(props) {
  return (
    <DocsLayout config={config.docs} siteUrl={config.site?.url}>
      {props.children}
    </DocsLayout>
  );
}
