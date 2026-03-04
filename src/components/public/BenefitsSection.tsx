import { CheckCircle2, FileCheck, UserCheck, Wrench, Zap, Headphones } from 'lucide-react'

const ITEMS = [
  { icon: CheckCircle2, title: 'Instalación certificada', text: 'Procedimiento estándar y seguro en cada instalación.' },
  { icon: FileCheck, title: 'Garantía real por escrito', text: 'Documentación clara y respaldo en todos nuestros trabajos.' },
  { icon: UserCheck, title: 'Atención personalizada', text: 'Asesoría según tu espacio, uso y presupuesto.' },
  { icon: Wrench, title: 'Técnicos especializados', text: 'Profesionales con experiencia en marcas líderes.' },
  { icon: Zap, title: 'Equipos inverter eficientes', text: 'Menor consumo y mayor confort todo el año.' },
  { icon: Headphones, title: 'Soporte post venta', text: 'Seguimiento y soporte después de la instalación.' },
]

export function BenefitsSection() {
  return (
    <section className="home-section bg-white" aria-labelledby="beneficios-heading">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <h2 id="beneficios-heading" className="home-section-title text-center">
          Por qué elegirnos
        </h2>
        <p className="home-section-subtitle text-center mt-2">Confianza y calidad en cada proyecto</p>
        <div className="home-section-content grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {ITEMS.map((item) => (
            <div key={item.title} className="animate-fade-in rounded-2xl bg-white p-6 shadow-md transition-shadow hover:shadow-lg border border-slate-100">
              <item.icon className="h-10 w-10 text-emerald-600" aria-hidden />
              <h3 className="mt-4 text-lg font-semibold text-slate-800">{item.title}</h3>
              <p className="mt-2 text-base text-slate-600 leading-relaxed">{item.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
