import { expect, test } from "@opentf/afw-test/test";
import { highlightAll } from "@opentf/syntax-highlighter";

test("highlightAll emits sh-* spans for language-toml blocks", async () => {
  document.body.innerHTML =
    '<pre><code class="language-toml">[workspace]\nmembers = ["apps/*"]\nretries = 1\n# auto-detect\n</code></pre>';

  await highlightAll({ mode: "html", root: document.body });

  const code = document.body.querySelector("code");
  expect(code.querySelector(".sh-punctuation")).toBeTruthy();
  expect(code.querySelector(".sh-string")).toBeTruthy();
  expect(code.querySelector(".sh-number")).toBeTruthy();
  expect(code.querySelector(".sh-comment")).toBeTruthy();
  // Raw text content is preserved.
  expect(code.textContent).toContain("[workspace]");
  expect(code.textContent).toContain("retries = 1");
});
