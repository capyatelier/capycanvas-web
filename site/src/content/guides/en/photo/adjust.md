---
title: "Adjusting and exporting"
description: "Stage 3 of the photo editing tutorial: tone and color adjustments on filter layers, and a JPEG export."
related: ["filters/how-filters-apply", "filters/tone", "selections/working", "files/export"]
---

This stage produces filter layers for tone and color above the photo, and a
JPEG for the web.

## 1. Add Curves

Select *Retouch*. Filters you add from the **Filter** menu then go directly
above *Retouch* and change both *Retouch* and the photo
([How filters apply](/docs/filters/how-filters-apply/)).

Choose **Filter > Tone > Curves**. A **Curves** layer appears above *Retouch*,
and its settings open in the **Properties** panel. On the **RGB** curve, add a
point in the shadows and drag it down, then add a point in the highlights and
drag it up ([Tone filters](/docs/filters/tone/)).

![The Properties panel with an S-shaped RGB curve in Curves.](shot:photo/adjust-curves)

## 2. Add Vibrance

Choose **Filter > Color > Vibrance**, and set **Vibrance** to 25 in the
**Properties** panel ([Color filters](/docs/filters/color/)). The **Vibrance**
layer appears above **Curves**.

## 3. Add Shadows/Highlights

Choose **Filter > Tone > Shadows/Highlights**. Set **Shadows** to 35% in the
**Properties** panel. The **Shadows/Highlights** layer appears above
**Vibrance** and remains selected.

## 4. Mask the adjustment to the rock

Lifting the shadows of the whole photo would turn the black background gray.
The example lifts them in the rock only.

1. Press **M**, or select **Lasso selection** in the Tools toolbar, and draw around the rock.
2. Choose **Select > Feather Selection…**, or select **Refine** in the selection bar and choose **Feather…** ([Working with selections](/docs/selections/working/)).
3. Set **Feather radius** to 20 px and select **Apply**.
4. Choose **Mask > Mask: reveal selection** on the selection bar.

![The selection bar with Mask beside the selection around the rock.](shot:photo/adjust-bar)

The selection becomes the mask of the **Shadows/Highlights** layer. Only
the rock changes.

## 5. Save the drawing

Choose **File > Save** or press **Ctrl+S**.

In Firefox and Safari, the drawing saves in **Drawings**. Choose **File > Save a Copy…**
to download a `.capy` file. If a file picker opens on the first save, choose a
folder and name for the new `.capy` file.

The drawing keeps the original photo, layers, masks, and filters
([Opening and saving](/docs/files/open-save/)).

## 6. Export a JPEG

1. Choose **File > Export…**, or press **Ctrl+Shift+E**.
2. Leave **Destination** set to **Web / Share**, and set **Format** to **JPEG image**.
3. Set **Pixel size** to **Fit within bounds**, and leave **Maximum width (px)** and **Maximum height (px)** at 2048.
4. Select **Choose File…**. In Firefox and Safari, this downloads the JPEG. If a file picker
   opens, choose a folder and name.

![The export settings with Web / Share, JPEG image, Quality 90 and Fit within bounds.](shot:photo/export-jpeg)

Exporting doesn't change the drawing
([Exporting images](/docs/files/export/)).
