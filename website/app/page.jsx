import { Link, onMount } from "@opentf/afw";
import { highlightAll } from "@opentf/syntax-highlighter";

function ArrowRightIcon({ stroke = "currentColor", style, className }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke={stroke}
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
      style={style}
      className={className}
    >
      <path d="M5 12h14" />
      <path d="m12 5 7 7-7 7" />
    </svg>
  );
}

// Capability comparison against the other runners people reach for.
//
// Grouped by what each tool is *for*: comparing a package runner with a build
// system on a single axis is how a table like this misleads. Columns are ordered
// so a group is contiguous, with tsr first inside its own group.
//
// Each cell is "y" (has it), "p" (partial — see the row hint for what partial
// means there), "n" (no), or "d" (delegated by design). Kept deliberately
// factual; the benchmark page has the speed numbers.
const COMPARE_GROUPS = [
  { label: "Task runners", tools: ["tsr", "just", "go-task", "mise"] },
  { label: "Package runners", tools: ["npm", "bun", "deno"] },
  { label: "Build systems", tools: ["Turbo/Nx"] },
];
const COMPARE_TOOLS = COMPARE_GROUPS.flatMap((g) => g.tools);

const COMPARE_ROWS = [
  {
    label: "Auto-detects each package's runner",
    hint: "npm / pnpm / cargo / go / uv / gradle / dotnet / mix / … from a bare task",
    cells: ["y", "n", "n", "n", "n", "n", "n", "n"],
  },
  {
    label: "Dependency graph (DAG)",
    hint: "declared task-to-task edges, resolved before running",
    cells: ["y", "y", "y", "y", "n", "n", "n", "y"],
  },
  {
    label: "Opt-in parallelism",
    hint: "🟡 = concurrency via a helper (npm-run-all, concurrently), not the runner",
    cells: ["y", "n", "y", "y", "p", "p", "p", "y"],
  },
  {
    label: "Monorepo workspace fan-out",
    hint: "🟡 = runs across workspaces, but without dependency-aware order",
    cells: ["y", "n", "n", "n", "p", "p", "p", "y"],
  },
  {
    label: "Resolves node_modules/.bin",
    hint: "call vite / eslint like npm run",
    cells: ["y", "n", "n", "n", "y", "y", "y", "y"],
  },
  {
    label: "Built-in shell & coreutils",
    hint: "cross-platform rm, cp, mkdir, $VAR, globs — no system shell needed",
    cells: ["y", "n", "p", "n", "n", "p", "p", "n"],
  },
  {
    label: "Built-in commands confined to the workspace",
    hint: "the runner's own rm/cp can't reach outside it",
    cells: ["y", "n", "n", "n", "n", "n", "n", "n"],
  },
  {
    label: "Declarative env vars & .env",
    hint: "🟡 = one of the two: a .env is read, or vars come from the shell / .npmrc",
    cells: ["y", "y", "y", "y", "p", "p", "p", "y"],
  },
  {
    label: "Config can't inject into other programs",
    hint: "no LD_PRELOAD / NODE_OPTIONS from [env] or .env",
    cells: ["y", "n", "n", "p", "n", "n", "n", "n"],
  },
  {
    label: "Native binary, no runtime boot",
    hint: "the runner itself — 🟡 = it is the runtime it boots",
    cells: ["y", "y", "y", "y", "n", "p", "p", "n"],
  },
  {
    label: "Single static binary",
    cells: ["y", "y", "y", "y", "n", "y", "y", "n"],
  },
  {
    label: "Content-hash / remote caching",
    hint: "tsr delegates this to Turbo/Nx by design",
    cells: ["d", "n", "p", "n", "n", "n", "n", "y"],
  },
];

// Every ecosystem a bare task auto-detects (SPEC §9), grouped for scanning.
// `cmd` is what `tsr <task>` runs there. Keep in step with the detection table
// in docs/task-forms and src/detect.rs.
const ECOSYSTEM_GROUPS = [
  {
    label: "JavaScript & TypeScript",
    rows: [
      { name: "npm", marker: "package.json", cmd: "npm run <task>" },
      { name: "pnpm", marker: "pnpm-lock.yaml", cmd: "pnpm run <task>" },
      { name: "Yarn", marker: "yarn.lock", cmd: "yarn run <task>" },
      { name: "Bun", marker: "bun.lock", cmd: "bun run <task>" },
      { name: "Deno", marker: "deno.json", cmd: "deno task <task>" },
    ],
  },
  {
    label: "Systems",
    rows: [
      { name: "Rust", marker: "Cargo.toml", cmd: "cargo <task>" },
      { name: "Go", marker: "go.mod", cmd: "go <task>" },
      { name: "Zig", marker: "build.zig", cmd: "zig build <task>" },
      { name: "Swift", marker: "Package.swift", cmd: "swift <task>" },
      { name: "Make", marker: "Makefile", cmd: "make <task>" },
    ],
  },
  {
    label: "JVM",
    rows: [
      { name: "Gradle", marker: "build.gradle(.kts)", cmd: "./gradlew <task>" },
      { name: "Maven", marker: "pom.xml", cmd: "./mvnw <task>" },
      { name: "Scala", marker: "build.sbt", cmd: "sbt <task>" },
    ],
  },
  {
    label: "Scripting & web",
    rows: [
      { name: "Python", marker: "pyproject.toml", cmd: "uv run <script>" },
      { name: "Ruby", marker: "Rakefile / Gemfile", cmd: "bundle exec rake <task>" },
      { name: "PHP", marker: "composer.json", cmd: "composer run <task>" },
      { name: "Elixir", marker: "mix.exs", cmd: "mix <task>" },
    ],
  },
  {
    label: ".NET, mobile & Haskell",
    rows: [
      { name: ".NET", marker: "*.sln / *.csproj", cmd: "dotnet <task>" },
      { name: "Dart", marker: "pubspec.yaml", cmd: "dart <task>" },
      { name: "Flutter", marker: "pubspec.yaml", cmd: "flutter <task>" },
      { name: "Stack", marker: "stack.yaml", cmd: "stack <task>" },
      { name: "Cabal", marker: "*.cabal", cmd: "cabal <task>" },
    ],
  },
  {
    label: "Infrastructure",
    rows: [
      { name: "Terraform", marker: "*.tf", cmd: "terraform <task>" },
      { name: "Compose", marker: "compose.yaml", cmd: "docker compose <task>" },
    ],
  },
];
const ECOSYSTEM_COUNT = ECOSYSTEM_GROUPS.reduce((n, g) => n + g.rows.length, 0);

const COMPARE_MARK = {
  y: { sym: "✅", cls: "cmp-y", label: "yes" },
  p: { sym: "🟡", cls: "cmp-p", label: "partial" },
  n: { sym: "❌", cls: "cmp-n", label: "no" },
  d: { sym: "🔀", cls: "cmp-d", label: "delegated by design" },
};

// Example tasks.toml for the "One file, every task" section. Rendered as a
// `language-toml` block and syntax-highlighted with @opentf/syntax-highlighter.
const TASKS_TOML_EXAMPLE = `# tasks.toml
[workspace]
members = ["apps/*", "packages/*"]
default = "dev"             # bare \`tsr\` runs it

[tasks.dev]
desc = "Start the web app"
run = "vite"
dir = "apps/web"

[tasks.test]
packages = ["apps/*"]        # auto-detect
timeout = "10m"
retries = 1

[tasks.build]
delegate = "turbo"           # → turbo run build

[tasks.ci]
deps = ["lint", "test", "build"]
parallel = true
`;

// Landing-page SEO. `title.absolute` keeps the bespoke homepage title (not
// wrapped by `titleTemplate`); `canonical: "/"` + inherited site defaults.
export const metadata = {
  title: { absolute: "tsr — a lightweight, polyglot task runner" },
  canonical: "/",
};

// The marketing landing page. Static (no client state) — the live chrome (navbar,
// theme toggle) comes from RootLayout. Internal links use <Link> for client-side
// navigation; the docs section owns its own layout.
export default function Home() {
  const codeRef = $ref();

  // Highlight the `tasks.toml` block on every mount. The landing page is rebuilt
  // on client-side navigation, so a one-off `highlightAll` at startup would leave
  // the block unhighlighted after navigating away and back. Scoping it to this
  // block also avoids re-tokenizing the docs pages, which are highlighted at build
  // time.
  onMount(() => {
    if (codeRef) highlightAll({ mode: "html", root: codeRef });
  });

  return (
    <>
      {/* --- hero --- */}
      <section class="hero">
        <div class="container hero-grid">
          <div>
            <span class="eyebrow">
              <span class="dot" />
              A command runner, not a build system
            </span>
            <h1 class="title">
              One interface over <span class="grad">every runner</span> in your repo.
            </h1>
            <p class="lede">
              <strong>tsr</strong> is a lightweight, polyglot, repo-aware task runner. It
              wraps the native runners you already have — <code>npm</code>, <code>cargo</code>,{" "}
              <code>go</code>, <code>uv</code>, <code>gradle</code>, <code>dotnet</code> and
              more — adds a task dependency graph and opt-in parallelism, and delegates
              caching to Turbo/Nx instead of reinventing it.
            </p>
            <div class="cta-row">
              <Link class="btn btn-primary" href="/docs">
                Get started <ArrowRightIcon stroke="currentColor" />
              </Link>
            </div>
          </div>

          <div class="term-window">
            <div class="term-bar">
              <span class="term-dot" />
              <span class="term-dot" />
              <span class="term-dot" />
              <span class="term-title">~/app — tsr ci</span>
            </div>
            <div class="term-body">
              <div>
                <span class="p">$</span> <span class="c">tsr ci</span>
              </div>
              <div class="muted">├─ lint&nbsp;&nbsp;&nbsp;→ cargo clippy</div>
              <div class="muted">├─ test&nbsp;&nbsp;&nbsp;→ npm run test</div>
              <div class="muted">└─ build&nbsp;&nbsp;→ turbo run build</div>
              <div>&nbsp;</div>
              <div>
                <span class="ok">✓ lint</span>&nbsp;&nbsp;&nbsp;&nbsp;ok&nbsp;&nbsp;&nbsp;&nbsp;1.2s
              </div>
              <div>
                <span class="ok">✓ test</span>&nbsp;&nbsp;&nbsp;&nbsp;ok&nbsp;&nbsp;&nbsp;&nbsp;3.4s
              </div>
              <div>
                <span class="ok">✓ build</span>&nbsp;&nbsp;&nbsp;ok&nbsp;&nbsp;&nbsp;&nbsp;0.9s
              </div>
              <div>&nbsp;</div>
              <div>
                <span class="ok">✓ ci passed</span> <span class="muted">— exit 0</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* --- features --- */}
      <section class="section">
        <div class="container">
          <h2>Why tsr</h2>
          <p class="sub">A thin unifying layer — predictable by default, delegate by design.</p>
          <div class="grid">
            <div class="card">
              <div class="ico">⚡</div>
              <h3>No startup tax</h3>
              <p>
                Metachar-free <code>run</code> strings are spawned directly (execvp-style) —
                no <code>npm run</code> / Node boot to pay on the common path.
              </p>
            </div>
            <div class="card">
              <div class="ico">🌐</div>
              <h3>Polyglot</h3>
              <p>
                One entry point across every ecosystem. A bare <code>[tasks.test]</code>
                auto-detects each package's runner — npm, pnpm, yarn, bun, deno, cargo, go,
                uv, Gradle, Maven, .NET, Ruby, PHP, Elixir, Swift, Zig and more.
              </p>
            </div>
            <div class="card">
              <div class="ico">🔗</div>
              <h3>Dependency graph</h3>
              <p>
                Declare <code>deps</code> and get a DAG. Sequential by default; opt into
                concurrency with <code>parallel = true</code>. Fail-fast, always.
              </p>
            </div>
            <div class="card">
              <div class="ico">🧩</div>
              <h3>Three task forms</h3>
              <p>
                <code>delegate</code> to a backend, <code>run</code> a command directly, or
                let tsr auto-detect the native runner — resolved by precedence.
              </p>
            </div>
            <div class="card">
              <div class="ico">🐚</div>
              <h3>Safe mini-shell</h3>
              <p>
                In-process <code>$VAR</code> expansion, <code>&amp;&amp; || ;</code>, quoting, globs
                (<code>*</code>, <code>**</code>), <code>cd</code>, <code>exit</code> and{" "}
                <code>NAME=value</code> prefixes, plus cross-platform builtins (<code>rm</code>,{" "}
                <code>cp</code>, <code>mkdir</code>). Pipes &amp; redirects need an explicit{" "}
                <code>shell = true</code>.
              </p>
            </div>
            <div class="card">
              <div class="ico">🚦</div>
              <h3>Built for CI</h3>
              <p>
                Cap concurrency with <code>--jobs</code>, run one package with{" "}
                <code>--filter</code>, bound flaky steps with per-task <code>timeout</code>{" "}
                and <code>retries</code>, and parse results from an NDJSON reporter file.
              </p>
            </div>
            <div class="card">
              <div class="ico">📖</div>
              <h3>Self-documenting</h3>
              <p>
                <code>desc</code> on every task, a <code>default</code> for bare{" "}
                <code>tsr</code>, <code>--list</code> that shows your scripts even without a
                config, "did you mean…?" on typos, and bash/zsh/fish completions.
              </p>
            </div>
            <div class="card">
              <div class="ico">✍️</div>
              <h3>Edit safely</h3>
              <p>
                Author tasks in the <code>tsr --config</code> TUI or by hand — comments,
                ordering and keys tsr doesn't know all survive every save.
              </p>
            </div>
            <div class="card">
              <div class="ico">📦</div>
              <h3>Delegate caching</h3>
              <p>
                Content-hash and remote caching are ceded to Turbo/Nx — never
                reimplemented. tsr stays a lightweight command runner.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* --- ecosystems --- */}
      <section class="section" id="ecosystems">
        <div class="container">
          <h2>Works with your stack</h2>
          <p class="sub">
            {ECOSYSTEM_COUNT} ecosystems, detected from the files already in your repo. A bare{" "}
            <code>tsr &lt;task&gt;</code> runs the native tool — no <code>tasks.toml</code>{" "}
            required.
          </p>
          <div class="eco-grid">
            {ECOSYSTEM_GROUPS.map((g) => (
              <div class="eco-card">
                <h3>{g.label}</h3>
                <ul>
                  {g.rows.map((r) => (
                    <li>
                      <span class="eco-name">{r.name}</span>
                      <code class="eco-marker">{r.marker}</code>
                      <code class="eco-cmd">{r.cmd}</code>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div class="cmp-legend-row">
            <p class="eco-note">
              Also recognised: CMake, Meson, Bazel, Dockerfile, R, Julia and Perl. They have
              no task-name convention, so tsr names the tool and suggests a{" "}
              <code>run</code> line for your <code>tasks.toml</code>.
            </p>
            <Link class="cmp-bench-link" href="/docs/task-forms#form-3-auto-detect">
              Full detection order <ArrowRightIcon />
            </Link>
          </div>
        </div>
      </section>

      {/* --- security --- */}
      <section class="section">
        <div class="container">
          <h2>Guarded by default</h2>
          <p class="sub">
            A task runner runs the repo's code — that is the job. What it should not do is
            let a config reach past the commands it visibly declares. tsr guards the parts
            it performs itself, with no flag to turn on.
          </p>

          <div class="two-col">
            <div class="split-copy">
              <ul>
                <li>
                  <strong>Nothing tsr touches leaves the workspace.</strong> The in-process
                  builtins (<code>rm</code>, <code>cp</code>, <code>mv</code>) refuse
                  operands outside it — symlinks included — and <code>dir</code>,{" "}
                  <code>env_file</code> and <code>packages</code> are rejected at load.
                </li>
                <li>
                  <strong>No environment injection.</strong> A config or a committed{" "}
                  <code>.env</code> cannot set <code>LD_PRELOAD</code>,{" "}
                  <code>NODE_OPTIONS</code> or <code>GIT_SSH_COMMAND</code>, and{" "}
                  <code>PATH</code> may be extended but never replaced.
                </li>
                <li>
                  <strong>Discovery stops at your repo.</strong> The walk up to{" "}
                  <code>tasks.toml</code> never climbs past the git root, your home
                  directory, or a filesystem boundary — and a world-writable config is
                  refused outright.
                </li>
                <li>
                  <strong>Nothing outlives the run.</strong> A failure or a Ctrl-C tears
                  down the whole process group, so a killed <code>npm run dev</code> never
                  leaves <code>vite</code> holding the port.
                </li>
              </ul>
              <div class="cta-row" style="margin-top:20px">
                <Link class="btn btn-ghost" href="/docs/security">
                  Read the security model <ArrowRightIcon />
                </Link>
              </div>
            </div>

            <div class="term-window">
              <div class="term-bar">
                <span class="term-dot" />
                <span class="term-dot" />
                <span class="term-dot" />
                <span class="term-title">~/app — guards</span>
              </div>
              <div class="term-body">
                <div>
                  <span class="p">$</span> <span class="c">tsr clean</span>{" "}
                  <span class="muted"># run = "rm -rf ../../build"</span>
                </div>
                <div class="warn">rm: refusing to touch '/home/you/build':</div>
                <div class="warn">
                  &nbsp;&nbsp;&nbsp;&nbsp;outside the workspace at '/home/you/app'
                </div>
                <div>&nbsp;</div>
                <div>
                  <span class="p">$</span> <span class="c">tsr build</span>{" "}
                  <span class="muted"># .env sets LD_PRELOAD</span>
                </div>
                <div class="cross">✗ config error: the root '.env' sets 'LD_PRELOAD',</div>
                <div class="cross">
                  &nbsp;&nbsp;which decides what code an unrelated program loads
                </div>
                <div>&nbsp;</div>
                <div>
                  <span class="p">$</span> <span class="c">tsr ci --dry-run</span>{" "}
                  <span class="muted"># read it before you run it</span>
                </div>
                <div class="muted">· lint&nbsp;&nbsp;&nbsp;dir: .&nbsp;&nbsp;cmd: eslint .</div>
                <div class="muted">
                  · build&nbsp;&nbsp;dir: packages/ui&nbsp;&nbsp;cmd: vite build
                </div>
                <div>
                  <span class="ok">✓ nothing executed</span>{" "}
                  <span class="muted">— exit 0</span>
                </div>
              </div>
            </div>
          </div>

          <div class="grid" style="margin-top:22px">
            <div class="card">
              <div class="ico">🛡️</div>
              <h3>Deny by default</h3>
              <p>
                Every guard is on out of the box. Widening workspace confinement takes an
                explicit <code>[security] allow_paths</code>; lifting the environment
                guards takes <code>--allow-unsafe-env</code> on the command line.
              </p>
            </div>
            <div class="card">
              <div class="ico">🔒</div>
              <h3>No config self-service</h3>
              <p>
                The env guards exist for the case where the <code>tasks.toml</code> is what
                you're wary of — so there is deliberately no config key that can switch
                them off. Only the person typing the command can.
              </p>
            </div>
            <div class="card">
              <div class="ico">👀</div>
              <h3>Inspect before you run</h3>
              <p>
                <code>tsr &lt;task&gt; --dry-run</code> prints every command a run would
                execute, in order — <em>before</em> <code>$VAR</code> expansion, so the
                plan can't leak what your <code>.env</code> holds.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* --- comparison --- */}
      <section class="section">
        <div class="container">
          <h2>How it compares</h2>
          <p class="sub">
            tsr is a command runner, not a build system — it unifies the runners you have
            and cedes caching to the tools built for it. Grouped by what each tool is{" "}
            <em>for</em>, because a package runner and a build system aren't answering the
            same question.
          </p>
          <div class="compare-wrap">
            <table class="compare">
              <thead>
                <tr class="cmp-groups">
                  <td />
                  {COMPARE_GROUPS.map((g) => (
                    <th scope="colgroup" colspan={g.tools.length}>
                      {g.label}
                    </th>
                  ))}
                </tr>
                <tr>
                  <th scope="col">Capability</th>
                  {COMPARE_TOOLS.map((t) => (
                    <th scope="col" class={t === "tsr" ? "cmp-self" : ""}>
                      {t}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {COMPARE_ROWS.map((row) => (
                  <tr>
                    <th scope="row">
                      <span class="cmp-label">{row.label}</span>
                      {row.hint ? <span class="cmp-hint">{row.hint}</span> : null}
                    </th>
                    {row.cells.map((c, i) => {
                      const m = COMPARE_MARK[c];
                      return (
                        <td class={COMPARE_TOOLS[i] === "tsr" ? "cmp-self" : ""}>
                          <span class={m.cls} title={m.label} aria-label={m.label}>
                            {m.sym}
                          </span>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div class="cmp-legend-row">
            <div class="cmp-legend">
              <span>✅ yes</span>
              <span>🟡 partial — see the row note</span>
              <span>🔀 delegated by design</span>
              <span>❌ no</span>
            </div>
            <Link class="cmp-bench-link" href="/docs/benchmarks">
              See the speed numbers <ArrowRightIcon />
            </Link>
          </div>
          <p class="cmp-note">
            None of these sandbox what a task <em>spawns</em> — tsr included.{" "}
            <Link href="/docs/security">What tsr does and doesn't guard →</Link>
          </p>
        </div>
      </section>

      {/* --- example --- */}
      <section class="section">
        <div class="container two-col">
          <div class="split-copy">
            <h2>One file, every task</h2>
            <p class="sub">
              <code>tasks.toml</code> is both the config and the workspace-root anchor. Run{" "}
              <code>tsr &lt;task&gt;</code> from anywhere in the repo.
            </p>
            <ul>
              <li>
                <code>run</code> — spawn a command directly.
              </li>
              <li>
                <code>packages</code> — fan out across a monorepo (glob or manifest name).
              </li>
              <li>
                <code>delegate</code> — hand off to Turbo, Make, or any binary.
              </li>
              <li>
                <code>deps</code> + <code>parallel</code> — the graph, opt-in concurrency.
              </li>
              <li>
                <code>desc</code>, <code>timeout</code>, <code>retries</code>,{" "}
                <code>shell</code> — per-task polish when you need it.
              </li>
            </ul>
            <div class="cta-row" style="margin-top:20px">
              <Link class="btn btn-ghost" href="/docs/configuration">
                Configuration reference <ArrowRightIcon />
              </Link>
            </div>
          </div>

          <div class="codeblock" data-theme="dark" ref={codeRef}>
            <pre><code class="language-toml">{TASKS_TOML_EXAMPLE}</code></pre>
          </div>
        </div>
      </section>

    </>
  );
}
