import type { ReactNode } from 'react'

export type PublicBandVariant = 'white' | 'soft' | 'dark'

interface PublicBandProps {
  children: ReactNode
  variant?: PublicBandVariant
  className?: string
  id?: string
  'aria-label'?: string
}

const variantClasses: Record<PublicBandVariant, string> = {
  white: 'bg-white',
  soft: 'bg-slate-50',
  dark: 'bg-[#0A192F] text-white',
}

/** Franja full-width con ritmo vertical uniforme. */
export function PublicBand({
  children,
  variant = 'white',
  className = '',
  id,
  'aria-label': ariaLabel,
}: PublicBandProps) {
  return (
    <section
      id={id}
      className={`overflow-x-hidden py-14 sm:py-16 ${variantClasses[variant]} ${className}`.trim()}
      aria-label={ariaLabel}
    >
      {children}
    </section>
  )
}
