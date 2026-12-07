// Iconos dibujados a mano: cuatro trazos cada uno, para no arrastrar una librería entera.
const base = { fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }

export const Flecha = ({ className = '' }) => (
  <svg viewBox="0 0 24 24" className={`size-5 shrink-0 ${className}`} aria-hidden="true" {...base}>
    <path d="M5 12h13M13 6l6 6-6 6" />
  </svg>
)

export const Chevron = ({ arriba = false, className = '' }) => (
  <svg viewBox="0 0 24 24" className={`size-5 shrink-0 ${className}`} aria-hidden="true" {...base}>
    <path d={arriba ? 'M6 15l6-6 6 6' : 'M6 9l6 6 6-6'} />
  </svg>
)

export const Visto = ({ className = '' }) => (
  <svg viewBox="0 0 24 24" className={`size-3.5 shrink-0 ${className}`} aria-hidden="true" {...base} strokeWidth={3}>
    <path d="M5 13l4 4L19 7" />
  </svg>
)

export const Equis = ({ className = '' }) => (
  <svg viewBox="0 0 24 24" className={`size-4 shrink-0 ${className}`} aria-hidden="true" {...base}>
    <path d="M6 6l12 12M18 6L6 18" />
  </svg>
)

export const Puntos = ({ className = '' }) => (
  <svg viewBox="0 0 24 24" className={`size-5 shrink-0 ${className}`} aria-hidden="true" fill="currentColor">
    <circle cx="5" cy="12" r="1.8" /><circle cx="12" cy="12" r="1.8" /><circle cx="19" cy="12" r="1.8" />
  </svg>
)
