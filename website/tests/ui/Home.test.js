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
