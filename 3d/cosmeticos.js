// =====================================================================
//  Loja de Visuais (🛍️): só aparência, nenhum bônus em combate.
//  Auras, rastros ao andar, mascotes que seguem você e
//  títulos. Comprados com coroas; ficam na conta da vaga do personagem.
// =====================================================================
'use strict';
const Cos = (() => {
  // [nome, ícone, preço, extra]
  const CAT = {
    aura: { n: 'Auras', ic: '✨', items: {
      dourada: ['Aura Dourada', '🌟', 3000, { c: [0xffd060, 0xfff0b0] }],
      sombria: ['Aura do Cisma', '🌑', 5000, { c: [0x8a40ff, 0x3a0a6a] }],
      gelo: ['Aura de Gelo', '❄️', 5000, { c: [0x9ad8ff, 0xffffff] }],
      fogo: ['Aura de Brasa', '🔥', 6000, { c: [0xff7a30, 0xffd060] }],
      sangue: ['Aura Rubra', '🩸', 8000, { c: [0xc01020, 0xff5a5a] }],
    } },
    rastro: { n: 'Rastros', ic: '👣', items: {
      petalas: ['Pétalas', '🌸', 2000, { c: [0xf08ac8, 0xffc0e0], smoke: true }],
      faiscas: ['Faíscas', '⚡', 3000, { c: [0xbfe4ff, 0xffffff], spark: true }],
      brasas: ['Brasas', '🔥', 3500, { c: [0xff7a30, 0xffb040], spark: true }],
      sombras: ['Fumaça Sombria', '🌫️', 4000, { c: [0x5a2a8a, 0x2a0a3a], smoke: true }],
      estrelas: ['Poeira de Estrelas', '⭐', 5000, { c: [0xffe8a0, 0x9ad8ff], spark: true }],
    } },
    pet: { n: 'Mascotes', ic: '🐾', items: {
      larvinha: ['Larvinha', '🐛', 5000, { img: 'e_larva', h: 0.6 }],
      eco: ['Ecozinho', '👻', 6000, { img: 'e_eco', h: 0.75, float: true }],
      raizinha: ['Raizinha', '🌱', 6000, { img: 'e_raizRast', h: 0.7 }],
      fragmento: ['Fragmentinho', '💠', 9000, { img: 'e_fragmento', h: 0.7, float: true }],
      sombrinha: ['Sombrinha', '🌑', 12000, { img: 'e_sombra', h: 0.8, float: true }],
    } },
    // (cor do nome saiu em 16/11: o nome só muda de cor no PvP, como nas regras antigas — rosa em combate, vermelho PK)
    titulo: { n: 'Títulos', ic: '🏷️', items: {
      andarilho: ['« Andarilho do Reino »', '🥾', 1000, {}],
      sitiante: ['« Senhor do Sítio »', '🌾', 1500, {}],
      cacador: ['« Caçador de Larvas »', '🐛', 2000, {}],
      lenda: ['« Lenda de Solmira »', '🏛️', 4000, {}],
      sombra: ['« Filho do Cisma »', '🌑', 6000, {}],
    } },
    /* 🎅 peças de festa com prazo: só aparecem na loja para quem ganhou, e somem sozinhas em 'ate' (gorro.js) */
    gorro: { n: 'Festa', ic: '🎁', items: {
      natal: ['Gorro de Natal', '🎅', null, { ate: Date.parse('2027-01-01T00:00:00-03:00'), img: 'icones/gorro_natal.webp', ateTxt: 'até 31/12, à meia-noite' }],
    } },
  };
  const S = () => (P.cos = P.cos || { own: {}, eq: {} });
  const key = (c, k) => c + ':' + k;
  /* gorro em uso (null quando não tem, tirou ou o prazo acabou) */
  function gorro() { const st = P && P.cos, k = st && st.eq && st.eq.gorro; if (!k) return null; const G = CAT.gorro.items[k]; if (!G || !st.own[key('gorro', k)]) return null; if (Date.now() < G[3].ate) return k;
    st.eq.gorro = null; delete st.own[key('gorro', k)]; if (typeof log === 'function') log(`🎁 O <b>${G[0]}</b> cumpriu o prazo e voltou para a caixa. <b>Feliz Ano-Novo!</b>`, 'gold'); if (typeof save === 'function') save(); return null; }
  /* o mesmo, lendo um personagem salvo (tela de vagas) */
  const gorroDe = s => { const st = s && s.cos, k = st && st.eq && st.eq.gorro; return k && CAT.gorro.items[k] && st.own && st.own[key('gorro', k)] && Date.now() < CAT.gorro.items[k][3].ate ? k : null; };
  const temFesta = () => Object.entries(CAT.gorro.items).some(([k, v]) => S().own[key('gorro', k)] && Date.now() < v[3].ate);

  // ---------------- janela da loja
  let tab = 'aura';
  function win() {
    let w = $('coswin');
    if (!w) {
      w = document.createElement('div'); w.id = 'coswin'; w.className = 'win hidden'; $('hud').appendChild(w);
      w.addEventListener('click', e => {
        const t = e.target.closest('[data-a]'); if (!t) return; Audio8.sfx('click');
        const [a, v] = [t.dataset.a, t.dataset.v];
        if (a === 'x') return w.classList.add('hidden');
        if (a === 'tab') tab = v;
        if (a === 'buy') buy(tab, v);
        if (a === 'eq') { S().eq[tab] = S().eq[tab] === v ? null : v; apply(); save(); }
        render();
      });
    }
    return w;
  }
  function render() {
    if (tab === 'gorro' && !temFesta()) tab = 'aura'; const c = CAT[tab], st = S();
    const cards = Object.entries(c.items).filter(([k, v]) => st.own[key(tab, k)] || tab !== 'gorro' && (v[2] != null || (v[3] || {}).desafio)).map(([k, [nome, ic, preco, ex = {}]]) => {
      const own = st.own[key(tab, k)], on = st.eq[tab] === k;
      const prev = tab === 'titulo' ? `<small>${nome}</small>` : ex.img ? `<img class="cs-foto" src="${(window.GAME_BASE || '') + 'arte/' + ex.img}" alt="">` : `<span class="cs-ic">${ic}</span>`;
      return `<div class="cs-card${on ? ' on' : ''}"><div class="cs-prev">${prev}</div><b>${tab === 'titulo' ? '' : nome}</b>${ex.ateTxt ? `<small>${ex.ateTxt}</small>` : ''}
        ${own ? `<button data-a="eq" data-v="${k}">${on ? '✅ Usando' : 'Usar'}</button>` : preco == null ? `<button class="off" title="${ex.desafio || ''}">🔒 Desafio</button><small class="cs-dsf">${ex.desafio || ''}</small>` : `<button data-a="buy" data-v="${k}" ${P.zeny < preco ? 'class="off"' : ''}>💰 ${preco.toLocaleString('pt-BR')} cr</button>`}</div>`;
    }).join('');
    win().innerHTML = `<div class="wt">🛍️ Loja de Visuais <small>· ${P.zeny.toLocaleString('pt-BR')} cr</small><span class="x" data-a="x">×</span></div>
      <div class="cs-tabs">${Object.entries(CAT).filter(([k]) => k !== 'pet' && (k !== 'gorro' || temFesta())).map(([k, v]) => `<div class="cs-tab${tab === k ? ' on' : ''}" data-a="tab" data-v="${k}">${v.ic} ${v.n}</div>`).join('')}</div>
      <div class="cs-grid">${cards}</div>
      <div class="cs-note">Só aparência: nada aqui dá vantagem em combate. Toque em "Usar" de novo para tirar.</div>`;
  }
  function open() {
    if (dialogOpen) closeDialog(); ['invwin', 'statwin', 'skillwin', 'bestwin'].forEach(id => $(id) && $(id).classList.add('hidden'));
    render(); win().classList.remove('hidden');
  }
  function buy(c, k) {
    const [nome, , preco] = CAT[c].items[k], st = S();
    if (st.own[key(c, k)] || preco == null) return;                   // exclusivo de desafio: não se compra
    if (P.zeny < preco) { log('Coroas insuficientes!', 'bad'); Audio8.sfx('miss'); return; }
    P.zeny -= preco; st.own[key(c, k)] = 1; st.eq[c] = k; Audio8.sfx('level'); apply(); save();
    log(`🛍️ Comprou <b>${nome}</b>!`, 'gold');
  }

  // ---------------- aparência no mundo
  let pet = null, petKey = '', acc = 0, tAcc = 0;
  const pal = (c, k) => { const v = CAT[c] && CAT[c].items[k]; return v ? v[3] : null; };
  /* o título que aparece embaixo do nome: o escolhido na loja; sem nenhum, o da história (P.title). Até 27/12 o da história cobria sempre o escolhido */
  const escolhido = () => { const k = S().eq.titulo, T = k && CAT.titulo.items[k]; return T ? T[0] : ''; };
  const titulo = () => escolhido() || (P.title ? `« ${P.title} »` : '');
  function apply() {
    const cor = null, t = titulo();
    $('pname').innerHTML = `<span data-c="${cor ? cor.css : ''}" style="${cor ? 'color:' + cor.css : ''}">${P.name}</span>${t ? `<small>${t}</small>` : ''}`;
    $('pname').dataset.h = $('pname').dataset.meu = '';   /* o nome completo (nível, classe e título) se refaz no próximo quadro */
  }
  function update(dt) {
    if (!running || typeof VFX === 'undefined') return;
    const st = S(); if (typeof Chapeus !== 'undefined') Chapeus.update(dt); if (typeof Gorro !== 'undefined') { Gorro.update(dt); if (!P.dead && gorro() && !inTower(P.z)) Gorro.neve(dt); }
    // mascote
    const pk = '';   /* 04/12 (Rone: "tira esse bicho mal feito seguindo a gente"): os mascotes da loja eram desenho em pé no mundo, fora do padrão de arte; saíram */
    if (pk !== petKey) {
      if (pet) { scene.remove(pet.g); pet = null; }
      petKey = pk;
      const d = pal('pet', pk);
      if (d && typeof SpriteKit !== 'undefined' && SpriteKit.ready) {
        const g = new THREE.Group(), a = SpriteKit.actor({ kind: 'one', img: d.img }, { h: d.h, float: d.float });
        g.add(a.root); scene.add(g); pet = { g, a, x: P.x - 1, z: P.z - 1, d, face: 0 };
      }
    }
    if (pet) {
      const tx = P.x - Math.sin(P.face) * 1.5 + Math.cos(P.face) * 0.8, tz = P.z - Math.cos(P.face) * 1.5 - Math.sin(P.face) * 0.8;
      const dx = tx - pet.x, dz = tz - pet.z, dd = Math.hypot(dx, dz), mv = dd > 0.3;
      if (dd > 25) { pet.x = tx; pet.z = tz; }
      else if (mv) { const k = Math.min(1, dt * 3.5); pet.x += dx * k; pet.z += dz * k; pet.face = Math.atan2(dx, dz); }
      pet.g.position.set(pet.x, (inTower(P.z) ? P.y : groundY(pet.x, pet.z)) + (pet.d.float ? 0.4 + Math.sin(time * 3) * 0.15 : 0), pet.z);
      pet.a.update(dt, { face: pet.face, moving: mv });
      pet.g.visible = !P.dead;
    }
    brilho(eu, nivelIrmandade(), P.x, P.y, P.z, dt, !P.dead);
    if (P.dead) return;
    // aura em volta dos pés
    const au = pal('aura', st.eq.aura);
    if (au && (acc += dt) > (TOUCH ? 0.09 : 0.05)) {
      acc = 0; const a = rand(0, TAU), r = rand(0.5, 0.9);
      VFX.particle(new THREE.Vector3(P.x + Math.cos(a) * r, P.y + 0.1, P.z + Math.sin(a) * r), au.c[irand(0, 1)], { size: rand(0.18, 0.3), v: new THREE.Vector3(0, rand(0.8, 1.6), 0), drag: 0.5, life: rand(0.7, 1.1), op: 0.85 });
    }
    // rastro ao andar
    const ra = pal('rastro', st.eq.rastro);
    if (ra && P.moving && (tAcc += dt) > (TOUCH ? 0.07 : 0.04)) {
      tAcc = 0;
      VFX.particle(new THREE.Vector3(P.x + rand(-0.2, 0.2), P.y + 0.15, P.z + rand(-0.2, 0.2)), ra.c[irand(0, 1)], { map: ra.smoke ? VFX.T.smoke : ra.spark ? VFX.T.spark : VFX.T.glow, size: ra.smoke ? 0.6 : 0.25, speed: 0.4, life: rand(0.5, 0.9), grow: ra.smoke ? 1 : 0, spin: true, op: 0.8 });
    }
  }
  // ---------------- Irmandade Eterna: quem veste as peças dos amigos brilha dourado (todos veem)
  // 4 a 7 peças: faíscas douradas; as 8 peças: o corpo todo envolto em luz dourada
  const nivelIrmandade = () => { let n = 0; for (const sl in (P.equip || {})) { const I = ITEMS[P.equip[sl]]; if (I && I.set === 'amigos') n++; } return n >= 8 ? 2 : n >= 4 ? 1 : 0; };
  function brilho(dono, nivel, x, y, z, dt, visivel = true) {
    if (!dono._dour && nivel) {
      const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: VFX.T.glow, color: 0xffc830, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
      scene.add(m); dono._dour = { m, acc: 0 };
    }
    const D = dono._dour; if (!D) return;
    D.m.visible = !!nivel && visivel; if (!nivel || !visivel) return;
    const pul = 1 + Math.sin(time * 3) * 0.08;
    D.m.position.set(x, y + 1.05, z); D.m.scale.set(2.6 * pul * (nivel === 2 ? 1.25 : 0.9), 3.4 * pul * (nivel === 2 ? 1.25 : 0.9), 1);
    D.m.material.opacity = nivel === 2 ? 0.55 : 0.22;
    if ((D.acc += dt) > (nivel === 2 ? (TOUCH ? 0.06 : 0.035) : 0.18)) {
      D.acc = 0; const a = rand(0, TAU), r = rand(0.2, 0.75);
      VFX.particle(new THREE.Vector3(x + Math.cos(a) * r, y + rand(0.1, 1.9), z + Math.sin(a) * r), Math.random() < 0.7 ? 0xffd860 : 0xffffff, { map: VFX.T.spark, size: rand(0.12, 0.24), v: new THREE.Vector3(0, rand(0.6, 1.4), 0), drag: 0.4, life: rand(0.6, 1.0), op: 0.95 });
    }
  }
  const eu = {};
  // para os outros jogadores (presença): o título e o brilho da Irmandade
  function pres() { return { cn: null, ct: escolhido() || null, ir: nivelIrmandade() || null, gr: gorro() }; }
  function init() {
    if (!$('btn-shop')) { const b = document.createElement('button'); b.id = 'btn-shop'; b.title = 'Loja de Visuais'; b.textContent = '🛍️'; b.onclick = open; $('menu').insertBefore(b, $('btn-help')); }
    // o Nome Âmbar (prêmio do Quebra-Chefes) foi colocado sozinho e parecia vermelho de PK: tira uma vez (continua na loja para usar)
    // a cor do nome saiu do jogo: quem comprou recebe as coroas de volta (uma vez)
    const st = S(), PRECO = { ouro: 1500, ceu: 1500, jade: 1500, ametista: 2000, rosa: 2000 };
    if (!st.corDevolvida) { let cr = 0; for (const [k, v] of Object.entries(PRECO)) if (st.own['cor:' + k]) cr += v;
      for (const k of Object.keys(st.own)) if (k.startsWith('cor:')) delete st.own[k];
      st.eq.cor = null; st.corDevolvida = 1; if (cr) { P.zeny += cr; log(`🎨 A cor do nome saiu do jogo (agora o nome só muda de cor no PvP). Você recebeu de volta <b>${cr.toLocaleString('pt-BR')} cr</b>.`, 'gold'); } }
    /* os mascotes de desenho saíram (04/12): quem comprou recebe as coroas de volta, uma vez */
    if (!st.petDevolvido) { let cr = 0; for (const [k, v] of Object.entries(CAT.pet.items)) if (st.own['pet:' + k] && v[2]) cr += v[2];
      st.eq.pet = null; st.petDevolvido = 1; if (cr) { P.zeny += cr; log(`🐾 Os mascotes da loja saíram do jogo (eram desenhos chapados andando atrás de você). Você recebeu de volta <b>${cr.toLocaleString('pt-BR')} coroas</b>.`, 'gold'); save(); } }
    if (typeof Desafios !== 'undefined' && Desafios.repor) Desafios.repor();
    if (st.gorroPend) { const k = st.gorroPend; st.gorroPend = null; if (st.own[key('gorro', k)] && Date.now() < CAT.gorro.items[k][3].ate) st.eq.gorro = k; }   /* fechou o jogo no meio da caixa de presente: já entra com o gorro */
    apply();
  }
  // visuais exclusivos dos Desafios (desafios.js): aparecem na loja com 🔒 e só se ganham cumprindo o desafio
  function exclusivo(c, k, nome, ic, ex) { CAT[c].items[k] = [nome, ic, null, ex || {}]; }   /* 27/12: sem o último dado (títulos da festa e de fundador) a aba Títulos não abria */
  function ganhar(c, k) { const st = S(); st.own[key(c, k)] = 1; if (c !== 'cor') st.eq[c] = k; apply(); save(); }   // cor do nome: a pessoa escolhe se quer usar
  const tem = (c, k) => !!S().own[key(c, k)];
  function dar(c, k) { S().own[key(c, k)] = 1; }
  return { titulo, gorro, gorroDe, init, open, update, apply, pres, exclusivo, ganhar, dar, tem, brilho, nivelIrmandade, CAT };
})();
