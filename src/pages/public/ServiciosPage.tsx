import { Thermometer, Wrench, Package, CheckCircle } from 'lucide-react'
import './PublicPages.css'

const SERVICIOS = [
  {
    icon: Thermometer,
    titulo: 'Instalación de equipos',
    desc: 'Instalación profesional de aires acondicionados split, ventana, ducto y central. Incluye asesoría en capacidad (BTU), ubicación y garantía.',
  },
  {
    icon: Wrench,
    titulo: 'Mantención preventiva',
    desc: 'Limpieza de filtros, revisión de niveles, chequeo de conexiones. Recomendada cada 6 meses para óptimo rendimiento.',
  },
  {
    icon: Package,
    titulo: 'Reparación y diagnóstico',
    desc: 'Reparación de fallas eléctricas, fugas de gas, compresores y más. Trabajo garantizado y repuestos de calidad.',
  },
]

export function ServiciosPage() {
  return (
    <div className="public-page">
      <section className="section page-intro">
        <h1>Servicios de climatización</h1>
        <p>Ofrecemos soluciones integrales para tu aire acondicionado: instalación, mantención y reparación.</p>
      </section>

      <section className="section">
        <div className="servicios-list-public">
          {SERVICIOS.map((s) => (
            <div key={s.titulo} className="card card-service-large">
              <s.icon size={40} className="service-icon" />
              <div>
                <h3>{s.titulo}</h3>
                <p>{s.desc}</p>
                <span className="check"><CheckCircle size={18} /> Incluye garantía</span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
