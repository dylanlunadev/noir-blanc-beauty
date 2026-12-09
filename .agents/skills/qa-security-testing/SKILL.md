# Skill: QA & Security Testing (React + Express + WMS/FEFO)

## Propósito

Verificar que **NOIR & BLANC BEAUTY** cumpla los requisitos funcionales, transaccionales (FEFO y Bundles), de rendimiento de assets y de control de acceso administrativo antes del despliegue en Vercel.

## Activación

Usa esta skill antes de dar por cerrada una funcionalidad crítica o desplegar en producción.

## Matriz de verificación crítica

| Área | Escenario | Resultado esperado |
|---|---|---|
| Swatches & URL | Seleccionar tono en `/catalog/:slug` | Actualiza `?shade=`, galería, stock y SEO sin recargar página |
| Filtros avanzados | Combinar piel + subtono + acabado + vegano | Retorna solo productos que cumplen todos los criterios |
| Inventario FEFO | SKU con Lote A (vence en 15 días, cant. 2) y Lote B (vence en 180 días, cant. 5); comprar 3 unidades | Descuenta 2 unidades del Lote A y 1 del Lote B; ignora lotes ya vencidos |
| Bundles | Armar kit con 3 SKUs donde 1 está agotado | Bloquea agregar al carrito y señala cuál SKU no tiene stock |
| Bundles (Pago) | Confirmar compra de un bundle de 3 SKUs | Descuenta inventario FEFO de cada uno de los 3 SKUs hijos por separado |
| Auth & Admin | Registrarse con email/usuario especial vs. usuario normal | Especial obtiene rol `ADMIN` y accede a `/admin`; normal recibe `403` en `/api/admin/*` |
| Dashboard Admin | Consultar ventas, más/menos vendidos y alertas de lotes | Métricas coinciden exactamente con órdenes pagadas y lotes en BD |
| Assets & Rendimiento | Abrir producto con 30 variantes x 4 fotos | Carga diferida (`lazy`) activa y formatos `WebP`/`AVIF` desde CDN sin bloquear render |
| Accesibilidad WCAG AA | Auditar contraste, teclado, ARIA en swatches/filtros y formularios | Ratio >= 4.5:1, foco visible, `role="radiogroup"` en tonos, `<label>` asociado y `aria-live` |

## Checklist previo a despliegue en Vercel

1. Build de frontend React y rutas API de Express sin errores.
2. Variables de entorno (`DATABASE_URL`, `JWT_SECRET`, `ADMIN_SPECIAL_EMAILS`, `CDN_BASE_URL`) configuradas en Vercel y documentadas en `.env.example`.
3. Migraciones Prisma aplicadas y `seed.ts` ejecutado con productos padre, variantes, lotes con distintas fechas de vencimiento y usuario admin de prueba.