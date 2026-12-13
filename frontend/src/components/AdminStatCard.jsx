// frontend/src/components/AdminStatCard.jsx
const PALETTE = {
  green: { icon: 'bg-[#ddf3e8] text-[#14744d]', progress: 'bg-[#14744d]' },
  lime: { icon: 'bg-[#e9f8c9] text-[#5b8d13]', progress: 'bg-[#65a30d]' },
  orange: { icon: 'bg-[#fff0e8] text-[#c36b4a]', progress: 'bg-[#b97054]' },
  mint: { icon: 'bg-[#ddf4ec] text-[#168064]', progress: 'bg-[#168064]' },
  red: { icon: 'bg-[#ffe9e8] text-[#c75751]', progress: 'bg-[#c75751]' },
}

export default function AdminStatCard({ icon: Icon, value, label, badge, tone = 'green', progress = 72 }) {
  const colors = PALETTE[tone] || PALETTE.green

  return (
    <article className="min-w-0 rounded-xl border border-[#e7ece7] bg-white p-3 shadow-[0_2px_8px_rgba(17,59,36,0.025)] sm:p-3.5">
      <div className="flex items-start justify-between gap-2">
        <span className={`flex h-7 w-7 items-center justify-center rounded-lg ${colors.icon}`}>
          <Icon className="h-3.5 w-3.5" strokeWidth={2} />
        </span>
        {badge && (
          <span className="rounded-full bg-[#f0f5ef] px-2 py-0.5 text-[8px] font-semibold text-[#54705d]">
            {badge}
          </span>
        )}
      </div>
      <p className="mt-2 text-lg font-bold leading-none tracking-tight text-[#153f2f] sm:text-xl">{value}</p>
      <p className="mt-1 text-[9px] leading-tight text-[#758078] sm:text-[10px]">{label}</p>
      <div className="mt-2 h-1 overflow-hidden rounded-full bg-[#edf1ed]">
        <div className={`h-full rounded-full ${colors.progress}`} style={{ width: `${progress}%` }} />
      </div>
    </article>
  )
}
