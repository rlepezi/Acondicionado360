import { MessageCircle } from 'lucide-react'
import { buildWhatsAppUrl, mensajeConsultaProducto } from '../../utils/whatsapp'
import { formatCLP } from '../../utils/formatCLP'
import type { Producto } from '../../types'

const AZUL_PRINCIPAL = '#0A192F'

interface ProductCardProps {
  product: Producto
  whatsapp: string
  destacado?: boolean
}

export function ProductCard({ product, whatsapp, destacado = false }: ProductCardProps) {
  const waUrl = buildWhatsAppUrl(whatsapp, mensajeConsultaProducto(product.nombre, product.btu))
  const lowStock = product.stockDisponible != null && product.stockDisponible > 0 && product.stockDisponible < 3

  return (
    <article
      className={`h-full flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md ${
        destacado ? 'ring-2 ring-emerald-400/50 ring-offset-2' : ''
      }`}
    >
      <div className="relative h-44 w-full shrink-0 overflow-hidden rounded-t-2xl bg-slate-100 sm:h-48">
        {product.imagenUrl ? (
          <img
            src={product.imagenUrl}
            alt={product.nombre}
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
          {product.btu.toLocaleString('es-CL')} BTU
        </span>
        {lowStock && (
          <span className="absolute right-3 top-3 rounded-full bg-red-100 px-2 py-0.5 text-xs font-medium text-red-700">
            Últimas unidades
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col min-w-0" style={{ padding: '1.5rem' }}>
        <h3 className="text-base font-semibold leading-snug text-slate-900 line-clamp-2">
          {product.nombre}
        </h3>
        {(product.marca || product.modelo) && (
          <p className="mt-1.5 text-sm text-slate-600 line-clamp-1">
            {[product.marca, product.modelo].filter(Boolean).join(' · ')}
          </p>
        )}
        <div className="mt-auto pt-4">
          <p className="text-xl font-bold tabular-nums text-emerald-600 sm:text-2xl">
            {formatCLP(product.precioLista)}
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
