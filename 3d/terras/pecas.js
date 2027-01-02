// =====================================================================
//  🧱 Peças de construção das Terras (ver ../terras.js): a caixa de ferramentas que todos os lugares usam. Desce junto com o primeiro lugar.
//  Tudo sai do ateliê (pintura3d.js). Medidas em metros, frente para +z, chão em 0.
// =====================================================================
'use strict';
const TerrasPecas = (() => {
  const { M, B, GEO, V, afila, rocha, domo, aro, torno, placa, molda, pano, sorteio } = Pintura3D, { sin, cos, min, max, abs, PI, sqrt, floor, hypot } = Math, T2 = PI * 2, cx = GEO.box, cl = GEO.cyl, bl = GEO.sph;
  const mem = new Map(), mt = (c, tx, o) => { const k = c + '|' + tx + '|' + (o ? JSON.stringify(o) : ''); if (!mem.has(k)) mem.set(k, M(c, { tx, ...o })); return mem.get(k); };
  const ped = (c, m) => mt(c, 'pedra', m ? { musgo: m } : 0), blo = (c, m) => mt(c, 'bloco', m ? { musgo: m } : 0), rac = c => mt(c, 'rachado'), mad = c => mt(c, 'tabua'), met = c => mt(c, 'metal'), pan = c => mt(c, 'pano'), reb = c => mt(c, 'reboco'), tel = c => mt(c, 'telha'), gel = (c, e, i) => mt(c, 'gelo', e ? { emissive: e, emissiveIntensity: i || .6 } : 0), ESC = M(0x0a080c, { puro: true }), luzes = new Map(), luz = c => { if (!luzes.has(c)) luzes.set(c, B(c)); return luzes.get(c); };
  const pd = [0, 1, 2, 3].map(s => rocha(s * 7 + 2, 1, .2)), pdB = [0, 1, 2].map(s => rocha(s * 5 + 3, 0, .22));
  const ru = (x, y) => sin(x * 1.7 + y * .9) * .5 + sin(x * .8 - y * 2.1 + 1.3) * .35 + sin(x * 3.9 + y * 3.1) * .18;

  /* muro chapado com vãos: pontos do contorno no plano xy; vaos: [x, y, largura, altura, arco] */
  function parede(cont, vaos = [], esp = .4) {
    const s = new THREE.Shape(); cont.forEach((p, i) => i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1])); s.closePath(); for (const [x, y, w, h, arco] of vaos) { const c = new THREE.Path(); c.moveTo(x - w / 2, y); c.lineTo(x - w / 2, y + h - (arco ? w / 2 : 0)); if (arco === 2) { c.lineTo(x, y + h + w * .18); c.lineTo(x + w / 2, y + h - w / 2); } else if (arco) c.absarc(x, y + h - w / 2, w / 2, PI, 0, true); else c.lineTo(x + w / 2, y + h); c.lineTo(x + w / 2, y); c.closePath(); s.holes.push(c); }
    const g = new THREE.ExtrudeGeometry(s, { depth: esp, bevelEnabled: false, curveSegments: 8 }); g.translate(0, 0, -esp / 2); return g;
  }
  /* beirada quebrada entre (x0, y0) e (x1, y1), da direita para a esquerda (para fechar o contorno) */
  const quebra = (x0, x1, y0, y1, j, rd, n = 7) => { const o = []; for (let i = 0; i <= n; i++) { const t = i / n; o.push([x1 + (x0 - x1) * t, y1 + (y0 - y1) * t + (rd() - .5) * j * 2 * (i && i < n ? 1 : .3)]); } return o; };
  /* viga entre dois pontos no espaço (quatro faces) */
  const viga = (o, a, b, e, m) => o.p(afila([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], b], e * .72, e * .72, 2, 4), m);
  const entulho = (o, rd, n, w, d, ms) => { for (let i = 0; i < n; i++) o.p(i % 4 === 2 ? cx : pd[i % 4], ms[i % ms.length], (rd() - .5) * w, .08 + rd() * .12, (rd() - .5) * d, .14 + rd() * .34, .1 + rd() * .22, .14 + rd() * .34, rd() * .6, rd() * 6, rd() * .6); };
  /* raiz que rasteja: sai de um ponto, entorta e some no chão */
  const raiz = (o, rd, p, e, m, n = 20) => o.p(afila(p, e, e * .18, n, 7, t => 1 + .16 * sin(t * 37 + e * 90) + .08 * sin(t * 71)), m);
  /* cristal lapidado: torre de seis faces com ponta torta */
  const pris = new THREE.CylinderGeometry(.72, 1, 1, 6, 1).translate(0, .5, 0), pont = new THREE.ConeGeometry(.72, 1, 6).translate(0, .5, 0);
  function cristal(o, x, y, z, r, h, m, rx = 0, rz = 0, ry = 0, m2) { o.em(x, y, z, ry, 1, () => { o.p(pris, m, 0, 0, 0, r, h * .74, r * .9); o.p(pont, m2 || m, 0, h * .74, 0, r, h * .26 + r * .4, r * .9); }, rx, rz); }

  /* letra de pedra, riscada em barrinhas (grade de 2 x 4). letras(o, 'TEXTO', x, y, z, tamanho, material, [espessura]) com x no meio do texto */
  const ABC = { A: '0004 0424 2420 0222', B: '0004 0414 1423 2312 0212 1221 2110 0010', C: '2404 0400 0020', D: '0004 0414 1423 2321 2110 1000', E: '0004 0424 0212 0020', F: '0004 0424 0212', G: '2404 0400 0020 2022 2212', H: '0004 2024 0222', I: '1014', J: '2420 2000 0001', L: '0400 0020', M: '0004 0412 1224 2420', N: '0004 0420 2024', O: '0004 0424 2420 2000', P: '0004 0424 2422 2202', Q: '0004 0424 2420 2000 1120', R: '0004 0424 2422 2202 1220', S: '2404 0402 0222 2220 2000', T: '1014 0424', U: '0400 0020 2024', V: '0410 1024', X: '0024 0420', Z: '0424 2400 0020', 'É': '0004 0424 0212 0020 1525', 'Ã': '0004 0424 2420 0222 0525', 'Ç': '2404 0400 0020 1009', 'Ó': '0004 0424 2420 2000 1525', '?': '0424 2422 2212 1211 1010', ',': '1009' };
  function letras(o, txt, x, y, z, k, m, e = .09) { const w = k * .78, W = (txt.length - .28) * w; [...txt].forEach((c, i) => { const A = ABC[c]; if (!A) return; for (const r of A.split(' ')) { const a = +r[0], b = +r[1] === 9 ? -1 : +r[1], d = +r[2], f = +r[3] === 9 ? -1 : +r[3], X = x - W / 2 + i * w; viga(o, [X + a * k * .25, y + b * k * .25, z], [X + d * k * .25, y + f * k * .25, z], k * e, m); } }); }

  const PECA = {
    /* passagem entre as terras: dois espinhos de pedra que se cruzam no alto, com a soleira gasta. A luz de dentro é do portal() */
    passagem(o, v) {
      const C = [[0x4c4650, 0x33303a, 0x6a6472], [0x5a6070, 0x3a4050, 0x8a94a8], [0x4a5a42, 0x344030, 0x6a7a58], [0x3a4458, 0x262c3c, 0x5a6a88], [0xc8c4ba, 0x9a968c, 0xe6e2d8], [0x6a6258, 0x4a443c, 0x8a8276], [0x2c2c38, 0x1c1c26, 0x4a4a5e], [0x3a3a46, 0x24242e, 0x5e5e72], [0x6a5a4a, 0x4a3e34, 0x8a7862], [0x3a5a7a, 0x26405a, 0x6aa0c8]][v % 10], a = ped(C[0]), b = ped(C[1]), c = ped(C[2]), rd = sorteio(v + 5);
      for (const s of [-1, 1]) { o.p(afila([[s * 2.9, -.5, 0], [s * 3.05, 1.6, .1], [s * 2.5, 3.9, .05 * s], [s * .9, 5.9, .32 * s], [-s * 1.3, 7.0, .5 * s]], .78, .05, 26, 9, t => 1 + .12 * sin(t * 31 + s) + .07 * sin(t * 53)), s > 0 ? a : b); for (let i = 0; i < 6; i++) { const t = .12 + i * .14, x = s * (3.3 - t * t * 2.2), y = .5 + t * 6; o.p(GEO.cone, i % 2 ? c : a, x + s * .5, y, (rd() - .5) * .8, .13 + rd() * .08, .7 + rd() * .7, .13, (rd() - .5) * .8, 0, -s * (1.0 + rd() * .5)); } for (let i = 0; i < 7; i++) o.p(pd[i % 4], i % 2 ? a : b, s * (2.9 + (rd() - .5) * 1.9), .1, (rd() - .5) * 2.0, .35 + rd() * .4, .25 + rd() * .3, .35 + rd() * .4, rd(), rd() * 6); }
      for (let i = 0; i < 9; i++) { const k = i / 8 - .5; o.p(cx, i % 2 ? b : a, k * 5, .06 + (i % 2) * .02, (i % 3 - 1) * .1, .58, .16, 1.9 - abs(k) * .6, 0, (rd() - .5) * .08); }
    },
    /* lampião de estrada: haste torta de ferro. v: cor da luz */
    lampiao(o, v) { const F = met(0x3a3c46), L = luz([0xffc060, 0x8ad0ff, 0xffe8a0, 0x9affc8, 0xff8a5a, 0xc8a0ff][v % 6]); o.p(torno([[0, 0], [.2, 0], [.17, .1], [.08, .2], [.055, .4], [.045, 2.5], [0, 2.5]], 10), F); o.p(afila([[0, 2.4, 0], [.04, 2.85, 0], [.3, 3.02, 0], [.52, 2.9, 0]], .045, .028, 12, 6), F); o.em(.52, 2.5, 0, 0, 1, () => { o.p(torno([[0, .34], [.03, .33], [.17, .2], [.17, .17], [0, .17]], 6), F); o.p(torno([[0, -.2], [.13, -.2], [.15, -.16], [0, -.15]], 6), F); for (let i = 0; i < 6; i++) o.p(cx, F, cos(i / 6 * T2) * .13, 0, sin(i / 6 * T2) * .13, .018, .36, .018); o.p(bl, L, 0, 0, 0, .085, .13, .085); }); },
    /* fogueira com tora de sentar */
    fogueira(o, v) { Casas3D.fogueira(o); const P1 = mad(0x6a5038); for (let i = 0; i < 3; i++) { const a = i * 2.1 + v; o.p(cl, P1, sin(a) * 1.9, .2, cos(a) * 1.9, .2, 1.3, .2, PI / 2, a + PI / 2, 0); } },
    tenda(o, v) { Casas3D.tenda(o, [0x6a6258, 0x7a5a4a, 0x4a5a6a, 0x8a7a5a, 0x5a4a6a][v % 5], v + 11); },
    /* monte de caixas, sacos e barris */
    carga(o, v) { const rd = sorteio(v + 3), K = Casas3D; o.em(0, 0, 0, rd() * .4, 1, () => K.caixote(o)); o.em(.95, 0, .2, .6, .9, () => K.barril(o)); o.em(-.2, .78, .02, .5, .72, () => K.caixote(o)); if (v % 2) o.em(-.95, 0, .3, 1.1, .85, () => K.barril(o)); },
    /* muro baixo de pedra solta, 4 m. v%3: inteiro, falhado, caído */
    murinho(o, v) { const rd = sorteio(v + 21), t = v % 3, c = [0x6a6670, 0x8a8478, 0xa8a090][floor(v / 3) % 3], A = ped(c), D = ped(c - 0x181818); for (let j = 0; j < 4 - t; j++) for (let i = 0; i < 8; i++) { if (t && rd() < .16 * (j + t)) continue; o.p(pd[(i + j) % 4], (i + j) % 2 ? A : D, -1.85 + i * .52 + (j % 2) * .22, .14 + j * .27, (rd() - .5) * .12, .31, .17, .29, rd() * .3, rd() * 6, rd() * .3); } if (t) entulho(o, rd, 7, 4, 1.4, [A, D]); },
    /* pedras grandes do campo. v: cor e forma */
    pedrao(o, v) { const rd = sorteio(v * 3 + 1), c = [0x5a5660, 0x6c6258, 0x3c3a46, 0x8a8a92, 0x565c70][floor(v / 4) % 5], A = ped(c, floor(v / 4) % 5 === 1 ? .5 : 0), D = ped(max(0, c - 0x141414)); const R = rocha(v + 9, 2, .16); o.p(R, A, 0, .5, 0, 1.5 + rd() * .5, 1.1 + rd() * .7, 1.3 + rd() * .5, rd() * .3, rd() * 6, rd() * .3); for (let i = 0; i < 4; i++) o.p(pd[i], i % 2 ? A : D, (rd() - .5) * 3.4, .15, (rd() - .5) * 3, .3 + rd() * .6, .25 + rd() * .4, .3 + rd() * .6, rd(), rd() * 6); },
    /* coluna quebrada: v%3 alta, baixa, caída */
    coluna(o, v) { const t = v % 3, c = [0x8a8690, 0xc6c0b2, 0x3a3846, 0xd8d6d0][floor(v / 3) % 4], A = ped(c), D = ped(max(0, c - 0x1c1c1c)), rd = sorteio(v + 2), H = [4.6, 1.9, 4.2][t], corpo = h => { const g = new THREE.CylinderGeometry(.46, .52, h, 18, 1); return molda(g, q => { const a = Math.atan2(q.z, q.x), r = hypot(q.x, q.z); if (r > .2) { const k = 1 - .07 * abs(sin(a * 8)); q.x *= k; q.z *= k; } if (q.y > h / 2 - .01) q.y += sin(a * 3 + v) * .22; }); }; o.p(cx, D, 0, .12, 0, 1.4, .3, 1.4); o.p(torno([[0, .26], [.68, .26], [.7, .36], [.58, .46], [.52, .5], [0, .5]], 18), A); if (t < 2) { o.p(corpo(H), A, 0, .5 + H / 2, 0); if (!t) { o.p(torno([[0, 0], [.48, 0], [.6, .12], [.66, .3], [0, .3]], 16), D, .02, H + .35, 0, 1, 1, 1, .08, 0, .1); } } else { o.p(corpo(1.0), A, 0, 1, 0); o.p(corpo(H), A, .6 + H / 2, .5, .5, 1, 1, 1, 0, .3, PI / 2); } entulho(o, rd, 6, 2.8, 2.8, [A, D]); },
  };

  /* ponto de vista da passagem: as duas pedras, a luz no meio e, na volta, o nome do lado de lá só para quem já foi */
  function portal(T, p) {
    const a = p.olha, u = p.u, v = p.v, M = Terras.M; if (!p.semPedra) { T.poe('passagem', p.pedra === undefined ? T.L.i : p.pedra, u - sin(a) * 1.1, v - cos(a) * 1.1, a, { k: p.k || 1 }); const c = cos(a), s = sin(a); for (const q of [-1, 1]) for (const e of [2.9, 3.8]) T.ob(u - s * 1.1 + c * e * q, v - cos(a) * 1.1 - s * e * q, .8); }
    M.T.luz(u, v, 2.4, p.cor || 0xbfa0ff, 1.1, 14); const x = T.X(u) - sin(a) * 1.3, z = T.Z(v) - cos(a) * 1.3, y = T.y(u, v) + 2.75, eu = M; if (typeof Golpes !== 'undefined') Golpes.luz('portal', { x, y, z, w: 4.6, h: 5.6, cor: p.cor || 0xbfa0ff, p: [p.jeito || 0, 1, 1], life: 1e9, upd: (k, d, f) => { if (Terras.M !== eu) { f.m.visible = false; f.life = 0; return; } f.m.visible = hypot(P.x - x, P.z - z) < 80; f.u.uK.value = .4; } });
  }
  return { PECA, letras, parede, quebra, viga, entulho, raiz, cristal, portal, ped, blo, rac, mad, met, pan, reb, tel, gel, luz, ESC, pd, pdB, ru, mt };
})();
