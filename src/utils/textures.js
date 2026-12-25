import * as THREE from 'three'
function make(size, draw, rx = 1, ry = rx, color = false) {
  const c = document.createElement('canvas'); c.width = c.height = size
  draw(c.getContext('2d'), size)
  const t = new THREE.CanvasTexture(c)
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8
  if (color) t.colorSpace = THREE.SRGBColorSpace
  return t
}
const weave = (a, b) => (g, s) => {
  const n = s / 8
  for (let x = 0; x < 8; x++) for (let y = 0; y < 8; y++) {
    const h = (x + y) % 4 < 2
    const gr = g.createLinearGradient(x * n, y * n, x * n + (h ? n : 0), y * n + (h ? 0 : n))
    gr.addColorStop(0, a); gr.addColorStop(.5, b); gr.addColorStop(1, a)
    g.fillStyle = gr; g.fillRect(x * n, y * n, n, n)
  }
}
export const carbonMap = make(128, weave('#08080a', '#44454d'), 7, 7, true)
export const carbonBump = make(128, weave('#222', '#ddd'), 7)
export const brushed = make(256, (g, s) => {
  g.fillStyle = '#999'; g.fillRect(0, 0, s, s)
  for (let i = 0; i < 1800; i++) { const v = 90 + Math.random() * 150; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(Math.random() * s, Math.random() * s, 60, 1) }
})
export const tread = make(128, (g, s) => {
  g.fillStyle = '#fff'; g.fillRect(0, 0, s, s); g.strokeStyle = '#000'; g.lineWidth = 9
  for (let x = 0; x < s; x += 32) { g.beginPath(); g.moveTo(x, 30); g.lineTo(x + 20, 64); g.lineTo(x, 98); g.stroke() }
  g.fillStyle = '#000'; g.fillRect(0, 44, s, 4); g.fillRect(0, 80, s, 4)
}, 28, 1)
export const concrete = make(512, (g, s) => {
  g.fillStyle = '#77737f'; g.fillRect(0, 0, s, s)
  for (let i = 0; i < 9000; i++) { const v = 60 + Math.random() * 130; g.fillStyle = `rgba(${v},${v},${v},.25)`; const r = Math.random() * 3; g.fillRect(Math.random() * s, Math.random() * s, r, r) }
  g.strokeStyle = '#333'; g.lineWidth = 2; g.strokeRect(0, 0, s, s)
}, 8, 8, true)
