import type { ReactNode } from 'react'

interface CardProps {
  children: ReactNode
  className?: string
  /** Para cards con anillo (ej. producto destacado). */
  highlight?: boolean
  /** Sin padding (para ProductCard/OfferCard con imagen). */
  noPadding?: boolean
  as?: 'div' | 'article'
}

/** Card base: mismo estilo para todas las tarjetas del Home. */
export function Card({
  children,
  className = '',
  highlight = false,
  noPadding = false,
  as: Component = 'div',
}: CardProps) {
  return (
    <Component
      className={[
        'flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-md',
        noPadding ? '' : 'p-5',
        highlight ? 'ring-2 ring-emerald-400/50 ring-offset-2' : '',
        className,
      ].filter(Boolean).join(' ')}
    >
      {children}
    </Component>
  )
}
