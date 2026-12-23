// =====================================================================
//  🌲 Peças da Floresta Morta (livro I, cap. 4), 24/12
//  "As árvores eram enormes e sem folhas; cristais escuros cobriam os troncos e as raízes atravessavam o solo como ossos
//  expostos. [...] Nenhum pássaro, nenhum inseto, nenhum animal. A floresta prendia a respiração." E na estrada: "Havia
//  símbolos nas pedras [...] dois espinhos entrelaçados. O símbolo dos irmãos."
//  As árvores são a espécie 'colossal' do bosque.js. Aqui ficam as raízes-costela, os troncos caídos, os marcos e o chão.
// =====================================================================
'use strict';
const FlorMorta = (() => {
  const { M, B, GEO, V, afila, rocha, molda, aro, sorteio } = Pintura3D, PI = Math.PI, T2 = PI * 2;
  const OSSO = M(0xb4a690, { tx: 'tabua' }), OSSOE = M(0x8c7f6e, { tx: 'tabua' }), CASCA = M(0x7d7270, { tx: 'tabua' }), CASCAE = M(0x564c4b, { tx: 'tabua' }), MIOLO = M(0xa08a70, { tx: 'tabua' }), PED = M(0x7c7a80, { tx: 'pedra' }), PEDE = M(0x5a585f, { tx: 'pedra' }), PRETO = M(0x201d20), FUME = M(0x3a3444, { roughness: .15, metalness: .2 }), CHAPEU = M(0xd8d2c4, { emissive: 0x2c4a52, emissiveIntensity: .7 }), PE = M(0xb9b2a4), RUNA = B(0xe8d9a8), RUNAE = B(0x7f8fae), MUSGO = M(0x5f6b50, { tx: 'pedra' });
  const pd = [1, 2, 3].map(s => rocha(s * 19, 0, .22));
  const PECA = {
    /* raízes que saem da terra em arco, dos dois lados, como as costelas de um bicho enorme. 0 túnel, 1 só um lado, 2 um arco grande sobre a trilha */
    costela(o, v = 0) {
      const r = sorteio(12 + v * 5); if (v === 2) { for (const s of [-1, 1]) { o.p(afila([[s * 4.6, -.6, 0], [s * 4.5, 2.2, .1], [s * 3.1, 4.6, -.1], [s * .9, 5.7, .15], [s * -.8, 5.9, .3 * s]], .62, .16, 12, 7, t => 1 + .12 * Math.sin(t * 23)), s > 0 ? OSSO : OSSOE); o.p(afila([[s * 4.4, 2.0, .1], [s * 5.2, 3.0, .7], [s * 5.4, 3.9, 1.3]], .24, .03, 5, 5), OSSO); o.p(afila([[s * 2.6, 5.0, 0], [s * 2.2, 5.9, -.6], [s * 1.4, 6.5, -1]], .18, .02, 5, 5), OSSOE); for (let i = 0; i < 4; i++) { const a = i * 1.5 + s; o.p(afila([[s * 4.6, .3, 0], [s * 4.6 + Math.sin(a) * .9, .15, Math.cos(a) * .9], [s * 4.6 + Math.sin(a) * 1.9, -.25, Math.cos(a) * 1.9]], .26, .04, 4, 5), OSSOE); } } for (let i = 0; i < 5; i++) o.p(afila([[-2 + i, 5.5 + r() * .3, .1], [-2 + i + (r() - .5) * .4, 4.7, .1], [-2 + i + (r() - .5) * .6, 4.0 - r() * .7, .1]], .05, .008, 4, 4), OSSOE); return; }
      const n = 6; for (let i = 0; i < n; i++) { const z = -4 + i * 1.6, k = .72 + .42 * Math.sin((i + .7) / n * PI); for (const s of v ? [1] : [-1, 1]) { if (!v && i === 2 && s < 0) continue; const f = 1 + (r() - .5) * .16; o.p(afila([[s * 1.7 * k, -.5, z], [s * 2.15 * k * f, 1.1 * k, z + .1], [s * 1.75 * k, 2.4 * k * f, z + .15], [s * (.5 + r() * .25) * k, 3.1 * k, z + .2]], .24 * k, .035, 8, 6, t => 1 + .14 * Math.sin(t * 19 + i)), (i + (s > 0)) % 2 ? OSSO : OSSOE); } }
      o.p(afila([[0, 2.0, -5], [.1, 3.0, -2.6], [-.1, 3.35, .2], [.1, 2.9, 3], [0, 1.7, 5]], .26, .1, 14, 6, t => 1 + .2 * Math.abs(Math.sin(t * 26))), OSSO, v ? .6 : 0, 0, 0);
    },
    /* árvore que tombou: oca, com cogumelos na casca */
    tombada(o, v = 0) {
      const r = sorteio(40 + v), L = 9; o.p(molda(new THREE.CylinderGeometry(1, 1.12, L, 13, 8, true), p => { const a = Math.atan2(p.z, p.x), t = p.y / L + .5, s = .98 * (1 + .12 * Math.sin(a * 5 + 1) + .05 * Math.sin(a * 11 + t * 9)) * (1.1 - t * .32), q = Math.abs(t - .5) > .48 ? Math.sin(a * 4) * .5 + Math.sin(a * 9) * .25 : 0; p.x = Math.cos(a) * s; p.z = Math.sin(a) * s + Math.sin(t * 3) * .3; p.y += q; }), CASCA, 0, .72, 0, 1, 1, 1, 0, 0, PI / 2);
      o.p(new THREE.CylinderGeometry(.72, .9, L - .5, 10, 1, true), PRETO, 0, .72, 0, 1, 1, 1, 0, 0, PI / 2); for (const s of [-1, 1]) o.p(new THREE.RingGeometry(.62, .98, 13), MIOLO, s * (L / 2 - .3), .74, 0, 1, 1, 1, 0, s * PI / 2); for (let i = 0; i < 4; i++) { const x = -2.6 + i * 1.7, a = .5 + r() * 1.4; o.p(afila([[x, 1.4, 0], [x + .5, 1.5 + a, (r() - .5) * 1.4], [x + 1.1, 1.8 + a * 1.4, (r() - .5) * 2.4]], .17, .02, 5, 5), i % 2 ? CASCA : CASCAE); }
      for (let i = 0; i < 9; i++) { const x = -3.4 + r() * 6.8, s = r() < .5 ? -1 : 1, y = .7 + r() * .7; o.p(GEO.sph, i % 3 ? CHAPEU : PE, x, y, s * (1.0 - (y - .7) * .4), .2 + r() * .14, .05, .16 + r() * .1); } for (let i = 0; i < 5; i++) o.p(pd[i % 3], MUSGO, -3 + r() * 6, .1, (r() - .5) * 2.8, .5, .16, .4, 0, r() * 6);
    },
    /* cogumelos pálidos, que brilham de leve */
    cogumelo(o) { const r = sorteio(60); for (let i = 0; i < 7; i++) { const a = r() * T2, d = i ? .12 + r() * .34 : 0, h = .14 + r() * .24, x = Math.sin(a) * d, z = Math.cos(a) * d, k = .07 + r() * .08; o.p(GEO.cyl, PE, x, h / 2, z, .022, h, .022, (r() - .5) * .3, 0, (r() - .5) * .3); o.p(new THREE.SphereGeometry(1, 8, 4, 0, T2, 0, PI / 2), CHAPEU, x, h, z, k, k * .75, k); } },
    /* marco da estrada: os dois espinhos entrelaçados, gastos */
    marco(o, v = 0) {
      const r = sorteio(70 + v); o.p(molda(new THREE.BoxGeometry(1.05, 2.2, .5, 3, 4, 2), p => { const t = p.y / 2.2 + .5; p.x *= 1 - t * .22 + (t > .9 ? (r() - .5) * .2 : 0); p.x += Math.sin(p.y * 3 + v) * .05; p.z += Math.sin(p.x * 5 + p.y * 2) * .04; }), v % 2 ? PEDE : PED, 0, .9, 0, 1, 1, 1, .04, 0, (v - 1) * .07); const m = v === 1 ? RUNAE : RUNA; for (const s of [-1, 1]) o.p(afila([[s * .3, .42, .29], [s * -.16, .85, .32], [s * .2, 1.25, .30], [s * -.04, 1.72, .27]], .04, .01, 9, 4), m); o.p(aro(.045, 20), m, 0, 1.06, .27, .4, .4, .4, PI / 2); for (let i = 0; i < 4; i++) o.p(pd[i % 3], i % 2 ? MUSGO : PEDE, (r() - .5) * 1.5, .04, (r() - .5) * 1.1, .32, .2, .3, 0, r() * 6);
    },
    pedrasC(o) { const r = sorteio(80); for (let i = 0; i < 6; i++) { const a = i * 1.1, k = .6 + r() * .9; o.p(GEO.crystal, FUME, Math.sin(a) * .42, .3 * k, Math.cos(a) * .42, .8 * k, 3.0 * k, .8 * k, Math.cos(a) * .4, a, -Math.sin(a) * .4); } o.p(pd[0], PEDE, 0, .06, 0, .7, .3, .6); },
  };
  const forma = (nome, ...r) => { const o = Pintura3D.obra(); PECA[nome](o, ...r); return o.fim(.4, { luz: .2, fiel: true }).geometry; };
  /* folhas mortas pintadas, para espalhar deitadas no chão */
  let TF = null; function folhas() { if (TF) return TF; const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), r = sorteio(90), T = [['#4a3f3a', '#6f615a'], ['#5a4a3c', '#86705a'], ['#3a3538', '#5d5659'], ['#6a4a38', '#94694c']]; for (let i = 0; i < 17; i++) { const [a, b] = T[Math.floor(r() * 4)], x = 16 + r() * 96, y = 16 + r() * 96, L = 15 + r() * 13, w = L * .42; g.save(); g.translate(x, y); g.rotate(r() * 6.28); g.fillStyle = a; g.beginPath(); g.moveTo(-L / 2, 0); g.bezierCurveTo(-L * .2, -w, L * .3, -w * .8, L / 2, 0); g.bezierCurveTo(L * .3, w * .8, -L * .2, w, -L / 2, 0); g.fill(); g.strokeStyle = b; g.lineWidth = 1.3; g.beginPath(); g.moveTo(-L / 2, 0); g.lineTo(L / 2, 0); for (let k = -1; k < 2; k++) { g.moveTo(k * L * .2, 0); g.lineTo(k * L * .2 + L * .14, -w * .5); g.moveTo(k * L * .2, 0); g.lineTo(k * L * .2 + L * .14, w * .5); } g.stroke(); g.restore(); } TF = new THREE.CanvasTexture(c); TF.encoding = THREE.sRGBEncoding; return TF; }
  return { PECA, forma, folhas };
})();
