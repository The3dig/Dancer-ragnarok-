// =====================================================================
//  🧭 Ir atrás (31/12). O Rone, na conversa do Vigia Morvan: "To fazendo a quest podia clicar ali no traga 5 lascas e ir atrás né",
//  "Tá vendo não tem um c seguir" e, no Bestiário, "Não sei onde ir achar ele". O exemplo dele de como tem que ser: a janela do Rivas,
//  com o botão Caçar ("Tá vendo aqui vai").
//  Aqui mora a resposta de "onde fica isso e como eu chego", usada por todas as conversas, pelo Diário e pelo Bestiário:
//    IrAtras.bicho(t)     → { onde, bt, ir }      onde o bicho vive (na Torre, de que andar a que andar) e o que leva até ele
//    IrAtras.item(id)     → { onde, bt, ir, t }   quem solta o item, o mais fácil para o nível de quem pede
//    IrAtras.de(pedido)   → o mesmo, a partir de { kill } { item } { g } { p } { mini } { mvp }
//    IrAtras.linhas(L)    → as tarefas em linhas; a que falta é um botão que leva. L = [{ txt, tem, n, de, ic }]
//    IrAtras.caca(t)      → vai até o bicho e, chegando, a caça automática começa nele (na Torre, já no andar certo)
//  O texto que aparece é sempre o do jogo; nenhum lugar novo é inventado aqui.
// =====================================================================
'use strict';
const IrAtras = (() => {
  const G0 = () => window.GAME_BASE || '', ui = n => `${G0()}arte/ui/${n}.webp`, num = n => Math.round(n || 0).toLocaleString('pt-BR'), tenta = (f, d) => { try { const v = f(); return v == null ? d : v; } catch (e) { return d; } };
  const TORRE = ['larva', 'verme', 'esfera', 'sentinela'], nome = t => (MOBDEF[t] && MOBDEF[t].name) || t, ord = i => `${i + 1}º`;
  const mexeu = () => (typeof joy !== 'undefined' && (joy.x || joy.y)) || keys.w || keys.a || keys.s || keys.d || keys.arrowup || keys.arrowdown || (typeof Controle !== 'undefined' && (Controle.x || Controle.y));
  const caco = () => typeof AutoCaca !== 'undefined' && AutoCaca, naTorre = () => typeof Tower !== 'undefined' && Tower.floor >= 0 && Tower.floor < 90 && inTower(P.z);

  // ---------------- 🚪 quem está num lugar fechado (Limiar, masmorra, casa) sai primeiro
  function livre(quem, fn) {
    if (P.dead) return; if (!inTower(P.z)) return fn();
    const z = zoneOf(P.x, P.z), o = /^casa/.test(z) && typeof Casa !== 'undefined' && Casa.sair ? { nome: 'casa', sair: () => Casa.sair() } : typeof Central !== 'undefined' && Central && Central.noLimiar() ? { nome: 'o Limiar', sair: () => { const v = P.voltaLim || VIL; P.voltaLim = null; const q = v === VIL ? { x: VIL.x, z: VIL.z + 9 } : v; P.x = q.x; P.z = q.z; P.y = groundY(P.x, P.z); P.vy = 0; camS.x = P.x; camS.z = P.z; camS.y = P.y; Audio8.sfx('warp'); } } : typeof ondeDG === 'function' ? ondeDG() : null;
    if (!o) { log(`🧭 <b>${quem}</b> fica lá fora: saia daqui primeiro e toque de novo.`, 'sys'); return; }
    dialog('🧭 Ir atrás', `<b>${quem}</b> fica fora daqui. Quer sair e ir até lá?${o.aviso ? `<br><small>${o.aviso}</small>` : ''}`, [{ label: 'Sair e ir', fn: () => { o.sair(); setTimeout(fn, 700); } }, { label: 'Ficar' }]);
  }
  function anda(x, z, n) {
    P.caca = null; let G = { x, z, name: n };
    if (typeof BigMap !== 'undefined' && BigMap.rota) { const aqui = mapaDe(P.x, P.z), la = mapaDe(x, z); if (aqui !== la) { const w = BigMap.rota(aqui, la); G = { x: w.x, z: w.z, name: w.name, reg: la, regN: n, fim: { x, z } }; } }
    P.qGo = G; log(`🧭 Indo até <b>${n}</b>. Mexa o joystick para parar.`, 'sys'); if (typeof autoStart === 'function') autoStart(true); $('quest').dataset.h = '';
  }

  // ---------------- 🌍 os bichos dos mapas abertos: o vivo mais perto ou, sem nenhum à vista, onde ele nasce
  function perto(t) {
    let b = null, bd = 1e9; const aqui = mapaDe(P.x, P.z), ve = (x, z, extra) => { const d = Math.hypot(x - P.x, z - P.z) + extra; if (d < bd) { bd = d; b = { x, z }; } };
    for (const m of mobs) if (m.type === t && !m.dead && !inTower(m.z) && mapaDe(m.x, m.z) === aqui) ve(m.x, m.z, 0);
    if (!b) for (const s of SPAWNS) if (s.type === t) { const x = s.at ? s.at.x : (s.area[0] + s.area[1]) / 2, z = s.at ? s.at.z : (s.area[2] + s.area[3]) / 2; ve(x, z, mapaDe(x, z) === aqui ? 0 : 5000); }
    return b;
  }
  function volta(t) { const D = MOBDEF[t]; if (!D.boss || mobs.some(m => m.type === t && !m.dead && !inTower(m.z))) return; const s = D.respawn; log(`☠️ <b>${D.name}</b> caiu há pouco e volta no mesmo lugar${s && s < 1e6 ? `, até ${s >= 90 ? `${Math.round(s / 60)} minutos` : `${Math.round(s)} segundos`} depois da queda` : ''}. Espere por lá.`, 'sys'); }

  // ---------------- 🗼 a Torre: vai até a porta, entra no andar em que ele aparece e começa a caçar
  let v = null;   /* a viagem: { t, fase: porta, chega ou sobe, at } */
  const andares = t => tenta(() => Tower.andares(t), []), faixa = t => { const A = andares(t); return A.length ? `do ${ord(A[0])} ao ${ord(A[A.length - 1])} andar` : 'andares'; };
  /* o andar liberado com mais deles que ainda combine com o nível; sem nenhum, null */
  function andarBom(t) {
    const cp = P.towerCp || 0, L = [0, 10, 20, 30, 40, 50, 60, 70, 80].filter(i => i <= cp && Tower.quantos(i, t) > 0); if (!L.length) return null;
    const serve = L.filter(i => Tower.lvOf(i) <= P.lv + 3); return (serve.length ? serve : [L[0]]).sort((a, b) => Tower.quantos(b, t) - Tower.quantos(a, t) || a - b)[0];
  }
  function torre(t) {
    if (P.dead) return; if (caco() && AutoCaca.on) AutoCaca.parar('');
    if (naTorre()) { v = { t, at: Date.now(), fase: 'chega' }; if (Tower.quantos(Tower.floor, t)) return; return entra(); }
    livre(nome(t), () => { v = { t, at: Date.now(), fase: 'porta', so: true }; if (Math.hypot(P.x - Tower.door.x, P.z - Tower.door.z) < 7) return entra(); anda(Tower.door.x, Tower.door.z, 'a Torre do Cisma'); v.go = P.qGo; log(`🗼 <b>${nome(t)}</b> aparece na Torre do Cisma, <b>${faixa(t)}</b>.`, 'sys'); });
  }
  function entra() {
    const t = v.t, i = andarBom(t); if (typeof autoStop === 'function') autoStop(''); P.qGo = null;
    if (i != null) { v.fase = 'chega'; v.at = Date.now(); Tower.enter(i); return; }
    const cp = P.towerCp || 0, vai = f => { if (naTorre() && Tower.floor >= cp) { v = f ? { t, fase: f, at: Date.now() } : null; return; } v = f ? { t, fase: f, at: Date.now() } : null; Tower.enter(cp); };
    v = null; dialog('🗼 Torre do Cisma', `<b>${nome(t)}</b> aparece <b>${faixa(t)}</b>, e você ainda não abriu o caminho até lá. Começando no <b>${ord(cp)} andar</b>, cada andar limpo abre a escadaria para o seguinte. Vencendo o 10º, a entrada passa a deixar começar no 11º.`,
      [{ label: 'Subir sozinho, andar por andar', fn: () => { vai('sobe'); } }, { label: 'Entrar e subir por minha conta', fn: () => { vai(null); } }, { label: 'Agora não' }]);
  }
  /* a porta da Torre pergunta: que andares têm o que eu procuro? (missões, evolução e a viagem que está marcada) */
  function naPorta() {
    const L = []; const poe = t => { if (!TORRE.includes(t) || L.some(q => q.t === t)) return; const i = andarBom(t); if (i != null) L.push({ t, i, label: `${ord(i)} andar: caçar ${nome(t)}`, ic: retrato(t), fn: () => { v = { t, fase: 'chega', at: Date.now() }; Tower.enter(i); } }); };
    if (v && v.fase === 'porta') poe(v.t); for (const t of tenta(() => Evo.falta(), [])) poe(t); for (const t of tenta(() => Quests.falta(), [])) poe(t); return L.slice(0, 3);
  }
  /* quem anda sozinho até a porta entra direto; quem mexeu no caminho vê a janela de sempre */
  const chegouPorta = () => { if (!v || v.fase !== 'porta' || !v.so) return false; entra(); return true; };
  function passo() {
    if (!v || typeof running === 'undefined' || !running) return; if (P.dead || Date.now() - v.at > 25 * 6e4) { v = null; return; }
    if (v.fase === 'porta') { if (v.go && ((P.qGo && P.qGo !== v.go) || (AUTO.on && !P.qGo) || (caco() && AutoCaca.on))) { v = null; return; } /* escolheu outro destino no caminho: não entra na Torre ao passar pela porta */ if (mexeu()) v.so = false; if (!v.so || inTower(P.z)) return; if (Math.hypot(P.x - Tower.door.x, P.z - Tower.door.z) < 6 && !dialogOpen) entra(); return; }
    if (!naTorre()) { if (Date.now() - v.at > 6000) v = null; return; }
    const i = Tower.floor, f = FLOORS[i], vivos = mobs.filter(m => m.towerFloor === i && !m.dead); if (mexeu()) { v = null; return; }
    if (v.fase === 'chega') {
      if (vivos.length > 2) { const t = v.t; v = null; AutoCaca.aqui([...new Set(vivos.map(m => m.type))], f, t); if (!vivos.some(m => m.type === t)) log(`🎯 <b>${nome(t)}</b> não está nesta leva. Limpando o andar, outra vem em um minuto e meio.`, 'sys'); return; }
      if (!v.disse && Date.now() - v.at > 5000) { v.disse = 1; log('👁️ Este andar foi limpo há pouco. Os monstros voltam em até um minuto e meio, e a caça começa sozinha.', 'sys'); } return;
    }
    if (Tower.quantos(i, v.t)) { v.fase = 'chega'; v.at = Date.now(); return; }
    if (vivos.length) { if (AutoCaca.on) return; if (v.caca === i) { v = null; return; } /* a caça parou por conta própria (vida baixa sem poção): não insiste */ v.caca = i; AutoCaca.aqui([...new Set(vivos.map(m => m.type))], f); return; }
    if (!Tower.aberta(i)) return; if (AutoCaca.on) { AutoCaca.parar(''); v.caca = null; }
    const q = rampa(f, P.x, P.z); if (q && q.tipo === 'sobe' && q.p > .9) { v.at = Date.now(); Tower.enter(i + 1); return; }
    if (!AUTO.on) { const p = pontoRampa(f, 'sobe', .993); P.caca = null; P.qGo = { x: p.x, z: p.z, name: 'a escadaria', clique: true }; autoStart(true); }
  }
  setInterval(() => { try { passo(); } catch (e) { v = null; } }, 300);

  // ---------------- 🎯 onde fica cada coisa pedida
  /* o que ainda pede este bicho: missões ativas, a evolução e o desafio que a pessoa segue. Devolve a pergunta "ainda falta?", ou null quando ninguém pede.
     Item só conta quando é neste bicho que o jogo manda buscar; poção que todo mundo solta não segura a caça ligada */
  function pede(t) {
    const L = () => { const e = tenta(() => Evo.diario(), null); return [...tenta(() => Quests.pedidos(), []), ...((e && e.L) || []).map((l, i) => ({ ...l, k: `e:${e.title}:${i}` })), ...tenta(() => Desafios.seguido(), [])]; };
    const K = new Set(L().filter(l => l.tem < l.n && l.de && (l.de.kill === t || (l.de.g === 'alfa' && t.startsWith('alfa_')) || (l.de.item && (tenta(() => de(l.de), null) || {}).t === t))).map(l => l.k)); if (!K.size) return null;
    const ainda = () => L().some(l => K.has(l.k) && l.tem < l.n); ainda.K = K; ainda.L = L; return ainda;
  }
  /* 02/01 (o Rone: "ela não tá caçando sozinha, ela tá parando"): completou um bicho, o que MAIS pede a mesma missão (ou a mesma evolução, o mesmo desafio)? Devolve { t, ir } do próximo bicho;
     sem nenhum, { pronto: [grupos que terminaram] }. Só vai sozinho a bicho de caçar: nada de abrir janela. Dentro da Torre só serve outro bicho da Torre (fora dela, a conversa de sair prenderia o herói parado) */
  const grupo = k => k[0] === 'e' ? 'e' : k.split(':').slice(0, 2).join(':');
  function seguinte(f) {
    const G = [...new Set([...f.K].map(grupo))], R = f.L().filter(l => G.includes(grupo(l.k))), falta = R.filter(l => l.tem < l.n && l.de && !l.trava);
    for (const l of falta) { const a = tenta(() => de(l.de), null); if (!a || !a.t || a.bt !== 'Caçar' || !MOBDEF[a.t] || MOBDEF[a.t].lv > P.lv + 12) continue; if (inTower(P.z) ? !(naTorre() && TORRE.includes(a.t)) : false) continue; return { t: a.t, ir: () => caca(a.t) }; }
    return { pronto: G.filter(g => !R.some(l => grupo(l.k) === g && l.tem < l.n)) };
  }
  function caca(t) { if (!MOBDEF[t] || P.dead) return; if (MOBDEF[t].terra) { const b = bicho(t); if (b) b.ir(); return; } if (TORRE.includes(t)) return torre(t); const L = tenta(() => Manual.lugar(t), {}); if (SPAWNS.some(s => s.type === t)) return livre(nome(t), () => { v = null; AutoCaca.cacar(t, perto(t)); volta(t); }); if (L.ir) L.ir(); }
  function bicho(t) {
    const D = MOBDEF[t]; if (!D) return null; const L = tenta(() => Manual.lugar(t), {}), solto = SPAWNS.some(s => s.type === t);
    if (TORRE.includes(t)) return { onde: `Torre do Cisma, ${faixa(t)}`, bt: 'Caçar', ir: () => torre(t), t };
    if (D.terra && typeof Terras !== 'undefined') return { onde: Terras.nomeDe(D.terra), bt: 'Caçar', ir: () => livre(nome(t), () => { v = null; AutoCaca.cacar(t, Terras.onde(t)); }), t };   /* os bichos das Terras não estão no SPAWNS */
    if (!solto && !L.ir) return null; const n = t === 'guardiao' ? 'Ruínas das Areias, nas Areias Rubras' : L.n || ''; return { onde: n ? n[0].toUpperCase() + n.slice(1) : '', bt: solto || /^(cap_|cata|fd_)/.test(t) ? 'Caçar' : 'Ver', ir: () => caca(t), t };
  }
  /* quem solta: fora os alfas e os chefes de hora marcada, o que rende mais entre os que o jogador aguenta */
  function item(id, junto) {   /* junto: bichos que a mesma missão ainda pede; se um deles solta o item, é nele que se vai */
    const F = tenta(() => Manual.fontes(id), []).filter(f => !f.D.alfa && !f.D.field && !f.D.world && f.t !== 'kravenox' && bicho(f.t)), ok = F.filter(f => f.D.lv <= P.lv + 6 && !f.D.boss), f = (junto && F.find(q => junto.includes(q.t))) || ok[0] || F.filter(q => !q.D.boss)[0] || F[0];
    if (f) { const b = bicho(f.t); return { ...b, onde: `${f.D.name} solta · ${b.onde}` }; }
    const o = tenta(() => Manual.origem(id), null); return o && o.ir ? { onde: String(o.txt || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(), bt: 'Ver', ir: o.ir } : null;
  }
  const painel = a => () => MVP.abrir(a), porta = () => livre('A Torre do Cisma', () => { v = null; anda(Tower.door.x, Tower.door.z, 'a Torre do Cisma'); });
  function de(q) {
    if (!q) return null; if (q.kill) return bicho(q.kill); if (q.item) return item(q.item, q.junto); if (q.mini) return { onde: 'Um em cada região: veja quais estão de pé', bt: 'Ver', ir: painel('mini') }; if (q.mvp) return { onde: 'Veja onde estão e quando voltam', bt: 'Ver', ir: painel('mvp') };
    if (q.g === 'alfa') return Alfas.missao(); if (q.g === 'campo') return { onde: 'De 2 em 2 horas, nos mapas abertos', bt: 'Ver', ir: painel('mvp') };
    if (q.g === 'guardiao') return { onde: 'Guardam as escadarias da Torre do Cisma', bt: 'Ir', ir: porta }; if (q.g === 'kravenox' || q.p === 'kvx') return { onde: 'Topo da Torre, sábado das 20h às 2h', bt: 'Ir', ir: porta }; if (q.p === 'torre') return { onde: 'Torre do Cisma', bt: 'Ir', ir: porta };
    if (q.p === 'pesca') { const n = NPCS.find(o => o.id === 'pescador'); return n ? { onde: 'Píer da Praia de Cômodo', bt: 'Ir', ir: () => livre('O píer', () => anda(n.x, n.z, n.name)) } : null; }
    return null;
  }

  // ---------------- 📋 as linhas: feita, com o selo; faltando, um botão inteiro que leva até lá
  const retrato = t => (typeof Icones !== 'undefined' && Icones.retrato(t)) || (typeof Icones !== 'undefined' && Icones.mobPng && Icones.mobPng(t)) || ui('st_atk'), acoes = new Map(); let nA = 0;
  const figura = (q, d) => q.item && typeof Icones !== 'undefined' ? Icones.html(q.item) : `<img src="${q.kill ? retrato(q.kill) : ui(q.mini || q.mvp || q.g ? 'ic_caveira' : q.p === 'pesca' ? 'ic_anzol' : 'dg_torre')}" alt="">`;
  function linha(l) {
    const ok = l.tem >= l.n, d = ok || l.trava ? null : l.ir ? l : de(l.de), id = d ? ++nA : 0, qt = l.n > 1 || !ok ? `<em>${num(l.tem)}/${num(l.n)}</em>` : ''; if (id) { acoes.set(id, d.ir); if (acoes.size > 160) acoes.delete(acoes.keys().next().value); }
    const dentro = `<span class="ia-f">${l.de ? figura(l.de, d) : `<img src="${ui('ic_alfinete')}" alt="">`}</span><span class="ia-t"><b>${l.txt}</b>${d && d.onde ? `<small>${d.onde}</small>` : ''}</span>${qt}`;
    return id ? `<button type="button" class="ia-l" data-ia="${id}">${dentro}<i>${d.bt || 'Ir'}</i></button>` : `<div class="ia-l${ok ? ' ok' : ''}">${dentro}${ok ? '<i class="ia-ok" aria-label="feito">✓</i>' : ''}</div>`;
  }
  const linhas = L => `<div class="ia">${L.map(linha).join('')}</div>`;
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-ia]'); if (!b) return; e.preventDefault(); e.stopPropagation(); const f = acoes.get(+b.dataset.ia); if (!f) return; Audio8.sfx('click'); if (typeof dialogOpen !== 'undefined' && dialogOpen) closeDialog(); for (const w of ['bestwin', 'formaswin', 'livrowin']) if ($(w)) $(w).classList.add('hidden'); if (typeof Diario !== 'undefined' && Diario.aberto) Diario.fecha(); f(); }, true);

  const css = document.createElement('style'); css.textContent = `
    .ia { display: flex; flex-direction: column; gap: 6px; margin: 8px 0 2px; } .ia-l { display: flex; align-items: center; gap: 10px; width: 100%; min-height: 44px; padding: 5px 9px 5px 6px; border-radius: 12px; border: 1px solid rgba(255,255,255,.1); background: rgba(0,0,0,.24); color: inherit; font: inherit; text-align: left; box-sizing: border-box; box-shadow: none; text-shadow: none; }
    button.ia-l { cursor: pointer; border: 1.5px solid rgba(242,200,106,.75); background: linear-gradient(180deg, rgba(150,112,48,.62), rgba(84,60,28,.72)); -webkit-tap-highlight-color: transparent; } button.ia-l:hover { background: linear-gradient(180deg, rgba(184,140,62,.75), rgba(108,78,36,.8)); } button.ia-l:active { transform: scale(.985); }
    .ia-f { flex: none; width: 36px; height: 36px; display: grid; place-items: center; } .ia-l .ia-f img, .ia-l .ia-f canvas { width: 36px !important; height: 36px !important; object-fit: cover; object-position: 50% 22%; border-radius: 9px; border: 1px solid rgba(217,170,72,.45); margin: 0; }
    .ia-t { flex: 1; min-width: 0; line-height: 1.2; } .ia-t b { display: block; font-weight: 800; } .ia-t small { display: block; margin-top: 1px; font-size: .84em; opacity: .9; color: #ffe3a6; } .ia-l em { flex: none; font-style: normal; font-weight: 800; color: #ffd866; white-space: nowrap; }
    .ia-l > i { flex: none; font-style: normal; font-weight: 800; padding: 5px 13px; border-radius: 11px; border: 1px solid #ffe6a8; background: linear-gradient(180deg, #f6cf74, #c98a2c); color: #2b1604; text-shadow: none; } .ia-l.ok { opacity: .82; min-height: 38px; } .ia-l.ok .ia-f img { filter: saturate(.7); } .ia-l > i.ia-ok { width: 24px; height: 24px; padding: 0; display: grid; place-items: center; border-radius: 50%; border-color: #c8ffd4; background: linear-gradient(180deg, #5fc47a, #2c7a44); color: #fff; font-size: 14px; line-height: 1; }
    .ia-lem { margin-top: 10px; padding-top: 8px; border-top: 1px solid rgba(255,255,255,.14); } .ia-lem > small { font-weight: 800; color: #ffd98a; }
    @media (max-height: 520px) { .ia { gap: 4px; margin-top: 5px; } .ia-l { min-height: 38px; padding: 3px 7px 3px 5px; gap: 8px; } .ia-l.ok { min-height: 32px; } .ia-f { width: 30px; height: 30px; } .ia-l .ia-f img, .ia-l .ia-f canvas { width: 30px !important; height: 30px !important; } .ia-l > i { padding: 4px 11px; } }`;
  document.head.appendChild(css);
  return { pede, seguinte, bicho, item, de, linhas, linha, caca, torre, naPorta, chegouPorta, livre, anda, faixa, TORRE, get viagem() { return v; } };
})();
