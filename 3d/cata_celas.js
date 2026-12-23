// =====================================================================
//  💀 Os corredores das Catacumbas (24/12). Criado para o jogo, não está no livro.
//   - planta(k, L, ...): decide o que vai em cada parede e canto de um andar (sempre igual para todos: sorteio com semente),
//     devolve tochas, chamas e obstáculos. É só conta, não desenha nada;
//   - cela(PL, i, j): um gerador que levanta um trecho de 28 x 28 m (muro, nicho, pilar, arco, abóbada, piso) aos poucos,
//     para nunca travar, e assa a luz das tochas dele e dos vizinhos que se enxergam.
//  O catacumbas.js pede os trechos que estão à vista e joga fora os que ficaram longe.
// =====================================================================
'use strict';
(() => {
  const { CEL, MC, FACE, PIL, LIVRE, Y0, RV, AV, TOPO, ogiva, liso, fabrica, mt, forma, VELAS, teto } = Cata3D, { TX, sorteio, V } = Pintura3D, PI = Math.PI, T2 = PI * 2, sin = Math.sin, cos = Math.cos, abs = Math.abs;
  const LADO = { o: [1, 0], l: [-1, 0], n: [0, 1], s: [0, -1] };   /* para dentro do corredor */
  const c2 = (h, k = .86) => { const c = new THREE.Color(h); return [c.r * c.r * k, c.g * c.g * k, c.b * c.b * k]; }, vez = (a, b) => [a[0] * b[0], a[1] * b[1], a[2] * b[2]], esc = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
  const PEDRA = c2(0x8f8678), OSC = c2(0x3a342c), TERRA = c2(0x5e5040), PRETO = [.004, .003, .003], TINTA = h => c2(h, 1).map(v => .45 + .75 * v);

  // ---------------- uma parede: tudo é dado em (s = ao longo, y = altura, p = para fora da parede)
  const DE_PEDRA = new Set(['sarcofago', 'lamento', 'brasao', 'gargula', 'bacia', 'entulho', 'desabou', 'pilar', 'chave', 'ceifador', 'trono', 'cadafalso', 'porteiro', 'degraus']);
  const poe = (F, PL, nome, v, m) => F.malha(forma(nome, v), m, DE_PEDRA.has(nome) ? PL.tomP : null);
  function parede(F, FM, lado, C, sai) {
    const [nx, nz] = LADO[lado], ux = nz, uz = -nx, ox = -nx * FACE, oz = -nz * FACE, ry = Math.atan2(nx, nz), M0 = mt(ox, 0, oz, 1, 1, 1, 0, ry, 0);
    const w = (s, y, p) => [ox + ux * s + nx * p, y, oz + uz * s + nz * p];
    const f = { F, FM, C, lado, w,
      /* pedra talhada de frente para o corredor (s, y = centro; a, b = meias medidas; p = quanto sai) */
      pedra(s, y, a, b, p, k, rd, lasca = 0, q = .085, gira = 0, tx = TX.pedra) { const g = cos(gira), h = sin(gira); F.pedra(ox + ux * s + nx * p, y, oz + uz * s + nz * p, ux * g, h, uz * g, -ux * h, g, -uz * h, nx, 0, nz, a, b, q, C[0] * k[0], C[1] * k[1], C[2] * k[2], tx, 34, rd, lasca); },
      quad(pts, cor, tx = TX.pedra, e = 34) { F.quad(pts.map(q => w(q[0], q[1], q[2])), cor, tx, e); },
      forma(nome, v, s, y, p, k = 1, gy = 0, tom = null, rx = 0, rz = 0, onde = FM) { onde.malha(forma(nome, v), M0.clone().multiply(Array.isArray(k) ? mt(s, y, p, k[0], k[1], k[2], rx, gy, rz) : mt(s, y, p, k, k, k, rx, gy, rz)), tom || (DE_PEDRA.has(nome) ? sai.tomP : null)); },
      luz(s, y, p, fo, r, cor) { const q = w(s, y, p); sai.luz.push({ x: q[0], y: q[1], z: q[2], f: fo, r2: r * r, q: r > 20 ? 1 / 15 : 1 / 9, c: cor }); },
      chama(s, y, p, l, a, cor, tipo = 0) { const q = w(s, y, p); sai.chama.push([q[0], q[1], q[2], l, a, cor, tipo]); },
      cera(v, s, y, p, k = 1) { f.forma('velas', v, s, y, p, k); for (const [x, z, h] of VELAS[v]) f.chama(s + x * k, y + h * k + .02, p + z * k, .1 * k, .24 * k, sai.cera, 1); f.luz(s, y + .7, p + .15, 1.5, 6.5, sai.corCera); },
      tocha(s, y) { f.forma('tocha', 0, s, y, 0, 1.15); f.chama(s, y + .5, .74, .95, 1.7, sai.cor, 0); f.luz(s, y + 1.1, 1.15, sai.forca, 30, sai.corT); sai.tocha.push(w(s, y + 1.2, 1.1)); } };
    return f;
  }
  const noVao = (q, s, y) => s > q.x0 && s < q.x1 && y > q.y0 && y < alto(q, s), alto = (q, s) => { const r = (q.x1 - q.x0) / 2; return q.y1 + (q.arco ? r * q.arco * ogiva((s - (q.x0 + q.x1) / 2) / r) : 0); };

  /* fiadas de pedra com os vãos recortados; em cima acompanha a curva da abóbada */
  function *muro(f, rd, vaos, S) {
    const X = 10.7, topo = s => Y0 + RV * ogiva(s / AV);
    /* fundo escuro atrás das juntas, em tiras */
    const cortes = [-X]; for (let s = -X + 1.4; s < X; s += 1.45) cortes.push(s); for (const q of vaos) { cortes.push(q.x0, q.x1); if (q.arco) for (let i = 1; i < 8; i++) cortes.push(q.x0 + (q.x1 - q.x0) * i / 8); } cortes.push(X); cortes.sort((a, b) => a - b);
    for (let i = 0; i < cortes.length - 1; i++) { const a = cortes[i], b = cortes[i + 1]; if (b - a < .02) continue; const m = (a + b) / 2, L = vaos.filter(q => m > q.x0 && m < q.x1).map(q => [q.y0, alto(q, m)]).sort((u, v) => u[0] - v[0]); let y = 0; for (const [y0, y1] of [...L, [topo(m) + .3, 99]]) { if (y0 - y > .03) f.quad([[a, y, -.17], [b, y, -.17], [b, y0, -.17], [a, y0, -.17]], esc(f.C, .30)); y = y1; } }
    /* rodapé e cornija */
    for (const [y, h, p, l0] of [[.46, .46, .32, 2.4], [1.06, .13, .22, 3], [Y0 - .02, .2, .3, 2.6]]) for (let s = -X; s < X - .2;) { let a = s, b = Math.min(X, s + l0 * (.75 + rd() * .5)); s = b; for (const q of vaos) if (y > q.y0 - .1 && y < alto(q, (a + b) / 2) + .1) { if (a < q.x0 && b > q.x0) b = q.x0; else if (a < q.x1 && b > q.x1) a = q.x1; else if (a >= q.x0 && b <= q.x1) b = a; } if (b - a > .25) f.pedra((a + b) / 2, y, (b - a) / 2, h, p + rd() * .04, S(0, y, rd), rd, 0, .07); }
    let y = 1.2, n = 0;
    while (y < TOPO - .5) { const h = y > Y0 ? .86 : [1.12, .9, 1.02, 1.18][n % 4]; let s = -X - rd() * 1.6;
      while (s < X) { const w = (y > Y0 ? 1.2 : 1.55) + rd() * 1.35; let a = Math.max(-X, s), b = Math.min(X, s + w); s += w; const m0 = y + h / 2;
        for (const q of vaos) if (m0 > q.y0 && m0 < q.y1 + .2) { if (a < q.x0 && b > q.x0) b = q.x0; else if (a < q.x1 && b > q.x1) a = q.x1; }
        const m = (a + b) / 2; if (b - a < .3 || vaos.some(q => noVao(q, m, m0)) || y + h * .45 > topo(m)) continue; const r = rd(); if (r < .014) continue;   /* pedra que caiu: fica o buraco */
        f.pedra(m, m0, (b - a) / 2 - .012, h / 2 - .012, r > .93 ? .15 : -.03 + rd() * .08, S(m, m0, rd), rd, r > .74); }
      y += h; n++; if (n % 3 === 0) yield; }
  }
  /* o interior de um vão: soleira, lados, fundo e arco por dentro */
  function interior(f, q, prof, cor = null, fundo = TX.bloco) {
    const C = cor || esc(f.C, .8), CE = esc(f.C, .62), n = q.arco ? 10 : 1, xs = Array.from({ length: n + 1 }, (_, i) => q.x0 + (q.x1 - q.x0) * i / n), ys = xs.map(s => alto(q, Math.max(q.x0 + 1e-4, Math.min(q.x1 - 1e-4, s))));
    for (let i = 0; i < n; i++) { f.quad([[xs[i], q.y0, -prof], [xs[i + 1], q.y0, -prof], [xs[i + 1], ys[i + 1], -prof], [xs[i], ys[i], -prof]], C, fundo); f.quad([[xs[i], ys[i], -prof], [xs[i + 1], ys[i + 1], -prof], [xs[i + 1], ys[i + 1], .05], [xs[i], ys[i], .05]], CE, TX.pedra); }
    f.quad([[q.x0, q.y0, .05], [q.x0, q.y0, -prof], [q.x0, q.y1, -prof], [q.x0, q.y1, .05]], CE, TX.pedra); f.quad([[q.x1, q.y0, -prof], [q.x1, q.y0, .05], [q.x1, q.y1, .05], [q.x1, q.y1, -prof]], CE, TX.pedra);
    f.quad([[q.x0, q.y0, .12], [q.x1, q.y0, .12], [q.x1, q.y0, -prof], [q.x0, q.y0, -prof]], C, TX.rachado); if (q.y0 > .3) f.quad([[q.x0, q.y0 - .22, .12], [q.x1, q.y0 - .22, .12], [q.x1, q.y0, .12], [q.x0, q.y0, .12]], C);
  }
  /* moldura de pedras: ombreiras e aduelas, com a chave no alto */
  function moldura(f, q, S, rd, l = .56, sai = .2, caveira = true) {
    for (const lado of [-1, 1]) { const x = lado < 0 ? q.x0 - l * .5 : q.x1 + l * .5; const n = Math.max(1, Math.round((q.y1 - q.y0) / .95)), h = (q.y1 - q.y0) / n; for (let i = 0; i < n; i++) f.pedra(x + lado * (i % 2 ? .07 : 0), q.y0 + h * (i + .5), l * (i % 2 ? .62 : .5), h / 2 - .01, sai + rd() * .03, esc(S(x, q.y0 + h * i, rd), 1.12), rd, 0, .06); }
    const r = (q.x1 - q.x0) / 2, cx = (q.x0 + q.x1) / 2; if (!q.arco) { f.pedra(cx, q.y1 + l * .45, r + l * .9, l * .45, sai + .03, esc(S(cx, q.y1, rd), 1.12), rd, 0, .06); return; }
    const P = []; for (let i = 0; i <= 64; i++) { const u = -1 + i / 32; P.push([cx + u * r, q.y1 + r * q.arco * ogiva(u)]); } let L = 0; const D = [0]; for (let i = 1; i < P.length; i++) D.push(L += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const n = Math.max(7, Math.round(L / .82) | 1), em = t => { let i = 1; while (i < 64 && D[i] < t) i++; const k = (t - D[i - 1]) / (D[i] - D[i - 1] || 1); return [P[i - 1][0] + (P[i][0] - P[i - 1][0]) * k, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * k]; };
    for (let i = 0; i < n; i++) { const a = em(L * i / n), b = em(L * (i + 1) / n), dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy), meio = i === (n - 1) / 2, e = meio ? l * .66 : l * .5; f.pedra((a[0] + b[0]) / 2 - dy / d * e, (a[1] + b[1]) / 2 + dx / d * e, d / 2 * (meio ? 1.15 : 1.02), e, sai + (meio ? .12 : rd() * .03), esc(S(a[0], a[1], rd), 1.12), rd, 0, .06, Math.atan2(dy, dx)); }
    if (caveira) f.forma('cranio', 1, cx, alto(q, cx) + .1, sai + .16, r > 3 ? 1.5 : 1.1);
  }

  // ---------------- o miolo de cada parede. Cada um: { vaos(rd), faz(f, rd, S, q), tochas, obs }
  const VO = (x0, x1, y0, y1, arco = 0) => ({ x0, x1, y0, y1, arco });
  const NICHO = {
    liso: { vaos: () => [], tochas: [0], *faz(f, rd) { for (const s of [-5.6, 5.6]) { f.forma('urna', rd() < .5 ? 0 : 1, s, 0, .75, 1.3 + rd() * .4); if (rd() < .5) f.cera(1, s + .75, 0, .8, 1.1); } } },
    ossario: { vaos: () => [VO(-5.4, 5.4, 1.2, 5.0, .46)], tochas: [-8, 8], *faz(f, rd, S, [q]) {
      interior(f, q, 1.25, c2(0x3a2e20)); moldura(f, q, S, rd); let y = 1.22, n = 0; while (y < 7.3) { const fila = n % 2, h = fila ? .5 : 1.1; for (let i = 0; i < 9; i++) { const s = -5.2 + i * 1.3; if (alto(q, s - .5) < y + h * .8 || alto(q, s + .5) < y + h * .8 || abs(s) > 5.0) continue; f.forma(fila ? 'fila' : 'feixe', Math.floor(rd() * 3), s, y, -.72 + rd() * .06, 1, 0, null, 0, 0, f.FM); } y += h; n++; yield; }
      for (let i = 0; i < 3; i++) f.forma('cranio', i, -4 + rd() * 8, 0, .8 + rd() * 1.2, 1.05, rd() * 6); f.cera(0, -3.6 + rd() * 2, 1.22, -.1, 1.2); f.cera(2, 1.6 + rd() * 2, 1.22, -.1, 1.2); } },
    loculos: { vaos: () => { const L = []; for (let j = 0; j < 3; j++) for (const s of [-6.3, -2.1, 2.1, 6.3]) L.push(VO(s - 1.45, s + 1.45, 1.35 + j * 1.95, 2.65 + j * 1.95)); return L; }, tochas: [0], alt: 7.6, *faz(f, rd, S, L) {
      for (const q of L) { const m = (q.x0 + q.x1) / 2, r = rd(); if (r < .3) { f.pedra(m, (q.y0 + q.y1) / 2, 1.42, .62, .02, esc(S(m, q.y0, rd), 1.15), rd, rd() < .5, .07); f.forma('cranio', 3, m, q.y0 + .32, .06, 1.25); for (const s of [-.75, .75]) f.pedra(m + s, (q.y0 + q.y1) / 2, .34, .05, .07, [.5, .5, .5], rd, 0, .02); } else { interior(f, q, 1.5, esc(f.C, .5)); if (r < .62) f.forma('esqueleto', 0, m + .1, q.y0, -.5, 1.02, rd() < .5 ? 0 : PI); else if (r < .84) f.forma('mortalha', r < .72 ? 0 : 1, m, q.y0, -.45, 1.18, rd() < .5 ? 0 : PI); else { f.forma('cranio', 0, m - .5, q.y0, -.4, 1.1, .3); f.cera(1, m + .3, q.y0, -.3, 1); } } f.pedra(m, q.y1 + .12, 1.62, .13, .1, S(m, q.y1, rd), rd, 0, .04); yield; } } },
    arcossolio: { vaos: () => [VO(-3.3, 3.3, .75, 3.3, .82), VO(-8.4, -6.0, 1.3, 4.6, 1), VO(6.0, 8.4, 1.3, 4.6, 1)], tochas: [-4.7, 4.7], *faz(f, rd, S, [q, a, b]) {
      interior(f, q, 2.2); moldura(f, q, S, rd, .7, .26); f.forma('sarcofago', Math.floor(rd() * 3), 0, .75, -1.0, 1.42); f.forma('brasao', 0, 0, 2.55, -2.12, .46); f.cera(0, -2.6, .75, -.35, 1.2); f.cera(2, 2.6, .75, -.35, 1.2); yield; for (const n of [a, b]) { interior(f, n, 1.5); moldura(f, n, S, rd, .42, .16, false); f.forma('lamento', rd() < .5 ? 0 : 1, (n.x0 + n.x1) / 2, 1.3, -.72, .92); yield; } } },
    estatua: { vaos: () => [VO(-2.5, 2.5, .6, 5.2, .95)], tochas: [-5, 5], *faz(f, rd, S, [q]) { interior(f, q, 2.1); moldura(f, q, S, rd, .75, .3); const v = rd() < .5 ? 0 : 1; f.forma('lamento', v, 0, .6, -.95, 1.62); if (v) { f.chama(0, .6 + 2.62 * 1.62, .12, .9, 1.3, f.sai.cor, 0); f.luz(0, 5.6, .8, 2.4, 13, f.sai.corT); } f.cera(0, -1.7, .6, -.2, 1.3); f.cera(2, 1.6, .6, -.25, 1.3); yield; for (const s of [-8, 8]) f.forma('caixao', rd() < .5 ? 0 : 1, s, 0, .55, 1.3, 0, null, -.1); } },
    grade: { vaos: () => [VO(-2.8, 2.8, 0, 3.2, .92)], tochas: [-5.2, 5.2], *faz(f, rd, S, [q]) { interior(f, q, 2.45, PRETO, TX.nada); moldura(f, q, S, rd, .8, .3); f.forma('grade', rd() < .5 ? 0 : 1, 0, 0, -.35, 1.0); if (rd() < .6) { const s = -1.6 + rd() * 3.2, y = 1.4 + rd() * .9; for (const d of [-.17, .17]) f.F.quad([[s + d - .06, y - .03, -2.2], [s + d + .06, y - .03, -2.2], [s + d + .06, y + .04, -2.2], [s + d - .06, y + .04, -2.2]].map(p => f.w(...p)), [0, 0, 0], TX.nada); f.olhos.push([s, y]); } f.forma('osso', 0, 1.2, 0, .9, 1.3, .7); f.forma('cranio', 2, -.8, 0, .7, 1.1, .4); yield; } },
    desabou: { vaos: () => [VO(-3.4, 3.2, 0, 3.6, .66)], tochas: [7.4], obs: [[0, .9, 2.4], [-1.9, .5, 1.7], [1.9, .5, 1.7]], *faz(f, rd, S, [q]) { interior(f, q, 2.3, TERRA, TX.rachado); for (let i = 0; i < 9; i++) { const u = -1 + i / 4, s = -.1 + u * 3.5; f.pedra(s, alto(q, Math.max(q.x0 + .01, Math.min(q.x1 - .01, s))) + .1 + rd() * .3, .5 + rd() * .4, .3 + rd() * .2, .12 + rd() * .22, S(s, 4, rd), rd, 1, .1, (rd() - .5) * .9); } f.forma('desabou', 0, 0, 0, 0, 1.0); f.forma('raizes', 1, .4, 0, -.4, [.9, .92, .8]); yield; } },
    cascata: { vaos: () => [], tochas: [-6.6, 6.6], obs: [[0, 1.2, 2.3], [-1.6, .7, 1.4], [1.6, .7, 1.4]], *faz(f, rd, S) { f.forma('gargula', 0, 0, 2.5, .2, 1); f.forma('bacia', 0, 0, 0, .1, 1); f.agua.push([0, 2.95, 1.05, 1.0, 2.6]); f.quad([[-2.3, .62, .15], [2.3, .62, .15], [1.6, .62, 2.05], [-1.6, .62, 2.05]].map(p => p), [.012, .03, .03], TX.gelo); for (let i = 0; i < 6; i++) { const s = (rd() - .5) * 3.4, h = 2 + rd() * 2.4; f.quad([[s - .2, 6.6 - h, .16], [s + .2, 6.6 - h, .16], [s + .26, 6.6, .16], [s - .26, 6.6, .16]], [.03, .05, .035], TX.liquido); } f.cera(1, -3.4, 0, .9, 1.2); yield; } },
    brasao: { vaos: () => [], tochas: [-4.6, 4.6], *faz(f, rd, S) { f.forma('brasao', 0, 0, 1.0, .1, 1.05); for (const s of [-7.4, 7.4]) { f.pedra(s, 3.9, .75, 2.75, .42, esc(S(s, 3, rd), 1.1), rd, 0, .12); f.pedra(s, 6.85, 1.0, .26, .6, esc(S(s, 6, rd), 1.15), rd, 0, .08); f.forma('cranio', 1, s, 5.9, .5, 1.7); } f.forma('caixao', 2, -1.0, 0, 1.0, 1.1, PI / 2); f.cera(0, 1.6, 0, .8, 1.3); yield; } },
    correntes: { vaos: () => [], tochas: [0], *faz(f, rd) { for (const s of [-7.2, -3.4, 3.4, 7.2]) { if (rd() < .22) { for (const d of [-.5, .5]) f.forma('corrente', 1, s + d, 5.4, .14, 1.15); continue; } const y = .9 + rd() * .5; f.forma('esqueleto', 2, s, y, .18, 1.32, (rd() - .5) * .3); for (const d of [-.72, .72]) f.forma('corrente', 0, s + d, y + 5.6, .12, 1.05); } f.forma('cranio', 2, -5, 0, 1.2, 1.1, .4); f.forma('osso', 0, 5.2, 0, 1.1, 1.3, 1); f.cera(2, 1.7, 0, .6, 1.2); yield; } },
    caixoes: { vaos: () => [], tochas: [-8.3, 0, 8.3].slice(1, 2), obs: [[-6.2, .8, .9], [6.2, .8, .9]], *faz(f, rd) { for (const s of [-8.4, -4.3, 4.3, 8.4]) f.forma('caixao', rd() < .45 ? 1 : 0, s, 0, .62, 1.45, (rd() - .5) * .16, null, -.12); f.forma('caixao', 2, -6.2, 0, .2, 1.15, .3); f.forma('urna', 1, 6.2, 0, .9, 1.8); f.forma('urna', 0, 6.9, 0, 1.3, 1.3); f.cera(0, 2.2, 0, .7, 1.4); f.cera(1, -2.3, 0, .7, 1.4); yield; } },
    raizes: { vaos: () => [], tochas: [-7.6], obs: [[0, 1.2, 1.3], [-3, 1.1, .8], [3, 1.1, .8]], *faz(f, rd) { f.forma('raizes', 0, 0, 0, .6, 1.25); f.forma('raizes', 2, 4.4, 0, .4, [.8, 1.1, .8]); f.forma('raizes', 3, -4.4, 0, .4, [.8, 1.25, .8]); f.forma('esqueleto', 1, 1.6, 0, .4, 1.25, -.2); f.cera(1, 7, 0, .7, 1.3); yield; } },
    cristal: { vaos: () => [VO(-3.0, 3.0, 0, 3.4, .8)], tochas: [], obs: [[0, .7, 1.7], [-1.8, .4, 1.1], [1.8, .4, 1.1]], *faz(f, rd, S, [q]) { interior(f, q, 2.0, esc(f.C, .5), TX.rachado); f.forma('cristais', 0, 0, 0, -.2, 1.35); f.forma('cristais', 1, -7.4, 0, .2, .8); f.forma('cristais', 2, 7.6, 0, .2, .7); f.luz(0, 2.2, 1.2, 6.5, 22, f.sai.corT); f.luz(-7.4, 1, 1, 2.6, 11, f.sai.corT); f.luz(7.6, 1, 1, 2.6, 11, f.sai.corT); f.sai.tocha.push(f.w(0, 2.4, 1.4)); yield; } },
    gelo: { vaos: () => [VO(-2.6, 2.6, .4, 4.4, .9)], tochas: [-5.2, 5.2], *faz(f, rd, S, [q]) { interior(f, q, 2.0, [.16, .3, .42], TX.gelo); moldura(f, q, S, rd, .7, .26); f.forma('gelado', 0, 0, .4, -.9, 1.25); for (let i = 0; i < 5; i++) f.forma('pingentes', i % 3, -9 + i * 4.5, 7.2, .35, 1 + rd() * .5); f.luz(0, 2.4, -.2, 2.4, 8, [.25, .7, 1]); yield; } },
    forja: { vaos: () => [VO(-1.9, 1.9, 0, 3.1, 1)], tochas: [], obs: [[0, .5, 2.0], [4.4, 1.6, .9]], *faz(f, rd, S, [q]) { interior(f, q, 1.6, PRETO, TX.nada); f.forma('fornalha', 0, 0, 0, .1, 1.12); f.forma('bigorna', 0, 4.4, 0, 1.6, 1.25, .5); f.luz(0, 1.8, 1.9, 12, 30, f.sai.corT); f.sai.tocha.push(f.w(0, 2.2, 1.9)); for (let i = 0; i < 5; i++) f.chama(-1.3 + i * .65, 1.05, -.2, 1.05, 2.1 + (i % 2) * .5, 0xffa040, 0); f.chama(0, 2.2, .7, 3.6, 3.4, 0xff7020, 3); for (const s of [-6.4, -4.4]) f.forma('corrente', 1, s, 5.6, .5, 1.5); yield; } },
  };
  /* o que cada andar gosta de ter nas paredes */
  const GOSTO = { ossos: 'ossario ossario ossario loculos loculos estatua grade desabou caixoes', correntes: 'estatua estatua cascata cascata correntes correntes loculos grade brasao', sarcofagos: 'arcossolio arcossolio arcossolio brasao caixoes estatua loculos liso', gaiolas: 'correntes correntes grade grade desabou brasao ossario caixoes', agua: 'cascata cascata cascata loculos desabou grade estatua ossario', cristais: 'cristal cristal cristal loculos estatua desabou ossario grade', raizes: 'raizes raizes raizes desabou desabou loculos caixoes estatua', gelo: 'gelo gelo gelo loculos arcossolio grade caixoes', lava: 'forja forja forja correntes correntes grade desabou brasao', trono: 'ossario brasao brasao estatua arcossolio arcossolio grade correntes' };
  for (const k of Object.keys(GOSTO)) GOSTO[k] = GOSTO[k].split(' ');

  // ---------------- a planta de um andar
  function planta(k, L, GN, E, TM, ultimo) {
    const rd = sorteio(7700 + k * 311), cel = [], obs = [], MEIO = GN * CEL / 2, gosto = GOSTO[TM.extra], corT = new THREE.Color(TM.tocha), cT = [corT.r, corT.g, corT.b].map((v, q) => .46 * [1, .86, .7][q] + .54 * Math.pow(v, 1.25)), mx = Math.max(...cT), PL = { k, L, GN, E, TM, MEIO, cel, obs, C: vez(PEDRA, TINTA(TM.tint)), corT: cT.map(v => v / mx), ultimo, tomP: TINTA(TM.tint) };
    let ant = ''; const pega = () => { let t; do t = gosto[Math.floor(rd() * gosto.length)]; while (t === ant && rd() < .8); return ant = t; };
    for (let i = 0; i < GN; i++) { cel.push([]); for (let j = 0; j < GN; j++) {
      const c = { i, j, x: -MEIO + (i + .5) * CEL, z: -MEIO + (j + .5) * CEL, sem: Math.floor(rd() * 1e9), sala: L.sala[i][j], faces: [], esp: '' }; cel[i].push(c);
      if (i === E.i && j === E.j) c.esp = 'entrada'; else if (!ultimo && i === L.F.i && j === L.F.j) c.esp = 'descida'; const sl = L.salas.find(s => s.i === i && s.j === j); if (sl) c.esp = sl.id === 9 ? 'trono' : 'centro'; if (ultimo && i === L.F.i && j === L.F.j - 1) c.esp = 'portaF';
      c.fech = {}; for (const l of 'olns') c.fech[l] = L.parede(i, j, l); c.escuro = !c.sala && !c.esp && rd() < .2;
      if (TM.extra === 'cristais' && !c.sala && !c.esp && rd() < .5) c.cris = [(rd() < .5 ? -1 : 1) * (6 + rd() * 3), (rd() < .5 ? -1 : 1) * (6 + rd() * 3)];
      for (const l of 'olns') if (c.fech[l]) { let t = pega(); if ((c.esp === 'entrada' && l === 's') || (c.esp === 'portaF' && l === 'n')) t = '-'; c.faces.push({ l, t, sem: Math.floor(rd() * 1e9), ac: c.escuro ? 0 : rd() < .8 ? 2 : 1 }); }
    } }
    /* obstáculos (círculos): iguais para todos e conhecidos antes de desenhar */
    for (const l of cel) for (const c of l) { const O = []; for (const f of c.faces) { const N = NICHO[f.t], [nx, nz] = LADO[f.l]; if (N && N.obs) for (const [s, p, r] of N.obs) O.push([-nx * FACE + nz * s + nx * p, -nz * FACE - nx * s + nz * p, r]); } if (c.cris) O.push([c.cris[0], c.cris[1], .9]); if (OBS[c.esp]) O.push(...OBS[c.esp](PL, c)); for (const [x, z, r] of O) obs.push([c.x + x, c.z + z, r]); }
    return PL;
  }
  /* luzes, chamas e obstáculos de um trecho (só conta; guardado para os vizinhos usarem) */
  function luzes(PL, i, j) {
    const c = PL.cel[i] && PL.cel[i][j]; if (!c) return null; return c.L || prepara(PL, c);
  }
  function prepara(PL, c) {   /* roda a montagem com fábricas de mentira: sai a lista de luzes e chamas, sem malha */
    const sai = novoSai(PL), nada = new Proxy({}, { get: () => () => 0 }); for (const _ of recheio(PL, c, nada, nada, sai)); return c.L = sai;
  }
  const novoSai = PL => ({ tomP: PL.tomP, luz: [], chama: [], tocha: [], cor: PL.TM.tocha, cera: 0xffc070, corT: PL.corT, corCera: [1, .68, .36], forca: 7.2, agua: [] });

  /* tudo que vai num trecho; F = pedras grandes, FM = miudezas (somem de longe) */
  function *recheio(PL, c, F, FM, sai) {
    const { TM } = PL, C = PL.C, ex = TM.extra;
    /* mancha da parede: umidade embaixo, fuligem em cima da tocha */
    const mancha = tochas => (s, y, rd) => { let k = .78 + rd() * .44; for (const t of tochas) if (abs(s - t) < .9 && y > 5.6) k *= .5; const um = liso(3.2, .4, y + sin(s * 1.7 + c.sem) * .8) * .38; return [k * (1 - um * .9), k * (1 - um * .55), k * (1 - um * .8)]; };
    for (const fc of c.faces) { const rd = sorteio(fc.sem), f = parede(F, FM, fc.l, C, sai), N = NICHO[fc.t]; f.sai = sai; f.agua = { push: q => sai.agua.push([...f.w(q[0], q[1], q[2]), Math.atan2(LADO[fc.l][0], LADO[fc.l][1]), q[3], q[4]]) }; f.olhos = { push: q => { const p = f.w(q[0], q[1], -2.18); sai.chama.push([p[0], p[1], p[2], .5, .16, 0xff5a20, 2]); } };
      if (!N) continue;
      const vaos = N.vaos(rd), tc = fc.ac ? N.tochas.slice(0, fc.ac) : [], S = mancha(tc); yield* muro(f, rd, vaos, S); yield; yield* N.faz(f, rd, S, vaos); for (const s of tc) f.tocha(s, N.alt ? N.alt : 4.1);
      /* miudezas ao pé da parede */
      for (let q = 0; q < 3; q++) { const s = -9.6 + rd() * 19.2, r = rd(); if (r < .35) f.forma('entulho', Math.floor(rd() * 3), s, 0, 1.1 + rd(), .75 + rd() * .5, rd() * 6); else if (r < .6) f.forma('cranio', Math.floor(rd() * 3), s, 0, .8 + rd() * 1.6, 1.05, rd() * 6); else if (r < .8) f.forma('osso', 0, s, 0, .9 + rd() * 1.8, 1.2, rd() * 6); } yield; }
    const rd = sorteio(c.sem + 5); if (ESPECIAL[c.esp]) yield* ESPECIAL[c.esp](PL, c, F, FM, sai, rd);
    /* penduricalhos do teto */
    const pend = (nome, v, x, z, k, y = null) => FM.malha(forma(nome, v), mt(x, y === null ? teto(x, z) - .1 : y, z, k, k, k, 0, rd() * 6, 0), null);
    if (!c.esp) {
      const nC = ex === 'correntes' || ex === 'gaiolas' || ex === 'lava' ? 3 : 1; for (let q = 0; q < nC; q++) if (rd() < .5) { const x = (rd() - .5) * 15, z = (rd() - .5) * 15; for (let e = 0; e < 3; e++) FM.malha(forma('corrente', e === 2 ? 1 : 0), mt(x, teto(x, z) - .1 - e * 2.02, z, 1, 1, 1, 0, 0, 0), null); }
      if (rd() < (ex === 'gaiolas' ? .6 : .1)) { const x = (rd() - .5) * 12, z = (rd() - .5) * 12, y = 4.6 + rd() * 2; pend('gaiola', rd() < .7 ? 0 : 1, x, z, 1.15, y); for (let yy = y + 3.6; yy < teto(x, z) - .2; yy += 2.02) FM.malha(forma('corrente', 0), mt(x, yy + 2.0, z), null); }
      if (rd() < (ex === 'raizes' ? .9 : .22)) for (let q = 0; q < (ex === 'raizes' ? 4 : 2); q++) pend('pendente', q % 3, (rd() - .5) * 18, (rd() - .5) * 18, 1.1 + rd() * .7);
      if (ex === 'gelo') for (let q = 0; q < 7; q++) pend('pingentes', q % 3, (rd() - .5) * 20, (rd() - .5) * 20, 1 + rd());
      if (c.cris) { const [x, z] = c.cris; FM.malha(forma('cristais', 1), mt(x, 0, z, .6, .6, .6, 0, rd() * 6, 0), null); sai.luz.push({ x, y: 1.4, z, f: 2.4, r2: 110, q: 1 / 9, c: PL.corT }); }
      if (rd() < .3 && !c.escuro) { const x = (rd() - .5) * 6, z = (rd() - .5) * 6; pend('lustre', 0, x, z, 1.1, teto(x, z)); for (let q = 0; q < 8; q++) { const a = q / 8 * T2; sai.chama.push([x + sin(a) * 1.65, teto(x, z) - 3.12, z + cos(a) * 1.65, .13, .3, 0xffc070, 1]); } sai.luz.push({ x, y: teto(x, z) - 4, z, f: 4.4, r2: 19 * 19, q: 1 / 9, c: sai.corCera }); }
    }
  }

  // ---------------- lugares especiais
  const facho = (sai, x, z) => sai.chama.push([x, 0, z, 9, 14, 0xbfd0ff, 4]);   /* luz que cai por um buraco da abóbada */
  const velas = (sai, FM, x, y, z, v, k) => { FM.malha(forma('velas', v), mt(x, y, z, k, k, k), null); for (const [a, b, h] of VELAS[v]) sai.chama.push([x + a * k, y + h * k + .02, z + b * k, .1 * k, .24 * k, sai.cera, 1]); sai.luz.push({ x, y: y + .8, z, f: 1.5, r2: 42, q: 1 / 9, c: sai.corCera }); };
  const OBS = {
    centro: (PL, c) => { const O = [[0, 0, PL.TM.extra === 'gaiolas' ? 4.7 : 4.2]]; for (const [a, b] of G4) O.push([a * 9.4, b * 9.4, 1.2]); for (let q = 0; q < 4; q++) { const a = q / 4 * T2; for (const s of [-1.3, 0, 1.3]) O.push([sin(a) * 9.8 + cos(a) * s, cos(a) * 9.8 - sin(a) * s, 1.05]); } return O; },
    entrada: PL => { const O = []; if (PL.k === 0) { for (const s of [-1, 1]) O.push([s * 7.7, -7.9, 1.9], [s * 8.6, .4, 1.0]); return O; } for (const s of [-1, 1]) for (let z = 1.9; z < 11.5; z += .8) O.push([s * 4.55, z, .55]); return O; },
    descida: () => { const O = []; for (let z = -9.6; z <= 3.6; z += .85) O.push([-5.05, z, .55], [5.05, z, .55]); for (let x = -5; x <= 5.01; x += .9) O.push([x, -9.65, .55]); for (const s of [-1, 1]) O.push([s * 7.6, 4.2, 1.1]); return O; },
    trono: () => { const O = [[-3.6, -10, 2.6], [0, -10.2, 3.4], [3.6, -10, 2.6]]; for (const [a, b] of G4) O.push([a * 10, b * 10, 1.25]); for (const s of [-1, 1]) for (let q = 0; q < 3; q++) O.push([s * 11, 5 - q * 4.6, .9]); return O; },
    portaF: () => [[-7.9, -9.3, 1.0], [7.9, -9.3, 1.0]],
  };
  const JUNTA = { lava: [1.6, .42, .06], cristais: [.34, .12, .7], gelo: [.05, .28, .42] };   /* o que brilha por entre as lajes */
  const G4 = [[1, 1, 0], [1, -1, PI / 2], [-1, -1, PI], [-1, 1, PI * 1.5]];
  const braseiro = (sai, FM, x, z, cor, corL, k = 1) => { FM.malha(forma('braseiro', 0), mt(x, 0, z, k, k, k, 0, x + z, 0), null); sai.chama.push([x, 2.0 * k, z, 1.7 * k, 2.5 * k, cor, 0]); sai.luz.push({ x, y: 3.1 * k, z, f: 9, r2: 25 * 25, q: 1 / 9, c: corL }); sai.tocha.push([x, 3.2 * k, z]); };
  const ESPECIAL = {
    /* centro do salão: o Ceifador (ou o cadafalso) com braseiros verdes e sarcófagos em volta */
    *centro(PL, c, F, FM, sai, rd) { const ex = PL.TM.extra, verde = ex === 'cristais' ? 0xa060ff : ex === 'lava' ? 0xff5a18 : ex === 'gelo' ? 0x9ae0ff : 0x6aff8a, q = new THREE.Color(verde), m = Math.max(q.r, q.g, q.b), cl = [(q.r / m) ** 2, (q.g / m) ** 2, (q.b / m) ** 2];
      if (ex === 'gaiolas') { F.malha(forma('cadafalso', 0), mt(0, 0, 0, 1.15, 1.15, 1.15), null); } else if (ex === 'ossos' && c.sala === 1) { F.malha(forma('monte', 0), mt(0, 0, 0, 2.1, 2.1, 2.1), null); } else { poe(F, PL, 'ceifador', 0, mt(0, 0, 0, 1.12, 1.12, 1.12)); } yield;
      for (const [a, b] of G4) braseiro(sai, FM, a * 9.4, b * 9.4, verde, cl, 1.15); yield;
      for (let q = 0; q < 4; q++) { const a = q / 4 * T2; poe(F, PL, 'sarcofago', q % 3, mt(sin(a) * 9.8, 0, cos(a) * 9.8, 1.25, 1.25, 1.25, 0, a, 0)); for (const s of [-1, 1]) { const x = sin(a) * 9.8 + cos(a) * s * 2.5, z = cos(a) * 9.8 - sin(a) * s * 2.5; velas(sai, FM, x, 0, z, q % 3, 1.3); } yield; }
      facho(sai, 0, 0); },
    /* chegada: no 1º andar a piscina por onde se sobe nadando; nos outros a escadaria que vem de cima */
    *entrada(PL, c, F, FM, sai, rd) { const f = parede(F, FM, 's', PL.C, sai), S = (s, y, r) => { const k = .8 + r() * .4; return [k, k, k]; };
      if (PL.k === 0) { yield* muro(f, rd, [], S); f.forma('brasao', 0, 0, 1.6, .1, 1.1); for (const s of [-4.7, 4.7]) { f.forma('gargula', 0, s, 2.7, .15, .62); sai.agua.push([...f.w(s, 3.0, .75), PI, .62, 3.3]); } for (const s of [-8.2, 8.2]) f.tocha(s, 4.2); yield;
        /* a piscina: 12 x 10 m, degraus largos que somem na água */
        for (let q = 0; q < 6; q++) { const z = 1.2 + q * .72, y = -.36 * (q + 1); for (let i = 0; i < 4; i++) { const k = .8 + rd() * .3; F.pedra(-4.5 + i * 3, y, z + .36, 1, 0, 0, 0, 0, -1, 0, 1, 0, 1.48, .35, .05, PL.C[0] * k, PL.C[1] * k, PL.C[2] * k, TX.pedra, 30, rd, 0); } F.quad([[6, y, z], [-6, y, z], [-6, y + .36, z], [6, y + .36, z]], esc(PL.C, .7), TX.pedra, 30, [0, 0, 1]); }
        for (const [ax, az, bx, bz, nx, nz] of [[-6, 11.5, -6, 1.2, 1, 0], [6, 1.2, 6, 11.5, -1, 0], [6, 11.5, -6, 11.5, 0, -1], [-6, 5.5, 6, 5.5, 0, 1]]) { const L = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / L, uz = (bz - az) / L, fd = nz > 0 ? 3 : 5; for (let q = 0; q < fd; q++) for (let s = 0; s < L - .1;) { const w = Math.min(L - s, 1.6 + rd()), k = .6 + rd() * .3; F.pedra(ax + ux * (s + w / 2), (nz > 0 ? -2.75 : -.6) - q * 1.18, az + uz * (s + w / 2), ux, 0, uz, 0, 1, 0, nx, 0, nz, w / 2 - .01, .58, .07, PL.C[0] * k, PL.C[1] * k, PL.C[2] * k, TX.pedra, 30, rd, 0); s += w; } }
        F.quad([[-6, -6.4, 11.5], [6, -6.4, 11.5], [6, -6.4, 5.5], [-6, -6.4, 5.5]], TERRA, TX.rachado, 30, [0, 1, 0]); yield; sai.luz.push({ x: 0, y: -3.4, z: 8.6, f: 1.5, r2: 110, q: 1 / 6, c: [.12, .8, .7] });
        for (const s of [-1, 1]) { poe(F, PL, 'porteiro', 0, mt(s * 7.7, 0, -7.9, 1.08, 1.08, 1.08, 0, -s * .42, 0)); braseiro(sai, FM, s * 8.6, 0.4, 0x6aff8a, [.18, 1, .3], .95); yield; } return; }
      const q = VO(-2.6, 2.6, 4.8, 8.0, .9); yield* muro(f, rd, [q], S); interior(f, q, 2.3, [.5, .46, .36], TX.nada); moldura(f, q, S, rd, .8, .3); for (let q2 = 0; q2 < 8; q2++) { const a = -2.55 + q2 * .6375, b = a + .6375, B = [1.5, 1.2, .72], A2 = [.5, .34, .16]; f.F.brilho([[a, 4.82, -2.2], [b, 4.82, -2.2], [b, alto(q, Math.min(2.54, b)) - .02, -2.2], [a, alto(q, Math.max(-2.54, a)) - .02, -2.2]].map(p => f.w(...p)), [B, B, A2, A2]); } sai.chama.push([...f.w(0, 7.0, -.6), 4.2, 5.2, 0xffc878, 3]); poe(F, PL, 'degraus', 0, mt(0, 0, 0)); sai.luz.push({ x: 0, y: 7.6, z: 9.4, f: 10, r2: 23 * 23, q: 1 / 9, c: [1, .84, .55] }); for (const s of [-7.4, 7.4]) f.tocha(s, 4.2); yield; for (const s of [-1, 1]) f.cera(s > 0 ? 0 : 2, s * 5.9, 0, 5.4, 1.4); },
    /* descida: a boca aberta no chão, guardada por uma grade enquanto o Guardião viver */
    *descida(PL, c, F, FM, sai, rd) { const C = PL.C;
      for (let q = 0; q < 14; q++) { const z = 3.2 - q * .8, y = -.5 * q; for (let i = 0; i < 3; i++) { const k = .72 + rd() * .34; F.pedra(-3.06 + i * 3.06, y - .25, z - .4, 1, 0, 0, 0, 0, -1, 0, 1, 0, 1.51, .39, .05, C[0] * k, C[1] * k, C[2] * k, TX.pedra, 30, rd, rd() < .2); } F.quad([[-4.6, y - .75, z - .8], [4.6, y - .75, z - .8], [4.6, y - .25, z - .8], [-4.6, y - .25, z - .8]], esc(C, .6), TX.pedra, 30, [0, 0, -1]); }
      for (const [ax, az, bx, bz, nx, nz] of [[-4.6, 3.2, -4.6, -9.2, 1, 0], [4.6, -9.2, 4.6, 3.2, -1, 0], [-4.6, -9.2, 4.6, -9.2, 0, 1]]) { const L = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / L, uz = (bz - az) / L; for (let q = 0; q < 7; q++) for (let s = 0; s < L - .1;) { const w = Math.min(L - s, 1.5 + rd() * 1.2), k = .7 + rd() * .34; F.pedra(ax + ux * (s + w / 2), -.6 - q * 1.18, az + uz * (s + w / 2), ux, 0, uz, 0, 1, 0, nx, 0, nz, w / 2 - .01, .58, .07, C[0] * k, C[1] * k, C[2] * k, TX.pedra, 30, rd, rd() < .2); s += w; } } yield;
      F.quad([[-4.6, -8.2, 3.2], [4.6, -8.2, 3.2], [4.6, -8.2, -9.2], [-4.6, -8.2, -9.2]], PRETO, TX.nada, 30, [0, 1, 0]);
      /* parapeito de ossos dos três lados */
      for (const [ax, az, bx, bz, ry] of [[-5.05, -9.6, -5.05, 3.4, PI / 2], [5.05, -9.6, 5.05, 3.4, PI / 2], [-5.05, -9.65, 5.05, -9.65, 0]]) { const L = Math.hypot(bx - ax, bz - az), n = Math.round(L / 1.3), ux = (bx - ax) / L, uz = (bz - az) / L; for (let i = 0; i < n; i++) { const s = (i + .5) * L / n, x = ax + ux * s, z = az + uz * s; F.malha(forma('bloco', i % 3), mt(x, 0, z, L / n / 1.3, 1, 1, 0, ry, 0), PL.tomP); if (i % 2) FM.malha(forma('cranio', 1), mt(x, 1.18, z, 1.25, 1.25, 1.25, 0, ry + (bx > 0 && ry ? PI : 0) + (rd() - .5) * .8, 0), null); } yield; }
      for (const s of [-1, 1]) { F.malha(forma('bloco', 3), mt(s * 5.1, 0, 3.5), PL.tomP); FM.malha(forma('braseiro', 0), mt(s * 7.6, 0, 4.2, 1.05, 1.05, 1.05), null); sai.chama.push([s * 7.6, 2.1, 4.2, 1.8, 2.7, 0x6aff8a, 0]); sai.luz.push({ x: s * 7.6, y: 3.2, z: 4.2, f: 9, r2: 625, q: 1 / 9, c: [.18, 1, .3] }); sai.tocha.push([s * 7.6, 3.3, 4.2]); }
      sai.luz.push({ x: 0, y: -5.2, z: -6.4, f: 14, r2: 400, q: 1 / 9, c: [.2, 1, .35] }); sai.chama.push([0, -5.4, -7.6, 3.4, 4.2, 0x5aff80, 3]); },
    *trono(PL, c, F, FM, sai, rd) { poe(F, PL, 'trono', 0, mt(0, 0, -8.6, 1.1, 1.1, 1.1)); yield; for (const [a, b] of G4) braseiro(sai, FM, a * 10, b * 10, 0x6aff8a, [.18, 1, .3], 1.2); yield; for (const s of [-1, 1]) for (let q = 0; q < 3; q++) { FM.malha(forma('caixao', q % 2), mt(s * 11, 0, 5 - q * 4.6, 1.5, 1.5, 1.5, -.05, s * -PI / 2, 0), null); velas(sai, FM, s * 9.8, 0, 7 - q * 4.6, q, 1.4); }
      /* tapete rasgado até o trono */ for (let q = 0; q < 9; q++) { const z = 13 - q * 1.9, k = .8 + rd() * .4; F.quad([[-1.9 - rd() * .1, .05, z], [1.9 + rd() * .1, .05, z], [1.9 + rd() * .1, .05, z - 1.86], [-1.9 - rd() * .1, .05, z - 1.86]], [.10 * k, .012 * k, .016 * k], TX.pano, 60, [0, 1, 0]); } facho(sai, 0, -8); },
    /* a parede da Porta Final (as folhas da porta se mexem: ficam no catacumbas.js) */
    *portaF(PL, c, F, FM, sai, rd) { const f = parede(F, FM, 'n', PL.C, sai), S = (s, y, r) => { const k = .8 + r() * .4; return [k, k, k]; }, q = VO(-3.6, 3.6, 0, 6.2, .9); yield* muro(f, rd, [q], S); interior(f, q, 2.4, PRETO, TX.nada); moldura(f, q, S, rd, 1.15, .42); yield; for (const s of [-1, 1]) { for (let i = 0; i < 5; i++) f.forma('cranio', 1, s * 5.4, 1.1 + i * 1.25, .2, 2.0); f.tocha(s * 8, 4.4); f.forma('lamento', 1, s * 7.9, 0, 2.2, 1.1); f.chama(s * 7.9, 2.62 * 1.1, 2.2 + .73, .8, 1.2, 0x6aff8a, 0); f.luz(s * 7.9, 3.8, 3.2, 5, 18, [.18, 1, .3]); yield; } },
  };

  // ---------------- piso, pilares, arcos e abóbada de um trecho
  function *casca(PL, c, F, rd) {
    const C = PL.C, X = l => c.fech[l] ? FACE + .3 : MC, xo = -X('o'), xl = X('l'), zn = -X('n'), zs = X('s'), pit = c.esp === 'descida' ? [-4.6, 4.6, -9.2, 3.2] : c.esp === 'entrada' && PL.k === 0 ? [-6, 6, 1.2, 11.5] : null, noPoco = (x, z, m = 0) => pit && x > pit[0] - m && x < pit[1] + m && z > pit[2] - m && z < pit[3] + m;
    /* terra por baixo das lajes */
    { const y = -.16, P4 = pit ? [[xo, zn, xl, pit[2]], [xo, pit[3], xl, zs], [xo, pit[2], pit[0], pit[3]], [pit[1], pit[2], xl, pit[3]]] : [[xo, zn, 0, 0], [0, zn, xl, 0], [xo, 0, 0, zs], [0, 0, xl, zs]]; for (const [a, b, d, e] of P4) if (d - a > .1 && e - b > .1) { const J = JUNTA[PL.TM.extra]; if (J && !c.esp) { for (let q = 0; q < 16; q++) { const x0 = a + (d - a) * (q % 4) / 4, x1 = x0 + (d - a) / 4, z0 = b + (e - b) * Math.floor(q / 4) / 4, z1 = z0 + (e - b) / 4, br = (x, z) => { const s = liso(-.2, .9, sin((c.x + x) * .11 + PL.k) * cos((c.z + z) * .13) + sin((c.x + x) * .23 + (c.z + z) * .17) * .5); return esc(J, .1 + s); }; F.brilho([[x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0]], [br(x0, z1), br(x1, z1), br(x1, z0), br(x0, z0)]); } } else F.quad([[a, y, e], [d, y, e], [d, y, b], [a, y, b]], TERRA, TX.rachado, 30, [0, 1, 0]); } }
    /* lajes: fiadas de larguras diferentes, com o meio do corredor gasto de tanto passar */
    const NF = 12, d = CEL / NF; for (let r = 0; r < NF; r++) { const z0 = -MC + r * d, z1 = z0 + d, zm = (z0 + z1) / 2; let x = -MC, w = 1 + rd() * 2; while (x < MC - .01) { let a = x, b = Math.min(MC, x + w); if (MC - b < .8) b = MC; x = b; w = 1.7 + rd() * 1.7; if (b < xo || a > xl || z1 < zn || z0 > zs) continue; const xm = (a + b) / 2;
        if (pit && zm > pit[2] - .2 && zm < pit[3] + .2) { if (a < pit[0] && b > pit[0]) b = pit[0]; if (a < pit[1] && b > pit[1]) a = pit[1]; if (a >= pit[0] - .01 && b <= pit[1] + .01) continue; if (b - a < .3) continue; }
        const q = rd(); if (q < .02 && abs(xm) < 11 && abs(zm) < 11 && !c.esp) continue; const gasto = Math.exp(-((Math.min(c.fech.n && c.fech.s ? 99 : abs(xm), c.fech.o && c.fech.l ? 99 : abs(zm)) / 3.2) ** 2)), k = (.74 + rd() * .4) * (1 + gasto * .16), y = q > .9 ? .035 : -.012 + rd() * .024 - gasto * .012, xc = (a + b) / 2;
        F.pedra(xc, y, zm, 1, 0, 0, 0, 0, -1, 0, 1, 0, (b - a) / 2 - .015, d / 2 - .015, .055, C[0] * k, C[1] * k, C[2] * k, q > .7 ? TX.rachado : TX.pedra, 30, rd, q > .8 && q < .9); } if (r % 3 === 2) yield; }
    /* pilares nos quatro cantos: mais finos quando ficam soltos no meio de um salão */
    for (const [sx, sz, ry] of G4) { const p = solto(PL, c.i + (sx > 0 ? 1 : 0), c.j + (sz > 0 ? 1 : 0)) ? LIVRE / PIL : 1; F.malha(forma('pilar', (c.i + c.j) % 2), mt(sx * MC, 0, sz * MC, p, 1, p, 0, ry, 0), PL.tomP); } yield;
    /* abóbada: a superfície e as nervuras */
    const n = 18, cv = PL.C.map(v => v * .8); { const gx = [], gz = []; for (let i = 0; i <= n; i++) { const u = -MC + CEL * i / n; gx.push(Math.max(xo, Math.min(xl, u))); gz.push(Math.max(zn, Math.min(zs, u))); }
      for (let i = 0; i < n; i++) { for (let j = 0; j < n; j++) { const a = gx[i], b = gx[i + 1], e = gz[j], g = gz[j + 1]; if (b - a < .01 || g - e < .01) continue; const k = .8 + rd() * .3; F.quad([[a, teto(a, e), e], [b, teto(b, e), e], [b, teto(b, g), g], [a, teto(a, g), g]], [cv[0] * k, cv[1] * k, cv[2] * k], TX.bloco); } if (i % 6 === 5) yield; } }
    const curva = (u, d2 = 0) => { const y = Y0 + RV * ogiva(u), h = 1e-3, t = [2 * h * AV, RV * (ogiva(Math.min(.9999, u + h)) - ogiva(Math.max(-.9999, u - h)))], l = Math.hypot(t[0], t[1]) || 1; return [u * AV + t[1] / l * d2, y - t[0] / l * d2]; };
    const aduelas = (lado, dist, p1, e, nA) => { const [nx, nz] = LADO[lado], ux = nz, uz = -nx, w = (s, y, p) => [-nx * dist + ux * s + nx * p, y, -nz * dist + uz * s + nz * p]; for (let i = 0; i < nA; i++) { const u0 = -.985 + 1.97 * i / nA, u1 = -.985 + 1.97 * (i + 1) / nA, k = .82 + rd() * .4, co = [C[0] * k, C[1] * k, C[2] * k], g = .02, A0 = curva(u0 + g * .3), A1 = curva(u1 - g * .3), B0 = curva(u0 + g * .3, e), B1 = curva(u1 - g * .3, e); F.quad([w(...B0, p1), w(...B1, p1), w(...A1, p1), w(...A0, p1)], co); F.quad([w(...B0, 0), w(...B1, 0), w(...B1, p1), w(...B0, p1)], co.map(v => v * .8)); } };
    for (const l of 'olns') if (c.fech[l]) aduelas(l, FACE, .5, .5, 13); else aduelas(l, MC, 1.7, .75, 13); yield;
    for (const s of [-1, 1]) for (let i = 0; i < 16; i++) { const u0 = -1 + i / 8, u1 = -1 + (i + 1) / 8, k = .8 + rd() * .4, co = [C[0] * k, C[1] * k, C[2] * k], y0 = Y0 + RV * ogiva(u0), y1 = Y0 + RV * ogiva(u1), a = u0 * AV, b = u1 * AV, h = .2, e = .5, P = (t, y, l) => [t + l * h, y, s * t - s * l * h]; F.quad([P(a, y0 - e, -1), P(b, y1 - e, -1), P(b, y1 - e, 1), P(a, y0 - e, 1)], co); for (const l of [-1, 1]) F.quad([P(a, y0 - e, l), P(b, y1 - e, l), P(b, y1 + .05, l), P(a, y0 + .05, l)], co.map(v => v * .85)); }
    F.malha(forma('chave', 0), mt(0, TOPO - .55, 0), PL.tomP);
  }
  /* um canto da grade sem nenhuma parede encostada */
  function solto(PL, a, b) { if (a <= 0 || b <= 0 || a >= PL.GN || b >= PL.GN) return false; const L = PL.L; return !L.hw[a - 1][b - 1] && !L.hw[a - 1][b] && !L.vw[a - 1][b - 1] && !L.vw[a][b - 1]; }

  /* o trecho inteiro: devolve { grande, miudo } (geometrias) */
  function *cela(PL, i, j) {
    const c = PL.cel[i][j], F = fabrica(9000), FM = fabrica(9000), rd = sorteio(c.sem + 99);
    yield* casca(PL, c, F, rd); yield; const sai = novoSai(PL); yield* recheio(PL, c, F, FM, sai); c.L = sai; yield;
    /* luzes daqui e dos vizinhos que se enxergam pelo arco */
    const L = sai.luz.slice(), VZ = [['o', -1, 0], ['l', 1, 0], ['n', 0, -1], ['s', 0, 1]]; for (const [l, a, b] of VZ) if (!c.fech[l]) { const v = luzes(PL, i + a, j + b); if (v) for (const q of v.luz) if (q.r2 > 60) L.push({ ...q, x: q.x + a * CEL, z: q.z + b * CEL, vao: { x: a !== 0, e: (a + b) * MC, l: MC - PIL } }); }
    const am = PL.TM.amb || .085, amb = [am * (.55 + PL.corT[0] * .45), am * (.55 + PL.corT[1] * .45), am * (.58 + PL.corT[2] * .45)], fe = c.fech;
    const dobra = (x, y, z) => { let d = 9; if (fe.o) d = Math.min(d, x + FACE); if (fe.l) d = Math.min(d, FACE - x); if (fe.n) d = Math.min(d, z + FACE); if (fe.s) d = Math.min(d, FACE - z); const pe = Math.max(0, y) + Math.max(0, d) * .9; return (.42 + .58 * liso(0, 2.1, pe)) * (d < -.25 ? 1 - .34 * Math.min(1, -d / 2) : 1) * (1 - .3 * liso(8, TOPO, y)); };
    yield* F.assa(L, amb, dobra); yield; yield* FM.assa(L, amb, dobra); return { grande: F.fim(), miudo: FM.n ? FM.fim() : null };
  }
  Object.assign(Cata3D, { planta, luzes, cela, solto, NICHO, ESPECIAL, braseiro, parede, muro, moldura, interior, VO, alto });
})();
