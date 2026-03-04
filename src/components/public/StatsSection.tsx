import { useState, useEffect, useRef } from 'react'
import { Thermometer, Calendar, ThumbsUp } from 'lucide-react'

const STATS = [
  { value: 300, prefix: '+', suffix: '', label: 'Instalaciones realizadas', icon: Thermometer },
  { value: 5, prefix: '+', suffix: '', label: 'Años de experiencia', icon: Calendar },
  { value: 98, prefix: '', suffix: '%', label: 'Clientes satisfechos', icon: ThumbsUp },
]

function StatItem({
  value,
  prefix,
  suffix,
  label,
  icon: Icon,
}: {
  value: number
  prefix: string
  suffix: string
  label: string
  icon: React.ComponentType<{ className?: string }>
}) {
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
    <div ref={ref} className="flex flex-col items-center text-center min-w-[140px]">
      <Icon className="h-9 w-9 text-slate-400" aria-hidden />
      <span className="mt-3 text-3xl font-bold text-slate-800 md:text-4xl tabular-nums">
        {prefix}{count.toLocaleString('es-CL')}{suffix}
      </span>
      <span className="mt-2 text-sm text-slate-600">{label}</span>
    </div>
  )
}

export function StatsSection() {
  return (
    <section className="home-section bg-slate-50" aria-label="Cifras de confianza">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-center gap-14 md:gap-20">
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
      </div>
    </section>
  )
}
