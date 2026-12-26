---
title: "Espacio de color, profundidad de bits y mezcla"
description: "Elegir el espacio de color, la profundidad de bits y la Mezcla de un dibujo, y cambiarlos más tarde desde el menú Imagen."
related: ["files/new", "color-management/proof", "color-management/hdr", "files/export", "preferences"]
---

Puedes elegir el espacio de color, la profundidad de bits y la Mezcla de un dibujo
al crearlo, y cambiarlos más tarde desde el menú **Imagen**.

## Espacios de color

El espacio de color de trabajo de un dibujo es **sRGB**, **Display P3**, **Adobe RGB
(1998)** o **ProPhoto RGB**. ProPhoto RGB usa un punto blanco D50, y los otros tres
usan D65.

Los perfiles ICC no pueden ser espacios de trabajo. Puedes usarlos para la
[prueba de impresión](/es/docs/color-management/proof/) y para
[exportar](/es/docs/files/export/).

## Profundidades de bits

La profundidad de bits de un dibujo es **SDR de 8 bits**, **SDR de 16 bits**, **HDR
de coma flotante de 16 bits** o **HDR de coma flotante de 32 bits**. Una profundidad
de coma flotante lo convierte en un [dibujo HDR](/es/docs/color-management/hdr/),
almacenado como RGB lineal en el que 1.0 es el blanco SDR a 203 cd/m².

## Elegirlos para un dibujo nuevo

Elige **Archivo > Nuevo…** (**Ctrl+N**) y define **Espacio de color**,
**Profundidad de bits** y **Mezcla** en **Color**. Un ajuste de **Ajustes
preestablecidos** los define junto con la hoja y el Papel. El diálogo conserva las
opciones del último dibujo que creaste.

Con una profundidad de coma flotante, **Mezcla** queda fijada en Luz lineal.

![El diálogo Dibujo nuevo con Espacio de color en Display P3, Profundidad de bits y Mezcla en Color.](shot:color-management/new-dialog-color)

## Valores predeterminados en Preferencias

Elige **Editar > Preferencias** y abre la página **Color**:

- En **Al abrir fotos**, define **Precisión de edición** (**Profundidad del original** o **16 bits**) y **Fotos sin perfil** (**Suponer perfil predeterminado** o **Preguntar**). El perfil predeterminado es sRGB para las fotos RGB y en escala de grises, y US Web Coated CMYK para las fotos CMYK. Con **Preguntar**, al abrir una foto sin perfil aparece **Elegir interpretación de imagen**. Las fotos con perfil conservan su perfil incrustado.
- Selecciona **Gestionar perfiles…** para abrir la [Biblioteca de perfiles de color](/es/docs/color-management/proof/).

## Asignar perfil

Elige **Imagen > Gestión del color > Asignar perfil…** para conservar los valores RGB del dibujo e interpretarlos en otro espacio de trabajo. Elige el espacio en **Espacio de color**, donde Adobe RGB (1998) aparece como **Adobe RGB**. Las capas de objeto conservan el perfil de origen de su [foto original](/es/docs/layers/types/).

## Convertir espacio de color

Elige **Imagen > Gestión del color > Convertir espacio de color…** para cambiar los valores RGB de modo
que los colores conserven su aspecto en otro espacio de trabajo, dentro de su gama.

Con **Guardar copia acoplada**, **Aplicar** pasa a ser **Crear copia**. La copia se abre como un dibujo nuevo con una capa, con el mismo tamaño y profundidad de bits. Elige **Archivo > Guardar** para guardarla como archivo `.capy`.

![El diálogo Convertir espacio de color con la comparación Antes y Después y el mensaje sobre la gama.](shot:color-management/convert-dialog)

### Espacio de color

El espacio de trabajo al que se convierte. Al principio está seleccionado el espacio actual.

### Resultado

**Capas editables** (predeterminado) convierte cada capa en el dibujo actual. **Guardar copia acoplada** abre una copia convertida y acoplada como un dibujo nuevo y conserva el original sin cambios.

### Propósito de conversión

**Colorimétrico relativo** (predeterminado), **Perceptual**, **Saturación** o
**Colorimétrico absoluto**. La compensación del punto negro está siempre desactivada.

## Cambiar profundidad de bits

Elige **Imagen > Gestión del color > Cambiar profundidad de bits…** para cambiar la precisión con la que
se almacena el dibujo. El espacio de color no cambia.

Al pasar a una profundidad de coma flotante, el dibujo se convierte en HDR y la
Mezcla pasa a Luz lineal en el mismo paso. Al volver a una profundidad entera, se
mantiene Luz lineal hasta que cambias la [Mezcla](#mezcla). Reducir la profundidad
puede recortar colores.

### Profundidad de bits

La nueva profundidad de bits. Al principio está seleccionada la profundidad actual.

### Tramado

**Ninguno** (predeterminado) o **Estocástico (8 bits)**. El tramado solo se aplica
cuando el destino es SDR de 8 bits.

## Previsualizar y aplicar

Para aplicar Asignar perfil, Convertir espacio de color o Cambiar profundidad de bits:

1. Configura los campos del cuadro de diálogo.
2. Compara **Antes** y **Después** cuando aparezca la vista previa.
3. Selecciona **Aplicar** (o **Crear copia**).

**Aplicar** permanece desactivado hasta que la vista previa está lista. Al cambiar un campo, se actualiza la comparación. La línea de estado indica si hay colores recortados.

Aplicar es un paso de deshacer. Deshacer y Rehacer abren **Deshacer cambio de
color** y **Rehacer cambio de color**. Estos diálogos aplican el cambio sin pedir
nada más y solo ofrecen **Cancelar**.

## Mezcla

Puedes combinar las capas sobre los valores codificados del dibujo o en luz lineal.
Haz una de las siguientes acciones:

- Elige **Imagen > Mezcla > Mezcla perceptual** o **Imagen > Mezcla > Mezcla en luz lineal**.
- Pon **Mezcla** en **Perceptual** o **Luz lineal** en el diálogo Dibujo nuevo.

![El submenú Mezcla con Mezcla perceptual marcada.](shot:color-management/edit-blending-menu)

Los píxeles pintados conservan sus valores. La Mezcla cambia:

- cómo se combinan las capas;
- cómo los pinceles secos depositan el color sobre la pintura existente;
- Desenfoque gaussiano, Máscara de enfoque, Paso alto, Suavizado con conservación de bordes y Enfoque suave (Desenfoque de movimiento, Viñeta y Resplandor funcionan siempre en luz lineal);
- el gris neutro de **Nueva capa de sobreexposición y subexposición**;
- [Separación de frecuencias…](/es/docs/retouch/dodge-burn/), que necesita Perceptual.

Cambiar la Mezcla es un paso de deshacer. Los dibujos HDR usan siempre Luz lineal,
y los dos elementos del menú no están disponibles. Los dibujos nuevos y las fotos
abiertas desde archivos de imagen empiezan con Perceptual. Las fotos que se abren
con una profundidad de coma flotante y los archivos `.capy` guardados antes de que
existiera la Mezcla usan Luz lineal.

## Propiedades del documento

Elige **Archivo > Propiedades del documento…** para ver el **Tamaño del lienzo**, el
**Espacio de color de trabajo**, la **Profundidad de bits**, la **Mezcla** y los
**Metadatos de resolución** del dibujo. Los dibujos HDR añaden **Blanco de
referencia HDR**. Cada foto original del dibujo añade una fila con su perfil de
origen. En este diálogo no se puede cambiar nada.
