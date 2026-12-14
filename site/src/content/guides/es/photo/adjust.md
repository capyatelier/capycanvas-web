---
title: "Ajustar y exportar"
description: "Etapa 3 del tutorial de edición de fotos: ajustes de tono y color en capas de filtro, y una exportación JPEG."
related: ["filters/how-filters-apply", "filters/tone", "selections/working", "files/export"]
---

En esta etapa se crean capas de filtro de tono y de color encima de la foto, y
un JPEG para la web.

## 1. Añade Curvas

Selecciona *Retouch*. Los filtros que añadas después desde el menú **Filtro** se
colocan justo encima de *Retouch* y cambian tanto *Retouch* como la foto
([Cómo se aplican los filtros](/es/docs/filters/how-filters-apply/)).

Elige **Filtro > Tono > Curvas**. Aparece una capa **Curvas** encima de *Retouch*,
y sus ajustes se abren en el panel **Propiedades**. En la curva **RGB**, añade un
punto en las sombras y arrástralo hacia abajo, y después añade un punto en las
luces y arrástralo hacia arriba ([Filtros de tono](/es/docs/filters/tone/)).

![El panel Propiedades con una curva RGB en forma de S en Curvas.](shot:photo/adjust-curves)

## 2. Añade Intensidad de color

Elige **Filtro > Color > Intensidad de color** y pon **Intensidad de color** en 25
en el panel **Propiedades** ([Filtros de color](/es/docs/filters/color/)). La capa
**Intensidad de color** aparece encima de **Curvas**.

## 3. Añadir Sombras/Iluminaciones

Elige **Filtro > Tono > Sombras/Iluminaciones**. Ajusta **Sombras** al 35% en el panel **Propiedades**. La capa **Sombras/Iluminaciones** aparece sobre **Intensidad de color** y permanece seleccionada.

## 4. Enmascarar el ajuste al área de la roca

Aclarar las sombras de toda la foto volvería gris el fondo negro. El ejemplo
solo las aclara en la roca.

1. Pulsa **M**, o selecciona **Selección con lazo** en la barra de herramientas, y dibuja alrededor de la roca.
2. Elige **Seleccionar > Suavizar bordes de selección…**, o selecciona **Perfeccionar** en la barra de selección y elige **Suavizar bordes…** ([Trabajar con selecciones](/es/docs/selections/working/)).
3. Pon **Radio de suavizado de bordes** en 20 px y selecciona **Aplicar**.
4. Elige **Máscara > Máscara: mostrar selección** en la barra de selección.

![La barra de selección con Máscara junto a la selección alrededor de la roca.](shot:photo/adjust-bar)

La selección se convierte en la máscara de la capa **Sombras/Iluminaciones**. Solo cambia la roca.

## 5. Guarda el dibujo

Elige **Archivo > Guardar** o pulsa **Ctrl+S**.

En Firefox y Safari, el dibujo se guarda en **Dibujos**. Elige **Archivo > Guardar una copia…** para descargar un archivo `.capy`. Si se abre un selector de archivos la primera vez que guardes, elige una carpeta y un nombre para el nuevo archivo `.capy`.

El archivo `.capy` conserva la foto original, las capas, las máscaras y los filtros ([Abrir y guardar](/es/docs/files/open-save/)).

## 6. Exporta un JPEG

1. Elige **Archivo > Exportar…**, o pulsa **Ctrl+Mayús+E**.
2. Deja **Destino** en **Web / Compartir** y pon **Formato** en **Imagen JPEG**.
3. Pon **Tamaño en píxeles** en **Ajustar a los límites**, y deja **Anchura máxima (px)** y **Altura máxima (px)** en 2048.
4. Selecciona **Elegir archivo…**. En Firefox y Safari, esto descarga el JPEG. Si se abre un selector de archivos, elige una carpeta y un nombre.

![Los ajustes de exportación con Web / Compartir, Imagen JPEG, Calidad 90 y Ajustar a los límites.](shot:photo/export-jpeg)

Exportar no cambia el dibujo
([Exportar imágenes](/es/docs/files/export/)).
