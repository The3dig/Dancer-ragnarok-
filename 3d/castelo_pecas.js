// =====================================================================
//  🏰 Paredes, vitrais, estátuas e enfeites do castelo da guilda (25/12). As paredes eram lisas e iguais: agora cada sala tem a sua
//  arquitetura: saguão gótico com vitrais, arsenal de pedra bruta, banquete de madeira e reboco, biblioteca com livros até em cima e
//  vestíbulo com os guardiões de pedra. Criado para o jogo, não está no livro.
//    Medidas do castelo (1 = 2,4 m). Cada vão é feito uma vez só e a parede inteira é soldada numa malha (um desenho por quadro).
//    VAOS[sala][lado] = [[de, até, o quê], ...], na coordenada do castelo (x nos lados n e s; z nos lados o e l), visto de dentro da sala
//    J vitral · B estandarte da guilda · N guardião de pedra · R fundo do trono · P portão · Q liso (quadro de avisos) · E escudo e espadas
//    F fresta · C relíquia do Campeão Sombrio · T troféu de caça · A aparador · H chaminé · L livros até em cima
// =====================================================================
'use strict';
const CasteloPecas = (() => {
  const { M, GEO, afila, torno, placa, molda, sorteio, soldar, obra, LITM } = Pintura3D, K = Casas3D, { FERRO, LATAO, ESCURO, PAU, PAUC, CHAMA } = K.mat, { viga, espada, folhagem } = K, { vela, cortina } = Moveis3D;
  const PI = Math.PI, T2 = PI * 2, { sin, cos, min, max, round, abs, sqrt } = Math, H = 6;
  const cx = GEO.box, bl = GEO.sph, cone = GEO.cone, bp = new THREE.SphereGeometry(1, 7, 5), c8 = new THREE.CylinderGeometry(1, 1, 1, 8, 1, true), c6 = new THREE.CylinderGeometry(1, 1, 1, 6), DISCO = new THREE.CylinderGeometry(1, 1, 1, 14).rotateX(PI / 2), LOS = new THREE.CylinderGeometry(1, 1, 1, 4).rotateX(PI / 2), ANEL = new THREE.TorusGeometry(1, .16, 5, 18), ANEL2 = new THREE.TorusGeometry(1, .09, 5, 24);
  const pd = c => M(c, { tx: 'pedra' }), bk = c => M(c, { tx: 'bloco' }), tb = c => M(c, { tx: 'tabua' }), pn = c => M(c, { tx: 'pano' }), mt = c => M(c, { tx: 'metal' }), OURO = M(0xe0b04a, { tx: 'metal', emissive: 0x2a1a04 }), ACO = mt(0xaab6c4), CHUMBO = mt(0x2a2a30), NEGRO = mt(0x2a2630), VINHO = pn(0x8a1626), VINHO2 = pn(0x5e0e1a), VELA = M(0xf2e8d0), OSSO = pd(0xe2dcc8), CAPAS = [0x8a2a2a, 0x2a4a7a, 0x3a6a3a, 0x8a6a2a, 0x5a3a70, 0x2a6a6a, 0x6a3a22, 0xb8a888].map(pn);
  const T = {
    nobre: { muro: bk(0xc2b396), cl: pd(0xe2d6be), md: pd(0xa99a7e), es: pd(0x6c604e), mad: tb(0x5a361e), mad2: tb(0x7e5432), vid: [0x86182f, 0xf2b844, 0x2a54b8, 0x2f9a5a] },
    armas: { muro: bk(0x8a847a), cl: pd(0xa6a094), md: pd(0x756e62), es: pd(0x4a443c), mad: tb(0x4a2e1c), mad2: tb(0x6c4629), vid: [0x23456e, 0xd0e4f4, 0x5a86b8, 0xb03a34] },
    festa: { muro: M(0xe6d5b0, { tx: 'reboco' }), cl: pd(0xd8c8a4), md: tb(0x7a4c2a), es: tb(0x4e2e1a), mad: tb(0x64401f), mad2: tb(0x8e5e36), vid: [0xb0481a, 0xffd060, 0x8a1c2c, 0x4a8c3a] },
    livros: { muro: tb(0x4e301c), cl: tb(0x8a5a34), md: tb(0x66401f), es: tb(0x38200f), mad: tb(0x40261a), mad2: tb(0x6e4629), vid: [0x44288a, 0xf4cc64, 0x2a7cb4, 0x9c3c8c] },
  };
  const TEMA = { saguao: 'nobre', vest: 'nobre', arsenal: 'armas', banquete: 'festa', biblio: 'livros' };
  const VAOS = {
    saguao: { n: [[-11, -7.35, 'N'], [-7.35, -3.7, 'B'], [-3.7, 3.8, 'R'], [7.2, 11, 'N']], s: [[-11, -8.03, 'J'], [-8.03, -5.07, 'N'], [-5.07, -2.1, 'B'], [2.1, 5.07, 'B'], [5.07, 8.03, 'N'], [8.03, 11, 'J']], o: [[-9, -5.45, 'J'], [-5.45, -1.9, 'J'], [1.9, 5.45, 'J'], [5.45, 9, 'J']], l: [[-9, -5.45, 'J'], [-5.45, -1.9, 'J'], [1.9, 5.45, 'J'], [5.45, 9, 'J']] },
    vest: { n: [[-6, -2.1, 'Q'], [2.1, 6, 'B']], s: [[-6, -2.1, 'N'], [-2.1, 2.1, 'P'], [2.1, 6, 'N']], o: [[9, 12.33, 'N'], [12.33, 15.67, 'J'], [15.67, 19, 'N']], l: [[9, 12.33, 'N'], [12.33, 15.67, 'J'], [15.67, 19, 'N']] },
    arsenal: { n: [[-25, -21.5, 'F'], [-21.5, -18, 'E'], [-18, -14.5, 'E'], [-14.5, -11, 'F']], s: [[-25, -21.5, 'E'], [-21.5, -18, 'B'], [-18, -14.5, 'B'], [-14.5, -11, 'E']], o: [[-7, -2.33, 'E'], [-2.33, 2.33, 'C'], [2.33, 7, 'E']], l: [[-7, -1.9, 'E'], [1.9, 7, 'E']] },
    banquete: { n: [[11, 14.5, 'A'], [14.5, 18, 'J'], [18, 21.5, 'J'], [21.5, 25, 'T']], s: [[11, 14.5, 'T'], [14.5, 18, 'J'], [18, 21.5, 'J'], [21.5, 25, 'A']], l: [[-7, -2.33, 'J'], [-2.33, 2.33, 'H'], [2.33, 7, 'J']], o: [[-7, -1.9, 'T'], [1.9, 7, 'A']] },
    biblio: { n: [[-8, -4.8, 'L'], [-4.8, -1.6, 'L'], [-1.6, 1.6, 'J'], [1.6, 4.8, 'L'], [4.8, 8, 'L']], s: [[-8, -4.07, 'L'], [-4.07, -.13, 'L'], [-.13, 3.8, 'L']], o: [[-22, -18.75, 'L'], [-18.75, -15.5, 'L'], [-15.5, -12.25, 'L'], [-12.25, -9, 'L']], l: [[-22, -18.75, 'L'], [-18.75, -15.5, 'L'], [-15.5, -12.25, 'L'], [-12.25, -9, 'L']] },
  };

  // ---------------- contas de arco em ponta
  const og = u => { u = min(1, abs(u)); const c = .42; return sqrt(max(0, ((1 + c) ** 2 - (u + c) ** 2) / ((1 + c) ** 2 - c * c))); };
  /* do pé direito ao pé esquerdo do arco: w de largura, ys onde ele nasce, r o quanto sobe */
  const ogi = (w, ys, r, n = 7) => { const P = []; for (let i = -n; i <= n; i++) { const u = -sin(i / n * PI / 2); P.push([u * w / 2, ys + r * og(u)]); } return P; };
  const vao = (w, y0, ys, r, n) => [[-w / 2, y0], ...ogi(w, ys, r, n).reverse(), [w / 2, y0]];
  const fio = (o, m, w, y0, ys, r, z, e, n = 7) => { const A = ogi(w, ys, r, n).map(([x, y]) => [x, y, z]); for (const s of [1, -1]) { const P = [[s * w / 2, y0, z], [s * w / 2, (y0 + ys) / 2, z], ...(s > 0 ? A.slice(0, n + 1) : A.slice(n).reverse())]; o.p(afila(P, e, e, 14, 5), m); } };
  const FLOR = placa([[0, 0], [.10, .10, .17, .27], [.07, .24], [0, .42], [-.07, .24], [-.17, .27], [-.10, .10, 0, 0]], .05, .01, 3), ROSETA = placa(Array.from({ length: 16 }, (_, i) => { const a = i / 16 * T2, r = i % 2 ? .62 : 1; return [cos(a) * r, sin(a) * r]; }), .3, 0);

  // ---------------- o que é comum a cada tema: pilares, rodapé e cimalha (a, b: começo e fim na parede; nos: onde ficam os pilares)
  const FOLHA = placa([[-.05, 0], [.05, 0], [.075, .12], [0, .24], [-.075, .12]], .03, 0), CAP = torno([[0, 0], [.10, 0], [.13, .05], [.11, .09], [.15, .2], [.25, .3], [0, .3]], 10);
  function pilar(o, t, x) {
    o.p(cx, t.es, x, .24, .17, .66, .48, .36); o.p(cx, t.md, x, .52, .15, .58, .09, .32);
    for (const [dx, dz, r] of [[0, .22, .11], [-.19, .11, .08], [.19, .11, .08]]) { o.p(c8, t.cl, x + dx, 2.5, dz, r, 3.9, r); for (const y of [.62, 2.4, 4.36]) o.p(cx, t.md, x + dx, y, dz, r * 2.3, .07, r * 2.3); }
    o.p(CAP, t.cl, x, 4.42, .17, 1.25, 1, .85); for (const a of [-1, 0, 1]) o.p(FOLHA, OURO, x + sin(a) * .2, 4.46, .17 + cos(a) * .16, 1.1, 1, 1, -.28, a, 0); o.p(cx, t.md, x, 4.77, .17, .62, .1, .38); o.p(c8, t.cl, x, 5.02, .12, .1, .42, .1);
  }
  const CIMA = {
    nobre(o, t, a, b) { const m = (a + b) / 2, w = b - a, n = max(1, round(w / .36)), q = max(1, round(w / .74)); o.p(cx, t.md, m, 5.26, .05, w, .1, .1); o.p(cx, t.es, m, 5.49, .02, w, .36, .06); o.p(cx, t.cl, m, 5.80, .10, w, .12, .22); o.p(cx, t.md, m, 5.94, .15, w, .16, .32); for (let i = 0; i < n; i++) o.p(cx, t.cl, a + (i + .5) * w / n, 5.69, .09, .16, .1, .14); for (let i = 0; i < q; i++) o.p(ROSETA, OURO, a + (i + .5) * w / q, 5.47, .06, .11, .11, .11); },
    armas(o, t, a, b) { const m = (a + b) / 2, w = b - a, n = max(1, round(w / .8)); o.p(cx, t.mad, m, 5.2, .1, w, .26, .22); o.p(cx, t.es, m, 5.94, .14, w, .18, .3); for (let i = 0; i < n; i++) { const x = a + (i + .5) * w / n; o.p(placa([[0, 0], [0, .52], [.34, .52], [.30, .2, 0, 0]], .3, .02, 4), t.cl, x, 5.34, .02, 1, 1, 1, 0, -PI / 2); } },
    festa(o, t, a, b) { const m = (a + b) / 2, w = b - a, n = max(1, round(w / .6)); o.p(cx, t.es, m, 5.0, .06, w, .1, .14); o.p(cx, t.mad2, m, 5.36, .03, w, .62, .08); o.p(cx, t.es, m, 5.74, .08, w, .14, .2); o.p(cx, t.mad, m, 5.92, .13, w, .2, .3); const C = [VINHO, pn(0x27508a), pn(0xc89a34), pn(0x3a6a3a)]; for (let i = 0; i < n; i++) o.p(placa([[-.15, .17], [.15, .17], [.16, -.06, 0, -.22], [-.16, -.06, -.15, .17]], .04, .01, 4), C[i % 4], a + (i + .5) * w / n, 5.37, .1); },
    livros(o, t, a, b) { const m = (a + b) / 2, w = b - a, n = max(1, round(w / .3)); o.p(cx, t.es, m, 5.34, .04, w, .1, .1); o.p(cx, t.md, m, 5.54, .06, w, .3, .12); o.p(cx, OURO, m, 5.70, .13, w, .035, .03); o.p(cx, t.cl, m, 5.80, .12, w, .12, .26); o.p(cx, t.es, m, 5.94, .17, w, .16, .36); for (let i = 0; i < n; i++) o.p(cx, t.cl, a + (i + .5) * w / n, 5.55, .13, .09, .16, .05); },
  };
  const PE = {
    nobre(o, t, a, b) { const m = (a + b) / 2, w = b - a; o.p(cx, t.es, m, .15, .07, w, .3, .16); o.p(cx, t.md, m, .34, .04, w, .1, .1); },
    armas(o, t, a, b) { const n = max(1, round((b - a) / .8)), r = sorteio(round(b * 9) + 3); for (let i = 0; i < n; i++) o.p(cx, r() < .5 ? t.es : t.md, a + (i + .5) * (b - a) / n, .22 + r() * .04, .07, (b - a) / n - .04, .46 + r() * .08, .16 + r() * .06); },
    festa(o, t, a, b) { o.p(cx, t.es, (a + b) / 2, .14, .07, b - a, .28, .16); }, livros(o, t, a, b) { o.p(cx, t.es, (a + b) / 2, .14, .07, b - a, .28, .16); },
  };
  const POSTE = {
    nobre: pilar,
    armas(o, t, x) { o.p(cx, t.es, x, .3, .14, .6, .6, .32); o.p(cx, t.mad, x, 2.9, .13, .34, 5.1, .28); for (const y of [.9, 2.5, 4.3]) { o.p(cx, FERRO, x, y, .13, .39, .12, .33); for (const s of [-1, 1]) o.p(bp, ACO, x + s * .1, y, .3, .03, .03, .02); } for (const s of [-1, 1]) viga(o, x + s * .1, 4.3, x + s * .8, 5.1, .13, .16, t.mad, .18); },
    festa(o, t, x) { o.p(cx, t.es, x, .22, .13, .5, .44, .28); o.p(cx, t.mad, x, 2.9, .11, .3, 5.4, .22); for (const s of [-1, 1]) { o.p(cx, t.mad2, x + s * .08, 3.3, .24, .05, 3.2, .04); o.p(placa([[0, 0], [0, -.9], [.10, -.9], [.16, -.2, .8, -.12], [.8, 0]], .16, 0, 5), t.mad, x + s * .14, 4.96, .11, s, 1, 1); } o.p(ROSETA, OURO, x, 4.72, .25, .13, .13, .16); o.p(ROSETA, OURO, x, 1.86, .25, .1, .1, .16); },
    livros(o, t, x) { o.p(cx, t.es, x, .3, .16, .5, .6, .34); o.p(c8, t.cl, x, 2.9, .19, .13, 4.6, .13); for (const y of [.66, 5.1]) o.p(cx, OURO, x, y, .19, .36, .08, .32); o.p(CAP, OURO, x, 4.86, .19, 1.0, .9, .8); o.p(cx, t.cl, x, 5.22, .16, .5, .1, .34); },
  };

  // ---------------- peças que vários vãos usam
  function lambri(o, t, w, y1 = 1.22) {
    const n = max(2, round(w / .62)), e = w / n, ym = (.5 + y1) / 2; o.p(cx, t.mad, 0, (.36 + y1) / 2, .03, w, y1 - .36, .08); o.p(cx, t.mad2, 0, y1 + .03, .08, w, .09, .18); o.p(cx, t.mad2, 0, .43, .06, w, .1, .13);
    for (let i = 0; i < n; i++) { const x = (i + .5 - n / 2) * e; o.p(cx, t.mad2, x - e / 2 + (i ? 0 : .03), ym, .085, .07, y1 - .5, .06); o.p(placa([[-e * .3, -.24], [e * .3, -.24], [e * .3, .14], [0, .32], [-e * .3, .14]], .04, .012), t.mad2, x, ym - .02, .085); o.p(LOS, OURO, x, ym, .12, .055, .055, .03); } o.p(cx, t.mad2, w / 2 - .03, ym, .085, .07, y1 - .5, .06);
  }
  const VID = {}, vid = c => VID[c] || (VID[c] = M(c, { tx: 'vitral', emissive: c, emissiveIntensity: .95 }));
  /* vitral em ponta: duas lancetas, rosa em cima, moldura de pedra e peitoril; w e h do vidro, y0 embaixo */
  function janela(o, t, w, y0, h) {
    const G = t.vid.map(vid), r = w * .72, ys = y0 + h - r, wl = w / 2, rl = wl * .72, yl = ys - rl + w * .06; o.p(placa(vao(w, y0, ys, r), .04, 0), G[0], 0, 0, .02);
    for (const s of [-1, 1]) { const x = s * w / 4, n = max(3, round((yl + rl * .4 - y0) / .5)), pas = (yl + rl * .45 - y0 - .28) / (n - 1); o.p(placa(vao(wl * .7, y0 + .1, yl, rl * .72, 5), .04, 0), G[2], x, 0, .035);
      for (let i = 0; i < n; i++) { const y = y0 + .28 + i * pas, k = (i + (s > 0)) % 2; o.p(LOS, G[k ? 1 : 3], x, y, .055, wl * .30, pas * .42, .03); o.p(DISCO, G[k ? 0 : 1], x, y, .07, wl * .12, wl * .12, .03); if (i < n - 1) o.p(cx, CHUMBO, x, y + pas / 2, .062, wl * .72, .024, .02); }
      o.em(x, 0, 0, 0, 1, () => fio(o, t.cl, wl - .02, y0, yl, rl, .07, .035, 5)); }
    const yr = ys + r * .40, rr = w * .19; o.p(DISCO, G[3], 0, yr, .04, rr, rr, .04); for (let i = 0; i < 6; i++) { const a = i / 6 * T2 + .52; o.p(DISCO, G[i % 2 ? 1 : 2], cos(a) * rr * .6, yr + sin(a) * rr * .6, .06, rr * .27, rr * .27, .03); } o.p(DISCO, G[0], 0, yr, .065, rr * .28, rr * .28, .04); o.p(ANEL, t.cl, 0, yr, .07, rr, rr, rr * .6);
    o.p(cx, t.cl, 0, (y0 + yl) / 2 + rl * .2, .075, .08, yl + rl * .4 - y0, .1); fio(o, t.cl, w + .08, y0, ys, r + .05, .08, .065); fio(o, t.md, w + .34, y0 - .02, ys, r + .2, .05, .095);
    o.p(cx, t.cl, 0, y0 - .06, .13, w + .62, .12, .34); o.p(cx, t.md, 0, y0 - .17, .09, w + .46, .12, .24); o.p(FLOR, OURO, 0, y0 + h + .22, .1);
  }
  /* guardião de pedra: cavaleiro de elmo, manto comprido e a espada fincada no chão. 1,5 de altura */
  function guardiao(o, m, m2) {
    o.p(torno([[0, 0], [.30, 0], [.27, .1], [.20, .5], [.17, .72], [.21, .92], [.20, 1.04], [.10, 1.12], [0, 1.12]], 12), m, 0, 0, 0, 1, 1, .78); for (let i = -2; i <= 2; i++) o.p(cone, m2, i * .095, .3, .19 - abs(i) * .02, .045, .62, .03);
    o.p(molda(new THREE.PlaneGeometry(1, 1, 12, 5), v => { const u = v.x * 2, k = .5 - v.y; v.x = u * (.22 + k * .16); v.z = -.17 - k * .1 + abs(u) * .10 + sin(u * 11) * .018 * (.4 + k); v.y = 1.05 - k * 1.05; }), m2);
    for (const s of [-1, 1]) { o.p(bl, m, s * .235, 1.0, .01, .105, .085, .11); o.p(afila([[s * .24, .98, .02], [s * .27, .80, .10], [s * .05, .74, .25]], .062, .05, 6, 6), m); o.p(bp, m2, s * .035, .745, .265, .05, .055, .05); }
    o.p(cx, m2, 0, .40, .27, .065, .72, .022); o.p(cx, OURO, 0, .80, .27, .30, .045, .045); o.p(c6, m2, 0, .88, .27, .022, .14, .022); o.p(bp, OURO, 0, .97, .27, .036, .036, .036);
    o.p(torno([[0, 0], [.10, 0], [.115, .06], [.115, .2], [.08, .3], [0, .34]], 10), m, 0, 1.12, .01); o.p(cx, ESCURO, 0, 1.27, .115, .15, .025, .02); o.p(cx, m2, 0, 1.24, .12, .022, .2, .02); o.p(placa([[-.12, 0], [.10, 0], [.12, .1, .02, .2], [-.1, .16, -.12, 0]], .03, .005, 4), OURO, 0, 1.40, 0, 1, 1, 1, 0, PI / 2);
  }
  const moldurao = (o, t, w, y0, ys, r) => { o.p(placa(vao(w, y0, ys, r), .03, 0), t.es, 0, 0, .015); fio(o, t.cl, w, y0, ys, r, .06, .06); fio(o, t.md, w + .24, y0, ys, r + .13, .04, .08); };
  function castical5(o, x, y, z, k = 1) { o.em(x, y, z, 0, k, () => { o.p(torno([[0, 0], [.16, 0], [.15, .04], [.05, .08], [.03, .3], [.05, .5], [.03, .56], [.03, .9], [.05, .94], [0, .94]], 9), LATAO); for (const s of [-1, 1]) for (const q of [.13, .25]) o.p(afila([[0, .62, 0], [s * q * .7, .60 - q * .2, 0], [s * q, .80, 0]], .014, .012, 6, 4), LATAO); for (const q of [-.25, -.13, 0, .13, .25]) vela(o, q, q ? .80 : .93, 0, .13, .022); }); }

  // ---------------- os vãos: x no meio do vão, y do chão, z saindo da parede
  const VAO = {
    J(o, t, w, tema) { const L = w - .62; if (tema === 'nobre') { lambri(o, t, L); janela(o, t, min(1.75, L - .5), 1.62, 3.32); } else if (tema === 'festa') { lambri(o, t, L + .3, 1.5); janela(o, t, min(1.7, L - .5), 1.92, 2.7); } else { janela(o, t, min(2.0, L - .35), 1.7, 3.3); for (const s of [-1, 1]) prateleiras(o, t, s * (L / 2 - .02), .26, .4, 5.1, 40 + s); } },
    B(o, t, w, tema) { const L = w - .62; if (tema === 'nobre') { lambri(o, t, L); moldurao(o, t, min(2.1, L - .2), 1.36, 4.3, .8); } o.p(c6, tema === 'nobre' ? OURO : FERRO, 0, 4.72, .2, .04, 1.9, .04, 0, 0, PI / 2); for (const s of [-1, 1]) { o.p(bp, OURO, s * .98, 4.72, .2, .08, .08, .08); o.p(cx, FERRO, s * .7, 4.72, .1, .05, .05, .24); } },
    Q(o, t, w) { lambri(o, t, w - .62); },
    N(o, t, w) {
      const L = min(1.7, w - .9); moldurao(o, t, L, .3, 2.75, .95);
      o.p(torno([[0, 0], [.52, 0], [.52, .14], [.44, .2], [.40, .56], [.48, .64], [.48, .74], [0, .74]], 8), t.md, 0, 0, .34, 1, 1, .92, 0, PI / 8); o.p(cx, OURO, 0, .40, .76, .30, .12, .02); o.em(0, .74, .36, 0, 1.06, () => guardiao(o, t.cl, t.md));
      /* dossel de pedra em cima da estátua: laje, frontão com a rosa de ouro e dois pináculos */
      const G = L * .39; o.p(cx, t.md, 0, 2.80, .28, G * 2 + .16, .12, .56); o.p(placa([[-G, 0], [G, 0], [0, .92]], .08, 0), t.md, 0, 2.86, .48); for (const s of [-1, 1]) { o.p(cx, t.cl, s * G / 2, 3.34, .53, .10, Math.hypot(G, .92) + .06, .12, 0, 0, s * Math.atan2(G, .92)); o.p(cx, t.cl, s * (G + .02), 3.02, .46, .16, .42, .16); o.p(cone, t.cl, s * (G + .02), 3.44, .46, .10, .44, .10); o.p(bp, OURO, s * (G + .02), 3.68, .46, .035, .035, .035); } o.p(ROSETA, OURO, 0, 3.14, .55, .13, .13, .12); o.p(FLOR, OURO, 0, 3.80, .50, .8, .8, .8); vela(o, -.34, .74, .66, .16, .035); vela(o, .36, .74, .62, .11, .035);
    },
    R(o, t, w) {   /* atrás do trono: rosácea, dossel de veludo com a coroa e os dois lados presos */
      lambri(o, t, w - .62); const Y = 3.75, G = t.vid.map(vid), C = [t.cl, t.md]; o.p(DISCO, G[2], 0, Y, .02, 1.28, 1.28, .05); for (let i = 0; i < 12; i++) { const a = i / 12 * T2; o.p(placa([[-.05, .34], [.05, .34], [.17, .78], [0, 1.0, -.17, .78]], .03, 0, 4), G[i % 2 ? 0 : 1], 0, Y, .05, 1, 1, 1, 0, 0, a); o.p(DISCO, G[i % 2 ? 1 : 3], cos(a + .262) * 1.06, Y + sin(a + .262) * 1.06, .055, .12, .12, .03); o.p(cx, t.cl, cos(a + PI / 2 + .262) * .62, Y + sin(a + PI / 2 + .262) * .62, .08, .05, .62, .07, 0, 0, a + .262); } o.p(DISCO, G[0], 0, Y, .06, .27, .27, .04); o.p(ROSETA, G[1], 0, Y, .09, .18, .18, .1); o.p(ANEL, t.cl, 0, Y, .09, .32, .32, .2); o.p(ANEL2, t.cl, 0, Y, .09, 1.30, 1.30, .8); o.p(ANEL2, t.md, 0, Y, .06, 1.47, 1.47, 1);
      for (const s of [-1, 1]) { cortina(o, VINHO, s * 3.0, 4.98, .34, 1.55, 4.5, 0, -s); o.p(c6, OURO, s * 2.62, 2.2, .40, .10, .10, .10, PI / 2); o.em(s * 2.62, 2.1, .46, 0, 1, () => { o.p(afila([[0, 0, 0], [0, -.3, .02], [0, -.6, 0]], .03, .03, 4, 5), OURO); o.p(cone, OURO, 0, -.72, 0, .08, .26, .08, PI); }); }
      o.p(c6, OURO, 0, 5.02, .34, .05, 6.3, .05, 0, 0, PI / 2); for (const s of [-1, 1]) o.p(bp, OURO, s * 3.2, 5.02, .34, .11, .11, .11); for (let i = 0; i < 6; i++) { const x = (i - 2.5) * 1.02; o.p(molda(new THREE.PlaneGeometry(1, 1, 10, 4), v => { const u = v.x * 2, k = .5 - v.y; v.x = u * .53; v.z = .12 * sin(k * PI) + .02; v.y = -k * (.62 - .34 * u * u) - .02 * sin(u * 9); }), i % 2 ? VINHO2 : VINHO, x, 5.06, .38); o.p(afila([[-.5, -.27, 0], [-.25, -.53, .03], [0, -.62, .04], [.25, -.53, .03], [.5, -.27, 0]], .025, .025, 10, 4), OURO, x, 5.06, .41); }
      o.em(0, 5.12, .40, 0, 1, () => { o.p(torno([[.42, 0], [.45, 0], [.45, .13], [.42, .13]], 18), OURO, 0, 0, 0, 1, 1, .5); for (let i = -3; i <= 3; i++) { const a = i * .42; o.p(placa([[-.08, 0], [.08, 0], [0, .34]], .03, .005), OURO, sin(a) * .44, .1, cos(a) * .22, 1, i % 2 ? .8 : 1.15, 1, 0, a); o.p(bp, i % 2 ? vid(0x2a54b8) : vid(0xb01c34), sin(a) * .455, .06, cos(a) * .235, .035, .035, .03); } });
    },
    P(o, t, w) {   /* o portão do castelo, visto de dentro */
      const L = w - .7, y = 3.3, r = 1.35; o.p(placa(vao(L, 0, y, r), .06, 0), t.mad, 0, 0, .05); for (let i = 0; i < 9; i++) { const x = (i - 4) * L / 9; o.p(cx, i % 2 ? t.mad2 : t.mad, x, (y + r * og(x / L * 2)) / 2, .10, L / 9 - .025, y + r * og(x / L * 2) - .08, .05); } o.p(cx, ESCURO, 0, 2.2, .13, .03, 4.4, .02);
      for (const yy of [.8, 2.1, 3.3]) for (const s of [-1, 1]) { o.p(cx, FERRO, s * L * .27, yy, .15, L * .44, .12, .04); o.p(LOS, FERRO, s * L * .05 + s * .02, yy, .15, .10, .13, .05); for (let i = 0; i < 4; i++) o.p(bp, ACO, s * (L * .12 + i * L * .105), yy, .18, .035, .035, .02); } for (const s of [-1, 1]) { o.p(ANEL, LATAO, s * .28, 1.55, .20, .12, .12, .12); o.p(DISCO, FERRO, s * .28, 1.68, .16, .09, .09, .06); }
      fio(o, t.cl, L + .1, 0, y, r + .06, .12, .09); fio(o, t.md, L + .42, 0, y, r + .22, .08, .12); o.p(DISCO, t.md, 0, 5.02, .10, .28, .28, .1); o.p(ROSETA, OURO, 0, 5.02, .17, .2, .2, .16);
    },
    E(o, t, w) {   /* arsenal: tábua com espadas em pé e, em cima, o escudo com as duas espadas cruzadas */
      const L = min(3.2, w - .7), C = [VINHO, pn(0x27508a), pn(0xc89a34)], r = sorteio(round(w * 10)); o.p(cx, t.mad, 0, 1.12, .05, L, 1.1, .1); for (let i = 0; i < 6; i++) o.p(cx, t.mad2, (i - 2.5) * L / 6, 1.12, .10, L / 6 - .03, 1.02, .03); for (const y of [.72, 1.42]) { o.p(cx, t.mad, 0, y, .18, L, .09, .12); o.p(cx, FERRO, 0, y, .245, L, .03, .015); }
      const n = max(3, round(L / .46)); for (let i = 0; i < n; i++) { const x = (i + .5 - n / 2) * L / n; if (i % 3 === 1) { o.p(c6, PAUC, x, 1.18, .21, .03, 1.5, .03); o.p(placa([[0, 0], [.22, -.05], [.28, .16], [.22, .36], [0, .24]], .025, .008, 4), ACO, x, 1.62, .21); } else espada(o, x, 1.62, .20, 0, 0, PI, 1.42); }
      o.em(0, 3.18, .10, 0, 1.55, () => { for (const s of [-1, 1]) { o.p(placa([[-.05, 0], [.05, 0], [.045, 1.02], [0, 1.16], [-.045, 1.02]], .02, .008), ACO, -s * .42, -.52, 0, 1, 1, 1, 0, 0, -s * .72); o.p(cx, OURO, -s * .42, -.52, .02, .34, .05, .06, 0, 0, -s * .72); o.p(c6, PAU, -s * .50, -.62, .02, .028, .24, .028, 0, 0, -s * .72); o.p(bp, OURO, -s * .59, -.72, .02, .05, .05, .05); } o.p(placa([[-.40, .36], [0, .50, .40, .36], [.44, -.08, 0, -.54], [-.44, -.08, -.40, .36]], .08, .02, 8), ACO, 0, 0, .07); o.p(placa([[-.33, .30], [0, .42, .33, .30], [.36, -.07, 0, -.45], [-.36, -.07, -.33, .30]], .05, .012, 8), C[round(w) % 3], 0, 0, .12); viga(o, 0, -.4, 0, .36, .165, .09, OURO, .02); viga(o, -.32, .04, .32, .04, .165, .09, OURO, .02); o.p(bp, ACO, 0, .04, .18, .1, .1, .05); });
      for (const s of [-1, 1]) if (L > 2.6) { o.p(DISCO, t.mad, s * (L / 2 - .2), 3.2, .06, .33, .33, .1); o.p(ANEL2, FERRO, s * (L / 2 - .2), 3.2, .11, .33, .33, .4); o.p(bl, ACO, s * (L / 2 - .2), 3.2, .1, .11, .11, .09); }
    },
    F(o, t, w) {   /* fresta com luz fria e grade, e a prateleira de elmos */
      const G = vid(0x9cc4ee); o.p(placa(vao(.7, 2.3, 4.0, .55), .04, 0), G, 0, 0, .02); for (const x of [-.17, .17]) o.p(cx, FERRO, x, 3.35, .06, .04, 2.2, .04); for (const y of [2.7, 3.2, 3.7]) o.p(cx, FERRO, 0, y, .06, .7, .04, .04); for (let i = 0; i < 7; i++) for (const s of [-1, 1]) o.p(cx, i % 2 ? t.cl : t.md, s * (.35 + .13 + (i % 2) * .04), 2.42 + i * .26, .06, .26 + (i % 2) * .08, .24, .16); const A = ogi(.98, 4.0, .7, 4); for (let i = 0; i < A.length - 1; i++) { const p = A[i], q = A[i + 1]; o.p(cx, i % 2 ? t.cl : t.md, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2, .07, .26, Math.hypot(p[0] - q[0], p[1] - q[1]) + .03, .18, 0, 0, Math.atan2(-(q[0] - p[0]), q[1] - p[1])); } o.p(cx, t.cl, 0, 2.2, .12, 1.3, .16, .3);
      const L = min(2.4, w - .8); o.p(cx, t.mad2, 0, 1.42, .2, L, .07, .42); for (const s of [-1, 1]) o.p(placa([[0, 0], [0, -.4], [.08, -.4], [.12, -.1, .36, -.06], [.36, 0]], .08, 0, 4), FERRO, s * L * .38, 1.4, .02, 1, 1, 1, 0, -PI / 2); for (let i = 0; i < 4; i++) o.em((i - 1.5) * L / 4, 1.46, .22, (i - 1.5) * -.12, 1, () => { o.p(torno([[0, 0], [.15, 0], [.16, .1], [.155, .24], [.11, .36], [0, .41]], 10), i % 2 ? ACO : mt(0x8a7a5a)); o.p(cx, ESCURO, 0, .2, .15, .2, .035, .03); o.p(cx, LATAO, 0, .17, .16, .03, .28, .02); if (i % 2) o.p(placa([[-.16, 0], [.12, 0], [.16, .16, 0, .24], [-.14, .18, -.16, 0]], .035, .005, 4), VINHO, 0, .37, 0, 1, 1, 1, 0, PI / 2); });
    },
    C(o, t, w) {   /* relíquia do Campeão Sombrio: o elmo de chifres e a lâmina partida, num altar com velas */
      moldurao(o, t, 2.7, .3, 3.3, 1.25); o.p(cx, t.es, 0, .34, .34, 2.3, .68, .66); o.p(cx, t.cl, 0, .72, .34, 2.5, .1, .76); o.p(cx, VINHO, 0, .74, .36, 1.1, .075, .78); o.p(cx, VINHO, 0, .52, .755, 1.1, .42, .02); o.p(cx, OURO, 0, .32, .765, 1.1, .035, .02);
      o.p(placa([[-.72, .7], [0, .9, .72, .7], [.8, -.15, 0, -.95], [-.8, -.15, -.72, .7]], .1, .03, 8), t.mad, 0, 2.55, .10); o.p(placa([[-.62, .6], [0, .78, .62, .6], [.69, -.13, 0, -.82], [-.69, -.13, -.62, .6]], .06, .02, 8), t.mad2, 0, 2.55, .16);
      o.em(0, 2.22, .34, 0, 1.55, () => { o.p(torno([[0, 0], [.20, 0], [.23, .12], [.22, .3], [.15, .46], [0, .52]], 12), NEGRO); o.p(cx, vid(0xff3018), 0, .24, .215, .26, .04, .02); o.p(cx, NEGRO, 0, .16, .225, .06, .3, .05); for (const s of [-1, 1]) { o.p(afila([[s * .18, .34, 0], [s * .42, .42, .02], [s * .52, .70, .08], [s * .42, .92, .16]], .07, .012, 9, 6), OSSO); o.p(placa([[0, 0], [.10, -.02], [.09, -.24], [.02, -.3]], .03, .008), NEGRO, s * .10, .1, .2, s, 1, 1); } });
      o.p(placa([[-.09, 0], [.09, 0], [.10, .62], [.03, .74], [-.02, .6], [-.10, .7]], .03, .01), NEGRO, .02, .82, .42, 1.2, 1, 1, -1.35, 0, .2); o.p(cx, OURO, .02, .82, .30, .5, .07, .07, 0, .1); for (const s of [-1, 1]) { castical5(o, s * .92, .77, .34, .72); vela(o, s * .62, .77, .56, .14, .035); }
    },
    T(o, t, w) {   /* cabeça de cervo entalhada em madeira, com galhada, e duas grinaldas */
      const L = w - .62; lambri(o, t, L + .3, 1.5); o.em(0, 3.0, .06, 0, 1.5, () => { o.p(placa([[-.36, .3], [0, .46, .36, .3], [.4, -.1, 0, -.5], [-.4, -.1, -.36, .3]], .07, .02, 8), t.mad, 0, 0, 0); const C = pn(0x8a5a32); o.p(afila([[0, -.16, .02], [0, 0, .16], [0, .16, .22]], .15, .11, 6, 8), C); o.p(bl, C, 0, .2, .28, .11, .12, .15); o.p(bl, C, 0, .13, .42, .065, .06, .10); o.p(bp, ESCURO, 0, .14, .515, .03, .022, .02); for (const s of [-1, 1]) { o.p(bp, ESCURO, s * .085, .22, .37, .016, .018, .014); o.p(cone, C, s * .17, .27, .2, .045, .17, .03, 0, 0, -s * 1.1); const g = [[s * .06, .3, .2], [s * .2, .46, .16], [s * .4, .56, .14], [s * .46, .84, .2]]; o.p(afila(g, .028, .012, 9, 5), OSSO); for (const [a, b, c, e] of [[.16, .42, .1, .62], [.32, .52, .28, .8], [.42, .64, .58, .74]]) o.p(afila([[s * a, b, .15], [s * (a + c) / 2 + s * .02, (b + e) / 2, .17], [s * c, e, .2]], .018, .008, 5, 4), OSSO); } });
      for (const s of [-1, 1]) o.p(folhagem(70, .1, 5 + s, q => { const v = q(), a = v * PI; return [s * (L * .12 + v * L * .34), 4.72 - sin(a) * .5 + (q() - .5) * .1, .1 + q() * .08, 0, .2, 1]; }), pn(0x4a7a34));
    },
    A(o, t, w) {   /* aparador: três prateleiras de pratos, jarras e canecas */
      const L = min(3.0, w - .7); lambri(o, t, w - .4, 1.5); const Y = [1.75, 2.5, 3.25], C = [0xd8dce4, 0xc8784a, 0xe8d8b0, 0x5a86b0].map(c => mt(c)), r = sorteio(round(w * 7)); o.p(cx, t.mad, 0, 2.7, .03, L, 2.3, .06); for (const s of [-1, 1]) o.p(cx, t.mad2, s * L / 2, 2.7, .16, .1, 2.4, .36); for (const y of Y) { o.p(cx, t.mad2, 0, y, .18, L, .07, .4); o.p(cx, t.mad, 0, y + .16, .34, L, .03, .03); } o.p(placa([[-L / 2 - .06, 0], [L / 2 + .06, 0], [L / 2 + .06, .14], [L * .2, .16, 0, .5], [-L * .2, .16, -L / 2 - .06, .14]], .16, .02, 6), t.mad, 0, 3.86, .16);
      for (let j = 0; j < 3; j++) for (let i = 0; i < 6; i++) { const x = (i - 2.5) * L / 6.3, y = Y[j] + .04; if ((i + j) % 3) o.p(torno([[0, 0], [.10, .005], [.23, .05], [.24, .06], [.10, .03], [0, .03]], 14), C[(i + j * 2) % 4], x, y + .24, .10, 1, 1, 1, PI / 2 - .16); else o.p(torno([[0, 0], [.09, 0], [.14, .1], [.13, .24], [.07, .36], [.09, .44], [.07, .44], [0, .3]], 10), C[(i + 1) % 4], x, y, .2); }
    },
    H(o, t, w) {   /* chaminé da lareira, com o brasão de ferro */
      const P = [t.cl, pd(0xb4a482), pd(0xc6b690)], r = sorteio(5); for (let j = 0; j < 11; j++) { const y = 1.95 + j * .37, h = 1.62 - j * .062, p = .74 - j * .042, n = 4 + (j % 2); for (let i = 0; i < n; i++) o.p(cx, P[floor3(r)], (i + .5 - n / 2) * h * 2 / n, y, p / 2, h * 2 / n - .03, .35, p + r() * .03); } o.p(cx, t.mad, 0, 1.72, .46, 3.7, .2, .96); o.p(cx, t.mad2, 0, 1.85, .46, 3.9, .08, 1.06); o.p(DISCO, FERRO, 0, 3.3, .62, .52, .52, .12, 0); o.p(ANEL2, OURO, 0, 3.3, .69, .52, .52, .4); for (const s of [-1, 1]) o.p(cx, OURO, 0, 3.3, .70, .08, .78, .03, 0, 0, s * .78); castical5(o, -1.35, 1.89, .5, .62); castical5(o, 1.35, 1.89, .5, .62); for (const [x, c] of [[-.7, 0x8a4a2a], [.62, 0x5a86b0]]) o.p(torno([[0, 0], [.09, 0], [.14, .1], [.13, .24], [.07, .36], [.09, .44], [.07, .44], [0, .3]], 10), mt(c), x, 1.89, .5); for (const s of [-1, 1]) lambri2(o, t, s * (w / 2 - .55), .8);
    },
    L(o, t, w) { prateleiras(o, t, 0, w - .5, 1.1, 5.15, round(w * 10)); o.p(placa([[-w / 2 + .25, 0], [w / 2 - .25, 0], [w / 2 - .25, .1], [w * .2, .12, 0, .34], [-w * .2, .12, -w / 2 + .25, .1]], .1, .015, 6), t.cl, 0, 5.02, .24); o.p(ROSETA, OURO, 0, 5.2, .31, .09, .09, .1); },
  };
  const floor3 = r => Math.floor(r() * 3), floor4 = r => Math.floor(r() * 4), lambri2 = (o, t, x, w) => o.em(x, 0, 0, 0, 1, () => lambri(o, t, w, 1.5));
  /* prateleiras cheias de livros, de y0 a y1 */
  function prateleiras(o, t, x, w, y0, y1, sem) {
    const n = max(3, round((y1 - y0) / .58)), h = (y1 - y0) / n, r = sorteio(sem + 3); o.p(cx, t.es, x, (y0 + y1) / 2, .02, w, y1 - y0, .04); for (const s of [-1, 1]) o.p(cx, t.mad2, x + s * (w / 2 - .02), (y0 + y1) / 2, .12, .07, y1 - y0, .24);
    for (let j = 0; j <= n; j++) o.p(cx, t.cl, x, y0 + j * h, .13, w, .05, .27);
    for (let j = 0; j < n; j++) { let q = x - w / 2 + .07; const f = x + w / 2 - .09; while (q < f) { const e = .055 + r() * .06, a = h * (.62 + r() * .24); if (r() < .07) { q += .09; continue; } if (q + e > f + .03) break; const c = CAPAS[Math.floor(r() * 8)]; o.p(cx, c, q + e / 2, y0 + j * h + .03 + a / 2, .12, e - .006, a, .17 + r() * .03, 0, 0, r() < .08 ? .14 : 0); if (r() < .4) o.p(cx, OURO, q + e / 2, y0 + j * h + .03 + a * .74, .215, e * .8, .022, .008); q += e; } }
  }

  // ---------------- a parede: fatia de cada lado, pilares, rodapé e cimalha, com os vãos encaixados
  const fim = o => o.fim(.4, { luz: .2, fiel: 1.3 }), feitos = [];
  function vaoFeito(tipo, tema, w) { let v = feitos.find(f => f.tipo === tipo && f.tema === tema && abs(f.w / w - 1) < .1); if (!v) { const o = obra(); VAO[tipo](o, T[tema], w, tema); feitos.push(v = { tipo, tema, w, m: fim(o) }); } return v; }
  const deLado = s => new THREE.Matrix4().makeRotationY(s * PI / 2).setPosition(s * .3, 0, 0);
  /* len: comprimento em z, no meio da parede; lados: [leste/norte (+x), oeste/sul (-x)] = { tema, a, b, vaos: [[de, até, tipo]] } já na conta do lado (x para a direita de quem olha), ou null */
  function parede(len, lados) {
    const L0 = lados.find(Boolean), o = obra(), lista = []; for (const s of [1, -1]) { const L = lados[s > 0 ? 0 : 1], t = T[(L || L0).tema]; o.p(cx, t.muro, s * .15, H / 2, 0, .3, H, len); if (!L) continue; o.em(s * .3, 0, 0, s * PI / 2, 1, () => { PE[L.tema](o, t, L.a, L.b); CIMA[L.tema](o, t, L.a, L.b); const N = new Set(); for (const [a, b] of L.vaos) { N.add(+a.toFixed(2)); N.add(+b.toFixed(2)); } for (const x of N) POSTE[L.tema](o, t, max(L.a + .3, min(L.b - .3, x))); }); }
    o.p(cx, T[L0.tema].md, 0, H + .05, 0, .98, .14, len); lista.push([fim(o), new THREE.Matrix4()]);
    for (const s of [1, -1]) { const L = lados[s > 0 ? 0 : 1]; if (L) for (const [a, b, tipo] of L.vaos) if (VAO[tipo]) { const v = vaoFeito(tipo, L.tema, b - a); lista.push([v.m, deLado(s).multiply(new THREE.Matrix4().makeTranslation((a + b) / 2, 0, 0)).multiply(new THREE.Matrix4().makeScale((b - a) / v.w, 1, 1))]); } }
    const m = new THREE.Mesh(soldar(lista), LITM); m.receiveShadow = true; return m;
  }
  /* a porta: o resto da parede em volta do vão, arcos em degraus e o símbolo da sala do outro lado. len em z */
  const SIMB = {
    arsenal(o) { for (const s of [-1, 1]) espada(o, s * .16, -.17, .02, 0, 0, s * .75, .62); }, banquete(o) { o.p(torno([[0, 0], [.10, 0], [.09, .03], [.025, .06], [.025, .16], [.11, .24], [.13, .38], [.11, .38], [0, .24]], 12), OURO, 0, -.19, .02); }, biblio(o) { for (const s of [-1, 1]) o.p(placa([[0, -.12], [s * .22, -.07], [s * .22, .15], [0, .10]], .04, .01), VELA, 0, 0, .03, 1, 1, 1, 0, s * .2); o.p(cx, VINHO, 0, 0, .0, .5, .30, .02); },
    saguao(o) { o.p(torno([[.17, 0], [.19, 0], [.19, .08], [.17, .08]], 14), OURO, 0, -.12, .02, 1, 1, .4); for (let i = -2; i <= 2; i++) o.p(placa([[-.05, 0], [.05, 0], [0, .2]], .03, .005), OURO, i * .085, -.05, .06, 1, i % 2 ? .8 : 1.1, 1); }, vest(o) { o.p(ROSETA, OURO, 0, 0, .02, .2, .2, .2); },
  };
  function arco(larg, lados) {   /* lados: [[tema, símbolo], [tema, símbolo]] para +x e -x */
    const o = obra(), w = larg - .16, r = w * .56, ys = 4.72 - r, s2 = new THREE.Shape(); s2.moveTo(-larg / 2, 0); s2.lineTo(-w / 2, 0); for (const [x, y] of ogi(w, ys, r).reverse()) s2.lineTo(x, y); s2.lineTo(w / 2, 0); s2.lineTo(larg / 2, 0); s2.lineTo(larg / 2, H); s2.lineTo(-larg / 2, H); s2.closePath();
    const g = new THREE.ExtrudeGeometry(s2, { depth: .3, bevelEnabled: false }); for (const s of [1, -1]) { const L = lados[s > 0 ? 0 : 1], t = T[L[0]]; o.em(s * .3, 0, 0, s * PI / 2, 1, () => { o.p(g, t.muro, 0, 0, -.3); CIMA[L[0]](o, t, -larg / 2, larg / 2); const c = L[0] === 'festa' || L[0] === 'livros' ? [t.mad2, t.mad, t.cl] : [t.cl, t.md, t.cl]; fio(o, c[0], w - .02, 0, ys, r, .02, .085, 9); fio(o, c[1], w + .30, 0, ys, r + .16, .06, .10, 9); fio(o, c[2], w + .62, ys - .1, ys, r + .33, .05, .06, 9); fio(o, OURO, w + .46, ys - .1, ys, r + .245, .11, .022, 9);
      o.em(0, 5.02, .12, 0, 1.15, () => { o.p(DISCO, t.md, 0, 0, 0, .36, .36, .10); o.p(DISCO, t.es, 0, 0, .04, .28, .28, .06); o.p(ANEL2, OURO, 0, 0, .07, .31, .31, .3); o.em(0, 0, .08, 0, .92, () => SIMB[L[1]](o)); }); for (const k of [-1, 1]) if (larg > 3.6) { o.p(DISCO, t.es, k * (larg / 2 - .34), 4.62, .03, .2, .2, .05); o.p(ANEL, c[0], k * (larg / 2 - .34), 4.62, .05, .2, .2, .12); o.p(ROSETA, OURO, k * (larg / 2 - .34), 4.62, .06, .11, .11, .1); } }); }
    o.p(cx, T[lados[0][0]].md, 0, H + .05, 0, .98, .14, larg); const m = fim(o); m.castShadow = false; return m;
  }
  // ---------------- peças soltas (entram no Moveis3D, para usar com p3 e p3n)
  Object.assign(Moveis3D.FEITIO, {
    candelabro(o) { castical5(o, 0, 0, 0, 1.75); for (const a of [0, 1, 2]) o.p(afila([[0, .22, 0], [sin(a * T2 / 3) * .22, .16, cos(a * T2 / 3) * .22], [sin(a * T2 / 3) * .34, 0, cos(a * T2 / 3) * .34]], .035, .03, 5, 5), LATAO); },
    /* piso do saguão: placas claras com losangos escuros nas quinas, moldura e fio de ouro */
    pisoReal(o, c, w, d) {
      const A = [pd(0xa89678), pd(0x9c8a6c), pd(0xb4a384)], E = pd(0x43352e), F2 = pd(0x742424), r = sorteio(11), W = w - 1.9, D = d - 1.9, nx = round(W / 1.36), nz = round(D / 1.36), a = W / nx, b = D / nz; o.p(cx, bk(0x6e5e4e), 0, -.1, 0, w, .2, d); for (const s of [-1, 1]) { o.p(cx, E, 0, .004, s * (D / 2 + .3), W + 1.2, .02, .5); o.p(cx, E, s * (W / 2 + .3), .004, 0, .5, .02, D + .2); o.p(cx, OURO, 0, .010, s * (D / 2 + .06), W + .2, .02, .06); o.p(cx, OURO, s * (W / 2 + .06), .010, 0, .06, .02, D + .2); for (let i = 0; i < nx; i++) o.p(cx, F2, (i + .5 - nx / 2) * a, .010, s * (D / 2 + .3), .24, .02, .24, 0, PI / 4); for (let i = 0; i < nz; i++) o.p(cx, F2, s * (W / 2 + .3), .010, (i + .5 - nz / 2) * b, .24, .02, .24, 0, PI / 4); }
      for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) o.p(cx, A[Math.floor(r() * 3)], (i + .5 - nx / 2) * a, .0, (j + .5 - nz / 2) * b, a - .035, .03, b - .035); for (let i = 1; i < nx; i++) for (let j = 1; j < nz; j++) o.p(cx, (i + j) % 2 ? E : F2, (i - nx / 2) * a, .012, (j - nz / 2) * b, .34, .02, .34, 0, PI / 4);
    },
  });
  /* assoalho de tábuas corridas, com quatro tons e uma moldura (antes era uma chapa só, com emenda no meio da sala) */
  Moveis3D.FEITIO.pisoTabuas = (o, c, w, d) => {
    const C = new THREE.Color(c), S = [.82, .94, 1.04, 1.16].map(k => tb(C.clone().multiplyScalar(k).getHex())), E = tb(C.clone().multiplyScalar(.55).getHex()), r = sorteio(round(w * 3 + d)), W = w - 1.3, D = d - 1.3, n = round(D / .42), e = D / n; o.p(cx, E, 0, -.1, 0, w, .2, d); o.p(cx, S[2], 0, .006, D / 2 + .18, W + .5, .02, .16); o.p(cx, S[2], 0, .006, -D / 2 - .18, W + .5, .02, .16); for (const s of [-1, 1]) o.p(cx, S[2], s * (W / 2 + .18), .006, 0, .16, .02, D + .2);
    for (let j = 0; j < n; j++) { let x = -W / 2 - r() * 1.6; while (x < W / 2) { const L = 1.9 + r() * 1.5, a = max(x, -W / 2), b = min(x + L, W / 2); if (b - a > .08) o.p(cx, S[floor4(r)], (a + b) / 2, 0, (j + .5 - n / 2) * e, b - a - .02, .03, e - .022); x += L; } }
  };
  return { VAOS, TEMA, T, H, parede, arco, feitos };
})();
