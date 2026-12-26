const features = [
  ['Real-time Fitment', 'Ubah ride height, offset, dan camber, lalu status clearance langsung berubah.'],
  ['Preset Merk/Model/Tahun', 'Pilih Supra MK4, Civic Type R, RX-7, atau Skyline GT-R R34 dengan batas clearance masing-masing.'],
  ['Simulasi Lampu & Velg', 'Coba tiga model velg, warna cat, headlight, dan under glow.'],
]
export default function Landing({ start }) {
  return (
    <div className="absolute inset-0 z-10 overflow-y-auto text-white">
      <section className="flex h-full flex-col justify-start p-6 pt-10 sm:justify-center sm:p-14">
        <div className="max-w-md">
          <img src="/brand/lockup.png" alt="itena." className="mb-5 h-12 rounded-xl" />
          <span className="rounded-full border border-violet-400/40 bg-violet-500/15 px-3 py-1 text-[11px] font-semibold text-violet-200">3D CAR CONFIGURATOR</span>
          <h1 className="mt-4 text-3xl font-extrabold leading-tight sm:text-5xl">Lihat Part Terpasang Sebelum Beli.</h1>
          <p className="mt-3 text-sm text-white/70 sm:text-base">Coba velg, spoiler, dan warna di mobil 3D, lengkap dengan simulasi fitment.</p>
          <div className="mt-6 flex gap-3">
            <button onClick={start} className="rounded-full bg-amber-400 px-6 py-3 font-bold text-black hover:bg-amber-300">Demo Aplikasi</button>
            <button onClick={() => document.getElementById('fitur').scrollIntoView({ behavior: 'smooth' })} className="rounded-full border border-white/30 px-6 py-3">Lihat Fitur</button>
          </div>
        </div>
      </section>
      <section id="fitur" className="bg-[#0d0a14] px-6 py-14 sm:px-14">
        <div className="grid gap-4 sm:grid-cols-3">
          {features.map(([t, d]) => <article key={t} className="rounded-xl border border-white/10 bg-white/5 p-5"><h2 className="font-bold">{t}</h2><p className="mt-2 text-sm text-white/65">{d}</p></article>)}
        </div>
      </section>
      <img src="/brand/lockup.png" alt="" className="fixed bottom-4 right-4 h-9 rounded-lg" />
    </div>
  )
}
