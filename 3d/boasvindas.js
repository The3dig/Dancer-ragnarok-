// =====================================================================
//  🎁 Boas-vindas (02/01/2027). O Rone: "Prepara prêmio de boas vindas vai entrar uma galera pra jogar".
//   - Na chegada cai uma caixa do céu (a mesma do gorro.js) com roupa, poção, asa, coroas, uma isca para o primeiro mascote e um título.
//   - Mais seis presentes esperam nos níveis 6, 10, 15, 20, 30 e 40. No 20 vem a arma do próprio herói; no 30, o anel e o colar dele.
//   - Até o nível 30 o XP vale o dobro (Bênção de Chegada).
//   - Quem ganha: personagem criado de hoje em diante e quem ainda está até o nível 10. Um de cada por personagem (P.boas).
//   - Nada é comprado e diamante não entra. Criado para o jogo, não está no livro.
// =====================================================================
'use strict';
const BoasVindas = (() => {
  const B = () => window.GAME_BASE || '', NIVEIS = [1, 6, 10, 15, 20, 30, 40], ATE = 30, PRE = { kravenox: 'krav', thornox: 'thor', lyra: 'lyra', seraphyne: 'sera', erya: 'erya', mae: 'mae' };
  const num = n => n.toLocaleString('pt-BR'), heroi = s => (PRE[P.cls] || 'krav') + '20_' + s;
  const ISCAS = () => ['isca_pompom', 'isca_zunzum', 'isca_fungolino', 'isca_besouro'].filter(k => ITEMS[k]);
  /* cada presente: coisas [id, quantas], coroas, uma frase */
  const PRESENTE = {
    1: () => ({ t: 'Mala do Viajante', d: 'Roupa, poções e asas para o primeiro dia. A isca chama um bicho para andar com você.', i: [['arma_ferro', 1], ['capuz_couro', 1], ['gibao_couro', 1], ['luvas_couro', 1], ['botas_couro', 1], ['amuleto', 1], ['red', 40], ['blue', 20], ['asa_borboleta', 5], ['asa_mosca', 5], ['isca_pompom', 1]], cr: 5000, titulo: 1 }),
    6: () => ({ t: 'Lâmina Nova', d: 'A sua primeira arma de cristal, e o anel que combina com ela.', i: [['arma_cristal', 1], ['anel_cristal', 1], ['red', 20], ['blue', 10]], cr: 8000 }),
    10: () => ({ t: 'Conjunto das Areias', d: 'As quatro peças juntas dão crítico e velocidade. Vista todas.', i: [['turbante', 1], ['manto_areias', 1], ['luvas_areias', 1], ['sandalias', 1], ['red', 20]], cr: 10000 }),
    15: () => ({ t: 'Bolsa do Caçador', d: 'Duas iscas para aumentar a família e fragmentos para a sua primeira carta.', i: [[ISCAS()[P.lv % 3 + 1] || 'isca_zunzum', 1], [ISCAS()[(P.lv + 1) % 3 + 1] || 'isca_besouro', 1], ['frag_carta', 5], ['asa_mosca', 10], ['blue', 15]], cr: 15000 }),
    20: () => ({ t: 'A arma do seu herói', d: 'Esta ninguém mais usa: foi feita só para quem você escolheu ser.', i: [[heroi('arma'), 1], ['red', 30], ['blue', 20]], cr: 20000 }),
    30: () => ({ t: 'Anel e colar do seu herói', d: 'A Bênção de Chegada termina aqui. Agora a força é toda sua.', i: [[heroi('anel'), 1], [heroi('colar'), 1], ['essencia', 2], ['frag_carta', 5]], cr: 30000 }),
    40: () => ({ t: 'O Reino é seu', d: 'Último presente. Quando chegar gente nova, mostre o caminho.', i: [['frag_carta', 8], ['fragmento_dourado', 2], ['essencia', 2], ['asa_borboleta', 5]], cr: 50000 }),
  };
  const S = () => P.boas, tem = () => !!(P.boas && P.boas.v), falta = () => tem() ? NIVEIS.filter(n => !S().p[n]) : [], proximo = () => falta()[0];
  /* o XP em dobro de quem acabou de chegar (gainXp, no game3d.js) */
  const xp = () => tem() && P.lv < ATE ? 2 : 1;
  const TIT = 'turma2027'; if (typeof Cos !== 'undefined') Cos.CAT.titulo.items[TIT] = ['« Turma de Janeiro »', '🌅', null, { desafio: 'Para quem chegou ao Reino em janeiro de 2027' }];

  // ---------------------------------------------------------------- a janela
  let w = null, nivel = 0;
  function abre(n) {
    if (!w) {
      w = document.createElement('div'); w.id = 'boaswin'; w.className = 'win hidden'; document.body.appendChild(w); if (typeof JANELAS !== 'undefined' && !JANELAS.includes('boaswin')) JANELAS.push('boaswin');
      const st = document.createElement('style'); st.textContent = `#boaswin .pd-w{width:min(900px,100%);height:min(600px,100%)}.bv-m{display:flex;min-height:0}.bv-e{flex:none;width:clamp(170px,31%,290px);position:relative;display:flex;flex-direction:column;justify-content:flex-end;background:#1a1024 center/cover no-repeat;border-right:1.5px solid rgba(185,138,58,.6)}.bv-e::after{content:'';position:absolute;inset:0;background:linear-gradient(180deg,transparent 42%,rgba(14,8,20,.92) 82%)}.bv-e>div{position:relative;z-index:1;padding:10px 12px 12px}.bv-e h3{margin:0 0 3px;font:800 19px/1.15 Cinzel,Georgia,serif;color:#ffe0a0}.bv-e p{font-size:13px;line-height:1.35;color:#eadcf0}
        .bv-d{flex:1;min-width:0;display:flex;flex-direction:column}.bv-g{flex:1;min-height:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(98px,1fr));gap:8px;padding:11px;align-content:start}.bv-c{display:flex;flex-direction:column;align-items:center;gap:4px;padding:8px 5px 7px;text-align:center}.bv-c b{font-size:12.5px;line-height:1.15;color:#ffe9c0;font-weight:700}.bv-i{position:relative;width:50px;height:50px;display:flex;align-items:center;justify-content:center}.bv-i img{width:48px!important;height:48px!important;object-fit:contain;margin:0!important}.bv-i u{position:absolute;right:-7px;bottom:-2px;text-decoration:none;font-weight:800;font-size:12.5px;color:#fff;background:#2a1838;border:1px solid #d9aa48;border-radius:9px;padding:0 6px}
        .bv-p{flex:none;padding:7px 12px 11px;border-top:1.5px solid rgba(185,138,58,.5);background:rgba(0,0,0,.24)}.bv-t{display:flex;align-items:center;margin:2px 4px 9px}.bv-t i{flex:1;height:3px;background:rgba(217,170,72,.28)}.bv-t i.ok{background:#d9aa48}.bv-t span{flex:none;width:31px;height:31px;border-radius:50%;display:flex;align-items:center;justify-content:center;font:800 13px/1 Nunito,sans-serif;color:#cdbfd8;background:#241632;border:2px solid rgba(217,170,72,.4)}.bv-t span.ok{background:#3c6a34;border-color:#9ad07a;color:#fff}.bv-t span.eu{background:#d9aa48;border-color:#fff0c0;color:#2a1608;box-shadow:0 0 12px rgba(255,210,110,.75)}.bv-l{display:flex;align-items:center;gap:10px}.bv-l p{flex:1;font-size:12.5px;line-height:1.3;color:#e2d4ec}.bv-l .pd-b{flex:none;min-height:42px;padding:0 20px;font-size:16px;font-weight:800}
        .bv-g.gr{grid-template-columns:repeat(auto-fill,minmax(132px,1fr));gap:11px}.gr .bv-c{padding:13px 7px 11px;gap:8px}.gr .bv-c b{font-size:14px}.gr .bv-i{width:82px;height:82px}.gr .bv-i img{width:80px!important;height:80px!important}.gr .bv-i u{font-size:14.5px;padding:1px 8px}
        @media (max-height:520px){.bv-e{width:clamp(150px,27%,230px)}.bv-e h3{font-size:15.5px}.bv-e p{font-size:11.5px;line-height:1.28}.bv-e>div{padding:6px 8px 8px}.bv-g{grid-template-columns:repeat(auto-fill,minmax(82px,1fr));gap:5px;padding:7px}.bv-c{padding:4px 3px 4px;gap:2px}.bv-c b{font-size:11px}.bv-i{width:36px;height:36px}.bv-i img{width:35px!important;height:35px!important}.bv-i u{font-size:11px;padding:0 5px}.bv-g.gr{grid-template-columns:repeat(auto-fill,minmax(112px,1fr));gap:7px}.gr .bv-c{padding:8px 4px 7px;gap:5px}.gr .bv-c b{font-size:12.5px}.gr .bv-i{width:58px;height:58px}.gr .bv-i img{width:57px!important;height:57px!important}.gr .bv-i u{font-size:12.5px;padding:0 6px}.bv-p{padding:5px 9px 7px}.bv-t{margin:0 2px 5px}.bv-t span{width:25px;height:25px;font-size:11.5px}.bv-l p{font-size:11.5px}.bv-l .pd-b{min-height:36px;padding:0 15px;font-size:14px}}`; document.head.appendChild(st);
      w.addEventListener('pointerdown', e => e.stopPropagation()); w.addEventListener('click', e => { if (e.target.closest('[data-pega],[data-fechar]') || e.target === w) pega(); });
    }
    nivel = n; const G = PRESENTE[n](), L = G.i.filter(([id]) => ITEMS[id]); P.protT = Math.max(P.protT || 0, time + 1e5); if (dialogOpen) closeDialog(); if (typeof fecharJanelas === 'function') fecharJanelas('boaswin'); if (typeof autoStop === 'function' && n === 1) autoStop('');
    const trilha = NIVEIS.map((q, i) => `${i ? `<i class="${S().p[q] || q === n ? 'ok' : ''}"></i>` : ''}<span class="${q === n ? 'eu' : S().p[q] ? 'ok' : ''}">${S().p[q] ? '✓' : q}</span>`).join(''), px = NIVEIS.find(q => q > n && !S().p[q]);
    Padrao.janela(w, { icone: 'ic_presente', titulo: n === 1 ? 'Boas-vindas ao Reino' : `Presente do nível ${n}`, classe: 'bv-m', topo: P.lv < ATE ? `<span class="pd-t">${Padrao.ic('ic_faisca')}XP em dobro até o nível ${ATE}</span>` : '',
      corpo: [['bv-e', `<div><h3>${G.t}</h3><p>${n === 1 ? `${P.gender === 'f' ? 'Seja bem-vinda' : 'Seja bem-vindo'}, <b>${P.name}</b>! ` : ''}${G.d}</p></div>`], ['bv-d', `<div class="bv-g pd-r${L.length < 7 ? ' gr' : ''}">${L.map(([id, q]) => `<div class="pd-c bv-c"><span class="bv-i">${icoTxt(id)}${q > 1 ? `<u>x${q}</u>` : ''}</span><b>${ITEMS[id].name}</b></div>`).join('')}<div class="pd-c bv-c"><span class="bv-i">${Padrao.ic('ic_moedas')}</span><b>${num(G.cr)} coroas</b></div>${G.titulo ? `<div class="pd-c bv-c"><span class="bv-i">${Padrao.ic('ic_selo')}</span><b>Título « Turma de Janeiro »</b></div>` : ''}</div>
        <div class="bv-p"><div class="bv-t">${trilha}</div><div class="bv-l"><p>${px ? `O próximo presente abre no <b>nível ${px}</b>.` : 'Você abriu todos os presentes de chegada.'}</p><button class="pd-b" data-pega>${n === 1 ? 'Pegar e vestir' : 'Pegar tudo'}</button></div></div>`]] });
    w.querySelector('.bv-e').style.backgroundImage = `url('${B()}arte/boasvindas.webp')`; w.classList.remove('hidden'); Audio8.sfx('level');
  }
  const lugar = I => I.slot === 'anel' ? (!P.equip.anel1 ? 'anel1' : !P.equip.anel2 ? 'anel2' : null) : !P.equip[I.slot] ? I.slot : null;
  function pega() {
    if (!w || w.classList.contains('hidden')) return; w.classList.add('hidden'); P.protT = time + 4; if (!tem() || S().p[nivel]) return; const n = nivel, G = PRESENTE[n](); S().p[n] = Date.now(); P.equip = P.equip || {}; let vestiu = 0;
    for (const [id, q] of G.i) { const I = ITEMS[id]; if (!I) continue; P.inv[id] = (P.inv[id] || 0) + q; if (I.kind === 'equip' && Vida.podeUsar(id) !== false && (Vida.nivelItem(id) || 1) <= P.lv) { const sl = lugar(I); if (sl) { P.inv[id]--; P.equip[sl] = id; vestiu++; } } }
    P.zeny += G.cr; if (G.titulo && typeof Cos !== 'undefined') try { Cos.ganhar('titulo', TIT); } catch (e) { } P.hp = stats.maxHp(); P.sp = stats.maxSp(); Audio8.sfx('coin'); burst(new THREE.Vector3(P.x, P.y + 1.2, P.z), 0xffd870, 40, 4, 1);
    log(`🎁 <b>${G.t}</b>: ${Premios.html(Object.fromEntries(G.i))} e <b>${num(G.cr)} coroas</b>.${vestiu ? ` ${vestiu === 1 ? 'Uma peça já está vestida' : vestiu + ' peças já estão vestidas'}.` : ''}`, 'gold');
    if (n === 1) log(`✨ <b>Bênção de Chegada:</b> até o nível ${ATE}, todo o XP vale o dobro. Outros presentes esperam nos níveis ${NIVEIS.slice(1).join(', ')}.`, 'gold'); if (n === ATE) log('✨ A <b>Bênção de Chegada</b> terminou: daqui para a frente o XP é o normal.', 'sys');
    try { buildHotbar(); save(); if (typeof Nuvem !== 'undefined' && Nuvem.enviar) setTimeout(() => Nuvem.enviar(typeof Contas !== 'undefined' ? Contas.slot : 0), 800); } catch (e) { }
  }

  // ---------------------------------------------------------------- quando
  let t = 0, caiu = false; const livre = () => !P.dead && !dialogOpen && !['avisos', 'pres', ...(typeof JANELAS !== 'undefined' ? JANELAS : [])].some(id => { const e = document.getElementById(id); return e && !e.classList.contains('hidden') && getComputedStyle(e).display !== 'none'; }) && !inTower(P.z) && !(typeof Gorro !== 'undefined' && Gorro.abrindo) && !mobs.some(m => !m.dead && m.state === 'chase' && Math.hypot(m.x - P.x, m.z - P.z) < 16);
  function cristal() { const g = new THREE.Group(), m = new THREE.Mesh(new THREE.OctahedronGeometry(.9), new THREE.MeshPhongMaterial({ color: 0xffe6a0, emissive: 0xd89020, emissiveIntensity: .7, shininess: 140, specular: 0xffffff, flatShading: true })); m.scale.y = 1.7; g.add(m); return { g }; }
  function update(dt) {
    if (!running || (t -= dt) > 0) return; t = 1; if (P.boas === undefined) P.boas = P.lv <= 10 ? { v: 1, t: Date.now(), p: {} } : { v: 0 }; if (!tem()) return; const n = proximo(); if (!n || P.lv < n || !livre() || (w && !w.classList.contains('hidden'))) return;
    if (!S().t1) { S().t1 = time; t = 3.5; return; } if (n > 1) { banner(`🎁 PRESENTE DO NÍVEL ${n}`); t = 3; setTimeout(() => { if (livre()) abre(n); }, 1600); return; }
    if (caiu) { abre(1); return; } caiu = true; t = 12; if (typeof Gorro !== 'undefined') Gorro.presente({ coisa: cristal, aoVestir: () => { setTimeout(() => { if (tem() && !S().p[1]) abre(1); }, 500); } }); else abre(1);
    if (typeof Anuncio !== 'undefined' && !S().av) { S().av = 1; Anuncio.global({ ic: '🎉', cor: 'verde', tag: 'NOVO HERÓI', titulo: `${P.name} chegou ao Reino!`, sub: `${P.gender === 'f' ? 'Recebam a nova heroína' : 'Recebam o novo herói'} na praça de Solmira.`, seg: 7 }); }
  }
  /* ainda falta abrir o da chegada (a Presença do dia espera por ele, até 45 s) */
  let ch0 = 0; const chegando = () => { if (P.boas === undefined ? P.lv > 10 : !tem()) return false; if (tem() && S().p[1]) return Date.now() - S().p[1] < 75e3;   /* acabou de abrir o presente: deixa a pessoa respirar antes de mais uma janela */ ch0 = ch0 || Date.now(); return Date.now() - ch0 < 45e3 || (w && !w.classList.contains('hidden')); };
  return { xp, update, chegando, abre, pega, NIVEIS, PRESENTE, proximo, tem };
})();
