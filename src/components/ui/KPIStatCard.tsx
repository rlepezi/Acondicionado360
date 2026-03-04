import type { LucideIcon } from 'lucide-react'

interface KPIStatCardProps {
  title: string
  value: string | number
  subtitle?: string
  variant?: 'default' | 'success' | 'warning'
  icon?: LucideIcon
}

export function KPIStatCard({
  title,
  value,
  subtitle,
  variant = 'default',
  icon: Icon,
}: KPIStatCardProps) {
  const variantClass = variant === 'success' ? 'kpi-stat-card--success' : ''

  return (
    <div className={`kpi-stat-card ${variantClass}`}>
      <div className="kpi-stat-card__header">
        <p className="kpi-stat-card__title">{title}</p>
        {Icon && (
          <span className="kpi-stat-card__icon">
            <Icon size={18} strokeWidth={1.75} />
          </span>
        )}
      </div>
      <p className="kpi-stat-card__value">{value}</p>
      {subtitle && <p className="kpi-stat-card__subtitle">{subtitle}</p>}
    </div>
  )
}
