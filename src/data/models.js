// Angka berupa fraksi panjang mobil (x: + ke depan, y: dari lantai), diukur dari tiap GLB.
// door: poligon cembung [x, y] berlawanan arah jarum jam · eye: [x, y, z] (z + = kanan) · axle: [belakang, depan]
export const MODELS = {
  supra: { file: 'toyota_gr_supra', len: 4.4, door: [[-.197,.05],[.112,.05],[.112,.195],[-.012,.262],[-.15,.262],[-.197,.21]], belt: .19, eye: [-.115, .232, -.08], axle: [-.286, .282], r: .072, paint: /carpaint/i, seat: /leather|fabric/i },
  civic: { file: '2024_honda_civic_type_r', len: 4.55, door: [[-.056,.056],[.202,.056],[.202,.195],[.062,.29],[-.056,.29]], belt: .21, eye: [-.025, .245, -.085], axle: [-.3, .3], r: .07, paint: /Paint_Material/i, seat: /ColourZone/i },
  rx7: { file: '1999_mazda_rx-7_fd', len: 4.3, door: [[-.163,.047],[.135,.047],[.135,.19],[.005,.281],[-.163,.281]], belt: .19, eye: [-.065, .228, .062], note: 'RX-7: garis pintu asli melengkung; untuk sambungan presisi pisahkan pintu di Blender.', axle: [-.26, .3], r: .078, paint: /^Material$/, seat: null },
  gtr: { file: '2021_nissan_gt-r_r35_top_secret_m17', len: 4.6, door: [[-.126,.059],[.138,.059],[.138,.21],[.001,.277],[-.126,.277]], belt: .2, eye: [-.04, .24, -.078], axle: [-.29, .29], r: .073, paint: /PaintTNR/i, seat: /ColourZone/i },
}
for (const [id, m] of Object.entries(MODELS)) Object.assign(m, { id, url: `/models/${m.file}.glb` })
