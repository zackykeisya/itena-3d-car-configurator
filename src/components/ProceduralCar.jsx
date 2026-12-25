import { useMemo } from 'react'
import * as THREE from 'three'
import { carbonMap, carbonBump } from '../utils/textures.js'

// Ekstrusi profil samping, lalu lebar dipahat per-vertex lewat taper(x, y)
function sculpt(shape, depth, bevel, taper = () => 1) {
  const g = new THREE.ExtrudeGeometry(shape, { depth, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 6, curveSegments: 32 })
  g.translate(0, 0, -depth / 2)
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) * taper(p.getX(i), p.getY(i)))
  g.computeVertexNormals()
  return g
}
function bodyShape() {
  const s = new THREE.Shape()
  s.moveTo(-2.2, .36); s.lineTo(-1.78, .27)
  s.absarc(-1.3, .36, .45, Math.PI, 0, true)
  s.lineTo(-.85, .23); s.lineTo(.85, .23); s.lineTo(.85, .36)
  s.absarc(1.3, .36, .45, Math.PI, 0, true)
  s.lineTo(1.8, .25); s.lineTo(2.17, .27)
  s.quadraticCurveTo(2.27, .42, 2.19, .57)
  s.bezierCurveTo(2, .76, 1.5, .93, .75, .93)
  s.lineTo(-1.5, .94); s.lineTo(-2.17, .97)
  s.quadraticCurveTo(-2.27, .7, -2.2, .36)
  return s
}
const glassShape = () => {
  const s = new THREE.Shape()
  s.moveTo(.9, .9); s.bezierCurveTo(.45, 1.15, .2, 1.32, -.25, 1.33)
  s.bezierCurveTo(-.7, 1.34, -1.1, 1.14, -1.6, .92)
  return s
}
const roofShape = () => {
  const s = new THREE.Shape()
  s.moveTo(.1, 1.27); s.quadraticCurveTo(-.3, 1.385, -.8, 1.27); s.quadraticCurveTo(-.3, 1.33, .1, 1.27)
  return s
}
const flare = new THREE.Shape().absarc(0, 0, .52, 0, Math.PI).absarc(0, 0, .44, Math.PI, 0, true)
const intake = new THREE.Shape().moveTo(-.75, .45).lineTo(-.45, .72).quadraticCurveTo(-.55, .5, -.3, .42).lineTo(-.75, .45)
const duck = new THREE.Shape().moveTo(-1.8, .93).quadraticCurveTo(-2.05, .98, -2.3, 1.12).lineTo(-2.18, .93).lineTo(-1.8, .93)
const foil = new THREE.Shape().moveTo(.19, 0).quadraticCurveTo(.02, .07, -.19, .035).quadraticCurveTo(0, -.015, .19, 0)

const Carbon = () => <meshPhysicalMaterial map={carbonMap} bumpMap={carbonBump} roughnessMap={carbonBump} bumpScale={.4} roughness={.5} metalness={.4} clearcoat={1} />
const Glow = ({ c, i = 4 }) => <meshStandardMaterial color="#000" emissive={c} emissiveIntensity={i} toneMapped={false} />
const Dark = () => <meshStandardMaterial color="#08080a" roughness={.45} metalness={.5} />
const Box = ({ s, children, ...p }) => <mesh {...p} castShadow><boxGeometry args={s} />{children}</mesh>

export default function ProceduralCar({ paint, wing, kit }) {
  const geo = useMemo(() => ({
    body: sculpt(bodyShape(), 1.6, .12, x => 1 - .2 * Math.max(0, Math.abs(x) - 1.4)),
    glass: sculpt(glassShape(), 1.4, .05, (x, y) => 1 - (y - .9) * .5),
    roof: sculpt(roofShape(), 1.16, .02, (x, y) => 1 - (y - 1.27) * .5),
  }), [])
  const paintMat = useMemo(() => new THREE.MeshPhysicalMaterial({ metalness: .85, roughness: .18, clearcoat: 1, clearcoatRoughness: .05 }), [])
  paintMat.color.set(paint)
  return (
    <group>
      <mesh geometry={geo.body} material={paintMat} castShadow />
      <mesh geometry={geo.glass}><meshPhysicalMaterial color="#0a0c18" metalness={.6} roughness={.04} clearcoat={1} /></mesh>
      <mesh geometry={geo.roof} material={paintMat} />
      <Box position={[0, .5, 0]} s={[3.4, .36, 1.1]}><Dark /></Box>
      {[-1, 1].map(z => (
        <group key={z}>
          {[-1.3, 1.3].map(x => <mesh key={x} position={[x, .36, z * .9 - .05]} material={paintMat}><extrudeGeometry args={[flare, { depth: .1, bevelSize: .015, bevelThickness: .02, curveSegments: 32 }]} /></mesh>)}
          <mesh position-z={z * .922 - .005}><extrudeGeometry args={[intake, { depth: .01, bevelEnabled: false }]} /><Dark /></mesh>
          <Box position={[.62, 1.01, z * .91]} s={[.14, .1, .24]} material={paintMat} />
          <Box position={[.65, .95, z * .79]} s={[.05, .04, .2]}><Dark /></Box>
          {/* lampu depan: housing, DRL, lensa projector */}
          <group position={[2.13, .59, z * .52]} rotation-y={z * .2}>
            <Box s={[.14, .11, .36]}><Dark /></Box>
            <Box position={[.076, .04, 0]} s={[.012, .018, .33]}><Glow c="#d9e6ff" /></Box>
            {[-.08, .08].map(o => <mesh key={o} position={[.07, -.015, o]}><sphereGeometry args={[.032, 16, 16]} /><Glow c="#bcd4ff" i={1.6} /></mesh>)}
          </group>
          <Box position={[-2.23, .8, z * .45]} s={[.04, .07, .5]}><Glow c="#ff1430" i={3} /></Box>
          {[.4, .56].map(o => <mesh key={o} position={[-2.2, .36, z * o]} rotation-z={Math.PI / 2}><cylinderGeometry args={[.065, .065, .16, 24, 1, true]} /><meshStandardMaterial color="#aaa" metalness={1} roughness={.2} side={THREE.DoubleSide} /></mesh>)}
          {kit && <Box position={[0, .22, z * .9]} s={[1.68, .07, .14]}><Carbon /></Box>}
        </group>
      ))}
      <Box position={[2.22, .4, 0]} s={[.04, .13, .9]}><Dark /></Box>
      {kit && <Box position={[2.16, .24, 0]} s={[.32, .04, 1.55]}><Carbon /></Box>}
      {wing === 'Stock' && <Box position={[-2.08, .98, 0]} s={[.16, .04, 1.3]} material={paintMat} />}
      {wing === 'Ducktail' && <mesh position-z={-.68} material={paintMat}><extrudeGeometry args={[duck, { depth: 1.36, bevelSize: .01, bevelThickness: .02 }]} /></mesh>}
      {wing === 'GT Wing' && (
        <group position={[-1.95, 1.3, 0]}>
          <mesh position-z={-.85}><extrudeGeometry args={[foil, { depth: 1.7, bevelEnabled: false }]} /><Carbon /></mesh>
          {[-.85, .85].map(z => <Box key={z} position={[0, .01, z]} s={[.42, .2, .025]}><Carbon /></Box>)}
          {[-.5, .5].map(z => <Box key={z} position={[.03, -.17, z]} rotation-z={-.15} s={[.08, .36, .03]}><Dark /></Box>)}
        </group>
      )}
    </group>
  )
}
