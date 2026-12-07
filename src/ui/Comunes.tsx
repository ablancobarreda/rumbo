import type { ReactNode } from 'react'
import type { Aviso } from '../cuentas'
import { Flecha } from './Iconos'

/** Tarjeta de borde fino: sin sombras ni degradados. */
export const Tarjeta = ({ children, className = '' }: { children: ReactNode; className?: string }) => (
  <div className={`rounded-[10px] border border-linea p-[18px] flex flex-col gap-2 ${className}`}>{children}</div>
)

export const Etiqueta = ({ children, className = '' }: { children: ReactNode; className?: string }) => (
  <span className={`t-label-s text-gris ${className}`}>{children}</span>
)

export const Nota = ({ children, className = '' }: { children: ReactNode; className?: string }) => (
  <p className={`t-body-s text-gris ${className}`}>{children}</p>
)

export const Titulo = ({ children }: { children: ReactNode }) => <h2 className="t-title">{children}</h2>

export const Separador = () => <hr className="border-0 border-t border-linea m-0" />

/** Fila concepto → cifra, el patrón de todas las cuentas. */
export function Fila({ izquierda, derecha, fuerte = false, color = '', detalle, enPesos }: {
  izquierda: string; derecha: string; fuerte?: boolean; color?: string; detalle?: string; enPesos?: string
}) {
  return (
    <div className="flex items-start py-[3px]">
      <div className="flex-1 pr-3">
        <p className={fuerte ? 't-titulo-m' : 't-body'}>{izquierda}</p>
        {detalle && <Nota>{detalle}</Nota>}
      </div>
      <div className="text-right">
        <p className={`${fuerte ? 't-titulo-m font-bold' : 't-body font-medium'} ${color}`}>{derecha}</p>
        {enPesos && <Nota>{enPesos}</Nota>}
      </div>
    </div>
  )
}

const botonBase = 'min-h-12 px-4 rounded-md t-label inline-flex items-center justify-center transition-colors disabled:opacity-40 disabled:cursor-not-allowed'

export const BotonPrincipal = ({ children, onClick, disabled, className = '' }: {
  children: ReactNode; onClick?: () => void; disabled?: boolean; className?: string
}) => (
  <button type="button" onClick={onClick} disabled={disabled} className={`${botonBase} bg-rosa text-white ${className}`}>{children}</button>
)

export const BotonNegro = ({ children, onClick, className = '' }: { children: ReactNode; onClick?: () => void; className?: string }) => (
  <button type="button" onClick={onClick} className={`${botonBase} bg-negro text-white ${className}`}>{children}</button>
)

export const BotonBorde = ({ children, onClick, disabled, className = '' }: {
  children: ReactNode; onClick?: () => void; disabled?: boolean; className?: string
}) => (
  <button type="button" onClick={onClick} disabled={disabled} className={`${botonBase} border border-linea text-negro ${className}`}>{children}</button>
)

export const BotonSuave = ({ children, onClick, className = '' }: { children: ReactNode; onClick?: () => void; className?: string }) => (
  <button type="button" onClick={onClick} className={`${botonBase} bg-rosa-suave text-rosa ${className}`}>{children}</button>
)

/** Campo con línea abajo; con `numerico` abre el teclado de números del teléfono. */
export function Campo({ etiqueta, valor, alCambiar, prefijo, sufijo, numerico = false, marcador, className = '' }: {
  etiqueta?: string | null; valor: string; alCambiar: (v: string) => void
  prefijo?: string; sufijo?: string; numerico?: boolean; marcador?: string; className?: string
}) {
  return (
    <label className={`flex flex-col gap-0.5 min-w-0 ${className}`}>
      {etiqueta && <Etiqueta>{etiqueta}</Etiqueta>}
      <span className="flex items-center gap-1.5 border-b border-linea focus-within:border-rosa px-1 py-2.5 bg-hueso rounded-t-md">
        {prefijo && <span className="t-body text-gris">{prefijo}</span>}
        <input
          value={valor}
          onChange={(e) => alCambiar(e.target.value)}
          placeholder={marcador}
          inputMode={numerico ? 'decimal' : undefined}
          enterKeyHint="done"
          className={`flex-1 min-w-0 bg-transparent outline-none t-body placeholder:text-gris ${numerico ? 'text-right' : ''}`}
        />
        {sufijo && <span className="t-body text-gris">{sufijo}</span>}
      </span>
    </label>
  )
}

/** Dos o tres opciones excluyentes, al estilo de un segmented control sobrio. */
export function Segmentado<T extends string>({ valor, opciones, alElegir }: {
  valor: T; opciones: [T, string][]; alElegir: (v: T) => void
}) {
  return (
    <div className="flex rounded-md border border-linea overflow-hidden">
      {opciones.map(([v, texto]) => (
        <button
          key={v} type="button" onClick={() => alElegir(v)} aria-pressed={v === valor}
          className={`flex-1 py-3 t-body-m text-center ${v === valor ? 'bg-negro text-white' : 'bg-white text-gris'}`}
        >{texto}</button>
      ))}
    </div>
  )
}

export const Pastilla = ({ children, activo = false, onClick }: { children: ReactNode; activo?: boolean; onClick?: () => void }) => (
  <button
    type="button" onClick={onClick} aria-pressed={activo}
    className={`rounded-full border px-3.5 py-2 t-body-s text-left ${activo ? 'bg-rosa-suave border-rosa text-rosa' : 'bg-white border-linea text-negro'}`}
  >{children}</button>
)

export const BarraProgreso = ({ fraccion }: { fraccion: number }) => (
  <div className="h-1 rounded-sm bg-linea overflow-hidden">
    <div className="h-full bg-rosa" style={{ width: `${Math.min(100, Math.max(0, fraccion * 100))}%` }} />
  </div>
)

/** Aviso con barrita al lado: rosa si hay que mirarlo, verde si es buena noticia. */
export const AvisoFila = ({ aviso }: { aviso: Aviso }) => (
  <div className="flex gap-2.5 items-stretch">
    <div className={`w-0.5 shrink-0 ${aviso.tono === 'BIEN' ? 'bg-verde' : 'bg-rosa'}`} />
    <p className="t-body-s text-negro">{aviso.texto}</p>
  </div>
)

/** Fila con flecha: reemplaza a las rejillas de botones. */
export const FilaAccion = ({ titulo, detalle, onClick }: { titulo: string; detalle: string; onClick: () => void }) => (
  <button type="button" onClick={onClick} className="w-full flex items-center gap-3 rounded-xl border border-linea px-4 py-3.5 text-left">
    <span className="flex-1">
      <span className="block t-titulo-m">{titulo}</span>
      <span className="block t-body-s text-gris">{detalle}</span>
    </span>
    <Flecha className="text-rosa" />
  </button>
)
