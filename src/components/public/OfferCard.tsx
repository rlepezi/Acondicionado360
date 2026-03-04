import { MessageCircle } from 'lucide-react'
import { buildWhatsAppUrl, mensajeConsultaOferta } from '../../utils/whatsapp'
import { formatCLP } from '../../utils/formatCLP'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import type { OfertaConProducto } from '../../services/ofertas'

const AZUL_PRINCIPAL = '#0A192F'
const ROJO_OFERTA = '#E53935'

interface OfferCardProps {
  offer: OfertaConProducto
  whatsapp: string
}

export function OfferCard({ offer, whatsapp }: OfferCardProps) {
  const nombre = offer.producto?.nombre ?? ''
  const btu = offer.producto?.btu ?? 0
  const waUrl = buildWhatsAppUrl(whatsapp, mensajeConsultaOferta(offer.titulo, nombre, btu))
  const precioOriginal = offer.producto?.precioLista
  const descuentoLabel =
    offer.descuentoTipo === 'porcentaje'
      ? `-${offer.descuentoValor}%`
      : `-${formatCLP(offer.descuentoValor)}`

  return (
    <article className="h-full flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md">
      <div className="relative h-44 w-full shrink-0 overflow-hidden rounded-t-2xl bg-slate-100 sm:h-48">
        {offer.producto?.imagenUrl ? (
          <img
            src={offer.producto.imagenUrl}
            alt={offer.titulo}
            className="h-full w-full object-contain object-center"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-sm text-slate-400">
            Sin imagen
          </div>
        )}
        <span
          className="absolute left-3 top-3 rounded-full px-2.5 py-1 text-xs font-semibold text-white shadow-sm"
          style={{ backgroundColor: AZUL_PRINCIPAL }}
        >
          {btu.toLocaleString('es-CL')} BTU
        </span>
        <span
          className="absolute right-3 top-3 rounded-full px-2.5 py-1 text-xs font-bold uppercase text-white shadow-sm"
          style={{ backgroundColor: ROJO_OFERTA }}
        >
          Oferta
        </span>
      </div>

      <div className="flex flex-1 flex-col min-w-0" style={{ padding: '1.5rem' }}>
        <h3 className="text-base font-semibold leading-snug text-slate-900 line-clamp-2">
          {offer.titulo}
        </h3>
        {nombre && (
          <p className="mt-1.5 text-sm text-slate-600 line-clamp-1">
            {nombre} · {btu} BTU
          </p>
        )}
        {offer.descripcion && (
          <p className="mt-1 text-sm text-slate-600 line-clamp-2">
            {offer.descripcion}
          </p>
        )}
        <div className="mt-auto pt-4">
          <div className="flex flex-wrap items-center gap-2">
            {precioOriginal != null && precioOriginal > offer.precioFinal && (
              <span className="text-sm tabular-nums text-slate-400 line-through">
                {formatCLP(precioOriginal)}
              </span>
            )}
            <span className="rounded bg-red-50 px-2 py-0.5 text-xs font-semibold text-red-700">
              {descuentoLabel}
            </span>
          </div>
          <p className="mt-1 text-xl font-bold tabular-nums text-emerald-600 sm:text-2xl">
            {formatCLP(offer.precioFinal)}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Válido hasta {format(offer.fechaFin, 'd MMM yyyy', { locale: es })}
          </p>
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 text-sm font-semibold text-white transition hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 sm:h-11"
          >
            <MessageCircle size={18} aria-hidden />
            Consultar por WhatsApp
          </a>
        </div>
      </div>
    </article>
  )
}
