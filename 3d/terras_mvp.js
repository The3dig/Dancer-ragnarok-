// =====================================================================
//  👑 Os dez chefes das Terras (02/01/2027). O Rone: "ache 10 novas áreas [...] e nelas que vão estar os Mvp novos", "Vamos aumentar para 10 Boss".
//  Aqui fica o que o jogo inteiro precisa saber (nome, nível, hora, prêmio, janela). O corpo e os golpes estão em terras/mvps.js, que só desce com as Terras.
//   - Um chefe novo a cada 15 minutos, sempre na mesma ordem: cada um volta de 2h30 em 2h30 e fica 14 minutos (se estiverem lutando, fica até 9 a mais).
//     Os quatro chefes de campo antigos (chefes.js) continuam como eram.
//   - A vida é uma só para todo mundo e conta em SEGUNDOS DE LUTA (Forca.coletivo): cada um luta no próprio nível, do nível do chefe em diante.
//   - Tudo o que ele faz sai do relógio (terras/mvps.js): todos veem o mesmo passo e o mesmo golpe, sem gastar internet.
//   - Na lista eles aparecem desde o começo, mas o lugar fica como "lugar desconhecido" até a pessoa pisar lá. Nunca escrever o nome do lugar para quem não foi.
//  Esculturas: a conversa do Quadros do Cisma (kit-kravenox/mvps). Os personagens do livro: a Sentinela (I.3), o rei que Kravenox seria (I.22), o Arauto (I.6), o
//  ser que colhe (I.31), o Rei de Pedra (II.4), o Primeiro Rei (II.6), o homem de ossos (II.10), a mão (II.23) e o outro Thornox (II.33). As frases e a serpente do fundo
//  foram criadas para o jogo, não estão no livro.
// =====================================================================
'use strict';
const TerrasMvp = (() => {
  const { floor, max, min, hypot } = Math, MIN = 60e3, VEZ = 15 * MIN, ABRE = 20e3, DURA = 14 * MIN, SOBRA = 9 * MIN, MINIMO = 10;
  const M = {
    tmSentinela: { t: 't1', f: 'mvp_sentinela', H: 4.3, lv: 25, seg: 150, n: 'A Sentinela que Falou', cor: 0x9a6aff, fundo: '#6a52c0', hist: 'Todas as armaduras da fronteira andam em silêncio. Esta parou no meio da fila, virou o elmo e disse uma frase. Desde então as outras não andam mais ao lado dela.',
      fala: ['O Cisma não nasceu entre os dois.', 'Eu guardava um nome. Tiraram o nome e deixaram a guarda.', 'Leve o recado. Eu fico no posto.'] },
    tmFuturo: { t: 't2', f: 'mvp_futuro', H: 5.0, lv: 50, seg: 170, n: 'O Rei que Ele Seria', cor: 0xe8e4f0, fundo: '#8a3a44', hist: 'Ganhou todas as guerras e ficou com o trono, com o silêncio e com mais ninguém. Atravessou o próprio futuro para ver se alguém escolhe diferente.',
      fala: ['Eu também disse que não ia ser assim.', 'Bata mais forte. Eu nunca parei para deixar ninguém ganhar.', 'Não confie em tudo o que a Fonte mostra.'] },
    tmArauto: { t: 't3', f: 'mvp_arauto', H: 5.6, lv: 70, seg: 190, n: 'O Arauto', cor: 0x8a5aff, fundo: '#4f3aa8', hist: 'Ele vem antes. Antes da névoa, antes dos tambores, antes do dono. Tem quatro braços porque são quatro as más notícias que traz, e nunca entregou uma só de cada vez.',
      fala: ['Eu só dou o aviso.', 'Vocês ainda não ouviram a terceira.', 'A última... eu esqueci a última.'] },
    tmOndas: { t: 't4', f: 'mvp_ondas', H: 8.2, lv: 95, seg: 205, n: 'A Serpente do Fundo', cor: 0x4ad0e0, fundo: '#1f7f8c', hist: 'A Serpente das Três Luas tem uma irmã que nunca subiu para ver o céu. Quando as três luas ficam em fila a água puxa, e ela vem junto, sem querer e com raiva.',
      fala: ['Quem acendeu isso aí em cima?', 'Três luas. Minha irmã disse que era uma.', 'Devolvam o escuro.'] },
    tmCeifador: { t: 't5', f: 'mvp_ceifador', H: 6.0, lv: 125, seg: 220, n: 'O Ceifador', cor: 0xb04ae0, fundo: '#7a2a58', hist: 'Colhe gente como quem colhe trigo: sempre na mesma linha, sem olhar para trás. Dois dos quatro braços são sombra. Foram de pessoas que ele não conseguiu esquecer.',
      fala: ['A fila anda.', 'Não levante a cabeça. Dói menos.', 'E quem vai contar a última fileira?'] },
    tmReipedra: { t: 't6', f: 'mvp_reipedra', H: 6.6, lv: 155, seg: 235, n: 'O Rei de Pedra', cor: 0xc8a878, fundo: '#7c7448', hist: 'O povo dele virou pedra esperando a ordem de voltar para casa, e ele nunca deu a ordem. Anda devagar porque carrega o reino nas costas, e o reino pesa.',
      fala: ['Pedra não recua.', 'Ouvi uma casa sendo construída. Fazia tempo.', 'Diga a eles... que podem sentar.'] },
    tmPrimeirorei: { t: 't7', f: 'mvp_primeirorei', H: 5.6, lv: 185, seg: 250, n: 'O Primeiro Rei', cor: 0xffd060, fundo: '#a8782a', hist: 'Está morto há mais tempo do que existe gente para lembrar. A espada continua no peito e a coroa continua na cabeça. Quem se mexe na frente dele, ele entende como um pedido.',
      fala: ['Ajoelhe, e o medo passa.', 'Ninguém lhe disse que o trono estava vago?', 'Tirem a espada. Ou a cadeira.'] },
    tmOssos: { t: 't8', f: 'mvp_ossos', H: 5.4, lv: 215, seg: 265, n: 'O Homem de Ossos', cor: 0xe8dcc0, fundo: '#8a7a5a', hist: 'A armadura dele é feita de bichos que ninguém conhece, porque os mundos deles acabaram. Os olhos não são de fera. São de quem ficou para apagar a luz.',
      fala: ['Este aqui era de um mundo de água. Este, de um mundo só de pássaros.', 'Eu não os matei. Eu cheguei depois.', 'Guarde um osso. Para alguém lembrar.'] },
    tmMao: { t: 't9', f: 'mvp_mao', H: 9.0, lv: 255, seg: 285, n: 'A Mão do Silêncio', cor: 0x7a6aff, fundo: '#2c2c78', hist: 'A primeira coisa que entrou pelo céu aberto foi uma mão. Ela não bate: procura. O que ela encosta esquece o próprio barulho.',
      fala: ['. . .', '. . . . .', '.'] },
    tmAusencia: { t: 't10', f: 'mvp_ausencia', H: 4.7, lv: 300, seg: 310, n: 'A Ausência', cor: 0xcfd8ff, fundo: '#3c4a6a', hist: 'Tem o rosto de Thornox, e atrás do rosto não tem ninguém. Veio de uma história em que o irmão não voltou e a luz foi junto. Não odeia você. Só não entende por que você ainda está aqui.',
      fala: ['Eu esperei. Ninguém veio.', 'Como é que se chama, quando alguém volta?', 'Você ficou.'] },
  };
  const K = Object.keys(M), N = K.length, DA = Object.fromEntries(K.map(k => [M[k].t, k]));
  let pulo = 0;   /* só no teste (localhost): adianta o relógio destes chefes */
  const agora = () => Date.now() - (typeof Net !== 'undefined' && Net.dif || 0) + pulo, vez = t => floor(t / VEZ), de = v => K[((v % N) + N) % N];
  /* a aparição de agora (ou a última) de cada um, e a próxima */
  const ultima = (k, t) => { const v = vez(t), i = K.indexOf(k); return v - (((v - i) % N) + N) % N; }, nasceEm = v => v * VEZ + ABRE;
  const conheco = k => typeof Terras !== 'undefined' && Terras.visto(M[k].t), lugar = k => conheco(k) ? Terras.nomeDe(M[k].t) : 'Lugar desconhecido', acabou = (k, v) => !!(P.tmF && P.tmF[k] === v);

  // ---------------------------------------------------------------- bicho do jogo
  for (const k of K) { const B = M[k]; MOBDEF[k] = { name: B.n, lv: B.lv, hp: 1e6, atk: 50, def: 20, xp: 100, zeny: [B.lv * 300, B.lv * 500], speed: 2, aggro: 30, rad: 1.7, respawn: 1e9, boss: true, field: true, terraMvp: 1, segredo: () => !conheco(k), drops: [], modelo: r => Criaturas3D.pendura(B.f, k, r, B.H, null) }; }
  if (typeof MVP !== 'undefined') for (const k of K) MVP.FOTOS[k] = [M[k].fundo, k === 'tmMao' ? 'l' : 'a']; if (typeof ChefesHistoria !== 'undefined' && ChefesHistoria.H) for (const k of K) ChefesHistoria.H[k] = M[k].hist;
  const luta = Forca.coletivo({ campo: 'tmL', rede: 'tm', cheia: () => cur ? M[cur.type].seg : 200, gente: .6 }); let cur = null, redeT = 0, aqui = 1, aquiT = 0, avisoV = -1, fora = 0;
  function veste(m) { const B = M[m.type], L = max(B.lv, P.lv), f = m.vestL ? m.hp / m.maxHp : 1; Forca.veste(m, L, { nome: B.n, seg: B.seg, fere: .05, xp: 20, cr: 0 }); m.vestL = L; m.hp = f * m.maxHp; m.evento = true; m.chama = dP => dP < 40 && time - (m.lastHit || m.chamei || -99) < 30; Object.assign(m.d, { boss: true, field: true, terraMvp: 1, aggro: 30, rad: 1.7, zeny: [0, 0], drops: saque(m.type) }); }
  const PECA = {};   /* o que só ele solta: { tipo: [chapéu, carta] } (preenchido embaixo) */
  const saque = k => PECA[k] ? [[PECA[k][0], .05], [PECA[k][1], .005]] : [];
  function nasce(k, v, MT) {
    const B = M[k], L = MT.L, A = L.mvp, p = TerrasMvps.posto(MT, v, 0), m = spawnMob(k, null, { x: p.x, z: p.z }); m.noRespawn = true; m.tmvp = true; m.vz = v; m.terra = L.id; cur = m; luta.abre(k + v); veste(m); TerrasMvps.comeca(m, MT, A, v, nasceEm(v));
    banner(B.n.toUpperCase()); log(`<b style="color:#ff8a50">${B.n}</b> está aqui! <b>Ele fica do seu nível</b>: todo mundo pode bater, e com mais gente cai mais depressa. Saia do chão vermelho.`, 'gold'); Audio8.sfx('boom'); if (typeof Som !== 'undefined') Som.urra(m);
    if (typeof Anuncio !== 'undefined') Anuncio.mostrar({ img: `${window.GAME_BASE || ''}arte/chefes/${k}_r.webp`, cor: 'sangue', tag: 'CHEFE DESTE LUGAR', titulo: B.n, sub: 'Saia do chão vermelho antes do golpe. Quem luta 10 segundos ganha o prêmio.', seg: 7 });
  }
  function some(txt) { const m = cur; cur = null; if (!m || m.dead) return; if (typeof TerrasMvps !== 'undefined') TerrasMvps.limpa(); m.dead = true; mobs = mobs.filter(o => o !== m); scene.remove(m.model.g); m.lab.remove(); if (txt) log(txt, 'sys'); }
  /* a cada quadro, dentro de uma das Terras (terras.js) */
  function passo(MT, dt) {
    const k = DA[MT.L.id]; if (!k || !MT.L.mvp || typeof TerrasMvps === 'undefined') return; const t = agora(), v = ultima(k, t), s = t - nasceEm(v), lut = cur && !cur.dead && cur.vz === v && time - (cur.lastHit || -99) < 30;
    const vivo = s >= 0 && (s < DURA || lut && s < DURA + SOBRA) && !acabou(k, v);
    if (!vivo) { if (cur) some(cur.dead ? '' : `<b>${M[k].n}</b> foi embora. Volta em duas horas e meia.`); const f = nasceEm(v + N) - t; if (f < 40e3 && avisoV !== v + N) { avisoV = v + N; log('O chão daqui começou a tremer.', 'sys'); } return; }
    if (!cur || cur.dead || cur.vz !== v) nasce(k, v, MT); const m = cur, B = M[k]; if (m.vestL !== max(B.lv, P.lv)) veste(m);
    if ((aquiT -= dt) < 0) { aquiT = 1; aqui = 1 + (typeof Net !== 'undefined' && Net.perto ? Net.perto(m.x, m.z, 34) : 0); } luta.passo(dt, 'x', aqui); if (m.fraco > time && time - (m.lastHit || -9) < 1.5) luta.pesa('x', dt * .8);   /* guarda aberta: vale quase o dobro */
    if ((redeT -= dt) < 0) { redeT = .5; luta.abre(k + v); luta.junta(); }
    if (luta.falta.x <= 0) { if (luta.lutou() >= MINIMO) { m.hp = 0; killMob(m); } else { marcaFim(k, v); some(`Outros caçadores derrubaram <b>${B.n}</b>.${luta.lutou() > 0 ? ` O prêmio é de quem lutou pelo menos ${MINIMO} segundos.` : ''}`); } return; }
    m.hp = max(1, m.maxHp * luta.falta.x); const q = luta.falta.x < .25 ? 3 : luta.falta.x < .5 ? 2 : luta.falta.x < .75 ? 1 : 0; if (m.dito === undefined) m.dito = q; if (q > m.dito) { m.dito = q; TerrasMvps.fala(m, B.fala[q - 1]); log(`<b>${B.n}:</b> “${B.fala[q - 1]}”`, 'gold'); }
    { const resta = max(0, Math.ceil(((s < DURA ? DURA : DURA + SOBRA) - s) / MIN)), sp = m.lab && m.lab.querySelector('span'), tx = `${B.n} <small>do seu nível · fica ${resta} min</small>`; if (sp && sp.dataset.t !== tx) { sp.dataset.t = tx; sp.innerHTML = tx; } }
  }
  const marcaFim = (k, v) => { P.tmF = P.tmF || {}; P.tmF[k] = v; };
  const bate = (m, d) => { if (m === cur && !m.dead) luta.bate(m, d); };
  const doFim = L => { const [r, b] = Premios.pot(L); return { cr: 900 * L, frag_carta: 3 + floor(L / 60), frag_cisma: L >= 60 ? 1 + floor(L / 120) : 0, fragmento_dourado: L >= 100 ? 1 : 0, [r]: 4, [b]: 4 }; };
  function onKill(m) {
    if (!m.tmvp) return; const k = m.type, B = M[k]; marcaFim(k, m.vz); P.tmQ = P.tmQ || {}; P.tmQ[k] = (P.tmQ[k] || 0) + 1; TerrasMvps.limpa(true); if (cur === m) cur = null;
    /* quem viu cair avisa (o servidor guarda o primeiro aviso). O nome do lugar não vai junto: cada jogo mostra só para quem já pisou lá */
    if (typeof Net !== 'undefined' && Net.send) Net.send({ t: 'mvpmorte', id: 'fb:' + k, s: floor(Date.now() / 1800000), mvp: true, nome: B.n, lugar: '', x: 0, z: 0 });
    const o = doFim(P.lv); banner(`${B.n.toUpperCase()} CAIU`); log(`De <b>${B.n}</b>: ${Premios.da(o)}.`, 'gold'); Premios.aviso({ img: 'chefes_mvp', tag: 'CHEFE', titulo: `${B.n} caiu!`, seg: 8 }, o); P.fieldKills = (P.fieldKills || 0) + 1;
  }
  /* saiu do lugar: o chefe fica lá (a luta continua guardada em P.tmL) */
  setInterval(() => { if (cur && (typeof Terras === 'undefined' || !Terras.dentro || Terras.dentro.id !== M[cur.type].t)) some(''); }, 700);
  const txtLuta = () => { const f = Math.ceil(MINIMO - luta.lutou()), g = aqui > 1 ? ` · ${aqui} lutando aqui` : ''; return cur && cur.fraco > time ? 'Guarda aberta: bata agora!' : f > 0 ? `Lute mais <b>${f} s</b> para ganhar o prêmio${g}` : `Seu prêmio está garantido${g}`; };
  const brinca = () => cur && !cur.dead && hypot(P.x - cur.x, P.z - cur.z) < 34 ? { nome: M[cur.type].n, img: 'chefes_mvp' } : null;

  // ---------------------------------------------------------------- a agenda de cada um, para a janela dos chefes e para a Agenda
  function agenda() { const t = agora(); return K.map(k => { const v = ultima(k, t), s = t - nasceEm(v), lut = cur && cur.type === k && !cur.dead, vivo = !!(s >= 0 && (s < DURA || lut) && !acabou(k, v)), px = s < 0 ? v : v + N; return { k, B: M[k], conheco: conheco(k), lugar: lugar(k), vivo, fim: vivo ? max(0, nasceEm(v) + DURA - t) : 0, prox: nasceEm(px) - t, hp: lut ? max(1, Math.round(luta.falta.x * 100)) : 0 }; }); }
  const ocasioes = (a, b) => { const R = []; for (let v = vez(a) - 1; v * VEZ < b; v++) { const t0 = nasceEm(v), t1 = t0 + DURA, k = de(v); if (t1 > a && t0 < b && conheco(k)) R.push({ t0, t1, k, B: { name: M[k].n, where: 'em ' + lugar(k) } }); } return R; };
  const irAte = k => { const L = Terras.POR[M[k].t]; IrAtras.livre(M[k].n, () => IrAtras.anda(L.X(L.mvp.u), L.Z(L.mvp.v), M[k].n)); };
  return { M, K, PECA, saque, agora, passo, bate, onKill, agenda, ocasioes, irAte, conheco, lugar, brinca, txtLuta, doFim, luta, some, chama() { if (cur) cur.chamei = time; }, pres: () => ({ tm: P.tmL && P.tmL.s > 0 && cur ? P.tmL : null }), get cur() { return cur; }, _pula(k, seg = 1, val) { if (!/^(localhost|127)/.test(location.hostname)) return 0; if (val !== undefined) { pulo = val; if (P.tmF) delete P.tmF[k]; P.tmL = null; return pulo; } pulo = 0; const t = agora(); let v = vez(t); while (de(v) !== k) v++; pulo = nasceEm(v) + seg * 1000 - t; if (P.tmF) delete P.tmF[k]; P.tmL = null; if (cur) some(''); return pulo; }, VEZ, DURA, N };
})();
