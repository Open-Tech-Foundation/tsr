# tsr website

The marketing site + documentation for [`tsr`](../), built with the
[AFW](https://afw.opentechf.org/) framework on the **esdev + ES-Runtime**
toolchain and `@opentf/afw-docs` (`DocsLayout`, sidebar, TOC, built-in search).

## Structure

```
app/
  _config.js          # render: "static" — prerender every page at build time
  layout.jsx          # RootLayout — shared navbar + footer (bare on /docs)
  page.jsx            # marketing landing page
  global.css          # design tokens + landing styles (@imports the docs theme)
  docs/
    layout.jsx        # DocsLayout — docs chrome (navbar, sidebar, TOC, search)
    _meta.js          # sidebar order + labels
    page.mdx          # Overview, plus one folder per docs page
afw.config.js         # defineDocsConfig — site URL, nav, search, repo links
esdev.json            # esdev plugins + build targets (web + site-ssg prerender)
ssg.js                # release prerender step for `esdev build`
entry.js              # app entry — mounts the router
index.html            # app shell + no-flash theme script
public/               # static assets copied to dist/
```

## Develop

Requires **esdev 0.30+** ([install](https://esrun.opentechf.org/docs/install))
and **pnpm**.

```sh
pnpm install      # install dependencies
pnpm dev          # esdev start — local dev server (http://localhost:5173)
pnpm build        # esdev build — static export to dist/ (prerendered + search)
pnpm preview      # preview the production build
pnpm test         # component tests (@opentf/afw-test on esdev's test runner)
```

## Notes

- Docs pages live under `app/docs/**/page.mdx`; add an entry to
  `app/docs/_meta.js` to place it in the sidebar. MDX components come from
  `@opentf/afw-docs`.
- The docs theme CSS comes from `@opentf/afw-docs/theme`, `@import`ed in
  `app/global.css` (inside a cascade layer; site styles override it).
- Static search (`docs.search.provider: "afw"`) is indexed from the built HTML
  into `dist/_search/` after prerender.
