// Aturan clearance bersifat ilustratif, bukan data pabrikan.
export const CARS = {
  supra: { name: 'Toyota Supra MK4 1994', wb: 2.55, minRide: -40, maxPoke: 20, maxCamber: 4 },
  civic: { name: 'Honda Civic Type R 2024', wb: 2.73, minRide: -30, maxPoke: 15, maxCamber: 3 },
  rx7: { name: 'Mazda RX-7 Spirit R Type A 2002', wb: 2.43, minRide: -35, maxPoke: 18, maxCamber: 3.5 },
  gtr: { name: 'Nissan Skyline GT-R R34 2002', wb: 2.67, minRide: -45, maxPoke: 25, maxCamber: 4 },
}
export const PAINTS = { 'Gunmetal Purple': '#4b3a66', 'Midnight Blue': '#14265c', 'Satin Black': '#141418', 'Racing Red': '#a80f1c', 'Pearl White': '#e8e6ee' }
export const FINISHES = { Gunmetal: '#55575f', Bronze: '#9a6a35', Silver: '#c9ccd2', 'Matte Black': '#17171a' }
export const RIMS = ['Multi-Spoke', '5-Spoke Deep Dish', 'Mesh Racing']
export const WINGS = ['Stock', 'Ducktail', 'GT Wing']
export const fits = (c, s) => s.ride >= c.minRide && s.camber <= c.maxCamber && s.offset - s.camber * 3 <= c.maxPoke
export const SEATS = { 'Black Alcantara': ['#17171b', .95, '#8b5cf6'], 'Crimson Red Leather': ['#8e0f1d', .45, '#ff5a67'], 'Cognac Tan Leather': ['#99552a', .48, '#f0c28a'], 'Racing Carbon Shell': ['#2a2a30', .6, '#f59e0b'] }
export const STEERING = ['OEM Sport 3-Spoke', 'Flat-Bottom Carbon', 'Deep-Dish Racing']
export const TRIMS = ['Gloss Carbon Fiber', 'Brushed Aluminum', 'Piano Black']
export const AMBIENT = { Off: null, Violet: '#8b3dff', Amber: '#ff8a1f', 'Ice Blue': '#6fdcff' }
