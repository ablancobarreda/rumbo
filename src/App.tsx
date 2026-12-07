import { useMemo, useState } from 'react'
import { useRegisterSW } from 'virtual:pwa-register/react'
import { useViajes } from './almacen'
import { calcular } from './cuentas'
import type { Compra, Estado, Viaje } from './modelo'
import { Cuentas } from './pantallas/Cuentas'
import { Inventario, type VistaCompras } from './pantallas/Inventario'
import { Panorama } from './pantallas/Panorama'
import { Ruta } from './pantallas/Ruta'
import { BotonBorde, BotonPrincipal } from './ui/Comunes'
import { HojaDatos } from './ui/HojaDatos'
import {
  HojaBolsillo, HojaCompra, HojaGasto, HojaRenombrar, HojaTasa, HojaVenta, HojaViajes,
  type Hoja,
} from './ui/Hojas'
import { Chevron } from './ui/Iconos'

export type Pestana = 'PANORAMA' | 'RUTA' | 'INVENTARIO' | 'CUENTAS'
const PESTANAS: [Pestana, string][] = [
  ['PANORAMA', 'Panorama'], ['RUTA', 'Ruta'], ['INVENTARIO', 'Inventario'], ['CUENTAS', 'Cuentas'],
]

export default function App() {
  const vm = useViajes()
  const e = vm.estado
  const viaje = e.viajes.find((v) => v.id === e.activo) ?? e.viajes[0]
  const r = useMemo(() => calcular(viaje, e.tasa), [viaje, e.tasa])

  const [pestana, setPestana] = useState<Pestana>('PANORAMA')
  const [vistaCompras, setVistaCompras] = useState<VistaCompras>('ESTE_VIAJE')
  const [hoja, setHoja] = useState<Hoja | null>(null)
  const [confirmar, setConfirmar] = useState<{ texto: string; accion: () => void } | null>(null)

  const cerrar = () => setHoja(null)

  async function compartir(texto: string) {
    try {
      if (navigator.share) {
        await navigator.share({ text: texto })
        return
      }
      await navigator.clipboard.writeText(texto)
      alert('Copiado. Pégalo donde quieras mandarlo.')
    } catch {
      // Cancelar el menú de compartir también lanza: no es un error que mostrar.
    }
  }

  return (
    <div className="mx-auto flex min-h-dvh max-w-lg flex-col">
      <BarraSuperior
        viaje={viaje} tasa={e.tasa}
        abrirViajes={() => setHoja({ tipo: 'viajes' })}
        abrirTasa={() => setHoja({ tipo: 'tasa' })}
      />

      <main className="flex-1 px-5 pt-1 pb-28">
        {pestana === 'PANORAMA' && (
          <Panorama
            estado={e} viaje={viaje} r={r} abrir={setHoja} irA={setPestana}
            verTodoLoQueQueda={() => { setVistaCompras('TODO'); setPestana('INVENTARIO') }}
          />
        )}
        {pestana === 'RUTA' && (
          <Ruta viaje={viaje} r={r} tasaHoy={e.tasa} abrir={setHoja} borrarGasto={vm.borrarGasto} />
        )}
        {pestana === 'INVENTARIO' && (
          <Inventario
            estado={e} viaje={viaje} vista={vistaCompras} cambiarVista={setVistaCompras} abrir={setHoja}
            borrarCompra={(viajeId: string, c: Compra) =>
              setConfirmar({ texto: `¿Borrar «${c.nombre}» y sus ventas?`, accion: () => vm.borrarCompra(viajeId, c.id) })}
          />
        )}
        {pestana === 'CUENTAS' && (
          <Cuentas estado={e} viaje={viaje} r={r} compartir={compartir} abrir={setHoja} />
        )}
      </main>

      <BarraPestanas actual={pestana} cambiar={setPestana} />

      {hoja?.tipo === 'gasto' && (
        <HojaGasto etapaInicial={hoja.etapa} tasaHoy={e.tasa} alCerrar={cerrar} alGuardar={vm.agregarGasto} />
      )}
      {hoja?.tipo === 'compra' && (
        <HojaCompra
          compra={hoja.compra} alCerrar={cerrar}
          alGuardar={(c) => (hoja.compra ? vm.guardarCompra(hoja.viajeId, c) : vm.agregarCompra(c))}
        />
      )}
      {hoja?.tipo === 'venta' && (
        <HojaVenta
          compra={hoja.compra} tasaHoy={e.tasa} alCerrar={cerrar}
          alGuardar={(v) => vm.anotarVenta(hoja.viajeId, hoja.compra.id, v)}
        />
      )}
      {hoja?.tipo === 'bolsillo' && (
        <HojaBolsillo bolsillo={viaje.bolsillo} alCerrar={cerrar} alGuardar={vm.guardarBolsillo} />
      )}
      {hoja?.tipo === 'tasa' && <HojaTasa tasaHoy={e.tasa} alCerrar={cerrar} alGuardar={vm.cambiarTasa} />}
      {hoja?.tipo === 'viajes' && (
        <HojaViajes
          estado={e} alCerrar={cerrar} alElegir={vm.elegirViaje} alCrear={vm.nuevoViaje}
          alRenombrar={(v: Viaje) => setHoja({ tipo: 'renombrar', viaje: v })}
          alBorrar={(v: Viaje) =>
            setConfirmar({ texto: `¿Borrar «${v.nombre}» con todo lo anotado?`, accion: () => vm.borrarViaje(v.id) })}
        />
      )}
      {hoja?.tipo === 'renombrar' && (
        <HojaRenombrar viaje={hoja.viaje} alCerrar={cerrar} alGuardar={(n) => vm.renombrarViaje(hoja.viaje.id, n)} />
      )}
      {hoja?.tipo === 'datos' && (
        <HojaDatos estado={e} alCerrar={cerrar} alImportar={(nuevo: Estado) => vm.reemplazar(nuevo)} />
      )}

      {confirmar && (
        <div className="fixed inset-0 z-50 grid place-items-center p-6">
          <button type="button" aria-label="Cancelar" onClick={() => setConfirmar(null)} className="absolute inset-0 bg-negro/35" />
          <div role="dialog" aria-modal="true" className="relative w-full max-w-sm rounded-2xl bg-white p-6 flex flex-col gap-4">
            <h2 className="t-title">Borrar</h2>
            <p className="t-body">{confirmar.texto}</p>
            <div className="flex gap-3">
              <BotonBorde className="flex-1" onClick={() => setConfirmar(null)}>No</BotonBorde>
              <BotonPrincipal className="flex-1" onClick={() => { confirmar.accion(); setConfirmar(null) }}>
                Sí, borrar
              </BotonPrincipal>
            </div>
          </div>
        </div>
      )}

      <AvisoDeVersion />
    </div>
  )
}

/** Dos píldoras: el viaje a la izquierda, el cambio del día a la derecha. */
function BarraSuperior({ viaje, tasa, abrirViajes, abrirTasa }: {
  viaje: Viaje; tasa: number; abrirViajes: () => void; abrirTasa: () => void
}) {
  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur pt-segura">
      <div className="flex items-center gap-2.5 px-5 pt-3 pb-2.5">
        <button type="button" onClick={abrirViajes} className="flex min-w-0 flex-1 items-center gap-1 rounded-full bg-negro pl-4 pr-2.5 py-2.5 text-white">
          <span className="t-titulo-m truncate">{viaje.nombre}</span>
          <Chevron className="shrink-0" />
        </button>
        <button type="button" onClick={abrirTasa} className="flex shrink-0 items-center gap-1.5 rounded-full border border-linea px-3.5 py-2.5">
          <span className="t-titulo-m">{Math.round(tasa)}</span>
          <span className="t-label-s text-gris">cup/usd</span>
        </button>
      </div>
    </header>
  )
}

/** Barra flotante: la pestaña activa se rellena de rosa, sin iconos. */
function BarraPestanas({ actual, cambiar }: { actual: Pestana; cambiar: (p: Pestana) => void }) {
  return (
    <nav className="fixed bottom-0 left-1/2 z-30 w-full max-w-lg -translate-x-1/2 px-4 pb-2.5 pb-segura">
      <div className="flex gap-0.5 rounded-full bg-barra p-1">
        {PESTANAS.map(([p, titulo]) => (
          <button
            key={p} type="button" onClick={() => cambiar(p)} aria-current={p === actual ? 'page' : undefined}
            className={`flex-1 truncate rounded-full py-3 t-body-s ${p === actual ? 'bg-rosa text-white' : 'text-gris'}`}
          >{titulo}</button>
        ))}
      </div>
    </nav>
  )
}

/**
 * Sin esto la gente queda clavada en una versión vieja: el service worker guarda la app
 * entera y no la cambia solo. Avisamos y que decida, para no recargar a mitad de un apunte.
 */
function AvisoDeVersion() {
  const { needRefresh: [hay, setHay], updateServiceWorker } = useRegisterSW()
  if (!hay) return null
  return (
    <div className="fixed inset-x-0 bottom-24 z-40 mx-auto flex max-w-lg items-center gap-3 px-5">
      <div className="flex flex-1 items-center gap-3 rounded-xl bg-negro px-4 py-3 text-white">
        <p className="t-body-s flex-1">Hay una versión nueva de Rumbo.</p>
        <button type="button" className="t-label text-white underline" onClick={() => void updateServiceWorker(true)}>
          Actualizar
        </button>
        <button type="button" aria-label="Ahora no" className="t-body-s text-white/60" onClick={() => setHay(false)}>
          Ahora no
        </button>
      </div>
    </div>
  )
}
