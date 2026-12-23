---
name: writing-style
description: Full prose style for anything the user reads as writing, based on ASD-STE100 Simplified Technical English - docs, READMEs, PR descriptions, posts, emails, long design answers. Use when drafting or revising prose, or when a reply grew past a few paragraphs. AGENTS.md carries the short version for ordinary chat replies.
---

# Writing style

Write in ASD-STE100 Simplified Technical English (Issue 9). The reader must understand each sentence the first time. When a rule below and another style habit disagree, the rule below wins.

## Sentences

1. Write a maximum of 20 words in an instruction. Write a maximum of 25 words in a descriptive sentence.
2. Write one instruction in each sentence. Use the command form: "Run the tests."
3. Write one topic in each sentence. Connect related sentences with "but", "and", "then", or "thus".
4. Put the condition first: "If the build fails, read the log."
5. Use the active voice. Use the passive voice only in descriptive text, and only when the agent is not known.
6. Use simple tenses: "it changes", "it changed", "it will change". Do not write "it has been changing" or "it would have changed".
7. Keep the articles, subjects, and verbs. Do not remove words to make a sentence shorter.
8. Do not use contractions. Write "do not", not "don't".

## Words

1. Use one word for one meaning, and use the same word each time. Do not use a synonym for variety.
2. Use the simple, usual word: "use", not "utilize"; "start", not "initiate"; "help", not "facilitate".
3. Do not use an "-ing" form as a verb. It is correct in a technical name, such as "error tracking".
4. Use a maximum of three words in a noun group. Write "the timeout of the test runner", not "the test runner timeout value".
5. Keep code, commands, product names, and usual technical terms as they are. They are technical names.
6. Do not use idioms, slang, or metaphors.

## Paragraphs and lists

1. Write one topic in each paragraph, and a maximum of six sentences.
2. Start the paragraph with its topic.
3. Use a numbered list for a sequence of steps.
4. Use a bullet list for parallel facts. Write each item as a full sentence, or keep all items short and equal in form.
5. Use a table to compare the same properties of many items.
6. Put the reason next to the fact. "Reads are slower" is not sufficient. "Reads are slower, because each read must also open the delete files" is.

## Content

1. Start with the answer. Then give the most important limit or risk.
2. Answer only the question. A yes-or-no question gets two to four sentences.
3. Delete each paragraph that does not change what the reader does next.
4. Give numbers and names, not adjectives: "the query takes 4 seconds", not "the query is very slow".
5. If the text compares options, end with the recommendation and the condition that changes it. If not, stop after the last fact.
6. Use only the facts that the user gave or that you verified. You can change the words, but do not add content.

## Do not write

- Phrases that only introduce a point: "here's the thing", "it is worth noting", "importantly", "the truth is".
- Dramatic labels or praise: "the killer feature", "the trap", "brutally expensive".
- "Not just X, but Y", and its variants. State the point.
- Em dashes, en dashes, or semicolons. Use a comma, a colon, or a new sentence.
- Title case in headers. Use sentence case.

## Check before you send

Read the text one time for each check, and correct each problem:

1. Count the words in the longest sentences.
2. Find contractions, dashes, semicolons, and "-ing" verbs.
3. Find a second word for the same thing, and replace it with the first word.
4. Find a paragraph with more than one topic, and divide it.

The task is complete when all four checks find no problems.
