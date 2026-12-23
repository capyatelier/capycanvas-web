# Google Play listing

`en-US/` contains the English listing text, the 512 × 512 icon, the 1024 × 500 feature
graphic and the eight captioned store pictures for each slot, in numbered order.
`manifest.json` records each picture's hash and the app commit it was captured from.
The text comes from `store/description.json` and the pictures from the store screenshot
harness (`site/scripts/store/screens/`): phone pictures from the Pixel emulator, the
rest from the Android tablet emulator.

| Console slot | Directory | Size |
| --- | --- | --- |
| Phone | `en-US/phone/` | 1080 × 1920 |
| 7-inch tablet | `en-US/tablet-7-inch/` | 2560 × 1440 |
| 10-inch tablet | `en-US/tablet-10-inch/` | 2560 × 1440 |
| Desktop | `en-US/desktop/` | 2560 × 1440 |

All pictures are opaque PNGs under 8 MB. Desktop pictures need a manual Console upload,
because Google's image API has no desktop slot. No video or XR capture is supplied;
leave those optional fields empty.

## Publish

Run **Actions → Publish Google Play listing** on `main`. Select `validate` to
upload and check a temporary API edit, which is discarded after validation.
Select `publish` to commit the verified edit for Google review. The workflow
changes the English text, icon, feature graphic, and phone/tablet screenshots
for `art.capycanvas.editor`; it preserves any existing video URL.

```sh
node site/scripts/store/google-play.mjs check
node --test tests/google-play.test.mjs
gh workflow run google-play.yml --repo capyatelier/capycanvas-web -f mode=publish
```

The `google-play` GitHub environment permits only `main` and holds two variables:
`GCP_WORKLOAD_IDENTITY_PROVIDER` and `GCP_SERVICE_ACCOUNT`. The provider must trust
only this repository's numeric ID, the `google-play` environment, and `main`.
Its service account must be invited to Play Console with **Manage store presence**
permission for Capy Canvas. Authentication uses Workload Identity Federation;
no private JSON key is needed.

The publisher checks image hashes, verifies uploaded image order and listing
text, and validates the API edit before committing. It refuses to cancel a
review already in progress. Google may include other pending Console changes
when committing an edit: coordinate listing publication with Console edits.
A successful commit is not proof of review approval or public availability.
The workflow saves the previous listing, previous image URLs, uploaded hashes,
and edit result in the `google-play-publish` run artifact.

Capture sources and raw state snapshots remain local artifacts in the app checkout;
the website's `artifacts/google-play/` holds the complete local upload pack and source copies.
Replace the screenshots with `google-play.mjs stage` (see
[store release content](../README.md)), which rewrites their manifest hashes, and look at
every picture again before publishing. Do not include keys, tokens, or API reports here.

Google references: [API setup](https://developers.google.com/android-publisher/getting_started),
[image slots](https://developers.google.com/android-publisher/api-ref/rest/v3/AppImageType),
[edit behavior](https://developers.google.com/android-publisher/concurrency-considerations).

Generated localizations and native multilingual screenshot packs use the same
publisher with explicit `--listings`, `--captures` and `--locale` options; see
[store release content](../README.md).
