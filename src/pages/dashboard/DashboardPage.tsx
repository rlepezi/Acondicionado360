import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Users, Thermometer, Wrench, Shield, AlertTriangle, ArrowRight, Database } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { seedData } from '../../utils/seedData'
import { getClientes } from '../../services/clientes'
import { getInstalaciones } from '../../services/instalaciones'
import { getInventarioBajo } from '../../services/inventario'
import { format, parseISO, isBefore, addDays, addMonths } from 'date-fns'
import { es } from 'date-fns/locale'
import type { Instalacion } from '../../types'
import { DevTools } from '../../components/dashboard/DevTools'
import './DashboardPage.css'

export function DashboardPage() {
  const { tecnicoId } = useAuth()
  const [clientesTotal, setClientesTotal] = useState(0)
  const [instalacionesTotal, setInstalacionesTotal] = useState(0)
  const [mantencionesPendientes, setMantencionesPendientes] = useState<Instalacion[]>([])
  const [conGarantia, setConGarantia] = useState(0)
  const [inventarioBajo, setInventarioBajo] = useState(0)
  const [seeding, setSeeding] = useState(false)

  const load = () => {
    if (!tecnicoId) return
    getClientes(tecnicoId).then((c) => setClientesTotal(c.length))
    getInstalaciones(tecnicoId).then((inst) => {
      setInstalacionesTotal(inst.length)
      const hoy = new Date()
      const en30Dias = addDays(hoy, 30)
      const pendientes = inst.filter((i) => {
        const prox = parseISO(i.proximaMantencion)
        return isBefore(prox, en30Dias) && isBefore(hoy, prox)
      })
      setMantencionesPendientes(pendientes)
      const conGar = inst.filter((i) => {
        const finGarantia = addMonths(parseISO(i.fechaInstalacion), i.mesesGarantia)
        return isBefore(hoy, finGarantia)
      })
      setConGarantia(conGar.length)
    })
    getInventarioBajo(tecnicoId).then((items) => setInventarioBajo(items.length))
  }

  useEffect(() => {
    load()
  }, [tecnicoId])

  const handleSeed = async () => {
    if (!tecnicoId) return
    setSeeding(true)
    try {
      await seedData(tecnicoId)
      load()
    } finally {
      setSeeding(false)
    }
  }

  return (
    <div className="dashboard-page">
      <h1 className="page-title">Dashboard</h1>
      <p className="page-subtitle">Resumen de tu negocio de climatización</p>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon clients">
            <Users size={28} />
          </div>
          <div className="stat-content">
            <span className="stat-value">{clientesTotal}</span>
            <span className="stat-label">Clientes totales</span>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon installs">
            <Thermometer size={28} />
          </div>
          <div className="stat-content">
            <span className="stat-value">{instalacionesTotal}</span>
            <span className="stat-label">Instalaciones realizadas</span>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon maintenance">
            <Wrench size={28} />
          </div>
          <div className="stat-content">
            <span className="stat-value">{mantencionesPendientes.length}</span>
            <span className="stat-label">Mantenciones próximas (30 días)</span>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon warranty">
            <Shield size={28} />
          </div>
          <div className="stat-content">
            <span className="stat-value">{conGarantia}</span>
            <span className="stat-label">Equipos con garantía activa</span>
          </div>
        </div>
      </div>

      <div className="alerts-section">
        <h2 className="section-title">
          <AlertTriangle size={22} />
          Alertas
        </h2>
        <div className="alerts-grid">
          {mantencionesPendientes.length > 0 && (
            <div className="alert-card warning">
              <h3>Próximas mantenciones</h3>
              <ul>
                {mantencionesPendientes.slice(0, 5).map((m) => (
                  <li key={m.id}>
                    <Link to={`/dashboard/clientes?instalacion=${m.id}`}>
                      {m.clienteNombre} – {m.marca} {m.modelo}
                    </Link>
                    <span>{format(parseISO(m.proximaMantencion), "d MMM yyyy", { locale: es })}</span>
                  </li>
                ))}
              </ul>
              <Link to="/dashboard/instalaciones" className="alert-link">
                Ver todas <ArrowRight size={16} />
              </Link>
            </div>
          )}
          {inventarioBajo > 0 && (
            <div className="alert-card danger">
              <h3>Inventario bajo</h3>
              <p>{inventarioBajo} producto(s) con stock al mínimo o bajo.</p>
              <Link to="/dashboard/inventario" className="alert-link">
                Revisar inventario <ArrowRight size={16} />
              </Link>
            </div>
          )}
          {mantencionesPendientes.length === 0 && inventarioBajo === 0 && (
            <div className="alert-card success">
              <p>No hay alertas pendientes.</p>
            </div>
          )}
        </div>
      </div>

      {clientesTotal === 0 && tecnicoId && (
        <div className="card seed-banner">
          <Database size={24} />
          <div>
            <strong>¿Primera vez?</strong> Carga datos de ejemplo (1 cliente, 1 instalación, 1 producto, 1 oferta, 3 ítems de inventario) para probar el sistema.
          </div>
          <button type="button" className="btn btn-accent" onClick={handleSeed} disabled={seeding}>
            {seeding ? 'Cargando...' : 'Cargar datos de ejemplo'}
          </button>
        </div>
      )}

      <DevTools tecnicoId={tecnicoId} />
    </div>
  )
}
