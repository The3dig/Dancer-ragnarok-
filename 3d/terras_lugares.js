// =====================================================================
//  📖 As fichas das Terras (motor: terras.js; arte: terras/*.js). Cada lugar: estradas, relevo, cores do chão e do céu, quem mora, o que se
//  caça e por onde se passa. Medidas em metros a partir do meio do lugar (u: oeste-leste, v: norte-sul).
// =====================================================================
'use strict';
(() => {
  if (typeof Terras === 'undefined') return; Terras.FORA.length = 0; const { ficha, morro, ru, FORA } = Terras, { sin, cos, min, max, abs, hypot, PI } = Math;
  const perto = (u, v, a, b) => hypot(u - a, v - b), monte = (u, v, a, b, r, alt) => { const d = perto(u, v, a, b) / r; return d >= 1 ? 0 : alt * (1 - d * d) * (1 - d * d); };
  const pint = (t, q, k) => { for (let i = 0; i < 3; i++) t[i] = lerp(t[i], q[i], k); }, peso = (w, q, k) => { for (let i = 0; i < 4; i++) w[i] = lerp(w[i], q[i], k); };
  /* cor do chão: o número da cor como se vê, na conta da luz (a foto do chão só dá o desenho: game3d.js) */
  const lin = x => x <= .04045 ? x / 12.92 : Math.pow((x + .055) / 1.055, 2.4), cor = h => [lin((h >> 16 & 255) / 255), lin((h >> 8 & 255) / 255), lin((h & 255) / 255)], vez = (c, k) => [c[0] * k, c[1] * k, c[2] * k];
  /* a força do bicho sai da régua do jogo: o nível diz quase tudo; as contas do lado dizem o jeito dele (mais vida, mais golpe, mais pressa) */
  const conta = (L, k) => Devorador.conta(L, k), crDe = L => L < 30 ? [L * 2, L * 4] : L < 110 ? [Math.round(L * L * .07), Math.round(L * L * .13)] : [L * 22, L * 40];
  function bicho(type, name, lv, o = {}) { return { type, onde: o.onde, d: { name, lv, hp: Math.round(Forca.regua(lv) * (o.vida || 1) * (lv < 40 ? 1.9 : lv < 100 ? 1.35 : 1)), atk: Math.round(conta(lv, 2) * (o.golpe || 1)), def: Math.round(conta(lv, 3) * (o.casca || 1)), xp: Math.round(Tower.xpCampo(lv) * (o.xp || 1)), zeny: crDe(lv), speed: o.passo || 2.5, aggro: o.ve === undefined ? 11 : o.ve, respawn: o.volta || (lv < 40 ? 13 : 17), drops: o.solta || [], ...(o.mais || {}) } }; }
  const POC = lv => lv < 30 ? [['red', .3], ['blue', .14]] : lv < 60 ? [['red_m', .2], ['blue', .2]] : lv < 110 ? [['red_m', .32], ['blue_m', .2]] : [['red_g', .16], ['blue_m', .14]];

  // ================================================================ 1 · A VILA SEM NOME e a Estrada das Cinzas (livro I, caps. 1 a 4)
  addEventListener('terras:fichas', () => {
    const C1 = { cinza: cor(0x66656b), pedra: cor(0x44424b), trilha: cor(0x7f7b7c), praca: cor(0x6c6a6e), roxa: cor(0x3c3646) };
    ficha({ id: 't1', arq: 't1', nome: 'Vila sem Nome', lv: [5, 25], capitulo: 'Livro I, caps. 1 a 4',
      cid: { z: 't1_vila', n: 'Vila sem Nome', mus: 'q_floresta', u: -20, v: 30, R: 34, y: .5, pu: -14, pv: 45 },
      areas: [{ z: 't1_torre', n: 'Fronteira da Ordem', mus: 'q_guerra', u: -94, v: -64, R: 46 }, { z: 't1_cristais', n: 'Campo dos Cristais', mus: 'q_vale', u: 80, v: 95, R: 52 }, { z: 't1_cinzas', n: 'Estrada das Cinzas', mus: 'q_floresta' }],
      torre: [-110, -85], cristais: [80, 95], fila: 1,
      estradas: [[[-194, 70], [-150, 66], [-100, 48], [-60, 36], [-20, 30]], [[-20, 30], [30, 18], [70, -10], [110, -40], [150, -80], [194, -110]], [[-60, 36], [-84, 0], [-102, -44], [-108, -66]], [[30, 18], [52, 50], [72, 78]], [[110, -40], [132, -6], [140, 26]]],
      planos: [[-194, 70, 7, .4], [194, -110, 7, .4], [140, 30, 17, 2.2, 14], [-108, -76, 9, 7.6, 20]],
      rel: (u, v) => morro(u, v, 11) * 2.3 + monte(u, v, -110, -85, 62, 8.4) + monte(u, v, 140, 30, 44, 2.6) + max(0, -v - 90) * .03,
      mix(u, v, y, d) {
        const n = ru(u / 9, v / 9, 21), q = .80 + n * .42 + (ru(u / 2.3, v / 2.3, 22) - .5) * .12, t = vez(C1.cinza, q), w = [1, 0, 0, 0], r = smooth(.58, .8, ru(u / 27, v / 27, 23)); peso(w, [1, 0, 0, .9], r); pint(t, vez(C1.pedra, q), r);   /* cinza clara, com manchas de pedra escura */
        const e = smooth(3.9, 1.7, d + sin(u * 1.1 + v * .7) * .5); pint(t, vez(C1.trilha, q), e); peso(w, [1, 0, 0, 0], e); const c = hypot(u + 20, v - 30), pc = smooth(15.5, 12.5, c + sin(u * .8) * cos(v * .9)); pint(t, C1.praca, pc); peso(w, [0, 0, 1, 0], pc * .92);
        const k = smooth(38, 10, hypot(u - 80, v - 95)); pint(t, C1.roxa, k * .75); peso(w, [.3, 0, 0, .7], k * .6); return { t, w };
      },
      ceu: { hor: 0x8e4436, top: 0x26131a, sol: [0xffc4a4, .86], amb: [0xbcaeb0, .84], nev: [30, 158], dia: .3 }, ar: { cor: 0xd6cdc8, n: 300, tam: .1, cai: .5, vento: [.7, .25], solto: .5, op: .75, soma: false },
      serra: [[122, 20, 78, .56, 'quebrada'], [86, 10, 46, .40, 'quebrada'], [56, 5, 20, .26]],
      portas: [{ u: -192, v: 70, olha: PI / 2, reg: 'reino', nome: 'a passagem de volta aos Campos Dourados', cor: 0xff8a5a, r: 3 }, { u: 192, v: -110, olha: -PI / 2, para: 't2', porta: 0, nome: 'o fim da Estrada das Cinzas', cor: 0x6aa0ff, lv: 28, r: 3, fechada: 'O vento frio empurra você de volta. <b>O que está depois daqui é para o nível 30</b> (a partir do 28).' }],
      bichos: [
        bicho('t1_larva', 'Larva Faminta', 6, { passo: 2.0, ve: 5, onde: [[-140, 30, 44, 12], [-110, 96, 44, 8]], solta: [...POC(6), ['gosma', .5], ['pele_larva', .3]] }),
        bicho('t1_raiz', 'Raiz da Vila', 10, { passo: 1.6, ve: 7, vida: 1.15, onde: [[20, 96, 40, 8], [-62, -24, 30, 7], [40, -44, 30, 5]], solta: [...POC(10), ['fibra', .5], ['seiva', .2]] }),
        bicho('t1_armada', 'Larva Armada', 14, { passo: 2.4, ve: 9, casca: 1.3, onde: [[86, 36, 30, 6], [76, 96, 46, 12]], solta: [...POC(14), ['casca', .35], ['lasca', .3]] }),
        bicho('t1_eco', 'Eco da Fronteira', 18, { passo: 2.5, ve: 10, onde: [[-112, -84, 44, 12], [-20, -96, 36, 7]], solta: [...POC(18), ['fio', .4], ['veu', .16]] }),
        bicho('t1_sentinela', 'Sentinela da Névoa', 23, { passo: 2.7, ve: 13, golpe: 1.06, onde: [[126, -84, 46, 9], [150, 76, 40, 8]], solta: [...POC(23), ['lasca', .5], ['placa_vazio', .14]] })],
      gente: [{ id: 'terra', name: 'A Mulher das Raízes', u: -23.4, v: 15.2, olha: .1 }, { id: 'terra', name: 'Escriba Calisto', u: -28, v: 46.4 }, { id: 'terra', name: 'Tomé, o que Ficou', u: -50, v: 41, olha: -PI / 2 }, { id: 'healer', name: 'Curandeira Nilde', u: -31.4, v: 40.5 }, { id: 'shop', name: 'Mascate Rufo', u: -14, v: 19.2 }, { id: 'warp', city: 't1_vila', name: 'Guia de Viagem Sabel', u: -7.5, v: 43.5 }],
      segredo: { u: -168, v: -126, vira: .9, r: 5, n: 'A Escada do Abismo', cor: 0xff4a2a, xp: .12, da: { frag_carta: 3 }, txt: '🩸 <i>Os degraus descem até onde a luz não chega. Lá embaixo, alguma coisa vermelha pulsa, devagar.</i> Foi por aqui que ele subiu, no dia em que acordou.' },
      chegada: '🏚️ <i>O céu aqui é vermelho. A cinza não para de cair, e não se ouve nada: nem bicho, nem gente, nem vento.</i> Ao longe, uma torre partida.',
    });

    // ================================================================ 2 · A PONTE DOS CÉUS e a FORTALEZA DOS GUARDIÕES (livro I, caps. 20 a 24)
    { const abU = -14, abC = v => abU + 13 * sin(v / 46), abL = v => 35 + 6 * sin(v / 31 + 1), ponte = { u: -14, v: -20 }, rz = { u: -8, v: 100 }, curva = u => rz.v + 6 * sin(u / 14);
      const naP = (u, v, r = 0) => abs(v - ponte.v) < 2.75 - r && abs(u - ponte.u) < 53, naR = (u, v, r = 0) => abs(u - rz.u) < 48.5 && abs(v - curva(u)) < 1.95 - r, naRoda = (u, v, r = 0) => [-1, 1].some(s => hypot(u - ponte.u - s * 50.4, v - ponte.v) < 5.5 - r), vao = (u, v) => abs(u - abC(v)) - abL(v);   /* menor que zero: em cima do abismo */
      const picos = [[-176, 20, .95], [-150, -20, .8], [-96, -96, 1.0], [-128, 132, .9], [-62, 48, .8], [56, 62, .85], [62, -128, 1.0], [186, -30, .8], [190, -120, 1.1], [52, 142, .9], [-182, -140, .9], [102, 58, .7], [-60, -150, .9], [188, 140, .8]];
      const C2 = { pedra: cor(0x4c5264), neve: cor(0xc2cee2), trilha: cor(0x666c80), praca: cor(0x6a7086), parede: cor(0x2c303e) };
      ficha({ id: 't2', arq: 't2', nome: 'Fortaleza dos Guardiões', lv: [30, 50], capitulo: 'Livro I, caps. 20 a 24', abU, vao, ponteU: ponte.u, ponteV: ponte.v, raizU: rz.u, raizV: rz.v, picos, lamp: [[-150, 60], [-106, 24], [-132, -58], [58, -40], [140, 6], [168, 44], [84, 96], [-66, 88]],
        cid: { z: 't2_fortaleza', n: 'Fortaleza dos Guardiões', mus: 'c_cidadela', u: 116, v: -48, R: 35, y: 2, pu: 106, pv: -38 }, mvp: { u: 150, v: 112, R: 15 },
        areas: [{ z: 't2_ponte', n: 'Ponte dos Céus', mus: 'q_alem', u: -14, v: -20, R: 54 }, { z: 't2_corredor', n: 'Corredor das Imagens', mus: 'm_fundo', u: 116, v: -118, R: 24 }, { z: 't2_salao', n: 'Salão Partido', mus: 'q_guerra', u: 150, v: 112, R: 24 }, { z: 't2_montanhas', n: 'Montanhas Negras', mus: 'q_valdora' }],
        estradas: [[[-194, 90], [-150, 70], [-108, 34], [-84, 0], [-64, -20]], [[36, -20], [62, -34], [80, -48], [116, -48]], [[-194, -90], [-150, -68], [-104, -42], [-64, -20]], [[116, -48], [152, -48], [164, -16], [168, 20], [178, 44], [194, 60]], [[-108, 34], [-84, 74], [-56, curva(-56)]], [[40, curva(40)], [84, 104], [118, 106], [134, 108]], [[168, 20], [162, 62], [154, 94]]],
        planos: [[-194, 90, 7, 2], [-194, -90, 7, 2], [194, 60, 7, 2], [116, -118, 20, 2, 8], [150, 112, 17, 2, 10], [-64, -20, 7, 2], [36, -20, 7, 2]],
        rel: (u, v) => 2 + morro(u, v, 41) * 2.2 + max(0, ru(u / 30, v / 30, 47) - .62) * 9,
        pos(u, v, b) { if (naP(u, v) || naRoda(u, v) || naR(u, v)) return 2.05; const q = vao(u, v); if (q < 0) return -38; const pe = min(hypot(u - ponte.u + 50, v - ponte.v), hypot(u - ponte.u - 50, v - ponte.v), hypot(u - rz.u + 48, v - curva(-56)), hypot(u - rz.u - 48, v - curva(40))); return q < 9 ? lerp(2 + (ru(u / 7, v / 7, 57) - .35) * 2.6 * smooth(6, 16, pe), b, smooth(0, 9, q)) : b; },
        fora: (u, v, r) => vao(u, v) < r && !naP(u, v, r * .6) && !naRoda(u, v, r * .6) && !naR(u, v, r * .5),
        chaoY: (u, v, y) => { const q = vao(u, v); return q < 0 ? -38 : naP(u, v) || naRoda(u, v) ? min(y, 1.7) : y; },
        semBorda: (u, v) => vao(u, v) < 4,
        mix(u, v, y, d) {
          const n = ru(u / 9, v / 9, 51), q = .80 + n * .36, t = vez(C2.pedra, q), w = [1, 0, 0, .9], nv = smooth(.50, .70, ru(u / 24, v / 24, 53) * .8 + ru(u / 5, v / 5, 54) * .2 + (y - 2) * .03); pint(t, vez(C2.neve, .8 + n * .3), nv * .95); peso(w, [1, 0, 0, .35], nv);   /* pedra negra com neve velha */
          const e = smooth(3.8, 1.8, d + sin(u * 1.1 + v * .7) * .5); pint(t, vez(C2.trilha, q), e); peso(w, [1, 0, .8, 0], e); const c = hypot(u - 116, v + 48), pc = smooth(37, 33, c); pint(t, C2.praca, pc); peso(w, [0, 0, 1, 0], pc); const pk = smooth(0, 6, vao(u, v)); if (pk < 1) { pint(t, vez(C2.parede, .6 + ru(u / 3, v / 3, 55) * .9), 1 - pk); peso(w, [1, 0, 0, 1], 1 - pk); } return { t, w }; },
        corMapa: (u, v) => vao(u, v) < 0 ? (naP(u, v) ? [150, 190, 220] : naR(u, v) ? [110, 90, 100] : [44, 62, 96]) : null,
        ceu: { hor: 0x56688a, top: 0x131c30, sol: [0xcfe0ff, .78], amb: [0xa4b8dc, .98], nev: [30, 168], dia: .25, noite: .25 }, ar: { cor: 0xdce8ff, n: 320, tam: .1, cai: .9, vento: [-1.6, .5], solto: .7, op: .8, soma: false }, luzPeca: .36,
        serra: [[124, 34, 92, .42, 'serra'], [88, 16, 60, .30, 'dentes'], [58, 4, 26, .2, 'dentes', a => abs(sin(a)) > .965]],
        portas: [{ u: -192, v: 90, olha: PI / 2, para: 't1', porta: 1, nome: 'a trilha de volta à Estrada das Cinzas', cor: 0xff8a5a, pedra: 0, r: 3 }, { u: -192, v: -90, olha: PI / 2, reg: 'valdora', nome: 'a passagem de volta a Valdora', cor: 0xffa860, pedra: 0, r: 3 }, { u: 192, v: 60, olha: -PI / 2, para: 't3', porta: 0, nome: 'a descida do outro lado das montanhas', cor: 0xffb060, pedra: 2, lv: 46, r: 3, fechada: 'A neve fecha a passagem. <b>O que está depois daqui é para o nível 50</b> (a partir do 46).' }],
        bichos: [
          bicho('t2_asa', 'Servo de Asas de Cristal', 31, { passo: 3.0, ve: 12, onde: [[-70, 20, 26, 6], [-96, -60, 34, 8], [56, -6, 20, 4], [-136, 40, 30, 5]], solta: [...POC(31), ['lasca', .4], ['veu', .2]] }),
          bicho('t2_sentinela', 'Sentinela Desperta', 35, { passo: 2.7, ve: 13, casca: 1.1, onde: [[-132, -96, 36, 9], [-150, 110, 32, 7], [66, -62, 18, 3]], solta: [...POC(35), ['placa_vazio', .2], ['brasao', .1]] }),
          bicho('t2_raiz', 'Raiz da Ponte', 39, { passo: 1.8, ve: 9, vida: 1.2, onde: [[-88, 100, 26, 7], [64, 102, 26, 8]], solta: [...POC(39), ['fibra', .5], ['casca', .3]] }),
          bicho('t2_olhos', 'Olhos do Escuro', 43, { passo: 2.4, ve: 12, golpe: 1.06, onde: [[168, -84, 26, 7], [140, 52, 30, 8], [88, 24, 24, 5]], solta: [...POC(43), ['olho_vazio', .03], ['fio', .4]] }),
          bicho('t2_guarda', 'Guardião de Pedra Negra', 47, { passo: 2.3, ve: 12, vida: 1.25, casca: 1.25, onde: [[104, 134, 30, 7], [176, 90, 26, 6], [110, 80, 20, 4]], solta: [...POC(47), ['placa_vazio', .3], ['lasca', .5]] })],
        gente: [{ id: 'terra', name: 'Davi da Espada de Madeira', crianca: .7, u: 110.5, v: -41.5 }, { id: 'terra', name: 'Capitã Ilse', u: 92, v: -44.5, olha: -PI / 2 }, { id: 'terra', name: 'Vigia das Imagens', u: 110.2, v: -79.5, olha: 0 }, { id: 'healer', name: 'Curandeira Amélia', u: 99, v: -59 }, { id: 'shop', name: 'Mascate Jorn', u: 128.5, v: -66 }, { id: 'warp', city: 't2_fortaleza', name: 'Guia de Viagem Ruan', u: 126, v: -58.5 }],
        segredo: { u: 116, v: -134, r: 5, n: 'A Árvore de Cristal Branco', cor: 0xbfe8ff, xp: .12, da: { frag_carta: 5 }, txt: '🤍 <i>Dentro do tronco, uma mulher de olhos fechados. Quando você chega perto, a luz dela fica um pouco mais quente.</i> Ela espera pelos filhos. Espera há muito tempo.' },
        chegada: '🌉 <i>As montanhas são negras e a neve cai de lado. Lá na frente, uma ponte sem corrimão atravessa as nuvens, e do outro lado, no alto de uma torre, uma luz azul pulsa.</i>' }); }

    // ================================================================ 3 · A VILA DAS FOGUEIRAS e a FLORESTA QUE RESPIRA (livro I, caps. 25 a 27)
    { const uR = v => 40 + 12 * sin(v / 40), rio = (u, v) => abs(u - uR(v)) * .95, px = uR(34), pr = Math.atan2(16, 80), naP = (u, v, m = 0) => { const a = u - px, b = v - 34, x = a * cos(pr) - b * sin(pr), z = a * sin(pr) + b * cos(pr); return abs(x) < 5 + m && abs(z) < 1.75 + m; };
      const C3 = { terra: cor(0x4a3a2a), grama: cor(0x5f8a34), grama2: cor(0x8aa24a), musgo: cor(0x47662c), trilha: cor(0x8a7454), vila: cor(0x86704f), leito: cor(0x5a5040), queima: cor(0x2a2430) };
      ficha({ id: 't3', arq: 't3', nome: 'Vila das Fogueiras', lv: [50, 70], capitulo: 'Livro I, caps. 25 a 27', rio, rioU: 40, pontes: [[px, 34, pr]], velhas: [0, 1], longe: [[-122, -66], [104, 62], [-70, 128], [150, -6]],
        gigantes: [[-134, 74, 0, 1], [92, 104, 1, 1.05], [160, -58, 2, .95], [6, -98, 3, 1.12], [-96, -122, 1, 1], [-176, 140, 2, 1.1], [70, -140, 0, .9]], mvp: { u: 124, v: -122, R: 15, boca: -.35 },
        cid: { z: 't3_vila', n: 'Vila das Fogueiras', mus: 'c_clareira', u: -40, v: 40, R: 37, y: .6, pu: -34, pv: 46 },
        areas: [{ z: 't3_clareira', n: 'Clareira da Estrela Negra', mus: 'q_origem', u: 124, v: -122, R: 24 }, { z: 't3_riacho', n: 'Riacho Novo', mus: 'c_clareira', u: 44, v: 84, R: 26 }, { z: 't3_floresta', n: 'Floresta que Respira', mus: 'q_aster' }],
        estradas: [[[-194, -60], [-140, -42], [-92, -2], [-40, 40]], [[-40, 40], [10, 38], [px, 34], [90, 22], [140, 34], [194, 30]], [[90, 22], [98, -30], [108, -76], [118, -106]], [[-40, 40], [-32, 90], [-22, 130], [-20, 156]]],
        planos: [[-194, -60, 7, .6], [194, 30, 7, .6], [-20, 156, 7, .6], [124, -122, 19, 1.4, 12]],
        rel: (u, v) => 1.6 + morro(u, v, 71) * 2.6 + monte(u, v, 92, 104, 40, 3) + monte(u, v, -134, 74, 44, 3.4),
        pos(u, v, b) { if (naP(u, v)) return .5; const q = rio(u, v); b = lerp(.4, b, smooth(4, 16, q)); return q < 3.6 ? b - .8 * (1 - smooth(1.1, 3.6, q)) : b; }, chaoY: (u, v, y) => naP(u, v) ? .42 - .8 * (1 - smooth(1.1, 3.6, rio(u, v))) : y,
        mix(u, v, y, d) {
          const n = ru(u / 9, v / 9, 81), q = .82 + n * .36, t = vez(C3.terra, q), w = [1, 0, 0, 0], g = smooth(.30, .52, ru(u / 21, v / 21, 82) * .75 + ru(u / 5, v / 5, 83) * .25); pint(t, vez(C3.grama, q), g); pint(t, vez(C3.grama2, q), g * smooth(.5, .8, ru(u / 15, v / 15, 84))); pint(t, vez(C3.musgo, q), g * smooth(.55, .8, ru(u / 12, v / 12, 85))); peso(w, [0, 0, 0, 0], g);
          const e = smooth(3.4, 1.6, d + sin(u * 1.1 + v * .7) * .5); pint(t, vez(C3.trilha, q), e * .92); peso(w, [1, 0, 0, 0], e); const c = hypot(u + 40, v - 40), pc = smooth(25, 15, c + sin(u * .5) * cos(v * .6) * 4); pint(t, vez(C3.vila, q), pc); peso(w, [1, 0, 0, 0], pc);
          const r = smooth(6, 2.6, rio(u, v)); pint(t, vez(C3.leito, q), r); peso(w, [.6, 0, 0, .5], r); const f = smooth(23, 13, hypot(u - 124, v + 122) + sin(u * .9) * 1.4); pint(t, vez(C3.queima, q), f); peso(w, [1, 0, 0, .6], f); return { t, w }; },
        corMapa: (u, v) => rio(u, v) < 2.8 && !naP(u, v) ? [70, 130, 140] : null,
        pertoMata: () => TOUCH ? (MODO_LEVE ? 13 : 24) : 46, ceu: { hor: 0xf0aa6c, top: 0x2f558a, sol: [0xffd49a, 1.08], amb: [0xbccbe0, .72], nev: [34, 176], dia: .4 }, ar: { cor: 0xffd890, n: 190, tam: .15, cai: -.25, vento: [.25, .1], solto: .9, op: .8 },
        serra: [[124, 20, 52, .72], [88, 12, 32, .56], [58, 6, 18, .42, 'duna']],
        portas: [{ u: -192, v: -60, olha: PI / 2, para: 't2', porta: 2, nome: 'a subida de volta às montanhas negras', cor: 0x8ac8ff, pedra: 2, r: 3 }, { u: 192, v: 30, olha: -PI / 2, para: 't4', porta: 0, nome: 'a estrada antiga, para o leste', cor: 0x6a9aff, pedra: 2, lv: 66, r: 3, fechada: 'A estrada continua, mas as pernas não obedecem. <b>O que está depois daqui é para o nível 70</b> (a partir do 66).' }, { u: -20, v: 155, olha: PI, reg: 'floresta', nome: 'a passagem de volta à Floresta Morta', cor: 0x9affb0, pedra: 2, r: 3 }],
        bichos: [
          bicho('t3_broto', 'Broto Faminto', 51, { passo: 1.9, ve: 8, onde: [[-96, 96, 34, 8], [-150, 4, 32, 8], [84, 64, 24, 5]], solta: [...POC(51), ['seiva', .4], ['fibra', .4]] }),
          bicho('t3_larva', 'Larva do Musgo', 55, { passo: 2.3, ve: 8, vida: 1.1, onde: [[-52, -46, 34, 9], [20, 116, 34, 7]], solta: [...POC(55), ['gosma', .5], ['nucleo_lumen', .03]] }),
          bicho('t3_eco', 'Lembrança da Estrada', 59, { passo: 2.5, ve: 11, onde: [[150, 74, 36, 8], [-20, -116, 34, 7]], solta: [...POC(59), ['fio', .4], ['veu', .25]] }),
          bicho('t3_cervo', 'Cervo de Raiz', 63, { passo: 3.3, ve: 10, golpe: 1.05, onde: [[66, -62, 30, 8], [150, 120, 30, 6], [-150, -124, 30, 5]], solta: [...POC(63), ['casca', .5], ['lagrima', .08]] }),
          bicho('t3_guarda', 'Guarda do Arauto', 67, { passo: 2.6, ve: 13, casca: 1.15, vida: 1.1, onde: [[164, -96, 28, 7], [82, -116, 26, 7], [170, -20, 20, 3]], solta: [...POC(67), ['placa_vazio', .3], ['lasca', .5]] })],
        gente: [{ id: 'terra', name: 'Dona Hilda do Caldeirão', u: -43.5, v: 45.8 }, { id: 'terra', name: 'Pedreiro Onofre', u: -25, v: 19.5 }, { id: 'terra', name: 'Velho Basílio', u: -49.4, v: 33.2 }, { id: 'terra', name: 'Iolanda', crianca: .66, u: -44.5, v: 28.6 }, { id: 'healer', name: 'Curandeira Mirta', u: -58.5, v: 44 }, { id: 'shop', name: 'Mascate Genésio', u: -24, v: 34 }, { id: 'warp', city: 't3_vila', name: 'Guia de Viagem Lúcia', u: -33, v: 56.5 }],
        segredo: { u: -166, v: 131, r: 5.5, n: 'O Coração da Floresta', cor: 0xffd070, xp: .12, da: { frag_carta: 6 }, txt: '🌳 <i>Encoste a mão no tronco: ele enche e esvazia, devagar, igual a quem dorme.</i> Alguém passou por aqui há muito tempo e prometeu voltar. A floresta ainda espera.' },
        chegada: '🔥 <i>O céu clareou. A terra, que era preta, voltou a ter cor, e entre as árvores novas há fogueiras. Dezenas delas.</i> Lá longe, parada no alto, uma estrela preta.' }); }

    // ================================================================ 4 · O CAIS DAS TRÊS LUAS e o FIM DO REINO (livro I, cap. 27)
    { const muroU = -60, portaoV = 20, pierV = 30, pier = [62, 190], uC = v => 76 + 14 * sin(v / 36) + 7 * sin(v / 15 + 2), costa = (u, v) => u - uC(v), caminho = P2 => (u, v) => { let d = 1e9; for (let i = 0; i + 1 < P2.length; i++) { const [a, b] = P2[i], [c, e] = P2[i + 1], x = c - a, z = e - b, t = max(0, min(1, ((u - a) * x + (v - b) * z) / (x * x + z * z))); d = min(d, hypot(u - a - x * t, v - b - z * t)); } return d; };
      const mvp = { u: 140, v: -112, R: 15, boca: -1.107 }, seg = { u: 122, v: 128 }, tA = caminho([[56, -70], [96, -96], [128, -107]]), tB = caminho([[58, 112], [92, 123], [120, 128]]), trilhaMar = (u, v) => min(tA(u, v), tB(u, v));
      const naPier = (u, v, m = 0) => abs(v - pierV) < 2.3 - m && u > pier[0] - 6 && u < pier[1] + 1 - m || abs(v - pierV + 22) < 2.3 - m && u > pier[0] + 16 && u < pier[0] + 50.2 - m || abs(u - pier[0] - 48) < 2.3 - m && v > pierV - 22 && v < pierV;
      const areia = (u, v) => { const d = costa(u, v), b = 1.45 + morro(u, v, 97) * .55; let y = lerp(b, -7.5, Math.pow(smooth(-18, 34, d), 1.25)); const a = trilhaMar(u, v) + (ru(u / 5, v / 5, 98) - .5) * 1.6, c = hypot(u - mvp.u, v - mvp.v), e = hypot(u - seg.u, v - seg.v); y = lerp(max(y, .12), y, smooth(2.4, 9, a)); y = lerp(max(y, .16), y, smooth(17, 25, c)); return lerp(max(y, .45), y, smooth(5.5, 12, e)); };
      const C4 = { campo: cor(0x4c6450), campo2: cor(0x6a7c70), terra: cor(0x44464c), trilha: cor(0x787e90), areia: cor(0x3a3a4a), seca: cor(0x5c5c6e), molhada: cor(0x1e1f2c), pedra: cor(0x52586c) };
      ficha({ id: 't4', arq: 't4', nome: 'Cais das Três Luas', lv: [70, 95], capitulo: 'Livro I, cap. 27', muroU, portaoV, pierV, pier, costa, trilhaMar, serpe: [118, 55], serpeR: -1.95, mvp,
        cid: { z: 't4_cais', n: 'Cais das Três Luas', mus: 'c_margem', u: 34, v: 24, R: 34, y: 1.35, pu: 34, pv: 34 },
        zonaDe: (u, v) => u < muroU ? 't4_fim' : naPier(u, v, -3) ? 't4_cais' : null,
        areas: [{ z: 't4_banco', n: 'Banco de Areia', mus: 'q_origem', u: mvp.u, v: mvp.v, R: 26 }, { z: 't4_buzio', n: 'Pedra do Búzio', mus: 'm_eco', u: seg.u, v: seg.v, R: 12 }, { z: 't4_fim', n: 'O Fim do Reino', mus: 'q_alem', u: -130, v: 0, R: 0 }, { z: 't4_costa', n: 'Costa Negra', mus: 'q_entre' }],
        estradas: [[[-194, 30], [-150, 36], [-104, 26], [muroU, portaoV], [-20, 20], [34, 24]], [[34, 24], [56, 30], [190, 30]], [[34, 24], [40, -30], [56, -70], [96, -96], [122, -104]], [[34, 24], [44, 70], [58, 112], [92, 123], [114, 127]]],
        planos: [[-194, 30, 7, 1.5]], rel: (u, v) => u < muroU ? 1.6 + morro(u, v, 91) * 2.4 : 1.4,
        pos(u, v, b) { if (naPier(u, v)) return 1.1; return u < muroU + 4 ? lerp(b, 1.4, smooth(muroU - 22, muroU - 4, u)) : lerp(1.4, areia(u, v), smooth(muroU + 4, muroU + 20, u) * (1 - .9 * smooth(36, 28, hypot(u - 34, v - 24)) * (costa(u, v) < -22 ? 1 : 0))); },
        chaoY: (u, v, y) => naPier(u, v) ? min(1.0, areia(u, v)) : y, semBorda: u => u > muroU - 8,
        fora: (u, v, r) => abs(u - muroU) < 3 + r && abs(v - portaoV) > 5.6 - r || u > muroU + 20 && !naPier(u, v, r * .6) && areia(u, v) < -1.1,
        mix(u, v, y, d) {
          const n = ru(u / 9, v / 9, 101), q = .8 + n * .4, w = [1, 0, 0, 0], e = smooth(3.8, 1.8, d + sin(u * 1.1 + v * .7) * .5); let t;
          if (u < muroU) { const g = smooth(.28, .55, ru(u / 23, v / 23, 102)) * smooth(muroU - 4, muroU - 50, u); t = vez(C4.terra, q); pint(t, vez(C4.campo2, q), smooth(muroU - 2, muroU - 30, u) * .7); pint(t, vez(C4.campo, q), g); peso(w, [0, 0, 0, 0], g); pint(t, vez(C4.trilha, q), e); peso(w, [1, 0, .85, 0], e); }
          else { t = vez(C4.areia, q); peso(w, [0, 1, 0, 0], 1); pint(t, vez(C4.seca, q), smooth(1.0, 1.9, y + n * .5) * .8); pint(t, vez(C4.molhada, q), smooth(.45, -.25, y)); const c = smooth(24, 15, hypot(u - 34, v - 24) + sin(u * .6) * 2); pint(t, vez(C4.seca, q * 1.1), c * .8); if (u < -18) { pint(t, vez(C4.trilha, q), e); peso(w, [1, 0, .85, 0], e); } const k = smooth(muroU + 24, muroU + 8, u); pint(t, vez(C4.pedra, q), k * .8); peso(w, [1, 0, 0, .8], k * .8); } return { t, w }; },
        corMapa: (u, v, y) => naPier(u, v) ? [150, 140, 130] : u > muroU + 20 && y < -.5 ? [14, 22, 44] : abs(u - muroU) < 3 && abs(v - portaoV) > 5 ? [150, 160, 190] : null,
        pertoMata: () => TOUCH ? (MODO_LEVE ? 13 : 24) : 46, luzPeca: .34, ceu: { hor: 0x33466e, top: 0x070c1c, sol: [0xbcd0ff, .74], amb: [0x8298cc, .90], nev: [38, 196], dia: .1, noite: .85 }, ar: { cor: 0xbcd4ff, n: 150, tam: .1, cai: .12, vento: [-1.3, .2], solto: .6, op: .6 },
        serra: [[124, 16, 52, .5, 'serra', a => cos(a) > -.28], [88, 9, 30, .38, 'serra', a => cos(a) > -.36], [58, 4, 15, .28, 'duna', a => cos(a) > -.3]],
        portas: [{ u: -192, v: 30, olha: PI / 2, para: 't3', porta: 1, nome: 'a estrada de volta às fogueiras', cor: 0xffc070, pedra: 2, r: 3 }, { u: 186.5, v: 30, olha: -PI / 2, para: 't5', porta: 0, semPedra: true, k: .6, nome: 'a embarcação que anda sozinha', cor: 0xdce8ff, lv: 90, r: 3, fechada: 'A embarcação não se mexe. <b>Ela só leva quem já tem o nível 90.</b>' }],
        bichos: [
          bicho('t4_ronda', 'Ronda da Muralha', 72, { passo: 2.4, ve: 12, casca: 1.2, onde: [[-132, -66, 46, 12], [-140, 104, 42, 9]], solta: [...POC(72), ['brasao', .15], ['lasca', .4]] }),
          bicho('t4_sal', 'Larva do Sal', 77, { passo: 2.3, ve: 8, vida: 1.15, onde: [[-6, -84, 36, 9], [-8, 104, 36, 8]], solta: [...POC(77), ['gosma', .5], ['casca', .3]] }),
          bicho('t4_afogado', 'Pescador Afogado', 82, { passo: 2.4, ve: 11, onde: [[22, -134, 30, 7], [30, 140, 28, 7]], solta: [...POC(82), ['fio', .5], ['lagrima', .1]] }),
          bicho('t4_crab', 'Caranguejo de Cristal Negro', 86, { passo: 2.7, ve: 10, casca: 1.35, onde: [[56, -44, 18, 5], [44, -96, 22, 7], [52, 92, 20, 5]], solta: [...POC(86), ['casca', .5], ['placa_vazio', .2]] }),
          bicho('t4_sombra', 'Cria das Ondas', 91, { passo: 3.0, ve: 13, golpe: 1.08, onde: [[-26, -142, 26, 6], [-30, 146, 24, 6], [92, -96, 14, 4]], solta: [...POC(91), ['veu', .4], ['olho_vazio', .03]] })],
        gente: [{ id: 'terra', name: 'Vigia do Portão', u: -49, v: 27, olha: -PI / 2 }, { id: 'terra', name: 'Barqueira Nola', u: 60.5, v: 27.4, olha: -PI / 2 }, { id: 'terra', name: 'Dona Cremilda da Espera', u: 82, v: 9.4, olha: 1.2 }, { id: 'terra', name: 'A Serpente das Três Luas', u: 112, v: 32, semCorpo: true, olha: 0, raio: 4.5, raioOb: .01, bangY: 2.2 }, { id: 'healer', name: 'Curandeira Ondara', u: 24, v: 17 }, { id: 'shop', name: 'Mascate Baltar', u: 43, v: 15.5 }, { id: 'warp', city: 't4_cais', name: 'Guia de Viagem Inês', u: 27, v: 37 }],
        segredo: { u: seg.u - 4.6, v: seg.v + 1.4, r: 5, n: 'A Pedra do Búzio', cor: 0xc8b0ff, xp: .12, da: { frag_carta: 7 }, txt: '🐚 <i>Encoste o ouvido. Não é o barulho do mar: é uma voz, de muito longe, repetindo um nome.</i> Os degraus continuam para baixo da água. Ninguém sabe até onde.' },
        chegada: '🌊 <i>A estrada vai dar numa muralha que não tem fim. Em cima do portão alguém escreveu, há muito tempo:</i> <b>AQUI TERMINA O REINO.</b> <i>O portão está aberto.</i>' }); }

    // ================================================================ 5 · A PRIMEIRA CIDADE e a PLANÍCIE DA COLHEITA (livro I, caps. 28 a 33)
    { const U0 = -70, V0 = 10, canalV = -10, beira = 36, raio = (u, v, a) => { const x = u - U0, z = v - V0, l = x * sin(a) + z * cos(a); return l < 34 ? 99 : abs(x * cos(a) - z * sin(a)) - 4; };
      const agua = (u, v) => min(abs(hypot(u - U0, v - V0) - 32) - 4.5, u < -98 ? abs(v - canalV) - 4.2 : 99, raio(u, v, PI + .35), raio(u, v, .42)), pontes = [[U0 - 32, V0, 0], [U0 + 32, V0, 0], [U0, V0 - 32, PI / 2], [U0, V0 + 32, PI / 2], [-111, canalV, PI / 2]];
      const alturaP = (u, v, m = 0) => { for (const [a, b, r] of pontes) { const x = (u - a) * cos(r) - (v - b) * sin(r), z = (u - a) * sin(r) + (v - b) * cos(r); if (abs(x) < 6.9 && abs(z) < 2.55 - m) return 1.04 + max(0, sin((x + 6.2) / 12.4 * PI)) * .62; } return null; };
      const C5 = { rua: cor(0xb2aca2), rua2: cor(0x9a958b), ouro: cor(0xa07e3c), jardim: cor(0x5f8442), praca: cor(0xc6c0b4), negra: cor(0x1b151b), negra2: cor(0x322530), veia: cor(0x5a1418), trilha: cor(0x4a3a42), fundo: cor(0x5a7a88) };
      ficha({ id: 't5', arq: 't5', nome: 'Primeira Cidade', lv: [95, 125], capitulo: 'Livro I, caps. 28 a 33', agua, pontes, canalV, beira, pai: [-70, -76], torre: [140, -94], mvp: { u: 134, v: -38, R: 16, boca: -.83 },
        cid: { z: 't5_cidade', n: 'Primeira Cidade', mus: 'c_solmira', u: U0, v: V0, R: 39, y: 1, pu: -70, pv: 20 }, zonaDe: (u, v) => u > beira ? (hypot(u - 134, v + 38) < 26 ? 't5_colheita' : 't5_planicie') : null,
        areas: [{ z: 't5_salao', n: 'Salão das Estátuas', mus: 'm_eco', u: -156, v: -124, R: 24 }, { z: 't5_colheita', n: 'Pé da Torre da Colheita', mus: 'q_reiVazio', u: 134, v: -38, R: 26 }, { z: 't5_planicie', n: 'Planície da Colheita', mus: 'q_entre', u: 120, v: 60, R: 0 }, { z: 't5_bairros', n: 'Bairros Vazios', mus: 'q_aster' }],
        estradas: [[[-194, 14], [-150, 14], [-114, 11], [U0 - 32, V0], [U0, V0]], [[U0, V0], [U0 + 32, V0], [0, 10], [beira, 9], [78, 4], [122, 32], [160, 64], [194, 84]], [[U0, V0], [U0, V0 - 32], [U0, -54]], [[U0, V0], [U0, V0 + 32], [-70, 96], [-96, 132]], [[78, 4], [104, -14], [124, -30]], [[-114, 11], [-111, -3], [-111, -18], [-138, -58], [-152, -108]]],
        planos: [[-194, 14, 8, 1], [194, 84, 7, 1], [134, -38, 18, 1.2, 10]], rel: (u, v) => lerp(1, 1.5 + morro(u, v, 121) * 1.5 + max(0, ru(u / 26, v / 26, 125) - .6) * 7, smooth(beira - 2, beira + 20, u)),
        pos(u, v, b) { const q = alturaP(u, v); if (q !== null) return q; return u < beira + 4 && agua(u, v) < 0 ? -2.4 : b; }, chaoY: (u, v, y) => u < beira + 4 && agua(u, v) < 0 ? -2.4 : alturaP(u, v) !== null ? .9 : y, semBorda: u => u < beira,
        fora: (u, v, r) => u < beira + 4 && agua(u, v) < r && alturaP(u, v, r * .5) === null,
        mix(u, v, y, d) {
          const n = ru(u / 9, v / 9, 131), q = .86 + n * .28, w = [1, 0, 1, 0], R = hypot(u - U0, v - V0), e = smooth(beira - 3, beira + 9, u + (ru(u / 6, v / 6, 133) - .5) * 9); let t = vez(C5.rua, q); pint(t, vez(C5.rua2, q), smooth(.45, .7, ru(u / 14, v / 14, 132)) * .7);
          if (R < 28) { pint(t, vez(C5.praca, q), 1); const an = [6.6, 12, 20, 26.5].some(k => abs(R - k) < .42); if (an || R < 26.5 && R > 6.6 && abs(sin(Math.atan2(u - U0, v - V0) * 8)) * R < .5) pint(t, C5.ouro, .8); } else { const g = smooth(.56, .66, ru(u / 17, v / 17, 134)) * smooth(4.5, 8, d); pint(t, vez(C5.jardim, q), g); peso(w, [0, 0, 0, 0], g); } const a = agua(u, v); if (a < .8 && u < beira) { pint(t, a < 0 ? C5.fundo : C5.praca, .9); }
          if (e > 0) { const t2 = vez(C5.negra, q), ve = smooth(.07, .0, abs(ru(u / 13, v / 13, 135) - .5)); pint(t2, vez(C5.negra2, q), smooth(.45, .75, ru(u / 19, v / 19, 136))); pint(t2, C5.veia, ve * .85); pint(t2, vez(C5.trilha, q), smooth(3.6, 1.7, d)); pint(t, t2, e); peso(w, [1, 0, 0, .8], e); } return { t, w }; },
        corMapa: (u, v) => u < beira && agua(u, v) < 0 && alturaP(u, v) === null ? [96, 160, 200] : null,
        luzPeca: .3, ceu: { hor: 0xe8e2da, top: 0x6a95de, sol: [0xffe9c4, 1.02], amb: [0xccd8f0, .74], nev: [38, 192], dia: .25 }, ar: { cor: 0xfff0c4, n: 210, tam: .12, cai: -.14, vento: [.2, .15], solto: .7, op: .7 },
        serra: [[124, 24, 104, .86, 'torres', a => cos(a) > .22], [90, 10, 46, .78, 'torres', a => cos(a) > .22], [118, 14, 56, .46, 'dentes', a => cos(a) < .2], [70, 4, 22, .3, 'dentes', a => cos(a) < .2]],
        portas: [{ u: -192, v: 14, olha: PI / 2, para: 't4', porta: 1, semPedra: true, nome: 'a embarcação de volta ao cais', cor: 0xbcd4ff, r: 3 }, { u: 192, v: 84, olha: -PI / 2, para: 't6', porta: 0, nome: 'a fenda que Seraphyne deixou aberta', cor: 0xb08aff, pedra: 6, lv: 120, r: 3, fechada: 'A fenda treme e não deixa passar. <b>O que está depois daqui é para o nível 125</b> (a partir do 120).' }],
        bichos: [
          bicho('t5_memoria', 'Memória Branca', 96, { passo: 2.3, ve: 9, onde: [[-142, 62, 34, 8], [-20, 92, 32, 8]], solta: [...POC(96), ['fio', .4], ['fragmento_dourado', .008]] }),
          bicho('t5_guerreiro', 'Estátua de Espinhos', 101, { passo: 2.4, ve: 9, casca: 1.3, vida: 1.1, onde: [[-150, -72, 36, 8], [-16, -66, 32, 7]], solta: [...POC(101), ['lasca', .5], ['brasao', .14]] }),
          bicho('t5_guarda', 'Guarda da Cidade Viva', 106, { passo: 2.6, ve: 12, onde: [[-110, 118, 34, 7], [2, -126, 30, 7]], solta: [...POC(106), ['placa_lembrada', .4], ['fragmento_dourado', .012]] }),
          bicho('t5_corrente', 'Corrente de Sombra', 112, { passo: 2.9, ve: 11, onde: [[88, 80, 34, 9], [74, -66, 28, 6]], solta: [...POC(112), ['lasca', .5], ['placa_vazio', .25]] }),
          bicho('t5_colhedor', 'Colhedor sem Rosto', 118, { passo: 2.7, ve: 13, golpe: 1.08, onde: [[150, 124, 34, 8], [96, -128, 30, 6]], solta: [...POC(118), ['olho_vazio', .04], ['veu', .3]] }),
          bicho('t5_sombra', 'Sombra da Colheita', 123, { passo: 2.9, ve: 13, vida: 1.15, onde: [[170, 10, 28, 7], [176, -134, 24, 5]], solta: [...POC(123), ['placa_vazio', .35], ['frag_fenda', .012]] })],
        gente: [{ id: 'terra', name: 'Arkan', u: -61, v: 20.5 }, { id: 'terra', name: 'A Primeira Filha', crianca: .72, u: -66.5, v: -50, olha: 0 }, { id: 'terra', name: 'Berta, que Acordou', u: -84.5, v: 20 }, { id: 'terra', name: 'Sentinela Ícaro', u: 27, v: 14.5, olha: PI / 2 }, { id: 'healer', name: 'Curandeira Elara', u: -84, v: -2.5 }, { id: 'shop', name: 'Mascate Silvano', u: -54.5, v: -3.5 }, { id: 'warp', city: 't5_cidade', name: 'Guia de Viagem Otto', u: -74.5, v: 30.5 }],
        segredo: { u: -156, v: -124, r: 7, n: 'O Salão das Estátuas', cor: 0xff6a5a, xp: .12, da: { frag_carta: 8 }, txt: '🗿 <i>Todas têm espinhos. Uma delas perdeu a cabeça, e na parede de trás alguém escreveu o que ele não devia ler.</i> Dizem que foi aqui que Thornox teve medo pela primeira vez.' },
        chegada: '🏛️ <i>Muros brancos, torres que somem nas nuvens, e na praça as mesas postas: o pão ainda está quente, as velas ainda estão acesas.</i> E não há ninguém.' }); }

    // ================================================================ 6 · O REINO DA ESCOLHA e o Campo dos Reis (livro I, cap. 35; livro II, caps. 1 a 8)
    { const U0 = -60, V0 = 20, C6 = { terra: cor(0x4c4a44), terra2: cor(0x38383a), verde: cor(0x5a8a4e), rua: cor(0xb4aca0), rua2: cor(0x989086), trilha: cor(0x8a8074), negra: cor(0x2a2430), roda: cor(0xa09cb4) }, arv = [10, -96], roda = [60, 110];
      ficha({ id: 't6', arq: 't6', nome: 'Reino da Escolha', lv: [125, 155], capitulo: 'Livro II, caps. 1 a 8', arvore: arv, arvoreR: .35, salao: [U0, 3], roda, portoes: [-1.2, 1.571, 2.7], mvp: { u: 130, v: 60, R: 18, boca: -2.3 },
        raizes: [[38, 4, -1.144, 2, 1], [-136, 64, -.88, 0, 1], [148, -27, -1.37, 1, 1.15], [46, -86, .5, 0, 1.1], [-24, -108, 1.9, 2, 1], [30, -132, -.6, 1, 1.2], [88, -66, 1.1, 0, .9], [-96, -60, .4, 1, 1.1], [86, 142, .9, 2, .8], [-30, 104, -.5, 1, 1]],
        cid: { z: 't6_cidade', n: 'Reino da Escolha', mus: 'c_cidadela', u: U0, v: V0, R: 40, y: 1.2, pu: -60, pv: 25 },
        areas: [{ z: 't6_campo', n: 'Campo dos Reis', mus: 'q_guerra', u: 130, v: 60, R: 32 }, { z: 't6_roda', n: 'Roda das Seis Portas', mus: 'q_alem', u: 60, v: 112, R: 27 }, { z: 't6_arvore', n: 'Árvore das Quatro Marcas', mus: 'q_origem', u: 10, v: -96, R: 32 }, { z: 't6_flores', n: 'Estrada das Flores Negras', mus: 'q_entre' }],
        estradas: [[[-194, 92], [-160, 84], [-126, 56], [-100, 35.6], [-80, 28], [U0, 25]], [[U0, 25], [-38, 20], [-17, 20], [16, 14], [60, -6], [110, -20], [160, -30], [194, -30]], [[-38, 20], [-38, -2], [-41.6, -18.9], [-30, -48], [-8, -72]], [[16, 14], [34, 44], [52, 78], [58, 94]], [[60, -6], [92, 24], [114, 45], [122, 52]]],
        planos: [[-194, 92, 8, 1.4], [194, -30, 8, 1.4], [130, 60, 20, 1.2, 10], [60, 110, 24, 1.4, 9], [10, -96, 15, 1.6, 16], [-150, -130, 12, 1.4, 9]],
        rel: (u, v) => 1.3 + morro(u, v, 151) * 2.6 + max(0, ru(u / 32, v / 32, 155) - .62) * 9 + monte(u, v, arv[0], arv[1], 40, 2.2),
        mix(u, v, y, d) {
          const q = .86 + ru(u / 8, v / 8, 161) * .28, w = [.2, .9, 0, 0], R = hypot(u - U0, v - V0), ca = smooth(10, 70, u + (ru(u / 20, v / 20, 162) - .5) * 40), t = vez(C6.terra, q); pint(t, vez(C6.terra2, q), ca * .8); const g = smooth(.44, .64, ru(u / 18, v / 18, 163)) * (1 - ca * .75); pint(t, vez(C6.verde, q), g); peso(w, [1, 0, 0, 0], g);
          const ne = smooth(34, 12, perto(u, v, arv[0], arv[1])); pint(t, vez(C6.negra, q), ne * .9); const ve = smooth(.06, 0, abs(ru(u / 15, v / 15, 164) - .5)); pint(t, C6.negra, ve * .7); pint(t, vez(C6.trilha, q), smooth(3.3, 1.5, d)); if (d < 3.2) peso(w, [.1, .5, .4, 0], 1);
          if (R < 42) { const k = smooth(42, 38, R); pint(t, vez(ru(u / 3, v / 3, 165) > .5 ? C6.rua : C6.rua2, q), k); peso(w, [0, 0, 1, 0], k); } const r6 = perto(u, v, roda[0], roda[1]); if (r6 < 22) { const k = smooth(22, 19, r6); pint(t, vez(C6.roda, q), k * (abs(r6 - 10) < .5 || abs(r6 - 17) < .4 ? 1 : .55)); peso(w, [0, 0, 1, 0], k); } return { t, w }; },
        luzPeca: .32, ceu: { hor: 0xa8a2c8, top: 0x3a3a78, sol: [0xffe6c8, .96], amb: [0xbcb8e8, .7], nev: [40, 205], dia: .3 }, ar: { cor: 0xfff0d8, n: 230, tam: .11, cai: .1, vento: [.14, .1], solto: .8, op: .75 },
        serra: [[122, 20, 78, .62, 'serra', a => sin(a) < .5], [96, 8, 40, .46, 'quebrada'], [134, 30, 92, .7, 'serra', a => cos(a) < 0]],
        portas: [{ u: -192, v: 92, olha: PI / 2, para: 't5', porta: 1, nome: 'a fenda de volta à Primeira Cidade', cor: 0xb08aff, pedra: 6, r: 3 }, { u: 192, v: -30, olha: -PI / 2, para: 't7', porta: 0, nome: 'a estrada de raízes, para o mundo mais antigo', cor: 0x9a6aff, pedra: 6, lv: 150, r: 3, fechada: 'As raízes se fecham na sua frente. <b>O que está depois daqui é para o nível 155</b> (a partir do 150).' }],
        bichos: [
          bicho('t6_flor', 'Flor que Escuta', 126, { passo: 1.9, ve: 9, vida: 1.05, onde: [[-150, 122, 30, 8], [-134, -26, 32, 7]], solta: [...POC(126), ['fio', .5], ['essencia', .02]] }),
          bicho('t6_pedra', 'Soldado de Pedra', 131, { passo: 2.3, ve: 11, casca: 1.35, vida: 1.12, onde: [[62, 46, 26, 7], [92, -46, 26, 6]], solta: [...POC(131), ['lasca', .6], ['brasao', .2]] }),
          bicho('t6_fumaca', 'Soldado de Fumaça', 136, { passo: 2.8, ve: 12, onde: [[-20, 134, 30, 8], [-70, -110, 32, 7]], solta: [...POC(136), ['veu', .35], ['olho_vazio', .045]] }),
          bicho('t6_guarda', 'Armadura do Último Rei', 141, { passo: 2.6, ve: 13, casca: 1.15, onde: [[52, -132, 30, 8], [-16, -144, 24, 5]], solta: [...POC(141), ['placa_lembrada', .5], ['fragmento_dourado', .015]] }),
          bicho('t6_asa', 'Soldado das Asas', 147, { passo: 3.1, ve: 14, golpe: 1.06, onde: [[120, -92, 34, 9], [178, 24, 22, 5]], solta: [...POC(147), ['placa_vazio', .35], ['frag_fenda', .014]] }),
          bicho('t6_fogo', 'Fera do Céu Vermelho', 153, { passo: 3.2, ve: 13, vida: 1.15, golpe: 1.05, onde: [[132, 128, 34, 8], [170, -130, 26, 6]], solta: [...POC(153), ['brasa', .4], ['frag_cisma', .03]] })],
        gente: [{ id: 'terra', name: 'Rainha da Memória', u: -47.5, v: 1, olha: PI / 2 }, { id: 'terra', name: 'O Homem sem Coroa', u: -76, v: 36 }, { id: 'terra', name: 'Mestra de Obras Lia', u: -70.5, v: 30 }, { id: 'terra', name: 'Nino das Flores', crianca: .72, u: -108.5, v: 45, olha: -1.2 }, { id: 'healer', name: 'Curandeira Noêmia', u: -50, v: 31.5 }, { id: 'shop', name: 'Mascate Hélio', u: -45, v: 25.5 }, { id: 'warp', city: 't6_cidade', name: 'Guia de Viagem Cauã', u: -66, v: 21.5 }],
        segredo: { u: -150, v: -130, pu: -150, pv: -130, vira: .7, r: 7, n: 'A Porta debaixo da Cidade', cor: 0xff8ac8, xp: .12, da: { frag_carta: 10, fragmento_dourado: 1 }, txt: '🚪 <i>Uma escada desce até uma porta de pedra com a marca que ninguém desenhou: a quinta.</i> Quem construiu a cidade achou isto primeiro, e tapou de volta. Do outro lado, alguém respira devagar.' },
        chegada: '🌳 <i>A árvore aparece antes da cidade: o tronco passa das nuvens, e cada folha parece uma estrela pequena. Embaixo dela, gente de seis mundos carrega pedra.</i>' }); }
  }, { once: true });

  /* as bocas nos mapas antigos */
  const ABERTO = false || (/^(localhost|127)/.test(location.hostname) && /terras/.test(location.hash));   /* falso: as passagens ainda não existem para ninguém (falta terminar) */
  if (ABERTO) FORA.push({ reg: 'valdora', x: 30, z: -838, olha: 0, chega: 8, para: 't2', porta: 1, r: 2.6, cor: 0x6ac8ff, nome: 'a plataforma de pedra, a oeste das ruínas', lv: 28, fechada: 'As runas da plataforma continuam apagadas. <b>Ainda não.</b>' });
  if (ABERTO) FORA.push({ reg: 'reino', x: -6, z: 80.5, olha: PI, chega: 7, para: 't1', porta: 0, r: 2.6, nome: 'a trilha entre as duas pedras, no sul dos Campos Dourados', lv: 0 });
  dispatchEvent(new Event('terras:fichas'));
})();
