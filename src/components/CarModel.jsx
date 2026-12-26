import { Component, Suspense } from 'react'
import GlbCar from './GlbCar.jsx'
import { MODELS } from '../data/models.js'

// Tidak ada mobil pengganti: selama memuat tidak ada yang dirender, kegagalan dilaporkan ke UI.
class Boundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidCatch() { this.props.onError() }
  render() { return this.state.failed ? null : this.props.children }
}
export default function CarModel({ id, onError, ...props }) {
  return (
    <Boundary key={id} onError={() => onError(id)}>
      <Suspense fallback={null}><GlbCar spec={MODELS[id]} {...props} /></Suspense>
    </Boundary>
  )
}
