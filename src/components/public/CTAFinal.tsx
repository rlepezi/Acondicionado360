import { MessageCircle } from 'lucide-react'

const AZUL_OSCURO = '#0A192F'
const GREEN_CTA = '#00B894'

interface CTAFinalProps {
  waUrl: string
}

export function CTAFinal({ waUrl }: CTAFinalProps) {
  return (
    <section
      className="w-full py-16 md:py-24 text-white"
      style={{ backgroundColor: AZUL_OSCURO }}
      aria-label="Llamado a la acción"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto text-center">
        <h2 className="text-2xl font-bold text-white md:text-3xl">
          ¿Listo para climatizar tu hogar o empresa?
        </h2>
        <p className="mt-4 text-lg text-slate-300">
          Agenda hoy y recibe asesoría personalizada.
        </p>
        <a
          href={waUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-10 inline-flex items-center gap-2 rounded-xl px-8 py-4 text-lg font-bold text-white transition-all hover:opacity-95 hover:shadow-xl"
          style={{ backgroundColor: GREEN_CTA }}
        >
          <MessageCircle size={24} />
          Cotizar ahora
        </a>
        </div>
      </div>
    </section>
  )
}
