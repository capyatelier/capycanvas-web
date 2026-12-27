# Asset and dependency notices

The production website is static HTML, CSS, images, and the site's own browser
scripts. System fonts are requested by name; no font files are bundled. Chrome
is used for local browser checks and is not distributed with the site.

Astro, `@astrojs/check`, `@types/node`, and `pngjs` are MIT-licensed build/test
dependencies; TypeScript is Apache-2.0. Exact versions and transitive dependencies
are recorded in `package-lock.json`. Their licenses remain in the installed
packages and are not replaced by this project's license or branding terms.

## Capy Canvas application assets

The capybara SVG, rounded favicon, and genuine application screenshots originate from
<https://github.com/capyatelier/capycanvas>, copyright (c) 2026 Zack Drach and
Capy Canvas contributors. Original application code and non-brand assets are
MIT OR Apache-2.0; the mark is subject to the separate terms in BRANDING.md.
Copies of both standard licenses and the branding terms accompany the built site.
`site/public/assets/capybara.svg` is the application's
`apps/layer-web/icons/layer-zen-looking-up-symbolic.svg`.
`site/public/assets/favicon.png` is the application's packaged `icon-32.png`, generated
by `apps/layer-web/package.mjs` with rounded corners and a gray background.
`site/public/assets/capture.json` records the application source revision used for each
screenshot. `site/scripts/capture.mjs` reproduces the watercolor squiggles through
browser pen events and the application's real brush engine. No external artwork is used.

## GitHub mark

The GitHub mark in `site/src/lib/icons.ts` and generated inner-page HTML identifies a
link to the official project repository. GitHub owns the mark. Its use does not
imply endorsement. It is excluded from this project's MIT/Apache and branding
grants. See <https://github.com/logos> and
<https://docs.github.com/en/site-policy/content-removal-policies/github-trademark-policy>.

## App Store badge

The "Download on the App Store" and "Download on the Mac App Store" badges in
`site/public/assets/badges/` are Apple's official artwork, downloaded unmodified in
each site language from <https://toolbox.marketingtools.apple.com/>. They link to
Capy Canvas on the App Store and the Mac App Store.
Apple owns the App Store mark and badge; their use does not imply
endorsement, and they are excluded from this project's MIT/Apache and branding
grants. See <https://developer.apple.com/app-store/marketing/guidelines/>.

The Google Play and Microsoft Store badges in the same directory are also official,
localized artwork from <https://play.google.com/intl/en_us/badges/> and
<https://get.microsoft.com/>. The Google Play badges have their transparent margins
trimmed. The Microsoft Store dark badges have a black background and gray border to
match the other badges; Microsoft serves its light badge for Portuguese (Brazil), so
that dark badge applies Microsoft's own light-to-dark color changes. Their respective
owners retain their rights; these badges are excluded from the project's MIT/Apache
and branding grants.

Other interface symbols are original geometric SVGs under MIT OR Apache-2.0.
Platform names identify planned compatibility; their owners retain their rights.

## Pictures by other artists and the owner's photos

The Credits page (`/credits/` in every language, built from
`site/src/data/credits.mjs`) lists every picture by someone other than Capy
Atelier that the website, the app store screenshots or the app show, with its
title, artist, date, source and license. Keep that file and this section in
step.

- **Where they appear.** `site/scripts/capture/files/` holds the sample files
  opened in the home page's Files video. The store screenshots open some of the
  same pictures, saved as `.capy` in `site/scripts/store/screens/drawings/`, and
  show the others in the gallery (`site/scripts/store/screens/library.json`).
  The app adds three public domain paintings to an empty gallery on first start;
  the app repository's `docs/development/publication.md` records their sources.
- **Licenses.** Ten pictures are under Creative Commons licenses: the Fedora
  wallpapers and Scarlet Tree under [CC BY-SA 4.0][by-sa-4], David Revoy's
  pictures under [CC BY 4.0][by-4] and I see stars under [CC0 1.0][cc0]. The
  paintings and prints are in the public domain or CC0. These pictures keep their
  own licenses and are excluded from this project's MIT/Apache grants.
- **Changes.** Each picture is resized (1024 pixels on its long edge at most in
  the Files video; Green Valley 1600) and saved in a layered file format. One store screenshot shows Shuttle Launch with the
  Halftone filter applied to half of it. Any modified images are CC BY-SA 4.0.
  The Credits page shows a 480-pixel thumbnail of each original
  (`site/public/assets/credits/`).
- **The owner's photos.** The aquarium and terrarium photographs
  (`site/scripts/capture/files/photos/`, `site/scripts/capture/photo/terrarium.jpg`
  and `site/scripts/capture/showcase/NDF_4717.jpg`) are by Zack Drach and licensed
  under [CC BY 4.0][by-4], apart from this project's MIT/Apache grants.
- **Store descriptions** end with a credit line pointing to the Credits page
  (`credit` in `store/description.json`).

[by-sa-4]: https://creativecommons.org/licenses/by-sa/4.0/
[by-4]: https://creativecommons.org/licenses/by/4.0/
[cc0]: https://creativecommons.org/publicdomain/zero/1.0/

## Design reference

<https://ghostty.org/> inspired the screenshot-first homepage composition.
No Ghostty source code, text, imagery, or font files are included in the site.
