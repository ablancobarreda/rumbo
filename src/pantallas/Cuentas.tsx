import { calcular, cup, textoParaCompartir, usd, type Resultado } from '../cuentas'
import { ETAPAS, type Estado, type Viaje } from '../modelo'
import { BotonNegro, Etiqueta, FilaAccion, Nota, Tarjeta, Titulo } from '../ui/Comunes'
import type { Hoja } from '../ui/Hojas'
import { Dato, Dona, TINTE_NEGRO, TINTE_ROSA, Vidrio, type Parte } from '../ui/Vidrio'

const COLORES = ['#BD2E57', '#121212', '#E39BAF', '#8E8E93', '#2F7A52']

/**
 * Cuentas: una dona para el reparto del dinero y bloques de dos cifras,
 * en lugar de una lista larga de filas.
 */
export function Cuentas({ estado, viaje, r, compartir, abrir }: {
  estado: Estado; viaje: Viaje; r: Resultado; compartir: (texto: string) => void; abrir: (h: Hoja) => void
}) {
  const t = estado.tasa
  const falta = Math.max(0, r.puesto - r.cobrado)
  const partes: Parte[] = [
    ...ETAPAS.map((e, i) => ({ etiqueta: e.titulo, valor: r.porEtapa[e.id] ?? 0, color: COLORES[i] })),
    { etiqueta: 'Mercancía', valor: r.mercancia, color: COLORES[4] },
  ]
  const reales = estado.viajes.filter((v) => !v.ejemplo)

  return (
    <div className="flex flex-col gap-3.5">
      <Vidrio radio={20}>
        <div className="flex items-center gap-4">
          <Dona partes={partes} total={r.puesto} />
          <div className="flex-1 min-w-0 flex flex-col gap-2">
            {partes.map((p) => (
              <div key={p.etiqueta} className="flex items-center gap-2">
                <span className="size-2.5 shrink-0 rounded-[3px]" style={{ background: p.color }} />
                <span className="flex-1 min-w-0 t-body-s text-negro truncate">{p.etiqueta}</span>
                <span className="t-body-s">{r.puesto > 0 ? Math.round((p.valor / r.puesto) * 100) : 0}%</span>
              </div>
            ))}
          </div>
        </div>
      </Vidrio>

      {/* Los cuatro números que importan, en pares. */}
      <div className="grid grid-cols-2 gap-3">
        <BloqueCifra etiqueta="Pusiste en total" cifra={usd(r.puesto)} enPesos={cup(r.puesto * t)} />
        <BloqueCifra etiqueta="Si vendes todo" cifra={usd(r.ventaTotal)} enPesos={cup(r.ventaTotal * t)} />
        <BloqueCifra etiqueta="Ganancia total" cifra={usd(r.ganancia)} enPesos={cup(r.ganancia * t)}
          color={r.ganancia < 0 ? 'text-rojo' : 'text-verde'} />
        <BloqueCifra
          etiqueta={falta > 0 ? 'Te falta recuperar' : 'Ganancia real hoy'}
          cifra={falta > 0 ? usd(falta) : usd(r.gananciaReal)}
          enPesos={falta > 0 ? cup(falta * t) : cup(r.gananciaReal * t)}
          color={falta > 0 ? 'text-rosa' : 'text-verde'}
        />
      </div>

      <Tarjeta>
        <div className="flex gap-3">
          <Dato etiqueta="Ya cobraste" cifra={usd(r.cobrado)} color="text-verde" className="flex-1" />
          <Dato etiqueta="Por vender" cifra={usd(r.quedaCosto)} className="flex-1" />
          <Dato etiqueta="Por cada $1" cifra={r.puesto > 0 ? `$${(r.ganancia / r.puesto).toFixed(2)}` : '$0'} className="flex-1" />
        </div>
      </Tarjeta>

      <Tarjeta>
        <Titulo>Tu piso de venta</Titulo>
        <Nota>
          Lo que de verdad te costó cada producto, con su parte del pasaje, la comida y las maletas.
          No vendas por debajo.
        </Nota>
        {viaje.compras.length === 0 ? (
          <Nota>Anota compras para verlo.</Nota>
        ) : (
          viaje.compras.map((p) => {
            const m = p.costoUnidad * r.factor
            return (
              <div key={p.id} className="flex items-baseline gap-2 py-1">
                <span className="t-body shrink-0">{p.nombre}</span>
                <span className="flex-1 border-b border-dotted border-linea" />
                <span className="t-titulo-m text-rosa shrink-0">{p.moneda === 'CUP' ? cup(m * t) : usd(m)}</span>
              </div>
            )
          })
        )}
      </Tarjeta>

      {reales.length > 1 && <TodosLosViajes estado={estado} t={t} />}

      <BotonNegro className="w-full" onClick={() => compartir(textoParaCompartir(viaje, r, t))}>
        Compartir mi resultado
      </BotonNegro>

      <FilaAccion
        titulo="Tus datos"
        detalle="Guardar un respaldo o traerlo de otro teléfono"
        onClick={() => abrir({ tipo: 'datos' })}
      />
    </div>
  )
}

function TodosLosViajes({ estado, t }: { estado: Estado; t: number }) {
  const reales = estado.viajes.filter((v) => !v.ejemplo)
  let puesto = 0
  let cobrado = 0
  let queda = 0
  for (const v of reales) {
    const ro = calcular(v, t)
    puesto += ro.puesto
    cobrado += ro.cobrado
    queda += ro.quedaCosto
  }
  return (
    <Vidrio tintes={[TINTE_NEGRO, TINTE_ROSA]} radio={18}>
      <h2 className="t-title">Tus {reales.length} viajes juntos</h2>
      <div className="flex gap-3">
        <Dato etiqueta="Pusiste" cifra={usd(puesto)} className="flex-1" />
        <Dato etiqueta="Cobraste" cifra={usd(cobrado)} className="flex-1" />
        <Dato
          etiqueta={cobrado >= puesto ? 'Ganancia' : 'Falta'}
          cifra={usd(Math.abs(cobrado - puesto))}
          color={cobrado >= puesto ? 'text-verde' : 'text-rosa'}
          className="flex-1"
        />
      </div>
      <p className="t-body-s text-negro">Mercancía que te queda: {usd(queda)}</p>
    </Vidrio>
  )
}

const BloqueCifra = ({ etiqueta, cifra, enPesos, color = '' }: {
  etiqueta: string; cifra: string; enPesos: string; color?: string
}) => (
  <div className="rounded-2xl border border-linea p-4 flex flex-col gap-1">
    <Etiqueta>{etiqueta}</Etiqueta>
    <p className={`t-headline ${color}`}>{cifra}</p>
    <Nota>{enPesos}</Nota>
  </div>
)
