// =====================================================================
//  🎩 As esculturas dos chapéus (26/12). O Rone: "alguma chance desses hat lindos quando equipados mudar a aparência".
//  Aqui ficam os 22 que não vieram da oficina de Blender da outra conversa (os dela são .glb, em arte/chapeus/).
//   - Medida: raio 1 = a volta da cabeça na altura da aba; y 0 = a aba; +z = a frente. O tamanho vem de Gorro.CABECA.
//   - Há dois tipos de cabeça: 'gente' (as três meninas e a Mãe) e 'fera' (os dois irmãos, bem mais largos embaixo da aba).
//   - O rosto fica sempre livre: a abertura do elmo é a do herói.
//   - H[id](o, T, X): o = canteiro de obras (Pintura3D.obra), T = medidas da cabeça, X.solto(...) = parte que balança (pluma, véu, lenço).
// =====================================================================
'use strict';
const ChapeusFormas = (() => {
  const { M, V, afila, molda, placa, obra, sorteio } = Pintura3D, PI = Math.PI, S = Math.sin, C = Math.cos, abs = Math.abs, max = Math.max, min = Math.min;
  const liso = (a, b, x) => { const t = max(0, min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const ACO = (c, o) => M(c, { tx: 'metal', metalness: .8, roughness: .35, ...o }), PANO = (c, o) => M(c, { tx: 'pano', ...o }), OSSO = (c, o) => M(c, { tx: 'pele', ...o }), LUZ = c => new THREE.MeshBasicMaterial({ color: c }), JOIA = c => M(c, { tx: 'gelo', emissive: c, emissiveIntensity: .55 });
  /* o material do jogo com aço de verdade: o metal reflete um céu claro e um chão escuro, e quase não tem mancha de pedra */
  const MAT = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }); MAT.customProgramCacheKey = () => 'chapeu'; MAT.onBeforeCompile = sh => { Pintura3D.LITM.onBeforeCompile(sh); sh.fragmentShader = sh.fragmentShader.replace('idM < 1.5 ? 1.15', 'idM < 1.5 ? .42').replace('#include <output_fragment>', `if (idM > .5 && idM < 1.5) { vec3 vA = normalize(vViewPosition), rA = reflect(-vA, normal); float hA = rA.y + (dtM.r - .5) * .16 + rA.x * .10, cA = .10 + 1.25 * smoothstep(-.10, .26, hA) * (1. - .62 * smoothstep(.40, .92, hA)) + .26 * smoothstep(-.28, -.9, hA); vec3 lA = min(vec3(1.25), irradiance * .42 + .16 + reflectedLight.directDiffuse * .35);
      outgoingLight = outgoingLight * .58 + (diffuseColor.rgb * 1.15 + .05) * cA * lA; }\n#include <output_fragment>`); };
  const TIPO = {
    gente: { lado: 1.23, tras: 1.30, frente: 1.0, topo: .80, testa: -.16, abre: .72, desce: 1.30 },
    fera: { lado: 1.44, tras: 1.24, frente: 1.0, topo: .90, testa: .06, abre: 1.04, desce: .98 },
  };

  // ---------------- as peças de que todo elmo é feito
  /* superfície: f(u, v) dá o ponto. As duas pontas de u se encontram atrás da cabeça */
  function malha(nu, nv, f, vira) {
    const pos = [], ind = [], h = nv + 1; for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const p = f(i / nu, j / nv); pos.push(p[0], p[1], p[2]); }
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * h + j, b = a + h; if (vira) ind.push(a, b, a + 1, b, b + 1, a + 1); else ind.push(a, a + 1, b, b, a + 1, b + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(ind); g.computeVertexNormals(); const N = g.attributes.normal, u = V(0, 0, 0), w = V(0, 0, 0);
    for (let j = 0; j <= nv; j++) { const a = j, b = nu * h + j; if (abs(pos[a * 3] - pos[b * 3]) + abs(pos[a * 3 + 1] - pos[b * 3 + 1]) + abs(pos[a * 3 + 2] - pos[b * 3 + 2]) > .001) continue; u.fromBufferAttribute(N, a).add(w.fromBufferAttribute(N, b)).normalize(); N.setXYZ(a, u.x, u.y, u.z); N.setXYZ(b, u.x, u.y, u.z); }
    return g;
  }
  /* a casca: cúpula em cima da aba e, para baixo, os lados do rosto e a nuca */
  function casco(o, T, mat, op = {}) {
    const topo = op.topo || T.topo, testa = op.testa === undefined ? T.testa : op.testa, abre = op.abre || T.abre, desce = T.desce * (op.desce || 1), folga = op.folga === undefined ? .06 : op.folga, bico = op.bico || 0, quina = op.quina || .30, rel = op.rel, puxa = op.puxa, nuca = op.nuca || 1.08, R = 1 + folga;
    const fundo = a => { const q = abs(a); return testa - bico * max(0, 1 - q / .5) + (-desce * (1 + (nuca - 1) * liso(1.5, 2.8, q)) - testa) * liso(abre, abre + quina, q); };
    const em = (a, y, e = 0) => { const c = C(a), q = y < .12 ? liso(-.12, .46, -y) : 0, kr = y > 0 ? Math.sqrt(max(0, 1 - (y / topo) ** 2)) : 1, kx = 1 + (T.lado - 1) * q, kz = 1 + ((c < 0 ? T.tras : T.frente) - 1) * c * c * q; if (rel) e += rel(a, y); const p = [S(a) * kr * (R * kx + e), y + (y > 0 ? e * y / topo : 0), c * kr * (R * kz + e)]; return puxa ? puxa(p, a, y) || p : p; };
    const col = (a, v) => { const f = fundo(a), Ld = 1.35; if (f >= 0) return topo * C(v * Math.acos(min(1, f / topo))); const s = v * (Ld - f); return s < Ld ? topo * C(s / Ld * PI / 2) : -(s - Ld); };
    const sup = (e, nu, nv, vira) => malha(nu, nv, (u, v) => { const a = (u * 2 - 1) * PI; return em(a, col(a, v), e); }, vira);
    o.p(sup(0, op.nu || 48, op.nv || 13, false), mat); o.p(sup(-.07, 30, 8, true), op.dentro || M(0x0c0a10, { puro: true }));
    return { em, fundo, topo, testa, abre, desce, R, T };
  }
  /* friso que acompanha toda a borda de baixo */
  const bordo = (o, q, mat, esp = .05, e = -.01) => { const p = []; for (let i = 0; i <= 60; i++) { const a = (i / 60 * 2 - 1) * PI; p.push(q.em(a, q.fundo(a), e)); } o.p(afila(p, esp, esp, 84, 6), mat); };
  /* linha gravada, paralela à borda */
  const risco = (o, q, mat, sobe = .15, esp = .02) => { const p = []; for (let i = 0; i <= 60; i++) { const a = (i / 60 * 2 - 1) * PI, f = q.fundo(a), k = liso(q.abre, q.abre + .34, abs(a)); p.push(q.em(a + (a > 0 ? 1 : -1) * .16 * k * liso(PI, PI - .5, abs(a)), f + sobe * (1 - .1 * k), .006)); } o.p(afila(p, esp, esp, 80, 5), mat); };
  /* tira em volta da cúpula, numa altura */
  const cinta = (o, q, mat, y, esp = .05, a0 = -PI, a1 = PI, e = .01) => { const p = []; for (let i = 0; i <= 36; i++) p.push(q.em(a0 + (a1 - a0) * i / 36, y, e)); o.p(afila(p, esp, esp, 48, 6), mat); };
  /* a linha do meio, da testa à nuca: s 0 = testa, 1 = nuca. Devolve o ponto e para onde ele aponta */
  function meio(q, s, ate = -.5, ini = q.testa) { const f0 = ini >= 0 ? Math.acos(min(1, ini / q.topo)) : PI / 2 - ini, f1 = PI / 2 - ate, t = f0 - s * (f0 + f1), k = abs(t), y = k < PI / 2 ? q.topo * C(k) : -(k - PI / 2), p = q.em(t >= 0 ? 0 : PI, y), n = V(0, k < PI / 2 ? C(k) + .1 : .05, (t >= 0 ? 1 : -1) * S(min(k, PI / 2))).normalize(); return { p, n }; }
  const crista = (o, q, mat, r0 = .06, r1 = .05, ate = -.5, e = .02) => { const p = []; for (let i = 0; i <= 16; i++) { const m = meio(q, i / 16, ate); p.push([m.p[0], m.p[1] + m.n.y * e, m.p[2] + m.n.z * e]); } o.p(afila(p, r0, r1, 30, 6), mat); };
  const nasal = (o, q, mat, comp = .42, larg = .085) => o.p(placa([[-larg * 1.5, .16], [larg * 1.5, .16], [larg, -comp * .5], [larg * .5, -comp], [-larg * .5, -comp], [-larg, -comp * .5]], .05, .018), mat, 0, q.testa, q.em(0, q.testa)[2] + .015, 1, 1, 1, .05);
  const gema = (o, p, cor, r, ouro, rx = 0, ry = 0) => { if (ouro) o.p(new THREE.TorusGeometry(r * 1.12, r * .28, 6, 14), ouro, p[0], p[1], p[2], 1, 1, 1, rx, ry, 0); o.p(new THREE.OctahedronGeometry(r, 1), typeof cor === 'number' ? JOIA(cor) : cor, p[0], p[1], p[2], 1, 1.15, .7, rx, ry, 0); };
  const chifre = (o, mat, pts, r0, r1 = .012, seg = 14, f) => { for (const s of [-1, 1]) o.p(afila(pts.map(p => [p[0] * s, p[1], p[2]]), r0, r1, seg, 8, f), mat); };
  const rebites = (o, q, mat, y, l, r = .035) => { for (const a of l) o.p(new THREE.SphereGeometry(r, 7, 5), mat, ...q.em(a, y, .02)); };
  const espinho = (o, mat, p, d, c, r = .05) => { const n = V(...d).normalize(); o.p(afila([p, [p[0] + n.x * c * .55, p[1] + n.y * c * .55, p[2] + n.z * c * .55], [p[0] + n.x * c, p[1] + n.y * c, p[2] + n.z * c]], r, .006, 3, 5), mat); };
  /* línguas de fogo: saem da cúpula e vão para trás */
  function chamas(o, q, cor, claro, n = 9, alt = .62, sem = 3) { const rd = sorteio(sem), a = LUZ(cor), b = LUZ(claro); for (let i = 0; i < n; i++) { const s = .16 + i / (n - 1) * .62, m = meio(q, s, -.2), x = (rd() - .5) * 1.1 * (1 - abs(s - .45)), y0 = m.p[1] - x * x * .55, h = alt * (.6 + rd() * .6), w = (rd() - .5) * .3; const P = [[x, y0 - .08, m.p[2]], [x + w * .5, y0 + h * .35, m.p[2] - .08], [x - w * .6, y0 + h * .7, m.p[2] - .22], [x + w, y0 + h, m.p[2] - .42]]; o.p(afila(P, .13, .008, 9, 6, t => 1 + .25 * S(t * 7)), a); if (i % 2) o.p(afila(P.map(p => [p[0], p[1] - .03, p[2] + .06]), .07, .006, 7, 5), b); } }
  /* caveira usada como elmo: a testa dela fica em cima da testa do herói e os dentes de cima descem na abertura. O osso tem relevo: arcada
     saltada e brava, órbita funda, maçã do rosto e a cova da têmpora */
  const gs = (x, l) => Math.exp(-(x * x) / (l * l)), kCav = T => T === TIPO.fera ? 1.10 : 1;
  const ossudo = T => { const y0 = T.testa, k = kCav(T); return (a, y) => { const q = abs(a), arco = y0 + (.50 + .22 * min(1, q / .8)) * k; return .13 * gs(y - arco, .085) * liso(1.02, .55, q) - .13 * gs(q - .42, .20) * gs(y - (y0 + .36 * k), .15) + .085 * gs(y - (y0 + .11 * k), .075) * gs(q - .62, .34) - .11 * gs(q - 1.18, .24) * gs(y - (y0 + .48 * k), .20) + .05 * gs(q, .12) * liso(y0 + .4 * k, y0 + .9 * k, y) - .035 * gs(q, .035) * liso(y0 + .7 * k, y0 + 1.0 * k, y) + .012 * S(a * 17 + y * 13); }; };
  const cranio = (o, T, mat, op = {}) => casco(o, T, mat, { rel: ossudo(T), nu: 64, nv: 21, ...op });
  function caveira(o, q, osso, luz, op = {}) {
    const escuro = M(0x070406, { puro: true }), k = kCav(q.T), y0 = q.testa; for (const s of [-1, 1]) {
      /* órbita em quina, caída para o nariz */ const p = q.em(s * .41, y0 + .35 * k, .035); o.p(placa([[-.215, .10], [-.06, .165], [.15, .085], [.205, -.02], [.10, -.135], [-.09, -.15], [-.20, -.06]].map(v => [v[0] * -s, v[1]]), .05, .012), escuro, p[0], p[1], p[2], k, k, 1, -.10, s * .41, s * -.16);
      if (luz) { const e = q.em(s * .37, y0 + .33 * k, .085); o.p(new THREE.SphereGeometry(.058 * k, 10, 8), luz, e[0], e[1], e[2], 1.25, .75, .5, 0, s * .4, s * -.25); }
      /* rachaduras que saem da órbita */ o.p(afila([q.em(s * .60, y0 + .62 * k, .012), q.em(s * .70, y0 + .74 * k, .012), q.em(s * .62, y0 + .84 * k, .012), q.em(s * .74, min(q.topo * .97, y0 + .95 * k), .012)], .017, .004, 7, 4), escuro); }
    o.p(placa([[0, .16], [.09, -.05], [.035, -.03], [0, .03], [-.035, -.03], [-.09, -.05]], .05, .006), escuro, 0, y0 + .10 * k, q.em(0, y0 + .10 * k)[2] + .02, k, k, 1, -.1);
    const n = op.dentes || 8, rd = sorteio(n * 7); for (let i = 0; i < n; i++) { const a = (i / (n - 1) - .5) * (q.abre * 1.45), p = q.em(a, y0, .02), pr = i === 1 || i === n - 2, c = pr ? 1.75 : .8 + rd() * .45; o.p(molda(new THREE.CylinderGeometry(.064, pr ? .010 : .040, .17 * c, 6), v => { v.z *= .75; }), op.dente || osso, p[0], p[1] - .07 * c, p[2], 1, 1, 1, .06, a, (rd() - .5) * .16); }
    return k;
  }
  const mini = (o, osso, luz, x, y, z, k, rx = 0) => o.em(x, y, z, 0, k, () => { const esc = M(0x070406, { puro: true }); o.p(molda(new THREE.SphereGeometry(1, 20, 15), v => { const a = Math.atan2(v.x, v.z), q = abs(a), f = max(0, C(a)); v.x *= .86; v.z *= 1.08; v.y = v.y * .92 + .12; const r = 1 + .16 * gs(v.y - .22, .16) * f - .22 * gs(q - .42, .20) * gs(v.y + .06, .20) + .12 * gs(q - .6, .3) * gs(v.y + .32, .13) - .12 * gs(q - 1.2, .25) * gs(v.y - .1, .3); v.x *= r; v.z *= r; if (v.y < -.45) { v.x *= .74; v.z *= .92; } }), osso); for (const s of [-1, 1]) { o.p(placa([[-.26, .13], [.05, .20], [.27, .04], [.14, -.20], [-.16, -.17]].map(v => [v[0] * -s, v[1]]), .12, .02), esc, s * .36, -.04, .86, 1, 1, 1, 0, s * .36, s * -.16); if (luz) o.p(new THREE.SphereGeometry(.09, 8, 6), luz, s * .34, -.05, .97); } o.p(new THREE.ConeGeometry(.12, .26, 4), esc, 0, -.38, .92, 1, 1, .5); for (let i = -2; i <= 2; i++) o.p(molda(new THREE.CylinderGeometry(.09, .06, .34, 6), v => { v.z *= .7; }), osso, i * .17, -.90, .74 - abs(i) * .07); }, rx);
  /* o pano do capuz abre em cima dos ombros, sem emenda */
  const ombros = (T, p, a, y, sai, dobra = 9) => { const k = liso(.62 * T.desce, 1.5 * T.desce, -y); if (k > 0) { const m = 1 + sai * k + .05 * k * S(a * dobra); p[0] *= m; p[2] *= m; } };
  const folha = (o, mat, p, ry, rz, k) => o.p(placa([[0, 0], [.10, .10, .05, .30], [-.07, .16, 0, 0]], .012, .004, 5), mat, p[0], p[1], p[2], k, k, k, -.4, ry, rz);
  const coral = (o, mat, p, d, c, r) => { const e = [p[0] + d[0] * c, p[1] + d[1] * c, p[2] + d[2] * c], m = [p[0] + d[0] * c * .5 + .05, p[1] + d[1] * c * .5, p[2] + d[2] * c * .5]; o.p(afila([p, m, e], r, r * .55, 7, 6), mat); for (const [t, sx, sy] of [[.42, .7, .7], [.62, -.75, .6], [.8, .55, .8]]) { const b = [p[0] + d[0] * c * t, p[1] + d[1] * c * t, p[2] + d[2] * c * t], l = c * (.62 - t * .35); o.p(afila([b, [b[0] + sx * l * .5, b[1] + sy * l * .4, b[2]], [b[0] + sx * l * .75, b[1] + sy * l, b[2] + .04]], r * .7, r * .42, 5, 5), mat); } };

  // ---------------- os chapéus
  const H = {
    /* couro cru, com costura no meio e dois fechos de osso */
    capuz_couro(o, T) {
      const couro = PANO(0x7a4e2c), esc = PANO(0x3c2414), linha = PANO(0xc9a06a), fer = T === TIPO.fera, q = casco(o, T, couro, { topo: T.topo * 1.14, testa: fer ? .24 : .16, abre: T.abre - .10, desce: fer ? 1.34 : 1.42, folga: .12, quina: .5, nv: 17, nuca: 1.12, dentro: M(0x1c1008, { puro: true }), rel: (a, y) => (.030 * S(a * 6 + y * 3) + .02 * S(a * 11 - y * 6)) * liso(.5, -.5, y), puxa: (p, a, y) => { const k = liso(.30, 1, y / T.topo); p[2] -= k * .34; p[1] += k * .10; p[0] *= 1 - k * .10; ombros(T, p, a, y, fer ? .20 : .26, 8); } });
      bordo(o, q, esc, .06); crista(o, q, esc, .035, .035, -.9, .0); for (let i = 1; i < 12; i++) { const m = meio(q, i / 12, -.8), g = m.p; o.p(new THREE.BoxGeometry(.13, .02, .02), linha, g[0], g[1] + m.n.y * .035, g[2] + m.n.z * .035); }
      for (const s of [-1, 1]) for (const y of [-.62, -1.0]) o.p(afila([q.em(s * (q.abre + .30), y, .02), q.em(s * (q.abre + .42), y + .02, .06), q.em(s * (q.abre + .56), y, .02)], .045, .03, 6, 6), OSSO(0xe4d6b4));
    },
    /* seis voltas de pano, joia do deserto na testa e a ponta solta no ombro */
    turbante(o, T, X) {
      const claro = PANO(0xe2c288), meio2 = PANO(0xcda468), ouro = ACO(0xd8a032), fer = T === TIPO.fera, L = [[.02, .10, 0, 1.03, .24], [.20, -.13, .5, 1.02, .24], [.36, .14, 2.4, .95, .24], [.52, -.12, 1.2, .82, .23], [.66, .10, 3.6, .64, .22]];
      L.forEach(([y, tomba, f0, r, e], k) => { const p = []; for (let i = 0; i <= 28; i++) { const a = i / 28 * 2 * PI + PI; p.push([S(a) * r, y + tomba * S(a + f0) + .012 * S(a * 5 + k), C(a) * r]); } o.p(molda(afila(p, e, e, 44, 9, t => 1 + .06 * S(t * 31 + k * 2)), v => { v.y = y + (v.y - y) * .86; }), k % 2 ? meio2 : claro); });
      o.p(molda(new THREE.SphereGeometry(.56, 18, 9, 0, PI * 2, 0, PI / 2), v => { const a = Math.atan2(v.x, v.z); v.multiplyScalar(1 + .035 * S(a * 7)); }), claro, 0, .62, -.02, 1, .62, 1);
      const z = 1.27; o.p(afila([[-.62, .46, .92], [-.20, .24, z - .02], [.22, .0, z - .03], [.62, -.10, .98]], .17, .15, 16, 8), claro); gema(o, [0, .16, z + .13], 0x1fc49a, .155, ouro, -.08); for (const s of [-1, 1]) gema(o, [s * .30, .15 + s * -.10, z + .06], 0xd8a032, .055, null);
      X.solto([.92, -.06, -.34], b => { b.p(molda(new THREE.PlaneGeometry(.52, 1.5, 6, 12), v => { const t = .75 - v.y; v.y = -t; v.z = .07 * S(v.x * 13 + t * 2) - t * .14; v.x = v.x * (1 - t * .12) + .16 * S(t * 1.6); }), claro); b.p(molda(new THREE.PlaneGeometry(.52, 1.5, 6, 12), v => { const t = .75 - v.y; v.y = -t; v.z = .07 * S(-v.x * 13 + t * 2) - t * .14 - .012; v.x = -(-v.x * (1 - t * .12)) + .16 * S(t * 1.6); }).rotateY(0), meio2, 0, 0, 0, 1, 1, 1); for (let i = 0; i < 7; i++) b.p(afila([[-.05 + i * .055, -1.44, -.18], [-.06 + i * .06, -1.62, -.20]], .018, .01, 2, 4), ouro); });
      if (!fer) o.p(afila([[-1.0, -.02, .20], [-1.13, -.42, .14], [-1.10, -.80, .22], [-.86, -1.16, .50]], .10, .06, 10, 7), meio2);
    },
    /* aço escuro da ronda do Vigia: dois riscos de luz violeta ao lado do rosto */
    elmo_sentinela(o, T) {
      const aco = ACO(0x3d3a52), escuro = ACO(0x25223a), luz = LUZ(0xa24dff), q = casco(o, T, aco, { bico: .12, rel: (a, y) => .05 * max(0, 1 - abs(a) / .16) * liso(-.3, .4, y) });
      risco(o, q, escuro); bordo(o, q, escuro, .058); crista(o, q, escuro, .075, .05, -.6, .045); nasal(o, q, escuro, T === TIPO.fera ? .26 : .40);
      for (const s of [-1, 1]) { const a = q.abre + q.T.lado * .13; o.p(afila([q.em(s * (q.abre + .06), q.testa + .10, .035), q.em(s * a, -.24, .035), q.em(s * (a + .10), -q.desce * .55, .03), q.em(s * (a + .10), -q.desce * .84, .03)], .034, .016, 12, 5), luz); o.p(afila([q.em(s * .16, q.testa + .10, .04), q.em(s * .42, q.testa + .22, .045), q.em(s * .70, q.testa + .20, .035)], .032, .012, 8, 5), luz); }
      cinta(o, q, escuro, .30, .032, .5, 2 * PI - .5); rebites(o, q, ACO(0x8a86a8), .02, [1.2, 1.6, 2.0, 2.4, 2.8, -1.2, -1.6, -2.0, -2.4, -2.8]);
    },
    /* três galhos torcidos, com espinhos de verdade: dá para sentir na testa */
    coroa_espinhos(o, T) { ramos(o, T, 0x5a1420, 0x2c0a10, 0xb82a30, 30, null); },
    /* a guarda de Valdora: prata, friso de ouro e a crina vermelha */
    elmo_valdora(o, T, X) {
      const prata = ACO(0x8f98a8), ouro = ACO(0xc8963a), rub = PANO(0xb01626), rub2 = PANO(0x7c0c1a), q = casco(o, T, prata, { bico: .08 });
      risco(o, q, ouro); bordo(o, q, ouro, .055); cinta(o, q, ouro, .02, .042); nasal(o, q, ouro, T === TIPO.fera ? .22 : .34, .07); crista(o, q, ouro, .075, .06, -.5, .04); rebites(o, q, ouro, .16, [-.9, -.5, .5, .9, 1.5, -1.5, 2.1, -2.1]);
      for (const s of [-1, 1]) o.p(new THREE.CylinderGeometry(.17, .17, .06, 14).rotateX(PI / 2), ouro, ...q.em(s * 1.45, -.12, .02), 1, 1, 1, 0, s * 1.45, 0);
      X.solto([0, q.topo, -.1], b => { const rd = sorteio(8); for (let i = 0; i < 26; i++) for (const x of [-.055, .055]) { const s = .20 + i / 25 * .74, m = meio(q, s, -.75), c = (.40 + .20 * S(min(1, i / 16) * PI * .6)) * (.92 + rd() * .16), p = [x + (rd() - .5) * .03, m.p[1] + m.n.y * .06 - q.topo, m.p[2] + m.n.z * .06 + .1]; b.p(afila([p, [p[0] * 1.5, p[1] + m.n.y * c * .7, p[2] + m.n.z * c * .7 - .05], [p[0] * 2, p[1] + m.n.y * c - .02, p[2] + m.n.z * c - .24]], .085, .022, 4, 6), (i + (x > 0)) % 3 ? rub : rub2); } });
    },
    /* metal lavado pelo Rio das Memórias: claro como gelo, com cristais na crista */
    elmo_memorias(o, T) {
      const gelo = ACO(0x9ccbe4, { emissive: 0x1c5a86, emissiveIntensity: .5 }), fundo = ACO(0x4d86ac, { emissive: 0x0e3a5c, emissiveIntensity: .5 }), luz = LUZ(0x9fe8ff), cri = M(0xbdf0ff, { tx: 'gelo', emissive: 0x4ab8f0, emissiveIntensity: .9 }), q = casco(o, T, gelo, { bico: .16, rel: (a, y) => .035 * S(abs(a) * 7 + y * 2) * liso(.75, .2, abs(y - .2)) });
      risco(o, q, fundo); bordo(o, q, fundo, .055); nasal(o, q, fundo, T === TIPO.fera ? .26 : .40, .08); cinta(o, q, fundo, .02, .04); for (let i = 0; i < 7; i++) { const m = meio(q, .10 + i * .13, -.4), h = [.22, .34, .46, .50, .42, .32, .22][i]; o.p(molda(new THREE.OctahedronGeometry(1, 0), v => { v.x *= .075; v.z *= .10; v.y *= h; }), cri, 0, m.p[1] + m.n.y * h * .55, m.p[2] + m.n.z * h * .55, 1, 1, 1, Math.atan2(m.n.z, m.n.y) - .25); }
      for (const s of [-1, 1]) { o.p(afila([q.em(s * .30, q.testa + .10, .03), q.em(s * .55, .16, .04), q.em(s * 1.0, .30, .03), q.em(s * 1.55, .14, .02), q.em(s * 2.0, -.20, .02)], .026, .012, 16, 5), luz); o.p(placa([[0, 0], [.22, .20, .30, .62], [.02, .40, -.10, .12]], .035, .012, 5), cri, ...q.em(s * 1.30, .02, .04), s, 1, 1, -.25, s * 1.15, s * -.25); }
    },
    /* veio do fundo: cobre azinhavrado, coral vivo e cracas */
    elmo_cidade(o, T) {
      const cobre = ACO(0x3f7f78), claro = ACO(0x74b0a0), cor = M(0x2fae9c, { tx: 'pele' }), rosa = M(0xd8766a, { tx: 'pele' }), concha = OSSO(0xe8dcc0), q = casco(o, T, cobre, { rel: (a, y) => .022 * S(a * 9) * S(y * 8 + a) });
      risco(o, q, claro); bordo(o, q, claro, .06); cinta(o, q, claro, .04, .045); nasal(o, q, claro, T === TIPO.fera ? .22 : .36, .09); crista(o, q, claro, .06, .05);
      coral(o, cor, q.em(-.95, .42), [-.42, .86, .06], .74, .085); coral(o, cor, q.em(.85, .50), [.30, .92, -.04], .62, .08); coral(o, rosa, q.em(2.4, .42), [.35, .82, -.36], .56, .07); coral(o, cor, q.em(-2.3, .40), [-.45, .80, -.30], .60, .07); coral(o, rosa, q.em(-.35, .66), [-.10, .95, .10], .36, .05);
      const rd = sorteio(5); for (let i = 0; i < 20; i++) { const a = (rd() * 2 - 1) * PI, y = rd() * .9 - .4; if (abs(a) < q.abre + .2 && y < q.testa + .12) continue; const r = .035 + rd() * .04; o.p(new THREE.TorusGeometry(r, r * .5, 5, 8), concha, ...q.em(a, y, .02), 1, 1, 1, -.3 * (y > 0 ? 1 : 0), a, 0); }
      o.p(molda(new THREE.SphereGeometry(.15, 14, 8, 0, PI), v => { v.multiplyScalar(1 + .10 * S(Math.atan2(v.y, v.x) * 14)); }), concha, 0, q.testa + .20, q.em(0, q.testa + .20)[2], 1, 1, .5, -.1);
    },
    /* o Campeão Sombrio não tira o elmo nem para dormir */
    elmo_campeao(o, T) {
      const preto = ACO(0x2a262e), ouro = ACO(0xc48a34), chi = OSSO(0x3a3234), ponta = OSSO(0x8a7a6a), q = casco(o, T, preto, { bico: .16, rel: (a, y) => .04 * max(0, 1 - abs(abs(a) - .55) / .12) * liso(-.1, .4, y) });
      risco(o, q, ouro); bordo(o, q, ouro, .056); crista(o, q, ouro, .06, .045, -.5, .035); nasal(o, q, ouro, T === TIPO.fera ? .24 : .38, .08); cinta(o, q, ouro, .06, .04); gema(o, [0, q.testa + .24, q.em(0, q.testa + .24)[2] + .06], 0xe01828, .115, ouro, -.08);
      chifre(o, chi, [[.80, .28, .10], [1.18, .36, .16], [1.52, .66, .14], [1.52, 1.12, .06], [1.30, 1.42, .04]], .21, .02, 20, t => 1 + .05 * S(t * 60)); chifre(o, ponta, [[1.50, 1.08, .065], [1.44, 1.26, .05], [1.28, 1.46, .04]], .085, .012, 6); for (const s of [-1, 1]) o.p(new THREE.TorusGeometry(.215, .045, 6, 16), ouro, s * .92, .30, .11, 1, 1, 1, 0, PI / 2 - s * .2, 0);
    },
    /* a boca do Verme Colossal, virada elmo. Os dentes ainda mordem */
    elmo_primordial(o, T) {
      const osso = OSSO(0xc9bba0), esc = OSSO(0x7d6a68), dente = OSSO(0xf0e6cc), roxo = LUZ(0x7a2ad0), q = casco(o, T, osso, { testa: T.testa + .10, topo: T.topo * 1.08, folga: .12, dentro: M(0x2a0c3a, { emissive: 0x3a0a5a, emissiveIntensity: .6 }), rel: (a, y) => .055 * S(y * 9 + abs(a) * 2.2) * liso(1.2, .5, abs(y)) + .03 * S(a * 8) });
      bordo(o, q, esc, .085); bordo(o, q, roxo, .035, -.10); const n = 11; for (let i = 0; i < n; i++) { const a = (i / (n - 1) - .5) * q.abre * 2.0, p = q.em(a, q.fundo(a), .02), c = .30 + .16 * abs(S(i * 1.9)); espinho(o, dente, p, [S(a) * .10, -1, .10], c * (T === TIPO.fera ? .8 : 1), .075); }
      for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const a = s * (q.abre + .30), y = q.testa - .42 - i * .22; if (y < -q.desce + .1) continue; espinho(o, dente, q.em(a, y, .0), [-s * .75, .18, .65], .30 - i * .03, .06); }
      for (let k = 0; k < 5; k++) { const m = meio(q, .22 + k * .17, -.5); for (const s of [-1, 0, 1]) espinho(o, s ? esc : osso, [s * (.34 + .04 * k), m.p[1] - (s ? .10 : 0), m.p[2]], [s * .7, m.n.y + .2, m.n.z - .4], (s ? .26 : .40) - k * .02, s ? .07 : .095); }
      for (const s of [-1, 1]) { const p = q.em(s * .62, q.testa + .42, .03); o.p(new THREE.SphereGeometry(.10, 10, 8), roxo, p[0], p[1], p[2], 1, .55, .5, 0, s * .62, s * .5); }
    },
    /* o crânio do Rei e a coroa que ele não largou */
    coroa_sepulcral(o, T) {
      const osso = OSSO(0xb9ad8e), ouro = ACO(0xd0a03a), verde = LUZ(0x48ff9a), q = cranio(o, T, osso, { desce: .52, topo: T.topo * .96, nuca: 1.3 }); bordo(o, q, OSSO(0x8a7d62), .05); const k = caveira(o, q, osso, verde, { dentes: 8 });
      const y = q.testa + .70 * k, r = Math.sqrt(1 - min(.96, (y / q.topo) ** 2)) * q.R + .10; o.p(new THREE.CylinderGeometry(r + .03, r, .17, 30, 1, true), ouro, 0, y, -.02); o.p(new THREE.CylinderGeometry(r - .03, r - .05, .17, 24, 1, true).scale(-1, 1, 1), ACO(0x6a4a1c), 0, y, -.02); for (const e of [-.085, .085]) o.p(new THREE.TorusGeometry(r + .02 + e * .2, .032, 6, 32).rotateX(PI / 2), ouro, 0, y + e, -.02);
      for (let i = 0; i < 9; i++) { const a = i / 9 * 2 * PI, h = i % 2 ? .30 : .44, x = S(a) * (r + .03), z = C(a) * (r + .03) - .02; o.p(placa([[-.10, 0], [-.05, h * .5], [0, h], [.05, h * .5], [.10, 0]], .035, .012), ouro, x, y + .06, z, 1, 1, 1, .12, a, 0); o.p(new THREE.SphereGeometry(.036, 7, 6), ouro, x * 1.06, y + .08 + h, z * 1.06 + .01); gema(o, [S(a) * (r + .07), y, C(a) * (r + .07) - .02], i % 3 ? 0x18b070 : 0x2ae0a0, .058, null, 0, a); }
    },
    /* mortalha do Vale: esfarrapada, e sopra frio por dentro */
    capuz_vale(o, T, X) {
      const pano = PANO(0x5f7a84, { emissive: 0x123038, emissiveIntensity: .5 }), esc = PANO(0x38505a, { emissive: 0x0c2026, emissiveIntensity: .5 }), luz = LUZ(0x7fe6e0), fer = T === TIPO.fera, rd = sorteio(12), B = Array.from({ length: 49 }, () => rd()), q = casco(o, T, pano, { topo: T.topo * 1.18, testa: fer ? .28 : .20, abre: T.abre - .12, desce: fer ? 1.40 : 1.52, folga: .15, quina: .55, nv: 18, nu: 60, nuca: 1.10, dentro: M(0x0a1216, { emissive: 0x0e3a3c, emissiveIntensity: .6 }), rel: (a, y) => (.075 * S(a * 7 + y * 4) + .045 * S(a * 15 - y * 5)) * liso(.8, -.3, y), puxa: (p, a, y) => { const k = liso(.25, 1, y / T.topo); p[2] -= k * .50; p[1] += k * .16; p[0] *= 1 - k * .16; ombros(T, p, a, y, fer ? .24 : .32, 11); p[1] -= .62 * liso(.95, 1.5, -y / T.desce) * B[Math.round((a / PI + 1) * 24)]; } });
      const p = []; for (let i = 4; i <= 56; i++) { const a = (i / 60 * 2 - 1) * PI; if (abs(a) > q.abre + .55) continue; p.push(q.em(a, q.fundo(a), -.05)); } o.p(afila(p, .022, .022, 40, 5), luz);
      X.solto([0, q.topo * .95, -.55], b => { for (let i = 0; i < 6; i++) { const x = (i - 2.5) * .16; b.p(afila([[x * .4, .02, 0], [x, -.18, -.34], [x * 1.4 + .06, -.60 - B[i] * .2, -.52], [x * 1.7, -1.10 - B[i + 6] * .4, -.50 - B[i] * .12]], .10, .012, 9, 5), i % 2 ? pano : esc); } });
    },
    /* raiz de árvore que virou pedra na Floresta Morta. Por dentro ainda corre seiva */
    elmo_raiz(o, T) {
      const casca = OSSO(0x5c4a34), clara = OSSO(0x86704e), seiva = LUZ(0x4cff7a), verde = M(0x3f7a34, { tx: 'pano' }), q = casco(o, T, casca, { bico: .10, rel: (a, y) => .045 * S(a * 10 + 3 * S(y * 3)) + .02 * S(a * 21 + y * 7) }), rd = sorteio(31);
      bordo(o, q, clara, .07); for (let i = 0; i < 9; i++) { const a = (i / 8 - .5) * 1.9, s = a < 0 ? -1 : 1, b = a + s * .22; o.p(afila([q.em(a, q.testa + .02, .05), q.em(a + s * .05, .22, .07), q.em(b, .55, .06), [q.em(b, .62)[0] * 1.10 + s * .06, .92 + rd() * .22, q.em(b, .62)[2] - .28], [q.em(b, .62)[0] * 1.45 + s * .16, 1.18 + rd() * .40, q.em(b, .62)[2] - .50]], .085, .014, 16, 6, t => 1 + .16 * S(t * 23 + i)), i % 2 ? clara : casca); }
      chifre(o, clara, [[.92, .20, -.05], [1.24, .52, -.10], [1.34, .98, -.22], [1.66, 1.34, -.26]], .13, .014, 14, t => 1 + .14 * S(t * 30)); chifre(o, clara, [[1.31, .86, -.19], [1.12, 1.12, -.20], [1.10, 1.42, -.30]], .07, .01, 8); for (const s of [-1, 1]) { o.p(afila([q.em(s * .26, q.testa + .16, .02), q.em(s * .50, .16, .03), q.em(s * .72, .02, .03), q.em(s * 1.1, .24, .02), q.em(s * 1.5, .10, .02)], .034, .014, 14, 5), seiva); o.p(afila([q.em(s * 1.4, -.1, .02), q.em(s * 1.3, -.5, .03), q.em(s * 1.5, -.9 * T.desce, .02)], .03, .012, 8, 5), seiva); }
      for (let i = 0; i < 12; i++) { const s = i % 2 ? 1 : -1; folha(o, verde, [s * (.9 + rd() * .6), .5 + rd() * .8, -.12 - rd() * .2], rd() * 6, s * (.4 + rd()), .8 + rd() * .6); }
    },
    /* a coroa que o Soberano usou uma vez só */
    coroa_soberano(o, T) {
      const preto = ACO(0x2b2024), bor = ACO(0x6a1a24), rub = 0xff2038, r = 1.10; o.p(new THREE.CylinderGeometry(r + .02, r, .20, 34, 1, true), preto, 0, .10, 0); o.p(new THREE.CylinderGeometry(r - .02, r - .04, .20, 26, 1, true).scale(-1, 1, 1), M(0x120a0c, { puro: true }), 0, .10, 0); for (const y of [0, .20]) o.p(new THREE.TorusGeometry(r + .02, .04, 6, 36).rotateX(PI / 2), bor, 0, y, 0);
      for (let i = 0; i < 11; i++) { const a = (i - 5) / 11 * 2 * PI, k = C(a / 2), h = .30 + .52 * k * k * (i % 2 ? 1 : .66), x = S(a) * r, z = C(a) * r; o.em(x, .18, z, a, 1, () => { o.p(afila([[0, -.04, 0], [0, h * .5, .10], [0, h, .02]], .085, .008, 8, 5), preto); for (const s of [-1, 1]) o.p(afila([[s * .05, -.02, 0], [s * .17, h * .26, .06], [s * .12, h * .55, .05]], .05, .008, 6, 5), i % 2 ? bor : preto); }); if (!(i % 2) || i === 5) gema(o, [S(a) * (r + .07), .10, C(a) * (r + .07)], rub, i === 5 ? .13 : .075, bor, 0, a); }
      for (const s of [-1, 1]) o.p(afila([[s * .30, .02, 1.10], [s * .16, -.14, 1.17], [0, -.30, 1.16]], .05, .012, 8, 5), preto); gema(o, [0, -.24, 1.20], rub, .075, null);
    },
    /* o primeiro broto: a coroa ainda está viva */
    coroa_raiz(o, T) { ramos(o, T, 0x4a5a24, 0x2c3a18, 0x6cff6a, 14, 0x3f9a34); },
    /* Rivas tinha mil areias e um elmo só */
    elmo_rivas(o, T, X) {
      const ouro = ACO(0xd9a640), esc = ACO(0x8a5a1c), veu = PANO(0xe0b860), azul = 0x2a6ae0, rub = 0xd02a3a, q = casco(o, T, ouro, { bico: .14, desce: .80, rel: (a, y) => .045 * abs(S(a * 4)) * liso(.05, .5, y) });
      bordo(o, q, esc, .058); cinta(o, q, esc, .04, .05); cinta(o, q, esc, .30, .032); crista(o, q, esc, .07, .05, -.4, .05); nasal(o, q, esc, T === TIPO.fera ? .22 : .34, .08); gema(o, [0, .22, q.em(0, .22)[2] + .07], rub, .115, esc, -.15);
      for (const s of [-1, 1]) { for (const [a, c] of [[.42, azul], [.80, rub], [1.18, azul]]) gema(o, q.em(s * a, .16, .05), c, .062, esc, 0, s * a); o.p(placa([[0, 0], [.20, .16, .24, .60], [.10, .34, 0, .42], [-.10, .26, -.10, .04]], .04, .014, 5), ouro, ...q.em(s * 1.35, .06, .05), s, 1, 1, -.2, s * 1.2, s * -.3); }
      X.solto([0, .10, -1.0], b => { b.p(malha(26, 9, (u, v) => { const a = PI * .52 + u * PI * .96, r = 1.14 + v * .34 + .05 * S(a * 11) * (.3 + v); return [S(a) * r, -.02 - v * (T === TIPO.fera ? 1.25 : 1.85), C(a) * r * .96 + 1.0]; }, false), veu); b.p(malha(26, 9, (u, v) => { const a = PI * .52 + u * PI * .96, r = 1.12 + v * .34 + .05 * S(a * 11) * (.3 + v); return [S(a) * r, -.02 - v * (T === TIPO.fera ? 1.25 : 1.85), C(a) * r * .96 + 1.0]; }, true), PANO(0xa87a30)); });
    },

    // ---------------- os seis elmos do Ossário (Mórbio, o Coveiro)
    oss_kravenox_capacete(o, T) {
      const preto = OSSO(0x37323a), aco = ACO(0x2a242c), luz = LUZ(0xff2a30), q = cranio(o, T, preto); bordo(o, q, aco, .06); caveira(o, q, preto, luz, { dente: OSSO(0x8a7f80) });
      const m = meio(q, .40); mini(o, OSSO(0x8c1c28), LUZ(0xffa040), 0, m.p[1] + .09, m.p[2] + .05, .27, -.24); chifre(o, aco, [[.80, .34, .0], [1.12, .60, -.05], [1.22, 1.0, -.16]], .11, .012, 10); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) espinho(o, aco, q.em(s * (1.9 + i * .32), .30 - i * .16, .0), [s * .7, .5, -.6], .30, .06);
    },
    oss_thornox_capacete(o, T) {
      const ouro = OSSO(0xdcb458), aco = ACO(0xc08a30), luz = LUZ(0xffe48a), q = cranio(o, T, ouro); bordo(o, q, aco, .056); caveira(o, q, ouro, luz, { dente: OSSO(0xfff2cc) }); crista(o, q, aco, .05, .04, -.5, .02);
      o.p(new THREE.TorusGeometry(.98, .055, 8, 44).rotateX(PI / 2), luz, 0, q.topo + .46, -.06, 1, 1, 1, -.16); o.p(new THREE.TorusGeometry(1.10, .018, 5, 44).rotateX(PI / 2), LUZ(0xffb030), 0, q.topo + .46, -.06, 1, 1, 1, -.16); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) o.p(placa([[0, 0], [.09, .14, .10, .42 - i * .06], [-.04, .22, -.06, .02]], .03, .01, 4), aco, ...q.em(s * (1.2 + i * .20), .10 - i * .03, .04), s, 1, 1, -.2, s * (1.2 + i * .2), s * (-.5 - i * .2));
    },
    oss_lyra_capacete(o, T) {
      const prata = OSSO(0xaab8c6), aco = ACO(0x6f8aa4), luz = LUZ(0x4ac8ff), q = cranio(o, T, prata); bordo(o, q, aco, .056); caveira(o, q, prata, luz, { dente: OSSO(0xe6eef4) }); const m = meio(q, .42); mini(o, OSSO(0x8fa4ba), luz, 0, m.p[1] + .06, m.p[2] + .05, .20, -.24);
      for (const s of [-1, 1]) { o.p(afila([q.em(s * .9, .06, .03), q.em(s * 1.3, .30, .05), q.em(s * 1.8, .22, .04), q.em(s * 2.2, -.10, .03)], .045, .016, 12, 6), aco); gema(o, q.em(s * 1.18, -.02, .06), 0x3ab8ff, .075, aco, 0, s * 1.18); }
    },
    oss_seraphyne_capacete(o, T) {
      const roxo = OSSO(0x4a3a66), aco = ACO(0x2e2446), luz = LUZ(0xb060ff), q = cranio(o, T, roxo); bordo(o, q, aco, .056); caveira(o, q, roxo, luz, { dente: OSSO(0xa898c4) }); chamas(o, q, 0x5a20b0, 0xa860ff, 10, .74, 5); chifre(o, aco, [[.86, .22, .05], [1.18, .42, .0], [1.26, .78, -.10]], .09, .012, 9);
    },
    oss_erya_capacete(o, T) {
      const marfim = OSSO(0xe9e2d0), ouro = ACO(0xc9b88a), verde = JOIA(0x4adf9a), q = cranio(o, T, marfim); bordo(o, q, ouro, .05); caveira(o, q, marfim, null, { dente: OSSO(0xfff9ea), dentes: 6 }); crista(o, q, ouro, .05, .04, -.5, .025);
      for (const s of [-1, 1]) { const E = []; for (let i = 0; i <= 18; i++) { const t = i / 18, r = .26 * (1 - t * .75), an = t * 9; E.push(q.em(s * (1.42 + r * C(an)), .06 + r * S(an) * .9, .03)); } o.p(afila(E, .028, .016, 30, 5), ouro); o.p(afila([q.em(s * (q.abre + .34), -.25, .03), q.em(s * (q.abre + .50), -.55, .04), q.em(s * (q.abre + .36), -.85, .03)], .026, .012, 9, 5), ouro); } gema(o, [0, q.testa + .74, q.em(0, q.testa + .74)[2] + .06], verde, .075, ouro, -.5);
    },
    oss_mae_capacete(o, T) {
      const osso = OSSO(0xc2ab78), aco = ACO(0x7a6434), luz = LUZ(0x66ff9a), q = cranio(o, T, osso); bordo(o, q, aco, .056); caveira(o, q, osso, luz, { dente: OSSO(0xf0e4c0) }); chamas(o, q, 0x1f9a4c, 0x8affb0, 10, .70, 9); const m = meio(q, .24); mini(o, OSSO(0xe0d0a4), luz, 0, m.p[1] + .06, m.p[2] + .06, .17, -.3);
    },
  };
  /* coroa de galhos: três ramos que se torcem, com espinhos (e folhas e brotos, quando está viva) */
  function ramos(o, T, cor, escuro, luz, n, folhas) {
    const a1 = OSSO(cor), a2 = OSSO(escuro), rd = sorteio(folhas ? 17 : 23), pt = (k, a, e = 0) => { const f = a * 5 + k * 2.1, r = 1.10 + .085 * C(f) + e; return [S(a) * r, .06 + .085 * S(f) + .03 * S(a * 2), C(a) * r]; };
    for (let k = 0; k < 3; k++) { const p = []; for (let i = 0; i <= 64; i++) p.push(pt(k, i / 64 * 2 * PI + PI)); o.p(afila(p, .066, .066, 96, 6, t => 1 + .16 * S(t * 60 + k * 9)), k === 1 ? a2 : a1); }
    for (let i = 0; i < n; i++) { const a = i / n * 2 * PI + rd() * .1, k = i % 3, p = pt(k, a, .03), up = i % 2 ? .9 : .15; espinho(o, i % 3 ? a1 : a2, p, [S(a) * .8 + (rd() - .5) * .5, up, C(a) * .8], .20 + rd() * .20 + (up > .5 ? .10 : 0), .042); }
    if (folhas) { const f = M(folhas, { tx: 'pano' }), f2 = M(0x6cc04a, { tx: 'pano' }), g = LUZ(luz); for (let i = 0; i < 30; i++) { const a = rd() * 2 * PI, p = pt(i % 3, a, .05); folha(o, i % 3 ? f : f2, p, a + (rd() - .5) * 1.6, (rd() - .5) * 2.4, 1.0 + rd() * .7); } for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * PI, p = pt(i % 3, a, .09); o.p(new THREE.SphereGeometry(.040, 7, 6), g, p[0], p[1] + .05, p[2]); } for (const [a, h] of [[-.5, .52], [.35, .62], [1.3, .44], [-1.4, .46], [2.6, .40]]) { const p = pt(0, a); o.p(afila([p, [p[0] * 1.02, p[1] + h * .5, p[2] * 1.02], [p[0] * .92 + .06, p[1] + h, p[2] * .92]], .05, .012, 8, 5), a1); o.p(new THREE.SphereGeometry(.052, 8, 6), g, p[0] * .92 + .06, p[1] + h + .03, p[2] * .92); } }
    else { const g = LUZ(luz); for (let i = 0; i < 9; i++) { const a = i / 9 * 2 * PI + .2, p = pt(i % 3, a, .075); o.p(new THREE.SphereGeometry(.03, 7, 6), g, ...p, 1, 1.5, 1); } gema(o, [0, .07, 1.26], 0xd01828, .085, null); }
  }

  // ---------------- montar: cada chapéu é feito uma vez por tipo de cabeça e fica guardado
  const PRONTO = {}, tipoDe = cls => cls === 'kravenox' || cls === 'thornox' ? 'fera' : 'gente';
  function feito(id, tipo) { const k = id + tipo; if (PRONTO[k]) return PRONTO[k]; const o = obra(), S2 = []; H[id](o, TIPO[tipo], { solto: (piv, f) => { const b = obra(); f(b); const q = b.fim(1.3, { fiel: 1.12, chapado: false }); q.material = MAT; S2.push([piv, q]); } }); const base = o.fim(1.3, { fiel: 1.12, chapado: false }); base.material = MAT; base.geometry.computeBoundingSphere(); return PRONTO[k] = { base, soltos: S2 }; }
  /* uma cópia para pôr na cabeça de alguém (a forma e o material são os mesmos para todos) */
  function peca(id, cls) { const f = feito(id, tipoDe(cls)), cop = m => { const c = new THREE.Mesh(m.geometry, m.material); c.castShadow = !TOUCH; c.frustumCulled = false; c.userData._nc = false; return c; }, g = new THREE.Group(), p = []; g.add(cop(f.base)); for (const [piv, m] of f.soltos) { const s = new THREE.Group(); s.position.set(...piv); s.add(cop(m)); g.add(s); p.push(s); } return { g, p }; }
  return { H, TIPO, K: { M, V, ACO, PANO, OSSO, LUZ, JOIA, afila, molda, placa, sorteio, liso, malha, casco, bordo, risco, cinta, meio, crista, nasal, gema, chifre, rebites, espinho, cranio, caveira, coral, folha }, tem: id => !!H[id], peca, tipoDe, triangulos: (id, t = 'gente') => { const f = feito(id, t); return (f.base.geometry.index.count + f.soltos.reduce((n, q) => n + q[1].geometry.index.count, 0)) / 3; } };
})();
