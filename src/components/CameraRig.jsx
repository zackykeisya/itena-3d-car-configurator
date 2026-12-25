import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'

const HERO = new THREE.Vector3(4.9, 1.7, 5.3), DEMO = new THREE.Vector3(4.2, 2.5, 7)
const goal = new THREE.Vector3()

export default function CameraRig({ demo, controls }) {
  const { camera, size, invalidate } = useThree()
  const moving = useRef(true), off = useRef({ x: 0, y: 0 })
  useEffect(() => { moving.current = true; if (controls.current) controls.current.enabled = false; invalidate() }, [demo, size, controls, invalidate])
  useFrame((_, dt) => {
    if (!moving.current) return
    const narrow = size.width < 640, o = off.current
    const x = narrow ? 0 : size.width * (demo ? .03 : -.23)
    const y = narrow ? size.height * (demo ? .12 : -.2) : 0
    goal.copy(demo ? DEMO : HERO).multiplyScalar(size.width < size.height ? 1.55 : 1)
    const k = matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 1 - Math.exp(-Math.min(dt, .033) * 5)
    camera.position.lerp(goal, k); o.x += (x - o.x) * k; o.y += (y - o.y) * k
    const done = camera.position.distanceTo(goal) < .01
    if (done) { camera.position.copy(goal); o.x = x; o.y = y }
    camera.setViewOffset(size.width, size.height, o.x, o.y, size.width, size.height)
    camera.lookAt(0, .7, 0)
    if (done) { moving.current = false; if (controls.current) { controls.current.enabled = demo; controls.current.update() } }
    else invalidate()
  })
  return null
}
