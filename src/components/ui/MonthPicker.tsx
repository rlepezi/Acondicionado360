import { useMemo } from 'react'

const MESES = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
]

interface MonthPickerProps {
  year: number
  month: number
  onYearMonthChange: (year: number, month: number) => void
  className?: string
}

export function MonthPicker({ year, month, onYearMonthChange, className = '' }: MonthPickerProps) {
  const years = useMemo(() => {
    const current = new Date().getFullYear()
    return Array.from({ length: 5 }, (_, i) => current - 2 + i)
  }, [])

  return (
    <div className={`month-picker-wrap ${className}`} style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.5rem' }}>
      <select
        value={month}
        onChange={(e) => onYearMonthChange(year, parseInt(e.target.value, 10))}
        className="input"
        style={{ width: 'auto' }}
      >
        {MESES.map((name, i) => (
          <option key={i} value={i}>
            {name}
          </option>
        ))}
      </select>
      <select
        value={year}
        onChange={(e) => onYearMonthChange(parseInt(e.target.value, 10), month)}
        className="input"
        style={{ width: 'auto' }}
      >
        {years.map((y) => (
          <option key={y} value={y}>
            {y}
          </option>
        ))}
      </select>
    </div>
  )
}
