// =====================================================================
//  🏠 Casas, barracas e lojinhas do Reino, feitas no ateliê (pintura3d.js).
//  Um material só para tudo; cada casa é UM desenho por quadro, e as casas iguais dividem a mesma forma.
//  Quem chama é o house() de game3d.js. Frente = +z, chão = y 0. Criado para o jogo, não está no livro.
// =====================================================================
'use strict';
const Casas3D = (() => {
  const { M, B, GEO, LITM, V, afila, rocha, domo, faixa, torno, placa, molda, sorteio, obra } = Pintura3D;
  const PI = Math.PI, caixa = GEO.box, cil = GEO.cyl, bola = GEO.sph, cil6 = new THREE.CylinderGeometry(1, 1, 1, 6), pedra = [1, 2, 3, 4].map(s => rocha(s, 0, .22)), folha20 = rocha(7, 0, .3);
  const geoDe = (pos, ind, aV) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); if (aV) g.setAttribute('aV', new THREE.Float32BufferAttribute(aV, 1)); g.setIndex(ind); g.computeVertexNormals(); return g; };

  const CORTE = [.1, .24];   /* de longe somem as peças com menos de 10 cm (e depois 24 cm) */

  // ---------------- cores de obra
  const PEDRA = M(0x9d917f, { tx: 'bloco' }), BASE = M(0x7f7668, { tx: 'pedra', musgo: .5 }), CANTO = M(0xb3a78f, { tx: 'pedra' }), DEGRAU = M(0x9a907e, { tx: 'pedra', musgo: .2 });
  const FERRO = M(0x2c2a2c, { tx: 'metal' }), LATAO = M(0xc89a3a, { tx: 'metal' }), VITRAL = M(0x33424e, { tx: 'vitral', emissive: 0xffa23c }), ESCURO = M(0x120d0a, { puro: true }), CHAMA = B(0xffc668);
  const TABUA = M(0x8a6240, { tx: 'tabua' }), TABUAD = M(0x8a6240, { tx: 'tabuaD' }), PAU = M(0x6b4a2e, { tx: 'pano' }), PAUC = M(0x9a7248, { tx: 'pano' }), LENHA = M(0xc79a62, { tx: 'pano' }), VIME = M(0xb98a48, { tx: 'pano' }), BARRO = M(0xb0603a, { tx: 'pedra' });
  const VERDE = [0x3f6a2c, 0x5a8a34, 0x7aa442].map(c => M(c, { tx: 'pano' })), FLOR = [0xe8506a, 0xf4c83c, 0xb070e8, 0xf6f0ea, 0xf08a3c].map(c => M(c, { tx: 'pano' }));

  // ---------------- peças
  const viga = (o, x0, y0, x1, y1, z, esp, mat, prof = .12) => { const dx = x1 - x0, dy = y1 - y0; o.p(caixa, mat, (x0 + x1) / 2, (y0 + y1) / 2, z, esp, Math.hypot(dx, dy), prof, 0, 0, Math.atan2(-dx, dy)); };
  /* telhado de duas águas: cada fileira de telha é uma tira por cima da de baixo, então a beirada aparece de verdade.
     L: de beiral a beiral (x), P: fundo (z), A: altura da cumeeira. A cumeeira cede no meio e o beiral abre, como em casa velha */
  const curva = (A, abre) => t => A * (1 - t) - abre * Math.sin(Math.min(1, t) * PI);
  function tiras(L, P, A, { fil = 9, esp = .06, cede = .13, abre = .2, nz = 6, dente = 0, sem = 1, lados = [-1, 1] } = {}) {
    const rd = sorteio(sem), pos = [], aV = [], ind = [], c0 = curva(A, abre), alt = (t, z) => c0(t) - cede * (1 - Math.pow(2 * z / P, 2)) * (1 - t * .7);
    for (const s of lados) for (let i = 0; i < fil; i++) {
      const t0 = i / fil, n0 = pos.length / 3, f = i % 8, bar = Array.from({ length: nz + 1 }, () => (rd() - .5) * 2 * dente);
      for (let j = 0; j <= nz; j++) { const z = (j / nz - .5) * P, b = (i + 1.16 + bar[j]) / fil;
        pos.push(s * t0 * L / 2, alt(t0, z), z, s * b * L / 2, alt(b, z) + esp, z, s * b * L / 2, alt(b, z) + esp, z, s * (b - .012) * L / 2, alt(b, z) - .03, z); aV.push((f + .97) / 8, (f + .03) / 8, (f + .03) / 8, (f + .01) / 8); }
      for (let j = 0; j < nz; j++) for (const k of [0, 2]) { const a = n0 + j * 4 + k; if (s > 0) ind.push(a, a + 4, a + 1, a + 1, a + 4, a + 5); else ind.push(a, a + 1, a + 4, a + 1, a + 5, a + 4); }
    }
    return geoDe(pos, ind, aV);
  }
  /* folhas soltas presas a uma superfície (hera, floreira): onde(rd) → [x, y, z, nx, ny, nz] */
  function folhagem(n, tam, sem, onde) {
    const rd = sorteio(sem), pos = [], ind = [], N = V(0, 0, 0), U = V(0, 0, 0), W = V(0, 0, 0), q = V(0, 0, 0);
    for (let i = 0; i < n; i++) { const [x, y, z, nx, ny, nz] = onde(rd), a = rd() * PI * 2, k = tam * (.7 + rd() * .6), b = pos.length / 3; N.set(nx + (rd() - .5) * .9, ny + (rd() - .5) * .9, nz + (rd() - .5) * .9).normalize(); U.set(Math.cos(a), Math.sin(a), .31).cross(N).normalize(); W.crossVectors(N, U);
      for (const [u, w, h] of [[-1, 0, 0], [0, -.62, .22], [1, 0, 0], [0, .62, .22]]) { q.set(x, y, z).addScaledVector(U, u * k).addScaledVector(W, w * k).addScaledVector(N, h * k); pos.push(q.x, q.y, q.z); }
      ind.push(b, b + 1, b + 2, b, b + 2, b + 3); }
    const g = geoDe(pos, ind); g.userData.miudo = tam * 1.6; return g;
  }
  function floreira(o, w, sem) {   /* centro em cima do peitoril, virada para +z */
    o.p(caixa, PAU, 0, 0, .1, w, .15, .19); o.p(caixa, PAUC, 0, .085, .1, w + .05, .035, .23);
    o.p(folhagem(16, .1, sem, rd => [(rd() - .5) * w * .95, .12 + rd() * .12, .1 + (rd() - .4) * .2, 0, .7, .7]), VERDE[sem % 3]);
    for (let k = 0; k < 2; k++) o.p(folhagem(6, .062, sem + 5 + k, rd => [(rd() - .5) * w * .95, .19 + rd() * .1, .15 + rd() * .1, 0, .45, .9]), FLOR[(sem + k * 2) % 5]);
  }
  function janela(o, W, H, q, { flor = 0, venez = true, frente = true } = {}) {   /* centro no meio do vidro */
    o.p(caixa, VITRAL, 0, 0, 0, W, H, .03); o.p(caixa, q.viga, 0, 0, .03, .05, H, .05); if (H > .9) o.p(caixa, q.viga, 0, H * .12, .03, W, .045, .05);
    for (const s of [-1, 1]) { o.p(caixa, q.viga, s * (W / 2 + .045), 0, .05, .1, H + .19, .14); o.p(caixa, q.viga, 0, s * (H / 2 + .05), .05, W + .28, .1, .15); }
    o.p(caixa, CANTO, 0, -H / 2 - .13, .1, W + .4, .07, .25);
    if (venez) for (const s of [-1, 1]) o.em(s * (W / 2 + .1), 0, .1, -s * .3, 1, () => { const w = W * .5; o.p(caixa, q.venez, s * w / 2, 0, 0, w, H + .08, .045); for (const y of [-.32, .32]) o.p(caixa, q.viga, s * w / 2, y * H, .03, w * .92, .07, .02); });
    if (flor) o.em(0, -H / 2 - .06, .1, 0, 1, () => floreira(o, W + .1, flor));
  }
  const arco = (w, h, n = 8) => { const p = [[-w / 2, 0], [w / 2, 0], [w / 2, h - w / 2]]; for (let i = 1; i <= n; i++) { const a = i / n * PI; p.push([Math.cos(a) * w / 2, h - w / 2 + Math.sin(a) * w / 2]); } return p; };
  function lanterna(o, k = 1) {   /* pendurada: gancho no 0 */
    o.p(cil6, FERRO, 0, -.07 * k, 0, .012 * k, .14 * k, .012 * k); o.p(GEO.cone, FERRO, 0, -.18 * k, 0, .13 * k, .12 * k, .13 * k); o.p(cil6, CHAMA, 0, -.33 * k, 0, .075 * k, .18 * k, .075 * k); o.p(cil6, FERRO, 0, -.44 * k, 0, .1 * k, .04 * k, .1 * k);
    for (let i = 0; i < 4; i++) { const a = i / 4 * PI * 2 + .78; o.p(caixa, FERRO, Math.cos(a) * .09 * k, -.33 * k, Math.sin(a) * .09 * k, .015 * k, .2 * k, .015 * k); }
  }
  function porta(o, q, { w = 1.06, h = 2.02, lado = 1, degrau = true } = {}) {   /* no meio da soleira, virada para +z */
    o.p(placa(arco(w + .02, h, 8), .05, 0), ESCURO, 0, 0, -.01); o.p(placa(arco(w - .06, h - .05, 8), .05, 0), q.porta, 0, .02, .045);
    for (const y of [.42, 1.28]) { o.p(caixa, FERRO, -w * .14, y, .085, w * .62, .07, .02); o.p(cil6, FERRO, w * .2, y, .085, .055, .02, .055, PI / 2); }
    o.p(new THREE.TorusGeometry(.07, .016, 4, 10), LATAO, w * .3, .92, .1);
    const r = w / 2 + .12; for (const s of [-1, 1]) for (let i = 0; i < 4; i++) o.p(caixa, CANTO, s * (r + (i % 2 ? .03 : -.01)), .19 + i * .375, .06, i % 2 ? .3 : .22, .35, .2);
    for (let i = 0; i < 7; i++) { const a = (i + .5) / 7 * PI; o.p(caixa, CANTO, Math.cos(a) * r, h - w / 2 + Math.sin(a) * r, .06, .23, i === 3 ? .34 : .25, i === 3 ? .26 : .2, 0, 0, a - PI / 2); }
    if (degrau) { o.p(caixa, DEGRAU, 0, .04, .42, w + .75, .14, .8); o.p(caixa, DEGRAU, 0, .11, .3, w + .42, .16, .5); }
    o.em(lado * (w / 2 + .52), 1.98, .05, 0, 1, () => { o.p(caixa, FERRO, 0, .02, .16, .035, .035, .34); o.p(caixa, FERRO, 0, -.08, .02, .04, .26, .03); viga(o, 0, 0, 0, 0, 0, .001, FERRO, .001); o.em(0, 0, .3, 0, 1, () => lanterna(o)); });
  }
  function barril(o, k = 1) { o.p(torno([[0, 0], [.26, 0], [.32, .2], [.345, .4], [.32, .6], [.26, .8], [.23, .8], [.23, .74], [0, .74]], 12), TABUA, 0, 0, 0, k, k, k); for (const [y, r] of [[.12, .305], [.68, .305], [.4, .352]]) o.p(faixa(r, .05, 0, PI * 2, 12), FERRO, 0, y * k, 0, k, k, k); }
  function caixote(o, k = 1) { o.p(caixa, TABUAD, 0, k / 2, 0, k * .92, k * .92, k * .92); for (const s of [-1, 1]) for (const y of [.05, .95]) { o.p(caixa, PAUC, 0, k * y, s * k * .46, k, k * .1, k * .08); o.p(caixa, PAUC, s * k * .46, k * y, 0, k * .08, k * .1, k); } for (const s of [-1, 1]) for (const z of [-1, 1]) o.p(caixa, PAUC, s * k * .46, k / 2, z * k * .46, k * .1, k, k * .1); }
  function chamine(o, q, alt, w = .62) {
    o.p(caixa, PEDRA, 0, alt / 2, 0, w, alt, w * .9); o.p(caixa, CANTO, 0, alt, 0, w + .2, .13, w * .9 + .2); o.p(caixa, CANTO, 0, alt - .32, 0, w + .1, .1, w * .9 + .1);
    for (const s of [-1, 1]) o.p(torno([[.1, 0], [.12, .04], [.09, .3], [.12, .34], [.075, .34], [.07, .1]], 8), BARRO, s * w * .22, alt + .06, 0);
  }
  /* parede de enxaimel: baldrame, frechal, esteios e escoras em X entre eles. Face da parede em z 0, centro em x 0 */
  function enxaimel(o, W, H, q, xs, esc) {
    const v = .15; viga(o, -W / 2 - .04, .06, W / 2 + .04, .06, .02, .17, q.viga, .15); viga(o, -W / 2 - .04, H - .06, W / 2 + .04, H - .06, .02, .16, q.viga, .15);
    for (const x of [-W / 2 + .05, ...xs, W / 2 - .05]) viga(o, x, .1, x + .015, H - .1, .015, v, q.viga, .13);
    for (const [a, b, m] of esc) { if (m !== -1) viga(o, a, .12, b, H - .14, .01, .11, q.viga, .1); if (m !== 1) viga(o, a, H - .14, b, .12, .01, .11, q.viga, .1); }
  }

  // ---------------- as casas de vila: seis famílias, cada uma com a sua cor, telhado e mania
  const PV = c => M(c, { tx: 'reboco' }), VG = c => M(c, { tx: 'pano' }), TL = c => M(c, { tx: 'telha' }), VN = c => M(c, { tx: 'tabua' });
  const FAM = [
    { telha: TL(0xa8492c), parede: PV(0xe9dabb), viga: VG(0x4d3322), venez: VN(0x3f6f5c), porta: VN(0x7a4a2c), eixo: 'z', hera: 1, floreira: 1 },
    { telha: M(0xc39a50, { tx: 'pano' }), palha: true, parede: PV(0xe3c488), viga: VG(0x5e3d26), venez: VN(0x8a3f2c), porta: VN(0x5e6a3c), eixo: 'x', lenha: 1 },
    { telha: TL(0x4a5f80), parede: PV(0xdfe0d6), viga: VG(0x40302a), venez: VN(0xa8702e), porta: VN(0x3a5570), eixo: 'z', sacada: 1, floreira: 1 },
    { telha: TL(0x5c6f3e), parede: PV(0xe8c6a6), viga: VG(0x4d3828), venez: VN(0x3f6484), porta: VN(0x8a5230), eixo: 'x', mansarda: 1, vento: 1 },
    { telha: TL(0x84404e), parede: PV(0xeee5d2), viga: VG(0x3f2d24), venez: VN(0x6a5490), porta: VN(0x70402e), eixo: 'z', chafora: 1, caixotes: 1 },
    { telha: TL(0x96602f), parede: PV(0xd9d6c4), viga: VG(0x5a3f2c), venez: VN(0x2f7070), porta: VN(0x4a6a50), eixo: 'x', alpendre: 1, hera: 1, floreira: 1 },
    { telha: TL(0x574078), parede: PV(0xb9a99c), viga: VG(0x33262a), venez: VN(0x5a2c3a), porta: VN(0x4a2f3c), eixo: 'z', cisma: 1, chafora: 1 },
    { telha: TL(0x465272), parede: PV(0xa99e96), viga: VG(0x2e2628), venez: VN(0x3a3a54), porta: VN(0x5a3a2c), eixo: 'x', cisma: 1, mansarda: 1, vento: 1 },
    { telha: TL(0x74343f), parede: PV(0xb3a498), viga: VG(0x35282a), venez: VN(0x3c4a3c), porta: VN(0x3a3444), eixo: 'z', cisma: 1, sacada: 1 },
  ];
  const PEDRAC = M(0x77707a, { tx: 'bloco' });
  function telhado(o, q, L, P, A, y, op = {}) {   /* L no x, cumeeira ao longo de z */
    const t = q.palha ? { fil: 4, esp: .17, cede: .16, abre: .22, dente: .1, ...op } : op, c0 = curva(A, t.abre === undefined ? .2 : t.abre), ced = t.cede === undefined ? .13 : t.cede;
    o.p(tiras(L, P, A, t), q.telha, 0, y, 0);
    if (q.palha) { o.p(molda(new THREE.CylinderGeometry(.24, .24, P + .1, 8, 6).rotateX(PI / 2), v => { v.y -= ced * (1 - Math.pow(2 * v.z / P, 2)); }), q.telha, 0, y + A - .02, 0); for (let i = -2; i <= 2; i++) for (const s of [-1, 1]) viga(o, 0, y + A + .2 - ced * (1 - i * i / 6), s * .55, y + A - .5 - ced * (1 - i * i / 6), i * P / 5.2, .05, q.viga, .05); }
    else { const n = Math.round(P / .42); for (let i = 0; i < n; i++) { const z = ((i + .5) / n - .5) * P; o.p(cil6, q.cume || (q.cume = M(q.telha.color.getHex(), { tx: 'pedra' })), 0, y + A - ced * (1 - Math.pow(2 * z / P, 2)) + .02, z, .13, P / n + .05, .13, PI / 2 + .04); } }
    /* tábuas da empena, nas duas pontas, e a ponta de madeira na cumeeira */
    for (const s of [-1, 1]) { for (const k of [-1, 1]) for (let i = 0; i < 4; i++) { const a = i / 4, b = (i + 1.02) / 4; viga(o, k * a * L / 2, y + c0(a) - .07, k * b * L / 2, y + c0(b) - .07, s * (P / 2 - .02), .2, q.viga, .07); }
      o.p(torno([[0, -.34], [.05, -.26], [.03, -.16], [.075, -.06], [.06, .1], [.03, .2], [.06, .28], [0, .42]], 6), q.viga, 0, y + A, s * (P / 2 + .01)); }
    /* pontas de caibro debaixo do beiral */
    const nc = Math.round(P / .62); for (const k of [-1, 1]) for (let i = 0; i < nc; i++) o.p(caixa, q.viga, k * (L / 2 - .22), y + c0(1 - .44 / L) - .13, ((i + .5) / nc - .5) * P * .94, .5, .1, .09, 0, 0, -k * Math.atan2(A * .7, L / 2));
    return c0;
  }
  function empena(o, q, W, D, L, A, y, abre = .2) {   /* o triângulo de parede dos dois lados, cheio */
    const c0 = curva(A, abre), p = []; for (let i = 0; i <= 5; i++) { const x = (i / 5 - 1) * W / 2; p.push([x, Math.max(.01, c0(-x / (L / 2)) - .1)]); } for (let i = 4; i >= 0; i--) { const x = (1 - i / 5) * W / 2; p.push([x, Math.max(.01, c0(x / (L / 2)) - .1)]); } p.push([W / 2, -.12], [-W / 2, -.12]);
    o.p(placa(p, D, 0), q.parede, 0, y, 0); return c0;
  }
  function montaVila(w, d, fam, op = {}) {
    const q = FAM[fam], o = obra(), H1 = 2.05, H2 = 1.62, J = .17, rd = sorteio(fam * 31 + Math.round(w * 10)), giro = q.eixo === 'x' ? PI / 2 : 0;
    const W2 = w + J * 2, D2 = d + J * 2, y2 = H1 + .02, y3 = y2 + H2;
    // térreo de pedra, com base saliente, pedras soltas no pé e cunhais nos cantos
    o.p(caixa, BASE, 0, -.16, 0, w + .26, .92, d + .26); o.p(caixa, q.cisma ? PEDRAC : PEDRA, 0, H1 / 2, 0, w, H1, d);
    for (const a of [-1, 1]) for (const b of [-1, 1]) for (let i = 0; i < 5; i++) o.p(caixa, CANTO, a * (w / 2 - (i % 2 ? .1 : .19) + .03), .46 + i * .345, b * (d / 2 - (i % 2 ? .19 : .1) + .03), i % 2 ? .26 : .44, .32, i % 2 ? .44 : .26);
    for (let i = 0; i < 9; i++) { const s = i % 4, u = (rd() - .5) * 1.9, r = .11 + rd() * .1; const x = s < 2 ? (s ? 1 : -1) * (w / 2 + .16) : u * w / 2, z = s < 2 ? u * d / 2 : (s === 2 ? -1 : 1) * (d / 2 + .16); if (z > d / 2 && Math.abs(x - (op.px || 0)) < 1.2) continue; o.p(pedra[i % 4], BASE, x, .05, z, r * 1.3, r, r, 0, rd() * 6); }
    // piso do andar de cima, com as pontas das vigas aparecendo e mísulas curvas
    o.p(caixa, q.viga, 0, H1 - .03, 0, W2 + .06, .16, D2 + .06);
    const mis = placa([[0, 0], [0, -.5], [.05, -.5], [.09, -.2, .34, -.08], [.34, 0]], .1, 0, 5);
    for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const x = (i / 4 - .5) * (w - .24); o.p(caixa, q.viga, x, H1 - .14, s * (d / 2 + .06), .13, .14, .4); o.p(mis, q.viga, x, H1 - .2, s * (d / 2 - .02), .62, .8, 1, 0, -s * PI / 2); }
    // andar de cima
    o.p(caixa, q.parede, 0, y2 + H2 / 2, 0, W2, H2, D2);
    const jw = .74, jh = .86, jy = H2 * .52, fr = w > 5.4 ? .3 : .27;
    for (const s of [1, -1]) o.em(0, y2, s * D2 / 2, s > 0 ? 0 : PI, 1, () => { const meio = q.sacada && s > 0; enxaimel(o, W2, H2, q, [-w * fr - .62, -w * fr + .62, w * fr - .62, w * fr + .62], [[-W2 / 2 + .1, -w * fr - .62, 1], [w * fr + .62, W2 / 2 - .1, -1], ...(meio ? [] : [[-w * fr + .62, w * fr - .62, 0]])]);
      for (const k of [-1, 1]) o.em(k * w * fr, jy, .02, 0, 1, () => janela(o, jw, jh, q, { flor: q.floreira && s > 0 ? fam * 3 + k + 2 : 0, venez: w > 5.4 || k })); });
    for (const s of [1, -1]) o.em(s * W2 / 2, y2, 0, s * PI / 2, 1, () => { enxaimel(o, D2, H2, q, [-.68, .68], [[-D2 / 2 + .1, -.68, 1], [.68, D2 / 2 - .1, -1]]); o.em(0, jy, .02, 0, 1, () => janela(o, jw, jh, q)); });
    // telhado
    const LG = q.eixo === 'x' ? d : w, PF = q.eixo === 'x' ? w : d, { L, A, yT } = medidas(w, d, fam), LQ = LG + J * 2, PQ = PF + J * 2;
    o.em(0, 0, 0, giro, 1, () => { empena(o, q, LQ, PQ, L, A, yT, q.palha ? .22 : .2); telhado(o, q, L, PQ + .78, A, yT, { sem: fam + 3 });
      for (const s of [1, -1]) o.em(0, y3, s * PQ / 2, s > 0 ? 0 : PI, 1, () => { const hg = yT + A - y3; viga(o, 0, 0, 0, hg - .25, .02, .14, q.viga); viga(o, -LQ * .27, hg * .36, LQ * .27, hg * .36, .02, .12, q.viga); for (const k of [-1, 1]) viga(o, k * LQ * .36, .06, k * .06, hg * .36, .012, .1, q.viga, .1); o.p(placa(arco(.36, .5, 6), .04, 0), VITRAL, 0, hg * .42, .06); o.p(new THREE.TorusGeometry(.24, .04, 4, 12), q.viga, 0, hg * .42 + .3, .07, 1, 1.2, 1); }); });
    // porta e janela do térreo
    const px = op.px !== undefined ? op.px : -w / 5; o.em(px, .16, d / 2 + .01, 0, 1, () => porta(o, q, { lado: 1 }));
    if (op.sitio) for (const s of [-1, 1]) o.em(s * w * .33, 1.18, d / 2 + .02, 0, 1, () => janela(o, .7, .82, q, { flor: 7 + s, venez: false })); else o.em(w / 4 + .12, 1.18, d / 2 + .02, 0, 1, () => janela(o, .8, .82, q, { flor: q.floreira ? fam + 9 : 0, venez: true }));
    o.em(-w / 2 - .01, 1.22, -d * .12, -PI / 2, 1, () => janela(o, .6, .7, q, { venez: false })); if (!q.lenha && !q.chafora) o.em(w / 2 + .01, 1.22, d * .1, PI / 2, 1, () => janela(o, .6, .7, q, { venez: false }));
    o.em(w * .2, 1.22, -d / 2 - .01, PI, 1, () => janela(o, .6, .7, q, { venez: false })); o.em(-w * .24, .16, -d / 2 - .01, PI, 1, () => { o.p(caixa, q.porta, 0, .92, .02, .84, 1.84, .06); viga(o, -.5, 0, -.5, 1.96, .05, .14, q.viga); viga(o, .5, 0, .5, 1.96, .05, .14, q.viga); viga(o, -.62, 1.93, .62, 1.93, .05, .16, q.viga); o.p(caixa, FERRO, 0, .5, .06, .7, .06, .02); o.p(caixa, FERRO, 0, 1.4, .06, .7, .06, .02); });
    // chaminé
    const cx = w * .26, cz = -d * .2, topo = yT + A + .55; if (q.chafora) o.em(w / 2 + .3, 0, -d * .12, 0, 1, () => { o.p(caixa, PEDRA, 0, 1.1, 0, .86, 2.5, 1.3); o.p(placa([[-.43, 0], [.43, 0], [.31, .55], [-.31, .55]], 1.0, 0), CANTO, 0, 2.34, 0); chamine(o, q, topo, .62); }); else o.em(cx, 0, cz, 0, 1, () => chamine(o, q, topo));
    if (q.cisma) { o.em(0, 0, 0, giro, 1, () => { for (let i = 0; i < 7; i++) { const z = (i / 6 - .5) * PQ, y = yT + A - .13 * (1 - Math.pow(2 * z / (PQ + .78), 2)); o.p(GEO.cone, FERRO, 0, y + .3, z, .05, .46, .05); } });   /* espigões de ferro na cumeeira */
      for (const [x, z, ry] of [[-w / 2 - .02, d * .3, -PI / 2], [w * .2, -d / 2 - .02, PI]]) o.em(x, 1.22, z, ry, 1, () => { for (let i = 0; i < 3; i++) o.p(caixa, PAUC, 0, (i - 1) * .24, .09, .92, .15, .04, 0, 0, (i - 1) * .13 + .04); });   /* janela tapada: casa castigada pelo vento */
      for (const s of [-1, 1]) o.em(px + s * 1.05, 1.75, d / 2 + .06, 0, 1, () => { o.p(caixa, FERRO, 0, 0, .1, .05, .05, .26); o.p(torno([[0, -.3], [.03, -.28], [.09, 0], [.07, 0], [0, -.1]], 7), FERRO, 0, .08, .24); for (let i = 0; i < 3; i++) o.p(GEO.cone, CHAMA, (i - 1) * .035, .2 + (i === 1 ? .05 : 0), .24, .045, .24, .045); }); }   /* tochas na porta */
    // a mania de cada uma
    if (q.sacada) o.em(0, y2, D2 / 2, 0, 1, () => { o.p(caixa, q.viga, 0, .03, .4, 1.5, .12, .84); for (const s of [-1, 1]) { o.p(mis, q.viga, s * .6, 0, .02, 1.9, 1.3, 1, 0, -PI / 2); viga(o, s * .7, .06, s * .7, .98, .76, .1, q.viga, .1); viga(o, s * .7, .9, s * .7, .9, .4, .001, q.viga); o.p(caixa, q.viga, s * .7, .9, .4, .08, .08, .78); for (let i = 0; i < 3; i++) o.p(cil6, q.viga, s * .7, .5, .16 + i * .2, .026, .74, .026); } o.p(caixa, q.viga, 0, .9, .77, 1.5, .09, .1); for (let i = 0; i < 6; i++) o.p(cil6, q.viga, (i / 5 - .5) * 1.16, .5, .76, .028, .74, .028); o.p(caixa, VITRAL, 0, .74, .02, .8, 1.36, .05); for (const s of [-1, 0, 1]) viga(o, s * .43, .06, s * .43, 1.44, .05, .09, q.viga); viga(o, -.5, 1.44, .5, 1.44, .06, .1, q.viga); o.em(0, .98, .72, 0, 1, () => floreira(o, 1.2, 4)); });
    if (q.mansarda) o.em(0, y3 - .06, D2 / 2 - .06, 0, 1, () => { o.p(caixa, q.parede, 0, .5, -.5, 1.34, 1.1, 1.3); enxaimelMini(o, q, 1.34, 1.02); o.em(0, .52, .17, 0, 1, () => janela(o, .62, .68, q, { flor: 5, venez: false })); const c1 = empena(o, q, 1.34, 1.3, 2.0, .92, 1.02 - curva(.92, .06)(.67) + .06, .06); o.em(0, 0, -.42, 0, 1, () => telhado(o, q, 2.0, 1.86, .92, 1.02 - c1(.67) + .1, { fil: 4, esp: .05, cede: .02, abre: .06, nz: 2 })); });
    if (q.vento) o.em(giro ? -PF * .3 : 0, yT + A, giro ? 0 : -PF * .2, 0, 1, () => { o.p(cil6, FERRO, 0, .5, 0, .025, 1.1, .025); o.p(caixa, FERRO, 0, .78, 0, .7, .03, .03); o.p(GEO.cone, FERRO, .4, .78, 0, .08, .16, .08, 0, 0, -PI / 2); o.p(placa([[-.24, 0], [-.34, .24], [-.2, .16], [-.06, .12], [.06, .28], [.16, .34], [.24, .26], [.16, .2], [.12, .06], [0, -.02]], .03, 0), LATAO, 0, .92, 0); });
    if (q.alpendre || op.sitio) o.em(px, 0, d / 2, 0, 1, () => { const la = op.sitio ? 3.1 : 2.0, pr = 1.15; for (const s of [-1, 1]) { o.p(cil6, q.viga, s * (la / 2 - .14), 1.18, pr, .075, 2.3, .075); o.p(caixa, BASE, s * (la / 2 - .14), .08, pr, .28, .3, .28); viga(o, s * (la / 2 - .14), 1.75, s * (la / 2 - .55), 2.3, pr, .08, q.viga, .08); o.p(caixa, q.viga, s * (la / 2 - .14), 2.36, pr / 2, .1, .1, pr); }
      o.p(caixa, q.viga, 0, 2.34, pr, la, .13, .12); o.em(0, 2.36, .02, -PI / 2, 1, () => o.p(tiras(2.9, la + .3, .62, { fil: 4, esp: .055, cede: 0, abre: .03, nz: 4, lados: [1] }), q.palha ? FAM[0].telha : q.telha)); if (op.sitio) { o.p(caixa, TABUAD, 0, .1, .62, la, .13, 1.25); } });
    if (q.lenha) o.em(w / 2, 0, -d * .05, PI / 2, 1, () => { o.p(tiras(1.75, 2.6, .5, { fil: 3, esp: .08, cede: 0, abre: .02, nz: 3, dente: .08, lados: [1] }), q.telha, 0, 1.6, .02, 1, 1, 1, 0, -PI / 2); for (const s of [-1, 1]) o.p(cil6, q.viga, s * 1.12, .84, .74, .055, 1.7, .055); let n = 0; for (let l = 0; l < 4; l++) for (let i = 0; i < 9 - l; i++) { const r = .105 + rd() * .02; o.p(cil6, n++ % 3 ? PAU : LENHA, (i - (8 - l) / 2) * .225, .13 + l * .195, .32 + rd() * .05, r, .56, r, PI / 2, 0, rd()); } });
    if (q.caixotes || op.sitio) o.em(op.sitio ? w * .43 : w / 4 + .3, 0, d / 2 + .5, .15, 1, () => { if (!op.sitio) { caixote(o, .5); o.em(.1, .5, -.03, .5, 1, () => caixote(o, .36)); } o.em(op.sitio ? 0 : .58, 0, .02, 0, 1, () => barril(o, op.sitio ? .95 : .85)); });
    if (q.lenha) o.em(w / 4 + .75, 0, d / 2 + .42, 0, 1, () => barril(o, .9));
    if (q.hera) { const onde = (x0, x1, h, z, ry) => rd2 => { const u = rd2(), x = x0 + (x1 - x0) * u, y = Math.pow(rd2(), .8) * h * (.45 + .55 * Math.abs(Math.sin(u * 5 + fam))), s = Math.sin(ry), cs = Math.cos(ry), zz = z + (y > H1 ? J : 0) + .03; return [x * cs + zz * s, y, -x * s + zz * cs, s, .15, cs]; }; for (let k = 0; k < 3; k++) { o.p(folhagem(60, .12, 40 + k + fam, onde(-d / 2 + .05, d * .12, 3.3, w / 2, PI / 2)), VERDE[k]); o.p(folhagem(34, .12, 60 + k + fam, onde(w * .28, w / 2 + .02, 3.0, d / 2, 0)), VERDE[k]); } o.p(afila([[w / 2 + .04, 0, d * .3], [w / 2 + .06, .8, d * .22], [w / 2 + .05, 1.7, d * .3], [w / 2 + .22, 2.6, d * .2]], .05, .02, 6, 5), PAU); }
    const m = o.fim(.4, { luz: .16, fiel: true, corte: CORTE }); return m;
  }
  const enxaimelMini = (o, q, W, H) => { for (const s of [-1, 1]) viga(o, s * (W / 2 - .05), 0, s * (W / 2 - .05), H, .16, .11, q.viga, .1); viga(o, -W / 2, H, W / 2, H, .16, .11, q.viga, .1); viga(o, -W / 2, .02, W / 2, .02, .16, .11, q.viga, .1); };

  // ---------------- barracas de feira
  const frutaG = new THREE.SphereGeometry(1, 7, 5), garrafaG = torno([[0, 0], [.07, 0], [.088, .03], [.088, .11], [.03, .18], [.028, .25], [.042, .26], [.042, .28], [0, .28]], 8);
  const jarroG = torno([[0, 0], [.11, 0], [.2, .15], [.19, .32], [.08, .45], [.075, .5], [.11, .55], [.09, .55], [.06, .5], [0, .5]], 10), sacoG = torno([[0, 0], [.2, 0], [.25, .1], [.24, .26], [.19, .34], [.22, .39], [.19, .4], [.17, .36], [0, .34]], 9), cestoG = torno([[0, 0], [.19, 0], [.27, .17], [.3, .19], [.28, .21], [.25, .17], [0, .13]], 10);
  const peixeG = placa([[-.3, 0], [-.18, .1, .04, .085], [.18, .075, .27, 0], [.18, -.07, .04, -.08], [-.18, -.09, -.3, 0], [-.42, .1], [-.37, 0], [-.42, -.1]], .05, .012, 5);
  const T = c => M(c, { tx: 'pano' }), CREME = T(0xf0e4cc), VERM = T(0xb8342a), CROSTA = M(0xb8742e, { tx: 'pedra' }), MIOLO = M(0xe6bd7c, { tx: 'pedra' }), PRATA = M(0x9fb4c2, { tx: 'metal' }), ACO = M(0xa9b4c0, { tx: 'metal' }), GELOP = M(0xd8ecf4, { tx: 'gelo' });
  const FRUTA = { maca: M(0xc22c22, { tx: 'liquido' }), laranja: M(0xe88a1e, { tx: 'pele' }), pera: M(0x9cb83a, { tx: 'pele' }), uva: M(0x6a3a86, { tx: 'liquido' }), abobora: M(0xd8701c, { tx: 'pele' }), couve: M(0x5f9440, { tx: 'pano' }) };
  const vidroP = c => M(c, { tx: 'liquido', emissive: c, emissiveIntensity: .45 });
  const POCAO = [0xd83a3a, 0x3a78d8, 0x4ab84a, 0xb04ad8, 0xe8a828].map(vidroP), CAPA = [0x8a2a2a, 0x2a4a7a, 0x3a6a3a, 0x7a5a2a, 0x5a3a70].map(c => M(c, { tx: 'pano' })), PO = [0xb8301e, 0xe0a020, 0x8a5426, 0x6a8a34].map(c => M(c, { tx: 'pedra' }));
  /* lona listrada: tiras de duas cores, barriga no meio e aba de meia-lua na frente */
  function toldo(o, W, D, yT, yF, c1, c2, n = 8) {
    const at = (x, z) => { const t = z / D + .5; return yT + (yF - yT) * t + .2 * Math.cos(x / W * PI) - .1 * Math.sin(t * PI); }, L = W / n;
    for (let i = 0; i < n; i++) { const cx = (i + .5) * L - W / 2, m = i % 2 ? c2 : c1; o.p(molda(new THREE.PlaneGeometry(L, D, 1, 5).rotateX(-PI / 2), v => { v.x += cx; v.y = at(v.x, v.z); }), m);
      for (const s of [1, -1]) o.p(molda(placa([[-L / 2, 0], [L / 2, 0], [L / 2, -.13], [L * .3, -.27, 0, -.27], [-L * .3, -.27, -L / 2, -.13]], .012, 0, 4), v => { v.x += cx; v.y += at(v.x, s * D / 2); }), m, 0, 0, s * D / 2, 1, 1, 1); }
    return at;
  }
  function livro(o, x, y, z, ry, m, k = 1) { o.em(x, y, z, ry, k, () => { o.p(caixa, m, 0, .035, 0, .3, .07, .22); o.p(caixa, CREME, .012, .035, .008, .285, .052, .215); }); }
  function espada(o, x, y, z, rx, ry, rz, k = 1) { o.em(x, y, z, ry, k, () => { o.p(placa([[-.035, 0], [.035, 0], [.03, .58], [0, .68], [-.03, .58]], .012, .006), ACO); o.p(caixa, LATAO, 0, -.01, 0, .2, .035, .045); o.p(cil6, PAU, 0, -.1, 0, .018, .17, .018); o.p(frutaG, LATAO, 0, -.2, 0, .03, .03, .03); }, rx, rz); }
  const MERC = {   /* o que está em cima do balcão: centro no tampo, w = largura útil */
    frutas(o, w, rd) { const F = [FRUTA.maca, FRUTA.laranja, FRUTA.pera]; for (let k = 0; k < 3; k++) o.em((k - 1) * w / 3, .02, .02, 0, 1, () => { const L = w / 3 - .08; o.p(caixa, PAUC, 0, .06, 0, L, .12, .56); for (const s of [-1, 1]) o.p(caixa, PAU, 0, .1, s * .28, L + .03, .16, .03); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) o.p(frutaG, F[k], (i - 1.5) * L / 4.3, .17 + (j === 1 ? .05 : 0), (j - 1) * .17, .082, .078, .082, 0, rd() * 6); for (let i = 0; i < 2; i++) o.p(frutaG, F[k], (i - .5) * .17, .27, 0, .08, .076, .08); }, .22); },
    quitanda(o, w, rd) { MERC.frutas(o, w, rd); for (const [x, m, r] of [[-w * .44, FRUTA.abobora, .2], [w * .44, FRUTA.couve, .17]]) o.p(bola, m, x, -.72, .72, r * 1.15, r * .85, r * 1.15); },
    pocoes(o, w, rd) { o.p(caixa, PAU, 0, .1, -.2, w * .96, .2, .24); for (let i = 0; i < 7; i++) o.p(garrafaG, POCAO[i % 5], (i / 6 - .5) * w * .88, .2, -.2, 1, .9 + rd() * .3, 1); for (let i = 0; i < 6; i++) o.p(garrafaG, POCAO[(i * 2 + 1) % 5], (i / 5 - .5) * w * .8, 0, .14, 1.15, 1 + rd() * .25, 1.15); },
    tecidos(o, w, rd) { for (let i = 0; i < 5; i++) { const m = [VERM, CAPA[1], FRUTA.couve, CAPA[4], T(0xe0a838)][i]; o.p(cil, m, 0, .11 + (i > 2 ? .19 : 0), (i > 2 ? i - 3.5 : i - 1) * .21, .1, w * .9 - i * .06, .1, 0, 0, PI / 2); } o.p(caixa, VERM, -w * .28, -.36, .47, .62, .82, .03); o.p(caixa, T(0xe0a838), -w * .28, -.72, .49, .62, .07, .02); },
    tapetes(o, w, rd) { MERC.tecidos(o, w, rd); o.p(caixa, CAPA[1], w * .26, -.36, .47, .66, .86, .03); for (const y of [-.12, -.36, -.6]) o.p(caixa, T(0xe0a838), w * .26, y, .49, .3, .16, .02, 0, 0, PI / 4); },
    armas(o, w) { for (let i = 0; i < 3; i++) espada(o, -w * .34 + i * .24, .03, .3, -PI / 2, 0, 0, .9); o.p(domo(12, 5), ACO, w * .16, .02, .02, .17, .24, .19); o.p(caixa, LATAO, w * .16, .14, .19, .035, .2, .03); o.p(cil, CAPA[0], w * .38, .24, -.06, .24, .05, .24, PI / 2 - .25); o.p(domo(10, 3), LATAO, w * .38, .25, -.02, .08, .07, .08, PI / 2 - .25); },
    ferreiro(o, w) { MERC.armas(o, w); o.p(caixa, FERRO, w * .02, .09, .26, .2, .12, .12); o.p(cil6, PAUC, w * .02, .09, .02, .02, .4, .02, PI / 2); },
    livros(o, w, rd) { for (let k = 0; k < 4; k++) for (let h = 0; h < 4 - (k % 2) * 2; h++) livro(o, (k / 3 - .5) * w * .8, h * .072, -.12, (rd() - .5) * .5, CAPA[(k + h) % 5]); o.em(0, .02, .22, 0, 1.2, () => { for (const s of [-1, 1]) o.p(caixa, CREME, s * .125, .03, 0, .25, .02, .3, 0, 0, s * .16); o.p(caixa, CAPA[0], 0, .008, 0, .54, .014, .33); }, .25); },
    pao(o, w, rd) { for (let i = 0; i < 5; i++) { const x = (i / 4 - .5) * w * .56 - .2; o.p(bola, i % 2 ? CROSTA : MIOLO, x, .09, .08, .17, .1, .12, 0, rd()); for (let q = -1; q <= 1; q++) o.p(caixa, i % 2 ? MIOLO : CROSTA, x + q * .07, .18, .08, .018, .015, .1, 0, .5); } o.em(w * .37, 0, 0, 0, 1.15, () => { o.p(cestoG, VIME); for (let i = 0; i < 5; i++) { const a = i / 5 * 6.28; o.p(afila([[Math.cos(a) * .06, .1, Math.sin(a) * .06], [Math.cos(a) * .12, .34, Math.sin(a) * .12], [Math.cos(a) * .2, .56, Math.sin(a) * .2]], .05, .035, 4, 6), i % 2 ? CROSTA : MIOLO); } }); o.p(cil, CROSTA, -w * .1, .07, -.27, .16, .14, .16); o.p(cil, CREME, -w * .1, .16, -.27, .165, .05, .165); o.p(frutaG, FRUTA.maca, -w * .1, .21, -.27, .04, .04, .04); },
    peixe(o, w, rd) { o.p(caixa, GELOP, 0, .05, .05, w * .94, .1, .7); for (let i = 0; i < 12; i++) o.p(pedra[i % 4], GELOP, (rd() - .5) * w * .9, .1, .05 + (rd() - .5) * .6, .06, .04, .05, rd(), rd() * 6); for (let i = 0; i < 6; i++) { const x = (i / 5 - .5) * w * .78; o.p(peixeG, i % 3 === 1 ? M(0xd08a6a, { tx: 'metal' }) : PRATA, x, .15, .05, .9, .9, .9, -PI / 2, 0, PI / 2 + .25); o.p(frutaG, ESCURO, x + .045, .185, -.17, .014, .01, .014); } },
    flores(o, w, rd) { for (let i = 0; i < 5; i++) o.em((i / 4 - .5) * w * .82, 0, (i % 2) * .16 - .04, 0, .9, () => { o.p(torno([[0, 0], [.09, 0], [.13, .2], [.15, .2], [.15, .24], [.11, .24], [.1, .19], [0, .19]], 9), BARRO); const bolaF = r => rd2 => { const a = rd2() * 6.28, b = rd2() * 1.5, s = Math.sin(b), y = Math.cos(b); return [Math.cos(a) * s * r, .3 + y * r, Math.sin(a) * s * r, Math.cos(a) * s, y, Math.sin(a) * s]; }; o.p(folhagem(22, .1, i + 3, bolaF(.15)), VERDE[i % 3]); o.p(folhagem(14, .07, i + 13, bolaF(.21)), FLOR[i]); }); },
    joias(o, w) { o.p(caixa, CAPA[4], 0, .02, .02, w * .94, .05, .74); for (let i = 0; i < 6; i++) { const x = (i / 5 - .5) * w * .8, z = (i % 2) * .22 - .05; o.p(caixa, i % 2 ? CREME : VERM, x, .08, z, .2, .08, .17); o.p(GEO.crystal, POCAO[i % 5], x, .18, z, .32, .38, .32); } o.p(new THREE.TorusGeometry(.12, .015, 4, 14), LATAO, -w * .2, .17, -.24, 1, 1.2, 1, -.4); o.p(new THREE.TorusGeometry(.12, .015, 4, 14), LATAO, w * .2, .17, -.24, 1, 1.2, 1, -.4); },
    ceramica(o, w, rd) { const C = [BARRO, M(0x3f6a8a, { tx: 'pedra' }), M(0xd8c8a4, { tx: 'pedra' })]; for (let i = 0; i < 5; i++) { const k = .62 + rd() * .3; o.p(jarroG, C[i % 3], (i / 4 - .5) * w * .82, 0, (i % 2) * .2 - .1, k, k * 1.05, k); } for (let i = 0; i < 2; i++) o.p(cil, C[(i + 1) % 3], (i - .5) * w * .4, .17, .24, .16, .025, .16, PI / 2 - .3); },
    especiarias(o, w) { for (let i = 0; i < 5; i++) { const x = (i / 4 - .5) * w * .82; o.p(sacoG, VIME, x, -.02, (i % 2) * .14 - .04, .78, .62, .78); o.p(GEO.cone, PO[i % 4], x, .29, (i % 2) * .14 - .04, .14, .17, .14); } },
    cartomante(o, w) { o.p(caixa, CAPA[4], 0, .015, 0, w * .94, .04, .8); o.p(torno([[0, 0], [.16, 0], [.12, .06], [.1, .1], [0, .1]], 10), LATAO, 0, .03, 0); o.p(bola, M(0x8a6ad8, { tx: 'liquido', emissive: 0x7a4ae8, emissiveIntensity: 1 }), 0, .28, 0, .17, .17, .17); for (let i = 0; i < 4; i++) o.p(caixa, i % 2 ? CREME : CAPA[1], -w * .3 + i * .1, .05 + i * .004, .16, .14, .008, .2, 0, -.4 + i * .25); for (const x of [w * .28, w * .38]) { o.p(cil6, CREME, x, .12, -.05, .03, .2, .03); o.p(frutaG, CHAMA, x, .26, -.05, .02, .045, .02); } },
    mista(o, w, rd) { o.em(-w * .3, 0, 0, 0, 1, () => MERC.pao(o, w * .5, rd)); for (let i = 0; i < 3; i++) o.p(garrafaG, POCAO[i], w * .06 + i * .17, 0, -.05, 1.1, 1.1, 1.1); livro(o, w * .4, 0, 0, .3, CAPA[1]); livro(o, w * .4, .072, 0, -.2, CAPA[0]); },
  };
  function montaBarraca(w, d, tipo, cor, semFundo) {
    const o = obra(), rd = sorteio(tipo.length * 77 + Math.round(w * 9)), c1 = T(cor), yT = 2.62, yF = 2.38;
    for (const a of [-1, 1]) { o.p(cil6, PAU, a * (w / 2 - .05), yT / 2, -d / 2 + .06, .055, yT, .055); o.p(cil6, PAU, a * (w / 2 - .05), yF / 2, d / 2 - .06, .05, yF, .05); o.p(pedra[a + 1], BASE, a * (w / 2 - .05), .06, d / 2 - .06, .15, .12, .15); viga(o, a * (w / 2 - .07), 1.7, a * (w / 2 - .45), yF, d / 2 - .06, .06, PAU, .06); o.p(caixa, PAU, a * (w / 2 - .05), 2.38, 0, .06, .08, d - .1, .1); }
    o.p(caixa, PAU, 0, yF - .02, d / 2 - .06, w, .08, .08); o.p(caixa, PAU, 0, yT - .1, -d / 2 + .06, w, .08, .08);
    toldo(o, w + .55, d + .75, yT, yF, c1, CREME);
    /* balcão: tampo grosso, saia de tábuas com friso e um pano da cor da barraca */
    const zb = d / 2 - .6; o.p(caixa, TABUA, 0, .42, zb, w - .34, .84, .78); o.p(caixa, TABUAD, 0, .87, zb, w - .12, .09, .98); o.p(caixa, PAU, 0, .1, zb + .4, w - .3, .12, .05); o.p(caixa, PAU, 0, .74, zb + .4, w - .3, .1, .05); for (const x of [-1, 0, 1]) o.p(caixa, PAU, x * (w / 2 - .2), .42, zb + .4, .09, .8, .05);
    o.em(0, .915, zb, 0, 1, () => (MERC[tipo] || MERC.mista)(o, w - .4, rd));
    if (!semFundo) {   /* parede do fundo: por dentro vai a pintura; por fora, tábuas com travessas, corda e sacos encostados */
      o.p(caixa, TABUA, 0, 1.22, -d / 2 + .02, w - .12, 2.36, .05); for (const y of [.3, 2.1]) o.p(caixa, PAUC, 0, y, -d / 2 - .03, w - .08, .13, .05); viga(o, -w / 2 + .15, .36, w / 2 - .15, 2.04, -d / 2 - .03, .12, PAUC, .045);
      o.p(new THREE.TorusGeometry(.15, .035, 5, 14), VIME, w * .24, 1.62, -d / 2 - .08, 1, 1.15, 1); o.p(sacoG, VIME, -w * .3, 0, -d / 2 - .3, 1.05, 1.1, 1.05); o.p(sacoG, VIME, -w * .12, 0, -d / 2 - .34, .85, .9, .85); o.em(w * .3, 0, -d / 2 - .36, .2, 1, () => caixote(o, .5));
      for (const [x, y, W, H] of [[0, .16, w, .11], [0, 2.24, w, .11], [-w / 2 + .1, 1.2, .1, 2.1], [w / 2 - .1, 1.2, .1, 2.1]]) o.p(caixa, PAU, x, y, -d / 2 + .1, W - (W > 1 ? .1 : 0), H, .08); }
    o.em(-w / 2 + .42, yF - .04, d / 2 - .06, 0, .85, () => lanterna(o)); for (let i = 0; i < 3; i++) { const x = w / 2 - .4 - i * .2; o.p(cil6, VIME, x, yF - .16, d / 2 - .06, .008, .26, .008); for (let j = 0; j < 3; j++) o.p(frutaG, i % 2 ? CREME : FRUTA.maca, x + (j % 2 ? .02 : -.02), yF - .3 - j * .07, d / 2 - .06, .04, .045, .04); }
    for (const s of [-1, 1]) o.p(jarroG, s > 0 ? BARRO : M(0x8a6a4a, { tx: 'pedra' }), s * (w / 2 + .3), 0, d / 2 - .05, 1.25, 1.2 + s * .15, 1.25);
    return o.fim(.8, { luz: .2, fiel: true, corte: CORTE });
  }
  const barraca = (w, d, tipo, cor, semFundo) => copia(['b', w, d, tipo, cor, semFundo ? 1 : 0].join(), () => montaBarraca(w, d, tipo, cor, semFundo), [w + .6, 3, d + .8]);

  // ---------------- placa de loja: tábua com moldura de latão, o nome pintado na frente e o produto em cima (nada de texto espelhado atrás)
  const SIMB = {
    pao(o) { o.p(bola, CROSTA, 0, 0, 0, .27, .15, .14); for (let q = -1; q <= 1; q++) o.p(caixa, MIOLO, q * .11, .11, .05, .035, .05, .16, .3, 0, .4); },
    livros(o) { o.em(0, -.02, 0, 0, 1, () => { for (const s of [-1, 1]) { o.p(caixa, CREME, s * .14, .02, .02, .27, .34, .05, 0, -s * .3); o.p(caixa, CAPA[0], s * .145, .02, -.02, .3, .38, .03, 0, -s * .3); } }); },
    peixe(o) { o.p(peixeG, PRATA, .05, 0, 0, .95, 1.15, 1.6); for (const s of [-1, 1]) o.p(frutaG, ESCURO, .22, .02, s * .05, .02, .02, .02); },
    flores(o) { for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28; o.p(bola, FLOR[0], Math.cos(a) * .13, Math.sin(a) * .13, 0, .085, .085, .05); } o.p(bola, FLOR[1], 0, 0, .03, .08, .08, .06); },
    tecidos(o) { o.p(cil, VERM, 0, 0, 0, .12, .24, .12); for (const s of [-1, 1]) o.p(cil, PAUC, 0, s * .15, 0, .17, .05, .17); viga(o, -.22, -.18, .2, .2, .15, .02, ACO, .02); },
    quitanda(o) { o.p(bola, FRUTA.maca, 0, -.02, 0, .17, .16, .17); viga(o, 0, .1, .03, .24, 0, .03, PAU, .03); o.p(bola, VERDE[1], .1, .2, 0, .09, .03, .05, 0, 0, .4); },
  };
  function placaNome(nome, simb, W = 1.75) {
    const g = new THREE.Group(), m = copia('p' + nome + simb, () => { const o = obra(); o.p(caixa, M(0x4a2f1c, { tx: 'tabuaD' }), 0, 0, 0, W, .46, .07); for (const s of [-1, 1]) { o.p(caixa, LATAO, 0, s * .225, 0, W + .05, .045, .1); o.p(caixa, LATAO, s * W / 2, 0, 0, .045, .46, .1); o.p(cil6, PAU, s * W * .34, -.42, -.02, .04, .5, .04); o.p(frutaG, LATAO, s * W / 2, .225, 0, .05, .05, .06); o.p(frutaG, LATAO, s * W / 2, -.225, 0, .05, .05, .06); } o.em(0, .42, 0, 0, 1, () => SIMB[simb](o)); return o.fim(.8, { luz: .28, fiel: true }); });
    g.add(m); const c = document.createElement('canvas'); c.width = 256; c.height = 64; const x = c.getContext('2d'); x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = 'bold ' + (nome.length > 9 ? 34 : 40) + 'px Georgia, serif'; x.lineWidth = 6; x.strokeStyle = '#20120a'; x.strokeText(nome, 128, 33); x.fillStyle = '#f6dc96'; x.fillText(nome, 128, 33);
    const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 4; const pl = new THREE.Mesh(new THREE.PlaneGeometry(W - .08, (W - .08) / 4), new THREE.MeshBasicMaterial({ map: t, transparent: true })); pl.position.z = .055; g.add(pl); return g;
  }

  // ---------------- muralha, torres e portão
  const MURO = M(0xa39783, { tx: 'bloco' }), ARDOSIA = TL(0x4a5c78), TERRACOTA = TL(0xa8492c), ESTAND = [T(0x9a2426), T(0x27508a)];
  /* torre de n lados (n faces planas: os blocos de pedra acompanham cada face) */
  const prisma = (r0, r1, h, n) => { const g = new THREE.CylinderGeometry(r1, r0, h, n, 1, true).toNonIndexed(); g.computeVertexNormals(); return g; };
  /* telhado em ponta com fileiras de telha de verdade, n lados */
  function telhaCone(R, H, n, fil = 6, esp = .07, abre = .16) {
    const pos = [], aV = [], ind = [], c0 = curva(H, abre * H * .5);
    for (let k = 0; k < n; k++) { const a0 = k / n * PI * 2, a1 = (k + 1) / n * PI * 2; for (let i = 0; i < fil; i++) { const t0 = i / fil, t1 = (i + 1.14) / fil, f = i % 8, b = pos.length / 3; for (const a of [a0, a1]) { const s = Math.sin(a), c = Math.cos(a); pos.push(s * t0 * R, c0(t0), c * t0 * R, s * t1 * R, c0(t1) + esp, c * t1 * R, s * t1 * R, c0(t1) + esp, c * t1 * R, s * (t1 - .015) * R, c0(t1) - .03, c * (t1 - .015) * R); aV.push((f + .97) / 8, (f + .03) / 8, (f + .03) / 8, (f + .01) / 8); }
      for (const q of [0, 2]) ind.push(b + q, b + q + 1, b + q + 4, b + q + 1, b + q + 5, b + q + 4); } }
    return geoDe(pos, ind, aV);
  }
  const seteira = (o, x, y, z, ry) => o.em(x, y, z, ry, 1, () => { o.p(caixa, ESCURO, 0, 0, 0, .12, .8, .04); for (const s of [-1, 1]) o.p(caixa, CANTO, s * .13, 0, .02, .13, 1, .08); o.p(caixa, CANTO, 0, .5, .02, .42, .15, .1); o.p(caixa, CANTO, 0, -.5, .02, .42, .12, .12); });
  function torreRedonda(o, r, h, op = {}) {
    const n = op.n || 12, ap = Math.cos(PI / n);
    o.p(prisma(r + .32, r + .18, 1.1, n), BASE, 0, .3, 0); o.p(prisma(r + .06, r - .06, h, n), MURO, 0, h / 2, 0); o.p(prisma(r + .08, r + .08, .2, n), CANTO, 0, h * .56, 0);
    for (let k = 0; k < n; k++) { const a = (k + .5) / n * PI * 2; o.em(Math.sin(a) * (r - .1) * ap, h - .1, Math.cos(a) * (r - .1) * ap, a, 1, () => o.p(placa([[0, 0], [.42, 0], [.42, -.16], [.2, -.3, 0, -.55]], .24, 0, 3), CANTO, 0, 0, 0, 1, 1, 1, 0, -PI / 2)); }
    o.p(prisma(r + .32, r + .32, .75, n), MURO, 0, h + .3, 0); o.p(new THREE.CylinderGeometry(r + .34, r + .34, .08, n), CANTO, 0, h + .02, 0); o.p(prisma(r + .38, r + .38, .14, n), CANTO, 0, h + .66, 0);
    if (op.telha) { for (let k = 0; k < n; k += 2) { const a = (k + .5) / n * PI * 2; o.p(caixa, PAU, Math.sin(a) * (r + .1), h + 1.1, Math.cos(a) * (r + .1), .13, .95, .13, 0, a); } const R = r + .95, H = R * 1.45; o.p(telhaCone(R, H, n, 7), op.telha, 0, h + 1.5, 0); o.p(torno([[.1, -.2], [.12, .05], [.05, .2], [.09, .32], [0, .5]], 7), LATAO, 0, h + 1.5 + H, 0); if (op.band) { o.p(cil6, FERRO, 0, h + 2.4 + H, 0, .025, 1.5, .025); o.p(molda(placa([[0, 0], [1.25, -.22], [.95, -.38], [1.2, -.62], [0, -.7]], .015, 0), v => { v.z += Math.sin(v.x * 4) * .1 * v.x; }), op.band, .03, h + 3.1 + H, 0); } }
    else for (let k = 0; k < n; k++) if (k % 5 !== 3) { const a = (k + .5) / n * PI * 2; o.p(caixa, MURO, Math.sin(a) * (r + .2) * ap, h + 1.0, Math.cos(a) * (r + .2) * ap, r * .3, .62, .3, 0, a); o.p(caixa, CANTO, Math.sin(a) * (r + .2) * ap, h + 1.34, Math.cos(a) * (r + .2) * ap, r * .34, .09, .36, 0, a); }
    for (let k = 0; k < 4; k++) { const a = (k * 3 + .5) / 12 * PI * 2, rr = r * ap - .01; seteira(o, Math.sin(a) * rr, h * (k % 2 ? .74 : .38), Math.cos(a) * rr, a); }
    for (let k = 0; k < 6; k++) { const a = k * 1.1 + .3; o.p(pedra[k % 4], BASE, Math.sin(a) * (r + .35), .05, Math.cos(a) * (r + .35), .3, .22, .26, 0, a); }
  }
  /* pedaço de muralha: comprimento L no x, frente dos dois lados, ameias em cima e contraforte */
  function trecho(o, L, h, sem) {
    const rd = sorteio(sem); o.p(caixa, BASE, 0, .1, 0, L, 1.3, 1.72); o.p(caixa, MURO, 0, h / 2, 0, L, h, 1.36); for (const s of [-1, 1]) { o.p(caixa, CANTO, 0, h, s * .72, L, .2, .34); o.p(caixa, MURO, 0, h + .3, s * .74, L, .42, .26); const n = Math.round(L / 1.25); for (let i = 0; i < n; i++) { if (rd() < .06) continue; const x = ((i + .5) / n - .5) * L; o.p(caixa, MURO, x, h + .8, s * .74, L / n * .58, .62 + rd() * .06, .28); o.p(caixa, CANTO, x, h + 1.14, s * .74, L / n * .64, .08, .34); }
      o.p(molda(new THREE.BoxGeometry(.7, h * .82, .6, 1, 3, 1), v => { if (v.z * s > 0) v.z -= s * .5 * (v.y / (h * .82) + .5); }), MURO, (rd() - .5) * L * .5, h * .41, s * .92); seteira(o, L * .33 * (rd() < .5 ? -1 : 1), h * .58, s * .69, s > 0 ? 0 : PI);
      for (let i = 0; i < 3; i++) o.p(pedra[i], BASE, (rd() - .5) * L * .9, 0, s * (.98 + rd() * .15), .26 + rd() * .14, .2, .22, 0, rd() * 6);
      if (rd() < .5) { const cx = (rd() - .5) * L * .6, onde = rd2 => { const u = rd2() - .5; return [cx + u * 2.4, Math.pow(rd2(), .7) * h * (1 - Math.abs(u) * 1.2), s * .72, 0, .1, s]; }; o.p(folhagem(60, .15, sem + 3 + s, onde), VERDE[0]); o.p(folhagem(40, .15, sem + 9 + s, onde), VERDE[1]); } }
  }
  /* o portão: passadiço de madeira coberto entre as duas torres (vão no x), com arcos de madeira por baixo */
  function passadico(o, L) {
    const q = FAM[0], y = 4.75, h = 1.55, D = 2.1; o.p(caixa, q.viga, 0, y - .16, 0, L, .32, D + .2); o.p(caixa, q.parede, 0, y + h / 2, 0, L, h, D);
    for (const s of [1, -1]) o.em(0, y, s * D / 2, s > 0 ? 0 : PI, 1, () => { const n = 4, w = L / n, xs = []; for (let i = 1; i < n; i++) xs.push((i / n - .5) * L); enxaimel(o, L, h, q, xs, [[-L / 2 + .1, -L / 2 + w - .1, 1], [L / 2 - w + .1, L / 2 - .1, -1]]); for (let i = 1; i < n - 1; i++) for (const k of [-1, 1]) o.em((i + .5 - n / 2) * w + k * w * .24, h * .54, .02, 0, 1, () => janela(o, .56, .72, q, { venez: false })); });
    o.em(0, 0, 0, PI / 2, 1, () => telhado(o, q, D + 1.1, L + .3, 1.35, y + h - .02, { fil: 5, sem: 5, cede: .1, abre: .1, nz: 8 }));
    for (const s of [-1, 1]) for (const z of [-.8, .8]) o.p(placa([[0, 0], [0, -2.1], [.22, -2.1], [.5, -.55, 2.6, -.26], [2.6, 0]], .2, 0, 6), q.viga, s * L / 2, y - .3, z, -s, 1, 1);
    for (let i = 0; i < 15; i++) { const x = (i / 14 - .5) * (L - 1.4); o.p(cil6, FERRO, x, y - .5, 0, .035, .5, .035); o.p(GEO.cone, FERRO, x, y - .84, 0, .06, .2, .06, PI); } o.p(caixa, FERRO, 0, y - .5, 0, L - 1.2, .07, .06);
  }
  function estandarte(o, m, w = 1, h = 2.5) { o.p(cil6, PAU, 0, .04, .06, .04, w + .3, .04, 0, 0, PI / 2); for (const s of [-1, 1]) o.p(frutaG, LATAO, s * (w / 2 + .17), .04, .06, .07, .07, .07); o.p(molda(placa([[-w / 2, 0], [w / 2, 0], [w / 2, -h], [0, -h + .42], [-w / 2, -h]], .02, 0), v => { v.z += Math.sin(v.x * 7) * .035 + .06; }), m); o.p(caixa, LATAO, 0, -.14, .085, w - .08, .07, .02); o.p(placa([[-.2, -.02], [-.24, .18], [-.1, .08], [0, .24], [.1, .08], [.24, .18], [.2, -.02]], .02, 0), LATAO, 0, -h * .42, .1); }
  function torreSino(o) {   /* quadrada, com campanário aberto */
    const w = 3.6; o.p(caixa, BASE, 0, .2, 0, 4.3, 1, 4.3); o.p(caixa, DEGRAU, 0, .2, 2.35, 2, .4, .9); o.p(caixa, MURO, 0, 4.7, 0, w, 9.2, w); for (const y of [3.4, 6.1]) o.p(caixa, CANTO, 0, y, 0, w + .16, .16, w + .16); o.p(caixa, CANTO, 0, 9.35, 0, w + .5, .34, w + .5);
    for (const a of [-1, 1]) for (const b of [-1, 1]) { for (let i = 0; i < 17; i++) o.p(caixa, CANTO, a * (w / 2 - (i % 2 ? .06 : .16)), .95 + i * .5, b * (w / 2 - (i % 2 ? .16 : .06)), i % 2 ? .24 : .46, .46, i % 2 ? .46 : .24); o.p(caixa, MURO, a * 1.55, 10.85, b * 1.55, .62, 2.7, .62); o.p(caixa, CANTO, a * 1.55, 9.66, b * 1.55, .78, .26, .78); o.p(caixa, CANTO, a * 1.55, 11.9, b * 1.55, .78, .2, .78); }
    for (let k = 0; k < 4; k++) o.em(0, 0, 0, k * PI / 2, 1, () => { const f = []; for (let i = 0; i <= 8; i++) { const a = i / 8 * PI; f.push([Math.cos(a) * 1.25, 11.4 + Math.sin(a) * .85]); } o.p(placa([[-1.3, 12.5], [-1.3, 11.4], ...f.slice().reverse(), [1.3, 11.4], [1.3, 12.5]], .4, 0), MURO, 0, 0, 1.55); o.p(caixa, CANTO, 0, 9.95, 1.62, 2.6, .12, .14); for (let i = 0; i < 6; i++) o.p(torno([[.06, 0], [.09, .12], [.05, .3], [.07, .42]], 6), CANTO, (i / 5 - .5) * 2.1, 9.52, 1.62); seteira(o, 0, 5, 1.81, 0); if (k) seteira(o, 0, 7.6, 1.81, 0); });
    o.p(caixa, CANTO, 0, 12.55, 0, 4.2, .3, 4.2); o.em(0, 12.7, 0, PI / 4, 1, () => o.p(telhaCone(3.35, 4.2, 4, 9), ARDOSIA)); o.p(torno([[.12, -.3], [.14, .05], [.06, .25], [.1, .4], [0, .7]], 8), LATAO, 0, 16.9, 0); o.p(cil6, FERRO, 0, 17.6, 0, .03, .8, .03); o.p(new THREE.TorusGeometry(.26, .04, 4, 14), LATAO, 0, 18.25, 0); for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; o.p(GEO.cone, LATAO, Math.cos(a) * .38, 18.25 + Math.sin(a) * .38, 0, .045, .2, .045, 0, 0, a - PI / 2); }   /* sol de latão */
    o.p(cil6, PAU, 0, 11.9, 0, .1, 3.2, .1, 0, 0, PI / 2); o.p(torno([[0, .95], [.24, .93], [.38, .66], [.46, .24], [.64, 0], [.58, -.05], [.4, .24], [.32, .62], [0, .85]], 16), LATAO, 0, 10.75, 0); o.p(frutaG, FERRO, 0, 10.72, 0, .1, .12, .1);
    o.em(0, .4, 1.81, 0, 1, () => porta(o, FAM[4], { w: 1.3, h: 2.5 })); o.p(new THREE.TorusGeometry(1.14, .1, 6, 24), CANTO, 0, 7.6, 1.84);
  }
  function canteiro(o, w, d, sem) {
    const rd = sorteio(sem), n = Math.round(w / .3), m = Math.round(d / .3); for (const s of [-1, 1]) { for (let i = 0; i < n; i++) o.p(pedra[i % 4], CANTO, ((i + .5) / n - .5) * w, .14, s * d / 2, .2, .2 + rd() * .05, .15, rd(), rd() * 6); for (let i = 0; i < m; i++) o.p(pedra[i % 4], CANTO, s * w / 2, .14, ((i + .5) / m - .5) * d, .15, .2 + rd() * .05, .2, rd(), rd() * 6); }
    o.p(caixa, M(0x4a3222, { tx: 'pedra' }), 0, .12, 0, w - .1, .22, d - .1); for (let k = 0; k < 3; k++) o.p(folhagem(Math.round(w * d * 22), .15, sem + k, r => [(r() - .5) * (w - .15), .24 + r() * .26, (r() - .5) * (d - .1), 0, 1, .2]), VERDE[k]); for (let k = 0; k < 3; k++) o.p(folhagem(Math.round(w * d * 9), .085, sem + 20 + k, r => [(r() - .5) * (w - .2), .44 + r() * .22, (r() - .5) * (d - .15), 0, 1, .4]), FLOR[(sem + k) % 5]);
  }
  function banco(o) { for (const s of [-1, 1]) { o.p(placa([[-.24, 0], [-.18, .4], [.2, .42], [.26, 0], [.18, 0], [.12, .3], [-.1, .3], [-.16, 0]], .09, .01), FERRO, s * .72, 0, 0, 1, 1, 1, 0, PI / 2); o.p(caixa, FERRO, s * .72, .7, -.22, .06, .6, .05, -.16); } for (let i = 0; i < 3; i++) o.p(caixa, PAUC, 0, .45, -.13 + i * .16, 1.75, .05, .14); for (let i = 0; i < 2; i++) o.p(caixa, PAUC, 0, .7 + i * .19, -.24 - i * .03, 1.75, .14, .05, -.16); }
  // ---------------- deserto: casa de adobe, palmeira
  const ADOBE = [0xdcb27c, 0xe6c594, 0xd29c68].map(c => M(c, { tx: 'reboco' })), ADOBE2 = [0xb98a56, 0xc49c68, 0xa87648].map(c => M(c, { tx: 'reboco' })), LADR = [0x2a8f9c, 0x3a62b0, 0xb0452f].map(c => M(c, { tx: 'bloco' })), DOMO = [0x2f97a4, 0xe8dcc4, 0x3f6ec0].map(c => M(c, { tx: 'liquido' }));
  /* bloco de barro: afina para cima, cantos arredondados e parede meio torta */
  const barro3 = (W, H, D, fino = .07, seg = 0) => molda(seg ? new THREE.BoxGeometry(W, H, D, seg, 1, seg) : new THREE.BoxGeometry(W, H, D, 5, 3, 5), v => { const t = v.y / H + .5, k = 1 - fino * t, cx = Math.max(0, Math.abs(v.x) / (W / 2) - .78) / .22, cz = Math.max(0, Math.abs(v.z) / (D / 2) - .78) / .22, q = cx * cz * .16; v.x = v.x * k - Math.sign(v.x) * q + Math.sin(v.z * 1.9 + v.y * 1.3) * .025; v.z = v.z * k - Math.sign(v.z) * q + Math.sin(v.x * 2.1 + v.y) * .025; });
  function platibanda(o, W, D, y, m, m2) { for (const s of [-1, 1]) { o.p(barro3(W, .5, .3, .1, 2), m, 0, y + .2, s * (D / 2 - .12)); o.p(barro3(.3, .5, D, .1, 2), m, s * (W / 2 - .12), y + .2, 0); } for (const a of [-1, 1]) for (const b of [-1, 1]) o.p(placa([[-.24, 0], [.24, 0], [.2, .42], [0, .72, -.2, .42]], .3, .04, 5), m2, a * (W / 2 - .16), y + .28, b * (D / 2 - .14)); const n = Math.round(W / 1.1); for (let i = 1; i < n; i++) o.p(barro3(.36, .3, .3, .3, 1), m2, (i / n - .5) * W, y + .56, D / 2 - .12); }
  function arcoMouro(w, h) { const p = [[-w / 2, 0], [w / 2, 0], [w / 2, h * .56]]; p.push([w * .62, h * .8, 0, h]); p.push([-w * .62, h * .8, -w / 2, h * .56]); return p; }
  function janelaMoura(o, w, h, k, balcao) { o.p(placa(arcoMouro(w + .26, h + .2), .06, .01, 6), LADR[k], 0, -.1, .02); o.p(placa(arcoMouro(w, h), .06, 0, 6), VITRAL, 0, 0, .06); for (const x of [-.25, 0, .25]) o.p(caixa, PAU, x * w, h * .4, .11, .035, h * .78, .03); for (const y of [.2, .45, .66]) o.p(caixa, PAU, 0, y * h, .115, w * .96, .03, .03); if (balcao) { o.p(caixa, PAUC, 0, -.12, .24, w + .5, .1, .5); for (let i = 0; i < 6; i++) o.p(cil6, PAUC, (i / 5 - .5) * (w + .4), .14, .45, .025, .44, .025); o.p(caixa, PAUC, 0, .36, .45, w + .5, .06, .07); } else o.p(caixa, ADOBE2[k], 0, -.13, .12, w + .4, .09, .26); }
  function montaDeserto(w, d, k) {
    const o = obra(), H = 3.35, P = ADOBE[k], P2 = ADOBE2[k], rd = sorteio(k * 9 + 2), c1 = T([0xb8402a, 0x2a6a9a, 0xd08a2a][k]);
    o.p(barro3(w + .36, 1.0, d + .36, .12), P2, 0, -.05, 0); o.p(barro3(w, H, d), P, 0, H / 2, 0); platibanda(o, w * .95, d * .95, H, P, P2); o.p(caixa, P2, 0, H - .02, 0, w * .9, .1, d * .9);
    for (let i = 0; i < 6; i++) for (const s of [-1, 1]) o.p(cil6, PAU, (i / 5 - .5) * w * .78, H - .42, s * (d / 2 + .02), .08, .62, .08, PI / 2);
    for (const s of [-1, 1]) o.p(barro3(.85, 2.5, .5, .5, 2), P2, s * w * .42, 1.1, d / 2 + .02);   /* contrafortes */
    // porta: moldura de azulejo, folha com cravos, toldo e tapete
    o.em(0, .02, d / 2 + .0, 0, 1, () => { o.p(placa(arcoMouro(1.95, 2.75), .12, .02, 6), LADR[k], 0, 0, .02); o.p(placa(arcoMouro(1.42, 2.34), .1, 0, 6), ESCURO, 0, 0, .07); o.p(placa(arcoMouro(1.34, 2.28), .06, 0, 6), VN([0x2f6f7a, 0x8a4a2c, 0x3f6a54][k]), 0, 0, .13); viga(o, 0, .05, 0, 2.1, .18, .05, PAU, .03); for (let i = 0; i < 8; i++) for (const s of [-1, 1]) o.p(cil6, LATAO, s * (i % 2 ? .22 : .46), .4 + Math.floor(i / 2) * .42, .18, .035, .03, .035, PI / 2); for (const s of [-1, 1]) o.p(new THREE.TorusGeometry(.075, .016, 4, 10), LATAO, s * .13, 1.05, .2);
      o.p(caixa, P2, 0, .03, .5, 2.2, .14, .9); o.p(caixa, VERM, 0, .115, .7, 1.1, .02, 1.3); for (const s of [-1, 1]) o.p(caixa, CREME, 0, .12, .7 + s * .55, 1.0, .02, .07);
      o.em(0, 2.62, .78, 0, 1, () => toldo(o, 2.7, 1.55, .5, .02, c1, CREME, 6)); for (const s of [-1, 1]) { o.p(cil6, PAU, s * 1.25, 1.32, 1.45, .045, 2.66, .045); o.p(pedra[s + 1], P2, s * 1.25, .05, 1.45, .17, .14, .17); } });
    for (const s of [-1, 1]) o.em(s * w * .33, 1.35, d / 2 + .0, 0, 1, () => janelaMoura(o, .62, 1.15, k)); for (const s of [-1, 1]) o.em(s * (w / 2 - .02), 1.3, d * .05, s * PI / 2, 1, () => janelaMoura(o, .66, 1.2, k)); for (const s of [-1, 1]) o.em(s * w * .26, 1.35, -d / 2 + .02, PI, 1, () => janelaMoura(o, .6, 1.1, k));
    // em cima: cúpula azulejada (0), torre de vento (1) ou quarto alto com varanda (2)
    if (k === 0) { o.em(w * .1, H + .05, -d * .08, 0, 1, () => { o.p(prisma(1.5, 1.46, .7, 8), P, 0, .3, 0); o.p(prisma(1.52, 1.52, .2, 8), LADR[0], 0, .56, 0); o.p(torno([[1.42, 0], [1.56, .3], [1.5, .75], [1.12, 1.3], [.52, 1.72], [.16, 2.02], [.05, 2.35], [0, 2.4]], 18), DOMO[0], 0, .65, 0); for (let i = 0; i < 9; i++) { const a = i / 9 * PI * 2; o.p(afila([[Math.sin(a) * 1.53, .8, Math.cos(a) * 1.53], [Math.sin(a) * 1.55, 1.35, Math.cos(a) * 1.55], [Math.sin(a) * 1.0, 2.1, Math.cos(a) * 1.0], [Math.sin(a) * .16, 2.7, Math.cos(a) * .16]], .035, .02, 7, 4), LATAO); } o.p(torno([[0, 0], [.1, .04], [.04, .16], [.09, .28], [.03, .4], [.02, .8], [0, .9]], 7), LATAO, 0, 2.95, 0); }); }
    if (k === 1) { o.em(-w * .27, H, -d * .2, 0, 1, () => { o.p(barro3(1.6, 2.7, 1.6, .1), P, 0, 1.3, 0); for (let q2 = 0; q2 < 4; q2++) o.em(0, 0, 0, q2 * PI / 2, 1, () => { for (const x of [-.36, 0, .36]) o.p(caixa, ESCURO, x, 1.95, .735, .2, .95, .05); o.p(caixa, P2, 0, 2.5, .73, 1.6, .16, .14); o.p(caixa, LADR[1], 0, 1.36, .75, 1.4, .14, .06); }); o.p(caixa, P2, 0, 2.7, 0, 1.75, .16, 1.75); for (const s of [-1, 1]) o.p(cil6, PAU, 0, 1.6, s * .4, .05, 2.3, .05, 0, 0, PI / 2); }); o.p(torno([[1.05, 0], [1.12, .22], [.9, .62], [.45, .92], [.1, 1.06], [0, 1.1]], 14), DOMO[1], w * .22, H + .05, -d * .1); o.p(torno([[0, 0], [.08, .03], [.03, .14], [.06, .24], [0, .5]], 6), LATAO, w * .22, H + 1.12, -d * .1); }
    if (k === 2) { o.em(w * .16, H, -d * .12, 0, 1, () => { o.p(barro3(w * .56, 2.2, d * .62, .07), P, 0, 1.1, 0); platibanda(o, w * .52, d * .57, 2.2, P, P2); o.em(0, .55, d * .31 - .05, 0, 1, () => janelaMoura(o, .8, 1.25, 2, true)); }); o.em(-w * .3, H, d * .12, 0, 1, () => { for (const a of [-1, 1]) for (const b of [-1, 1]) o.p(cil6, PAU, a * .75, .8, b * .9, .04, 1.7, .04); o.em(0, 1.62, 0, 0, 1, () => toldo(o, 1.9, 2.2, .1, .0, c1, CREME, 6)); for (const [x, z, m] of [[-.2, -.3, VERM], [.25, .1, T(0x2a6a9a)], [-.1, .45, T(0xd08a2a)]]) o.p(bola, m, x, .16, z, .3, .12, .3); }); }
    // escada de fora, potes e palmeirinha no vaso
    o.em(-w / 2 - .32, 0, 0, 0, 1, () => { for (let i = 0; i < 9; i++) o.p(caixa, P2, 0, (i + 1) * .18, d * .42 - i * .42, .66, (i + 1) * .36, .44); });
    for (const [x, z, s, m] of [[w * .42, d / 2 + .75, 1.35, BARRO], [w * .34, d / 2 + 1.02, .95, P2], [-w * .4, d / 2 + .8, 1.15, M(0x3a7f8a, { tx: 'pedra' })]]) o.p(jarroG, m, x, 0, z, s, s, s, 0, rd() * 6);
    return o.fim(.4, { luz: .16, fiel: true, corte: CORTE });
  }
  const deserto = (w, d, k) => copia(['d', w, d, k].join(), () => montaDeserto(w, d, k), [w + 1, 7, d + 2]);
  /* palmeira: tronco curvo com anéis, folhas arqueadas de palha e cachos de tâmara. lean = quanto deita */
  function palmeira(o, sem = 1, alt = 4.8, lean = .8) {
    const rd = sorteio(sem * 13), tr = M(0x9a7a54, { tx: 'pano' }), top = [lean, alt, lean * .3]; o.p(afila([[0, -.2, 0], [lean * .12, alt * .35, 0], [lean * .5, alt * .72, lean * .15], top], .27, .15, 20, 8, t => 1 + .1 * (1 - (t * 20) % 1)), tr); o.p(bola, tr, top[0], top[1] + .05, top[2], .24, .3, .24);
    const folha = (L, cai, n) => { const pos = [], ind = [], pt = t => [0, Math.sin(t * 1.9) * L * .3 - t * t * cai, t * L * .86]; for (let i = 0; i < n; i++) { const t = .08 + i / n * .92, a = pt(t), c = pt(Math.min(1.02, t + .1)), l = L * .3 * Math.pow(Math.sin(Math.min(1, t * 1.02) * PI * .92 + .16), .7), e = .13 * L / 3; for (const s of [-1, 1]) { const b = pos.length / 3; pos.push(0, a[1], a[2] - e, 0, a[1], a[2] + e, s * l, a[1] - l * .42 + .05, c[2] + l * .28); if (s > 0) ind.push(b, b + 1, b + 2); else ind.push(b, b + 2, b + 1); } } return geoDe(pos, ind); };
    for (let k = 0; k < 12; k++) { const a = k / 12 * PI * 2 + rd() * .3, L = 2.5 + rd() * .8, cai = k % 3 === 0 ? .5 : 1.2 + rd() * .9; const g = folha(L, cai, 17); g.userData.miudo = .3; o.p(g, VERDE[k % 3], top[0], top[1] + .16, top[2], 1, 1, 1, -.1 - (k % 3 === 0 ? .35 : 0), a); }
    for (let k = 0; k < 3; k++) { const a = k * 2.1 + .5, x = top[0] + Math.cos(a) * .32, z = top[2] + Math.sin(a) * .32; for (let i = 0; i < 7; i++) o.p(frutaG, M(0xb0602a, { tx: 'pele' }), x + (rd() - .5) * .2, top[1] - .15 - i * .07, z + (rd() - .5) * .2, .07, .085, .07); }
  }
  // ---------------- acampamento: tenda de lona, fogueira e poço
  function tenda(o, c, sem = 1, R = 2.7, H = 3.3) {
    const rd = sorteio(sem), L = T(c), n = 10, abre = .42, L2 = T(new THREE.Color(c).multiplyScalar(.74).getHex()), perf = [[1, 0], [.94, .12], [.7, .42], [.4, .72], [.13, .95], [.05, 1]];
    /* gomos de lona de duas cores, com barriga entre as varas, e a entrada aberta na frente */
    for (let i = 0; i < n; i++) { const a0 = abre + i / n * (PI * 2 - abre * 2), a1 = abre + (i + 1) / n * (PI * 2 - abre * 2), pos = [], ind = []; for (let j = 0; j < perf.length; j++) for (let q = 0; q <= 3; q++) { const a = a0 + (a1 - a0) * q / 3, [r, y] = perf[j], b = 1 - .07 * Math.sin(q / 3 * PI) * (1 - Math.abs(y - .4)); pos.push(Math.sin(a) * r * R * b, y * H + (j ? 0 : (rd() - .5) * .06), Math.cos(a) * r * R * b); } for (let j = 0; j < perf.length - 1; j++) for (let q = 0; q < 3; q++) { const b = j * 4 + q; ind.push(b, b + 1, b + 4, b + 1, b + 5, b + 4); } o.p(geoDe(pos, ind), i % 2 ? L2 : L); }
    /* as duas abas da entrada, presas na lona e dobradas para fora */
    for (const s of [-1, 1]) { const g = []; const I = []; for (let j = 0; j < 5; j++) { const [r, y] = perf[j], a = s * abre; g.push(Math.sin(a) * r * R, y * H, Math.cos(a) * r * R); const k2 = (1 - y) * .95, b2 = s * (abre + .28); g.push(Math.sin(b2) * r * R + Math.sin(a) * k2 * .5, y * H + .03, Math.cos(b2) * r * R + Math.cos(a) * k2 * .55); } for (let j = 0; j < 4; j++) { const b = j * 2; I.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); } o.p(geoDe(g, I), L2); }
    o.p(cil6, PAU, 0, H / 2 + .2, 0, .07, H + .5, .07); for (let i = 0; i < 7; i++) { const a = abre + .15 + i / 6 * (PI * 2 - abre * 2 - .3), sx = Math.sin(a), cz = Math.cos(a); o.p(cil6, PAU, sx * (R + .75), .14, cz * (R + .75), .035, .5, .035, cz * .5, 0, -sx * .5); viga(o, 0, 0, 0, 0, 0, .001, VIME, .001); o.p(afila([[sx * R * .8, H * .3, cz * R * .8], [sx * (R + .3), H * .16, cz * (R + .3)], [sx * (R + .75), .3, cz * (R + .75)]], .014, .014, 2, 3), VIME); }
    o.p(placa([[0, 0], [.62, -.12], [.44, -.24], [.6, -.4], [0, -.42]], .015, 0), VERM, .05, H + .5, 0);
    /* lá dentro: esteira, coberta, baú e lanterna */
    o.p(caixa, VIME, -.5, .05, -.5, .95, .08, 1.8, 0, .2); o.p(bola, T(0x3a5a8a), -.5, .16, -.35, .46, .14, .8, 0, .2); o.p(bola, CREME, -.36, .2, -1.15, .3, .12, .2, 0, .2); o.em(.85, 0, -.7, -.4, .55, () => caixote(o, 1)); o.em(0, H * .62, .2, 0, 1.1, () => lanterna(o)); for (let i = 0; i < 3; i++) o.p(sacoG, VIME, 1.5 + i * .28, 0, R * .95 + (i % 2) * .3, .85, .85, .85);
  }
  function fogueira(o) { const BR = M(0x7a1e08, { tx: 'rachado', emissive: 0xff5a14, emissiveIntensity: 1.5 }); for (let k = 0; k < 11; k++) { const a = k / 11 * PI * 2; o.p(pedra[k % 4], k % 3 ? BASE : CANTO, Math.cos(a) * .92, .1, Math.sin(a) * .92, .24, .19, .21, k, a); } for (let k = 0; k < 6; k++) { const a = k / 6 * PI * 2; o.p(cil6, k % 2 ? PAU : PAUC, Math.cos(a) * .26, .34, Math.sin(a) * .26, .08, .95, .08, Math.sin(a) * .7, 0, -Math.cos(a) * -.7); } for (let k = 0; k < 10; k++) o.p(pedra[k % 4], BR, Math.cos(k * 2.4) * .34, .08, Math.sin(k * 2.4) * .34, .13, .09, .13); }
  function poco(o) { const n = 12; o.p(prisma(1.2, 1.12, .95, n), PEDRA, 0, .42, 0); o.p(new THREE.CylinderGeometry(.86, .86, .95, n, 1, true), ESCURO, 0, .43, 0); for (let i = 0; i < n; i++) { const a = (i + .5) / n * PI * 2; o.p(caixa, CANTO, Math.sin(a) * 1.02, .95, Math.cos(a) * 1.02, .56, .16, .36, 0, a); } o.p(cil, M(0x2a5a70, { tx: 'liquido' }), 0, .5, 0, .86, .02, .86); for (const s of [-1, 1]) { o.p(cil6, PAU, s * 1.0, 1.6, 0, .08, 2.1, .08); viga(o, s * 1.0, 2.1, s * .6, 2.6, 0, .07, PAU, .07); } o.p(cil6, PAUC, 0, 1.95, 0, .1, 2.1, .1, 0, 0, PI / 2); for (let i = 0; i < 6; i++) o.p(new THREE.TorusGeometry(.12, .025, 4, 9), VIME, -.14 + i * .055, 1.95, 0, 1, 1, 1, 0, PI / 2); o.p(cil6, VIME, 0, 1.55, .1, .018, .7, .018); o.p(torno([[0, 0], [.14, 0], [.19, .3], [.17, .3], [.13, .04]], 9), TABUA, 0, .98, .1); o.p(caixa, FERRO, 1.2, 1.95, 0, .3, .05, .05); o.p(caixa, FERRO, 1.33, 1.8, 0, .05, .34, .05); o.em(0, 0, 0, PI / 2, 1, () => telhado(o, { telha: FAM[0].telha, viga: FAM[0].viga, cume: FAM[0].cume }, 1.9, 2.7, .75, 2.55, { fil: 4, esp: .05, cede: .05, abre: .04, nz: 4 })); }

  // ---------------- a forja do Doran e o quadro de caça
  function bigorna(o) { o.p(torno([[0, 0], [.33, 0], [.3, .12], [.27, .3], [.3, .5], [0, .5]], 9), PAU); for (const y of [.1, .4]) o.p(faixa(.31, .05, 0, PI * 2, 10), FERRO, 0, y, 0); o.p(placa([[-.2, 0], [.2, 0], [.17, .07], [.09, .1], [.08, .19], [.2, .26], [.3, .27], [.3, .38], [-.26, .38], [-.52, .35, -.6, .37], [-.5, .28, -.24, .24], [-.08, .19], [-.09, .1], [-.17, .07]], .19, .015), M(0x4a4d56, { tx: 'metal' }), 0, .5, 0); }
  function martelo(o, k = 1) { o.p(cil6, PAUC, 0, .22 * k, 0, .022 * k, .46 * k, .022 * k); o.p(caixa, ACO, 0, .46 * k, 0, .22 * k, .1 * k, .1 * k); }
  function forja(o) {
    const BRASA = M(0x7a1e08, { tx: 'rachado', emissive: 0xff5a14, emissiveIntensity: 1.5 }), TIJ = M(0x8a4a36, { tx: 'bloco' }), COURO = M(0x6a4428, { tx: 'pele' }), rd = sorteio(5);
    for (let i = 0; i < 11; i++) o.p(pedra[i % 4], DEGRAU, -.2 + (rd() - .4) * 4, -.02, .6 + (rd() - .3) * 1.8, .42 + rd() * .2, .07, .36 + rd() * .15, 0, rd() * 6);
    o.p(caixa, BASE, 0, .05, 0, 2.5, .3, 1.8); o.p(caixa, PEDRA, 0, .5, 0, 2.3, .85, 1.6); o.p(caixa, CANTO, 0, .97, 0, 2.5, .14, 1.8);
    o.p(placa(arco(.95, .72, 8), .1, 0), ESCURO, 0, .12, .78); o.p(caixa, BRASA, 0, .24, .8, .74, .16, .08); for (let i = 0; i < 7; i++) { const a = (i + .5) / 7 * PI; o.p(caixa, TIJ, Math.cos(a) * .56, .36 + Math.sin(a) * .56, .83, .2, .2, .16, 0, 0, a - PI / 2); }
    o.p(caixa, ESCURO, .25, 1.05, .1, 1.5, .06, 1.15); for (let i = 0; i < 16; i++) o.p(pedra[i % 4], i % 3 ? BRASA : ESCURO, .25 + (rd() - .5) * 1.25, 1.1 + rd() * .05, .1 + (rd() - .5) * .9, .13, .1, .12, rd() * 3, rd() * 6); for (let i = 0; i < 5; i++) { const x = .25 + (rd() - .5) * .8; o.p(GEO.cone, CHAMA, x, 1.26 + rd() * .06, .1 + (rd() - .5) * .5, .06, .26 + rd() * .16, .06); }
    for (const s of [-1, 1]) { o.p(caixa, TIJ, .25 + s * .92, 1.5, -.28, .24, 1, 1); } o.p(caixa, TIJ, .25, 1.5, -.72, 1.9, 1, .2); o.p(caixa, CANTO, .25, 2.05, -.2, 2.2, .16, 1.3);
    o.em(.25, 2.12, -.2, PI / 4, 1, () => o.p(prisma(1.42, .52, 1.1, 4), TIJ, 0, .55, 0)); o.em(.25, 2.6, -.25, 0, 1, () => chamine(o, null, 2.1, .74));
    o.em(-1.55, .55, .1, -.12, 1, () => { o.p(molda(new THREE.BoxGeometry(1, .5, .62, 3, 1, 2), v => { const t = v.x + .5; v.y *= 1 - t * .75; v.z *= 1 - t * .7; if (Math.abs(v.x) < .2) v.y *= .92; }), COURO, 0, .32, 0); o.p(molda(new THREE.BoxGeometry(1.1, .05, .7, 1, 1, 1), v => { if (v.x > 0) v.z *= .4; }), PAUC, 0, .6, 0, 1, 1, 1, 0, 0, -.2); o.p(cil6, LATAO, .62, .34, 0, .045, .3, .045, 0, 0, PI / 2); for (const s of [-1, 1]) o.p(cil6, PAU, s * .3, .02, .1 * s, .045, .62, .045); });
    o.em(2.2, 0, 1.2, 0, 1, () => { bigorna(o); o.em(-.1, .92, 0, .5, 1, () => { o.p(caixa, BRASA, 0, 0, 0, .46, .035, .07); }); });
    o.em(1.95, 0, -.95, 0, 1, () => { for (const s of [-1, 1]) o.p(cil6, PAU, s * .85, 1, 0, .06, 2, .06); o.p(caixa, TABUAD, 0, 1.45, 0, 1.8, .62, .06); o.p(caixa, PAU, 0, 1.8, .02, 1.95, .1, .12); o.em(-.55, 1.2, .07, 0, 1, () => martelo(o)); o.em(-.2, 1.2, .07, 0, .8, () => martelo(o)); espada(o, .2, 1.72, .08, PI, 0, 0, .8); espada(o, .45, 1.72, .08, PI, 0, 0, .7); o.p(new THREE.TorusGeometry(.1, .028, 5, 10, 4.6), FERRO, .72, 1.5, .07, 1, 1.15, 1, 0, 0, -.7); });
    o.em(-1.5, 0, 1.15, 0, .85, () => { barril(o); o.p(cil, M(0x2f5f78, { tx: 'liquido' }), 0, .755, 0, .24, .02, .24); }); o.em(.9, 0, 1.35, .4, 1, () => { for (let i = 0; i < 3; i++) o.p(caixa, ACO, 0, .05 + i * .09, (i % 2) * .06, .55, .08, .12, 0, i * .3); });
  }
  function quadro(o) {
    const q = FAM[5]; for (const s of [-1, 1]) { o.p(cil6, q.viga, s * 1.05, 1.3, 0, .1, 2.7, .1); o.p(pedra[s + 1], BASE, s * 1.05, .06, 0, .24, .18, .24); viga(o, s * 1.05, 1.98, s * .7, 2.38, 0, .09, q.viga, .09); }
    o.p(caixa, TABUA, 0, 1.65, 0, 2.02, 1.3, .07); for (const y of [2.32, .98]) o.p(caixa, q.viga, 0, y, 0, 2.3, .11, .14); for (const s of [-1, 1]) o.p(caixa, q.viga, s * .98, 1.65, 0, .09, 1.32, .13);
    o.em(0, 0, 0, PI / 2, 1, () => telhado(o, { telha: q.telha, viga: q.viga, cume: q.cume }, 1.15, 2.75, .5, 2.42, { fil: 3, esp: .05, cede: .05, abre: .02, nz: 4 })); o.em(1.18, 2.2, .12, 0, .8, () => lanterna(o));
  }
  /* monta qualquer peça de cenário uma vez e devolve cópias dela: peca('banco', o => banco(o)) */
  const peca = (chave, faz, op, lim) => copia('x' + chave, () => { const o = obra(); faz(o); return o.fim(.4, { luz: .16, fiel: true, corte: CORTE, ...op }); }, lim);   /* lim: feita só quando chegar perto */

  // ---------------- guarda as formas prontas: casa igual não é feita de novo
  const pronta = new Map(), GASTO = [], FILA = new Map();   /* GASTO: quanto cada forma levou (ms), para achar o que pesa */
  /* 23/12: com 'lim' ([largura, altura, fundo]) a forma só é feita quando o jogador chega perto (tick, chamado no laço do jogo):
     a abertura montava as cidades do mapa inteiro. Até lá a malha é vazia (dois pontos, para as contas de tamanho darem certo) */
  const vazia = ([w, h, d]) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-w / 2, 0, -d / 2, w / 2, h, d / 2], 3)); g.computeBoundingSphere(); return g; };
  function faz1(chave, faz) { const t0 = performance.now(), g = faz().geometry; pronta.set(chave, g); GASTO.push([chave.slice(0, 24), Math.round((performance.now() - t0) * 10) / 10]); const f = FILA.get(chave); if (f) { FILA.delete(chave); for (const c of f.cs) { c.geometry = c.userData.g0 = g; } } return g; }
  function copia(chave, faz, lim) {
    let g = pronta.get(chave); const c = new THREE.Mesh(undefined, LITM); c.castShadow = c.receiveShadow = true;
    if (!g && lim) { let f = FILA.get(chave); if (!f) FILA.set(chave, f = { faz, cs: [] }); f.cs.push(c); g = vazia(lim); } else if (!g) g = faz1(chave, faz);
    c.geometry = g; Pintura3D.CENARIO.push(c); return c;
  }
  const aVista = o => { for (; o; o = o.parent) if (!o.visible) return false; return true; };
  /* faz as formas que faltam até R metros de (x, z), da mais perto para a mais longe, sem passar de 'ms' por quadro */
  function tick(x, z, R, ms) {
    if (!FILA.size) return; const t0 = performance.now();
    do { let qual = null, dm = R; for (const [k, f] of FILA) for (const c of f.cs) { const e = c.matrixWorld.elements, d = Math.hypot(e[12] - x, e[14] - z); if (d < dm && c.parent && aVista(c)) { dm = d; qual = k; } } if (!qual) return; faz1(qual, FILA.get(qual).faz); } while (performance.now() - t0 < ms);
  }
  /* faz já tudo o que falta dentro de um grupo (entrar no castelo) */
  function agora(g) { const falta = new Set(); g.traverse(o => { if (o.isMesh) for (const [k, f] of FILA) if (f.cs.includes(o)) falta.add(k); }); for (const k of falta) if (FILA.has(k)) faz1(k, FILA.get(k).faz); }
  /* altura do telhado e lugar da chaminé, sem montar a casa (a fumaça precisa disso já) */
  function medidas(w, d, fam) { const q = FAM[fam], J = .17, LG = q.eixo === 'x' ? d : w, L = LG + J * 2 + 1.02, A = (LG * .5 + .42) * (q.cisma ? 1.36 : 1), yT = 2.07 + 1.62 - curva(A, q.palha ? .22 : .2)((LG + J * 2) / L) + .1, topo = yT + A + .55; return { L, A, yT, topo, fumaca: q.chafora ? V(w / 2 + .3, topo + .5, -d * .12) : V(w * .26, topo + .5, -d * .2) }; }
  const vila = (w, d, fam, op) => { const c = copia(['v', w, d, fam, op && op.sitio ? 's' : ''].join(), () => montaVila(w, d, fam, op), [w + 1.4, 8, d + 1.4]); c.userData.fumaca = medidas(w, d, fam).fumaca; return c; };

  return { GASTO, FILA, tick, agora, vila, deserto, barraca, placaNome, peca, palmeira, tenda, fogueira, poco, torreRedonda, trecho, passadico, estandarte, torreSino, canteiro, banco, forja, bigorna, quadro, telhaCone, prisma, seteira, telhado, enxaimel, arco, MERC, FAM, toldo, livro, espada, tiras, folhagem, janela, porta, lanterna, barril, caixote, chamine, floreira, viga, copia, mat: { PEDRA, BASE, CANTO, DEGRAU, FERRO, LATAO, VITRAL, ESCURO, CHAMA, TABUA, TABUAD, PAU, PAUC, LENHA, VIME, BARRO, VERDE, FLOR, MURO, ARDOSIA, TERRACOTA, ESTAND } };
})();
