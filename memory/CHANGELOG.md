# Registro de cambios del proyecto

## 2026-11-28 — Adaptación inicial y módulos de Pago y Soporte

- **Tipo:** Arquitectura / Documentación.
- **Alcance:** Definición inicial de **NOIR & BLANC BEAUTY** en Colombia (`COP`), estructura de navegación `mapeo.pdf`, módulo de pagos y centro de atención al cliente.
- **Archivos:** `AGENTS.md`, `README.md`, `memory/*`, `.agents/skills/*`.

## 2026-12-02 — Migración a React + Express, WMS/FEFO, Swatches, Bundles y Admin Dashboard

- **Tipo:** Arquitectura / Modelo de datos / Alcance funcional.
- **Alcance:** Actualización del stack a React.js + Express.js + Node.js; incorporación de modelo Producto Padre → SKU Hijo → Lote (FEFO), selector de tonos sincronizado por URL (`?shade=`), filtros avanzados cosméticos, kits dinámicos (Bundles), carga diferida WebP/AVIF desde CDN, acceso especial de administrador y dashboard de ventas/inventario. Ubicación de `mapeo.pdf`, brandboard y wireframes en `.agents/skills/frontend-design/`.
- **Archivos:** `AGENTS.md`, `README.md`, `memory/*`, `.agents/skills/*`.
- **Pruebas:** Validación de consistencia documental y contratos API/BD.
- **Pendientes:** Generar código base React + Express, aplicar migraciones Prisma y desplegar en Vercel.
## 2026-12-06 — Reorganización de assets en frontend-design y estándar WCAG 2.1 AA

- **Tipo:** Estructura de proyecto / Diseño / Accesibilidad.
- **Alcance:** Creación de `.agents/skills/frontend-design/assets/docs/` (`brandboard.pdf`, `mapeo.pdf`, `wireframes.pdf`) y `assets/logos/` (6 variantes normalizadas de logo e isotipo), corrección de `memory/DECISIONS.md` y adición de criterios obligatorios de accesibilidad **WCAG 2.1 AA**.
- **Archivos:** `AGENTS.md`, `README.md`, `memory/*`, `.agents/skills/frontend-design/SKILL.md`, `.agents/skills/qa-security-testing/SKILL.md`.

## 2026-12-06 — Generación de MVP full-stack

- Se creó monorepo React/Vite/TypeScript/Tailwind + Express/Zod + Prisma/PostgreSQL.
- Se integraron seis logotipos oficiales, taxonomía extraída del mapeo y vistas responsive.
- Se añadieron modelos jerárquicos, seed idempotente, autenticación, validación de bundles y checkout FEFO transaccional.
- Pendiente: instalación, migración real, pruebas automatizadas, pasarela certificada y revisión final de accesibilidad.


## 2026-12-06 — Cuenta, favoritos, CRUD y seed mínimo

- Se conectó el catálogo a PostgreSQL y se retiró el catálogo de demostración del frontend.
- Se añadió gestión de perfil, cambio de contraseña, eliminación autenticada e historial de pedidos.
- Se conectaron favoritos por usuario a PostgreSQL, con control desde tarjetas, detalle y página `/favorites`.
- Se incorporó dashboard con formularios y tablas de mantenimiento para producto padre, variantes/SKU y lotes.
- Se simplificó el seed para crear únicamente el administrador y se añadió limpieza opcional y protegida del catálogo demo anterior.
- Se añadieron estilos de microinteracción, degradados discretos y animación con soporte para `prefers-reduced-motion`.
- **Verificación:** análisis sintáctico TypeScript/TSX correcto; build, migraciones y pruebas integrales pendientes de ejecutar en entorno con dependencias y PostgreSQL.
