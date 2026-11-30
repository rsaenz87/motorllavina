# Motor Llavina · Prototipo home

Prototipo navegable de la home de Motor Llavina (propuesta v1), construido a partir del diseño en Figma. Versión de escritorio.

## Estructura

- `index.html` — maquetación. Cada sección sigue la estructura de contenedores de Elementor (comentarios en el HTML).
- `css/llavina.css` — estilos y variables de marca (colores y escala tipográfica para el Kit de Elementor).
- `js/llavina-animaciones.js` — animaciones con Lenis + GSAP/ScrollTrigger, activadas por clases `ll-*` (documentadas en la cabecera del archivo).
- `assets/` — imágenes exportadas de Figma, recortadas y optimizadas.
- `video/` — vídeo del hero adaptado a web (WebM y MP4, 1080p, sin audio) y póster.

## Ver en local

Abrir `index.html` en el navegador.

## Librerías (CDN)

- Lenis 1.1.13
- GSAP 3.12.5 + ScrollTrigger
- MapLibre GL 4.7.1 (mapa de centros) con teselas vectoriales de OpenFreeMap (estilo positron, sin clave de API), repintadas con la paleta de la web
