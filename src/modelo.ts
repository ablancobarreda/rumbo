// Mismo modelo de datos que la app Android, con los mismos nombres de campo y los mismos
// valores de enum. Así un respaldo exportado en un lado se importa en el otro sin traducir.

export type Moneda = 'CUP' | 'USD'
export type Via = 'MALETA' | 'ENVIO'
export type Tipo = 'ROPA' | 'ASEO' | 'OTRO'
export type EtapaId = 'SALIDA' | 'PANAMA' | 'ENVIO' | 'REGRESO'

/** Tipo de mercancía: cambia el aviso de aduana. */
export const TIPOS: { id: Tipo; etiqueta: string }[] = [
  { id: 'ROPA', etiqueta: 'Ropa, zapatos, bisutería' },
  { id: 'ASEO', etiqueta: 'Aseo, comida, medicinas' },
  { id: 'OTRO', etiqueta: 'Equipos y otras cosas' },
]

/** Momento del viaje al que se carga un gasto. */
export const ETAPAS: { id: EtapaId; titulo: string; frase: string; sugerencias: string[] }[] = [
  {
    id: 'SALIDA',
    titulo: 'Saliendo de Cuba',
    frase: 'la salida de Cuba',
    sugerencias: ['Taxi o guagua a La Habana', 'Comida en el camino', 'Pasaje de avión', 'Visa y abogado', 'Pasaporte', 'Dormir en La Habana'],
  },
  {
    id: 'PANAMA',
    titulo: 'En Panamá',
    frase: 'Panamá',
    sugerencias: ['Hospedaje', 'Comida', 'Taxi', 'Ir a la Zona Libre', 'Línea de teléfono', 'Lavandería'],
  },
  {
    id: 'ENVIO',
    titulo: 'Maletas y envíos',
    frase: 'maletas y envíos',
    sugerencias: ['Maleta extra', 'Exceso de peso', 'Envío por agencia', 'Forrar maletas', 'Maletas o cajas'],
  },
  {
    id: 'REGRESO',
    titulo: 'Regreso a Cuba',
    frase: 'el regreso a Cuba',
    sugerencias: ['Aduana', 'Taxi del aeropuerto', 'Transporte a la casa', 'Mover la mercancía'],
  },
]

export const etapa = (id: EtapaId) => ETAPAS.find((e) => e.id === id) ?? ETAPAS[0]
export const tipo = (id: Tipo) => TIPOS.find((t) => t.id === id) ?? TIPOS[0]

/** Paquetes enviados dentro de un gasto de envío. */
export interface Envio {
  paquetes: number
  kg: number
  precioUnidad: number
}

/** Un gasto puede llevar parte en dólares y parte en pesos; guarda el cambio del día. */
export interface Gasto {
  id: string
  etapa: EtapaId
  concepto: string
  usd: number
  cup: number
  tasa: number
  envio?: Envio | null
}

/** Una venta parcial: cuántas piezas, a qué precio y con qué cambio. */
export interface Venta {
  id: string
  cantidad: number
  precio: number
  moneda: Moneda
  tasa: number
  fecha: string
}

export interface Compra {
  id: string
  nombre: string
  cantidad: number
  costoUnidad: number // siempre en USD: así se compra en Panamá
  precioVenta: number
  moneda: Moneda
  via: Via
  tipo: Tipo
  ventas: Venta[]
}

export interface Bolsillo {
  usd: number
  cup: number
}

export interface Viaje {
  id: string
  nombre: string
  fecha: string
  bolsillo: Bolsillo
  gastos: Gasto[]
  compras: Compra[]
  ejemplo: boolean
}

export interface Estado {
  tasa: number
  activo: string
  viajes: Viaje[]
}

export const nuevoId = (): string =>
  Date.now().toString(36) + Math.floor(Math.random() * 1e9).toString(36)

const dos = (n: number) => String(n).padStart(2, '0')

export function hoy(): string {
  const d = new Date()
  return `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}`
}

const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre']

export const nombreDelMes = (): string => 'Viaje de ' + MESES[new Date().getMonth()]

export const viajeVacio = (nombre: string): Viaje => ({
  id: nuevoId(),
  nombre,
  fecha: hoy(),
  bolsillo: { usd: 0, cup: 0 },
  gastos: [],
  compras: [],
  ejemplo: false,
})
