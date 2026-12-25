// Aturan clearance bersifat ilustratif, bukan data pabrikan.
export const CARS = {
  supra: { name: 'Toyota GR Supra 2023', wb: 2.47, minRide: -40, maxPoke: 20, maxCamber: 4 },
  civic: { name: 'Honda Civic Type R 2024', wb: 2.73, minRide: -30, maxPoke: 15, maxCamber: 3 },
  rx7: { name: 'Mazda RX-7 FD 1999', wb: 2.43, minRide: -35, maxPoke: 18, maxCamber: 3.5 },
  gtr: { name: 'Nissan GT-R R35 2024', wb: 2.78, minRide: -45, maxPoke: 25, maxCamber: 4 },
}
export const PAINTS = { 'Gunmetal Purple': '#4b3a66', 'Midnight Blue': '#14265c', 'Satin Black': '#141418', 'Racing Red': '#a80f1c', 'Pearl White': '#e8e6ee' }
export const FINISHES = { Gunmetal: '#55575f', Bronze: '#9a6a35', Silver: '#c9ccd2', 'Matte Black': '#17171a' }
export const RIMS = ['Multi-Spoke', '5-Spoke Deep Dish', 'Mesh Racing']
export const WINGS = ['Stock', 'Ducktail', 'GT Wing']
export const fits = (c, s) => s.ride >= c.minRide && s.camber <= c.maxCamber && s.offset - s.camber * 3 <= c.maxPoke
