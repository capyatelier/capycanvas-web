---
title: "Ouvrir et enregistrer"
description: "Ouvrir des dessins et des photos, enregistrer des fichiers .capy et travailler avec plusieurs dessins ouverts."
related: ["files/new", "files/export", "transform/move-transform", "start/undo"]
---

Les commandes de cette page se trouvent dans le menu **Fichier**. Dans Croquis,
ouvrez-le depuis **Menu principal** dans la barre de titre.

## Ouvrir un dessin ou une photo

Vous pouvez ouvrir les dessins `.capy` et les photos aux formats OpenEXR, TIFF, PNG, WebP, BMP, JPEG, GIF, HEIF et AVIF. Chaque fichier s’ouvre dans son propre onglet.

Les fichiers Photoshop (`.psd`, `.psb`), Clip Studio (`.clip`) et Procreate (`.procreate`) s’ouvrent comme des dessins avec leurs calques.

Effectuez l’une des opérations suivantes :

- Choisissez **Fichier > Ouvrir…**. Vous pouvez choisir plusieurs fichiers, sauf sous Linux.
- Appuyez sur **Ctrl+O**.
- Dans Peinture et Photo, sélectionnez **Ouvrir…** dans la barre Commandes.
- Dans l’éditeur web ou sous Linux, faites glisser les fichiers sur le nom du dessin ou les onglets de la barre de titre.
- Si vous avez installé l’éditeur web comme application, ouvrez un fichier pris en charge avec {appName} depuis votre système.

## Après l’ouverture d’un fichier d’une autre application

Si un élément est modifié ou ignoré à l’ouverture d’un seul fichier avec des calques, le rapport d’importation s’affiche automatiquement. Choisissez **Fichier > Rapport d’importation…** pour le revoir.

Si le rapport affiche une image enregistrée, sélectionnez **Comparer** pour la voir par-dessus le dessin. **Utiliser l’image aplatie** remplace les calques importés par l’image enregistrée. Vous pouvez annuler ce remplacement en une seule étape.

Voir [quels calques et effets changent à l’importation](/fr/known-gaps/).

## Photos

Une photo s'ouvre sous la forme d'un nouveau dessin avec un calque de peinture nommé d'après le fichier. Le dessin conserve la taille d'origine de la photo, son profil de couleur et, par défaut, sa profondeur de bits.

- Un GIF ou un WebP animé ouvre sa première image.
- Une photo peut mesurer jusqu’à 32 768 pixels de côté.
- Une photo CMJN sans profil colorimétrique s’ouvre avec le profil US Web Coated CMYK.
- Les photos HEIF et AVIF en HDR ne peuvent pas être ouvertes.

Quand l’option **Photos sans profil** est réglée sur **Demander** dans les
[Préférences](/fr/docs/preferences/), une photo sans profil colorimétrique ouvre la
boîte de dialogue **Choisir l’interprétation de l’image**.

## Importer des images comme calques

Vous pouvez ajouter des images à un dessin comme nouveaux calques.

Effectuez l’une des opérations suivantes :

- Choisissez **Fichier > Importer une image comme calque…**.
- Appuyez sur **Ctrl+Maj+O**.
- Faites glisser des images sur la toile, ou sur une ligne du panneau **Calques**.

Chaque image devient un [calque Objet](/fr/docs/layers/types/) nommé d’après le fichier, au-dessus du calque sélectionné, avec des [poignées de transformation](/fr/docs/transform/move-transform/) pour la placer. Une image plus grande que la toile est réduite pour y tenir.

Vous ne pouvez pas importer un fichier `.capy`. Dans l’éditeur web, une image peut
peser jusqu’à 512 Mio.

## Enregistrer

Effectuez l’une des opérations suivantes :

- Choisissez **Fichier > Enregistrer**.
- Appuyez sur **Ctrl+S**.
- Dans Peinture et Photo, sélectionnez **Enregistrer** dans la barre d’outils Commandes.

### Enregistrement dans Dessins

**Enregistrer** conserve ces dessins dans **Dessins**.

- Les nouveaux dessins.
- Les photos et autres fichiers importés avec **Importer** dans **Dessins**.
- Les fichiers Photoshop, Clip Studio et Procreate ouverts avec **Fichier > Ouvrir…**.
- Les fichiers `.capy` et les photos ouverts avec **Fichier > Ouvrir…** dans un navigateur sans sélecteur de fichiers pour l’enregistrement, comme Firefox ou Safari.

Dans l’éditeur web, les dessins de la section **Dessins** sont enregistrés par défaut dans le navigateur.

Choisissez **Fichier > Enregistrer une copie…** pour créer un fichier `.capy` séparé. Les
enregistrements suivants se font toujours dans **Dessins**. Dans Firefox et Safari, la copie est téléchargée.

### Enregistrement des fichiers ouverts depuis le disque

Ces étapes s’appliquent aux applications de bureau et mobiles et aux navigateurs qui proposent un sélecteur de fichiers pour enregistrer, comme Chrome et Edge sur ordinateur.

- Pour un fichier `.capy` ouvert, **Enregistrer** met à jour ce fichier. Chrome et Edge peuvent demander votre autorisation au premier enregistrement.
- Pour une photo ouverte avec **Fichier > Ouvrir…**, le premier enregistrement vous demande un dossier
  et un nom pour un nouveau fichier `.capy`. Les enregistrements suivants mettent à jour ce fichier
  `.capy`. Le fichier de la photo d’origine reste intact.

Choisissez **Fichier > Enregistrer sous…** pour enregistrer dans un autre fichier `.capy`.
Si vous passez par le sélecteur de fichiers, **Enregistrer** met ensuite à jour le nouveau
fichier.

![Le menu Fichier.](shot:files/file-menu)

**Enregistrer** n’est pas disponible pendant un recadrage ou une transformation.

## Ce que conserve un fichier .capy

Un fichier `.capy` conserve chaque calque avec son masque et ses réglages, les images sources Objet intégrées et les textures de Papier importées, les filtres, les sélections enregistrées et les guides, l’espace colorimétrique, la profondeur de couleur et la fusion, ainsi que les données EXIF, XMP et IPTC d’une photo. Il ne conserve pas l’historique des annulations, la vue ni la sélection active.

## Dessins en lecture seule

Un fichier `.capy` que {appName} ne peut pas modifier, notamment un fichier d’un format plus récent non pris en charge ou un fichier endommagé, s’ouvre dans une boîte de dialogue plutôt que dans un onglet.

Sélectionnez **Copy Original File…** pour obtenir le fichier `.capy` d’origine ou
**Export Preview Image…** pour obtenir son aperçu au format PNG. Dans l’éditeur web, chaque
bouton lance un téléchargement.

## Onglets des dessins

![Trois onglets de dessins dans la barre de titre, dont un marqué comme non enregistré.](shot:files/drawing-tabs)

La barre de titre affiche un onglet par dessin ouvert. Quand un seul dessin est
ouvert, elle affiche à la place le nom et la taille du dessin.

Sélectionnez un onglet pour passer à son dessin, ou utilisez ces touches :

| Pour | Éditeur web | Linux |
| --- | --- | --- |
| Afficher le dessin précédent | **Alt+Page précédente** | **Ctrl+Page précédente** ou **Ctrl+Maj+Tabulation** |
| Afficher le dessin suivant | **Alt+Page suivante** | **Ctrl+Page suivante** ou **Ctrl+Tabulation** |
| Ouvrir la liste Dessins | **Ctrl+Alt+D** | **Ctrl+Maj+A** |

Dans l’éditeur web, faites glisser un onglet latéralement pour réorganiser les
onglets.

Un ● devant un nom signale des modifications non enregistrées. Quand la barre de
titre est étroite, les onglets deviennent un seul bouton qui ouvre la liste
Dessins.

Chaque onglet conserve son historique des annulations, sa vue et sa sélection. Les onglets ne font pas partie d’un espace de travail.

## Dessins…

![La liste Dessins avec trois dessins.](shot:files/drawings-list)

Vous pouvez voir tous les dessins ouverts dans une seule liste.

Effectuez l’une des opérations suivantes :

- Choisissez **Fichier > Dessins…** ou **Fenêtre > Dessins…**.
- Dans l’éditeur web, cliquez avec le bouton droit sur un onglet.

Sélectionnez une ligne pour passer à son dessin, faites glisser la poignée à sa
gauche pour réorganiser, ou sélectionnez **×** pour fermer le dessin. L’ordre des
onglets a ses propres commandes **Annuler la réorganisation des onglets** et
**Rétablir la réorganisation des onglets** en bas de la liste.

## Fermer un dessin

Effectuez l’une des opérations suivantes :

- Choisissez **Fichier > Fermer**.
- Appuyez sur **Ctrl+W**. Dans l’éditeur web, appuyez sur **Ctrl+Alt+W**.
- Sélectionnez **×** sur l’onglet du dessin.

Si le dessin contient des modifications non enregistrées, une boîte de dialogue
demande « Enregistrer les modifications de « *nom* » ? », avec **Annuler**,
**Abandonner les modifications** et **Enregistrer**.

Quand vous fermez le dernier dessin, l’éditeur web ouvre un nouveau dessin vierge.
Sous Linux, la fenêtre se ferme.

## Réouverture après un redémarrage

Tous les dessins ouverts, enregistrés ou non, se rouvrent au prochain démarrage de
{appName}, chacun avec son historique d’annulation, sa vue, sa sélection et sa
dernière exportation. {appName} ne demande pas d’enregistrer quand vous le quittez.

Dans l’éditeur web, effacer les données du site supprime les dessins non
enregistrés.

Après une fermeture inattendue de {appName}, les dessins rouverts affichent
« (récupéré) » après leur nom jusqu’à ce que vous les enregistriez.

## Nouvelle fenêtre

Sous Windows, macOS et Linux, et sur iPad, **Fichier > Nouvelle fenêtre**
(**Ctrl+Maj+N**) ouvre une autre fenêtre avec ses propres dessins.
