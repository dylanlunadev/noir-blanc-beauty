# Skill: Desarrollo Backend (Node.js + Express.js + Prisma)

## Propósito

Desarrollar la API REST modular de **NOIR & BLANC BEAUTY** usando **Node.js** y **Express.js** (`express.Router()`), validación con **Zod**, autenticación JWT con control de roles (`CUSTOMER` / `ADMIN`) y lógica transaccional de inventario **FEFO** y **Bundles**.

## Activación

Usa esta skill para routers de Express, middlewares de autenticación/autorización, servicios de negocio (FEFO, Bundles, Analytics), pagos y soporte.

## Estructura de Routers Express (`/api`)

- `routes/auth.routes.js`:
  - `POST /api/auth/register`: valida datos y aceptación de `/terms`. Si el email o username coincide con la regla/lista especial de administración (`ADMIN_SPECIAL_EMAILS` o dominio/prefijo configurado), asigna `role = 'ADMIN'`; de lo contrario `'CUSTOMER'`.
  - `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`.
- `routes/products.routes.js`:
  - `GET /api/products`: filtra por categoría, subcategoría, tipo de piel, subtono, acabado, vegano, cruelty-free, waterproof y precio en `COP`.
  - `GET /api/products/:slug`: retorna Producto Padre (descripción, modo de uso, tabla `INCI`, marca, categoría, registro `INVIMA`) junto con sus Variantes/SKUs hijos y stock calculado desde lotes vigentes.
- `routes/bundles.routes.js`:
  - `POST /api/bundles/validate-stock`: recibe arreglo de `{ variantId, quantity }` y verifica en tiempo real si cada SKU hijo cuenta con stock suficiente en lotes no vencidos.
- `routes/orders.routes.js` y `routes/payments.routes.js`:
  - `POST /api/payments/checkout`: ejecuta una transacción atómica (`prisma.$transaction`) que:
    1. Despliega los ítems simples y los SKUs hijos contenidos dentro de cada Bundle.
    2. Para cada SKU hijo, consulta sus lotes (`InventoryBatch`) con `quantity > 0` y `expiration_date > now()` ordenados por `expiration_date ASC` (**FEFO**).
    3. Descuenta secuencialmente de los lotes más próximos a vencer; si no alcanza el stock, revierte la transacción con error `409 Conflict`.
    4. Calcula el total en `COP` en servidor y registra `Order`, `OrderItems`, `BatchAllocations` y `Payment` (`PSE`, `NEQUI`, `DAVIPLATA`, `CARD_SIMULATED` o `ACADEMIC_SIMULATION`).
- `routes/support.routes.js`:
  - `GET /api/support/faq`, `POST /api/support/tickets` (genera `TICKET-XXXXXX`), `GET /api/support/tickets`.
- `routes/admin.routes.js` (protegido por `requireAuth` + `requireAdmin`):
  - `GET /api/admin/dashboard`: métricas de ingresos en `COP`, total de órdenes, top productos/variantes más vendidos, menos vendidos, stock crítico y lotes próximos a vencer (ej. < 60 días).
  - CRUD completo para `/api/admin/products`, `/api/admin/variants` y `/api/admin/batches`.

## Reglas de seguridad

- Validar todos los inputs con Zod en middlewares de Express.
- Verificar `req.user.role === 'ADMIN'` en el servidor antes de permitir acceso a `/api/admin/*`.
- Nunca almacenar datos sensibles de tarjetas; recalcular siempre precios en `COP` en servidor.