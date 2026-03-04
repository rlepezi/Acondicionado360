import { CheckCircle2, FileCheck, UserCheck, Wrench, Zap, Headphones } from 'lucide-react'
import { SectionHeader, Card, Grid } from '../../../components/layout'

const ITEMS = [
  { icon: CheckCircle2, title: 'Instalación certificada', text: 'Procedimiento estándar y seguro en cada instalación.' },
  { icon: FileCheck, title: 'Garantía real por escrito', text: 'Documentación clara y respaldo en todos nuestros trabajos.' },
  { icon: UserCheck, title: 'Atención personalizada', text: 'Asesoría según tu espacio, uso y presupuesto.' },
  { icon: Wrench, title: 'Técnicos especializados', text: 'Profesionales con experiencia en marcas líderes.' },
  { icon: Zap, title: 'Equipos inverter eficientes', text: 'Menor consumo y mayor confort todo el año.' },
  { icon: Headphones, title: 'Soporte post venta', text: 'Seguimiento y soporte después de la instalación.' },
]

/** Contenido de beneficios. Se renderiza dentro de Section + Container. */
export function BenefitsGrid() {
  return (
    <>
      <SectionHeader
        titleId="beneficios-heading"
        title="Por qué elegirnos"
        subtitle="Confianza y calidad en cada proyecto"
      />
      <Grid>
        {ITEMS.map((item) => (
          <Card key={item.title}>
            <div className="flex min-w-0 items-start gap-3">
              <item.icon className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" aria-hidden />
              <div className="min-w-0">
                <h3 className="text-base font-semibold text-slate-900 line-clamp-2">
                  {item.title}
                </h3>
                <p className="mt-1 text-sm text-slate-600 line-clamp-2">
                  {item.text}
                </p>
              </div>
            </div>
          </Card>
        ))}
      </Grid>
    </>
  )
}
