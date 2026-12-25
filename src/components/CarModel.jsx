import { Suspense } from 'react'
import { useGLTF } from '@react-three/drei'
import ProceduralCar from './ProceduralCar.jsx'

// GANTI BODI: taruh file di public/models/car.glb, lalu set MODEL_URL = '/models/car.glb'.
// Model harus menghadap +X, panjang ~4.4 unit, lantai di y=0, TANPA roda.
// Cat, spoiler, dan body kit hanya berlaku untuk bodi prosedural.
const MODEL_URL = null

function GltfBody() {
  const { scene } = useGLTF(MODEL_URL, false, false) // false = tanpa decoder CDN (offline)
  return <primitive object={scene} />
}
export default function CarModel(props) {
  if (!MODEL_URL) return <ProceduralCar {...props} />
  return <Suspense fallback={<ProceduralCar {...props} />}><GltfBody /></Suspense>
}
