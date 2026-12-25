import { Component, Suspense, useEffect, useMemo, useState } from 'react'
import { useGLTF } from '@react-three/drei'
import { useThree } from '@react-three/fiber'
import * as THREE from 'three'
import ProceduralCar from './ProceduralCar.jsx'

// Taruh file di public/models/<id>.glb (supra, civic, rx7, gtr) (menghadap +X, boleh sudah punya roda), lalu deploy ulang.
// Tidak perlu ubah kode. Model Draco tidak didukung; jika gagal dimuat, bodi prosedural dipakai.

class Boundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() { return this.state.failed ? this.props.fallback : this.props.children }
}
function Glb({ url, onGlb }) {
  const { scene } = useGLTF(url, false, false)
  const invalidate = useThree(s => s.invalidate)
  const fit = useMemo(() => {
    const object = scene.clone(), box = new THREE.Box3().setFromObject(object)
    const size = box.getSize(new THREE.Vector3()), c = box.getCenter(new THREE.Vector3())
    const k = 4.5 / Math.max(size.x, size.z)
    return { object, k, pos: [-c.x * k, -box.min.y * k, -c.z * k] }
  }, [scene])
  useEffect(() => { onGlb(true); invalidate(); return () => onGlb(false) }, [onGlb, invalidate])
  return <group position={fit.pos} scale={fit.k}><primitive object={fit.object} dispose={null} /></group>
}
export default function CarModel({ id, onGlb, ...props }) {
  const url = `/models/${id}.glb`
  const [found, setFound] = useState(null)
  useEffect(() => {
    fetch(url, { method: 'HEAD' }).then(r => { if (r.ok && !r.headers.get('content-type')?.includes('text/html')) setFound(url) }).catch(() => {})
  }, [url])
  const fallback = <ProceduralCar {...props} />
  if (found !== url) return fallback
  return <Boundary key={url} fallback={fallback}><Suspense fallback={fallback}><Glb url={url} onGlb={onGlb} /></Suspense></Boundary>
}
