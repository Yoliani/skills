# Skills

A personal collection of [Agent Skills](https://code.claude.com/docs/en/skills) — reusable instructions that teach coding agents (Claude Code, Codex, and other Agent Skills–compatible harnesses) how to do specific tasks.

Inspired by [Matt Pocock](https://www.aihero.dev)'s [skills](https://github.com/mattpocock/skills) and his "AI Builder" way of working: plug-and-play skills for real engineering, not vibe coding.

Each skill lives in its own folder under `skills/` with a `SKILL.md` that the agent loads on demand.

## Install as a Claude Code plugin

This repo is packaged as a Claude Code plugin (see `.claude-plugin/`). Add the marketplace and install:

```
/plugin marketplace add Yoliani/skills
/plugin install yoliani-skills@yoliani
```

## Install via symlinks

Symlink every skill into the local skill directories used by each agent harness:

```bash
./scripts/link-skills.sh
```

This links each skill into:

- `~/.claude/skills` — Claude Code
- `~/.agents/skills` — Codex and other Agent Skills–compatible harnesses

Because each entry is a symlink into this repo, a `git pull` is all that's needed to keep installed skills up to date.

To list every skill in the repo:

```bash
./scripts/list-skills.sh
```

## Reference

### Engineering

Skills for daily code work.

- **[crabbox-setup](./skills/engineering/crabbox-setup/SKILL.md)** — Install and configure [crabbox](https://crabbox.sh), the remote execution control plane that leases cloud machines, syncs your repo, and runs commands remotely. Covers CLI install, broker login, doctor checks, and scaffolding a repo-local `.crabbox.yaml`.
- **[crabbox-usage](./skills/engineering/crabbox-usage/SKILL.md)** — Day-to-day crabbox workflows: one-shot remote runs, warm boxes for repeated runs, SSH/attach, file copy, artifacts, port forwarding, screenshots/VNC, and cost hygiene.
- **[watching-videos](./skills/engineering/watching-videos/SKILL.md)** — Watch a video the agent can't play (local file or link) by extracting frames and a transcript with ffmpeg — summarize it, pull moments out, or reproduce a recorded bug.
- **[sentry](./skills/engineering/sentry/SKILL.md)** — Fetch and analyze issues, events, and logs from Sentry or a GlitchTip instance at any custom URL: stack traces, breadcrumbs, recent errors, log search.
- **[plane](./skills/engineering/plane/SKILL.md)**: Read and write work items in Plane (cloud or self-hosted): list and search, read one with comments and activity, file new ones, move states, and comment.
- **[posthog](./skills/engineering/posthog/SKILL.md)**: Read product analytics and error tracking from PostHog (cloud or self-hosted): run HogQL, triage error tracking issues with stack traces, read feature flags and saved insights, find session recordings, and annotate deploys.
- **[sonarqube](./skills/engineering/sonarqube/SKILL.md)**: Read code quality from SonarQube Server or Cloud: quality gate status and the conditions behind it, coverage, duplication and technical debt measures, their history across analyses, and the issues underneath.
- **[native-web-search](./skills/engineering/native-web-search/SKILL.md)**: Run a web search from the shell and get a written research summary from a fast model with native search, or ranked results from Exa, always with full source URLs.
- **[web-browser](./skills/engineering/web-browser/SKILL.md)** — Drive real Chrome over the DevTools Protocol: navigate, evaluate JS, screenshot, emulate mobile devices, dismiss cookie banners, and tail console/network logs.
- **[herdr-relay](./skills/engineering/herdr-relay/SKILL.md)**: Orchestrate a task across Herdr agents: map the fog with the user, hand a brief to an implementer (`pi`, or `amp` on request), and have a separate `pi` review the choices and the implementation until the review comes back clean. Routes each piece of work to a Herdr pane, a subagent, or a dispatched session, and works whether the orchestrator is Claude Code, `amp`, `pi`, or `omp`.

- **[simplification-pass](./skills/engineering/simplification-pass/SKILL.md)** — After a diff exists, look for simplification opportunities that result in net less code: drop overdefensive validations, overly generalized or one-time-use helpers, and tests that are redundant or not valuable enough. If there are none, say so.
- **[incremental-commits](./skills/engineering/incremental-commits/SKILL.md)** — Break finished work into incremental commits stacked on each other. Each commit should ship reviewable incremental work — not tiny one-liners, and not one mega commit.
- **[api-documentation-pass](./skills/engineering/api-documentation-pass/SKILL.md)** — Do an inline API and documentation pass on a diff, written as if it were public developer documentation, and check that new or changed names are idiomatic (Go in the original wording; use the project's language otherwise).
- **[trusted-agent-handoff](./skills/engineering/trusted-agent-handoff/SKILL.md)** — When a plan is agreed, write a markdown handoff for another highly capable, trusted agent that the user can copy and paste. Don't be overly defensive; trust the agent.

### Productivity

General workflow tools, not code-specific.

- **[show-me-your-work](./skills/productivity/show-me-your-work/SKILL.md)** — Keep a reviewable decision trail for long-running or unattended work: a TSV log with one row per decision (what, why, evidence, result).

### Personal

Tied to my own setup and voice.

- **[unslop](./skills/personal/unslop/SKILL.md)** — Remove AI tells from prose and restore human voice, preserving meaning and intended tone.
- **[writing-style](./skills/personal/writing-style/SKILL.md)** — Full prose style for anything read as writing: docs, READMEs, PR descriptions, posts, emails, long design answers.
- **[pixel-art-creator](./skills/personal/pixel-art-creator/SKILL.md)** — Create new pixel art sprites from scratch: canvas, layers, and basic drawing primitives.
- **[pixel-art-animator](./skills/personal/pixel-art-animator/SKILL.md)** — Build sprite animations with frames, animation tags, and onion skinning.
- **[pixel-art-professional](./skills/personal/pixel-art-professional/SKILL.md)** — Apply advanced techniques: dithering, palette optimization, anti-aliasing, outlining.
- **[pixel-art-exporter](./skills/personal/pixel-art-exporter/SKILL.md)** — Export sprites to PNG, GIF, or spritesheets with JSON metadata for game engines.
- **[making-kurzgesagt-style-videos](./skills/personal/making-kurzgesagt-style-videos/SKILL.md)**: Make an animated video in a Kurzgesagt-like style with every frame drawn in code, from an idea, a script, or a reference video. Includes the drawing engine, style and story guides, example scenes, and offline narration.

The four `pixel-art-*` skills are copied from [willibrandon/pixel-plugin](https://github.com/willibrandon/pixel-plugin) (MIT) and require its Aseprite MCP server to be configured.

The example scenes in `making-kurzgesagt-style-videos` are redrawn from [a video by @EmperorYTA](https://x.com/EmperorYTA/status/2135211998971355445); its [NOTICE](./skills/personal/making-kurzgesagt-style-videos/NOTICE) says what may be reused.

The `native-web-search` and `web-browser` skills are adapted from [mitsuhiko/agent-stuff](https://github.com/mitsuhiko/agent-stuff).

The `simplification-pass`, `incremental-commits`, `api-documentation-pass`, and `trusted-agent-handoff` skills are Mitchell Hashimoto's prompts from [jules' SMYS S2E1](https://x.com/julia_rosenberg/status/2128238922417557967), transcribed verbatim from the Notes screenshot shared by [@andreistoica_](https://x.com/andreistoica_/status/2128243540950163620).
