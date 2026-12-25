import { Html, Line } from '@react-three/drei'

const Wire = () => <meshBasicMaterial color="#22d3ee" wireframe transparent opacity={.4} toneMapped={false} depthWrite={false} />
const Dim = ({ a, b, tick }) => (
  <>
    <Line points={[a, b]} color="white" lineWidth={1} depthTest={false} renderOrder={10} />
    {[a, b].map((p, i) => <Line key={i} points={[p.map((v, k) => v - tick[k]), p.map((v, k) => v + tick[k])]} color="white" lineWidth={1.5} depthTest={false} renderOrder={10} />)}
  </>
)

export default function FitmentOverlay({ car, s, ok, track }) {
  const h = car.wb / 2, drop = s.ride / 800, z = track + .2
  return (
    <group>
      {[-h, h].map(x => (
        <group key={x}>
          {[-1, 1].map(side => (
            <group key={side}>
              <mesh position={[x, .36, side * track]} rotation-x={Math.PI / 2 - side * s.camber * Math.PI / 180}><cylinderGeometry args={[.378, .378, .32, 28, 2, true]} /><Wire /></mesh>
              <mesh position={[x, .36 + drop, side * 1.01]}><torusGeometry args={[.52, .025, 5, 32, Math.PI]} /><Wire /></mesh>
            </group>
          ))}
          <Dim a={[x + .52, 0, z]} b={[x + .52, .72, z]} tick={[.06, 0, 0]} />
        </group>
      ))}
      <Dim a={[-h, .06, z]} b={[h, .06, z]} tick={[0, .06, 0]} />
      <Html position={[0, .06, z]} center zIndexRange={[5, 0]}><div className="whitespace-nowrap rounded bg-black/70 px-2 text-[10px] text-white">{Math.round(car.wb * 1000)} mm</div></Html>
      <Line points={[[-h, .9 + drop, .97], [.35, 1.95, 0]]} color={ok ? '#fbbf24' : '#f8553a'} lineWidth={1.5} />
      <Html position={[.35, 1.95, 0]} center zIndexRange={[5, 0]}>
        <div className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-bold shadow-xl ${ok ? 'bg-amber-400 text-black ring-2 ring-emerald-400' : 'bg-red-600 text-white'}`}>
          {ok ? 'Fitment Check: Cocok ✓' : 'Perlu Spacer / Cek Clearance ⚠'}
        </div>
      </Html>
    </group>
  )
}
