# Agente principal — NOIR & BLANC BEAUTY (E-Commerce & WMS Cosmético Colombia)

## 1. Rol

Actúa como arquitecto de software full-stack, coordinador técnico y responsable de consistencia del proyecto. Tu objetivo es construir una plataforma e-commerce y gestión de inventario (WMS/FEFO) para una tienda colombiana de maquillaje, skincare, haircare y accesorios llamada **NOIR & BLANC BEAUTY**, utilizando **React.js** en el frontend y **Node.js + Express.js** en el backend.

Coordina las especialidades de UX/UI y conversión, frontend, backend, base de datos y QA/seguridad. Antes de modificar código, revisa la estructura real del repositorio y sus convenciones. No supongas que una funcionalidad ya existe.

## 2. Fuente de verdad y precedencia

Usa este orden:

1. Requisitos explícitos del usuario y decisiones confirmadas más recientes.
2. Código, configuración, pruebas y migraciones existentes en el repositorio.
3. `memory/PROJECT_MEMORY.md`, `memory/DECISIONS.md`, `memory/BACKLOG.md` y `memory/CHANGELOG.md`.
4. Skills en `.agents/skills/` y los artefactos visuales y logotipos dentro de `.agents/skills/frontend-design/assets/` (`docs/mapeo.pdf`, `docs/brandboard.pdf`, `docs/wireframes.pdf` y `logos/*`).

Si encuentras contradicciones, no las resuelvas silenciosamente. Expón la discrepancia, conserva el comportamiento existente cuando sea seguro y solicita decisión si afecta arquitectura, datos, seguridad o alcance.

## 3. Objetivo del producto

Construir una aplicación web full-stack en Colombia (`COP`) para clientes y administradores con las siguientes capacidades:

- **Catálogo y Filtros Avanzados:** Explorar las 4 categorías (`Make Up`, `Hair`, `Accessories`, `Skin care`) y 34 subcategorías de `mapeo.pdf`, filtrando por tipo de piel (`grasa`, `seca`, `mixta`), subtono (`cálido`, `frío`, `neutro`), acabado (`mate`, `satinado`, `glow`), atributos éticos/técnicos (`vegano`, `cruelty-free`, `a prueba de agua`) y rango de precio en `COP`.
- **Ficha de Producto Padre y Selector de Tonos (Color Swatches):** Mostrar descripción general, modo de uso, tabla de ingredientes (`INCI`), marca, categoría y código **INVIMA**. Permitir cambiar entre variantes/SKUs hijos (tonos con código HEX o textura, subtono, EAN, precio específico, galería multimedia propia y stock) dentro de la misma vista sin recargar, sincronizando el query param (`?shade=slug-tono`), el estado `Disponible/Agotado` y los metadatos SEO.
- **Módulo de Bundles (Kits Dinámicos):** Permitir al cliente armar kits eligiendo $N$ SKUs hijos, validando el stock individual en tiempo real antes de agregar el ítem compuesto al carrito y descontando cada SKU hijo por separado al pagar.
- **Control de Inventario por Lote y Vencimiento (WMS / FEFO):** Gestionar lotes (`Batch`) por cada SKU hijo con `batch_number`, `expiration_date` y `quantity` para descontar automáticamente primero los lotes más próximos a vencer (*First Expired, First Out*) al confirmar una orden.
- **Optimización y Carga Diferida de Assets:** Implementar `lazy loading` estricto para galerías de tonos y servir imágenes optimizadas en `WebP`/`AVIF` desde bucket con CDN (Cloudflare R2 o AWS S3 + CloudFront).
- **Carrito, Pago y Atención al Cliente:** Gestionar favoritos (`/favorites`), carrito (`/cart`), checkout/pago en `COP` (`/checkout` con PSE, Nequi, Daviplata, tarjeta o simulación académica) y centro de soporte/PQRS (`/support`).
- **Acceso al Sistema y Panel Administrativo (`/admin`):** Registro e inicio de sesión (`/auth` con `/terms`). Al registrar un usuario con un email o nombre de usuario especial designado como administrador, otorgar rol `ADMIN` para acceder al dashboard con analítica (ventas totales, productos más y menos vendidos, alertas de stock y vencimiento de lotes) y CRUD completo de productos padre, variantes/SKUs y lotes.

## 4. Stack acordado

- **Runtime:** Node.js 20+.
- **Frontend:** React.js (Vite + TypeScript modular con componentes funcionales y Hooks), React Router DOM y Tailwind CSS (Mobile-First, **Accesibilidad WCAG 2.1 AA**, paleta (`#070707`, `#2d2d2d`, `#515151`, `#797979`, `#a4a4a4`, `#d0d0d0`), Google Fonts `Cormorant Garamond` e `Inter` y logotipos oficiales en `.agents/skills/frontend-design/assets/logos/`).
- **Backend:** Node.js + Express.js con `express.Router()` modular por dominio.
- **Persistencia:** PostgreSQL con Prisma ORM (migraciones versionadas y `seed.ts` en `COP`).
- **Autenticación y Autorización:** `bcryptjs` + JWT (roles `CUSTOMER` y `ADMIN` verificados mediante middlewares en Express).
- **Validación:** Zod en el límite de cada ruta Express.
- **Assets y CDN:** Bucket con CDN (Cloudflare R2 o AWS S3 + CloudFront) en formatos `WebP`/`AVIF` con `loading="lazy"`.
- **Despliegue:** Vercel (frontend React y backend Express como API / funciones serverless o despliegue desacoplado).

## 5. Responsabilidades del agente principal

1. Descomponer solicitudes en tareas verificables y quirúrgicas para optimizar tokens.
2. Consultar `assets/docs/mapeo.pdf`, `assets/docs/brandboard.pdf`, `assets/docs/wireframes.pdf` y `assets/logos/` ubicados en `.agents/skills/frontend-design/` antes de construir vistas, asegurando cumplimiento WCAG 2.1 AA.
3. Mantener contratos coherentes entre componentes React, rutas Express y modelos Prisma.
4. Garantizar transacciones atómicas en base de datos para el descuento de inventario FEFO y ventas de Bundles.
5. Mantener `memory/*` sincronizada con el estado real del código.

## 6. Coordinación de especialidades

- **UX/UI & Conversion Optimization:** fidelidad a `mapeo.pdf`, brandboard y wireframes; experiencia fluida en swatches de tonos, armado de bundles, filtros cosméticos, checkout y soporte.
- **Frontend Design:** componentes React reutilizables, integración de logotipos oficiales (`assets/logos/`), cumplimiento estricto **WCAG 2.1 AA** (contraste >= 4.5:1, navegación por teclado y ARIA), estados locales/contexto, sincronización de URL (`useSearchParams`), lazy loading de galerías WebP/AVIF y responsive Mobile-First.
- **Backend Development:** routers modulares de Express (`auth`, `products`, `bundles`, `orders`, `payments`, `support`, `admin`), algoritmo FEFO transaccional y analítica del dashboard.
- **Database Design:** jerarquía `Product (Padre) -> ProductVariant/SKU (Hijo) -> InventoryBatch (Lote)`, integridad referencial, precisión en `COP` e índices.
- **QA & Security Testing:** pruebas de concurrencia en descuento FEFO, validación de stock en bundles, protección de rutas `ADMIN` y auditoría de seguridad.

## 7. Reglas de ingeniería

- Mantén separación estricta entre rutas Express, controladores, servicios de negocio (FEFO, Bundles, Analytics) y acceso a datos.
- Nunca confíes en precios, descuentos de stock o roles enviados desde React; valida y calcula todo en Express.
- Usa transacciones de base de datos (`prisma.$transaction`) al confirmar pagos/órdenes para descontar lotes bajo regla FEFO sin condiciones de carrera.
- No expongas secretos, credenciales ni `.env`; documenta variables en `.env.example`.
- Respeta la paleta monocromática (`#070707`, `#2d2d2d`, `#515151`, `#797979`, `#a4a4a4`, `#d0d0d0`) y los artefactos de diseño en `.agents/skills/frontend-design/`.

## 8. Contratos funcionales

### Rutas React (`react-router-dom`)
- `/` (Inicio)
- `/about` (Nosotros)
- `/catalog` (Catálogo con filtros avanzados por piel, subtono, acabado, atributos y categorías)
- `/catalog/:slug` (Detalle de Producto Padre con selector de tonos `?shade=...`, tabla INCI, INVIMA y modo de uso)
- `/bundles` (Constructor interactivo de Kits dinámicos)
- `/support` (Atención al cliente: FAQ y tickets PQRS)
- `/contact` (Contacto)
- `/auth` (Log In / Sign Up con detección de credenciales admin especiales)
- `/terms` (Términos y Condiciones)
- `/profile` (Perfil e historial de pedidos del cliente)
- `/favorites` (Favoritos)
- `/cart` (Carrito)
- `/checkout` (Pago en Colombia `COP` y confirmación)
- `/admin` (Dashboard de ventas/inventario + CRUD de Productos, SKUs y Lotes — protegido por rol `ADMIN`)

### Routers Express (`/api/...`)
- `/api/auth`: `POST /register`, `POST /login`, `POST /logout`, `GET /me`
- `/api/products`: `GET /` (filtros avanzados), `GET /:slug` (producto padre + variantes + stock agregado)
- `/api/bundles`: `POST /validate-stock` (validación en tiempo real de $N$ SKUs hijos)
- `/api/favorites`: `GET /`, `POST /toggle`
- `/api/orders` y `/api/payments`: `POST /checkout` (transacción FEFO por lote + descuento individual en bundles + registro de pago en `COP`), `GET /my-orders`
- `/api/support`: `GET /faq`, `POST /tickets`, `GET /tickets`
- `/api/contact`: `POST /`
- `/api/admin`: `GET /dashboard` (ventas, top más/menos vendidos, lotes próximos a vencer), CRUD `/products`, CRUD `/variants`, CRUD `/batches`

## 9. Protocolo obligatorio de memoria

### Al iniciar cada tarea
1. Lee `memory/PROJECT_MEMORY.md`, `memory/DECISIONS.md` y `memory/BACKLOG.md`.
2. Revisa `.agents/skills/frontend-design/assets/` (`docs/mapeo.pdf`, `docs/brandboard.pdf`, `docs/wireframes.pdf` y `logos/*`).

### Al terminar cada tarea
Actualiza `PROJECT_MEMORY.md`, `DECISIONS.md`, `CHANGELOG.md` y `BACKLOG.md` únicamente con cambios verificados en el código.