---
name: simplification-pass
description: Use when reviewing a diff for simplification opportunities that result in net less code — drop overdefensive checks, one-off helpers, and low-value tests, or say if there are none. From Mitchell Hashimoto's SMYS S2E1 prompts.
---

# Simplification pass

After a change exists as a diff, run this pass before considering the work done. Apply the instructions verbatim to the current diff. If you find nothing to simplify, say so and stop — do not invent cleanup.

## Simplification

> Now do a pass through this diff and look for any simplification opportunities (result in net less code). We want to avoid overdefensive validations that are already asserted ahead of time or result in acceptable errors downstream. We want to avoid overly generalized functions or small one-time-use helpers. We want to avoid tests that are redundant or not valuable enough. There may be none. If so, just say so.

**Source:** Extracted from an interview with Mitchell Hashimoto (the creator of Ghostty, now at Superlogical) on jules' SMYS S2E1 ([x.com/julia_rosenberg/status/2128238922417557967](https://x.com/julia_rosenberg/status/2128238922417557967)), as shared by [@andreistoica_](https://x.com/andreistoica_/status/2128243540950163620) in the post "my goat keeps goated prompts". The wording above is verbatim from the Apple Notes screenshot titled *Goated Prompts* in that post (dated September 10, 2026).
