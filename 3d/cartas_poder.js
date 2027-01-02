// =====================================================================
//  🃏 AS CARTAS REFEITAS (25/12, o Rone: "acho que deveria rever as cartas e fazer elas com bônus melhores e mais distintos e colocar
//  cartas supremas dos mestres novos, mas que são quase impossíveis de ganhar; hoje as cartas em si são pouco bônus").
//   1. Toda carta de monstro ganhou um PODER que tem a ver com o bicho (motor: poderes.js), além do número. Várias são fortes contra um
//      povo (larvas, espíritos, guerreiros...): vale a pena trocar de carta conforme o lugar. Cada nível (Forte, Invocada, Suprema) aumenta o poder.
//   2. O número da carta cresce com o nível do bicho (a do nível 200 dava +38 de dano para quem já tem milhares).
//   3. CARTAS DE MESTRE: treze, uma por mestre novo, sem níveis e quase impossíveis. Quem tira uma aparece para o jogo inteiro.
//   4. FUSÃO, na Cartomante Zaíra: três iguais viram uma do nível seguinte; duas diferentes viram uma só, com os dois poderes.
//  Nada do que alguém já tinha perdeu número. Poderes, cartas de mestre e frases: criados para o jogo, não estão no livro.
// =====================================================================
'use strict';
const CartasPoder = (() => {
  if (typeof Vida === 'undefined' || typeof Poderes === 'undefined') return null;
  const G0 = window.GAME_BASE || '';
  // ---------------- o poder de cada carta no nível Simples
  const PODER = {
    pompom: { sede: .008, hp: .02 }, zunzum: { roubo: .004 }, fungolino: { prende: .025 }, besouro: { critDano: .07 }, serpe: { fase: .025 }, larva: { hp: .04 }, verme: { reduz: .03 }, vermeDentes: { execucao: .10 },
    esfera: { spregen: .004 }, caranguejo: { c_agua: .12, cr: .05 }, sentinela: { c_vazio: .10 }, esferica: { escudo: .05 }, guardiao: { chefe: .06, reduzChefe: .03 }, medusa: { gelo: .04, c_agua: .08 }, raizNegra: { c_planta: .12, r_planta: .06 },
    ecoCinza: { c_espirito: .10, r_espirito: .05 }, tartaruga: { reflexo: .8, reduz: .01 }, larvaCinza: { fogo: .12 }, serpenteOnda: { c_verme: .12, vel: .02 }, sentinelaMuralha: { r_vazio: .07, reduz: .025 }, reiCaranguejo: { reflexo: 1.5, escudo: .06 },
    servoPrimeiro: { furia: .15 }, carrasco: { execucao: .22 }, larvaPernalta: { vel: .035, c_inseto: .08 }, raizOssuda: { c_osso: .13, prende: .015 }, larvaCristal: { recarga: .045 }, larvaAntiga: { cheio: .15 }, memoria: { xp: .04 }, maoPalida: { prende: .035, c_osso: .11 },
    guardiaoBranco: { escudo: .12 }, sussurro: { fase: .04, r_espirito: .08 }, damaSemOlhos: { critDano: .12 }, sombraVale: { noite: .12 }, guardaOssos: { c_humano: .13 }, raizSuspensa: { c_planta: .10, sede: .008 }, primeiroGuardiao: { segura: .20, hp: .04 },
    cristalVivo: { c_pedra: .13, reflexo: .5 }, ecoCidade: { eco: .04 }, sentinelaSubmersa: { c_agua: .10, perfura: .06 }, larvaAbismo: { explode: .8 }, memoriaAfogada: { reescreve: .06 }, sombraFonte: { recarga: .08, spregen: .008 }, lumeErrante: { drop: .04, cr: .06 },
    raizRio: { pocao: .15, regen: .003 }, soldadoMemoria: { grupo: .05, r_humano: .08 }, vermeColosso: { explode: 1.2, hp: .05 }, guardaEspinhos: { espinhos: .25 }, guardiaoBrancoRio: { reduzChefe: .08, escudo: .06 }, kravenox: { cala: .9, baixa: .08 }, devorador1: { roubo: .015, execucao: .15 },
    larvaMae: { hp: .05, explode: .8 }, larvaFogo: { fogo: .30, explode: .6 }, raizPetra: { r_pedra: .10, prende: .05 }, cristalizado: { gelo: .06, reduz: .025 },
    cap_cprisao_elo: { corrente: .35 }, cap_cprisao_prisioneiro: { baixa: .18, fase: .03 }, cap_cprisao_sentinela: { prende: .04, reduz: .03 }, cap_cprisao_sussurro: { c_espirito: .14 }, cap_cprisao_chefe: { vel: .05, eco: .08 },
    cap_cespinhos_estatua: { c_pedra: .10, cheio: .08 }, cap_cespinhos_devoto: { reflexo: 1.0, hp: .03 }, cap_cespinhos_guardatemplo: { r_humano: .08, reduz: .015 }, cap_cespinhos_espinho: { espinhos: .35, critDano: .05 }, cap_cespinhos_chefe: { espinhos: .8, reflexo: 2 },
    cap_cbiblio_livro: { xp: .06, spregen: .004, r_espirito: .06 }, cap_cbiblio_tinta: { recarga: .035, c_inseto: .06 }, cap_cbiblio_pagina: { reescreve: .07 }, cap_cbiblio_corredor: { vel: .03, r_pedra: .10, reduz: .015 }, cap_cbiblio_chefe: { reescreve: .09, recarga: .06 },
    cap_cestrada_semrosto: { caos: .18 }, cap_cestrada_espelho: { reflexo: 1.6, fase: .015 }, cap_cestrada_estrela: { estrelas: .35 }, cap_cestrada_vigia: { critDano: .10, perfura: .05 }, cap_cestrada_chefe: { estrelas: .9, critDano: .10 },
    cap_csemnome_porta: { fase: .04, vel: .02 }, cap_csemnome_possib: { caos: .14, reescreve: .025 }, cap_csemnome_ecosem: { eco: .06 }, cap_csemnome_sombrasem: { noite: .06, c_vazio: .10 }, cap_csemnome_chefe: { dano: .07, perfura: .12 }, cap_caos: { caos: .40, eco: .06 },
  };
  /* 26/12 (o Rone: "equips e cartas têm que ser bem revisadas para equilibrar"): medidas uma a uma no simulador. Estas quase não mudavam
     nada, mesmo na versão Suprema: ganharam um número a mais (o do nível Simples; Forte 1,45x, Invocada 1,95x, Suprema 2,6x) */
  const MAIS = {
    fungolino: { pow: 4 }, esfera: { pow: 5 }, medusa: { pow: 5 }, serpe: { def: 5, hp: 60 }, verme: { hp: 90 }, larvaCristal: { pow: 16 }, larvaAntiga: { pow: 18 }, maoPalida: { pow: 16 }, sussurro: { hp: 340 }, sombraVale: { pow: 16 },
    larvaAbismo: { pow: 22 }, memoriaAfogada: { pow: 24 }, sombraFonte: { pow: 46 }, raizRio: { hp: 620 }, soldadoMemoria: { hp: 640 }, kravenox: { pow: 45 },
    cap_cprisao_prisioneiro: { hp: 1500 }, cap_cprisao_sentinela: { def: 48, hp: 900 }, cap_cprisao_chefe: { pow: 95 }, cap_cbiblio_pagina: { pow: 100 }, cap_cbiblio_corredor: { def: 55, hp: 1300 }, cap_cbiblio_livro: { hp: 1700 },
    cap_cbiblio_tinta: { pow: 95 }, cap_cestrada_chefe: { pow: 120 }, cap_cespinhos_espinho: { pow: 85 },
  }, MAIS_AV = { arcana_vento: { def: 30, hp: 900 }, arcana_estrela: { pow: 34 }, arcana_olho: { hp: 500, pow: 30 }, arcana_maos: { pow: 24 } };
  const AVULSA = { carta_campeao: { chefe: .05 }, arcana_eclipse: { critDano: .16, noite: .08 }, arcana_olho: { perfura: .14 }, arcana_vazio: { reduz: .05, escudo: .08 }, arcana_maos: { recarga: .10 }, arcana_vento: { vel: .05, fase: .08 }, arcana_pacto: { roubo: .012 }, arcana_estrela: { estrelas: .6 }, arcana_essencia: { hp: .06, regen: .002 } };
  const NIVEL = { 1: 1, 2: 1.4, 3: 1.9, 4: 2.6 }, vezes = (p, k) => Object.fromEntries(Object.entries(p).map(([q, v]) => [q, Math.round(v * k * 1000) / 1000])), PC = new Set(['crit', 'spd']);
  /* 26/12 (o Rone: "eu sou mago, pra que eu quero crítico? é só tinha carta de crítico"): a carta muda conforme quem usa. Na mão de um mago, o crítico
     dela vira dano das magias (80% do número) e o dano do golpe crítico também (48%). Conta: com 45 a 75% de crítico, o crítico rende de .57 a .79 por ponto e o dano crítico .33 a .47,
     então a troca nunca tira nada; e multiplica à parte (não se dilui na soma dos outros poderes) */
  const mago = () => { try { return !!CLS().magic; } catch (e) { return false; } };
  const modsDe = I => { if (!mago() || !I.mods || !I.mods.crit) return I.mods; const { crit, ...o } = I.mods; return o; };
  const poderDe = I => { const c = mago() ? (I.mods && I.mods.crit || 0) : 0, d = mago() ? (I.poder && I.poder.critDano || 0) : 0; if (!c && !d) return I.poder; const { critDano, ...o } = I.poder || {}; return { magia: Math.round((c * .8 + d * .48) * 1000) / 1000, ...o }; };
  const lista = ['', '_t2', '_t3', '_t4'];
  /* carta sem poder na tabela (bicho novo de outro arquivo): forte contra o povo dela */
  const padrao = t => ({ ['c_' + Poderes.povoDe(t)]: .08 });
  /* o texto é feito na hora de mostrar: os poderes que crescem com o nível aparecem com o número de agora */
  const vivo = I => Object.defineProperty(I, 'efeito', { enumerable: true, configurable: true, get: () => [I.danoX ? `+${Math.round(I.danoX * 100)}% de todo o dano` : '', Poderes.txt(poderDe(I))].filter(q => q && q !== '.').join('. ') });
  function poe(id, p, k = 1) { const I = ITEMS[id]; if (!I) return; I.poder = vezes(p, k); vivo(I); }
  for (const id of Object.keys(ITEMS)) {
    const I = ITEMS[id]; if (I.kind !== 'carta' || I.tier || !I.mob || !MOBDEF[I.mob]) continue; const lv = MOBDEF[I.mob].lv || 1, p = PODER[I.mob] || padrao(I.mob), cresce = (q, i) => 1 + lv / (q === 'pow' ? 160 : 350) * [1, .8, .6, .45][i];   /* cresce menos nos níveis altos da carta: nenhuma passa de uma arma do mesmo nível */
    lista.forEach((s, i) => { const J = ITEMS[id + s]; if (!J) return; J.mods = Object.fromEntries(Object.entries(J.mods).map(([q, v]) => [q, PC.has(q) ? v : Math.round(v * cresce(q, i))])); poe(id + s, p, NIVEL[i + 1]); for (const [q, v] of Object.entries(MAIS[I.mob] || {})) J.mods[q] = (J.mods[q] || 0) + Math.round(v * [1, 1.45, 1.95, 2.6][i]); });
  }
  for (const [id, o] of Object.entries(MAIS_AV)) if (ITEMS[id]) { ITEMS[id].mods = { ...ITEMS[id].mods }; for (const q in o) ITEMS[id].mods[q] = (ITEMS[id].mods[q] || 0) + o[q]; }
  for (const [id, p] of Object.entries(AVULSA)) lista.forEach((s, i) => poe(id + s, p, NIVEL[i + 1]));

  // ---------------- 👑 as cartas de Mestre: [nome, espaço, números, poder, mestre, onde, frase, chance]
  const MESTRES = {
    mestre_sino: ['O Sétimo Sino', 'capacete', { def: 95, hp: 4200, crit: .06, pow: 150 }, { cala: 2.6, chefe: .25, dano: .08 }, 'fd_guardiao_sino', 'baú do Campanário do Vazio', 'Seis sinos avisaram. O sétimo não avisa.', .003],
    mestre_gigante: ['O Coração do Gigante', 'armadura', { def: 190, hp: 5200 }, { hp: .18, reduz: .12, escudo: .25, chefe: .08 }, 'fd_gigante', 'baú da Cidade das Cinzas', 'Ainda bate, devagar, no escuro da sua mão.', .003],
    mestre_rei: ['O Trono Vazio', 'colar', { pow: 180, hp: 2200, sp: 900 }, { dano: .22, roubo: .02, perfura: .22 }, 'fd_rei', 'baú do Trono do Rei do Vazio', 'Ninguém senta nele. É por isso que ele reina.', .003],
    mestre_catarei: ['O Rei que Não Descansa', 'luvas', { pow: 130, hp: 2400, crit: .08 }, { segura: .6, sede: .05, c_osso: .3, dano: .12 }, 'cataRei', 'Rei das Catacumbas, no 10º andar', 'Enterraram o rei. Esqueceram de avisar o rei.', .002],
    mestre_silencio: ['Antes da Primeira Palavra', 'arma', { pow: 310, crit: .14 }, { cala: 3, critDano: .30 }, 'kravenox', 'o Primeiro Silêncio, aos sábados', 'Antes de tudo ter nome, já havia isto.', .02],
    mestre_devorador: ['O Céu Devorado', 'capacete', { def: 90, hp: 3200, pow: 210 }, { roubo: .03, explode: 2.6, dano: .12, execucao: .30 }, 'devorador1', 'a Noite Vermelha', 'Onde ele mordeu, o céu nunca mais fechou.', .003],
    mestre_verme: ['O que Dorme sob a Areia', 'botas', { def: 110, hp: 3000, spd: .06 }, { multidao: .08, reduz: .10, c_verme: .3, dano: .06 }, 'vermeColosso', 'o Verme Colossal', 'A duna que se mexe não é duna.', .02],
    mestre_asas: ['Seis Asas', 'botas', { def: 80, hp: 3200, spd: .12, pow: 120 }, { vel: .10, fase: .12, eco: .20, dano: .08 }, 'cap_cprisao_chefe', 'chefe do Capítulo I', 'Duas para voar, duas para esconder, duas para lembrar.', .0005],
    mestre_livro: ['O Livro Vazio', 'luvas', { pow: 160, def: 85, hp: 3000 }, { espinhos: 1.8, reflexo: 4, critDano: .35, dano: .04 }, 'cap_cespinhos_chefe', 'chefe do Capítulo II', 'Quem abre não lê nada. Quem fecha não esquece.', .0005],
    mestre_tinta: ['A Última Gota de Tinta', 'colar', { pow: 150, sp: 1800, hp: 1500 }, { recarga: .14, reescreve: .20, dano: .20 }, 'cap_cbiblio_chefe', 'chefe do Capítulo III', 'Guarde bem: com ela ainda dá para mudar o fim.', .0005],
    mestre_ultimo: ['O Rei do Último Mundo', 'arma', { pow: 330, crit: .10 }, { estrelas: 2.4, critDano: .32 }, 'cap_cestrada_chefe', 'chefe do Capítulo IV', 'O mundo dele acabou. A coroa, não.', .0005],
    mestre_naoescrito: ['A Página que Ninguém Escreveu', 'anel', { pow: 150, hp: 2400, def: 70 }, { dano: .20, hp: .15, drop: .15 }, 'cap_csemnome_chefe', 'chefe do Capítulo V', 'Em branco. Por enquanto.', .0005],
    mestre_caos: ['Caos, sem Forma', 'anel', { pow: 170, crit: .16 }, { caos: 1.1, eco: .18 }, 'cap_caos', 'Caos, nos Capítulos', 'Ele perguntou que forma você queria. Você não respondeu a tempo.', .004],
  };
  for (const [id, [nome, cslot, mods, poder, mob, onde, frase]] of Object.entries(MESTRES)) ITEMS[id] = { name: `Carta de Mestre: ${nome}`, ic: '🃏', kind: 'carta', mestre: true, cslot, mods, mob, poder, frase, onde, rar: 6, sell: 250000, price: 0 }, vivo(ITEMS[id]);
  const chanceM = id => MESTRES[id][7], RECADO = id => `“${ITEMS[id].frase}”`;
  /* quem tira uma de mestre aparece para todo mundo */
  function ganhou(id) { const I = ITEMS[id]; if (!I) return; banner('CARTA DE MESTRE'); Audio8.sfx('raro'); setTimeout(() => Audio8.sfx('level'), 700); log(`👑 <b style="color:#ffe9a0">${I.name}</b>! <i>${RECADO(id)}</i><br>${I.efeito}`, 'gold'); if (typeof Anuncio !== 'undefined') Anuncio.global({ ic: '🃏', cor: 'ouro', tag: 'CARTA DE MESTRE', titulo: `${P.name} tirou ${I.name.replace('Carta de Mestre: ', '')}!`, sub: `${I.onde}. É das cartas mais raras do Reino.` }); if (typeof VFX !== 'undefined') VFX.pillar(P.x, P.z, 1.6, 12, 0xffe9a0, 1.6, true, .9); try { save(); } catch (e) { } }
  function tenta(id, k = 1) { if (!ITEMS[id] || Math.random() >= chanceM(id) * k) return false; P.inv[id] = (P.inv[id] || 0) + 1; ganhou(id); return true; }
  for (const [id, L] of Object.entries(MESTRES)) if (/^cap_/.test(L[4]) && MOBDEF[L[4]] && MOBDEF[L[4]].drops) MOBDEF[L[4]].drops.push([id, L[7]]);

  // ---------------- ⚗️ Fusão: a carta fundida nasce quando alguém olha para ela (o nome dela já diz de quais duas veio), então vale em troca, baú e loja
  const PEDE = { 1: 40, 2: 120, 3: 350, 4: 900 }, base = id => id.replace(/_t\d$/, ''), nivel = id => (ITEMS[id] && ITEMS[id].tier) || 1, comum = id => { const I = ITEMS[id]; return !!I && I.kind === 'carta' && !I.mestre && !I.fusao; };
  const TETO = .8; function cria(id) {
    const m = /^cf_(.+)__(.+)$/.exec(id); if (!m) return undefined; const A = Object.prototype.hasOwnProperty.call(ITEMS, m[1]) && ITEMS[m[1]], B = Object.prototype.hasOwnProperty.call(ITEMS, m[2]) && ITEMS[m[2]]; if (!A || !B || !comum(m[1]) || !comum(m[2])) return undefined;
    const junta = (a, b) => { const o = {}; for (const q of [a || {}, b || {}]) for (const k in q) o[k] = Math.round(((o[k] || 0) + q[k] * TETO) * 1000) / 1000; for (const k in o) if (['pow', 'def', 'hp', 'sp'].includes(k)) o[k] = Math.round(o[k]); return o; }, poder = junta(A.poder, B.poder), curto = I => I.name.replace(/^Carta (Arcana: |d[aoe]s? )/, '');
    const I = { name: `Fusão: ${curto(A)} e ${curto(B)}`, ic: '🃏', kind: 'carta', fusao: [m[1], m[2]], cslot: A.cslot, mods: junta(A.mods, B.mods), poder, danoX: Math.round(((A.danoX || 0) + (B.danoX || 0)) * TETO * 100) / 100 || undefined, mob: A.mob, arte: A.arte, tier: Math.min(nivel(m[1]), nivel(m[2])), rar: 5, sell: (A.sell || 0) + (B.sell || 0), price: 0 };
    vivo(I); ITEMS[id] = I; return I;
  }
  try { const antes = Object.getPrototypeOf(ITEMS); /* 31/12: a lista já responde pelas peças numeradas (pecas.js); aqui entra a fusão, sem tirar aquilo */ Object.setPrototypeOf(ITEMS, new Proxy({}, { get(_, k) { return typeof k !== 'string' ? undefined : k.startsWith('cf_') ? cria(k) : k.includes('__p') ? antes[k] : undefined; } })); } catch (e) { }

  // ---------------- as cartas encaixadas dão o poder delas
  Poderes.FONTES.push(() => { const o = {}; for (const sl in (P.cards || {})) { const c = P.cards[sl], eq = P.equip && P.equip[sl]; if (!c || !eq || Vida.nivelItem(eq) > P.lv) continue; const I = ITEMS[c], p = I && poderDe(I); if (p) for (const k in p) o[k] = (o[k] || 0) + p[k]; } return o; });

  // ---------------- a mesa da Zaíra
  const f = n => n.toLocaleString('pt-BR'), frag = () => P.inv.frag_carta || 0, ico = id => typeof Icones !== 'undefined' ? `<span class="cp-i">${Icones.html(id)}</span>` : '', minhas = () => Object.keys(P.inv).filter(id => P.inv[id] > 0 && ITEMS[id] && ITEMS[id].kind === 'carta');
  function mesa(volta) {
    dialog('Cartomante Zaíra', `${(typeof VozNpc !== 'undefined' && VozNpc.abre('zaira', 'mesa1')) || '“Duas almas no mesmo papel brigam. Se eu acertar a dobra, elas dançam.”<br><br>'}<b>Três cartas iguais</b> viram uma do nível seguinte. <b>Duas cartas diferentes</b> viram uma só: ela encaixa no espaço da primeira e fica com os números e os poderes das duas, a <b>80%</b>.<br><small>As cartas usadas somem. Carta de Mestre não se funde. Você tem ${icoTxt('frag_carta')} <b>${f(frag())}</b> Fragmentos Arcanos.</small>`, [
      { label: 'Juntar três iguais', html: `<span class="cp-l"><b>Três iguais</b><small>Simples → Forte → Invocada → Suprema</small></span>`, fn: () => { tres(volta); return true; } },
      { label: 'Fundir duas diferentes', html: `<span class="cp-l"><b>Fundir duas</b><small>uma carta com dois poderes</small></span>`, fn: () => { duas(volta); return true; } },
      { label: '← Voltar', fn: () => { volta(); return true; } }]);
  }
  function linha(id, extra = '') { const I = ITEMS[id]; return `<span class="cp-h">${ico(id)}<span class="cp-t"><b>${I.name}</b>${P.inv[id] > 1 ? ` <em>x${P.inv[id]}</em>` : ''}<small>${I.efeito || ''}</small>${extra}</span></span>`; }
  const custo = n => `<span class="cp-c${frag() >= n ? '' : ' nao'}">${icoTxt('frag_carta')} ${f(n)}</span>`;
  function tres(volta) {
    const L = minhas().filter(id => comum(id) && nivel(id) < 4 && P.inv[id] >= 3 && ITEMS[base(id) + '_t' + (nivel(id) + 1)]);
    dialog('Cartomante Zaíra', L.length ? 'Escolha a carta. Três dela viram uma do nível de cima.' : 'Você ainda não tem três cartas iguais do mesmo nível. Guarde as repetidas: é para isso que elas servem.', [...L.slice(0, 20).map(id => { const n = PEDE[nivel(id)], vira = base(id) + '_t' + (nivel(id) + 1); return { label: ITEMS[id].name, html: linha(id, `<span class="cp-v">vira <b>${ITEMS[vira].name}</b> ${custo(n)}</span>`), fn: () => { if (frag() < n) { Audio8.sfx('miss'); log(`🃏 Faltam <b>${f(n - frag())} Fragmentos Arcanos</b>.`, 'bad'); } else { P.inv.frag_carta -= n; P.inv[id] -= 3; P.inv[vira] = (P.inv[vira] || 0) + 1; festa(vira); } tres(volta); return true; } }; }), { label: '← Voltar', fn: () => { mesa(volta); return true; } }]);
  }
  function duas(volta, a) {
    const L = minhas().filter(comum).filter(id => !a || base(id) !== base(a)).sort((x, y) => nivel(y) - nivel(x));
    if (!a) return dialog('Cartomante Zaíra', L.length > 1 ? 'Qual é a <b>primeira</b>? A carta nova encaixa no espaço dela.' : 'Para fundir, traga pelo menos duas cartas diferentes.', [...L.slice(0, 30).map(id => ({ label: ITEMS[id].name, html: linha(id, `<span class="cp-v">vai em ${Vida.chipLugar(ITEMS[id])}</span>`), fn: () => { duas(volta, id); return true; } })), { label: '← Voltar', fn: () => { mesa(volta); return true; } }]);
    dialog('Cartomante Zaíra', `Primeira: <b>${ITEMS[a].name}</b>. E a <b>segunda</b>?`, [...L.slice(0, 30).map(id => { const n = PEDE[Math.max(nivel(a), nivel(id))]; return { label: ITEMS[id].name, html: linha(id, `<span class="cp-v">${custo(n)}</span>`), fn: () => { confirma(volta, a, id, n); return true; } }; }), { label: '← Trocar a primeira', fn: () => { duas(volta); return true; } }]);
  }
  function confirma(volta, a, b, n) {
    const id = `cf_${a}__${b}`, I = ITEMS[id]; if (!I) return duas(volta);
    dialog('Cartomante Zaíra', `<div class="cp-h">${ico(id)}<span class="cp-t"><b>${I.name}</b><small>Vai em ${Vida.chipLugar(I)} ${Vida.cTxt(I)}</small></span></div><br>✨ ${I.efeito}<br><br><small><b>${ITEMS[a].name}</b> e <b>${ITEMS[b].name}</b> somem para sempre, e ${f(n)} Fragmentos Arcanos também. Não dá para desfazer.</small>`, [
      { label: `Fundir agora (${f(n)} fragmentos)`, fn: () => { if (frag() < n) { Audio8.sfx('miss'); log(`🃏 Faltam <b>${f(n - frag())} Fragmentos Arcanos</b>.`, 'bad'); duas(volta, a); return true; } if (!(P.inv[a] > 0) || !(P.inv[b] > 0)) { duas(volta); return true; } P.inv.frag_carta -= n; P.inv[a]--; P.inv[b]--; P.inv[id] = (P.inv[id] || 0) + 1; festa(id); mesa(volta); if (typeof VozNpc !== 'undefined') setTimeout(() => VozNpc.diz('zaira', 'fusao1', { folga: 60 }), 500); return true; } }, { label: '← Escolher outra', fn: () => { duas(volta, a); return true; } }]);
  }
  function festa(id) { Audio8.sfx('raro'); banner('FUSÃO'); log(`⚗️ Nasceu <b>${ITEMS[id].name}</b>. ${ITEMS[id].efeito}`, 'gold'); if (typeof burst === 'function') burst(new THREE.Vector3(P.x, P.y + 1.4, P.z), 0xc89aff, 46, 5, 1.1); try { save(); } catch (e) { } }

  const css = document.createElement('style'); css.textContent = `.cp-h { display: flex; align-items: center; gap: 10px; width: 100%; text-align: left; } .cp-i { flex: none; width: 40px; height: 58px; display: flex; align-items: center; justify-content: center; } .cp-i .ico-carta { height: 58px !important; max-height: none !important; } .cp-t { flex: 1; min-width: 0; line-height: 1.25; } .cp-t small { display: block; opacity: .88; } .cp-t em { font-style: normal; color: #f2c86a; } .cp-l { display: block; text-align: left; } .cp-l small { display: block; opacity: .8; }
    .cp-v { display: block; margin-top: 3px; font-size: .88em; color: #d9c8ff; } .cp-c { display: inline-flex; align-items: center; gap: 3px; margin-left: 6px; color: #bff0c8; } .cp-c.nao { color: #ffb0a0; } .cp-c img { width: 17px !important; height: 17px !important; }
    /* moldura da carta de Mestre: a de ouro com luz de arco-íris passando */
    .ico-carta.c-mestre { padding: 19% 14.4% 35%; } .ico-carta.c-mestre::before { background-image: url(${G0}arte/ui/carta_ouro.webp); filter: saturate(.35) brightness(1.35) drop-shadow(0 0 4px rgba(255,240,190,.8)); }
    .ico-carta.c-mestre::after { content: ''; position: absolute; inset: 3% 5%; z-index: 4; pointer-events: none; border-radius: 6%; mix-blend-mode: color-dodge; opacity: .55; background: linear-gradient(115deg, transparent 18%, rgba(255,90,140,.55) 32%, rgba(255,210,90,.6) 42%, rgba(110,255,170,.5) 52%, rgba(90,170,255,.6) 62%, rgba(200,110,255,.55) 72%, transparent 86%); background-size: 260% 100%; background-position: 40% 0; }
    .carta-g .ico-carta.c-mestre::after { animation: cpholo 4.5s ease-in-out infinite alternate; } @keyframes cpholo { from { background-position: 100% 0; } to { background-position: 0 0; } } .ico-carta.c-fusao::before { background-image: url(${G0}arte/ui/carta_arcana.webp); filter: hue-rotate(-60deg) saturate(1.25); } .ico-carta.c-fusao { padding: 19% 13.9% 34%; } .ico-carta .icc-2 { position: absolute; inset: 0; clip-path: polygon(100% 0, 100% 100%, 0 100%); } .ico-carta .icc-2 img { width: 100%; height: 100%; object-fit: cover; }`;
  document.head.appendChild(css);
  return { vivo, modsDe, poderDe, PODER, MESTRES, tenta, ganhou, mesa, cria };
})();
