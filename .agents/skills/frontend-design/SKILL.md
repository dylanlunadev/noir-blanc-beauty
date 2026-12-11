# Skill: Diseño e implementación Frontend (React.js + Tailwind CSS + WCAG AA)

## Propósito

Diseñar e implementar la interfaz de **NOIR & BLANC BEAUTY** usando **React.js** (componentes funcionales, Hooks y `react-router-dom`) y **Tailwind CSS**, respetando `assets/docs/mapeo.pdf`, `assets/docs/brandboard.pdf`, `assets/docs/wireframes.pdf` y los logotipos oficiales en `assets/logos/`, garantizando cumplimiento estricto de **Accesibilidad WCAG 2.1 Nivel AA**.

## Activación

Usa esta skill antes de construir o modificar cualquier página, componente visual, filtro, selector de tonos, constructor de bundles o dashboard administrativo.

## Referencia obligatoria de diseño y assets

Antes de codificar vistas, inspecciona en `.agents/skills/frontend-design/assets/`:
1. `docs/mapeo.pdf`: arquitectura de navegación, 4 categorías (`Make Up`, `Hair`, `Accessories`, `Skin care`) y 34 subcategorías.
2. `docs/brandboard.pdf`: identidad visual, paleta monocromática (`#070707`, `#2d2d2d`, `#515151`, `#797979`, `#a4a4a4`, `#d0d0d0`) y tipografías `Cormorant Garamond` e `Inter`.
3. `docs/wireframes.pdf`: distribución de bloques, jerarquía y flujo de pantallas (5 páginas).
4. `logos/`: archivos oficiales listos para importar en `client/public/brand/` o `client/src/assets/brand/`:
   - `logo-hd.png` (`2048x2048`, fondo transparente — versión principal positiva para fondos claros).
   - `logo-negativo-hd.png` (`2048x2048`, fondo transparente — versión negativa para fondos oscuros `#070707` / `#2d2d2d`).
   - `logo-negativo.png` (`1024x1024`, fondo transparente — versión negativa compacta).
   - `logo-fondo-claro.jpg` (`1024x1024`, fondo sólido claro — para OpenGraph/SEO y facturas/comprobantes).
   - `isotipo.png` (`844x632`, fondo transparente — símbolo N&B positivo para favicon, avatar y sticky header).
   - `isotipo-negativo.png` (`844x632`, fondo transparente — símbolo N&B negativo para footer oscuro y badges).

## Estándar obligatorio de Accesibilidad (WCAG 2.1 Nivel AA)

1. **Contraste de color (WCAG AA — ratios ≥ 4.5:1 texto normal, ≥ 3:1 texto grande/UI):**
   - Sobre fondo blanco (`#FFFFFF`) o claro (`#D0D0D0`), usa únicamente `#070707` (ratio ~20:1), `#2D2D2D` (ratio ~13.7:1) o `#515151` (ratio ~7.9:1) para texto legible.
   - Sobre fondo negro (`#070707`), usa `#FFFFFF`, `#D0D0D0` (ratio ~13:1) o `#A4A4A4` (ratio ~8:1) para texto legible.
   - **Prohibición de bajo contraste:** Reserva `#797979` y `#A4A4A4` sobre blanco exclusivamente para bordes decorativos, divisores o elementos deshabilitados, nunca para texto informativo o placeholders críticos.
2. **Semántica HTML5 y Landmarks:**
   - Usa `<header>`, `<nav aria-label="...">`, `<main id="main-content">`, `<section>`, `<article>` y `<footer>`, además de un enlace visible al enfocar `"Saltar al contenido principal"` (`Skip to main content`).
   - Jerarquía estricta de encabezados (`<h1>` único por vista, seguido de `<h2>` y `<h3>` sin saltar niveles).
3. **Navegación por teclado y gestión de foco:**
   - Todos los controles interactivos (menús desplegables de categorías, swatches, filtros, acordeones INCI, modales y pasos de bundle) deben ser operables con `Tab`, `Enter`, `Space` y `Escape`.
   - Indicador de foco visible de alto contraste (`focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#070707]` en claro y `focus-visible:outline-white` en oscuro).
4. **ARIA en componentes dinámicos y e-commerce:**
   - `ColorSwatchSelector`: implementar como `role="radiogroup"` con botones `role="radio"`, `aria-checked`, `aria-label="Tono {shadeName} - Subtono {undertone}"` y región `aria-live="polite"` que anuncie cambio de tono, precio en `COP` y disponibilidad.
   - Formularios (`/auth`, `/checkout`, `/support`, `/contact`, `/admin`): cada `<input>`, `<select>` y `<textarea>` debe tener `<label htmlFor="...">` explícito, `aria-required="true"`, `aria-invalid` y `aria-describedby` conectado al mensaje de error.
   - Imágenes: `alt` descriptivo en productos y logos (`alt="NOIR & BLANC BEAUTY"`), o `alt=""` con `aria-hidden="true"` en elementos puramente decorativos.
   - Respeta `prefers-reduced-motion: reduce` en transiciones y carruseles.

## Componentes y funcionalidades críticas en React

1. **Identidad y Marca (`Navbar`, `Footer`, `BrandLogo`):**
   - Integra los archivos de `assets/logos/` según el contraste del contenedor (positivo sobre fondos claros, negativo sobre fondos `#070707` / `#2d2d2d`).
2. **Selector de Tonos (`ColorSwatchSelector`):**
   - Renderiza muestras reales de color (círculos con HEX o textura WebP/AVIF + borde de contraste `1px solid #515151` para tonos muy claros) dentro de la ficha `/catalog/:slug`.
   - Al seleccionar un tono, actualiza el estado en React y sincroniza el query param (`?shade=ruby-woo`) mediante `useSearchParams` sin recargar la página.
   - Actualiza en tiempo real la galería multimedia del tono, el precio en `COP`, el estado `Disponible` / `Agotado` y los metadatos SEO (`document.title` y meta description).
3. **Filtros Avanzados (`AdvancedCatalogFilters`):**
   - Filtra por categoría/subcategoría de `assets/docs/mapeo.pdf`, tipo de piel (`grasa`, `seca`, `mixta`), subtono (`cálido`, `frío`, `neutro`), acabado (`mate`, `satinado`, `glow`) y atributos (`vegano`, `cruelty-free`, `a prueba de agua`).
4. **Constructor de Kits Dinámicos (`DynamicBundleBuilder`):**
   - Permite seleccionar $N$ SKUs hijos, consulta disponibilidad individual en tiempo real (`POST /api/bundles/validate-stock`) y agrega el ítem compuesto al carrito solo si todos los componentes tienen stock.
5. **Optimización de Assets:**
   - Implementa `loading="lazy"` y `decoding="async"` en todas las galerías de variantes, sirviendo URLs en formato `WebP`/`AVIF` desde CDN (Cloudflare R2 o AWS S3 + CloudFront).
6. **Panel Administrativo (`AdminDashboard` y `AdminInventoryCRUD`):**
   - Accesible solo para usuarios con rol `ADMIN`. Muestra KPIs de ventas en `COP`, ranking de productos más y menos vendidos, alertas de stock bajo y lotes próximos a vencer, además de formularios CRUD para Productos Padre, Variantes/SKUs y Lotes.

## Criterios de aceptación

- Fidelidad visual a `assets/docs/brandboard.pdf`, `assets/docs/wireframes.pdf` y `assets/docs/mapeo.pdf` en móvil (`360px`) y escritorio (`1280px`).
- Cumplimiento verificable **WCAG 2.1 AA** (contraste, teclado, lectores de pantalla, labels y anuncios `aria-live`).
- Cambio instantáneo de tono con URL compartible (`?shade=...`) sin recarga completa y galerías con `loading="lazy"`.
