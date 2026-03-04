import type { CotizacionEstado } from '../../types/quotes'

const ESTADO_LABELS: Record<CotizacionEstado, string> = {
  borrador: 'Borrador',
  enviada: 'Enviada',
  en_negociacion: 'En negociación',
  aceptada: 'Aceptada',
  agendada: 'Agendada',
  en_ejecucion: 'En ejecución',
  finalizada: 'Finalizada',
  cancelada: 'Cancelada',
}

interface StatusBadgeProps {
  estado: CotizacionEstado
  className?: string
}

export function StatusBadge({ estado, className = '' }: StatusBadgeProps) {
  return (
    <span
      className={`status-badge ${className}`}
      data-estado={estado}
    >
      {ESTADO_LABELS[estado]}
    </span>
  )
}
