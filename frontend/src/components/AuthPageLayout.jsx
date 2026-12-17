import { Leaf } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function AuthPageLayout({ activeTab, children }) {
  return (
    <div className="mx-auto max-w-7xl px-4 pb-14 pt-5 sm:px-6 md:px-8 md:pb-20 md:pt-8">
      <div className="mx-auto grid max-w-6xl overflow-hidden rounded-[28px] border border-gray-100 bg-white shadow-[0_12px_48px_rgba(17,59,36,0.08)] lg:h-[800px] lg:grid-cols-[0.92fr_1.08fr] lg:grid-rows-[800px]">
        <section className="relative isolate flex min-h-[250px] items-end overflow-hidden bg-[#0d2e1c] p-6 sm:min-h-[310px] sm:p-9 lg:h-full lg:min-h-0 lg:p-10">
          <img
            src="/assets/slide-show-logindaftar.jpeg"
            alt="Kebun kelapa kopyor, hasil panen, dan aktivitas petani mitra BumiKopyor"
            className="absolute inset-0 z-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 z-10 bg-gradient-to-t from-[#0d2e1c]/95 via-[#0d2e1c]/35 to-[#0d2e1c]/10" />
          <div className="relative z-20 max-w-md text-white">
            <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-white/85">
              <Leaf className="h-4 w-4" />
              BumiKopyor · Pati
            </span>
            <h1 className="mt-3 text-2xl font-bold leading-tight tracking-tight sm:text-3xl">
              Tumbuh bersama kopyor lokal.
            </h1>
            <p className="mt-2 max-w-sm text-sm leading-relaxed text-white/80">
              Kenali kebun, hasil panen, dan olahan kopyor dari petani mitra Pati.
            </p>
          </div>
        </section>

        <section className="flex items-center px-5 py-7 sm:px-9 sm:py-10 lg:min-h-0 lg:overflow-y-auto lg:px-12">
          <div className="mx-auto w-full max-w-md">
            <nav aria-label="Pilihan autentikasi" className="mb-7 grid grid-cols-2 rounded-xl bg-[#F2F5F1] p-1">
              <Link
                to="/masuk"
                aria-current={activeTab === 'login' ? 'page' : undefined}
                className={`rounded-lg px-3 py-2.5 text-center text-sm font-semibold transition ${
                  activeTab === 'login'
                    ? 'bg-white text-[#14452B] shadow-sm'
                    : 'text-gray-500 hover:text-[#14452B]'
                }`}
              >
                Masuk
              </Link>
              <Link
                to="/daftar"
                aria-current={activeTab === 'register' ? 'page' : undefined}
                className={`rounded-lg px-3 py-2.5 text-center text-sm font-semibold transition ${
                  activeTab === 'register'
                    ? 'bg-white text-[#14452B] shadow-sm'
                    : 'text-gray-500 hover:text-[#14452B]'
                }`}
              >
                Daftar
              </Link>
            </nav>
            {children}
          </div>
        </section>
      </div>
    </div>
  )
}
