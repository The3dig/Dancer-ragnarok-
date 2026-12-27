// =====================================================================
//  🐦 Valtrion, a Ave de Guerra Celeste, esculpida (24/12). A montaria era feita de bolas e cones; agora sai do mesmo ateliê
//  dos monstros e do povo (pintura3d.js): uma malha só com ossos, penas em fileiras, asas que abrem em leque, armadura e cauda
//  comprida com olhos de cristal. Criada para o jogo (homenagem ao Balhulk), não está no livro.
//   - criar() → { raiz, O (ossos), pernas, bandeira... }; animar(o, dt, mov, vel). Quem monta, desce e faz som é o montaria.js.
//   - Medidas em metros, frente para +z; a sela fica em y = 2,1 (Montaria.SELA).
// =====================================================================
'use strict';
const Valtrion3D = (() => {
  const { M, B, GEO, V, afila, placa, molda, domo, aro, assar, esqueleto, liso, sorteio } = Pintura3D, PI = Math.PI;
  const lerp = (L, t) => { for (let i = 1; i < L.length; i++) if (t <= L[i][0]) { const a = L[i - 1], b = L[i], k = (t - a[0]) / (b[0] - a[0]); return a[1] + (b[1] - a[1]) * k; } return L[L.length - 1][1]; };

  // ---------------- o corpo: um caminho da cauda à nuca, com largura e altura em cada ponto; as penas nascem em cima dele
  const CAM = new THREE.CatmullRomCurve3([[0, 1.78, -1.04], [0, 1.68, -.62], [0, 1.60, -.10], [0, 1.64, .38], [0, 1.88, .74], [0, 2.24, .85], [0, 2.60, .79], [0, 2.90, .85], [0, 3.04, 1.0]].map(q => V(...q)));
  const RX = [[0, .08], [.1, .22], [.22, .39], [.36, .47], [.48, .46], [.56, .37], [.64, .25], [.74, .18], [.86, .15], [1, .13]], RY = [[0, .08], [.1, .22], [.22, .41], [.36, .49], [.48, .50], [.56, .41], [.64, .27], [.74, .19], [.86, .155], [1, .135]];
  /* ponto da pele: t ao longo do corpo, a em volta (0 = costas e nuca, π = barriga e garganta), solto para fora em 'fora' */
  function pele(t, a, fora = 0) {
    const c = CAM.getPointAt(t), T = CAM.getTangentAt(t), S = V(1, 0, 0), U = T.clone().cross(S), rx = lerp(RX, t), ry = lerp(RY, t), s = Math.sin(a), k = Math.cos(a), n = S.clone().multiplyScalar(s / rx).addScaledVector(U, k / ry).normalize();
    return { p: c.addScaledVector(S, s * rx).addScaledVector(U, k * ry).addScaledVector(n, fora), n, T };
  }
  /* pedaço de pele (corpo, manta, placa da armadura): grade entre t0..t1 e a0..a1 */
  function retalho(t0, t1, a0, a1, fora, nt, na, f = null) {
    const pos = [], ind = []; for (let i = 0; i <= nt; i++) for (let j = 0; j <= na; j++) { const u = i / nt, v = j / na, q = f ? f(u, v) : [u, v, 0], s = pele(t0 + (t1 - t0) * q[0], a0 + (a1 - a0) * q[1], fora + (q[2] || 0)); pos.push(s.p.x, s.p.y, s.p.z); }
    for (let i = 0; i < nt; i++) for (let j = 0; j < na; j++) { const a = i * (na + 1) + j, b = a + na + 1; ind.push(a, b, a + 1, b, b + 1, a + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(ind); g.computeVertexNormals(); return g;
  }
  /* pena: nasce em 0, cresce em +y, virada para +z, com quilha no meio; de..1 faz só a ponta (a parte dourada) */
  const PERFIL = [[0, .24], [.14, .74], [.38, 1], [.64, .97], [.85, .66], [1, .04]];
  function pena(l, w, curva = .1, de = 0, gordo = 1) {
    const N = de ? 3 : l < .37 ? 3 : 5, pos = [], ind = []; for (let i = 0; i <= N; i++) { const t = de + (1 - de) * i / N, m = lerp(PERFIL, t) * w * .5 * gordo, y = t * l, z = -curva * t * t * l; pos.push(-m, y, z, 0, y, z + w * .13 * (1 - t * .7), m, y, z); }
    for (let i = 0; i < N; i++) { const a = i * 3; ind.push(a, a + 1, a + 3, a + 1, a + 4, a + 3, a + 1, a + 2, a + 4, a + 2, a + 5, a + 4); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(ind); g.computeVertexNormals(); return g;
  }
  /* põe uma forma que cresce em +y no ponto o, apontada para d e virada para n */
  const EIXO = new THREE.Matrix4();
  function crava(g, o, d, n) { const y = V(d[0], d[1], d[2]).normalize(), z = V(n[0], n[1], n[2]); z.addScaledVector(y, -z.dot(y)).normalize(); const x = y.clone().cross(z); return g.applyMatrix4(EIXO.makeBasis(x, y, z).setPosition(o[0], o[1], o[2])); }
  /* fita comprida (pluma da cauda): segue os pontos, deitada, com quilha */
  function fita(pts, larg, n = 11, sobe = 0, quilha = .26) {
    const c = new THREE.CatmullRomCurve3(pts.map(q => V(...q))), pos = [], ind = []; for (let i = 0; i <= n; i++) { const t = i / n, p = c.getPoint(t), T = c.getTangent(t), S = V(0, 1, 0).cross(T).normalize(), U = T.clone().cross(S), m = larg(t) * .5; p.addScaledVector(U, sobe); pos.push(p.x - S.x * m, p.y - S.y * m, p.z - S.z * m, p.x + U.x * m * quilha, p.y + U.y * m * quilha, p.z + U.z * m * quilha, p.x + S.x * m, p.y + S.y * m, p.z + S.z * m); }
    for (let i = 0; i < n; i++) { const a = i * 3; ind.push(a, a + 3, a + 1, a + 1, a + 3, a + 4, a + 1, a + 4, a + 2, a + 2, a + 4, a + 5); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(ind); g.computeVertexNormals(); return g;
  }

  // ---------------- ossos (posição de descanso; asa fechada)
  const OSSOS = [['corpo', -1, 0, 1.6, 0], ['p1', 0, 0, 1.96, .76], ['p2', 1, 0, 2.30, .85], ['p3', 2, 0, 2.64, .79], ['cab', 3, 0, 2.96, .90], ['bico', 4, 0, 3.0, 1.12], ['olhos', 4, 0, 3.085, 1.10], ['crista', 4, 0, 3.2, .92], ['cauda1', 0, 0, 1.78, -1.0], ['cauda2', 8, 0, 1.76, -1.65], ['cauda3', 9, 0, 1.52, -2.3]];
  for (const s of [1, -1]) { const L = s > 0 ? 'e' : 'd', b = OSSOS.length; OSSOS.push(['asa' + L, 0, .40 * s, 2.04, .40]); for (let k = 0; k < 5; k++) OSSOS.push(['l' + L + k, b, .49 * s, 1.96, .46]); const c = OSSOS.length; OSSOS.push(['coxa' + L, 0, .29 * s, 1.50, -.06], ['tarso' + L, c, .33 * s, .74, -.17], ['pe' + L, c + 1, .34 * s, .11, .08]); }
  const pesoCorpo = (x, y, z) => z < .35 || y < 1.9 ? ['corpo', 'p1', 0] : y < 2.22 ? ['corpo', 'p1', liso(1.9, 2.18, y)] : y < 2.52 ? ['p1', 'p2', liso(2.22, 2.48, y)] : y < 2.84 ? ['p2', 'p3', liso(2.52, 2.8, y)] : ['p3', 'cab', liso(2.84, 3.0, y)];
  const pesoCauda = (x, y, z) => z > -1.9 ? ['cauda1', 'cauda2', liso(-1.25, -1.85, z)] : ['cauda2', 'cauda3', liso(-1.95, -2.5, z)];

  /* X: cores do nível dela (Ninho.PAL); a crista e a cauda ganham plumas conforme cresce */
  const BASE = { n: 1, deg: [0xdfe8f4, 0xb8cde8, 0x7fa6d4, 0x447ab8, 0x245796, 0x183d72, 0x102a54], cri: 0x7fe4ff, luz: 0x2fb8ff, manta: 0xa3182c, aco: 0x35588c, ouro: 0xd49e34, pena: 0xd0982e };
  const monta = X => p => {
    const rd = sorteio(77), DEG = X.deg.map(c => M(c, { tx: 'pano', ...(X.n >= 9 ? { emissive: c, emissiveIntensity: X.n >= 10 ? .10 : .04 } : {}) })), [prata, , claro, , azul, , noite] = DEG, ouroP = M(X.pena, { tx: 'pano', ...(X.n >= 5 ? { emissive: X.pena, emissiveIntensity: .04 * X.n } : {}) }), ouro = M(X.ouro, { tx: 'metal', metalness: .8, roughness: .35 }), bronze = M(0x7a4c16, { tx: 'metal', metalness: .7 }), aco = M(X.aco, { tx: 'metal', metalness: .8 }), chifre = M(0x5a3a18, { tx: 'lisa' });
    const cristal = M(X.cri, { tx: 'gelo', emissive: X.luz, emissiveIntensity: .6 + .07 * X.n }), couro = M(0x6e2f1c, { tx: 'pele' }), tecido = M(X.manta, { tx: 'pano' }), casco = M(0x3c3a58, { tx: 'pele' }), bico = M(0xcc902e, { tx: 'lisa' }), garra = M(0xd8a43c, { tx: 'metal', metalness: .6 }), preto = M(0x0a1022, { tx: 'lisa' });
    const w = (q, f) => { q.w = f; return q; };
    /* pena com ponta: a mesma pena, só do fim, um fio por cima */
    const penaD = (osso, o, d, n, l, larg, curva, mat, ponta, peso, de = .72) => { const q = p(osso, crava(pena(l, larg, curva), o, d, n), mat); if (peso) q.w = peso; if (ponta) { const e = V(...n).normalize().multiplyScalar(.007), r = p(osso, crava(pena(l, larg, curva, de, 1.12), [o[0] + e.x, o[1] + e.y, o[2] + e.z], d, n), ponta); if (peso) r.w = peso; } };

    /* ---- tronco e pescoço numa pele só, que dobra */
    w(p('corpo', retalho(0, 1, 0, PI * 2, 0, 26, 18), noite), pesoCorpo);
    /* fileiras de penas: do peito para trás; no pescoço, do alto para baixo. Barriga e garganta prateadas */
    w(p('corpo', retalho(.05, .62, PI - 1.15, PI + 1.15, .004, 14, 8), DEG[1]), pesoCorpo); w(p('corpo', retalho(.60, 1, PI - 1.0, PI + 1.0, .004, 12, 6), DEG[1]), pesoCorpo); for (const s of [-1, 1]) w(p('corpo', retalho(.60, 1, PI + s * 1.0, PI + s * 1.75, .003, 12, 4), DEG[3]), pesoCorpo);
    /* degradê: prata na garganta e na barriga, azul do lado, noite nas costas */
    const tomDe = c => DEG[Math.max(0, Math.min(6, Math.round(c * 2.35 + (rd() - .5) * .5)))];
    const fileira = (t, n, l, larg, curva, ini, fim, solta = .22) => { for (let k = 0; k < n; k++) { const a = ini + (fim - ini) * (k + .5) / n + (rd() - .5) * .04, s = pele(t, a, .008), d = s.T.clone().multiplyScalar(-1).addScaledVector(s.n, solta); penaD('corpo', s.p.toArray(), d.toArray(), s.n.toArray(), l * (.95 + rd() * .1), larg, curva, tomDe(Math.abs(a - PI)), null, pesoCorpo); } };
    [.38, .435, .49, .545, .595, .64].forEach((t, i) => fileira(t, 17 - (i > 3 ? i - 2 : 0), .36 - i * .024, .235 - i * .02, .10, .45 + (i % 2) * .16, PI * 2 - .45 + (i % 2) * .16));
    [.12, .18, .24, .30].forEach((t, i) => fileira(t, 7, .36, .235, .08, PI - 1.15, PI + 1.15, .14));
    for (let i = 0; i < 9; i++) fileira(.675 + i * .034, 12 - (i >> 1), .24 - i * .010, .112 - i * .004, .08, (i % 2) * .26, PI * 2 + (i % 2) * .26, .16);
    /* juba: penas compridas descendo pela nuca */
    for (let i = 0; i < 7; i++) { const t = .93 - i * .038, s = pele(t, (i % 2 ? .28 : -.28), .01), d = s.T.clone().multiplyScalar(-1).addScaledVector(s.n, .62); penaD('corpo', s.p.toArray(), d.toArray(), s.n.toArray(), .46 + i * .02, .16, .30, noite, ouroP, pesoCorpo, .66); }

    /* ---- armadura do peito: lâminas de aço azul com beira de ouro que se cobrem como penas, nervura, arabescos e a joia */
    const ponta = f => (u, v) => { const c = 1 - Math.abs(v * 2 - 1); return [u - (1 - u) * f * c, v, .014 * Math.sin(u * PI) + .030 * Math.pow(c, 5) * (1 - u * .5)]; };
    for (const [a, b, l, f, y] of [[.455, .522, .62, .55, .040], [.500, .568, .86, .50, .058], [.546, .614, 1.08, .46, .076]]) { w(p('corpo', retalho(a - .006, b, PI - l - .05, PI + l + .05, y, 3, 12, ponta(f)), ouro), pesoCorpo); w(p('corpo', retalho(a + .008, b - .004, PI - l + .02, PI + l - .02, y + .010, 3, 12, ponta(f)), aco), pesoCorpo); for (const s of [-1, 1]) for (const k of [.45, .8]) { const q = pele((a + b) / 2, PI + s * l * k, y + .024); w(p('corpo', GEO.sph, ouro, q.p.x, q.p.y, q.p.z, .016, .016, .016), pesoCorpo); } }
    w(p('corpo', retalho(.600, .672, PI - 2.1, PI + 2.1, .070, 4, 18, ponta(.34)), ouro), pesoCorpo); w(p('corpo', retalho(.614, .664, PI - 1.95, PI + 1.95, .082, 3, 18, ponta(.3)), aco), pesoCorpo); w(p('corpo', retalho(.664, .682, PI - 2.2, PI + 2.2, .086, 2, 18), ouro), pesoCorpo);
    for (const s of [-1, 1]) { const Q = (t, a, y = .104) => pele(t, PI + s * a, y).p.toArray(); w(p('corpo', afila([Q(.632, .16), Q(.650, .42), Q(.636, .78), Q(.624, .98), Q(.640, 1.12), Q(.650, 1.0)], .013, .005, 14, 5), ouro), pesoCorpo); w(p('corpo', afila([Q(.580, .22, .100), Q(.592, .50, .100), Q(.578, .74, .100), Q(.570, .60, .100)], .011, .004, 10, 5), ouro), pesoCorpo); }
    { const q = pele(.606, PI, .118), n = q.n; p('corpo', crava(aro(.17, 18).scale(.115, .115, .135), q.p.toArray(), n.toArray(), [1, 0, 0]), ouro); p('corpo', crava(new THREE.OctahedronGeometry(1, 0).scale(.082, .055, .105), q.p.toArray(), n.toArray(), [1, 0, 0]), cristal); }

    /* ---- sela de cavaleiro: manta com barra de ouro, assento, encosto e o cinto que passa por baixo */
    p('corpo', retalho(.155, .465, -1.22, 1.22, .030, 6, 12), ouroP); p('corpo', retalho(.172, .448, -1.13, 1.13, .046, 6, 12), tecido); for (const s of [-1, 1]) for (let k = 0; k < 6; k++) { const q = pele(.18 + k * .052, s * 1.24, .035); p('corpo', GEO.cone, ouroP, q.p.x + s * .01, q.p.y - .05, q.p.z, .028, .10, .028, PI, 0, 0); }
    p('corpo', molda(new THREE.SphereGeometry(1, 14, 8), v => { v.y = Math.max(-.6, v.y) + v.z * v.z * .75; }), couro, 0, 2.115, -.10, .27, .072, .36);
    p('corpo', placa([[-.27, 0], [-.30, .16], [-.16, .30, 0, .33], [.16, .30, .30, .16], [.27, 0]].map((q, i) => q), .05, .012), couro, 0, 2.10, -.45, 1, 1, 1, -.32); p('corpo', afila([[-.28, 2.12, -.455], [-.27, 2.27, -.50], [0, 2.42, -.55], [.27, 2.27, -.50], [.28, 2.12, -.455]], .022, .022, 12, 6), ouro);
    p('corpo', afila([[-.17, 2.09, .27], [0, 2.24, .30], [.17, 2.09, .27]], .032, .032, 8, 6), ouro); p('corpo', GEO.sph, ouro, 0, 2.27, .30, .05, .05, .05); p('corpo', retalho(.315, .345, 1.15, PI * 2 - 1.15, .034, 1, 14), couro);
    p('corpo', afila([[-.30, 2.06, -.50], [-.33, 2.7, -.62], [-.35, 3.42, -.73]], .024, .018, 6, 6), bronze); p('corpo', GEO.crystal, cristal, -.352, 3.50, -.742, .26, .46, .26);

    /* ---- asas fechadas ao longo do corpo: rêmiges por dentro, secundárias e coberteiras por cima, em cinco ossos que abrem em leque */
    for (const s of [1, -1]) {
      const L = s > 0 ? 'e' : 'd', n = [s, .10, .16], leque = u => { const k = Math.min(3, Math.floor(u * 4)); return ['l' + L + k, 'l' + L + (k + 1), u * 4 - k]; };
      const f = (u, x, y, z, ang, l, larg, mat, ponta, cur = .06, de = .74) => { const W = leque(u); penaD('l' + L + '0', [x * s, y, z], [-.17 * s, -Math.sin(ang), -Math.cos(ang)], n, l, larg, cur, mat, ponta, () => W, de); };
      for (let j = 0; j < 11; j++) f(j / 10, .472 + j * .0035, 1.99 - j * .033, .40 - j * .011, j * .033, 1.22 + .46 * Math.sin((j + 1.5) / 12 * PI * .92), .255, j % 2 ? noite : DEG[5], ouroP);
      for (let j = 0; j < 9; j++) f(j / 8, .524 + j * .003, 2.0 - j * .040, .43 - j * .010, .02 + j * .040, .82 + .12 * Math.sin(j / 8 * PI), .24, j % 2 ? azul : DEG[3], ouroP);
      for (let j = 0; j < 8; j++) f(j / 7, .558, 2.01 - j * .046, .45, .04 + j * .048, .48, .21, j % 2 ? DEG[3] : claro, prata, .06, .82);
      for (let j = 0; j < 7; j++) f(j / 6, .582, 2.01 - j * .052, .47, .05 + j * .052, .28, .18, j % 2 ? claro : DEG[1], null);
      /* ombreira em duas camadas e a garra do pulso */
      p('asa' + L, molda(domo(14, 5), v => { v.x *= 1 + v.z * .15; }), ouro, .47 * s, 1.93, .47, .15, .17, .25, 0, 0, -1.12 * s); p('asa' + L, molda(domo(14, 5), v => { v.x *= 1 + v.z * .15; }), aco, .505 * s, 1.955, .50, .115, .155, .18, 0, 0, -1.12 * s);
      p('asa' + L, afila([[.56 * s, 1.95, .60], [.63 * s, 2.03, .72], [.62 * s, 2.15, .78]], .042, .006, 6, 6), garra); p('asa' + L, GEO.crystal, cristal, .645 * s, 1.96, .52, .16, .24, .16);
    }

    /* ---- pernas de corredora: calça de penas, canela de escama com greva de ouro, três dedos e a espora */
    for (const s of [1, -1]) {
      const L = s > 0 ? 'e' : 'd', cx = 'coxa' + L, tr = 'tarso' + L, pe = 'pe' + L;
      p(cx, afila([[.28 * s, 1.58, -.10], [.34 * s, 1.24, .13], [.345 * s, .96, .02], [.33 * s, .72, -.17]], .27, .066, 11, 10, t => 1 - .22 * Math.sin(t * PI)), azul);
      for (let i = 0; i < 3; i++) for (let k = 0; k < 8; k++) { const a = k / 8 * PI * 2 + i * .35, y = 1.36 - i * .17, r = .215 - i * .032, x = .335 * s + Math.sin(a) * r, z = .085 - i * .03 + Math.cos(a) * r * 1.1; penaD(cx, [x, y, z], [Math.sin(a) * .16 - .02 * s, -1, Math.cos(a) * .10 - .22], [Math.sin(a), .1, Math.cos(a)], .34 - i * .03, .17, .06, [DEG[5], azul, DEG[3]][i], i === 2 ? ouroP : null); }
      p(tr, afila([[.33 * s, .77, -.18], [.336 * s, .44, -.055], [.34 * s, .09, .075]], .074, .062, 8, 8), casco); for (let k = 0; k < 5; k++) p(tr, GEO.sph, casco, .336 * s, .62 - k * .115, -.06 + k * .045, .052, .036, .034, -.36);
      p(tr, placa([[-.062, 0], [-.085, .26], [-.05, .36], [0, .44], [.05, .36], [.085, .26], [.062, 0]], .03, .010), ouro, .338 * s, .235, .072, 1, 1, 1, -.36); p(tr, placa([[-.03, .03], [0, .36], [.03, .03]], .02, .006), aco, .338 * s, .25, .098, 1, 1, 1, -.36);
      p(tr, afila([[.33 * s, .75, -.22], [.33 * s, .80, -.33], [.33 * s, .90, -.37]], .032, .004, 5, 6), garra); p(tr, GEO.sph, ouro, .332 * s, .745, -.165, .082, .082, .082);
      p(pe, GEO.sph, casco, .34 * s, .095, .085, .075, .06, .085); for (const [a, l, r] of [[-.52, .25, .040], [0, .30, .045], [.52, .25, .040], [PI, .13, .034]]) { const dx = Math.sin(a), dz = Math.cos(a), P = (d, y) => [.34 * s + dx * d, y, .085 + dz * d]; p(pe, afila([P(.02, .10), P(l * .55, .105), P(l, .045)], r, r * .72, 6, 6), casco); p(pe, afila([P(l * .92, .055), P(l * 1.22, .062), P(l * 1.42, .004)], r * .72, .004, 5, 6), garra); }
    }

    /* ---- cauda: penas curtas na raiz e sete plumas compridas com filete de luz e um olho de cristal na ponta */
    for (let k = 0; k < 9; k++) { const x = (k - 4) * .15; penaD('cauda1', [x * .28, 1.80 - Math.abs(k - 4) * .012, -.86], [x, .06 - Math.abs(x) * .1, -1], [x * .3, 1, .1], .62 - Math.abs(k - 4) * .035, .24, .08, k % 2 ? azul : claro, ouroP); }
    const NC = X.n >= 8 ? 5 : X.n >= 4 ? 4 : 3, CC = 1 + .035 * (X.n - 1); for (let i = -NC; i <= NC; i++) { const m = Math.abs(i), e = 3.4 / (NC + .4), pts = [[.035 * i * e, 1.79 + m * .006, -.95], [.13 * i * e * CC, 1.93 - m * .03, -.95 - .60 * CC], [.25 * i * e * CC, 1.72 - m * .07, -.95 - 1.25 * CC], [.37 * i * e * CC, 1.30 - m * .03, -.95 - (1.91 - m * .17) * CC]], la = t => .085 + .115 * Math.sin(Math.min(1, t * 1.02) * PI * .86) + (t > .8 ? .05 * Math.sin((t - .8) / .2 * PI) : 0);
      w(p('cauda1', fita(pts, t => la(t) * 1.24, 11, -.022, .20), ouroP), pesoCauda); w(p('cauda1', fita(pts, la, 11, 0, .20), m % 2 ? azul : DEG[5]), pesoCauda); w(p('cauda1', fita(pts, t => .014 + .020 * t, 11, .024), cristal), pesoCauda);
      const [x, y, z] = pts[3], fim = V(...pts[3]).sub(V(...pts[2])).normalize(), nn = [0, -fim.z, fim.y]; w(p('cauda1', crava(pena(.34, .27, .02), [x - fim.x * .24, y - fim.y * .24 + .02, z - fim.z * .24], fim.toArray(), nn), ouroP), pesoCauda); w(p('cauda1', crava(pena(.24, .17, .02), [x - fim.x * .19, y - fim.y * .19 + .036, z - fim.z * .19], fim.toArray(), nn), cristal), pesoCauda); }

    /* ---- cabeça: crânio de rapina, bico em gancho, sobrancelha pesada, elmo com asinhas e a crista */
    p('cab', molda(new THREE.SphereGeometry(1, 16, 11), v => { v.y *= 1 - .10 * v.z; v.x *= 1 - .16 * Math.max(0, v.z); }), azul, 0, 3.065, 1.0, .165, .155, .225); p('cab', GEO.sph, prata, 0, 3.005, 1.055, .128, .098, .165);
    p('cab', afila([[0, 3.055, 1.13], [0, 3.085, 1.27], [0, 3.035, 1.41], [0, 2.905, 1.462]], .105, .010, 10, 10, t => 1 - .10 * Math.sin(t * PI)), bico, 0, 0, 0, .74, 1, 1); p('cab', afila([[0, 3.052, 1.375], [0, 3.0, 1.432], [0, 2.895, 1.466]], .064, .008, 6, 8), chifre, 0, 0, 0, .72, 1, 1); p('bico', afila([[0, 2.985, 1.10], [0, 2.968, 1.23], [0, 2.972, 1.335]], .066, .016, 6, 8), bico, 0, 0, 0, .85, 1, 1); p('cab', GEO.sph, preto, 0, 3.0, 1.20, .055, .026, .10);
    for (const s of [1, -1]) { p('cab', GEO.sph, preto, .050 * s, 3.075, 1.262, .014, .011, .020); p('cab', GEO.sph, preto, .120 * s, 3.082, 1.100, .043, .036, .052); p('olhos', GEO.sph, B(0xffb020), .134 * s, 3.080, 1.112, .031, .026, .036); p('olhos', GEO.sph, B(0x120802), .156 * s, 3.080, 1.126, .012, .017, .016);
      p('cab', afila([[.036 * s, 3.140, 1.235], [.118 * s, 3.122, 1.165], [.180 * s, 3.158, 1.0]], .030, .012, 7, 6), ouro); p('cab', placa([[0, 0], [-.05, .10], [-.17, .30], [-.03, .22], [-.10, .40], [.05, .22], [.07, .06]], .018, .006), ouro, .172 * s, 3.10, .93, .82, .82, .82, -.85, -PI / 2 - .16 * s, 0);
      for (let k = 0; k < 4; k++) penaD('cab', [.10 * s, 3.0 - k * .018, 1.0 - k * .05], [.35 * s, -.55, -.75], [s, .1, .2], .20, .10, .1, k % 2 ? claro : prata, null); }
    p('cab', domo(18, 6), ouro, 0, 3.088, .985, .182, .168, .232, -.10); p('cab', afila([[0, 3.262, .96], [0, 3.225, 1.12], [0, 3.155, 1.235], [0, 3.115, 1.33]], .030, .014, 8, 6), ouro); p('cab', GEO.crystal, cristal, 0, 3.222, 1.150, .16, .22, .16, .7);
    p('cab', afila([[-.178, 3.085, 1.05], [-.165, 3.085, .86], [0, 3.09, .755], [.165, 3.085, .86], [.178, 3.085, 1.05]], .018, .018, 12, 5), bronze);
    [[0, .92, .62], [.30, .78, .48], [-.30, .78, .48], [.62, .62, .30], [-.62, .62, .30], ...(X.n >= 3 ? [[.15, 1.02, .78], [-.15, 1.02, .78]] : []), ...(X.n >= 6 ? [[.46, .92, .62], [-.46, .92, .62]] : []), ...(X.n >= 9 ? [[0, 1.28, .92], [.80, .74, .22], [-.80, .74, .22]] : [])].map(([x, l, y]) => [x, l * (1 + .025 * (X.n - 1)), y]).forEach(([x, l, y], k) => { penaD('crista', [x * .10, 3.235 - Math.abs(x) * .05, .90], [x * .55, y, -.82], [x * .4, .8, .5], l, .16, .34, k ? azul : cristal, k ? cristal : ouroP, null, .58); });
  };

  // ---------------- criar e animar
  function criar(X = BASE) {
    const K = assar('valtrion' + (X.n > 1 ? X.n : ''), OSSOS, monta(X), { det: 3.2, corte: [.16, .16] })   /* corte: de longe somem só as miudezas; com o corte padrão (.36) sumiam a cabeça e os pés */, { sk, O } = esqueleto(K, true), raiz = new THREE.Group(), o = { raiz, sk, O, fase: 0, t: Math.random() * 10, abre: 0, piscaT: 2, corre: 0 };
    raiz.add(sk); raiz.scale.setScalar(1.08); sk.receiveShadow = false; o.pernas = [{ pe: O.pee }, { pe: O.ped }]; o.base = O.corpo.position.y;
    return o;
  }
  const chega = (a, b, k) => a + (b - a) * Math.min(1, k);
  function animar(o, dt, mov, vel) {
    const O = o.O, t = o.t, f = o.fase, c = o.corre = chega(o.corre, mov ? Math.min(1, vel / 6) : 0, dt * 7), S = Math.sin, C = Math.cos;
    /* corpo: a corrida sobe duas vezes por passada; parada, respira e troca o peso de perna */
    O.corpo.position.y = o.base - .05 * c + Math.abs(S(f)) * .13 * c + S(t * 1.9) * .016 * (1 - c); O.corpo.rotation.set(.07 * c + S(f * 2 + .6) * .035 * c, S(f) * .05 * c, S(f) * .055 * c + S(t * .7) * .018 * (1 - c));
    /* pernas: a coxa vai e vem, a canela recolhe quando volta para a frente e o pé fica de lado com o chão */
    ['e', 'd'].forEach((L, i) => { const h = f + i * PI, a = -S(h) * .74 * c, b = (Math.max(0, C(h)) * 1.25 - Math.max(0, S(h)) * .28) * c; O['coxa' + L].rotation.x = a - .07 * c; O['tarso' + L].rotation.x = b; O['pe' + L].rotation.x = -a * .55 - b * .45 + Math.max(0, C(h)) * .5 * c; });
    /* pescoço: na corrida estica para a frente; parada, olha em volta. A cabeça compensa, como nas aves de verdade */
    const olha = (S(t * .45) * .5 + S(t * 1.7) * .1) * (1 - c), nod = S(f * 2) * .045 * c; O.p1.rotation.set(.26 * c + nod + S(t * 1.9) * .015, olha * .35, 0); O.p2.rotation.set(.10 * c - nod * .5, olha * .35, 0); O.p3.rotation.set(-.12 * c - nod * .5, olha * .3, 0); O.cab.rotation.set(-.26 * c + S(t * 1.3) * .03 * (1 - c), olha * .35, S(t * .6) * .06 * (1 - c));
    /* de vez em quando abre o bico e sacode as penas */
    const g = S(t * .37) > .985 ? Math.max(0, S(t * 11)) : 0; O.bico.rotation.x = chega(O.bico.rotation.x, g * .42 + .05 * c, dt * 14);
    o.piscaT -= dt; if (o.piscaT < 0) o.piscaT = 2 + Math.random() * 4; O.olhos.scale.y = o.piscaT < .11 ? .12 : 1;
    /* asas: a dobradiça levanta e os cinco ossos do leque abrem um depois do outro; correndo, batem de leve */
    o.abre = chega(o.abre, mov ? c * (vel > 5 ? 1 : .55) : 0, dt * (mov ? 3.2 : 4.5)); const A = o.abre, bate = S(f * 1.0 + .4) * .16 * A, ajeita = !mov && S(t * .9) > .97 ? S(t * 30) * .05 : 0;
    for (const s of [1, -1]) { const L = s > 0 ? 'e' : 'd'; O['asa' + L].rotation.set(.10 * A, -s * .06 * A, s * (A * 1.80 + bate * 1.6 + ajeita)); O['asa' + L].scale.setScalar(1 + .34 * A); for (let k = 0; k < 5; k++) O['l' + L + k].rotation.x = -(k * .30 + .10) * A * (1 + bate * .25) + S(t * 2.1 + k * .6) * .012; }
    const Q = o.alto || 0; if (Q > .01) {   /* nível 10: asas inteiras abertas, pernas recolhidas, pescoço e cauda na linha do corpo */
      const f = o.bf || 0, bt = o.bk || 0, mx = (a, b) => a + (b - a) * Q, bat = S(f) + .2 * S(2 * f), sobe = Math.max(-1, Math.min(1, (o.vy || 0) / 9)); O.corpo.position.y = mx(O.corpo.position.y, o.base - bat * .16 * bt); O.corpo.rotation.x = mx(O.corpo.rotation.x, .16 - sobe * .24); O.corpo.rotation.z *= 1 - Q;
      for (const s of [1, -1]) { const L = s > 0 ? 'e' : 'd', a = 1.60 + bat * (.10 + .62 * bt); O['asa' + L].rotation.set(mx(O['asa' + L].rotation.x, .16 + .12 * C(f) * bt), mx(O['asa' + L].rotation.y, -s * .10), mx(O['asa' + L].rotation.z, s * a)); O['asa' + L].scale.setScalar(mx(1.0 + .34 * A, 1.72)); for (let k = 0; k < 5; k++) O['l' + L + k].rotation.x = mx(O['l' + L + k].rotation.x, -(.06 + k * .33) - .07 * k * S(f - .9) * bt); O['coxa' + L].rotation.x = mx(O['coxa' + L].rotation.x, .92 + .05 * S(t * 2 + s)); O['tarso' + L].rotation.x = mx(O['tarso' + L].rotation.x, .55); O['pe' + L].rotation.x = mx(O['pe' + L].rotation.x, .7); }
      O.p1.rotation.x = mx(O.p1.rotation.x, .42); O.p2.rotation.x = mx(O.p2.rotation.x, .20); O.p3.rotation.x = mx(O.p3.rotation.x, -.22); O.cab.rotation.x = mx(O.cab.rotation.x, -.42 + sobe * .2); }
    /* cauda e crista: onda que corre para a ponta; na corrida a cauda levanta e esvoaça */
    O.cauda1.rotation.set(.10 - .20 * c + S(t * 1.4) * .035 + S(f * 2) * .05 * c, S(t * .8) * .07 + S(f) * .06 * c, 0); O.cauda2.rotation.set(.04 - .16 * c + S(t * 1.4 - .9) * .055 + S(f * 2 - .9) * .08 * c, S(t * .8 - .8) * .09 + S(f - .8) * .09 * c, 0); O.cauda3.rotation.set(-.10 * c + S(t * 1.4 - 1.8) * .08 + S(f * 2 - 1.8) * .12 * c, S(t * .8 - 1.6) * .11 + S(f - 1.6) * .11 * c, 0);
    O.crista.rotation.x = -.10 * c + S(t * 2.4) * .05 + S(f * 2 - .6) * .07 * c + g * .2;
  }
  return { criar, animar, OSSOS };
})();
