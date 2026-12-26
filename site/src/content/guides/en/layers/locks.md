---
title: "Layer locks"
description: "The four layer locks and what each one stops."
related: ["layers/settings", "layers/panel", "layers/merging", "transform/move-transform"]
---

Locks keep parts of a layer from changing. The four locks work independently, and
you can turn on any of them together.

## Alpha lock

You can lock the transparency of a paint layer. Brushes then change only
pixels that are already painted.

Do one of the following:

- Select the layer, then select **Alpha lock** in the Layers panel header.
- Open the layer's menu and choose **Layer Settings > Alpha lock**.
- Swipe the row to the right with a pen or a finger.

While Alpha lock is on, an alpha lock icon appears at the right of the row.

**Fill** and **Gradient** keep the transparency too, and the **Eraser** has no
effect.

## Lock position

You can pin a layer in place and still paint on it. The layer then can't be
moved, transformed or aligned. On a group, the lock covers every layer in it.

Open the layer's menu and choose **Layer Settings > Lock position**.

## Lock pixels

You can protect the paint on a paint layer and still move it. Nothing can
paint on, erase or cut its pixels, and it can't be merged.

Open the layer's menu and choose **Layer Settings > Lock pixels**.

While either lock is on, a hollow lock icon appears on the row.

## Lock editing

You can lock a layer so that it can't be painted on or changed.

Do one of the following:

- Select the layer, then select **Lock editing** in the Layers panel header.
- Open the layer's menu and choose **Layer Settings > Lock editing**.
- For a selection layer, choose **Lock Editing** from its menu.

When a layer is locked, a lock icon appears on its row.

You can't paint on, rename, delete or mask a locked layer, change its opacity
or blend mode, or add a filter to it. Locking a group locks every layer in it.
You can't turn off **Lock editing** on a layer inside a locked group.
