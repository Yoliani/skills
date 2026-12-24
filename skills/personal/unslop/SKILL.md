---
name: unslop
description: >
  Remove AI tells from prose and keep the meaning. Use when the user says
  "unslop", asks to make text sound less AI-generated, or before delivering
  user-facing prose (docs, READMEs, posts, emails, PR descriptions).
---

# unslop: remove AI tells

A **tell** is a pattern that shows that a machine wrote the text. This skill
finds each tell and removes it. It does not add voice, opinions, or content.

The style rules are in `writing-style`. To draft or restyle text, call the Skill
tool with `writing-style`. If the two skills disagree, `writing-style` wins.

## Process

1. **Scan.** Compare the text with each category in the tell catalog. This step
   is complete when you have compared the full text with every category.
2. **Rewrite.** Apply the fix for each tell. Keep all facts, and do not add new
   ones.
3. **Check.** Read the result from the start. This step is complete when you
   find no tells and the text still says everything that the original said.

## Tell catalog

Each entry is a tell → its fix.

### Content

- **Significance inflation**: "pivotal moment", "testament to", "evolving
  landscape", "indelible mark" → cut the puffery, state what happened.
- **Superficial -ing trailers**: "highlighting...", "ensuring...",
  "showcasing...", "fostering..." → delete, or expand with a real source.
- **Promotional language**: "nestled", "vibrant", "breathtaking",
  "renowned", "must-visit" → neutral description.
- **Vague attributions**: "experts believe", "reports suggest" → name the
  source or delete.
- **Formulaic arcs**: "Despite challenges... continues to thrive" → specific
  facts.

### Language

- **AI vocabulary**: delve, crucial, enhance, garner, interplay, intricate,
  pivotal, showcase, tapestry, testament, underscore, additionally → plain
  words.
- **Copula avoidance**: "serves as", "stands as", "boasts", "features" →
  "is" or "has".
- **Negative parallelism**: "It's not just X, it's Y" → state the point
  directly.
- **Rule of three**: ideas forced into triads → the natural number.
- **Synonym cycling**: protagonist / main character / central figure in one
  paragraph → pick one word and repeat it.
- **False ranges**: "from X to Y" where X and Y aren't on a scale → list the
  items directly.
- **Abstract metaphor nouns**: substrate, wedge, vector, nexus, paradigm,
  scaffolding, "API surface" → the concrete word: "substrate" is "base",
  "wedge in" is "add".

### Style

- **Em dashes and en dashes**: do not use them, and do not replace them with
  parentheses. Use a comma, a colon, or a new sentence.
- **Too many colons**: a colon before a list or an explanation is fine. If many
  sentences use one, rewrite most of them as two sentences.
- **Inline-header lists**: "**Performance:** Performance improved..." →
  prose. (A bold lead-in followed by genuinely new detail is fine.)
- **Boldface overuse**: don't bold every proper noun or acronym.
- **Title case headings** → sentence case.
- **Decorative emojis**: remove from headings and bullets.
- **Curly quotes** → straight quotes.

### Filler and hedging

- **Filler phrases**: "in order to" → "to"; "due to the fact that" →
  "because"; "it is important to note that" → delete.
- **Stacked hedges**: "could potentially possibly be argued" → "may".
- **Fancy synonyms**: "utilize" → "use", "leverage" → "use", "facilitate" →
  "help", "numerous" → "many".
- **Adverbs propping weak verbs**: "runs quickly" → "is fast" or the number;
  "significantly improves" → the measured delta.
- **Generic conclusions**: "the future looks bright" → specific plans or
  facts, or nothing.

### Communication artifacts

- **Chatbot phrases**: "I hope this helps!", "Let me know if...",
  "Certainly!" → remove.
- **Sycophancy**: "Great question! You're absolutely right!" → respond
  directly.
- **Cutoff disclaimers**: "while specific details are limited..." → find the
  source or remove.

### Plain speech

- **Name the mechanism, not the feeling.** "SQL you can read" names a
  feeling; "`.toSQL()` returns the exact string sent to the database" names a
  mechanism. If a sentence can't be restated as a concrete instruction, fact,
  or number, cut it.
- **One idea per sentence.** If the reader has to backtrack, split it or drop
  clauses.
- **Active voice.** "Queries are validated" → "the compiler validates
  queries". Passive only when the actor is unknown or truly irrelevant.
