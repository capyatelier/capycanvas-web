# Translation: <what changed>

English in <file> changed. Please bring the 14 other locales in line: ja, zh,
zh-Hant, ko, es, pt-BR, id, fr, de, ru, th, vi, tr and it, in the same order as
the file. Don't change English or anything else, and don't commit.

<For each change: the key, the old and new English, and what the string is for,
such as a link inside a sentence or a label read by screen readers.>

- Use the editor's own name wherever Capy Canvas has the feature. Take it from
  `~/code/capycanvas3/assets/locales/<lang>/*.ftl`.
- For a feature named after another app, use the name that app shows in that
  language. If the app isn't localized into it, keep the English name.
- Keep placeholders such as `{appName}`, product names, file extensions and
  link targets as they are.
- Write natural copy in each language, with the same tone: short, plain
  painter words, no hype. Don't carry over English sentence structure or
  punctuation.

When you're done, check that every locale has the same keys as `en`, run
`npm run check:branding`, and reply in one line.
