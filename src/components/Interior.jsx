import { memo, useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { carbonMap, brushed } from '../utils/textures.js'
import { SEATS, AMBIENT } from '../data/cars.js'

const std = o => new THREE.MeshStandardMaterial(o)
export const M = {
  dark: std({ color: '#0d0d11', roughness: .85, side: THREE.DoubleSide }),
  plastic: std({ color: '#1c1c22', roughness: .6 }),
  metal: std({ color: '#b9bcc4', metalness: .9, roughness: .35 }),
  seat: std({}), shell: std({}), accent: std({}), trim: std({}),
  glow: std({ color: '#111', toneMapped: false }),
  carbon: std({ map: carbonMap, metalness: .4, roughness: .3 }),
}
// ubah properti material di tempat; mesh tidak dibangun ulang
export function useInteriorLook({ seat, trim, ambient }) {
  useEffect(() => {
    const [c, r, a] = SEATS[seat], carbon = seat === 'Racing Carbon Shell'
    M.seat.color.set(c); M.seat.roughness = r; M.accent.color.set(a)
    M.shell.color.set(carbon ? '#ffffff' : c); M.shell.map = carbon ? carbonMap : null
    M.shell.metalness = carbon ? .4 : 0; M.shell.roughness = carbon ? .3 : r; M.shell.needsUpdate = true
    const gloss = trim === 'Gloss Carbon Fiber', alu = trim === 'Brushed Aluminum'
    M.trim.map = gloss ? carbonMap : null; M.trim.roughnessMap = alu ? brushed : null
    M.trim.color.set(gloss ? '#ffffff' : alu ? '#c4c7cd' : '#050507')
    M.trim.metalness = alu ? .9 : .35; M.trim.roughness = alu ? .55 : .12; M.trim.needsUpdate = true
    M.glow.emissive.set(AMBIENT[ambient] || '#000'); M.glow.emissiveIntensity = 2.5
  }, [seat, trim, ambient])
}
const B = ({ s, m = M.plastic, ...p }) => <mesh material={m} {...p}><boxGeometry args={s} /></mesh>

export const DoorCard = memo(({ side }) => (
  <group position-z={side * .775}>
    <B s={[1.18, .52, .035]} position={[.08, .62, 0]} m={M.dark} />
    <B s={[1.05, .15, .012]} position={[.08, .68, -side * .025]} m={M.seat} />
    <B s={[1.05, .012, .014]} position={[.08, .765, -side * .028]} m={M.accent} />
    <B s={[1.05, .012, .014]} position={[.08, .8, -side * .028]} m={M.glow} />
    <B s={[.55, .05, .09]} position={[-.02, .57, -side * .06]} m={M.seat} />
    <B s={[.13, .035, .03]} position={[.34, .68, -side * .045]} m={M.metal} />
    <mesh position={[.42, .48, -side * .025]} material={M.metal}><torusGeometry args={[.085, .008, 8, 28]} /></mesh>
    {[.025, .055].map(r => <mesh key={r} position={[.42, .48, -side * .025]} material={M.plastic}><torusGeometry args={[r, .006, 6, 24]} /></mesh>)}
  </group>
))

const Seat = memo(({ z }) => (
  <group position={[-.4, 0, z]}>
    <B s={[.46, .1, .34]} position={[0, .43, 0]} m={M.seat} />
    <group position={[-.24, .46, 0]} rotation-z={.22}>
      <B s={[.1, .5, .32]} position={[0, .25, 0]} m={M.seat} />
      <B s={[.05, .56, .42]} position={[-.07, .27, 0]} m={M.shell} />
      <B s={[.09, .12, .22]} position={[0, .59, 0]} m={M.seat} />
      {[-1, 1].map(k => <group key={k}><B s={[.16, .42, .07]} position={[.03, .24, k * .18]} m={M.shell} /><B s={[.008, .4, .012]} position={[.056, .24, k * .1]} m={M.accent} /></group>)}
    </group>
    {[-1, 1].map(k => <B key={k} s={[.46, .14, .07]} position={[0, .46, k * .19]} m={M.shell} />)}
  </group>
))

function SteeringWheel({ type }) {
  const flat = type === 'Flat-Bottom Carbon', deep = type === 'Deep-Dish Racing', d = deep ? .08 : 0
  return (
    <group position={[.25, .77, .36]} rotation-y={-Math.PI / 2}>
      <mesh key={type} position-z={d} rotation-z={flat ? -Math.PI / 4 : 0} material={flat ? M.carbon : M.seat}><torusGeometry args={[.14, deep ? .016 : .022, 12, 48, Math.PI * (flat ? 1.5 : 2)]} /></mesh>
      {flat && <B s={[.2, .035, .035]} position={[0, -.1, 0]} m={M.seat} />}
      <B s={[.035, .025, .02]} position={[0, .14, d]} m={M.accent} />
      {[0, Math.PI, -Math.PI / 2].map(a => <group key={a} rotation-z={a}><B s={[.14, .028, .015]} position={[.07, 0, d / 2]} rotation-y={-Math.atan(d / .14)} m={deep ? M.metal : M.plastic} /></group>)}
      <mesh rotation-x={Math.PI / 2} material={M.plastic}><cylinderGeometry args={[.045, .045, .04, 24]} /></mesh>
      <B s={[.05, .05, .22]} position={[0, 0, -.12]} m={M.dark} />
    </group>
  )
}

export default memo(function Interior({ steering }) {
  const cluster = useMemo(() => {
    const c = document.createElement('canvas'); c.width = 512; c.height = 192
    const g = c.getContext('2d'); g.fillStyle = '#05060c'; g.fillRect(0, 0, 512, 192)
    g.lineWidth = 10; g.font = 'bold 44px sans-serif'; g.textAlign = 'center'
    for (const [x, col, t] of [[100, '#22d3ee', '6.5'], [412, '#f59e0b', '120']]) { g.strokeStyle = col; g.beginPath(); g.arc(x, 100, 70, 2.3, 7.1); g.stroke(); g.fillStyle = '#fff'; g.fillText(t, x, 115) }
    g.fillStyle = '#a78bfa'; g.fillText('itena.', 256, 110)
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t
  }, [])
  useEffect(() => () => cluster.dispose(), [cluster])
  return (
    <group dispose={null}>
      {/* tub kabin gelap agar tidak ada lubang backface */}
      <B s={[1.78, .08, 1.62]} position={[-.1, .3, 0]} m={M.dark} />
      <B s={[.05, .62, 1.58]} position={[.78, .6, 0]} m={M.dark} />
      <B s={[.05, .62, 1.58]} position={[-.98, .6, 0]} m={M.dark} />
      {[-1, 1].map(z => <B key={z} s={[1.76, .14, .06]} position={[-.1, .34, z * .8]} m={M.dark} />)}
      <B s={[.36, .2, 1.46]} position={[.6, .76, 0]} />
      <B s={[.02, .07, 1.44]} position={[.41, .72, 0]} m={M.trim} />
      <B s={[.015, .01, 1.44]} position={[.41, .67, 0]} m={M.glow} />
      <B s={[.14, .03, .42]} position={[.42, .905, .36]} />
      <mesh position={[.405, .84, .36]} rotation-y={-Math.PI / 2}><planeGeometry args={[.34, .11]} /><meshBasicMaterial map={cluster} /></mesh>
      <mesh position={[.395, .82, 0]} rotation-y={-Math.PI / 2}><planeGeometry args={[.24, .13]} /><meshBasicMaterial map={cluster} /></mesh>
      <B s={[.95, .2, .2]} position={[0, .44, 0]} />
      <B s={[.6, .015, .18]} position={[.08, .55, 0]} m={M.trim} />
      <B s={[.02, .12, .02]} position={[.14, .61, 0]} m={M.metal} />
      <mesh position={[.14, .68, 0]} material={M.accent}><sphereGeometry args={[.032, 16, 16]} /></mesh>
      {[.26, .36, .47].map(z => <B key={z} s={[.02, .1, .055]} position={[.68, .44, z]} rotation-z={-.4} m={M.metal} />)}
      <SteeringWheel type={steering} />
      <Seat z={.36} /><Seat z={-.36} />
    </group>
  )
})
