# Registro de decisiones arquitectónicas

## D-001 — Stack React.js + Express.js + Node.js

- **Estado:** CONFIRMADA
- **Fecha:** 2026-12-02
- **Contexto:** Requerimiento explícito de construir el frontend con componentes y estados de React.js y el backend con rutas modulares en Express.js sobre Node.js, desplegable en Vercel.
- **Decisión:** Utilizar React.js (con `react-router-dom` y Tailwind CSS) para el cliente SPA y Node.js + Express.js (`express.Router`) conectado a PostgreSQL mediante Prisma ORM.
- **Consecuencias:** Separación limpia entre cliente React y API REST Express, manteniendo compatibilidad total con despliegue en Vercel.

## D-002 — Modelo jerárquico Producto Padre, Variante/SKU y Lote (FEFO)

- **Estado:** CONFIRMADA
- **Fecha:** 2026-12-02
- **Contexto:** Los productos cosméticos tienen múltiples tonos/presentaciones y fechas de caducidad reguladas (INVIMA) que exigen rotación estricta de inventario.
- **Decisión:** Modelar `Product` (Padre con INCI e INVIMA) → `ProductVariant` (SKU hijo con swatch HEX/textura, subtono, EAN, precio `COP` y galería) → `InventoryBatch` (Lotes con `batch_number`, `expiration_date` y `quantity`). Al confirmar compras, el backend descuenta automáticamente de los lotes ordenados por `expiration_date ASC` (FEFO).
- **Consecuencias:** Trazabilidad completa de caducidad y prevención de despacho de lotes vencidos o próximos a expirar fuera de orden.

## D-003 — Bundles dinámicos y sincronización de tonos por URL

- **Estado:** CONFIRMADA
- **Fecha:** 2026-12-02
- **Contexto:** Mejorar conversión y SEO permitiendo compartir tonos exactos y armar kits personalizados.
- **Decisión:** Sincronizar el tono seleccionado en el query param `?shade=<slug>` mediante estado de React sin recargar la página, y validar stock individual de cada SKU hijo en tiempo real dentro del constructor de Bundles.
- **Consecuencias:** Enlaces compartibles por tono y consistencia estricta de inventario en kits compuestos.

## D-004 — Provisionamiento de rol ADMIN y Dashboard

- **Estado:** CONFIRMADA
- **Fecha:** 2026-12-02
- **Contexto:** Se requiere gestión administrativa de catálogo, lotes y analítica comercial desde el mismo sistema de acceso.
- **Decisión:** Permitir que al registrarse con un correo o nombre de usuario especial definido por variable de entorno (`ADMIN_SPECIAL_EMAILS`, coincidencia exacta de correo o identidad), el sistema asigne rol `ADMIN`, habilitando `/admin` para CRUD de productos/variantes/lotes y métricas de ventas y rotación.
- **Consecuencias:** Control de acceso basado en roles verificado en middlewares de Express.

## D-005 — Optimización de assets (WebP/AVIF + CDN + Lazy Loading)

- **Estado:** CONFIRMADA
- **Fecha:** 2026-12-02
- **Contexto:** Un producto puede contener hasta 30 variantes con 4 imágenes cada una (120 assets por ficha).
- **Decisión:** Servir imágenes en formatos `WebP`/`AVIF` desde almacenamiento objeto con CDN (Cloudflare R2 o AWS S3 + CloudFront) y aplicar `lazy loading` estricto en galerías e imágenes de swatches.
- **Consecuencias:** Carga inicial rápida en dispositivos móviles y menor consumo de ancho de banda.
## D-006 — Organización de assets de marca y Accesibilidad WCAG 2.1 AA

- **Estado:** CONFIRMADA
- **Fecha:** 2026-12-06
- **Contexto:** Incorporación de `brandboard.pdf`, `wireframes.pdf` y los 6 archivos de logotipo/isotipo dentro de `frontend-design`, junto con el requisito de accesibilidad web.
- **Decisión:** Estandarizar los artefactos bajo `.agents/skills/frontend-design/assets/docs/` y `assets/logos/` con nombres normalizados en minúsculas, e imponer cumplimiento obligatorio de **WCAG 2.1 Nivel AA** (ratios de contraste >= 4.5:1, navegación por teclado, foco visible, landmarks semánticos, labels explícitos y roles ARIA en swatches, filtros y kits).
- **Consecuencias:** Identidad visual fiel al brandboard sin comprometer legibilidad ni accesibilidad en dispositivos móviles y lectores de pantalla.

## D-007 — Monorepo MVP y modo de pago académico
- **Estado:** IMPLEMENTADO COMO BASE, PENDIENTE DE VALIDACIÓN.
- Se organiza cliente y servidor en workspaces y se conserva el deploy target Vercel.
- El flujo de pago de demostración no captura tarjetas; producción requiere PSP y webhooks verificados.


## D-008 — Catálogo inicial administrado desde CRUD

- **Estado:** CONFIRMADA
- **Fecha:** 2026-12-06
- **Decisión:** El seed no crea productos, variantes ni lotes; únicamente garantiza la cuenta ADMIN. La carga del catálogo se realiza desde `/admin`. La limpieza de productos de demostración anteriores requiere activar explícitamente `SEED_RESET_CATALOG=true` y se bloquea si existen líneas de pedido.
- **Consecuencia:** El administrador puede probar el alta y mantenimiento del catálogo sin productos de ejemplo.

## D-009 — Perfil y favoritos persistentes

- **Estado:** IMPLEMENTADO EN CÓDIGO, PENDIENTE DE PRUEBA DE INTEGRACIÓN
- **Decisión:** Perfil, cambio de contraseña, eliminación autenticada y favoritos se gestionan desde API con JWT y persistencia PostgreSQL. Los favoritos son por usuario y se reflejan en tarjetas, ficha y vista `/favorites`.
