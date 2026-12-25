import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { SAFE } from './Garage.jsx'

const HERO = new THREE.Vector3(4.9, 1.7, 5.3), DEMO = new THREE.Vector3(3.9, 2.4, 6.4)
const goal = new THREE.Vector3(), look = new THREE.Vector3()

export default function CameraRig({ demo, inside, controls, scaleX, lift }) {
  const { camera, size, invalidate } = useThree()
  const moving = useRef(true), off = useRef({ x: 0, y: 0 })
  useEffect(() => {
    moving.current = true
    if (controls.current) controls.current.enabled = false
    invalidate()
  }, [demo, inside, size, scaleX, controls, invalidate])
  useFrame((_, dt) => {
    const c = controls.current
    if (!c) return invalidate()
    if (!moving.current) {
      if (!inside) { // jaga kamera tetap di dalam ruangan
        const p = camera.position
        p.x = THREE.MathUtils.clamp(p.x, -SAFE.xz, SAFE.xz); p.z = THREE.MathUtils.clamp(p.z, -SAFE.xz, SAFE.xz)
        p.y = THREE.MathUtils.clamp(p.y, SAFE.minY, SAFE.maxY)
      }
      return
    }
    const narrow = size.width < 640, portrait = size.width < size.height, o = off.current
    const x = inside ? 0 : narrow ? 0 : size.width * (demo ? .03 : -.23)
    const y = inside ? (narrow ? size.height * .15 : 0) : narrow ? size.height * (demo ? .12 : -.2) : 0
    if (inside) { goal.set(-.46 * scaleX, 1.16 + lift, .2); look.set(.3 * scaleX, .82 + lift, .14) }
    else { goal.copy(demo ? DEMO : HERO); look.set(0, .7, 0) }
    const k = matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 1 - Math.exp(-Math.min(dt, .033) * 5)
    camera.position.lerp(goal, k); c.target.lerp(look, k); o.x += (x - o.x) * k; o.y += (y - o.y) * k
    const fov = inside ? 72 : portrait ? 58 : 38
    camera.fov += (fov - camera.fov) * k
    const done = camera.position.distanceTo(goal) < .005
    if (done) { camera.position.copy(goal); c.target.copy(look); o.x = x; o.y = y; camera.fov = fov }
    camera.setViewOffset(size.width, size.height, o.x, o.y, size.width, size.height) // juga memperbarui proyeksi
    camera.lookAt(c.target)
    if (!done) return invalidate()
    moving.current = false
    const d = camera.position.distanceTo(look)
    Object.assign(c, inside ? { minDistance: d, maxDistance: d, minPolarAngle: .6, maxPolarAngle: 2.3, enableZoom: false }
      : { minDistance: 4.5, maxDistance: SAFE.radius, minPolarAngle: .7, maxPolarAngle: 1.5, enableZoom: true })
    c.enabled = demo; c.update()
  })
  return null
}
