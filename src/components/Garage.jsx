import { useMemo } from 'react'
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { ContactShadows, Environment, Lightformer, MeshReflectorMaterial } from '@react-three/drei'
import Emblem from './Emblem.jsx'
import { concrete } from '../utils/textures.js'

// Ruangan: dinding di x,z = ±10. Semua prop dinding menjorok maks 1.1 m (bidang dalam ±8.9).
// Kamera dibatasi ±8.2 / radius 8.2, jadi jarak ke prop >= 0.7 m.
export const SAFE = { xz: 8.2, radius: 8.2, minY: .35, maxY: 4 }
const Neon = ({ s, c, on, ...p }) => <mesh {...p}><boxGeometry args={s} /><meshStandardMaterial color="#000" emissive={c} emissiveIntensity={on ? 3.5 : 0} toneMapped={false} /></mesh>
const COLORS = { wall: '#1b1724', panel: '#2b2637', stripe: '#8a5a14', red: '#5c1620', steel: '#8d8a99', rubber: '#0c0c0f', lamp: '#000' }

function buildWalls() {
  const parts = Object.fromEntries(Object.keys(COLORS).map(k => [k, []]))
  // [rotationY, wallX, wallZ, isBackWall]
  const walls = [
    [0, 0, -10, true],          // back wall (-z) — keep clean for the emblem
    [Math.PI / 2, -10, 0, false],
    [-Math.PI / 2, 10, 0, false],
    [Math.PI, 0, 10, false],
  ]
  for (const [ry, wx, wz, isBack] of walls) {
    const m = new THREE.Matrix4().makeRotationY(ry).setPosition(wx, 0, wz)
    const add = (k, g, x, y, z) => parts[k].push(g.translate(x, y, z).applyMatrix4(m))
    const box = (k, x, y, z, w, h, d) => add(k, new THREE.BoxGeometry(w, h, d), x, y, z)

    // base wall + seams + accent stripe on every wall
    box('wall', 0, 3, -.1, 20, 6, .2)
    for (let x = -9; x <= 9; x += 1.5) box('panel', x, 3, .04, .09, 6, .08)
    box('stripe', 0, 1.9, .03, 20, .14, .04)

    // The back wall stays clean: no cabinets, pegboards, wrenches, cones,
    // tire stacks, lift posts, or wall lamps that would clutter the emblem.
    if (isBack) continue

    for (const x of [-6.6, 2.2]) { // lemari perkakas berlaci
      box('red', x, .75, .45, 1.7, 1.3, .7); box('steel', x, 1.43, .45, 1.78, .06, .76)
      for (let y = .3; y < 1.3; y += .22) box('steel', x, y, .81, 1.45, .035, .03)
    }
    box('panel', -2.2, 2.7, .09, 3.2, 1.5, .08) // pegboard + kunci
    for (let i = 0; i < 11; i++) {
      const x = -3.5 + i * .26, h = .45 + (i % 4) * .12
      box('steel', x, 2.7, .17, .045, h, .03)
      add('steel', new THREE.TorusGeometry(.065, .022, 6, 12, 4.8), x, 2.7 + h / 2, .17)
    }
    for (const x of [4.6, 7]) { // tiang lift
      box('stripe', x, 1.6, .55, .22, 3.2, .26)
      box('rubber', x, .8, .85, .14, .12, .5)
      box('steel', x, 1.7, .7, .08, 3, .05)
    }
    for (let i = 0; i < 4; i++) add('rubber', new THREE.TorusGeometry(.34, .14, 10, 24).rotateX(Math.PI / 2), -4.5, .14 + i * .28, .55)
    for (const x of [-.6, .2]) { // jack stand
      add('red', new THREE.ConeGeometry(.24, .4, 4), x, .2, .6)
      box('steel', x, .5, .6, .08, .28, .08)
    }
    for (const x of [-8, -4.6, .6, 8.4]) box('lamp', x, 2.8, .14, .16, .5, .1)
  }
  return Object.fromEntries(Object.entries(parts).map(([k, list]) => {
    const g = mergeGeometries(list.map(x => x.index ? x.toNonIndexed() : x))
    list.forEach(x => x.dispose())
    return [k, g]
  }))
}
let walls
function Walls({ on }) {
  walls ??= buildWalls() // digabung jadi satu draw call per warna
  return Object.entries(walls).map(([k, g]) => (
    <mesh key={k} geometry={g} dispose={null}>
      <meshStandardMaterial
        color={COLORS[k]}
        metalness={.45}
        roughness={.6}
        emissive={k === 'lamp' ? '#ff8a1f' : '#000'}
        emissiveIntensity={on ? 3 : 0}
        toneMapped={k !== 'lamp'}
      />
    </mesh>
  ))
}

const GLOW = { Violet: '#8b3dff', Amber: '#ff8a1f' }

export default function Garage({ lights, ultra, shadowKey }) {
  const { shop, glow, head } = lights
  const beam = useMemo(() => { const o = new THREE.Object3D(); o.position.set(7, 0, 0); return o }, [])
  return (
    <>
      <color attach="background" args={['#0d0a14']} />
      <fog attach="fog" args={['#0d0a14', 14, 34]} />
      <ambientLight intensity={shop ? .3 : .08} />
      <spotLight position={[3, 6, 4]} intensity={shop ? 60 : 8} angle={.6} penumbra={1} />
      <pointLight position={[-4, 3, 2]} color="#8b5cf6" intensity={shop ? 25 : 0} />
      <primitive object={beam} />
      <spotLight position={[2.3, .6, 0]} target={beam} color="#dbe7ff" angle={.6} penumbra={.6} intensity={head === 'High Beam' ? 60 : 0} />
      <pointLight position={[0, .12, 0]} color={GLOW[glow] || '#000'} intensity={GLOW[glow] ? 6 : 0} distance={3.5} />
      {GLOW[glow] && [-.7, .7].map(z => <Neon on key={z} position={[0, .2, z]} s={[1.7, .02, .03]} c={GLOW[glow]} />)}
      <Walls on={shop} />
      <Emblem />
      {/* amber wall washes moved to the side walls only (z ±9.85 is the side walls here) */}
      {[-9.85, 9.85].map(z => <pointLight key={z} position={[0, 3, z * .85]} color="#ff8a1f" intensity={shop ? 22 : 0} distance={10} />)}
      {[-4.5, -1.5, 1.5].map((z, i) => <Neon on={shop} key={z} position={[i % 2 ? 1 : -1, 4.6, z]} rotation-y={i % 2 ? -.35 : .35} s={[6, .06, .06]} c="#8b3dff" />)}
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