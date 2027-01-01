// =====================================================================
//  👑 Painel de MVP e mini-chefes (ideia do Ludi, como o "Show MINI" do Ragnarok):
//  todos os chefes do mundo, o nível, o mapa, se está vivo, quanto falta para renascer,
//  quem matou por último e o que ele pode soltar. Botão "Ir até lá" leva o personagem.
//  O servidor guarda quem matou e quando (o mesmo para todos os jogadores).
// =====================================================================
'use strict';
const MVP = (() => {
  let estado = {}, pedidoT = 0, aberto = null;
  // os chefes que nascem no mapa (id do servidor = "<índice do spawn>-<n>")
  function lista() {
    const out = [];
    SPAWNS.forEach((sp, si) => {
      const D = MOBDEF[sp.type]; if (!D || !(D.boss || D.mini) || D.world) return;
      for (let i = 0; i < sp.n; i++) {
        const x = sp.at ? sp.at.x : (sp.area[0] + sp.area[1]) / 2, z = sp.at ? sp.at.z : (sp.area[2] + sp.area[3]) / 2;
        out.push({ id: si + '-' + i, type: sp.type, D, x, z, mapa: nomeLugar(x, z), mvp: !!D.boss && !D.mini });
      }
    });
    return out.sort((a, b) => a.D.lv - b.D.lv);
  }
  function nomeLugar(x, z) { try { const zn = ZONES[zoneOf(x, z)]; return zn ? zn.name : '?'; } catch (e) { return '?'; } }
  const tempo = ms => { const s = Math.max(0, Math.round(ms / 1000)); if (s >= 86400) return `${Math.floor(s / 86400)}d ${Math.floor(s % 86400 / 3600)}h`; const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), ss = s % 60; return h ? `${h}h ${m}min` : m ? `${m}min ${ss}s` : `${ss}s`; };
  function pedir() {
    if (typeof Net === 'undefined' || !Net.send || Date.now() - pedidoT < 1500) return; pedidoT = Date.now();
    Net.send({ t: 'mvps', ids: [...lista().map(o => o.id), ...(typeof Chefes !== 'undefined' && Chefes.BOSSES ? Object.keys(Chefes.BOSSES).map(k => 'fb:' + k) : []), ...(typeof Alfas !== 'undefined' && Alfas.BASE ? Alfas.BASE.map(t => 'al:' + t) : []), 'vm:verme', 'cx:cataRei', 'cx:cataGuardiao'] });
  }
  function init() {
    // 📣 um MVP de verdade caiu em algum lugar do mundo: todos ficam sabendo (pedido do Rone); dá para ir até lá
    if (typeof Net !== 'undefined' && Net.on) Net.on('mvpcaiu', m => {
      const eu = m.matou === P.name, nome = String(m.nome || 'Um MVP'), x = +m.x, z = +m.z;
      log(`👑 <b>${eu ? 'Você' : m.matou}</b> derrotou o MVP <b>${nome}</b>${m.lugar ? ` (${m.lugar})` : ''}!`, 'gold');
      if (typeof Anuncio === 'undefined') return;
      Anuncio.mostrar({ ic: '👑', cor: 'sangue', tag: 'MVP DERROTADO', titulo: eu ? `Você derrotou ${nome}!` : `${m.matou} derrotou ${nome}!`, sub: `${m.lugar || ''}${eu ? '' : '. Fora das cidades vale PvP (botão 🗡️): quem quiser disputar, corre!'}`, seg: 9, som: 'boom',
        ...(eu || !isFinite(x) ? {} : { botao: '🧭 Ir até lá', acao: () => { if (P.dead) return; P.caca = null; P.qGo = { x, z, name: nome }; if (typeof autoStart === 'function') autoStart(); } }) });
    });
    if (typeof Net !== 'undefined' && Net.on) Net.on('mvps', m => { const dif = Date.now() - (m.agora || Date.now()); Net.dif = dif; if (!(m.l || []).length) return; estado = {}; for (const o of m.l || []) estado[o.id] = { ...o, volta: o.volta ? o.volta + dif : 0, quando: o.quando ? o.quando + dif : 0 }; if (aberto) render(); });
    const menu = document.getElementById('menu');
    if (menu && !document.getElementById('btn-mvp')) {
      const b = document.createElement('button'); b.id = 'btn-mvp'; b.title = 'MVP e chefes'; b.textContent = '👑';
      b.onclick = e => { e.stopPropagation(); Audio8.sfx('click'); abrir(); };
      const mais = document.getElementById('btn-mais'); menu.insertBefore(b, mais || null);
    }
    setInterval(() => {
      if (!aberto) return;
      const w = document.getElementById('mvpwin'); if (!w || w.classList.contains('hidden')) { aberto = null; return; }   // fechou ou abriu outra janela: para de atualizar
      pedir(); desenhar();
    }, 1000);
  }
  function statusDe(o) {
    const local = mobs.find(m => m.nid === o.id && !m.dead), s = estado[o.id];
    if (local) return { vivo: true, hp: Math.round(local.hp / local.maxHp * 100), txt: `🟢 <b>Vivo</b> · ${Math.round(local.hp / local.maxHp * 100)}% de vida` };
    if (s && s.vivo) return { vivo: true, hp: s.hp, txt: `🟢 <b>Vivo</b> · ${s.hp}% de vida` };
    if (s && s.volta) { const f = s.volta - Date.now(); return { vivo: false, txt: f > 0 ? `⏳ Renasce em <b>${tempo(f)}</b>` : '⏳ Renascendo...' }; }
    return { vivo: false, txt: '❔ Sem notícia' };
  }
  // 📸 foto de cada chefe e alfa (pedido da Lady Ingrid): o próprio modelo do jogo, fotografado de frente e guardado
  const FOTO = { kravenox: (window.GAME_BASE || '') + 'arte/ui/silencio_retrato.webp' }   /* o chefe do topo agora é o Primeiro Silêncio: retrato pintado no Gemini (Rone 07/12) */, fila = new Set(); let rt = null;
  const FOTO3D = {};
  /* o bicho como ele é no jogo (sem o retrato pintado), em tamanho maior: palco do Bestiário */
  function foto3d(tipo) { if (tipo in FOTO3D) return FOTO3D[tipo]; const g = FOTO[tipo], tinha = tipo in FOTO; delete FOTO[tipo]; soModelo = true; let u = ''; try { u = fotoMob(tipo); } finally { soModelo = false; if (tinha) FOTO[tipo] = g; else delete FOTO[tipo]; } return (FOTO3D[tipo] = u); }
  let soModelo = false;
  function fotoMob(tipo) {
    if (tipo in FOTO) return FOTO[tipo];
    { const pt = !soModelo && typeof Icones !== 'undefined' && Icones.retrato && Icones.retrato(tipo); if (pt) return (FOTO[tipo] = pt); }   /* 22/12: retrato pintado */
    let url = '';
    try {
      const N = soModelo ? 320 : 128; if (!rt || rt.width !== N) { if (rt) rt.dispose(); rt = new THREE.WebGLRenderTarget(N, N, { samples: renderer.capabilities.isWebGL2 ? 4 : 0 }); rt.texture.encoding = THREE.sRGBEncoding; }
      const cena = new THREE.Scene(); cena.add(new THREE.HemisphereLight(0xffffff, 0x8a7a6a, 1.0)); const sol = new THREE.DirectionalLight(0xffffff, 0.8); sol.position.set(3, 5, 6); cena.add(sol);
      const r = mobModel(tipo); cena.add(r.g);
      const fake = { moving: false, swing: 0, flash: 0, face: 0, seed: 1 }; try { if (r.anim) r.anim(fake, 1); if (r.spr && r.spr.update) r.spr.update(0.016, { face: 0, moving: false }); } catch (e) { }
      r.g.updateMatrixWorld(true);
      const bx = new THREE.Box3().setFromObject(r.g);
      if (!bx.isEmpty()) {
        const ctr = bx.getCenter(new THREE.Vector3()), tam = bx.getSize(new THREE.Vector3()), raio = Math.max(tam.x, tam.y, tam.z * 0.75) * 0.6 + 0.05;
        const cam = new THREE.PerspectiveCamera(30, 1, 0.05, 500), d = raio / Math.sin(Math.PI / 12);
        cam.position.set(ctr.x + d * 0.35, ctr.y + d * 0.2, ctr.z + d * 0.92); cam.lookAt(ctr);
        const antes = renderer.getRenderTarget(), cor = renderer.getClearColor(new THREE.Color()), alfa = renderer.getClearAlpha();
        renderer.setRenderTarget(rt); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(cena, cam);
        const px = new Uint8Array(N * N * 4); renderer.readRenderTargetPixels(rt, 0, 0, N, N, px); renderer.setRenderTarget(antes); renderer.setClearColor(cor, alfa);
        const c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'), im = x.createImageData(N, N);
        for (let y = 0; y < N; y++) im.data.set(px.subarray((N - 1 - y) * N * 4, (N - y) * N * 4), y * N * 4);
        x.putImageData(im, 0, 0); url = c.toDataURL();
      }
      cena.remove(r.g); if (r.spr && r.spr.dispose) r.spr.dispose();
    } catch (e) { url = ''; }
    return (FOTO[tipo] = url);
  }
  // ícone da lista: a foto, ou o emoji enquanto a foto não foi tirada (tira algumas por vez)
  const icone = (tipo, em) => { if (FOTO[tipo]) return `<span class="mvp-ic"><img src="${FOTO[tipo]}"></span>`; if (!(tipo in FOTO)) fila.add(tipo); return `<span class="mvp-ic">${em}</span>`; };
  const fotoGrande = tipo => { const u = fotoMob(tipo); return u ? `<img class="mvp-foto" src="${u}">` : ''; };
  function tirarFila() { let n = 0; for (const t of fila) { fila.delete(t); fotoMob(t); if (++n >= 4) break; } return n; }
  // =====================================================================
  //  🖥️ painel em tela cheia (pedido do Rone, 04/12, no jeito do Ragnarok novo):
  //  abas do lado, o cartão grande do chefe escolhido no meio e a lista com os drops à direita
  // =====================================================================
  const ABAS = [
    { id: 'mvp', ic: '👑', img: 'btn_mvp', nome: 'MVP' }, { id: 'mini', ic: '💀', img: 'ic_caveira', nome: 'Mini' }, { id: 'alfa', ic: '⭐', img: 'ic_lobo', nome: 'Alfas' },
    { id: 'kvx', ic: '☠️', img: 'btn_silencio', nome: 'Silêncio' }, { id: 'noite', ic: '🌑', img: 'ic_noite', nome: 'Noite Vermelha' }, { id: 'verme', ic: '🐛', img: 'ic_verme', nome: 'Cratera' }, { id: 'cata', ic: '⚰️', img: 'ic_lanterna', nome: 'Catacumba' }];
  let aba = 'mvp', sel = null;
  const EXP = {
    mvp: '<b>Chefes de campo (MVP):</b> aparecem de 2 em 2 horas, sempre na mesma ordem, para todos ao mesmo tempo, e ficam 17 min. Vida enorme e dividida: junte um grupo.',
    mini: '<b>Chefes do mapa:</b> moram sempre no mesmo lugar e renascem sozinhos depois de um tempo. São mais fracos que os MVP e dá para caçar com poucos.',
    alfa: '<b>Alfas:</b> versões maiores dos bichos comuns, só para você. Cada um mora sempre no mesmo lugar, espera por você e renasce 10 minutos depois de cair.',
    kvx: '<b>O Primeiro Silêncio:</b> desce no topo (90 andares) da Torre do Cisma, todo sábado das 20h às 2h (Brasília). Precisa de muita gente: 8 na arena quebram o escudo.',
    noite: '<b>O Primeiro Devorador:</b> todo dia às 12h, 17h e 22h o céu fica vermelho e ele pousa num mapa aberto, por 20 minutos. A vida é uma só para o Reino inteiro e ele se ajusta ao seu nível: todo mundo pode bater. Toque nas três memórias azuis para abrir a carapaça.',
    verme: '<b>Verme Colossal:</b> dorme no Fundo do Abismo, na Cratera do Cisma. Acorda de 15 em 15 dias, no domingo às 20h, e fica 2 horas.',
    cata: '<b>Catacumbas:</b> 10 andares, cada um com o seu Guardião, e o Rei no salão do trono do último. Cada um tem o seu: renascem 5 min (Guardião) e 10 min (Rei) depois.'
  };
  const dropsIds = D => (D && D.drops || []).filter(([id]) => ITEMS[id] && !/^(red|blue|red_g)$/.test(id)).map(([id, ch]) => [id, ch]);
  const icItem = id => typeof Icones !== 'undefined' && ITEMS[id].img ? Icones.html(id) : `<span>${ITEMS[id].ic || '•'}</span>`;
  const quandoTxt = q => q ? `, há ${tempo(Date.now() - q)}` : '';
  const irPara = (x, z, nome) => () => { fechar(); if (P.dead) return; P.caca = null; P.qGo = { x, z, name: nome }; if (typeof autoStart === 'function') autoStart(); log(`🧭 Indo até <b>${nome}</b> (${nomeLugar(x, z)}).`, 'sys'); };
  // cada aba vira uma lista de "cartões" iguais: foto, nome, nível, onde, se está vivo, quem matou por último, drops
  function itens() {
    const out = [];
    if (aba === 'mvp') {
      const AG = typeof Chefes !== 'undefined' && Chefes.agenda ? Chefes.agenda() : [];
      AG.sort((a, b) => (b.vivo - a.vivo) || ((a.prox ? a.prox.em : 9e9) - (b.prox ? b.prox.em : 9e9))).forEach(o => { const h = estado['fb:' + o.k] || {}, [x, z] = o.spot;
        out.push({ k: 'fb:' + o.k, foto: o.k, em: '👑', nome: o.B.name, lv: o.B.lv, lugar: o.vivo ? nomeLugar(x, z) : o.B.where, vivo: o.vivo, hp: o.hp, D: MOBDEF[o.k],
          tempo: o.vivo ? ['VIVO', 'sai em ' + tempo(o.fim)] : o.prox ? ['aparece em', tempo(o.prox.em), 'às ' + new Date(Date.now() + o.prox.em).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })] : ['❔'],
          status: o.vivo ? `🟢 <b>Vivo agora</b> em ${nomeLugar(x, z)}${o.hp ? ` · ${o.hp}% de vida` : ''}. Vai embora em <b>${tempo(o.fim)}</b>.` : o.prox ? `💀 Não está no mundo. Aparece em <b>${tempo(o.prox.em)}</b>, em ${nomeLugar(o.prox.spot[0], o.prox.spot[1])}.` : '❔ Sem horário.',
          matou: h.matou, quando: h.quando, vidaTxt: `❤️ ${o.B.hp.toLocaleString('pt-BR')} de vida (dividida entre todos) · ⚔️ ${o.B.atk}`, ir: irPara(x, z, o.B.name) }); });
    } else if (aba === 'mini') {
      lista().forEach(o => { const st = statusDe(o), h = estado[o.id] || {}, f = h.volta ? h.volta - Date.now() : 0;
        out.push({ k: o.id, foto: o.type, em: o.mvp ? '👑' : '💀', nome: o.D.name, lv: o.D.lv, lugar: o.mapa, vivo: st.vivo, hp: st.hp, D: o.D, tag: o.mvp ? 'Chefe' : 'Mini',
          tempo: st.vivo ? ['VIVO', (st.hp || 100) + '% de vida'] : f > 0 ? ['renasce em', tempo(f)] : ['❔', 'sem notícia'],
          status: st.txt, matou: h.matou, quando: h.quando, vidaTxt: `❤️ ${o.D.hp.toLocaleString('pt-BR')} de vida · ⚔️ ${o.D.atk}`, ir: irPara(o.x, o.z, o.D.name) }); });
    } else if (aba === 'alfa') {
      /* 01/01: cada alfa tem o seu relógio (alfas.js). Primeiro os vivos que servem ao seu nível, do mais forte ao mais fraco; depois os vivos fortes demais; no fim os que caíram, pelo tempo que falta */
      const A = typeof Alfas !== 'undefined' ? Alfas : null, ordem = t => A.vivo(t) ? (A.aguenta(t) ? 1e3 - MOBDEF['alfa_' + t].lv : 2e3 + MOBDEF['alfa_' + t].lv) : 1e4 + A.falta(t);
      (A ? [...A.BASE].sort((a, b) => ordem(a) - ordem(b)) : []).forEach(t => { const D = MOBDEF['alfa_' + t], q = A.toca(t), f = A.falta(t), vivo = f <= 0, ok = A.aguenta(t), h = estado['al:' + t] || {}, m = mobs.find(o => o.type === 'alfa_' + t && !o.dead), hp = m ? Math.max(1, Math.round(m.hp / m.maxHp * 100)) : 100;
        const d = !inTower(P.z) && mapaDe(P.x, P.z) === q.reg ? ` a <b>${Math.round(Math.hypot(A.pos(t).x - P.x, A.pos(t).z - P.z))} m</b> de você` : '';
        out.push({ k: 'al:' + t, foto: 'alfa_' + t, em: '⭐', nome: D.name, lv: D.lv, lugar: q.nome, vivo, hp, D,
          tempo: vivo ? ['VIVO', hp + '% de vida', q.nome] : ['renasce em', tempo(f), q.nome],
          status: vivo ? `🟢 <b>Vivo</b>, esperando em <b>${q.nome}</b>${d}.${ok ? '' : ' Ainda é forte para você.'}` : `⏳ Renasce em <b>${tempo(f)}</b>, no mesmo lugar: <b>${q.nome}</b>.`,
          matou: h.matou, quando: h.quando, vidaTxt: `❤️ ${D.hp.toLocaleString('pt-BR')} de vida · ⚔️ ${D.atk} · só para você`, ir: () => { fechar(); A.ir(t); } }); });
    } else if (aba === 'kvx') {
      const D = MOBDEF.kravenox, I = typeof Kvx !== 'undefined' && Kvx.info ? Kvx.info() : {};
      out.push({ k: 'kvx', foto: 'kravenox', em: '🤫', nome: 'O Primeiro Silêncio', lv: D.lv, lugar: 'Topo da Torre do Cisma', vivo: !!I.acordado, D, tag: 'Chefe do mundo',
        tempo: I.acordado ? ['ACORDADO', 'até ' + tempo(I.fim)] : ['acorda em', tempo(I.prox || 0)],
        status: I.acordado ? `🔴 <b>Acordado agora!</b> Vai dormir em <b>${tempo(I.fim)}</b>. Suba a Torre do Cisma até o topo.` : I.morto ? `✅ <b>Derrotado esta semana.</b> Acorda de novo em <b>${tempo(I.prox || 0)}</b> (sábado, 20h).` : `💤 Dormindo. Acorda no sábado às 20h: faltam <b>${tempo(I.prox || 0)}</b>.`,
        matou: I.por || (estado['kvx'] || {}).matou, quando: 0, vidaTxt: `❤️ ${D.hp.toLocaleString('pt-BR')} de vida · ⚔️ ${D.atk} · escudo cai com 8 na arena`, ir: irPara(TOWER.x, TOWER.z + 14, 'a Torre do Cisma') });
    } else if (aba === 'noite' && typeof Devorador !== 'undefined') {
      const I = Devorador.info(), D = { ...MOBDEF[Devorador.TIPO], drops: [['carta_' + Devorador.TIPO, .05], ['fragmento_dourado', .35], ['frag_fenda', 1], ['frag_cisma', 1], ['frag_carta', 1]] };
      out.push({ k: 'noite', foto: Devorador.TIPO, em: '🌑', nome: Devorador.NOME, lv: '10 a 300', lugar: I.lugar[0], vivo: I.ativo, D, tag: 'Chefe do mundo', tempo: I.ativo ? ['NO CHÃO', I.vida ? 'vida ' + I.vida + '%' : 'agora'] : ['pousa em', tempo(I.prox.em)],
        status: I.ativo ? `🔴 <b>Está no chão agora</b>, em <b>${I.lugar[0]}</b>. Vai embora em <b>${tempo(I.resta * 1000)}</b>.` : `${I.caiu ? '✅ <b>Já caiu nesta noite.</b> ' : ''}💤 Pousa às <b>${I.prox.hora}h</b>, em <b>${I.prox.lugar[0]}</b>: faltam <b>${tempo(I.prox.em)}</b>.`,
        matou: null, quando: 0, vidaTxt: '❤️ a vida é a mesma para todos os jogadores · ⚔️ ele bate no seu nível', ir: irPara(I.ativo ? I.x : I.prox.lugar[1], I.ativo ? I.z : I.prox.lugar[2], I.ativo ? Devorador.NOME : I.prox.lugar[0]) });
    } else if (aba === 'verme') {
      const D = MOBDEF.vermeColosso, V = typeof Verme !== 'undefined' ? Verme : null, ac = V && V.acordado(), h = estado['vm:verme'] || {}, f = V ? V.proximo() - Date.now() : 0;
      out.push({ k: 'vm:verme', foto: 'vermeColosso', em: '🐛', nome: D.name, lv: D.lv, lugar: 'Fundo do Abismo (Cratera)', vivo: !!ac, D, tag: 'Chefe do mundo',
        tempo: ac ? ['ACORDADO', 'por 2 horas'] : ['acorda em', tempo(f)],
        status: ac ? '🔴 <b>Acordado agora!</b> Desça o Abismo pela Cratera do Cisma até o Fundo.' : `💤 Dormindo sob o Fundo. Acorda de novo em <b>${tempo(f)}</b> (${new Date(Date.now() + f).toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: '2-digit' })}, às 20h).`,
        matou: h.matou, quando: h.quando, vidaTxt: `❤️ ${D.hp.toLocaleString('pt-BR')} de vida · ⚔️ ${D.atk} · escudo cai com 8 no Fundo`, ir: irPara(LAIR.x, LAIR.z, 'a Cratera do Cisma') });
    } else if (aba === 'cata') {
      const irC = () => { fechar(); if (typeof Central !== 'undefined' && Central && Central.ir) Central.ir(); else if (typeof Catacumba !== 'undefined') Catacumba.irLimiar(); };
      [['cataRei', 'Salão do trono, 10º andar', 'Rei'], ['cataGuardiao', 'Guarda a escada de cada andar (1º ao 9º)', 'Guardião']].forEach(([t, lug, tag]) => { const D = MOBDEF[t]; if (!D) return; const h = estado['cx:' + t] || {};
        out.push({ k: 'cx:' + t, foto: t, em: '⚰️', nome: D.name, lv: t === 'cataRei' ? '140' : '110–137', lugar: 'Catacumbas · ' + lug, vivo: false, D, tag,
          tempo: ['cada um', 'tem o seu'], status: `🗝️ Cada jogador enfrenta o seu. Renasce <b>${t === 'cataRei' ? '10' : '5'} min</b> depois de cair. Entrada pela <b>Central das Masmorras</b> (Limiar).`,
          matou: h.matou, quando: h.quando, vidaTxt: `Fica mais forte a cada andar (Nv 110 a 140)`, ir: irC, irTxt: 1 }); });
    }
    return out;
  }
  const esc = t => String(t || '').replace(/[<>&"]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[c]));
  // 🗡️ tocar no nome de quem derrotou mostra os equipamentos dele (vem do servidor, vale mesmo com a pessoa fora do jogo)
  const SLOTS_EQ = { arma: 'Arma', capacete: 'Capacete', armadura: 'Armadura', luvas: 'Luvas', botas: 'Botas', anel1: 'Anel', anel2: 'Anel', colar: 'Colar' };
  async function verEquip(nome) {
    const w = janela(); let o = w.querySelector('.mv-eq'); if (o) o.remove();
    o = document.createElement('div'); o.className = 'mv-eq'; w.querySelector('.pd-w').appendChild(o);
    const caixa = h => { o.innerHTML = `<div class="mv-eqc"><div class="mv-eqt">${Padrao.ic('st_atk')}<b>${esc(nome)}</b><button class="pd-x" data-eqx aria-label="Fechar">✕</button></div>${h}</div>`; };
    caixa('<p class="mv-mut">Buscando os equipamentos…</p>');
    let j; try { j = await Nuvem.api('GET', '/conta/equip?nome=' + encodeURIComponent(nome)); } catch (e) { caixa(`<p>${esc(e.message || 'Não deu para buscar agora.')}</p>`); return; }
    if (!o.isConnected) return;
    let cl = '?'; try { const c = CLASSES[j.cls]; cl = c ? (c.name[j.gender] || c.name.f) : '?'; } catch (e) { }
    const sl = Object.entries(SLOTS_EQ).map(([k, nm]) => { const id = j.equip && j.equip[k], I = id && ITEMS[id], rf = id && j.refine && j.refine[id], cd = j.cards && j.cards[k] && ITEMS[j.cards[k]];
      return `<div class="mv-es${I ? ' r' + (I.rar || 0) : ''}"><span class="mv-ei">${I ? icItem(id) : uiIc('slot_' + ({ anel1: 'joia', anel2: 'joia', colar: 'joia' }[k] || k), 'ui-ic slot-vazio')}</span>
        <span><small>${nm}</small><b>${I ? (rf ? '+' + rf + ' ' : '') + I.name : '<i>vazio</i>'}</b>${cd ? `<small class="mv-ec">${cd.name}</small>` : ''}</span></div>`; }).join('');
    caixa(`<p class="mv-eqi">Nv <b>${j.lv || '?'}</b> · ${esc(cl)}${j.title ? ` · « ${esc(j.title)} »` : ''}</p><div class="mv-eqg">${sl}</div>`);
  }
  function janela() {
    let w = document.getElementById('mvpwin');
    if (!w) {
      w = document.createElement('div'); w.id = 'mvpwin'; w.className = 'hidden'; document.body.appendChild(w);
      w.addEventListener('click', e => {
        const a = e.target.closest('[data-aba]'), l = e.target.closest('[data-it]');
        const q = e.target.closest('[data-quem]'); if (q) { Audio8.sfx('click'); return verEquip(q.dataset.quem); }
        if (e.target.closest('[data-eqx]')) { Audio8.sfx('click'); const o = w.querySelector('.mv-eq'); if (o) o.remove(); return; }
        if (e.target === w || e.target.closest('[data-fechar]')) { Audio8.sfx('click'); return fechar(); }
        if (a) { Audio8.sfx('click'); aba = a.dataset.aba; sel = null; Padrao.zera(w); return desenhar(); }
        if (e.target.closest('[data-ir]')) { Audio8.sfx('click'); const it = itens().find(o => o.k === sel) || itens()[0]; if (it && it.ir) it.ir(); return; }
        if (l) { Audio8.sfx('click'); sel = l.dataset.it; const r = w.querySelector('.mv-rol'); if (r) r.scrollTop = 0; return desenhar(); }
      });
      if (typeof JANELAS !== 'undefined' && !JANELAS.includes('mvpwin')) JANELAS.push('mvpwin');
    }
    return w;
  }
  function fechar() { aberto = null; const w = document.getElementById('mvpwin'); if (w) w.classList.add('hidden'); }
  function abrir(qual) { if (qual) aba = qual; const w = janela(); if (typeof fecharJanelas === 'function') fecharJanelas('mvpwin'); w.classList.remove('hidden'); aberto = 'tela'; pedir(); desenhar(); }
  const render = () => desenhar();
  function desenhar() {
    const w = janela(); if (w.classList.contains('hidden')) return;
    if (tirarFila()) setTimeout(() => { if (aberto) desenhar(); }, 60);
    const L = itens(); if (!L.find(o => o.k === sel)) sel = L.length ? L[0].k : null;
    const it = L.find(o => o.k === sel), A = ABAS.find(a => a.id === aba);
    /* 31/12: na moldura escura com dourado (padrao.js); os emojis dos textos viram os ícones pintados lá dentro */
    const fotoG = it ? fotoMob(it.foto) : '', ic = Padrao.ic, pct = ch => ch >= 1 ? '100' : (ch * 100).toFixed(ch < .01 ? 2 : 1).replace('.', ',');
    const tabs = ABAS.map(a => `<button class="mv-aba${a.id === aba ? ' on' : ''}" data-aba="${a.id}">${ic(a.img)}<small>${a.nome}</small></button>`).join('');
    const st = it && (it.vivo ? (aba === 'kvx' || aba === 'verme' ? 'Acordado' : aba === 'noite' ? 'No chão' : 'Vivo') : aba === 'noite' ? 'Lá em cima' : aba === 'cata' ? 'Masmorra' : aba === 'kvx' || aba === 'verme' ? 'Dormindo' : aba === 'alfa' ? 'Renascendo' : 'Não está');
    const drops = it ? dropsIds(it.D).slice(0, 14).map(([id, ch]) => `<span class="pd-t">${icItem(id)}${ITEMS[id].name} <b>${pct(ch)}%</b></span>`).join('') : '';
    const card = it ? `<div class="mv-rol pd-r"><div class="mv-palco ${it.vivo ? 'vivo ' : ''}mv-${aba}">${fotoG ? `<img src="${fotoG}" alt="">` : ''}<span class="mv-st">${st}</span>${it.tag ? `<span class="mv-tag">${it.tag}</span>` : ''}<div class="mv-nm"><b>${it.nome}</b><small>Nv ${it.lv}</small></div></div>
        <div class="mv-info"><p>${ic('ic_mapa')}<span>${it.lugar}</span></p><p class="mv-sit"><span>${it.status}</span></p><p>${ic('st_atk')}<span>Último a derrotar: ${it.matou ? `<b class="mv-quem" data-quem="${esc(it.matou)}">${esc(it.matou)}</b>${quandoTxt(it.quando)}` : 'ninguém ainda'}</span></p><p class="mv-mut"><span>${it.vidaTxt}</span></p></div>
        ${drops ? `<div class="mv-drops"><b>Pode soltar</b><div>${drops}</div></div>` : ''}</div><div class="mv-pe"><button class="pd-b" data-ir>${ic(it.irTxt ? 'ic_galaxia' : 'ic_pegada')}${it.irTxt ? 'Ir à Central' : 'Ir até lá'}</button></div>` : '<p class="mv-nada">Nada aqui.</p>';
    const linhas = L.map(o => { const dr = dropsIds(o.D).slice(0, 5);
      return `<div class="pd-l mv-l${o.vivo ? ' vivo' : ''}${o.k === sel ? ' sel' : ''}" data-it="${o.k}"><span class="pd-q mv-q">${FOTO[o.foto] ? `<img src="${FOTO[o.foto]}" alt="">` : (o.foto in FOTO || fila.add(o.foto), ic(A.img))}</span>
        <span class="mv-ln"><span class="mv-lt"><b>${o.nome}</b><small>Nv ${o.lv}</small></span><span class="mv-dr">${dr.map(([id, ch]) => `<span class="mv-d" title="${ITEMS[id].name} · ${pct(ch)}%">${icItem(id)}</span>`).join('')}</span></span>
        <span class="mv-k">${o.matou ? `<small>último a derrotar${o.quando ? ' · há ' + tempo(Date.now() - o.quando) : ''}</small><b data-quem="${esc(o.matou)}">${esc(o.matou)}</b>` : '<small>ninguém derrotou ainda</small>'}</span>
        <span class="mv-t">${o.tempo.map((t, i) => i === (o.tempo.length > 1 && !o.vivo ? 1 : 0) ? `<b>${t}</b>` : `<small>${t}</small>`).join('')}</span></div>`; }).join('');
    const vv = L.filter(o => o.vivo).length;
    Padrao.janela(w, { icone: 'btn_mvp', titulo: 'Chefes', classe: 'mv-m0', topo: vv ? `<span class="mv-av">${vv} ${vv > 1 ? 'vivos' : 'vivo'} agora</span>` : '', corpo: [['mv-abas pd-r', tabs], ['mv-meio', card],
      ['mv-lista pd-r', `${Padrao.faixa(A.img, { mvp: 'Chefes de campo (MVP)', mini: 'Chefes do mapa', alfa: 'Alfas', kvx: 'O Primeiro Silêncio', noite: 'O Primeiro Devorador', verme: 'Verme Colossal', cata: 'Catacumbas' }[aba], L.length > 1 ? L.length : '')}<p class="mv-ex">${EXP[aba].replace(/^<b>[^<]*<\/b> ?/, '').replace(/^./, c => c.toUpperCase())}</p>${linhas}`]] });
  }
  const css = document.createElement('style'); css.textContent = `
    .mv-m0 { display: grid; grid-template-columns: 96px minmax(0, 380px) minmax(0, 1fr); position: relative; } .mv-av { padding: 4px 13px; border-radius: 15px; background: linear-gradient(180deg, #4fae68, #2b7040); font-weight: 800; color: #eafff0; white-space: nowrap; }
    .mv-abas { display: flex; flex-direction: column; gap: 6px; padding: 10px 8px; border-right: 1px solid rgba(217,170,72,.3); background: rgba(0,0,0,.2); scrollbar-width: none; } .mv-aba { flex: 1 1 0; min-height: 52px; max-height: 88px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 3px; padding: 4px 2px; border-radius: 11px; border: 1px solid rgba(255,255,255,.1); background: rgba(255,255,255,.04); } .mv-aba .pd-i { width: 38px; height: 38px; border-radius: 9px; } .mv-aba small { font-size: 11px !important; font-weight: 700; line-height: 1.05; text-align: center; color: #c9bcd6; } .mv-aba.on { background: linear-gradient(180deg, rgba(242,200,106,.34), rgba(242,200,106,.1)); border-color: #f2c86a; } .mv-aba.on small { color: #ffe6ac; }
    .mv-meio { min-width: 0; min-height: 0; display: flex; flex-direction: column; border-right: 1px solid rgba(217,170,72,.3); } .mv-rol { flex: 1; display: flex; flex-direction: column; } .mv-rol > * { flex: none; } .mv-nada { padding: 20px; text-align: center; color: #a99cb8; }
    .mv-palco { position: relative; height: 236px; overflow: hidden; display: flex; align-items: center; justify-content: center; background: radial-gradient(circle at 50% 44%, rgba(140,92,190,.6), rgba(24,14,34,.96) 72%); } .mv-mvp { background: radial-gradient(circle at 50% 44%, rgba(214,110,60,.6), rgba(34,14,20,.96) 72%); } .mv-alfa { background: radial-gradient(circle at 50% 44%, rgba(236,190,80,.5), rgba(36,24,14,.96) 72%); } .mv-kvx, .mv-verme, .mv-noite { background: radial-gradient(circle at 50% 44%, rgba(210,44,60,.55), rgba(26,8,16,.96) 72%); } .mv-cata { background: radial-gradient(circle at 50% 44%, rgba(90,200,120,.4), rgba(12,20,18,.96) 72%); }
    .mv-palco > img { height: 186px; max-width: 80%; object-fit: contain; margin-bottom: 26px; border-radius: 12px; filter: drop-shadow(0 8px 14px rgba(0,0,0,.65)); } .mv-st, .mv-tag { position: absolute; top: 10px; padding: 3px 11px; border-radius: 11px; font-weight: 800; font-size: 12px; background: rgba(12,7,14,.75); color: #e6d9c0; border: 1px solid rgba(255,206,120,.4); } .mv-st { left: 10px; } .mv-tag { right: 10px; color: #ffd98a; } .vivo .mv-st { background: linear-gradient(180deg, #4fae68, #2b7040); color: #eafff0; border-color: #a9efb8; }
    .mv-nm { position: absolute; left: 0; right: 0; bottom: 0; padding: 26px 14px 9px; text-align: center; background: linear-gradient(180deg, transparent, rgba(12,7,14,.9) 62%); line-height: 1.15; } .mv-nm b { display: block; font: 800 20px/1.1 Cinzel, Georgia, serif; color: #ffe6a8; text-shadow: 0 2px 5px #000; } .mv-nm small { font-weight: 800; color: #ffd98a; }
    .mv-info { padding: 11px 14px 4px; display: flex; flex-direction: column; gap: 7px; } .mv-info p { display: flex; align-items: flex-start; gap: 8px; line-height: 1.36; font-size: 13.5px; } .mv-info p > .pd-i { width: 21px; height: 21px; } .mv-info b { color: #ffe0a0; } .mv-sit { padding: 8px 11px; border-radius: 11px; background: rgba(0,0,0,.32); border: 1px solid rgba(255,255,255,.08); } .mv-mut { color: #cbbfd8; font-size: 12.5px !important; } .mv-quem { text-decoration: underline; cursor: pointer; }
    .mv-drops { padding: 7px 14px 12px; } .mv-drops > b { display: block; margin-bottom: 6px; font: 800 13.5px Cinzel, Georgia, serif; color: #ffd98a; } .mv-drops > div { display: flex; flex-wrap: wrap; gap: 5px; } .mv-drops .pd-t { white-space: normal; } .mv-drops .pd-t b { color: #ffe0a0; } .mv-pe { flex: none; padding: 9px 14px 11px; border-top: 1px solid rgba(217,170,72,.3); background: rgba(0,0,0,.24); } .mv-pe .pd-b { width: 100%; } .mv-pe .pd-i { width: 23px; height: 23px; }
    .mv-lista { display: flex; flex-direction: column; gap: 7px; padding: 0 13px 13px; } .mv-lista > * { flex: none; } .mv-lista .pd-f { margin: 11px -2px 0; } .mv-ex { padding: 0 4px 3px; font-size: 12.7px; line-height: 1.38; color: #cbbfd8; } .mv-l.vivo { border-color: rgba(111,224,127,.6); background: linear-gradient(90deg, rgba(60,150,80,.26), rgba(0,0,0,.24)); } .mv-l.vivo.sel { border-color: #ffe08a; }
    .mv-q { width: 62px; height: 62px; } .mv-ln { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 5px; } .mv-lt { display: flex; gap: 8px; align-items: baseline; } .mv-lt b { font: 800 14.5px/1.15 Cinzel, Georgia, serif; color: #ffe0a0; } .mv-lt small { font-weight: 800; color: #ffd98a; white-space: nowrap; } .mv-dr { display: flex; gap: 4px; } .mv-d { flex: none; width: 31px; height: 31px; display: flex; align-items: center; justify-content: center; border-radius: 8px; background: rgba(0,0,0,.34); border: 1px solid rgba(217,170,72,.35); } .mv-d img { width: 27px !important; height: 27px !important; object-fit: contain; }
    .mv-k { flex: none; width: 128px; text-align: center; line-height: 1.2; } .mv-k small { display: block; font-size: 11px; } .mv-k b { color: #ffe0a0; text-decoration: underline; overflow-wrap: anywhere; } .mv-t { flex: none; width: 94px; padding: 5px 6px; border-radius: 10px; text-align: center; background: rgba(0,0,0,.36); border: 1px solid rgba(255,255,255,.08); line-height: 1.15; } .mv-t b { display: block; font-size: 14px; color: #ffe6ac; } .mv-t small { display: block; font-size: 10.5px; } .vivo .mv-t { background: linear-gradient(180deg, #4fae68, #2b7040); border-color: #a9efb8; } .vivo .mv-t b, .vivo .mv-t small { color: #f2fff5; }
    .mv-eq { position: absolute; inset: 0; z-index: 6; display: flex; align-items: center; justify-content: center; background: rgba(6,3,12,.8); } .mv-eqc { width: min(620px, 94%); max-height: 94%; overflow-y: auto; border: 2px solid #b98a3a; border-radius: 15px; background: #130d1a radial-gradient(120% 90% at 18% 0%, #2c2036, #130d1a 70%); padding: 0 0 13px; } .mv-eqt { display: flex; align-items: center; gap: 9px; padding: 7px 9px 7px 13px; background: linear-gradient(180deg, #41264e, #251631); border-bottom: 1.5px solid #b98a3a; } .mv-eqt b { flex: 1; font: 800 17px Cinzel, Georgia, serif; color: #ffe0a0; } .mv-eqt .pd-i { width: 25px; height: 25px; } .mv-eqc > p { padding: 9px 14px; }
    .mv-eqg { display: grid; grid-template-columns: 1fr 1fr; gap: 7px; padding: 0 13px; } .mv-es { display: flex; align-items: center; gap: 9px; padding: 5px 9px 5px 5px; border-radius: 11px; background: rgba(0,0,0,.3); border: 1.5px solid rgba(255,255,255,.12); } .mv-es > span:last-child { min-width: 0; } .mv-es small, .mv-es b { display: block; line-height: 1.2; } .mv-es i { font-style: normal; color: #a99cb8; } .mv-es.r1 { border-color: #4a90ff; } .mv-es.r2 { border-color: #a565ff; } .mv-es.r3 { border-color: #ffa52e; } .mv-es.r4 { border-color: #ff5252; } .mv-es.r5 { border-color: #3dffd2; } .mv-es.r6 { border-color: #ffe9a0; } .mv-ei { flex: none; width: 42px; height: 42px; display: flex; align-items: center; justify-content: center; } .mv-ei img { width: 40px !important; height: 40px !important; object-fit: contain; } .mv-ei .slot-vazio { opacity: .35; filter: grayscale(.6); }
    @media (max-width: 1150px) { .mv-k { display: none; } }
    @media (max-height: 520px) { .mv-m0 { grid-template-columns: 62px minmax(0, 36%) minmax(0, 1fr); } .mv-abas { padding: 5px; gap: 4px; } .mv-aba { min-height: 43px; padding: 2px 1px; gap: 1px; border-radius: 9px; } .mv-aba .pd-i { width: 25px; height: 25px; border-radius: 6px; } .mv-aba small { font-size: 8.7px !important; } .mv-palco { height: 122px; } .mv-palco > img { height: 98px; margin-bottom: 18px; } .mv-st, .mv-tag { top: 5px; font-size: 10px; padding: 1px 7px; } .mv-st { left: 6px; } .mv-tag { right: 6px; } .mv-nm { padding: 18px 8px 5px; } .mv-nm b { font-size: 14.5px; } .mv-info { padding: 6px 9px 2px; gap: 4px; } .mv-info p { font-size: 11.8px; line-height: 1.28; gap: 6px; } .mv-info p > .pd-i { width: 17px; height: 17px; } .mv-sit { padding: 5px 8px; } .mv-mut { font-size: 11px !important; } .mv-drops { padding: 5px 9px 8px; } .mv-drops > b { font-size: 12px; margin-bottom: 4px; } .mv-pe { padding: 5px 9px 7px; }
      .mv-lista { padding: 0 8px 8px; gap: 5px; } .mv-lista .pd-f { margin-top: 6px; } .mv-ex { font-size: 11.2px; line-height: 1.3; } .mv-q { width: 44px; height: 44px; border-radius: 9px; } .mv-ln { gap: 3px; } .mv-lt b { font-size: 12.3px; } .mv-d { width: 24px; height: 24px; border-radius: 6px; } .mv-d img { width: 20px !important; height: 20px !important; } .mv-t { width: 76px; padding: 4px; } .mv-t b { font-size: 12.3px; } .mv-t small { font-size: 9.3px; } .mv-eqg { gap: 5px; padding: 0 9px; } .mv-ei { width: 32px; height: 32px; } .mv-ei img { width: 30px !important; height: 30px !important; } .mv-eqc > p { padding: 6px 11px; } }`;
  document.head.appendChild(css);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(init, 500)); else setTimeout(init, 500);
  return { abrir, lista, lugar: nomeLugar, foto: fotoMob, foto3d };
})();
