# Hero "la olla se desarma" — presion.drcompany.online (12/16/2026)

## Estado
- Rama `hero-armado` (no publicada). Se une a `master` solo con el sí de David; al unirla, el Worker "olladepresion" la publica solo.
- Vista previa privada: https://claude.ai/artifact/XXY6Usk7ZZRS1TaDHd1vim (versión "Olla que se desarma").

## Fuente de las imágenes
- Video oficial de Royal Prestige "Pressure Cooker Components Reel.mp4" (1080x1920). Ojo: el video muestra las "5 partes importantes" (repuestos), no los 5 mecanismos, y las piezas no se mueven.
- Se tomó el cuadro limpio de la olla abierta (segundo 5.4) y se recortaron 8 piezas SIN cambiarlas (solo se quitó el fondo de mármol): perilla, cubierta, anillos, tapa, tapitas, empaque, pieza, olla → `assets/olla/*.webp` (108 KB en total). `armada.webp` = las piezas juntas (imagen inicial y sin JavaScript).
- Script para repetir los recortes: `docs/recortar-piezas.py` (python con Pillow: `python3 recortar-piezas.py cuadro.jpg carpeta`).
- Los nombres y textos de los 5 mecanismos salen del folleto oficial LT2377 (Versión 1, 12-25).

## Cómo funciona
- `index.html` sección `.hx`, `css/hero.css`, `js/hero-armado.js`. Se borraron `assets/frames/` (241 cuadros, 6.3 MB) y `js/frame-engine.js`.
- Las piezas viven en un "mundo" de 1080x1920 px (coordenadas del cuadro) y una cámara lo encuadra según el scroll:
  - 0–6 %: olla armada + titular.
  - 6–36 %: se desarma (cada pieza sube con un pequeño retraso; las piezas chiquitas aparecen al separarse).
  - 36–80 %: 1 Cierre de seguridad (punto en la abrazadera), 2 Pin de bloqueo (punto en la perilla), 3 Mecanismo del pin de bloqueo y 4 Ventana de liberación de presión (se ilumina la tapa, sin punto, porque el video no muestra dónde están).
  - 80–94 %: zoom a la perilla indicadora de presión (5).
- Fondo claro cálido, azul rey y botón mango de drcompany.online, logo normal (negro y rojo).

## Textos corregidos
- Titular: "Con un tercio menos de tiempo." El folleto dice "reducir el tiempo total de cocción en un tercio" (no "en un tercio del tiempo"). También se corrigió la descripción de Google.
- Sección de seguridad: nombres y textos oficiales del folleto; el título ya no dice "imposible que algo salga mal".

## Pendiente
- Dominio presion.drcompany.online: rama `dominio-drcompany`, esperando sí.
