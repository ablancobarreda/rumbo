import { calcular, cup, usd, type Resultado } from '../cuentas'
import type { Estado, Viaje } from '../modelo'
import { BarraProgreso, Etiqueta, FilaAccion, Nota, Tarjeta } from '../ui/Comunes'
import type { Hoja } from '../ui/Hojas'
import { Flecha } from '../ui/Iconos'
import { Anillo, Casillas, Dato, TINTE_NEGRO, TINTE_ROSA, Vidrio } from '../ui/Vidrio'
import type { Pestana } from '../App'

/**
 * Panorama: primero cuánto llevas recuperado, después la ganancia, el bolsillo y
 * los atajos. Deliberadamente en otro orden que el sitio web original.
 */
export function Panorama({ estado, viaje, r, abrir, irA, verTodoLoQueQueda }: {
  estado: Estado; viaje: Viaje; r: Resultado
  abrir: (h: Hoja) => void; irA: (p: Pestana) => void; verTodoLoQueQueda: () => void
}) {
  const t = estado.tasa
  const sinPrecio = viaje.compras.filter((c) => c.precioVenta <= 0).length
  const margen = r.puesto > 0 ? r.ganancia / r.puesto : 0
  const recuperado = r.puesto > 0 ? r.cobrado / r.puesto : 0

  const veredicto =
    sinPrecio > 0 ? `Falta precio en ${sinPrecio} compra${sinPrecio > 1 ? 's' : ''}`
    : r.puesto === 0 ? 'Empieza anotando algo'
    : margen >= 0.25 ? 'Vale la pena el viaje'
    : margen < 0 ? 'Así pierdes dinero'
    : 'Muy justo'
  const colorVeredicto =
    sinPrecio > 0 || r.puesto === 0 ? 'bg-gris' : margen >= 0.25 ? 'bg-verde' : margen < 0 ? 'bg-rojo' : 'bg-gris'

  const falta = r.puesto - r.cobrado
  const cifras: [string, string, string][] = [
    ['Gastos', usd(r.gastos), ''],
    ['Mercancía', usd(r.mercancia), ''],
    ['Ya cobrado', usd(r.cobrado), 'text-verde'],
    ['Por vender', usd(r.quedaCosto), 'text-rosa'],
  ]

  let piezasOtros = 0
  let costoOtros = 0
  let viajesOtros = 0
  for (const v of estado.viajes) {
    if (v.id === viaje.id) continue
    const ro = calcular(v, t)
    if (ro.quedaPiezas > 0) {
      piezasOtros += ro.quedaPiezas
      costoOtros += ro.quedaCosto
      viajesOtros++
    }
  }

  return (
    <div className="flex flex-col gap-3.5">
      {viaje.ejemplo && (
        <button type="button" onClick={() => abrir({ tipo: 'viajes' })} className="flex items-center gap-3 rounded-xl bg-rosa-suave p-4 text-left">
          <span className="flex-1">
            <span className="block t-titulo-m text-rosa">Viaje de ejemplo</span>
            <span className="block t-body-s text-rosa">Toca para empezar el tuyo.</span>
          </span>
          <Flecha className="text-rosa" />
        </button>
      )}

      {/* El anillo manda, la ganancia lo acompaña. */}
      <Vidrio>
        <div className="flex items-center gap-[18px]">
          <Anillo fraccion={recuperado} color={recuperado >= 1 ? '#2F7A52' : '#BD2E57'}>
            <p className="t-headline">{Math.min(999, Math.round(recuperado * 100))}%</p>
            <Etiqueta>cobrado</Etiqueta>
          </Anillo>
          <div className="flex-1 min-w-0 flex flex-col gap-0.5">
            <Etiqueta>Si vendes todo ganas</Etiqueta>
            <p className="t-display">{usd(r.ganancia)}</p>
            <Nota>≈ {cup(r.ganancia * t)}</Nota>
            <span className="mt-1.5 inline-flex items-center gap-1.5 self-start rounded-full bg-white/80 px-2.5 py-1">
              <span className={`size-1.5 rounded-full ${colorVeredicto}`} />
              <span className="t-body-s text-negro">{veredicto}</span>
            </span>
          </div>
        </div>
        <p className="t-body-s text-negro">
          {r.puesto === 0 ? 'Anota tus gastos y tus compras y aquí verás si el viaje da.'
            : falta > 0 ? `Te faltan ${usd(falta)} para recuperar lo que pusiste.`
            : `Ya recuperaste todo. Llevas ${usd(-falta)} limpios.`}
        </p>
      </Vidrio>

      {/* Carrusel: los números sueltos ya no son tres columnas fijas. */}
      <div className="-mx-5 overflow-x-auto px-5">
        <div className="flex gap-2.5 w-max">
          {cifras.map(([etiqueta, cifra, color]) => (
            <div key={etiqueta} className="w-[132px] rounded-xl border border-linea p-3.5 flex flex-col gap-1">
              <Etiqueta>{etiqueta}</Etiqueta>
              <p className={`t-title ${color}`}>{cifra}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Piezas: casillas en vez de barra. */}
      <Tarjeta>
        <div className="flex items-end gap-3">
          <div className="flex-1">
            <Etiqueta>Mercancía vendida</Etiqueta>
            <p className="t-title">{r.vendidas} de {r.piezas} piezas</p>
          </div>
          <p className="t-title text-rosa">{r.piezas > 0 ? Math.round((r.vendidas * 100) / r.piezas) : 0}%</p>
        </div>
        <Casillas vendidas={r.vendidas} total={r.piezas} />
      </Tarjeta>

      <BolsilloVidrio viaje={viaje} r={r} t={t} abrir={abrir} />

      {r.paquetes > 0 && (
        <Tarjeta>
          <div className="flex gap-3">
            <Dato etiqueta="Paquetes" cifra={String(r.paquetes)} className="flex-1" />
            <Dato etiqueta="Kilos" cifra={String(Math.round(r.kilos))} className="flex-1" />
            <Dato etiqueta="Te costaron" cifra={usd(r.costoEnvios)} color="text-rosa" className="flex-1" />
          </div>
        </Tarjeta>
      )}

      {piezasOtros > 0 && (
        <FilaAccion
          titulo={`Te quedan ${piezasOtros} piezas de otros viajes`}
          detalle={`De ${viajesOtros} viaje${viajesOtros === 1 ? '' : 's'} · te costaron ${usd(costoOtros)}`}
          onClick={verTodoLoQueQueda}
        />
      )}

      <div className="flex flex-col gap-1.5">
        <Etiqueta>Anotar</Etiqueta>
        <FilaAccion titulo="Un gasto" detalle="Taxi, hospedaje, maleta…" onClick={() => abrir({ tipo: 'gasto', etapa: 'SALIDA' })} />
        <FilaAccion titulo="Una compra" detalle="Lo que traes para vender" onClick={() => abrir({ tipo: 'compra', viajeId: viaje.id, compra: null })} />
        <FilaAccion titulo="Una venta" detalle="Cuando vendas en Cuba" onClick={() => irA('INVENTARIO')} />
      </div>
    </div>
  )
}

/** El bolsillo en vidrio: lo que traías, lo que gastaste y lo que queda. */
function BolsilloVidrio({ viaje, r, t, abrir }: { viaje: Viaje; r: Resultado; t: number; abrir: (h: Hoja) => void }) {
  const b = viaje.bolsillo
  const vacio = b.usd <= 0 && b.cup <= 0
  const quedaUsd = b.usd - r.gastosUsd - r.mercancia
  const quedaCup = b.cup - r.gastosCup
  const juntos = quedaUsd + (t > 0 ? quedaCup / t : 0)
  const llevabas = b.usd + (t > 0 ? b.cup / t : 0)
  const gastado = llevabas - juntos

  return (
    <Vidrio tintes={[TINTE_NEGRO, TINTE_ROSA]} radio={18}>
      <div className="flex items-center gap-3">
        <h2 className="t-title flex-1">Tu bolsillo</h2>
        <button type="button" className="t-body-s text-rosa" onClick={() => abrir({ tipo: 'bolsillo' })}>
          {vacio ? 'Anotar' : 'Cambiar'}
        </button>
      </div>
      {vacio ? (
        <p className="t-body-s text-negro">
          Anota con cuánto sales de tu casa, en dólares y en pesos, y te voy diciendo cuánto te queda.
        </p>
      ) : (
        <>
          <div className="flex gap-3">
            <Dato etiqueta="Llevabas" cifra={usd(llevabas)} className="flex-1" />
            <Dato etiqueta="Gastaste" cifra={usd(gastado)} className="flex-1" />
            <Dato etiqueta="Te queda" cifra={usd(juntos)} color={juntos < 0 ? 'text-rojo' : 'text-verde'} className="flex-1" />
          </div>
          <BarraProgreso fraccion={llevabas > 0 ? gastado / llevabas : 0} />
          <p className={`t-body-s ${juntos < 0 ? 'text-rojo' : 'text-negro'}`}>
            {juntos < 0 ? 'Ya gastaste más de lo que trajiste.'
              : quedaUsd < 0 || quedaCup < 0 ? 'Si cambiaste dólares por pesos en el camino, el que vale es «te queda».'
              : [b.usd > 0 ? `${usd(quedaUsd)} en efectivo` : null, b.cup > 0 ? cup(quedaCup) : null].filter(Boolean).join(' · ')}
          </p>
        </>
      )}
    </Vidrio>
  )
}
