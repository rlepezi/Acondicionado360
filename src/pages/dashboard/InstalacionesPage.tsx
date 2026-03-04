import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Plus, Pencil, Trash2, Image as ImageIcon } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { getInstalaciones, getInstalacionById, updateInstalacion, deleteInstalacion } from '../../services/instalaciones'
import { getClientes } from '../../services/clientes'
import { uploadInstalacionPhoto } from '../../services/storage'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import type { Cliente } from '../../types'
import type { Instalacion } from '../../types'
import { InstalacionFormModal } from '../../components/Instalaciones/InstalacionFormModal'
import './InstalacionesPage.css'

export function InstalacionesPage() {
  const [searchParams] = useSearchParams()
  const editId = searchParams.get('edit')
  const { tecnicoId } = useAuth()
  const [instalaciones, setInstalaciones] = useState<Instalacion[]>([])
  const [clientes, setClientes] = useState<Cliente[]>([])
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Instalacion | null>(null)

  const load = () => {
    if (!tecnicoId) return
    getInstalaciones(tecnicoId).then(setInstalaciones)
    getClientes(tecnicoId).then(setClientes)
  }

  useEffect(() => {
    load()
  }, [tecnicoId])

  useEffect(() => {
    if (editId && tecnicoId) {
      getInstalacionById(editId).then((inst) => {
        if (inst) {
          setEditing(inst)
          setModalOpen(true)
        }
      })
    } else {
      setEditing(null)
    }
  }, [editId, tecnicoId])

  const handleDelete = async (id: string) => {
    if (!confirm('¿Eliminar esta instalación?')) return
    await deleteInstalacion(id)
    load()
  }

  const handleCloseModal = () => {
    setModalOpen(false)
    setEditing(null)
    load()
  }

  const handleUploadPhoto = async (instalacionId: string, file: File) => {
    if (!tecnicoId) return
    const url = await uploadInstalacionPhoto(tecnicoId, instalacionId, file)
    const inst = instalaciones.find((i) => i.id === instalacionId)
    if (!inst) return
    await updateInstalacion(instalacionId, { fotos: [...inst.fotos, url] })
    load()
  }

  return (
    <div className="instalaciones-page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Instalaciones</h1>
          <p className="page-subtitle">Registro de equipos instalados</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => { setEditing(null); setModalOpen(true) }}>
          <Plus size={20} />
          Nueva instalación
        </button>
      </div>

      <div className="instalaciones-list">
        {instalaciones.map((i) => (
          <div key={i.id} className="card instalacion-card">
            <div className="instalacion-header">
              <div>
                <h3>{i.marca} {i.modelo}</h3>
                <p className="instalacion-cliente">{i.clienteNombre} · {i.btu} BTU</p>
              </div>
              <div className="instalacion-actions">
                <label className="btn btn-ghost" style={{ marginBottom: 0 }}>
                  <input
                    type="file"
                    accept="image/*"
                    style={{ display: 'none' }}
                    onChange={(e) => {
                      const f = e.target.files?.[0]
                      if (f) handleUploadPhoto(i.id, f)
                      e.target.value = ''
                    }}
                  />
                  <ImageIcon size={18} /> Foto
                </label>
                <button type="button" className="btn btn-ghost" onClick={() => { setEditing(i); setModalOpen(true) }}>
                  <Pencil size={18} />
                </button>
                <button type="button" className="btn btn-ghost" onClick={() => handleDelete(i.id)}>
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
            <div className="instalacion-meta">
              <span>Instalado: {format(new Date(i.fechaInstalacion), "d MMM yyyy", { locale: es })}</span>
              <span>Próx. mant.: {format(new Date(i.proximaMantencion), "d MMM yyyy", { locale: es })}</span>
            </div>
            {i.fotos.length > 0 && (
              <div className="instalacion-fotos">
                {i.fotos.map((url) => (
                  <a key={url} href={url} target="_blank" rel="noopener noreferrer" className="foto-thumb">
                    <img src={url} alt="Instalación" />
                  </a>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      {instalaciones.length === 0 && (
        <div className="empty-state">
          <p>No hay instalaciones. Registra la primera.</p>
          <button type="button" className="btn btn-primary" onClick={() => setModalOpen(true)}>
            <Plus size={20} /> Nueva instalación
          </button>
        </div>
      )}

      <InstalacionFormModal
        open={modalOpen}
        onClose={handleCloseModal}
        tecnicoId={tecnicoId!}
        clientes={clientes}
        editing={editing}
      />
    </div>
  )
}
