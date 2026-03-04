interface SectionTitleProps {
  title: string
  subtitle?: string
  titleId?: string
}

/** Título y subtítulo de sección con margen inferior fijo. */
export function SectionTitle({ title, subtitle, titleId }: SectionTitleProps) {
  return (
    <div className="mb-8">
      <h2
        id={titleId}
        className="text-3xl font-bold tracking-tight text-slate-900"
      >
        {title}
      </h2>
      {subtitle && (
        <p className="mt-2 max-w-2xl text-slate-600">
          {subtitle}
        </p>
      )}
    </div>
  )
}
