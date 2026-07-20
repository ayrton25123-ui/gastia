# GasTia

GasTia es una aplicacion de gestion de gastos e ingresos para finanzas personales.

## Funcionalidades iniciales

- Acceso demo local.
- Dashboard con balance, ingresos, gastos y tasa de ahorro.
- Registro de ingresos y gastos por cuenta con actualizacion automatica de saldos.
- Guardado local en el navegador con `localStorage`.
- Filtro por mes y busqueda de movimientos por concepto, categoria o fecha.
- Exportacion CSV de los movimientos visibles.
- Alta rapida de cuentas nuevas.
- Actividad reciente con eliminacion de movimientos.
- Presupuestos mensuales por categoria con barras de progreso.
- Base Convex preparada para usuarios, cuentas, transacciones y presupuestos.

## Stack

- Next.js App Router
- React
- TypeScript
- Convex
- lucide-react

## Comandos

```bash
npm install
npm run dev
```

Para iniciar Convex:

```bash
npx convex dev
```

Cuando Convex genere la URL publica, agrega el valor a `.env.local`:

```bash
NEXT_PUBLIC_CONVEX_URL=tu_url_de_convex
```
