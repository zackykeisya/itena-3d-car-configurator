import { useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import { EffectComposer, Bloom, Vignette, ToneMapping } from '@react-three/postprocessing'
import { ToneMappingMode } from 'postprocessing'
import Garage from './components/Garage.jsx'
import CarModel from './components/CarModel.jsx'
import Wheel from './components/Wheel.jsx'
import FitmentOverlay from './components/FitmentOverlay.jsx'
import UI from './components/UI.jsx'
import { CARS, PAINTS, FINISHES, fits } from './data/cars.js'

export default function App() {
  const [s, setS] = useState({ car: 'supra', paint: 'Gunmetal Purple', finish: 'Gunmetal', rim: 'Multi-Spoke', wing: 'GT Wing', kit: true, ride: -20, offset: 5, camber: 1.5, cad: true, spin: false })
  const set = (k, v) => setS(p => ({ ...p, [k]: v }))
  const car = CARS[s.car]
  const track = .83 + s.offset / 500 // diperbesar secara visual agar terlihat
  return (
    <main className="relative h-full w-full">
      <Canvas shadows dpr={[1, 1.75]} camera={{ position: [-4.6, 2.1, 6], fov: 38 }}>
        <Garage />
        <group scale-x={car.wb / 2.6} position-y={s.ride / 800}>
          <CarModel paint={PAINTS[s.paint]} wing={s.wing} kit={s.kit} />
        </group>
        {[-1, 1].map(end => [-1, 1].map(side => (
          <group key={`${end}${side}`} position={[end * car.wb / 2, .36, side * track]} rotation-x={-side * s.camber * Math.PI / 180}>
            <group rotation-y={side < 0 ? Math.PI : 0}><Wheel style={s.rim} color={FINISHES[s.finish]} /></group>
          </group>
        )))}
        {s.cad && <FitmentOverlay car={car} s={s} ok={fits(car, s)} track={track} />}
        <OrbitControls makeDefault enableDamping enablePan={false} target={[0, .7, 0]} minDistance={4.5} maxDistance={11} maxPolarAngle={1.5} autoRotate={s.spin} autoRotateSpeed={.6} />
        <EffectComposer>
          <Bloom luminanceThreshold={1} intensity={.45} mipmapBlur />
          <Vignette offset={.25} darkness={.65} />
          <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
        </EffectComposer>
      </Canvas>
      <UI s={s} set={set} />
    </main>
  )
}
