import { useState, useEffect, useRef } from 'react'
import { Thermometer, Calendar, ThumbsUp } from 'lucide-react'
import { Card, Grid } from '../../../components/layout'

const STATS = [
  { value: 300, prefix: '+', suffix: '', label: 'Instalaciones realizadas', icon: Thermometer },
  { value: 5, prefix: '+', suffix: '', label: 'Años de experiencia', icon: Calendar },
  { value: 98, prefix: '', suffix: '%', label: 'Clientes satisfechos', icon: ThumbsUp },
]

function StatItem(props: {
  value: number
  prefix: string
  suffix: string
  label: string
  icon: React.ComponentType<{ className?: string }>
}) {
  const { value, prefix, suffix, label, icon: Icon } = props
  const [count, setCount] = useState(0)
  const ref = useRef<HTMLDivElement>(null)
  const done = useRef(false)

  useEffect(() => {
    if (!ref.current) return
    const observer = new IntersectionObserver(
      (entries) => {
        if (done.current) return
        if (!entries[0].isIntersecting) return
        done.current = true
        const duration = 1500
        const start = performance.now()
        const step = (now: number) => {
          const t = Math.min((now - start) / duration, 1)
          const eased = 1 - (1 - t) * (1 - t)
          setCount(Math.round(value * eased))
          if (t < 1) requestAnimationFrame(step)
        }
        requestAnimationFrame(step)
      },
      { threshold: 0.2 }
    )
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [value])

  return (
    <div ref={ref} className="flex flex-col items-center text-center">
      <Icon className="h-8 w-8 shrink-0 text-slate-400" aria-hidden />
      <span className="mt-3 text-2xl font-bold tabular-nums text-slate-900 sm:text-3xl">
        {prefix}{count.toLocaleString('es-CL')}{suffix}
      </span>
      <span className="mt-2 line-clamp-2 text-sm text-slate-600">{label}</span>
    </div>
  )
}

/** Contenido de stats. Se renderiza dentro de Section + Container. */
export function StatsBar() {
  return (
    <Card>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
        {STATS.map((stat) => (
          <StatItem
            key={stat.label}
            value={stat.value}
            prefix={stat.prefix}
            suffix={stat.suffix}
            label={stat.label}
            icon={stat.icon}
          />
        ))}
      </div>
    </Card>
  )
}
