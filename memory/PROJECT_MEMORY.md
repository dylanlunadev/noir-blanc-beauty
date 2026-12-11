# Memoria del Proyecto — NOIR & BLANC BEAUTY

## Estado
- Código base full-stack generado: React/Vite/TypeScript/Tailwind, Express modular, Prisma/PostgreSQL y configuración Vercel.
- Assets originales, skills y documentación fuente conservados.
- El MVP incluye vistas de catálogo, detalle con swatches y query param, bundles, carrito, checkout, auth, admin, soporte y páginas informativas.
- Se conectó el catálogo del frontend al endpoint PostgreSQL `/api/products`; `client/src/data.ts` conserva solo la taxonomía y no carga productos de demostración.
- Se añadieron perfil de cuenta (edición de nombre/usuario, cambio de contraseña, pedidos y eliminación autenticada), favoritos persistidos por usuario y botones de favorito en tarjetas/detalle.
- El panel `/admin` incorpora dashboard y formularios/tablas CRUD para productos padre, variantes/SKU y lotes.
- El seed quedó limitado al administrador; `SEED_RESET_CATALOG=true` permite limpiar una sola vez los productos demo previos si no existen líneas de pedido.
- Se añadieron microinteracciones, degradados monocromáticos, transiciones y estilos responsive para perfil y dashboard.
- API incluye autenticación JWT, Zod, FEFO transaccional con bloqueo de filas, tickets PQRS y endpoints administrativos.

## Pendiente de verificación externa
- Instalar dependencias, ejecutar generación Prisma, migración contra PostgreSQL real y pruebas E2E/axe.
- Sustituir datos de demostración, imágenes de stock, códigos INVIMA ilustrativos y credenciales iniciales antes de producción.
- Conectar proveedor de pagos colombiano y webhook firmado; el checkout actual es académico.
- Ejecutar validación real de perfil, favoritos y CRUD con PostgreSQL y una cuenta ADMIN.
