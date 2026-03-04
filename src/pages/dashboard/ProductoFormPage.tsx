import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import {
  getProductoById,
  createProducto,
  updateProducto,
  uploadImageForProduct,
} from '../../services/productos'
import type { Producto, ProductoCreate } from '../../types'
import { BTU_OPTIONS } from '../../types'

const TIPOS = ['split muro', 'split piso', 'inverter', 'ventana', 'ducto', 'otro']

export function ProductoFormPage() {
  const { id } = useParams<{ id: string }>()
  const { tecnicoId } = useAuth()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(!!id)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [imageFile, setImageFile] = useState<File | null>(null)
  /** Ruta de imagen en el proyecto (ej. /imagenes/productos/equipo.jpg). Tiene prioridad sobre subida si está rellenada. */
  const [imagenLocalPath, setImagenLocalPath] = useState('')
  const [form, setForm] = useState<Partial<ProductoCreate>>({
    nombre: '',
    marca: '',
    modelo: '',
    btu: 12000,
    tipo: 'split muro',
    descripcion: '',
    precioLista: 0,
    costo: undefined,
    stockDisponible: undefined,
    destacado: false,
    visible: true,
  })

  useEffect(() => {
    if (!id) return
    getProductoById(id).then((p) => {
      if (p) {
        setForm({
          nombre: p.nombre,
          marca: p.marca,
          modelo: p.modelo,
          btu: p.btu,
          tipo: p.tipo,
          descripcion: p.descripcion,
          precioLista: p.precioLista,
          costo: p.costo,
          stockDisponible: p.stockDisponible,
          destacado: p.destacado,
          visible: p.visible,
          imagenUrl: p.imagenUrl,
          imagenPath: p.imagenPath,
        })
        setImagenLocalPath(p?.imagenUrl?.startsWith('/') ? p.imagenUrl : '')
      }
      setLoading(false)
    })
  }, [id])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (!tecnicoId) return
    if (!form.nombre?.trim()) {
      setError('Nombre es obligatorio')
      return
    }
    if (!form.precioLista || form.precioLista < 0) {
      setError('Precio lista debe ser mayor o igual a 0')
      return
    }
    setSaving(true)
    try {
      let productId = id
      const useLocalImage = imagenLocalPath.trim().length > 0
      const payload: ProductoCreate = {
        nombre: form.nombre!.trim(),
        marca: form.marca ?? '',
        modelo: form.modelo ?? '',
        btu: form.btu ?? 12000,
        tipo: form.tipo ?? 'split muro',
        descripcion: form.descripcion ?? '',
        precioLista: form.precioLista ?? 0,
        costo: form.costo,
        stockDisponible: form.stockDisponible,
        destacado: form.destacado ?? false,
        visible: form.visible ?? true,
        imagenUrl: useLocalImage ? imagenLocalPath.trim() : form.imagenUrl,
        imagenPath: useLocalImage ? undefined : form.imagenPath,
      }
      if (id) {
        await updateProducto(id, payload)
        if (imageFile && !useLocalImage) {
          const { url, path } = await uploadImageForProduct(
            tecnicoId,
            id,
            imageFile
          )
          await updateProducto(id, { imagenUrl: url, imagenPath: path })
        }
      } else {
        productId = await createProducto(tecnicoId, payload)
        if (imageFile && !useLocalImage) {
          const { url, path } = await uploadImageForProduct(
            tecnicoId,
            productId,
            imageFile
          )
          await updateProducto(productId, { imagenUrl: url, imagenPath: path })
        }
      }
      navigate('/dashboard/productos')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al guardar')
    } finally {
      setSaving(false)
    }
  }

  const previewUrl = imageFile
    ? URL.createObjectURL(imageFile)
    : imagenLocalPath.trim()
      ? imagenLocalPath.trim()
      : form.imagenUrl

  if (loading) {
    return <p style={{ color: 'var(--color-text-muted)' }}>Cargando...</p>
  }

  return (
    <div style={{ maxWidth: 640 }}>
      <Link
        to="/dashboard/productos"
        className="btn btn-ghost"
        style={{ marginBottom: '1rem', fontSize: '0.9rem' }}
      >
        <ArrowLeft size={18} />
        Volver a productos
      </Link>
      <div className="card">
        <h1 className="page-title" style={{ marginBottom: '1rem' }}>
          {id ? 'Editar producto' : 'Nuevo producto'}
        </h1>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div>
            <label className="label">Imagen</label>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem' }}>
              {previewUrl && (
                <img
                  src={previewUrl}
                  alt="Preview"
                  style={{
                    width: 120,
                    height: 120,
                    objectFit: 'cover',
                    borderRadius: 8,
                    border: '1px solid var(--color-border)',
                  }}
                />
              )}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    setImageFile(e.target.files?.[0] ?? null)
                    if (e.target.files?.[0]) setImagenLocalPath('')
                  }}
                  className="input"
                  style={{ padding: '0.5rem' }}
                />
                <div>
                  <label className="label" style={{ marginBottom: 4 }}>O imagen en el proyecto</label>
                  <input
                    type="text"
                    value={imagenLocalPath}
                    onChange={(e) => {
                      setImagenLocalPath(e.target.value)
                      if (e.target.value.trim()) setImageFile(null)
                    }}
                    className="input"
                    placeholder="/imagenes/productos/equipo.jpg"
                  />
                  <p style={{ fontSize: 12, color: 'var(--color-text-muted)', marginTop: 4 }}>
                    Ruta desde la raíz (carpeta public). Ej: /imagenes/productos/placeholder.svg
                  </p>
                </div>
                {!id && (
                  <p style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>
                    Opcional. Puedes subirla o usar una imagen del proyecto después de crear.
                  </p>
                )}
              </div>
            </div>
          </div>
          <div>
            <label className="label">Nombre *</label>
            <input
              type="text"
              value={form.nombre ?? ''}
              onChange={(e) => setForm((f) => ({ ...f, nombre: e.target.value }))}
              className="input"
              placeholder="Ej: Split Inverter 12.000 BTU"
            />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div>
              <label className="label">Marca</label>
              <input
                type="text"
                value={form.marca ?? ''}
                onChange={(e) => setForm((f) => ({ ...f, marca: e.target.value }))}
                className="input"
              />
            </div>
            <div>
              <label className="label">Modelo</label>
              <input
                type="text"
                value={form.modelo ?? ''}
                onChange={(e) => setForm((f) => ({ ...f, modelo: e.target.value }))}
                className="input"
              />
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div>
              <label className="label">BTU</label>
              <select
                value={form.btu ?? 12000}
                onChange={(e) => setForm((f) => ({ ...f, btu: Number(e.target.value) }))}
                className="input"
              >
                {BTU_OPTIONS.map((b) => (
                  <option key={b} value={b}>{b}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Tipo</label>
              <select
                value={form.tipo ?? 'split muro'}
                onChange={(e) => setForm((f) => ({ ...f, tipo: e.target.value }))}
                className="input"
              >
                {TIPOS.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="label">Descripción</label>
            <textarea
              value={form.descripcion ?? ''}
              onChange={(e) => setForm((f) => ({ ...f, descripcion: e.target.value }))}
              className="input"
              rows={3}
            />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div>
              <label className="label">Precio lista (CLP) *</label>
              <input
                type="number"
                min={0}
                value={form.precioLista ?? ''}
                onChange={(e) =>
                  setForm((f) => ({ ...f, precioLista: Number(e.target.value) || 0 }))
                }
                className="input"
              />
            </div>
            <div>
              <label className="label">Costo (CLP)</label>
              <input
                type="number"
                min={0}
                value={form.costo ?? ''}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    costo: e.target.value === '' ? undefined : Number(e.target.value),
                  }))
                }
                className="input"
              />
            </div>
          </div>
          <div>
            <label className="label">Stock disponible</label>
            <input
              type="number"
              min={0}
              value={form.stockDisponible ?? ''}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  stockDisponible:
                    e.target.value === '' ? undefined : Number(e.target.value),
                }))
              }
              className="input"
            />
          </div>
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <input
                type="checkbox"
                checked={form.visible ?? true}
                onChange={(e) => setForm((f) => ({ ...f, visible: e.target.checked }))}
                style={{ accentColor: 'var(--color-primary)' }}
              />
              Visible en sitio público
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <input
                type="checkbox"
                checked={form.destacado ?? false}
                onChange={(e) => setForm((f) => ({ ...f, destacado: e.target.checked }))}
                style={{ accentColor: 'var(--color-primary)' }}
              />
              Destacado (Home)
            </label>
          </div>
          {error && (
            <p style={{ color: 'var(--color-danger)', fontSize: 14 }}>{error}</p>
          )}
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button
              type="submit"
              disabled={saving}
              className="btn btn-primary"
              style={{ opacity: saving ? 0.7 : 1 }}
            >
              {saving ? 'Guardando...' : id ? 'Actualizar' : 'Crear producto'}
            </button>
            <Link to="/dashboard/productos" className="btn btn-ghost">
              Cancelar
            </Link>
          </div>
        </form>
      </div>
    </div>
  )
}
