import { useState } from 'react'
import { cup, gastoEnUsd, usd, type Resultado } from '../cuentas'
import { ETAPAS, type EtapaId, type Viaje } from '../modelo'
import { Etiqueta, Nota } from '../ui/Comunes'
import type { Hoja } from '../ui/Hojas'
import { Chevron, Equis, Visto } from '../ui/Iconos'
import { TINTE_NEGRO, TINTE_ROSA, Vidrio } from '../ui/Vidrio'

/**
 * Ruta: el viaje como una línea de tiempo continua con etapas que se abren y cierran.
 * Nada de cuatro bloques iguales uno detrás de otro.
 */
export function Ruta({ viaje, r, tasaHoy, abrir, borrarGasto }: {
  viaje: Viaje; r: Resultado; tasaHoy: number; abrir: (h: Hoja) => void; borrarGasto: (id: string) => void
}) {
  // La primera etapa con gastos empieza abierta; si no hay ninguno, la primera.
  const [abierta, setAbierta] = useState<EtapaId>(
    () => ETAPAS.find((e) => viaje.gastos.some((g) => g.etapa === e.id))?.id ?? 'SALIDA',
  )

  return (
    <div className="flex flex-col gap-3">
      <Vidrio tintes={[TINTE_ROSA, TINTE_NEGRO]} radio={18}>
        <Etiqueta>Lo que te costó moverte</Etiqueta>
        <p className="t-display">{usd(r.gastos)}</p>
        <p className="t-body-s text-negro">
          {cup(r.gastos * tasaHoy)} · {viaje.gastos.length} apunte{viaje.gastos.length === 1 ? '' : 's'}
        </p>
      </Vidrio>

      {ETAPAS.map((etapa, i) => {
        const items = viaje.gastos.filter((g) => g.etapa === etapa.id)
        const total = r.porEtapa[etapa.id] ?? 0
        const esUltima = i === ETAPAS.length - 1
        const estaAbierta = abierta === etapa.id

        return (
          <div key={etapa.id} className="flex items-stretch gap-3">
            {/* La línea de tiempo: nodo lleno si ya hay algo anotado. */}
            <div className="w-[22px] shrink-0 flex flex-col items-center">
              <span className={`size-[22px] shrink-0 rounded-full grid place-items-center border-[1.5px] ${
                items.length === 0 ? 'bg-white border-linea' : 'bg-rosa border-rosa'}`}
              >
                {items.length === 0
                  ? <span className="t-label-s text-gris">{i + 1}</span>
                  : <Visto className="text-white" />}
              </span>
              {!esUltima && <span className="w-px flex-1 bg-linea" />}
            </div>

            <div className="flex-1 min-w-0 flex flex-col gap-2 pb-1">
              <button
                type="button" aria-expanded={estaAbierta}
                onClick={() => setAbierta(estaAbierta ? ETAPAS[(i + 1) % ETAPAS.length].id : etapa.id)}
                className="flex items-center gap-2 py-1 text-left"
              >
                <span className="flex-1 min-w-0">
                  <span className="block t-title">{etapa.titulo}</span>
                  <span className="block t-body-s text-gris">
                    {items.length === 0 ? 'Sin apuntes' : `${items.length} apunte${items.length === 1 ? '' : 's'}`}
                  </span>
                </span>
                {total > 0 && <span className="rounded-full bg-rosa-suave px-2.5 py-1.5 t-body-m text-rosa">{usd(total)}</span>}
                <Chevron arriba={estaAbierta} className="text-gris" />
              </button>

              {estaAbierta && (
                <div className="flex flex-col gap-2">
                  {items.map((g) => (
                    <div key={g.id} className="flex items-center gap-2 rounded-[10px] bg-hueso pl-3.5 pr-1 py-2.5">
                      <div className="flex-1 min-w-0">
                        <p className="t-body truncate">{g.concepto}</p>
                        <Nota>
                          {[g.usd > 0 ? usd(g.usd) : null, g.cup > 0 ? cup(g.cup) : null].filter(Boolean).join(' + ') || '$0'}
                          {g.cup > 0 ? ` · dólar a ${Math.round(g.tasa > 0 ? g.tasa : tasaHoy)}` : ''}
                        </Nota>
                      </div>
                      <p className="t-titulo-m">{usd(gastoEnUsd(g, tasaHoy))}</p>
                      <button type="button" onClick={() => borrarGasto(g.id)} aria-label={`Borrar ${g.concepto}`} className="p-2 text-gris">
                        <Equis />
                      </button>
                    </div>
                  ))}
                  <button
                    type="button" onClick={() => abrir({ tipo: 'gasto', etapa: etapa.id })}
                    className="rounded-[10px] border border-linea py-3 t-label text-rosa"
                  >Anotar en {etapa.frase}</button>
                </div>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}
