import { Link } from 'react-router-dom'
import { MessageCircle } from 'lucide-react'

const GREEN_CTA = '#00B894'
const AZUL_OSCURO = '#0A192F'

export interface HomeHeroProps {
  waUrl: string
  ciudad?: string
  nombreComercial?: string
}

/** Contenido del hero. Se renderiza dentro de Section + Container. */
export function HomeHero({ waUrl, ciudad = 'tu ciudad', nombreComercial = 'ClimaPro' }: HomeHeroProps) {
  return (
    <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-2">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl md:text-4xl">
          Instalación Profesional de Aire Acondicionado en {ciudad}
        </h1>
        <p className="mt-4 max-w-xl text-slate-600">
          Equipos inverter, instalación certificada y garantía real.
        </p>
        <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:flex-wrap">
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl px-6 py-3 font-semibold text-white transition-all hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2"
            style={{ backgroundColor: GREEN_CTA }}
          >
            <MessageCircle size={22} aria-hidden />
            Cotiza por WhatsApp
          </a>
          <Link
            to="/productos"
            className="inline-flex shrink-0 items-center justify-center rounded-xl border-2 px-6 py-3 font-semibold transition-colors hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2"
            style={{ borderColor: AZUL_OSCURO, color: AZUL_OSCURO }}
          >
            Ver Equipos
          </Link>
        </div>
      </div>
      <div className="flex justify-center lg:justify-end">
        <div
          className="aspect-[4/3] w-full max-w-lg overflow-hidden rounded-2xl bg-slate-200 shadow-sm"
          role="img"
          aria-label="Instalación profesional de aire acondicionado"
        >
          <div className="flex h-full w-full items-center justify-center text-slate-400">
            <svg
              className="h-24 w-24"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
              />
            </svg>
          </div>
        </div>
      </div>
    </div>
  )
}
