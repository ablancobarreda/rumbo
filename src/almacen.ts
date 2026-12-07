// Todo vive en el navegador de quien usa la app. No hay servidor, no hay cuentas y no hay
// forma de que los datos de una persona lleguen a otra: GitHub Pages solo sirve archivos.
//
// shortcut: el estado entero es un JSON en localStorage, no IndexedDB. Son decenas de filas
// por viaje y una sola usuaria por teléfono; pasar a IndexedDB si algún día hay fotos o miles
// de ventas, porque localStorage ronda los 5 MB y es síncrono.

import { useCallback, useEffect, useState } from 'react'
import { estadoInicial } from './ejemplo'
import {
  nombreDelMes, nuevoId, viajeVacio,
  type Bolsillo, type Compra, type Estado, type Gasto, type Venta, type Viaje,
} from './modelo'

const CLAVE = 'rumbo.estado'
/** Sube este número al cambiar la forma de los datos, y migra en `migrar`. */
export const VERSION = 1

interface Envoltorio {
  app: 'rumbo'
  v: number
  estado: Estado
}

/** Acepta el envoltorio con versión y también un Estado pelado (respaldo de la app Android). */
function leerEnvoltorio(crudo: string): Estado | null {
  let datos: unknown
  try {
    datos = JSON.parse(crudo)
  } catch {
    return null
  }
  if (!datos || typeof datos !== 'object') return null
  const posible = datos as Partial<Envoltorio> & Partial<Estado>
  const estado = (posible.estado ?? posible) as Partial<Estado>
  if (!Array.isArray(estado.viajes) || estado.viajes.length === 0) return null
  return migrar(estado as Estado, typeof posible.v === 'number' ? posible.v : VERSION)
}

/** Rellena lo que falte para que una versión vieja del JSON no rompa la pantalla. */
function migrar(e: Estado, _desde: number): Estado {
  return {
    tasa: Number(e.tasa) > 0 ? Number(e.tasa) : 800,
    activo: e.activo ?? e.viajes[0].id,
    viajes: e.viajes.map((v) => ({
      id: v.id ?? nuevoId(),
      nombre: v.nombre ?? 'Viaje',
      fecha: v.fecha ?? '',
      ejemplo: v.ejemplo === true,
      bolsillo: { usd: v.bolsillo?.usd ?? 0, cup: v.bolsillo?.cup ?? 0 },
      gastos: (v.gastos ?? []).map((g) => ({ ...g, envio: g.envio ?? null })),
      compras: (v.compras ?? []).map((c) => ({ ...c, ventas: c.ventas ?? [] })),
    })),
  }
}

function cargar(): Estado {
  try {
    const crudo = localStorage.getItem(CLAVE)
    if (crudo) {
      const e = leerEnvoltorio(crudo)
      if (e) return e
    }
  } catch {
    // Safari en navegación privada lanza al tocar localStorage: seguimos en memoria.
  }
  return estadoInicial()
}

function guardar(e: Estado) {
  try {
    const env: Envoltorio = { app: 'rumbo', v: VERSION, estado: e }
    localStorage.setItem(CLAVE, JSON.stringify(env))
  } catch {
    // Sin espacio o sin permiso: la app sigue funcionando, pero no persiste.
  }
}

export const comoTexto = (e: Estado): string =>
  JSON.stringify({ app: 'rumbo', v: VERSION, estado: e } satisfies Envoltorio, null, 2)

export const desdeTexto = (crudo: string): Estado | null => leerEnvoltorio(crudo)

/** Le pide al navegador que no borre estos datos para hacer espacio. */
export function pedirPersistencia() {
  navigator.storage?.persist?.().catch(() => {})
}

export function useViajes() {
  const [estado, setEstado] = useState<Estado>(cargar)

  useEffect(() => {
    guardar(estado)
  }, [estado])

  const editar = useCallback((bloque: (e: Estado) => Estado) => setEstado((e) => bloque(e)), [])

  const enViaje = useCallback(
    (id: string, bloque: (v: Viaje) => Viaje) =>
      editar((e) => ({ ...e, viajes: e.viajes.map((v) => (v.id === id ? bloque(v) : v)) })),
    [editar],
  )

  /** Edita el viaje activo y lo marca como real: deja de ser el de ejemplo. */
  const enActivo = useCallback(
    (bloque: (v: Viaje) => Viaje) =>
      editar((e) => ({ ...e, viajes: e.viajes.map((v) => (v.id === e.activo ? bloque(v) : v)) })),
    [editar],
  )

  return {
    estado,
    reemplazar: (e: Estado) => setEstado(e),
    cambiarTasa: (v: number) => editar((e) => ({ ...e, tasa: v })),
    elegirViaje: (id: string) => editar((e) => ({ ...e, activo: id })),
    nuevoViaje: (nombre: string) =>
      editar((e) => {
        const v = viajeVacio(nombre.trim() || nombreDelMes())
        return { ...e, viajes: [...e.viajes, v], activo: v.id }
      }),
    renombrarViaje: (id: string, nombre: string) => enViaje(id, (v) => ({ ...v, nombre })),
    borrarViaje: (id: string) =>
      editar((e) => {
        const quedan = e.viajes.filter((v) => v.id !== id)
        if (quedan.length === 0) return e
        return { ...e, viajes: quedan, activo: e.activo === id ? quedan[0].id : e.activo }
      }),
    guardarBolsillo: (b: Bolsillo) => enActivo((v) => ({ ...v, bolsillo: b })),
    agregarGasto: (g: Gasto) => enActivo((v) => ({ ...v, gastos: [...v.gastos, g], ejemplo: false })),
    borrarGasto: (id: string) => enActivo((v) => ({ ...v, gastos: v.gastos.filter((g) => g.id !== id) })),
    agregarCompra: (c: Compra) => enActivo((v) => ({ ...v, compras: [...v.compras, c], ejemplo: false })),
    guardarCompra: (viajeId: string, c: Compra) =>
      enViaje(viajeId, (v) => ({ ...v, compras: v.compras.map((x) => (x.id === c.id ? c : x)) })),
    borrarCompra: (viajeId: string, compraId: string) =>
      enViaje(viajeId, (v) => ({ ...v, compras: v.compras.filter((c) => c.id !== compraId) })),
    anotarVenta: (viajeId: string, compraId: string, venta: Venta) =>
      enViaje(viajeId, (v) => ({
        ...v,
        compras: v.compras.map((c) => (c.id === compraId ? { ...c, ventas: [...c.ventas, venta] } : c)),
      })),
  }
}
