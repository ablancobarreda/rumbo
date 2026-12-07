// El motor de cálculo, portado tal cual del de la app Android (Cuentas.kt), con los mismos
// redondeos y los mismos avisos. Si cambia acá, tiene que cambiar allá.

import { ETAPAS, type Compra, type EtapaId, type Gasto, type Viaje } from './modelo'

/**
 * Lee lo que la usuaria escribe. En dólares el punto es decimal (3.834 = 3,834);
 * en pesos el punto suele ser de miles (15.000 = 15000).
 */
export function leer(texto: string | undefined | null, pesos = false): number {
  let s = (texto ?? '').replace(/[\s$]/g, '')
  if (s === '') return 0
  const tieneComa = s.includes(',')
  const tienePunto = s.includes('.')
  if (tieneComa && tienePunto) {
    s = s.lastIndexOf(',') > s.lastIndexOf('.')
      ? s.replace(/\./g, '').replace(',', '.')
      : s.replace(/,/g, '')
  } else if (tieneComa) {
    s = pesos && /^\d{1,3}(,\d{3})+$/.test(s) ? s.replace(/,/g, '') : s.replace(',', '.')
  } else if (pesos && /^\d{1,3}(\.\d{3})+$/.test(s) && !s.startsWith('0.')) {
    s = s.replace(/\./g, '')
  } else if ((s.match(/\./g) ?? []).length > 1) {
    s = s.replace(/\./g, '')
  }
  const n = Number(s)
  return Number.isFinite(n) ? n : 0
}

/** Lo mismo pero sin negativos: en la app no existe un gasto negativo. */
export const leerUsd = (t: string | undefined | null) => Math.max(0, leer(t, false))
export const leerCup = (t: string | undefined | null) => Math.max(0, leer(t, true))

// 'always' porque en español Intl no separa los miles de cuatro cifras (4000, no 4.000) y la
// app Android sí lo hace. Las dos tienen que enseñar la misma cifra.
// shortcut: en Safari anterior a la 15.4 este valor se lee como un simple "sí" y esos números
// de cuatro cifras saldrían sin punto; es cosmético, no cambia ninguna cuenta.
const SEPARA = { useGrouping: 'always' } as const

export function usd(v: number): string {
  const a = Math.abs(v)
  const conDecimales = a < 100 && Math.round(a * 100) % 100 !== 0
  const d = conDecimales ? 2 : 0
  const f = new Intl.NumberFormat('es-ES', { ...SEPARA, minimumFractionDigits: d, maximumFractionDigits: d })
  return (v < 0 ? '-$' : '$') + f.format(a)
}

export function cup(v: number): string {
  const f = new Intl.NumberFormat('es-ES', { ...SEPARA, maximumFractionDigits: 0 })
  return (v < 0 ? '-' : '') + f.format(Math.round(Math.abs(v))) + ' CUP'
}

/** 2.5 → "2.5", 4000 → "4000": no mostrar decimales que la usuaria no escribió. */
export const recorta = (v: number): string => (v === Math.floor(v) ? String(Math.trunc(v)) : String(v))

export function gastoEnUsd(g: Gasto, tasaHoy: number): number {
  const t = g.tasa > 0 ? g.tasa : tasaHoy
  return g.usd + (t > 0 ? g.cup / t : 0)
}

export const vendidas = (c: Compra): number => c.ventas.reduce((s, v) => s + v.cantidad, 0)

export const cobrado = (c: Compra, tasaHoy: number): number =>
  c.ventas.reduce((s, v) => {
    const t = v.tasa > 0 ? v.tasa : tasaHoy
    return s + v.cantidad * (v.moneda === 'CUP' ? (t > 0 ? v.precio / t : 0) : v.precio)
  }, 0)

/** Precio de venta pasado a dólares con el cambio de hoy. */
export const precioUsd = (c: Compra, tasaHoy: number): number =>
  c.moneda === 'CUP' ? (tasaHoy > 0 ? c.precioVenta / tasaHoy : 0) : c.precioVenta

/** Todos los números del viaje. Todo en dólares; la pantalla los pasa a pesos cuando hace falta. */
export interface Resultado {
  porEtapa: Record<EtapaId, number>
  gastos: number
  gastosUsd: number
  gastosCup: number
  mercancia: number
  ventaTotal: number
  cobrado: number
  puesto: number
  piezas: number
  vendidas: number
  quedaCosto: number
  quedaPiezas: number
  paquetes: number
  kilos: number
  costoEnvios: number
  ganancia: number
  gananciaReal: number
  /** Cuánto hay que multiplicar el costo de cada pieza para cubrir también los gastos. */
  factor: number
}

export function calcular(viaje: Viaje, tasaHoy: number): Resultado {
  const t = tasaHoy > 0 ? tasaHoy : 1
  const porEtapa = Object.fromEntries(ETAPAS.map((e) => [e.id, 0])) as Record<EtapaId, number>
  let gastosUsd = 0
  let gastosCup = 0
  let paquetes = 0
  let kilos = 0
  let costoEnvios = 0

  for (const g of viaje.gastos) {
    porEtapa[g.etapa] = (porEtapa[g.etapa] ?? 0) + gastoEnUsd(g, t)
    gastosUsd += g.usd
    gastosCup += g.cup
    if (g.envio) {
      paquetes += g.envio.paquetes
      kilos += g.envio.paquetes * g.envio.kg
      costoEnvios += gastoEnUsd(g, t)
    }
  }
  const gastos = Object.values(porEtapa).reduce((a, b) => a + b, 0)

  let mercancia = 0
  let ventaTotal = 0
  let yaCobrado = 0
  let piezas = 0
  let yaVendidas = 0
  let quedaCosto = 0
  let quedaPiezas = 0

  for (const p of viaje.compras) {
    const v = Math.min(vendidas(p), p.cantidad)
    const resto = p.cantidad - v
    const co = cobrado(p, t)
    mercancia += p.cantidad * p.costoUnidad
    yaCobrado += co
    ventaTotal += co + resto * precioUsd(p, t)
    piezas += p.cantidad
    yaVendidas += v
    quedaCosto += resto * p.costoUnidad
    quedaPiezas += resto
  }

  const puesto = gastos + mercancia
  return {
    porEtapa,
    gastos,
    gastosUsd,
    gastosCup,
    mercancia,
    ventaTotal,
    cobrado: yaCobrado,
    puesto,
    piezas,
    vendidas: yaVendidas,
    quedaCosto,
    quedaPiezas,
    paquetes,
    kilos,
    costoEnvios,
    ganancia: ventaTotal - puesto,
    gananciaReal: yaCobrado - puesto,
    factor: mercancia > 0 ? puesto / mercancia : 1,
  }
}

export type Tono = 'AVISO' | 'BIEN'
export interface Aviso {
  tono: Tono
  texto: string
}

/** Avisos de aduana y de precios mal puestos, los mismos que daba la web original. */
export function avisos(p: Compra): Aviso[] {
  const out: Aviso[] = []
  if (p.precioVenta <= 0) {
    out.push({ tono: 'AVISO', texto: 'Falta el precio de venta. Edítalo para ver tu ganancia.' })
  }
  if (p.moneda === 'USD' && p.precioVenta > Math.max(100, p.costoUnidad * 15)) {
    out.push({ tono: 'AVISO', texto: `¿Seguro que lo vendes a ${usd(p.precioVenta)} dólares? Si es en pesos, edita y marca CUP.` })
  }
  if (p.tipo === 'ASEO') {
    if (p.via === 'MALETA') {
      out.push({ tono: 'BIEN', texto: 'Aseo, comida y medicinas entran libres en un bulto aparte, si no parecen para vender.' })
    }
  } else {
    const limite = p.tipo === 'OTRO' && p.costoUnidad > 50 ? 3 : 5
    if (p.cantidad > limite && p.via === 'MALETA') {
      out.push({
        tono: 'AVISO',
        texto: `Llevas ${p.cantidad} iguales en la maleta. La Aduana puede ver los que pasen de ${limite} como para vender y cobrártelos en dólares.`,
      })
    }
  }
  return out
}

export function textoParaCompartir(viaje: Viaje, r: Resultado, tasaHoy: number): string {
  let lider: Compra | null = null
  let mejor = -Infinity
  for (const c of viaje.compras) {
    const v = c.cantidad * (precioUsd(c, tasaHoy) - c.costoUnidad * r.factor)
    if (v > mejor) {
      mejor = v
      lider = c
    }
  }
  const l = [
    `${viaje.nombre} — mis cuentas reales:`,
    `Gastos del viaje: ${usd(r.gastos)} (${cup(r.gastos * tasaHoy)})`,
  ]
  if (r.paquetes > 0) l.push(`Envíos: ${r.paquetes} paquetes (${Math.round(r.kilos)} kg) por ${usd(r.costoEnvios)}`)
  l.push(`Invertí en mercancía: ${usd(r.mercancia)}`)
  l.push(`Puse en total: ${usd(r.puesto)}`)
  l.push(`Si vendo todo cobro: ${usd(r.ventaTotal)}`)
  l.push(`Ganancia: ${usd(r.ganancia)} (${cup(r.ganancia * tasaHoy)})`)
  if (lider) l.push(`Lo que más me deja: ${lider.nombre}`)
  return l.join('\n')
}
