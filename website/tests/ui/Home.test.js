import { expect, test } from "@opentf/afw-test/test";
import { render } from "@opentf/afw-test";
import Home from "../../app/page.jsx";

test("landing page renders the hero and links to the docs", () => {
  const { getByRole, container } = render(Home);
  expect(getByRole("heading", { level: 1 }).textContent).toContain("One interface over");
  expect(getByRole("link", { name: /Get started/ }).getAttribute("href")).toBe("/docs");
  expect(container.textContent).toContain("A command runner, not a build system");
});

test("landing page renders the capability comparison table", () => {
  const { container } = render(Home);
  expect(container.querySelector("table.compare")).toBeTruthy();
  expect(container.textContent).toContain("tsr");
});

// The landing page is rebuilt on every SPA navigation, so the highlighter has to
// run on each mount — not once at startup. See entry.js / app/page.jsx.
async function waitFor(predicate, timeout = 3000) {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    if (predicate()) return true;
    await new Promise((resolve) => setTimeout(resolve, 10));
  }
  return predicate();
}

test("re-highlights the tasks.toml block after a remount", async () => {
  const first = render(Home);
  expect(
    await waitFor(() => first.container.querySelector("code.language-toml .sh-comment")),
  ).toBe(true);
  first.unmount();

  const second = render(Home);
  expect(
    await waitFor(() => second.container.querySelector("code.language-toml .sh-comment")),
  ).toBe(true);
  expect(second.container.querySelector("code.language-toml").textContent).toContain(
    "[workspace]",
  );
});
