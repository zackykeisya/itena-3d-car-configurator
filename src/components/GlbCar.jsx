import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { SEATS, AMBIENT } from '../data/cars.js'

const PARTS = ['body', 'wheels', 'left', 'right']

// Normalisasi, lalu pecah segitiga menurut posisinya (GLB tidak punya node pintu) dan gabung per material
function build(scene, spec) {
  scene.updateMatrixWorld(true)
  const box = new THREE.Box3().setFromObject(scene), L = spec.len
  const N = new THREE.Matrix4().makeScale(L / (box.max.z - box.min.z), L / (box.max.z - box.min.z), L / (box.max.z - box.min.z)).multiply(new THREE.Matrix4().makeRotationY(Math.PI / 2))
  const b = box.clone().applyMatrix4(N), c = b.getCenter(new THREE.Vector3())
  N.premultiply(new THREE.Matrix4().makeTranslation(-c.x, -b.min.y, -c.z))
  const half = (b.max.z - b.min.z) / 2, [rear, front, low, top] = spec.door.map(v => v * L)
  const where = (x, y, z) => {
    if (Math.abs(z) > half * .55 && spec.axle.some(a => Math.hypot(x - a * L, y - spec.r * L) < spec.r * L * 1.01)) return 1
    if (x > rear && x < front && y > low && y < top && Math.abs(z) > half * (y > spec.belt * L ? .45 : .6)) return z < 0 ? 2 : 3
    return 0
  }
  const buckets = PARTS.map(() => new Map()), mats = new Map(), v = new THREE.Vector3()
  let meshes = 0, tris = 0
  scene.traverse(o => {
    if (!o.isMesh) return
    meshes++
    const M = N.clone().multiply(o.matrixWorld), flip = M.determinant() < 0
    const src = o.geometry, P = src.attributes.position, idx = src.index
    const g = new THREE.BufferGeometry()
    const world = new Float32Array(P.count * 3)
    for (let i = 0; i < P.count; i++) v.fromBufferAttribute(P, i).applyMatrix4(M).toArray(world, i * 3)
    const lists = [[], [], [], []], n = idx ? idx.count : P.count
    for (let i = 0; i < n; i += 3) {
      const t = [0, 1, 2].map(k => idx ? idx.getX(i + k) : i + k)
      const mid = k => (world[t[0] * 3 + k] + world[t[1] * 3 + k] + world[t[2] * 3 + k]) / 3
      if (flip) [t[1], t[2]] = [t[2], t[1]]
      lists[where(mid(0), mid(1), mid(2))].push(...t)
      tris++
    }
    g.setAttribute('position', new THREE.BufferAttribute(world, 3))
    const nm = new THREE.Matrix3().getNormalMatrix(M)
    if (!src.attributes.normal) src.computeVertexNormals()
    const nor = new Float32Array(P.count * 3), uv = new Float32Array(P.count * 2)
    for (let i = 0; i < P.count; i++) {
      v.fromBufferAttribute(src.attributes.normal, i).applyMatrix3(nm).normalize().toArray(nor, i * 3)
      if (src.attributes.uv) { uv[i * 2] = src.attributes.uv.getX(i); uv[i * 2 + 1] = src.attributes.uv.getY(i) }
    }
    if (!mats.has(o.material.uuid)) mats.set(o.material.uuid, o.material.clone())
    lists.forEach((list, k) => {
      if (!list.length) return
      const map = new Map(), index = list.map(i => map.get(i) ?? (map.set(i, map.size), map.size - 1))
      const part = new THREE.BufferGeometry()
      for (const [name, arr, size] of [['position', world, 3], ['normal', nor, 3], ['uv', uv, 2]]) {
        const out = new Float32Array(map.size * size)
        map.forEach((to, from) => { for (let d = 0; d < size; d++) out[to * size + d] = arr[from * size + d] })
        part.setAttribute(name, new THREE.BufferAttribute(out, size))
      }
      part.setIndex(index)
      const key = o.material.uuid
      if (!buckets[k].has(key)) buckets[k].set(key, [])
      buckets[k].get(key).push(part)
    })
  })
  const parts = buckets.map(bucket => [...bucket].map(([key, list]) => {
    const geometry = mergeGeometries(list); list.forEach(g => g.dispose())
    return { geometry, material: mats.get(key) }
  }))
  for (const m of mats.values()) {
    if (m.transmission > 0) { m.transmission = 0; m.transparent = true; m.opacity = .35; m.depthWrite = false } // transmission = render dua kali
    if (spec.paint.test(m.name)) { m.side = THREE.DoubleSide; m.map = null }
  }
  if (import.meta.env.DEV) console.info(`[GLB ${spec.file}] mesh: ${meshes} -> ${parts.flat().length}, segitiga: ${tris}`)
  return { parts, mats: [...mats.values()], half }
}

function Hinge({ side, open, at, children }) {
  const ref = useRef(), invalidate = useThree(s => s.invalidate)
  useEffect(() => invalidate(), [open, invalidate])
  useFrame((_, dt) => {
    const goal = open ? side * THREE.MathUtils.degToRad(52) : 0, r = ref.current.rotation
    if (r.y === goal) return
    r.y = THREE.MathUtils.damp(r.y, goal, 6, Math.min(dt, .033))
    if (Math.abs(r.y - goal) < .002) r.y = goal
    invalidate()
  })
  return <group ref={ref} position={at}><group position={[-at[0], 0, -at[2]]}>{children}</group></group>
}

export default function GlbCar({ spec, onGlb, doors, interior, paint, tail, ride, lit }) {
  const { scene } = useGLTF(spec.url, false, false)
  const invalidate = useThree(s => s.invalidate)
  const car = useMemo(() => build(scene, spec), [scene, spec])
  useEffect(() => () => { car.parts.flat().forEach(p => p.geometry.dispose()); car.mats.forEach(m => m.dispose()) }, [car])
  useEffect(() => { onGlb({ ...spec, half: car.half }); invalidate(); return () => onGlb(false) }, [car, spec, onGlb, invalidate])
  useEffect(() => {
    for (const m of car.mats) {
      if (spec.paint.test(m.name)) { m.color.set(paint); m.metalness = .7; m.roughness = .25; if ('clearcoat' in m) m.clearcoat = 1 }
      else if (spec.seat?.test(m.name)) m.color.set(SEATS[interior.seat][0])
      else if (/red_?glass|glass_?red|lightingRed/i.test(m.name)) { m.emissive.set('#ff1020'); m.emissiveIntensity = tail ? 1.6 : 0 }
    }
    invalidate()
  }, [car, spec, paint, interior.seat, tail, invalidate])
  const meshes = i => car.parts[i].map((p, k) => <mesh key={k} geometry={p.geometry} material={p.material} dispose={null} />)
  const x = spec.door[1] * spec.len
  return (
    <group>
      {meshes(1)}
      <group position-y={ride / 800}>
        {meshes(0)}
        <Hinge side={-1} open={doors.left} at={[x, 0, -car.half * .8]}>{meshes(2)}</Hinge>
        <Hinge side={1} open={doors.right} at={[x, 0, car.half * .8]}>{meshes(3)}</Hinge>
        <pointLight position={[spec.eye[0] * spec.len, spec.eye[1] * spec.len, 0]} color="#e8e0ff" intensity={lit ? 1.2 : 0} distance={1.8} />
        <pointLight position={[.3, .6, 0]} color={AMBIENT[interior.ambient] || '#000'} intensity={AMBIENT[interior.ambient] ? .7 : 0} distance={1.6} />
      </group>
    </group>
  )
}
