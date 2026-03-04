import { Link } from 'react-router-dom'
import { MessageCircle } from 'lucide-react'
import { OfferCard } from '../../../components/public/OfferCard'
import { SectionHeader, Grid } from '../../../components/layout'
import type { OfertaConProducto } from '../../../services/ofertas'

const FALLBACK_WHATSAPP = '56912345678'

export interface OffersSectionProps {
  ofertasActivas: OfertaConProducto[] | null
  whatsapp: string | undefined
  waUrl: string
}

export function OffersSection({ ofertasActivas, whatsapp, waUrl }: OffersSectionProps) {
  if (!ofertasActivas || ofertasActivas.length === 0) {
    return (
      <>
        <SectionHeader title="Ofertas activas" subtitle="Promociones vigentes" />
        <div className="flex justify-center">
          <div className="flex max-w-md flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 bg-white px-8 py-12 text-center shadow-sm">
            <p className="text-slate-600">Pronto habrá ofertas disponibles</p>
            <p className="mt-2 text-sm text-slate-600">Contáctanos por WhatsApp para más información.</p>
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 inline-flex h-11 items-center gap-2 rounded-xl px-5 py-2.5 font-semibold text-white transition-all hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2"
              style={{ backgroundColor: '#25D366' }}
            >
              <MessageCircle size={20} aria-hidden />
              Contactar
            </a>
          </div>
        </div>
      </>
    )
  }

  return (
    <>
      <SectionHeader title="Ofertas activas" subtitle="Promociones vigentes" />
      <Grid>
        {ofertasActivas.map((o) => (
          <OfferCard key={o.id} offer={o} whatsapp={whatsapp || FALLBACK_WHATSAPP} />
        ))}
      </Grid>
      <div className="mt-6 text-center sm:mt-8">
        <Link
          to="/ofertas"
          className="inline-block font-semibold text-emerald-600 hover:underline focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2"
        >
          Ver todas las ofertas
        </Link>
      </div>
    </>
  )
}
