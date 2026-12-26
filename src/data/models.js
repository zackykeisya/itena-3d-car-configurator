// Angka berupa fraksi panjang mobil (x: + ke depan, y: dari lantai), diukur dari tiap GLB.
// door: poligon cembung [x, y] berlawanan arah jarum jam · eye: [x, y, z] (z + = kanan) · axle: [belakang, depan]
export const MODELS = {
  supra: { file: 'toyota_gr_supra', len: 4.4, door: [[-.197,.05],[.112,.05],[.112,.195],[-.012,.262],[-.15,.262],[-.197,.21]], belt: .19, eye: [-.115, .232, -.08], axle: [-.286, .282], r: .072, paint: /carpaint/i, seat: /leather|fabric/i },
  civic: { file: '2024_honda_civic_type_r', len: 4.55, door: [[-.056,.056],[.202,.056],[.202,.195],[.062,.29],[-.056,.29]], belt: .21, eye: [-.025, .245, -.085], axle: [-.3, .3], r: .07, paint: /Paint_Material/i, seat: /ColourZone/i },
  // RX-7: node DoorL/DoorR asli, jadi tanpa potong segitiga. door hanya dipakai untuk kusen.
  rx7: { file: '2002_mazda_rx-7_spirit_r_type_a_fd', len: 4.3, nodes: { left: /(Door|Mirror|MirrorBase)L/, right: /(Door|Mirror|MirrorBase)R/, wheel: /wheel|calip|TNRR/i }, door: [[-.15,.066],[.126,.066],[.126,.19],[.005,.25],[-.15,.25]], jamb: [.52, .08], belt: .19, eye: [-.07, .232, .065], axle: [-.26, .312], r: .076, paint: /CarPaint(_Max_018|Normal)/i, seat: null },
  gtr: { file: '2021_nissan_gt-r_r35_top_secret_m17', len: 4.6, door: [[-.126,.059],[.138,.059],[.138,.21],[.001,.277],[-.126,.277]], belt: .2, eye: [-.04, .24, -.078], axle: [-.29, .29], r: .073, paint: /PaintTNR/i, seat: /ColourZone/i },
}
for (const [id, m] of Object.entries(MODELS)) Object.assign(m, { id, url: `/models/${m.file}.glb` })
