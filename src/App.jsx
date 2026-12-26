import { useCallback, useEffect, useRef, useState } from 'react'
import { Canvas, useThree } from '@react-three/fiber'
import { OrbitControls, useProgress } from '@react-three/drei'
import { EffectComposer, Bloom, Vignette, ToneMapping } from '@react-three/postprocessing'
import { ToneMappingMode } from 'postprocessing'
import Garage from './components/Garage.jsx'
import CarModel from './components/CarModel.jsx'
import Wheel from './components/Wheel.jsx'
import FitmentOverlay from './components/FitmentOverlay.jsx'
import CameraRig from './components/CameraRig.jsx'
import Landing from './components/Landing.jsx'
import LightPanel from './components/LightPanel.jsx'
import UI from './components/UI.jsx'
import { CARS, PAINTS, FINISHES, fits } from './data/cars.js'

const FITMENT = { ride: -20, offset: 5, camber: 1.5 } // selalu "Cocok" di landing
const START = { car: 'supra', paint: 'Gunmetal Purple', finish: 'Gunmetal', rim: 'Multi-Spoke', wing: 'GT Wing', kit: true, ...FITMENT, cad: true, spin: false, ultra: false, hideWheels: true, lights: { shop: true, head: 'DRL', tail: true, glow: 'OFF' }, tab: 'Part', doors: { left: false, right: false }, interior: { seat: 'Black Alcantara', steering: 'OEM Sport 3-Spoke', trim: 'Gloss Carbon Fiber', ambient: 'Violet' } }

// frameloop "demand": minta beberapa frame setiap kali state berubah
function Redraw({ state }) {
  const invalidate = useThree(s => s.invalidate)
  useEffect(() => { invalidate(); const t = setTimeout(invalidate, 120); return () => clearTimeout(t) }, [state, invalidate])
  return null
}

function Loading({ failed }) {
  const { progress } = useProgress()
  return (
    <div role="status" className="pointer-events-none fixed left-1/2 top-1/2 z-30 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-2xl border border-white/15 bg-black/60 px-6 py-4 text-sm text-white backdrop-blur-xl sm:left-2/3">
      {failed ? 'Model 3D gagal dimuat. Periksa file di public/models lalu muat ulang.' : `Memuat model 3D… ${Math.round(progress)}%`}
    </div>
  )
}

export default function App() {
  const [s, setS] = useState(START)
  const [demo, setDemo] = useState(false)
  const [glb, setGlb] = useState(false)
  const [failed, setFailed] = useState(null)
  const controls = useRef()
  const set = useCallback((k, v) => { setS(p => ({ ...p, [k]: v, ...(k === 'car' && { doors: START.doors }) })); if (k === 'car') { setInside(false); setFailed(null) } }, [])
  const [inside, setInside] = useState(false)
  const back = () => { setS(p => ({ ...p, ...FITMENT, cad: true, spin: false, tab: 'Part', doors: START.doors })); setInside(false); setDemo(false) }
  const enter = () => { setInside(true); setS(p => ({ ...p, tab: 'Interior', spin: false })) }
  const open = s.doors.left || s.doors.right
  const car = CARS[s.car]
  const ready = glb?.id === s.car
  const k = glb ? glb.r * glb.len / .36 : 1
  const h = glb ? (glb.axle[1] - glb.axle[0]) * glb.len / 2 : car.wb / 2
  const shift = glb ? (glb.axle[1] + glb.axle[0]) * glb.len / 2 : 0
  const track = (glb ? glb.half * .8 : .83) + s.offset / 500
  return (
    <main className="relative h-full w-full">
      <Canvas dpr={[1, 1.5]} gl={{ antialias: true, powerPreference: 'high-performance' }} frameloop={demo && s.spin && !inside ? 'always' : 'demand'} camera={{ position: [6, 2.2, 6.5], fov: 38, near: .05 }}>
        <Garage lights={s.lights} ultra={s.ultra} shadowKey={`${s.car}-${s.kit}-${s.wing}-${!!glb}`} />
        <CarModel id={s.car} onError={setFailed} inside={inside} ride={s.ride} paint={PAINTS[s.paint]} onGlb={setGlb} doors={s.doors} interior={s.interior} lit={open || inside} wing={s.wing} kit={s.kit} head={s.lights.head} tail={s.lights.tail} />
        {ready && <group position-x={shift} scale={k}>
        {!(glb && s.hideWheels) && [-1, 1].map(end => [-1, 1].map(side => (
          <group key={`${end}${side}`} position={[end * h / k, .36, side * track / k]} rotation-x={-side * s.camber * Math.PI / 180}>
            <group rotation-y={side < 0 ? Math.PI : 0}><Wheel style={s.rim} color={FINISHES[s.finish]} /></group>
          </group>
        )))}
        {s.cad && !inside && <FitmentOverlay car={car} s={s} ok={fits(car, s)} h={h / k} track={track / k} />}
        </group>}
        <OrbitControls ref={controls} makeDefault enableDamping enablePan={false} target={[0, .7, 0]} autoRotate={demo && s.spin && !inside} autoRotateSpeed={.6} />
        <CameraRig glb={glb} demo={demo} inside={inside} controls={controls} scaleX={car.wb / 2.6} lift={s.ride / 800} />
        <Redraw state={s} />
        {s.ultra && (
          <EffectComposer multisampling={0}>
            <Bloom luminanceThreshold={1} intensity={.45} mipmapBlur />
            <Vignette offset={.25} darkness={.65} />
            <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
          </EffectComposer>
        )}
      </Canvas>
      {!ready && <Loading failed={failed === s.car} />}
      {demo ? <><UI s={s} set={set} back={back} glb={glb} />
        {(inside || open) && <button onClick={inside ? () => setInside(false) : enter} className="absolute left-1/2 top-16 z-20 -translate-x-1/2 whitespace-nowrap rounded-full border border-white/30 bg-white/10 px-5 py-2.5 text-sm font-bold text-white shadow-xl backdrop-blur-xl sm:top-5">{inside ? 'Keluar ke Eksterior' : 'Lihat Interior'}</button>}<LightPanel key={String(inside)} compact={inside} s={s} set={set} /></> : <Landing start={() => setDemo(true)} />}
    </main>
  )
}
