import { MessageCircle } from 'lucide-react'
import { Container } from '../../../components/layout'

const GREEN_CTA = '#00B894'

export interface FinalCTAProps {
  waUrl: string
}

/** Contenido del CTA. Se renderiza dentro de Section variant="dark". */
export function FinalCTA({ waUrl }: FinalCTAProps) {
  return (
    <Container>
      <div className="mx-auto max-w-3xl text-center">
        <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
          ¿Listo para climatizar tu hogar o empresa?
        </h2>
        <p className="mt-4 text-slate-300">
          Agenda hoy y recibe asesoría personalizada.
        </p>
        <a
          href={waUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-6 inline-flex h-11 items-center gap-2 rounded-xl px-8 py-4 text-base font-bold text-white transition-all hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 focus:ring-offset-slate-900 sm:mt-8"
          style={{ backgroundColor: GREEN_CTA }}
        >
          <MessageCircle size={24} aria-hidden />
          Cotizar ahora
        </a>
      </div>
    </Container>
  )
}
