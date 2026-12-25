import { useState } from 'react'
import { Lightbulb } from 'lucide-react'

function Lever({ label, value, options, onChange }) {
  const i = options.findIndex(o => o[0] === value)
  return (
    <div>
      <p className="mb-1 text-xs text-white/60">{label}</p>
      <div role="radiogroup" aria-label={label} className="relative flex rounded-md border border-zinc-600 bg-zinc-950 p-1 shadow-inner">
        <span className="absolute bottom-1 top-1 rounded bg-gradient-to-b from-zinc-200 to-zinc-500 shadow-md transition-all duration-200" style={{ width: `calc((100% - 8px) / ${options.length})`, left: `calc(4px + ${i} * (100% - 8px) / ${options.length})` }} />
        {options.map(([v, text]) => <button key={text} role="radio" aria-checked={v === value} onClick={() => onChange(v)} className={`relative flex-1 whitespace-nowrap py-1.5 text-[11px] font-semibold ${v === value ? 'text-black' : 'text-white/70'}`}>{text}</button>)}
      </div>
    </div>
  )
}
const onOff = [[false, 'OFF'], [true, 'ON']]
const list = a => a.map(v => [v, v])

export default function LightPanel({ s, set, compact }) {
  const [open, setOpen] = useState(() => !compact && window.innerWidth >= 1000)
  const L = s.lights, light = k => v => set('lights', { ...L, [k]: v })
  return (
    <section className="absolute right-4 top-4 z-10 rounded-xl border-2 border-zinc-700 bg-zinc-900/90 p-3 text-white">
      <button className="flex items-center gap-2 text-sm font-semibold" onClick={() => setOpen(!open)} aria-expanded={open}><Lightbulb size={16} />Panel Lampu</button>
      {open && (
        <div className="mt-3 w-56 space-y-2">
          <Lever label="Lampu Bengkel (Neon Ungu & Oranye)" value={L.shop} options={onOff} onChange={light('shop')} />
          <Lever label="Headlight & DRL" value={L.head} options={list(['OFF', 'DRL', 'High Beam'])} onChange={light('head')} />
          <Lever label="Taillight" value={L.tail} options={onOff} onChange={light('tail')} />
          <Lever label="Under Glow" value={L.glow} options={list(['OFF', 'Violet', 'Amber'])} onChange={light('glow')} />
          <Lever label="Kualitas" value={s.ultra} options={[[false, 'Hemat'], [true, 'Ultra']]} onChange={v => set('ultra', v)} />
        </div>
      )}
    </section>
  )
}
