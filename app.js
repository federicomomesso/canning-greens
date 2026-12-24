const $ = s => document.querySelector(s), raiz = document.documentElement, canvas = $('#escena'), relato = $('.relato'), pasos = [...document.querySelectorAll('.paso')];
const e01 = v => Math.min(1, Math.max(0, v)), esperar = m => new Promise(r => setTimeout(r, m)); let barrio = null;
function mover(ya) {
  const r = relato.getBoundingClientRect(), t = -r.top / (r.height - innerHeight), p = e01(t) * .93 + e01((-r.top - r.height + innerHeight) / innerHeight) * .07;
  for (const x of pasos) { const a = p >= +x.dataset.de && p < +x.dataset.a; x.classList.toggle('activo', a); x.classList.toggle('pasado', p >= +x.dataset.a); }
  barrio?.avance(p, ya === true);
}
let q = false; const pedir = () => { if (!q) { q = true; requestAnimationFrame(() => { q = false; mover(); }); } };
addEventListener('scroll', pedir, { passive: true }); addEventListener('resize', pedir);
// El título y la primera imagen se ven enseguida; el 3D se arma después y entra encima.
const sin3d = () => { barrio = null; raiz.classList.remove('con3d'); raiz.classList.add('sin3d'); };
canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); sin3d(); });
(async () => { try { await document.fonts.ready; raiz.classList.remove('cargando'); await esperar(60); const m = await import('./barrio.js'); barrio = await m.crearBarrio(canvas); window.__b = barrio; mover(true); raiz.classList.add('con3d');
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) addEventListener('pointermove', e => barrio.apuntar(e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1), { passive: true }); } catch (e) { console.warn(e); sin3d(); } })();
setTimeout(() => raiz.classList.remove('cargando'), 900); mover();
const n = $('#n'), a = $('#a');
$('#f').addEventListener('submit', e => { e.preventDefault(); const v = n.value.trim(); n.setAttribute('aria-invalid', !v); if (!v) { a.textContent = 'Escribí tu nombre.'; n.focus(); return; }
  window.open('https://wa.me/5491178272467?text=' + encodeURIComponent(`Hola, soy ${v}. Quiero la lista de lotes disponibles de Canning Greens, con precios y cuotas.`), '_blank', 'noopener'); a.textContent = 'Abrimos WhatsApp con tu mensaje listo.'; });
