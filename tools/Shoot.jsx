// Takes the menu pictures from the 3D models. Only used while building the pictures
import { useEffect, useState } from 'react'
import { Canvas, useThree } from '@react-three/fiber'
import { DISHES } from '../shared.js'
import { Served } from '../src/three/Food.jsx'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import * as THREE from 'three'
const Set = () => { const { gl, scene, camera } = useThree(); useEffect(() => { scene.environment = new THREE.PMREMGenerator(gl).fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.62; camera.lookAt(0, 0.36, 0); window.snap = () => gl.domElement.toDataURL('image/png') }, []); return null }
export default function Shoot() { const [i, set] = useState(0); useEffect(() => { window.show = set }, []); return <div style={{ width: 900, height: 620 }}><Canvas shadows dpr={1} camera={{ fov: 24, position: [0, 4.4, 7.6] }} gl={{ alpha: true, preserveDrawingBuffer: true, antialias: true }} onCreated={({ gl }) => { gl.toneMapping = THREE.NeutralToneMapping; gl.toneMappingExposure = 0.94 }}><Set /><ambientLight intensity={0.35} /><directionalLight position={[4, 9, 6]} intensity={2.4} castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0006} shadow-normalBias={0.03}><orthographicCamera attach="shadow-camera" args={[-3, 3, 3, -3, 1, 20]} /></directionalLight><Served key={i} dish={DISHES[i]} /></Canvas></div> }
