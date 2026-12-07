import { useEffect, useRef, useState } from 'react'
import { avisos, calcular, cobrado, cup, usd, vendidas } from '../cuentas'
import type { Compra, Estado, Viaje } from '../modelo'
import { AvisoFila, BotonPrincipal, Etiqueta, FilaAccion, Nota } from '../ui/Comunes'
import type { Hoja } from '../ui/Hojas'
import { Puntos } from '../ui/Iconos'
import { Casillas, Dato } from '../ui/Vidrio'

export type VistaCompras = 'ESTE_VIAJE' | 'TODO'

/**
 * Inventario: cada producto es una ficha con cabecera de color, rejilla de cifras
 * y casillas de piezas. Nada de filas de etiqueta → número una tras otra.
 */
export function Inventario({ estado, viaje, vista, cambiarVista, abrir, borrarCompra }: {
  estado: Estado; viaje: Viaje; vista: VistaCompras; cambiarVista: (v: VistaCompras) => void
  abrir: (h: Hoja) => void; borrarCompra: (viajeId: string, c: Compra) => void
}) {
  const t = estado.tasa
  const factores = new Map(estado.viajes.map((v) => [v.id, calcular(v, t).factor]))

  const bloques: [Viaje, Compra[]][] =
    vista === 'TODO'
      ? estado.viajes
          .map((v) => [v, v.compras.filter((c) => c.cantidad - vendidas(c) > 0)] as [Viaje, Compra[]])
          .filter(([, cs]) => cs.length > 0)
      : [[viaje, viaje.compras]]

  const piezas = bloques.reduce((s, [, cs]) => s + cs.reduce((x, c) => x + c.cantidad - vendidas(c), 0), 0)

  return (
    <div className="flex flex-col gap-3.5">
      {/* Dos pestañas internas en forma de texto subrayado, no un control segmentado. */}
      <div className="flex gap-6">
        {([['ESTE_VIAJE', 'Este viaje'], ['TODO', 'Todo lo que me queda']] as [VistaCompras, string][]).map(([v, texto]) => (
          <button key={v} type="button" onClick={() => cambiarVista(v)} className="flex flex-col items-center gap-1.5">
            <span className={`t-titulo-m ${v === vista ? 'text-negro' : 'text-gris'}`}>{texto}</span>
            <span className={`h-0.5 rounded-sm bg-rosa ${v === vista ? 'w-[26px]' : 'w-0'}`} />
          </button>
        ))}
      </div>

      <Nota>
        {piezas > 0 ? `Te quedan ${piezas} pieza${piezas === 1 ? '' : 's'} por vender.` : 'No te queda nada por vender.'}
      </Nota>

      {bloques.map(([v, compras]) => (
        <div key={v.id} className="flex flex-col gap-3.5">
          {vista === 'TODO' && <Etiqueta>{v.nombre}{v.id === viaje.id ? ' · este viaje' : ''}</Etiqueta>}
          {compras.length === 0 && <Nota>Todavía no has anotado compras en este viaje.</Nota>}
          {compras.map((c) => (
            <FichaCompra
              key={c.id} compra={c} viajeId={v.id} tasaHoy={t} factor={factores.get(v.id) ?? 1}
              abrir={abrir} borrar={() => borrarCompra(v.id, c)}
            />
          ))}
        </div>
      ))}

      {vista === 'ESTE_VIAJE' && (
        <FilaAccion titulo="Anotar una compra" detalle="Lo que traes para vender"
          onClick={() => abrir({ tipo: 'compra', viajeId: viaje.id, compra: null })} />
      )}
    </div>
  )
}

function FichaCompra({ compra, viajeId, tasaHoy, factor, abrir, borrar }: {
  compra: Compra; viajeId: string; tasaHoy: number; factor: number; abrir: (h: Hoja) => void; borrar: () => void
}) {
  const vend = Math.min(vendidas(compra), compra.cantidad)
  const resto = compra.cantidad - vend
  const minimo = compra.costoUnidad * factor
  const porPieza = compra.moneda === 'CUP'
    ? compra.precioVenta - compra.costoUnidad * tasaHoy
    : compra.precioVenta - compra.costoUnidad
  const precio = (v: number) => (compra.moneda === 'CUP' ? cup(v) : usd(v))

  const [menu, setMenu] = useState(false)
  const caja = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!menu) return
    const fuera = (e: MouseEvent) => {
      if (!caja.current?.contains(e.target as Node)) setMenu(false)
    }
    document.addEventListener('mousedown', fuera)
    return () => document.removeEventListener('mousedown', fuera)
  }, [menu])

  return (
    <div className="rounded-2xl border border-linea overflow-hidden">
      {/* Cabecera: inicial en un cuadro de color, nombre y menú. */}
      <div className={`flex items-center gap-3 p-3.5 ${resto === 0 ? 'bg-[#F4F8F5]' : 'bg-rosa-suave'}`}>
        <span className={`size-10 shrink-0 rounded-[10px] grid place-items-center t-title text-white ${resto === 0 ? 'bg-verde' : 'bg-rosa'}`}>
          {compra.nombre.trim().slice(0, 1).toUpperCase()}
        </span>
        <div className="flex-1 min-w-0">
          <p className="t-title truncate">{compra.nombre}</p>
          <p className={`t-body-s ${resto === 0 ? 'text-verde' : 'text-rosa'}`}>
            {compra.cantidad} piezas · {compra.via === 'MALETA' ? 'en la maleta' : 'por envío'}
          </p>
        </div>
        <div className="relative" ref={caja}>
          <button type="button" onClick={() => setMenu(!menu)} aria-label={`Opciones de ${compra.nombre}`} className="p-2">
            <Puntos />
          </button>
          {menu && (
            <div className="absolute right-0 top-full z-10 mt-1 min-w-32 rounded-lg border border-linea bg-white py-1 shadow-lg">
              <button type="button" className="block w-full px-4 py-2.5 text-left t-body"
                onClick={() => { setMenu(false); abrir({ tipo: 'compra', viajeId, compra }) }}>Editar</button>
              <button type="button" className="block w-full px-4 py-2.5 text-left t-body text-rojo"
                onClick={() => { setMenu(false); borrar() }}>Borrar</button>
            </div>
          )}
        </div>
      </div>

      <div className="p-4 flex flex-col gap-3.5">
        {/* Rejilla 2×2 en vez de cuatro filas. */}
        <div className="flex gap-3">
          <Dato etiqueta="Invertiste" cifra={usd(compra.cantidad * compra.costoUnidad)} className="flex-1" />
          <Dato etiqueta="Vendes a" cifra={precio(compra.precioVenta)} className="flex-1" />
        </div>
        <div className="flex gap-3">
          <Dato
            etiqueta={porPieza >= 0 ? 'Ganas c/u' : 'Pierdes c/u'}
            cifra={compra.precioVenta > 0 ? precio(Math.abs(porPieza)) : '—'}
            color={compra.precioVenta <= 0 ? 'text-gris' : porPieza >= 0 ? 'text-verde' : 'text-rojo'}
            className="flex-1"
          />
          <Dato etiqueta="Tu piso" cifra={precio(compra.moneda === 'CUP' ? minimo * tasaHoy : minimo)} className="flex-1" />
        </div>

        <Casillas vendidas={vend} total={compra.cantidad} />

        <div className="flex items-center gap-3">
          <div className="flex-1 min-w-0">
            <p className="t-titulo-m">{vend} vendidas</p>
            <Nota>cobrado {usd(cobrado(compra, tasaHoy))}{resto > 0 ? ` · quedan ${resto}` : ''}</Nota>
          </div>
          {resto > 0
            ? <BotonPrincipal onClick={() => abrir({ tipo: 'venta', viajeId, compra })}>Vendí</BotonPrincipal>
            : <span className="t-label text-verde">Agotado</span>}
        </div>

        {avisos(compra).map((a, i) => <AvisoFila key={i} aviso={a} />)}
      </div>
    </div>
  )
}
