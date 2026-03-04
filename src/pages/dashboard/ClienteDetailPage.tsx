import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { ArrowLeft, Thermometer, Wrench } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { getClienteById } from '../../services/clientes'
import { getInstalacionesByCliente } from '../../services/instalaciones'
import { getServiciosByCliente } from '../../services/servicios'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import type { Cliente } from '../../types'
import './ClienteDetailPage.css'

export function ClienteDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { tecnicoId } = useAuth()
  const [cliente, setCliente] = useState<Cliente | null>(null)
  const [instalaciones, setInstalaciones] = useState<Awaited<ReturnType<typeof getInstalacionesByCliente>>>([])
  const [servicios, setServicios] = useState<Awaited<ReturnType<typeof getServiciosByCliente>>>([])

  useEffect(() => {
    if (!id || !tecnicoId) return
    getClienteById(id).then(setCliente)
    getInstalacionesByCliente(tecnicoId, id).then(setInstalaciones)
    getServiciosByCliente(tecnicoId, id).then(setServicios)
  }, [id, tecnicoId])

  if (!cliente) return <div className="page-loading">Cargando...</div>

  return (
    <div className="cliente-detail-page">
      <Link to="/dashboard/clientes" className="back-link">
        <ArrowLeft size={20} />
        Volver a clientes
      </Link>
      <div className="card cliente-detail-card">
        <h1>{cliente.nombre}</h1>
        <div className="cliente-meta">
          {cliente.telefono && <a href={`tel:${cliente.telefono}`}>{cliente.telefono}</a>}
          {cliente.correo && <a href={`mailto:${cliente.correo}`}>{cliente.correo}</a>}
          {cliente.direccion && <p>{cliente.direccion}</p>}
          {cliente.notas && <p className="notas">{cliente.notas}</p>}
        </div>
      </div>

      <section className="history-section">
        <h2><Thermometer size={22} /> Instalaciones</h2>
        <div className="history-list">
          {instalaciones.length === 0 ? (
            <p className="empty">Sin instalaciones registradas.</p>
          ) : (
            instalaciones.map((i) => (
              <div key={i.id} className="card history-item">
                <div className="history-item-header">
                  <strong>{i.marca} {i.modelo}</strong>
                  <span>{i.btu} BTU · {i.tipoEquipo}</span>
                </div>
                <p>Instalado: {format(new Date(i.fechaInstalacion), "d MMM yyyy", { locale: es })}</p>
                <p>Próxima mantención: {format(new Date(i.proximaMantencion), "d MMM yyyy", { locale: es })}</p>
                <Link to={`/dashboard/instalaciones?edit=${i.id}`}>Ver / Editar</Link>
              </div>
            ))
          )}
        </div>
      </section>

      <section className="history-section">
        <h2><Wrench size={22} /> Servicios</h2>
        <div className="history-list">
          {servicios.length === 0 ? (
            <p className="empty">Sin servicios registrados.</p>
          ) : (
            servicios.map((s) => (
              <div key={s.id} className="card history-item">
                <div className="history-item-header">
                  <strong>{s.tipo === 'mantencion' ? 'Mantención' : 'Reparación'}</strong>
                  <span>{format(new Date(s.fecha), "d MMM yyyy", { locale: es })}</span>
                </div>
                <p>{s.descripcion}</p>
                <p><strong>Costo: ${s.costo.toLocaleString('es-CL')}</strong></p>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  )
}
