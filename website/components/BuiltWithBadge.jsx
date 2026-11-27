// Footer badge linking to AFW. Typography is HTML for crisp spacing. The SVG
// mark is inlined inside the <a> (no wrapper component) and colored via CSS
// (`color` + `currentColor`, `--accent-soft`) so it stays visible in both themes.
const AFW_DOCS = "https://afw.opentechf.org";

export default function BuiltWithBadge() {
  return (
    <a
      href={AFW_DOCS}
      target="_blank"
      rel="noreferrer"
      class="otfw-footer-badge"
      aria-label="Built with AFW"
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="22"
        height="22"
        viewBox="0 0 22 22"
        aria-hidden="true"
        class="otfw-footer-badge-mark"
      >
        <rect class="mark-bg" width="22" height="22" rx="6" />
        <path
          class="mark-stroke"
          d="M6.5 6.5h3.75v9H6.5v-9zm5.25 0H15.5v9h-3.75v-9z"
          fill="none"
          stroke-width="1.35"
          stroke-linejoin="round"
        />
        <path
          class="mark-stroke mark-stroke--soft"
          d="M10.25 6.5v9M6.5 9.25h3.75M11.75 9.25H15.5M6.5 12h3.75M11.75 12H15.5"
          fill="none"
          stroke-width="1.1"
          stroke-linecap="round"
        />
      </svg>
      <span class="otfw-footer-badge-copy">
        <span class="otfw-footer-badge-muted">Built with</span>
        <span class="otfw-footer-badge-brand">AFW</span>
      </span>
    </a>
  );
}
