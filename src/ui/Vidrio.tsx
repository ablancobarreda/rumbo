import type { ReactNode } from 'react'
import { usd } from '../cuentas'
import { Etiqueta } from './Comunes'

const ROSA = '189,46,87'
const NEGRO = '18,18,18'

/**
 * Vidrio esmerilado sin `backdrop-filter`: manchas de color con degradados suaves y encima
 * una capa blanca translúcida. Se ve igual en todos los navegadores y no cuesta pintura.
 */
export function Vidrio({ children, radio = 24, tintes = [ROSA, NEGRO], className = '' }: {
  children: ReactNode; radio?: number; tintes?: [string, string]; className?: string
}) {
  const [a, b] = tintes
  return (
    <div
      className={`border border-white/85 p-5 flex flex-col gap-2.5 ${className}`}
      style={{
        borderRadius: radio,
        background: [
          'linear-gradient(rgba(255,255,255,.62), rgba(255,255,255,.62))',
          `radial-gradient(circle at 12% 10%, rgba(${a},.55), rgba(${a},0) 72%)`,
          `radial-gradient(circle at 95% 95%, rgba(${b},.38), rgba(${b},0) 68%)`,
          '#FDF7F9',
        ].join(','),
      }}
    >{children}</div>
  )
}

export const TINTE_ROSA = ROSA
export const TINTE_NEGRO = NEGRO

/** Anillo de progreso con la cifra dentro: sustituye a la barra lineal. */
export function Anillo({ fraccion, tamano = 112, grosor = 11, color = '#BD2E57', fondo = 'rgba(255,255,255,.75)', children }: {
  fraccion: number; tamano?: number; grosor?: number; color?: string; fondo?: string; children: ReactNode
}) {
  const r = (tamano - grosor) / 2
  const c = 2 * Math.PI * r
  const f = Math.min(1, Math.max(0, fraccion))
  return (
    <div className="relative shrink-0 grid place-items-center" style={{ width: tamano, height: tamano }}>
      <svg width={tamano} height={tamano} className="absolute inset-0 -rotate-90" aria-hidden="true">
        <circle cx={tamano / 2} cy={tamano / 2} r={r} fill="none" stroke={fondo} strokeWidth={grosor} strokeLinecap="round" />
        {f > 0 && (
          <circle
            cx={tamano / 2} cy={tamano / 2} r={r} fill="none" stroke={color} strokeWidth={grosor}
            strokeLinecap="round" strokeDasharray={`${f * c} ${c}`}
          />
        )}
      </svg>
      <div className="relative text-center leading-none">{children}</div>
    </div>
  )
}

export type Parte = { etiqueta: string; valor: number; color: string }

/** Dona de varios tramos: en qué se fue el dinero, sin barra apilada. */
export function Dona({ partes, total, tamano = 148 }: { partes: Parte[]; total: number; tamano?: number }) {
  const grosor = 22
  const r = (tamano - grosor) / 2
  const c = 2 * Math.PI * r
  const hueco = total > 0 ? c * (2 / 360) : 0
  let acumulado = 0
  return (
    <div className="relative shrink-0 grid place-items-center" style={{ width: tamano, height: tamano }}>
      <svg width={tamano} height={tamano} className="absolute inset-0 -rotate-90" aria-hidden="true">
        <circle cx={tamano / 2} cy={tamano / 2} r={r} fill="none" stroke="#E6E3E4" strokeWidth={grosor} />
        {total > 0 && partes.map((p) => {
          if (p.valor <= 0) return null
          const largo = (p.valor / total) * c
          const inicio = acumulado
          acumulado += largo
          return (
            <circle
              key={p.etiqueta} cx={tamano / 2} cy={tamano / 2} r={r} fill="none" stroke={p.color} strokeWidth={grosor}
              strokeDasharray={`${Math.max(0, largo - hueco)} ${c}`} strokeDashoffset={-inicio}
            />
          )
        })}
      </svg>
      <div className="relative text-center">
        <p className="t-title">{usd(total)}</p>
        <Etiqueta>en total</Etiqueta>
      </div>
    </div>
  )
}

/** Piezas vendidas como casillas: se cuentan de un vistazo, no es una barra más. */
export function Casillas({ vendidas, total, maximo = 24 }: { vendidas: number; total: number; maximo?: number }) {
  if (total <= 0) return null
  const casillas = Math.min(total, maximo)
  const llenas = Math.round(casillas * (vendidas / total))
  return (
    <div className="flex gap-[3px] items-end" aria-label={`${vendidas} de ${total} piezas vendidas`}>
      {Array.from({ length: casillas }, (_, i) => (
        <span key={i} className={`flex-1 rounded-sm ${i < llenas ? 'bg-rosa h-3.5' : 'bg-linea h-2.5'}`} />
      ))}
    </div>
  )
}

/** Cifra grande con su etiqueta encima: el ladrillo de las rejillas de datos. */
export const Dato = ({ etiqueta, cifra, color = '', className = '' }: {
  etiqueta: string; cifra: string; color?: string; className?: string
}) => (
  <div className={`flex flex-col gap-0.5 min-w-0 ${className}`}>
    <Etiqueta>{etiqueta}</Etiqueta>
    <p className={`t-title truncate ${color}`}>{cifra}</p>
  </div>
)
