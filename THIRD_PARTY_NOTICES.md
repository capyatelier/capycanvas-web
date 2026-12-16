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

The "Download on the App Store" badges in `site/public/assets/badges/` are Apple's
official artwork, downloaded unmodified in each site language from
<https://toolbox.marketingtools.apple.com/>. They link to Capy Canvas on the App Store, and Apple's TestFlight app on
the Beta program page. Apple owns the App Store mark and badge; their use does not imply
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

## Pictures in the Files video

`site/scripts/capture/files/` holds the sample files opened in the home page's
Files video. Each picture is resized to 1024 pixels on its long edge at most
(Green Valley to 1600) and saved in a layered file format; nothing else is
changed. The pictures keep the licenses below and are excluded from this
project's MIT/Apache grants.

Drawings (`drawings/`):

| File | Picture | Artist | License |
| --- | --- | --- | --- |
| `green-valley` | [Fedora 37 wallpaper, day](https://src.fedoraproject.org/rpms/f37-backgrounds) | Fedora Design Team | [CC BY-SA 4.0][by-sa-4] |
| `river-and-bridge` | [Fedora 42 wallpaper, day](https://src.fedoraproject.org/rpms/f42-backgrounds) | Fedora Design Team | [CC BY-SA 4.0][by-sa-4] |
| `forest-pond` | [Fedora 34 wallpaper, day](https://src.fedoraproject.org/rpms/f34-backgrounds) | Fedora Design Team | [CC BY-SA 4.0][by-sa-4] |
| `shuttle-launch` | [Fedora 43 wallpaper, day](https://src.fedoraproject.org/rpms/f43-backgrounds) | Fedora Design Team | [CC BY-SA 4.0][by-sa-4] |
| `misty-island` | [Fedora 26 wallpaper](https://src.fedoraproject.org/rpms/f26-backgrounds) | Fedora Design Team | [CC BY-SA 4.0][by-sa-4] |
| `waves` | [waves, Fedora 24 supplemental wallpaper](https://src.fedoraproject.org/rpms/f24-backgrounds) | ali4129 | [CC BY-SA 4.0][by-sa-4] |
| `scarlet-tree` | [Scarlet Tree, KDE Plasma wallpaper](https://invent.kde.org/plasma/plasma-workspace-wallpapers) | axo1otl | [CC BY-SA 4.0][by-sa-4] |
| `i-see-stars` | [I see stars, Fedora 30 supplemental wallpaper](https://src.fedoraproject.org/rpms/f30-backgrounds) | haven1 | [CC0 1.0][cc0] |
| `spooky-cute-house` | [Spooky Cute House](https://commons.wikimedia.org/wiki/File:2021-05-19_Spooky-Cute-House_by-David-Revoy.jpg) | David Revoy, www.davidrevoy.com | [CC BY 4.0][by-4] |
| `cottage` | [Pepper&Carrot cottage](https://commons.wikimedia.org/wiki/File:Pepper%26Carrot_cottage.jpg) | David Revoy, www.davidrevoy.com | [CC BY 4.0][by-4] |

Paintings (`paintings/`), all in the public domain or CC0:

| File | Picture | Artist | Source |
| --- | --- | --- | --- |
| `shower-below-the-summit` | Shower Below the Summit, about 1830–33 | Katsushika Hokusai | [Art Institute of Chicago, CC0](https://www.artic.edu/artworks/87008) |
| `plovers` | Plovers Flying Across a River above Snow-Laden Reeds, 1909–10 | Kamisaka Sekka | [Art Institute of Chicago, CC0](https://www.artic.edu/artworks/127733) |
| `young-hare` | Young Hare, 1502 | Albrecht Dürer | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Albrecht_D%C3%BCrer_-_Hare,_1502_-_Google_Art_Project.jpg) |
| `lemons-oranges-rose` | Still Life with Lemons, Oranges and a Rose, 1633 | Francisco de Zurbarán | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Francisco_de_Zurbar%C3%A1n_-_Still_Life_with_Lemons,_Oranges_and_a_Rose.jpg) |
| `wild-strawberries` | Wild Strawberries in a Wan-Li Bowl, 1704 | Adriaen Coorte | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Wild_Strawberries_in_a_Wan_Li_Bowl_LACMA_M.2009.106.5.jpg) |
| `asparagus` | Still Life of Asparagus, 1703 | Adriaen Coorte | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Adriaen_Coorte_-_Still_Life_of_Asparagus_-_Fitzwilliam.jpg) |
| `discomedusae` | Discomedusae, 1904 | Ernst Haeckel | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Haeckel_Discomedusae_8.jpg) |
| `youth` | The Ten Largest, No. 3, Youth, 1907 | Hilma af Klint | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Hilma_af_Klint_-_The_Ten_Largest_No._3_-_Youth_-_1907.jpg) |
| `suprematism` | Non-Objective Composition (Suprematism), 1916–17 | Olga Rozanova | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Non-Objective_Composition_(Suprematism)_(Rozanova,_1916-1917)_-_anagoria.jpg) |

The aquarium photographs (`photos/`) are supplied by Capy Atelier for this video.

[by-sa-4]: https://creativecommons.org/licenses/by-sa/4.0/
[by-4]: https://creativecommons.org/licenses/by/4.0/
[cc0]: https://creativecommons.org/publicdomain/zero/1.0/

## Design reference

<https://ghostty.org/> inspired the screenshot-first homepage composition.
No Ghostty source code, text, imagery, or font files are included in the site.
