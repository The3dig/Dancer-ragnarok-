// =====================================================================
//  🎩 O que só os dez chefes das Terras soltam (02/01/2027): um chapéu esculpido na cara de cada um, que aparece na cabeça do herói, e uma Carta de Mestre.
//  O Rone: "equipamento não pode ser genérico senão perde a graça". Por isso cada chapéu tem um DOM (I.dom: o poder dele, somado pelo Poderes) e cresce com
//  quem usa, do nível do chefe até o 300: o do primeiro chefe continua valendo no fim, e a escolha é pelo dom.
//  Medidas das esculturas: as de chapeus_formas.js (raio 1 = a volta da cabeça; y 0 = a aba; +z = a frente). Nomes e frases: criados para o jogo, não estão no livro.
// =====================================================================
'use strict';
(() => {
  if (typeof TerrasMvp === 'undefined' || typeof ChapeusFormas === 'undefined') return;
  const { M, V, ACO, PANO, OSSO, LUZ, JOIA, afila, molda, placa, sorteio, liso, malha, casco, bordo, risco, cinta, meio, crista, gema, chifre, espinho, cranio, caveira } = ChapeusFormas.K, H = ChapeusFormas.H, FERA = ChapeusFormas.TIPO.fera, { sin: S, cos: C, PI, abs, min, max } = Math, T2 = PI * 2;
  /* [id, nome, chefe, dom, jeito dos números, frase] */
  const CH = [
    ['tm_elmo_voz', 'Elmo da Voz', 'tmSentinela', { escudo: .12, c_vazio: .15, r_vazio: .08 }, { def: 1.12, pow: .94 }, 'Encoste o ouvido. Ele ainda repete o recado.'],
    ['tm_coroa_torta', 'Coroa Torta', 'tmFuturo', { dano: .05, roubo: .008 }, { pow: 1.08, hp: .95 }, 'Ninguém a endireitou, porque não sobrou ninguém.'],
    ['tm_crista_arauto', 'Crista do Arauto', 'tmArauto', { estrelas: .70, vel: .03 }, { pow: 1.05 }, 'Quem usa sempre chega um pouco antes da notícia.'],
    ['tm_diadema_luas', 'Diadema das Três Luas', 'tmOndas', { regen: .004, spregen: .007, c_agua: .20 }, { sp: 1.5, hp: 1.08, pow: .95 }, 'A do meio tem o sono leve.'],
    ['tm_chifres_colheita', 'Chifres da Colheita', 'tmCeifador', { execucao: .24, sede: .02 }, { pow: 1.06, def: .95 }, 'Ele contava as fileiras. Agora conta você.'],
    ['tm_coroa_basalto', 'Coroa de Basalto', 'tmReipedra', { reduz: .07, reflexo: 1.6 }, { def: 1.2, hp: 1.12, pow: .90 }, 'Pesa como uma promessa que ninguém cumpriu.'],
    ['tm_primeira_coroa', 'A Primeira Coroa', 'tmPrimeirorei', { chefe: .10, segura: .30 }, { hp: 1.06 }, 'Foi feita antes de alguém saber para quê.'],
    ['tm_cranio_ultimo', 'Crânio do Último Bicho', 'tmOssos', { hp: .09, baixa: .14, c_osso: .20 }, { hp: 1.15, pow: .97 }, 'Ele era grande, manso, e gostava de chuva.'],
    ['tm_dedos_silencio', 'Dedos do Silêncio', 'tmMao', { cala: 1.5, critDano: .20 }, { pow: 1.08 }, 'Segura a cabeça de quem usa com muito cuidado.'],
    ['tm_aureola_ninguem', 'Auréola de Ninguém', 'tmAusencia', { fase: .08, reescreve: .14, dano: .06 }, { pow: 1.04, hp: 1.04 }, 'Só acende quando alguém chama pelo nome.'],
  ];
  const ICO = '⛑️', FIX = { crit: 1, spd: 1 };
  for (const [id, nome, k, dom, jeito, frase] of CH) {
    const lv = TerrasMvp.M[k].lv, I = ITEMS[id] = { name: nome, ic: ICO, kind: 'equip', slot: 'capacete', rar: lv >= 150 ? 6 : 5, price: 0, sell: 30000 + lv * 200, lvReq: lv, cresce: 300, dom, frase, tmvp: k, img: `${window.GAME_BASE || ''}arte/icones/${id}.webp` }; let nv = -1, m = null;
    Object.defineProperty(I, 'mods', { enumerable: true, get() { const L = max(lv, min(300, P.lv || 1)); if (L !== nv) { nv = L; m = Arsenal.molda('capacete', Arsenal.forca(L) * .97, jeito); for (const q in FIX) if (m[q]) m[q] = Math.round(m[q] * min(1, .25 + L / 130) * 100) / 100; } return m; } });
  }
  if (typeof Poderes !== 'undefined') Poderes.FONTES.push(() => { const o = {}; for (const e of Object.values(P.equip || {})) { const I = ITEMS[e]; if (!I || !I.dom || Vida.nivelItem(e) > P.lv) continue; for (const q in I.dom) o[q] = (o[q] || 0) + I.dom[q]; } return o; });

  // ================================================================ as esculturas
  /* a cabeça de cristal da Sentinela, crescendo por cima do elmo dela */
  H.tm_elmo_voz = (o, T) => {
    const aco = ACO(0x34323e), cl = ACO(0x6a6880), os = OSSO(0xded6cc), cr = JOIA(0x8a4aff), cr2 = JOIA(0x4a22b8), pan = PANO(0x4a2a8a), q = casco(o, T, aco, { bico: .12, rel: (a, y) => .035 * abs(S(a * 3)) * liso(.1, .5, y) });
    bordo(o, q, cl, .058); cinta(o, q, cl, .05, .055); cinta(o, q, pan, .17, .03); crista(o, q, cl, .05, .04); const rd = sorteio(11);
    for (let i = 0; i < 30; i++) { const s = .10 + rd() * .66, m = meio(q, s, -.15), x = (rd() - .5) * 1.0 * (1 - abs(s - .42)), h = (.30 + rd() * .55) * (1 - abs(x) * .5), g = new THREE.ConeGeometry(.07 + rd() * .05, h, 5); g.translate(0, h / 2, 0); o.p(g, i % 3 ? cr : cr2, x, m.p[1] - x * x * .55 - .05, m.p[2], 1, 1, 1, m.n.z * .9 + (rd() - .5) * .5 - .2, rd() * 3, -x * 1.4 + (rd() - .5) * .4); }
    chifre(o, os, [[1.00, .10, .12], [1.36, .20, .14], [1.60, .50, .06], [1.52, .92, -.04]], .11, .012, 16); gema(o, [0, .14, q.em(0, .14)[2] + .06], 0xa060ff, .10, cl, -.1);
  };
  /* a coroa que escorregou e ninguém pôs no lugar: prata gasta, pontas desiguais, uma quebrada */
  H.tm_coroa_torta = (o, T) => {
    const pr = ACO(0xc4c0d0), es = ACO(0x3a3742), r = T === FERA ? 1.16 : 1.10, rd = sorteio(5), yy = a => .10 + .17 * S(a + .9), pt = (a, e = 0, y = 0) => [S(a) * (r + e), yy(a) + y, C(a) * (r + e)], vol = (e, y, raio, m) => o.p(afila(Array.from({ length: 41 }, (_, i) => pt(i / 40 * T2, e, y)), raio, raio, 84, 6), m);
    o.p(malha(48, 3, (u, v) => pt(u * T2, .02, -.10 + v * .22), false), pr); o.p(malha(48, 3, (u, v) => pt(u * T2, -.02, -.10 + v * .22), true), es); vol(.03, -.10, .035, es); vol(.03, .12, .035, es);
    const A = [.96, .52, 1.02, .46, .74, .24, .62, .36, .80, .48, .76, .40, 1.00]; A.forEach((h, i) => { const a = i / A.length * T2, p = pt(a, 0, .10), q = i === 5; o.p(afila([p, [p[0] * 1.10, p[1] + h * .5, p[2] * 1.10], [p[0] * (q ? 1.16 : 1.04), p[1] + h, p[2] * (q ? 1.16 : 1.04)]], .125, q ? .06 : .008, 7, 6), i % 2 ? es : pr); if (i % 2 === 0) o.p(afila([[p[0], p[1], p[2]], [p[0] * 1.2, p[1] + h * .22, p[2] * 1.2], [p[0] * 1.30, p[1] + h * .55, p[2] * 1.30]], .06, .006, 6, 5), es); });
    o.p(placa([[0, .30], [.26, 0], [0, -.30], [-.26, 0]], .06, .02), pr, 0, yy(0) + .02, r + .05); for (let i = 0; i < 8; i++) { const a = i / 8 * T2; o.p(afila([[0, 0, 0], [S(a) * .07, C(a) * .07, 0], [S(a + .2) * .17, C(a + .2) * .17, 0]], .022, .004, 4, 4), M(0x0c0a10, { puro: true }), 0, yy(0) + .02, r + .10); }
  };
  /* o leque de placas de cristal da testa do Arauto, com a marca vermelha */
  H.tm_crista_arauto = (o, T) => {
    const a1 = JOIA(0x3a1c8a), a2 = JOIA(0x6a3ae0), fe = ACO(0x2a2438), ver = LUZ(0xff3020), r = T === FERA ? 1.14 : 1.08, rd = sorteio(8); o.p(malha(44, 3, (u, v) => { const a = u * T2, y = -.06 + v * .18 + .10 * C(a); return [S(a) * (r + .03), y, C(a) * (r + .03)]; }, false), fe); for (const y of [-.07, .12]) o.p(afila(Array.from({ length: 41 }, (_, i) => { const a = i / 40 * T2; return [S(a) * (r + .04), y + .10 * C(a), C(a) * (r + .04)]; }), .03, .03, 84, 5), a1);
    const lam = (x, y, z, h, l, rx, ry, rz, m) => o.p(placa([[-l * .35, 0], [l * .35, 0], [l, h * .30], [l * .55, h * .72], [0, h], [-l * .55, h * .72], [-l, h * .30]], .05, .03), m, x, y, z, 1, 1, 1, rx, ry, rz);
    for (let f = 0; f < 4; f++) { const n = [9, 8, 7, 4][f], z = r * .98 - f * .44; for (let i = 0; i < n; i++) { const u = (i - (n - 1) / 2) / ((n - 1) / 2 || 1), x = u * r * (.86 - f * .06), zz = f ? z : C(Math.asin(min(1, abs(x) / r))) * r, h = (1.02 - .42 * u * u) * (1 - f * .12) * (.85 + rd() * .3); lam(x, .10 + f * .16 + (1 - u * u) * .10 * f, zz, h, .11, -.34 - f * .30, u * .7, -u * .62, (i + f) % 2 ? a1 : a2); } }
    const rz = r + .13; for (let i = 0; i < 6; i++) { const a = i / 6 * PI; o.p(afila([[-S(a) * .15, -C(a) * .15, 0], [0, 0, .012], [S(a) * .15, C(a) * .15, 0]], .016, .016, 4, 4), ver, 0, .12, rz); }
  };
  /* três luas presas numa onda de prata */
  H.tm_diadema_luas = (o, T, X) => {
    const pr = ACO(0xa8d8e0), es = ACO(0x2f6a78), lua = M(0xf0ecdc, { tx: 'pedra', emissive: 0xf0ecdc, emissiveIntensity: .38 }), lu2 = M(0xbfe6f0, { tx: 'pedra', emissive: 0xbfe6f0, emissiveIntensity: .40 }), r = T === FERA ? 1.16 : 1.09;
    const ond = (fase, e, y, h, raio, m) => o.p(afila(Array.from({ length: 73 }, (_, i) => { const a = i / 72 * T2; return [S(a) * (r + e), y + h * S(a * 9 + fase), C(a) * (r + e)]; }), raio, raio, 150, 6), m); ond(0, .03, .02, .05, .045, pr); ond(1.5, .04, .10, .055, .035, es); ond(3.0, .02, -.06, .04, .03, pr);
    /* a crista da onda sobe na testa e enrola */ for (const s of [-1, 1]) for (const [x, h, k] of [[.20, .78, 1], [.52, .58, .85], [.82, .40, .7]]) { const z = C(Math.asin(x / r)) * r; o.p(afila([[s * x, .02, z + .03], [s * (x + .05 * k), h * .5, z + .12], [s * (x - .06 * k), h * .88, z + .10], [s * (x - .20 * k), h * .94, z + .06], [s * (x - .22 * k), h * .76, z + .05], [s * (x - .13 * k), h * .74, z + .06]], .055 * k, .018, 22, 6), h > .7 ? pr : es); }
    const esf = (m, R, x, y, z) => { o.p(molda(new THREE.SphereGeometry(R, 18, 13), v => { const n = S(v.x * 23 + 1) * S(v.y * 19 + 2) * S(v.z * 21); v.multiplyScalar(1 - .05 * max(0, n)); }), m, x, y, z); o.p(new THREE.TorusGeometry(R * 1.16, R * .09, 5, 26), pr, x, y, z, 1, 1, 1, .5, .3, 0); }; X.solto([0, .1, 0], b => { const g = o; o = b; esf(lua, .22, 0, .98, r * .96); esf(lu2, .15, -.56, .80, r * .84); esf(lu2, .15, .56, .80, r * .84); o = g; });
    for (let i = 0; i < 7; i++) { const a = PI * .62 + i / 6 * PI * .76; o.p(new THREE.SphereGeometry(.055, 9, 7), M(0xf6f4ea, { tx: 'pele' }), S(a) * (r + .06), .03, C(a) * (r + .06)); }
  };
  /* o elmo do Ceifador: dois chifres para cima, dois para baixo, costelas dos lados e o pano vermelho atrás */
  H.tm_chifres_colheita = (o, T, X) => {
    const fe = ACO(0x262028), cl = ACO(0x5a4a50), os = OSSO(0xdccdb4), ver = PANO(0x8a1420), ve2 = PANO(0x5a0c14), q = casco(o, T, fe, { bico: .16, desce: 1.02, rel: (a, y) => .03 * abs(S(a * 5)) * liso(-.1, .5, y) }); bordo(o, q, cl, .055); crista(o, q, cl, .07, .045, -.5, .04); cinta(o, q, cl, .06, .045);
    chifre(o, os, [[.46, .58, .40], [.80, 1.02, .34], [.82, 1.50, .16], [.44, 1.86, .02]], .125, .012, 20, t => 1 + .07 * S(t * 40)); chifre(o, os, [[.96, .16, .20], [1.44, .22, .26], [1.62, -.14, .40], [1.44, -.50, .56]], .105, .012, 18, t => 1 + .07 * S(t * 36));
    for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const a = s * (1.15 + i * .17), y = -.10 - i * .05; o.p(afila([q.em(a, y + .18, .03), q.em(a + s * .05, y, .10), q.em(a - s * .08, y - .20, .06)], .038, .010, 8, 5), os); }
    for (const s of [-1, 1]) { const p = q.em(s * .40, .20, .03); o.p(placa([[-.17, .07], [.02, .10], [.18, -.02], [-.10, -.07]].map(v => [v[0] * -s, v[1]]), .04, .012), LUZ(0xff3a30), p[0], p[1], p[2], 1, 1, 1, -.25, s * .42, s * -.12); }
    X.solto([0, .05, -1.05], b => { for (const [v0, m] of [[false, ver], [true, ve2]]) b.p(malha(22, 9, (u, v) => { const a = PI * .66 + u * PI * .68, R = 1.13 + v * .28 + .05 * S(a * 12) * (.3 + v) - (v0 ? .012 : 0), ras = v > .96 ? .16 * abs(S(u * 31)) : 0; return [S(a) * R, -.05 - v * (T === FERA ? 1.15 : 1.75) + ras, C(a) * R * .96 + 1.05]; }, v0), m); });
  };
  /* colunas de basalto, como as do ombro do Rei de Pedra, com musgo no alto */
  H.tm_coroa_basalto = (o, T) => {
    const ba = M(0x4a4a52, { tx: 'pedra' }), b2 = M(0x62605c, { tx: 'pedra' }), mu = M(0x5a7438, { tx: 'pano' }), ru = LUZ(0xff7a3a), r = T === FERA ? 1.16 : 1.10, rd = sorteio(21); o.p(malha(28, 3, (u, v) => { const a = u * T2, e = .05 + .03 * S(a * 7); return [S(a) * (r + e), -.10 + v * .26, C(a) * (r + e)]; }, false), b2); o.p(malha(28, 2, (u, v) => { const a = u * T2; return [S(a) * (r - .03), -.10 + v * .26, C(a) * (r - .03)]; }, true), ba);
    for (let f = 0; f < 2; f++) for (let i = 0; i < 17; i++) { const a = (i + f * .5) / 17 * T2, fr = .5 + .5 * C(a), h = (.28 + .52 * fr * fr + rd() * .34) * (f ? .8 : 1), e = f ? -.16 : .03, g = new THREE.CylinderGeometry(.095, .105, h, 6); g.translate(0, h / 2, 0); const x = S(a) * (r + e), z = C(a) * (r + e), ic = .16 + rd() * .16; o.p(g, (i + f) % 3 ? ba : b2, x, .04, z, 1, 1, 1, C(a) * ic, rd() * 3, -S(a) * ic); if ((i * 7 + f) % 4 === 0) o.p(new THREE.SphereGeometry(.098, 8, 5), mu, x + S(a) * S(ic) * h, .03 + C(ic) * h, z + C(a) * S(ic) * h, 1, .42, 1); }
    for (const s of [-1, 1]) { const a = s * .26; o.p(placa([[-.12, .035], [.10, .05], [.12, -.03], [-.10, -.045]].map(v => [v[0] * -s, v[1]]), .03, .01), ru, S(a) * (r + .10), .03, C(a) * (r + .10), 1, 1, 1, 0, a, s * -.14); }
  };
  /* ouro velho com zinabre, sete pontas altas e os quatro olhos negros do Primeiro Rei */
  H.tm_primeira_coroa = (o, T) => {
    const ou = ACO(0xcf9f48), es = ACO(0x6a4a1c), zi = M(0x3f7a66, { tx: 'pedra' }), ne = M(0x08060c, { puro: true }), r = T === FERA ? 1.15 : 1.09, aro = (y, e, raio, m) => o.p(new THREE.TorusGeometry(r + e, raio, 7, 44).rotateX(PI / 2), m, 0, y, 0);
    o.p(new THREE.CylinderGeometry(r + .05, r + .02, .30, 44, 1, true), ou, 0, .08, 0); o.p(new THREE.CylinderGeometry(r, r - .02, .30, 34, 1, true).scale(-1, 1, 1), es, 0, .08, 0); aro(-.07, .04, .045, ou); aro(.23, .06, .045, ou); aro(.08, .055, .014, es);
    for (let i = 0; i < 9; i++) { const a = i / 9 * T2, k = .5 + .5 * C(a), h = .46 + .46 * k, x = S(a) * (r + .03), z = C(a) * (r + .03); o.em(x, .22, z, a, 1, () => { o.p(placa([[-.19, 0], [.19, 0], [.12, h * .30], [.16, h * .46], [.06, h * .60], [0, h], [-.06, h * .60], [-.16, h * .46], [-.12, h * .30]], .05, .016), ou, 0, 0, 0, 1, 1, 1, .06); o.p(new THREE.SphereGeometry(.052, 9, 7), ou, 0, h + .03, .05); o.p(placa([[0, h * .14], [.055, h * .32], [0, h * .52], [-.055, h * .32]], .03, .008), es, 0, 0, .045); }); if (i % 3 === 1) o.p(new THREE.SphereGeometry(.07, 7, 5), zi, x * 1.02, .18, z * 1.02, 1.5, .8, .6, 0, a, 0); }
    for (const a of [-.52, -.19, .19, .52]) { const k = abs(a) < .3 ? 1.15 : .9; o.p(new THREE.SphereGeometry(.085 * k, 12, 8), ne, S(a) * (r + .07), .08, C(a) * (r + .07), 1.35, .82, .6, 0, a, a * -.3); o.p(new THREE.TorusGeometry(.092 * k, .018, 5, 20).scale(1.35, .82, 1), ou, S(a) * (r + .08), .08, C(a) * (r + .08), 1, 1, 1, 0, a, a * -.3); o.p(new THREE.SphereGeometry(.018, 6, 5), LUZ(0xffe9a0), S(a) * (r + .125) + .02, .11, C(a) * (r + .125)); }
    for (const a of [-1.0, 1.0, -1.6, 1.6, -2.3, 2.3, PI]) gema(o, [S(a) * (r + .06), .08, C(a) * (r + .06)], abs(a) > 1.2 && abs(a) < 2 ? 0x2a8a70 : 0xa82030, .062, ou, 0, a);
  };
  /* o crânio de um bicho de três olhos, com galhada */
  H.tm_cranio_ultimo = (o, T) => {
    const os = OSSO(0xd8c8a4), es = OSSO(0x8a7450), q = cranio(o, T, os, { bico: .10 }), luz = LUZ(0xffc860), k = caveira(o, q, os, luz, { dentes: 8, dente: OSSO(0xefe6cf) }), esc = M(0x070406, { puro: true }); bordo(o, q, es, .045);
    { const y = min(q.topo * .86, q.testa + .74 * k), p = q.em(0, y, .03); o.p(placa([[-.13, 0], [0, .15], [.13, 0], [0, -.11]], .05, .012), esc, p[0], p[1], p[2], k, k, 1, -.5); const e = q.em(0, y, .08); o.p(new THREE.SphereGeometry(.045 * k, 9, 7), luz, ...e); }
    for (const s of [-1, 1]) { const g = (P0, r0, r1) => o.p(afila(P0.map(p => [p[0] * s, p[1], p[2]]), r0, r1, 14, 7, t => 1 + .05 * S(t * 30)), es); g([[.52, .52, .10], [.92, .98, .02], [1.20, 1.42, .14], [1.10, 1.92, .30]], .10, .016); g([[.86, .92, .03], [1.20, .98, .28], [1.46, 1.24, .44]], .065, .010); g([[1.14, 1.30, .10], [1.48, 1.44, .04], [1.70, 1.76, .10]], .060, .010); g([[1.19, 1.56, .18], [.90, 1.74, .36], [.84, 2.02, .44]], .050, .008); }
  };
  /* a mão do Silêncio pousada na cabeça, com os dedos pendurados em volta do rosto */
  H.tm_dedos_silencio = (o, T) => {
    const pe = M(0x1c1c4a, { tx: 'pele' }), es = M(0x12122e, { tx: 'pele' }), un = OSSO(0x8f8cd8), lu = LUZ(0x7a6aff), ft = T.topo, L = T.lado, fr = T === FERA;
    o.p(molda(new THREE.SphereGeometry(1, 24, 14), v => { v.x *= .78; v.z *= .74; v.y = v.y * .24; }), pe, 0, ft + .10, -.02); o.p(afila([[0, ft + .18, -.25], [.02, ft + .46, -.40], [-.04, ft + .74, -.30], [.02, ft + .94, -.08]], .34, .28, 14, 10, t => 1 + .05 * S(t * 18)), pe); for (let i = 0; i < 7; i++) { const a = i / 7 * T2; o.p(afila([[S(a) * .24, ft + .90, -.10 + C(a) * .22], [S(a) * .44, ft + 1.04, -.04 + C(a) * .42], [S(a) * .62, ft + 1.22 + .1 * S(i * 3), C(a) * .52]], .07, .006, 7, 5), i % 2 ? es : lu); }
    for (const [a, c, r0] of [[-.62, 1, .155], [-.02, .62, .15], [.58, 1, .155], [1.42, 1.15, .15], [-1.62, 1.05, .165]]) { const R = e => 1.06 + e, kx = 1 + (L - 1) * .8, p = (ang, y, e = 0) => [S(ang) * R(e) * kx, y, C(ang) * R(e)], fim = (fr ? -.55 : -.80) * c, P0 = [[S(a) * .55, ft + .16, C(a) * .52], p(a, ft * .62, .16), p(a, .18, .24), p(a * 1.02, -.10 + fim * .30, .20), p(a * 1.03, fim, .10)]; o.p(afila(P0, r0, r0 * .62, 26, 9, t => 1 + .22 * Math.exp(-((t - .34) ** 2) * 190) + .20 * Math.exp(-((t - .66) ** 2) * 220)), pe); const f = p(a * 1.03, fim, .10), g = p(a * 1.0, fim - .30 * c, .0); o.p(afila([f, [(f[0] + g[0]) / 2 * 1.04, (f[1] + g[1]) / 2, (f[2] + g[2]) / 2 * 1.04], g], .095, .008, 7, 6), un); for (const t of [.30, .62]) { const u = P0[t < .5 ? 1 : 3], v = P0[t < .5 ? 2 : 4]; o.p(afila([[u[0] * 1.10, u[1], u[2] * 1.10], [(u[0] + v[0]) / 2 * 1.13 + .03, (u[1] + v[1]) / 2, (u[2] + v[2]) / 2 * 1.13], [v[0] * 1.10, v[1], v[2] * 1.10]], .016, .005, 6, 4), lu); } }
  };
  /* um anel de luz partido, com os pedaços boiando onde falta */
  H.tm_aureola_ninguem = (o, T, X) => {
    const br = LUZ(0xdfe9ff), az = JOIA(0x9ab4ff), es = M(0x14161f, { tx: 'metal', metalness: .6, roughness: .4 }), y0 = T.topo + .52, R = 1.02, rd = sorteio(17), ar = (a0, a1, r, raio, m, dy = 0) => { const n = 46; return [afila(Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [S(a) * r, y0 + dy + .10 * C(a), C(a) * r - .12]; }), raio, raio, n * 2, 7), m]; };
    X.solto([0, y0 - .2, -.1], b => { const q = (g, m) => { g.translate(0, -(y0 - .2), .1); b.p(g, m); }; q(...ar(.55, T2 - .35, R - .045, .050, es)); q(...ar(.58, T2 - .38, R + .03, .058, br)); q(...ar(.95, T2 - .80, R + .20, .026, br, .02)); q(...ar(1.3, T2 - 1.2, R - .17, .020, br));
      for (let i = 0; i < 16; i++) { const a = -.34 + i / 15 * .88, e = (rd() - .5) * .44, g = new THREE.OctahedronGeometry(.045 + rd() * .06, 0); g.scale(1, 1.9, .7); g.rotateZ(rd() * 3); g.translate(S(a) * (R + e), y0 + .10 + (rd() - .4) * .46, C(a) * (R + e) - .12); q(g, i % 3 ? br : es); } for (let i = 0; i < 9; i++) { const a = .7 + i / 9 * (T2 - 1.3), g = new THREE.ConeGeometry(.045, .26 + .12 * (i % 2), 4); g.translate(0, .16, 0); g.rotateX(-.35 * C(a)); g.rotateZ(.35 * S(a)); g.translate(S(a) * (R + .05), y0 + .04, C(a) * (R + .05) - .12); q(g, i % 2 ? br : es); } });
  };

  // ================================================================ as dez cartas de Mestre
  const CARTAS = {
    mestre_voz: ['A Frase Dentro do Elmo', 'capacete', { def: 60, hp: 1500 }, { escudo: .30, reduz: .05, c_vazio: .25 }, 'tmSentinela', 'Ela só falou uma vez. Foi o bastante.'],
    mestre_trono: ['O Homem do Trono', 'arma', { pow: 120, crit: .06 }, { dano: .16, baixa: .35 }, 'tmFuturo', 'Ele venceu todos. Contou até zero.'],
    mestre_noticia: ['A Quarta Notícia', 'luvas', { pow: 90, hp: 1400, crit: .05 }, { eco: .22, estrelas: 1.1 }, 'tmArauto', 'Era boa. Por isso ele esqueceu.'],
    mestre_fundo: ['O Fundo do Mar', 'colar', { hp: 2600, sp: 900, pow: 60 }, { regen: .010, spregen: .014, c_agua: .40, dano: .06 }, 'tmOndas', 'Lá embaixo não existe cima.'],
    mestre_fileira: ['A Última Fileira', 'arma', { pow: 190, crit: .10 }, { execucao: .55, sede: .05 }, 'tmCeifador', 'Ele deixou uma pessoa em pé. Nunca soube dizer por quê.'],
    mestre_peso: ['O Peso do Reino', 'armadura', { def: 210, hp: 4600 }, { reduz: .15, reflexo: 4, segura: .35 }, 'tmReipedra', 'Ponha no chão. Ninguém vai cair.'],
    mestre_vago: ['O Trono Está Vago', 'anel', { pow: 130, hp: 2200, def: 60 }, { chefe: .28, segura: .50 }, 'tmPrimeirorei', 'E continua sendo a melhor notícia do Reino.'],
    mestre_luto: ['O Luto dos Mundos', 'colar', { pow: 150, hp: 3200 }, { hp: .18, c_osso: .35, baixa: .30, dano: .08 }, 'tmOssos', 'Diga um nome em voz alta. Qualquer um.'],
    mestre_mao: ['Antes do Primeiro Som', 'luvas', { pow: 190, crit: .12 }, { cala: 3.2, critDano: .40 }, 'tmMao', 'Ela só queria saber que barulho era aquele.'],
    mestre_ausencia: ['Alguém Chamou', 'anel', { pow: 180, hp: 2600, crit: .08 }, { reescreve: .28, fase: .14, dano: .14 }, 'tmAusencia', 'E ele virou a cabeça. Devagar, como quem não acredita.'],
  };
  for (const [id, [nome, cslot, mods, poder, k, frase]] of Object.entries(CARTAS)) { const I = ITEMS[id] = { name: `Carta de Mestre: ${nome}`, ic: '🃏', kind: 'carta', mestre: true, cslot, mods, mob: k, poder, frase, rar: 6, sell: 250000, price: 0 }; Object.defineProperty(I, 'onde', { enumerable: true, get: () => `${TerrasMvp.M[k].n} (${TerrasMvp.conheco(k) ? TerrasMvp.lugar(k) : 'ninguém sabe dizer onde'})` }); if (typeof CartasPoder !== 'undefined' && CartasPoder.vivo) CartasPoder.vivo(I); }
  CH.forEach(([id, , k]) => { const c = Object.keys(CARTAS).find(q => CARTAS[q][4] === k); TerrasMvp.PECA[k] = [id, c]; MOBDEF[k].drops = TerrasMvp.saque(k); });
})();
