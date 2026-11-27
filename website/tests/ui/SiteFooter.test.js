import { expect, test } from "@opentf/afw-test/test";
import { render } from "@opentf/afw-test";
import SiteFooter from "../../components/SiteFooter.jsx";

test("footer links to the Open Tech Foundation org", () => {
  const { getByRole } = render(SiteFooter);
  const link = getByRole("link", { name: "© Open Tech Foundation" });
  expect(link.getAttribute("href")).toBe("https://opentechf.org");
});

test("footer carries the org-template MIT license", () => {
  const { container } = render(SiteFooter);
  expect(container.textContent).toContain("· MIT");
});

test("footer links to organization policies", () => {
  const { getByRole } = render(SiteFooter);
  const link = getByRole("link", { name: "Open organization policies in a new tab" });
  expect(link.getAttribute("href")).toBe("https://opentechf.org/policies");
  expect(link.textContent).toContain("Organization policies");
});

test("footer states no trackers or analytics", () => {
  const { container } = render(SiteFooter);
  expect(container.textContent).toContain("No trackers, no analytics.");
});

test("footer carries the Built with AFW badge", () => {
  const { getByRole } = render(SiteFooter);
  const badge = getByRole("link", { name: "Built with AFW" });
  expect(badge.getAttribute("href")).toBe("https://afw.opentechf.org");
});
