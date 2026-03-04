import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Pencil, Trash2, Phone, Mail } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { getClientes, deleteCliente } from '../../services/clientes'
import type { Cliente } from '../../types'
import { ClienteFormModal } from '../../components/Clientes/ClienteFormModal'
import './ClientesPage.css'

export function ClientesPage() {
  const { tecnicoId } = useAuth()
  const [clientes, setClientes] = useState<Cliente[]>([])
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Cliente | null>(null)

  const load = () => {
    if (!tecnicoId) return
    getClientes(tecnicoId).then(setClientes)
  }

  useEffect(() => {
    load()
  }, [tecnicoId])

  const handleDelete = async (id: string) => {
    if (!confirm('¿Eliminar este cliente?')) return
    await deleteCliente(id)
    load()
  }

  const handleEdit = (c: Cliente) => {
    setEditing(c)
    setModalOpen(true)
  }

  const handleCloseModal = () => {
    setModalOpen(false)
    setEditing(null)
    load()
  }

  return (
    <div className="clientes-page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Clientes</h1>
          <p className="page-subtitle">Gestiona tu cartera de clientes</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => { setEditing(null); setModalOpen(true) }}>
          <Plus size={20} />
          Nuevo cliente
        </button>
      </div>

      <div className="clientes-grid">
        {clientes.map((c) => (
          <div key={c.id} className="card cliente-card">
            <div className="cliente-card-header">
              <h3>{c.nombre}</h3>
              <div className="cliente-actions">
                <button type="button" className="btn btn-ghost" onClick={() => handleEdit(c)} aria-label="Editar">
                  <Pencil size={18} />
                </button>
                <button type="button" className="btn btn-ghost" onClick={() => handleDelete(c.id)} aria-label="Eliminar">
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
            <div className="cliente-info">
              {c.telefono && (
                <a href={`tel:${c.telefono}`} className="cliente-line">
                  <Phone size={16} />
                  {c.telefono}
                </a>
              )}
              {c.correo && (
                <a href={`mailto:${c.correo}`} className="cliente-line">
                  <Mail size={16} />
                  {c.correo}
                </a>
              )}
              {c.direccion && <p className="cliente-line">{c.direccion}</p>}
              {c.notas && <p className="cliente-notes">{c.notas}</p>}
            </div>
            <Link to={`/dashboard/clientes/${c.id}`} className="cliente-link">
              Ver historial de instalaciones y servicios →
            </Link>
          </div>
        ))}
      </div>

      {clientes.length === 0 && (
        <div className="empty-state">
          <p>No hay clientes. Agrega el primero.</p>
          <button type="button" className="btn btn-primary" onClick={() => setModalOpen(true)}>
            <Plus size={20} />
            Nuevo cliente
          </button>
        </div>
      )}

      <ClienteFormModal
        open={modalOpen}
        onClose={handleCloseModal}
        tecnicoId={tecnicoId!}
        editing={editing}
      />
    </div>
  )
}
