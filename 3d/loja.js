// =====================================================================
//  💎 Loja (pedido do Rone, 29/11): moeda paga, Passe Mensal e Skins.
//  - 💎 Diamantes: a moeda comprada com dinheiro (Google Play, no app Android).
//    Também aparecem alguns no Passe grátis, para todo mundo experimentar.
//  - 🎟️ Passe Mensal: 30 níveis por mês. A trilha GRÁTIS é de todos; a trilha
//    PREMIUM (paga) dá prêmios melhores, diamantes de volta e uma skin exclusiva
//    do mês no nível 30. Pontos do passe: caçar, tarefas do dia, chefes e entrar
//    no jogo todo dia. Vira no dia 1º de cada mês.
//  - 🎨 Skins: mudam a cor do personagem inteiro (todos veem), com brilho, aura e
//    rastro. Só aparência: nenhuma dá vantagem em combate.
//  - 🌠 Raros (31/12): só beleza, caros, só por Diamantes. Hoje: as entradas especiais (entradas.js). Outra categoria: uma linha em RAROS.
//  Compra com dinheiro: Google Play Billing pela Digital Goods API, que só existe
//  quando o jogo roda como app Android da Play Store (TWA). No navegador e no
//  iPhone o botão explica isso. Os produtos têm que ser criados no Play Console
//  com os mesmos códigos de PRODUTOS abaixo.
// =====================================================================
'use strict';
const Loja = (() => {
  // ---------------- produtos da Play Store (códigos iguais aos do Play Console)
  const PRODUTOS = {
    diamantes_100: { n: '100 Diamantes', ic: '💎', d: 100, preco: 'R$ 4,90' },
    diamantes_500: { n: '500 Diamantes (+50 de bônus)', ic: '💎', d: 550, preco: 'R$ 19,90' },
    diamantes_1200: { n: '1.200 Diamantes (+200 de bônus)', ic: '💎', d: 1400, preco: 'R$ 39,90' },
    passe_premium: { n: 'Passe Premium do mês', ic: '🎟️', passe: true, preco: 'R$ 14,90' },
  };
  // 🎁 códigos de presente (fase de teste com os amigos, pedido do Rone): cada código vale uma vez por personagem.
  // AMIGOSFH = os Diamantes certinhos para comprar o Passe Premium do mês
  /* 01/01 (pedido do Rone, por voz): o passe custava 400 e devolvia 500, então se pagava sozinho para sempre. Da temporada de janeiro em diante custa 500 e devolve 250
     (20 nos níveis 20, 40, 60, 80 e 100, e 150 no 120). Dezembro de 2026 segue pelos valores antigos até virar. */
  const passeAntigo = () => mesAtual() <= '2026-12', PASSE_NOVO = 500, passeDiam = () => passeAntigo() ? 400 : PASSE_NOVO, devolve = n => n === NIV ? (passeAntigo() ? 200 : 150) : passeAntigo() ? 60 : 20;
  const CODIGOS = { AMIGOSFH: { diam: PASSE_NOVO, t: `${PASSE_NOVO} 💎 de presente: dá para ativar o Passe Premium` },
    // 🔨 devolução dos refinos perdidos pelo bug da sacola (03/12): todas as peças equipadas ficam +10 (as acima de +10 continuam). Só para quem perdeu.
    REFINO10: { refino: 10, nomes: ['lady ingrid', 'ludivicki'], t: 'todas as suas peças (equipadas, na mochila e no baú) agora estão no mínimo +10' },
    /* 🎅 24/12: brinde de Natal do Rone para o Ludi: abre uma caixa de presente com o Gorro de Natal, que dura até 31/12 */
    NATALDOLUDI: { gorro: 'natal', nomes: ['ludivicki'], t: 'Gorro de Natal na cabeça até 31/12, à meia-noite',
      carta: ['🎄 Feliz Natal, Ludi!', '<i>“Você testou este Reino desde o começo, achou os defeitos, deu as ideias e continua aqui. Obrigado! Passa o fim de ano em grande estilo.”</i><br>— <b>Rone</b><br><br>🎁 <b>Gorro de Natal</b>: fica na sua cabeça em qualquer evolução até <b>31/12, à meia-noite</b>, e todo mundo vê.<br><small>Para tirar ou pôr de novo: 🛍️ Loja de Visuais, aba Festa.</small>'] },
    FHOFFLINE: { diam: 600, t: '600 💎 de presente: dá para liberar a 🌙 Caça offline (300 💎) e comprar skin' } };   // pedido do Rone: mais 600 para o offline e a skin (no lançamento tem wipe)
  const S = () => (P.loja = P.loja || { diam: 0, skins: {}, usa: null, codigos: {}, passe: { mes: '', pts: 0, prem: false, pegou: {}, dia: '' }, compras: [] });
  const mesAtual = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); };
  const fmt = n => Math.round(n).toLocaleString('pt-BR');
  const salvar = () => { try { save(); } catch (e) { } };

  // ---------------------------------------------------------------- 🎨 skins
  // fx.mat = a pele vira outra matéria (formas.js): q = qual, a e b = as duas cores. q 20 é a tinta das skins de cor: a no corpo, b no dourado e no brilho; gira = as cores passeiam
  // brilho = contorno brilhante, aura/rastro = partículas [cor1, cor2], tipo do rastro
  const RAR = { 1: ['Comum', '#6ab0ff'], 2: ['Épica', '#c27aff'], 3: ['Lendária', '#ffb640'], 4: ['Do Passe', '#3dffd2'], 5: ['Mítica', '#ff5a4a'] };
  const PRECO = { 1: 150, 2: 400, 3: 900, 5: 2500 }, precoSkin = k => k.p || PRECO[k.r];
  const PRECO_RARO = { 2: 600, 3: 1200, 5: 2500 };
  const SKINS = {
    /* 01/01: as que mudam a forma do herói (skins_vivas.js). Cada uma é de um herói só (her) e só aparece na loja dele */
    imperador_dragao: { n: 'Imperador Dragão', ic: '🐲', r: 5, p: 4000, her: 'kravenox', d: 'Vestiu o último dragão, e o dragão gostou.', fx: { viva: 'imperador_dragao' }, brilho: 0xff6a2a, aura: [0xff5a18, 0xffc060], rastro: [0xff4a10, 0xffb040], tipo: 'spark' },
    mariposa_lua: { n: 'Mariposa da Lua', ic: '🦋', r: 5, p: 4000, her: 'lyra', d: 'A lua veio vê-la e deixou as asas.', fx: { viva: 'mariposa_lua' }, brilho: 0xa8f0e0, aura: [0xa8f4e4, 0xfff0c0], rastro: [0xc0a8ff, 0xa8f4e4], tipo: 'spark' },
    carmesim: { n: 'Sombra Carmesim', ic: '🩸', r: 1, fx: { mat: { q: 20, a: 0xb40c20, b: 0xffb860 } }, brilho: 0xff2030 },
    jade: { n: 'Guardião de Jade', ic: '🟢', r: 1, fx: { mat: { q: 20, a: 0x12935a, b: 0xffe08a } }, brilho: 0x40ff90 },
    celeste: { n: 'Celeste', ic: '🔷', r: 1, fx: { mat: { q: 20, a: 0x2a8fe6, b: 0xf2fbff } }, brilho: 0x6ac8ff },
    lunar: { n: 'Cinza Lunar', ic: '🌙', r: 1, fx: { mat: { q: 20, a: 0x8f96ad, b: 0xf4f6ff } }, brilho: 0xe8eaff },
    brasa: { n: 'Brasa Viva', ic: '🔥', r: 2, fx: { mat: { q: 20, a: 0xe0500c, b: 0xffd040 } }, brilho: 0xff8a20, aura: [0xff7a20, 0xffd060], rastro: [0xff5a10, 0xffb040], tipo: 'spark' },
    gelo: { n: 'Gelo Eterno', ic: '❄️', r: 2, fx: { mat: { q: 20, a: 0x8fd4f2, b: 0xffffff } }, brilho: 0x9af0ff, aura: [0xcff6ff, 0x7ad8ff], rastro: [0xffffff, 0x9ad8ff], tipo: 'smoke' },
    abismo: { n: 'Veneno do Abismo', ic: '☠️', r: 2, fx: { mat: { q: 20, a: 0x6418b4, b: 0x7dff5a } }, brilho: 0xa040ff, aura: [0x8a30ff, 0x40ff80], rastro: [0x5a2a8a, 0x2a0a3a], tipo: 'smoke' },
    ouro: { n: 'Ouro Antigo', ic: '👑', r: 2, fx: { mat: { q: 20, a: 0xd09a24, b: 0xfff2b4 } }, brilho: 0xffd040, aura: [0xffd860, 0xfff0b0], rastro: [0xffe8a0, 0xffffff], tipo: 'spark' },
    fenix: { n: 'Fênix Renascida', ic: '🐦‍🔥', r: 3, fx: { mat: { q: 20, a: 0xd42008, b: 0xffc428 } }, brilho: 0xffa030, aura: [0xff5a10, 0xffe060], rastro: [0xff3a00, 0xffd040], tipo: 'spark', asas: 0xff7a20 },
    esqueleto: { n: 'Rei Esqueleto', ic: '💀', r: 3, fx: { mat: { q: 20, a: 0xdccfa8, b: 0x7dff6a } }, brilho: 0x7dff6a, aura: [0x7dff6a, 0xd0ffc0], rastro: [0x5aff6a, 0x1a4a1a], tipo: 'smoke' },
    vazio: { n: 'Vazio Primordial', ic: '🌌', r: 3, fx: { mat: { q: 20, a: 0x2e1070, b: 0xc890ff } }, brilho: 0xc080ff, aura: [0x9a5aff, 0xffffff], rastro: [0x6a3aff, 0xffffff], tipo: 'spark' },
    /* 31/12: as extraordinárias. A pele vira outra matéria (mat.q = desenho da conta em formas.js; a e b = as duas cores; e = tamanho do desenho) */
    estrelas: { n: 'Manto das Estrelas', ic: '🌌', r: 5, d: 'O céu de uma noite sem lua mora na sua pele, e as estrelas piscam.', fx: { mat: { q: 1, a: 0x8a5aff, b: 0x0a0c34 } }, brilho: 0x8a7aff, aura: [0xbfb0ff, 0xffffff], rastro: [0xffffff, 0x8a6aff], tipo: 'spark' },
    porcelana: { n: 'Porcelana Partida', ic: '🏺', r: 5, d: 'Quebrou inteiro e foi colado com ouro. Ficou mais bonito do que era.', fx: { mat: { q: 4, a: 0xffb020, b: 0xd8cebe } }, brilho: 0xffd070, aura: [0xffe0a0, 0xfff6e0], rastro: [0xffd060, 0xffffff], tipo: 'spark' },
    eclipse: { n: 'Eclipse Vivo', ic: '🌑', r: 5, d: 'Um corpo sem luz nenhuma, e a coroa do sol acesa em volta.', fx: { mat: { q: 11, a: 0xff8a20, b: 0x0a0608 } }, brilho: 0xffa040, aura: [0xffb050, 0xfff0d0], rastro: [0xff7a10, 0x1a0804], tipo: 'smoke' },
    mercurio: { n: 'Mercúrio Vivo', ic: '🪞', r: 5, d: 'Metal que nunca endureceu. O mundo escorre no reflexo.', fx: { mat: { q: 8, a: 0xc4d2e6, b: 0x141c2c } }, brilho: 0xcfe2ff, aura: [0xe8f4ff, 0x9ab8e0], rastro: [0xffffff, 0xb0c8e8], tipo: 'spark' },
    vulcao: { n: 'Coração de Vulcão', ic: '🌋', r: 3, p: 1500, d: 'Pedra por fora. Por dentro, a lava nunca parou de andar.', fx: { mat: { q: 2, a: 0xff5010, b: 0x221614 } }, brilho: 0xff6a20, aura: [0xff6a10, 0xffc040], rastro: [0xff4a00, 0x2a1008], tipo: 'smoke' },
    vitral: { n: 'Vitral de Gelo', ic: '❄️', r: 3, p: 1500, d: 'Mil pedaços de gelo antigo, cada um guardando a própria luz.', fx: { mat: { q: 3, a: 0x62bef0, b: 0x143c7c } }, brilho: 0x9ae6ff, aura: [0xd8f6ff, 0x7ad0ff], rastro: [0xffffff, 0x8ad8ff], tipo: 'spark' },
    abissal: { n: 'Maré das Profundezas', ic: '🌊', r: 3, p: 1500, d: 'A luz do fundo do mar dança na pele como se você ainda estivesse lá.', fx: { mat: { q: 5, a: 0x30e8ff, b: 0x04203e } }, brilho: 0x40d8ff, aura: [0x60f0ff, 0x2a80ff], rastro: [0x80f0ff, 0x1a60c0], tipo: 'spark' },
    raio: { n: 'Tempestade Presa', ic: '⚡', r: 3, p: 1500, d: 'Uma nuvem inteira trancada num corpo. Ela tenta sair o tempo todo.', fx: { mat: { q: 6, a: 0x7ab8ff, b: 0x1a2034 } }, brilho: 0x9ac8ff, aura: [0xe0f0ff, 0x5a9aff], rastro: [0xbfe0ff, 0xffffff], tipo: 'spark' },
    espectro: { n: 'Espectro do Ossário', ic: '👻', r: 3, p: 1500, d: 'Só a beirada ainda está aqui. O resto já atravessou.', fx: { mat: { q: 7, a: 0x50ffb0, b: 0x06201a } }, brilho: 0x60ffb8, aura: [0x6affc0, 0xd8fff0], rastro: [0x3affa0, 0x0a3a2a], tipo: 'smoke' },
    cerejeira: { n: 'Chuva de Cerejeira', ic: '🌸', r: 3, p: 1500, d: 'As pétalas caem por dentro e nunca chegam ao chão.', fx: { mat: { q: 9, a: 0xf2c4d0, b: 0xb0607c } }, brilho: 0xffa8c4, aura: [0xffc0d4, 0xffffff], rastro: [0xff9ac0, 0xffe0ea], tipo: 'folha' },
    runas: { n: 'Runas que Respiram', ic: '🔶', r: 3, p: 1500, d: 'Ninguém lembra o que está escrito. Elas lembram.', fx: { mat: { q: 10, a: 0xffc040, b: 0x1a2c34 } }, brilho: 0xffcc50, aura: [0xffd870, 0xfff4d0], rastro: [0xffc040, 0xfff0c0], tipo: 'spark' },
    veu: { n: 'Véu da Madrugada', ic: '🌠', r: 3, p: 1500, d: 'As luzes do norte enroladas no corpo, mudando devagar.', fx: { mat: { q: 12, a: 0x30ffb0, b: 0x0a1434 } }, brilho: 0x50ffc0, aura: [0x50ffb8, 0xa070ff], rastro: [0x40ffb0, 0x9a60ff], tipo: 'spark' },
    ciclo: { n: 'Arco-íris do Ciclo', ic: '🌈', r: 3, fx: { mat: { q: 20, a: 0xe0306a, b: 0xffd860, gira: 1 } }, brilho: 0xffffff, aura: [0xff6ad0, 0x6ad8ff], rastro: [0xffe06a, 0x6aff9a], tipo: 'spark' },
  };
  // a skin exclusiva do Passe Premium muda todo mês (gira pela lista abaixo)
  const PASSE_SKINS = [
    { id: 'passe_aurora', n: 'Aurora Boreal', ic: '🌠', fx: { mat: { q: 20, a: 0x18b894, b: 0xb890ff, gira: 2 } }, brilho: 0x6affd0, aura: [0x6affd0, 0xa06aff], rastro: [0x6affd0, 0xffffff], tipo: 'spark' },
    { id: 'passe_sangue', n: 'Lua de Sangue', ic: '🌑', fx: { mat: { q: 20, a: 0x7c0210, b: 0xff3040 } }, brilho: 0xff1a2a, aura: [0xff1a2a, 0x3a0006], rastro: [0x8a0010, 0x000000], tipo: 'smoke' },
    { id: 'passe_tempestade', n: 'Tempestade', ic: '⚡', fx: { mat: { q: 20, a: 0x4f86c8, b: 0xe6f6ff } }, brilho: 0xbfe4ff, aura: [0xffffff, 0x6ab0ff], rastro: [0xbfe4ff, 0xffffff], tipo: 'spark' },
    { id: 'passe_ossario', n: 'Senhor do Ossário', ic: '🦴', fx: { mat: { q: 20, a: 0xc2b488, b: 0x7dff8a } }, brilho: 0x7dff8a, aura: [0x7dff8a, 0x2a4a2a], rastro: [0xd0c4a0, 0x7dff8a], tipo: 'smoke' },
  ];
  for (const k of PASSE_SKINS) SKINS[k.id] = { ...k, r: 4, passe: true };
  const skinDoMes = () => { const d = new Date(); return PASSE_SKINS[(d.getFullYear() * 12 + d.getMonth()) % PASSE_SKINS.length]; };
  const temSkin = id => !!S().skins[id];
  // efeitos para o desenho (spritekit) — o meu e o dos outros jogadores (vai na presença)
  function fxDe(id) { const k = SKINS[id]; return k ? k.fx : null; }
  const brilhoDe = id => { const k = SKINS[id]; return k ? k.brilho : 0; };
  function pres() { const u = S().usa; return { sk: u && temSkin(u) ? u : null }; }
  // partículas em volta (aura nos pés, rastro ao andar e as asas da Fênix): eu e quem está perto
  let acc = 0, racc = 0;
  function particulas(dono, id, x, y, z, andando, dt, solta) {   /* solta: a vitrine da loja usa as mesmas contas no palco dela */
    const k = SKINS[id]; if (!k || typeof VFX === 'undefined') return; solta = solta || VFX.particle;
    dono._skA = (dono._skA || 0) + dt; dono._skR = (dono._skR || 0) + dt;
    if (k.aura && dono._skA > (TOUCH ? 0.1 : 0.06)) { dono._skA = 0; const a = rand(0, TAU), r = rand(0.45, 0.85);
      solta(new THREE.Vector3(x + Math.cos(a) * r, y + 0.1, z + Math.sin(a) * r), k.aura[irand(0, 1)], { size: rand(0.16, 0.28), v: new THREE.Vector3(0, rand(0.9, 1.8), 0), drag: 0.5, life: rand(0.6, 1.0), op: 0.85 }); }
    if (k.rastro && andando && dono._skR > (TOUCH ? 0.08 : 0.045)) { dono._skR = 0;
      solta(new THREE.Vector3(x + rand(-0.2, 0.2), y + 0.15, z + rand(-0.2, 0.2)), k.rastro[irand(0, 1)], { map: k.tipo === 'smoke' ? VFX.T.smoke : k.tipo === 'folha' ? VFX.T.leaf : VFX.T.spark, size: k.tipo === 'smoke' ? 0.55 : 0.24, speed: 0.4, life: rand(0.5, 0.9), grow: k.tipo === 'smoke' ? 1 : 0, spin: true, op: 0.8 }); }
    if (k.asas && Math.random() < dt * 22) { const sd = Math.random() < 0.5 ? -1 : 1, t2 = Math.random();
      solta(new THREE.Vector3(x + sd * (0.35 + t2 * 1.1), y + 1.5 + Math.sin(t2 * 3) * 0.5 - t2 * 0.3, z), k.asas, { size: rand(0.18, 0.32), v: new THREE.Vector3(sd * 0.3, 0.4, 0), drag: 0.6, life: 0.6, op: 0.75 }); }
  }
  /* 🧾 01/01/2027: compra não some. O Ludi: "a skin que eu comprei por 900 diamantes não tô mais com ela, é uma toda branca". O servidor anota cada compra à parte (posses); se o
     salvamento que abriu for mais velho que a compra, ela volta aqui. A do Ludi é de antes da anotação existir: volta pelo nome do personagem, uma vez */
  let devolvi = null, anotaT = 0;
  /* a mesma anotação, no aparelho: conta + nome do personagem. Vale mesmo sem a do servidor */
  const chaveP = () => `reino-posses-${typeof Nuvem !== 'undefined' && Nuvem.usuario || 'local'}-${String(P.name).toLowerCase()}`, posseAq = () => { try { return JSON.parse(localStorage.getItem(chaveP()) || '[]'); } catch (e) { return []; } };
  function anotaCompras() {
    const s = S(), L = [...Object.keys(s.skins).filter(k => s.skins[k] === 1).map(k => 's:' + k), ...Object.keys(s.raros || {}).filter(k => s.raros[k]).map(k => 'r:' + k), ...Object.keys((P.cos && P.cos.own) || {}).filter(k => P.cos.own[k] && !/^gorro/.test(k)).map(k => 'c:' + k)]; if (!L.length) return;
    const A = posseAq(), T = new Set(A); L.forEach(k => T.add(k)); if (T.size > A.length) try { localStorage.setItem(chaveP(), JSON.stringify([...T])); } catch (e) { }
  }
  function devolveCompras() {
    const quem = P.name + '|' + (typeof Contas !== 'undefined' ? Contas.slot : 0); if (devolvi === quem) return; devolvi = quem; const s = S(), V = []; let L = posseAq(); try { L = [...new Set([...L, ...Nuvem.posses(Contas.slot)])]; } catch (e) { }
    for (const k of L) { const t = k[0], id = k.slice(2); if (t === 's' && SKINS[id] && s.skins[id] !== 1) { s.skins[id] = 1; V.push(SKINS[id].n); } else if (t === 'r' && !(s.raros && s.raros[id])) { const [c, i] = id.split(':'), R = RAROS[c] && RAROS[c].de()[i]; if (R) { (s.raros = s.raros || {})[id] = 1; V.push(R.n); } } else if (t === 'c' && P.cos && P.cos.own && !P.cos.own[id]) { P.cos.own[id] = 1; V.push('um visual'); } }
    if (String(P.name).toLowerCase() === 'ludivicki' && !s.devolvEsq) { s.devolvEsq = 1; if (s.skins.esqueleto !== 1) { s.skins.esqueleto = 1; V.push(SKINS.esqueleto.n); } }
    if (!V.length) return; salvar(); banner('VOLTOU PARA VOCÊ'); log(`💎 Uma compra sua não estava neste salvamento e voltou: <b>${[...new Set(V)].join('</b>, <b>')}</b>. Está na Loja do Reino, pronta para usar.`, 'gold');
  }
  function update(dt) {
    if (typeof running === 'undefined' || !running) return;
    passeDia(); devolveCompras(); if ((anotaT -= dt) < 0) { anotaT = 20; anotaCompras(); }
    const u = S().usa; if (u && temSkin(u) && !P.dead) particulas(P, u, P.x, P.y, P.z, P.moving, dt);
    if (typeof Net !== 'undefined' && Net.peers) for (const r of Net.peers()) { const s = r.s; if (!s || !(s.sk || s.au || s.rs) || s.st === 'd' || !r.g || !r.g.visible || Math.hypot(r.x - P.x, r.z - P.z) > 35) continue; Vestido.solta(Vestido.de(s), r.fx, r.x, r.g.position.y, r.z, s.st === 'm' || s.st === 'r', dt); }   /* 31/12: a aura e o rastro dos outros nunca saíam (o relógio deles era zerado a cada quadro), e os da Loja de Visuais nem iam na presença */
  }

  // ---------------------------------------------------------------- 🎟️ Passe Mensal
  // pedido do Rone e do Ludi (o passe de 30 níveis acabou em 3 dias): 120 níveis e no máximo 5 níveis por dia (como no Rag).
  // Jogando todo dia termina em ~24 dias, sem passar do mês.
  const NIV = 120, PTS_NIV = 600, MAX_DIA = 5 * PTS_NIV;
  // prêmios: [grátis, premium] de cada nível
  function premio(n, prem) {
    if (!prem) {
      if (n === NIV) return { diam: 60, cr: 200000, ic: '💎', im: 'diam_100', t: '60 💎 + 200 mil coroas' };
      if (n % 40 === 0) return { diam: 30, ic: '💎', im: 'diam_100', t: '30 💎 Diamantes' };
      if (n % 10 === 0) return { it: { frag_carta: 3 }, ic: '🧩', im: 'icones/frag_carta', t: '3 fragmentos de carta' };
      if (n % 6 === 0) return { it: { red_g: 5, blue_m: 5 }, ic: '🧪', im: 'icones/red_g', t: '5 poções grandes de vida e 5 de SP' };
      return { cr: 6000 + n * 400, ic: '💰', im: 'ui/ic_moedas', t: `${fmt(6000 + n * 400)} coroas` };
    }
    if (n === NIV) { const sk = skinDoMes(); return { skin: sk.id, diam: devolve(n), ic: sk.ic, t: `Skin exclusiva ${sk.n} + ${devolve(n)} 💎` }; }
    if (n % 20 === 0) return { diam: devolve(n), ic: '💎', im: 'diam_100', t: `${devolve(n)} 💎 Diamantes` };
    if (n % 12 === 0) return { it: { fragmento_dourado: 2 }, ic: '✴️', im: 'icones/fragmento_dourado', t: '2 Fragmentos Dourados' };
    if (n % 8 === 0) return { it: { tri_vermelho: 10, tri_verde: 20, tri_amarelo: 40 }, ic: '🔺', im: 'icones/tri_vermelho', t: '40 amarelos, 20 verdes e 10 vermelhos' };
    if (n % 4 === 0) return { it: { frag_carta: 4 }, ic: '🧩', im: 'icones/frag_carta', t: '4 fragmentos de carta' };
    return { cr: 18000 + n * 1000, ic: '💰', im: 'ui/ic_moedas', t: `${fmt(18000 + n * 1000)} coroas` };
  }
  function passe() { const s = S(); if (s.passe.mes !== mesAtual()) s.passe = { mes: mesAtual(), pts: 0, prem: false, pegou: {}, dia: s.passe.dia || '' }; return s.passe; }
  const nivel = () => Math.min(NIV, Math.floor(passe().pts / PTS_NIV));
  function pontos(n, motivo) {
    const p = passe(), antes = nivel(), hoje = new Date().toDateString();
    if (!p.hoje || p.hoje.d !== hoje) p.hoje = { d: hoje, pts: 0 };
    const ganho = Math.max(0, Math.min(n * (p.prem ? 1.25 : 1), MAX_DIA - p.hoje.pts));   // limite do dia
    if (!ganho) { if (!p.avisoLim || p.avisoLim !== hoje) { p.avisoLim = hoje; log('🎟️ Você já subiu <b>5 níveis do Passe hoje</b> (o máximo do dia). Amanhã tem mais!', 'sys'); } return; }
    p.hoje.pts += ganho; p.pts += ganho; const depois = nivel();
    if (depois > antes) { banner(`🎟️ PASSE NÍVEL ${depois}`); Audio8.sfx('level'); log(`🎟️ <b>Passe Mensal: nível ${depois}!</b> Pegue o prêmio no 💎 Loja → 🎟️ Passe.${motivo ? ` <small>(${motivo})</small>` : ''}`, 'gold'); marcar(); }
  }
  // entrar no jogo todo dia dá pontos
  let diaT = 0;
  function passeDia() { if ((diaT -= 1 / 60) > 0) return; diaT = 30; const p = passe(), hoje = new Date().toDateString(); if (p.dia !== hoje) { p.dia = hoje; pontos(250, 'entrou no jogo hoje'); salvar(); } }
  function onKill(m) { if (!m || !m.d) return; pontos(m.d.boss ? 60 : m.d.mini ? 25 : m.d.alfa ? 10 : 2); }
  function pegar(n, prem) {
    const p = passe(), k = (prem ? 'p' : 'g') + n; if (p.pegou[k] || nivel() < n || (prem && !p.prem)) return false;
    const r = premio(n, prem); p.pegou[k] = 1;
    if (r.cr) P.zeny += r.cr; if (r.diam) S().diam += r.diam;
    if (r.it) for (const [id, q] of Object.entries(r.it)) if (ITEMS[id]) P.inv[id] = (P.inv[id] || 0) + q;
    if (r.skin) S().skins[r.skin] = 1;
    Audio8.sfx('buff'); log(`🎟️ Prêmio do nível ${n}${prem ? ' (Premium)' : ''}: <b>${r.t}</b>.`, 'gold'); salvar(); marcar(); return true;
  }
  const temPremio = () => { const p = passe(), n = nivel(); for (let i = 1; i <= n; i++) { if (!p.pegou['g' + i]) return true; if (p.prem && !p.pegou['p' + i]) return true; } return false; };

  // ---------------------------------------------------------------- 🛒 compra com dinheiro (Google Play)
  let servico = null;
  async function play() {
    if (servico) return servico;
    if (!('getDigitalGoodsService' in window)) return null;
    try { servico = await window.getDigitalGoodsService('https://play.google.com/billing'); } catch (e) { servico = null; }
    return servico;
  }
  async function comprar(sku) {
    const Pr = PRODUTOS[sku], sv = await play();
    if (!sv) {
      aviso = `🛒 <b>${Pr.n}</b> (${Pr.preco}) é comprado pela <b>Google Play</b>, no <b>app Android</b> do Reino Quebrado. Aqui (navegador${/iPhone|iPad/.test(navigator.userAgent) ? ' do iPhone' : ''}) a compra não está disponível. Os Diamantes ficam na sua conta: comprando no Android, aparecem aqui também.`;
      if (document.getElementById('lojawin') && !document.getElementById('lojawin').classList.contains('hidden')) desenhar(); else ir(pag);
      return;
    }
    try {
      const det = await sv.getDetails([sku]); if (!det || !det.length) { log('🛒 Esse produto ainda não foi criado na Play Store.', 'bad'); return; }
      const req = new PaymentRequest([{ supportedMethods: 'https://play.google.com/billing', data: { sku } }], { total: { label: Pr.n, amount: { currency: det[0].price.currency, value: det[0].price.value } } });
      const resp = await req.show(); const token = resp.details && resp.details.purchaseToken;
      await resp.complete('success');
      // registra a compra no servidor (para conferir com o Google) e entrega
      try { if (typeof Nuvem !== 'undefined' && Nuvem.api) await Nuvem.api('POST', '/conta/compra', { sku, token }); } catch (e) { }
      entregar(sku, token);
      if (!Pr.passe && sv.consume) try { await sv.consume(token); } catch (e) { }   // diamantes: pode comprar de novo
    } catch (e) { if (e && e.name !== 'AbortError') log('🛒 A compra não foi concluída: ' + (e.message || e), 'bad'); }
  }
  // ---------------- 🖼️ tela de "Compra concluída" (arte feita no GPT pelo Rone, sem texto; o jogo escreve por cima)
  // Faixa de cima: título · meio: os cristais · faixa de baixo: o valor. Toque em qualquer lugar fecha.
  function celebrar(titulo, valor, unid, sub, arte) {   // arte: 'passe' usa a arte do Passe (bilhete dourado) no lugar da moldura dos cristais
    let o = document.getElementById('celebra'); if (o) o.remove();
    o = document.createElement('div'); o.id = 'celebra'; if (arte) o.className = 'cb-' + arte;
    const fx = Array.from({ length: 26 }, (_, i) => `<i style="left:${(28 + Math.random() * 44).toFixed(1)}%;top:${(30 + Math.random() * 40).toFixed(1)}%;animation-delay:${(Math.random() * 2.4).toFixed(2)}s;--d:${(1.6 + Math.random() * 1.6).toFixed(2)}s"></i>`).join('');
    o.innerHTML = `<div class="cb-q" style="background-image:url('${window.GAME_BASE || ''}arte/${arte || 'compra'}.webp')">
      <div class="cb-top">${titulo}</div><div class="cb-luz"></div><div class="cb-fx">${fx}</div>
      <div class="cb-bot"><div><b>${valor}</b>${unid ? ` <span>${unid}</span>` : ''}</div>${sub ? `<small>${sub}</small>` : ''}</div></div>
      <div class="cb-toque">toque para continuar</div>`;
    const fechar = () => { o.classList.add('sai'); setTimeout(() => o.remove(), 350); };
    o.addEventListener('pointerdown', e => { e.preventDefault(); if (Date.now() - t0 > 600) fechar(); });
    const t0 = Date.now(); document.body.appendChild(o); Audio8.sfx('level');
  }
  function entregar(sku, token) {
    const s = S(), Pr = PRODUTOS[sku]; if (token && s.compras.includes(token)) return; if (token) s.compras.push(token);
    if (Pr.d) { s.diam += Pr.d; celebrar('Compra concluída', `+${fmt(Pr.d)}`, '💎 Diamantes', 'Obrigado por jogar!'); }
    if (Pr.passe) { passe().prem = true; celebrar('Passe Premium ativo', '👑 Premium', '', 'Prêmios dourados liberados neste mês · +25% de pontos', 'passe'); log('🎟️ <b>Passe Premium ativo neste mês!</b> Os prêmios dourados estão liberados e você ganha 25% mais pontos.', 'gold'); }
    Audio8.sfx('level'); salvar(); marcar();
  }
  // ao abrir o app: compras que ficaram pendentes (fechou no meio, sem internet)
  async function pendentes() { const sv = await play(); if (!sv || !sv.listPurchases) return; try { for (const p of await sv.listPurchases()) if (PRODUTOS[p.itemId] && !S().compras.includes(p.purchaseToken)) { entregar(p.itemId, p.purchaseToken); if (!PRODUTOS[p.itemId].passe && sv.consume) sv.consume(p.purchaseToken).catch(() => { }); } } catch (e) { } }

  // ---------------------------------------------------------------- 🌠 raros: P.loja.raros['categoria:id'] = tem; P.loja.eq[categoria] = usando
  const RAROS = { entrada: { n: 'Entradas', um: 'Entrada', ic: 'ui/ic_galaxia', de: () => typeof Entradas !== 'undefined' ? Entradas.LISTA : {}, r: 'O que acontece quando você <b>chega à cidade ou se teleporta</b>. Todo mundo em volta vê e ouve.' },
    montaria: { n: 'Montarias', um: 'Montaria', ic: 'ui/ic_passaro', de: () => typeof Raras3D !== 'undefined' ? Raras3D.LISTA : {}, preco: { 3: 2000, 5: 4000 }, r: 'Todo mundo vê você chegar montado.' },
    arma: { n: 'Armas', um: 'Arma', ic: 'ui/ic_espadas', de: () => typeof ArmasRaras !== 'undefined' ? ArmasRaras.LISTA : {}, r: 'Ela flutua ao seu lado e golpeia junto com você.' },
    gesto: { n: 'Gestos', um: 'Gesto', ic: 'ui/btn_gestos', de: () => typeof Gestos !== 'undefined' ? Gestos.VENDA : {}, preco: { 2: 400, 3: 900, 5: 2000 }, r: 'Danças e poses para fazer na praça. Ficam no botão <b>Gestos</b>, dentro do <b>Mais</b>.' },
    nome: { n: 'Nomes', um: 'Moldura', ic: 'raros/enfeite_realeza', de: () => typeof NomesRaros !== 'undefined' ? NomesRaros.NOMES : {}, preco: { 2: 300, 3: 700, 5: 1500 }, r: 'A moldura fica em volta do seu nome, e todo mundo vê.' },
    balao: { n: 'Balões', um: 'Balão', ic: 'raros/enfeite_coracao', de: () => typeof NomesRaros !== 'undefined' ? NomesRaros.BALOES : {}, preco: { 2: 300, 3: 700 }, r: 'O balão que aparece quando você escreve na conversa do mundo.' },
    casa: { n: 'Casas', um: 'Casa', ic: 'ui/btn_moveis', de: () => typeof CasasRaras !== 'undefined' ? CasasRaras.LISTA : {}, preco: { 3: 1800, 5: 3500 }, r: 'A sala da sua casa do Sítio muda inteira. Os seus móveis ficam onde estão.' } };
  const rarN = (c, k) => c === 'gesto' || c === 'balao' ? RAR[k.r][0].replace(/a$/, 'o').replace('Lendária', 'Lendário') : RAR[k.r][0];   /* gesto e balão são masculinos */
  const precoR = (c, k) => (RAROS[c].preco || PRECO_RARO)[k.r];
  const temRaro = (c, id) => !!(S().raros && S().raros[c + ':' + id]), usaRaro = c => { const e = S().eq; return e && e[c] || null; };
  function compraRaro(c, id) {   /* uma vez só: quem já tem não paga de novo, nem com toque duplo */
    const s = S(), k = RAROS[c] && RAROS[c].de()[id]; if (!k || temRaro(c, id)) return false; const preco = precoR(c, k); if (!(preco > 0) || !(s.diam >= preco)) return false;
    s.diam -= preco; (s.raros = s.raros || {})[c + ':' + id] = 1; if (c !== 'gesto') (s.eq = s.eq || {})[c] = id; Audio8.sfx('level'); log(c === 'gesto' ? `🌠 Você comprou o gesto <b>${k.n}</b> por ${fmt(preco)} 💎. Ele está em Mais, Gestos.` : `🌠 Você comprou <b>${k.n}</b> por ${fmt(preco)} 💎 e já está usando!`, 'gold'); salvar(); return true;
  }
  /* compra em dois toques: o primeiro só pergunta; o Sim nasce em outro lugar e só vale depois de meio segundo */
  let conf = null; function pede(chave, preco, nome, fn) {
    const s = S(); if (s.diam < preco) return bt('comprar', `Faltam ${fmt(preco - s.diam)} ${DI()}`, () => { conf = null; pag = 'diam'; });
    if (!conf || conf.k !== chave) return bt('comprar', `Comprar por ${fmt(preco)} ${DI()}`, () => { conf = { k: chave, t: Date.now() }; }, 'ouro');
    return `<p class="lj-certeza">Gastar <b>${fmt(preco)}</b> ${DI()} em <b>${nome}</b>?</p>` + bt('nao', 'Agora não', () => { conf = null; }) + bt('sim', 'Sim, comprar', () => { if (Date.now() - conf.t < 500) return; conf = null; fn(); }, 'ouro');
  }

  // ---------------------------------------------------------------- telas
  // 27/12 (o Ludi: "Não quer mudar essa aparência?"): a loja usa a moldura, o palco e as fotos da vitrine.js. As skins aparecem no herói de
  // quem está jogando, não em emoji. Preços, compras, passe e códigos são os mesmos de antes.
  const B = () => window.GAME_BASE || '', im = (n, c = '', x = '') => `<img class="${c}" src="${B()}arte/${n}.webp" alt="" decoding="sync"${x}>`, DI = () => im('diam_100', 'lj-di'), semDi = t => String(t).replace(/💎( Diamantes)?/g, (m, d) => DI() + (d || ''));
  let pag = 'inicio', skSel = null, raCat = 'entrada', raSel = {}, aviso = '', correndo = false;
  const ABAS = [['inicio', 'ui/btn_loja', 'Início'], ['passe', 'ui/btn_skill', 'Passe'], ['skins', 'ui/tj_sol', 'Skins'], ['raros', 'ui/ic_galaxia', 'Raros'], ['diam', 'diam_500', 'Diamantes'], ['offline', 'ui/ic_lua', 'Offline'], ['codigo', 'ui/ic_presente', 'Código']];
  const ACOES = {};
  const bt = (id, txt, fn, cls = '') => { ACOES[id] = fn; return `<button class="vt-b ${cls}" data-ac="${id}">${txt}</button>`; };
  function janela() {
    let w = document.getElementById('lojawin'); if (w) return w;
    w = document.createElement('div'); w.id = 'lojawin'; w.className = 'hidden'; document.body.appendChild(w); Vitrine.moldura(w, 'Loja do Reino', 'btn_loja');
    w.addEventListener('pointerdown', e => e.stopPropagation());
    w.addEventListener('click', e => {
      if (e.target === w) return fechar(); const q = s => e.target.closest(s), a = q('[data-pag]'), ac = q('[data-ac]'), pg = q('[data-pg]'), sk = q('[data-sk]'), pc = q('[data-sku]'), ra = q('[data-ra]'), rc = q('[data-rc]');
      if (q('[data-fechar]')) { Audio8.sfx('click'); return fechar(); }
      if (q('[data-anda]')) { Audio8.sfx('click'); correndo = !correndo; return pag === 'raros' ? fichaRaro(w) : palco(); }
      if (ra) { Audio8.sfx('click'); conf = null; raSel[raCat] = ra.dataset.ra; for (const c of w.querySelectorAll('.vt-c.sel')) c.classList.remove('sel'); ra.classList.add('sel'); for (const k in ACOES) delete ACOES[k]; return fichaRaro(w); }
      if (rc) { Audio8.sfx('click'); conf = null; raCat = rc.dataset.rc; w.querySelector('.vt-pag').scrollTop = 0; return desenhar(); }
      if (sk) { conf = null; Audio8.sfx('click'); skSel = sk.dataset.sk; if (pag !== 'skins') { pag = 'skins'; aviso = ''; w.querySelector('.vt-pag').scrollTop = 0; return desenhar(); } for (const c of w.querySelectorAll('.vt-c.sel')) c.classList.remove('sel'); sk.classList.add('sel'); for (const k in ACOES) delete ACOES[k]; return fichaSkin(w); }
      if (a) { Audio8.sfx('click'); conf = null; pag = a.dataset.pag; aviso = ''; w.querySelector('.vt-pag').scrollTop = 0; return desenhar(); }
      if (ac && ACOES[ac.dataset.ac]) { Audio8.sfx('click'); ACOES[ac.dataset.ac](); return desenhar(); }
      if (pg) { const k = pg.dataset.pg; if (pegar(+k.slice(1), k[0] === 'p')) desenhar(); return; }
      if (pc) { Audio8.sfx('click'); comprar(pc.dataset.sku); }
    });
    if (typeof JANELAS !== 'undefined' && !JANELAS.includes('lojawin')) JANELAS.push('lojawin');
    return w;
  }
  function fechar() { conf = null; const w = document.getElementById('lojawin'); if (w) w.classList.add('hidden'); Vitrine.larga(); }
  function ir(p) { pag = p; aviso = ''; if (typeof dialogOpen !== 'undefined' && dialogOpen) closeDialog(); const w = janela(); if (typeof fecharJanelas === 'function') fecharJanelas('lojawin'); w.classList.remove('hidden'); Vitrine.entra(w); w.querySelector('.vt-pag').scrollTop = 0; desenhar(); }
  function abrir(cat) { if (typeof cat === 'string' && RAROS[cat]) { raCat = cat; return ir('raros'); } ir('inicio'); }
  const faixaPasse = () => { const p = passe(); return `<div class="lj-faixa" style="background-image:url('${B()}arte/passe_faixa.webp')"><div><b>Passe Mensal</b><span>Nível <b>${nivel()}</b>/${NIV}</span><em class="${p.prem ? 'pr' : ''}">${p.prem ? 'Premium ativo' : 'Grátis'}</em></div></div>`; };
  function pgInicio() {
    const p = passe(), n = nivel(), sk = skinDoMes(), s = S(), nSk = Object.keys(s.skins).filter(k => s.skins[k] === 1 && SKINS[k]).length, off = typeof Offline !== 'undefined' && Offline.direito, usa = s.usa && SKINS[s.usa];
    const card = (pg, ic, t, sub, cls = '') => `<button class="lj-card ${cls}" data-pag="${pg}">${im(ic)}<span><b>${t}</b><small>${sub}</small></span></button>`;
    return `${faixaPasse()}<p class="vt-r">Tudo aqui é <b>só aparência</b> ou prêmio do passe: <b>ninguém compra força</b>.</p>
      <div class="lj-ini"><button class="vt-c lj-mes" data-sk="${sk.id}" style="--r:${RAR[4][1]}"><span>${Vitrine.foto({ skin: sk.id })}</span><small>Skin do mês</small><b>${sk.n}</b><div class="vt-pr">${temSkin(sk.id) ? 'Ela é sua' : `Nível ${NIV} do Premium`}</div></button>
      <div class="lj-cards">
        ${card('passe', 'ui/btn_skill', 'Passe Mensal', temPremio() ? '<b class="lj-al">Prêmio para pegar</b>' : `Nível ${n}/${NIV}${p.prem ? ' · Premium' : ''}`, temPremio() ? 'alerta' : '')}
        ${card('skins', 'ui/tj_sol', 'Skins', usa ? `Vestindo ${usa.n}` : nSk ? `Você tem ${nSk}` : 'Mude a cor do seu herói')}
        ${card('raros', 'ui/ic_galaxia', 'Raros', usaRaro('entrada') ? `Entrada: ${RAROS.entrada.de()[usaRaro('entrada')]?.n || ''}` : 'Montarias, armas, gestos, nomes e casas')}
        ${card('diam', 'diam_500', 'Diamantes', `Você tem ${fmt(s.diam)}`)}
        ${card('offline', 'ui/ic_lua', 'Caça offline', off ? 'Liberada' : '300 Diamantes por 30 dias')}
        ${card('codigo', 'ui/ic_presente', 'Código de presente', 'Ganhe Diamantes com um código')}
      </div></div>`;
  }
  function pgPasse() {
    const p = passe(), n = nivel(), sk = skinDoMes(), fim = new Date(new Date().getFullYear(), new Date().getMonth() + 1, 1), dias = Math.ceil((fim - Date.now()) / 864e5);
    const hj = p.hoje && p.hoje.d === new Date().toDateString() ? p.hoje.pts : 0, pc = n < NIV ? (p.pts - n * PTS_NIV) / PTS_NIV * 100 : 100;
    const cols = Array.from({ length: NIV }, (_, i) => i + 1).map(i => { const g = premio(i, false), pr = premio(i, true), ok = n >= i;
      const cel = (r, k, prem) => `<div class="lj-c${prem ? ' pr' : ''}${p.pegou[k] ? ' pego' : ok && (!prem || p.prem) ? ' pode' : ''}${prem && !p.prem ? ' tranca' : ''}" data-pg="${k}" title="${r.t}">${r.skin ? `<span class="lj-cf">${Vitrine.foto({ skin: r.skin })}</span>` : im(r.im, '', ' loading="lazy"')}<small>${r.t.replace(/ 💎/g, ' Diamantes').replace(/Diamantes Diamantes/g, 'Diamantes')}</small>${p.pegou[k] ? '<em>✔</em>' : ''}</div>`;
      return `<div class="lj-col${ok ? ' ok' : ''}${i === n ? ' atual' : ''}"><b>${i}</b>${cel(g, 'g' + i, false)}${cel(pr, 'p' + i, true)}</div>`; }).join('');
    const prem = p.prem ? '' : bt('premD', S().diam >= passeDiam() ? `Ativar Premium por ${passeDiam()} ${DI()}` : `Premium: ${passeDiam()} ${DI()} (faltam ${passeDiam() - S().diam})`, () => { const s2 = S(); if (s2.diam < passeDiam()) { pag = 'diam'; return; } s2.diam -= passeDiam(); entregar('passe_premium'); }, 'ouro') + bt('premG', `Pela Google Play · ${PRODUTOS.passe_premium.preco}`, () => comprar('passe_premium'));
    return `${faixaPasse()}<div class="lj-linha"><div class="lj-info3"><div><small>Próximo nível</small><b>${n < NIV ? `${fmt(p.pts - n * PTS_NIV)} / ${fmt(PTS_NIV)}` : 'máximo!'}</b><div class="lj-barra"><i style="width:${pc}%"></i></div></div>
        <div><small>Hoje</small><b>${Math.floor(hj / PTS_NIV)}/5 níveis</b><small>máximo por dia</small></div><div><small>Acaba em</small><b>${dias} dia${dias > 1 ? 's' : ''}</b><small>vira no dia 1º</small></div></div>
      <div class="lj-bts">${bt('todos', 'Pegar todos os liberados', () => { let q = 0; for (let i = 1; i <= n; i++) { if (pegar(i, false)) q++; if (p.prem && pegar(i, true)) q++; } if (!q) aviso = 'Nenhum prêmio novo para pegar.'; }, 'ouro')}${prem}</div></div>
      <div class="lj-trilhas"><div class="lj-rot"><span>Grátis</span><span class="pr">Premium</span></div><div class="lj-passe">${cols}</div></div>
      <p class="vt-r">Toque num prêmio que brilha para pegar. No nível ${NIV} do Premium vem a skin <b>${sk.n}</b> e mais ${devolve(NIV)} Diamantes; ao todo o Premium devolve <b>${devolve(NIV) + devolve(20) * 5} Diamantes</b>. Pontos: caçar (2 por bicho, 10 alfa, 25 mini, 60 chefe) e 250 por entrar no jogo no dia. O Premium ganha 25% a mais.</p>`;
  }
  // ---------------- 🎨 skins: cada cartão é a foto do seu herói vestido; o palco mostra ao vivo
  const ehMinha = id => S().skins[id] === 1;
  function pgSkins() {
    const s = S(), lista = Object.entries(SKINS).filter(([id, k]) => (!k.her || k.her === P.cls) && (!k.passe || temSkin(id) || k.id === skinDoMes().id)); if (!skSel || !SKINS[skSel] || SKINS[skSel].her && SKINS[skSel].her !== P.cls) skSel = s.usa && SKINS[s.usa] ? s.usa : (lista.find(([, k]) => k.her) || ['estrelas'])[0];
    const carta = ([id, k]) => { const tem = ehMinha(id), veste = s.usa === id && temSkin(id); return `<button class="vt-c${id === skSel ? ' sel' : ''}" data-sk="${id}" style="--r:${RAR[k.r][1]}"><span>${Vitrine.foto({ skin: id })}</span><small>${RAR[k.r][0]}</small><b>${k.n}</b><div class="vt-pr${veste ? ' usa' : tem ? ' seu' : ''}">${veste ? 'Vestida' : tem ? 'Sua' : k.passe ? 'No Passe' : fmt(precoSkin(k)) + DI()}</div></button>`; };
    const forma = lista.filter(([, k]) => k.her), cor = k => !!k.fx.mat && k.fx.mat.q === 20, novas = lista.filter(([, k]) => k.fx.mat && !cor(k)), resto = lista.filter(([, k]) => (!k.fx.mat || cor(k)) && !k.her), tt = (n, L) => `<div class="vt-t"><h3>${n}</h3><small>${L.filter(([id]) => ehMinha(id)).length} de ${L.length}</small></div><div class="vt-g">${L.map(carta).join('')}</div>`;
    return `<p class="vt-r">A skin muda o seu herói inteiro, e <b>as suas habilidades saem na cor dela</b>. Todos veem o herói. <b>Só beleza</b>: não dá força nem velocidade.</p>${forma.length ? tt('Feita só para ' + className(P.cls), forma) : ''}${tt('Extraordinárias', novas)}${tt('Cores do Reino', resto)}`;
  }
  function palco() { Vitrine.mostra({ skin: skSel, anda: correndo }); }
  function fichaSkin(w) {
    const s = S(), k = SKINS[skSel], tem = ehMinha(skSel), preco = precoSkin(k), veste = s.usa === skSel && temSkin(skSel);
    const ef = [k.her ? 'Muda a forma' : '', k.her ? 'Asas que crescem' : '', k.fx.mat ? k.fx.mat.gira ? 'Cores que mudam' : k.fx.mat.q === 20 ? 'Corpo e enfeites na cor' : 'Pele viva' : '', k.aura && !k.her ? 'Aura' : '', k.rastro && !k.her ? 'Rastro' : '', k.asas ? 'Asas de fogo' : '', k.aura ? '' : 'Contorno brilhante', 'Habilidades na cor dela'].filter(Boolean).map(t => `<li>${t}</li>`).join('');
    const acoes = tem ? bt('vestir', veste ? 'Tirar' : 'Vestir', () => { s.usa = s.usa === skSel ? null : skSel; Audio8.sfx('buff'); salvar(); }, veste ? 'roxo' : 'ouro')
      : (!k.passe ? pede('skin:' + skSel, preco, k.n, () => { if (s.skins[skSel] === 1 || s.diam < preco) return; s.diam -= preco; s.skins[skSel] = 1; s.usa = skSel; Audio8.sfx('level'); banner(`🎨 ${k.n.toUpperCase()}`); log(`🎨 Você comprou a skin <b>${k.ic} ${k.n}</b> e já está vestindo!`, 'gold'); salvar(); }) : '')
        + bt('provar', 'Provar 20 s', () => { clearTimeout(provaT); const id = skSel, ant = s.usa; s.usa = id; s.skins[id] = s.skins[id] || 'prova'; fechar(); log(`👀 Provando <b>${SKINS[id].n}</b> por 20 segundos.`, 'sys'); provaT = setTimeout(() => { if (s.skins[id] === 'prova') delete s.skins[id]; if (s.usa === id) s.usa = ant; log('👀 A prova acabou.', 'sys'); }, 20000); });
    palcoCasa(w, ''); if (typeof NomesRaros !== 'undefined') NomesRaros.palco(w, '', '');
    Vitrine.poe(w, '.vt-nome', Vitrine.nome());
    Vitrine.poe(w, '.vt-f', `<h3>${k.n}</h3><small style="color:${RAR[k.r][1]}">${RAR[k.r][0]}</small>${k.d ? `<p>${k.d}</p>` : ''}<ul class="${k.d ? 'so-pc' : ''}">${ef}</ul>${!tem && k.passe ? `<p>Só no <b>Passe Premium</b> deste mês, no nível ${NIV}.</p>` : ''}<div class="vt-ac uma">${acoes}${s.usa && s.usa !== skSel && temSkin(s.usa) ? bt('tirar', 'Ficar sem skin', () => { s.usa = null; salvar(); }, 'so-pc') : ''}</div>`);
    palco();
  }
  // ---------------- 🌠 raros: o cartão é a foto da cena; o palco mostra ao vivo com o seu herói
  /* a casa não cabe no palco do herói: a foto da sala cobre o palco */
  function palcoCasa(w, id) { const v = w.querySelector('.vt-v'); let f = w.querySelector('.vt-casa'); if (!id) { if (f) f.remove(); return; } if (!v) return; if (!f) { f = document.createElement('img'); f.className = 'vt-casa'; f.alt = ''; v.insertBefore(f, v.children[1] || null); } const u = `${B()}arte/raros/sala_${id}.webp`; if (f.getAttribute('src') !== u) f.src = u; }
  function pgRaros() {
    const C = RAROS[raCat], L = Object.entries(C.de()), us = usaRaro(raCat); if (!C.de()[raSel[raCat]]) raSel[raCat] = us && C.de()[us] ? us : L[0][0];
    const abas = Object.keys(RAROS).length > 1 ? `<div class="lj-sub">${Object.entries(RAROS).map(([id, c]) => `<button class="${id === raCat ? 'on' : ''}" data-rc="${id}">${im(c.ic)}${c.n}</button>`).join('')}</div>` : `<div class="vt-t"><h3>${C.n}</h3><small>${L.filter(([id]) => temRaro(raCat, id)).length} de ${L.length}</small></div>`;
    const carta = ([id, k]) => { const tem = temRaro(raCat, id), on = tem && us === id; return `<button class="vt-c${id === raSel[raCat] ? ' sel' : ''}" data-ra="${id}" style="--r:${RAR[k.r][1]}"><span>${raCat === 'nome' || raCat === 'balao' ? `<i class="vt-foto nr-mostra">${NomesRaros.mostra(raCat, id)}</i>` : raCat === 'gesto' ? Vitrine.foto({ skin: S().usa && temSkin(S().usa) ? S().usa : null, gesto: id, cor: k.cor }) : `<img class="vt-foto" src="${B()}arte/raros/${raCat}_${id}.webp" alt="" loading="lazy" decoding="async">`}</span><small>${rarN(raCat, k)}</small><b>${k.n}</b><div class="vt-pr${on ? ' usa' : tem ? ' seu' : ''}">${on ? 'Usando' : tem ? (raCat === 'gesto' || raCat === 'balao' ? 'Seu' : 'Sua') : fmt(precoR(raCat, k)) + DI()}</div></button>`; };
    return `${abas}<p class="vt-r">${C.r} <b>Só beleza</b>: ${raCat === 'montaria' ? (Montaria.tem() ? 'cresce junto com a sua Valtrion, com os mesmos níveis, a mesma velocidade e os mesmos bônus.' : 'anda na mesma velocidade que você. Dizem que ela cresce para quem descobre um segredo do Reino.') : 'não dá força, velocidade nem proteção.'}</p><div class="vt-g">${L.map(carta).join('')}</div>`;
  }
  let cresceu = false; const nivelMt = () => typeof Ninho !== 'undefined' && Ninho ? Math.max(1, Ninho.nivel()) : 1;
  function fichaRaro(w) {
    const c = raCat, id = raSel[c], k = RAROS[c].de()[id], s = S(), tem = temRaro(c, id), on = tem && usaRaro(c) === id;
    const acoes = tem && c === 'gesto' ? bt('fazgesto', 'Fazer agora', () => { fechar(); setTimeout(() => Gestos.faz(id), 120); }, 'ouro') : tem ? bt('usar', on ? 'Tirar' : 'Usar', () => { (s.eq = s.eq || {})[c] = on ? null : id; Audio8.sfx('buff'); salvar(); }, on ? 'roxo' : 'ouro') + (on && c === 'entrada' ? bt('fazer', 'Fazer agora', () => { fechar(); if (typeof Entradas !== 'undefined') setTimeout(() => Entradas.faz(), 120); }) : on && c === 'montaria' ? bt('montar', 'Montar agora', () => { fechar(); if (!P.montado) setTimeout(() => Montaria.subir(), 120); }) : '') : pede(c + ':' + id, precoR(c, k), k.n, () => compraRaro(c, id));
    Vitrine.poe(w, '.vt-nome', Vitrine.nome()); Vitrine.poe(w, '.vt-f', `<h3>${k.n}</h3><small style="color:${RAR[k.r][1]}">${RAROS[c].um} ${rarN(c, k).toLowerCase()}</small><p>${k.d}</p>${c === 'montaria' ? `<ul class="so-pc"><li>Aura</li><li>Rastro</li><li>${cresceu ? 'Crescida: nível 9' : `Nível ${nivelMt()}`}</li></ul>` : ''}<div class="vt-ac${c === 'montaria' ? ' uma' : ''}">${acoes}${c === 'montaria' ? bt('cresce', cresceu ? 'Ver a minha' : 'Ver crescida', () => { cresceu = !cresceu; }) : ''}</div>`);
    const skin = s.usa && temSkin(s.usa) ? s.usa : null; palcoCasa(w, c === 'casa' ? id : ''); if (typeof NomesRaros !== 'undefined') NomesRaros.palco(w, c, id);
    Vitrine.mostra(c === 'nome' || c === 'balao' ? { skin, cor: k.cor, longe: 1.36 } : c === 'casa' ? { skin, cor: k.cor } : c === 'gesto' ? { skin, gesto: id, cor: k.cor, longe: id === 'trono' || id === 'meditar' ? 1.5 : 1.25 } : c === 'arma' ? { skin, arma: id, cor: k.cor, longe: id === 'foice' ? 1.6 : 1.32 } : c === 'montaria' ? { skin, montaria: id, nm: cresceu ? 9 : nivelMt(), cor: k.cor, anda: correndo } : { skin, entrada: id, longe: k.longe || 2.6, cor: k.cor });
  }
  function pgDiam() {
    const bonus = { diamantes_500: 50, diamantes_1200: 200 };
    const cards = Object.entries(PRODUTOS).filter(([, p]) => p.d).map(([sku, p], i) => `<button class="lj-pac${i === 2 ? ' top' : ''}" data-sku="${sku}">
      ${bonus[sku] ? `<em>+${bonus[sku]} de bônus</em>` : ''}<img src="${B()}arte/${sku.replace('diamantes_', 'diam_')}.webp" alt="">
      <b>${fmt(p.d - (bonus[sku] || 0))}</b><span>Diamantes</span><i>${p.preco}</i></button>`).join('');
    const vale = (ic, t, v) => `<div>${im(ic)}<span><small>${t}</small><b>${v}</b></span></div>`;
    return `<div class="lj-pacs grande">${cards}</div>
      <div class="lj-info3 lj-vale">${vale('ui/tj_sol', 'Skins', '150 a 4.000')}${vale('ui/ic_galaxia', 'Raros', '300 a 4.000')}${vale('ui/btn_skill', 'Passe Premium', passeDiam())}${vale('ui/ic_lua', 'Caça offline', 300)}</div>
      <p class="vt-r">Os Diamantes são vendidos pela <b>Google Play</b>, no app Android. Ficam na sua conta: comprou no Android, aparecem aqui também. Também dá para ganhar no Passe e com códigos de presente.</p>`;
  }
  function pgOffline() {
    if (typeof Offline === 'undefined') return '<p>Indisponível.</p>';
    const ok = Offline.direito, pl = Offline.PLANOS[0], s = S(), passo = (n, t) => `<li><i>${n}</i><span>${t}</span></li>`;
    return `<div class="lj-faixa off" style="background-image:url('${B()}arte/offline_faixa.webp')"><div><b>Caça offline</b><span>${ok ? 'Liberada' : `${pl.dias} dias por ${pl.diam} Diamantes`}</span></div></div>
      <p class="vt-r">Feche o jogo e o seu personagem continua caçando por até <b>${Offline.MAX_H} horas por dia</b>. Quando voltar, você recebe os bichos, o XP, as coroas e os itens.</p>
      <ol class="lj-passos">${passo(1, 'Vá até um mapa de caça.')}${passo(2, 'Abra o <b>AUTO</b> e escolha os bichos.')}${passo(3, 'Toque em <b>Ficar offline caçando aqui</b>.')}${passo(4, 'Pode fechar o jogo. Na volta, pegue o que caçou.')}</ol>
      <div class="lj-bts">${ok ? '' : bt('offC', s.diam >= pl.diam ? `Liberar por ${pl.dias} dias: ${pl.diam} ${DI()}` : `${pl.diam} ${DI()} (faltam ${pl.diam - s.diam})`, () => { if (s.diam < pl.diam) { pag = 'diam'; return; } fechar(); Offline.comprar(pl); }, 'ouro')}${bt('auto', 'Abrir o AUTO', () => { fechar(); if (typeof AutoCaca !== 'undefined') setTimeout(() => AutoCaca.abrir(), 50); })}</div>`;
  }
  function usarCodigo(txt) {
    const c = String(txt || '').trim().toUpperCase().replace(/\s+/g, ''), C = CODIGOS[c], s = S(); s.codigos = s.codigos || {};
    if (!c) { aviso = 'Digite um código.'; return; }
    if (!C) { aviso = '❌ Esse código não existe.'; Audio8.sfx('miss'); return; }
    if (s.codigos[c]) { aviso = '❌ Você já usou esse código neste personagem.'; Audio8.sfx('miss'); return; }
    if (C.nomes && !C.nomes.includes(String(P.name || '').trim().toLowerCase())) { aviso = '❌ Esse código não é para este personagem.'; Audio8.sfx('miss'); return; }
    if (C.refino) { const bau = (P.casa && P.casa.bau) || {}, eq = [...new Set([...Object.values(P.equip || {}), ...Object.keys(P.inv || {}).filter(id => P.inv[id] > 0), ...Object.keys(bau).filter(id => bau[id] > 0)])].filter(id => id && ITEMS[id] && ITEMS[id].kind === 'equip');   /* equipadas, mochila e baú */ if (!eq.length) { aviso = '🔨 Você não tem peças para refinar.'; return; }
      P.refine = P.refine || {}; for (const id of eq) P.refine[id] = Math.max(P.refine[id] || 0, C.refino); Pecas.arruma();
      s.codigos[c] = Date.now(); salvar(); celebrar('Refinos devolvidos', `+${C.refino}`, '🔨 em tudo', `${eq.length} peças · desculpa pelo bug!`); log(`🔨 <b>Código aceito!</b> ${C.t}.`, 'gold'); if (typeof buildHotbar === 'function') buildHotbar(); aviso = '✅ ' + C.t; return; }
    if (C.gorro) { const G = Cos.CAT.gorro.items[C.gorro]; if (Date.now() >= G[3].ate) { aviso = '❌ Esse presente já passou do prazo.'; Audio8.sfx('miss'); return; } if (P.dead) { aviso = 'Levante primeiro!'; return; }
      s.codigos[c] = Date.now(); aviso = '✅ ' + C.t; Cos.dar('gorro', C.gorro); P.cos.gorroPend = C.gorro; salvar(); fechar(); log(`🎁 <b>Código aceito!</b> ${C.t}.`, 'gold');
      Gorro.presente({ aoVestir: () => { P.cos.gorroPend = null; Cos.ganhar('gorro', C.gorro); }, carta: () => dialog(C.carta[0], C.carta[1], [{ label: 'Feliz Natal!' }]) }); return; }
    s.codigos[c] = Date.now(); if (C.diam) s.diam += C.diam; salvar(); celebrar('Presente recebido', `+${fmt(C.diam)}`, '💎 Diamantes', `Código ${c} · Obrigado por jogar!`);
    log(`🎁 <b>Código aceito!</b> ${C.t}.`, 'gold'); aviso = '✅ ' + C.t;
  }
  function pgCodigo() {
    return `<div class="lj-pres">${im('ui/ic_presente')}<div><p class="vt-r">Ganhou um <b>código de presente</b>? Digite aqui. Cada código vale uma vez por personagem.</p>
      <div class="lj-cod"><input id="lj-cod-in" type="text" maxlength="24" placeholder="CÓDIGO" autocomplete="off" autocapitalize="characters">${bt('cod', 'Usar', () => { const i = document.getElementById('lj-cod-in'); usarCodigo(i && i.value); }, 'ouro')}</div></div></div>`;
  }
  function desenhar() {
    const w = janela(); if (w.classList.contains('hidden')) return;
    for (const k in ACOES) delete ACOES[k];
    const ent = document.getElementById('lj-cod-in'), val = ent ? ent.value : '', pagEl = w.querySelector('.vt-pag'), sc = pagEl.scrollTop, ps = w.querySelector('.lj-passe'), psx = ps ? ps.scrollLeft : null;
    const corpo = { inicio: pgInicio, passe: pgPasse, skins: pgSkins, raros: pgRaros, diam: pgDiam, offline: pgOffline, codigo: pgCodigo }[pag]();
    Vitrine.poe(w, '.vt-saldo', `<span>${im('diam_100')}<b>${fmt(S().diam)}</b></span><span>${im('ui/btn_skill')}<i>Passe <b>${nivel()}</b>/${NIV}${passe().prem ? ' · <b>Premium</b>' : ''}</i></span>`);
    Vitrine.poe(w, '.vt-abas', ABAS.map(([id, ic, nm]) => `<button class="vt-aba" data-pag="${id}">${im(ic)}<span>${nm}</span>${id === 'passe' && temPremio() ? '<em>!</em>' : ''}</button>`).join('')); for (const b of w.querySelectorAll('.vt-aba')) b.classList.toggle('on', b.dataset.pag === pag);
    w.querySelector('.vt-m').classList.toggle('tres', pag === 'skins' || pag === 'raros'); w.querySelector('.vt-v').classList.toggle('parado', pag === 'raros' && raCat !== 'montaria'); Vitrine.poe(w, '.vt-pag', `${aviso ? `<div class="lj-aviso">${semDi(aviso)}</div>` : ''}${corpo}`);
    if (pag === 'skins') fichaSkin(w); else if (pag === 'raros') { if (raCat !== 'montaria') correndo = false; fichaRaro(w); } else { correndo = false; Vitrine.larga(); }
    const e2 = document.getElementById('lj-cod-in'); if (e2 && !e2._k) { e2._k = 1; e2.addEventListener('keydown', e => { if (e.key === 'Enter') { usarCodigo(e2.value); desenhar(); } e.stopPropagation(); }); } if (e2) e2.value = val;
    pagEl.scrollTop = sc;
    const ps2 = w.querySelector('.lj-passe'); if (ps2) { if (psx != null) ps2.scrollLeft = psx; else { const at = ps2.querySelector('.lj-col.atual') || [...ps2.querySelectorAll('.lj-col.ok')].pop(); if (at) ps2.scrollLeft = Math.max(0, at.offsetLeft - 160); } }
    marcar();
  }
  // provar: veste por 20 segundos para ver como fica
  let provaT = null;
  function marcar() { const b = document.getElementById('btn-loja'); if (b) b.classList.toggle('badge', temPremio()); }
  function init() {
    const m = document.getElementById('menu'); if (m && !document.getElementById('btn-loja')) { const b = document.createElement('button'); b.id = 'btn-loja'; b.title = 'Loja: Passe e Skins'; b.textContent = '💎'; b.onclick = e => { e.stopPropagation(); Audio8.sfx('click'); abrir(); }; m.insertBefore(b, document.getElementById('btn-mais') || null); }
    passe(); marcar(); pendentes();
  }
  const espera = setInterval(() => { if (typeof running !== 'undefined' && running && typeof P !== 'undefined' && P.name) { clearInterval(espera); init(); } }, 1000);
  // skin do meu personagem / de outro jogador para o desenho
  const meu = () => { const u = S().usa; return u && temSkin(u) ? u : null; };
  /* 🎁 link de presente: .../mmo/?presente=CODIGO abre sozinho quando o personagem entra no mundo */
  { let c = null; try { c = new URLSearchParams(location.search).get('presente'); } catch (e) { } if (c) { const k = setInterval(() => { if (typeof running === 'undefined' || !running || dialogOpen || !P.name) return; clearInterval(k); setTimeout(() => { aviso = ''; usarCodigo(c); if (aviso && !aviso.startsWith('✅')) log(aviso, 'bad'); aviso = ''; }, 3500); }, 800); } }
  return { _dev: () => { devolvi = null; devolveCompras(); }, abrir, celebrar, update, particulas, onKill, pontos, pres, fxDe, brilhoDe, meu, SKINS, PRODUTOS, entregar, darDiam(n) { S().diam += n; }, get diam() { return S().diam; }, RAROS, compraRaro };
})();
