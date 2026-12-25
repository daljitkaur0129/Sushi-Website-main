// Shapes and surfaces for the food, all made in code
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
const memo = {}; export const once = (k, f) => (memo[k] ??= f())
let s = 7; export const rnd = (a = 0, b = 1) => { s = (s * 48271) % 2147483647; return a + ((b - a) * s) / 2147483647 }
const pow = (v, e) => Math.sign(v) * Math.abs(v) ** e
// A rounded block: a ball pushed towards a box
export function pebble(l, h, w, e = 0.5, seg = 48, shape) {
  const g = new THREE.SphereGeometry(1, seg, Math.round(seg / 2)), p = g.attributes.position, u = g.attributes.uv
  for (let i = 0; i < p.count; i++) { let x = pow(p.getX(i), e) * l * 0.5, y = pow(p.getY(i), e) * h * 0.5, z = pow(p.getZ(i), e) * w * 0.5; u.setXY(i, x / l + 0.5, z / w + 0.5); if (shape) [x, y, z] = shape(x, y, z); p.setXYZ(i, x, y, z) }
  g.computeVertexNormals(); return g
}
// Rice is hundreds of real little grains around a soft middle
export const rice = (l, h, w, n) => once(`rice${l}${h}${w}${n}`, () => {
  const grain = new THREE.CapsuleGeometry(0.034, 0.075, 2, 6), parts = [], m = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color()
  const paint = (g, v) => { const a = new Float32Array(g.attributes.position.count * 3); c.setRGB(v, v * 0.985, v * 0.945); for (let i = 0; i < a.length; i += 3) c.toArray(a, i); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g }
  parts.push(paint(pebble(l * 0.97, h * 0.95, w * 0.95, 0.62, 28), 0.9))
  for (let i = 0; i < n; i++) { const y = 1 - (2 * (i + 0.5)) / n, r = Math.sqrt(1 - y * y), a = i * 2.39996, x = Math.cos(a) * r, z = Math.sin(a) * r; q.setFromEuler(new THREE.Euler(rnd(0, 6.3), rnd(0, 6.3), rnd(0, 6.3))); const k = rnd(0.85, 1.15); m.compose(new THREE.Vector3(pow(x, 0.62) * l * 0.5, pow(y, 0.62) * h * 0.5, pow(z, 0.62) * w * 0.5), q, new THREE.Vector3(k, k, k)); parts.push(paint(grain.clone().applyMatrix4(m), rnd(0.93, 1))) }
  return mergeGeometries(parts.map((g) => (g.index ? g.toNonIndexed() : g)))
})
const canvas = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t }
export const skin = (kind) => once('skin' + kind, () => canvas(1024, 512, (x, w, h) => {
  const base = { salmon: ['#ff7a3c', '#f4481f'], tuna: ['#c81f38', '#94102a'], ebi: ['#fff3e8', '#ffe1cf'] }[kind], g = x.createLinearGradient(0, 0, w * 0.3, h); g.addColorStop(0, base[0]); g.addColorStop(1, base[1]); x.fillStyle = g; x.fillRect(0, 0, w, h)
  if (kind === 'ebi') { for (let i = 0; i < 8; i++) { x.fillStyle = `rgba(255,${96 + (i % 2) * 24},52,.88)`; x.beginPath(); const X = 60 + i * 124; x.moveTo(X, 0); x.bezierCurveTo(X + 46, h * 0.3, X + 46, h * 0.7, X, h); x.lineTo(X + 54, h); x.bezierCurveTo(X + 108, h * 0.7, X + 108, h * 0.3, X + 54, 0); x.fill() } }
  else { x.lineCap = 'round'; for (let i = -2; i < 17; i++) { const X = i * 72 + 10, bend = 90; for (const [lw, a] of [[kind === 'salmon' ? 17 : 6, 0.26], [kind === 'salmon' ? 8 : 2.5, kind === 'salmon' ? 0.8 : 0.3]]) { x.strokeStyle = kind === 'salmon' ? `rgba(255,224,196,${a})` : `rgba(255,140,140,${a})`; x.lineWidth = lw; x.beginPath(); x.moveTo(X, -10); x.bezierCurveTo(X + bend, h * 0.25, X + bend * 1.15, h * 0.72, X + 24, h + 10); x.stroke() } } }
  for (let i = 0; i < 1600; i++) { x.fillStyle = `rgba(255,255,255,${rnd(0, 0.07)})`; x.fillRect(rnd(0, w), rnd(0, h), rnd(2, 14), 1.5) }
}))
export const wood = (a, b, planks = 1) => once('wood' + a + planks, () => { const t = canvas(1024, 1024, (x, w, h) => { const pw = w / planks; for (let i = 0; i < planks; i++) { x.fillStyle = a; x.fillRect(i * pw, 0, pw, h); x.fillStyle = `rgba(0,0,0,${rnd(0, 0.13)})`; x.fillRect(i * pw, 0, pw, h); for (let k = 0; k < 70 / Math.sqrt(planks); k++) { x.strokeStyle = b; x.globalAlpha = rnd(0.06, 0.3); x.lineWidth = rnd(0.6, 3); const X = i * pw + rnd(0, pw); x.beginPath(); x.moveTo(X, 0); x.bezierCurveTo(X + rnd(-14, 14), h * 0.3, X + rnd(-14, 14), h * 0.7, X + rnd(-6, 6), h); x.stroke() } x.globalAlpha = 1; if (planks > 1) { x.fillStyle = 'rgba(20,8,4,.5)'; x.fillRect(i * pw, 0, 2.5, h); x.fillRect(i * pw, rnd(0, h), pw, 2.5) } } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t })
export const tatami = () => once('tatami', () => canvas(512, 512, (x, w, h) => { x.fillStyle = '#c9c08a'; x.fillRect(0, 0, w, h); for (let i = 0; i < h; i += 4) { x.fillStyle = `rgba(90,96,40,${rnd(0.08, 0.3)})`; x.fillRect(0, i, w, 1.6) } for (const X of [0, w / 2 - 12]) { x.fillStyle = '#33292a'; x.fillRect(X, 0, 14, h) } x.fillRect(w - 14, 0, 14, h) }))
export const label = (lines, o = {}) => { const { w = 512, h = 256, bg = '#fffaf2', fg = '#33292a', font = '96px "Dela Gothic One"', round = 0, line } = o; return canvas(w, h, (x) => { x.clearRect(0, 0, w, h); x.fillStyle = bg; x.beginPath(); x.roundRect(4, 4, w - 8, h - 8, round); x.fill(); if (line) { x.strokeStyle = line; x.lineWidth = 8; x.stroke() } x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle'; [].concat(lines).forEach((t, i, a) => { x.font = Array.isArray(font) ? font[i] : font; let f = x.font; while (x.measureText(t).width > w - 50) { const n = parseFloat(f.match(/[\d.]+px/)[0]) - 4; f = f.replace(/[\d.]+px/, n + 'px'); x.font = f } x.fillText(t, w / 2, (h * (i + 1)) / (a.length + 1) + 4) }) }) }
export const kanji = (t, fg) => canvas(256, 256 * t.length, (x, w) => { x.fillStyle = fg; x.font = '190px "Dela Gothic One", sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; [...t].forEach((c, i) => x.fillText(c, w / 2, 128 + i * 256)) })
export const lathe = (pts, seg = 64) => once('lathe' + pts.join('|') + seg, () => new THREE.LatheGeometry(new THREE.SplineCurve(pts.map((p) => new THREE.Vector2(...p))).getPoints(40).map((v) => new THREE.Vector2(Math.max(0.0001, v.x), v.y)), seg))
export const tube = (pts, r, seg = 64, closed) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), closed), seg, r, 10, closed)
export { mergeGeometries, THREE }
