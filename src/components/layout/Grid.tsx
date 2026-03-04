import type { ReactNode } from 'react'

interface GridProps {
  children: ReactNode
  className?: string
}

/** Grilla uniforme: 1 col móvil, 2 tablet, 3 desktop. */
export function Grid({ children, className = '' }: GridProps) {
  return (
    <div
      className={`grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 items-stretch ${className}`.trim()}
    >
      {children}
    </div>
  )
}
