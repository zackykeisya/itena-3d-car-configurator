import { useEffect, useState } from 'react'
import { useThree } from '@react-three/fiber'
import * as THREE from 'three'

// Circular itena. emblem mounted flush on the back garage wall (z = -10).
// Drawn unlit/high-contrast so it reads immediately in the dark garage.
function draw(img) {
  const S = 1024
  const c = document.createElement('canvas')
  c.width = c.height = S
  const g = c.getContext('2d')
  g.translate(S / 2, S / 2)

  // --- solid dark backing disc so the mark never gets lost against wall props ---
  g.beginPath()
  g.arc(0, 0, 500, 0, Math.PI * 2)
  g.fillStyle = 'rgba(13, 10, 20, 0.92)'
  g.fill()

  // --- bold circular framing ---
  g.strokeStyle = '#f4f0ff'
  g.lineWidth = 14
  g.beginPath()
  g.arc(0, 0, 492, 0, Math.PI * 2)
  g.stroke()

  g.strokeStyle = '#c9b8ff'
  g.lineWidth = 5
  g.beginPath()
  g.arc(0, 0, 452, 0, Math.PI * 2)
  g.stroke()

  // --- tick ring ---
  for (let i = 0; i < 72; i++) {
    g.rotate(Math.PI / 36)
    g.lineWidth = i % 6 ? 3 : 9
    g.strokeStyle = i % 6 ? '#b9a8e8' : '#ffffff'
    g.beginPath()
    g.moveTo(0, -462)
    g.lineTo(0, i % 6 ? -486 : -500)
    g.stroke()
  }

  // --- clipped inner brand image (og.jpg) as a subtle texture behind the mark ---
  g.save()
  g.beginPath()
  g.arc(0, 0, 420, 0, Math.PI * 2)
  g.clip()
  g.globalAlpha = 0.35
  g.drawImage(img, 138, 53, 500, 500, -420, -420, 840, 840)
  g.restore()

  // --- inner dark disc to guarantee contrast for the wordmark ---
  g.beginPath()
  g.arc(0, 0, 420, 0, Math.PI * 2)
  g.fillStyle = 'rgba(13, 10, 20, 0.72)'
  g.fill()

  // --- bold "itena." wordmark ---
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.font = '900 300px "Inter", "Arial Black", system-ui, sans-serif'
  g.fillStyle = '#ffffff'
  g.shadowColor = '#8b3dff'
  g.shadowBlur = 28
  g.fillText('itena.', 0, 6)

  // crisp stroke on top for extra pop
  g.shadowBlur = 0
  g.lineWidth = 6
  g.strokeStyle = '#8b3dff'
  g.strokeText('itena.', 0, 6)

  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  t.needsUpdate = true
  return t
}

export default function Emblem() {
  const [map, setMap] = useState(null)
  const invalidate = useThree(s => s.invalidate)

  useEffect(() => {
    const img = new Image()
    img.onload = () => setMap(draw(img))
    img.src = '/brand/og.jpg'
    return () => { img.onload = null }
  }, [])

  useEffect(() => {
    invalidate()
    return () => map?.dispose()
  }, [map, invalidate])

  if (!map) return null

  return (
    <group position={[-5.6, 2.55, -9.99]} raycast={() => null}>
      {/* main emblem plane — flush on back wall, tiny z offset, no depth write */}
      <mesh raycast={() => null} renderOrder={2}>
        <planeGeometry args={[4.6, 4.6]} />
        <meshBasicMaterial
          map={map}
          transparent
          opacity={0.98}
          depthWrite={false}
          depthTest={true}
          toneMapped={false}
          fog={false}
        />
      </mesh>

      {/* soft additive glow halo to make the ring read from the landing angle */}
      <mesh position={[0, 0, 0.01]} raycast={() => null} renderOrder={1}>
        <ringGeometry args={[2.05, 2.32, 64]} />
        <meshBasicMaterial
          color="#8b3dff"
          transparent
          opacity={0.35}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
          fog={false}
        />
      </mesh>
    </group>
  )
}