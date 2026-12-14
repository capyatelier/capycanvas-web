---
title: "Anpassen und Exportieren"
description: "Phase 3 des Tutorials zur Fotobearbeitung: Tonwert- und Farbanpassungen auf Filterebenen und ein JPEG-Export."
related: ["filters/how-filters-apply", "filters/tone", "selections/working", "files/export"]
---

In dieser Phase entstehen über dem Foto Filterebenen für Tonwerte und Farbe
sowie ein JPEG für das Web.

## 1. Kurven hinzufügen

Wählen Sie *Retouch* aus. Filter, die Sie über das Menü **Filter** hinzufügen,
kommen dann direkt über *Retouch* und verändern sowohl *Retouch* als auch das
Foto ([Wie Filter wirken](/de/docs/filters/how-filters-apply/)).

Wählen Sie **Filter > Tonwert > Kurven**. Über *Retouch* erscheint eine Ebene
**Kurven**, und ihre Einstellungen öffnen sich im Bedienfeld **Eigenschaften**.
Setzen Sie auf der Kurve **RGB** einen Punkt in den Tiefen und ziehen Sie ihn
nach unten, setzen Sie dann einen Punkt in den Lichtern und ziehen Sie ihn nach
oben ([Tonwertfilter](/de/docs/filters/tone/)).

![Das Bedienfeld Eigenschaften mit einer S-förmigen RGB-Kurve in Kurven.](shot:photo/adjust-curves)

## 2. Dynamik hinzufügen

Wählen Sie **Filter > Farbe > Dynamik** und stellen Sie im Bedienfeld
**Eigenschaften** **Dynamik** auf 25 ([Farbfilter](/de/docs/filters/color/)).
Die Ebene **Dynamik** erscheint über **Kurven**.

## 3. Tiefen/Lichter hinzufügen

Wählen Sie **Filter > Tonwert > Tiefen/Lichter**. Stellen Sie **Tiefen** im Panel **Eigenschaften** auf 35 %. Die Ebene **Tiefen/Lichter** erscheint über **Dynamik** und bleibt ausgewählt.

## 4. Die Korrektur auf den Felsen maskieren

Würden Sie die Tiefen des ganzen Fotos aufhellen, würde der schwarze
Hintergrund grau. Das Beispiel hellt sie nur im Stein auf.

1. Drücken Sie **M**, oder wählen Sie in der Werkzeugleiste Werkzeuge **Lassoauswahl** aus, und ziehen Sie eine Linie um den Stein.
2. Wählen Sie **Auswahl > Auswahlkante weichzeichnen…**, oder wählen Sie in der Auswahlleiste **Verfeinern** aus und wählen Sie **Weiche Kante…** ([Mit Auswahlen arbeiten](/de/docs/selections/working/)).
3. Stellen Sie **Radius der weichen Kante** auf 20 px und wählen Sie **Anwenden** aus.
4. Wählen Sie **Maske > Maske: Auswahl zeigen** in der Auswahlleiste.

![Die Auswahlleiste mit Maske neben der Auswahl um den Felsen.](shot:photo/adjust-bar)

Die Auswahl wird zur Maske der Ebene **Tiefen/Lichter**. Nur der Felsen ändert sich.

## 5. Zeichnung speichern

Wählen Sie **Datei > Speichern** oder drücken Sie **Strg+S**.

In Firefox und Safari wird die Zeichnung unter **Zeichnungen** gespeichert. Wählen Sie **Datei > Kopie speichern…**, um eine `.capy`-Datei herunterzuladen. Wenn beim ersten Speichern ein Dateidialog erscheint, wählen Sie einen Ordner und einen Namen für die neue `.capy`-Datei.

Die `.capy`-Datei enthält das Originalfoto, die Ebenen, die Masken und die Filter ([Öffnen und Speichern](/de/docs/files/open-save/)).

## 6. JPEG exportieren

1. Wählen Sie **Datei > Exportieren…** oder drücken Sie **Strg+Umschalt+E**.
2. Lassen Sie **Ziel** auf **Web / Teilen** und stellen Sie **Format** auf **JPEG-Bild**.
3. Stellen Sie **Pixelgröße** auf **In Grenzen einpassen** und lassen Sie **Maximale Breite (px)** und **Maximale Höhe (px)** auf 2048.
4. Wählen Sie **Datei auswählen…**. In Firefox und Safari wird die JPEG-Datei heruntergeladen. Wenn sich ein Dateidialog öffnet, wählen Sie einen Ordner und einen Namen.

![Die Exporteinstellungen mit Web / Teilen, JPEG-Bild, Qualität 90 und In Grenzen einpassen.](shot:photo/export-jpeg)

Das Exportieren verändert die Zeichnung nicht
([Bilder exportieren](/de/docs/files/export/)).
