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
    Net.send({ t: 'mvps', ids: [...lista().map(o => o.id), ...(typeof Chefes !== 'undefined' && Chefes.BOSSES ? Object.keys(Chefes.BOSSES).map(k => 'fb:' + k) : []), ...(typeof Alfas !== 'undefined' && Alfas.BASE ? Alfas.BASE.map(t => 'al:' + t) : []), 'vm:verme', 'cx:cataRei', 'cx:cataGuardiao', ...(typeof TerrasMvp !== 'undefined' ? TerrasMvp.K.map(k => 'fb:' + k) : [])] });
  }
  function init() {
    // 📣 um MVP de verdade caiu em algum lugar do mundo: todos ficam sabendo (pedido do Rone); dá para ir até lá
    if (typeof Net !== 'undefined' && Net.on) Net.on('mvpcaiu', m => {
      const eu = m.matou === P.name, nome = String(m.nome || 'Um MVP'), tm = typeof TerrasMvp !== 'undefined' && /^fb:tm/.test(m.id || '') ? m.id.slice(3) : '', x = tm ? NaN : +m.x, z = tm ? NaN : +m.z; if (tm && TerrasMvp.M[tm]) m.lugar = TerrasMvp.conheco(tm) ? TerrasMvp.lugar(tm) : 'num lugar distante';   /* quem nunca foi lá não fica sabendo onde é */
      log(`👑 <b>${eu ? 'Você' : m.matou}</b> derrotou o MVP <b>${nome}</b>${m.lugar ? ` (${m.lugar})` : ''}!`, 'gold');
      if (typeof Anuncio === 'undefined') return;
      Anuncio.mostrar({ ic: '👑', cor: 'sangue', tag: 'MVP DERROTADO', titulo: eu ? `Você derrotou ${nome}!` : `${m.matou} derrotou ${nome}!`, sub: `${m.lugar || ''}${eu ? '' : '. Fora das cidades vale PvP (botão 🗡️): quem quiser disputar, corre!'}`, seg: 9, som: 'boom',
        ...(eu || !isFinite(x) ? {} : { botao: '🧭 Ir até lá', acao: () => { if (P.dead) return; P.caca = null; P.qGo = { x, z, name: nome }; if (typeof autoStart === 'function') autoStart(); } }) });
    });
    if (typeof Net !== 'undefined' && Net.on) Net.on('mvps', m => { const dif = Date.now() - (m.agora || Date.now()); Net.dif = dif; if (!(m.l || []).length) return; if (typeof ChefesUso !== 'undefined') ChefesUso.viu(m.l); estado = {}; for (const o of m.l || []) estado[o.id] = { ...o, volta: o.volta ? o.volta + dif : 0, quando: o.quando ? o.quando + dif : 0, cru: o.quando || 0 }; if (aberto) render(); });
    const menu = document.getElementById('menu');
    if (menu && !document.getElementById('btn-mvp')) {
      const b = document.createElement('button'); b.id = 'btn-mvp'; b.title = 'MVP e chefes'; b.textContent = '👑';
      b.onclick = e => { e.stopPropagation(); Audio8.sfx('click'); abrir(); };
      const mais = document.getElementById('btn-mais'); menu.insertBefore(b, mais || null);
    }
    /* 01/01: de 2 em 2 minutos e meio pergunta quem caiu, mesmo com a janela fechada: o histórico vai além do último */
    setInterval(() => { if (!aberto && typeof running !== 'undefined' && running && !document.hidden) pedir(); }, 150e3);
    setInterval(() => {
      if (!aberto) return;
      const w = document.getElementById('mvpwin'); if (!w || w.classList.contains('hidden')) { aberto = null; return; }   // fechou ou abriu outra janela: para de atualizar
      pedir(); desenhar();
    }, 1000);
  }
  /* ⏱️ 01/01: a hora que corre fica num <time> que só troca o número. Antes o cartão inteiro (com a foto) era refeito a cada segundo */
  const marcos = {};
  function ate(k, ms) { const v = Date.now() + ms, a = marcos[k]; if (!a || Math.abs(a - v) > 3000) marcos[k] = Math.round(v); return `<time data-ate="${marcos[k]}"></time>`; }
  const faz = q => `<time data-de="${q}"></time>`;   /* q: a hora do servidor */
  const relogios = w => w.querySelectorAll('time').forEach(e => { const v = e.dataset.ate ? tempo(+e.dataset.ate - Date.now()) : tempo(Date.now() - +e.dataset.de - (typeof Net !== 'undefined' && Net.dif || 0)); if (e.textContent !== v) e.textContent = v; });
  function statusDe(o) {
    const local = mobs.find(m => m.nid === o.id && !m.dead), s = estado[o.id];
    if (local) return { vivo: true, hp: Math.round(local.hp / local.maxHp * 100), txt: `🟢 <b>Vivo</b> · ${Math.round(local.hp / local.maxHp * 100)}% de vida` };
    if (s && s.vivo) return { vivo: true, hp: s.hp, txt: `🟢 <b>Vivo</b> · ${s.hp}% de vida` };
    if (s && s.volta) { const f = s.volta - Date.now(); return { vivo: false, txt: f > 0 ? `⏳ Renasce em <b>${ate('r' + o.id, f)}</b>` : '⏳ Renascendo...' }; }
    return { vivo: false, txt: '❔ Sem notícia' };
  }
  // 📸 01/01: foto de estúdio de cada chefe, no corpo que o jogo usa hoje, todas com a mesma luz e a mesma folga (scripts/retratos/chefes.js e chefes.py).
  // tipo: [cor do fundo, 'a' corpo em pé ou 'l' corpo largo, nome do arquivo quando a foto for trocada]. <tipo>.webp é o corpo inteiro; <tipo>_r.webp, o rosto da lista
  const FOTOS = { larvaMae: ['#8a4fd0', 'l'], raizPetra: ['#b07a34', 'l'], cristalizado: ['#4f6ea8', 'a'], larvaFogo: ['#3f7f8c', 'l'], guardiao: ['#6a58d8', 'a'], reiCaranguejo: ['#2a93a0', 'l'], carrasco: ['#6c7690', 'a'], guardiaoBranco: ['#2f8a68', 'a'],
    primeiroGuardiao: ['#4a62b8', 'a'], sombraFonte: ['#1f93ae', 'a'], guardiaoBrancoRio: ['#2f78c8', 'a'], kravenox: ['#2f9a92', 'a'], devorador1: ['#c03a44', 'l'], vermeColosso: ['#b08440', 'a'], cataRei: ['#8a7ab0', 'a'], cataGuardiao: ['#2f8a4e', 'a'] };   /* 02/01/2027: os dez das Terras entram pelo terras_mvp.js */
  const arq = (t, r) => `${window.GAME_BASE || ''}arte/chefes/${FOTOS[t][2] || t}${r ? '_r' : ''}.webp`;
  // os outros (alfas): o próprio modelo do jogo, fotografado de frente e guardado (pedido da Lady Ingrid)
  const FOTO = {}, fila = new Set(); let rt = null;
  const FOTO3D = {};
  /* o bicho como ele é no jogo (sem o retrato pintado), em tamanho maior: palco do Bestiário */
  function foto3d(tipo) { if (FOTOS[tipo]) return arq(tipo); if (tipo in FOTO3D) return FOTO3D[tipo]; const g = FOTO[tipo], tinha = tipo in FOTO; delete FOTO[tipo]; soModelo = true; let u = ''; try { u = fotoMob(tipo); } finally { soModelo = false; if (tinha) FOTO[tipo] = g; else delete FOTO[tipo]; } return (FOTO3D[tipo] = u); }
  let soModelo = false;
  function fotoMob(tipo) {
    if (FOTOS[tipo] && !soModelo) return arq(tipo, true);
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
  function tirarFila() { let n = 0; for (const t of fila) { fila.delete(t); fotoMob(t); if (++n >= 4) break; } return n; }
  // =====================================================================
  //  🖥️ painel em tela cheia (pedido do Rone, 04/12, no jeito do Ragnarok novo):
  //  abas do lado, o cartão grande do chefe escolhido no meio e a lista com os drops à direita
  // =====================================================================
  /* 01/01 (o Rone: "bem simples os ícones"): os dez ícones desta janela foram esculpidos pela conversa dos desenhos (originais em arte/originais/icones-chefes) */
  const ABAS = [['mvp', 'mvp', 'MVP'], ['mini', 'mini', 'Mini'], ['alfa', 'alfas', 'Alfas'], ['kvx', 'silencio', 'Silêncio'], ['noite', 'noite', 'Noite Vermelha'], ['verme', 'cratera', 'Cratera'], ['cata', 'catacumba', 'Catacumba']].map(([id, i, nome]) => ({ id, img: 'chefes_' + i, nome }));
  let aba = 'mvp', sel = null, rola = false;
  const EXP = {
    mvp: '<b>Chefes de campo (MVP):</b> cada um tem a sua hora, a mesma para todos, e fica uns 15 minutos. Você luta com ele no seu nível, e com mais gente ele cai mais depressa.',
    mini: '<b>Chefes do mapa:</b> moram sempre no mesmo lugar e voltam sozinhos. Toque num deles para ver para que ele serve.',
    alfa: '<b>Alfas:</b> versões maiores dos bichos comuns, só para você. Cada um mora sempre no mesmo lugar, espera por você e renasce 10 minutos depois de cair.',
    kvx: '<b>O Primeiro Silêncio:</b> desce no topo (90 andares) da Torre do Cisma, todo sábado das 20h às 2h (Brasília). Ele fica do seu nível: todo mundo pode bater, e com mais gente cai bem mais depressa.',
    noite: '<b>O Primeiro Devorador:</b> todo dia às 12h, 17h e 22h o céu fica vermelho e ele pousa num mapa aberto, por 20 minutos. A vida é uma só para o Reino inteiro e ele se ajusta ao seu nível: todo mundo pode bater. Toque nas três memórias azuis para abrir a carapaça.',
    verme: '<b>Verme Colossal:</b> dorme no Fundo do Abismo, na Cratera do Cisma. Acorda de 15 em 15 dias, no domingo às 20h, e fica 2 horas.',
    cata: '<b>Catacumbas:</b> 10 andares, cada um com o seu Guardião, e o Rei no salão do trono do último. Cada um tem o seu: renascem 5 min (Guardião) e 10 min (Rei) depois.'
  };
  const num = n => Math.round(n || 0).toLocaleString('pt-BR');
  const icItem = id => typeof Icones !== 'undefined' && (ITEMS[id].img || ITEMS[id].kind === 'carta') ? Icones.html(id) : `<span>${ITEMS[id].ic || '•'}</span>`;   /* 01/01: a carta sai com o retrato do bicho; antes era um baralho igual para todas */
  /* 01/01: vai pelo caminho das missões (ir_atras.js), que troca de mapa e, de dentro da Torre ou do Limiar, pergunta antes de sair */
  const irPara = (x, z, nome) => () => { fechar(); if (P.dead) return; IrAtras.livre(nome, () => IrAtras.anda(x, z, nome)); };
  /* as informações, em casinhas iguais para todos: [ícone, nome, valor] */
  const ficha = (D, o = {}) => [['st_hp', 'Vida', o.vida || num(D.hp)], ['st_atk', 'Ataque', o.atk || num(D.atk)], ['st_def', 'Defesa', o.def || num(D.def)], ['ic_relogio', o.qual || 'Volta', o.volta], ['ic_faisca', 'Experiência', o.xp || num(D.xp)], ['ic_moedas', 'Coroas', o.cr || `${num(D.zeny[0])} a ${num(D.zeny[1])}`]].filter(q => q[2]);
  const nivel = o => parseInt(String(o.lv), 10) || 0;
  // cada aba vira uma lista de "cartões" iguais: foto, nome, nível, onde, se está vivo, quem matou por último, drops. Sempre na ordem do nível (o Rone, 01/01: "Coloca na sequência de lvl")
  function itens() {
    const out = [];
    if (aba === 'mvp') {
      const AG = typeof Chefes !== 'undefined' && Chefes.agenda ? Chefes.agenda() : [];
      AG.sort((a, b) => (b.vivo - a.vivo) || ((a.prox ? a.prox.em : 9e9) - (b.prox ? b.prox.em : 9e9))).forEach(o => { const h = estado['fb:' + o.k] || {}, [x, z] = o.spot;
        out.push({ k: 'fb:' + o.k, foto: o.k, em: '👑', nome: o.B.name, lv: o.B.lv, lugar: nomeLugar(x, z), onde: o.B.where, vivo: o.vivo, hp: o.hp, D: MOBDEF[o.k],
          tempo: o.vivo ? ['VIVO', 'sai em ' + ate('f' + o.k, o.fim)] : o.prox ? ['aparece em', ate('p' + o.k, o.prox.em), 'às ' + new Date(Date.now() + o.prox.em).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })] : ['❔'],
          status: o.vivo ? `🟢 <b>Vivo agora</b> em ${nomeLugar(x, z)}${o.hp ? ` · ${o.hp}% de vida` : ''}. Vai embora em <b>${ate('f' + o.k, o.fim)}</b>.` : o.prox ? `⏳ Aparece em <b>${ate('p' + o.k, o.prox.em)}</b>, em ${nomeLugar(o.prox.spot[0], o.prox.spot[1])}.` : 'Sem horário.',
          hist: 'fb:' + o.k, matou: h.matou, quando: h.cru, inf: ficha(o.B, { vida: '2 min de luta', atk: 'do seu nível', def: 'do seu nível', qual: 'Aparece', volta: 'de 2 em 2 horas', xp: 'pelo seu nível', cr: num(Chefes.doFim(P.lv).cr) }), obs: 'Ele fica do seu nível (do ' + o.B.lv + ' em diante). Os 2 minutos são de quem luta sozinho: com mais gente cai bem antes, e todos ganham.', ir: irPara(x, z, o.B.name) }); });
      if (typeof TerrasMvp !== 'undefined') TerrasMvp.agenda().forEach(o => { const h = estado['fb:' + o.k] || {}, sei = o.conheco, hora = new Date(Date.now() + o.prox).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
        out.push({ k: 'fb:' + o.k, foto: o.k, em: '👑', nome: o.B.n, lv: o.B.lv, lugar: o.lugar, onde: sei ? o.lugar : 'num lugar que ninguém sabe dizer', vivo: o.vivo, hp: o.hp, D: MOBDEF[o.k],
          tempo: o.vivo ? ['VIVO', 'sai em ' + ate('f' + o.k, o.fim)] : ['aparece em', ate('p' + o.k, o.prox), 'às ' + hora],
          status: !sei ? `${o.vivo ? '🟢 <b>Vivo agora</b>' : `⏳ Aparece em <b>${ate('p' + o.k, o.prox)}</b>`}, num lugar que nenhum mapa mostra. Quem achou o caminho não quis contar.` : o.vivo ? `🟢 <b>Vivo agora</b> em ${o.lugar}${o.hp ? ` · ${o.hp}% de vida` : ''}. Vai embora em <b>${ate('f' + o.k, o.fim)}</b>.` : `⏳ Aparece em <b>${ate('p' + o.k, o.prox)}</b>, em ${o.lugar}.`,
          hist: 'fb:' + o.k, matou: h.matou, quando: h.cru, inf: ficha({ ...MOBDEF[o.k], lv: o.B.lv }, { vida: `${Math.round(o.B.seg / 60 * 2) / 2} min de luta`.replace('.5', ' e meio'), atk: 'do seu nível', def: 'do seu nível', qual: 'Aparece', volta: 'de 2h30 em 2h30', xp: 'pelo seu nível', cr: num(TerrasMvp.doFim(P.lv).cr) }), obs: `Ele fica do seu nível (do ${o.B.lv} em diante). O tempo é de quem luta sozinho: com mais gente cai bem antes, e todos ganham.`, ir: sei ? () => { fechar(); if (!P.dead) TerrasMvp.irAte(o.k); } : null }); });
    } else if (aba === 'mini') {
      lista().forEach(o => { const st = statusDe(o), h = estado[o.id] || {}, f = h.volta ? h.volta - Date.now() : 0;
        out.push({ k: o.id, foto: o.type, em: o.mvp ? '👑' : '💀', nome: o.D.name, lv: o.D.lv, lugar: o.mapa, vivo: st.vivo, hp: st.hp, D: o.D, onde: o.mapa,
          tempo: st.vivo ? ['VIVO', (st.hp || 100) + '% de vida'] : f > 0 ? ['renasce em', ate('r' + o.id, f)] : ['sem', 'notícia'],
          status: st.txt, hist: o.id, matou: h.matou, quando: h.cru, inf: ficha(o.D, { volta: `${Math.round(o.D.respawn / 60)} min depois` }), ir: irPara(o.x, o.z, o.D.name) }); });
    } else if (aba === 'alfa') {
      /* 01/01: cada alfa tem o seu relógio (alfas.js). Primeiro os vivos que servem ao seu nível, do mais forte ao mais fraco; depois os vivos fortes demais; no fim os que caíram, pelo tempo que falta */
      const A = typeof Alfas !== 'undefined' ? Alfas : null, ordem = t => A.vivo(t) ? (A.aguenta(t) ? 1e3 - MOBDEF['alfa_' + t].lv : 2e3 + MOBDEF['alfa_' + t].lv) : 1e4 + A.falta(t);
      (A ? [...A.BASE].sort((a, b) => ordem(a) - ordem(b)) : []).forEach(t => { const D = MOBDEF['alfa_' + t], q = A.toca(t), f = A.falta(t), vivo = f <= 0, ok = A.aguenta(t), h = estado['al:' + t] || {}, m = mobs.find(o => o.type === 'alfa_' + t && !o.dead), hp = m ? Math.max(1, Math.round(m.hp / m.maxHp * 100)) : 100;
        const d = !inTower(P.z) && mapaDe(P.x, P.z) === q.reg ? ` a <b>${Math.round(Math.hypot(A.pos(t).x - P.x, A.pos(t).z - P.z))} m</b> de você` : '';
        out.push({ k: 'al:' + t, foto: 'alfa_' + t, em: '⭐', nome: D.name, lv: D.lv, lugar: q.nome, vivo, hp, D,
          tempo: vivo ? ['VIVO', hp + '% de vida'] : ['renasce em', ate('a' + t, f)],
          status: vivo ? `🟢 <b>Vivo</b>, esperando em <b>${q.nome}</b>${d}.${ok ? '' : ' Ainda é forte para você.'}` : `⏳ Renasce em <b>${ate('a' + t, f)}</b>, no mesmo lugar: <b>${q.nome}</b>.`,
          hist: 'al:' + t, matou: h.matou, quando: h.cru, onde: q.nome, inf: ficha(D, { volta: '10 min depois' }), obs: 'Este é só seu: ninguém derruba no seu lugar.', ir: () => { fechar(); A.ir(t); } }); });
    } else if (aba === 'kvx') {
      const D = MOBDEF.kravenox, I = typeof Kvx !== 'undefined' && Kvx.info ? Kvx.info() : {};
      out.push({ k: 'kvx', foto: 'kravenox', em: '🤫', nome: 'O Primeiro Silêncio', lv: D.lv, lugar: 'Topo da Torre do Cisma', vivo: !!I.acordado, D, tag: 'Chefe do mundo',
        quedas: [...D.drops, ...(Kvx.premios ? Kvx.premios() : [])], nota: 'Duas peças do Soberano sempre vêm, às vezes três. Para ganhar é preciso lutar de verdade.',
        tempo: I.acordado ? ['ACORDADO', 'dorme em ' + ate('kf', I.fim)] : ['acorda em', ate('kp', I.prox || 0), 'sábado, 20h'],
        status: I.acordado ? `🔴 <b>Acordado agora!</b> Vai dormir em <b>${ate('kf', I.fim)}</b>. Suba a Torre do Cisma até o topo.` : I.morto ? `✅ <b>Derrotado esta semana.</b> Acorda de novo em <b>${ate('kp', I.prox || 0)}</b> (sábado, 20h).` : `💤 Dormindo. Acorda no sábado às 20h: faltam <b>${ate('kp', I.prox || 0)}</b>.`,
        matou: I.por, semana: 1, inf: ficha(D, { vida: '12 min de luta', atk: 'do seu nível', def: 'do seu nível', qual: 'Aparece', volta: 'sábado, 20h', xp: 'pelo seu nível', cr: Kvx.doFim ? num(Kvx.doFim(P.lv).cr) : '' }), obs: 'Os 12 minutos são de quem luta sozinho. Com mais gente ele cai bem antes, e todos ganham.', ir: irPara(TOWER.x, TOWER.z + 14, 'a Torre do Cisma') });
    } else if (aba === 'noite' && typeof Devorador !== 'undefined') {
      const I = Devorador.info(), D = MOBDEF[Devorador.TIPO];
      out.push({ k: 'noite', foto: Devorador.TIPO, em: '🌑', nome: Devorador.NOME, lv: '10 a 300', lugar: I.lugar[0], vivo: I.ativo, D, tag: 'Chefe do mundo', quedas: Devorador.premios ? Devorador.premios() : D.drops, nota: 'O prêmio cresce com o seu nível. Às vezes vem também uma peça da Noite Vermelha, e de 4 em 4 noites ela é certa.',
        tempo: I.ativo ? ['NO CHÃO', I.vida ? 'vida ' + I.vida + '%' : 'agora'] : ['pousa em', ate('dp', I.prox.em), `às ${I.prox.hora}h`],
        status: I.ativo ? `🔴 <b>Está no chão agora</b>, em <b>${I.lugar[0]}</b>. Vai embora em <b>${ate('dr', I.resta * 1000)}</b>.` : `${I.caiu ? '✅ <b>Já caiu nesta noite.</b> ' : ''}💤 Pousa às <b>${I.prox.hora}h</b>, em <b>${I.prox.lugar[0]}</b>: faltam <b>${ate('dp', I.prox.em)}</b>.`,
        semNome: 1, inf: [['st_hp', 'Vida', 'uma só para todos'], ['st_atk', 'Ataque', 'do seu nível'], ['ic_relogio', 'Aparece', '12h, 17h e 22h'], ['ic_faisca', 'Prêmio', 'do seu nível']], ir: irPara(I.ativo ? I.x : I.prox.lugar[1], I.ativo ? I.z : I.prox.lugar[2], I.ativo ? Devorador.NOME : I.prox.lugar[0]) });
    } else if (aba === 'verme') {
      const D = MOBDEF.vermeColosso, V = typeof Verme !== 'undefined' ? Verme : null, ac = V && V.acordado(), h = estado['vm:verme'] || {}, f = V ? V.proximo() - Date.now() : 0;
      out.push({ k: 'vm:verme', foto: 'vermeColosso', em: '🐛', nome: D.name, lv: D.lv, lugar: 'Fundo do Abismo (Cratera)', vivo: !!ac, D, tag: 'Chefe do mundo',
        quedas: [...D.drops.filter(([i]) => !/^presa_verme|^quitina/.test(i)), ...(V && V.premios ? V.premios() : [])], nota: 'Duas peças Primordiais sempre vêm, às vezes três. Para ganhar é preciso lutar de verdade.',
        tempo: ac ? ['ACORDADO', 'por 2 horas'] : ['acorda em', ate('vp', f), new Date(Date.now() + f).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }) + ', 20h'],
        status: ac ? '🔴 <b>Acordado agora!</b> Desça o Abismo pela Cratera do Cisma até o Fundo.' : `💤 Dormindo sob o Fundo. Acorda em <b>${ate('vp', f)}</b> (${new Date(Date.now() + f).toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: '2-digit' })}, às 20h).`,
        hist: 'vm:verme', matou: h.matou, quando: h.cru, inf: ficha(D, { vida: '8 min de luta', atk: 'do seu nível', def: 'do seu nível', qual: 'Aparece', volta: 'a cada 15 dias', xp: 'pelo seu nível', cr: V && V.doFim ? num(V.doFim(P.lv).cr) : '' }), obs: 'Os 8 minutos são de quem luta sozinho. Com mais gente ele cai bem antes, e todos ganham.', ir: irPara(LAIR.x, LAIR.z, 'a Cratera do Cisma') });
    } else if (aba === 'cata') {
      const irC = () => { fechar(); if (typeof Central !== 'undefined' && Central && Central.ir) Central.ir(); else if (typeof Catacumba !== 'undefined') Catacumba.irLimiar(); };
      [['cataRei', 'Salão do trono, 10º andar', 'Rei'], ['cataGuardiao', 'Guarda a escada de cada andar (1º ao 9º)', 'Guardião']].forEach(([t, lug, tag]) => { const D = MOBDEF[t]; if (!D) return; const h = estado['cx:' + t] || {};
        out.push({ k: 'cx:' + t, foto: t, em: '⚰️', nome: D.name, lv: t === 'cataRei' ? '140' : '110–137', lugar: t === 'cataRei' ? 'Catacumbas, 10º andar' : 'Catacumbas, 1º ao 9º andar', onde: lug, vivo: false, D, tag,
          quedas: Catacumba.quedas ? (t === 'cataRei' ? [...Catacumba.quedas(9, true, true), ['brasa_ancestral', 1, 3]] : [...Catacumba.quedas(8, true, false), ['brasa_ancestral', .65, 1]]) : D.drops, nota: t === 'cataRei' ? '' : 'Contas do 9º andar. Quanto mais fundo, mais ele solta; as peças Sepulcrais só do 5º em diante.',
          tempo: ['cada um', 'tem o seu'], status: `🗝️ Cada jogador enfrenta o seu. Renasce <b>${t === 'cataRei' ? '10' : '5'} min</b> depois de cair. Entrada pela <b>Central das Masmorras</b> (Limiar).`,
          hist: 'cx:' + t, matou: h.matou, quando: h.cru, inf: [['st_hp', 'Vida', t === 'cataRei' ? 'a maior de todas lá' : 'cresce por andar'], ['st_atk', 'Ataque', t === 'cataRei' ? 'o maior de todos lá' : 'cresce por andar'], ['ic_relogio', 'Volta', t === 'cataRei' ? '10 min depois' : '5 min depois'], ['ic_caveira', 'De quem é', 'cada um tem o seu']], ir: irC, irTxt: 1 }); });
    }
    return out.sort((a, b) => nivel(a) - nivel(b));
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
        { const v = e.target.closest('[data-vai]'); if (v) { Audio8.sfx('click'); const [ab, t] = v.dataset.vai.split('|'); aba = ab; sel = null; Padrao.zera(w); const o = t && itens().find(q => q.foto === t); if (o) { sel = o.k; rola = true; } return desenhar(); } }
        /* a arma abre a aba Conjuntos do Livro; a relíquia, o Relicário */
        { const c = e.target.closest('[data-conj]'), r = e.target.closest('[data-rel]'); if (c || r) { Audio8.sfx('click'); fechar(); if (r) return Reliquias.abrir(r.dataset.rel); return Livro.abre({ conj: ITEMS[c.dataset.conj].set, peca: c.dataset.conj }); } }
        if (e.target.closest('[data-ir]')) { Audio8.sfx('click'); const it = itens().find(o => o.k === sel) || itens()[0]; if (it && it.ir) it.ir(); return; }
        if (l) { Audio8.sfx('click'); sel = l.dataset.it; const r = w.querySelector('.mv-rol'); if (r) r.scrollTop = 0; return desenhar(); }
      });
      if (typeof JANELAS !== 'undefined' && !JANELAS.includes('mvpwin')) JANELAS.push('mvpwin');
    }
    return w;
  }
  function fechar() { aberto = null; const w = document.getElementById('mvpwin'); if (w) w.classList.add('hidden'); }
  function abrir(qual, foto) { if (qual) aba = qual; if (foto) { const o = itens().find(q => q.foto === foto); if (o) { sel = o.k; rola = true; } } const w = janela(); if (typeof fecharJanelas === 'function') fecharJanelas('mvpwin'); w.classList.remove('hidden'); aberto = 'tela'; pedir(); desenhar(); }
  const render = () => desenhar();
  // ---------------- 🎯 01/01: cada pedaço do cartão. Os dados vêm do chefes_uso.js; aqui é só aparência
  const pct = ch => (ch * 100).toFixed(ch < .01 ? 2 : ch < .1 ? 1 : 0).replace('.', ',').replace(/,0$/, '') + '%', HER = { mae: 'Mãe' }, heroi = c => HER[c] || c[0].toUpperCase() + c.slice(1);
  const fotoDe = (t, grande) => FOTOS[t] ? arq(t, !grande) : FOTO[t] || (t in FOTO ? '' : (fila.add(t), ''));
  const uso = o => o.U || (o.U = ChefesUso.de(o.foto, o.quedas)), quedas = o => o.Q || (o.Q = ChefesUso.quedas(o.quedas || (o.D && o.D.drops)));
  const linhaU = (img, titulo, sub, lado = '', c = '', vai = '') => `<div class="mv-u ${c}${vai ? ' vai' : ''}" ${vai}><span class="mv-ui">${img}</span><span class="mv-ut"><b>${titulo}</b>${sub ? `<small>${sub}</small>` : ''}</span>${lado ? `<em>${lado}</em>` : ''}</div>`;
  /* 📜 a terceira parte (o Rone, 01/01: "sobre as quest em uma terceira parte no final depois dos Mvp"): quem pede ESTE chefe, com o rosto de quem pediu; o que só ele dá;
     e os pedidos de outros chefes, que levam até eles */
  const GR = { campo: 'mvp', guardiao: 'mini', kravenox: 'kvx', alfa: 'alfa' }, minis = () => minis.S || (minis.S = new Set(lista().map(o => o.type)));
  const abaDe = t => { const D = MOBDEF[t]; return !D ? '' : D.alfa ? 'alfa' : D.field ? 'mvp' : t === 'kravenox' ? 'kvx' : t === 'vermeColosso' ? 'verme' : typeof Devorador !== 'undefined' && t === Devorador.TIPO ? 'noite' : t === 'cataRei' || t === 'cataGuardiao' ? 'cata' : minis().has(t) ? 'mini' : ''; };
  const abaQ = q => q.t ? abaDe(q.t) : GR[q.g] || '', dePessoa = () => ChefesUso.pedidos().filter(q => q.ja && !q.geral && abaQ(q));
  const rosto = q => { const r = !q.geral && typeof Retratos !== 'undefined' && Retratos.de(q.quem); return r ? `<img src="${r}" alt="">` : Padrao.ic(q.img); };
  const falta = q => q.dano ? 'dano nele' : `falta${q.n - q.tem > 1 ? 'm' : ''} ${num(q.n - q.tem)}`;
  function missoesHtml(o) {
    const U = uso(o), ic = Padrao.ic, sec = (t, h) => h.length ? `<div class="mv-sec"><h5>${t}</h5>${h.join('')}</div>` : '', dele = U.abertas.filter(q => !q.geral);
    const pede = q => `<div class="mv-u ms"><span class="mv-ui ros">${rosto(q)}</span><span class="mv-ut"><b>${q.txt}</b><small>${q.geral ? '' : 'Pedido de '}${q.quem} · ${falta(q)}</small>${Padrao.barra(q.tem, q.n)}</span></div>`;
    const so = []; if (U.arma) so.push(linhaU(icItem(U.arma.id), ITEMS[U.arma.id].name, `Arma do seu herói, conjunto ${U.arma.conjunto}, nível ${U.arma.nivel}`, U.arma.tem ? 'você tem' : pct(U.arma.ch), U.arma.tem ? 'ok' : '', `data-conj="${U.arma.id}"`));
    if (U.rel) { const r = U.rel, im = `<img class="${r.tem ? '' : 'mv-som'}" src="${Reliquias.url(r.id)}" alt="">`; so.push(r.varias ? linhaU(im, 'Uma relíquia em cada andar', 'A primeira vitória em cada um dá com certeza', `${r.tem} de ${r.varias}`, r.tem >= r.varias ? 'ok' : '') : r.tem ? linhaU(im, r.nome, r.poder, '★' + r.est, 'ok', `data-rel="${r.id}"`) : linhaU(im, 'Relíquia que você ainda não tem', 'A primeira vitória dá com certeza', '', '')); }
    if (U.carta) so.push(linhaU(icItem(U.carta.id), ITEMS[U.carta.id].name, U.carta.efeito, pct(U.carta.ch)));
    if (U.caca && U.caca.lv < 10 && o.D && !o.D.alfa) so.push(linhaU(ic('btn_best'), `Nível de caça ${U.caca.lv} de 10`, `${U.caca.prox - U.caca.n === 1 ? 'Falta 1 vitória' : `Faltam ${num(U.caca.prox - U.caca.n)} vitórias`} para o nível ${U.caca.lv + 1}${ITEMS['carta_' + o.foto] ? '. No 10, a carta é sua' : ''}`, `${num(U.caca.n)}/${num(U.caca.prox)}`));
    const ja = new Set(dele.map(q => q.quem)), L = [...new Set(U.depois.map(q => q.quem).filter(n => n && !ja.has(n)))], V = new Set(), outras = dePessoa().filter(q => !ChefesUso.serve(q, o.foto) && !V.has(q.txt + q.quem) && V.add(q.txt + q.quem));
    return `${sec('Pedem este chefe', [...dele.map(pede), ...U.abertas.filter(q => q.geral).map(pede)]) || '<div class="mv-sec"><h5>Pedem este chefe</h5><p class="mv-dep mv-mi">Nenhuma missão sua pede este por enquanto.</p></div>'}${L.length ? `<p class="mv-dep mv-ad">Mais adiante também ${L.length > 1 ? 'pedem' : 'pede'}: <b>${L.slice(0, 5).join('</b>, <b>')}</b>${L.length > 5 ? ` e mais ${L.length - 5}` : ''}.</p>` : ''}${sec('O que só ele dá', so)}${sec('Outras missões de chefe', outras.slice(0, 8).map(q => `<button class="mv-u mv-ou" data-vai="${abaQ(q)}|${q.t || ''}"><span class="mv-ui ros">${rosto(q)}</span><span class="mv-ut"><b>${q.txt}</b><small>${q.t ? MOBDEF[q.t].name : ({ campo: 'Chefes de campo', guardiao: 'Sentinela sem Rosto', kravenox: 'O Primeiro Silêncio', alfa: 'Qualquer alfa' })[q.g]} · ${q.dano ? falta(q) : `${num(q.tem)}/${num(q.n)}`}</small></span><em></em></button>`))}`;
  }
  function histHtml(o) {
    const n = uso(o).vezes, eu = `<p class="mv-eu">${Padrao.ic('ic_trofeu')}<span>${n ? `Você já derrotou <b>${num(n)} vez${n > 1 ? 'es' : ''}</b>` : 'Você ainda não derrotou'}</span></p>`; let L = o.hist ? ChefesUso.ultimos(o.hist) : []; if (o.matou && !L.length) L = [[o.matou, o.quando || 0]];
    const nomes = L.map(([q, d]) => `<p><b class="mv-quem" data-quem="${esc(q)}">${esc(q)}</b>${d ? `<small>há ${faz(d)}</small>` : o.semana ? '<small>nesta semana</small>' : ''}</p>`).join('');
    return `<div class="mv-sec"><h5>Histórico</h5>${eu}${nomes ? `<div class="mv-hs"><small>Últimos a derrotar</small>${nomes}</div>` : o.semNome ? '' : `<p class="mv-dep">${o.semana ? 'Ninguém derrotou nesta semana ainda.' : 'Ninguém derrotou ainda. O primeiro nome pode ser o seu.'}</p>`}</div>`;
  }
  function quedasHtml(o) { const L = quedas(o).slice(0, 22); return L.length ? `<div class="mv-sec"><h5>${Padrao.ic('chefes_saque')}Pode soltar</h5><div class="mv-drops">${L.map(q => `<span class="pd-t${ITEMS[q.id].cls === P.cls ? ' meu' : ''}"><span class="mv-qi">${icItem(q.id)}</span><span>${q.n > 1 ? `<b>${q.n}×</b> ` : ''}${ITEMS[q.id].name}${ITEMS[q.id].cls && ITEMS[q.id].cls !== P.cls ? ` <small>${heroi(ITEMS[q.id].cls)}</small>` : ''}</span> <b class="${q.ch >= 1 ? 'ok' : ''}">${q.ch >= 1 ? 'sempre' : pct(q.ch)}</b></span>`).join('')}</div>${o.nota ? `<p class="mv-dep">${o.nota}</p>` : ''}</div>` : ''; }
  /* 📅 as próximas vezes dos chefes de hora marcada: a hora e o lugar saem da ocasioes() de cada um, a mesma que a Agenda usa */
  const SEMD = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
  function proximas(a) {
    const [M, dias] = a === 'kvx' ? [typeof Kvx !== 'undefined' && Kvx, 30] : a === 'noite' ? [typeof Devorador !== 'undefined' && Devorador, 3] : a === 'verme' ? [typeof Verme !== 'undefined' && Verme, 75] : []; if (!M || !M.ocasioes) return '';
    const ag = Date.now(), dia = t => { const d = new Date(t); d.setHours(0, 0, 0, 0); return Math.round((d - new Date().setHours(0, 0, 0, 0)) / 864e5); }; let L = []; try { L = M.ocasioes(ag, ag + dias * 864e5).slice(0, 5); } catch (e) { } if (!L.length) return '';
    return `<div class="mv-px"><small>Próximas vezes</small>${L.map(o => { const n = dia(o.t0), d = new Date(o.t0), h = d.getHours() + 'h' + (d.getMinutes() ? String(d.getMinutes()).padStart(2, '0') : ''); return `<p class="${o.t0 <= ag ? 'ja' : ''}">${Padrao.ic('ic_relogio')}<b>${n === 0 ? 'Hoje' : n === 1 ? 'Amanhã' : `${SEMD[d.getDay()]}, ${d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })}`}, ${h}</b><span>${o.t0 <= ag ? (o.caiu ? 'já caiu' : 'agora') : ''}${o.t0 <= ag && o.lugar ? ' · ' : ''}${o.lugar ? o.lugar[0] : ''}</span></p>`; }).join('')}</div>`;
  }
  /* o cartão da lista, o mesmo em todas as abas (serve para os alfas também): { k, foto, nome, lv, lugar, vivo, D ou quedas, tempo, matou, quando } */
  function cartao(o, icAba) {
    if (!o.matou && o.hist) { const u = ChefesUso.ultimos(o.hist)[0]; if (u) [o.matou, o.quando] = u; } const f = fotoDe(o.foto), U = uso(o), m = U.abertas.find(q => !q.geral && !q.dano), v = U.vezes;
    return `<div class="pd-l mv-l${o.vivo ? ' vivo' : ''}${o.k === sel ? ' sel' : ''}" data-it="${o.k}"><span class="pd-q mv-q">${f ? `<img src="${f}" alt="" decoding="async">` : Padrao.ic(icAba)}</span>
        <span class="mv-ln"><span class="mv-lt"><b>${o.nome}</b><small>Nv ${o.lv}</small></span><small class="mv-lg">${o.lugar}${v ? ` · você: <b>${num(v)}×</b>` : ''}</small><span class="mv-dr">${quedas(o).slice(0, 5).map(q => `<span class="mv-d${ITEMS[q.id].cls === P.cls ? ' meu' : ''}" title="${ITEMS[q.id].name} · ${q.ch >= 1 ? 'sempre' : pct(q.ch)}">${icItem(q.id)}${q.n > 1 ? `<i>${q.n}</i>` : ''}</span>`).join('')}${m ? `<span class="mv-ms" title="${esc(m.txt)}, pedido de ${esc(m.quem)}">${Padrao.ic('chefes_missao')}${num(m.tem)}/${num(m.n)}</span>` : ''}</span></span>
        <span class="mv-t">${o.tempo.map((t, i) => i === (o.tempo.length > 1 && !o.vivo ? 1 : 0) ? `<b>${t}</b>` : `<small>${t}</small>`).join('')}</span></div>`;
  }
  /* deixa as fotos grandes da aba prontas (uns 45 KB cada, uma vez só): ao tocar em outro chefe ela já está lá */
  const pediu = new Set(); const prepara = L => { const f = L.map(o => o.foto).filter(t => FOTOS[t] && !pediu.has(t)); f.forEach((t, i) => { pediu.add(t); setTimeout(() => { new Image().src = arq(t); }, 250 + i * 120); }); };
  function desenhar() {
    const w = janela(); if (w.classList.contains('hidden')) return;
    if (tirarFila()) setTimeout(() => { if (aberto) desenhar(); }, 60);
    /* abre no chefe que uma missão sua pede, de preferência vivo e do seu tamanho */
    const L = itens(), bom = o => (uso(o).abertas.some(q => !q.geral) ? 0 : 1000) + (o.vivo ? 0 : 200) + Math.abs(nivel(o) - P.lv) + (nivel(o) > P.lv + 3 ? 60 : 0); if (!L.find(o => o.k === sel)) { sel = (L.slice().sort((a, b) => bom(a) - bom(b))[0] || {}).k || null; rola = true; }
    prepara(L); const it = L.find(o => o.k === sel), A = ABAS.find(a => a.id === aba), ic = Padrao.ic, F = it && FOTOS[it.foto], precisa = new Set(dePessoa().map(abaQ));
    /* 31/12: na moldura escura com dourado (padrao.js); os emojis dos textos viram os ícones pintados lá dentro */
    const tabs = ABAS.map(a => `<button class="mv-aba${a.id === aba ? ' on' : ''}" data-aba="${a.id}">${ic(a.img)}${precisa.has(a.id) ? '<i class="mv-pr" title="Uma missão sua pede">!</i>' : ''}<small>${a.nome}</small></button>`).join('');
    const st = it && (it.vivo ? (aba === 'kvx' || aba === 'verme' ? 'Acordado' : aba === 'noite' ? 'No chão' : 'Vivo') : aba === 'noite' ? 'Lá em cima' : aba === 'cata' ? 'Masmorra' : aba === 'kvx' || aba === 'verme' ? 'Dormindo' : aba === 'alfa' || aba === 'mini' ? 'Renascendo' : 'Não está');
    const fotoG = it ? fotoDe(it.foto, true) : '', hi = it && typeof ChefesHistoria !== 'undefined' ? ChefesHistoria.de(it.foto) : '';
    const card = it ? `<div class="mv-rol pd-r"><div class="mv-palco ${it.vivo ? 'vivo ' : ''}mv-${aba}"${F ? ` style="--c:${F[0]}"` : ''}>${fotoG && !F ? `<i class="mv-fd" style="background-image:url('${fotoG}')"></i>` : ''}${fotoG ? `<img class="mv-f${F ? F[1] : 'v'}" src="${fotoG}" alt="">` : ''}<span class="mv-st">${st}</span>${it.tag ? `<span class="mv-tag">${it.tag}</span>` : ''}</div><div class="mv-nm"><b>${it.nome}</b><small>Nível ${it.lv}</small></div>
        ${hi ? `<div class="mv-sec"><h5>${ic('chefes_historia')}História</h5></div><p class="mv-his">${hi}</p>` : ''}<div class="mv-info"><p>${ic('ic_mapa')}<span><b>${(it.onde || it.lugar).replace(/^./, c => c.toUpperCase())}</b></span></p><p class="mv-sit"><span>${it.status}</span></p></div>
        <div class="mv-fic">${(it.inf || []).map(([i, t, v]) => `<div>${ic(i)}<span><small>${t}</small><b>${v}</b></span></div>`).join('')}</div>${it.obs ? `<p class="mv-dep mv-obs">${it.obs}</p>` : ''}${quedasHtml(it)}${histHtml(it)}</div><div class="mv-pe"${it.ir ? '' : ' style="display:none"'}><button class="pd-b" data-ir>${ic(it.irTxt ? 'ic_galaxia' : 'ic_pegada')}${it.irTxt ? 'Ir à Central' : 'Ir até lá'}</button></div>` : '<p class="mv-nada">Nada aqui.</p>';
    const linhas = L.map(o => cartao(o, A.img)).join(''), vv = L.filter(o => o.vivo).length, M = dePessoa().length;
    Padrao.janela(w, { icone: 'btn_mvp', titulo: 'Chefes', classe: 'mv-m0', topo: vv ? `<span class="mv-av">${vv} ${vv > 1 ? 'vivos' : 'vivo'} agora</span>` : '', corpo: [['mv-abas pd-r', tabs], ['mv-meio', card],
      ['mv-lista pd-r', `${Padrao.faixa(A.img, { mvp: 'Chefes de campo (MVP)', mini: 'Chefes do mapa', alfa: 'Alfas', kvx: 'O Primeiro Silêncio', noite: 'O Primeiro Devorador', verme: 'Verme Colossal', cata: 'Catacumbas' }[aba], L.length > 1 ? L.length : '')}<p class="mv-ex">${EXP[aba].replace(/^<b>[^<]*<\/b> ?/, '').replace(/^./, c => c.toUpperCase())}</p>${linhas}${proximas(aba)}`],
      ['mv-miss pd-r', it ? `${Padrao.faixa('chefes_missao', 'Missões', M ? `${M} abertas` : '')}${missoesHtml(it)}` : '']] });
    if (rola) { rola = false; const r = w.querySelector('.mv-l.sel'), c = w.querySelector('.mv-lista'); if (r && c) c.scrollTop = Math.max(0, r.offsetTop - c.offsetTop - (c.clientHeight - r.offsetHeight) / 2); }
    relogios(w);
  }
  const css = document.createElement('style'); css.textContent = `
    #mvpwin > .pd-w { width: min(1560px, 100%); height: min(920px, 100%); } .mv-m0 { display: grid; grid-template-columns: 98px minmax(0, 1.04fr) minmax(0, 1.2fr) minmax(0, .9fr); position: relative; } .mv-av { padding: 4px 13px; border-radius: 15px; background: linear-gradient(180deg, #4fae68, #2b7040); font-weight: 800; color: #eafff0; white-space: nowrap; }
    .mv-abas { display: flex; flex-direction: column; gap: 5px; padding: 8px 7px; border-right: 1px solid rgba(217,170,72,.3); background: rgba(0,0,0,.2); scrollbar-width: none; } .mv-aba { flex: 1 1 0; min-height: 72px; max-height: 104px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 1px; padding: 4px 2px; border-radius: 11px; border: 1px solid rgba(255,255,255,.1); background: rgba(255,255,255,.04); } .mv-aba { position: relative; } .mv-aba .pd-i { width: 62px; height: 62px; border-radius: 0; filter: saturate(.8) brightness(.82); transition: transform .16s; } .mv-aba.on .pd-i { filter: drop-shadow(0 0 9px rgba(255,190,80,.5)); transform: scale(1.09); } .mv-pr { position: absolute; top: 3px; right: 9px; width: 18px; height: 18px; border-radius: 50%; font: 800 13px/18px Nunito, sans-serif; text-align: center; color: #2b1604; background: linear-gradient(180deg, #ffe08c, #d3942e); box-shadow: 0 1px 4px #000; } .mv-aba small { font-size: 11px !important; font-weight: 700; line-height: 1.05; text-align: center; color: #c9bcd6; } .mv-aba.on { background: linear-gradient(180deg, rgba(242,200,106,.34), rgba(242,200,106,.1)); border-color: #f2c86a; } .mv-aba.on small { color: #ffe6ac; }
    .mv-meio { min-width: 0; min-height: 0; display: flex; flex-direction: column; border-right: 1px solid rgba(217,170,72,.3); } .mv-rol { flex: 1; display: flex; flex-direction: column; } .mv-rol > * { flex: none; } .mv-nada { padding: 20px; text-align: center; color: #a99cb8; }
    .mv-palco { position: relative; height: 236px; overflow: hidden; display: flex; align-items: center; justify-content: center; background: radial-gradient(circle at 50% 44%, rgba(140,92,190,.6), rgba(24,14,34,.96) 72%); } .mv-mvp { background: radial-gradient(circle at 50% 44%, rgba(214,110,60,.6), rgba(34,14,20,.96) 72%); } .mv-alfa { background: radial-gradient(circle at 50% 44%, rgba(236,190,80,.5), rgba(36,24,14,.96) 72%); } .mv-palco[style] { background: linear-gradient(180deg, rgba(14,8,22,.25), rgba(14,8,22,.72)), radial-gradient(circle at 50% 40%, var(--c), #150d1e 74%); }
    .mv-palco > img { height: 206px; max-width: 80%; object-fit: contain; border-radius: 12px; filter: drop-shadow(0 8px 14px rgba(0,0,0,.65)); } .mv-palco > img.mv-fa { align-self: flex-start; height: 332px; max-width: none; margin: 8px 0 0; } .mv-palco > img.mv-fl { height: 226px; max-width: 98%; margin: 0; } .mv-st, .mv-tag { position: absolute; top: 10px; padding: 3px 11px; border-radius: 11px; font-weight: 800; font-size: 12px; background: rgba(12,7,14,.75); color: #e6d9c0; border: 1px solid rgba(255,206,120,.4); } .mv-st { left: 10px; } .mv-tag { right: 10px; color: #ffd98a; } .vivo .mv-st { background: linear-gradient(180deg, #4fae68, #2b7040); color: #eafff0; border-color: #a9efb8; }
    .mv-nm { display: flex; align-items: baseline; justify-content: center; flex-wrap: wrap; column-gap: 10px; padding: 7px 14px 8px; text-align: center; background: linear-gradient(180deg, #2c1a36, #190f20); border-top: 1.5px solid rgba(217,170,72,.45); border-bottom: 1px solid rgba(217,170,72,.25); line-height: 1.15; } .mv-nm b { font: 800 20px/1.1 Cinzel, Georgia, serif; color: #ffe6a8; text-shadow: 0 2px 5px #000; } .mv-nm small { font-weight: 800; color: #ffd98a; } .mv-st, .mv-tag { z-index: 2; } .mv-fd { position: absolute; inset: -18px; background-size: cover; background-position: 50% 30%; filter: blur(13px) brightness(.55) saturate(1.1); } .mv-palco > img.mv-fv { position: relative; width: 62%; height: auto; max-width: none; margin: 0; align-self: center; border-radius: 0; filter: none; -webkit-mask-image: linear-gradient(90deg, transparent, #000 16%, #000 84%, transparent); mask-image: linear-gradient(90deg, transparent, #000 16%, #000 84%, transparent); }
    .mv-his { margin: 1px 14px 2px !important; padding: 2px 0 2px 12px; border-left: 3px solid #c9963f; font: italic 600 14px/1.5 Georgia, 'Times New Roman', serif; color: #f1e3c6; } .mv-fic { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6px; padding: 8px 14px 3px; } .mv-fic > div { display: flex; align-items: center; gap: 7px; padding: 6px 7px; border-radius: 11px; background: rgba(0,0,0,.3); border: 1px solid rgba(217,170,72,.22); } .mv-fic .pd-i { width: 25px; height: 25px; } .mv-fic span { min-width: 0; line-height: 1.16; } .mv-fic small { display: block; font-size: 11px; } .mv-fic b { display: block; font-size: 13px; color: #ffeccb; overflow-wrap: anywhere; } .mv-obs { padding: 0 14px; }
    .mv-miss { display: flex; flex-direction: column; padding: 0 13px 13px; border-left: 1px solid rgba(217,170,72,.3); background: rgba(0,0,0,.16); } .mv-miss > * { flex: none; } .mv-miss .pd-f { margin: 11px -2px 0; } .mv-miss .mv-sec { padding: 10px 0 2px; } .mv-ad { padding: 0; } .mv-ui.ros { width: 44px; height: 44px; } .mv-ui.ros > img { width: 44px !important; height: 44px !important; object-fit: cover; object-position: 50% 20%; border-radius: 11px; border: 1.5px solid rgba(217,170,72,.55); background: #241a2c; } .mv-ui.ros > img.pd-i { border: 0; background: none; object-fit: contain; } .mv-ou { width: 100%; text-align: left; cursor: pointer; font: inherit; } .mv-ou .mv-ui.ros, .mv-ou .mv-ui.ros > img { width: 34px !important; height: 34px !important; border-radius: 9px; } .mv-ou em::after { content: '›'; color: #f2c86a; font-size: 19px; line-height: 0; }
    .mv-info { padding: 11px 14px 4px; display: flex; flex-direction: column; gap: 7px; } .mv-info p { display: flex; align-items: flex-start; gap: 8px; line-height: 1.36; font-size: 13.5px; } .mv-info p > .pd-i { width: 21px; height: 21px; } .mv-info b { color: #ffe0a0; } .mv-sit { padding: 8px 11px; border-radius: 11px; background: rgba(0,0,0,.32); border: 1px solid rgba(255,255,255,.08); } .mv-mut { color: #cbbfd8; font-size: 12.5px !important; } .mv-quem { text-decoration: underline; cursor: pointer; }
    .mv-sec { padding: 9px 14px 2px; } .mv-sec h5 { display: flex; align-items: center; gap: 7px; margin: 0 0 6px; font: 800 14px/1.2 Cinzel, Georgia, serif; color: #ffd98a; } .mv-sec h5 .pd-i { width: 27px; height: 27px; border-radius: 0; } .mv-lista .pd-f .pd-i, .mv-miss .pd-f .pd-i { width: 32px; height: 32px; margin: -4px 0; border-radius: 0; } .mv-rol > .mv-mut { padding: 9px 14px 13px; } .mv-dep { margin: 6px 0 0 !important; font-size: 12.5px; line-height: 1.36; color: #cbbfd8; } .mv-dep.mv-mi { margin: 1px 0 7px !important; } .mv-dep b { color: #ffe0a0; font-weight: 800; }
    .mv-u { display: flex; align-items: center; gap: 9px; padding: 5px 9px 5px 6px; margin-bottom: 5px; border-radius: 11px; background: rgba(0,0,0,.28); border: 1px solid rgba(255,255,255,.09); } .mv-u.ms { border-color: #f2c86a; background: linear-gradient(90deg, rgba(242,200,106,.26), rgba(242,200,106,.07)); } .mv-ui { flex: none; width: 36px; height: 36px; display: flex; align-items: center; justify-content: center; } .mv-ui img, .mv-ui .ico-carta { max-width: 36px; max-height: 36px; } .mv-ui > img { width: 36px !important; height: 36px !important; object-fit: contain; border-radius: 8px; } .mv-ui .ico-carta { width: 27px; height: 38px; max-height: 38px; } .mv-d .ico-carta { width: auto; height: 31px; max-height: 31px; } .mv-d .ico-carta img, .mv-drops .ico-carta img { width: 100% !important; height: 100% !important; object-fit: cover; } .mv-qi { flex: none; width: 21px; height: 27px; display: flex; align-items: center; justify-content: center; } .mv-qi .ico-carta { width: auto; height: 27px; max-height: 27px; } .mv-som { filter: brightness(.28) saturate(.3); opacity: .85; }
    .mv-ut { flex: 1; min-width: 0; line-height: 1.24; } .mv-ut > b { display: block; font-size: 13px; color: #ffeccb; } .mv-ut small { display: block; font-size: 11.8px; } .mv-ut .pd-br { height: 14px; margin-top: 4px; } .mv-ut .pd-br span { line-height: 14px; font-size: 10.5px; } .mv-u em { flex: none; font-style: normal; font-weight: 800; font-size: 13px; color: #ffe0a0; white-space: nowrap; } .mv-u.ok em { color: #9be8a8; } .mv-u.vai { cursor: pointer; } .mv-u.vai em::after { content: '›'; margin-left: 6px; color: #f2c86a; font-size: 16px; line-height: 0; }
    .mv-eu { display: flex; align-items: center; gap: 8px; font-size: 13.5px; } .mv-eu .pd-i { width: 22px; height: 22px; } .mv-eu b { color: #ffe0a0; } .mv-hs { margin-top: 7px; padding: 6px 11px 7px; border-radius: 11px; background: rgba(0,0,0,.28); border: 1px solid rgba(255,255,255,.08); } .mv-hs > p { display: flex; justify-content: space-between; align-items: baseline; gap: 10px; padding: 4px 0 1px; font-size: 13px; } .mv-hs > p b { color: #ffe0a0; overflow-wrap: anywhere; } .mv-hs > p small { white-space: nowrap; }
    .mv-drops { display: flex; flex-wrap: wrap; gap: 5px; } .mv-drops .pd-t { white-space: normal; } .mv-drops .pd-t b { color: #ffe0a0; } .mv-drops .pd-t > b.ok { color: #9be8a8; } .mv-drops .pd-t small { font-size: 11px; } .mv-drops .meu { border-color: #f2c86a; background: rgba(242,200,106,.16); } .mv-pe { flex: none; padding: 9px 14px 11px; border-top: 1px solid rgba(217,170,72,.3); background: rgba(0,0,0,.24); } .mv-pe .pd-b { width: 100%; } .mv-pe .pd-i { width: 23px; height: 23px; }
    .mv-lista { display: flex; flex-direction: column; gap: 7px; padding: 0 13px 13px; } .mv-lista > * { flex: none; } .mv-lista .pd-f { margin: 11px -2px 0; } .mv-ex { padding: 0 4px 3px; font-size: 12.7px; line-height: 1.38; color: #cbbfd8; } .mv-l.vivo { border-color: rgba(111,224,127,.6); background: linear-gradient(90deg, rgba(60,150,80,.26), rgba(0,0,0,.24)); } .mv-l.vivo.sel { border-color: #ffe08a; }
    .mv-q { width: 72px; height: 72px; } .mv-q img { object-fit: cover; } .mv-ln { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 5px; } .mv-lt { display: flex; gap: 8px; align-items: baseline; } .mv-lt b { font: 800 14.5px/1.15 Cinzel, Georgia, serif; color: #ffe0a0; } .mv-lt small { font-weight: 800; color: #ffd98a; white-space: nowrap; } .mv-lg b { color: #ffe0a0; } .mv-lg { margin: -3px 0 1px; font-size: 12px; line-height: 1.2; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; } .mv-ms { display: inline-flex; align-items: center; gap: 3px; align-self: center; margin-left: 3px; padding: 2px 8px 2px 4px; border-radius: 10px; font-size: 11.5px; font-weight: 800; line-height: 1.15; color: #2b1604; background: linear-gradient(180deg, #f6cf74, #c98a2c); white-space: nowrap; } .mv-dr { display: flex; flex-wrap: wrap; gap: 4px; } .mv-d.meu { border-color: #ffe08a; box-shadow: 0 0 0 1px #ffe08a, 0 0 8px rgba(255,208,110,.55); } .mv-d i { position: absolute; right: -3px; bottom: -4px; min-width: 15px; padding: 0 3px; border-radius: 7px; font: 800 10px/14px Nunito, sans-serif; text-align: center; color: #fff; background: #3a2448; border: 1px solid rgba(255,220,150,.6); } .mv-d { position: relative; flex: none; width: 31px; height: 31px; display: flex; align-items: center; justify-content: center; border-radius: 8px; background: rgba(0,0,0,.34); border: 1px solid rgba(217,170,72,.35); } .mv-d img { width: 27px !important; height: 27px !important; object-fit: contain; }
    .mv-t { flex: none; width: 94px; padding: 5px 6px; border-radius: 10px; text-align: center; background: rgba(0,0,0,.36); border: 1px solid rgba(255,255,255,.08); line-height: 1.15; } .mv-t b { display: block; font-size: 14px; color: #ffe6ac; } .mv-t small { display: block; font-size: 10.5px; } .vivo .mv-t { background: linear-gradient(180deg, #4fae68, #2b7040); border-color: #a9efb8; } .vivo .mv-t b, .vivo .mv-t small { color: #f2fff5; }
    .mv-ms .pd-i { width: 19px; height: 19px; margin: -3px 0; border-radius: 0; }
    .mv-px { padding: 8px 12px 9px; border-radius: 12px; border: 1.5px solid rgba(255,255,255,.1); background: rgba(0,0,0,.22); } .mv-px > p { display: flex; align-items: center; gap: 9px; padding: 6px 0 0; font-size: 13.5px; } .mv-px .pd-i { width: 21px; height: 21px; } .mv-px b { color: #ffe0a0; } .mv-px span { margin-left: auto; color: #e6dcee; } .mv-px .ja b, .mv-px .ja span { color: #9be8a8; }
    .mv-eq { position: absolute; inset: 0; z-index: 6; display: flex; align-items: center; justify-content: center; background: rgba(6,3,12,.8); } .mv-eqc { width: min(620px, 94%); max-height: 94%; overflow-y: auto; border: 2px solid #b98a3a; border-radius: 15px; background: #130d1a radial-gradient(120% 90% at 18% 0%, #2c2036, #130d1a 70%); padding: 0 0 13px; } .mv-eqt { display: flex; align-items: center; gap: 9px; padding: 7px 9px 7px 13px; background: linear-gradient(180deg, #41264e, #251631); border-bottom: 1.5px solid #b98a3a; } .mv-eqt b { flex: 1; font: 800 17px Cinzel, Georgia, serif; color: #ffe0a0; } .mv-eqt .pd-i { width: 25px; height: 25px; } .mv-eqc > p { padding: 9px 14px; }
    .mv-eqg { display: grid; grid-template-columns: 1fr 1fr; gap: 7px; padding: 0 13px; } .mv-es { display: flex; align-items: center; gap: 9px; padding: 5px 9px 5px 5px; border-radius: 11px; background: rgba(0,0,0,.3); border: 1.5px solid rgba(255,255,255,.12); } .mv-es > span:last-child { min-width: 0; } .mv-es small, .mv-es b { display: block; line-height: 1.2; } .mv-es i { font-style: normal; color: #a99cb8; } .mv-es.r1 { border-color: #4a90ff; } .mv-es.r2 { border-color: #a565ff; } .mv-es.r3 { border-color: #ffa52e; } .mv-es.r4 { border-color: #ff5252; } .mv-es.r5 { border-color: #3dffd2; } .mv-es.r6 { border-color: #ffe9a0; } .mv-ei { flex: none; width: 42px; height: 42px; display: flex; align-items: center; justify-content: center; } .mv-ei img { width: 40px !important; height: 40px !important; object-fit: contain; } .mv-ei .slot-vazio { opacity: .35; filter: grayscale(.6); }
    @media (max-height: 520px) { .mv-m0 { grid-template-columns: 58px minmax(0, 1.02fr) minmax(0, 1.16fr) minmax(0, .88fr); } .mv-aba .pd-i { width: 37px; height: 37px; border-radius: 0; } .mv-pr { top: 1px; right: 5px; width: 14px; height: 14px; font-size: 10.5px; line-height: 14px; } .mv-his { margin: 7px 9px 1px !important; padding-left: 8px; font-size: 11.8px; line-height: 1.4; } .mv-fic { grid-template-columns: 1fr 1fr; gap: 4px; padding: 5px 9px 2px; } .mv-fic > div { padding: 3px 5px; gap: 5px; border-radius: 8px; } .mv-fic .pd-i { width: 18px; height: 18px; } .mv-fic small { font-size: 9.4px; } .mv-fic b { font-size: 11.2px; } .mv-obs { padding: 0 9px; } .mv-miss { padding: 0 8px 8px; } .mv-miss .pd-f { margin-top: 6px; } .mv-miss .mv-sec { padding: 6px 0 1px; } .mv-ui.ros, .mv-ui.ros > img { width: 32px !important; height: 32px !important; border-radius: 8px; } .mv-ou .mv-ui.ros, .mv-ou .mv-ui.ros > img { width: 27px !important; height: 27px !important; } .mv-abas { padding: 5px; gap: 4px; } .mv-aba { min-height: 47px; padding: 1px 1px 2px; gap: 0; border-radius: 9px; } .mv-aba small { font-size: 8.7px !important; } .mv-palco { height: 122px; } .mv-palco > img { height: 104px; } .mv-palco > img.mv-fa { height: 176px; margin: 4px 0 0; } .mv-palco > img.mv-fl { height: 118px; margin: 0; } .mv-st, .mv-tag { top: 5px; font-size: 10px; padding: 1px 7px; } .mv-st { left: 6px; } .mv-tag { right: 6px; } .mv-nm { padding: 4px 8px 5px; column-gap: 7px; } .mv-nm b { font-size: 14px; } .mv-info { padding: 6px 9px 2px; gap: 4px; } .mv-info p { font-size: 11.8px; line-height: 1.28; gap: 6px; } .mv-info p > .pd-i { width: 17px; height: 17px; } .mv-sit { padding: 5px 8px; } .mv-mut { font-size: 11px !important; } .mv-sec { padding: 6px 9px 1px; } .mv-sec h5 { font-size: 12px; margin-bottom: 4px; gap: 5px; } .mv-sec h5 .pd-i { width: 20px; height: 20px; } .mv-lista .pd-f .pd-i, .mv-miss .pd-f .pd-i { width: 25px; height: 25px; margin: -3px 0; } .mv-rol > .mv-mut { padding: 6px 9px 9px; } .mv-dep { font-size: 11px; margin-top: 4px !important; } .mv-u { gap: 7px; padding: 4px 7px 4px 4px; margin-bottom: 4px; border-radius: 9px; } .mv-ui { width: 30px; height: 30px; } .mv-ui > img { width: 30px !important; height: 30px !important; } .mv-ui img, .mv-ui .ico-carta { max-width: 30px; max-height: 30px; } .mv-ut > b { font-size: 11.8px; } .mv-ut small { font-size: 10.6px; } .mv-ut .pd-br { height: 12px; margin-top: 3px; } .mv-ut .pd-br span { line-height: 12px; font-size: 9.5px; } .mv-u em { font-size: 11.5px; } .mv-eu, .mv-hs > p { font-size: 11.8px; } .mv-eu .pd-i { width: 18px; height: 18px; } .mv-hs { padding: 4px 9px 5px; margin-top: 5px; } .mv-pe { padding: 5px 9px 7px; }
      .mv-lista { padding: 0 8px 8px; gap: 5px; } .mv-lista .pd-f { margin-top: 6px; } .mv-ex { font-size: 11.2px; line-height: 1.3; } .mv-px { padding: 5px 9px 6px; } .mv-px > p { font-size: 11.8px; padding-top: 4px; gap: 7px; } .mv-px .pd-i { width: 17px; height: 17px; } .mv-q { width: 54px; height: 54px; border-radius: 9px; } .mv-ln { gap: 3px; } .mv-lt b { font-size: 12.3px; } .mv-lg { margin: -2px 0 0; font-size: 10.6px; } .mv-ms { font-size: 10px; padding: 1px 6px 1px 3px; margin-left: 1px; } .mv-ms .pd-i { width: 15px; height: 15px; } .mv-d { width: 24px; height: 24px; border-radius: 6px; } .mv-d img { width: 20px !important; height: 20px !important; } .mv-d .ico-carta { height: 24px; max-height: 24px; } .mv-qi { width: 18px; height: 22px; } .mv-qi .ico-carta { height: 22px; max-height: 22px; } .mv-t { width: 76px; padding: 4px; } .mv-t b { font-size: 12.3px; } .mv-t small { font-size: 9.3px; } .mv-eqg { gap: 5px; padding: 0 9px; } .mv-ei { width: 32px; height: 32px; } .mv-ei img { width: 30px !important; height: 30px !important; } .mv-eqc > p { padding: 6px 11px; } }`;
  document.head.appendChild(css);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(init, 500)); else setTimeout(init, 500);
  return { FOTOS, abrir, lista, lugar: nomeLugar, foto: fotoMob, foto3d };
})();
