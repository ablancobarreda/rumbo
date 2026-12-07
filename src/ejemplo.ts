import { hoy, nuevoId, type Compra, type Envio, type Estado, type EtapaId, type Gasto, type Tipo, type Via, type Viaje } from './modelo'

/** Viaje de muestra: lo primero que ve quien abre la app, para entender de qué va. */
export function viajeEjemplo(): Viaje {
  const t = 785
  const g = (etapa: EtapaId, concepto: string, usd = 0, cupe = 0, envio: Envio | null = null): Gasto => ({
    id: nuevoId(), etapa, concepto, usd, cup: cupe, tasa: t, envio,
  })
  const c = (nombre: string, cantidad: number, costoUnidad: number, precioVenta: number, via: Via, tipo: Tipo, vend: number): Compra => ({
    id: nuevoId(), nombre, cantidad, costoUnidad, precioVenta, moneda: 'CUP', via, tipo,
    ventas: vend > 0 ? [{ id: nuevoId(), cantidad: vend, precio: precioVenta, moneda: 'CUP', tasa: t, fecha: hoy() }] : [],
  })
  return {
    id: 'ejemplo',
    nombre: 'Viaje de ejemplo',
    fecha: hoy(),
    ejemplo: true,
    bolsillo: { usd: 3000, cup: 0 },
    gastos: [
      g('SALIDA', 'Taxi a La Habana', 0, 15000),
      g('SALIDA', 'Comida en el camino', 0, 3000),
      g('SALIDA', 'Pasaje de avión', 450),
      g('SALIDA', 'Visa y abogado', 150),
      g('PANAMA', 'Hospedaje 5 noches', 150),
      g('PANAMA', 'Comida', 100),
      g('PANAMA', 'Ir a la Zona Libre', 40),
      g('ENVIO', 'Maleta extra', 43),
      g('ENVIO', '2 envíos de 20 kg', 220, 0, { paquetes: 2, kg: 20, precioUnidad: 110 }),
      g('REGRESO', 'Taxi del aeropuerto a la casa', 0, 18000),
    ],
    compras: [
      c('Pulóveres de mujer', 100, 2.5, 4000, 'MALETA', 'ROPA', 35),
      c('Jeans', 50, 7, 15000, 'MALETA', 'ROPA', 12),
      c('Tenis', 30, 10, 18000, 'ENVIO', 'ROPA', 10),
      c('Vestidos', 50, 6, 11000, 'MALETA', 'ROPA', 8),
      c('Perfumes', 40, 5, 9000, 'ENVIO', 'OTRO', 15),
      c('Champú grande', 30, 2.5, 2000, 'ENVIO', 'ASEO', 10),
    ],
  }
}

export function estadoInicial(): Estado {
  const v = viajeEjemplo()
  return { tasa: 785, activo: v.id, viajes: [v] }
}
