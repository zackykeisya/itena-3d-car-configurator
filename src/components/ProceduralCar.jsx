import { memo, useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { carbonMap, carbonBump } from '../utils/textures.js'

const V = (x, y, z) => new THREE.Vector3(x, y, z)
// stasiun: [x, atas, setengahLebar, bawah] dihaluskan dengan Catmull-Rom
function profile(st) {
  const a = new THREE.CatmullRomCurve3(st.map(s => V(s[0], s[1], s[2])), false, 'centripetal').getPoints(240)
  const b = new THREE.CatmullRomCurve3(st.map(s => V(s[0], s[3], 0)), false, 'centripetal').getPoints(240)
  const look = (p, x, k) => { let i = 1; while (i < p.length - 1 && p[i].x < x) i++; const t = THREE.MathUtils.clamp((x - p[i - 1].x) / (p[i].x - p[i - 1].x || 1), 0, 1); return THREE.MathUtils.lerp(p[i - 1][k], p[i][k], t) }
  return x => ({ top: look(a, x, 'y'), w: look(a, x, 'z'), bot: look(b, x, 'y') })
}
const body = profile([[-2.25, .92, .74, .42], [-2.1, .99, .84, .32], [-1.5, .98, .9, .25], [-.7, .93, .85, .23], [0, .92, .84, .23], [.8, .93, .86, .23], [1.35, .9, .9, .25], [1.95, .74, .84, .26], [2.25, .62, .68, .32]])
const cabin = profile([[-1.65, .97, .66, .84], [-1.1, 1.18, .68, .84], [-.4, 1.35, .7, .84], [.15, 1.3, .71, .84], [.6, 1.1, .73, .84], [1, .9, .74, .84]])
const arch = x => Math.max(...[-1.3, 1.3].map(c => Math.abs(x - c) < .45 ? .36 + Math.sqrt(.2025 - (x - c) ** 2) : 0))
const flare = x => .07 * (Math.exp(-(((x - 1.3) / .4) ** 2)) + Math.exp(-(((x + 1.3) / .4) ** 2)))
const sideW = x => body(x).w + flare(x)

function loft(x0, x1, section, nx = 150, nr = 48) {
  const pos = [], idx = []
  for (let i = 0; i <= nx; i++) {
    const x = x0 + (x1 - x0) * i / nx, { top, bot, w, tumble } = section(x)
    for (let j = 0; j < nr; j++) {
      const a = j / nr * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), e = s > 0 ? .5 : .28
      const u = Math.sign(s) * Math.abs(s) ** e
      pos.push(x, (top + bot) / 2 + u * (top - bot) / 2, w * Math.sign(c) * Math.abs(c) ** .3 * (1 - tumble * Math.max(0, u) ** 2))
    }
  }
  for (let i = 0; i < nx; i++) for (let j = 0; j < nr; j++) {
    const a = i * nr + j, b = a + nr, c = i * nr + (j + 1) % nr, d = c + nr
    idx.push(a, b, c, b, d, c)
  }
  // tutup depan & belakang dengan vertex terpisah agar normalnya tajam
  for (const [ring, front] of [[0, false], [nx, true]]) {
    const start = pos.length / 3
    let cy = 0
    for (let j = 0; j < nr; j++) { const k = (ring * nr + j) * 3; pos.push(pos[k], pos[k + 1], pos[k + 2]); cy += pos[k + 1] / nr }
    pos.push(pos[ring * nr * 3], cy, 0)
    for (let j = 0; j < nr; j++) { const p = start + j, q = start + (j + 1) % nr; idx.push(...(front ? [start + nr, q, p] : [start + nr, p, q])) }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals()
  return g
}
const tube = (pts, r) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, r, 8)
const wing = new THREE.Shape().moveTo(.19, 0).quadraticCurveTo(.02, .07, -.19, .035).quadraticCurveTo(0, -.015, .19, 0)
const duck = new THREE.Shape().moveTo(-1.8, .95).quadraticCurveTo(-2.05, 1, -2.32, 1.14).lineTo(-2.2, .95).lineTo(-1.8, .95)

const Carbon = () => <meshPhysicalMaterial map={carbonMap} bumpMap={carbonBump} bumpScale={.4} roughness={.4} metalness={.4} clearcoat={1} />
const Dark = () => <meshStandardMaterial color="#08080a" roughness={.45} metalness={.5} />
const Glow = ({ c, i }) => <meshStandardMaterial color="#15151a" emissive={c} emissiveIntensity={i} toneMapped={false} />
const Box = ({ s, children, ...p }) => <mesh {...p}><boxGeometry args={s} />{children}</mesh>

function ProceduralCar({ paint, wing: spoiler, kit, head, tail }) {
  const geo = useMemo(() => {
    const g = {
      body: loft(-2.25, 2.25, x => { const p = body(x); return { ...p, bot: Math.max(p.bot, arch(x)), w: sideW(x), tumble: .13 } }),
      glass: loft(-1.65, 1, x => ({ ...cabin(x), tumble: .3 }), 70),
      roof: loft(-.85, .2, x => { const p = cabin(x), t = Math.sin((x + .85) / 1.05 * Math.PI); return { top: p.top + .014, bot: p.top - .07, w: p.w * (.66 + .12 * t), tumble: .1 } }, 30),
    }
    for (const z of [-1, 1]) {
      g['rail' + z] = tube([-1.55, -1.1, -.6, -.1, .4, .95].map(x => { const p = cabin(x); return V(x, p.top - .045, z * p.w * .76) }), .022)
      for (const c of [-1.3, 1.3]) g[`lip${c}${z}`] = tube(Array.from({ length: 13 }, (_, i) => { const a = i / 12 * Math.PI, x = c + Math.cos(a) * .46; return V(x, .36 + Math.sin(a) * .46, z * (sideW(x) - .008)) }), .026)
    }
    return g
  }, [])
  const paintMat = useMemo(() => new THREE.MeshPhysicalMaterial({ metalness: .65, roughness: .22, clearcoat: 1, clearcoatRoughness: .05 }), [])
  paintMat.color.set(paint)
  useEffect(() => () => { Object.values(geo).forEach(g => g.dispose()); paintMat.dispose() }, [geo, paintMat])
  const drl = head === 'OFF' ? 0 : head === 'DRL' ? 3 : 5
  return (
    <group>
      <mesh geometry={geo.body} material={paintMat} />
      <mesh geometry={geo.glass}><meshPhysicalMaterial color="#070a14" metalness={.7} roughness={.05} clearcoat={1} /></mesh>
      <mesh geometry={geo.roof} material={paintMat} />
      {[-1.3, 1.3].map(x => <mesh key={x} position={[x, .36, 0]} rotation-x={Math.PI / 2}><cylinderGeometry args={[.445, .445, 1.66, 32, 1, true, Math.PI / 2, Math.PI]} /><meshBasicMaterial color="#050507" side={THREE.DoubleSide} /></mesh>)}
      <Box position={[0, .4, 0]} s={[1.7, .3, 1.4]}><Dark /></Box>
      {[-1, 1].map(z => (
        <group key={z}>
          <mesh geometry={geo['rail' + z]} material={paintMat} />
          {[-1.3, 1.3].map(c => <mesh key={c} geometry={geo[`lip${c}${z}`]} material={paintMat} />)}
          <Box position={[-.6, .56, z * (sideW(-.6) - .006)]} rotation-z={-.45} s={[.34, .1, .02]}><Dark /></Box>
          <Box position={[.66, 1, z * .88]} s={[.14, .09, .22]} material={paintMat} />
          <Box position={[.68, .94, z * .78]} s={[.05, .035, .16]}><Dark /></Box>
          <Box position={[2.25, .535, z * .4]} s={[.02, .075, .3]}><Dark /></Box>
          <Box position={[2.262, .562, z * .4]} s={[.012, .016, .28]}><Glow c="#dbe7ff" i={drl} /></Box>
          {[.33, .47].map(o => <mesh key={o} position={[2.258, .522, z * o]}><sphereGeometry args={[.027, 12, 12]} /><Glow c="#cfe0ff" i={head === 'High Beam' ? 7 : 0} /></mesh>)}
          <Box position={[-2.258, .78, z * .42]} s={[.02, .06, .46]}><Glow c="#ff1430" i={tail ? 3.5 : 0} /></Box>
          {[.38, .54].map(o => <mesh key={o} position={[-2.25, .44, z * o]} rotation-z={Math.PI / 2}><cylinderGeometry args={[.055, .055, .1, 20, 1, true]} /><meshStandardMaterial color="#bbb" metalness={1} roughness={.2} side={THREE.DoubleSide} /></mesh>)}
          {kit && <Box position={[0, .23, z * .84]} s={[1.66, .06, .13]}><Carbon /></Box>}
        </group>
      ))}
      <Box position={[2.25, .4, 0]} s={[.02, .1, .8]}><Dark /></Box>
      {kit && <Box position={[2.15, .27, 0]} s={[.32, .035, 1.5]}><Carbon /></Box>}
      {spoiler === 'Stock' && <Box position={[-2.08, 1, 0]} s={[.15, .035, 1.25]} material={paintMat} />}
      {spoiler === 'Ducktail' && <mesh position-z={-.68} material={paintMat}><extrudeGeometry args={[duck, { depth: 1.36, bevelSize: .01, bevelThickness: .02 }]} /></mesh>}
      {spoiler === 'GT Wing' && (
        <group position={[-1.95, 1.3, 0]}>
          <mesh position-z={-.85}><extrudeGeometry args={[wing, { depth: 1.7, bevelEnabled: false }]} /><Carbon /></mesh>
          {[-.85, .85].map(z => <Box key={z} position={[0, .01, z]} s={[.42, .2, .025]}><Carbon /></Box>)}
          {[-.5, .5].map(z => <Box key={z} position={[.03, -.16, z]} rotation-z={-.15} s={[.08, .34, .03]}><Dark /></Box>)}
        </group>
      )}
    </group>
  )
}
export default memo(ProceduralCar)
