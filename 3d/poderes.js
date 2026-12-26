// =====================================================================
//  ⚡ PODERES: o motor dos efeitos especiais de equipamento (25/12, o Rone: "acho que cada catacumba,
//  evento, Boss tem que ter coisas melhores ou pelo menos distintas").
//
//  Antes, peça só somava número (dano, defesa, vida). Agora relíquias (reliquias.js), conjuntos
//  (arsenal.js) e cartas fundidas podem dar PODERES: queimar, repetir o golpe, segurar a morte...
//  Cada um é uma chave com um valor; quem dá poder se registra em FONTES e aqui tudo se soma.
//  Só vale contra monstro: no PvP continua habilidade contra habilidade.
//  Os poderes foram criados para o jogo, não estão no livro.
// =====================================================================
'use strict';
const Poderes = (() => {
  const pc = v => (Math.round(v * 1000) / 10).toLocaleString('pt-BR') + '%', seg = n => n + ' s';
  const PERFURA = .35;   /* 26/12: a defesa do monstro é pequena perto do golpe, e ignorar a defesa sozinho não mudava nada */
  /* 26/12: estes efeitos valiam uma parte fixa do ataque, e as habilidades ficam muito mais fortes com o nível: no 200 a queimadura e as
     estrelas somavam 1%. Agora crescem com o nível de quem usa (medido com o simulador: cada um volta a pesar o que pesa cedo) */
  const nv = () => (typeof P !== 'undefined' && P.lv) || 1, CRESCE = { fogo: () => 1 + nv() / 100, estrelas: () => 1 + nv() / 100, espinhos: () => 1 + nv() / 150, explode: () => 1 + nv() / 100, reflexo: () => 1 + Math.max(0, nv() - 100) / 80 };
  const TROCA_ESC = 25, TROCA_SEG = 150, TROCA_CALA = 12, TROCA_ESTRELA = 8;   /* recargas dos poderes que têm relógio */
  // ---------------- o que cada poder faz, em palavras (v = valor)
  const TXT = {
    dano: v => `<b>+${pc(v)}</b> de dano`,
    magia: v => `<b>+${pc(v)}</b> de dano das magias`,
    hp: v => `<b>+${pc(v)}</b> de vida máxima`,
    chefe: v => `<b>+${pc(v)}</b> de dano em chefes`,
    cheio: v => `<b>+${pc(v)}</b> de dano em quem está com a vida quase cheia`,
    execucao: v => `<b>+${pc(v)}</b> de dano em quem está com menos de 30% da vida`,
    multidao: v => `<b>+${pc(v)}</b> de dano por inimigo em volta (até 6)`,
    noite: v => `<b>+${pc(v)}</b> de dano à noite e metade disso de dia`,
    grupo: v => `<b>+${pc(v)}</b> de dano por amigo do grupo perto de você (até 5)`,
    baixa: v => `<b>+${pc(v)}</b> de dano com a sua vida abaixo da metade`,
    caos: v => `cada golpe sai diferente: de <b>−${pc(v * .3)}</b> a <b>+${pc(v)}</b> de dano`,
    critDano: v => `golpe crítico causa <b>+${pc(v)}</b>`,
    perfura: v => `o golpe atravessa a couraça: ignora <b>${pc(v)}</b> da defesa e causa <b>+${pc(v * PERFURA)}</b> de dano`,
    fogo: v => `o golpe queima: <b>${pc(v * CRESCE.fogo())}</b> do seu ataque por segundo, por 3 s`,
    gelo: v => `<b>${pc(v)}</b> de chance de congelar por 0,8 s`,
    prende: v => `<b>${pc(v)}</b> de chance de prender o alvo por 1,2 s`,
    eco: v => `<b>${pc(v)}</b> de chance de o golpe se repetir com metade da força`,
    explode: v => `quem cai explode: <b>${pc(v * CRESCE.explode())}</b> do seu ataque em quem está perto`,
    furia: v => `ao derrotar, você ataca <b>${pc(v)}</b> mais rápido por 4 s`,
    sede: v => `ao derrotar, você recupera <b>${pc(v)}</b> da vida`,
    roubo: v => `<b>${pc(v)}</b> do dano volta como vida`,
    reduz: v => `você recebe <b>${pc(v)}</b> menos dano`,
    reduzChefe: v => `você recebe <b>${pc(v)}</b> menos dano de chefes`,
    fase: v => `<b>${pc(v)}</b> de chance de o golpe atravessar você`,
    escudo: v => `a cada ${seg(TROCA_ESC)}, uma carapaça segura <b>${pc(v)}</b> da sua vida`,
    reflexo: v => `quem acerta você leva de volta <b>${pc(v * CRESCE.reflexo())}</b> do seu ataque`,
    segura: v => `o golpe que ia derrubar não derruba: você volta com <b>${pc(v)}</b> da vida (de novo em ${Math.round(TROCA_SEG / 60 * 10) / 10} min)`.replace('.', ','),
    regen: v => `recupera <b>${pc(v)}</b> da vida por segundo`,
    spregen: v => `recupera <b>${pc(v)}</b> do SP por segundo`,
    recarga: v => `habilidades voltam <b>${pc(v)}</b> mais rápido`,
    reescreve: v => `<b>${pc(v)}</b> de chance de a habilidade voltar pronta na hora`,
    vel: v => `<b>+${pc(v)}</b> de velocidade`,
    pocao: v => `poções curam <b>${pc(v)}</b> a mais`,
    xp: v => `<b>+${pc(v)}</b> de XP`,
    drop: v => `<b>+${pc(v)}</b> de chance de item`,
    cr: v => `<b>+${pc(v)}</b> de coroas`,
    carta: v => `<b>+${pc(v)}</b> de chance de cair carta`,
    /* assinaturas dos conjuntos completos */
    corrente: v => `a cada 5 golpes, <b>correntes</b> prendem o alvo e mais 3 por perto e causam <b>${pc(v)}</b> do seu ataque`,
    espinhos: v => `golpe crítico faz <b>espinhos</b> subirem do chão em volta do alvo: <b>${pc(v * CRESCE.espinhos())}</b> do seu ataque`,
    estrelas: v => `em luta, a cada ${seg(TROCA_ESTRELA)} caem <b>5 estrelas</b>: <b>${pc(v * CRESCE.estrelas())}</b> do seu ataque cada uma`,
    cala: v => `a cada ${seg(TROCA_CALA)}, o próximo golpe <b>cala</b> o alvo por 1,5 s e causa <b>+${pc(v)}</b>; calado, ele recebe <b>+${pc(v * .25)}</b> de dano`,
  };
  /* 25/12: força e resistência contra cada povo (cartas): vale trocar de carta conforme o lugar, como no Ragnarok */
  const POVO = { inseto: 'larvas e insetos', verme: 'vermes e serpentes', vazio: 'criaturas do Vazio', espirito: 'espíritos e ecos', humano: 'guerreiros', pedra: 'criaturas de pedra', planta: 'raízes e espinhos', osso: 'mortos-vivos', agua: 'criaturas da água', fera: 'feras' }, povoDe = t => { const f = typeof Som !== 'undefined' ? Som.familia(t || '') : 'humano'; return POVO[f] ? f : 'humano'; };
  for (const f in POVO) { TXT['c_' + f] = v => `<b>+${pc(v)}</b> de dano em <b>${POVO[f]}</b>`; TXT['r_' + f] = v => `você recebe <b>${pc(v)}</b> menos dano de <b>${POVO[f]}</b>`; }
  const TETO = { roubo: .06, recarga: .3, fase: .25, reduz: .35, reduzChefe: .25, vel: .2, eco: .35, prende: .2, gelo: .25, perfura: .7, reescreve: .3, regen: .02, spregen: .05, caos: 1.5 };
  const txt = p => Object.entries(p || {}).filter(([k]) => TXT[k]).map(([k, v]) => TXT[k](v)).map(t => t[0].toUpperCase() + t.slice(1)).join('. ') + '.';

  // ---------------- a soma de tudo (refeita duas vezes por segundo, ou na hora com muda())
  const FONTES = []; let soma = {}, somaT = -9;
  function tudo() {
    if (time - somaT < .5 && time >= somaT) return soma; somaT = time; soma = {};
    for (const f of FONTES) { let o; try { o = f(); } catch (e) { continue; } for (const k in o) if (o[k]) soma[k] = (soma[k] || 0) + o[k]; }
    for (const k in TETO) if (soma[k] > TETO[k]) soma[k] = TETO[k];
    return soma;
  }
  const v = k => tudo()[k] || 0, muda = () => { somaT = -9; };

  // ---------------- estado da luta
  const S = { trava: false, nC: 0, espT: 0, estT: 0, calaT: 0, calou: null, calM: null, calF: 0, escT: 0, esc: 0, escMax: 0, volta: 0, furT: 0, alvo: null, alvoT: -9, viz: 0, vizT: -9, refT: 0, regT: 0 };
  const ehChefe = m => !!(m.d.boss || m.d.mini || m.d.field || m.towerGuard || m.devora || m.d.facLado);
  const forca = () => Math.max(stats.atk(), CLS().magic ? stats.matk() : 0);
  const luz = (t, o) => { if (typeof Golpes !== 'undefined') Golpes.luz(t, o); };
  const chao = m => groundY(m.x, m.z);
  const perto = (m, r, n) => mobs.filter(q => q !== m && !q.dead && !q.invul && !q.isPeer && Math.hypot(q.x - m.x, q.z - m.z) < r).slice(0, n);
  function vizinhos() { if (time - S.vizT > .4) { S.vizT = time; S.viz = Math.min(6, mobs.filter(q => !q.dead && !q.isPeer && Math.hypot(q.x - P.x, q.z - P.z) < 9).length); } return S.viz; }
  const amigos = () => typeof Grupo !== 'undefined' && Grupo.quantosPerto ? Math.min(5, Math.max(0, Grupo.quantosPerto(P) - 1)) : 0;
  /* golpe do próprio motor: não dispara outro poder */
  function golpe(m, dmg, cor) { if (!m || m.dead || m.invul || P.dead || dmg <= 0) return; S.trava = true; try { dmgMob(m, dmg, false, true, cor); } finally { S.trava = false; } }

  // ---------------- multiplica o dano que você causa
  function dano(m, base) {
    if (S.trava) return base; const t = tudo(); let k = 1; const f = m.maxHp ? m.hp / m.maxHp : 1;
    const pv = povoDe(m.type); if (t['c_' + pv]) k += t['c_' + pv]; if (t.chefe && ehChefe(m)) k += t.chefe; if (t.perfura) k += t.perfura * PERFURA;  if (t.cheio && f > .8) k += t.cheio; if (t.execucao && f < .3) k += t.execucao;
    if (t.multidao) k += t.multidao * vizinhos(); if (t.grupo) k += t.grupo * amigos(); if (t.baixa && P.hp < stats.maxHp() * .5) k += t.baixa;
    if (t.noite) k += t.noite * (LASTDAY && LASTDAY.night > .5 ? 1 : .5); if (t.caos) k += t.caos * (Math.random() * 1.3 - .3);
    if (t.cala) { if (time > S.calaT) { S.calaT = time + TROCA_CALA; S.calou = S.calM = m; S.calF = time + 1.5; k += t.cala; } else if (S.calM === m && time < S.calF) k += t.cala * .25; }
    return base * k * (t.magia && CLS().magic ? 1 + t.magia : 1);
  }
  // ---------------- depois do golpe
  function golpeou(m, dmg, crit) {
    if (S.trava) return; S.alvo = m; S.alvoT = time; const t = tudo(), c = ehChefe(m);
    if (S.calou === m) { S.calou = null; if (!c) m.stun = Math.max(m.stun || 0, 1.5); luz('domo', { x: m.x, y: chao(m), z: m.z, h: 3, w: 3, cor: 0xe8f0ff, life: .6 }); floater(m.x, chao(m) + (m.model.h || 2) + .6, m.z, 'Silêncio', 'miss'); }
    if (m.dead || m.hp <= 0) return;
    if (t.fogo) { const d = forca() * t.fogo * CRESCE.fogo(); poison(m, d, 3); }
    if (!c && t.gelo && Math.random() < t.gelo) { m.stun = Math.max(m.stun || 0, .8); luz('estalo', { x: m.x, y: chao(m) + 1, z: m.z, h: 2.2, cor: 0xa8e8ff, life: .4 }); }
    if (!c && t.prende && Math.random() < t.prende) { m.stun = Math.max(m.stun || 0, 1.2); luz('gaiola', { x: m.x, y: chao(m), z: m.z, h: 2.6, w: 2, cor: 0x9ab0ff, life: .7 }); }
    if (t.eco && Math.random() < t.eco) setTimeout(() => { luz('estalo', { x: m.x, y: chao(m) + (m.model.h || 2) * .5, z: m.z, h: 2, cor: 0xd8c8ff, life: .3 }); golpe(m, dmg * .5, 0xd8c8ff); }, 170);
    if (t.corrente && ++S.nC >= 5) { S.nC = 0; const d = forca() * t.corrente; for (const q of [m, ...perto(m, 7, 3)]) { if (!ehChefe(q)) q.stun = Math.max(q.stun || 0, 1); luz('gaiola', { x: q.x, y: chao(q), z: q.z, h: 3, w: 2.4, cor: 0x7ab0ff, life: .8 }); golpe(q, d, 0x8ab8ff); } Som.toca && Som.toca('ferro', { vol: .5 }); }
    if (t.espinhos && crit && time > S.espT) { S.espT = time + .9; const d = forca() * t.espinhos * CRESCE.espinhos(); for (const q of [m, ...perto(m, 5, 5)]) { if (typeof SpriteKit !== 'undefined') SpriteKit.fx('fx_espinhos', { x: q.x, y: chao(q), z: q.z, h: 2.8, bottom: true, life: .6, cor: 0xff5a4a }); golpe(q, d, 0xff6a5a); } }
  }
  // ---------------- alguém caiu na sua mão
  function caiu(m) {
    const t = tudo(); if (t.furia) S.furT = time + 4; if (t.sede && !P.dead) healP(stats.maxHp() * t.sede);
    if (t.explode && !S.trava) { const d = forca() * t.explode * CRESCE.explode(), x = m.x, z = m.z; luz('onda', { x, y: groundY(x, z) + .15, z, h: 10, cor: 0xff9a40, life: .5 }); for (const q of perto(m, 5.5, 8)) golpe(q, d, 0xffa050); }
  }
  // ---------------- o golpe que vem em você: devolve quanto sobra
  function recebe(m, dmg) {
    const t = tudo(); if (t.fase && Math.random() < t.fase) { floater(P.x, P.y + 2, P.z, 'Atravessou', 'miss'); return 0; }
    dmg = Math.round(dmg * Math.max(.45, 1 - (t.reduz || 0) - (m && m.type ? Math.min(.3, t['r_' + povoDe(m.type)] || 0) : 0) - (t.reduzChefe && m && m.d && ehChefe(m) ? t.reduzChefe : 0)));
    if (S.esc > 0) { const q = Math.min(S.esc, dmg); S.esc -= q; dmg -= q; luz('domo', { x: P.x, y: P.y, z: P.z, h: 2.6, w: 2.4, cor: 0x9ad8ff, life: .3 }); if (S.esc <= 0) floater(P.x, P.y + 2.6, P.z, 'A carapaça quebrou', 'miss'); }
    return dmg;
  }
  function levou(m) { const t = tudo(); if (!t.reflexo || S.trava || !m || m.dead || m.isPeer || time < S.refT) return; S.refT = time + .35; golpe(m, forca() * t.reflexo * CRESCE.reflexo(), 0xffd0a0); }
  function segura() {
    const f = tudo().segura; if (!f || time < S.volta) return false; S.volta = time + TROCA_SEG; P.hp = Math.max(1, Math.round(stats.maxHp() * Math.min(.8, f))); P.dead = false; P.protT = time + 2.5;
    banner('A MORTE PASSOU POR VOCÊ'); log('✨ <b>O seu equipamento segurou o golpe fatal.</b> <small>(de novo em 2 minutos e meio)</small>', 'gold'); Audio8.sfx('level'); if (typeof VFX !== 'undefined') VFX.pillar(P.x, P.z, 1.8, 9, 0xfff0c0, 1.2, true, .8); return true;
  }
  const aspd = () => time < S.furT ? 1 - Math.min(.35, v('furia')) : 1;
  /* a habilidade saiu: às vezes volta pronta */
  function usou(id) { const f = tudo().reescreve; if (!f || !P.cds || !(P.cds[id] > 1.5) || Math.random() > f) return; P.cds[id] = .4; floater(P.x, P.y + 2.9, P.z, 'Escrita de novo', 'magia'); luz('helice', { x: P.x, y: P.y, z: P.z, h: 3, w: 2, cor: 0xf2c86a, life: .8 }); Audio8.sfx('buff'); }
  // ---------------- relógio
  function update(dt) {
    if (!running || P.dead) return; const t = tudo();
    if (t.escudo) { if (time > S.escT) { S.escT = time + TROCA_ESC; const c = Math.round(stats.maxHp() * t.escudo); if (S.esc < c) { S.esc = S.escMax = c; if (time - S.alvoT < 6) luz('domo', { x: P.x, y: P.y, z: P.z, h: 3, w: 2.8, cor: 0x9ad8ff, life: .9 }); } } } else S.esc = 0;
    if ((S.regT += dt) >= 1) { S.regT = 0; if (t.regen && P.hp < stats.maxHp()) P.hp = Math.min(stats.maxHp(), P.hp + stats.maxHp() * t.regen); if (t.spregen && P.sp < stats.maxSp()) P.sp = Math.min(stats.maxSp(), P.sp + stats.maxSp() * t.spregen); }
    if (t.estrelas && time > S.estT && S.alvo && !S.alvo.dead && !S.alvo.isPeer && time - S.alvoT < 2.5) {
      S.estT = time + TROCA_ESTRELA; const m = S.alvo, L = [m, ...perto(m, 9, 4)], d = forca() * t.estrelas * CRESCE.estrelas();
      for (let i = 0; i < 5; i++) { const q = L[i % L.length]; setTimeout(() => { if (q.dead || P.dead) return; const y = chao(q), a = i * 1.3, de = new THREE.Vector3(q.x + Math.sin(a) * 3, y + 13, q.z + Math.cos(a) * 3), pa = new THREE.Vector3(q.x, y + .6, q.z); luz('cometa', { de, para: pa, h: 1.6, cor: 0xc8b8ff, life: .28 }); setTimeout(() => { luz('estalo', { x: pa.x, y: pa.y, z: pa.z, h: 3, cor: 0xe0d4ff, life: .35 }); golpe(q, d, 0xd8ccff); }, 230); }, i * 140); }
    }
  }
  return { POVO, povoDe, FONTES, TXT, txt, v, tudo, muda, dano, golpeou, caiu, recebe, levou, segura, aspd, usou, update, ehChefe, get escudo() { return S.esc; }, get _() { return S; } };
})();
