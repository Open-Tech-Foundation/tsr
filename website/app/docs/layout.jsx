// The documentation section frame. `frame={false}` renders only the sidebar ·
// content · TOC grid; the shared navbar + org-template footer come from
// RootLayout (app/layout.jsx). DocsLayout sources the generated sidebar itself
// (from `_meta.js` + page frontmatter under app/docs).

import { DocsLayout } from "@opentf/afw-docs";
import config from "../../afw.config.js";

export default function DocsSectionLayout(props) {
  return (
    <DocsLayout config={config.docs} siteUrl={config.site?.url} frame={false}>
      {props.children}
    </DocsLayout>
  );
}
