# Store release content

Screenshot and listing tools live in `site/scripts/store/`. The app repository owns
package builds, signing and binary delivery. This repository owns the store
screenshots, their artwork and scenes, listing overrides and reviewed marketing assets.

`description.json` holds the store text in every language: the short description
(`summary`, at most 80 characters, which Google Play shows under the app name), the
description's opening paragraph (`about`), its bullet list (`features`, also the
Microsoft Store feature list), the credit line for the artwork in the screenshots
(`credit`, where `{url}` becomes the Credits page's address in that language) and the
eight screenshot captions (`captions`, by scene). The app's `store.ftl` files carry the
same text for the Flatpak metainfo, so change both together.
`site/scripts/store/copy.mjs` puts them together. Keep it in line with the home page:
when the home page changes what we say about a feature, change the bullet too, and
translate every change into all 15 languages.

`locales.json` maps each language to its store locale codes and the site's, and holds
the Apple subtitle (at most 30 characters) and the Windows title and hardware
requirements. App names and keywords come from the app's AppStream metadata.
Generated listings and composed pictures stay in ignored `artifacts/` until a store
tool stages them.

## Generate listing copy

From this repository, with Python 3.11+ and the app checkout:

```sh
python3 site/scripts/store/listings.py --app-repo ../capycanvas \
  --output artifacts/store-prep/listings.json
node --test tests/google-play.test.mjs tests/store-prep.test.mjs
```

Generation fails on a missing translation, duplicate locale mapping or exceeded
store text limit. Store-specific copy changes belong in `locales.json`; app-wide
copy changes belong in AppStream. Output files must be new.

## Screenshots

The store screenshots are captured and composed by the scripts in
[`site/scripts/store/screens/`](../site/scripts/store/screens/README.md). Each compose
run writes the pictures for one platform and `<platform>.json` beside them:
`android.json` for Google Play, `ios.json` and `mac.json` for Apple, `windows.json` for
the Microsoft Store and `linux.json` for our Flatpak repository. It has `schema: 2`, the
`platform`, the `appRevision` the screens came from, the `layoutsSha256` of the layouts,
and `pictures`. Each picture has its `form`, `device`, `position`, `scene`, `language`,
`caption`, `file`, `width`, `height` and `sha256`. The tools below refuse a set with a
gap, a repeated scene, a changed file or a picture with transparency.

Look at every picture at full size before handing it to a store. The composed pictures
stay in ignored `artifacts/` until a store tool stages them.

## Google Play

`store/google-play/` holds the reviewed English pack: listing text, icon, feature
graphic and the screenshots, which the **Publish Google Play listing** workflow sends.
Put the composed pictures in it, look at them again there, and check the pack:

```sh
node site/scripts/store/google-play.mjs stage --pictures artifacts/store-pictures/android/android.json
node site/scripts/store/google-play.mjs check
node --test tests/google-play.test.mjs
```

`stage` puts the phone pictures in the phone slot and the tablet pictures in both tablet
slots and the desktop slot, numbered in order, and rewrites `manifest.json` with their
hashes and app commit. It keeps the icon and the feature graphic. Commit the pack, then
run the workflow by hand from `main` (see [the English pack](google-play/README.md));
pushing doesn't send anything.

The publisher also takes selected generated localizations, with optional pictures.
`check` is entirely local; `validate` uploads into one owned temporary edit and discards
it. `publish` commits that edit and can send listing changes for Google review. Supply a
short-lived `GOOGLE_PLAY_TOKEN` from an authorized account or the existing Workload
Identity workflow, never a checked-in service-account key.

```sh
node site/scripts/store/google-play.mjs check \
  --listings artifacts/store-prep/listings.json \
  --pictures artifacts/store-pictures/android/android.json --locale en-US
node site/scripts/store/google-play.mjs validate \
  --listings artifacts/store-prep/listings.json --locale ja-JP
```

Omit `--pictures` for text only. A locale takes the pictures in its own app language.
Explicit locales preserve English unless selected; selected listings retain existing
video URLs. Screenshot updates preserve icons and feature graphics. The publisher
verifies text and screenshot hashes/order and checks that unselected listings, tracks
and app details remain unchanged. It never cancels an active review.

## Microsoft Store

Use Partner Center's **Store listings → Export listing** to obtain a fresh full
CSV after adding the desired listing languages. Build from that export:

```sh
python3 site/scripts/store/windows.py --export /path/to/current-export.csv \
  --listings artifacts/store-prep/listings.json --locale en-us --text \
  --output artifacts/windows-text
python3 site/scripts/store/windows.py --export /path/to/current-export.csv \
  --listings artifacts/store-prep/listings.json --locale en-us \
  --pictures artifacts/store-pictures/windows/windows.json --limit 1 \
  --output artifacts/windows-image-test
```

Each picture's caption becomes its screenshot caption. A locale takes the pictures in
its own app language, and fails if there are none.
Select the generated `listing-import` folder in **Import listings → Import
folder** at [Partner Center](https://partner.microsoft.com/en-us/dashboard/apps-and-games).
Use `--limit 1` for a small test; by default every picture goes, up to ten. Export
again after a successful import before preparing the next batch. An older CSV
can overwrite newer changes even when its existing image URLs remain valid.

The builder retains every row, locale column, list entry and existing image URL;
it changes only selected text or screenshot cells. Sparse image-only CSVs can
clear features, keywords and hardware lists despite omitted rows. Never drop
those rows. Exported URLs can contain private access parameters: CSVs, generated
import folders and account snapshots stay local with restricted permissions.

First drafts may reject submission API edits until a submission has completed.
Use the supported portal CSV path; do not delete the draft or submit a dummy
package to unlock API access. Folder import does not submit certification or
publish packages. Check the saved listing after portal validation.

## Apple

The metadata tool discovers editable draft and localization IDs from the app ID,
version and platform. It defaults to a read-only plan. A valid short-lived App
Store Connect JWT is supplied through `APP_STORE_CONNECT_TOKEN` at runtime.

```sh
python3 site/scripts/store/apple.py metadata --app-id APP_ID --version VERSION \
  --platform IOS --platform MAC_OS --locale ja --locale fr-FR \
  --listings artifacts/store-prep/listings.json --output artifacts/apple-plan.json
```

After reviewing the plan, run again with a new `--output` and `--apply` to save
and read back selected metadata. It preserves other languages, build selection,
release options and review submissions. Account privacy declarations, trader
status, agreements, pricing and reviewer contacts are separate portal decisions.

Plan screenshot uploads with the current
[image asset and placement API](https://developer.apple.com/documentation/appstoreconnectapi/uploading-and-managing-image-assets):

```sh
python3 site/scripts/store/apple_assets.py --app-id APP_ID --version VERSION \
  --manifest artifacts/store-pictures/ios/ios.json \
  --manifest artifacts/store-pictures/mac/mac.json \
  --locale en-US --output artifacts/apple-images-plan.json
```

The default is a read-only plan. Review it, then repeat with a new `--output` and
`--apply` to upload, place and read back the selected screenshots. Omit `--locale`
to select every supplied picture. Each selected device/language group takes every
picture of its set, in order. Use `--phase images` to stage a reviewed subset in the
asset library without changing screenshot placements.

The uploader resolves display specifications and count limits from Apple's live
reference data. It verifies hashes, native dimensions, positive processing
states and saved placement order. Repeated uploads reuse matching asset hashes.
Existing screenshots that differ require explicit `--replace`, which affects
only selected groups and rejects concurrent changes detected before placement.
Fresh parent checks require editable drafts. Upload progress and API snapshots
stay private; use a fresh short-lived `APP_STORE_CONNECT_TOKEN` for each run.
Build selection, submission for review and public release remain separate.

## Flatpak

Capy Canvas has its own Flatpak repository, not Flathub. Software centers show the
pictures the app's AppStream metainfo
(`apps/layer-linux-gpu/art.capycanvas.CapyCanvas.metainfo.xml` in the app repository)
links to. To replace them:

```sh
node site/scripts/store/flatpak.mjs stage --pictures artifacts/store-pictures/linux/linux.json
```

`stage` replaces `site/public/store/flatpak/` with the pictures in every language of the
manifest, named `<language>/<position>-<scene>.png`, and a `manifest.json`. Every
language needs the same scenes as English. It prints the metainfo's `<description>`,
the same text as the other stores in every language, and its English `<screenshots>`
entries; the app's `tools/build/app_names.py` adds each language's captions and images.
The pictures go live at `https://capycanvas.art/store/flatpak/` when the site deploys,
and in software centers once the app's metainfo links to them.

## Publication boundary

Check in reusable scripts, their tests, public overrides, canonical artwork and
current workflow instructions. Keep keys, tokens, profiles, signed URLs, CSV
exports, raw API responses, reviewer contacts, compliance answers, temporary
device settings, logs and diagnostic screenshots out of source. Do not load
credentials or a particular maintainer's home directory at module import time.
