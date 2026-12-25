import { memo } from 'react'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import * as THREE from 'three'
import { brushed, tread } from '../utils/textures.js'

const tireProfile = [[.255, -.13], [.31, -.15], [.345, -.135], [.36, -.1], [.36, .1], [.345, .135], [.31, .15], [.255, .13]].map(p => new THREE.Vector2(...p))
const drilled = (() => {
  const s = new THREE.Shape().absarc(0, 0, .21, 0, Math.PI * 2)
  for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2, r = i % 2 ? .17 : .13; s.holes.push(new THREE.Path().absarc(Math.cos(a) * r, Math.sin(a) * r, .012, 0, Math.PI * 2, true)) }
  return s
})()
const caliper = new THREE.Shape().absarc(0, 0, .235, -.7, .7).absarc(0, 0, .14, .7, -.7, true)

const cache = {}
const once = (k, f) => (cache[k] ??= f())
const metalFor = c => once(c, () => new THREE.MeshStandardMaterial({ color: c, metalness: .9, roughness: c === '#17171a' ? 1 : .5, roughnessMap: brushed }))
// semua jari-jari digabung jadi satu geometry (1 draw call per roda)
const spokesFor = style => once(style, () => {
  const mesh = style === 'Mesh Racing', dish = style === '5-Spoke Deep Dish', n = mesh ? 10 : dish ? 5 : 16
  const list = []
  for (let i = 0; i < n; i++) for (const t of mesh ? [-.38, .38] : [0]) {
    const g = new THREE.BoxGeometry(mesh ? .018 : dish ? .065 : .022, mesh ? .21 : .2, .025)
    g.translate(0, mesh ? .1 : .085, 0).rotateZ(t).translate(0, .05, dish ? .035 : .11).rotateZ(i / n * Math.PI * 2)
    list.push(g)
  }
  return mergeGeometries(list)
})
const drilledGeo = new THREE.ExtrudeGeometry(drilled, { depth: .025, bevelEnabled: false })
const caliperGeo = new THREE.ExtrudeGeometry(caliper, { depth: .055, bevelEnabled: false })

function Wheel({ style, color }) {
  const metal = metalFor(color), dish = style === '5-Spoke Deep Dish', face = dish ? .035 : .11
  return (
    <group dispose={null}>
      <mesh rotation-x={Math.PI / 2}>
        <latheGeometry args={[tireProfile, 48]} />
        <meshStandardMaterial color="#111114" roughness={.85} bumpMap={tread} bumpScale={2} side={THREE.DoubleSide} />
      </mesh>
      <mesh rotation-x={Math.PI / 2} material={metal}><cylinderGeometry args={[.255, .255, .26, 40, 1, true]} /></mesh>
      <mesh position-z={.13} material={metal}><torusGeometry args={[.247, dish ? .022 : .015, 10, 40]} /></mesh>
      <mesh position-z={-.04} geometry={drilledGeo}><meshStandardMaterial color="#b8b8bd" metalness={.9} roughness={.6} /></mesh>
      <mesh position-z={-.02} geometry={caliperGeo}><meshStandardMaterial color="#ff9a0a" metalness={.4} roughness={.3} /></mesh>
      <mesh geometry={spokesFor(style)} material={metal} />
      <mesh position-z={face} rotation-x={Math.PI / 2} material={metal}><cylinderGeometry args={[.075, .085, .05, 24]} /></mesh>
      <mesh position-z={face + .035}><torusGeometry args={[.048, .011, 8, 5]} /><meshStandardMaterial color="#ddd" metalness={1} roughness={.2} /></mesh>
    </group>
  )
}
export default memo(Wheel)
