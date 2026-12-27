// =====================================================================
//  🌲 Peças da Floresta Morta (livro I, cap. 4), 24/12
//  "As árvores eram enormes e sem folhas; cristais escuros cobriam os troncos e as raízes atravessavam o solo como ossos
//  expostos. [...] Nenhum pássaro, nenhum inseto, nenhum animal. A floresta prendia a respiração." E na estrada: "Havia
//  símbolos nas pedras [...] dois espinhos entrelaçados. O símbolo dos irmãos."
//  25/12, o Rone: "as árvores eu gostava como elas eram antes, era a única coisa que eu gostava de verdade do jogo antigo [...] mas pode
//  melhorar elas ainda". Voltou o desenho de antes da reforma (tronco alto e reto de casca marrom, galhos secos, raiz da mesma casca), agora
//  com relevo, galhos que se dividem, raízes que nascem do tronco e seis jeitos: é a espécie 'antiga' do bosque.js, montada aqui (antiga(v)).
//  Aqui ficam também as raízes-costela, os troncos caídos, os marcos e o chão.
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
    /* árvore que tombou: aqui só o oco, os cogumelos e o musgo; a casca, a galhada e as raízes arrancadas são da tombadaCasca() */
    tombada(o, v = 0) {
      const r = sorteio(40 + v), L = 9; o.p(new THREE.CylinderGeometry(.74, .92, L - .7, 10, 1, true), PRETO, 0, .72, 0, 1, 1, 1, 0, 0, PI / 2); for (const s of [-1, 1]) o.p(new THREE.RingGeometry(.02, s < 0 ? .92 : .74, 13), PRETO, s * (L / 2 - 1.1), .72, 0, 1, 1, 1, 0, s * PI / 2);
      for (let i = 0; i < 11; i++) { const x = -3.2 + r() * 6.4, s = r() < .5 ? -1 : 1, a = .35 + r() * .8, R0 = 1.08 - (x + 4.5) / 9 * .2; for (let q = 0; q < 1 + i % 2; q++) o.p(GEO.sph, i % 3 ? CHAPEU : PE, x + q * .16, .72 + Math.sin(a) * R0 - q * .15, s * (Math.cos(a) * R0 + .06), .17 + r() * .12, .045, .15 + r() * .08); } for (let i = 0; i < 6; i++) o.p(pd[i % 3], MUSGO, -3 + r() * 6, .06, (r() < .5 ? -1 : 1) * (1.0 + r() * .5), .5, .16, .4, 0, r() * 6);
    },
    /* cogumelos pálidos, que brilham de leve */
    cogumelo(o) { const r = sorteio(60); for (let i = 0; i < 7; i++) { const a = r() * T2, d = i ? .12 + r() * .34 : 0, h = .14 + r() * .24, x = Math.sin(a) * d, z = Math.cos(a) * d, k = .07 + r() * .08; o.p(GEO.cyl, PE, x, h / 2, z, .022, h, .022, (r() - .5) * .3, 0, (r() - .5) * .3); o.p(new THREE.SphereGeometry(1, 8, 4, 0, T2, 0, PI / 2), CHAPEU, x, h, z, k, k * .75, k); } },
    /* marco da estrada: os dois espinhos entrelaçados, gastos */
    marco(o, v = 0) {
      const r = sorteio(70 + v); o.p(molda(new THREE.BoxGeometry(1.05, 2.2, .5, 3, 4, 2), p => { const t = p.y / 2.2 + .5; p.x *= 1 - t * .22 + (t > .9 ? (r() - .5) * .2 : 0); p.x += Math.sin(p.y * 3 + v) * .05; p.z += Math.sin(p.x * 5 + p.y * 2) * .04; }), v % 2 ? PEDE : PED, 0, .9, 0, 1, 1, 1, .04, 0, (v - 1) * .07); const m = v === 1 ? RUNAE : RUNA; for (const s of [-1, 1]) o.p(afila([[s * .3, .42, .29], [s * -.16, .85, .32], [s * .2, 1.25, .30], [s * -.04, 1.72, .27]], .04, .01, 9, 4), m); o.p(aro(.045, 20), m, 0, 1.06, .27, .4, .4, .4, PI / 2); for (let i = 0; i < 4; i++) o.p(pd[i % 3], i % 2 ? MUSGO : PEDE, (r() - .5) * 1.5, .04, (r() - .5) * 1.1, .32, .2, .3, 0, r() * 6);
    },
    pedrasC(o) { const r = sorteio(80); for (let i = 0; i < 6; i++) { const a = i * 1.1, k = .6 + r() * .9; o.p(GEO.crystal, FUME, Math.sin(a) * .42, .3 * k, Math.cos(a) * .42, .8 * k, 3.0 * k, .8 * k, Math.cos(a) * .4, a, -Math.sin(a) * .4); } o.p(pd[0], PEDE, 0, .06, 0, .7, .3, .6); },
  };
  // ---------------- 🌲 a árvore antiga
  /* junta tubos de casca numa malha só: a fenda da casca corre sempre no comprimento, no tronco, no galho e na raiz */
  function feixe() {
    const P = [], N = [], U = [], C = [], I = [], a3 = new THREE.Vector3(), b3 = new THREE.Vector3();
    /* pts: por onde passa; raio(t); forma(t, a): engorda; achata: altura da raiz; cor(t, y) */
    function tubo(pts, raio, seg, lad, op = {}) {
      const cv = new THREE.CatmullRomCurve3(pts.map(p => V(...p))), L = cv.getLength(), vol = Math.max(1, Math.round(T2 * raio(0) / (op.larg || 1.5))), G = [], b0 = P.length / 3; let n = null, ant = null;
      for (let i = 0; i <= seg; i++) {
        const t = i / seg, c = cv.getPointAt(t), d = cv.getTangentAt(t); if (!n) { n = Math.abs(d.y) > .7 ? V(1, 0, 0) : V(0, 1, 0).cross(d); n.addScaledVector(d, -n.dot(d)).normalize(); } else n.addScaledVector(d, -n.dot(d)).normalize(); const b = V(0, 0, 0).crossVectors(d, n), R0 = raio(t), lin = [];
        for (let j = 0; j <= lad; j++) { const a = j / lad * T2, R = R0 * (op.forma ? op.forma(t, a) : 1), p = V(0, 0, 0).copy(c).addScaledVector(n, Math.cos(a) * R).addScaledVector(b, Math.sin(a) * R * (op.achata || 1)); lin.push(p); P.push(p.x, p.y, p.z); U.push(j / lad * vol, t * L / (op.alt || 2.6) + (op.uv || 0)); const k = op.cor ? op.cor(t, p.y, a) : 1; C.push(k * (op.tom ? op.tom[0] : 1), k * (op.tom ? op.tom[1] : 1), k * (op.tom ? op.tom[2] : 1)); }
        G.push(lin);
      }
      for (let i = 0; i <= seg; i++) for (let j = 0; j <= lad; j++) { const A = G[Math.min(seg, i + 1)][j], B = G[Math.max(0, i - 1)][j], c = G[i][(j + 1) % lad], d = G[i][(j - 1 + lad) % lad]; a3.subVectors(A, B); b3.subVectors(c, d); a3.cross(b3); if (a3.lengthSq() < 1e-12) a3.set(0, 1, 0); a3.normalize(); const m = G[i][j], q = cv.getPointAt(i / seg); if (a3.dot(b3.subVectors(m, q)) < 0) a3.negate(); N.push(a3.x, a3.y, a3.z); }
      const w = lad + 1; for (let i = 0; i < seg; i++) for (let j = 0; j < lad; j++) { const q = b0 + i * w + j; I.push(q, q + w, q + 1, q + 1, q + w, q + w + 1); }
      /* a face certa para fora */ const A = V(P[b0 * 3], P[b0 * 3 + 1], P[b0 * 3 + 2]), i0 = I.length - seg * lad * 6, v = k => V(P[I[i0 + k] * 3], P[I[i0 + k] * 3 + 1], P[I[i0 + k] * 3 + 2]), nn = V(0, 0, 0).crossVectors(v(1).sub(v(0)), v(2).sub(v(0))), n0 = V(N[I[i0] * 3], N[I[i0] * 3 + 1], N[I[i0] * 3 + 2]); if (nn.dot(n0) < 0) for (let k = i0; k < I.length; k += 3) { const x = I[k + 1]; I[k + 1] = I[k + 2]; I[k + 2] = x; }
      return cv;
    }
    const fim = () => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeBoundingBox(); g.computeBoundingSphere(); return g; };
    return { tubo, fim };
  }
  let MATC = null; const matCasca = () => { if (MATC) return MATC; const t = photo('casca.jpg', [1, 1]); MATC = new THREE.MeshLambertMaterial({ map: t, vertexColors: true, color: 0x7c6c62, emissive: 0x050506 });   /* 25/12: mais escura e fria (o mapa é sombrio) */ if (!TOUCH || (typeof QUAL !== 'undefined' && QUAL.level < 1)) { MATC.bumpMap = t; MATC.bumpScale = .045; } MATC.onBeforeCompile = sh => Pintura3D.verHeroi(sh); MATC.customProgramCacheKey = () => 'cascaAntiga' + !!MATC.bumpMap; return MATC; };
  const PERF = [[1.5, 0], [1.1, .8], [.85, 3], [.7, 7], [.5, 11], [.32, 14], [.12, 16]], raioT = y => { for (let i = 1; i < PERF.length; i++) if (y <= PERF[i][1]) { const [r0, y0] = PERF[i - 1], [r1, y1] = PERF[i], k = (y - y0) / (y1 - y0); return r0 + (r1 - r0) * k; } return .1; };   /* o mesmo perfil de antes */
  const VAR_ANT = 6;
  /* { tronco, pontas }: pontas = onde entram os raminhos finos ([lugar, direção, tamanho]) */
  function antiga(v = 0) {
    const r = sorteio(1300 + v * 71), rd = (a, b) => a + r() * (b - a), F = feixe(), P = [], quebrada = v === 4, dupla = v === 2, H = quebrada ? 11.5 : 15.2 + rd(0, 2.2), kx = rd(-.5, .5), kz = rd(-.5, .5), f1 = rd(0, 6), tom = [[1, .95, .90], [.92, .86, .82], [1.05, .97, .88], [.86, .82, .80], [.98, .90, .84], [.90, .88, .84]][v % 6];
    const eixo = y => { const t = y / 16; return [kx * t * 1.6 + Math.sin(t * 5 + f1) * .22 * t, y - .35, kz * t * 1.6 + Math.cos(t * 4.4 + f1) * .22 * t]; };
    /* raízes: de 5 a 7, e o tronco engorda na direção de cada uma */
    const nR = 5 + (v % 3), RZ = []; let ang = rd(0, T2); for (let k = 0; k < nR; k++) { ang += T2 / nR * rd(.75, 1.25); RZ.push([ang, rd(2.4, k % 3 === 0 ? 6.2 : 4.4)]); }
    const lobo = (a, y) => { let m = 0; for (const [q] of RZ) { const d = Math.atan2(Math.sin(a - q), Math.cos(a - q)); m = Math.max(m, Math.exp(-(d * d) / .13)); } return 1 + .34 * m * Math.exp(-y / 1.5) + .07 * Math.sin(a * 3 + y * .35 + f1) + .035 * Math.sin(a * 7 - y * .6); };
    const ys = [0, .35, .8, 1.5, 2.6, 4.2, 6, 8, 10, 12, 13.8, H].filter((y, i, L) => y <= H && (i === 0 || y > L[i - 1])), pt = ys.map(eixo), topo = pt[pt.length - 1];
    const cv = F.tubo(pt, t => { const y = t * H; return Math.max(.05, raioT(quebrada ? y * 1.02 : y * 16 / H) * (quebrada && t > .97 ? .8 : 1)); }, 22, 12, { forma: (t, a) => lobo(a + PI / 2, t * H) * (quebrada && t > .93 ? 1 + .22 * Math.sin(a * 5) : 1), tom, cor: (t, y) => .50 + .50 * Math.min(1, Math.max(0, y + .3) / 2.4) });
    if (quebrada) for (let i = 0; i < 5; i++) { const a = i / 5 * T2 + .4, c = eixo(H - .3), q = raioT(H) * .72, h = rd(.8, 2.1); F.tubo([[c[0] + Math.sin(a) * q, c[1] - .5, c[2] + Math.cos(a) * q], [c[0] + Math.sin(a) * q * 1.02, c[1] + h * .5, c[2] + Math.cos(a) * q * 1.02], [c[0] + Math.sin(a) * q * .8, c[1] + h, c[2] + Math.cos(a) * q * .8]], t => .20 * (1 - t) + .015, 3, 5, { tom, uv: i * .3 }); }
    /* galhos: nas alturas de antes, agora com curva, forquilha e raminhos na ponta */
    const G0 = [[4.6, 1.12, 4.2, .25], [6.6, .92, 6.2, .32], [8.4, .82, 5.8, .29], [10.0, .95, 5.2, .25], [11.6, .66, 4.4, .20], [13.0, .72, 3.8, .16], [14.2, .5, 3.0, .12]], az0 = rd(0, T2);
    const ramifica = (b, d, L, rb, n, uv) => { const k1 = [b[0] + d[0] * L * .34 + rd(-.2, .2), b[1] + d[1] * L * .34 - L * .03, b[2] + d[2] * L * .34 + rd(-.2, .2)], k2 = [b[0] + d[0] * L * .70 + rd(-.3, .3), b[1] + d[1] * L * .70 + L * .05, b[2] + d[2] * L * .70 + rd(-.3, .3)], q = [b[0] + d[0] * L * .98, b[1] + d[1] * L * .98 + L * .15, b[2] + d[2] * L * .98], c = F.tubo([b, k1, k2, q], t => rb * (1 - .78 * Math.pow(t, .8)) + .012, n === 2 ? 7 : n === 1 ? 5 : 3, n === 2 ? 7 : 5, { tom, uv, larg: 1.1, cor: (t, y, a) => .92 + .10 * Math.sin(a) });
      const g = t => { const w = c.getPointAt(t); return [w.x, w.y, w.z]; }, dir = (s, u) => { const x = d[0] * Math.cos(s) - d[2] * Math.sin(s), z = d[0] * Math.sin(s) + d[2] * Math.cos(s), l = Math.hypot(x, u, z) || 1; return [x / l, u / l, z / l]; };
      if (n) { const s = r() < .5 ? -1 : 1; ramifica(g(.42), dir(s * rd(.7, 1.1), d[1] + rd(.05, .5)), L * rd(.42, .56), rb * .52, n - 1, uv + .7); ramifica(g(.70), dir(-s * rd(.55, .95), d[1] + rd(.0, .45)), L * rd(.32, .46), rb * .38, n - 1, uv + 1.3); }
      P.push([q, dir(rd(-.3, .3), d[1] + .35), n === 2 ? 1 : .8]); if (n === 2) P.push([g(.86), dir(rd(.5, .9), d[1] + .5), .7]); };
    G0.forEach(([y, inc, L, rb], i) => { if (y > H - 1.2 || (v === 5 && i === 1) || (v === 3 && i === 0)) return; const a = az0 + i * 2.4 + rd(-.35, .35), c = eixo(y), s = Math.sin(inc + rd(-.08, .08)), rt = raioT(y) * .7; ramifica([c[0] + Math.sin(a) * rt, c[1], c[2] + Math.cos(a) * rt], [Math.sin(a) * s, Math.cos(inc), Math.cos(a) * s], L * rd(.88, 1.12), rb, i < 5 ? 2 : 1, i * .37); });
    if (dupla) { const c = eixo(5.2), a = az0 + 1; F.tubo([[c[0], c[1], c[2]], [c[0] + Math.sin(a) * .9, c[1] + 2.2, c[2] + Math.cos(a) * .9], [c[0] + Math.sin(a) * 1.7, c[1] + 5.4, c[2] + Math.cos(a) * 1.7], [c[0] + Math.sin(a) * 1.9, c[1] + 8.6, c[2] + Math.cos(a) * 1.9]], t => .52 * (1 - .84 * t) + .02, 10, 9, { tom }); for (const [h, q, L] of [[3.4, 1.2, 3.6], [5.6, -1.1, 3.2], [7.2, 2.4, 2.4]]) { const k = h / 8.6, x = c[0] + Math.sin(a) * (1 + k), z = c[2] + Math.cos(a) * (1 + k), b = a + q; ramifica([x, c[1] + h, z], [Math.sin(b) * .82, .55, Math.cos(b) * .82], L, .17, 1, h); } P.push([[c[0] + Math.sin(a) * 1.9, c[1] + 8.5, c[2] + Math.cos(a) * 1.9], [Math.sin(a) * .2, 1, Math.cos(a) * .2], 1]); }
    if (!quebrada) P.push([topo, [0, 1, 0], 1.1], [eixo(H - .8), [.45, .85, .2], .9], [eixo(H - 1.3), [-.4, .85, -.3], .9]);
    /* raízes: nascem no tronco, serpenteiam e entram na terra; as maiores se dividem */
    RZ.forEach(([a0, L], k) => { const w1 = rd(.15, .5), w2 = rd(-3, 3), alto = rd(.75, 1.35), arco = r() < .3 ? rd(.2, .5) : rd(0, .12), r0 = .29 + L * .05, S0 = Math.sin(a0), C0 = Math.cos(a0), y0 = alto * .62, pts = [[S0 * .42, y0 + 2.3, C0 * .42], [S0 * .66, y0 + 1.15, C0 * .66], [S0 * .98, y0 + .32, C0 * .98]]; for (let i = 1; i <= 7; i++) { const t = i / 7, q = 1.0 + t * L, a = a0 + Math.sin(t * 3.4 + w2) * w1 * t; pts.push([Math.sin(a) * q, y0 * Math.pow(1 - t, 2.2) + arco * Math.sin(t * PI) + .10 - t * .60, Math.cos(a) * q]); }   /* desce pelo tronco e só então se espalha: antes parecia um toco cortado */
      const nos = (t, a) => 1 + .20 * Math.max(0, Math.sin(t * 9 + k * 3.1)) * Math.sin(t * 23 + k) + .10 * Math.sin(a * 3 + t * 6); F.tubo(pts, t => r0 * (t < .3 ? .38 + .62 * Math.sin(t / .3 * PI / 2) : 1 - Math.pow((t - .3) / .7, .85)) + .035, 16, 7, { forma: nos, achata: .82, tom, uv: k * .41, larg: 1.2, cor: (t, y) => .56 + .42 * Math.min(1, Math.max(0, y + .15) / .8) });
      if (L > 3) { const i0 = 4 + Math.floor(r() * 2), p0 = pts[i0], s = r() < .5 ? -1 : 1, a2 = a0 + s * rd(.5, .9), L2 = L * rd(.35, .55), q = []; for (let i = 0; i <= 4; i++) { const t = i / 4; q.push([p0[0] + Math.sin(a2) * L2 * t, p0[1] * (1 - t) - t * .36 + .1 * Math.sin(t * PI), p0[2] + Math.cos(a2) * L2 * t]); } F.tubo(q, t => r0 * .50 * (1 - Math.pow(t, .8)) + .03, 7, 6, { forma: nos, achata: .82, tom, uv: k * .3 + .5, larg: 1.2, cor: (t, y) => .56 + .42 * Math.min(1, Math.max(0, y + .15) / .8) }); } });
    return { tronco: F.fim(), pontas: P, mat: matCasca(), pronta: () => { const i = matCasca().map.image; return !!(i && (i.complete === undefined || i.complete) && i.width); } };
  }
  /* a casca da árvore tombada: tronco oco no eixo x, raízes arrancadas numa ponta e o que sobrou dos galhos */
  function tombadaCasca(v = 0) {
    const r = sorteio(640 + v * 31), rd = (a, b) => a + r() * (b - a), F = feixe(), tom = [.98, .91, .84], esc = (t, y) => .58 + .42 * Math.min(1, Math.max(0, y) / 1.1);
    F.tubo([[-4.5, .74, 0], [-1.5, .72, rd(-.12, .12)], [1.6, .74, rd(-.15, .15)], [4.5, .70, rd(-.1, .1)]], t => 1.16 - .26 * t + (t < .1 ? (.1 - t) * 2.2 : 0), 18, 13, { tom, cor: esc, forma: (t, a) => 1 + .06 * Math.sin(a * 5 + 1) + .04 * Math.sin(a * 9 + t * 8) + (t > .94 ? .10 * Math.sin(a * 6) : 0) });
    for (let i = 0; i < 9; i++) { const a = i / 9 * T2 + rd(-.2, .2), L = rd(1.0, 2.3), y = Math.sin(a), z = Math.cos(a); if (y < -.55) continue; F.tubo([[-4.0, .74 + y * .7, z * .7], [-4.8, .76 + y * 1.25, z * 1.25], [-5.1 - rd(0, .4), .78 + y * (1.3 + L * .6), z * (1.3 + L * .6)], [-4.7 - rd(0, .9), .72 + y * (1.3 + L), z * (1.3 + L)]].map(p => [p[0], Math.max(-.1, p[1]), p[2]]), t => .27 * (1 - Math.pow(t, .8)) + .03, 8, 6, { tom, uv: i * .3, forma: (t, b) => 1 + .14 * Math.sin(t * 17 + i) }); }
    for (let i = 0; i < 4; i++) { const x = -1.8 + i * 1.6, s = i % 2 ? 1 : -1, h = rd(1.1, 2.6); F.tubo([[x, 1.3, s * .3], [x + .45, 1.5 + h * .45, s * (.5 + h * .3)], [x + 1.2, 1.5 + h, s * (.6 + h * .5)]], t => .17 * (1 - t * .9) + .012, 6, 5, { tom, uv: i * .4 }); }
    return F.fim();
  }
  /* raiz solta no chão: sobe da terra, faz uma curva baixa e volta (v: 0 a 3) */
  function raizSolta(v) { const r = sorteio(991 + v * 57), rd = (a, b) => a + r() * (b - a), F = feixe(), L = rd(2.2, 4.0), p = []; for (let i = 0; i <= 6; i++) { const t = i / 6; p.push([-L + 2 * L * t, -.12 + rd(.25, .55) * Math.sin(t * PI), rd(-.5, .5)]); } const r0 = rd(.18, .30); F.tubo(p, t => .03 + r0 * Math.pow(Math.sin(t * PI), .7), 16, 7, { forma: (t, a) => 1 + .18 * Math.sin(t * 21 + v) * Math.max(0, Math.sin(t * 8)) + .1 * Math.sin(a * 3 + t * 5), achata: .8, larg: 1.2, tom: [.95, .88, .82], cor: (t, y) => .60 + .4 * Math.min(1, Math.max(0, y) / .35) }); return F.fim(); }

  const forma = (nome, ...r) => { const o = Pintura3D.obra(); PECA[nome](o, ...r); return o.fim(.4, { luz: .2, fiel: true }).geometry; };
  /* folhas mortas pintadas, para espalhar deitadas no chão */
  let TF = null; function folhas() { if (TF) return TF; const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), r = sorteio(90), T = [['#4a3f3a', '#6f615a'], ['#5a4a3c', '#86705a'], ['#3a3538', '#5d5659'], ['#6a4a38', '#94694c']]; for (let i = 0; i < 17; i++) { const [a, b] = T[Math.floor(r() * 4)], x = 16 + r() * 96, y = 16 + r() * 96, L = 15 + r() * 13, w = L * .42; g.save(); g.translate(x, y); g.rotate(r() * 6.28); g.fillStyle = a; g.beginPath(); g.moveTo(-L / 2, 0); g.bezierCurveTo(-L * .2, -w, L * .3, -w * .8, L / 2, 0); g.bezierCurveTo(L * .3, w * .8, -L * .2, w, -L / 2, 0); g.fill(); g.strokeStyle = b; g.lineWidth = 1.3; g.beginPath(); g.moveTo(-L / 2, 0); g.lineTo(L / 2, 0); for (let k = -1; k < 2; k++) { g.moveTo(k * L * .2, 0); g.lineTo(k * L * .2 + L * .14, -w * .5); g.moveTo(k * L * .2, 0); g.lineTo(k * L * .2 + L * .14, w * .5); } g.stroke(); g.restore(); } TF = new THREE.CanvasTexture(c); TF.encoding = THREE.sRGBEncoding; return TF; }
  return { PECA, forma, folhas, antiga, raizSolta, tombadaCasca, matCasca, VAR_ANT };
})();
