# Imágenes de productos y ofertas

Las imágenes se sirven desde la raíz del proyecto (carpeta `public`). En producción se despliegan junto a la app.

## Estructura

- **`productos/`** – Imágenes de equipos (split, inverter, etc.). Usadas en productos y en ofertas (la oferta muestra la imagen del producto).
- **`ofertas/`** – Opcional: imágenes específicas para banners de ofertas (si en el futuro se usan).

## Uso

1. Coloca aquí archivos (JPG, PNG, WebP), por ejemplo: `productos/split-12k.jpg`.
2. En el formulario de producto (dashboard) usa la **ruta desde la raíz**, por ejemplo: `/imagenes/productos/split-12k.jpg`.
3. El archivo `placeholder.svg` se usa como imagen por defecto en el seed; puedes reemplazarlo o añadir más imágenes.

## Rutas de ejemplo

- `/imagenes/productos/placeholder.svg`
- `/imagenes/productos/equipo-daikin-12k.jpg`
- `/imagenes/ofertas/promo-verano.jpg`
