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
    pompom: { sede: .008, hp: .02 }, zunzum: { roubo: .004 }, fungolino: { prende: .025 }, besouro: { critDano: .07 }, serpe: { fase: .025 }, larva: { hp: .04 }, verme: { reduz: .02 }, vermeDentes: { execucao: .10 },
    esfera: { spregen: .004 }, caranguejo: { c_agua: .12, cr: .05 }, sentinela: { c_vazio: .10 }, esferica: { escudo: .05 }, guardiao: { chefe: .06, reduzChefe: .03 }, medusa: { gelo: .03, c_agua: .06 }, raizNegra: { c_planta: .12, r_planta: .06 },
    ecoCinza: { c_espirito: .10, r_espirito: .05 }, tartaruga: { reflexo: .8, reduz: .01 }, larvaCinza: { fogo: .12 }, serpenteOnda: { c_verme: .12, vel: .02 }, sentinelaMuralha: { r_vazio: .07, reduz: .01 }, reiCaranguejo: { reflexo: 1.5, escudo: .06 },
    servoPrimeiro: { furia: .15 }, carrasco: { execucao: .22 }, larvaPernalta: { vel: .035, c_inseto: .08 }, raizOssuda: { c_osso: .13, prende: .015 }, larvaCristal: { recarga: .03 }, larvaAntiga: { cheio: .10 }, memoria: { xp: .04 }, maoPalida: { prende: .035, c_osso: .06 },
    guardiaoBranco: { escudo: .12 }, sussurro: { fase: .035, r_espirito: .05 }, damaSemOlhos: { critDano: .12 }, sombraVale: { noite: .08 }, guardaOssos: { c_humano: .13 }, raizSuspensa: { c_planta: .10, sede: .008 }, primeiroGuardiao: { segura: .20, hp: .04 },
    cristalVivo: { c_pedra: .13, reflexo: .5 }, ecoCidade: { eco: .04 }, sentinelaSubmersa: { c_agua: .10, perfura: .06 }, larvaAbismo: { explode: .5 }, memoriaAfogada: { reescreve: .03 }, sombraFonte: { recarga: .06, spregen: .008 }, lumeErrante: { drop: .04, cr: .06 },
    raizRio: { pocao: .15, regen: .001 }, soldadoMemoria: { grupo: .03, r_humano: .06 }, vermeColosso: { explode: 1.2, hp: .05 }, guardaEspinhos: { espinhos: .25 }, guardiaoBrancoRio: { reduzChefe: .08, escudo: .06 }, kravenox: { cala: .9, baixa: .08 }, devorador1: { roubo: .015, execucao: .15 },
    larvaMae: { hp: .05, explode: .8 }, larvaFogo: { fogo: .30, explode: .6 }, raizPetra: { r_pedra: .10, prende: .05 }, cristalizado: { gelo: .06, reduz: .025 },
    cap_cprisao_elo: { corrente: .35 }, cap_cprisao_prisioneiro: { baixa: .10, fase: .015 }, cap_cprisao_sentinela: { prende: .04, reduz: .015 }, cap_cprisao_sussurro: { c_espirito: .14 }, cap_cprisao_chefe: { vel: .05, eco: .08 },
    cap_cespinhos_estatua: { c_pedra: .10, cheio: .08 }, cap_cespinhos_devoto: { reflexo: 1.0, hp: .03 }, cap_cespinhos_guardatemplo: { r_humano: .08, reduz: .015 }, cap_cespinhos_espinho: { espinhos: .35, critDano: .05 }, cap_cespinhos_chefe: { espinhos: .8, reflexo: 2 },
    cap_cbiblio_livro: { xp: .06, spregen: .004 }, cap_cbiblio_tinta: { recarga: .035, c_inseto: .06 }, cap_cbiblio_pagina: { reescreve: .04 }, cap_cbiblio_corredor: { vel: .03, r_pedra: .08 }, cap_cbiblio_chefe: { reescreve: .09, recarga: .06 },
    cap_cestrada_semrosto: { caos: .18 }, cap_cestrada_espelho: { reflexo: 1.6, fase: .015 }, cap_cestrada_estrela: { estrelas: .35 }, cap_cestrada_vigia: { critDano: .10, perfura: .05 }, cap_cestrada_chefe: { estrelas: .9, critDano: .10 },
    cap_csemnome_porta: { fase: .04, vel: .02 }, cap_csemnome_possib: { caos: .14, reescreve: .025 }, cap_csemnome_ecosem: { eco: .06 }, cap_csemnome_sombrasem: { noite: .06, c_vazio: .10 }, cap_csemnome_chefe: { dano: .07, perfura: .12 }, cap_caos: { caos: .40, eco: .06 },
  };
  const AVULSA = { carta_campeao: { chefe: .05 }, arcana_eclipse: { critDano: .16, noite: .08 }, arcana_olho: { perfura: .14 }, arcana_vazio: { reduz: .05, escudo: .08 }, arcana_maos: { recarga: .06 }, arcana_vento: { vel: .05, fase: .04 }, arcana_pacto: { roubo: .012 }, arcana_estrela: { estrelas: .6 }, arcana_essencia: { hp: .06, regen: .002 } };
  const NIVEL = { 1: 1, 2: 1.4, 3: 1.9, 4: 2.6 }, vezes = (p, k) => Object.fromEntries(Object.entries(p).map(([q, v]) => [q, Math.round(v * k * 1000) / 1000])), PC = new Set(['crit', 'spd']);
  const lista = ['', '_t2', '_t3', '_t4'];
  /* carta sem poder na tabela (bicho novo de outro arquivo): forte contra o povo dela */
  const padrao = t => ({ ['c_' + Poderes.povoDe(t)]: .08 });
  function poe(id, p, k = 1) { const I = ITEMS[id]; if (!I) return; I.poder = vezes(p, k); I.efeito = [I.danoX ? `+${Math.round(I.danoX * 100)}% de todo o dano` : '', Poderes.txt(I.poder)].filter(Boolean).join('. '); }
  for (const id of Object.keys(ITEMS)) {
    const I = ITEMS[id]; if (I.kind !== 'carta' || I.tier || !I.mob || !MOBDEF[I.mob]) continue; const lv = MOBDEF[I.mob].lv || 1, p = PODER[I.mob] || padrao(I.mob), cresce = (q, i) => 1 + lv / (q === 'pow' ? 160 : 350) * [1, .8, .6, .45][i];   /* cresce menos nos níveis altos da carta: nenhuma passa de uma arma do mesmo nível */
    lista.forEach((s, i) => { const J = ITEMS[id + s]; if (!J) return; J.mods = Object.fromEntries(Object.entries(J.mods).map(([q, v]) => [q, PC.has(q) ? v : Math.round(v * cresce(q, i))])); poe(id + s, p, NIVEL[i + 1]); });
  }
  for (const [id, p] of Object.entries(AVULSA)) lista.forEach((s, i) => poe(id + s, p, NIVEL[i + 1]));

  // ---------------- 👑 as cartas de Mestre: [nome, espaço, números, poder, mestre, onde, frase, chance]
  const MESTRES = {
    mestre_sino: ['O Sétimo Sino', 'capacete', { def: 95, hp: 2200, crit: .06 }, { cala: 2.6, chefe: .12 }, 'fd_guardiao_sino', 'baú do Campanário do Vazio', 'Seis sinos avisaram. O sétimo não avisa.', .003],
    mestre_gigante: ['O Coração do Gigante', 'armadura', { def: 190, hp: 5200 }, { hp: .14, reduz: .08, escudo: .18 }, 'fd_gigante', 'baú da Cidade das Cinzas', 'Ainda bate, devagar, no escuro da sua mão.', .003],
    mestre_rei: ['O Trono Vazio', 'colar', { pow: 180, hp: 2200, sp: 900 }, { dano: .14, roubo: .02, perfura: .22 }, 'fd_rei', 'baú do Trono do Rei do Vazio', 'Ninguém senta nele. É por isso que ele reina.', .003],
    mestre_catarei: ['O Rei que Não Descansa', 'luvas', { pow: 130, hp: 2400, crit: .08 }, { segura: .6, sede: .05, c_osso: .3 }, 'cataRei', 'Rei das Catacumbas, no 10º andar', 'Enterraram o rei. Esqueceram de avisar o rei.', .002],
    mestre_silencio: ['Antes da Primeira Palavra', 'arma', { pow: 310, crit: .14 }, { cala: 3, critDano: .30 }, 'kravenox', 'o Primeiro Silêncio, aos sábados', 'Antes de tudo ter nome, já havia isto.', .02],
    mestre_devorador: ['O Céu Devorado', 'capacete', { def: 90, hp: 1900, pow: 95 }, { roubo: .03, explode: 2.6 }, 'devorador1', 'a Noite Vermelha', 'Onde ele mordeu, o céu nunca mais fechou.', .003],
    mestre_verme: ['O que Dorme sob a Areia', 'botas', { def: 110, hp: 3000, spd: .06 }, { multidao: .05, reduz: .07, c_verme: .3 }, 'vermeColosso', 'o Verme Colossal', 'A duna que se mexe não é duna.', .02],
    mestre_asas: ['Seis Asas', 'botas', { def: 80, hp: 1700, spd: .12 }, { vel: .10, fase: .12, eco: .10 }, 'cap_cprisao_chefe', 'chefe do Capítulo I', 'Duas para voar, duas para esconder, duas para lembrar.', .0005],
    mestre_livro: ['O Livro Vazio', 'luvas', { pow: 140, def: 85, hp: 1500 }, { espinhos: 1.8, reflexo: 4 }, 'cap_cespinhos_chefe', 'chefe do Capítulo II', 'Quem abre não lê nada. Quem fecha não esquece.', .0005],
    mestre_tinta: ['A Última Gota de Tinta', 'colar', { pow: 150, sp: 1800, hp: 1500 }, { recarga: .14, reescreve: .20 }, 'cap_cbiblio_chefe', 'chefe do Capítulo III', 'Guarde bem: com ela ainda dá para mudar o fim.', .0005],
    mestre_ultimo: ['O Rei do Último Mundo', 'arma', { pow: 330, crit: .10 }, { estrelas: 2.4, critDano: .22 }, 'cap_cestrada_chefe', 'chefe do Capítulo IV', 'O mundo dele acabou. A coroa, não.', .0005],
    mestre_naoescrito: ['A Página que Ninguém Escreveu', 'anel', { pow: 150, hp: 2400, def: 70 }, { dano: .12, hp: .12, drop: .15 }, 'cap_csemnome_chefe', 'chefe do Capítulo V', 'Em branco. Por enquanto.', .0005],
    mestre_caos: ['Caos, sem Forma', 'anel', { pow: 170, crit: .16 }, { caos: 1.1, eco: .18 }, 'cap_caos', 'Caos, nos Capítulos', 'Ele perguntou que forma você queria. Você não respondeu a tempo.', .004],
  };
  for (const [id, [nome, cslot, mods, poder, mob, onde, frase]] of Object.entries(MESTRES)) ITEMS[id] = { name: `Carta de Mestre: ${nome}`, ic: '🃏', kind: 'carta', mestre: true, cslot, mods, mob, poder, efeito: Poderes.txt(poder), frase, onde, rar: 6, sell: 250000, price: 0 };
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
    I.efeito = [I.danoX ? `+${Math.round(I.danoX * 100)}% de todo o dano` : '', Poderes.txt(poder)].filter(Boolean).join('. '); ITEMS[id] = I; return I;
  }
  try { Object.setPrototypeOf(ITEMS, new Proxy({}, { get(_, k) { return typeof k === 'string' && k.startsWith('cf_') ? cria(k) : undefined; } })); } catch (e) { }

  // ---------------- as cartas encaixadas dão o poder delas
  Poderes.FONTES.push(() => { const o = {}; for (const sl in (P.cards || {})) { const c = P.cards[sl], eq = P.equip && P.equip[sl]; if (!c || !eq || Vida.nivelItem(eq) > P.lv) continue; const I = ITEMS[c]; if (I && I.poder) for (const k in I.poder) o[k] = (o[k] || 0) + I.poder[k]; } return o; });

  // ---------------- a mesa da Zaíra
  const f = n => n.toLocaleString('pt-BR'), frag = () => P.inv.frag_carta || 0, ico = id => typeof Icones !== 'undefined' ? `<span class="cp-i">${Icones.html(id)}</span>` : '', minhas = () => Object.keys(P.inv).filter(id => P.inv[id] > 0 && ITEMS[id] && ITEMS[id].kind === 'carta');
  function mesa(volta) {
    dialog('Cartomante Zaíra', `“Duas almas no mesmo papel brigam. Se eu acertar a dobra, elas dançam.”<br><br><b>Três cartas iguais</b> viram uma do nível seguinte. <b>Duas cartas diferentes</b> viram uma só: ela encaixa no espaço da primeira e fica com os números e os poderes das duas, a <b>80%</b>.<br><small>As cartas usadas somem. Carta de Mestre não se funde. Você tem ${icoTxt('frag_carta')} <b>${f(frag())}</b> Fragmentos Arcanos.</small>`, [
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
    if (!a) return dialog('Cartomante Zaíra', L.length > 1 ? 'Qual é a <b>primeira</b>? A carta nova encaixa no espaço dela.' : 'Para fundir, traga pelo menos duas cartas diferentes.', [...L.slice(0, 30).map(id => ({ label: ITEMS[id].name, html: linha(id, `<span class="cp-v">encaixa em ${ITEMS[id].cslot}</span>`), fn: () => { duas(volta, id); return true; } })), { label: '← Voltar', fn: () => { mesa(volta); return true; } }]);
    dialog('Cartomante Zaíra', `Primeira: <b>${ITEMS[a].name}</b>. E a <b>segunda</b>?`, [...L.slice(0, 30).map(id => { const n = PEDE[Math.max(nivel(a), nivel(id))]; return { label: ITEMS[id].name, html: linha(id, `<span class="cp-v">${custo(n)}</span>`), fn: () => { confirma(volta, a, id, n); return true; } }; }), { label: '← Trocar a primeira', fn: () => { duas(volta); return true; } }]);
  }
  function confirma(volta, a, b, n) {
    const id = `cf_${a}__${b}`, I = ITEMS[id]; if (!I) return duas(volta);
    dialog('Cartomante Zaíra', `<div class="cp-h">${ico(id)}<span class="cp-t"><b>${I.name}</b><small>Encaixa em ${I.cslot} · ${Vida.modTxt(I.mods)}</small></span></div><br>✨ ${I.efeito}<br><br><small><b>${ITEMS[a].name}</b> e <b>${ITEMS[b].name}</b> somem para sempre, e ${f(n)} Fragmentos Arcanos também. Não dá para desfazer.</small>`, [
      { label: `Fundir agora (${f(n)} fragmentos)`, fn: () => { if (frag() < n) { Audio8.sfx('miss'); log(`🃏 Faltam <b>${f(n - frag())} Fragmentos Arcanos</b>.`, 'bad'); duas(volta, a); return true; } if (!(P.inv[a] > 0) || !(P.inv[b] > 0)) { duas(volta); return true; } P.inv.frag_carta -= n; P.inv[a]--; P.inv[b]--; P.inv[id] = (P.inv[id] || 0) + 1; festa(id); mesa(volta); return true; } }, { label: '← Escolher outra', fn: () => { duas(volta, a); return true; } }]);
  }
  function festa(id) { Audio8.sfx('raro'); banner('FUSÃO'); log(`⚗️ Nasceu <b>${ITEMS[id].name}</b>. ${ITEMS[id].efeito}`, 'gold'); if (typeof burst === 'function') burst(new THREE.Vector3(P.x, P.y + 1.4, P.z), 0xc89aff, 46, 5, 1.1); try { save(); } catch (e) { } }

  const css = document.createElement('style'); css.textContent = `.cp-h { display: flex; align-items: center; gap: 10px; width: 100%; text-align: left; } .cp-i { flex: none; width: 40px; height: 58px; display: flex; align-items: center; justify-content: center; } .cp-i .ico-carta { height: 58px !important; max-height: none !important; } .cp-t { flex: 1; min-width: 0; line-height: 1.25; } .cp-t small { display: block; opacity: .88; } .cp-t em { font-style: normal; color: #f2c86a; } .cp-l { display: block; text-align: left; } .cp-l small { display: block; opacity: .8; }
    .cp-v { display: block; margin-top: 3px; font-size: .88em; color: #d9c8ff; } .cp-c { display: inline-flex; align-items: center; gap: 3px; margin-left: 6px; color: #bff0c8; } .cp-c.nao { color: #ffb0a0; } .cp-c img { width: 17px !important; height: 17px !important; }
    /* moldura da carta de Mestre: a de ouro com luz de arco-íris passando */
    .ico-carta.c-mestre { padding: 19% 14.4% 35%; } .ico-carta.c-mestre::before { background-image: url(${G0}arte/ui/carta_ouro.webp); filter: saturate(.35) brightness(1.35) drop-shadow(0 0 4px rgba(255,240,190,.8)); }
    .ico-carta.c-mestre::after { content: ''; position: absolute; inset: 3% 5%; z-index: 4; pointer-events: none; border-radius: 6%; mix-blend-mode: color-dodge; opacity: .55; background: linear-gradient(115deg, transparent 18%, rgba(255,90,140,.55) 32%, rgba(255,210,90,.6) 42%, rgba(110,255,170,.5) 52%, rgba(90,170,255,.6) 62%, rgba(200,110,255,.55) 72%, transparent 86%); background-size: 260% 100%; background-position: 40% 0; }
    .carta-g .ico-carta.c-mestre::after { animation: cpholo 4.5s ease-in-out infinite alternate; } @keyframes cpholo { from { background-position: 100% 0; } to { background-position: 0 0; } } .ico-carta.c-fusao::before { background-image: url(${G0}arte/ui/carta_arcana.webp); filter: hue-rotate(-60deg) saturate(1.25); } .ico-carta.c-fusao { padding: 19% 13.9% 34%; } .ico-carta .icc-2 { position: absolute; inset: 0; clip-path: polygon(100% 0, 100% 100%, 0 100%); } .ico-carta .icc-2 img { width: 100%; height: 100%; object-fit: cover; }`;
  document.head.appendChild(css);
  return { PODER, MESTRES, tenta, ganhou, mesa, cria };
})();
