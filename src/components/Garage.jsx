import { ContactShadows, Environment, Lightformer, MeshReflectorMaterial } from '@react-three/drei'
import { concrete } from '../utils/textures.js'

const Box = ({ s, c, ...p }) => <mesh {...p}><boxGeometry args={s} /><meshStandardMaterial color={c} metalness={.6} roughness={.55} /></mesh>
const Neon = ({ s, c, ...p }) => <mesh {...p}><boxGeometry args={s} /><meshStandardMaterial color="#000" emissive={c} emissiveIntensity={3.5} toneMapped={false} /></mesh>

function Wall() {
  return (
    <group>
      <Box position={[0, 3, -.15]} s={[18, 6, .2]} c="#17141f" />
      {Array.from({ length: 19 }, (_, i) => <Box key={i} position={[i - 9, 3, 0]} s={[.12, 6, .1]} c="#282433" />)}
      {[-4.5, 4.5].map(x => (
        <group key={x}>
          <Neon position={[x, 2.6, .12]} s={[.18, .45, .08]} c="#ff8a1f" />
          <pointLight position={[x, 2.6, .6]} color="#ff8a1f" intensity={9} distance={7} />
        </group>
      ))}
      {[-2.4, -1.2, 2.6].map(x => (
        <group key={x} position={[x, .65, .4]}>
          <Box s={[1.1, 1.3, .6]} c="#201a2b" />
          {[-.35, 0, .35].map(y => <Box key={y} position={[0, y, .31]} s={[.9, .04, .03]} c="#8b8698" />)}
        </group>
      ))}
    </group>
  )
}

export default function Garage() {
  return (
    <>
      <color attach="background" args={['#0d0a14']} />
      <fog attach="fog" args={['#0d0a14', 12, 28]} />
      <ambientLight intensity={.25} />
      <spotLight position={[3, 6, 4]} intensity={60} angle={.6} penumbra={1} />
      <pointLight position={[-4, 3, 2]} color="#8b5cf6" intensity={25} />
      <group position-z={-6}><Wall /></group>
      <group position-x={-8} rotation-y={Math.PI / 2}><Wall /></group>
      {[-2, 0, 2].map(z => <Neon key={z} position={[0, 4.3, z - 2]} s={[7, .06, .06]} c="#8b3dff" />)}
      <mesh rotation-x={-Math.PI / 2} position-y={-.005}>
        <planeGeometry args={[40, 40]} />
        <MeshReflectorMaterial map={concrete} roughnessMap={concrete} color="#6d6878" resolution={1024} blur={[300, 80]} mixBlur={1} mixStrength={6} mirror={.6} roughness={.75} metalness={.4} depthScale={.6} />
      </mesh>
      <ContactShadows position={[0, .004, 0]} opacity={.85} scale={8} blur={2} far={1.5} />
      <Environment resolution={256} frames={1}>
        {[-2, 0, 2].map(z => <Lightformer key={z} position={[0, 4, z]} rotation-x={Math.PI / 2} scale={[8, .35, 1]} color="#9d5cff" intensity={5} />)}
        <Lightformer position={[0, 5, 0]} rotation-x={Math.PI / 2} scale={[4, 1, 1]} intensity={2} />
        <Lightformer position={[0, 1.5, 5]} rotation-y={Math.PI} scale={[8, .25, 1]} color="#ffd2a1" intensity={3} />
        <Lightformer position={[-6, 1.5, 0]} rotation-y={Math.PI / 2} scale={[5, .7, 1]} color="#ff8a1f" intensity={4} />
        <Lightformer position={[6, 2, -1]} rotation-y={-Math.PI / 2} scale={[5, .5, 1]} color="#ff9d3c" intensity={3} />
      </Environment>
    </>
  )
}
