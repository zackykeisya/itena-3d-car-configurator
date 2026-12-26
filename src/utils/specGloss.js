import * as THREE from 'three'
// three tidak lagi membaca KHR_materials_pbrSpecularGlossiness; dipetakan ke metal/rough
export const specGloss = loader => loader.register(parser => ({
  name: 'KHR_materials_pbrSpecularGlossiness',
  getMaterialType(i) { return parser.json.materials[i].extensions?.[this.name] ? THREE.MeshStandardMaterial : null },
  extendMaterialParams(i, params) {
    const e = parser.json.materials[i].extensions?.[this.name]
    if (!e) return Promise.resolve()
    const [r, g, b, a] = e.diffuseFactor || [1, 1, 1, 1]
    const spec = e.specularFactor || [1, 1, 1]
    // diffuse hitam + specular terang = logam: warnanya ada di specular
    const metal = Math.max(r, g, b) < .05 && Math.max(...spec) > .5
    params.color = new THREE.Color(...(metal ? spec : [r, g, b]))
    params.opacity = a
    params.metalness = metal ? 1 : 0
    params.roughness = Math.max(.35, 1 - (e.glossinessFactor ?? 1))
    const map = metal ? e.specularGlossinessTexture : e.diffuseTexture
    return map ? parser.assignTexture(params, 'map', map, THREE.SRGBColorSpace) : Promise.resolve()
  },
}))
