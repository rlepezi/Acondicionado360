import type { ReactNode } from 'react'

interface CardProps {
  children: ReactNode
  className?: string
  /** Sin padding (para cards con imagen arriba). */
  noPadding?: boolean
  /** Anillo destacado (ej. producto destacado). */
  highlight?: boolean
  as?: 'div' | 'article'
}

/** Card base: misma estructura y estilo en todo el Home público. */
export function Card({
  children,
  className = '',
  noPadding = false,
  highlight = false,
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
