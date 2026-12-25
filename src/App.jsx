import { useCallback, useEffect, useRef, useState } from 'react'
import { Canvas, useThree } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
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
const START = { car: 'supra', paint: 'Gunmetal Purple', finish: 'Gunmetal', rim: 'Multi-Spoke', wing: 'GT Wing', kit: true, ...FITMENT, cad: true, spin: false, ultra: false, lights: { shop: true, head: 'DRL', tail: true, glow: 'OFF' }, tab: 'Part', doors: { left: false, right: false }, interior: { seat: 'Black Alcantara', steering: 'OEM Sport 3-Spoke', trim: 'Gloss Carbon Fiber', ambient: 'Violet' } }

// frameloop "demand": minta beberapa frame setiap kali state berubah
function Redraw({ state }) {
  const invalidate = useThree(s => s.invalidate)
  useEffect(() => { invalidate(); const t = setTimeout(invalidate, 120); return () => clearTimeout(t) }, [state, invalidate])
  return null
}

export default function App() {
  const [s, setS] = useState(START)
  const [demo, setDemo] = useState(false)
  const [glb, setGlb] = useState(false)
  const controls = useRef()
  const set = useCallback((k, v) => setS(p => ({ ...p, [k]: v })), [])
  const [inside, setInside] = useState(false)
  const back = () => { setS(p => ({ ...p, ...FITMENT, cad: true, spin: false, tab: 'Part', doors: START.doors })); setInside(false); setDemo(false) }
  const enter = () => { setInside(true); setS(p => ({ ...p, tab: 'Interior', spin: false })) }
  const open = s.doors.left || s.doors.right
  const car = CARS[s.car], track = .83 + s.offset / 500
  return (
    <main className="relative h-full w-full">
      <Canvas dpr={[1, 1.5]} gl={{ antialias: true, powerPreference: 'high-performance' }} frameloop={demo && s.spin && !inside ? 'always' : 'demand'} camera={{ position: [6, 2.2, 6.5], fov: 38, near: .05 }}>
        <Garage lights={s.lights} ultra={s.ultra} shadowKey={`${s.car}-${s.kit}-${s.wing}-${glb}`} />
        <group scale-x={glb ? 1 : car.wb / 2.6} position-y={s.ride / 800}>
          <CarModel id={s.car} onGlb={setGlb} doors={s.doors} interior={s.interior} lit={open || inside} paint={PAINTS[s.paint]} wing={s.wing} kit={s.kit} head={s.lights.head} tail={s.lights.tail} />
        </group>
        {!glb && [-1, 1].map(end => [-1, 1].map(side => (
          <group key={`${end}${side}`} position={[end * car.wb / 2, .36, side * track]} rotation-x={-side * s.camber * Math.PI / 180}>
            <group rotation-y={side < 0 ? Math.PI : 0}><Wheel style={s.rim} color={FINISHES[s.finish]} /></group>
          </group>
        )))}
        {s.cad && !inside && <FitmentOverlay car={car} s={s} ok={fits(car, s)} track={track} />}
        <OrbitControls ref={controls} makeDefault enableDamping enablePan={false} target={[0, .7, 0]} autoRotate={demo && s.spin && !inside} autoRotateSpeed={.6} />
        <CameraRig demo={demo} inside={inside} controls={controls} scaleX={car.wb / 2.6} lift={s.ride / 800} />
        <Redraw state={s} />
        {s.ultra && (
          <EffectComposer multisampling={0}>
            <Bloom luminanceThreshold={1} intensity={.45} mipmapBlur />
            <Vignette offset={.25} darkness={.65} />
            <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
          </EffectComposer>
        )}
      </Canvas>
      {demo ? <><UI s={s} set={set} back={back} glb={glb} />
        {(inside || (open && !glb)) && <button onClick={inside ? () => setInside(false) : enter} className="absolute left-1/2 top-16 z-20 -translate-x-1/2 whitespace-nowrap rounded-full border border-white/30 bg-white/10 px-5 py-2.5 text-sm font-bold text-white shadow-xl backdrop-blur-xl sm:top-5">{inside ? 'Keluar ke Eksterior' : 'Lihat Interior'}</button>}<LightPanel key={String(inside)} compact={inside} s={s} set={set} /></> : <Landing start={() => setDemo(true)} />}
    </main>
  )
}
