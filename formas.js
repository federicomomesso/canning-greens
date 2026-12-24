// Constructor de geometría: casas, árboles, autos, columnas y juegos, hechos por código.
import * as THREE from './vendor/three.module.min.js';
import { M } from './luz.js';
const V3 = THREE.Vector3, v3 = (x, y, z) => new V3(x, y, z), col = c => c.isColor ? c : new THREE.Color(c);
let s = 3; const azar = () => (s = (s * 16807) % 2147483647) / 2147483647;

// tipo: 0 superficie, 1 vidrio con ambiente detrás, 2 metal o pintura de auto, 3 luz encendida, 4 agua, 5 interior iluminado, 6 vidrio limpio
export class Obra {
  constructor() { this.P = []; this.N = []; this.U = []; this.C = []; this.A = []; this.X = []; this.D = []; this.m = new THREE.Matrix4(); this.nm = new THREE.Matrix3(); this.d = [0, 0, 0, -1]; }
  en(x, y, z, ry, f, rx = 0, rz = 0, e = 1) { const a = this.m.clone(), b = this.nm.clone(); this.m.multiply(new THREE.Matrix4().compose(v3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), v3(e, e, e))); this.nm.getNormalMatrix(this.m); f(this); this.m = a; this.nm = b; return this; }
  pieza(d, f) { const a = this.d; this.d = d; f(this); this.d = a; return this; }
  v(p, n, u, w, c, capa, tipo, x) { p = p.clone().applyMatrix4(this.m); n = n.clone().applyMatrix3(this.nm).normalize(); this.P.push(p.x, p.y, p.z); this.N.push(n.x, n.y, n.z); this.U.push(u, w); this.C.push(c.r, c.g, c.b); this.A.push(capa, tipo); this.X.push(...x); this.D.push(...this.d); }
  // Rectángulo: origen, dos direcciones y medidas
  cara(o, u, v, w, h, capa, c, tipo = 0, x = [0, 0, 0], uo = 0, vo = 0) {
    c = col(c); const n = u.clone().cross(v).normalize(), a = o, b = o.clone().addScaledVector(u, w), d = o.clone().addScaledVector(v, h), e = b.clone().addScaledVector(v, h), q = (p, i, j) => this.v(p, n, uo + i * w, vo + j * h, c, capa, tipo, x);
    q(a, 0, 0); q(b, 1, 0); q(e, 1, 1); q(a, 0, 0); q(e, 1, 1); q(d, 0, 1);
  }
  caja(w, h, d, x, y, z, capa, c, tipo = 0, ex = [0, 0, 0]) {
    const a = w / 2, b = d / 2, i = v3(1, 0, 0), j = v3(0, 1, 0), k = v3(0, 0, 1), I = v3(-1, 0, 0), K = v3(0, 0, -1);
    this.cara(v3(x - a, y, z + b), i, j, w, h, capa, c, tipo, ex, x - a, y); this.cara(v3(x + a, y, z - b), I, j, w, h, capa, c, tipo, ex, -x - a, y);
    this.cara(v3(x + a, y, z + b), K, j, d, h, capa, c, tipo, ex, -z - b, y); this.cara(v3(x - a, y, z - b), k, j, d, h, capa, c, tipo, ex, z - b, y);
    this.cara(v3(x - a, y + h, z + b), i, K, w, d, capa, c, tipo, ex, x - a, -z - b); if (y > .3) this.cara(v3(x - a, y, z - b), i, k, w, d, capa, c, tipo, ex, x - a, z - b);
    return this;
  }
  tubo(p, q, r0, r1, n, capa, c, tipo = 0) {
    c = col(c); const e = q.clone().sub(p), L = e.length(); e.normalize(); const a = Math.abs(e.y) > .9 ? v3(1, 0, 0) : v3(0, 1, 0), u = a.clone().cross(e).normalize(), w = e.clone().cross(u);
    const pt = (i, t) => { const g = i / n * 6.28318, k = u.clone().multiplyScalar(Math.cos(g)).addScaledVector(w, Math.sin(g)); return [(t ? q : p).clone().addScaledVector(k, t ? r1 : r0), k]; };
    for (let i = 0; i < n; i++) { const [a0, n0] = pt(i, 0), [b0, m0] = pt(i + 1, 0), [a1, n1] = pt(i, 1), [b1, m1] = pt(i + 1, 1), U = i / n * 1.2, W = (i + 1) / n * 1.2, z = [0, 0, 0], f = (P, N, x, y) => this.v(P, N, x, y, c, capa, tipo, z);
      f(a0, n0, U, 0); f(b0, m0, W, 0); f(b1, m1, W, L); f(a0, n0, U, 0); f(b1, m1, W, L); f(a1, n1, U, L); }
    return this;
  }
  de(g, x, y, z, capa, c, tipo = 0, e = [1, 1, 1]) { c = col(c); g = g.index ? g.toNonIndexed() : g; const p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv; for (let i = 0; i < p.count; i++) this.v(v3(p.getX(i) * e[0] + x, p.getY(i) * e[1] + y, p.getZ(i) * e[2] + z), v3(n.getX(i) / e[0], n.getY(i) / e[1], n.getZ(i) / e[2]), u ? u.getX(i) : 0, u ? u.getY(i) : 0, c, capa, tipo, [0, 0, 0]); return this; }
  fin() {
    const g = new THREE.BufferGeometry(), f = (n, a, k) => g.setAttribute(n, new THREE.Float32BufferAttribute(a, k));
    f('position', this.P, 3); f('normal', this.N, 3); f('uv', this.U, 2); f('aC', this.C, 3); f('aA', this.A, 2); f('aX', this.X, 3); if (this.d[3] !== -1 || this.D.some((v, i) => i % 4 === 3 && v !== -1)) f('aD', this.D, 4);
    g.computeBoundingBox(); return g;
  }
}

const NEGRO = '#22242a', LUZCALIDA = '#ffd9a0';
// Pared con aberturas reales: hueco, mocheta, marco y vidrio retirado del filo.
// ab: [u, v, ancho, alto, clase]  clase: v ventana, p puerta, g portón, c corredera
let simple = false;
function pared(O, o, u, w, h, capa, c, ab = [], real) {
  const y = v3(0, 1, 0), n = u.clone().cross(y), at = (a, b, z = 0) => o.clone().addScaledVector(u, a).addScaledVector(y, b).addScaledVector(n, z), uo = o.dot(u);
  const xs = [0, w, ...ab.flatMap(a => [a[0], a[0] + a[2]])].sort((a, b) => a - b), ys = [0, h, ...ab.flatMap(a => [a[1], a[1] + a[3]])].sort((a, b) => a - b);
  for (let i = 0; i < xs.length - 1; i++) for (let j = 0; j < ys.length - 1; j++) {
    const a = xs[i], b = ys[j], W = xs[i + 1] - a, H = ys[j + 1] - b; if (W < .002 || H < .002) continue; const mx = a + W / 2, my = b + H / 2;
    if (ab.some(q => mx > q[0] && mx < q[0] + q[2] && my > q[1] && my < q[1] + q[3])) continue;
    O.cara(at(a, b), u, y, W, H, capa, c, 0, undefined, uo + a, o.y + b); if (real) O.cara(at(a + W, b, -.2), u.clone().negate(), y, W, H, M.revoque, '#efe9de', 5);
  }
  for (const [a, b, W, H, k] of ab) {
    if (simple) { const [cp, cc, tt] = k === 'p' ? [M.madera, '#9c7a5c', 0] : k === 'g' ? [M.liso, '#6e6a66', 0] : [M.liso, '#ffffff', 1]; O.cara(at(a, b, -.06), u, y, W, H, cp, cc, tt, [W, H, azar()]); continue; }
    const R = .13, m = n.clone().negate(), iu = u.clone().negate(), F = (x, yy, ww, hh, z, cc = NEGRO, t = 2, d = .05) => { O.cara(at(x, yy, z), u, y, ww, hh, M.liso, cc, t); O.cara(at(x + ww, yy, z - d), n, y, d, hh, M.liso, cc, t); O.cara(at(x, yy, z), m, y, d, hh, M.liso, cc, t); O.cara(at(x, yy + hh, z), u, m, ww, d, M.liso, cc, t); };
    O.cara(at(a, b), m, y, R, H, capa, c); O.cara(at(a + W, b, -R), n, y, R, H, capa, c); O.cara(at(a, b, -R), n.clone(), u, 0, 0, capa, c);
    O.cara(at(a, b + H, -R), u, n, W, R, capa, c); O.cara(at(a, b), u, m, W, R, M.hormigon, '#cfcac0');
    if (k === 'p') { O.cara(at(a, b, -R), u, y, W, H, M.madera, '#9c7a5c'); F(a, b, .06, H, -R + .04); F(a + W - .06, b, .06, H, -R + .04); F(a, b + H - .06, W, .06, -R + .04); O.caja; const q = at(a + W - .18, b + .95, -R + .05); O.tubo(q, q.clone().addScaledVector(y, .5), .018, .018, 6, M.liso, '#c9c6c0', 2); continue; }
    if (k === 'g') { for (let i = 0; i < 5; i++) { O.cara(at(a, b + H * i / 5 + .015, -R + .02), u, y, W, H / 5 - .03, M.madera, '#6e6a66', 0, undefined, 0, i * .7); } O.cara(at(a, b, -R), u, y, W, H, M.liso, '#1c1c1e'); continue; }
    const e = [W, H, azar()]; O.cara(at(a, b, -R + .015), u, y, W, H, M.liso, '#ffffff', real ? 6 : 1, e); if (real) O.cara(at(a + W, b, -R - .01), iu, y, W, H, M.liso, '#ffffff', 6, e);
    const g = .055; F(a, b, W, g, -R + .05); F(a, b + H - g, W, g, -R + .05); F(a, b, g, H, -R + .05); F(a + W - g, b, g, H, -R + .05); const t = Math.max(1, Math.round(W / 1.25)); for (let i = 1; i < t; i++) F(a + W * i / t - g / 2, b, g, H, -R + .045);
  }
}
// Volumen con cuatro paredes. f frente (+z), d fondo, i izquierda, e derecha
function volumen(O, { x, z, w, d, y = 0, h, capa = M.revoque, c = '#f3efe7', f = [], b = [], i = [], e = [], real }) {
  pared(O, v3(x - w / 2, y, z + d / 2), v3(1, 0, 0), w, h, capa, c, f, real); pared(O, v3(x + w / 2, y, z - d / 2), v3(-1, 0, 0), w, h, capa, c, b, real);
  pared(O, v3(x + w / 2, y, z + d / 2), v3(0, 0, -1), d, h, capa, c, e, real); pared(O, v3(x - w / 2, y, z - d / 2), v3(0, 0, 1), d, h, capa, c, i, real);
}
function losa(O, x, z, w, d, y, vuelo = .12, c = '#efebe3', parapeto = .32) {
  const W = w + vuelo * 2, D = d + vuelo * 2; O.caja(W, .2, D, x, y, z, M.revoque, c);
  if (parapeto && !simple) { const t = .16, q = y + .2; O.caja(W, parapeto, t, x, q, z + D / 2 - t / 2, M.revoque, c); O.caja(W, parapeto, t, x, q, z - D / 2 + t / 2, M.revoque, c); O.caja(t, parapeto, D - 2 * t, x - W / 2 + t / 2, q, z, M.revoque, c); O.caja(t, parapeto, D - 2 * t, x + W / 2 - t / 2, q, z, M.revoque, c); O.cara(v3(x - W / 2 + t, q + .01, z + D / 2 - t), v3(1, 0, 0), v3(0, 0, -1), W - 2 * t, D - 2 * t, M.hormigon, '#8f8d88'); }
}
function dosAguas(O, x, z, w, d, y, alto, vuelo = .45) {       // cumbrera a lo largo de z
  const a = w / 2 + vuelo, D = d + vuelo * 2, k = alto * (1 + vuelo / (w / 2)), L = Math.hypot(a, k), y0 = y + alto - k;
  for (const q of [-1, 1]) { const p = v3(x + q * a, y0 + .12, z + q * D / 2), u = v3(0, 0, -q), v = v3(-q * a, k, 0).normalize(); O.cara(p, u, v, D, L, M.teja, '#ffffff'); O.cara(p.clone().add(v3(0, -.14, -q * D)), u.clone().negate(), v3(-q * a, k, 0).normalize(), D, L, M.madera, '#7a5236'); O.cara(p.clone().add(v3(0, -.16, 0)), u, v3(0, 1, 0), D, .17, M.madera, '#5a3c28');
    for (const e of [-1, 1]) { const g = v3(x, y0 + .12 + k, z + e * D / 2), b = v3(x + q * a, y0 + .12, z + e * D / 2); O.tubo(b, g, .09, .09, 4, M.madera, '#5a3c28'); } }
  for (const e of [-1, 1]) { const c = col('#f0e9dc'), n = v3(0, 0, e), A = v3(x - w / 2, y, z + e * d / 2), B = v3(x + w / 2, y, z + e * d / 2), C = v3(x, y + alto, z + e * d / 2), T = e > 0 ? [A, B, C] : [B, A, C]; for (const t of T) O.v(t, n, t.x, t.y, c, M.revoque, 0, [0, 0, 0]); }
  O.tubo(v3(x, y0 + .14 + k, z - D / 2), v3(x, y0 + .14 + k, z + D / 2), .12, .12, 7, M.teja, '#e8d8d0');
}
function acceso(O, prof = 5) {      // entrada de auto, sendero, medianera, pileta del fondo
  O.caja(3.2, .05, prof + 3, -3, -.02, -prof / 2 + 1.4, M.baldosa, '#d9d4ca'); O.caja(1.3, .05, prof + 1, 1.45, -.02, -prof / 2 + .5, M.baldosa, '#cfc9be');
  O.caja(.14, 1.7, 13, -5.95, 0, -17.8, M.revoque, '#d8d2c6'); O.caja(11.9, 1.7, .14, 0, 0, -24.3, M.revoque, '#d8d2c6');
}
const pileta = O => { O.caja(6.4, .06, 4.2, 0, -.02, -21, M.baldosa, '#e6e1d7'); O.cara(v3(-2.6, .055, -19.6), v3(1, 0, 0), v3(0, 0, -1), 5.2, 2.8, M.liso, '#1f7f93', 4); };

const PLANOS = [
  O => { // Moderna de una planta con alero de hormigón y madera
    volumen(O, { x: 1.2, z: -11, w: 7.2, d: 11, h: 2.9, c: '#f4f1ea', f: [[.5, 0, 1.1, 2.3, 'p'], [2.4, .05, 4.1, 2.4, 'c']], b: [[1, 0, 4.6, 2.35, 'c']], e: [[2, 1, 1.6, 1.2, 'v'], [6, 1, 1.6, 1.2, 'v']], i: [[7.5, 1.5, 1.8, .7, 'v']] });
    volumen(O, { x: -3.9, z: -10, w: 3, d: 7, h: 2.6, capa: M.ladrillo, c: '#ffffff', f: [[.2, 0, 2.6, 2.2, 'g']] }); losa(O, 1.2, -10.4, 7.2, 12.4, 2.9, .3, '#e9e5dc'); losa(O, -3.9, -10, 3, 7, 2.6, .05, '#e9e5dc', .2);
    O.caja(.22, 2.9, .22, 4.7, 0, -4.4, M.hormigon, '#d8d4cb'); O.caja(.1, 2.6, 1.3, -2.45, 0, -5, M.madera, '#a58a72'); O.caja(.8, 1.2, .8, 3.6, 3.1, -14, M.ladrillo, '#fff'); acceso(O); pileta(O);
  },
  O => { // Dos plantas, volumen blanco sobre base de ladrillo
    volumen(O, { x: .3, z: -10.6, w: 9, d: 9.4, h: 2.8, capa: M.ladrillo, c: '#fffaf4', f: [[.4, 0, 2.7, 2.25, 'g'], [4.1, 0, 1.1, 2.3, 'p'], [5.8, .1, 2.6, 2.2, 'c']], b: [[1, 0, 5, 2.35, 'c']], e: [[3, 1, 2, 1.2, 'v']], i: [[4, 1.2, 1.4, .9, 'v']] }); losa(O, .3, -10.6, 9, 9.4, 2.8, .1, '#e9e5dc', .12);
    volumen(O, { x: 1, z: -9.7, w: 7.6, d: 8, y: 3, h: 2.75, c: '#f7f5f0', f: [[.8, .35, 2.4, 2, 'c'], [4.3, .35, 2.5, 2, 'c']], b: [[1.2, .9, 2, 1.3, 'v'], [4.6, .9, 2, 1.3, 'v']], e: [[2, 1.1, 1.4, 1, 'v']], i: [[4, 1.1, 1.8, 1, 'v']] }); losa(O, 1, -9.7, 7.6, 8, 5.75, .18, '#f2efe8', .25);
    O.caja(7.6, .05, .04, 1, 4, -5.62, M.liso, NEGRO, 2); if (!simple) for (let i = 0; i < 26; i++) O.caja(.025, .95, .025, -2.7 + i * .296, 3.05, -5.62, M.liso, NEGRO, 2); acceso(O);
  },
  O => { // Tradicional de tejas con galería
    volumen(O, { x: .6, z: -11, w: 8.4, d: 10, h: 2.75, c: '#f1e7d6', f: [[.8, .9, 1.7, 1.3, 'v'], [3.4, 0, 1.1, 2.2, 'p'], [5.6, .9, 1.9, 1.3, 'v']], b: [[2, 0, 4, 2.2, 'c']], e: [[2, 1, 1.5, 1.2, 'v'], [6, 1, 1.5, 1.2, 'v']], i: [[2, 1, 1.5, 1.2, 'v'], [6, 1, 1.5, 1.2, 'v']] }); dosAguas(O, .6, -11, 8.4, 10, 2.75, 1.9);
    for (const x of [-3.3, -.6, 2, 4.6]) O.caja(.2, 2.35, .2, x, 0, -3.9, M.madera, '#7c5233'); O.caja(8.5, .2, .2, .65, 2.35, -3.9, M.madera, '#7c5233');
    { const u = v3(1, 0, 0), v = v3(0, .8, -2.35), L = v.length(); O.cara(v3(-4, 2.5, -3.5), u, v.clone().normalize(), 9.2, L, M.teja, '#fff'); O.cara(v3(5.2, 2.44, -3.5), u.clone().negate(), v.clone().normalize(), 9.2, L, M.madera, '#6b472e'); } O.caja(9, .08, 2.6, .6, 0, -4.8, M.baldosa, '#c9a58a'); O.caja(.9, 2.6, .9, -2.2, 3, -13, M.ladrillo, '#fff'); acceso(O, 4); pileta(O);
  },
  O => { // Cubo gris oscuro y madera
    volumen(O, { x: 2, z: -10.4, w: 5.6, d: 10.6, h: 5.7, c: '#5a5d60', f: [[.6, 0, 1.15, 2.3, 'p'], [2.4, .1, 2.6, 2.3, 'c'], [.9, 3.4, 3.8, 1.5, 'c']], b: [[.8, 0, 4, 2.4, 'c'], [1, 3.5, 3, 1.4, 'v']], e: [[3, 3.6, 2, 1.2, 'v'], [3, 1, 2, 1.2, 'v']], i: [[2, 3.8, 1.4, 1, 'v'], [6.5, 3.8, 1.4, 1, 'v']] }); losa(O, 2, -10.4, 5.6, 10.6, 5.7, .06, '#4c4f52', .2);
    volumen(O, { x: -2.9, z: -9.4, w: 4.2, d: 8.6, h: 2.9, capa: M.madera, c: '#c9baa9', f: [[.6, 0, 3, 2.3, 'g']], b: [[.6, 0, 3, 2.3, 'c']], i: [[3, 1.4, 2.2, .8, 'v']] }); losa(O, -2.9, -9.4, 4.2, 8.6, 2.9, .1, '#4c4f52', .2); O.caja(3.4, .16, 1.6, 1.2, 2.6, -4.5, M.revoque, '#4c4f52'); acceso(O);
  },
  O => { // L de una planta, ladrillo y techo a dos aguas
    volumen(O, { x: 2.2, z: -9.6, w: 5, d: 9.6, h: 2.8, capa: M.ladrillo, c: '#fff', f: [[1, .4, 3, 2, 'c']], b: [[1, .9, 2.4, 1.3, 'v']], e: [[2, 1, 1.6, 1.2, 'v'], [6, 1, 1.6, 1.2, 'v']] }); dosAguas(O, 2.2, -9.6, 5, 9.6, 2.8, 1.5, .4);
    volumen(O, { x: -2.6, z: -12.4, w: 5, d: 8, h: 2.7, c: '#efe9dd', f: [[.5, 0, 2.7, 2.2, 'g'], [3.6, 0, 1.05, 2.2, 'p']], b: [[1, 0, 3, 2.2, 'c']], i: [[2, 1.2, 1.6, 1, 'v']] }); losa(O, -2.6, -12.4, 5, 8, 2.7, .25, '#e4dfd4', .2); acceso(O, 7);
  },
];
export const casas = PLANOS.map(f => [false, true].map(q => { simple = q; s = 3; const O = new Obra(); f(O); simple = false; return O.fin(); }));

// La casa elegida: cada parte sabe desde dónde llega y en qué momento encaja. Adentro está amueblada.
export function casaElegida([t0, t1]) {
  const O = new Obra(), t = k => t0 + (t1 - t0) * k, W = 9.6, D = 10, H = 2.95, fx = .4, zc = -11, real = true, i = M.revoque, INT = 5;
  const caja5 = (w, h, d, x, y, z, capa, c) => O.caja(w, h, d, x, y, z, capa, c, INT);
  O.pieza([0, -.6, 0, t(0)], () => { O.caja(W + .6, .24, D + 4.4, fx, -.06, zc + 1.6, M.hormigon, '#d2cec5'); });
  O.pieza([0, 0, -9, t(.04)], () => { O.caja(3.2, .06, 8, -3, -.02, -1.1, M.baldosa, '#dcd7cd'); for (let k = 0; k < 6; k++) O.caja(1.5, .1, .62, 1.45, -.02, .3 - k * .84, M.hormigon, '#dedad1'); });
  const par = (d, o, u, w, h, ab, capa = M.revoque, c = '#f6f3ec') => O.pieza(d, () => pared(O, o, u, w, h, capa, c, ab, real));
  const x0 = fx - W / 2, x1 = fx + W / 2, z1 = zc + D / 2, z0 = zc - D / 2, y = .18;
  par([0, -4.5, 0, t(.12)], v3(x1, y, z0), v3(-1, 0, 0), W, H, [[1, 0, 5.4, 2.4, 'c']]);
  par([-5, .5, 0, t(.17)], v3(x0, y, z0), v3(0, 0, 1), D, H, [[1.6, 1, 1.8, 1.2, 'v']], M.ladrillo, '#ffffff');
  par([5, .5, 0, t(.21)], v3(x1, y, z1), v3(0, 0, -1), D, H, [[2, 1, 2, 1.2, 'v']]);
  O.pieza([0, 0, 0, t(.2)], () => { O.cara(v3(x0, y + .012, z1), v3(1, 0, 0), v3(0, 0, -1), W, D, M.madera, '#c79f78', INT); });
  // Muebles
  O.pieza([0, 3.2, 0, t(.27)], () => { caja5(2.9, .32, .95, 2.3, y + .1, -9.9, i, '#8f8a80'); caja5(2.9, .5, .24, 2.3, y + .38, -10.28, i, '#989388'); for (const q of [.98, 3.62]) caja5(.24, .56, .95, q, y + .1, -9.9, i, '#8f8a80'); for (const [q, c] of [[1.5, '#c06a3e'], [2.9, '#d9cdb8']]) caja5(.5, .42, .16, q, y + .45, -10.02, i, c); caja5(3.4, .02, 2.4, 2.3, y + .015, -8.7, M.campo, '#e8ddc8'); caja5(1.2, .06, .65, 2.3, y + .34, -8.6, M.madera, '#e0b88d'); caja5(1, .3, .45, 2.3, y + .03, -8.6, M.madera, '#6a4730'); });
  O.pieza([0, 3.6, 0, t(.32)], () => { caja5(4.6, .92, .62, 2.6, y, -15.5, i, '#e8e4db'); caja5(4.7, .05, .68, 2.6, y + .92, -15.5, M.hormigon, '#55585c'); caja5(4.6, .7, .36, 2.6, y + 1.65, -15.68, M.madera, '#c2a68a'); caja5(2.2, .05, 1, -.9, y + .74, -13, M.madera, '#dcb084'); for (const a of [-1.8, 0]) for (const b of [-13.4, -12.6]) caja5(.06, .74, .06, a, y, b, M.madera, '#4a3324'); for (const a of [-1.5, -.9, -.3]) for (const b of [-13.8, -12.2]) { caja5(.44, .05, .44, a, y + .45, b, M.madera, '#3b3633'); caja5(.44, .42, .05, a, y + .5, b + Math.sign(b + 13) * .2, M.madera, '#3b3633'); } });
  O.pieza([0, 4, 0, t(.36)], () => { caja5(.12, 2.6, 3.4, -2.2, y, -7.9, i, '#efe8da'); for (const [a, b, h] of [[-.9, -13, 1.75], [2.3, -8.7, 2.05]]) { O.tubo(v3(a, y + h + .3, b), v3(a, y + H, b), .012, .012, 5, M.liso, '#1a1a1a'); O.de(new THREE.SphereGeometry(.21, 16, 10), a, y + h + .15, b, M.liso, LUZCALIDA, 3, [1, .72, 1]); } O.cara(v3(3.2, y + 1.2, z0 + .22), v3(1, 0, 0), v3(0, 1, 0), 0, 0, i, '#fff'); caja5(1.3, .9, .04, -2.12, y + 1.2, -8, M.liso, '#c9764a'); });
  par([0, 1.5, 7, t(.42)], v3(x0, y, z1), v3(1, 0, 0), W, H, [[2.9, 0, 1.2, 2.45, 'p'], [4.6, .02, 4.5, 2.6, 'c']]);
  O.pieza([-6, 0, 2, t(.5)], () => { O.caja(2.7, 3.1, .16, x0 + 1.35, .1, z1 + .1, M.madera, '#cdb49a'); });
  // Cubierta, alero y galería
  O.pieza([0, 9, 0, t(.6)], () => { losa(O, fx, zc, W, D, y + H, .1, '#f1ede4', .3); O.cara(v3(x0, y + H - .01, z0), v3(1, 0, 0), v3(0, 0, 1), W, D, i, '#f7f3ea', INT); });
  O.pieza([0, 7, 6, t(.68)], () => { O.caja(W + .5, .3, 3.1, fx, y + H + .04, z1 + 1.45, M.revoque, '#f3efe6'); O.cara(v3(x0 - .2, y + H + .02, z1), v3(1, 0, 0), v3(0, 0, 1), W + .4, 3, M.madera, '#c4a98c', INT); for (const a of [.2, 1.8, 3.4, 4.8]) O.cara(v3(a, y + H + .012, z1 + 1.3), v3(1, 0, 0), v3(0, 0, 1), .16, .16, M.liso, LUZCALIDA, 3); });
  O.pieza([0, -4, 0, t(.7)], () => { for (const a of [x0 - .05, x1 + .05]) O.caja(.16, H + .1, .16, a, .1, z1 + 2.75, M.liso, '#2a2c30', 2); });
  O.pieza([0, 6, 0, t(.76)], () => { O.caja(.95, 1.5, .8, 3.8, y + H + .2, -13.5, M.ladrillo, '#fff'); O.caja(1.1, .08, .95, 3.8, y + H + 1.75, -13.5, M.hormigon, '#ddd'); });
  // Jardín del frente
  O.pieza([0, -1.2, 0, t(.8)], () => { O.caja(3.4, .34, .7, 3.6, 0, -2.9, M.hormigon, '#cfcabf'); for (const a of [2.6, 4.4]) { O.caja(.5, .5, .5, a - 2, y, z1 + .9, M.hormigon, '#4b4d50'); } O.caja(1.9, .1, .75, 3.3, .48, z1 + 1.5, M.madera, '#b59c84'); O.caja(1.7, .36, .1, 3.3, .13, z1 + 1.5, M.madera, '#5a3c28'); O.caja(1.9, .5, .08, 3.3, .58, z1 + 1.15, M.madera, '#b59c84'); });
  acceso2(O, t(.1)); return O.fin();
}
const acceso2 = (O, t) => O.pieza([0, -2, 0, t], () => { O.caja(.14, 1.7, 13, -5.95, 0, -17.8, M.revoque, '#d8d2c6'); O.caja(.14, 1.7, 13, 5.95, 0, -17.8, M.revoque, '#d8d2c6'); O.caja(11.9, 1.7, .14, 0, 0, -23.7, M.revoque, '#d8d2c6'); });

// Árbol: tronco con ramas y copa de ramitas repartidas sobre varios lóbulos
export function arbol({ alto, copa, tronco = .16, ramas = 5, celda = 0, tam = .62 }, cartas, grande) {
  const O = new Obra(), y1 = alto * .42;let a = v3(0, -.1, 0); const n = grande > 1.6 ? 4 : 7;
  { const L = grande > 1.6 ? 3 : 7, eje = q => v3(Math.sin(q * 2.6) * .16 * q, -.1 + (y1 + .1) * q, Math.sin(q * 3.7 + 1) * .1 * q), rad = q => tronco * (1 - .5 * q + .7 * Math.exp(-q * 13)), c = col('#b9a68f'), pt = (i, q) => { const g = i / n * 6.28318; return [eje(q).add(v3(Math.cos(g) * rad(q), 0, Math.sin(g) * rad(q))), v3(Math.cos(g), .1, Math.sin(g))]; };
    for (let j = 0; j < L; j++) for (let i = 0; i < n; i++) for (const [di, dj] of [[0, 0], [1, 1], [1, 0], [0, 0], [0, 1], [1, 1]]) { const [p, m] = pt(i + di, (j + dj) / L); O.v(p, m, (i + di) / n * 1.2, y1 * (j + dj) / L, c, M.corteza, 0, [0, 0, 0]); } a = eje(1); }
  copa.slice(0, grande > 1.6 ? 3 : 9).forEach(([r, x, y, z], k) => { if (k < ramas) O.tubo(a.clone().add(v3(0, -.12 * k, 0)), v3(x * .85, y - r * .1, z * .85), tronco * .42, .02, n - 2, M.corteza, '#a8967f'); });
  const P = [], N = [], U = [], C = [], vol = copa.reduce((q, c) => q + c[0] * c[0], 0), cy = copa.reduce((q, c) => q + c[2], 0) / copa.length, rm = Math.max(...copa.map(c => Math.hypot(c[1], c[3]) + c[0]));
  for (const [r, x, y, z, ey = .86] of copa) for (let i = 0, m = Math.round(cartas * r * r / vol); i < m; i++) {
    const u = 1 - 2 * (i + .5) / m, g = i * 2.39996, q = Math.sqrt(1 - u * u), d = v3(Math.cos(g) * q, u, Math.sin(g) * q), k = r * (.42 + .82 * azar()), c = v3(x + d.x * k, y + d.y * k * ey, z + d.z * k);
    const nn = d.clone().add(v3(azar() - .5, azar() * .5, azar() - .5).multiplyScalar(1.1)).normalize(), e = tam * grande * (.75 + azar() * .5), t = v3(azar() - .5, azar() - .5, azar() - .5).cross(nn).normalize().multiplyScalar(e), b = t.clone().cross(nn), v = celda < 0 ? azar() * 3 | 0 : celda, ux = v % 2 * .5, uy = (v >> 1) * .5;
    const nl = d.clone().multiplyScalar(.38).add(v3(c.x / rm, (c.y - cy) / rm + .15, c.z / rm).multiplyScalar(.75)).add(v3(azar() - .5, azar() - .5, azar() - .5).multiplyScalar(.7)).normalize(), prof = Math.min(1, Math.hypot(c.x / rm, (c.y - cy) / rm, c.z / rm)), sombra = .5 + .5 * Math.min(1, k / r / 1.1) * (.55 + .45 * prof), alt = azar();
    for (const [p, w] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) { P.push(c.x + t.x * p + b.x * w, c.y + t.y * p + b.y * w, c.z + t.z * p + b.z * w); N.push(nl.x, nl.y, nl.z); U.push(ux + (p * .49 + .5) * .5, uy + (w * .49 + .5) * .5); C.push(sombra, alt, c.y / alto); }
  }
  const h = new THREE.BufferGeometry(); h.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); h.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); h.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); h.setAttribute('aC', new THREE.Float32BufferAttribute(C, 3));
  return [O.fin(), h];
}
// Copa abierta: lóbulos chicos y achatados en la punta de cada rama, con aire entre ellos
function copa(sem, n, y0, y1, radio, r0, r1, forma) {
  s = sem; const o = []; for (let k = 0; k < n; k++) { const q = (k + .5) / n, y = y0 + (y1 - y0) * q, R = radio * forma(q) * (.62 + .5 * azar()), g = k * 2.39996 + azar() * .9, r = r0 + (r1 - r0) * azar(); o.push([r * (1.1 - .35 * q), Math.cos(g) * R, y + (azar() - .5) * .7, Math.sin(g) * R, .5 + .22 * azar()]); }
  return o;
}
export const ESPECIES = [
  { alto: 8.6, tam: .5, celda: 0, ramas: 8, tronco: .17, copa: copa(19, 17, 3.7, 8, 2.75, .8, 1.35, q => Math.sin(Math.PI * (.2 + .74 * q)) ** .8) },
  { alto: 11, tam: .5, celda: 1, ramas: 4, tronco: .17, copa: copa(41, 15, 2.2, 10.6, 1.15, .75, 1.15, q => 1.15 - q * .95).map(c => (c[4] = 1.25, c)) },
  { alto: 6.8, tam: .5, celda: 3, ramas: 8, tronco: .13, copa: copa(77, 13, 3.1, 6.3, 2.2, .7, 1.15, q => Math.sin(Math.PI * (.25 + .68 * q)) ** .7) },
];

export const ARBUSTO = { alto: 1.05, tam: .17, celda: 0, ramas: 0, tronco: .012, copa: [[.5, 0, .45, 0], [.38, .38, .36, .1], [.36, -.36, .38, -.06], [.3, .05, .72, .1]] };
export function auto() {
  const O = new Obra(), perfil = (pts, w, b, tipo, c, x = 0) => { const s = new THREE.Shape(); pts.forEach(([a, h, ...q], i) => i ? q.length ? s.quadraticCurveTo(q[0], q[1], a, h) : s.lineTo(a, h) : s.moveTo(a, h)); const g = new THREE.ExtrudeGeometry(s, { depth: w - 2 * b, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 4, curveSegments: 8 }); g.translate(0, 0, -(w - 2 * b) / 2); g.rotateY(-Math.PI / 2); O.de(g, x, 0, 0, M.liso, c, tipo); };
  perfil([[-2.05, .3], [-2.08, .72, -2.14, .5], [-1.95, .92, -2.08, .9], [-1.05, 1.0, -1.6, .99], [1.9, .98], [2.1, .8, 2.08, .96], [2.1, .32, 2.14, .5]], 1.76, .09, 2, '#ffffff');
  perfil([[-1.1, .95], [-.35, 1.4, -.6, 1.36], [.95, 1.43, .3, 1.5], [1.85, .97, 1.5, 1.35]], 1.5, .1, 6, '#0b0d10'); perfil([[-.42, 1.36], [-.2, 1.44, -.32, 1.43], [.9, 1.46, .3, 1.53], [1.12, 1.36, 1.05, 1.42]], 1.46, .05, 2, '#ffffff');
  for (const x of [-.8, .8]) for (const z of [-1.32, 1.3]) { const e = Math.sign(x); O.de(new THREE.CircleGeometry(.4, 20).rotateY(e * Math.PI / 2), e * .886, .35, z, M.liso, '#08090a'); O.tubo(v3(x - e * .12, .33, z), v3(x + e * .1, .33, z), .33, .33, 18, M.liso, '#101113'); O.de(new THREE.CircleGeometry(.33, 18).rotateY(e * Math.PI / 2), x + e * .1, .33, z, M.liso, '#15161a'); O.de(new THREE.CircleGeometry(.21, 10).rotateY(e * Math.PI / 2), x + e * .106, .33, z, M.liso, '#a9adb2', 2); }
  for (const x of [-.62, .62]) { O.caja(.36, .12, .06, x, .7, 2.12, M.liso, '#fff4dc', 7); O.caja(.34, .13, .06, x, .78, -2.13, M.liso, '#ff2a14', 7); } O.caja(1.1, .2, .04, 0, .45, 2.16, M.liso, '#15161a'); O.caja(.42, .12, .03, 0, .55, -2.19, M.liso, '#e8e8e8');
  for (let i = 0; i < O.P.length; i += 3) { const y = O.P[i + 1], z = Math.abs(O.P[i + 2]); O.P[i] *= (1 - Math.max(0, y - .92) * .34) * (1 - .1 * Math.max(0, z - 1.5) ** 2 / .4); }
  return O.fin();
}
export function columna() { const O = new Obra(); O.tubo(v3(0, 0, 0), v3(0, 8.6, 0), .15, .1, 10, M.hormigon, '#d8d4ca'); O.caja(.1, .1, 1.5, 0, 8.1, 0, M.madera, '#6a5444'); for (const z of [-.65, -.25, .25, .65]) O.tubo(v3(0, 8.2, z), v3(0, 8.36, z), .04, .03, 6, M.liso, '#e8e6e0', 2); O.tubo(v3(0, 7, 0), v3(1.9, 7.35, 0), .035, .03, 6, M.liso, '#b9bcbf', 2); O.caja(.62, .07, .24, 2.1, 7.3, 0, M.liso, '#cfd2d4', 2); O.cara(v3(1.84, 7.29, -.09), v3(1, 0, 0), v3(0, 0, 1), .52, .18, M.liso, '#fff0d6', 3); return O.fin(); }
export function poste() { const O = new Obra(); O.caja(.11, 1.7, .11, 0, 0, 0, M.madera, '#a8907a'); return O.fin(); }
export function persona() { const O = new Obra(), cap = (r, l) => new THREE.CapsuleGeometry(r, l, 3, 8); O.de(cap(.075, .68), -.09, .44, .04, M.liso, '#2a3142'); O.de(cap(.075, .68), .1, .44, -.07, M.liso, '#2a3142'); O.de(cap(.165, .36), 0, 1.13, 0, M.liso, '#ffffff', 8, [1.15, 1, .75]); O.en(-.24, 1.1, 0, 0, o => o.de(cap(.048, .5), 0, 0, 0, M.liso, '#ffffff', 8), .18, -.1); O.en(.24, 1.1, 0, 0, o => o.de(cap(.048, .5), 0, 0, 0, M.liso, '#ffffff', 8), -.22, .1); O.de(new THREE.SphereGeometry(.105, 12, 10), 0, 1.6, 0, M.liso, '#c49070', 0, [.9, 1.18, 1]); O.de(new THREE.SphereGeometry(.115, 12, 8, 0, 6.3, 0, 1.7), 0, 1.63, -.015, M.liso, '#2b1d15', 0, [.95, 1.1, 1.02]); return O.fin(); }
export function portico() { const O = new Obra(); for (const z of [-11, 11]) { O.caja(1.1, 4.6, 1.8, 0, 0, z, M.ladrillo, '#fff'); O.caja(.5, 1.5, 7, 0, 0, z + Math.sign(z) * 4.4, M.revoque, '#efeae0'); } O.caja(.9, .5, 25.5, 0, 4.6, 0, M.madera, '#e2b98e'); O.caja(1.5, .14, 27, 0, 5.1, 0, M.hormigon, '#55585a'); return O.fin(); }
export function juegos(O = new Obra()) {
  const r = '#c8402c', a = '#e5a823', b = '#2467a4', g = '#e9ebec', t = (p, q, c, w = .045) => O.tubo(v3(...p), v3(...q), w, w, 7, M.liso, c, 2);
  O.en(-5, 0, -3, .3, () => { for (const x of [-2.2, 2.2]) for (const z of [-1, 1]) t([x, 0, z], [x, 2.4, 0], b); t([-2.3, 2.4, 0], [2.3, 2.4, 0], b, .055); for (const x of [-1, 1]) { for (const e of [-.24, .24]) t([x + e, .5, .2 * x], [x + e, 2.4, 0], '#777', .01); O.caja(.52, .04, .24, x, .48, .2 * x, M.liso, '#1c1c1e'); } });
  O.en(4, 0, -1, -.5, () => { for (const x of [-.8, .8]) for (const z of [-.8, .8]) t([x, 0, z], [x, 3.1, z], a, .06); O.caja(1.7, .1, 1.7, 0, 1.4, 0, M.madera, '#d3a878'); for (const e of [-1, 1]) { const u = v3(0, 0, e), v = v3(-e, .8, 0).normalize(); O.cara(v3(e * 1.05, 3, -e * 1.1), u, v, 2.2, 1.36, M.liso, r); O.cara(v3(e * 1.05, 2.97, e * 1.1), u.clone().negate(), v, 2.2, 1.36, M.liso, '#8d2a1d'); }
    const L = Math.hypot(3, 1.4), v = v3(3, -1.4, 0).normalize(); O.cara(v3(.85, 1.45, .3), v, v3(0, 0, -1), L, .6, M.liso, g, 2); for (const z of [-.3, .3]) O.tubo(v3(.85, 1.55, z), v3(3.85, .15, z), .05, .05, 6, M.liso, r, 2); for (let i = 0; i < 6; i++) t([-1.5 + i * .13, .22 * i + .1, -.3], [-1.5 + i * .13, .22 * i + .1, .3], g, .03); for (const z of [-.3, .3]) t([-1.55, 0, z], [-.8, 1.4, z], g, .035); });
  O.en(-3.4, 0, 4, 0, () => { for (let i = 0; i < 9; i++) { const g1 = i / 9 * 6.283, g2 = (i + 1) / 9 * 6.283, f = (g, h, R) => [Math.cos(g) * R, h, Math.sin(g) * R]; for (const [h, R, h2, R2] of [[0, 1.7, .9, 1.5], [.9, 1.5, 1.6, .85], [1.6, .85, 1.85, 0]]) { t(f(g1, h, R), f(g1, h2, R2), i % 2 ? r : a, .03); if (R2) t(f(g1, h2, R2), f(g2, h2, R2), b, .03); } } });
  O.en(3.4, 0, 5.4, .6, () => { O.tubo(v3(-1.6, .35, 0), v3(1.6, .75, 0), .07, .07, 7, M.madera, '#c9925c'); O.tubo(v3(0, 0, 0), v3(0, .55, 0), .12, .07, 7, M.liso, b, 2); });
  for (const [x, z, q] of [[-9.5, -5, 1.2], [-10, 3, 1.7], [9.6, 4, -1.5], [8.6, -6.6, -1.1]]) O.en(x, 0, z, q, () => { O.caja(1.8, .07, .5, 0, .42, 0, M.madera, '#cf9d69'); O.caja(1.8, .4, .06, 0, .55, -.26, M.madera, '#cf9d69'); for (const e of [-.7, .7]) O.caja(.08, .42, .45, e, 0, 0, M.liso, '#2a2c30', 2); });
  return O;
}
export function arcos() { const O = new Obra(); for (const e of [-1, 1]) O.en(0, 0, e * 23, e > 0 ? 0 : Math.PI, () => { const t = (p, q, w = .05) => O.tubo(v3(...p), v3(...q), w, w, 8, M.liso, '#f4f4f2'); t([-2.6, 0, 0], [-2.6, 2.1, 0]); t([2.6, 0, 0], [2.6, 2.1, 0]); t([-2.6, 2.1, 0], [2.6, 2.1, 0]); for (let i = 0; i <= 20; i++) { const x = -2.6 + i * .26; t([x, 2.1, 0], [x, 0, 1.3], .006); } for (let i = 1; i < 9; i++) t([-2.6, 2.1 - i * .23, i * .145], [2.6, 2.1 - i * .23, i * .145], .006); }); return O.fin(); }
