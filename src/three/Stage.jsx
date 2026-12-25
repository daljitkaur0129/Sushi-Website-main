// One canvas behind the page. Scrolling decides which of the three sets is lit and where the camera is
import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { DISHES } from '../../shared.js'
import { calm } from '../kit.js'
import { Chopstick, Neta, Nori, Plate, Rice, Served, Wasabi } from './Food.jsx'
import Room from './Room.jsx'
import { THREE, once, wood } from './shapes.js'
export const mix = (a, b, t) => a + (b - a) * t, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = (t) => t * t * (3 - 2 * t), part = (t, a, b) => ease(clamp((t - a) / (b - a)))
const Glow = () => { const { gl, scene } = useThree(); useEffect(() => { const p = new THREE.PMREMGenerator(gl), t = p.fromScene(new RoomEnvironment(), 0.04).texture; scene.environment = t; return () => { t.dispose(); p.dispose() } }, []); return null }

function Nigiri({ scroll }) {
  const all = useRef(), rice = useRef(), was = useRef(), fish = useRef(), nori = useRef(), sticks = useRef(), plate = useRef()
  useFrame(({ clock, viewport, pointer }, dt) => {
    const t = calm ? 0 : clock.elapsedTime, h = scroll.hero, a = scroll.parts, tall = viewport.aspect < 0.85, go = part(h, 0.05, 0.95), open = part(a, 0.02, 0.22) * (1 - part(a, 0.74, 0.88)), land = part(a, 0.8, 0.94), v = viewport.getCurrentViewport(undefined, new THREE.Vector3())
    const S = tall ? v.width * 0.27 : Math.min(v.width * 0.158, v.height * 0.3), s = S * mix(1, tall ? 0.82 : 0.8, go)
    all.current.scale.setScalar(s); all.current.position.set(tall ? 0 : v.width * mix(-0.255, 0.17, go), tall ? v.height * mix(0.19, 0.16, go) : v.height * mix(-0.05, 0, go), 0)
    all.current.rotation.set(mix(0.34, 0.24, go) - pointer.y * 0.1, mix(-0.42, -0.5, go) + part(a, 0, 1) * 6.283 + pointer.x * 0.22 + Math.sin(t * 0.6) * 0.05, mix(0.2, 0, go))
    const bob = Math.sin(t * 1.3) * 0.05 * (1 - land); rice.current.position.y = bob - open * 1.15 - land * 0.1; nori.current.position.y = bob + 0.1 - open * 0.42 - land * 0.1; nori.current.scale.setScalar(mix(1, 1.16, open)); nori.current.visible = a > 0.01; const nv = clamp(a * 12); nori.current.position.x = (1 - nv) * 3; was.current.position.y = bob + 0.3 + open * 0.28 - land * 0.1; fish.current.position.y = bob + 0.45 + open * 1.05 - land * 0.1; fish.current.rotation.x = open * 0.22
    const off = part(h, 0.2, 0.9); sticks.current.position.set(-off * 1.5, off * 7, 0); plate.current.position.y = mix(-4.6, -0.6, land); plate.current.visible = a > 0.6
  })
  return <group ref={all}><group ref={rice}><Rice n={620} /></group><group ref={was}><Wasabi /></group><group ref={nori}><Nori hw={0.5} hh={0.5} /></group><group ref={fish}><Neta kind="salmon" /></group><group ref={sticks}><Chopstick position={[-0.05, 0.42, 0.56]} rotation={[0.5, 0, 0.8]} /><Chopstick position={[0.12, 0.4, -0.52]} rotation={[-0.1, 0, 0.76]} /></group><group ref={plate}><Plate tier="black" scale={1.15} /></group></group>
}
const GAP = 3.7, RUN = DISHES.length * GAP
function Belt({ taken, onTake, scroll }) {
  const row = useRef(), links = useRef(), [hot, setHot] = useState(null), gone = useRef({}), x = useRef(0), { size } = useThree(), tall = size.width < size.height
  useFrame(({ clock }, dt) => { x.current += Math.min(dt, 0.05) * (calm ? 0.25 : 0.85) * (hot ? 0.12 : 1)
    row.current.children.forEach((g, i) => { const id = DISHES[i].id, k = gone.current[id]; let px = ((x.current + i * GAP) % RUN) - RUN / 2; if (k !== undefined) { gone.current[id] = k + dt * 1.6; const q = Math.min(1, gone.current[id]); g.position.set(px * (1 - q * 0.6), Math.sin(q * 3.14) * 2.4 - q * 3.2, q * 6.5); g.scale.setScalar(1 - q * 0.35); if (q >= 1) g.visible = false; if (gone.current[id] > 2.4) { delete gone.current[id]; g.visible = true } return } g.visible = true; g.position.set(px, 0, 0); const s = hot === id ? 1.1 : 1; g.scale.setScalar(mix(g.scale.x, s, 0.2)); g.position.y = (g.scale.x - 1) * 2 })
    links.current.children.forEach((m, i) => { m.position.x = ((x.current + i * 0.94) % 28.2) - 14.1 }) })
  const take = (d) => { if (gone.current[d.id] !== undefined) return; gone.current[d.id] = 0; setHot(null); document.body.style.cursor = ''; onTake(d.id) }
  const top = wood('#b8773f', '#5a2f12', 6), pit = wood('#7a4a26', '#35190a', 5)
  return <group><mesh position-y={-0.16} receiveShadow><boxGeometry args={[34, 0.2, 3.7]} /><meshStandardMaterial color="#2b2728" roughness={0.5} metalness={0.4} /></mesh><group ref={links}>{Array.from({ length: 30 }, (_, i) => <mesh key={i} position-y={-0.045} receiveShadow><boxGeometry args={[0.88, 0.05, 3.3]} /><meshStandardMaterial color={i % 2 ? '#4a4445' : '#565051'} roughness={0.38} metalness={0.6} /></mesh>)}</group>
    {[1, -1].map((s) => <group key={s}><mesh position={[0, -0.02, s * 1.93]} castShadow receiveShadow><boxGeometry args={[34, 0.34, 0.2]} /><meshStandardMaterial color="#d8a94b" metalness={0.85} roughness={0.32} /></mesh><mesh position={[0, -0.12, s * 5.3]} receiveShadow rotation-y={0}><boxGeometry args={[34, 0.3, 6.6]} /><meshStandardMaterial map={s > 0 ? top : pit} roughness={0.42} /></mesh></group>)}
    <group ref={row}>{DISHES.map((d) => <group key={d.id} onClick={(e) => { e.stopPropagation(); if (e.delta < 9) take(d) }} onPointerOver={(e) => { e.stopPropagation(); setHot(d.id); document.body.style.cursor = 'pointer' }} onPointerOut={() => { setHot(null); document.body.style.cursor = '' }}><mesh position-y={0.7} visible={false}><cylinderGeometry args={[1.7, 1.7, 1.8, 12]} /></mesh><Served dish={d} hot={!tall} /></group>)}</group></group>
}
function Rig({ scroll, setPlace }) {
  const place = useRef('')
  useFrame(({ camera, pointer, size, scene }, dt) => {
    scroll.read(); if (scroll.place !== 'room') scene.environmentIntensity = 0.62; const p = scroll.place, tall = size.width < size.height; if (p !== place.current) { place.current = p; setPlace(p) }
    if (p === 'nigiri') { camera.fov = 34; camera.position.set(0, 0, 12); camera.up.set(0, 1, 0); camera.lookAt(0, 0, 0); camera.clearViewOffset() }
    if (p === 'belt') { camera.fov = tall ? 50 : 36; const b = scroll.belt; camera.position.set(mix(-1.5, 1.5, b) + pointer.x * 0.5, tall ? mix(13, 11, b) : mix(8.4, 6.6, b), tall ? 11 : mix(11.5, 10.6, b)); camera.lookAt(mix(-0.6, 0.6, b), tall ? 0 : 0.1, tall ? 0.6 : 1); camera.setViewOffset(size.width, size.height, 0, size.height * (tall ? 0.04 : -0.07), size.width, size.height) }
    if (p !== 'room') camera.updateProjectionMatrix()
  })
  return null
}
export default function Stage({ scroll, taken, onTake, room }) {
  const [place, setPlace] = useState('nigiri')
  return <Canvas shadows dpr={[1, 1.6]} camera={{ fov: 34, near: 0.1, far: 90, position: [0, 0, 12] }} gl={{ alpha: true, antialias: true }} frameloop={place === 'none' ? 'demand' : 'always'} onCreated={({ gl }) => { gl.toneMapping = THREE.NeutralToneMapping; gl.toneMappingExposure = 0.94 }}>
    <Glow /><Rig scroll={scroll} setPlace={setPlace} /><Wake scroll={scroll} setPlace={setPlace} />
    {place !== 'room' && <><ambientLight intensity={0.35} /><directionalLight key={place} position={[4, 9, 6]} intensity={2.4} castShadow shadow-mapSize={[1536, 1536]} shadow-bias={-0.0006} shadow-normalBias={0.03}><orthographicCamera attach="shadow-camera" args={place === 'belt' ? [-13, 13, 8, -8, 1, 30] : [-5, 5, 5, -5, 1, 24]} /></directionalLight><directionalLight position={[-6, 3, -4]} intensity={0.9} color="#ffd9c0" /></>}
    <group visible={place === 'nigiri'}><Nigiri scroll={scroll} /></group>
    {place === 'belt' && <Belt taken={taken} onTake={onTake} scroll={scroll} />}
    {place === 'room' && <Room {...room} scroll={scroll} />}</Canvas>
}
// While the page covers the canvas nothing is drawn, so listen for the scroll that brings it back
function Wake({ scroll, setPlace }) { const { invalidate } = useThree(); useEffect(() => { const f = () => { scroll.read(); setPlace(scroll.place); invalidate() }; addEventListener('scroll', f, { passive: true }); addEventListener('resize', f); return () => { removeEventListener('scroll', f); removeEventListener('resize', f) } }, []); return null }
