import { Link } from 'react-router-dom'
import { MessageCircle } from 'lucide-react'

const GREEN_CTA = '#00B894'
const AZUL_OSCURO = '#0A192F'

interface HeroHomeProps {
  waUrl: string
  ciudad?: string
  nombreComercial?: string
}

export function HeroHome({ waUrl, ciudad = 'tu ciudad', nombreComercial = 'ClimaPro' }: HeroHomeProps) {
  return (
    <section
      className="relative overflow-hidden bg-gradient-to-b from-white to-slate-50 py-16 md:py-24"
      aria-label="Hero principal"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          {/* Columna izquierda */}
          <div className="animate-fade-in">
            <h1 className="text-4xl font-bold leading-tight text-slate-900 md:text-5xl">
              Instalación Profesional de Aire Acondicionado en {ciudad}
            </h1>
            <p className="mt-5 text-lg text-gray-600 max-w-xl">
              Equipos inverter, instalación certificada y garantía real.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl px-6 py-3 font-semibold text-white transition-all hover:opacity-95 hover:shadow-lg"
                style={{ backgroundColor: GREEN_CTA }}
              >
                <MessageCircle size={22} />
                Cotiza por WhatsApp
              </a>
              <Link
                to="/productos"
                className="inline-flex items-center rounded-xl border-2 px-6 py-3 font-semibold transition-colors hover:bg-slate-50"
                style={{ borderColor: AZUL_OSCURO, color: AZUL_OSCURO }}
              >
                Ver Equipos
              </Link>
            </div>
          </div>
          {/* Columna derecha - imagen placeholder */}
          <div className="animate-fade-in flex justify-center lg:justify-end">
            <div
              className="aspect-[4/3] w-full max-w-lg overflow-hidden rounded-2xl bg-slate-200 shadow-lg"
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
      </div>
    </section>
  )
}
