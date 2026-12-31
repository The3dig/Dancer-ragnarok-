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
  /* 27/12: a mesma moldura, o mesmo palco e as mesmas fotos da Loja do Reino (vitrine.js). Aura e rastro aparecem no SEU herói; título é uma placa
     com símbolo pintado, e no palco ele fica embaixo do nome, como no jogo. Preços e o que cada um tem são os mesmos */
  const B = () => window.GAME_BASE || '', im = (n, c = '', x = '') => `<img class="${c}" src="${B()}arte/${n}.webp" alt="" decoding="sync"${x}>`, fmt = n => n.toLocaleString('pt-BR'), CR = () => im('ui/ic_moedas');
  const ABA = { aura: ['ic_faisca', 'Auras'], rastro: ['st_speed', 'Rastros'], titulo: ['ic_selo', 'Títulos'], gorro: ['ic_presente', 'Festa'] };
  /* símbolo pintado de cada título (3d/arte/ui). Título novo sem linha aqui usa o brasão */
  const SIMB = { andarilho: 'btn_bag', sitiante: 'inv_sitio', cacador: 'btn_best', lenda: 'selo_solmira', sombra: 'ic_noite', flagelo: 'ic_verme', alfa: 'ic_lobo', quebra: 'st_dps', algoz: 'ic_caveira', lanca: 'st_atk', memoria: 'ic_olho_eco', amigo_nosfe: 'ic_lua', amigo_rivas: 'selo_kharum', ponte: 'dg_catacumbas',
    amigo_skye: 'ic_adaga', amigo_temmer: 'inv_equip', amigo_sacer: 'ic_sino', amigo_urakin: 'btn_evo', amigo_ludi: 'slot_luvas', amigo_imperium: 'ic_coroa', amigo_balhulk: 'ic_passaro', fundo: 'ic_galaxia', carrasco: 'dg_arena', comodo: 'ic_anzol', colecionador: 'slot_capacete', cabecafeita: 'slot_capacete', guardachapeus: 'ic_livro', nenhumigual: 'btn_manual',
    festa50: 'ic_presente', aniv50: 'ic_coroa', leitor_fim: 'ic_livro', fundador: 'btn_recordes', da_historia: 'btn_missoes2',
    /* os do Livro do Colecionador (livro.js): o símbolo da aba */
    livro_chapeus: 'slot_capacete', livro_pets: 'ic_pegada', livro_armas: 'slot_arma', livro_armaduras: 'slot_armadura', livro_joias: 'slot_joia', livro_cartas: 'inv_cartas',
    livro_reliquias: 'ic_olho_eco', livro_montaria: 'ic_passaro', livro_materiais: 'inv_material', livro_outros: 'inv_usaveis', livro_tudo: 'btn_manual', livro_moveis: 'btn_moveis',
    rank_e: 'rank_e', rank_d: 'rank_d', rank_c: 'rank_c', rank_b: 'rank_b', rank_a: 'rank_a', rank_s: 'rank_s', rank_sm: 'rank_sm' };
  const HIST = 'da_historia', limpo = t => String(t || '').replace(/^«\s*|\s*»$/g, '');
  let tab = 'aura', sel = null, correndo = null;
  const lista = () => { const st = S(), L = Object.entries(CAT[tab].items).filter(([k, v]) => st.own[key(tab, k)] || tab !== 'gorro' && (v[2] != null || (v[3] || {}).desafio)); if (tab === 'titulo' && P.title) L.unshift([HIST, [`« ${P.title} »`, '', null, {}]]);
    return L; };
  const temEste = k => k === HIST || !!S().own[key(tab, k)], emUso = k => tab === 'titulo' && k === HIST ? !escolhido() : S().eq[tab] === k;
  /* o que o palco mostra: o que você já usa, com a peça escolhida no lugar */
  const roupa = (anda, limpa) => { const e = S().eq, o = { skin: typeof Loja !== 'undefined' ? Loja.meu() : null, aura: limpa ? null : e.aura || null, rastro: limpa ? null : e.rastro || null, anda }; if (tab === 'aura' || tab === 'rastro') o[tab] = sel; if (tab === 'gorro') o.chapeu = sel; return o; };
  function win() {
    let w = $('coswin');
    if (!w) {
      w = document.createElement('div'); w.id = 'coswin'; w.className = 'hidden'; document.body.appendChild(w); Vitrine.moldura(w, 'Loja de Visuais', 'btn_shop');
      w.addEventListener('pointerdown', e => e.stopPropagation());
      w.addEventListener('click', e => {
        if (e.target === w) return fecha(); const q = s => e.target.closest(s); if (q('[data-fechar]')) { Audio8.sfx('click'); return fecha(); } if (q('[data-anda]')) { Audio8.sfx('click'); correndo = !anda(); return palco(); }
        const t = q('[data-a]'); if (!t) return; Audio8.sfx('click'); const [a, v] = [t.dataset.a, t.dataset.v];
        if (a === 'tab') { tab = v; sel = null; correndo = null; w.querySelector('.vt-pag').scrollTop = 0; }
        if (a === 'sel') { sel = v; for (const c of w.querySelectorAll('.sel')) c.classList.remove('sel'); t.classList.add('sel'); return ficha(); }
        if (a === 'buy') buy(tab, v);
        if (a === 'eq') { S().eq[tab] = v === HIST || S().eq[tab] === v ? null : v; apply(); save(); }
        render();
      });
    }
    return w;
  }
  const fecha = () => { const w = $('coswin'); if (w) w.classList.add('hidden'); Vitrine.larga(); };
  const anda = () => correndo === null ? tab === 'rastro' : correndo, palco = () => Vitrine.mostra(roupa(anda()));
  function carta([k, [nome, , preco, ex = {}]]) {
    const own = temEste(k), on = emUso(k), s = k === sel ? ' sel' : '', pe = own ? on ? ['usa', 'Usando'] : ['seu', 'Seu'] : preco == null ? ['trava', 'Desafio'] : ['', CR() + fmt(preco)];
    if (tab === 'titulo') return `<button class="vt-tt${s}${own || preco != null ? '' : ' trava'}" data-a="sel" data-v="${k}">${im('ui/' + (SIMB[k] || 'ic_guilda'))}<span><b>${limpo(nome)}</b><small>${k === HIST ? 'Da sua história' : own ? 'É seu' : preco == null ? ex.desafio : CR() + fmt(preco)}</small></span>${own ? `<em class="${on ? 'usa' : ''}">${on ? 'Usando' : 'Seu'}</em>` : ''}</button>`;
    const foto = tab === 'gorro' ? { chapeu: k } : tab === 'rastro' ? { rastro: k, anda: true } : { aura: k }; foto.skin = typeof Loja !== 'undefined' ? Loja.meu() : null;
    return `<button class="vt-c${s}${own || preco != null ? '' : ' trava'}" data-a="sel" data-v="${k}"${ex.c ? ` style="--r:#${ex.c[0].toString(16).padStart(6, '0')}"` : ''}><span>${Vitrine.foto(foto)}</span><b>${nome}</b><div class="vt-pr ${pe[0]}">${pe[1]}</div></button>`;
  }
  function ficha() {
    const w = win(), it = lista().find(([k]) => k === sel); if (!it) return; const [k, [nome, , preco, ex = {}]] = it, own = temEste(k), on = emUso(k), falta = preco != null && P.zeny < preco, B1 = (a, t, c = '') => `<button class="vt-b ${c}" data-a="${a}" data-v="${k}">${t}</button>`;
    const oque = tab === 'aura' ? 'Aura em volta dos pés' : tab === 'rastro' ? 'Rastro ao andar' : tab === 'titulo' ? 'Aparece embaixo do seu nome' : ex.ateTxt ? `De festa, ${ex.ateTxt}` : 'De festa', bot = own ? on ? k === HIST ? '' : B1('eq', 'Tirar', 'roxo') : B1('eq', 'Usar', 'ouro') : preco == null ? '' : B1('buy', falta ? `Faltam ${CR()}${fmt(preco - P.zeny)}` : `Comprar por ${CR()}${fmt(preco)}`, falta ? 'nao' : 'ouro');
    const nm = w.querySelector('.vt-nome'); nm.classList.toggle('tit', tab === 'titulo'); Vitrine.poe(w, '.vt-nome', Vitrine.nome(tab === 'titulo' ? nome : undefined));
    Vitrine.poe(w, '.vt-f', `<h3>${limpo(nome)}</h3><small>${oque}</small>${!own && preco == null ? `<p>Só se ganha no desafio<br><b>${ex.desafio}</b></p>` : k === HIST ? '<p>É o título que a sua história te deu. Vale quando nenhum outro está escolhido.</p>' : ''}<div class="vt-ac">${bot}</div>`); palco();
  }
  function render() {
    if (tab === 'gorro' && !temFesta()) { tab = 'aura'; sel = null; } const w = win(), L = lista(), st = S(), pg = w.querySelector('.vt-pag'), sc = pg.scrollTop; if (!L.some(([k]) => k === sel)) { const u = L.find(([k]) => emUso(k)); sel = (u || L[0])[0]; }
    Vitrine.poe(w, '.vt-saldo', `<span>${CR()}<b>${fmt(P.zeny)}</b></span>`); w.querySelector('.vt-m').classList.add('tres');
    Vitrine.poe(w, '.vt-abas', Object.keys(ABA).filter(k => k !== 'gorro' || temFesta()).map(k => `<button class="vt-aba" data-a="tab" data-v="${k}">${im('ui/' + ABA[k][0])}<span>${ABA[k][1]}</span></button>`).join('')); for (const b of w.querySelectorAll('.vt-aba')) b.classList.toggle('on', b.dataset.v === tab);
    const venda = L.filter(([k, v]) => v[2] != null || k === HIST || !(v[3] || {}).desafio), des = L.filter(x => !venda.includes(x)).sort((a, b) => temEste(b[0]) - temEste(a[0])), g = l => `<div class="${tab === 'titulo' ? 'vt-tg' : 'vt-g'}">${l.map(carta).join('')}</div>`, meus = des.filter(([k]) => temEste(k)).length;
    Vitrine.poe(w, '.vt-pag', `<p class="vt-r">Só aparência: nada aqui dá vantagem na luta. Toque para ver no seu herói.</p>${venda.length ? g(venda) : ''}${des.length ? `<div class="vt-t"><h3>Dos desafios</h3><small>${meus} de ${des.length}</small></div>${g(des)}` : ''}`); pg.scrollTop = sc; ficha();
  }
  function open() {
    if (dialogOpen) closeDialog(); const w = win(); if (typeof fecharJanelas === 'function') fecharJanelas('coswin'); w.classList.remove('hidden'); Vitrine.entra(w); sel = null; correndo = null; w.querySelector('.vt-pag').scrollTop = 0; render();
  }
  function buy(c, k) {
    const [nome, , preco] = CAT[c].items[k], st = S();
    if (st.own[key(c, k)] || preco == null) return;                   // exclusivo de desafio: não se compra
    if (P.zeny < preco) { log('Coroas insuficientes!', 'bad'); Audio8.sfx('miss'); return; }
    P.zeny -= preco; st.own[key(c, k)] = 1; st.eq[c] = k; Audio8.sfx('level'); apply(); save();
    log(`🛍️ Comprou <b>${nome}</b>!`, 'gold');
  }

  // ---------------- aparência no mundo
  let pet = null, petKey = '';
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
    const st = S(); if (typeof Chapeus !== 'undefined') Chapeus.update(dt); if (typeof Atributos !== 'undefined') Atributos.update(dt); if (typeof Gorro !== 'undefined') { Gorro.update(dt); if (!P.dead && gorro() && !inTower(P.z)) Gorro.neve(dt); }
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
    pinga(eu, st.eq, P.x, P.y, P.z, P.moving, dt);
  }
  /* aura em volta dos pés e rastro ao andar. d guarda o relógio de quem usa; solta é quem desenha: o mundo (VFX) ou o palco da loja (vitrine.js) */
  function pinga(d, eq, x, y, z, andando, dt, solta) {
    solta = solta || VFX.particle; const au = pal('aura', eq.aura), ra = pal('rastro', eq.rastro);
    if (au && (d.acc = (d.acc || 0) + dt) > (TOUCH ? 0.09 : 0.05)) {
      d.acc = 0; const a = rand(0, TAU), r = rand(0.5, 0.9);
      solta(new THREE.Vector3(x + Math.cos(a) * r, y + 0.1, z + Math.sin(a) * r), au.c[irand(0, 1)], { size: rand(0.18, 0.3), v: new THREE.Vector3(0, rand(0.8, 1.6), 0), drag: 0.5, life: rand(0.7, 1.1), op: 0.85 });
    }
    if (ra && andando && (d.tAcc = (d.tAcc || 0) + dt) > (TOUCH ? 0.07 : 0.04)) {
      d.tAcc = 0;
      solta(new THREE.Vector3(x + rand(-0.2, 0.2), y + 0.15, z + rand(-0.2, 0.2)), ra.c[irand(0, 1)], { map: ra.smoke ? VFX.T.smoke : ra.spark ? VFX.T.spark : VFX.T.glow, size: ra.smoke ? 0.6 : 0.25, speed: 0.4, life: rand(0.5, 0.9), grow: ra.smoke ? 1 : 0, spin: true, op: 0.8 });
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
  function pres() { return { cn: null, ct: escolhido() || null, ir: nivelIrmandade() || null, go: gorro() }; }   /* 31/12: o gorro ia como "gr", que é também o nome da resposta do grupo (grupo.js) e vem depois: era apagado, e ninguém via o gorro de ninguém */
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
  return { titulo, pinga, gorro, gorroDe, init, open, update, apply, pres, exclusivo, ganhar, dar, tem, brilho, nivelIrmandade, CAT };
})();
