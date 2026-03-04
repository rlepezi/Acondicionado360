import type { ReactNode } from 'react'

interface SectionHeaderProps {
  title: string
  subtitle?: string
  /** id para el h2 (ej. beneficios-heading). */
  titleId?: string
  /** Contenido extra a la derecha (ej. link "Ver todos"). */
  children?: ReactNode
}

/** Título y subtítulo uniformes con separación inferior fija. */
export function SectionHeader({
  title,
  subtitle,
  titleId,
  children,
}: SectionHeaderProps) {
  return (
    <div className="mb-6 sm:mb-8">
      <h2
        id={titleId}
        className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl"
      >
        {title}
      </h2>
      {subtitle && (
        <p className="mt-2 max-w-2xl text-slate-600">
          {subtitle}
        </p>
      )}
      {children}
    </div>
  )
}
