import { useMemo } from 'react'
import * as THREE from 'three'
import { brushed, tread } from '../utils/textures.js'

const tireProfile = [[.255, -.13], [.31, -.15], [.345, -.135], [.36, -.1], [.36, .1], [.345, .135], [.31, .15], [.255, .13]].map(p => new THREE.Vector2(...p))
const drilled = (() => {
  const s = new THREE.Shape().absarc(0, 0, .21, 0, Math.PI * 2)
  for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2, r = i % 2 ? .17 : .13; s.holes.push(new THREE.Path().absarc(Math.cos(a) * r, Math.sin(a) * r, .012, 0, Math.PI * 2, true)) }
  return s
})()
const caliper = new THREE.Shape().absarc(0, 0, .235, -.7, .7).absarc(0, 0, .14, .7, -.7, true)

export default function Wheel({ style, color }) {
  const metal = useMemo(() => new THREE.MeshStandardMaterial({ metalness: .9, roughness: .5, roughnessMap: brushed }), [])
  metal.color.set(color)
  metal.roughness = color === '#17171a' ? 1 : .5
  const dish = style === '5-Spoke Deep Dish'
  const face = dish ? .035 : .11
  const spokes = style === 'Mesh Racing'
    ? Array.from({ length: 10 }, (_, i) => [-.38, .38].map(t => ({ a: i / 10 * Math.PI * 2, t, w: .018 }))).flat()
    : Array.from({ length: dish ? 5 : 16 }, (_, i) => ({ a: i / (dish ? 5 : 16) * Math.PI * 2, t: 0, w: dish ? .065 : .022 }))
  return (
    <group>
      <mesh rotation-x={Math.PI / 2} castShadow>
        <latheGeometry args={[tireProfile, 64]} />
        <meshStandardMaterial color="#111114" roughness={.85} bumpMap={tread} bumpScale={2} side={THREE.DoubleSide} />
      </mesh>
      <mesh rotation-x={Math.PI / 2} material={metal}><cylinderGeometry args={[.255, .255, .26, 48, 1, true]} /></mesh>
      <mesh position-z={.13} material={metal}><torusGeometry args={[.247, dish ? .022 : .015, 12, 48]} /></mesh>
      <mesh position-z={-.04}><extrudeGeometry args={[drilled, { depth: .025, bevelEnabled: false }]} /><meshStandardMaterial color="#b8b8bd" metalness={.9} roughness={.6} roughnessMap={brushed} /></mesh>
      <mesh position-z={-.02}><extrudeGeometry args={[caliper, { depth: .055, bevelEnabled: false }]} /><meshStandardMaterial color="#ff9a0a" metalness={.4} roughness={.3} /></mesh>
      {spokes.map((s, i) => (
        <group key={style + i} rotation-z={s.a}>
          <group position={[0, .05, face]} rotation-z={s.t}>
            <mesh position-y={s.t ? .1 : .085} material={metal}><boxGeometry args={[s.w, s.t ? .21 : .2, .025]} /></mesh>
          </group>
        </group>
      ))}
      <mesh position-z={face} rotation-x={Math.PI / 2} material={metal}><cylinderGeometry args={[.075, .085, .05, 32]} /></mesh>
      {[0, 1, 2, 3, 4].map(i => <mesh key={i} position={[Math.cos(i * 1.2566) * .048, Math.sin(i * 1.2566) * .048, face + .035]}><sphereGeometry args={[.012, 10, 10]} /><meshStandardMaterial color="#ddd" metalness={1} roughness={.2} /></mesh>)}
    </group>
  )
}
