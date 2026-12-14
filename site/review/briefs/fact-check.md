# Fact check: <page or change>

Repo: ~/code/capycanvas-web, <branch or commit>. The changed files are
<list>.
App source of truth: ~/code/capycanvas3 at origin/main. Strings are in
`assets/locales/<lang>/*.ftl`; code is under `crates/` and `apps/`.

Review for correctness only. Don't edit files. Reply with a numbered list of
findings, most serious first: file:line, what's wrong, and the fix. Say plainly
if you find nothing.

Please check:

1. Every app fact in the English copy against the app:
   - each feature exists and works the way the line says;
   - it's named the way the app labels it;
   - it works on the platforms the line implies;
   - it's the default, or the line says it's an option;
   - numbers, file formats and device names are exact.
2. Every claim that depends on work not on main yet: name the work and say what
   ships today.
3. Every link points at the page that best covers what it names.
4. <For layout or script changes: accessibility, script logic and the tests
   that cover them.>

The site builds with `RELEASES_FILE=tests/fixtures/releases.json npm run build`
without network access. Don't run the browser suite.
