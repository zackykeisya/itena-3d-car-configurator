import { useState } from 'react'
import { ChevronDown, ChevronUp, RotateCw, ScanLine } from 'lucide-react'
import { CARS, PAINTS, FINISHES, RIMS, SEATS, AMBIENT } from '../data/cars.js'

const chip = on => `rounded-lg border px-3 py-1.5 text-xs transition ${on ? 'border-violet-400 bg-violet-500/30 text-white' : 'border-white/10 text-white/70 hover:bg-white/10'}`
const Group = ({ title, children }) => <div><p className="mb-1.5 text-xs text-white/50">{title}</p><div className="flex flex-wrap gap-1.5">{children}</div></div>

export default function UI({ s, set, back, glb }) {
  const [open, setOpen] = useState(true)
  const tab = s.tab, setTab = t => set('tab', t)
  const picks = (title, key, list) => <Group title={title}>{list.map(v => <button key={v} className={chip(s[key] === v)} onClick={() => set(key, v)}>{v}</button>)}</Group>
  const swatches = (title, key, map) => (
    <Group title={`${title}: ${s[key]}`}>{Object.entries(map).map(([n, c]) => <button key={n} title={n} aria-label={n} onClick={() => set(key, n)} style={{ background: c }} className={`h-8 w-8 rounded-full border-2 ${s[key] === n ? 'border-white' : 'border-white/20'}`} />)}</Group>
  )
  const slider = (label, key, min, max, step, unit) => (
    <label className="block text-xs text-white/70">
      <span className="flex justify-between"><span>{label}</span><span>{s[key]}{unit}</span></span>
      <input type="range" className="w-full accent-violet-400" min={min} max={max} step={step} value={s[key]} onChange={e => set(key, +e.target.value)} />
    </label>
  )
  return (
    <>
      <button onClick={back} className="absolute left-4 top-4 z-10 rounded-full border border-white/20 bg-black/60 px-4 py-2 text-sm text-white">Kembali ke Landing</button>
      <aside className="flex max-h-[62dvh] flex-col sm:max-h-[calc(100dvh-7.5rem)] absolute bottom-16 left-4 right-4 z-10 rounded-2xl border border-white/10 bg-black/50 p-4 text-white backdrop-blur-xl sm:bottom-8 sm:left-8 sm:right-auto sm:w-80">
        <button className="flex w-full justify-between text-sm font-semibold" onClick={() => setOpen(!open)} aria-expanded={open}>Kustomisasi {open ? <ChevronDown size={18} /> : <ChevronUp size={18} />}</button>
        {open && (
          <div className="mt-3 min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain pb-1 pr-1">
            <label className="block text-xs text-white/50">Merk, Model & Tahun
              <select value={s.car} onChange={e => set('car', e.target.value)} className="mt-1 w-full rounded-lg border border-white/10 bg-zinc-900 p-2 text-sm text-white">
                {Object.entries(CARS).map(([k, c]) => <option key={k} value={k}>{c.name}</option>)}
              </select>
            </label>
            <div className="flex gap-1.5">{['Part', 'Warna', 'Fitment', 'Interior'].map(t => <button key={t} className={`flex-1 ${chip(tab === t)}`} onClick={() => setTab(t)}>{t}</button>)}</div>
            {tab === 'Part' && <>
              {picks('Velg / Rims', 'rim', RIMS)}
              <p className="text-[11px] text-white/50">Spoiler memakai bawaan model GLB.</p>
              <Group title="Body Kit"><button className={chip(s.kit)} onClick={() => set('kit', !s.kit)}>Carbon Front Splitter & Side Skirts: {s.kit ? 'On' : 'Off'}</button></Group>
            </>}
            {tab === 'Warna' && <>{swatches('Body', 'paint', PAINTS)}{swatches('Velg', 'finish', FINISHES)}</>}
            {tab === 'Fitment' && <>
              {slider('Ride Height / Ceper', 'ride', -70, 20, 5, ' mm')}
              {slider('Wheel Offset (keluar)', 'offset', -10, 45, 1, ' mm')}
              {slider('Camber negatif', 'camber', 0, 8, .5, '°')}
            </>}
            {tab === 'Interior' && <>
              {[['Warna & Material Jok', 'seat', Object.keys(SEATS)], ['Ambient Light Kabin', 'ambient', Object.keys(AMBIENT)]].map(([title, k, list]) => (
                <Group key={k} title={title}>{list.map(v => <button key={v} className={chip(s.interior[k] === v)} onClick={() => set('interior', { ...s.interior, [k]: v })}>{v}</button>)}</Group>
              ))}
            </>}
            {glb?.note && <p className="text-[11px] text-amber-300">{glb.note}</p>}
            <Group title="Pintu">
              <button className={chip(s.doors.left)} onClick={() => set('doors', { ...s.doors, left: !s.doors.left })}>Buka Pintu Kiri</button>
              <button className={chip(s.doors.right)} onClick={() => set('doors', { ...s.doors, right: !s.doors.right })}>Buka Pintu Kanan</button>
              <button className={chip(false)} onClick={() => set('doors', { left: false, right: false })}>Tutup Semua</button>
            </Group>
            {glb && <button className={`w-full ${chip(s.hideWheels)}`} onClick={() => set('hideWheels', !s.hideWheels)}>Sembunyikan Roda Overlay</button>}
            {glb && tab !== 'Fitment' && <p className="text-[11px] text-white/50">Warna jok tidak berlaku di RX-7 dan R34. Velg terlihat jika roda overlay ditampilkan.</p>}
            <button className={`flex w-full items-center justify-center gap-2 ${chip(s.cad)}`} onClick={() => set('cad', !s.cad)}><ScanLine size={15} />Overlay Fitment (Wireframe & Dimensi)</button>
            <button className={`flex w-full items-center justify-center gap-2 ${chip(s.spin)}`} onClick={() => set('spin', !s.spin)}><RotateCw size={15} />Putar otomatis</button>
          </div>
        )}
      </aside>
      <img src="/brand/lockup.png" alt="itena." className="pointer-events-none absolute bottom-4 right-4 z-10 h-9 rounded-lg sm:bottom-8 sm:right-8" />
    </>
  )
}
