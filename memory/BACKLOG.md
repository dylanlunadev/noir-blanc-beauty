# Backlog, riesgos y preguntas abiertas

## Prioridad alta — Implementación MVP Full-Stack

- [x] Organizar `brandboard.pdf`, `mapeo.pdf`, `wireframes.pdf` y los 6 logotipos oficiales en `.agents/skills/frontend-design/assets/`.
- [ ] Integrar los logotipos oficiales (`assets/logos/`) y verificar cumplimiento **WCAG 2.1 Nivel AA** en todas las vistas React.
- [ ] Configurar monorepo/estructura **React.js (Vite + Tailwind)** + **Node.js / Express.js** listo para Vercel.
- [ ] Implementar esquema Prisma con `User` (roles `CUSTOMER`/`ADMIN`), `Product` (INCI, INVIMA), `ProductVariant` (swatch, subtono, EAN, galería), `InventoryBatch` (FEFO), `Bundle`, `Order`, `Payment`, `SupportTicket` y `Favorite`.
- [ ] Implementar servicio transaccional **FEFO** (*First Expired, First Out*) para descuento automático de lotes al confirmar órdenes y kits dinámicos (Bundles).
- [ ] Implementar catálogo con árbol de `mapeo.pdf` y filtros avanzados (tipo de piel, subtono, acabado, vegano, cruelty-free, a prueba de agua).
- [ ] Implementar ficha de producto con **Color Swatches**, sincronización de query param `?shade=`, metadatos SEO dinámicos y `lazy loading` WebP/AVIF.
- [ ] Implementar constructor interactivo de **Bundles** con validación de stock individual en tiempo real.
- [ ] Implementar acceso al sistema (`/auth`) con creación automática de `ADMIN` mediante email/usuario especial y vista `/admin` (Dashboard de ventas, más/menos vendidos, inventario y CRUD completo).
- [ ] Implementar `/checkout` (pagos en Colombia `COP`) y `/support` (FAQ y tickets PQRS).

## Riesgos

- **Concurrencia en FEFO y Bundles:** Múltiples compras simultáneas de un mismo tono o bundle pueden agotar un lote; mitigar mediante `prisma.$transaction` y verificación de stock bloqueante en Express.
- **Peso de galerías (30 tonos x 4 fotos):** Cargar solo las imágenes de la variante activa y usar `loading="lazy"` + formatos `WebP`/`AVIF` desde CDN.
## Implementación MVP — tareas pendientes
- [ ] Ejecutar `npm install`, Prisma generate/push y seed con PostgreSQL real.
- [ ] Completar CRUD visual de administración, perfil e interacción de favoritos.
- [ ] Implementar verificación webhook del PSP (el checkout de ejemplo no es una pasarela real).
- [ ] Automatizar pruebas unitarias FEFO/concurrencia, E2E y auditoría WCAG AA.
- [ ] Sustituir imágenes y datos de catálogo de demostración por activos y datos comerciales autorizados.
