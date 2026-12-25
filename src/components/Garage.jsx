import { useMemo } from 'react'
import * as THREE from 'three'
import { ContactShadows, Environment, Lightformer, MeshReflectorMaterial } from '@react-three/drei'
import { concrete } from '../utils/textures.js'

const Box = ({ s, c, ...p }) => <mesh {...p}><boxGeometry args={s} /><meshStandardMaterial color={c} metalness={.6} roughness={.55} /></mesh>
const Neon = ({ s, c, on, ...p }) => <mesh {...p}><boxGeometry args={s} /><meshStandardMaterial color="#000" emissive={c} emissiveIntensity={on ? 3.5 : 0} toneMapped={false} /></mesh>

function Wall({ on }) {
  return (
    <group>
      <Box position={[0, 3, -.15]} s={[18, 6, .2]} c="#17141f" />
      {Array.from({ length: 19 }, (_, i) => <Box key={i} position={[i - 9, 3, 0]} s={[.12, 6, .1]} c="#282433" />)}
      {[-4.5, 4.5].map(x => (
        <group key={x}>
          <Neon on={on} position={[x, 2.6, .12]} s={[.18, .45, .08]} c="#ff8a1f" />
          <pointLight position={[x, 2.6, .6]} color="#ff8a1f" intensity={on ? 9 : 0} distance={7} />
        </group>
      ))}
      {[-2.4, -1.2, 2.6].map(x => (
        <group key={x} position={[x, .65, .4]}>
          <Box s={[1.1, 1.3, .6]} c="#201a2b" />
          {[-.35, 0, .35].map(y => <Box key={y} position={[0, y, .31]} s={[.9, .04, .03]} c="#8b8698" />)}
        </group>
      ))}
    </group>
  )
}

const GLOW = { Violet: '#8b3dff', Amber: '#ff8a1f' }

export default function Garage({ lights, ultra, shadowKey }) {
  const { shop, glow, head } = lights
  const beam = useMemo(() => { const o = new THREE.Object3D(); o.position.set(7, 0, 0); return o }, [])
  return (
    <>
      <color attach="background" args={['#0d0a14']} />
      <fog attach="fog" args={['#0d0a14', 12, 28]} />
      <ambientLight intensity={shop ? .3 : .08} />
      <spotLight position={[3, 6, 4]} intensity={shop ? 60 : 8} angle={.6} penumbra={1} />
      <pointLight position={[-4, 3, 2]} color="#8b5cf6" intensity={shop ? 25 : 0} />
      <primitive object={beam} />
      <spotLight position={[2.3, .6, 0]} target={beam} color="#dbe7ff" angle={.6} penumbra={.6} intensity={head === 'High Beam' ? 60 : 0} />
      <pointLight position={[0, .12, 0]} color={GLOW[glow] || '#000'} intensity={GLOW[glow] ? 6 : 0} distance={3.5} />
      {GLOW[glow] && [-.7, .7].map(z => <Neon on key={z} position={[0, .2, z]} s={[1.7, .02, .03]} c={GLOW[glow]} />)}
      <group position-z={-6}><Wall on={shop} /></group>
      <group position-x={-8} rotation-y={Math.PI / 2}><Wall on={shop} /></group>
      {[-4, -2, 0].map(z => <Neon on={shop} key={z} position={[0, 4.3, z]} s={[7, .06, .06]} c="#8b3dff" />)}
      <mesh rotation-x={-Math.PI / 2} position-y={-.005}>
        <planeGeometry args={[40, 40]} />
        {ultra
          ? <MeshReflectorMaterial key="ultra" map={concrete} color="#6d6878" resolution={512} blur={[200, 60]} mixBlur={1} mixStrength={5} mirror={.6} roughness={.75} metalness={.4} />
          : <meshStandardMaterial key="eco" map={concrete} color="#5d586a" roughness={.4} metalness={.45} />}
      </mesh>
      <ContactShadows key={shadowKey} frames={1} position={[0, .004, 0]} opacity={.85} scale={8} blur={2} far={1.5} resolution={256} />
      <directionalLight position={[4, 3, 6]} intensity={shop ? 1.4 : .5} color="#e6deff" />
<Environment key={`${shop}-${glow}`} resolution={256} frames={1}>
        <Lightformer position={[3, 2.5, 6]} scale={[7, 2, 1]} color="#cfc4ff" intensity={shop ? 1.6 : .5} target={[0, .5, 0]} />
        {[-2, 0, 2].map(z => <Lightformer key={z} position={[0, 4, z]} rotation-x={Math.PI / 2} scale={[8, .35, 1]} color={shop ? '#9d5cff' : '#1a1530'} intensity={shop ? 5 : 1} />)}
        <Lightformer position={[0, 5, 0]} rotation-x={Math.PI / 2} scale={[4, 1, 1]} intensity={shop ? 2 : .4} />
        <Lightformer position={[0, 1.5, 5]} rotation-y={Math.PI} scale={[8, .25, 1]} color="#ffd2a1" intensity={shop ? 3 : .4} />
        {shop && <Lightformer position={[-6, 1.5, 0]} rotation-y={Math.PI / 2} scale={[5, .7, 1]} color="#ff8a1f" intensity={4} />}
        {shop && <Lightformer position={[6, 2, -1]} rotation-y={-Math.PI / 2} scale={[5, .5, 1]} color="#ff9d3c" intensity={3} />}
        {GLOW[glow] && <Lightformer position={[0, -1, 2]} rotation-x={-Math.PI / 2} scale={[5, 1, 1]} color={GLOW[glow]} intensity={2} />}
      </Environment>
    </>
  )
}
