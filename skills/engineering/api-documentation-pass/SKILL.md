---
name: api-documentation-pass
description: Use when a diff needs an inline API and documentation pass, written as if it were public developer docs, plus idiomatic names for new or changed symbols. From Mitchell Hashimoto's SMYS S2E1 prompts.
---

# API and documentation pass

After the behavior in a diff is settled, apply the instructions verbatim as an inline documentation and naming pass.

## API

> Lets do an API and documentation pass (inline) on all of this diff. Make sure its documented in idiomatic fashion, as if this were going to be released as public developer documentation. We want high quality, readable, well explained, not complicated documentation. Avoid emdashes, overuse of semicolons, jargon, etc. We also want to make sure any new/changed variable, function, class, etc. names are idiomatic Go.

The original prompt specifies idiomatic Go names. When the repository is not Go, apply the same naming standard to that language instead of Go. Spelling and punctuation in the quoted prompt ("Lets", "its", "emdashes") are kept as they appeared in the source Notes.

**Source:** Extracted from an interview with Mitchell Hashimoto (the creator of Ghostty, now at Superlogical) on jules' SMYS S2E1 ([x.com/julia_rosenberg/status/2128238922417557967](https://x.com/julia_rosenberg/status/2128238922417557967)), as shared by [@andreistoica_](https://x.com/andreistoica_/status/2128243540950163620) in the post "my goat keeps goated prompts". The wording above is verbatim from the Apple Notes screenshot titled *Goated Prompts* in that post (dated September 10, 2026).
