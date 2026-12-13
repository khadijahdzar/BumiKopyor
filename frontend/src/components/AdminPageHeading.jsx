// frontend/src/components/AdminPageHeading.jsx
export default function AdminPageHeading({ eyebrow, title, description, action }) {
  return (
    <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-[#8b6a47]">{eyebrow}</p>
        <h1 className="mt-1 text-xl font-bold tracking-tight text-[#123f2d] sm:text-2xl">{title}</h1>
        <p className="mt-1 max-w-3xl text-[11px] leading-relaxed text-[#78847d] sm:text-xs">{description}</p>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </header>
  )
}
