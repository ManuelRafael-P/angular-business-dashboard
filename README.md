# Business Dashboard

Panel de inteligencia de negocio para portafolio, construido con Angular 15, Angular Material, RxJS y Chart.js 4.

## Requisitos

- Node.js 16.20.2
- npm 8.19.4

## Desarrollo local

```bash
npm ci
npm start
```

Abre http://localhost:4200.

## Funcionalidades

- Panel de indicadores, tendencias de ventas y distribución por categoría.
- Análisis con comparación contra el período anterior (7, 30 o 90 días).
- Gestión de pedidos: búsqueda, filtro por estado, ordenamiento, paginación y detalle.
- Directorio de clientes con ingresos y pedidos agregados.
- Exportación CSV del conjunto visible según filtros.
- Diseño adaptable a móviles.

Los registros son datos de demostración generados de forma determinista para los últimos 180 días; no hay API, usuarios reales ni base de datos. Los ingresos solo incluyen los pedidos completados y se expresan en PEN.

## Verificación

```bash
npm run build
npm test -- --watch=false --browsers=ChromeHeadless
```

La compilación de producción se genera en `dist/angular-business-dashboard`. Las versiones de Angular y Node se mantienen por compatibilidad con el proyecto; actualizar y revisar sus dependencias antes de un despliegue público.
