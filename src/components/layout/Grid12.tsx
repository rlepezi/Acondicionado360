import type { ReactNode } from 'react'

interface Grid12Props {
  children: ReactNode
  className?: string
}

/** Grilla 12 columnas para alineación consistente. */
export function Grid12({ children, className = '' }: Grid12Props) {
  return (
    <div
      className={`grid grid-cols-12 gap-6 lg:gap-8 items-stretch ${className}`.trim()}
    >
      {children}
    </div>
  )
}
