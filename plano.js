// Trazado del barrio, medido sobre el masterplan publicado. Todo en metros.
// 1 px del plano = 0,82 m: con esa escala el terreno da unas 30 hectáreas y los lotes unos 300 m2.
export const K = .82, X = px => (px - 490) * K, Z = py => (py - 374) * K;
let semilla = 11; export const azar = () => (semilla = (semilla * 16807) % 2147483647) / 2147483647;
export const entre = (a, b) => a + (b - a) * azar();

export const OESTE = X(83), NORTE = Z(47), SUR = Z(699), VEREDA = 2.6;
const ESTE = [[47, 896], [355, 818], [388, 806], [699, 800]];
export const este = z => { const y = z / K + 374; let i = 0; while (i < 2 && y > ESTE[i + 1][0]) i++; const [a, b] = ESTE[i], [c, d] = ESTE[i + 1]; return X(b + (d - b) * (y - a) / (c - a)); };
const COL = [[96, 157], [174, 235], [253, 314], [332, 392], [410, 470], [488, 530], [547, 608], [625, 686], [704, 765], [783, 850]];
const FIL = [[60, 193], [211, 357], [388, 533], [551, 684]];

// Momento del recorrido en que aparece cada cosa (0 a 1)
export const T = { calles: [.13, .225], lotes: [.25, .33], postes: [.355, .405], casa: [.475, .6], casas: [.535, .61] };
export const tCasa = (x, z) => T.casas[0] + Math.min(1, Math.hypot(x + 175, z + 26) / 560) * (T.casas[1] - T.casas[0]);

export const manzanas = [], lotes = [];
function lote(x, z, w, d, ang, m) { lotes.push({ x, z, w, d, ang, m, n: lotes.length }); }   // x, z = centro del frente
COL.forEach(([a, b0], c) => FIL.forEach(([p, q], f) => {
  if (c === 9 && f > 1) return;
  let b = b0; if (c === 8 && f > 1) b = 792; if (c === 9) b = f ? 812 : 850;
  const x0 = X(a), x1 = X(b), z0 = Z(p), z1 = Z(q), tipo = c === 6 && f === 1 ? 'plaza' : c === 0 && f === 0 ? 'laguna' : c === 9 && f === 1 ? 'reserva' : 'lotes';
  const m = { x0, x1, z0, z1, tipo, c, f }; manzanas.push(m); if (tipo !== 'lotes') return;
  const frente = (f === 1 || f === 2) && c !== 5 ? (c === 8 && f === 2 ? 5 : 4) : 0, prof = frente ? 30 * K : 0;
  const za = f === 2 ? z0 + prof : z0, zb = f === 1 ? z1 - prof : z1;
  for (let i = 0; i < frente; i++) { const w = (x1 - x0) / frente; lote(x0 + w * (i + .5), f === 1 ? z1 : z0, w, prof, f === 1 ? 0 : Math.PI, m); }
  const filas = c === 5 ? [0, f === 0 || f === 3 ? 9 : 8] : c === 9 ? [8, 7] : c === 8 && f === 3 ? [10, 10] : c === 8 && f === 2 ? [9, 9] : frente ? [8, 8] : [9, 9];
  if (c === 4) return calleCerrada(m, za, zb, filas);
  const an = c === 5 ? x1 - x0 : (x1 - x0) / 2;
  filas.forEach((n, s) => { for (let i = 0; i < n; i++) { const w = (zb - za) / n; lote(s ? x1 : x0, za + w * (i + .5), w, an, s ? Math.PI / 2 : -Math.PI / 2, m); } });
}));
function calleCerrada(m, za, zb, filas) { const an = (m.x1 - m.x0) / 2; filas.forEach((n, s) => { for (let i = 0; i < n; i++) { const w = (zb - za) / n; lote(s ? m.x1 : m.x0, za + w * (i + .5), w, an, s ? Math.PI / 2 : -Math.PI / 2, m); } }); }

// El lote elegido: frente al bulevar, tercera manzana desde el acceso
export const ELEGIDO = lotes.filter(l => l.m.c === 2 && l.m.f === 1 && l.ang === 0)[1];
export const plaza = manzanas.find(m => m.tipo === 'plaza'), laguna = manzanas.find(m => m.tipo === 'laguna'), reserva = manzanas.find(m => m.tipo === 'reserva');
export const BULEVAR = (Z(357) + Z(388)) / 2;
export const canteros = COL.slice(0, 9).map(([a, b]) => ({ x0: X(a) + 6, x1: X(Math.min(b, 765)) - 6, z0: BULEVAR - 1.7, z1: BULEVAR + 1.7 }));

export function repartir(chico) {
  const casas = [[], [], [], [], []], arb = [[], [], []], postes = [], faroles = [], autos = [], cerco = [], gente = [], matas = [];
  const G = (l, u, v) => { const c = Math.cos(l.ang), s = Math.sin(l.ang); return [l.x + u * c + v * s, l.z - u * s + v * c]; };   // u = costado, v = hacia la calle
  const arbol = (k, x, z, e, t) => arb[k].push({ x, y: .12, z, r: azar() * 6.28, e: e * entre(.78, 1.22), esp: entre(.85, 1.2), t });
  const mata = (l, u, v, e, t, c) => { const [x, z] = G(l, u, v); matas.push({ x, y: .12, z, r: azar() * 6.28, e: e * entre(.8, 1.25), t, c }); }, TM = [[.09, .14, .04], [.12, .17, .05], [.07, .12, .05], [.16, .17, .06], [.13, .15, .11], [.2, .11, .09]];
  let previo = 0;
  for (const l of lotes) {
    const suyo = l === ELEGIDO;
    const cercano = Math.hypot(l.x - ELEGIDO.x, l.z - ELEGIDO.z) < 60;
    if (!suyo && (azar() < .74 || cercano)) {
      let k = azar() * 5 | 0; if (k === previo) k = (k + 1 + (azar() * 3 | 0)) % 5; previo = k;
      const t = tCasa(l.x, l.z); l.casa = k;
      casas[k].push({ x: l.x, y: .12, z: l.z, r: l.ang, e: 1, t, esp: azar() > .5 ? -1 : 1, c: [[1, 1, 1], [1, .95, .87], [.9, .92, .93], [.98, .9, .8], [.86, .84, .8]][azar() * 5 | 0] });
      if (azar() < .36) { const [x, z] = G(l, entre(-3.4, -2.6) * casas[k].at(-1).esp, -3.4); autos.push({ x, y: .14, z, r: l.ang + (azar() > .5 ? Math.PI : 0), e: 1, t: t + .02, c: COLAUTO[azar() * COLAUTO.length | 0] }); }
      const cm = TM[azar() * 6 | 0], e0 = casas[k].at(-1).esp; for (let i = 0; i < 4; i++) mata(l, e0 * (2.9 + i * .85), -4.1 + azar() * .3, .85, t + .03, i % 2 ? cm : TM[2]); if (azar() < .6) for (let i = 0; i < (chico ? 3 : 6); i++) mata(l, l.w * .47, -.6 - i * .75, .95, t + .03, TM[0]);
      if (azar() < .75) { const [x, z] = G(l, entre(-4, 4), -l.d + entre(1.8, 5)); arbol(azar() * 3 | 0, x, z, .72, t - .02); }
    } else if (!suyo && azar() < .35) { const [x, z] = G(l, entre(-3, 3), -l.d * entre(.4, .8)); arbol(azar() * 3 | 0, x, z, .7, t0(l)); }
    if (!suyo && l.n % 2 === 0 && !(l.m === ELEGIDO.m && l.ang === 0)) { const [x, z] = G(l, l.w * .47, 1.2); arbol(l.m.c % 2 ? 0 : 2, x, z, .62, t0(l)); }
  }
  { const l = ELEGIDO, t = T.casa[1] - .025; for (let i = 0; i < 7; i++) mata(l, 2.2 + i * .52, -2.9 + azar() * .1, .62, t, TM[i % 3 ? 4 : 1]); for (let i = 0; i < 16; i++) mata(l, 5.85, .9 - i * .8, 1, t, TM[0]); for (let i = 0; i < 12; i++) mata(l, -5.75, .9 - i * 1, .9, t, TM[i % 2 ? 2 : 3]); for (let i = 0; i < 6; i++) mata(l, .35 + azar() * .3 - (i > 2 ? 1.1 : 0), .2 - i % 3 * 1.4, .5, t, TM[3 + i % 3]); { const [x, z] = G(l, 2.6, -21); arbol(0, x, z, .85, t - .01); } }
  function t0(l) { return T.postes[0] + .03 + azar() * .05; }
  const per = (x, z) => arbol(1, x, z, 1, T.postes[0] + azar() * .06);
  for (let x = OESTE + 4; x < este(NORTE) - 2; x += 7.2) per(x, NORTE + 3);
  for (let x = OESTE + 4; x < este(SUR) - 2; x += 7.2) per(x, SUR - 3);
  for (let z = NORTE + 8; z < SUR - 5; z += 7.2) { if (Math.abs(z - BULEVAR) > 17) per(OESTE + 3, z); per(este(z) - 4, z); }
  for (const c of canteros) for (let x = c.x0 + 3; x < c.x1; x += 8.4) if (Math.abs(x - ELEGIDO.x) > 19 && x > -200) arbol(0, x, BULEVAR, .8, T.postes[0] + .02 + azar() * .03);
  const P = plaza, pcx = (P.x0 + P.x1) / 2, L = laguna, lcx = (L.x0 + L.x1) / 2, lcz = (L.z0 + L.z1) / 2;
  for (const [u, v, k, e] of [[.05, .03, 1, 1], [.94, .03, 0, 1.1], [.04, .42, 0, 1.25], [.96, .44, 2, 1.2], [.93, .56, 0, 1.15], [.06, .58, 2, 1.1], [.05, .74, 0, 1.2], [.95, .72, 1, 1.05], [.94, .94, 0, 1.2], [.5, .97, 1, .9], [.28, .5, 0, .95], [.74, .5, 1, .9]]) arbol(k, P.x0 + (P.x1 - P.x0) * u, P.z0 + (P.z1 - P.z0) * v, e, T.postes[0] + .02);
  for (let i = 0; i < 46; i++) { const a = azar() * 6.28, r = entre(1.12, 1.4); arbol(azar() * 3 | 0, lcx + Math.cos(a) * 15 * r, lcz + Math.sin(a) * 36 * r, .85, T.postes[0] + azar() * .05); }
  for (let i = 0; i < 26; i++) arbol(azar() * 3 | 0, entre(reserva.x0, reserva.x1), entre(reserva.z0, reserva.z1), .9, T.postes[0] + azar() * .05);
  // Campo alrededor: cortinas de árboles siguiendo los potreros y montes sueltos
  for (let i = 0; i < (chico ? 520 : 1050); i++) {
    const li = azar(); let x, z;
    if (li < .42) { x = entre(-1500, 1500); z = [-420, -560, -760, 400, 560, 800, -1050, 1100][azar() * 8 | 0] + entre(-5, 5); }
    else if (li < .72) { z = entre(-1300, 1300); x = [-620, -900, 520, 700, 980, -1250, 1300][azar() * 7 | 0] + entre(-5, 5); }
    else { const c = azar() * 9 | 0; x = [-480, 610, 800, -720, 150, -200, 430, -1000, 900][c] + entre(-45, 45); z = [330, -330, 260, -520, -640, 650, 480, 120, 700][c] + entre(-32, 32); }
    if (x > OESTE - 26 && x < 370 && z > NORTE - 25 && z < SUR + 25) continue;
    arb[li < .5 ? 1 : azar() * 3 | 0].push({ x, y: 0, z, r: azar() * 6.28, e: entre(1, 1.7), t: -1 });
  }
  // Calles verticales: columnas con luminaria LED y tendido eléctrico aéreo
  const lineas = [];
  for (let c = 0; c < 9; c++) {
    if (c === 4) continue;
    const x = X(COL[c][1]) + VEREDA - .5;
    for (const [a, b] of [[60, 193], [211, 357], [388, 533], [551, 684]]) {
      if (c === 8 && a > 300) continue; const n = 4, fila = [];
      for (let i = 0; i <= n; i++) { const z = Z(a) + (Z(b) - Z(a)) * (i / n); fila.push([x, z]); postes.push({ x, y: .1, z, r: 0, e: 1, t: tp(x) }); if (i % 2 === 0 || !chico) faroles.push([x + 2.1, 7.1, z]); }
      lineas.push(fila);
    }
  }
  function tp(x) { return T.postes[0] + (x + 340) / 680 * .03; }
  for (const lado of [-1, 1]) { const z = BULEVAR + lado * (12.7 - VEREDA + .5), fila = [];
    for (let x = OESTE + 16; x < 250; x += 29) { const q = Math.abs(x - ELEGIDO.x) < 9 && lado < 0 ? x + 12 : x; fila.push([q, z]); postes.push({ x: q, y: .1, z, r: lado * Math.PI / 2, e: 1, t: tp(q) }); faroles.push([q, 7.1, z - lado * 2.1]); } lineas.push(fila); }
  // Alambrado perimetral
  const alambre = [];
  const tramo = (x0, z0, x1, z1) => { const d = Math.hypot(x1 - x0, z1 - z0), n = Math.round(d / 4), f = []; for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, z = z0 + (z1 - z0) * i / n; cerco.push({ x, y: 0, z, r: 0, e: 1, t: T.postes[0] + azar() * .02 }); } alambre.push([x0, z0, x1, z1]); };
  tramo(OESTE, NORTE, este(NORTE), NORTE); tramo(OESTE, SUR, este(SUR), SUR); tramo(OESTE, NORTE, OESTE, BULEVAR - 13); tramo(OESTE, BULEVAR + 13, OESTE, SUR);
  tramo(este(NORTE), NORTE, este(Z(355)), Z(355)); tramo(este(Z(355)), Z(355), este(SUR), SUR);
  // Gente y autos estacionados
  for (const [x, z, r] of [[pcx - 9, P.z0 + 72, .4], [pcx - 7.6, P.z0 + 73, 3.6], [pcx + 12, P.z0 + 84, 2], [pcx + 3, P.z0 + 30, 1], [pcx - 6, P.z0 + 22, 2.4], [pcx + 8, P.z0 + 38, 4], [pcx - 2, P.z0 + 44, 5.2], [pcx + 16, P.z0 + 66, .2], [ELEGIDO.x + 62, BULEVAR + 11, 1.5], [ELEGIDO.x + 63, BULEVAR + 11.6, 1.6], [OESTE + 46, BULEVAR - 10.9, 1.5], [OESTE + 46.9, BULEVAR - 11.5, 1.5]]) gente.push({ x, y: .12, z, r, e: entre(.94, 1.04), t: T.casas[1] - .01, c: [[.8, .2, .15], [.15, .25, .5], [.9, .88, .82], [.12, .3, .2], [.85, .6, .2]][gente.length % 5] });
  for (const [x, z, r] of [[ELEGIDO.x + 36, BULEVAR + 8.7, Math.PI / 2], [ELEGIDO.x - 47, BULEVAR + 8.7, Math.PI / 2], [ELEGIDO.x + 70, BULEVAR - 8.8, -Math.PI / 2], [P.x0 + 8, P.z1 + 4.6, -Math.PI / 2], [P.x0 + 21, P.z1 + 4.6, -Math.PI / 2]]) autos.push({ x, y: .02, z, r, e: 1, t: T.casas[1] - .02, c: COLAUTO[autos.length % COLAUTO.length] });
  return { casas, arb, postes, faroles, autos, cerco, lineas, alambre, gente, matas };
}
const COLAUTO = [[.82, .83, .84], [.05, .055, .06], [.32, .34, .36], [.42, .04, .03], [.05, .12, .26], [.62, .6, .55]];

// Mapa cenital: R = luz de faroles, G = sombra de contacto, B = altura del pasto, A = luz de ventanas
export const MAPA = { x: -380, z: -300, w: 780, h: 600 };
export function mapa(D, N) {
  const A = N, B = Math.round(N * MAPA.h / MAPA.w), k = A / MAPA.w, hojas = [0, 1, 2, 3].map(() => { const c = document.createElement('canvas'); c.width = A; c.height = B; const x = c.getContext('2d', { willReadFrequently: true }); x.fillStyle = '#000'; x.fillRect(0, 0, A, B); x.setTransform(k, 0, 0, k, -MAPA.x * k, -MAPA.z * k); return x; });
  const [far, con, pas, ven] = hojas, mancha = (c, x, z, r, a, b = 0) => { const g = c.createRadialGradient(x, z, b, x, z, r); g.addColorStop(0, `rgba(255,255,255,${a})`); g.addColorStop(.35, `rgba(255,255,255,${a * .42})`); g.addColorStop(.7, `rgba(255,255,255,${a * .1})`); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(x - r, z - r, 2 * r, 2 * r); };
  far.globalCompositeOperation = ven.globalCompositeOperation = 'lighter';
  for (const [x, , z] of D.faroles) mancha(far, x, z, 21, .82);
  const girada = (c, l, f) => { c.save(); c.translate(l.x, l.z); c.rotate(-l.ang); f(c); c.restore(); };
  // Las sombras de todas las casas se desenfocan juntas: hacerlo una por una tardaba 13 segundos.
  const base = document.createElement('canvas'); base.width = A; base.height = B; const cb = base.getContext('2d', { willReadFrequently: true }); cb.setTransform(k, 0, 0, k, -MAPA.x * k, -MAPA.z * k); cb.fillStyle = 'rgba(255,255,255,.8)';
  for (const l of lotes) if (l.casa !== undefined || l === ELEGIDO) { girada(cb, l, c => c.fillRect(-5, -17.4, 10, 12.6)); girada(ven, l, c => { mancha(c, 0, -3.2, 7.5, .85); mancha(c, 0, -19.6, 6, .5); }); }
  con.save(); con.setTransform(1, 0, 0, 1, 0, 0); con.filter = `blur(${(1.1 * k).toFixed(1)}px)`; con.drawImage(base, 0, 0); con.restore();
  for (const g of D.arb) for (const a of g) if (a.t > 0) mancha(con, a.x, a.z, 3.4 * a.e, .55);
  for (const a of D.autos) mancha(con, a.x, a.z, 2.8, .8);
  // Pasto: 1 en veredas y jardines, 0 en calles, casas y accesos
  const redondo = (x, z, w, h, r) => { pas.beginPath(); pas.roundRect(x, z, w, h, r); pas.fill(); };
  pas.fillStyle = '#fff'; for (const m of manzanas) redondo(m.x0 - VEREDA + .45, m.z0 - VEREDA + .45, m.x1 - m.x0 + 2 * VEREDA - .9, m.z1 - m.z0 + 2 * VEREDA - .9, 2.6); for (const c of canteros) redondo(c.x0 + .4, c.z0 + .4, c.x1 - c.x0 - .8, 2.6, 1.3);
  pas.fillStyle = '#000'; for (const l of lotes) if (l.casa !== undefined || l === ELEGIDO) { const e = l === ELEGIDO ? 1 : D.casas[l.casa].find(c => c.x === l.x && c.z === l.z).esp; girada(pas, l, c => { c.fillRect(-5.2, -17.6, 10.4, 13); c.scale(e, 1); c.fillRect(-4.85, -6, 3.7, 9); c.fillRect(.45, -6, 2, 9); c.fillRect(-3.4, -23.4, 6.8, 4.6); }); }
  const P = plaza, pc = (P.x0 + P.x1) / 2; pas.beginPath(); pas.ellipse((laguna.x0 + laguna.x1) / 2, (laguna.z0 + laguna.z1) / 2, 16, 37, 0, 0, 7); pas.fill(); pas.beginPath(); pas.arc(pc, P.z0 + 77, 12.5, 0, 7); pas.fill(); pas.fillRect(pc - 17, P.z0 + 6, 34, 50);
  const d = hojas.map(c => c.getImageData(0, 0, A, B).data), s = new Uint8Array(A * B * 4); for (let i = 0; i < s.length; i += 4) { s[i] = d[0][i]; s[i + 1] = d[1][i]; s[i + 2] = d[2][i]; s[i + 3] = d[3][i]; }
  return [s, A, B];
}
