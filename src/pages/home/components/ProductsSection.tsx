import { Link } from 'react-router-dom'
import { MessageCircle } from 'lucide-react'
import { ProductCard } from '../../../components/public/ProductCard'
import { ProductCardSkeleton } from '../../../components/public/CardSkeleton'
import { SectionHeader, Grid } from '../../../components/layout'
import type { Producto, ConfigPublica } from '../../../types'

const FALLBACK_WHATSAPP = '56912345678'

export interface ProductsSectionProps {
  loading: boolean
  destacado: Producto | null
  productosVisibles: Producto[] | null
  config: ConfigPublica | null
  waUrl: string
  tecnicoId: string
}

export function ProductsSection(props: ProductsSectionProps) {
  const { loading, destacado, productosVisibles, config, waUrl, tecnicoId } = props
  const whatsapp = config?.whatsapp || FALLBACK_WHATSAPP

  if (loading) {
    return (
      <>
        <SectionHeader title="Productos destacados" subtitle="Equipos en stock" />
        <Grid>
          {[1, 2, 3].map((i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </Grid>
      </>
    )
  }

  if (destacado) {
    return (
      <>
        <SectionHeader title="Producto destacado" subtitle="Recomendado del mes" />
        <div className="flex justify-center">
          <div className="w-full max-w-sm">
            <ProductCard product={destacado} whatsapp={whatsapp} destacado />
          </div>
        </div>
      </>
    )
  }

  if (productosVisibles && productosVisibles.length > 0) {
    return (
      <>
        <SectionHeader title="Equipos disponibles" subtitle="Catálogo en stock. Consulta disponibilidad." />
        <Grid>
          {productosVisibles.slice(0, 6).map((p) => (
            <ProductCard
              key={p.id}
              product={p}
              whatsapp={whatsapp}
              destacado={p.destacado}
            />
          ))}
        </Grid>
        <div className="mt-6 text-center sm:mt-8">
          <Link
            to="/productos"
            className="inline-block font-semibold text-emerald-600 hover:underline focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2"
          >
            Ver todos los productos
          </Link>
        </div>
      </>
    )
  }

  if (tecnicoId) {
    return (
      <>
        <SectionHeader title="Equipos disponibles" subtitle="Pronto más equipos en catálogo" />
        <div className="flex justify-center">
          <div className="flex max-w-md flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 bg-white px-8 py-12 text-center shadow-sm">
            <p className="text-slate-600">Pronto habrá equipos disponibles</p>
            <p className="mt-2 text-sm text-slate-600">Contáctanos por WhatsApp para cotizar.</p>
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

  return null
}
