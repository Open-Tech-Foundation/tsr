import BuiltWithBadge from "./BuiltWithBadge.jsx";

const OTF_ORG = "https://opentechf.org";
const OTF_POLICIES = "https://opentechf.org/policies";

// Open Tech Foundation org-template footer, shared by marketing + docs.
export default function SiteFooter() {
  return (
    <footer class="otfw-footer">
      <div class="otfw-footer-inner">
        <div class="otfw-footer-org">
          <a
            href={OTF_ORG}
            target="_blank"
            rel="noreferrer"
            class="otfw-footer-org-link"
          >
            <img
              src="/img/otf-logo.svg"
              alt=""
              width="24"
              height="24"
              class="otfw-footer-org-logo"
            />
            <span>© Open Tech Foundation</span>
          </a>
          <span class="otfw-footer-license">· MIT</span>
        </div>
        <a
          href={OTF_POLICIES}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Open organization policies in a new tab"
          class="otfw-footer-policies"
        >
          Organization policies ↗
        </a>
        <BuiltWithBadge />
      </div>
      <div class="otfw-footer-bottomline">No trackers, no analytics.</div>
    </footer>
  );
}
