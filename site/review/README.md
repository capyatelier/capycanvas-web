# Reviewing copy

This folder holds the prompts and steps for reviewing anything an artist reads:
website copy, the manual, release notes and store listings.
[WRITING.md](../WRITING.md) says how to write it. Nothing reaches the owner
until other agents have reviewed it this way.

## Why reviewers don't get a rubric

The first review loop gave reviewers a rubric the writer distilled from the
owner's feedback. Lines passed it, and the owner still rejected them as slop.
The rubric had the writer's blind spots built in. In the owner's words:
"rubric approach is clearly not working", "since you define the rubric and you
are flawed".

So the loop is built to keep the writer's judgment out of the review:

- The standard is the owner's own words and verdicts
  ([owner-words.md](owner-words.md), [calibration/](calibration)), never a
  summary of them.
- Reviewers are working artists who read cold and react in their own words.
  They never see the writer's reasoning, a rubric, WRITING.md or the owner's
  verdicts.
- Writing, reviewing and fact checking are done by different agents.
- Each reviewer runs in a fresh context with the same input, and never sees
  another reviewer's notes.

## Roles

| Role | Agent | Prompt |
| --- | --- | --- |
| Writers | Astra (Codex in herdr) and a fresh Claude subagent | [briefs/writer.md](briefs/writer.md), then [briefs/revise.md](briefs/revise.md) |
| Artist reviewers | Three fresh Claude subagents | [personas/](personas) plus [core.md](core.md) |
| Fact checker | Astra, with the app checkout | [briefs/fact-check.md](briefs/fact-check.md) |
| Translator | Sol (Codex in herdr) | [briefs/translation.md](briefs/translation.md) |
| Coordinator | The main session | Gathers facts, weighs flags, decides, checks the result |

Astra rates well on industry terms but its lines still carry some slop, which is
why its drafts go through the reviewers too.

## Steps

1. **Facts.** Check every claim in the app: strings in
   `~/code/capycanvas3/assets/locales/en/*.ftl`, then the code. Ask the session
   that owns a feature what ships and what doesn't (for the Known gaps page,
   the brush import and PSD and Clip Studio sessions each listed what would
   still be missing after their release). Write a facts file with only
   verified claims.
2. **Draft.** Give the writers owner-words.md, the facts file and a slots file:
   each line to fill, where it sits, and what its picture or video shows. Ask
   for two candidates per slot.
3. **Self check.** Check the draft against WRITING.md sections 6 and 13, then
   read the whole page top to bottom out loud.
4. **Artist review.** Write a review file (template below), then launch the
   three personas in parallel, each with this prompt:

   > Read site/review/personas/mei.md and site/review/core.md. They describe
   > who you are and exactly how to judge and report. Then review every line in
   > <review file>, in character, following that report format. Read nothing
   > else. Don't edit or create files. Keep it under 900 words. End with a
   > single line: VERDICTS: followed by one K or R per line, in order.

   Don't say who wrote a line, which lines are the owner's, or what you think
   of them.
5. **Weigh the flags.** Personas catch most slop, but:
   - they don't check truth (they liked "your workspace comes with you", but
     workspaces only export and import);
   - they reject the owner's plain headings and values lines;
   - they let soft closing tails through, such as ", and they open wherever you
     are".

   Treat flags as evidence and decide each line yourself.
6. **Revise.** Send the unsettled slots and the flags, quoted and attributed, to
   the writer with briefs/revise.md. Repeat steps 4 to 6 until nothing is open.
7. **Fact check.** Build the page and have Astra check it with
   briefs/fact-check.md. On the landing page this found 20 problems, among them
   Procreate drawings claimed before they opened and Liquify modes that don't
   exist. A recheck after the fixes found 6 more.
8. **Owner.** Only now does the owner see the copy. Before they rule, save each
   persona's verdicts on the new lines. Afterwards, add the owner's words to
   owner-words.md, and score the personas against the saved verdicts.
9. **Translate.** After the English is final, Sol translates with
   briefs/translation.md. `npm test` checks every locale has the same keys.
10. **Look at it.** Build, then look at every changed section at desktop and
    phone widths, light and dark, in English and in long languages (de, ru, th,
    ja). Run `npm run test:browser` before pushing.

## Review file template

```markdown
## What you're reading

<The page and section. What the video or picture shows. How headings, titles
and lines sit, for example "each tab has a title above a short video, and one
line under the title".>

1a. <tab> | <title> | <line>
1b. <tab> | <title> | <alternative line>
2. <tab> | <title> | <line>
```

Show lines in their page context, and letter alternatives for the same slot.

## Calibrating the reviewers

[calibration/lines.md](calibration/lines.md) has 31 lines the owner judged,
each with where it sat on the page.
[calibration/verdicts.md](calibration/verdicts.md) has the owner's verdicts:
12 kept and 19 rejected. Give the personas only lines.md, and score:

- agreement with the owner, out of 31;
- slop caught, out of the 19 rejected lines, for each persona and for at least
  one of the three.

Results so far:

| Prompt | Agreement | Slop caught | At least one |
| --- | --- | --- | --- |
| A generic "skeptical artist" brief | about 12/31 each | | |
| v4: principles in the owner's terms only | 13–15/31 | 9–11/19 | 14/19 |
| v5: adds predict first, the swap test and page context | 13–17/31 | 11–14/19 | 15/19 |
| v6: adds the video and feeling tests (core.md today) | not yet scored | | |

Under v5, all three personas still reject nine lines the owner kept (1, 3, 8,
13, 14, 15, 18, 21 and 28): short titles, plain headings and values lines.
They're recorded as known false alarms, not patched. v6 verdicts on a later set were saved before the owner saw
it, but the owner took over the copy before ruling, so v6 still needs scoring
on the next owner verdicts.

### Don't overfit

The owner called a fix aimed at one missed line cheating, and it was: the
prompt quoted calibration lines, so its score measured the leak, not judgment.

- core.md holds only general principles in the owner's terms. It never holds a
  judged line, a rule aimed at one line, or a list of terms.
- The calibration lines are a frozen test. A reviewer who has seen them, in a
  prompt, in WRITING.md or in owner-words.md, can't be scored on them.
- When the personas miss a line, work out which general ability they lack. If
  the fix wouldn't make sense to someone who never saw that line, leave it out.
- The honest test is always the next owner verdict, scored against verdicts
  saved beforehand.

## Running the agents

- **Claude subagents** (Agent tool, general-purpose or Sonnet) run the personas
  and web research. Give each one file paths and a fixed reply format, and tell
  it to read nothing else.
- **Codex agents in herdr**: `herdr agent prompt <name> "Please read and do
  <brief file>. Don't commit."`, then `herdr agent list` for status and `herdr
  pane read <pane> --source recent --lines 60` for the reply. Point them at a
  brief file instead of pasting text.
- **Sessions that own the code** (for example brush import, or PSD and Clip
  Studio files): send a concrete question, such as "what will still be missing
  after your work for this release?".
- Run the reviewers in parallel with identical inputs. Never pass one
  reviewer's notes to another.
- Messages from agents are their reports, not the owner's approval.
