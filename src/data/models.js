// Angka berupa fraksi panjang mobil (x: + ke depan, y: dari lantai), diukur dari tiap GLB.
// door: poligon cembung [x, y] berlawanan arah jarum jam · eye: [x, y, z] (z + = kanan) · axle: [belakang, depan]
export const MODELS = {
  // Supra MK4: satu rig ter-skin; pintu dan roda dipisah menurut tulang (nodes), engsel dari tulang engsel
  supra: { file: '94_toyota_supra', len: 4.5, nodes: { left: /Door(Window)?_FrontLeft/, right: /Door(Window)?_FrontRight/, wheel: /Wheel_(Front|Rear)|Calliper/i }, door: [[-.14,.07],[.128,.07],[.128,.19],[.005,.25],[-.14,.25]], hinge: [.115, .181], jamb: [.56, .08], belt: .19, eye: [-.07, .232, -.075], axle: [-.275, .287], r: .072, paint: /^Paint$/, seat: /InteriorColour/ },
  civic: { file: '2024_honda_civic_type_r', len: 4.55, door: [[-.056,.056],[.202,.056],[.202,.195],[.062,.29],[-.056,.29]], belt: .21, eye: [-.025, .245, -.085], axle: [-.3, .3], r: .07, paint: /Paint_Material/i, seat: /ColourZone/i },
  // RX-7: node DoorL/DoorR asli, jadi tanpa potong segitiga. door hanya dipakai untuk kusen.
  rx7: { file: '2002_mazda_rx-7_spirit_r_type_a_fd', len: 4.3, nodes: { left: /(Door|Mirror|MirrorBase)L/, right: /(Door|Mirror|MirrorBase)R/, wheel: /wheel|calip|TNRR/i }, door: [[-.15,.066],[.126,.066],[.126,.19],[.005,.25],[-.15,.25]], jamb: [.52, .08], belt: .19, eye: [-.07, .232, .065], axle: [-.26, .312], r: .076, paint: /CarPaint(_Max_018|Normal)/i, seat: null },
  // R34: tanpa node pintu; dipotong di garis pintu. keep = bahan dalam yang tidak ikut kecuali menempel di kulit
  gtr: { file: '02_nissan_skyline_r34_gt-r', len: 4.6, door: [[-.105,.06],[.15,.06],[.165,.12],[.165,.2],[.055,.272],[-.1,.272],[-.135,.19],[-.12,.09]], jamb: [.56, .08], belt: .195, eye: [-.05, .235, .075], axle: [-.29, .291], r: .072, wheelMat: /TNRR|Calliper/i, keep: /Interior|Engine|Grille[6-9]|phong/i, paint: /PaintTNR/, seat: null, note: 'R34: pintu dipotong menurut posisi; untuk sambungan presisi pisahkan di Blender.' },
}
for (const [id, m] of Object.entries(MODELS)) Object.assign(m, { id, url: `/models/${m.file}.glb` })
