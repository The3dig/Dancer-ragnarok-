// =====================================================================
//  🐾 As montarias raras da Loja do Reino (31/12, ideia do Rone: "criar outros tipos de montarias mas elas teriam a mesma evolução",
//  "uns 10 tipos de montaria. Uma quimera", "só vai ser beleza"). São APARÊNCIAS: o nível, a velocidade e os bônus continuam sendo os da
//  jornada da Valtrion (ninho.js). Cada uma cresce junto: ganha arreio, armadura, chifre e luz do nível 1 ao 10.
//   - Raras3D.criar(id, n) → o mesmo tipo de objeto da valtrion.js; animar(o, dt, mov, vel); SELA(id) = altura de quem monta.
//   - Quase todas usam o mesmo esqueleto de quatro patas (quadru); o escorpião e a arraia têm o deles.
//   - Medidas em metros, frente para +z. Uma malha só por montaria (um desenho por quadro), feita no ateliê (pintura3d.js).
//  Criadas para o jogo, não estão no livro.
// =====================================================================
'use strict';
const Raras3D = (() => {
  const P3 = Pintura3D, { GEO, V, afila, placa, molda, domo, aro, assar, esqueleto, liso, sorteio, rocha, torno } = P3,
/* cor exata (puro): o ateliê clareia as cores escuras, bom para monstro pequeno; aqui a cor escolhida é a que aparece */
    M = (c, o = {}) => P3.M(c, { ...o, puro: 1 }), B = P3.B, PI = Math.PI, S = Math.sin, C = Math.cos, mix = (a, b, k) => a + (b - a) * k, cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));

  // ---------------- a pele: seções [x, y, z, meia largura, meia altura] ao longo de um caminho; t de 0 a 1, a em volta (0 = costas, π = barriga)
  function pele(secs, f = null) {
    const d = [0]; for (let i = 1; i < secs.length; i++) d.push(d[i - 1] + Math.max(.02, Math.hypot(secs[i][0] - secs[i - 1][0], secs[i][1] - secs[i - 1][1], secs[i][2] - secs[i - 1][2]))); const T = d[d.length - 1], n = secs.length - 1;
    const em = t => { const x = cl(t) * T; let i = 1; while (i < n && d[i] < x) i++; const k = (x - d[i - 1]) / (d[i] - d[i - 1]), p0 = secs[Math.max(0, i - 2)], p1 = secs[i - 1], p2 = secs[i], p3 = secs[Math.min(n, i + 1)], k2 = k * k, k3 = k2 * k; return p1.map((_, j) => .5 * (2 * p1[j] + (p2[j] - p0[j]) * k + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * k2 + (3 * p1[j] - p0[j] - 3 * p2[j] + p3[j]) * k3)); };
    const X = V(1, 0, 0);
    const pt = (t, a, fora = 0) => { const q = em(t), q0 = em(Math.max(0, t - .012)), q1 = em(Math.min(1, t + .012)), Tg = V(q1[0] - q0[0], q1[1] - q0[1], q1[2] - q0[2]).normalize(), L = X.clone().addScaledVector(Tg, -Tg.x).normalize(), U = Tg.clone().cross(L), m = f ? f(t, a) : 1, s = S(a), k = C(a), rx = Math.max(.002, q[3]), ry = Math.max(.002, q[4]), nn = L.clone().multiplyScalar(s / rx).addScaledVector(U, k / ry).normalize(); return { p: V(q[0], q[1], q[2]).addScaledVector(L, s * rx * m).addScaledVector(U, k * ry * m).addScaledVector(nn, fora), n: nn, T: Tg }; };
    /* grade de pele entre t0..t1 e a0..a1; fecha as pontas quando dá a volta inteira */
    const malha = (nt, na, o = {}) => { const { t0 = 0, t1 = 1, a0 = 0, a1 = PI * 2, fora = 0, g = null, tampa = a1 - a0 > 6.2 } = o, pos = [], ind = []; for (let i = 0; i <= nt; i++) for (let j = 0; j <= na; j++) { const u = i / nt, v = j / na, q = g ? g(u, v) : [u, v, 0], s = pt(t0 + (t1 - t0) * q[0], a0 + (a1 - a0) * q[1], fora + q[2]); pos.push(s.p.x, s.p.y, s.p.z); }
      for (let i = 0; i < nt; i++) for (let j = 0; j < na; j++) { const a = i * (na + 1) + j, b = a + na + 1; ind.push(a, b, a + 1, b, b + 1, a + 1); }
      if (tampa) for (const [t, l, inv] of [[t0, 0, 1], [t1, nt, 0]]) { const q = em(t), c = pos.length / 3; pos.push(q[0], q[1], q[2]); for (let j = 0; j < na; j++) { const a = l * (na + 1) + j; inv ? ind.push(c, a, a + 1) : ind.push(c, a + 1, a); } }
      const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); G.setIndex(ind); G.computeVertexNormals();
      if (a1 - a0 > 6.2) { const N = G.attributes.normal; for (let i = 0; i <= nt; i++) { const a = i * (na + 1), b = a + na, x = N.getX(a) + N.getX(b), y = N.getY(a) + N.getY(b), z = N.getZ(a) + N.getZ(b), l = Math.hypot(x, y, z) || 1; N.setXYZ(a, x / l, y / l, z / l); N.setXYZ(b, x / l, y / l, z / l); } } return G; };
    return { pt, malha, em };
  }
  const yz = L => L.map(([y, z, a, b]) => [0, y, z, a, b]);
  /* mecha de pelo, pena, chama ou folha: nasce em 0, cresce em +y, virada para +z */
  const PF = [[0, .30], [.16, .86], [.42, 1], [.7, .70], [1, .03]], lerp = (L, t) => { for (let i = 1; i < L.length; i++) if (t <= L[i][0]) return mix(L[i - 1][1], L[i][1], (t - L[i - 1][0]) / (L[i][0] - L[i - 1][0])); return L[L.length - 1][1]; };
  function lamina(l, w, curva = .1, N = 3, onda = 0, quilha = .2, dupla = true) {
    const pos = [], ind = []; for (let i = 0; i <= N; i++) { const t = i / N, m = lerp(PF, t) * w * .5, y = t * l, z = -curva * t * t * l, x = onda * S(t * PI * 1.6) * l; pos.push(x - m, y, z, x, y, z + w * quilha * (1 - t * .7), x + m, y, z); }
    for (let i = 0; i < N; i++) { const a = i * 3; ind.push(a, a + 1, a + 3, a + 1, a + 4, a + 3, a + 1, a + 2, a + 4, a + 2, a + 5, a + 4); if (dupla) ind.push(a, a + 3, a + 2, a + 3, a + 5, a + 2); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(ind); g.computeVertexNormals(); return g;
  }
  const EIXO = new THREE.Matrix4(), ar = v => Array.isArray(v) ? V(v[0], v[1], v[2]) : v.clone();
  const crava = (g, o, d, n) => { const y = ar(d).normalize(), z = ar(n); z.addScaledVector(y, -z.dot(y)).normalize(); const x = y.clone().cross(z), q = ar(o); return g.applyMatrix4(EIXO.makeBasis(x, y, z).setPosition(q.x, q.y, q.z)); };
  const w = (q, f) => { q.w = f; return q; };

  // ---------------- arreio comum: manta, sela, peitoral, rédea e testeira. Cresce com o nível
  /* K = { corpo, w, n, t0, t1 (onde fica a sela no corpo), tp (peito), ouro, aco, tecido, joia, boca: ponto da rédea, asx: meia largura da sela } */
  function arreio(p, K) {
    const { corpo, n, t0, t1, ouro, aco, tecido, joia } = K, couro = M(0x3c1c12, { tx: 'pele' }), W = K.w || (() => ['corpo', 'corpo', 0]), tm = (t0 + t1) / 2, abre = K.abre || 1.25, c = corpo.pt(tm, 0, .03).p, a = corpo.pt(t0 + .02, 0, .03).p, f = corpo.pt(t1 - .02, 0, .03).p, l = K.larg || .24;
    w(p('corpo', corpo.malha(7, 14, { t0: t0 - .03, t1: t1 + .02, a0: -abre - .10, a1: abre + .10, fora: .022 }), ouro), W); w(p('corpo', corpo.malha(7, 14, { t0: t0 - .015, t1: t1 + .006, a0: -abre, a1: abre, fora: .036 }), tecido), W);
    for (const s of [-1, 1]) for (let k = 0; k < 6; k++) { const q = corpo.pt(t0 - .015 + (t1 - t0 + .02) * k / 5, s * (abre + .12), .03).p; w(p('corpo', GEO.cone, ouro, q.x, q.y - .05, q.z, .026, .10, .026, PI, 0, 0), W); }
    if (n >= 4) for (const s of [-1, 1]) { const q = corpo.pt(tm, s * abre * .78, .05); p('corpo', crava(aro(.16, 18).scale(.10, .10, .10), q.p, q.n, [0, 0, 1]), ouro); p('corpo', crava(new THREE.OctahedronGeometry(1, 0).scale(.055, .03, .075), q.p, q.n, [0, 1, 0]), joia); }
    /* assento, encosto alto e maçaneta */
    const dz = f.z - a.z, yy = z => mix(a.y, f.y, (z - a.z) / (dz || 1)); p('corpo', molda(new THREE.SphereGeometry(1, 14, 8), v => { v.y = Math.max(-.6, v.y) + v.z * v.z * .7; }), couro, 0, Math.max(c.y, yy(c.z)) + .035, c.z, l, .065, dz * .46 + .04);
    p('corpo', placa([[-l, 0], [-l * 1.12, .15], [-l * .62, .29, 0, .33], [l * .62, .29, l * 1.12, .15], [l, 0]], .05, .012), couro, 0, a.y + .0, a.z - .05, 1, 1, 1, -.34); p('corpo', afila([[-l * 1.04, a.y + .02, a.z - .055], [-l, a.y + .17, a.z - .11], [0, a.y + .33, a.z - .16], [l, a.y + .17, a.z - .11], [l * 1.04, a.y + .02, a.z - .055]], .020, .020, 12, 6), ouro);
    p('corpo', afila([[-l * .7, f.y, f.z + .02], [0, f.y + .15, f.z + .05], [l * .7, f.y, f.z + .02]], .030, .030, 8, 6), ouro); p('corpo', GEO.sph, n >= 6 ? joia : ouro, 0, f.y + .18, f.z + .05, .046, .046, .046); if (!K.semCinta) w(p('corpo', corpo.malha(1, 14, { t0: tm - .018, t1: tm + .018, a0: abre, a1: PI * 2 - abre, fora: .018 }), couro), W);
    for (const s of [-1, 1]) { const q = corpo.pt(tm + .02, s * (abre * .82), .07).p; p('corpo', afila([[q.x * .98, q.y, q.z], [q.x + .03 * s, q.y - .22, q.z + .04]], .012, .012, 2, 4), couro); p('corpo', aro(.16, 12), aco, q.x + .03 * s, q.y - .29, q.z + .05, .062, .062, .075, 0, 0, PI / 2); }
    /* peitoral: tira de couro no começo, chapa de aço com beira de ouro depois */
    const tp = K.tp; if (n >= 2 && !K.semPeito) { const ab = K.ap || 1.5; if (n < 5) w(p('corpo', corpo.malha(1, 16, { t0: tp - .014, t1: tp + .014, a0: PI - ab, a1: PI + ab, fora: .020 }), ouro), W);
      if (n >= 3) { const q = corpo.pt(tp, PI, .05); p('corpo', crava(new THREE.OctahedronGeometry(1, 0).scale(.07, .04, .10), q.p, q.n, [1, 0, 0]), joia); p('corpo', crava(aro(.18, 16).scale(.11, .11, .14), q.p, q.n, [1, 0, 0]), ouro); }
      if (n >= 5) for (let k = 0; k < (n >= 8 ? 3 : 2); k++) { const g = (u, v) => { const m = 1 - Math.abs(v * 2 - 1); return [u - (1 - u) * .7 * m, v, .016 * S(u * PI) + .02 * Math.pow(m, 4)]; }, b = Math.min(ab * (.62 + k * .16), .60 + k * .09), t = tp - .045 + k * .034;   /* 01/01: só na frente do peito (a chapa dava a volta e sumia por baixo do ombro) */ w(p('corpo', corpo.malha(3, 12, { t0: t - .030, t1: t + .020, a0: PI - b - .05, a1: PI + b + .05, fora: .030 + k * .016, g }), ouro), W); w(p('corpo', corpo.malha(3, 12, { t0: t - .022, t1: t + .015, a0: PI - b, a1: PI + b, fora: .040 + k * .016, g }), aco), W); } }
    /* rédea */
    if (K.boca && !K.semRedea) for (const s of [-1, 1]) { const [bx, by, bz] = K.boca, x = l * .5; const q = p('corpo', afila([[bx * s, by, bz], [mix(bx, x, .4) * s + .10 * s, mix(by, f.y, .5) - .05, mix(bz, f.z, .45)], [x * s, f.y + .05, f.z + .06]], .011, .011, 9, 4), couro); w(q, (x, y, z) => ['corpo', 'cab', liso(f.z + .05, bz - .05, z)]); }
  }

  // ---------------- o esqueleto de quatro patas
  /* E: { H altura do lombo, corpo: seções [y, z, a, b], pesc: [base, meio, cabeça] (y, z), cauda: 3 pontos (y, z), ant/post: pernas [x, y, z] do ombro, joelho e pé, olho: [y, z], asa: [x, y, z] } */
  function ossosQuad(E) {
    const O = [['corpo', -1, 0, E.H, .1], ['quadril', 0, 0, E.H, -.2], ['p1', 0, 0, ...E.pesc[0]], ['p2', 2, 0, ...E.pesc[1]], ['cab', 3, 0, ...E.pesc[2]], ['boca', 4, 0, ...(E.queixo || E.pesc[2])], ['olhos', 4, 0, ...E.olho], ['cauda1', 1, 0, ...E.cauda[0]], ['cauda2', 7, 0, ...E.cauda[1]], ['cauda3', 8, 0, ...E.cauda[2]]];
    for (const s of [1, -1]) { const L = s > 0 ? 'e' : 'd'; let b = O.length; E.ant.forEach((q, i) => O.push(['a' + i + L, i ? b + i - 1 : 0, q[0] * s, q[1], q[2]])); b = O.length; E.post.forEach((q, i) => O.push(['t' + i + L, i ? b + i - 1 : 1, q[0] * s, q[1], q[2]])); }
    if (E.asa) for (const s of [1, -1]) { const L = s > 0 ? 'e' : 'd', [x, y, z] = E.asa, [px, py, pz] = E.punho; const b = O.length; O.push(['asa' + L, 0, x * s, y, z], ['pun' + L, b, px * s, py, pz]); for (let k = 0; k < 4; k++) O.push(['d' + k + L, b + 1, px * s, py, pz]); }
    return O.concat(E.mais ? E.mais(O) : []);
  }
  const pesosQuad = E => { const [a, b, c] = E.pesc, ax = c[1] - a[1], ay = c[0] - a[0], l2 = ax * ax + ay * ay, m = ((b[1] - a[1]) * ax + (b[0] - a[0]) * ay) / l2; return (x, y, z) => { const s = ((z - a[1]) * ax + (y - a[0]) * ay) / l2; if (s < 0 || z < E.pz) return z < .05 ? ['corpo', 'quadril', liso(.05, -.45, z)] : ['corpo', 'p1', 0]; return s < m ? ['corpo', 'p1', liso(0, m * .8, s)] : s < 1 ? ['p1', 'p2', liso(m, mix(m, 1, .7), s)] : ['p2', 'cab', liso(.95, 1.15, s)]; }; };
  /* perna: seções [x, y, z, a, b]; j = alturas em que dobra; ossos = prefixo ('a' ou 't') */
  const pesoPerna = (pf, L, E, pai) => { const J = E[pf === 'a' ? 'ant' : 'post'], y0 = J[0][1], y1 = J[1][1], y2 = J[2][1], f = .09; return (x, y, z) => y > y0 - .12 ? [pai, pf + 0 + L, liso(y0 + .16, y0 - .14, y)] : y > y1 + f ? [pf + 0 + L, pf + 1 + L, 0] : y > y1 - f ? [pf + 0 + L, pf + 1 + L, liso(y1 + f, y1 - f, y)] : y > y2 + .05 ? [pf + 1 + L, pf + 2 + L, 0] : [pf + 1 + L, pf + 2 + L, liso(y2 + .05, y2 - .05, y)]; };
  function pernas(p, E, mat, f) { for (const s of [1, -1]) for (const pf of ['a', 't']) { const L = s > 0 ? 'e' : 'd', secs = (pf === 'a' ? E.pa : E.pt).map(([x, y, z, a, b]) => [x * s, y, z, a, b === undefined ? a : b]), pl = pele(secs), W = pesoPerna(pf, L, E, pf === 'a' ? 'corpo' : 'quadril'); w(p(pf + '0' + L, pl.malha(E.segP || 13, 10), mat), W); f && f(s, L, pf, pl, W, secs); } }
  const casco = (p, osso, x, y, z, r, mat, h = .12) => p(osso, torno([[0, 0], [r * 1.22, 0], [r * 1.24, h * .16], [r, h], [r * .6, h * 1.05]], 12), mat, x, y, z, 1, 1, 1.12);
  function pata(p, osso, x, z, r, mat, garra, l = 1) { p(osso, GEO.sph, mat, x, r * .62, z, r * .95, r * .62, r * 1.15); for (let k = 0; k < 4; k++) { const a = (k - 1.5) * .38, dx = S(a) * r * 1.0, dz = C(a) * r * 1.05; p(osso, GEO.sph, mat, x + dx, r * .40, z + dz + r * .22, r * .34, r * .38, r * .52, 0, a, 0); p(osso, afila([[x + dx * 1.1, r * .42, z + dz + r * .58], [x + dx * 1.2, r * .36, z + dz + r * (.58 + .26 * l)], [x + dx * 1.22, .01, z + dz + r * (.60 + .40 * l)]], r * .12, .003, 4, 5), garra); } }

  /* cabeça em medidas próprias (z para a frente, y para cima), posta no lugar por uma matriz */
  function rosto(p, osso, pos, incl, esc = 1, gira = 0) { const m = new THREE.Matrix4().compose(V(...pos), new THREE.Quaternion().setFromEuler(new THREE.Euler(incl, gira, 0, 'YXZ')), V(esc, esc, esc)), f = (b, ...a) => { const q = p(b || osso, ...a); q.m.premultiply(m); return q; }; f.m = m; f.em = (x, y, z) => V(x, y, z).applyMatrix4(m).toArray(); return f; }
  const olho = (f, x, y, z, r, cor, fenda = .3, osso = 'olhos', preto = M(0x07060c, { tx: 'lisa' })) => { for (const s of [1, -1]) { f(null, GEO.sph, preto, x * s, y, z, r * 1.25, r * 1.1, r * 1.5); f(osso, GEO.sph, B(cor), (x + r * .42) * s, y, z + r * .25, r * .95, r * .85, r * 1.1); if (fenda) f(osso, GEO.sph, B(0x060308), (x + r * 1.18) * s, y, z + r * .55, r * .34, r * .8, r * fenda); } };

  // ---------------- asas de dragão ou de pena: ligadas abertas em leque, a animação fecha
  const ANG = [-.30, .25, .80, 1.35];
  function asas(p, E, { osso, pele: mp, ponta, tipo = 'couro', L = [1.75, 1.7, 1.45, 1.1] }) {
    for (const s of [1, -1]) { const l = s > 0 ? 'e' : 'd', [x, y, z] = E.asa, [px, py, pz] = E.punho, W = [px * s, py, pz], dir = k => [0, -S(ANG[k]), -C(ANG[k])], em = (k, d, c = 0) => [W[0] + c * s, W[1] + dir(k)[1] * d, W[2] + dir(k)[2] * d];
      w(p('asa' + l, afila([[x * s, y, z], [(x + .10) * s, mix(y, py, .5), mix(z, pz, .5) + .10], W], .085, .05, 7, 8), osso), (X, Y) => ['asa' + l, 'pun' + l, liso(py - .12, py, Y)]); p('pun' + l, GEO.sph, osso, ...W, .062, .062, .062); p('pun' + l, afila([W, [W[0] + .03 * s, W[1] + .13, W[2] + .08], [W[0] + .03 * s, W[1] + .20, W[2] + .17]], .035, .004, 5, 6), ponta);
      if (tipo === 'couro') {
        for (let k = 0; k < 4; k++) { p('d' + k + l, afila([W, em(k, L[k] * .5, .03), em(k, L[k])], .032, .008, 7, 6), osso); p('d' + k + l, afila([em(k, L[k] * .95), em(k, L[k] * 1.08)], .012, .002, 2, 5), ponta); }
        for (let k = 0; k < 3; k++) { const pos = [], ind = [], NU = 5, NV = 6; for (let i = 0; i <= NV; i++) for (let j = 0; j <= NU; j++) { const u = j / NU, v = i / NV, a = mix(ANG[k], ANG[k + 1], u), R = mix(L[k], L[k + 1], u) * (1 - .30 * S(u * PI)) * v; pos.push(W[0] - .035 * S(u * PI) * v * s, W[1] - S(a) * R, W[2] - C(a) * R); } for (let i = 0; i < NV; i++) for (let j = 0; j < NU; j++) { const a = i * (NU + 1) + j, b = a + NU + 1; ind.push(a, b, a + 1, b, b + 1, a + 1); }
          const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(ind); g.computeVertexNormals(); const f2 = g.clone(); { const I = f2.index.array; for (let i = 0; i < I.length; i += 3) { const t = I[i + 1]; I[i + 1] = I[i + 2]; I[i + 2] = t; } f2.computeVertexNormals(); }
          for (const G of [g, f2]) w(p('d' + k + l, G, mp), (X, Y, Z) => { const a = Math.atan2(-(Y - W[1]), -(Z - W[2])); return ['d' + k + l, 'd' + (k + 1) + l, cl((a - ANG[k]) / (ANG[k + 1] - ANG[k]))]; }); }
      } else {
        const N = 15, MT = Array.isArray(mp) ? mp : [mp]; for (const [n, l0, lg, cm, of] of [[N, 1, .27, 0, 0], [N - 2, .62, .24, 1, .03], [N - 4, .36, .20, 2, .055]]) for (let i = 0; i < n; i++) { const u = i / (n - 1) * 3, k = Math.min(2, Math.floor(u)), v = u - k, a = mix(ANG[k], ANG[k + 1], v), R = mix(L[k], L[k + 1], v) * l0, d = [.02 * s, -S(a), -C(a)], W2 = ['d' + k + l, 'd' + (k + 1) + l, v]; w(p('d' + k + l, crava(lamina(R, lg, .04, 4, 0, .12), [W[0] + of * s, W[1] - S(a) * .04, W[2] - C(a) * .04], d, [s, 0, .1]), MT[(cm + i % 2) % MT.length]), () => W2); }
        for (let k = 0; k < 4; k++) p('d' + k + l, afila([W, em(k, L[k] * .4, .02)], .03, .01, 4, 5), osso);
      }
    }
  }

  // ---------------- os bichos. Cada um: { nome, sela, E, monta(X, n) → p => {...}, cor (luz), efeito }
  const BICHO = {};
  /* 01/01: o bicho encorpado ("as criaturas estão magrelas"; depois, "todas as montarias estão com problema"): realistas demais ao lado de heróis
     de cabeça grande. forte = { perna: quanto engrossa, baixa: quanto a perna encurta (1 = nada), corpo: quanto alarga, cab: cabeça, curto: pescoço mais
     curto (1 = nada), grosso: pescoço mais grosso, pata: pé maior }. Mexe na malha pronta e nos ossos, uma vez só por nível */
  const YB = .95, sobe = (F, y) => y < YB ? y * F.baixa : y - YB * (1 - F.baixa);
  /* o que cada osso faz com um ponto do corpo dele: o pescoço encolhe no comprimento e engrossa em volta; a cabeça cresce a partir da nuca; o pé, a partir do chão */
  function estica(K) {
    const F = K.forte, E = K.E, cab = F.cab || 1, cu = F.curto || 1, gr = F.grosso || 1, pt = F.pata || 1, [b, , c] = E.pesc, ly = c[0] - b[0], lz = c[1] - b[1], l = Math.hypot(ly, lz), ay = ly / l, az = lz / l, cy = b[0] + ly * cu, cz = b[1] + lz * cu;
    const pesc = v => { const dy = v[1] - b[0], dz = v[2] - b[1], q = Math.max(0, dy * ay + dz * az), py = dy - ay * q, pz = dz - az * q, k = liso(0, l * .7, q), g = 1 + (gr - 1) * k; v[0] *= g; v[1] = b[0] + ay * q * cu + py * g; v[2] = b[1] + az * q * cu + pz * g; }, cabeca = v => { v[0] *= cab; v[1] = cy + (v[1] - c[0]) * cab; v[2] = cz + (v[2] - c[1]) * cab; }, pe = {};
    K.ossos.forEach(o => { if (/^[at]2[ed]$/.test(o[0])) pe[o[0]] = [o[2], o[4]]; });
    return n => n === 'p1' || n === 'p2' ? pesc : n === 'cab' || n === 'boca' || n === 'olhos' || (F.cabMais || []).includes(n) ? cabeca : pe[n] && pt !== 1 ? v => { const [x, z] = pe[n]; v[0] = x + (v[0] - x) * pt; v[1] *= mix(1, pt, .55); v[2] = z + (v[2] - z) * pt; } : null;
  }
  function encorpa(K, A) {
    const F = K.forte, g = A.geo, P = g.attributes.position, J = g.attributes.skinIndex, W = g.attributes.skinWeight, E = K.E, N = K.ossos.map(o => /^a\d/.test(o[0]) ? E.pa : /^t\d/.test(o[0]) ? E.pt : null), T = estica(K), M2 = K.ossos.map(o => T(o[0])), eixo = (S, y) => { let i = 1; while (i < S.length - 1 && S[i][1] > y) i++; const a = S[i - 1], b = S[i], k = cl((a[1] - y) / ((a[1] - b[1]) || 1)); return [mix(a[0], b[0], k), mix(a[2], b[2], k)]; }, v = [0, 0, 0], r = [0, 0, 0];
    for (let i = 0; i < P.count; i++) { let x = P.getX(i), y = P.getY(i), z = P.getZ(i), k = 0, S = null; for (const q of ['X', 'Y']) { const s = N[J['get' + q](i)], w = W['get' + q](i); if (s && w > 0) { k += w; S = s; } } if (S) { const [cx, cz] = eixo(S, y), s = x < 0 ? -1 : 1, e = 1 + (F.perna - 1) * k * (y < .14 ? .6 : 1); x = s * cx + (x - s * cx) * e; z = cz + (z - cz) * e; }
      r[0] = r[1] = r[2] = 0; for (const q of ['X', 'Y']) { const w = W['get' + q](i), f = M2[J['get' + q](i)]; if (!(w > 0)) continue; v[0] = x; v[1] = y; v[2] = z; if (f) f(v); r[0] += v[0] * w; r[1] += v[1] * w; r[2] += v[2] * w; } const sw = W.getX(i) + W.getY(i) || 1; P.setXYZ(i, r[0] / sw * F.corpo, sobe(F, r[1] / sw), r[2] / sw); }
    P.needsUpdate = true; g.computeVertexNormals && !g.attributes.normal && g.computeVertexNormals(); g.boundingBox = g.boundingSphere = null; g.computeBoundingBox(); g.computeBoundingSphere(); A.ossos = K.ossosF || (K.ossosF = K.ossos.map(([n, p, x, y, z]) => { const f = T(n), q = [x, y, z]; if (f && !/^[at]2/.test(n)) f(q); return [n, p, q[0] * F.corpo, sobe(F, q[1]), q[2]]; }));
  }
  const noRosto = (R, [x, y, z]) => { const e = R.esc || 1, a = S(R.incl), b = C(R.incl); return [x * e, R.pos[1] + (y * b - z * a) * e, R.pos[2] + (y * a + z * b) * e]; };
  function bicho(id, K) { const E = K.E; if (E && E.rosto) { const R = E.rosto, o = noRosto(R, R.olho), q = noRosto(R, R.queixo); E.olho = [o[1], o[2]]; E.queixo = [q[1], q[2]]; } if (K.forte) K.sela -= YB * (1 - K.forte.baixa); BICHO[id] = K; }
  /* peso da cauda pelos três ossos */
  const pesoRabo = E => { const [a, b, c] = E.cauda, pr = (p, q, y, z) => { const dy = q[0] - p[0], dz = q[1] - p[1]; return ((y - p[0]) * dy + (z - p[1]) * dz) / (dy * dy + dz * dz); }; return (x, y, z) => { const u = pr(a, b, y, z); if (u < .05) return ['quadril', 'cauda1', liso(-.35, .05, u)]; const v = pr(b, c, y, z); return v < .15 ? ['cauda1', 'cauda2', liso(-.35, .15, v)] : ['cauda2', 'cauda3', liso(.65, 1.15, v)]; }; };
  /* tufo: uma mecha nascida na pele. fileiras: várias voltas delas, como pelo, escama ou chama */
  function tufo(p, pl, W, t, a, l, lg, mat, o = {}) { const q = pl.pt(t, a, o.fora === undefined ? -.01 : o.fora), d = q.T.clone().multiplyScalar(o.frente ? 1 : -1).addScaledVector(q.n, o.solta === undefined ? .35 : o.solta); if (o.cai) d.y -= o.cai; const b = W ? W(q.p.x, q.p.y, q.p.z) : null, r = p(o.osso || 'corpo', crava(lamina(l, lg, o.curva === undefined ? .12 : o.curva, o.N || 3, o.onda || 0, o.quilha, !!o.dupla), q.p, d, q.n), mat); if (b) r.w = () => b; return q; }
  function fileiras(p, pl, W, rd, o) { o.ts.forEach((t, i) => { const n = typeof o.n === 'function' ? o.n(i) : o.n; for (let k = 0; k < n; k++) { const a = mix(o.a0, o.a1, (k + .5 + (i % 2) * .5 - .25) / n) + (rd() - .5) * .08, l = (typeof o.l === 'function' ? o.l(t, a) : o.l) * (.86 + rd() * .28), m = typeof o.mat === 'function' ? o.mat(a, i, rd) : o.mat; tufo(p, pl, W, t, a, l, (o.lg || l * .5), m, o); } }); }

  // ---------------- criar e animar
  const G_CHAO = new THREE.PlaneGeometry(4.6, 5.4).rotateX(-PI / 2);
  /* 01/01: quem comprava recebia a do nível 1, pelada, e o cartão da loja mostrava a crescida. Agora a do nível 1 já vem com arreio, armadura e enfeite (o que
     era do nível 4 para o 5) e cada nível soma até o 10 */
  const vestida = n => n >= 10 ? 10 : 4.4 + n * .6;
  function criar(id, n = 1) {
    const K = BICHO[id]; if (!K) return null; n = cl(Math.round(n) || 1, 1, 10); const A = assar('rara_' + id + n, K.ossos || (K.ossos = ossosQuad(K.E)), K.monta(vestida(n)), { det: 3.2, corte: [.16, .16], luz: .5 }), { sk, O } = (K.forte && !A.forte && (A.forte = 1, encorpa(K, A)), esqueleto(A, true)), raiz = new THREE.Group(); raiz.add(sk); sk.receiveShadow = false;
    const o = { raiz, sk, O, rara: id, K, n, fase: 0, t: Math.random() * 10, abre: 0, piscaT: 2, corre: 0, base: O.corpo.position.y, qz: O.quadril ? O.quadril.position.clone() : null }; if (typeof VFX !== 'undefined') { const c = o.chao = new THREE.Mesh(G_CHAO, new THREE.MeshBasicMaterial({ map: VFX.T.glow, color: (LISTA[id] || { c: [0xffffff] }).c[0], transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 })); c.position.y = .05; c.renderOrder = 1; raiz.add(c); }
    if (K.caixa) { A.geo.boundingBox = new THREE.Box3(V(...K.caixa[0]), V(...K.caixa[1])); A.geo.boundingSphere = A.geo.boundingBox.getBoundingSphere(new THREE.Sphere()); }   /* o corpo chega depois: o tamanho dele já vem dito */
    if (K.arq && typeof SkinsVivas !== 'undefined') { o.arq = SkinsVivas.pega(K.arq); o.pronta = () => !!o.arq.x || !!o.arq.erro; const d = sk.skeleton, sol = d.dispose.bind(d); d.dispose = () => { sol(); if (o.molde) o.molde.skeleton.dispose(); }; }
    if (K.escul && typeof Esculpidas !== 'undefined') { o.escul = Esculpidas.pega(K.escul); o.pronta = () => !!o.escul.x || !!o.escul.erro; const d = sk.skeleton, sol = d.dispose.bind(d); d.dispose = () => { sol(); Esculpidas.larga(o.escul); o.escul = { usos: 1 }; }; }
    o.pernas = K.pes ? K.pes(O) : [{ pe: O.a2e }, { pe: O.a2d }]; return o;
  }
  const chega = (a, b, k) => a + (b - a) * Math.min(1, k);
  function animar(o, dt, mov, vel) {
    if (o.arq && !o.molde) { o.molde = SkinsVivas.bicho(o.arq, o.n, o.sk, o.t); if (o.molde) o.assento = null; } if (o.escul) { Esculpidas.tempo(performance.now() / 1000); if (!o.molde && (o.molde = Esculpidas.veste(o))) o.assento = null; }   /* chegou o corpo: a sela é medida de novo */
    const O = o.O, t = o.t, c = o.corre = chega(o.corre, mov ? Math.min(1, vel / 6) : 0, dt * 7), Q = o.alto || 0; if (Q > .01) o.fase += dt * 6 * Q * (1 - c * .6);
    o.piscaT -= dt; if (o.piscaT < 0) o.piscaT = 2 + Math.random() * 4; if (O.olhos) O.olhos.scale.y = o.piscaT < .11 ? .12 : 1; (o.K.anima || quatro)(o, dt, mov, vel, c, t, o.fase, Q); if (o.K.extra) o.K.extra(o, dt, c, t, o.fase, Q);
  }
  /* quatro patas: passo, trote e galope saem da mesma conta; g = quanto é galope (as duas de trás quase juntas, o lombo dobra) */
  function quatro(o, dt, mov, vel, c, t, f, Q) {
    const O = o.O, A = o.K.anda || {}, g = (A.galope === undefined ? 1 : A.galope) * Math.max(c > .55 ? (c - .55) / .45 : 0, Q * .8), amp = (A.passo || .62) * Math.max(c, Q * .75), dob = A.dobra || 1, ca = Math.max(c, Q * .6);
    const ph = { ae: mix(0, PI + .55, g), ad: mix(PI, PI - .15, g), te: mix(PI, .25, g), td: mix(0, -.25, g) };   /* passo em cruz vira galope */
    O.corpo.position.y = o.base + (Math.abs(S(f)) * .045 * (1 - g) + (S(f * 1 + .6) * .5 + .5) * .13 * g) * ca - .03 * c + S(t * 1.7) * .012 * (1 - c); O.corpo.rotation.set(-S(f + 1.1) * .085 * g * ca + (Q ? -.10 * cl((o.vy || 0) / 9, -1, 1) * Q : 0), 0, S(f) * .03 * (1 - g) * ca + S(t * .6) * .012 * (1 - c)); O.quadril.rotation.x = (S(f + .2) * .16 * g - .0) * ca; O.quadril.rotation.y = S(f) * .05 * (1 - g) * ca;
    for (const L of ['e', 'd']) { let h = f + ph['a' + L], s = S(h), k = C(h), r = Math.max(0, k); O['a0' + L].rotation.x = -s * amp * (1 + .15 * g) - .03 * c; O['a1' + L].rotation.x = (r * 1.25 + .05) * amp * 1.35 * dob; O['a2' + L].rotation.x = (r * .85 - Math.max(0, -s) * .25) * amp; h = f + ph['t' + L]; s = S(h); k = C(h); r = Math.max(0, k); O['t0' + L].rotation.x = -s * amp * (1.05 + .1 * g) - .06 * g * c; O['t1' + L].rotation.x = (r * 1.0 - Math.max(0, s) * .30) * amp * 1.2 * dob; O['t2' + L].rotation.x = (r * .8 - Math.max(0, s) * .2) * amp; }
    /* pescoço e cabeça: no galope estica e balança; parado, olha em volta */
    const ol = (S(t * .43) * .45 + S(t * 1.3) * .08) * (1 - c), nod = S(f + 2.2) * .09 * ca, est = A.estica === undefined ? .22 : A.estica; O.p1.rotation.set(est * c + nod + S(t * 1.7) * .012, ol * .35, 0); O.p2.rotation.set(est * .3 * c - nod * .4, ol * .4, 0); O.cab.rotation.set(-est * 1.05 * c - nod * .5 + S(t * 1.1) * .03 * (1 - c), ol * .5, S(t * .5) * .05 * (1 - c)); const br = S(t * .33) > .97 ? Math.max(0, S(t * 9)) : 0; O.boca.rotation.x = chega(O.boca.rotation.x, br * .35 + (A.boca || .08) * c, dt * 12);
    /* cauda */
    const k0 = A.cauda || 0; O.cauda1.rotation.set(k0 * c + S(f) * .07 * ca + S(t * 1.2) * .03, S(t * .9) * .16 * (1 - c) + S(f) * .08 * c, 0); O.cauda2.rotation.set(k0 * .3 * c + S(f - .8) * .10 * ca, S(t * .9 - .7) * .20 * (1 - c) + S(f - .7) * .10 * c, 0); O.cauda3.rotation.set(S(f - 1.6) * .14 * ca, S(t * .9 - 1.5) * .26 * (1 - c) + S(f - 1.4) * .14 * c, 0);
    if (O.asae) asa(o, dt, c, t, f, Q);
  }
  /* asas: paradas, dobradas nas costas; correndo, abrem um pouco; no alto, batem */
  function asa(o, dt, c, t, f, Q) {
    const O = o.O, A = o.abre = chega(o.abre, Math.max((o.K.anda || {}).asa0 || 0, c * .55, Q), dt * 3), bt = o.bk === undefined ? .5 : o.bk || 0, F = Q > .1 ? o.bf || f : f, bat = S(F) * (Q > .1 ? .15 + .55 * bt : .14 * c);
    for (const s of [1, -1]) { const L = s > 0 ? 'e' : 'd'; O['asa' + L].rotation.set(.10 * A, 0, -s * (mix(.12, 1.25, A) + bat * A * 1.1) - s * S(t * 1.3) * .015); O['pun' + L].rotation.set(0, 0, -s * (bat * .5 * A + .10 * A)); for (let k = 0; k < 4; k++) { const fe = .62 + k * .07, ab = [-1.15, -.55, .02, .55][k]; O['d' + k + L].rotation.x = ANG[k] - mix(fe, ab, A) + S(t * 1.6 + k) * .01 - S(F - .8) * .05 * k * A; } }
  }
  // ---------------- a loja: nome, raridade (3 lendária, 5 mítica), cor, rastro e aura de cada uma
  /* ef: rastro = [desenho, tamanho, subida, peso, vida]; aura igual, a partir do nível 4. som = tom da pisada (0 = não pisa) */
  const LISTA = {
    quimera: { n: 'Quimera do Cisma', r: 5, cor: 0x7a2a9a, c: [0xd060ff, 0x3a2a60], tr: ['feather', .42, .5, 1.2, 1.1], au: ['spark', .22, 1.2, 0, 1], som: .86, vista: { g: .60, a: .07 }, d: 'Leão, cabra e serpente discutindo o caminho. Todas concordam com você.' },
    draco: { n: 'Draco Rubro', r: 5, cor: 0xa02010, c: [0xff7a20, 0xffd060], tr: ['spark', .30, 1.4, -1, .9], au: ['spark', .20, 1.6, -.5, 1.1], som: .78, d: 'O último ovo da ninhada chocou no colo de quem não correu.' },
    arraia: { n: 'Arraia das Profundezas', r: 5, cor: 0x1a5a9a, c: [0x60f0ff, 0xa890ff], tr: ['glow', .22, .6, -.8, 1.4], au: ['glow', .16, .9, -.6, 1.6], som: 0, vista: { g: .52, a: .36 }, d: 'Nada no ar como se o mar nunca tivesse ido embora.' },
    tartaruga: { n: 'Tartaruga-Fortaleza', r: 5, cor: 0x5a6a30, c: [0x8affd8, 0xc8b070], tr: ['smoke', .60, .4, 0, .8], au: ['spark', .18, 1, 0, 1.2], som: .62, d: 'Carrega um forte inteiro nas costas e ainda chega na hora.' },
    corcel: { n: 'Corcel de Cinzas', r: 3, cor: 0x8a2a10, c: [0xff6a1a, 0xffc850], tr: ['spark', .30, 1.3, -1.2, .8], au: ['spark', .20, 1.6, -.6, 1], som: 1.22, d: 'Tudo queimou. Ele achou bom e continuou correndo.' },
    lobo: { n: 'Lobo da Lua Negra', r: 3, cor: 0x2a3a7a, c: [0xa8c8ff, 0xffffff], tr: ['glow', .20, .5, 0, 1], au: ['spark', .18, .8, 0, 1.3], som: 1.1, d: 'Só aparece quando a lua não vem. É ele que está com ela.' },
    cervo: { n: 'Cervo da Floresta Morta', r: 3, cor: 0x2a5a2a, c: [0x6a9a3a, 0x7affb0], tr: ['leaf', .30, .7, 1, 1.2], au: ['glow', .15, .8, -.4, 1.6], som: 1.28, d: 'Onde ele pisa, a floresta lembra de ser verde.' },
    carneiro: { n: 'Carneiro de Cristal', r: 3, cor: 0x3a6aa8, c: [0x9ae0ff, 0xb48af0], tr: ['spark', .30, .9, 2, .8], au: ['spark', .20, .7, 0, 1.2], som: 1.16, d: 'Dormiu mil anos numa gruta e acordou com a gruta no corpo.' },
    pantera: { n: 'Pantera do Vazio', r: 3, cor: 0x4a1a7a, c: [0xb060ff, 0x2a0a50], tr: ['smoke', .62, .3, 0, .9], au: ['spark', .20, 1, 0, 1], som: 1.04, d: 'Você não ouve ela chegar. Ela gosta assim.' },
    escorpiao: { n: 'Escorpião de Kharum', r: 3, cor: 0x8a6a2a, c: [0xd8b070, 0x50f0e8], tr: ['smoke', .58, .4, 0, .8], au: ['spark', .18, .9, 0, 1.1], som: 1.35, vista: { g: .74, a: .16, pe: 2.1 }, d: 'O deserto mandou o guarda dele. E o guarda gostou de você.' },
  };
  /* rastro, aura e luz no chão. solta e M: a vitrine da loja usa as mesmas contas no palco dela (M = matriz de onde saem) */
  const _p = V(0, 0, 0), _v = V(0, 0, 0), rn = (a, b) => a + Math.random() * (b - a);
  function pinga(o, dt, mov, solta, mat) {
    const L = LISTA[o.rara], n = o.n, leve = TOUCH ? .6 : 1; if (!L || typeof VFX === 'undefined') return; solta = solta || VFX.particle; const c = o.corre, sai = (T, x, y, z, v) => solta(_p.set(x, y, z).applyMatrix4(mat).clone(), L.c[Math.random() < .6 ? 0 : 1], { map: VFX.T[T[0]], size: T[1] * rn(.7, 1.3) * (1 + .03 * n), v: _v.set(rn(-.4, .4), T[2] * rn(.6, 1.3), rn(-.4, .4)).clone(), g: T[3], drag: .8, life: T[4] * rn(.8, 1.2), spin: T[0] !== 'glow', grow: T[0] === 'smoke' ? 1 : 0, op: T[0] === 'smoke' ? .5 : .85 });
    const alto = o.K.voa ? 1.1 : .25; if (mov && Math.random() < dt * (10 + 1.4 * n) * c * leve) sai(L.tr, rn(-.35, .35), rn(alto * .4, alto + .5), rn(-1.3, -.6)); if (n >= 4 && Math.random() < dt * (2 + .7 * n) * leve) { const a = rn(0, 6.28); sai(L.au, S(a) * 1.0, rn(.1, 1.4), C(a) * 1.3); }
    if (o.chao) { o.chao.material.opacity = (.05 + .022 * n) * (.85 + .15 * S(o.t * 2)) * (o.alto > .2 ? 0 : 1); o.chao.visible = n >= 3; }
  }
  const SELA = id => BICHO[id] ? BICHO[id].sela : 2.02;
  /* a altura de quem monta acompanha o lombo */
  const altura = o => SELA(o.rara) + o.O.corpo.position.y - o.base;
  return { BICHO, LISTA, criar, animar, pinga, SELA, altura, pele, kit: { M, B, pele, yz, lamina, crava, w, arreio, ossosQuad, pesosQuad, pesoPerna, pernas, casco, pata, rosto, olho, asas, bicho, pesoRabo, tufo, fileiras, mix, cl, chega } };
})();
