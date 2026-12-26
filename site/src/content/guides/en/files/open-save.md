---
title: "Opening and saving"
description: "Opening drawings and photos, saving .capy files, and working with several open drawings."
related: ["files/new", "files/export", "transform/move-transform", "start/undo"]
---

The commands on this page are in the **File** menu. In Sketch, open it from
**Main Menu** in the title bar.

## Opening a drawing or photo

Files open in separate tabs.

- `.capy` drawings.
- Photos in OpenEXR, TIFF, PNG, WebP, BMP, JPEG, GIF, HEIF and AVIF format.
- Photoshop (`.psd`, `.psb`), Clip Studio (`.clip`) and Procreate (`.procreate`) files open as layered drawings.

Do one of the following:

- Choose **File > Open…**. You can choose several files, except on Linux.
- Press **Ctrl+O**.
- In Paint and Photo, select **Open…** in the Commands toolbar.
- In the web editor or on Linux, drag files onto the drawing name or the tabs in the title bar.
- If you installed the web editor as an app, open a supported file with {appName} from your system.

## After opening a file from another app

The import report appears automatically if opening one layered file changes or skips anything.

- Choose **File > Import Report…** to see it again.
- If the report shows a saved image, select **Compare** to see it over the drawing.
- **Use Flattened Image** replaces the imported layers with the saved image in one undoable step.

See [which layers and effects change on import](/known-gaps/).

## Photos

A photo opens as a new drawing with a Paint layer named after the file. The drawing keeps the photo's original size, color profile and, by default, bit depth.

- An animated GIF or WebP opens its first frame.
- A photo can be up to 32768 pixels on each side.
- A CMYK photo without a color profile opens with the US Web Coated CMYK profile.
- HDR HEIF and AVIF photos can't be opened.

With **Untagged photos** set to **Ask** in
[Preferences](/docs/preferences/), a photo without a color profile opens the
**Choose image interpretation** dialog.

## Importing images as layers

You can add images to a drawing as new layers.

Do one of the following:

- Choose **File > Import Image as Layer…**.
- Press **Ctrl+Shift+O**.
- Drag images onto the canvas, or onto a row of the **Layers** panel.

Each image becomes an [Object layer](/docs/layers/types/) named after the file, above the selected layer, with
[transform handles](/docs/transform/move-transform/) for placing it. An image
larger than the canvas is scaled down to fit.

You can't import a `.capy` file. In the web editor, an image can be up to 512 MiB.

## Saving

Do one of the following:

- Choose **File > Save**.
- Press **Ctrl+S**.
- In Paint and Photo, select **Save** in the Commands toolbar.

### Saving in Drawings

**Save** keeps these drawings in **Drawings**.

- New drawings.
- Photos and other files brought in with **Import** in **Drawings**.
- Photoshop, Clip Studio, and Procreate files opened with **File > Open…**.
- `.capy` files and photos opened with **File > Open…** in a browser
  without a save file picker, such as Firefox or Safari.

On the web, **Drawings** uses browser storage by default.

Choose **File > Save a Copy…** for a separate `.capy` file. **Save** still writes
to **Drawings**. Firefox and Safari download the copy.

### Saving files opened from disk

These steps apply in the desktop and mobile apps and in browsers with a
save file picker.

- **Save** updates an opened `.capy` file. Chrome and Edge can ask for permission
  on the first save.
- A photo's first **Save** asks for a folder and name for a new `.capy` file.
  Later saves update the `.capy`. The source photo stays intact.

Choose **File > Save As…** for another `.capy` file. When you use a file
picker, **Save** updates the new file.

![The File menu.](shot:files/file-menu)

**Save** isn't available while a crop or a transform is open.

## What a .capy file keeps

A `.capy` file keeps every layer with its mask and settings, embedded Object source images and imported Paper textures, the filters, saved
selections and guides, the color space, bit depth and blending, and a photo's
EXIF, XMP and IPTC data. It doesn't keep the undo history, the view or the
active selection.

## View-only drawings

A `.capy` file that {appName} can't edit, including a file from an unsupported newer format or a damaged file, opens in a
dialog instead of a tab.

Select **Copy Original File…** for the original `.capy` file or **Export Preview Image…**
for a PNG of its preview. On the web, each button starts a download.

## Drawing tabs

![Three drawing tabs in the title bar, one marked as unsaved.](shot:files/drawing-tabs)

The title bar shows a tab for each open drawing. With only one drawing open, it
shows the drawing's name and size instead.

Select a tab to switch to its drawing, or use these keys:

| To | Web editor | Linux |
| --- | --- | --- |
| Show the previous drawing | **Alt+Page Up** | **Ctrl+Page Up** or **Ctrl+Shift+Tab** |
| Show the next drawing | **Alt+Page Down** | **Ctrl+Page Down** or **Ctrl+Tab** |
| Open the Drawings list | **Ctrl+Alt+D** | **Ctrl+Shift+A** |

In the web editor, drag a tab sideways to reorder the tabs.

A ● before a name marks unsaved changes. In a narrow title bar, the tabs become
one button that opens the Drawings list.

Each tab keeps its undo history, view and selection. Tabs aren't part of a workspace.

## Drawings…

![The Drawings list with three drawings.](shot:files/drawings-list)

You can see every open drawing in one list.

Do one of the following:

- Choose **File > Drawings…** or **Window > Drawings…**.
- In the web editor, right-click a tab.

Select a row to switch to its drawing, drag the grip at its left to reorder, or
select **×** to close the drawing. The tab order has its own **Undo tab order** and
**Redo tab order** at the bottom of the list.

## Closing a drawing

Do one of the following:

- Choose **File > Close**.
- Press **Ctrl+W**. In the web editor, press **Ctrl+Alt+W**.
- Select **×** on the drawing's tab.

If the drawing has unsaved changes, a dialog asks "Save changes to “*name*”?"
with **Cancel**, **Discard Changes** and **Save**.

When you close the last drawing, the web editor opens a new blank drawing. On
Linux, the window closes.

## Reopening after a restart

All open drawings, saved or not, reopen the next time you start {appName},
each with its undo history, view, selection and last export. Quitting {appName} doesn't ask you to save.

In the web editor, clearing the site's data deletes unsaved drawings.

After {appName} closes unexpectedly, the reopened drawings show "(recovered)"
after their name until you save them.

## New Window

On Windows, macOS, Linux and iPad, **File > New Window** (**Ctrl+Shift+N**)
opens another window with its own drawings.
