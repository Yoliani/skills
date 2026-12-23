---
name: crabbox-setup
description: >
  Install and configure crabbox (crabbox.sh) — the remote execution control plane
  that leases cloud machines, syncs your repo, and runs commands remotely while you
  keep the local edit-and-run loop. Covers CLI install, broker login, doctor checks,
  and scaffolding a repo-local .crabbox.yaml (provider, sync excludes, env allowlist).
  Use when the user says "set up crabbox", "install crabbox", "configure crabbox for
  this repo", or when crabbox-usage fails because crabbox is missing or unauthenticated.
---

# crabbox-setup — install & configure crabbox

Crabbox runs repo commands on remote machines (brokered cloud leases, static SSH
hosts, or delegated sandboxes like Daytona) while you edit locally; it syncs tracked
files via rsync, streams output back, and releases the lease. This skill gets a
machine + repo from zero to a passing `crabbox doctor`.

Docs: https://crabbox.sh (Getting started: /getting-started.html, CLI: /cli.html,
Configuration: /features/configuration.html, Architecture: /architecture.html)

## Step 1 — Install the CLI (once per machine)

```sh
brew install openclaw/tap/crabbox
crabbox --version
```

No brew? Signed archives for macOS/Linux/Windows:
https://github.com/openclaw/crabbox/releases

If `crabbox --version` already works, skip to Step 2.

## Step 2 — Authenticate (once per machine)

Log in against the broker to store a token in user config:

```sh
crabbox login --url <BROKER_URL>     # e.g. https://broker.example.com
crabbox whoami
```

Ask the user for their broker URL if it isn't in memory, `CRABBOX_COORDINATOR`,
or an existing config (`crabbox config show`). CI / non-browser environments:
`printf '%s' "$TOKEN" | crabbox login --url <BROKER_URL> --token-stdin`.

**A broker is optional.** Three modes:
- **Brokered** — coordinator holds provider credentials + lease state; the CLI
  still drives SSH/rsync directly to the box (AWS, Azure, GCP, Hetzner, Daytona).
- **Direct** — no broker: local cloud credentials, or a **static SSH** host
  (`static:` provider) — see Step 3. No login needed.
- **Delegated** — the provider owns sync + exec end-to-end (Daytona, e2b, Modal).

## Step 3 — Repo config: `.crabbox.yaml`

Prefer `crabbox init` — it scaffolds `.crabbox.yaml`, a GitHub Actions hydration
workflow (`.github/workflows/crabbox.yml`), and an agent skill
(`.agents/skills/crabbox/SKILL.md`); then trim to taste. Repo config holds provider
selection, sizing, sync rules, and profiles — never secrets (those live in user
config or env vars). Minimal hand-written starting point; adapt per repo:

```yaml
provider: <aws|hetzner|gcp|azure|machine0|daytona|static|local-container>
target: linux            # linux | macos | windows
class: standard          # tiny | small | standard | fast | large | beast

lease:
  idleTimeout: 30m
  ttl: 90m

sync:
  delete: true
  # gitOverlay: true     # opt-in git transfer optimization (see notes)
  exclude:
    - node_modules
    - dist
    - .turbo
    - "**/.env*"
  # include: [src, package.json]   # optional whitelist applied after excludes

env:
  allow:                 # secrets/vars forwarded over SSH — NEVER synced as files
    - CI
    - NODE_OPTIONS
```

Notes:
- Precedence: **flags > env > repo `.crabbox.yaml` > user config > defaults**.
  Inspect the merged result with `crabbox config show`.
- An **empty** YAML list for `env.allow`, `results.junit`, or `run.preflightTools`
  *clears* the inherited value; omit the key to inherit it. Profile allowlists
  stay additive.
- A `.crabboxignore` at repo root appends to `sync.exclude`.
- For a cloud provider, always set `class`. The default is `beast`, the largest
  and most expensive size. Use `tiny` or `small` for smoke checks and small repos.
- Without a `lease:` block, a lease lives 30 minutes, with a 30-minute idle
  timeout. The maximum lifetime is 4 hours. `CRABBOX_MAX_TTL` can raise it to
  24 hours, and a broker applies its own policy.
- `machine0` is a built-in SSH-lease provider with live size/GPU pricing,
  persistent VMs, explicit suspend/resume, native versioned images, and a
  tunneled Linux desktop.
- `sync.gitOverlay: true` (or `CRABBOX_SYNC_GIT_OVERLAY`) is an opt-in,
  credential-free transfer optimization: eligible Linux SSH boxes fetch the
  advertised commit themselves and only differing files move, so a clean
  checkout sends no source payload. It needs `sync.gitSeed: true`,
  `sync.delete: true`, a clean submodule-free checkout, and an anonymous
  HTTP(S) origin; anything else (delegated providers, macOS, Windows/WSL2,
  `sync.include`, private or SSH origins) falls back to ordinary sync.
- Static SSH host (no cloud account needed):
  ```yaml
  static: { host: my-box.local, user: alice, port: "22", workRoot: /home/alice/crabbox }
  ```
  An explicit `port` is the only port crabbox tries. If you omit it, crabbox can
  fall back to port 22.
- Provider-specific sections (`aws:`, `gcp:`, `azure:`, `proxmox:`, `daytona:`, …)
  are documented at crabbox.sh/features/configuration.html. Provider secrets go in
  env vars, not files.
- For a **per-agent isolated dev box on Daytona** (own DB + dev server + in-box
  browser, snapshot image, setup.sh, cbx.sh wrapper), follow the fuller recipe:
  https://github.com/AI-Builder-Club/skills/tree/main/skills/crabbox-setup

## Step 4 — gitignore + commit

Add crabbox runtime artifacts to `.gitignore`: `.crabbox`, `evidence/`, `.cbx-*.id`,
`.cbx-*.sandbox`. Then commit the config.

Sync sends the files that `git ls-files` reports: tracked files, plus untracked
files that are not ignored. Three kinds of workspace work:

- **Git checkout**: the default.
- **Native Jujutsu workspace** (Git-backed): works on ordinary SSH leases, and
  needs `jj` installed locally. Crabbox syncs the exact `@` tree.
- **Plain directory**: set `sync.source: directory` and a nonempty
  `sync.include`. Git must still be installed.

## Step 5 — Verify

```sh
crabbox doctor --provider <p>  # validates config, provider reachability, SSH keys
crabbox sync-plan              # preview sync manifest: file count, bytes, largest files
crabbox usage                  # confirms spend tracking works (recent spend by provider)
crabbox run -- echo ok         # end-to-end smoke: lease → sync → exec → release
```

**Pass the provider explicitly.** Bare `crabbox doctor` is provider-neutral: it
reports the compiled-default provider's provenance and *skips that provider's
credential checks*, so it can pass while proving nothing. Use `--provider <p>`
(or run it in a repo whose `.crabbox.yaml` selects one) to actually exercise
credentials.

`sync-plan` catches sync surprises (huge untracked dirs) before the first run.

`doctor` passing for your chosen provider + the smoke run streaming `ok` back
means setup is complete.
For day-to-day workflows, call the Skill tool with `crabbox-usage`.

## Gotchas

- **Profiles cannot switch hosts.** `profiles:` blocks only carry env, presets,
  doctor checks, and artifact globs — provider/`static:`/`ssh:` keys inside a
  profile are ignored. To target a second static host (e.g. a remote Mac next to
  a default Linux box), override per run with env vars or flags:
  ```sh
  CRABBOX_TARGET_OS=macos CRABBOX_STATIC_HOST=<host> CRABBOX_STATIC_USER=<user> \
  CRABBOX_STATIC_WORK_ROOT=/Users/<user>/crabbox CRABBOX_SSH_KEY=~/.ssh/<key> \
  CRABBOX_SSH_USER=<user> crabbox run -- <cmd>
  ```
  (equivalently `--target --static-host --static-user --static-work-root` flags;
  there is no `--ssh-key` flag, so the key must come via env or user config).
  Wrap this in a shell function (e.g. `crabbox-mac`) for a per-host alias.
  What profiles *are* for: per-lane `env`, `envAllow`, `presets` (named command
  templates), `doctor` tool checks, and `artifactGlobs`.
- **One static host holds one claim per static ID.** When a second repo uses the
  same host, crabbox refuses with `lease ... is claimed by repo ...`. Give each
  repo a stable ID of its own: `static.id` in its `.crabbox.yaml`, or
  `CRABBOX_STATIC_ID=<id>`. Each ID gets its own claim and its own
  `<workRoot>/<id>/<repo>` folder. Do not use `--reclaim` to share a host: it
  takes over the lease and the folder of the other repo.
- **Boxes boot minimal by design**: a `crabbox` user, git, rsync, curl, jq —
  nothing else. Language runtimes, Docker, and dependencies are *project* setup:
  use Actions hydration (`crabbox init` scaffolds the workflow; `crabbox prewarm`
  runs it), devcontainers, Nix, or mise/asdf. Don't expect node/python on a fresh
  Linux lease. Two carve-outs: managed WSL2 installs a Node/npm baseline and runs
  workloads as the non-root `crabbox` user with passwordless sudo, and managed
  macOS installs a pinned Node when Node/npm are missing. To *check* what's there
  before a run, use preflight probes: `run.preflightTools` in config or
  `crabbox run --preflight --preflight-tools default,python3`.
  `crabbox preflight-tools` lists every probe, its targets, and the defaults.
  Probes only report availability; they never install anything.
- Per-lease SSH keys are generated locally under
  `<user-config>/crabbox/testboxes/<lease-id>/id_ed25519`; the broker never sees
  private keys, and command I/O streams directly CLI↔box (broker is control
  plane only). User config must never hold live leases, private keys, or provider
  secrets.
- Secrets travel through `env.allow` (forwarded over encrypted SSH), never through
  file sync — keep `**/.env*` excluded.
- Repo config can select providers, images, and runtime commands: **review a
  `.crabbox.yaml` you didn't write before running crabbox in that repo.**
- Leases are TTL-bounded, but some delegated providers have **no auto-stop**, so
  always release boxes (`crabbox stop <slug>`); find stragglers with
  `crabbox list`. Direct Daytona is no longer one of them: it honors native TTL
  and idle auto-stop.
