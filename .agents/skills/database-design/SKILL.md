# Skill: Diseño de Base de Datos (PostgreSQL + Prisma WMS/FEFO)

## Propósito

Modelar la base de datos relacional de **NOIR & BLANC BEAUTY** en PostgreSQL con Prisma ORM, soportando la jerarquía **Producto Padre → Variante/SKU → Lote (FEFO)**, kits dinámicos (Bundles), pagos en `COP`, tickets de soporte y analítica administrativa.

## Activación

Usa esta skill para `prisma/schema.prisma`, migraciones, índices y `prisma/seed.ts`.

## Esquema de entidades

1. **User:**
   - `id`, `username` (único), `name`, `email` (único), `passwordHash`, `role` (`CUSTOMER` | `ADMIN`), `acceptedTermsAt`, `createdAt`.
2. **Product (Entidad Padre):**
   - `id`, `slug` (único), `name`, `brand`, `category` (`MAKE_UP`, `HAIR`, `ACCESSORIES`, `SKIN_CARE`), `subcategory`, `description`, `usageInstructions`, `inciIngredients` (`Json` o `Text` estructurado con tabla INCI), `invimaCode` (código sanitario INVIMA), `skinTypes` (`String[]`: grasa, seca, mixta), `finish` (`mate`, `satinado`, `glow`, `natural`), `isVegan` (`Boolean`), `isCrueltyFree` (`Boolean`), `isWaterproof` (`Boolean`), `featured` (`Boolean`), `createdAt`.
3. **ProductVariant / SKU (Entidad Hijo):**
   - `id`, `productId` (FK a `Product`), `shadeSlug`, `shadeName`, `swatchHex` (ej. `#9B111E`), `swatchTextureUrl` (URL WebP/AVIF opcional), `undertone` (`CALIDO`, `FRIO`, `NEUTRO`), `eanCode` (código de barras único), `priceCop` (`Int`), `galleryUrls` (`String[]` con URLs WebP/AVIF en CDN), `createdAt`.
4. **InventoryBatch / Lote (1:N con ProductVariant):**
   - `id`, `variantId` (FK a `ProductVariant`), `batchNumber` (`batch_number`), `expirationDate` (`expiration_date`), `quantity` (`Int`), `createdAt`.
   - *Regla:* El stock disponible de una variante es la suma de `quantity` de sus lotes con `expirationDate > now()`.
5. **Order y OrderItem:**
   - `Order`: `id`, `userId`, `customerName`, `customerEmail`, `shippingAddress`, `city`, `totalCop`, `status`, `createdAt`.
   - `OrderItem`: `id`, `orderId`, `variantId`, `bundleGroupId` (nullable, identifica si proviene de un kit dinámico), `quantity`, `unitPriceCop`.
6. **BatchMovement / Trazabilidad FEFO:**
   - `id`, `orderItemId`, `batchId`, `quantityDeducted`, `createdAt` (auditoría exacta de qué lote se descontó en cada venta).
7. **Payment, SupportTicket, Favorite, ContactMessage:**
   - `Payment`: `id`, `orderId`, `method`, `amountCop`, `status`, `referenceCode` (único), `createdAt`.
   - `SupportTicket`: `id`, `ticketCode` (único), `userId` (nullable), `name`, `email`, `category`, `subject`, `message`, `status`, `createdAt`.
   - `Favorite`: `id`, `userId`, `productId`, `createdAt`.

## Índices y rendimiento

- Índice compuesto en `InventoryBatch(variantId, expirationDate)` para acelerar la selección FEFO (`ORDER BY expiration_date ASC`).
- Índices en `Product(category, subcategory, isVegan, isCrueltyFree, isWaterproof)` y `ProductVariant(undertone, eanCode)`.