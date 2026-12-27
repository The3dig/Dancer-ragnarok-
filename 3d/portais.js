// =====================================================================
//  🌀 Portais entre os mapas (24/12), refeitos no ateliê. O Rone pediu em 05/12 "maiores, melhores e bem informados" e em 06/12
//  "uma névoa na cor saindo, não esse negócio girando". Agora o arco tem a cara do destino e o véu é uma janela: dá para ver o
//  lugar aonde ele leva (fotos do próprio jogo, scripts/janelas_portais.js). Cada portal são quatro desenhos por quadro (eram 40):
//  pedra, véu, névoa com fogo e placa. Criado para o jogo, não está no livro.
//    Portais.arco(pai, x, z, giro, nome, y)   põe um portal (o destino sai do nome)
//  Nas peças a frente é o +z, o chão é y = 0 e a passagem tem 4,6 m por 8,7 m (tudo cresce 1,35 no mapa).
// =====================================================================
'use strict';
const Portais = (() => {
  const { M, B, GEO, afila, rocha, torno, molda, placa, aro, sorteio } = Pintura3D, K = Casas3D, { FERRO, LATAO, ESCURO, PAU, ESTAND } = K.mat, PI = Math.PI, T2 = PI * 2, { sin, cos, max, min, abs, sqrt } = Math;
  const cx = GEO.box, cl = GEO.cyl, bl = GEO.sph, bp = new THREE.SphereGeometry(1, 7, 5), pano = c => M(c, { tx: 'pano' }), ped = (c, m) => M(c, Object.assign({ tx: 'pedra' }, m ? { musgo: m } : {}));
  // nome do destino, nível, lugares, cor, tema do arco e cartão-postal da placa
  const DESTINO = [
    [/Praia/, 'Praia de Cômodo', 'Nv 18–34', 'Vila de Cômodo · Farol · Pesca', 0x38d8e8, 'praia', 'praia'],
    [/Valdora/, 'Terras de Valdora', 'Nv 24–40', 'Acampamento · Ruínas', 0xffa040, 'valdora', 'acampamento'],
    [/Floresta/, 'Floresta Morta', 'Nv 40–55', 'Clareira de Lira · Templo da Raiz', 0x6aff9a, 'floresta', 'clareira'],
    [/Vale/, 'Vale dos Mortos', 'Nv 55–72', 'Vigília do Vale · Ponte dos Mortos', 0xb8c4ff, 'vale', 'vigilia'],
    [/Reino/, 'Reino Quebrado', 'Nv 1–22', 'Solmira · Areias Rubras · Cratera', 0xffd050, 'reino', 'solmira'],
  ];
  const corCss = c => '#' + c.toString(16).padStart(6, '0'), TINTA = { reino: [0xd6cab2, 0xc2b59c, 0xb0a288, 0], praia: [0xe6d6b4, 0xd4c09a, 0xbfa984, 0], valdora: [0x5a504a, 0x463d39, 0x6a5e56, 0], floresta: [0x868a74, 0x74785f, 0x969a82, .55], vale: [0xa6a8b4, 0x9092a0, 0xb8bac4, 0] };

  // ---------------- a curva da abertura: reta até 6 m e fecha em ponta aos 8,7 m
  const meia = y => { if (y <= 6) return 2.3; const t = (4.4 - sqrt(max(0, 19.36 - 6.8 * (y - 6)))) / 3.4; return 2.3 * (1 - t * t); };
  const beira = u => { if (u < 6) return [2.3, u, 1, 0]; const t = min(1, (u - 6) / 3.72), x = 2.3 * (1 - t * t), y = 6 + 4.4 * t - 1.7 * t * t, dx = -4.6 * t, dy = 4.4 - 3.4 * t, l = Math.hypot(dx, dy) || 1; return [x, y, dy / l, -dx / l]; };   /* u: comprimento a partir do chão; devolve ponto e para fora */

  const TEMA = {
    reino(o) {
      const FOL = [0x44702f, 0x5c8a38, 0x376026].map(pano), ROSA = [0xe0506a, 0xf4e6d8, 0xc83048].map(pano);
      for (const s of [-1, 1]) for (const z of [-1, 1]) { const alt = s * z > 0 ? 6.4 : 3.8, r = K.folhagem; for (let c = 0; c < 2; c++) o.p(r(70, .20, 11 + s * 3 + z + c * 7, q => { const t = Math.pow(q(), 1.25), u = t * alt, [x, y, nx, ny] = beira(u); return [s * (x + .15 + q() * 1.0 * (1 - t * .5)), y + ny, z * .84, 0, .2, z]; }), FOL[c + (s > 0 ? 1 : 0)]); o.p(r(16, .13, 31 + s + z * 5, q => { const u = q() * alt * .9, [x, y] = beira(u); return [s * (x + .25 + q() * .7), y, z * .95, 0, .3, z]; }), ROSA[(s + z + 2) / 2]); }
      for (const z of [-1, 1]) o.em(0, 9.45, z * .86, z > 0 ? 0 : PI, 1, () => { o.p(cl, LATAO, 0, 0, 0, .50, .12, .50, PI / 2); for (let i = 0; i < 12; i++) { const a = i / 12 * T2, g = i % 2; o.p(new THREE.ConeGeometry(.10, g ? .34 : .52, 4), LATAO, sin(a) * (g ? .66 : .74), cos(a) * (g ? .66 : .74), 0, 1, 1, .5, 0, 0, -a); } });
      for (const s of [-1, 1]) for (const z of [-1, 1]) o.em(s * 3.1, 5.9, z * .80, z > 0 ? 0 : PI, .92, () => K.estandarte(o, ESTAND[0], 1.0, 2.9));
    },
    praia(o) {
      const COR = [0xe8705c, 0xf09a6a, 0xe05a86].map(c => M(c, { tx: 'pele' })), CON = [0xf6e2cc, 0xe8b8a0].map(c => M(c, { tx: 'pele' })), EST = M(0xe88a3a, { tx: 'pele' }), COR2 = pano(0xc8ac74), BOIA = [0xd84a3a, 0xf0ead8, 0x2f8aa0].map(c => M(c)), r = sorteio(6);
      const coral = (x, y, z, k, m, rz = 0) => o.em(x, y, z, r() * 6, k, () => { for (let i = 0; i < 6; i++) { const a = i / 6 * T2 + r(), h = .7 + r() * .7; o.p(afila([[0, 0, 0], [cos(a) * .22, h * .45, sin(a) * .22], [cos(a) * (.3 + r() * .2), h, sin(a) * (.3 + r() * .2)]], .10, .055, 6, 5), m, 0, 0, 0, 1, 1, 1, 0, 0, rz); o.p(bp, m, cos(a) * .36, h, sin(a) * .36, .085, .085, .085); if (i % 2) o.p(afila([[cos(a) * .22, h * .45, sin(a) * .22], [cos(a + .9) * .46, h * .8, sin(a + .9) * .46]], .065, .045, 4, 5), m); } });
      for (const s of [-1, 1]) for (const z of [-1, 1]) { coral(s * 3.75, .35, z * .95, 1.05, COR[(s + z + 2) / 2]); coral(s * 2.75, .45, z * 1.0, .62, COR[(s - z + 2) / 2]); coral(s * 3.5, 7.35, z * .3, .85, COR[(s + z + 2) / 2]); }
      const estrela = Array.from({ length: 10 }, (_, i) => { const a = i / 10 * T2, k = i % 2 ? .16 : .42; return [sin(a) * k, cos(a) * k]; }); for (const [s, y, z, m, g] of [[-1, 3.2, 1, EST, .3], [1, 4.8, 1, COR[2], .8], [1, 2.4, -1, EST, .5], [-1, 5.1, -1, COR[0], .1]]) o.p(placa(estrela, .10, .05, 1), m, s * 2.95, y, z * .84, 1, 1, 1, 0, z > 0 ? 0 : PI, g);
      for (const z of [-1, 1]) { o.em(0, 9.35, z * .86, z > 0 ? 0 : PI, 1, () => { for (let i = 0; i < 9; i++) { const a = (i / 8 - .5) * 2.5; o.p(afila([[0, -.45, .0], [sin(a) * .45, -.45 + cos(a) * .5, .16], [sin(a) * .86, -.45 + cos(a) * .98, .02]], .07, .12, 6, 5), CON[i % 2]); } o.p(bl, CON[0], 0, -.46, .06, .24, .14, .14); });
        const g = []; for (let i = 0; i <= 12; i++) { const t = i / 12, x = -2.95 + t * 5.9; g.push([x, 7.0 - sin(t * PI) * 1.05 + abs(t - .5) * .5, z * 1.02]); } o.p(afila(g, .045, .045, 26, 5), COR2); for (let i = 1; i < 12; i += 2) o.p(bl, BOIA[i % 3], g[i][0], g[i][1] - .16, g[i][2], .17, .17, .17); }
    },
    valdora(o) {
      const BRA = M(0x3a1208, { tx: 'rachado', emissive: 0xff5a14, emissiveIntensity: 1.7 }), TR = [0x5a1414, 0x2c2220].map(pano), ACO = M(0x8a8c92, { tx: 'metal' }), r = sorteio(8);
      for (let i = 0; i < 16; i++) { const u = 1 + i * .55, s = i % 2 ? 1 : -1, [x, y, nx, ny] = beira(u); for (const z of [-1, 1]) if (r() < .62) o.p(rocha(i + 3, 1, .3), BRA, s * (x + nx * (.3 + r() * .5)), y + ny * .5, z * .68, .34, .30, .16); }
      const espada = (x, z, ry, rz) => o.em(x, 0, z, ry, 1.15, () => { o.p(placa([[-.07, 0], [.07, 0], [.06, 1.5], [-.06, 1.5]], .035, .012, 1), ACO, 0, -.1, 0, 1, 1, 1, 0, 0, rz); o.em(0, 0, 0, 0, 1, () => { const X = -sin(rz) * 1.45, Y = cos(rz) * 1.45 - .1; o.p(cx, FERRO, X, Y, 0, .52, .08, .08, 0, 0, rz); o.p(cl, PAU, X - sin(rz) * .2, Y + cos(rz) * .2, 0, .035, .36, .035, 0, 0, rz); o.p(bp, FERRO, X - sin(rz) * .42, Y + cos(rz) * .42, 0, .065, .065, .065); }); });
      for (const [x, z, ry, rz] of [[-3.5, 1.35, .3, .16], [-4.0, 1.5, 1.1, -.24], [3.6, 1.4, -.4, -.14], [3.4, -1.4, .5, .2], [-3.7, -1.45, -.2, -.1], [4.1, -1.35, 1.0, .3]]) espada(x, z, ry, rz);
      for (const s of [-1, 1]) for (const z of [-1, 1]) o.p(molda(new THREE.PlaneGeometry(1.0, 3.2, 7, 12), p => { const t = .5 - p.y / 3.2; p.z = sin(p.x * 7 + t * 5) * .07 * t; if (t > .55) { const k = abs(sin(p.x * 9 + s + z)); p.y += (t - .55) * 2.4 * k; } }), TR[(s * z + 1) / 2], s * 3.05, 4.3, z * .92, 1, 1, 1, 0, z > 0 ? 0 : PI);
      for (const z of [-1, 1]) o.em(0, 9.4, z * .86, z > 0 ? 0 : PI, 1, () => { o.p(cl, FERRO, 0, 0, 0, .72, .10, .72, PI / 2); o.p(aro(.10, 20).rotateX(PI / 2), ACO, 0, 0, .06, .72, .72, .8); for (let i = 0; i < 3; i++) o.p(placa([[-.10, .08], [.10, .08], [0, .62]], .06, .015, 1), BRA, 0, 0, .10, 1, 1, 1, 0, 0, i * T2 / 3); });
      for (let i = 0; i < 9; i++) o.p(rocha(i + 60, 1, .25), i % 3 ? ped(0x3c3532) : BRA, (i % 2 ? 1 : -1) * (2.6 + r() * 2.4), .12, (r() - .5) * 3.6, .3 + r() * .25, .22, .28, 0, i);
    },
    floresta(o) {
      const RA = [0x4a3a2c, 0x5c4936, 0x3a2e24].map(pano), COGU = B(0x9affc0), COGM = M(0x2f7a54, { emissive: 0x1c8a50 }), MUS = [0x4c6a34, 0x6a8a44].map(pano), r = sorteio(14);
      for (const s of [-1, 1]) for (let k = 0; k < 4; k++) { const z0 = (k - 1.5) * .62, P = [[s * (4.3 + r() * 1.0), -.3, z0 * 2.6]]; for (let i = 0; i <= 7; i++) { const u = .8 + i * (1.0 + k * .07), [x, y, nx, ny] = beira(min(u, 9.5)), a = i * .85 + k * 1.7; P.push([s * (x + nx * (.55 + cos(a) * .60)), y + ny * (.55 + cos(a) * .55), sin(a) * .98]); } o.p(afila(P, .34, .07, 46, 7, t => 1 + .16 * sin(t * 38 + k)), RA[k % 3]); }
      for (let i = 0; i < 12; i++) { const s = i % 2 ? 1 : -1, x = s * (2.7 + r() * 2.6), z = (r() - .5) * 3.2; o.p(afila([[x, -.2, z], [x + s * .5, .35 + r() * .4, z + (r() - .5)], [x + s * 1.1, -.15, z + (r() - .5) * 1.8]], .15, .06, 8, 5), RA[i % 3]); }
      for (let i = 0; i < 15; i++) { const s = i % 2 ? 1 : -1, u = .5 + r() * 7.5, [x, y] = beira(u), z = r() < .5 ? -1 : 1, k = .16 + r() * .14; o.em(s * (x + .35 + r() * .6), y, z * .92, 0, 1, () => { o.p(cl, COGU, 0, 0, z * .08, .035, .16, .035, z * 1.1); o.p(new THREE.SphereGeometry(1, 9, 5, 0, T2, 0, PI / 2), i % 3 ? COGU : COGM, 0, .06, z * .15, k, k * .7, k, z * .7); }); }
      for (let i = 0; i < 10; i++) { const x = -2.0 + i * .44, y = 8.6 - abs(x) * .55, L = .7 + r() * 1.3; o.p(afila([[x, y, .5 - (i % 2)], [x + .05, y - L * .5, .52 - (i % 2)], [x - .04, y - L, .5 - (i % 2)]], .035, .015, 6, 4), RA[1]); o.p(K.folhagem(6, .13, 40 + i, q => [x + (q() - .5) * .16, y - q() * L, .5 - (i % 2) + (q() - .5) * .2, 0, -.3, 1]), MUS[i % 2]); }
      for (const s of [-1, 1]) o.p(rocha(30, 2, .16), MUS[0], s * 3.4, 7.7, 0, .85, .34, .78); o.p(bl, B(0xb8ffd0), 0, 9.35, .92, .24, .30, .10); o.p(bl, B(0xb8ffd0), 0, 9.35, -.92, .24, .30, .10);
    },
    vale(o) {
      const OS = M(0xe2dcc8, { tx: 'pedra' }), OSE = M(0xb8b09a, { tx: 'pedra' }), VELA = M(0xf0e8d0), FOGO = B(0xffd890), r = sorteio(19);
      const caveira = (x, y, z, k, ry) => o.em(x, y, z, ry, k, () => { o.p(bl, OS, 0, .24, 0, .24, .24, .27); o.p(cx, OS, 0, .07, .12, .24, .16, .20); for (const s of [-1, 1]) { o.p(bp, ESCURO, s * .095, .24, .22, .07, .075, .05); o.p(bp, OSE, s * .19, .16, .12, .07, .05, .09); } o.p(new THREE.ConeGeometry(.035, .08, 3), ESCURO, 0, .14, .25); for (let i = -2; i <= 2; i++) o.p(cx, ESCURO, i * .045, .02, .225, .008, .07, .01); });
      for (const s of [-1, 1]) for (const z of [-1, 1]) { for (const [dx, y, dz, k] of [[0, .3, 0, 1], [.46, .3, .1, .9], [-.42, .3, .12, .86], [.2, .68, .02, .84], [-.2, .66, .08, .8], [.02, 1.0, .02, .74]]) caveira(s * 3.5 + dx, y, z * (1.05 + dz), k, (z > 0 ? 0 : PI) + (r() - .5) * .8); for (let i = 0; i < 4; i++) { const x = s * (2.62 + i * .13), h = .28 + (i % 3) * .14; o.p(cl, VELA, x, .3 + h / 2, z * (1.12 + (i % 2) * .16), .05, h, .05); o.p(GEO.cone, FOGO, x, .37 + h, z * (1.12 + (i % 2) * .16), .035, .14, .035); } }
      /* costelas que abraçam o arco */ for (const s of [-1, 1]) for (let k = 0; k < 5; k++) { const y = 2.0 + k * 1.25; o.p(afila([[s * 4.0, y - .7, 0], [s * (4.75 - k * .12), y + .2, .55], [s * 3.9, y + 1.0, 1.08], [s * (2.75 - max(0, k - 2) * .3), y + 1.2, 1.12]], .14, .05, 14, 6), k % 2 ? OSE : OS); o.p(afila([[s * 4.0, y - .7, 0], [s * (4.75 - k * .12), y + .2, -.55], [s * 3.9, y + 1.0, -1.08], [s * (2.75 - max(0, k - 2) * .3), y + 1.2, -1.12]], .14, .05, 14, 6), k % 2 ? OS : OSE); }
      for (let k = 0; k < 8; k++) for (const s of [-1, 1]) o.p(rocha(k + 5, 1, .12), OS, s * 4.05, .9 + k * .85, 0, .27, .30, .27); for (const z of [-1, 1]) caveira(0, 9.0, z * .80, 2.5, z > 0 ? 0 : PI);
      for (const s of [-1, 1]) { for (let i = 0; i < 9; i++) o.p(new THREE.TorusGeometry(.085, .024, 4, 8), FERRO, s * 1.65, 7.4 - i * .14, 0, .75, 1, 1, 0, i % 2 * PI / 2); o.em(s * 1.65, 6.2, 0, 0, 2.0, () => K.lanterna(o)); }
      for (const s of [-1, 1]) o.em(s * 3.5, 7.55, 0, -s * .5, 1.2, () => { const CO = pano(0x1c1c26); o.p(bl, CO, 0, .30, 0, .17, .20, .30, -.35); o.p(bl, CO, 0, .56, .18, .125, .125, .14); o.p(new THREE.ConeGeometry(.045, .24, 5), ESCURO, 0, .54, .40, 1, 1, 1, PI / 2); o.p(placa([[-.10, 0], [.10, 0], [.15, -.42], [-.15, -.42]], .03, .006, 1), CO, 0, .26, -.28, 1, 1, 1, .8); for (const e of [-1, 1]) { o.p(placa([[0, .1], [.08, -.04], [.02, -.44], [-.06, -.1]], .03, .006, 1), CO, e * .16, .40, -.04, 1, 1, 1, .5, e * 1.3); o.p(bp, FOGO, e * .07, .59, .27, .02, .02, .02); o.p(cl, FERRO, e * .06, .06, .02, .015, .14, .015); } });
    },
  };
  const PECA = {
    /* o arco de pedra: aduelas na abertura, moldura por fora, colunas com base e capitel, degraus e as pias de fogo */
    arco(o, tema = 'reino') {
      const T = TINTA[tema] || TINTA.reino, S = [ped(T[0], T[3]), ped(T[1], T[3]), ped(T[2], T[3])], BL = M(T[1], { tx: 'bloco' }), r = sorteio(tema.length * 7 + 3), total = 9.72;
      /* degraus dos dois lados */ for (const [w, h, d] of [[11.6, .16, 5.0], [10.6, .30, 4.0]]) o.p(new THREE.CylinderGeometry(1, 1.02, h, 24), h > .2 ? S[0] : S[2], 0, h / 2 - .06, 0, w / 2, 1, d / 2);
      for (const s of [-1, 1]) {
        /* pilar de blocos */ for (let i = 0; i < 8; i++) { const y = .42 + i * .80, b = i % 2 ? .06 : 0; o.p(cx, S[(i + (s > 0)) % 3], s * (2.98 + (r() - .5) * .05), y, 0, 1.34 + b, .77, 1.44 + b, 0, (r() - .5) * .02); } o.p(cx, S[2], s * 3.0, .30, 0, 1.75, .52, 1.9); o.p(cx, S[0], s * 3.0, .62, 0, 1.6, .14, 1.74); o.p(cx, S[2], s * 3.02, 6.86, 0, 1.72, .24, 1.80); o.p(cx, S[0], s * 3.02, 7.08, 0, 1.92, .22, 2.0);
        /* colunetas na quina da passagem */ for (const z of [-1, 1]) { o.p(cl, S[0], s * 2.42, 3.3, z * .74, .17, 5.4, .17); o.p(torno([[0, 0], [.30, 0], [.30, .14], [.20, .24], [.25, .32], [.18, .42], [0, .42]], 10), S[2], s * 2.42, .40, z * .74); o.p(torno([[0, 0], [.18, 0], [.21, .10], [.32, .36], [.32, .48], [0, .48]], 8), S[2], s * 2.42, 5.85, z * .74); o.p(aro(.12, 10), LATAO, s * 2.42, 3.3, z * .74, .19, .8, .19); }
        /* pia de fogo */ o.em(s * 4.9, 0, 0, 0, 1, () => { o.p(torno([[0, -.2], [.74, -.2], [.74, .18], [.52, .30], [.44, .46], [.40, 1.34], [.50, 1.50], [.42, 1.60], [0, 1.60]], 8), S[1]); o.p(torno([[0, 1.55], [.36, 1.60], [.74, 1.86], [.90, 2.12], [.84, 2.20], [.68, 2.06], [0, 1.96]], 12), S[2]); o.p(aro(.06, 18), LATAO, 0, 2.12, 0, .90, .9, .90); for (let i = 0; i < 5; i++) o.p(rocha(i + 20, 1, .25), ESCURO, sin(i * 1.3) * .36, 2.08, cos(i * 1.3) * .36, .22, .16, .22, i); });
      }
      /* aduelas do arco e a moldura de fora */ const n1 = 9; for (const s of [-1, 1]) for (let i = 0; i < n1; i++) { const u = 6.05 + (i + .5) / n1 * (total - 6.05), [x, y, nx, ny] = beira(u), a = Math.atan2(ny, nx); o.p(cx, S[(i + (s > 0)) % 3], s * (x + nx * .58), y + ny * .58, 0, 1.18 + (i % 2) * .10, .50, 1.34 + (i % 2) * .10, 0, 0, s > 0 ? a : PI - a); o.p(cx, S[(i + 1) % 3], s * (x + nx * 1.30), y + ny * 1.30, 0, .34, .64, 1.66, 0, 0, s > 0 ? a : PI - a); }
      /* pedra do alto e ombros */ o.p(placa([[-.62, 0], [.62, 0], [.92, 1.55], [-.92, 1.55]], 1.72, .05, 1), S[0], 0, 8.52, 0); o.p(cx, S[2], 0, 10.18, 0, 2.1, .22, 1.95); for (const s of [-1, 1]) { o.p(placa([[0, 0], [1.0, 0], [1.0, .34], [.55, .85, 0, 1.5]], 1.3, .03, 3), BL, s * 2.35, 7.18, 0, s, 1, 1); o.p(new THREE.ConeGeometry(.34, 1.1, 6), S[1], s * 1.5, 10.0, 0); }
      o.p(new THREE.OctahedronGeometry(1, 0), S[2], 0, 10.55, 0, .52, .30, .52);
      (TEMA[tema] || (() => { }))(o);
    },
  };

  // ---------------- o véu: janela para o destino, com ondas e névoa na beirada
  const JAN = new Map(), janela = tema => { if (!JAN.has(tema)) { const t = new THREE.TextureLoader().load((window.GAME_BASE || '') + 'arte/ui/janela_' + tema + '.webp'); t.encoding = THREE.sRGBEncoding; JAN.set(tema, t); } return JAN.get(tema); };
  let veuG = null; const geoVeu = () => { if (veuG) return veuG; const P = [], U = [], E = [], I = [], NY = 26, NX = 10; for (let j = 0; j <= NY; j++) { const y = 8.68 * j / NY, w = max(.01, meia(y)); for (let i = 0; i <= NX; i++) { const u = i / NX * 2 - 1; P.push(u * w, y, 0); U.push((u * w + 2.3) / 4.6, y / 8.7); E.push(min((1 - abs(u)) * w, (8.7 - y) * .55, y * .8 + .35) / 1.15); if (i && j) { const b = j * (NX + 1) + i; I.push(b - NX - 2, b - NX - 1, b, b - NX - 2, b, b - 1); } } } veuG = new THREE.BufferGeometry(); veuG.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); veuG.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); veuG.setAttribute('aE', new THREE.Float32BufferAttribute(E, 1)); veuG.setIndex(I); veuG.computeBoundingSphere(); return veuG; };
  function veu(cor, tema) {
    return new THREE.Mesh(geoVeu(), new THREE.ShaderMaterial({ side: THREE.DoubleSide, fog: true, uniforms: Object.assign({}, THREE.UniformsUtils.clone(THREE.UniformsLib.fog), { tJ: { value: null }, tD: { value: DETAIL }, uT: Bosque.VENTO, uNoite: Pintura3D.NOITE, uCor: { value: new THREE.Color(cor) } }),
      vertexShader: 'attribute float aE; varying vec2 vU; varying float vE; varying vec3 vV;\n#include <fog_pars_vertex>\nvoid main(){ vU = uv; vE = aE; vec4 w = modelMatrix * vec4(position, 1.); vec3 d = w.xyz - cameraPosition; vV = vec3(dot(d, normalize(modelMatrix[0].xyz)), d.y, dot(d, normalize(modelMatrix[2].xyz))); vec4 mvPosition = viewMatrix * w; gl_Position = projectionMatrix * mvPosition;\n#include <fog_vertex>\n}',
      fragmentShader: `uniform sampler2D tJ, tD; uniform float uT, uNoite; uniform vec3 uCor; varying vec2 vU; varying float vE; varying vec3 vV;
      #include <fog_pars_fragment>
      void main(){ vec3 d = normalize(vV); float frente = d.z < 0. ? 1. : -1.; vec2 p = vU; if (frente < 0.) p.x = 1. - p.x; vec2 par = vec2(d.x * frente, d.y) / max(.42, abs(d.z)); float e = clamp(vE, 0., 1.);
        float a = texture2D(tD, vU * vec2(.20, .36) + vec2(uT * .009, -uT * .014), 2.5).r, b = texture2D(tD, vU * vec2(.46, .84) - vec2(uT * .013, uT * .022) + a * .16, 2.).r;
        vec2 q = .5 + (p - .5) * .74 + par * vec2(.115, .075) + (vec2(a, b) - .5) * mix(.20, .022, smoothstep(0., .75, e)); vec3 j = texture2D(tJ, clamp(q, .004, .996)).rgb * (.95 - .30 * uNoite);
        float r = length((vU - vec2(.5, .40)) * vec2(1., 1.9)), onda = pow(.5 + .5 * sin(r * 30. - uT * 2.0 + a * 5.), 12.), nev = smoothstep(.66, 1.22, a * .42 + b * .34 + (1. - e) * .86);
        vec3 c = mix(j, uCor * (.24 + .50 * b), nev * .88); c += uCor * (onda * .05 * e + pow(1. - e, 5.) * .30); gl_FragColor = vec4(c, 1.);
        #include <tonemapping_fragment>
        #include <encodings_fragment>
        #include <fog_fragment>
      }` }));
  }

  // ---------------- névoa que sai, fogo das pias, faíscas e a coluna de luz: quadros que olham para a câmera, num desenho só
  function ares(cor, feixe = true, fogos = [[-4.9, 2, 0, 1], [4.9, 2, 0, 1]], topo = 10.6) {
    const nN = TOUCH ? 12 : 20, nF = TOUCH ? 16 : 30, A = [], C = [], r = sorteio(33); for (let i = 0; i < nN; i++) { A.push((r() - .5) * 3.6, .4 + r() * 4.2, i % 2 ? 1 : -1, 0); C.push(1.8, .10 + r() * .08, i / nN, r()); } for (const [x, y, z, k] of fogos) { A.push(x, y, z, 1); C.push(1.5 * k, 2.6 * k, r(), r()); A.push(x, y + .7 * k, z, 4); C.push(3.4 * k, 0, r(), r()); } for (let i = 0; i < nF; i++) { A.push((r() - .5) * 4.2, 0, (r() - .5) * .9, 2); C.push(.16 + r() * .10, .06 + r() * .10, r(), r()); } if (feixe) { A.push(0, topo, 0, 3); C.push(1.9, 34, 0, 0); }
    const q = new THREE.PlaneGeometry(1, 1), g = new THREE.InstancedBufferGeometry(); g.index = q.index; g.setAttribute('position', q.attributes.position); g.setAttribute('uv', q.attributes.uv); g.setAttribute('iA', new THREE.InstancedBufferAttribute(new Float32Array(A), 4)); g.setAttribute('iC', new THREE.InstancedBufferAttribute(new Float32Array(C), 4)); g.instanceCount = A.length / 4; g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 12, 0), 24);
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: Object.assign({}, THREE.UniformsUtils.clone(THREE.UniformsLib.fog), { tD: { value: DETAIL }, uT: Bosque.VENTO, uNoite: Pintura3D.NOITE, uCor: { value: new THREE.Color(cor) } }),
      vertexShader: `attribute vec4 iA, iC; uniform float uT; varying vec2 vU; varying float vK, vA, vS;
      #include <fog_pars_vertex>
      void main(){ vU = uv; vK = iA.w; vS = iC.w; vA = 1.; vec3 dir = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]), cim = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]), p = iA.xyz; vec2 q = position.xy; float k = length(modelMatrix[0].xyz);
        if (iA.w < .5) { float t = fract(uT * iC.y + iC.z); p = vec3(iA.x * (1. + t * .6), iA.y + t * 1.5, iA.z * (.35 + t * 4.6)); q *= iC.x + t * 4.4; float a = iC.w * 6.28 + t * 1.2; q = mat2(cos(a), sin(a), -sin(a), cos(a)) * q; vA = sin(3.14159 * t); }
        else if (iA.w < 1.5) { cim = vec3(0., 1., 0.); q = vec2(q.x * iC.x, (q.y + .5) * iC.y); }
        else if (iA.w < 2.5) { float t = fract(uT * iC.y + iC.z); p = vec3(iA.x * (1. - .25 * t) + sin(uT * 1.7 + iC.w * 20.) * .16, .3 + t * 8., iA.z); q *= iC.x; vA = smoothstep(0., .1, t) * (1. - smoothstep(.7, 1., t)) * (.6 + .4 * sin(uT * 9. + iC.w * 40.)); }
        else if (iA.w < 3.5) { cim = vec3(0., 1., 0.); q = vec2(q.x * iC.x * (1. + q.y), (q.y + .5) * iC.y); }
        else { q *= iC.x * (1. + .06 * sin(uT * 11. + iC.w * 9.)); }
        vec4 w = modelMatrix * vec4(p, 1.); w.xyz += (dir * q.x + cim * q.y) * k; vec4 mvPosition = viewMatrix * w; gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
      fragmentShader: `uniform sampler2D tD; uniform float uT, uNoite; uniform vec3 uCor; varying vec2 vU; varying float vK, vA, vS;
      #include <fog_pars_fragment>
      void main(){ vec2 c = vU - .5; float d = length(c) * 2., a = 0., so = 0.; vec3 cor = uCor;
        if (vK < .5) { float n = texture2D(tD, vU * .16 + vS + uT * .006, 3.).r; a = pow(smoothstep(1., .05, d + (n - .5) * .7), 1.3) * vA * .30; so = a * .92; cor = mix(uCor, vec3(1.), .10) * (.66 - .20 * uNoite); }
        else if (vK < 1.5) { float y = vU.y, n = texture2D(tD, vec2(vU.x * .55 + vS, y * .42 - uT * .75)).r, n2 = texture2D(tD, vec2(vU.x * 1.2 - vS, y * .9 - uT * 1.25)).r, x = abs(c.x) * 2., f = smoothstep(.10, .55, (1. - y) * 1.05 - x * (.72 + y * .8) + (n * .6 + n2 * .4 - .5) * .85) * smoothstep(0., .06, y); a = f; cor = mix(uCor * .9, mix(uCor, vec3(1.), .8), smoothstep(.35, .95, f * (1.15 - y))); a *= .95; }
        else if (vK < 2.5) { a = pow(max(0., 1. - d), 2.) * vA; cor = mix(uCor, vec3(1.), .55) * 1.4; }
        else if (vK < 3.5) { a = pow(max(0., 1. - abs(c.x) * 2.), 1.6) * pow(1. - vU.y, 1.3) * .42; }
        else { a = pow(max(0., 1. - d), 2.2) * (.30 + .35 * uNoite); }
        float ff = vK > 2.5 && vK < 3.5 ? 1. : 1. - smoothstep(fogNear, fogFar, vFogDepth); a *= ff; gl_FragColor = vec4(cor * a, so * ff);
        #include <tonemapping_fragment>
        #include <encodings_fragment>
      }` })); m.renderOrder = 4; return m;
  }

  // ---------------- a placa no alto: tábua escura com moldura de ouro, o cartão-postal do lugar, nome, nível e o que tem lá
  function placaTex(d) {
    const q = TOUCH ? .62 : 1, c = document.createElement('canvas'); c.width = Math.round(1024 * q); c.height = Math.round(316 * q); const x = c.getContext('2d'), cor = corCss(d[4]), t = new THREE.CanvasTexture(c); t.anisotropy = 4; t.encoding = THREE.sRGBEncoding;
    const ouro = (x0, y0, x1, y1) => { const g = x.createLinearGradient(x0, y0, x1, y1); [[0, '#fff0b8'], [.28, '#d9a441'], [.55, '#8a5a1c'], [.78, '#e8bc5a'], [1, '#7a4c14']].forEach(([k, v]) => g.addColorStop(k, v)); return g; };
    const pinta = im => { x.setTransform(q, 0, 0, q, 0, 0); x.clearRect(0, 0, 1024, 316); const corpo = () => { x.beginPath(); x.moveTo(120, 40); x.lineTo(964, 40); x.quadraticCurveTo(972, 74, 1010, 84); x.lineTo(1010, 232); x.quadraticCurveTo(972, 242, 964, 276); x.lineTo(120, 276); x.closePath(); };
      x.shadowColor = 'rgba(0,0,0,.6)'; x.shadowBlur = 18; const f = x.createLinearGradient(0, 40, 0, 276); f.addColorStop(0, '#4a2f1b'); f.addColorStop(.5, '#2e1c10'); f.addColorStop(1, '#1d110a'); x.fillStyle = f; corpo(); x.fill(); x.shadowBlur = 0; x.save(); corpo(); x.clip(); for (let i = 0; i < 46; i++) { x.strokeStyle = `rgba(${i % 2 ? '0,0,0' : '255,190,120'},${.05 + (i * 7 % 5) * .016})`; x.lineWidth = 1 + i % 3; x.beginPath(); const y = 42 + i * 5.2; x.moveTo(100, y); x.bezierCurveTo(400, y + Math.sin(i) * 8, 700, y - Math.cos(i * 2) * 8, 1020, y + Math.sin(i * 3) * 5); x.stroke(); }
      const br = x.createLinearGradient(300, 0, 1010, 0); br.addColorStop(0, cor + '00'); br.addColorStop(1, cor + '3a'); x.fillStyle = br; x.fillRect(100, 40, 924, 236); x.restore(); x.lineWidth = 11; x.strokeStyle = ouro(120, 40, 1010, 276); corpo(); x.stroke(); x.lineWidth = 2; x.strokeStyle = 'rgba(255,226,160,.45)'; x.strokeRect(300, 62, 662, 192);
      for (const [a, b] of [[964, 52], [964, 264]]) { x.fillStyle = ouro(a - 12, b - 12, a + 12, b + 12); x.beginPath(); x.arc(a, b, 11, 0, 7); x.fill(); }
      if (im) x.drawImage(im, 4, 4, 308, 308); else { x.fillStyle = ouro(20, 20, 300, 300); x.beginPath(); x.arc(158, 158, 138, 0, 7); x.fill(); x.fillStyle = cor; x.beginPath(); x.arc(158, 158, 118, 0, 7); x.fill(); }
      x.textAlign = 'left'; x.fillStyle = '#e6cf9a'; x.font = 'bold 27px Georgia, serif'; x.fillText(d[7] || 'PORTAL PARA', 330, 98); let tam = 84; do { x.font = `bold ${tam}px Georgia, serif`; tam -= 3; } while (x.measureText(d[1]).width > 632 && tam > 40); const g = x.createLinearGradient(0, 110, 0, 186); g.addColorStop(0, '#fffaf0'); g.addColorStop(1, '#f2d79a'); x.shadowColor = 'rgba(0,0,0,.85)'; x.shadowBlur = 8; x.shadowOffsetY = 3; x.fillStyle = g; x.fillText(d[1], 328, 174); x.shadowBlur = 0; x.shadowOffsetY = 0;
      let lx = 330; if (d[2]) { x.font = 'bold 34px Georgia, serif'; const w = x.measureText(d[2]).width + 34; x.fillStyle = cor; x.beginPath(); x.roundRect(lx, 198, w, 46, 12); x.fill(); x.fillStyle = '#1a100a'; x.fillText(d[2], lx + 17, 233); lx += w + 18; } let tp = 30; do { x.font = `${tp}px Georgia, serif`; tp -= 2; } while (x.measureText(d[3]).width > 948 - lx && tp > 17); x.fillStyle = '#eadcc2'; x.fillText(d[3], lx, 231); t.needsUpdate = true; };
    pinta(null); if (d[6]) { const im = new Image(); im.onload = () => pinta(im); im.src = (window.GAME_BASE || '') + 'arte/ui/selo_' + d[6] + '.webp'; } return t;
  }

  const LISTA = [], TODOS = [];   /* LISTA: { x, z, d } para quem precisa saber onde ficam os portais */
  function arco(pai, x, z, ry, nome, y) {
    const d = DESTINO.find(e => e[0].test(nome)) || [null, nome, '', '', 0xb070ff, 'reino', null], cor = d[4], tema = d[5], g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; g.scale.setScalar(1.35); pai.add(g);
    g.add(K.peca('portal_' + tema, o => PECA.arco(o, tema), {}, [12, 11, 5])); const v = veu(cor, tema), a = ares(cor); g.add(v, a);
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: placaTex(d), transparent: true, depthWrite: false, fog: false, toneMapped: false })); sp.scale.set(8.4, 2.6, 1); sp.position.y = 12.7; sp.renderOrder = 6; g.add(sp);
    const l = new LuzP(cor, 1.1, 15); l.position.set(0, 3.2, 0); g.add(l);
    g.updateWorldMatrix(true, false); const w = new THREE.Vector3().setFromMatrixPosition(g.matrixWorld); LISTA.push({ x: w.x, z: w.z, d }); TODOS.push({ x: w.x, z: w.z, v, tema });
    for (const s of [-1, 1]) { addOb(x + cos(ry) * 4 * s, z - sin(ry) * 4 * s, 1.3); addOb(x + cos(ry) * 6.6 * s, z - sin(ry) * 6.6 * s, 1.0); }
    return g;
  }
  /* a foto da janela só é baixada quando alguém chega perto */
  let ta = 0; function update(dt) { if ((ta -= dt) > 0) return; ta = .7; for (const p of TODOS) if (!p.v.material.uniforms.tJ.value && Math.hypot(P.x - p.x, P.z - p.z) < 95) p.v.material.uniforms.tJ.value = janela(p.tema); }
  return { arco, update, LISTA, DESTINO, PECA, TEMA, veu, ares, placaTex, corCss, janela, beira };
})();
