import { useState, useEffect } from 'react'
import { MessageCircle, Copy, ExternalLink } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { getClientes } from '../../services/clientes'
import { getInstalaciones } from '../../services/instalaciones'
import { buildWhatsAppUrl, PLANTILLAS } from '../../utils/whatsapp'
import type { Cliente } from '../../types'
import type { Instalacion } from '../../types'
import './WhatsAppPage.css'

type PlantillaKey = keyof typeof PLANTILLAS

export function WhatsAppPage() {
  const { tecnicoId } = useAuth()
  const [clientes, setClientes] = useState<Cliente[]>([])
  const [instalaciones, setInstalaciones] = useState<Instalacion[]>([])
  const [clienteSelect, setClienteSelect] = useState<Cliente | null>(null)
  const [instalacionSelect, setInstalacionSelect] = useState<Instalacion | null>(null)
  const [plantilla, setPlantilla] = useState<PlantillaKey>('confirmarVisita')
  const [fechaVisita, setFechaVisita] = useState('')
  const [mensajeCustom, setMensajeCustom] = useState('')
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!tecnicoId) return
    getClientes(tecnicoId).then(setClientes)
    getInstalaciones(tecnicoId).then(setInstalaciones)
  }, [tecnicoId])

  const getMensaje = (): string => {
    const nombre = clienteSelect?.nombre ?? 'Cliente'
    switch (plantilla) {
      case 'confirmarVisita':
        return PLANTILLAS.confirmarVisita(nombre, fechaVisita || '[fecha]')
      case 'recordatorioMantencion': {
        const eq = instalacionSelect ? `${instalacionSelect.marca} ${instalacionSelect.modelo}` : '[equipo]'
        return PLANTILLAS.recordatorioMantencion(nombre, eq)
      }
      case 'seguimientoPostInstalacion':
        return PLANTILLAS.seguimientoPostInstalacion(nombre)
      case 'enviarPromocion':
        return PLANTILLAS.enviarPromocion(nombre, 'Promoción especial', 'Tenemos ofertas en mantenciones.')
      case 'mensajeGenerico':
        return PLANTILLAS.mensajeGenerico(nombre, mensajeCustom || '[escribe tu mensaje]')
      default:
        return ''
    }
  }

  const mensaje = getMensaje()
  const telefono = clienteSelect?.telefono?.replace(/\D/g, '') ?? ''
  const link = telefono ? buildWhatsAppUrl(telefono, mensaje) : ''

  const copyLink = () => {
    if (link) {
      navigator.clipboard.writeText(link)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const instalacionesDelCliente = clienteSelect
    ? instalaciones.filter((i) => i.clienteId === clienteSelect.id)
    : []

  return (
    <div className="whatsapp-page">
      <h1 className="page-title">Generador WhatsApp</h1>
      <p className="page-subtitle">Crea mensajes y enlaces para contactar a tus clientes</p>

      <div className="whatsapp-layout">
        <div className="card whatsapp-form">
          <h2>Configurar mensaje</h2>
          <label className="label">Cliente</label>
          <select
            className="input"
            value={clienteSelect?.id ?? ''}
            onChange={(e) => {
              const c = clientes.find((x) => x.id === e.target.value)
              setClienteSelect(c ?? null)
              setInstalacionSelect(null)
            }}
          >
            <option value="">Seleccionar cliente...</option>
            {clientes.map((c) => (
              <option key={c.id} value={c.id}>{c.nombre}</option>
            ))}
          </select>

          <label className="label">Tipo de mensaje</label>
          <select className="input" value={plantilla} onChange={(e) => setPlantilla(e.target.value as PlantillaKey)}>
            <option value="confirmarVisita">Confirmar visita</option>
            <option value="recordatorioMantencion">Recordatorio mantención</option>
            <option value="seguimientoPostInstalacion">Seguimiento post instalación</option>
            <option value="enviarPromocion">Enviar promoción</option>
            <option value="mensajeGenerico">Mensaje genérico</option>
          </select>

          {plantilla === 'confirmarVisita' && (
            <>
              <label className="label">Fecha de visita</label>
              <input className="input" type="date" value={fechaVisita} onChange={(e) => setFechaVisita(e.target.value)} />
            </>
          )}

          {plantilla === 'recordatorioMantencion' && instalacionesDelCliente.length > 0 && (
            <>
              <label className="label">Equipo</label>
              <select
                className="input"
                value={instalacionSelect?.id ?? ''}
                onChange={(e) => {
                  const i = instalacionesDelCliente.find((x) => x.id === e.target.value)
                  setInstalacionSelect(i ?? null)
                }}
              >
                <option value="">Seleccionar equipo...</option>
                {instalacionesDelCliente.map((i) => (
                  <option key={i.id} value={i.id}>{i.marca} {i.modelo}</option>
                ))}
              </select>
            </>
          )}

          {plantilla === 'mensajeGenerico' && (
            <>
              <label className="label">Mensaje</label>
              <textarea className="input" rows={3} value={mensajeCustom} onChange={(e) => setMensajeCustom(e.target.value)} placeholder="Escribe el mensaje después de 'Hola [nombre],'" />
            </>
          )}
        </div>

        <div className="card whatsapp-preview">
          <h2>Vista previa</h2>
          <div className="preview-mensaje">
            {mensaje || 'Selecciona un cliente y tipo de mensaje.'}
          </div>
          {link && (
            <div className="preview-actions">
              <button type="button" className="btn btn-accent" onClick={copyLink}>
                <Copy size={18} />
                {copied ? 'Copiado' : 'Copiar enlace'}
              </button>
              <a href={link} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
                <ExternalLink size={18} />
                Abrir WhatsApp
              </a>
            </div>
          )}
        </div>
      </div>

      <div className="whatsapp-info card">
        <MessageCircle size={24} />
        <div>
          <strong>Formato del enlace:</strong> <code>https://wa.me/56NUMERO?text=MENSAJE</code>
          <br />
          El número debe incluir código de país (56 para Chile). El mensaje se rellena automáticamente según el cliente y la plantilla.
        </div>
      </div>
    </div>
  )
}
