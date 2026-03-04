import type { ReactNode } from 'react'

type SectionVariant = 'default' | 'muted' | 'dark'

interface SectionProps {
  children: ReactNode
  variant?: SectionVariant
  className?: string
  /** Para accesibilidad (aria-labelledby, etc.). */
  'aria-label'?: string
  id?: string
}

const variantClasses: Record<SectionVariant, string> = {
  default: 'bg-white',
  muted: 'bg-slate-50',
  dark: 'bg-slate-900 text-white',
}

/** Separación vertical uniforme y fondo opcional por variante. */
export function Section({
  children,
  variant = 'default',
  className = '',
  'aria-label': ariaLabel,
  id,
}: SectionProps) {
  return (
    <section
      id={id}
      className={`py-12 sm:py-16 ${variantClasses[variant]} ${className}`.trim()}
      aria-label={ariaLabel}
    >
      {children}
    </section>
  )
}
