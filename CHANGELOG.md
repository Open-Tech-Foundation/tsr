# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- **Cloudflare-ready `scripts/build-site.sh`.** `website/pnpm-workspace.yaml` `packages: ["."]`. Mirrors upstream `@opentf/afw`
  `scripts/build-site.sh`: installs ES-Runtime **esdev** (`esdev` is NOT an npm
  package; npm `esdev@0.1.x` is unrelated) via ES-Runtime's `install.sh`, pinned
  `ESDEV_VERSION` (default `0.30.0`, `--only=esdev`; source
  `raw.githubusercontent.com/Open-Tech-Foundation/ES-Runtime/main/install.sh`),
  `PATH` via `ES_RUNTIME_INSTALL`/`ESRUN_INSTALL` (`$HOME/.es-runtime/bin`),
  `pnpm --dir website install --frozen-lockfile`, `esdev build`. Cloudflare
  Workers build command: `bash scripts/build-site.sh`.

- **Cloudflare deploy.** `pnpm cf-deploy` (`pnpm build && wrangler deploy`) for the
  `@opentf/afw-docs` static site; added `wrangler` devDependency; `wrangler.jsonc`
  (Cloudflare Workers static-assets, `dist/`); pnpm `allowBuilds` (`wrangler`,
  `workerd`, `esbuild`, `chromedriver`).

- **SEO audit + metadata.** `pnpm seo` (`website/tools/seo.mjs`): serves `dist`,
  headless Chromium, checks every page for `<title>`, meta `description`
  (length), `<link rel="canonical">` (absolute), `<html lang>`, `viewport`,
  `robots`, `og:title`/`og:description`, `twitter:card`, one `<h1>`, `<img alt>`,
  JSON-LD, plus `sitemap.xml`/`robots.txt`. And wired AFW `metadata`
  (`/docs/routing/metadata`): `app/layout.jsx` `metadata` (`titleTemplate`
  `%s — tsr`, `description`, `openGraph`, `twitter`, `links`, `jsonLd`;
  `@opentf/afw-docs` strips hardcoded `name="description"`, so it moved to
  `metadata`; removed from `index.html`); `app/page.jsx` `metadata`
  (`title.absolute`, `canonical: "/"`); canonical/OG via `site.url`. Lighthouse
  **SEO score 1.0**. Shortened long meta descriptions (`/`, `/docs/guides`,
  `/docs/security`).

- **WCAG accessibility audit.** `pnpm a11y` (`website/tools/a11y.mjs`): builds
  then serves `dist`, drives headless Chromium + `axe-core`, checks **every
  prerendered page in BOTH light + dark modes** against **WCAG 2.0/2.1/2.2 A +
  AA** (`wcag2a,wcag2aa,wcag21a,wcag21aa,wcag22aa`; `--level a`, `--tags`,
  `--dir`, `--chrome`), exits non-zero on any violation. Fixed
  `label-content-name-mismatch` on the built-with badge, WCAG-AA contrast on
  `--accent` (light `#12945f`→`#0c7a4c`), `--text-faint`, `.eco-marker`,
  `.otfw-footer-*`, `.term-window .ok`/`.term-window`, `.cmp-self`, `.eco-marker`.

- **`@opentf/syntax-highlighter`.** The landing page's "One file, every task"
  `tasks.toml` block is now a `language-toml` code block highlighted with
  `@opentf/syntax-highlighter` `highlightAll()` (`mode: "html"`, `sh-*` spans)
  per its docs; loaded `@opentf/syntax-highlighter/themes/github-dark.css` (our `.codeblock` is
  always dark; `default.css` follows `prefers-color-scheme`) and added
  `@opentf/syntax-highlighter` 0.5.0. `await mountApp(...)` before
  `highlightAll()` since `mountApp` returns a `Promise`.

- **Repo tasks config.** Added `tasks.toml` at the repo root with tsr tasks to
  check the site: `tsr check-site` (alias targets `site-build`, `site-test`,
  `site-dev`, `site-preview`; `site-build`/`site-test` run `pnpm build` /
  `pnpm test` in `website/`; `site-dev` runs `esdev start` in `website/`).

### Changed

- **Footer built-with badge icon** → black (`.otfw-footer-badge-mark { color: #000 }`, `currentColor` stroke). 

- **Site version badge** `docs.version` → `v0.8.0`. 

- **Green theme everywhere.** Re-skinned `@opentf/afw-docs` (which namespaces
  its tokens `--afw-*` and ships an orange accent) to the site green with
  unlayered overrides: `--afw-accent`, `--afw-accent-text`, `--afw-accent-soft`,
  `--afw-accent-contrast`, `--afw-selection`, `--afw-code-text`. 

- **Shared Open Tech Foundation org-template footer.** Both marketing and docs
  render one footer (`SiteFooter`): OTF logo + © Open Tech Foundation · MIT,
  Organization policies ↗, Built with AFW, No trackers, no analytics. The root
  layout is a single-element root rendering `Navbar` + footer; docs render
  `DocsLayout frame={false}` (clears the AFW hydration-fragment warning).
  "No trackers, no analytics." sits on the right; the built-with badge SVG is
  inlined (no wrapper element) and CSS-colored.

- **Website migrated to AFW and pnpm.** The `website/` docs site moved from the
  OTF Web framework (`@opentf/web`, `@opentf/web-docs`, `@opentf/web-cli`,
  `otfw`) to [AFW](https://afw.opentechf.org) (`@opentf/afw`, `@opentf/afw-docs`)
  on the esdev + ES-Runtime toolchain, and its package manager from Bun to pnpm
  (`bun.lock` → `pnpm-lock.yaml`, `packageManager`). `otfw.config.js` →
  `afw.config.js`, `app/docs/_meta.json` → `app/docs/_meta.js`, `@opentf/web` →
  `@opentf/afw`, `@opentf/web-docs` → `@opentf/afw-docs`, and the docs search
  provider `pagefind` → `afw`. The vendored OTF Web docs theme was removed in
  favor of `@opentf/afw-docs/theme`; new `esdev.json`, `ssg.js`, `entry.js`,
  `app/_config.js`. Commands are `pnpm dev` / `pnpm build` / `pnpm preview`
  (`esdev start` / `esdev build` / `esdev preview`). Added component and page
  smoke tests under `website/tests/` (`pnpm test`, `@opentf/afw-test`).

### Fixed

- **Landing-page syntax highlighting survives SPA navigation.** The
  `tasks.toml` block is now highlighted from the landing page's `onMount`
  lifecycle (`website/app/page.jsx`) instead of a one-off `highlightAll()` in
  `website/entry.js`, so navigating to `/docs` and back re-highlights it.
  Scoping it to the landing block also stops every docs page from re-tokenizing
  its already-highlighted code fences on a full load (and dropping the extra
  `bash`/`toml`/`json` language chunks that came with it). Added a remount
  regression test.

- **`install.sh` now sets up PATH correctly for fish.** With fish as the login
  shell, the installer used to append a bash `export PATH=…` line to
  `~/.bashrc`, which fish never reads. It now writes
  `set -gx PATH "<dir>" $PATH` to `~/.config/fish/config.fish` (honouring
  `$XDG_CONFIG_HOME`), creating it if needed, and shows the fish syntax when
  asking you to add it by hand. Re-running the installer no longer adds the
  line twice, and since the script is wrapped in a function, a download cut
  off part-way through no longer runs half of it.

## [0.8.0] - 2026-10-13

### Added

- **Fifteen more ecosystems auto-detected.** A bare task now maps to the
  native tool for:
  - JVM: Gradle (`./gradlew`, or `gradle` without a wrapper), Maven (`./mvnw`
    or `mvn`) and sbt. The wrapper is looked for up to the workspace root.
  - Ruby: `bundle exec rake`, or `rake` without a Gemfile.
  - PHP: `composer run`.
  - .NET (`dotnet`), Dart and Flutter, Elixir (`mix`), Swift, and Zig (`zig
    build <step>`).
  - Haskell: Stack and Cabal.
  - Terraform, and Docker Compose (`docker compose <task>`).

  Configless `--list` shows composer scripts and Rakefile tasks, and for
  command-style tools it explains that any of the tool's commands works. Names
  are read from each manifest where there is one, so `packages`/`--filter` can
  match them.

- **Build systems without a task convention are recognised.** CMake, Meson,
  Bazel, a bare `Dockerfile`, R, Julia and Perl projects used to get "no
  marker found". The error now names the tool and suggests a `run` line to
  start a `tasks.toml` from.

- **Shell completion.** `tsr --completions bash|zsh|fish` prints a script that
  completes flags, option values and task names. Names are fetched at
  completion time from a new `tsr --list-names`, so they follow whichever
  `tasks.toml` (or configless package) you're in. Load the bash script with
  `eval "$(tsr --completions bash)"`. The `source <(…)` form loads nothing on
  the bash 3.2 that macOS ships.

- **Per-task `timeout` and `retries`.** `timeout = "5m"` (or `"1h30m"`,
  `"500ms"`, a number of seconds) kills an attempt's whole process tree when it
  runs too long, and the attempt fails with exit `124`. `retries = 2` re-runs a
  failed attempt (non-zero exit or timeout) up to twice. Only the last attempt
  counts, so a failure that a retry fixes doesn't trip fail-fast. Spawn failures
  are not retried. Both show in `--list` and `--dry-run`.

- **`shell = true`.** Hands a task's `run` string to `sh -c` (`cmd /c` on
  Windows) instead of the mini-shell, so pipes and redirects work without the
  full `delegate = { bin = "sh", args = ["-c", …] }` table. The shell expands
  variables itself, with the task's env. Task `args` and passthrough arrive as
  arguments through `"$@"`, never as shell syntax. The task gives up
  portability, and the docs say so. The mini-shell's errors for pipes,
  redirects, substitution and subshells now point at it.

- **`--dry-run --expand`.** A debugging view of the plan. Each leaf gains a
  `run:` line with the command after `$VAR` and glob expansion, and an `env:`
  line for every variable `tsr` sets or changes for it. It prints values, so it
  is opt-in and warns on stderr. Plain `--dry-run` stays safe to paste.

- **`--filter <pkg>` / `-F`.** Runs every `packages` fan-out only in the
  matching packages (path glob, path, or manifest name; repeatable), so
  `tsr build --filter web` builds one package without a `web#build` task.
  Upstream `^` work still runs. A pattern that matches nothing exits `64`
  before anything starts. It composes with `--since` and `--resume-from`.

- **`--jobs N` / `-j N`.** Caps how many commands run at once across the whole
  run, nested fan-outs included, so a wide `parallel = true` fan-out can't use
  up CI memory. The default stays unlimited. A command still queued when the
  run fails fast never starts.

- **Deno and Make detection.** A `deno.json`/`deno.jsonc` project now runs
  `deno task <task>`. It is checked before `package.json`, since `deno task`
  also reads `package.json` scripts. A directory with only a `Makefile` runs
  `make <task>`. Both work configless, as `packages` fan-out members, and in
  configless `--list`: Deno lists its `tasks`, and Make lists its targets with
  any `## description` comment. A Cargo/Go/Node/Python repo that also has a
  Makefile keeps its own runner.

- **Task descriptions.** A task can carry `desc = "…"`, and `tsr --list` shows
  it before the task's form. `tsr --config` has a field for it. Until now, a
  `desc` key was ignored, and an unknown key was the only way to annotate a
  task.

- **A default task.** `[workspace] default = "dev"` makes a bare `tsr` (or
  `tsr -- <args>`) run `dev`. `tsr --list` marks it `(default)`. A default that
  names no task gets the usual "did you mean". Without one, a bare `tsr` exits
  `64` with a message saying how to set it.

- **Configless `tsr --list` lists what you can run.** Without a `tasks.toml`,
  it used to print a hint and nothing else. It now lists the `package.json`
  scripts, or a Python project's `[project.scripts]`, along with what each one
  runs. For Cargo and Go it says that any subcommand runs as a task.

- **`cd`, `exit` and `NAME=value` in `run` strings.** Ported npm scripts no
  longer have to move to `delegate = { bin = "sh", … }` and lose portability:
  - `cd <dir>` changes the directory for the rest of that `run` string, so
    `cd apps/web && npm test` works. It stays inside the workspace and never
    carries over to the next task.
  - `exit [N]` ends the string with code `N`, or with the previous command's
    code. It used to try to spawn a program called `exit` and fail with
    "No such file".
  - `NODE_ENV=production vite build` sets the variable for that one command, as
    in POSIX. Prefixes go through the same `LD_PRELOAD`/`PATH` guards as `env`.
    An assignment with no command after it is a config error, because it could
    never reach a later command.

- **"Did you mean…?" for unknown tasks.** `tsr okk` with an `ok` task defined
  now reports `unknown task 'okk' — did you mean 'ok'?`, and so does a `deps`
  entry naming a task that does not exist. The closest defined name is offered
  only when it is within a third of the name's length in edits (adjacent
  transpositions count as one, case is ignored), so an unrelated name gets no
  suggestion.

- **pnpm and yarn auto-detection.** A `package.json` next to `pnpm-lock.yaml`
  or `yarn.lock` now runs `pnpm run <task>` / `yarn run <task>`. Before, it ran
  `npm run <task>`, which can behave differently in a real workspace.

### Changed

- Website: the landing page and docs cover this release.
  - The landing page lists the wider ecosystem support, has new "Built for
    CI", "Self-documenting" and "Edit safely" cards, and its sample
    `tasks.toml` shows `default`, `desc`, `timeout` and `retries`.
  - New guides cover default tasks, completions, `--filter`, `--jobs`,
    timeouts/retries and `--dry-run --expand`.
  - The graph, monorepo, environment, task-forms and security pages cover
    `--jobs`, `--filter`, timeouts/retries, `NAME=value` prefixes,
    `shell = true` and `--expand`.
  - Fixed: the security page claimed `tsr` never prints an env value, which
    `--expand` now does, with a warning.
  - Fixed: the npm-migration guide said globs are rejected; they are
    supported.
  - Fixed: four in-page links pointed at heading anchors that don't exist.
  - A new "Works with your stack" section on the landing page lists all 24
    auto-detected ecosystems, grouped (JavaScript, systems, JVM, scripting,
    .NET/mobile/Haskell, infrastructure), each with its marker file and the
    command `tsr <task>` runs. It also names the recognised-but-unmapped build
    systems and links to the full detection order.
  - The hero's "A command runner, not a build system" chip now uses the
    theme's green (tinted background, hairline border, pulsing status dot)
    instead of hard-coded orange on black, so it also fits the light theme.

- Docs: a new "Re-run on file changes" guide shows how to compose `tsr` with
  a watcher (`watchexec -- tsr test`) or forward a tool's own `--watch`. The
  SPEC now lists file watching as out of scope, next to caching.

- **One broken task no longer blocks unrelated ones.** One invalid task, such
  as a `run` with a pipe, used to fail every command with exit `64`, including
  `--list` and tasks that had nothing to do with it.
  - `--list` now shows every task, marks a broken one `✗` with its error,
    counts the broken tasks on stderr, and exits `0`.
  - A run now checks the task you asked for and everything it can reach
    (`deps`, transitively, plus the task behind each `^upstream` dep). It
    refuses to start if any of them is broken, so a broken task still never
    shows up half-way through a build. Tasks that can't reach it run normally.
  - Document-level errors (invalid TOML, a bad `[workspace]`) still fail
    everything.

- **Bare Python task names no longer guess.** A bare task in a Python project
  mapped to `uv run <task>`, so `tsr test` looked for an executable called
  `test` and exited `1` with nothing useful to say. A bare name now runs only
  when it is a `.py` file or a console script the project declares in
  `[project.scripts]` / `[tool.poetry.scripts]`. Anything else is a runner error
  (exit `64`) that says to write a `run` command such as `uv run pytest`.

### Fixed

- The up-front checks for undefined `$VAR`s, guarded env (`LD_PRELOAD`, a
  replaced `PATH`, …) and env-file permissions skipped tasks reached only
  through a `^upstream` dep. Those tasks are now checked before the run starts,
  like every other task in the run.

- `tsr --config`: saving an edit to a task rebuilt its table from the form, so
  any key the form doesn't manage was silently deleted. That included a
  hand-written annotation, or a key from a newer `tsr`. Those keys now carry
  over untouched, renames included, as SPEC §1.5 promises.

- A missing `delegate` binary (or any program that can't be spawned) was shown
  as both a task failure and a runner error: a `✗ build failed` table with
  `exit 64` next to `cannot run 'turbo'`. It now reads as a runner error:
  `✗ error: task 'build': 'turbo' not found — is it installed and on PATH?`.
  The table appears only when other tasks ran, with the leaf marked `not run`.
  The exit code (`64`) and the NDJSON events (`failed`, `exitCode: 64`) are
  unchanged.

- Auto-detect (Node monorepos): a workspace member was matched to its runner
  using only the lockfiles in its own directory. A bun monorepo keeps its
  lockfile at the root, so its members ran under npm. The lookup now walks from
  the package up to the workspace root, never past it, and the nearest lockfile
  wins.

- Auto-detect (Go): `tsr run` mapped to a bare `go run`, which lists no files
  and always fails. It now runs `go run .`, with passthrough after the package
  as program arguments. `build` and `test` already defaulted to `.` and are
  unchanged.

- NDJSON events: `durationMs` was the raw `f64` product, so the file sink could
  hold values like `0.00033299999999999996`. It is now rounded to three decimals
  (microseconds).

- CI (Windows): the `PATH` cwd-smuggling tests spelled their values with a
  colon, but `PATH` is split on `;` there, so `":$PATH"` is a single ordinary
  entry and the expected rejection never came. The guard itself was correct on
  both platforms; only the tests assumed one. Values are now joined with
  `std::env::join_paths`, and the check splits with `std::env::split_paths` — the
  same helpers the rest of the module already used — instead of switching on the
  separator by hand.

## [0.7.0] - 2026-07-30

### Added

- **Process-tree containment (SPEC §12).** A fail-fast abort used to kill only
  the process `tsr` spawned, so `npm run dev` died while the `vite` it had
  started kept the port. Children that a run may have to kill are now spawned
  into their own process group (unix) or job object (windows), and the whole
  group is torn down — `SIGTERM`, then `SIGKILL` after a 2s grace.

  Isolation costs interactivity on unix: a process group outside the terminal's
  foreground one is stopped by `SIGTTIN` as soon as it reads stdin. So it is
  withheld in exactly one case — an attached terminal **and** no parallelism,
  meaning nothing that could kill a child mid-run. Under CI, a pipe, or
  `< /dev/null` there is no foreground group to be outside of, so isolation costs
  nothing and always applies. A lone interactive `tsr dev` keeps the inherited
  group and stays interactive; the same run in CI is contained.

- **Ctrl-C is handled rather than fatal (SPEC §12).** `SIGINT`/`SIGTERM` (and
  `CTRL_C_EVENT` on Windows) now abort the run through the same path a failure
  uses: stop launching, tear down what is running, exit `130`. Previously `tsr`
  died mid-`wait()` and left its children to init. A second interrupt exits
  immediately, so a wedged child can never trap the terminal.

- **Bounded config discovery (SPEC §12.3).** The upward walk for `tasks.toml`
  now stops at the repository root (a directory holding `.git`), the user's home
  directory, or a filesystem boundary — the same rule `git` applies to its own
  discovery. A `tasks.toml` left in `/tmp` or in a home directory used to govern
  every project beneath it silently. Configless mode's search for an ecosystem
  marker is bounded the same way.

  A **world-writable** config, or one in a world-writable non-sticky directory,
  is refused on unix — anyone on the machine could otherwise choose what runs.
  Group-writable is accepted (`umask 002` is a common default) and ownership is
  not checked, so CI checkouts running as a different uid are unaffected. The
  same check now covers the root `.env` and every `env_file` a reachable task
  loads, since those set the environment each child inherits. Only *writability*
  is checked, never readability — a world-readable `.env` is what `umask 022`
  produces.

- **`SECURITY.md`, SPEC §12 and a Security page in the docs.** The whole model in
  one place: the threat model each guard answers, per-guard detail with the
  rejections they produce, a guard reference table, what deliberately is *not*
  guarded, and how to report a vulnerability privately.

- Website: the landing page gains a "Guarded by default" section showing a
  confinement refusal, an env-guard rejection and a `--dry-run` plan, plus two
  guard rows in the comparison table — with a footnote for the caveats a tick
  cannot carry.

### Changed (website)

- The landing-page comparison table is now grouped by what each tool is *for* —
  task runners, package runners, build systems — since comparing a package
  runner with a build system on one axis is how a table like this misleads.
  Corrections from review: `go-task` and `mise` are native binaries and now read
  ✅ on "no runtime boot"; the ambiguous rows (parallelism, workspace fan-out,
  declarative env) say what 🟡 means for them in a one-line row note instead of
  leaving it inferred, which keeps the caveats in the table rather than in prose
  beneath it.

- CI: `cargo audit` runs against the locked dependency set.

- **Guarded environment variables (SPEC §12.2).** A config may no longer set the
  variables that decide what code some *other* program loads — `LD_PRELOAD`,
  `LD_AUDIT`, `DYLD_INSERT_LIBRARIES`, `NODE_OPTIONS`, `BASH_ENV`,
  `PYTHONSTARTUP`, `PERL5OPT`, `RUBYOPT`, `GIT_SSH_COMMAND`, `GIT_EXTERNAL_DIFF`,
  `SSH_ASKPASS`, and anything starting `TSR_`. Without this, a `tasks.toml` or a
  committed `.env` that appears to run `cargo test` can execute arbitrary code
  inside an unrelated process.

  `PATH` gets its own rule instead of a ban, since extending it is ordinary: it
  may be set only to a value that still references `$PATH`, so it augments rather
  than replaces — the same "merged, never wiped" principle the env model already
  follows (SPEC §7.1).

  ```toml
  [env]
  PATH = "./bin:$PATH"   # fine
  PATH = "/only/mine"    # rejected — it decides what every bare command resolves to
  ```

  The process environment is untouched: it belongs to whoever ran `tsr`. Only
  `[env]`, task `env`, `env_file` and the root `.env` are checked, over the tasks
  that will actually run, before anything is spawned (exit `64`).

  The opt-in is the CLI flag **`--allow-unsafe-env`**, deliberately not a
  `[security]` key: these guards exist for the case where the `tasks.toml` is
  what you are wary of, and a guard a config could switch off would not survive
  that case.

  Following security review the list also covers `JAVA_TOOL_OPTIONS`,
  `JDK_JAVA_OPTIONS`, `_JAVA_OPTIONS`, `PYTHONPATH`, `PERL5LIB`, `RUBYLIB`,
  `GOFLAGS`, `RUSTC_WRAPPER`, `RUSTC_WORKSPACE_WRAPPER` and `PHP_INI_SCAN_DIR`.
  It is documented as **not exhaustive** — every toolchain has such a variable,
  and one that fires on ordinary configuration (`CC`, `CLASSPATH`, `GOPATH`) gets
  switched off wholesale, which is worse than not having it.

  `PATH` gained a second rule: no entry may be **empty** or a bare `.`. Both are
  read as the working directory by every shell, so `PATH = ":$PATH"` silently
  puts whatever folder a task runs in ahead of the real `PATH` — and it looks
  like nothing at all in a diff. An explicit `./bin:$PATH` is still fine.

- **Workspace confinement for everything `tsr` does itself (SPEC §12.1).**
  The in-process builtins (`rm`, `cp`, `mv`, `mkdir`, `touch`, `cat`) now refuse
  an operand that resolves outside the workspace, and `dir`, `env_file`,
  `packages` and `workspace.members` are rejected at **load** time if they point
  outside it (exit `64`). `rm -rf ../..` in a `run` string used to delete
  whatever was there.

  Builtins are where this matters most: `rm` is `tsr` itself, always preferred
  over any binary of the same name, so there is no `PATH`, sandbox or audit to
  fall back on. Resolution is physical — a symlink inside the workspace that
  points out of it is out of it — and the check follows the *operation*, not just
  the operand: links met while `cp -r`/`mv` walk a tree are checked too, and
  `env_file` is re-checked when it is read, not only when it is validated.

  **Breaking** for a config that deliberately reaches outside its own tree.
  Widen the boundary explicitly:

  ```toml
  [security]
  allow_paths = ["../shared-cache"]
  ```

  This guard is about accidents, not malice: a `tasks.toml` can widen it, so it
  is not a defence against a config you do not trust. `tsr` still cannot confine
  the programs it *spawns* — that is what a sandbox is for.

- **`--dry-run` — print the plan, run nothing (SPEC §12).** Walks the dependency
  graph and prints each leaf's label, directory and command, so an unfamiliar
  `tasks.toml` can be read before it is handed a shell. Commands print **as
  written**, before `$VAR` expansion, so a plan pasted into an issue or a CI log
  cannot carry what `.env` supplied. The walk is always sequential, even for
  `parallel = true` batches, so the plan is readable.

### Fixed

- **`cp -r` and `mv` could pull a file in from outside the workspace.** The
  operand was bounds-checked, but the *tree walk* was not: a symlink found inside
  a copied directory was followed, so `cp -r tree out` with
  `tree/link → /etc/passwd` copied that file into the workspace. Every link met
  on the walk is now checked in its own right. Found in security review.

- CI (Windows): a `--no-bail` e2e test named `sh` outright without a
  `#[cfg(unix)]` guard, so it would have failed the Windows matrix job.

### Changed

- Website: docs version badge set to `v0.6.0`, the release these docs describe.
- CI: the build/test/lint workflow now skips website-only changes
  (`paths-ignore: website/**`) — `website/` is a separate Node project that cargo
  never builds, so a docs commit no longer spends a three-OS matrix. The release
  workflow is deliberately *not* filtered: it gates on a version bump, and
  release commits often touch `website/` too.

## [0.6.0] - 2026-07-27

### Added

- **`--no-bail` — run everything, report every failure (SPEC §5.2).**
  `tsr` still fails fast by default; `--no-bail` runs each batch to completion,
  neither skipping nor killing siblings, so one run tells you everything that is
  broken. The propagated exit code is still the **first** failure's, so CI sees
  the same signal either way. It covers *task* failures only — a runner-level
  error still stops the run, since a missing `delegate` binary will be missing
  for every package too.

- **`--reporter ndjson` and `--reporter-file <path>` — machine-readable output
  (SPEC §6.2).** A `task` event as each unit of work finishes, then a `summary`.

  ```json
  {"durationMs":12.4,"exitCode":null,"label":"build (packages/ui)","status":"ok","type":"task"}
  {"durationMs":48.9,"exitCode":1,"failed":1,"ok":3,"runnerError":null,"skipped":2,"status":"failed","task":"build","type":"summary"}
  ```

  Two independent sinks. `--reporter` chooses the **terminal** format; the
  `ndjson` value writes events to stderr, which is fine to read but **not** safe
  to parse — children inherit stdio, and one that logs JSON (pino, `jest --json`,
  `tracing`) emits lines indistinguishable from reporter events, `type` field and
  all. `--reporter-file <path>` is the sink to script against, because nothing
  else writes to it. It works on its own, so the terminal keeps the human summary
  while the file gets the machine-readable record:

  ```sh
  tsr ci --no-bail --reporter-file results.ndjson
  ```

  A file that cannot be created is a runner error (exit `64`) raised **before any
  task runs**.

- **`--resume-from <pkg>` — carry on from a package (SPEC §9.4).**
  Treats every package ordered before `<pkg>` as already built. The skipped
  prefix stays skipped even when a later package reaches it as an `^task`
  upstream dependency, which is what makes a resume actually skip work. Matched
  by relative path or manifest name; no match is a runner error (exit `64`), and
  `--since` and `--resume-from` compose.

### Fixed

- **Cargo target-specific dependencies were invisible to the package graph.**
  `[target.'cfg(windows)'.dependencies]` and its `dev-`/`build-` siblings were
  never read, so a crate depending on a workspace sibling only on some platforms
  got no edge — producing a silently wrong build order rather than an error.

- **Cargo workspace-inherited dependencies could lose their edge.**
  `dep = { workspace = true }` takes its real crate name from the workspace
  root, so a `package = "…"` rename declared there left the member's key
  pointing at nothing — again a silently wrong build order. Inherited entries
  are now resolved against the nearest ancestor `Cargo.toml` carrying a
  `[workspace]` table, the same search Cargo performs.

- **The `--config` TUI reported a valid `^task` config as broken.** The graph
  preview looked `^build` up as a task key, and since task names can never
  contain `^` the lookup always missed, rendering `● ^build (undefined task)` in
  red. Upstream markers now render as their own node kind.

### Changed

- The "nothing to do" message for a filtered fan-out is now `no packages
  selected` (was `no affected packages`), since `--resume-from` can produce it too.

## [0.5.0] - 2026-07-27

### Added

- **Package dependency graph (SPEC §9, §11) — the foundation of v1.1.**
  `tsr` now reads each workspace package's *declared dependencies* from its
  manifest, in addition to the ecosystem and name it already read, and resolves
  the edges between workspace members. One rule spans all five ecosystems: an
  edge exists exactly when a declared dependency name matches another workspace
  package's manifest name, so `workspace:*`, `path = "../ui"`, `replace`
  directives and plain version ranges all resolve identically, and external
  registry dependencies drop out on their own.
  - npm/bun — `dependencies`, `devDependencies`, `peerDependencies`,
    `optionalDependencies`
  - cargo — `[dependencies]`, `[dev-dependencies]`, `[build-dependencies]`,
    following `package = "…"` renames to the real crate name
  - go — `require` and `replace`, in both single-line and block form
  - python — PEP 621 `[project]` (including optional groups), PEP 735
    `[dependency-groups]`, and Poetry's own tables
  
  Package graphs are not required to be acyclic — npm tolerates cycles and real
  repos ship them — so construction never fails; only topological ordering
  reports a cycle, as a runner error (exit `64`). Malformed or absent manifests
  contribute no edges rather than failing discovery.

- **Topological deps — the `^task` upstream marker (SPEC §4.2, §5.0).**
  `deps = ["^build"]` now means "run `build` in every package this one depends
  on, first". A `packages` fan-out becomes a walk of the package graph instead
  of a flat batch.

  ```toml
  [tasks.build]
  packages = ["apps/*", "packages/*"]
  deps = ["^build"]
  ```

  - `packages` is **required**: `^` is relative to the package it runs in, and
    only a fan-out supplies one. Otherwise it is a config error (exit `64`).
  - Upstream packages are visited **even when the pattern did not select them** —
    building `apps/*` builds the libraries those apps import.
  - `^name` may name a task other than the one declaring it (`^codegen`).
  - Each `(task, package)` pair runs at most once, so a library shared by several
    dependents is built once.
  - Ordinary `deps` alongside `^` deps still run once, globally, before the
    fan-out; `parallel` and fail-fast behave exactly as they do for any batch.
  - A cycle in the package graph is a runner error (exit `64`).

- **Affected detection — `tsr <task> --since <ref>` (SPEC §6.1, §9.3).**
  Restricts every `packages` fan-out to the packages affected by changes since a
  git ref: the packages the changed files live in, plus every package that
  transitively depends on them.

  ```sh
  tsr build --since main
  ```

  - Changes are read from git — commits, unstaged edits **and** untracked files,
    since a brand-new package exists only as untracked files.
  - A changed file **outside every package** (root config, lockfile, CI
    workflow) runs everything: it could affect anything, and skipping work that
    should have run is worse than repeating work that need not have.
  - Only the *selection* narrows. Upstream `^task` dependencies are still built
    whether or not they changed, so a filtered run stays correct, not just fast.
  - Nothing affected is a clean exit `0`. An unmatched `packages` *pattern*
    remains an error, because that is a typo.
  - A missing repository, unknown ref, or missing git binary is a runner error
    (exit `64`) rather than a silent full or empty run.
  - `--since` is the only option that may follow a task name; the bare-word
    namespace still belongs entirely to task names.

  With this, **all three v1.1 capabilities are implemented**.

- **Benchmark coverage for the topological fan-out**, plus `nub` in the
  comparison set. New `topo10`/`topo50`/`topo200` scenarios build a real
  multi-package workspace in dependency order, comparing only the runners that
  actually order packages by dependency — `tsr` (`^build`), `pnpm` (`-r`) and
  `bun` (`--filter`). `tsr`'s marginal cost measures **~56–62 µs per package**
  and falls slightly as the workspace grows, so building the package graph stays
  off the critical path. Turbo/Nx are excluded by design (they exist to cache,
  which `tsr` delegates), as is `npm --workspaces` (it orders packages by name,
  not by dependency). Results and rationale: [`benches/README.md`](benches/README.md).

### Changed

- **`package.json` is now parsed with `serde_json`** instead of the hand-rolled
  depth-1 key scanner, which could not read nested dependency objects. Names
  are now read from strictly-valid JSON only — a malformed `package.json` no
  longer yields a name by accident.

## [0.4.0] - 2026-07-26

### Changed

- **Simplified `tsr --init` starter template (`tasks.toml`).**
  Removed redundant explanatory prose comments from the scaffold while keeping clean, commented TOML examples for `[workspace]`, `[env]`, `[tasks.<name>]` (run, delegate, and auto-detect), and dependency graphs.

### Fixed

- **Windows: `PATH` was looked up case-sensitively, so it was never found.**
  Windows compares environment names case-insensitively and conventionally
  spells the variable `Path`, but `tsr` carries the environment in a `HashMap`,
  whose lookup is exact — so `get("PATH")` returned nothing. Two consequences,
  both Windows-only:
  - The 0.3.0 `PATHEXT` fix could not do its job: with no `PATH` to search it
    fell straight back to the old behaviour, leaving `cannot run 'npm': program
    not found` exactly as before.
  - `node_modules/.bin` prepending (SPEC §9.2) inserted a *second* `PATH`
    variable instead of extending `Path`, so a job's environment lost every
    system directory. A local tool that shelled out to anything else on `PATH`
    would fail.

  Environment names are now compared the way the platform does, and values are
  written back under the key already in use.

## [0.3.0] - 2026-07-26

### Fixed

- **Windows: `run = "vite"` / auto-detected `npm` could not be spawned at all**,
  failing with `cannot run 'npm': program not found` (exit `64`). The tools this
  targets are batch shims — `npm` is `npm.cmd`, `node_modules/.bin` holds
  `vite.cmd` — but when the OS searches `PATH` for a bare name it appends only
  `.exe`, so the shim was never found. `tsr` now resolves the program against
  the job's `PATH` using `PATHEXT` before spawning (SPEC §9.2), so a
  project-local tool still wins over a global one. A name written with an
  extension, or any path with a separator, is used as given, as a shell would.

### Changed

- Website: bumped the OTF Web framework — `@opentf/web` 0.20.0 → 0.24.0,
  `@opentf/web-docs` 0.17.0 → 0.21.0, `@opentf/web-cli` 1.18.0 → 1.22.0 — and set
  the docs version badge to `v0.2.0`, the release it documents.
- CI: the fake-runner tests now run on Windows too. `shim` writes whichever form
  the platform actually ships — an executable script on Unix, a `.cmd` on
  Windows — so ecosystem auto-detection, configless mode and builtin shadowing
  are covered end to end there. That is the coverage the `PATHEXT` bug slipped
  through: 39 of the 44 e2e tests now run on every platform, up from 33.

## [0.2.0] - 2026-07-26

### Added

- Mini-shell: **glob expansion** in `run` strings (`*`, `?`, `[...]`), matched
  against the filesystem relative to the task's `dir` and following `sh` rules —
  `*` does not cross a `/` or match a leading dot, and an unmatched pattern stays
  literal (SPEC §8.1). Matches come back with `/` separators on every platform,
  so one pattern yields one argv on Linux, macOS and Windows alike. Quoted text
  and expanded variable values are never globbed, so a `*` that arrives via
  `$VAR` stays a literal `*`. Globs resolve
  when their command runs rather than when the task is planned, so a pattern in
  `build && rm dist/*.map` sees the files `build` just produced.
- Mini-shell: **built-in commands** — `rm`, `cp`, `mv`, `mkdir`, `touch`, `cat`,
  `echo` and `pwd` are implemented in-process and always win over a binary of the
  same name on `PATH`, so `run = "rm -rf dist/*"` behaves identically on Linux,
  macOS and Windows (SPEC §8.5). Short options bundle (`-rf`), `--` ends option
  parsing, and relative paths resolve against the task's `dir`. Builtins apply to
  `run` strings only, never to `delegate` or an auto-detected native runner.
- Undefined-`$VAR` errors now underline the offending reference with a caret,
  as SPEC §7.3 has always specified.
- Builtins `true` and `false`, so `cmd || true` — the standard "this step must
  not fail the build" idiom — works on Windows, which has no `/bin/true` to fall
  back on. Both ignore their operands, as POSIX specifies.
- `{a,b}` brace expansion is now rejected at load time instead of being passed
  through as literal text. `rm -rf dist/{js,css}` previously did nothing at all
  and, thanks to `-f`, said nothing about it. Detection matches `sh`'s own
  trigger — only a `{...}` group containing a comma — so `find . -exec rm {} +`
  and `--define:{json}` keep working, and quoting still passes braces through.
- Documented and covered `**` in glob patterns, which the implementation already
  supported: it spans directories, including zero of them, so `a/**/*.js`
  matches `a/x.js` as well as `a/b/c.js`.

### Changed

- Benchmark suite & documentation: updated hyperfine benchmark scenario results across all task runners and synchronized website benchmark dataset. Re-measured on the reference machine after the mini-shell/builtins work; `benches/README.md`'s summary table and the `startup`/`graph10` ratios in its prose were stale against the committed exports and now match them.
- Website landing page: added syntax highlighting for `tasks.toml`, updated tagline theme and modern pill button shapes, updated Safe mini-shell section details, repositioned benchmark speed numbers link, and added Built-in shell & coreutils row to comparison table.
- `run` strings are parsed into an **AST** (program → command → word → part)
  instead of straight into argv. Retaining the structure is what lets expansion
  distinguish a `*` typed in the `run` string from one that arrives via a quote
  or a variable, and it makes direct-vs-mini-shell classification a structural
  property rather than a lexer side effect — so a quoted-but-otherwise-static
  string such as `run = "echo 'a b'"` now takes the fast direct-spawn path.
- `${...}` now accepts a plain variable name only. Parameter expansion
  (`${VAR:-default}`, `${#VAR}`, …) is rejected at load time with a specific
  message instead of failing later as an undefined variable named `VAR:-default`.
- Globs are no longer rejected at load time; the SPEC §8.2 rejection table now
  lists background `&` and subshells `( )` explicitly in their place.
- The `&&`/`||`/`;` sequencing rule now has a single definition (`Sep::proceeds`)
  shared by the executor, replacing the duplicate copy the executor carried.
- CI: the end-to-end suite is no longer Unix-only. Now that the builtins make a
  `run` string portable, 33 of its 43 tests drive the real binary on Windows and
  macOS too — including globbing, builtin chains and `dir`-relative patterns,
  which is where separator bugs actually surface. Only the tests needing `sh` or
  a POSIX-executable fake runner stay `#[cfg(unix)]`.
- CI: cutting a release now requires the cross-platform test suite to pass.
  `release.yml` triggers on the push rather than on CI finishing, so a red
  Windows run could previously not stop a tag being cut.

### Fixed

- Windows installer: `install.ps1` downloaded `tsr-win32-<arch>.zip`, but the
  release ships `tsr-windows-<arch>.zip`, so `irm …/install.ps1 | iex` failed
  with a 404 for the whole 0.1.0 release.

### Changed

- Installers resolve the latest version from the `/releases/latest` redirect
  (the tag is the last segment of the URL it lands on) instead of calling
  `api.github.com`, which is rate-limited per IP.

## [0.1.0] - 2026-07-23

### Added

- Installation & Documentation: added platform-native install scripts (`install.sh` for Linux/macOS/FreeBSD and `install.ps1` for Windows) supporting SHA-256 checksum verification, updated `README.md` with production site URL (`https://tsr.opentechf.org`), and updated the website docs installation guide (`website/app/docs/page.mdx`).
- Website: added Home link (`/`) to site navbar and set site version badge (`version: "v0.1.0"`) in `website/otfw.config.js`, set `lockfileVersion: 1` in `website/bun.lock` for Bun 1.2.x deployment runner compatibility, and added Cloudflare Workers deployment config (`website/wrangler.jsonc`) for static assets hosting.
- CI/CD: added release workflow (`.github/workflows/release.yml`) and release configuration (`release.toml`) using `otf-release`.
- Website: integrated OTF org site footer (`SiteFooter`, `BuiltWithBadge`, OTF logo mark) with dark background, MIT license, OTF logo favicon, and custom OTF (black) / Web (brand orange `rgb(255, 133, 27)`) badge styling.
- Benchmark suite & website: added Deno (`deno task`) to the cross-runner benchmark harness (`benches/gen-workspace.sh`, `benches/run.sh`), updated benchmark docs, landing page comparison table, and synced snapshot data on website.

- Per-task `env_file`: a task may load one or more `.env`-style files (a string
  or an array), e.g. `env_file = [".env.local", ".env.test"]`. Files are resolved
  relative to the task's `dir` (or the workspace root) and layered into the merge
  **above** the root `.env` and workspace `[env]` but **below** the inline task
  `env` — so it is the way to override the default `.env` for a task (e.g.
  `.env.test` for a test task). Listed order is increasing precedence (later
  overrides earlier); missing files are skipped, like the root `.env`, so an
  optional `.env.local` need not exist. Values honour `$VAR` expansion and the
  load-time undefined-`$VAR` check. Authorable in the `--config` TUI (SPEC §7.2).
- Configless mode: `tasks.toml` is now **optional**. With no config file,
  `tsr <task>` runs repo-aware by treating the task as a bare form-3 auto-detect
  anchored at the nearest ecosystem marker (`package.json`, `Cargo.toml`,
  `go.mod`, `pyproject.toml`) found by walking up — so `tsr dev` runs `npm run dev`,
  `tsr build` runs `cargo build`, etc., with `--` passthrough intact. A present
  `tasks.toml` always takes precedence (no fall-through from a defined config to
  auto-detection, so a mistyped task stays an error); package-qualified names and
  the dependency graph still require a config. When neither a `tasks.toml` nor a
  marker exists, `tsr` exits `64` with a message pointing at `tsr --init`, and
  `tsr --list` reports the detected package instead of erroring (SPEC §2.1).
- `tsr --init`: scaffold a starter `tasks.toml` in the current directory —
  reference comments only, showcasing all three task forms, `[workspace]`,
  `[env]` and the graph, and linking to <https://tsr.opentechf.org/docs>. It
  defines **no** live tasks on purpose: since a present `tasks.toml` takes full
  precedence over auto-detection (SPEC §2.1), a placeholder task would shadow
  what the repo already runs (e.g. hide the real `npm run dev`). Refuses to
  overwrite an existing file (exit `64`).
- Builtins (`--list`, `--config`, `--init`, `--help`, `--version`) are flags only,
  never bare subcommands: the first positional argument is always a task name, so
  a task named `list` or `init` is never shadowed.
- `tsr --config`: an interactive TUI (ratatui) for authoring tasks with every
  option (form, `dir`/`packages`, `deps`, `parallel`, `args`, `env`) instead of
  hand-editing TOML. It opens on a **home menu** of workflows — Add a task, Edit
  a task, Delegate a task, Delete a task, Preview graph, Quit — so there is
  always an obvious next step instead of a blank list; each entry launches its
  own screen and `Esc` returns to the menu. Add/Delegate open the task form
  (Delegate pre-selects the `delegate` type); Edit/Delete open a task picker;
  delete asks for a `y`/`n` confirmation. Changes **autosave**: applying a form
  or confirming a delete writes `tasks.toml` immediately, so there is no unsaved
  state, no dirty marker, and no discard prompt on quit — and because a change is
  validated *before* it is committed, an autosave can never write a broken config
  (an invalid form stays open with the error inline). `⏎` saves a form rather than
  `Ctrl+S`, which editor/IDE terminals grab for "save file" and which is XOFF
  where terminal flow control is on; `Ctrl+S` remains an alias. Edits go through
  the format-preserving `toml_edit` document, so comments and unknown keys
  survive: a **new** task is appended below everything the file already holds
  (including a comment-only `--init` scaffold, whose text is document trailing
  trivia and would otherwise end up *below* the inserted table), **editing** a
  task leaves it exactly where it sits, keeping the comment written above it,
  and **deleting** one leaves every other task in place. Deletion splits the
  removed table's leading comments at the last blank line: the block written
  directly above the task goes with it, while file-level text above that (for
  the first task, the entire file header) is handed to whichever task now
  renders in its place, or back to the document if none does. Starts a new file
  if none exists.
- `tsr --config` graph/dry-run view (`g` for the selected task, `G`/`a` for all):
  a read-only, connected dependency tree rendered with box connectors, showing
  each task's **dry-run** command — what `tsr` would execute, resolved by the real
  precedence (`delegate` → `run` → auto-detect; a deps-only task shows "runs its
  deps only" and a `packages` task is annotated with its fan-out). Parallel vs.
  sequential batches are tagged, roots are the tasks nothing depends on, and
  undefined deps or dependency cycles in a mid-edit config are flagged inline.
- Landing page: a "How it compares" capability table (tsr vs npm, bun, just,
  go-task, mise, Turbo/Nx) covering auto-detection, dependency graph, parallelism,
  monorepo fan-out, `node_modules/.bin` resolution, declarative env vars & `.env`,
  native speed, static binary, and caching (marked delegated-by-design for tsr),
  with a link through to the benchmark numbers.
- Website + documentation under `website/`, built with the OTF Web framework and
  `@opentf/web-docs` (`DocsLayout`): a marketing landing page plus a docs section
  (overview with a first-task walkthrough, configuration, task forms, mini-shell,
  environment, graph/parallelism, monorepo, guides, CLI reference, exit codes).
  Builds to a static site with search via `bun run build`. The overview merges the
  former getting-started page and presents the four setup steps with the
  `Steps` stepper; practical how-to recipes live on a dedicated **Guides** page —
  moved to the top of the docs menu (right under Overview) and fronted by a card
  grid indexing all twelve recipes (zero-config runs, passthrough args, migrating
  npm scripts, dependency graphs, monorepo fan-out, local tools, env & per-task
  `.env` files, delegating caching, …). Per-page "next steps" footers were dropped
  in favour of the sidebar.
- Cross-tool benchmark harness under `benches/` (generated by `gen-workspace.sh`,
  driven by hyperfine): six scenarios — `startup`, `shell` (mini-shell `$VAR` +
  `&&`), `localbin` (resolving a `node_modules/.bin` tool), `steps5` (in-task
  sequencing), and `graph5`/`graph10` (dependency graphs) — across tsr, npm, bun,
  just, go-task, make, and mise, with committed reference results and a website
  page that loads the JSON. The graph scenarios show per-invocation overhead
  compounding (chained `npm` ~843 ms for ten no-op tasks vs tsr ~9 ms); `localbin`
  shows tsr ~3.6× faster than `npm run` when calling a project-local tool; `mise`
  sits between the native runners and npm/go-task (~20 ms startup).

- CI: GitHub Actions matrix — build + test on ubuntu, macOS, and **Windows**
  (validating cross-platform behaviour, notably the `node_modules/.bin` PATH
  logic), plus a `fmt --check` + `clippy -D warnings` lint job. Execution tests
  that shell out to Unix coreutils are `#[cfg(unix)]`; Windows runs the
  platform-independent unit tests and a full `cargo build`.

### Fixed

- Windows CI: the `prepends_node_bin_dirs_nearest_first` test now builds its
  expected `node_modules/.bin` paths with the same `.join("node_modules").join(".bin")`
  as `prepend_node_bin`, so path separators match on Windows (a single
  `join("node_modules/.bin")` kept a forward slash and failed only there).
- Auto-detect (form 3) is now actually executed for a **single** bare task. A
  bare `[tasks.<name>]` with no `run`/`delegate`/`packages` and no `deps` was
  wrongly treated as a deps-only aggregator and silently did nothing (exit `0`),
  even though `--list` labelled it `auto` — so `npm run <name>` / `cargo <name>` /
  `go <name>` / `uv run <name>` never ran. It now resolves and spawns the native
  runner (SPEC §3.1). A bare task that still has `deps` remains a pure aggregator
  (SPEC §5.2), and a bare task with no detectable ecosystem is a clear runner
  error (exit `64`) rather than a no-op. Verified end-to-end against shimmed
  npm/bun/cargo/go/uv runners.
- `run` strings now resolve locally-installed binaries: `tsr` prepends
  `node_modules/.bin` to `PATH` (walking up from the task's directory to the
  workspace root, nearest first), the same lookup npm/bun/yarn/pnpm do. Without
  this, `run = "vite"` / `run = "eslint"` could not find a project-local tool, so
  tsr was not actually a drop-in `npm run` replacement (SPEC §9.2).
- Execution: the fixed 15 ms child-poll interval added a full tick of latency to
  every fast task (a no-op measured ~16 ms). Replaced with adaptive backoff
  (`POLL_MIN` 100 µs → `POLL_MAX` 20 ms): fast tasks now finish in ~1.6 ms while
  fail-fast kill latency for long-running siblings stays bounded.

- Config layer: parse `tasks.toml` via `toml_edit` (comments and unknown keys
  survive a round-trip), discover the workspace root by walking up to the
  nearest `tasks.toml`, and structurally validate at load time — rejecting
  `dir`+`packages` together, illegal task-name characters, malformed `#` keys,
  and `^upstream` deps (v1.1) with exit code `64`.
- Error model mapping runner-level failures to exit code `64` and task failures
  to their child's exact exit code.
- Detection layer: identify a package's ecosystem from marker files
  (`package.json` → npm/bun, `Cargo.toml`, `go.mod`, `pyproject.toml`) and map a
  bare task to its native runner convention (`npm run <task>`, `cargo <task>`, …).
- Task-form resolution honouring precedence `delegate` → `run` → auto-detect.
- Mini-shell for `run` strings (SPEC §8): quote-aware lexing classifies a string
  as a direct spawn (no metacharacters) or a mini-shell program supporting
  `$VAR`/`${VAR}` expansion, `&&`/`||`/`;` sequencing, and single/double quoting.
  Unsupported constructs (`|`, `>`/`<`, globs, `$(...)`/backticks, bare `&`,
  subshells) are rejected at load time with exit code `64`.
- Environment model (SPEC §7): merge `task > workspace [env] > root .env >
  process` (lower sources augmented, never wiped), with per-value `$VAR`
  expansion against process env and earlier keys, root `.env` auto-loading, and
  a load-time check that every `$VAR` in a `run` string is defined (else `64`).
- Workspace package discovery (expand `[workspace] members` globs to
  marker-carrying dirs, read manifest names) and `packages` matching by path
  glob or exact manifest name (SPEC §9.1).
- Dependency-graph validation: unknown-task and cycle detection (exit `64`).
- Execution engine (SPEC §5): recursive `deps`-before-task ordering with
  per-task memoisation (diamond-safe), sequential-by-default / opt-in
  `parallel` batches, `packages` fan-out, and fail-fast that stops sequential
  launches and kills running parallel siblings, then prints a summary. The first
  failing child's exact exit code is propagated; runner breakage exits `64`.
- CLI: `tsr <task>`, `--` argument passthrough (SPEC §6), and `tsr --list`, plus
  `--help` / `--version`. Exit codes follow SPEC §10: `0`, the failing child's
  exact code, or `64` for any runner-level error.
- End-to-end test suite driving the compiled binary against temp workspaces, and
  expanded README covering configuration, `run` strings, env, and exit codes.
