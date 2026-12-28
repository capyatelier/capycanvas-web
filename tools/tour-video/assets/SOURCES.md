# Where these files come from

Every photo and artwork here is also on the site's credits page,
`site/src/data/credits.mjs`. Add a file to both lists in the same change.

## Artwork

| File | Work | Artist | Licence | Changes |
| --- | --- | --- | --- | --- |
| `shared/shuttle-launch.jpg` | [Shuttle Launch, Fedora 43 wallpaper](https://gitlab.com/fedora/design/team/release-artwork/default-wallpaper/-/issues/22) | Madeline Peck, Fedora Design Team, 2025 | CC BY-SA 4.0 | Cropped and mirrored |
| `liquify/green-valley.jpg` | [Green Valley, Fedora 37 wallpaper](https://src.fedoraproject.org/rpms/f37-backgrounds) | Fedora Design Team, 2022 | CC BY-SA 4.0 | Cropped |
| `effects/misty-island.jpg` | [Misty Island, Fedora 26 wallpaper](https://fedoraproject.org/wiki/Wallpapers) | Kyle R. Conway, Máirín Duffy, Fedora Design Team, 2017 | CC BY-SA 4.0 | Cropped |
| `effects/scarlet-tree.jpg` | [Scarlet Tree, KDE Plasma wallpaper](https://invent.kde.org/plasma/plasma-workspace-wallpapers/-/tree/master/ScarletTree) | axo1otl | CC BY-SA 4.0 | Cropped |
| `hdr/jellyfish.jpg` | [Discomedusae, from Kunstformen der Natur](https://commons.wikimedia.org/wiki/File:Haeckel_Discomedusae_8.jpg) | Ernst Haeckel, 1904 | Public domain | One jellyfish cut out and turned, set on dark blue |
| made by `speed/paris.py` | [Turgot map of Paris](https://commons.wikimedia.org/wiki/File:Turgot_map_of_Paris_-_Norman_B._Leventhal_Map_Center.jpg) | Louis Bretez, Claude Lucas, 1739, scanned by the Norman B. Leventhal Map Center | Public domain | Paper brightened. The scan is 895 MB, so the recipe downloads it instead of keeping it here |
| `effects/lemons-oranges-rose.jpg` | [Still Life with Lemons, Oranges and a Rose](https://commons.wikimedia.org/wiki/File:Francisco_de_Zurbar%C3%A1n_-_Still_Life_with_Lemons,_Oranges_and_a_Rose.jpg) | Francisco de Zurbarán, 1633 | Public domain | Cropped |

Clips made from the CC BY-SA 4.0 artwork are CC BY-SA 4.0 too.

## Photos

| File | Photo | Photographer | Licence | Changes |
| --- | --- | --- | --- | --- |
| `photo/marble.jpg`, `effects/marble-head.jpg` | [Portrait Head of a Youth, 14–68](https://www.artic.edu/artworks/262) | The Art Institute of Chicago | CC0 | Cropped and enlarged |
| `photo/marble-pimple.jpg` | [Portrait Head of a Youth, 14–68](https://www.artic.edu/artworks/262) | The Art Institute of Chicago | CC0 | Cropped lower than `photo/marble.jpg`, with two pimples added on one cheek for the Frequency separation clip. `photo/marble-pimple/make.py` makes it from the museum's photo and `pimples.png`, a close-up of the cheek with the pimples added by image generation |
| `photo/dahlia.jpg` | [Macro Flower](https://stocksnap.io/photo/macro-flower-LBA8TQASNP) | Kelly Ishmael | CC0 | Cropped, contrast and color lowered |
| `photo/bowl.jpg` | [Food Bowl](https://stocksnap.io/photo/food-bowl-MAV40P63HW) | Peter Hershey | CC0 | Cropped, grain smoothed |
| `photo/ladder.jpg` | [Old Door](https://stocksnap.io/photo/old-door-GQVQESD35N) | Nathalie E. Julien | CC0 | Cropped, the ladder completed by mirroring, the plaster behind it rebuilt |
| `photo/car.jpg` | [Vintage Car](https://stocksnap.io/photo/vintage-car-7S5XVTZ2OU) | Kace Rodriguez | CC0 | Cropped, the maker's badge painted out |
| `photo/bay.jpg` | [Table Mountain 1](https://polyhaven.com/a/table_mountain_1) | Greg Zaal, Poly Haven | CC0 | One view of the panorama, highlights softened |
| `photo/ridge.jpg` | [Cape Hill](https://polyhaven.com/a/cape_hill) | Greg Zaal, Poly Haven | CC0 | One view of the panorama, more color and contrast |
| `hdr/neon.avif` | [Neon Photostudio](https://polyhaven.com/a/neon_photostudio) | Sergej Majboroda, Poly Haven | CC0 | One view of the panorama |
| `hdr/street.avif` | [Cobblestone Street Night](https://polyhaven.com/a/cobblestone_street_night) | Greg Zaal, Poly Haven | CC0 | One view of the panorama |
| `hdr/sunset.avif` | [Venice Sunset](https://polyhaven.com/a/venice_sunset) | Greg Zaal, Poly Haven | CC0 | One view of the panorama, the sun made less bright |
| `hdr/skyline.avif` | [Shanghai Bund](https://polyhaven.com/a/shanghai_bund) | Greg Zaal, Poly Haven | CC0 | One view of the panorama |
| `hdr/fire.avif` | [The Sky Is On Fire](https://polyhaven.com/a/the_sky_is_on_fire) | Greg Zaal, Poly Haven | CC0 | One view of the panorama |

## Our own

- `pen/strokes.json.gz` and `paint/alla-prima.json.gz`: pen strokes recorded in
  the app for these videos.
- `comic/ribbon.json` and `vector/loose-curves.json`: line drawings made for
  these videos.
- `comic/ink-scan.jpg`: a rosette drawn with the app's G-Pen, set on generated
  paper.
