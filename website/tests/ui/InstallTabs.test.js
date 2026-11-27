import { expect, test } from "@opentf/afw-test/test";
import { render } from "@opentf/afw-test";
import InstallTabs from "../../app/docs/InstallTabs.jsx";

test("offers Linux/macOS, Windows and Cargo installs", () => {
  const { getByRole } = render(InstallTabs);
  expect(getByRole("tab", { name: "Linux / macOS / FreeBSD" })).toBeTruthy();
  expect(getByRole("tab", { name: "Windows (PowerShell)" })).toBeTruthy();
  expect(getByRole("tab", { name: "From Source (Cargo)" })).toBeTruthy();
});

test("shows the shell install command", () => {
  const { container } = render(InstallTabs);
  expect(container.textContent).toContain(
    "curl -fsSL https://raw.githubusercontent.com/Open-Tech-Foundation/tsr/main/install.sh | bash",
  );
});
