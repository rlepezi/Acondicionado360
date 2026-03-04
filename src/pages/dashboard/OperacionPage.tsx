import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  DollarSign,
  TrendingDown,
  TrendingUp,
  Percent,
  Briefcase,
  Receipt,
} from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { getTrabajosDelMes, computeOpsKpis } from '../../services/ops'
import type { Cotizacion } from '../../types/quotes'
import { formatCLP } from '../../utils/formatCLP'
import { KPIStatCard } from '../../components/ui/KPIStatCard'
import { MonthPicker } from '../../components/ui/MonthPicker'

const now = new Date()

export function OperacionPage() {
  const { tecnicoId } = useAuth()
  const [year, setYear] = useState(now.getFullYear())
  const [month, setMonth] = useState(now.getMonth())
  const [trabajos, setTrabajos] = useState<Cotizacion[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!tecnicoId) return
    setLoading(true)
    getTrabajosDelMes(tecnicoId, year, month).then((list) => {
      setTrabajos(list)
      setLoading(false)
    })
  }, [tecnicoId, year, month])

  const kpis = computeOpsKpis(trabajos)

  return (
    <div className="operacion-page" style={{ maxWidth: 1200 }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Operación del mes</h1>
          <p className="page-subtitle">Trabajos finalizados, ingresos y márgenes</p>
        </div>
        <MonthPicker
          year={year}
          month={month}
          onYearMonthChange={(y, m) => {
            setYear(y)
            setMonth(m)
          }}
        />
      </div>

      {loading ? (
        <p style={{ color: 'var(--color-text-muted)' }}>Cargando...</p>
      ) : (
        <>
          <div className="stats-grid" style={{ marginBottom: '2rem' }}>
            <KPIStatCard title="Ingresos" value={formatCLP(kpis.ingresos)} icon={DollarSign} />
            <KPIStatCard title="Costos" value={formatCLP(kpis.costos)} icon={TrendingDown} />
            <KPIStatCard
              title="Margen bruto"
              value={formatCLP(kpis.margenBruto)}
              variant="success"
              icon={TrendingUp}
            />
            <KPIStatCard
              title="% Margen"
              value={`${kpis.margenPct.toFixed(1)}%`}
              variant="success"
              icon={Percent}
            />
            <KPIStatCard title="Trabajos finalizados" value={kpis.trabajosFinalizados} icon={Briefcase} />
            <KPIStatCard
              title="Ticket promedio"
              value={formatCLP(kpis.ticketPromedio)}
              subtitle={kpis.trabajosFinalizados > 0 ? 'por trabajo' : ''}
              icon={Receipt}
            />
          </div>

          <div className="dashboard-table-wrap">
            <h2 className="dashboard-section-title">Trabajos del mes</h2>
            <div style={{ overflowX: 'auto', maxHeight: 400, overflowY: 'auto' }}>
              <table style={{ width: '100%', minWidth: 700 }}>
                <thead className="table-header">
                  <tr>
                    <th>Fecha</th>
                    <th>Número</th>
                    <th>Cliente</th>
                    <th style={{ textAlign: 'right' }}>Total</th>
                    <th style={{ textAlign: 'right' }}>Costo</th>
                    <th style={{ textAlign: 'right' }}>Margen</th>
                    <th style={{ textAlign: 'right', width: 80 }}>Acción</th>
                  </tr>
                </thead>
                <tbody>
                  {trabajos.length === 0 ? (
                    <tr>
                      <td colSpan={7} style={{ padding: '2rem', textAlign: 'center', color: 'var(--color-text-muted)' }}>
                        No hay trabajos finalizados en este mes.
                      </td>
                    </tr>
                  ) : (
                    trabajos.map((c) => (
                      <tr key={c.id}>
                        <td>
                          {c.finalizadaAt
                            ? new Date(c.finalizadaAt).toLocaleDateString('es-CL')
                            : '-'}
                        </td>
                        <td style={{ fontWeight: 600 }}>{c.numero}</td>
                        <td>{c.cliente.nombre}</td>
                        <td style={{ textAlign: 'right', fontWeight: 600 }}>{formatCLP(c.total)}</td>
                        <td style={{ textAlign: 'right' }}>{formatCLP(c.costoTotal ?? 0)}</td>
                        <td style={{ textAlign: 'right', color: 'var(--color-accent-dark)' }}>
                          {formatCLP(c.margenBruto ?? 0)} (
                          {c.margenPct != null ? c.margenPct.toFixed(0) : 0}%)
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          <Link to={`/dashboard/cotizaciones/${c.id}`} className="link-primary">
                            Ver
                          </Link>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
