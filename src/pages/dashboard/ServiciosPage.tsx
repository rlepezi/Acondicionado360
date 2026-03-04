import { useState, useEffect } from 'react'
import { Plus, Pencil, Trash2 } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { getServicios, deleteServicio } from '../../services/servicios'
import { getClientes } from '../../services/clientes'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import type { Cliente } from '../../types'
import type { Servicio } from '../../types'
import { ServicioFormModal } from '../../components/Servicios/ServicioFormModal'
import './ServiciosPage.css'

export function ServiciosPage() {
  const { tecnicoId } = useAuth()
  const [servicios, setServicios] = useState<Servicio[]>([])
  const [clientes, setClientes] = useState<Cliente[]>([])
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Servicio | null>(null)

  const load = () => {
    if (!tecnicoId) return
    getServicios(tecnicoId).then(setServicios)
    getClientes(tecnicoId).then(setClientes)
  }

  useEffect(() => {
    load()
  }, [tecnicoId])

  const handleDelete = async (id: string) => {
    if (!confirm('¿Eliminar este servicio?')) return
    await deleteServicio(id)
    load()
  }

  const handleCloseModal = () => {
    setModalOpen(false)
    setEditing(null)
    load()
  }

  return (
    <div className="servicios-page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Servicios</h1>
          <p className="page-subtitle">Mantenciones y reparaciones</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => { setEditing(null); setModalOpen(true) }}>
          <Plus size={20} />
          Nuevo servicio
        </button>
      </div>

      <div className="servicios-list">
        {servicios.map((s) => (
          <div key={s.id} className="card servicio-card">
            <div className="servicio-header">
              <span className={`servicio-tipo ${s.tipo}`}>
                {s.tipo === 'mantencion' ? 'Mantención' : 'Reparación'}
              </span>
              <span className="servicio-fecha">{format(new Date(s.fecha), "d MMM yyyy", { locale: es })}</span>
              <div className="servicio-actions">
                <button type="button" className="btn btn-ghost" onClick={() => { setEditing(s); setModalOpen(true) }}>
                  <Pencil size={18} />
                </button>
                <button type="button" className="btn btn-ghost" onClick={() => handleDelete(s.id)}>
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
            <p className="servicio-cliente">{s.clienteNombre}</p>
            <p className="servicio-desc">{s.descripcion}</p>
            {s.insumosUsados && <p className="servicio-insumos">Insumos: {s.insumosUsados}</p>}
            <p className="servicio-costo">${s.costo.toLocaleString('es-CL')}</p>
          </div>
        ))}
      </div>

      {servicios.length === 0 && (
        <div className="empty-state">
          <p>No hay servicios registrados.</p>
          <button type="button" className="btn btn-primary" onClick={() => setModalOpen(true)}>
            <Plus size={20} /> Nuevo servicio
          </button>
        </div>
      )}

      <ServicioFormModal
        open={modalOpen}
        onClose={handleCloseModal}
        tecnicoId={tecnicoId!}
        clientes={clientes}
        editing={editing}
      />
    </div>
  )
}
