// =====================================================================
//  🟣 A região do Cisma: a Cratera e a Cidadela (24/12)
//  Feita em cima do desenho do Rone (kravenox/arte/conceitos/cratera-do-cisma.jpg) e da ficha do lugar:
//  "planície devastada com ruínas de arcos e colunas, cristais roxos flutuando no céu e uma cratera em espiral no
//  centro, que brilha em roxo". A Cidadela não está no livro: aqui ela é a cidade que ficou na beira da rachadura.
//  Este arquivo vem ANTES do game3d.js: tem as contas do chão (cratera e fenda) e as formas. O lugar, a colisão
//  extra e o que se mexe ficam em cisma.js.
// =====================================================================
'use strict';
const Cisma3D = (() => {
  const { M, B, GEO, V, afila, rocha, torno, placa, molda, domo, aro, pano, sorteio } = Pintura3D, PI = Math.PI, T2 = PI * 2;
  const liso = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, TEMPO = { value: 0 };

  // ---------------- a cratera: uma rampa só, que desce em espiral até o olho
  const CR = { x: -20, z: -64, R: 16.6, N: 5, fundo: 6.6, olho: 3.7, deg: 0.24 };
  const torta = th => 0.020 * Math.sin(th * 5 + 1) + 0.015 * Math.sin(th * 11 + 2.2) + 0.010 * Math.sin(th * 23 + 0.4);   /* a beira de cada volta é quebrada */
  function nivel(r, th) {   /* 0 no olho, 1 na beira de fora. th de 0 a 2π */
    const t = th / T2, p = (r - CR.olho) / (CR.R - CR.olho) + torta(th), u = p * CR.N - t, k = Math.floor(u), q = u - k, s = liso(1 - CR.deg, 1, q);
    let L = Math.max(0, Math.min(CR.N, k + s + t)); if (r < CR.olho) L = 0; return (L + (CR.N - L) * liso(1, 1.05, p)) / CR.N;
  }
  function crateraY(x, z) {   /* altura do chão dentro da cratera (0 = o campo em volta) */
    const dx = x - CR.x, dz = z - CR.z, r = Math.hypot(dx, dz); if (r > CR.R + 4) return 0; let th = Math.atan2(dx, dz); if (th < 0) th += T2;
    const lab = Math.exp(-(((r - CR.R - 1.5) / 1.0) ** 2)) * (0.34 + 0.24 * Math.sin(th * 7 + 0.6) + 0.16 * Math.sin(th * 17));
    return -CR.fundo * (1 - nivel(r, th)) + Math.max(0, lab);
  }
  const naCratera = (x, z, m = 0) => Math.hypot(x - CR.x, z - CR.z) < CR.R + m;
  function malhaCratera(J) {
    const pos = [], a = [], ind = [], w = CR.deg, cols = [], QS = [0.02, (1 - w) * 0.5, 1 - w, 1 - w * 0.5, 1];
    for (let j = 0; j <= J; j++) {
      const th = j / J * T2, t = j / J, c = [], tt = torta(th), P = (r, qf, li) => { r = Math.max(0, r); const x = Math.sin(th) * r, z = Math.cos(th) * r; c.push(pos.length / 3); pos.push(x, crateraY(CR.x + x, CR.z + z), z); a.push(qf, li, r, li ? li * CR.N : 0); };
      for (const r of [0, 1.2, 2.3, 3.2]) P(r, 0.4, 0);
      for (let k = -1; k < CR.N; k++) for (const q of QS) { const u = k + q, p = (u + t) / CR.N; if (p < 0.004) { P(CR.olho, 0.5, 0); continue; } const pc = Math.min(1, p), r = CR.olho + (pc - tt) * (CR.R - CR.olho); P(Math.max(CR.olho, r), p > 1 ? 1 : q, Math.min(1, (k + t + (q === 1 ? 1 : 0)) / CR.N)); }
      for (const [r, q] of [[CR.R + 0.72, 1], [CR.R + 1.05, 0.5], [CR.R + 1.6, 0.4], [CR.R + 2.3, 0.4], [CR.R + 3.3, 0.4]]) P(r, q, 1);
      cols.push(c);
    }
    const n = cols[0].length; for (let j = 0; j < J; j++) for (let i = 0; i < n - 1; i++) { const p = cols[j][i], q = cols[j][i + 1], r = cols[j + 1][i], s = cols[j + 1][i + 1]; ind.push(p, q, s, p, s, r); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aC', new THREE.Float32BufferAttribute(a, 4)); g.setIndex(ind); g.computeVertexNormals(); return g;
  }

  // ---------------- a fenda que corta a Cidadela, de ponta a ponta, com três travessias
  const PONTES = [{ z: 0, m: 3.05, l: 4.3 }, { z: -47, m: 1.7, l: 4 }, { z: 45, m: 1.7, l: 4 }];
  const fendaX = z => 157.6 + 1.7 * Math.sin(z * 0.075) + 0.8 * Math.sin(z * 0.21 + 1.3), fendaW = z => 1.9 + 0.7 * Math.sin(z * 0.13 + 0.7) + 0.35 * Math.sin(z * 0.41);
  const fendaD = (x, z) => Math.abs(x - fendaX(z)) - fendaW(z);   /* metros até a beira; negativo = dentro */
  const naPonte = (x, z, f = 0) => PONTES.some(p => Math.abs(z - p.z) < p.m - f && Math.abs(x - fendaX(p.z)) < p.l + 1.6);
  const cai = (x, z, r = 0.45) => x > 150 && x < 166 && fendaD(x, z) < 0.15 + r * 0.5 && !naPonte(x, z, r * 0.6);

  // ---------------- rachaduras: linhas finas que se encaixam nas bordas. r = risco, g = brilho em volta
  let TF = null; function texFenda() {
    if (TF) return TF; const N = 256, rd = sorteio(77), P = Array.from({ length: 34 }, () => [rd() * N, rd() * N]), c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'), im = x.createImageData(N, N);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const ii = i + Math.sin(j * T2 / N * 3) * 5 + Math.sin(j * T2 / N * 9 + 1) * 2.2, jj = j + Math.sin(i * T2 / N * 4 + 2) * 5 + Math.sin(i * T2 / N * 11) * 1.8; let a = 1e9, b = 1e9;
      for (const [px, py] of P) { let dx = Math.abs(ii - px) % N, dy = Math.abs(jj - py) % N; dx = Math.min(dx, N - dx); dy = Math.min(dy, N - dy); const d = Math.sqrt(dx * dx + dy * dy); if (d < a) { b = a; a = d; } else if (d < b) b = d; }
      const d = b - a, o = (j * N + i) * 4; im.data[o] = 255 * Math.max(0, 1 - d / 1.7); im.data[o + 1] = 255 * Math.pow(Math.max(0, 1 - d / 13), 2.2); im.data[o + 2] = 0; im.data[o + 3] = 255; }
    x.putImageData(im, 0, 0); TF = new THREE.CanvasTexture(c); TF.wrapS = TF.wrapT = THREE.RepeatWrapping; TF.anisotropy = 4; return TF;
  }

  // ---------------- formas
  const PED = M(0x655c7a, { tx: 'pedra' }), PEDC = M(0x857b9c, { tx: 'pedra' }), PEDE = M(0x423b56, { tx: 'pedra' }), BLO = M(0x5e566f, { tx: 'bloco' }), BLOE = M(0x474058, { tx: 'bloco' }), FER = M(0x4a4359, { roughness: .5, metalness: .4 }), FERC = M(0x6f6880, { roughness: .45, metalness: .5 }), NEG = M(0x3b3148, { roughness: .4 }), OSSO = M(0xc9b58a, { tx: 'pedra' }), SECO = M(0x64566e, { tx: 'tabua' }), SECOE = M(0x4a3f55, { tx: 'tabua' });
  const LUZ = B(0xa66cff), LUZC = B(0xe2ccff), CRI = M(0x8a5cf0, { emissive: 0x4a1ea8, emissiveIntensity: .9, roughness: .2 }), VINHO = M(0x5a1226, { tx: 'pano' }), OURO = M(0xc8963c, { roughness: .35, metalness: .6 });
  const pd = [1, 2, 3, 4, 5].map(s => rocha(s * 17, 0, .24)), pg = [1, 2, 3].map(s => rocha(s * 29, 1, .2)), bola = new THREE.IcosahedronGeometry(1, 0);
  const prisma = (() => { const g = new THREE.CylinderGeometry(.72, 1, 1, 6, 1), t = new THREE.ConeGeometry(.72, .55, 6); t.translate(0, .775, 0); const P = [], I = []; for (const q of [g, t]) { const b = P.length / 3, a = q.attributes.position; for (let i = 0; i < a.count; i++) P.push(a.getX(i), a.getY(i) + .5, a.getZ(i)); for (const i of q.index.array) I.push(i + b); } const r = new THREE.BufferGeometry(); r.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); r.setIndex(I); r.computeVertexNormals(); return r; })();   /* da base (0) à ponta (1,55) */
  const agu = new THREE.CylinderGeometry(.78, 1, 1, 6, 1); agu.translate(0, .5, 0);
  const bloco = (o, rd, m, x, y, z, w, h, d, k = .06) => o.p(GEO.box, m, x + (rd() - .5) * k, y, z + (rd() - .5) * k, w * (1 + (rd() - .5) * k), h, d * (1 + (rd() - .5) * k), (rd() - .5) * k * .5, (rd() - .5) * k, (rd() - .5) * k * .5);
  const entulho = (o, rd, n, w, d, e = .5) => { for (let i = 0; i < n; i++) o.p(i % 3 ? pd[i % 5] : GEO.box, [PED, PEDE, PEDC, BLO][i % 4], (rd() - .5) * w, .08 + rd() * .12, (rd() - .5) * d, e * (.35 + rd() * .6), e * (.25 + rd() * .45), e * (.35 + rd() * .6), rd() * .7, rd() * 6, rd() * .7); };
  const cacho = (o, x, y, z, k, rd, n = 5) => { for (let i = 0; i < n; i++) { const a = i / n * T2 + rd() * .8, h = (i ? .5 + rd() * .5 : 1.25) * k, e = (i ? .1 + rd() * .05 : .16) * k; o.p(prisma, i % 3 === 1 ? LUZ : CRI, x + (i ? Math.sin(a) * .16 * k : 0), y, z + (i ? Math.cos(a) * .16 * k : 0), e, h, e, i ? Math.cos(a) * .55 : 0, a, i ? -Math.sin(a) * .55 : .06); } };
  const lampada = (o, x, y, z, k = 1) => { o.p(GEO.crystal, LUZC, x, y, z, .55 * k, 1.05 * k, .55 * k); o.p(aro(.09, 10), FERC, x, y + .2 * k, z, .19 * k, .19 * k, .19 * k); o.p(aro(.09, 10), FERC, x, y - .2 * k, z, .19 * k, .19 * k, .19 * k); for (let i = 0; i < 4; i++) { const a = i / 4 * T2; o.p(GEO.box, FERC, x + Math.sin(a) * .19 * k, y, z + Math.cos(a) * .19 * k, .025 * k, .44 * k, .025 * k); } o.p(GEO.cone, FER, x, y + .36 * k, z, .24 * k, .26 * k, .24 * k); };
  /* contorno em ogiva (w de largura, h de altura) */
  const ogiva = (w, h, n = 7) => { const L = [[-w / 2, 0]], b = h - w * .78; for (let i = 0; i <= n; i++) { const t = i / n; L.push([-w / 2 * Math.cos(t * PI / 2) ** .8, b + (h - b) * Math.sin(t * PI / 2)]); } for (let i = n - 1; i >= 0; i--) { const t = i / n; L.push([w / 2 * Math.cos(t * PI / 2) ** .8, b + (h - b) * Math.sin(t * PI / 2)]); } L.push([w / 2, 0]); return L; };
  function recorte(fora, vaos, esp) { const s = new THREE.Shape(fora.map(([x, y]) => new THREE.Vector2(x, y))); for (const v of vaos) s.holes.push(new THREE.Path(v.map(([x, y]) => new THREE.Vector2(x, y)))); const g = new THREE.ExtrudeGeometry(s, { depth: esp, bevelEnabled: false, curveSegments: 2 }); g.translate(0, 0, -esp / 2); return g; }

  const PECA = {
    /* arco em ogiva quebrado: as pedras que caíram ficaram no ar, no lugar delas */
    arco(o, v = 0) {
      const rd = sorteio(5 + v), a = 2.9, y0 = 3.5, ro = 4.2, cx = ro - a, f0 = PI, f1 = PI - Math.acos(cx / ro), n = 8, falta = v ? [2, 6] : [3, 7];
      for (const s of [-1, 1]) { bloco(o, rd, PEDE, s * a, .22, 0, 1.75, .46, 1.55); for (let i = 0; i < 4; i++) bloco(o, rd, [PED, PEDC, PED, BLO][i], s * a, .8 + i * .7, 0, 1.22, .69, 1.08, .09); bloco(o, rd, PEDC, s * a, 3.36, 0, 1.6, .3, 1.42); o.p(pd[1], PEDE, s * (a + .9), .15, .5, .5, .35, .5, 0, rd() * 6); o.p(GEO.box, LUZ, s * a, 1.85, .56, .07, .9, .03); o.p(GEO.box, LUZ, s * a, 1.95, .56, .34, .07, .03, 0, 0, s * .5); }
      for (const s of [-1, 1]) for (let i = 0; i < n; i++) {
        const t = (i + .5) / n, f = f0 + (PI - f1 - f0 + PI * 0) * 0 + (f1 - f0) * t, x = (cx + Math.cos(f) * ro) * -s, y = y0 + Math.sin(f) * ro, rz = (f - PI) * -s; if (s > 0 && i >= falta[0] && i < falta[1] - 2) continue;
        const voa = s > 0 && i >= falta[1] - 2 ? 1 : 0; o.p(GEO.box, i % 3 === 1 ? PEDC : i % 3 ? PED : BLO, x + voa * (.25 + rd() * .4), y + voa * (.3 + rd() * .6), voa * (rd() - .5) * .8, .9, .7, 1.02, voa * (rd() - .5) * .8, voa * (rd() - .5) * .8, rz + voa * (rd() - .5) * .7);
      }
      entulho(o, rd, 9, 7, 3.4, .7); cacho(o, a + .2, .3, -.9, 1.1, rd); cacho(o, -a - .7, .1, .7, .8, rd, 4);
    },
    /* coluna: 0 inteira, 1 partida, 2 caída */
    coluna(o, v = 0) {
      const rd = sorteio(31 + v), tb = (x, y, z, r, h, m, rx = 0, rz = 0) => { o.p(GEO.cyl, m, x, y, z, r, h, r, rx, rd() * 6, rz); };
      if (v < 2) { bloco(o, rd, PEDE, 0, .2, 0, 1.6, .4, 1.6); tb(0, .5, 0, .68, .24, PEDC); const n = v ? 2 : 4; for (let i = 0; i < n; i++) { tb((rd() - .5) * .1, 1.18 + i * 1.12, (rd() - .5) * .1, .54 - i * .02, 1.1, i % 2 ? PED : PEDC); o.p(aro(.07, 12), PEDE, 0, .64 + i * 1.12, 0, .55, .5, .55); } if (!v) { tb(0, 5.2, 0, .7, .2, PEDE); bloco(o, rd, PEDC, 0, 5.45, 0, 1.55, .34, 1.55); bloco(o, rd, PED, .5, 5.95, 0, 1.6, .6, 1.2, .2); } else { o.p(pd[2], PED, .05, 3.0, 0, .5, .34, .48, .3, 1, .2); entulho(o, rd, 5, 3.4, 3, .6); } }
      else { for (let i = 0; i < 3; i++) { const x = -1.9 + i * 1.75; tb(x, .5, Math.sin(i * 2) * .3, .52, 1.4, i % 2 ? PED : PEDC, 0, PI / 2 + (rd() - .5) * .2); } bloco(o, rd, PEDC, 3.1, .55, .4, 1.4, .36, 1.4, .3); entulho(o, rd, 6, 5, 2.6, .5); cacho(o, -.2, .3, -.7, .8, rd, 4); }
    },
    /* o que sobrou de uma torre: 0 alta com janela, 1 baixa, 2 porta de pedra */
    monolito(o, v = 0) {
      const rd = sorteio(51 + v);
      if (v === 2) { for (const s of [-1, 1]) for (let i = 0; i < 4; i++) bloco(o, rd, [PED, BLO, PEDC, PED][i], s * 1.55 + (rd() - .5) * .12, .75 + i * 1.12, 0, 1.25 - i * .05, 1.1, 1.3 - i * .06, .12); bloco(o, rd, PEDC, .1, 5.0, 0, 4.7, .8, 1.35, .05); bloco(o, rd, PED, -.7, 5.75, 0, 2.1, .7, 1.1, .2); o.p(GEO.box, LUZ, .1, 5.0, .7, 1.9, .06, .03); entulho(o, rd, 8, 6, 3.4, .7); return; }
      const alta = v === 0, n = alta ? 4 : 2; o.p(pg[0], PEDE, 0, .1, 0, 2.3, .6, 2.1); for (let i = 0; i < n; i++) bloco(o, rd, [BLO, PED, BLOE, PED][i], (rd() - .5) * .2, .9 + i * 1.3, 0, 2.9 - i * .14, 1.32, 2.4 - i * .1, .09);
      const y = .25 + n * 1.3; if (alta) { for (const s of [-1, 1]) for (let i = 0; i < 2 + (s < 0); i++) bloco(o, rd, i % 2 ? PED : PEDC, s * .88, y + .65 + i * 1.05, 0, .72, 1.05, 2.0 - i * .1, .12); o.p(GEO.box, PEDC, -.2, y + 2.55, 0, 1.6, .5, 1.7, 0, .05, .16); o.p(pd[2], PED, -.95, y + 3.9, 0, .5, .8, .8, .2, 1, .1); }
      for (let i = 0; i < 5; i++) o.p(pd[i % 5], [PED, PEDE, BLO][i % 3], (rd() - .5) * 2.4, y + .1 + rd() * .5 * !alta, (rd() - .5) * 1.8, .5 + rd() * .4, .35 + rd() * .7, .5 + rd() * .4, rd(), rd() * 6, rd()); entulho(o, rd, 9, 6, 5, .8); cacho(o, 1.6, .1, 1.0, 1.3, rd, 6);
    },
    /* moita de espinhos secos e árvore morta: usadas em cópias */
    moita(o) { const rd = sorteio(9); for (let i = 0; i < 9; i++) { const a = i / 9 * T2 + rd() * .5, h = .5 + rd() * .7, q = .35 + rd() * .5; o.p(afila([[0, 0, 0], [Math.sin(a) * q * .5, h * .5, Math.cos(a) * q * .5], [Math.sin(a) * q * 1.3, h, Math.cos(a) * q * 1.3]], .055, .008, 3, 4), i % 2 ? SECO : SECOE); if (i % 3 === 0) o.p(afila([[Math.sin(a) * q * .5, h * .5, Math.cos(a) * q * .5], [Math.sin(a + .8) * q, h * .8, Math.cos(a + .8) * q]], .03, .006, 2, 4), SECO); } },
    seca(o) { const rd = sorteio(14), g = (p, d, l, r, n) => { const q = [p[0] + d[0] * l, p[1] + d[1] * l, p[2] + d[2] * l], m = [(p[0] + q[0]) / 2 + (rd() - .5) * l * .3, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2 + (rd() - .5) * l * .3]; o.p(afila([p, m, q], r, r * .55, 4, 5), n % 2 ? SECO : SECOE); if (n) for (let i = 0; i < 2 + (n > 2); i++) { const a = rd() * T2, k = .75 + rd() * .5; g(q, [d[0] * .4 + Math.sin(a) * k * .8, .35 + rd() * .55, d[2] * .4 + Math.cos(a) * k * .8], l * (.55 + rd() * .2), r * .5, n - 1); } }; g([0, -.2, 0], [.12, 1, .06], 2.0, .24, 3); for (let i = 0; i < 4; i++) { const a = i * 1.7; o.p(afila([[0, .3, 0], [Math.sin(a) * .5, .12, Math.cos(a) * .5], [Math.sin(a) * 1.1, -.1, Math.cos(a) * 1.1]], .14, .03, 3, 4), SECOE); } },
    /* pedaço de chão que subiu com o Cisma e nunca desceu */
    ilha(o, v = 0) { const rd = sorteio(71 + v); o.p(molda(rocha(7 + v, 1, .22), p => { if (p.y > .1) p.y = .1 + (p.y - .1) * .25; else p.y *= 1.5 - .5 * Math.hypot(p.x, p.z); }), PEDE, 0, 0, 0, 1.5, 1.2, 1.3); o.p(pd[1], PED, .5, -.5, .4, .7, .8, .6, 1); o.p(pd[3], BLOE, -.6, -.3, -.3, .7, .7, .7, 2); if (v === 0) { o.p(GEO.cyl, PEDC, -.2, .75, 0, .3, 1.1, .3, .06, 0, .05); o.p(GEO.cyl, PEDE, -.2, .22, 0, .42, .2, .42); } for (let i = 0; i < 4; i++) { const a = rd() * T2; o.p(prisma, i % 2 ? LUZ : CRI, Math.sin(a) * .5, -.9 - rd() * .3, Math.cos(a) * .5, .13, .7 + rd() * .5, .13, PI + (rd() - .5) * .7, 0, (rd() - .5) * .7); } },
    laje(o) { const a = M(0x3a3348, { tx: 'pedra' }), b = M(0x4a425c, { tx: 'pedra' }); o.p(molda(new THREE.BoxGeometry(1, .3, .62, 2, 1, 1), p => { p.x += Math.sin(p.z * 9 + p.y * 5) * .07; p.z += Math.sin(p.x * 7) * .06; }), a); o.p(pd[2], b, .34, .02, -.1, .3, .17, .3); },
    /* agulhas de basalto: a serra de pedra em volta da cidade */
    agulha(o, v = 0) { const rd = sorteio(91 + v), n = 5 + v * 2, H = [6, 9, 13][v]; for (let i = 0; i < n; i++) { const a = i / n * T2 + rd() * .7, d = i ? .9 + rd() * 1.1 : 0, h = (i ? .35 + rd() * .5 : 1) * H, r = (i ? .5 + rd() * .4 : .95) * (1 + v * .15); o.p(agu, [PEDE, PED, BLOE][i % 3], Math.sin(a) * d, -.4, Math.cos(a) * d, r, h, r, Math.cos(a) * d * .07, rd() * 2, -Math.sin(a) * d * .07); if (h > 3) o.p(agu, [PEDE, PED, BLOE][i % 3], Math.sin(a) * d * (1 + h * .035), h * .985 - .4, Math.cos(a) * d * (1 + h * .035), r * .74, h * .16, r * .74, Math.cos(a) * d * .1, rd() * 2, -Math.sin(a) * d * .1 + .12); } entulho(o, rd, 6, 5, 5, .9); if (v !== 1) cacho(o, 1.5, .1, 1.2, 1.7, rd, 6); },

    /* a ponte da entrada: arco de pedra sobre a fenda, com lampiões de cristal */
    ponte(o, L = 9.6, W = 6.2) {
      const rd = sorteio(120), n = 8; for (let i = 0; i < n; i++) for (let k = 0; k < 4; k++) bloco(o, rd, [PED, PEDC, BLO, PED, PEDE][(i * 3 + k * 2) % 5], -L / 2 + (i + .5) * L / n, .0, -W / 2 + (k + .5) * W / 4 + (i % 2 ? .12 : -.12), L / n - .05, .24, W / 4 - .05, .015);
      const lado = recorte([[-L / 2, .02], [-L / 2, -2.6], [-L / 2 + .9, -2.6], ...Array.from({ length: 9 }, (_, i) => { const t = i / 8 * PI; return [-Math.cos(t) * (L / 2 - 1), -2.4 + Math.sin(t) * 1.9]; }), [L / 2 - .9, -2.6], [L / 2, -2.6], [L / 2, .02]], [], .5);
      for (const s of [-1, 1]) { o.p(lado, BLO, 0, 0, s * (W / 2 - .1)); for (let i = 0; i < 9; i++) if (!(s > 0 && i === 5)) bloco(o, rd, i % 2 ? PED : BLO, -L / 2 + .6 + i * (L - 1.2) / 8, .48, s * (W / 2 + .08), (L - 1.2) / 8 - .04, .76, .42, .03); o.p(GEO.box, PEDC, -.6, .92, s * (W / 2 + .08), L - 2.2, .14, .56, 0, 0, .004); for (const e of [-1, 1]) { bloco(o, rd, PEDE, e * (L / 2 - .15), .8, s * (W / 2 + .1), .86, 1.6, .86, .03); bloco(o, rd, PEDC, e * (L / 2 - .15), 1.68, s * (W / 2 + .1), 1.05, .2, 1.05, .03); lampada(o, e * (L / 2 - .15), 2.3, s * (W / 2 + .1), 1.5); } }
      for (const s of [-1, 1]) for (let i = 0; i < 4; i++) o.p(prisma, i % 2 ? CRI : LUZ, -2.4 + i * 1.5, -.75 - Math.abs(i - 1.5) * .1, s * (W / 2 - .2), .1, .5 + rd() * .5, .1, PI + .2, 0, (rd() - .5) * .4);
    },
    /* travessia bruta: pedras presas umas nas outras */
    travessia(o, L = 8) { const rd = sorteio(131); for (let i = 0; i < 6; i++) { const x = -L / 2 + (i + .5) * L / 6; o.p(molda(rocha(40 + i, 1, .16), p => { if (p.y > .2) p.y = .2 + (p.y - .2) * .12; }), [PED, PEDE, BLOE][i % 3], x, -.24, (rd() - .5) * .3, .98, 1.1 - Math.abs(i - 2.5) * -.12, 1.95, 0, rd() * .3); } for (let i = 0; i < 5; i++) o.p(prisma, i % 2 ? CRI : LUZ, -2.6 + i * 1.3, -1, (rd() - .5) * 1.6, .13, .7 + rd() * .7, .13, PI + (rd() - .5) * .5, 0, (rd() - .5) * .5); for (const s of [-1, 1]) cacho(o, s * (L / 2 - .1), -.05, 1.7 * s, 1.1, rd, 5); },
    /* o portão: duas torres com coroa de espinhos e a passagem em ogiva */
    portao(o) {
      const rd = sorteio(140), T = torno([[2.55, -.3], [2.5, .5], [2.2, .9], [2.05, 4.4], [1.98, 7.2], [2.3, 7.7], [2.42, 7.9], [2.42, 8.35], [0, 8.35]], 14), esp = afila([[0, 0, 0], [.16, .95, 0], [-.12, 1.9, 0]], .24, .015, 5, 5);
      for (const s of [-1, 1]) o.em(0, 0, s * 5.15, 0, 1, () => {
        o.p(T, BLO); o.p(aro(.07, 14), PEDC, 0, 4.4, 0, 2.08, 1.6, 2.08); o.p(aro(.09, 14), PEDC, 0, .9, 0, 2.24, 1.6, 2.24);
        for (let i = 0; i < 9; i++) { const a = i / 9 * T2; o.p(GEO.box, i % 2 ? PED : BLO, Math.sin(a) * 2.2, 8.7, Math.cos(a) * 2.2, .85, .85, .42, 0, a); o.p(esp, NEG, Math.sin(a + .35) * 2.25, 8.3, Math.cos(a + .35) * 2.25, 1, 1.25, 1, 0, a + .35 - PI / 2); }
        for (const [a, y] of [[-PI / 2, 3.1], [-PI / 2 + .9, 5.6], [-PI / 2 - .9, 5.6], [PI / 2, 5.2], [s > 0 ? 0 : PI, 3.4]]) { o.p(GEO.box, PEDE, Math.sin(a) * 2.03, y, Math.cos(a) * 2.03, .62, 1.5, .24, 0, a); o.p(GEO.box, LUZ, Math.sin(a) * 2.13, y, Math.cos(a) * 2.13, .17, 1.1, .1, 0, a); }
        for (let i = 0; i < 5; i++) { const a = i * 1.3 + (s > 0 ? 0 : 2); o.p(pd[i], PEDE, Math.sin(a) * 2.5, .1, Math.cos(a) * 2.5, .55, .5, .5, 0, a); }
      });
      const par = recorte([[-3.7, 0], [-3.7, 7.1], [3.7, 7.1], [3.7, 0], [2.5, 0], ...ogiva(4.9, 5.7).reverse().slice(1, -1), [-2.5, 0]], [], 1.7); o.p(par, BLO, 0, 0, 0, 1, 1, 1, 0, PI / 2);
      const mol = recorte([...ogiva(5.7, 6.2)], [ogiva(4.9, 5.7)], .22); for (const s of [-1, 1]) o.p(mol, PEDC, s * .9, 0, 0, 1, 1, 1, 0, PI / 2);
      o.p(GEO.box, PEDC, 0, 7.15, 0, 2.1, .22, 7.3); for (let i = 0; i < 5; i++) for (const s of [-1, 1]) o.p(GEO.box, i % 2 ? PED : BLO, s * .82, 7.62, -2.7 + i * 1.35, .4, .8, .8);
      for (let i = 0; i < 7; i++) o.p(GEO.cyl, FER, 0, 5.0, -2.1 + i * .7, .05, 1.6, .05); for (const y of [4.75, 5.3]) o.p(GEO.box, FER, 0, y, 0, .07, .1, 4.4); for (let i = 0; i < 7; i++) o.p(GEO.cone, FER, 0, 4.05, -2.1 + i * .7, .08, .34, .08, PI);
      for (const s of [-1, 1]) { /* o emblema: os dois espinhos e a luz partida no meio */ o.em(s * 1.02, 6.45, 0, s > 0 ? PI / 2 : -PI / 2, 1, () => { o.p(GEO.cyl, NEG, 0, 0, 0, .78, .1, .78, PI / 2); o.p(aro(.09, 18), OURO, 0, 0, .05, .78, .78, .78, PI / 2); for (const e of [-1, 1]) o.p(afila([[e * .42, -.45, .1], [e * .5, .02, .12], [e * .07, .5, .1]], .1, .01, 5, 5), e > 0 ? OSSO : FERC); o.p(GEO.crystal, LUZC, 0, .02, .12, .5, 1.1, .35); }); }
      for (const s of [-1, 1]) for (const e of [-1, 1]) { const x = e * 2.32, z = s * 5.15; o.p(GEO.box, FER, x, 6.55, z, .1, .1, 1.5); o.p(pano(1.25, 2.9, .06, .12, 3, 5 + s + e * 2), VINHO, x + e * .06, 6.5, z, 1, 1, 1, 0, e * PI / 2); o.p(GEO.crystal, LUZ, x + e * .16, 5.4, z, .55, 1.1, .2, 0, e * PI / 2); }
    },
    /* muralha de 7 m: 0 inteira, 1 rasgada, 2 no chão */
    muro(o, v = 0) {
      const rd = sorteio(150 + v), L = 7, H = 3.5;
      if (v === 0) { o.p(GEO.box, BLO, 0, H / 2, 0, L + .1, H, 1.05); o.p(GEO.box, PEDC, 0, H + .06, 0, L + .1, .18, 1.35); for (let i = 0; i < 5; i++) o.p(GEO.box, i % 2 ? PED : BLO, -L / 2 + .7 + i * 1.4, H + .5, .35, .8, .74, .4); o.p(GEO.box, PEDE, 0, .3, 0, L + .1, .6, 1.35); }
      else { const topo = v === 1 ? [H, H, H * .98, H * .62, H * .3, H * .42, H * .8, H] : [H * .55, H * .3, H * .16, H * .2, H * .12, H * .3, H * .22, H * .5], f = [[-L / 2 - .05, 0], [L / 2 + .05, 0]]; for (let i = 7; i >= 0; i--) { const x = -L / 2 + i / 7 * L; f.push([x + (i === 7 ? .05 : i ? .25 : -.05), topo[i]]); if (i && i < 7) f.push([x - .22, topo[i] + (rd() - .4) * .5]); } o.p(recorte(f, [], 1.0), BLO); o.p(GEO.box, PEDE, 0, .25, 0, L + .1, .5, 1.3); entulho(o, rd, v === 1 ? 9 : 16, 5.5, 3.6, .85); if (v === 2) cacho(o, .4, .2, .7, 1.4, rd, 6); }
    },
    lampiao(o) { o.p(torno([[.3, 0], [.3, .14], [.18, .26], [.1, .5], [.065, .7], [.06, 2.5], [.1, 2.56], [.1, 2.68], [.05, 2.75]], 8), FER); o.p(afila([[0, 2.7, 0], [.05, 3.15, 0], [.42, 3.35, 0], [.68, 3.12, 0]], .05, .025, 7, 5), FER); o.p(afila([[0, 2.9, 0], [-.22, 3.15, 0], [-.18, 3.55, 0]], .04, .008, 5, 5), FER); lampada(o, .68, 2.62, 0, 1.15); },
    /* na praça: os dois irmãos em pedra. Um escuro, um claro, e a luz que não deixou os dois se tocarem */
    monumento(o) { const rd = sorteio(160); for (const [r, y, m] of [[2.7, .14, PEDE], [2.15, .42, PED], [1.6, .72, PEDC]]) o.p(new THREE.CylinderGeometry(1, 1.03, 1, 8), m, 0, y, 0, r, .3, r, 0, PI / 8); for (const s of [-1, 1]) { const m = s < 0 ? NEG : OSSO; o.p(afila([[s * .75, .7, 0], [s * 1.65, 2.5, 0], [s * 1.55, 4.7, 0], [s * .3, 7.1, 0]], .56, .03, 12, 7, t => 1 + .1 * Math.sin(t * 26)), m); for (let i = 0; i < 4; i++) { const t = .22 + i * .17, y = .7 + t * 6.2, x = s * (.75 + Math.sin(t * PI) * .95); o.p(afila([[x, y, 0], [x + s * .4, y + .3, (i % 2 ? .22 : -.22)], [x + s * .55, y + .85, (i % 2 ? .3 : -.3)]], .15 - i * .02, .01, 4, 5), m); } } for (let i = 0; i < 8; i++) { const a = i / 8 * T2 + PI / 8; o.p(GEO.box, LUZ, Math.sin(a) * 1.62, .72, Math.cos(a) * 1.62, .5, .08, .04, 0, a); } entulho(o, rd, 4, 4.6, 4.6, .35); },
    /* braseiro de cristal, para os cantos da praça */
    pira(o) { o.p(torno([[.62, 0], [.62, .16], [.4, .3], [.26, .55], [.24, 1.0], [.42, 1.18], [.72, 1.32], [.76, 1.55], [.6, 1.56], [.5, 1.4], [0, 1.36]], 10), PEDE); const rd = sorteio(3); cacho(o, 0, 1.36, 0, .95, rd, 6); o.p(aro(.1, 12), FERC, 0, 1.52, 0, .76, .8, .76); },
  };
  const peca = (nome, v = 0, lim) => Casas3D.peca('ci_' + nome + v, o => PECA[nome](o, v || undefined), { luz: .22 }, lim);
  const forma = (nome, ...r) => { const o = Pintura3D.obra(); PECA[nome](o, ...r); return o.fim(.4, { luz: .22, fiel: true }).geometry; };
  /* cristal que flutua: duas pontas, faces irregulares */
  const cristal = () => { const g = new THREE.OctahedronGeometry(1, 0).toNonIndexed(), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); p.setXYZ(i, x * (x > 0 ? .24 : .2) + y * .05, y * (y > 0 ? 1.15 : .8), z * (z > 0 ? .26 : .19)); } g.computeVertexNormals(); return g; };
  return { CR, TEMPO, liso, crateraY, naCratera, malhaCratera, nivel, PONTES, fendaX, fendaW, fendaD, naPonte, cai, texFenda, PECA, peca, forma, cristal, prisma };
})();
