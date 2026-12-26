---
title: "Aprire e salvare"
description: "Aprire disegni e foto, salvare file .capy e lavorare con più disegni aperti."
related: ["files/new", "files/export", "transform/move-transform", "start/undo"]
---

I comandi di questa pagina si trovano nel menu **File**. In Schizzo, aprilo da
**Menu principale** nella barra del titolo.

## Aprire un disegno o una foto

Puoi aprire disegni `.capy` e foto in formato OpenEXR, TIFF, PNG, WebP, BMP,
JPEG, GIF, HEIF e AVIF. Ogni file si apre in una scheda propria.

I file di Photoshop (`.psd`, `.psb`), Clip Studio (`.clip`) e Procreate (`.procreate`) si aprono come disegni con livelli.

Esegui una delle seguenti operazioni:

- Scegli **File > Apri…**. Puoi scegliere più file, tranne che su Linux.
- Premi **Ctrl+O**.
- In Pittura e Foto, seleziona **Apri…** nella barra strumenti Comandi.
- Nell'editor web o su Linux, trascina i file sul nome del disegno o sulle schede nella barra del titolo.
- Se hai installato l'editor web come app, apri un file supportato con {appName} dal tuo sistema.

## Dopo aver aperto un file da un’altra app

Se all’apertura di un singolo file con livelli qualcosa cambia o viene tralasciato, il rapporto di importazione appare automaticamente. Scegli **File > Rapporto di importazione…** per rivederlo.

Se nel rapporto è presente un’immagine salvata, seleziona **Confronta** per vederla sopra il disegno. **Usa immagine unita** sostituisce i livelli importati con l’immagine salvata. Puoi annullare la sostituzione in un solo passaggio.

Consulta [quali livelli ed effetti cambiano durante l’importazione](/it/known-gaps/).

## Foto

Una foto si apre come un nuovo disegno con un livello di pittura che prende il nome dal file. Il disegno mantiene le dimensioni, il profilo colore e, per impostazione predefinita, la profondità di bit originali della foto.

- Di una GIF o WebP animata si apre il primo fotogramma.
- Una foto può misurare fino a 32768 pixel per lato.
- Una foto CMYK senza profilo colore si apre con il profilo US Web Coated CMYK.
- Le foto HEIF e AVIF HDR non possono essere aperte.

Se nelle [Preferenze](/it/docs/preferences/) l'opzione **Foto senza profilo**
è impostata su **Chiedi**, una foto senza profilo colore apre la
finestra di dialogo **Scegli interpretazione dell'immagine**.

## Importare immagini come livelli

Puoi aggiungere immagini al disegno corrente come nuovi livelli.

Esegui una delle seguenti operazioni:

- Scegli **File > Importa immagine come livello…**.
- Premi **Ctrl+Maiusc+O**.
- Trascina le immagini sulla tela oppure su una riga del pannello **Livelli**.

Ogni immagine diventa un [livello Oggetto](/it/docs/layers/types/) che prende il nome dal file, sopra il livello selezionato, con le [maniglie di trasformazione](/it/docs/transform/move-transform/) per posizionarla. Un'immagine più grande della tela viene ridotta per starci.

Non puoi importare un file `.capy`. Nell'editor web, un'immagine può pesare fino
a 512 MiB.

## Salvare

Esegui una delle seguenti operazioni:

- Scegli **File > Salva**.
- Premi **Ctrl+S**.
- In Pittura e Foto, seleziona **Salva** nella barra strumenti Comandi.

### Salvataggio in Disegni

**Salva** salva questi disegni in **Disegni**.

- I disegni nuovi.
- Le foto e gli altri file importati con **Importa** in **Disegni**.
- I file di Photoshop, Clip Studio e Procreate aperti con **File > Apri…**.
- I file `.capy` e le foto aperti con **File > Apri…** in un browser senza una finestra di selezione file per il salvataggio, come Firefox o Safari.

Nell’editor web, i disegni in **Disegni** sono conservati nel browser per impostazione predefinita.

Scegli **File > Salva una copia…** per creare un file `.capy` separato. I salvataggi
successivi continuano ad aggiornare il disegno in **Disegni**. In Firefox e Safari, la copia viene scaricata.

### Salvataggio dei file aperti dal disco

Questi passaggi si applicano nelle app per computer e dispositivi mobili e nei browser con una finestra di selezione file per il salvataggio, come Chrome ed Edge su computer.

- Se hai aperto un file `.capy`, **Salva** aggiorna quel file. Chrome ed Edge possono chiederti il permesso al primo salvataggio.
- Per una foto aperta con **File > Apri…**, il primo **Salva** chiede una cartella e un nome per un
  nuovo file `.capy`. I salvataggi successivi aggiornano il file `.capy`. Il file della foto originale
  resta intatto.

Scegli **File > Salva con nome…** per salvare in un altro file `.capy`. Se salvi tramite la
finestra di selezione file, **Salva** aggiornerà il nuovo file.

![Il menu File.](shot:files/file-menu)

**Salva** non è disponibile mentre è aperto un ritaglio o una trasformazione.

## Cosa conserva un file .capy

Un file `.capy` conserva ogni livello con maschera e impostazioni, le immagini sorgenti incorporate degli Oggetti e le trame della Carta importate, i filtri, le selezioni e le guide salvate, lo spazio colore, la profondità in bit e la fusione, e i dati EXIF, XMP e IPTC di una foto. Non conserva la cronologia degli annullamenti, la vista né la selezione attiva.

## Disegni di sola lettura

Un file `.capy` che {appName} non può modificare, inclusi file di un formato più recente non supportato o danneggiati, si apre in una finestra invece che in una scheda.

Seleziona **Copy Original File…** per salvare il file `.capy` originale o
**Export Preview Image…** per salvare l’anteprima in PNG. Nell’editor web, entrambi i
pulsanti avviano un download.

## Schede dei disegni

![Tre schede di disegni nella barra del titolo, una segnata come non salvata.](shot:files/drawing-tabs)

La barra del titolo mostra una scheda per ogni disegno aperto. Con un solo
disegno aperto, mostra invece il nome e le dimensioni del disegno.

Seleziona una scheda per passare al suo disegno, oppure usa questi tasti:

| Per | Editor web | Linux |
| --- | --- | --- |
| Mostrare il disegno precedente | **Alt+Pagina su** | **Ctrl+Pagina su** o **Ctrl+Maiusc+Tab** |
| Mostrare il disegno successivo | **Alt+Pagina giù** | **Ctrl+Pagina giù** o **Ctrl+Tab** |
| Aprire l'elenco Disegni | **Ctrl+Alt+D** | **Ctrl+Maiusc+A** |

Nell'editor web, trascina una scheda in orizzontale per riordinare le schede.

Un ● prima di un nome indica modifiche non salvate. In una barra del titolo
stretta, le schede diventano un unico pulsante che apre l'elenco Disegni.

Ogni scheda conserva la propria cronologia degli annullamenti, la vista e la
selezione. Le schede non fanno parte di un'area di lavoro.

## Disegni…

![L'elenco Disegni con tre disegni.](shot:files/drawings-list)

Puoi vedere tutti i disegni aperti in un unico elenco.

Esegui una delle seguenti operazioni:

- Scegli **File > Disegni…** o **Finestra > Disegni…**.
- Nell'editor web, fai clic con il pulsante destro su una scheda.

Seleziona una riga per passare al suo disegno, trascina la maniglia a sinistra
per riordinare, oppure seleziona **×** per chiudere il disegno. L'ordine delle
schede ha i propri **Annulla ordine schede** e **Ripeti ordine schede** in fondo
all'elenco.

## Chiudere un disegno

Esegui una delle seguenti operazioni:

- Scegli **File > Chiudi**.
- Premi **Ctrl+W**. Nell'editor web, premi **Ctrl+Alt+W**.
- Seleziona **×** sulla scheda del disegno.

Se il disegno ha modifiche non salvate, una finestra di dialogo chiede
“Salvare le modifiche a «*nome*»?” con **Annulla**, **Scarta modifiche** e
**Salva**.

Quando chiudi l'ultimo disegno, l'editor web apre un nuovo disegno vuoto. Su
Linux, la finestra si chiude.

## Riaprire dopo un riavvio

Tutti i disegni aperti, salvati o no, si riaprono al successivo avvio di {appName}, ciascuno con la propria cronologia degli annullamenti, vista, selezione e
ultima esportazione. Chiudere {appName} non chiede di salvare.

Nell'editor web, cancellare i dati del sito elimina i disegni non salvati.

Dopo una chiusura imprevista di {appName}, i disegni riaperti mostrano
«(recuperato)» dopo il nome finché non li salvi.

## Nuova finestra

Su Windows, macOS, Linux e iPad, **File > Nuova finestra** (**Ctrl+Maiusc+N**)
apre un'altra finestra con i propri disegni.
