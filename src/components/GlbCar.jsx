import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { SEATS, AMBIENT } from '../data/cars.js'
import { specGloss } from '../utils/specGloss.js'
import { carbonMap } from '../utils/textures.js'

const PARTS = ['body', 'wheels', 'left', 'right']
const DOOR_ANGLE = 42

// potong poligon dengan satu garis; hasil: [bagian dalam, bagian luar]
function cut(poly, [a, b, c]) {
  const inside = [], outside = []
  poly.forEach((p, i) => {
    const q = poly[(i + 1) % poly.length], dp = a * p[0] + b * p[1] + c, dq = a * q[0] + b * q[1] + c
    ;(dp >= 0 ? inside : outside).push(p)
    if ((dp >= 0) !== (dq >= 0)) { const k = dp / (dp - dq), m = p.map((v, n) => v + (q[n] - v) * k); inside.push(m); outside.push(m) }
  })
  return [inside, outside]
}

// Normalisasi, lalu pecah segitiga menurut posisinya (GLB tidak punya node pintu) dan gabung per material
function build(scene, spec) {
  scene.updateMatrixWorld(true)
  const box = new THREE.Box3().setFromObject(scene), L = spec.len
  const N = new THREE.Matrix4().makeScale(L / (box.max.z - box.min.z), L / (box.max.z - box.min.z), L / (box.max.z - box.min.z)).multiply(new THREE.Matrix4().makeRotationY(Math.PI / 2))
  const b = box.clone().applyMatrix4(N), c = b.getCenter(new THREE.Vector3())
  N.premultiply(new THREE.Matrix4().makeTranslation(-c.x, -b.min.y, -c.z))
  const half = (b.max.z - b.min.z) / 2, belt = spec.belt * L
  const shape = spec.door.map(([x, y]) => [x * L, y * L])
  const planes = shape.map(([x, y], i) => { const [u, w] = shape[(i + 1) % shape.length], A = y - w, B = u - x; return [A, B, -(A * x + B * y)] })
  const isWheel = (x, y, z) => Math.abs(z) > half * .55 && spec.axle.some(a => Math.hypot(x - a * L, y - spec.r * L) < spec.r * L * 1.01)
  const sideOf = (y, z) => Math.abs(z) > half * (y > belt ? .45 : .6) ? (z < 0 ? 2 : 3) : 0
  const buckets = PARTS.map(() => new Map()), mats = new Map(), v = new THREE.Vector3(), skin = new THREE.Matrix4(), skinN = new THREE.Matrix3()
  let meshes = 0, tris = 0, hingeZ = 0
  scene.traverse(o => {
    if (!o.isMesh) return
    meshes++
    const M = N.clone().multiply(o.matrixWorld), flip = M.determinant() < 0, nm = new THREE.Matrix3().getNormalMatrix(M)
    const src = o.geometry, P = src.attributes.position, idx = src.index
    if (!src.attributes.normal) src.computeVertexNormals()
    let chain = ''
    for (let p = o; p; p = p.parent) chain += p.name + ' '
    const partOf = name => spec.nodes.left.test(name) ? 2 : spec.nodes.right.test(name) ? 3 : spec.nodes.wheel.test(name) ? 1 : 0
    const verts = [] // [x, y, z, nx, ny, nz, u, v]
    for (let i = 0; i < P.count; i++) {
      v.fromBufferAttribute(P, i)
      let normalM = nm, bone = chain
      if (o.isSkinnedMesh) { // skin kaku: satu tulang dominan per titik
        const si = src.attributes.skinIndex, sw = src.attributes.skinWeight
        let best = 0; for (let d = 1; d < 4; d++) if (sw.getComponent(i, d) > sw.getComponent(i, best)) best = d
        const j = si.getComponent(i, best)
        bone = o.skeleton.bones[j].name
        o.applyBoneTransform(i, v)
        skin.multiplyMatrices(o.skeleton.bones[j].matrixWorld, o.skeleton.boneInverses[j]).multiply(o.bindMatrix).premultiply(o.bindMatrixInverse).premultiply(M)
        normalM = skinN.getNormalMatrix(skin)
      }
      const rec = v.applyMatrix4(M).toArray()
      v.fromBufferAttribute(src.attributes.normal, i).applyMatrix3(normalM).normalize().toArray(rec, 3)
      rec.push(src.attributes.uv ? src.attributes.uv.getX(i) : 0, src.attributes.uv ? src.attributes.uv.getY(i) : 0)
      rec.id = i; if (spec.nodes) rec.part = partOf(bone); verts.push(rec)
    }
    const lists = [[], [], [], []]
    const id = rec => rec.id ?? (rec.id = verts.push(rec) - 1)
    const emit = (poly, k) => { for (let i = 1; i < poly.length - 1; i++) lists[k].push(id(poly[0]), id(poly[i]), id(poly[i + 1])) }
    const mid = (poly, n) => poly.reduce((s, p) => s + p[n], 0) / poly.length
    const n = idx ? idx.count : P.count
    for (let i = 0; i < n; i += 3) {
      const tri = [0, 1, 2].map(k => verts[idx ? idx.getX(i + k) : i + k])
      if (flip) [tri[1], tri[2]] = [tri[2], tri[1]]
      tris++
      if (spec.nodes) { emit(tri, tri[0].part); continue }
      if (spec.wheelMat ? spec.wheelMat.test(o.material.name) : isWheel(mid(tri, 0), mid(tri, 1), mid(tri, 2))) { emit(tri, 1); continue }
      // hanya kulit samping yang dipotong mengikuti garis pintu
      const inner = spec.keep?.test(o.material.name) && tri.every(p => Math.abs(p[2]) < half * .72)
      if (inner || !tri.some(p => Math.abs(p[2]) > half * .45) || planes.some(([a, b, c]) => tri.every(p => a * p[0] + b * p[1] + c < 0))) { emit(tri, 0); continue }
      let rest = tri
      for (const plane of planes) {
        const [inside, outside] = cut(rest, plane)
        if (outside.length > 2) emit(outside, 0)
        rest = inside
        if (rest.length < 3) break
      }
      if (rest.length > 2) emit(rest, sideOf(mid(rest, 1), mid(rest, 2)))
    }
    if (!mats.has(o.material.uuid)) mats.set(o.material.uuid, o.material.clone())
    lists.forEach((list, k) => {
      if (!list.length) return
      const map = new Map(), index = list.map(i => map.get(i) ?? (map.set(i, map.size), map.size - 1))
      const part = new THREE.BufferGeometry()
      for (const [name, at, size] of [['position', 0, 3], ['normal', 3, 3], ['uv', 6, 2]]) {
        const out = new Float32Array(map.size * size)
        map.forEach((to, from) => { for (let d = 0; d < size; d++) out[to * size + d] = verts[from][at + d] })
        part.setAttribute(name, new THREE.BufferAttribute(out, size))
      }
      // engsel: titik kulit terluar di tepi depan pintu
      if (k > 1) map.forEach((_, i) => { const p = verts[i]; if (p[0] > shape[1][0] - .05 * L && p[0] < shape[1][0] + .03 * L && p[1] < belt) hingeZ = Math.max(hingeZ, Math.abs(p[2])) })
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
    m.side = THREE.DoubleSide // sisi dalam pintu tidak boleh kosong
    if (spec.paint.test(m.name)) m.map = null
  }
  if (import.meta.env.DEV) console.info(`[GLB ${spec.file}] mesh: ${meshes} -> ${parts.flat().length}, segitiga: ${tris}`)
  return { parts, mats: [...mats.values()], half, hingeZ: spec.hinge ? spec.hinge[1] * L : (hingeZ || half * .8) * .97 }
}

// cache per model: potongan pintu, material klon, dan lebar bodi dipakai ulang saat ganti mobil
const cache = new Map()
const buildOnce = (scene, spec) => {
  let hit = cache.get(spec.file)
  if (hit?.scene !== scene) cache.set(spec.file, hit = { scene, car: build(scene, spec) })
  return hit.car
}

function Hinge({ side, open, at, children }) {
  const ref = useRef(), invalidate = useThree(s => s.invalidate)
  useEffect(() => invalidate(), [open, invalidate])
  useFrame((_, dt) => {
    const goal = open ? side * THREE.MathUtils.degToRad(DOOR_ANGLE) : 0, r = ref.current.rotation
    if (r.y === goal) return
    r.y = THREE.MathUtils.damp(r.y, goal, 6, Math.min(dt, .033))
    if (Math.abs(r.y - goal) < .002) r.y = goal
    invalidate()
  })
  return <group ref={ref} position={at}><group position={[-at[0], 0, -at[2]]}>{children}</group></group>
}

export default function GlbCar({ spec, onGlb, doors, interior, paint, tail, ride, lit, inside, kit }) {
  const { scene } = useGLTF(spec.url, false, false, specGloss)
  const invalidate = useThree(s => s.invalidate)
  const car = useMemo(() => buildOnce(scene, spec), [scene, spec])
  useEffect(() => { onGlb({ ...spec, half: car.half }); invalidate(); return () => onGlb(false) }, [car, spec, onGlb, invalidate])
  useEffect(() => {
    for (const m of car.mats) {
      if (spec.paint.test(m.name)) { m.color.set(paint); m.metalness = .7; m.roughness = .25; if ('clearcoat' in m) m.clearcoat = 1 }
      else if (spec.seat?.test(m.name)) m.color.set(SEATS[interior.seat][0])
      if (spec.paint.test(m.name)) m.side = inside ? THREE.FrontSide : THREE.DoubleSide // cat luar tidak tembus ke kokpit
      else if (/red_?glass|glass_?red|lightingRed|GlassNormal_Red/i.test(m.name)) { m.emissive.set('#ff1020'); m.emissiveIntensity = tail ? 1.6 : 0 }
    }
    invalidate()
  }, [car, spec, paint, interior.seat, tail, inside, invalidate])
  const meshes = i => car.parts[i].map((p, k) => <mesh key={k} geometry={p.geometry} material={p.material} dispose={null} />)
  const L = spec.len, [rear, low] = spec.door[0].map(v => v * L), x = spec.door[1][0] * L, pivot = spec.hinge ? spec.hinge[0] * L : x, h = spec.belt * L - low
  const [jz, jd] = spec.jamb || [.66, .12]
  return (
    <group>
      {meshes(1)}
      <group position-y={ride / 800}>
        {meshes(0)}
        <Hinge side={-1} open={doors.left} at={[pivot, 0, -car.hingeZ]}>{meshes(2)}</Hinge>
        <Hinge side={1} open={doors.right} at={[pivot, 0, car.hingeZ]}>{meshes(3)}</Hinge>
        {[-1, 1].map(side => (
          <group key={side} position-z={side * car.half * jz}>
            {/* kusen dan sill matte gelap di balik pintu */}
            {[[(rear + x) / 2, low + .012, x - rear, .024], [rear + .012, low + h / 2, .024, h], [x - .012, low + h / 2, .024, h]].map(([px, py, w, t], i) => (
              <mesh key={i} position={[px, py, 0]}><boxGeometry args={[w, t, car.half * jd]} /><meshStandardMaterial color="#07070a" roughness={1} /></mesh>
            ))}
            {/* weatherstrip karet di tepi bukaan (sill, pilar belakang, depan) */}
            {[[(rear + x) / 2, low + .03, x - rear - .05, .012], [rear + .03, low + h / 2, .012, h - .04], [x - .03, low + h / 2, .012, h - .04]].map(([px, py, w, t], i) => (
              <mesh key={`w${i}`} position={[px, py, side * car.half * jd / 2]}><boxGeometry args={[w, t, .012]} /><meshStandardMaterial color="#121214" roughness={.55} /></mesh>
            ))}
            {kit && <mesh position={[(spec.axle[0] + spec.axle[1]) * L / 2, low, side * car.half * (.83 - jz)]}><boxGeometry args={[(spec.axle[1] - spec.axle[0] - 2.4 * spec.r) * L, .05, .1]} /><meshStandardMaterial map={carbonMap} metalness={.4} roughness={.35} /></mesh>}
          </group>
        ))}
        {kit && <mesh position={[L / 2 - .12, low - .02, 0]}><boxGeometry args={[.26, .03, car.half * 1.5]} /><meshStandardMaterial map={carbonMap} metalness={.4} roughness={.35} /></mesh>}
        <pointLight position={[spec.eye[0] * spec.len, spec.eye[1] * spec.len, 0]} color="#e8e0ff" intensity={lit ? 1.2 : 0} distance={1.8} />
        <pointLight position={[.3, .6, 0]} color={AMBIENT[interior.ambient] || '#000'} intensity={AMBIENT[interior.ambient] ? .7 : 0} distance={1.6} />
      </group>
    </group>
  )
}
