---
title: "Öffnen und Speichern"
description: "Zeichnungen und Fotos öffnen, .capy-Dateien speichern und mit mehreren geöffneten Zeichnungen arbeiten."
related: ["files/new", "files/export", "transform/move-transform", "start/undo"]
---

Die Befehle auf dieser Seite stehen im Menü **Datei**. Im Arbeitsbereich Skizze öffnen Sie es über
**Hauptmenü** in der Titelleiste.

## Eine Zeichnung oder ein Foto öffnen

Sie können `.capy`-Zeichnungen und Fotos in OpenEXR, TIFF, PNG, WebP, BMP, JPEG, GIF, HEIF und AVIF öffnen. Jede Datei öffnet sich in einem eigenen Reiter.

Dateien aus Photoshop (`.psd`, `.psb`), Clip Studio (`.clip`) und Procreate (`.procreate`) werden als Zeichnungen mit Ebenen geöffnet.

Führen Sie eine der folgenden Aktionen aus:

- Wählen Sie **Datei > Öffnen…**. Außer unter Linux können Sie mehrere Dateien wählen.
- Drücken Sie **Strg+O**.
- Wählen Sie in Malen und Foto **Öffnen…** in der Befehlsleiste.
- Ziehen Sie Dateien im Webeditor oder unter Linux auf den Zeichnungsnamen oder die Reiter in der Titelleiste.
- Wenn Sie den Webeditor als App installiert haben, öffnen Sie eine unterstützte Datei über Ihr System mit {appName}.

## Nach dem Öffnen einer Datei aus einer anderen App

Wenn sich beim Öffnen einer einzelnen Datei mit Ebenen etwas ändert oder ausgelassen wird, erscheint der Importbericht automatisch. Wählen Sie **Datei > Importbericht…**, um ihn erneut zu öffnen.

Zeigt der Bericht ein gespeichertes Bild, können Sie es mit **Vergleichen** über der Zeichnung anzeigen. **Reduziertes Bild verwenden** ersetzt die importierten Ebenen durch das gespeicherte Bild. Sie können das in einem Schritt rückgängig machen.

Hier erfahren Sie, [welche Ebenen und Effekte sich beim Import ändern](/de/known-gaps/).

## Fotos

Ein Foto wird als neue Zeichnung mit einer Malebene geöffnet, die nach der Datei benannt ist. Die Zeichnung behält die Originalgröße, das Farbprofil und standardmäßig die Bittiefe des Fotos bei.

- Bei einem animierten GIF oder WebP öffnet sich das erste Einzelbild.
- Ein Foto kann pro Seite bis zu 32768 Pixel groß sein.
- Ein CMYK-Foto ohne Farbprofil öffnet sich mit dem Profil US Web Coated CMYK.
- HDR-Fotos im HEIF- und AVIF-Format lassen sich nicht öffnen.

Ist **Fotos ohne Profil** in den [Einstellungen](/de/docs/preferences/)
auf **Nachfragen** gesetzt, öffnet ein Foto ohne Farbprofil den Dialog
**Bildinterpretation wählen**.

## Bilder als Ebenen importieren

Sie können einer Zeichnung Bilder als neue Ebenen hinzufügen.

Führen Sie eine der folgenden Aktionen aus:

- Wählen Sie **Datei > Bild als Ebene importieren…**.
- Drücken Sie **Strg+Umschalt+O**.
- Ziehen Sie Bilder auf die Leinwand oder auf eine Zeile im Bedienfeld **Ebenen**.

Jedes Bild wird zu einer nach der Datei benannten [Objektebene](/de/docs/layers/types/) über der ausgewählten Ebene, mit [Transformationsgriffen](/de/docs/transform/move-transform/) zur Platzierung. Ein größeres Bild wird verkleinert, damit es auf die Leinwand passt.

Eine `.capy`-Datei lässt sich nicht importieren. Im Web-Editor kann ein Bild bis zu
512 MiB groß sein.

## Speichern

Führen Sie eine der folgenden Aktionen aus:

- Wählen Sie **Datei > Speichern**.
- Drücken Sie **Strg+S**.
- Wählen Sie in den Arbeitsbereichen Malen und Foto **Speichern** in der Werkzeugleiste Befehle aus.

### Speichern in Zeichnungen

**Speichern** legt diese Zeichnungen unter **Zeichnungen** ab.

- Neue Zeichnungen.
- Fotos und andere Dateien, die Sie mit **Importieren** in **Zeichnungen** hinzufügen.
- Dateien aus Photoshop, Clip Studio und Procreate, die Sie über **Datei > Öffnen…** öffnen.
- `.capy`-Dateien und Fotos, die Sie über **Datei > Öffnen…** in einem Browser ohne Dateidialog zum Speichern öffnen, etwa Firefox oder Safari.

Im Web-Editor werden die Zeichnungen unter **Zeichnungen** standardmäßig im Browser gespeichert.

Wählen Sie **Datei > Kopie speichern…** für eine separate `.capy`-Datei. Beim nächsten
Speichern landet die Zeichnung wieder in **Zeichnungen**. In Firefox und Safari wird die Kopie heruntergeladen.

### Dateien speichern, die Sie vom Datenträger geöffnet haben

Diese Schritte gelten in den Desktop- und Mobil-Apps und in Browsern mit einem Dateidialog zum Speichern, etwa Chrome und Edge auf dem Computer.

- Bei einer geöffneten `.capy`-Datei aktualisiert **Speichern** die Datei, die Sie geöffnet haben. Chrome und Edge können beim ersten Speichern um Erlaubnis bitten.
- Wenn Sie ein Foto über **Datei > Öffnen…** öffnen, fragt **Speichern** beim ersten Mal nach einem
  Ordner und Namen für eine neue `.capy`-Datei. Weitere Speichervorgänge aktualisieren diese
  `.capy`-Datei. Die ursprüngliche Fotodatei bleibt erhalten.

Wählen Sie **Datei > Speichern unter…**, um in einer anderen `.capy`-Datei zu speichern.
Wenn Sie über den Dateidialog speichern, aktualisiert **Speichern** danach die neue Datei.

![Das Menü Datei.](shot:files/file-menu)

**Speichern** ist nicht verfügbar, während ein Zuschnitt oder eine Transformation
geöffnet ist.

## Was eine .capy-Datei speichert

Eine `.capy`-Datei enthält jede Ebene mit Maske und Einstellungen, eingebettete Objektquellbilder und importierte Papiertexturen, Filter, gespeicherte Auswahlen und Hilfslinien, Farbraum, Farbtiefe und Verrechnung sowie EXIF-, XMP- und IPTC-Daten eines Fotos. Sie enthält weder Rückgängig-Verlauf noch Ansicht noch aktive Auswahl.

## Nur lesbare Zeichnungen

Eine `.capy`-Datei, die {appName} nicht bearbeiten kann, einschließlich einer Datei in einem nicht unterstützten neueren Format oder einer beschädigten Datei, öffnet sich in einem Dialog statt in einem Reiter.

Wählen Sie **Copy Original File…** für die ursprüngliche `.capy`-Datei oder
**Export Preview Image…** für ein PNG der Vorschau. Im Web-Editor startet jede Schaltfläche
einen Download.

## Zeichnungsregisterkarten

![Drei Zeichnungsregisterkarten in der Titelleiste, eine als ungespeichert markiert.](shot:files/drawing-tabs)

Die Titelleiste zeigt für jede geöffnete Zeichnung eine Registerkarte. Ist nur eine Zeichnung
geöffnet, zeigt sie stattdessen Name und Größe der Zeichnung.

Wählen Sie eine Registerkarte aus, um zu ihrer Zeichnung zu wechseln, oder verwenden Sie diese Tasten:

| Aktion | Web-Editor | Linux |
| --- | --- | --- |
| Vorherige Zeichnung anzeigen | **Alt+Bild auf** | **Strg+Bild auf** oder **Strg+Umschalt+Tab** |
| Nächste Zeichnung anzeigen | **Alt+Bild ab** | **Strg+Bild ab** oder **Strg+Tab** |
| Liste Zeichnungen öffnen | **Strg+Alt+D** | **Strg+Umschalt+A** |

Im Web-Editor ziehen Sie eine Registerkarte seitwärts, um die Registerkarten neu anzuordnen.

Ein ● vor einem Namen kennzeichnet ungespeicherte Änderungen. In einer schmalen
Titelleiste werden die Registerkarten zu einer Schaltfläche, die die Liste Zeichnungen öffnet.

Jeder Reiter behält seinen Rückgängig-Verlauf, seine Ansicht und seine Auswahl. Reiter gehören nicht zu einem Arbeitsbereich.

## Zeichnungen…

![Die Liste Zeichnungen mit drei Zeichnungen.](shot:files/drawings-list)

Sie können alle geöffneten Zeichnungen in einer Liste sehen.

Führen Sie eine der folgenden Aktionen aus:

- Wählen Sie **Datei > Zeichnungen…** oder **Fenster > Zeichnungen…**.
- Klicken Sie im Web-Editor mit der rechten Maustaste auf eine Registerkarte.

Wählen Sie eine Zeile aus, um zu ihrer Zeichnung zu wechseln, ziehen Sie den Griff
links in der Zeile, um die Reihenfolge zu ändern, oder wählen Sie **×** aus, um die
Zeichnung zu schließen. Für die Reihenfolge der Registerkarten gibt es unten in der Liste eigene
Befehle **Registerkartenreihenfolge rückgängig machen** und
**Registerkartenreihenfolge wiederholen**.

## Eine Zeichnung schließen

Führen Sie eine der folgenden Aktionen aus:

- Wählen Sie **Datei > Schließen**.
- Drücken Sie **Strg+W**. Im Web-Editor drücken Sie **Strg+Alt+W**.
- Wählen Sie **×** auf der Registerkarte der Zeichnung aus.

Hat die Zeichnung ungespeicherte Änderungen, fragt ein Dialog „Änderungen an
‚*Name*‘ speichern?“ mit **Abbrechen**, **Änderungen verwerfen** und **Speichern**.

Wenn Sie die letzte Zeichnung schließen, öffnet der Web-Editor eine neue leere
Zeichnung. Unter Linux schließt sich das Fenster.

## Erneut öffnen nach einem Neustart

Alle geöffneten Zeichnungen, ob gespeichert oder nicht, öffnen sich beim nächsten
Start von {appName} wieder, jeweils mit Rückgängig-Verlauf, Ansicht, Auswahl und
letztem Export. Beim Beenden fragt {appName} nicht nach dem Speichern.

Im Web-Editor löscht das Entfernen der Websitedaten ungespeicherte Zeichnungen.

Nachdem {appName} unerwartet beendet wurde, zeigen die wieder geöffneten Zeichnungen
„(wiederhergestellt)“ hinter ihrem Namen, bis Sie sie speichern.

## Neues Fenster

Unter Windows, macOS und Linux sowie auf dem iPad öffnet **Datei > Neues Fenster**
(**Strg+Umschalt+N**) ein weiteres Fenster mit eigenen Zeichnungen.
