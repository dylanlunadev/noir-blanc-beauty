# NOIR & BLANC BEAUTY

E-commerce full-stack para Colombia (COP). Monorepo con React + Vite + TypeScript, Express + Zod y PostgreSQL + Prisma.

## Requisitos

- Node.js 20 o superior (recomendado Node 22 LTS).
- pnpm 9+.
- PostgreSQL 14+.

## Instalación local

```powershell
pnpm run db:generate
pnpm run db:push
pnpm run db:seed
pnpm run dev
```

- Frontend: http://localhost:5173
- API: http://localhost:4000/api/health

## Seed mínimo: solo administrador

El `server/prisma/seed.ts` ya no crea productos, variantes ni lotes. Solo provisiona el administrador configurado en `.env`:

```env
ADMIN_SPECIAL_EMAILS="admin@noirblanc.admin"
ADMIN_USERNAME="noir-admin"
ADMIN_NAME="N&B Admin"
ADMIN_INITIAL_PASSWORD="ChangeMe123!"
SEED_RESET_CATALOG=false
```

El correo y usuario se crean si no existen. Si la cuenta ya existe, el seed conserva su contraseña y actualiza su rol a `ADMIN`.

### Vaciar los productos de demostración que ya existan

Si ejecutaste el seed antiguo, tu PostgreSQL puede conservar los productos de ejemplo. Para iniciar el catálogo vacío una sola vez:

1. Asegúrate de que la base de datos no tenga pedidos con líneas de producto que quieras conservar.
2. En `.env`, cambia temporalmente:

```env
SEED_RESET_CATALOG=true
```

3. Ejecuta:

```powershell
pnpm run db:seed
```

4. Vuelve a dejar `SEED_RESET_CATALOG=false`.

El seed se detiene sin borrar el catálogo si detecta líneas de pedido. La limpieza elimina favoritos y productos existentes; no borra usuarios ni el administrador.

Contraseña inicial de una cuenta creada por primera vez: el valor de `ADMIN_INITIAL_PASSWORD` (por defecto `ChangeMe123!`). Si el administrador ya existía, el seed no cambia su contraseña. Cámbiala antes de publicar el sitio.

## Flujo de administración

1. Inicia sesión en `/auth` con el correo del administrador.
2. Abre `/admin` o entra desde `/profile`.
3. Crea un **producto padre** con descripción, categoría, INCI, uso, atributos y código sanitario verificado.
4. En **Añadir variante / SKU**, selecciona el producto y registra tono, HEX, subtono, precio COP y URLs de galería.
5. En **Registrar lote**, asigna la variante, número de lote, vencimiento y cantidad.
6. El producto aparecerá en el catálogo con stock calculado desde sus lotes vigentes.

El dashboard incluye indicadores, tablas de productos, variantes y lotes. Las acciones de administración se protegen en el servidor mediante JWT y rol `ADMIN`.

## Cuenta y favoritos

- `/profile`: consulta y actualiza nombre/usuario, cambia contraseña, consulta pedidos y elimina la cuenta con confirmación y contraseña.
- `/favorites`: favoritos persistidos en PostgreSQL por usuario. El corazón de las tarjetas y la ficha del producto llama a `/api/favorites/toggle`.
- Al eliminar una cuenta se eliminan los favoritos, tickets y pedidos asociados a esa cuenta. La acción es irreversible.

## Estructura principal

```text
client/
  src/
    App.tsx          # rutas y composición de páginas
    components.tsx   # cabecera, footer, tarjetas y marca
    api.ts           # cliente HTTP y sesión JWT
    data.ts          # taxonomía de navegación (sin productos demo)
    styles.css       # sistema visual y responsive
server/
  prisma/
    schema.prisma    # modelos PostgreSQL
    seed.ts          # solo administrador + limpieza opcional del catálogo demo
  src/
    routes.ts        # endpoints REST, validaciones Zod y CRUD
    middleware.ts    # autenticación y autorización
    services/fefo.ts # consumo de inventario FEFO
```

Para aplicar formato consistente a los archivos TypeScript, TSX y CSS después de instalar dependencias:

```powershell
pnpm format
```

## Diseño y accesibilidad

Se conserva la paleta del brandboard (`#070707`, `#2D2D2D`, `#515151`, `#797979`, `#A4A4A4`, `#D0D0D0`) y las tipografías Cormorant Garamond e Inter. Se añadieron transiciones, elevación sutil de tarjetas, microinteracciones, degradados monocromáticos y respeto a `prefers-reduced-motion`. Mantén contraste WCAG 2.1 AA y foco visible al ampliar componentes.

## Seguridad y limitaciones

- El backend recalcula precios en checkout y mantiene consumo FEFO transaccional.
- No se almacenan datos de tarjetas. El checkout actual es una simulación académica; producción requiere un proveedor de pagos colombiano y webhooks firmados.
- Los códigos sanitarios deben ser verificados antes de publicar cada producto. No introduzcas códigos ficticios.
- Configura `DATABASE_URL`, `JWT_SECRET` y `ADMIN_SPECIAL_EMAILS` en producción. No publiques `.env`.
- No se han ejecutado pruebas integrales con tu PostgreSQL ni despliegue Vercel desde este entorno. Ejecuta instalación, `db:generate`, `db:push`, `build` y pruebas de flujo antes de producción.


## Actualización: catálogo y formularios administrativos

- Subcategorías y tipos de piel se validan mediante enums en Prisma y Zod.
- El formulario de producto usa listas desplegables y checks para tipos de piel.
- Tras crear un producto, queda seleccionado automáticamente en el formulario de variantes.
- Las operaciones del panel muestran avisos accesibles de éxito o error.
- Se evita acceder a `event.currentTarget` después de un `await` al actualizar la contraseña.
- Los errores de servidor se registran con campos seguros para evitar inspecciones recursivas de objetos de error.

Después de actualizar el proyecto, ejecuta `pnpm install`, `pnpm run db:generate` y `pnpm run db:push`. Si ya hay productos antiguos, respalda la base de datos y revisa sus subcategorías/tipos de piel antes de convertir las columnas a enums; los valores existentes deben corresponder a los enums nuevos.

Copia `.env.example` como `.env` y completa tus credenciales locales. No compartas el archivo `.env`.
