import { Component, Suspense } from 'react'
import ProceduralCar from './ProceduralCar.jsx'
import GlbCar from './GlbCar.jsx'
import { MODELS } from '../data/models.js'

// GLB dimuat hanya untuk preset aktif. Jika file hilang/rusak, bodi prosedural dipakai.
class Boundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() { return this.state.failed ? this.props.fallback : this.props.children }
}
export default function CarModel({ id, onGlb, ride, ...props }) {
  const fallback = <group position-y={ride / 800}><ProceduralCar {...props} /></group>
  return (
    <Boundary key={id} fallback={fallback}>
      <Suspense fallback={fallback}><GlbCar spec={MODELS[id]} onGlb={onGlb} ride={ride} {...props} /></Suspense>
    </Boundary>
  )
}
