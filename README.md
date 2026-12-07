# Rumbo

Cuentas reales de un viaje de compras a Panamá: gastos por etapa en dólares y en pesos,
mercancía, ventas parciales, varios viajes y el precio mínimo al que conviene vender.

Es la versión web de la app Android **Rumbo**, con la misma interfaz y el mismo motor de
cálculo. Se instala en el teléfono como una app: *Compartir → Agregar a pantalla de inicio*.

## Los datos no se mezclan entre personas

No hay servidor, no hay cuentas y no hay base de datos. GitHub Pages solo entrega archivos;
todo lo que se anota queda en el navegador de quien usa la app (`localStorage`) y no sale de
ahí. Dos personas con el mismo enlace tienen cada una sus propios viajes, sin saber de la otra.

La contra: si se borran los datos del navegador o se quita la app de la pantalla de inicio,
los viajes se van. Por eso hay **Cuentas → Tus datos**, que guarda y recupera un archivo de
respaldo. Ese mismo archivo sirve para la app Android y para la web, en los dos sentidos.

## Cómo se trabaja

```bash
npm install
npm run dev      # servidor local
npm test         # las cuentas (18 pruebas)
npm run build    # sitio estático en dist/
```

Al hacer `push` a `main`, GitHub Actions corre las pruebas y publica. Si las cuentas fallan,
no se publica.

## Qué hay dentro

| Archivo | Qué hace |
|---|---|
| `src/modelo.ts` | Los datos: viajes, gastos, compras, ventas. Mismos nombres y valores que la app Android. |
| `src/cuentas.ts` | El motor: lee los números como los escribe la gente, calcula y avisa de la aduana. |
| `src/almacen.ts` | Guardado en el navegador, respaldo y versión de los datos. |
| `src/pantallas/` | Panorama, Ruta, Inventario y Cuentas. |
| `src/ui/` | Piezas compartidas: vidrio, anillo, dona, casillas, hojas. |

El JSON guardado lleva un número de versión (`v`) para poder cambiar la forma de los datos
más adelante sin que se pierda lo anotado.

## Decisiones

- **Sin cuentas ni servidor.** Es el requisito, no una limitación: nadie ve los datos de nadie.
- **`localStorage`, no IndexedDB.** Son decenas de filas por viaje y una sola persona por
  teléfono. Habrá que cambiarlo si algún día hay fotos o miles de ventas.
- **El service worker avisa antes de actualizar.** No se recarga sola a mitad de un apunte.
- **Una sola familia tipográfica, sin cursivas ni serif**, igual que en Android.
