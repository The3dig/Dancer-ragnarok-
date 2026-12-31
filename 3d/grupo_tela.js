// =====================================================================
//  👥 A janela do grupo (31/12). O Rone: "Arruma os grupos no nossos padrões" e "o grupo tem que ser exatamente cmko estão vestidos".
//  A mesma moldura de madeira e ouro do Livro de Chapéus e das lojas (vitrine.js), com o grupo inteiro em pé, lado a lado, ao vivo:
//  cada um com a forma, a skin, o chapéu, o traje, a aura e o rastro dele (vestido.js), no tamanho certo um perto do outro.
//   - GrupoTela.abre()    a janela de sempre: ver o grupo, chamar gente, tocar em alguém para o menu dele.
//   - GrupoTela.abre(o)   a mesma janela para entrar numa masmorra de grupo: chama gente ou bots e aperta "Entrar". o vem de Grupo.montar.
//  Só tela: convite, líder, XP, sorteio e aceite ficam no grupo.js, e os bots no bots.js.
// =====================================================================
'use strict';
const GrupoTela = (() => {
  const B = () => window.GAME_BASE || '', ui = (n, c = '') => `<img class="${c}" src="${B()}arte/ui/${n}.webp" alt="">`, esc = t => String(t || '').replace(/[<>&"]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[c])).slice(0, 40);
  const FUNDO = { minas: 'bn_mina', cripta: 'bn_cripta', eco: 'bn_templo', fsinos: 'bn_cata', fcinzas: 'bn_cata', ftrono: 'bn_cata' };
  const lvCor = hp => hp > 60 ? '#5ae07a' : hp > 30 ? '#ffd060' : '#ff5a5a', temBots = () => typeof Bots !== 'undefined';
  let w = null, alvo = null, aba = 'gente', vs = null;
  const on = () => !!w && !w.classList.contains('hidden'), nCls = (cls, g) => { try { return className(cls, g) || ''; } catch (e) { return ''; } };

  // ---------------- quem está no grupo, do jeito que está vestido
  function gente() {
    const L = [{ k: 'eu', eu: 1, nome: P.name, lv: P.lv, cl: nCls(P.cls, P.gender), v: Vestido.meu(), hp: Math.round(P.hp / stats.maxHp() * 100), morto: P.dead, onde: 'você' }];
    for (const r of Grupo.membros().slice(0, 7)) { const s = r.s, l = s.look || {}, morto = s.st === 'd'; L.push({ k: r.peer, peer: r.peer, nome: r.n, lv: s.lv, cl: nCls(l.cls, l.gender), v: Vestido.de(s), hp: morto ? 0 : Math.max(0, Math.min(100, s.hp ?? 100)), morto, onde: morto ? 'caído' : Grupo.juntos(r.x, r.z, P.x, P.z) ? 'no mesmo mapa' : (ZONES[zoneOf(r.x, r.z)] || {}).name || 'em outro lugar', longe: !Grupo.juntos(r.x, r.z, P.x, P.z) }); }
    if (temBots()) for (const i of Bots.ids().slice(0, Math.max(0, 6 - L.length))) { const b = Bots.info(i); L.push({ k: 'b' + i, bot: i, nome: b.nome, lv: b.lv, cl: nCls(b.cls, b.gender), v: { cls: b.cls, fase: b.fase, gorro: b.gorro, sk: null, traje: 0, trajeK: 0, dourado: 0, aura: null, rastro: null }, hp: b.hp, morto: b.hp <= 0, onde: b.dentro ? 'lutando com você' : 'entra na masmorra' }); }
    return L;
  }

  // ---------------- o palco: o grupo de pé, lado a lado, na mesma cena (assim a altura de um perto do outro é a do jogo)
  function cenario() {
    if (vs) return vs; const cena = new THREE.Scene(), cam = new THREE.PerspectiveCamera(8, 3, 1, 200), chao = new THREE.Group(), PI = Math.PI;
    const fundo = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: 0x2a1c30, depthWrite: false, fog: false, toneMapped: false })); fundo.renderOrder = -9; cena.add(fundo);
    cena.add(new THREE.HemisphereLight(0xfff2e6, 0x40304e, 1)); const a = new THREE.DirectionalLight(0xfff4e4, 1.35); a.position.set(-3, 5, 6); cena.add(a); const c = new THREE.DirectionalLight(0xbcd0ff, .9); c.position.set(5, 3, -5); cena.add(c); cena.add(chao);
    const luz = []; for (let i = 0; i < 8; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(2.1, .62), new THREE.MeshBasicMaterial({ map: VFX.T.glow, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false, opacity: .55 })); m.position.y = .02; m.renderOrder = -3; m.visible = false; chao.add(m); luz.push(m); }
    return vs = { cena, cam, fundo, luz, A: new Map(), b: Vitrine.balde(cena, TOUCH ? 70 : 150), L: [], t0: 0, n: 0, faz: 0, img: '' };
  }
  function pinta(img) {
    const v = cenario(); if (v.img === img) return; v.img = img; const m = v.fundo.material; new THREE.TextureLoader().load(`${B()}arte/ui/${img}.webp`, t => { if (v.img !== img || !vs) { t.dispose(); return; } t.encoding = THREE.sRGBEncoding; if (m.map) m.map.dispose(); m.map = t; m.color.setHex(0xb0a8b4); m.needsUpdate = true; });
  }
  const solte = at => { at.root.traverse(o => { if (o.skeleton) o.skeleton.dispose(); }); at.dispose(); };
  function tira(k) { const q = vs.A.get(k); if (!q) return; vs.cena.remove(q.at.root); solte(q.at); vs.A.delete(k); }
  function larga() { if (!vs) return; for (const k of [...vs.A.keys()]) tira(k); vs.b.some(); const m = vs.fundo.material; if (m.map) m.map.dispose(); m.dispose(); vs.fundo.geometry.dispose(); for (const l of vs.luz) { l.geometry.dispose(); l.material.dispose(); } vs = null; }
  /* um boneco por vez, para a janela abrir na hora */
  function monta(ag) {
    const v = vs, vivos = new Set(v.L.map(g => g.k)); for (const k of [...v.A.keys()]) if (!vivos.has(k)) tira(k);
    for (const g of v.L) { const c = g.v.cls + g.v.fase, q = v.A.get(g.k); if (q && q.c === c) continue; if (q) tira(g.k); if (ag - v.faz < 90) return; v.faz = ag; if (!Formas.tem(g.v.cls)) continue; const at = Formas.ator(g.v.cls, g.v.fase, true, g.eu ? { limpo: 1 } : { limpo: 1, outro: 1 }); at.t = Math.random() * 9; v.cena.add(at.root); v.A.set(g.k, { at, c, d: {} }); return; }
  }
  /* cada um cabe entre a placa do nome, em cima, e a vida, embaixo; os lugares do palco e os quadros da janela têm a mesma largura */
  const meio = (n, q) => (n - q) >> 1;   /* o grupo fica no meio, com as vagas dos dois lados */
  function mira(W, H) {
    const v = vs, n = Math.max(6, v.L.length), cx = w.querySelector('.gpt-l'), no = cx && cx.querySelector('.gpt-n'), pe = cx && cx.querySelector('.gpt-p'), T = no ? no.offsetHeight + 6 : 34, R = pe ? pe.offsetHeight + 8 : 30, pm = Math.min((H - T - R) / 2.35, W / n / 1.5), hw = H / pm, y = hw / 2 - R / pm, d = hw / (2 * Math.tan(v.cam.fov * Math.PI / 360));
    v.cam.aspect = W / H; v.cam.position.set(0, y, d); v.cam.lookAt(0, y, 0); v.cam.far = d + 40; v.cam.near = Math.max(1, d - 20); v.cam.updateProjectionMatrix(); const e = W / pm / n, k = (d + 7) / d, fw = Math.max(W / pm * k, hw * k * 3), fh = fw / 3; v.fundo.scale.set(fw, fh, 1); v.fundo.position.set(0, y + (fh - hw * k) / 2 - (fh - hw * k) * .35, -7); return { n, e };
  }
  /* chamado no começo de cada desenho do jogo (draw, game3d.js), como o palco das lojas. No celular a janela cobre tudo: devolve true e o mundo atrás não é desenhado */
  function quadro() {
    if (!on()) { if (vs) larga(); return; } const v = cenario(); if (TOUCH && (v.n = v.n + 1) % 2) return true; const cv = w.querySelector('.gpt-cv');
    if (!v.falhou) try {
      const ag = performance.now(), dt = Math.min(.08, (ag - (v.t0 || ag)) / 1000 || .016), r = cv.getBoundingClientRect(); v.t0 = ag; monta(ag); if (r.width > 4) {
        const gl = renderer.domElement, q = Math.min(devicePixelRatio || 1, 2), W = Math.min(gl.width, Math.round(r.width * q)), H = Math.min(gl.height, Math.round(r.height * q)), pr = renderer.getPixelRatio(); if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
        const { n, e } = mira(r.width, r.height); for (const l of v.luz) l.visible = false;
        v.L.forEach((g, i) => { const q = v.A.get(g.k); if (!q) return; const x = (i + meio(n, v.L.length) - (n - 1) / 2) * e, at = q.at; at.root.position.set(x, 0, 0); at.root.rotation.y = -x * .035 + Math.sin(ag / 2700 + i * 1.7) * .3; at.update(dt, { face: 0, moving: false, atk: 0, vel: 6, dead: !!g.morto, ...Vestido.st(g.v) }); if (!g.morto) Vestido.solta(g.v, q.d, x, 0, 0, false, dt, v.b.solta); const l = v.luz[i]; if (l) { l.visible = true; l.position.x = x; l.material.color.setHex(g.lider ? 0xffc048 : g.eu ? 0x7dffa0 : g.bot !== undefined ? 0x8ab4ff : 0xc9a0ff); } }); v.b.anda(dt);
        const r0 = renderer.getRenderTarget(); renderer.setRenderTarget(null); renderer.setViewport(0, 0, W / pr, H / pr); renderer.setScissor(0, 0, W / pr, H / pr); renderer.setScissorTest(true); renderer.render(v.cena, v.cam); renderer.setScissorTest(false); renderer.setViewport(0, 0, VW, VH); renderer.setScissor(0, 0, VW, VH); renderer.setRenderTarget(r0); cv.getContext('2d').drawImage(gl, 0, gl.height - H, W, H, 0, 0, W, H);
      }
    } catch (er) { v.falhou = true; renderer.setScissorTest(false); renderer.setRenderTarget(null); console.warn('palco do grupo', er); }   /* um erro aqui não pode parar o jogo: a janela segue sem os bonecos */
    if (!TOUCH) return false; const c0 = renderer.getClearColor(new THREE.Color()), a0 = renderer.getClearAlpha(); renderer.setClearColor(0x0a0604, 1); renderer.clear(); renderer.setClearColor(c0, a0); return true;
  }

  // ---------------- a janela
  const REGRAS = `<b>XP:</b> quem está no mesmo mapa divide o XP, com +10% por companheiro, entre quem tem até 10 níveis de diferença. Quem está mais de 10 níveis abaixo pega <b>carona</b>: ganha um pouco de XP sem tirar nada de ninguém.<br><br><b>Itens e missões:</b> os itens são sorteados entre quem está no mapa, e o monstro conta nas missões de todos.<br><br><b>Cura e proteção:</b> valem para o grupo perto (15 m).<br><br><b>Torre:</b> quando alguém passa para o próximo andar, quem está no mesmo andar é puxado junto.<br><br><b>Masmorra em grupo:</b> de 2 a 6. Todas as pessoas precisam aceitar.<br><br><b>Bots:</b> completam o grupo só nas masmorras de grupo. Entram com você, lutam e contam na força dos monstros. O saque extra é só das pessoas.`;
  function janela() {
    if (w) return w; w = document.createElement('div'); w.id = 'grupowin'; w.className = 'hidden vt'; w.innerHTML = `<div class="vt-w"><header>${ui('btn_grupo')}<h2>Grupo</h2><div class="vt-saldo"></div><button class="vt-x" data-a="x" aria-label="Fechar">✕</button></header><div class="gpt-m"><section class="gpt-v"><canvas class="gpt-cv"></canvas><div class="gpt-l"></div></section><section class="gpt-b"><div class="gpt-c"><nav class="gpt-abas"></nav><div class="gpt-lista"></div></div><div class="gpt-ac"></div></section></div></div>`;
    document.body.appendChild(w); if (typeof JANELAS !== 'undefined' && !JANELAS.includes('grupowin')) JANELAS.push('grupowin');
    w.addEventListener('click', e => {
      const t = e.target.closest('[data-a]'); if (!t) return; const a = t.dataset.a, v = t.dataset.v; Audio8.sfx('click');
      if (a === 'x') return fecha(); if (a === 'aba') aba = v;
      if (a === 'menu') { fecha(); Jogadores.menu(v); return; }
      if (a === 'vaga') { const l = w.querySelector('.gpt-lista'); l.classList.remove('pisca'); void l.offsetWidth; l.classList.add('pisca'); }
      if (a === 'chamar') { const r = Net.peers().find(x => x.peer === v); if (r) { Grupo.convidar(r); chamados.set(v, Date.now()); } }
      if (a === 'bot') Bots.chamar(+v, Grupo.forca().n); if (a === 'botsai') Bots.dispensar(+v);
      if (a === 'enche') { let n = Grupo.forca().n; for (const b of Bots.candidatos(6)) { if (n >= 6 || !Bots.chamar(b.i, n)) break; n++; } }
      if (a === 'todos') Jogadores.chamarSeguir(Grupo.membros().map(x => x.peer));
      if (a === 'regras') return void dialog('👥 Como funciona o grupo', REGRAS, [{ label: 'Fechar' }]);
      if (a === 'sair') return void dialog('👥 Sair do grupo?', 'Você para de dividir XP e itens com eles. Para voltar, alguém precisa te chamar de novo.', [{ label: 'Sair do grupo', fn: () => { Grupo.sair(); desenha(); } }, { label: 'Ficar' }]);
      if (a === 'vai') return vai();
      desenha();
    }); return w;
  }
  const chamados = new Map();
  function vai() { const o = alvo; if (!o) return; if (Grupo.forca().n < 2) { log('👥 Chame pelo menos mais um: gente ou bot.', 'bad'); Audio8.sfx('miss'); return; } fecha(); if (Grupo.membros().length) Grupo.pedirMasmorra(o); else o.comecar(); }
  function abre(o = null) {
    if (typeof dialogOpen !== 'undefined' && dialogOpen) closeDialog(); janela(); if (typeof fecharJanelas === 'function') fecharJanelas('grupowin'); if (typeof Vitrine !== 'undefined') Vitrine.larga(); alvo = o; aba = o && temBots() && !Net.peers().some(r => r.n) ? 'bots' : 'gente'; w.classList.remove('hidden'); pinta(o && FUNDO[o.z] || 'bn_torre'); desenha();
  }
  function fecha() { if (w) w.classList.add('hidden'); alvo = null; if (vs) larga(); }
  const p = (sel, h) => Vitrine.poe(w, sel, h);
  function desenha() {
    if (!on()) return; const L = gente(), lid = Grupo.lider(), v = cenario(), n = Math.max(6, L.length), gp = !!P.grupo; for (const g of L) g.lider = !!lid && g.nome === lid && g.bot === undefined; v.L = L;
    w.style.setProperty('--n', n); w.classList.toggle('dg', !!alvo); w.querySelector('h2').textContent = alvo ? alvo.nome : 'Grupo'; const F = Grupo.forca();
    p('.vt-saldo', `${alvo ? `<span>${ui('ic_forja')}<i>Nível</i><b>${alvo.dif || 1}</b></span>` : lid ? `<span class="so-lid">${ui('ic_coroa')}<i>Líder</i><b>${esc(lid)}</b></span>` : ''}<span>${ui('btn_amigos')}<b>${L.length}</b><i>de ${n}</i></span>`);
    const vaga = q => Array.from({ length: q }, () => `<button class="gpt-s vaga" data-a="vaga"><span>+</span><small>Vaga livre</small></button>`).join(''), m0 = meio(n, L.length);
    p('.gpt-l', vaga(m0) + L.map(g => `<div class="gpt-s${g.eu ? ' eu' : ''}${g.lider ? ' lider' : ''}${g.bot !== undefined ? ' bot' : ''}"${g.peer ? ` data-a="menu" data-v="${g.peer}"` : ''}><div class="gpt-n">${g.lider ? ui('ic_coroa') : ''}<b>${esc(g.nome)}</b><small>${g.bot !== undefined ? 'Bot · ' : ''}Nv ${g.lv || '?'} · ${esc(g.cl)}</small></div>${g.bot !== undefined ? `<button class="gpt-t" data-a="botsai" data-v="${g.bot}" aria-label="Tirar do grupo">✕</button>` : ''}<div class="gpt-p"><i><u style="width:${g.hp}%;background:${lvCor(g.hp)}"></u></i><small class="${g.longe ? 'longe' : ''}">${esc(g.onde)}</small></div></div>`).join('') + vaga(n - L.length - m0));
    const fora = Net.peers().filter(r => r.n && (!gp || r.s.gp !== P.grupo)).sort((a, b) => (Math.abs((a.s.lv || 1) - P.lv)) - (Math.abs((b.s.lv || 1) - P.lv))).slice(0, 14), cand = temBots() && F.n < 6 ? Bots.candidatos(8) : [];
    p('.gpt-abas', `<button class="${aba === 'gente' ? 'on' : ''}" data-a="aba" data-v="gente">${ui('btn_amigos')}Jogadores on-line <em>${fora.length}</em></button>${temBots() ? `<button class="${aba === 'bots' ? 'on' : ''}" data-a="aba" data-v="bots">${ui('btn_auto')}Bots para masmorra</button>` : ''}`);
    const card = (img, nome, linha, a, id, bt, off) => `<div class="gpt-k"><span>${img}</span><div><b>${esc(nome)}</b><small>${linha}</small></div><button ${off ? 'class="feito"' : `data-a="${a}" data-v="${id}"`}>${bt}</button></div>`;
    p('.gpt-lista', aba === 'bots' ? cand.length ? cand.map(b => card(Vestido.foto({ cls: b.cls, fase: b.fase, gorro: b.gorro }, desenha), b.nome, `Nv ${b.lv} · ${esc(nCls(b.cls, b.gender))}`, 'bot', b.i, 'Chamar')).join('') : '<p>O grupo já está completo.</p>'
      : fora.length ? fora.map(r => { const l = r.s.look || {}, ja = Date.now() - (chamados.get(r.peer) || 0) < 20000; return card(Vestido.foto(Vestido.de(r.s), desenha), r.n, `Nv ${r.s.lv || '?'} · ${esc(nCls(l.cls, l.gender))}${r.s.gp ? '<br>já tem grupo' : ''}`, 'chamar', r.peer, ja ? 'Chamado' : 'Chamar', ja); }).join('') : `<p>Ninguém mais on-line agora.${alvo && temBots() ? ' Dá para ir com bots: toque em <b>Bots para masmorra</b>.' : ''}</p>`);
    const M = L.some(g => g.peer), so = Grupo.souLider();
    p('.gpt-ac', alvo ? `${temBots() && F.n < 6 ? `<button class="vt-b" data-a="enche">${ui('btn_auto')}Completar com bots</button>` : ''}<button class="vt-b ouro${F.n < 2 ? ' nao' : ''}" data-a="vai">${ui('ic_porta')}Entrar${F.n > 1 ? ` com ${F.n}` : ''}</button><button class="vt-b fino" data-a="regras">Como funciona</button>`
      : `${M && so ? `<button class="vt-b ouro" data-a="todos">${ui('ic_trombeta')}Todos me sigam</button>` : ''}<button class="vt-b" data-a="regras">${ui('ic_livro')}Como funciona</button>${gp ? `<button class="vt-b fino" data-a="sair">Sair do grupo</button>` : ''}`);
  }

  const css = document.createElement('style'); css.textContent = `
    .gpt-m { flex: 1; min-height: 0; display: flex; flex-direction: column; gap: 9px; padding: 10px; } .gpt-v { flex: 1; min-height: 0; position: relative; border-radius: 12px; overflow: hidden; border: 1.5px solid #b98a3a; background: #17121c; box-shadow: inset 0 0 30px rgba(0,0,0,.6); } .gpt-cv { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }
    .gpt-v::after { content: ''; position: absolute; inset: 0; pointer-events: none; background: linear-gradient(180deg, rgba(12,7,14,.72), transparent 26%, transparent 74%, rgba(12,7,14,.82)); } .gpt-l { position: absolute; inset: 0; z-index: 1; display: grid; grid-template-columns: repeat(var(--n, 6), minmax(0, 1fr)); }
    .gpt-s { position: relative; min-width: 0; display: flex; flex-direction: column; justify-content: space-between; align-items: stretch; padding: 5px 4px 6px; text-align: center; border: 0; border-left: 1px solid rgba(255,206,120,.13); background: none; color: #fff; } .gpt-s:first-child { border-left: 0; } .gpt-s[data-a] { cursor: pointer; } .gpt-s.lider { background: linear-gradient(180deg, rgba(255,190,70,.20), transparent 40%); }
    .gpt-n { min-width: 0; text-shadow: 0 0 4px #000, 0 1px 3px #000; line-height: 1.15; } .gpt-n img { width: 19px; height: 19px; vertical-align: -4px; margin-right: 3px; } .gpt-n b { font-size: 14px; color: #ffe6a8; overflow-wrap: anywhere; } .gpt-s.eu .gpt-n b { color: #a8ffc0; } .gpt-s.bot .gpt-n b { color: #bcd4ff; } .gpt-n small { display: block; font-size: 11px; color: #e3d5bd; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .gpt-p { text-shadow: 0 0 4px #000, 0 1px 3px #000; } .gpt-p i { display: block; width: 78%; height: 7px; margin: 0 auto 2px; border-radius: 4px; background: rgba(0,0,0,.6); border: 1px solid rgba(255,214,140,.45); overflow: hidden; } .gpt-p u { display: block; height: 100%; border-radius: 4px; transition: width .3s; } .gpt-p small { font-size: 11px; color: #a8f0b8; } .gpt-p small.longe { color: #ffd98a; }
    .gpt-t { position: absolute; right: 5px; bottom: 34px; width: 30px; height: 30px; padding: 0; border-radius: 50%; border: 1px solid #b98a3a; background: rgba(20,10,14,.8); color: #ffd77a; font-weight: 800; font-size: 13px; } .gpt-s.vaga { justify-content: center; align-items: center; gap: 5px; } .vaga span { width: 46px; height: 46px; border-radius: 50%; border: 2px dashed rgba(255,214,140,.55); color: #ffd98a; font: 700 26px/41px 'Nunito', sans-serif; background: rgba(12,7,14,.45); } .vaga small { font-size: 11.5px; color: #d9c8a6; text-shadow: 0 1px 3px #000; }
    .gpt-b { flex: none; display: flex; gap: 10px; min-height: 0; } .gpt-c { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 7px; } .gpt-abas { display: flex; gap: 7px; } .gpt-abas button { display: flex; align-items: center; gap: 6px; padding: 5px 13px 5px 7px; border-radius: 11px; border: 1.5px solid rgba(214,160,80,.35); background: rgba(20,10,12,.6); color: #e8d3a8; font-weight: 800; font-size: 13px; white-space: nowrap; } .gpt-abas button.on { background: linear-gradient(180deg, #f8d67e, #c6872a); color: #2b1604; border-color: #ffe9b0; } .gpt-abas img { width: 23px; height: 23px; border-radius: 6px; } .gpt-abas em { font-style: normal; opacity: .8; }
    .gpt-lista { display: flex; gap: 8px; overflow-x: auto; overflow-y: hidden; padding: 8px; border-radius: 12px; min-height: 82px; background: radial-gradient(130% 100% at 30% 0%, #33213c, #1a1120 62%, #130c18); border: 1.5px solid rgba(185,138,58,.6); scrollbar-width: none; -webkit-overflow-scrolling: touch; } .gpt-lista::-webkit-scrollbar { display: none; } .gpt-lista p { margin: auto; color: #d9c8a6; font-size: 13px; text-align: center; } .gpt-lista.pisca { animation: gptPisca .9s; } @keyframes gptPisca { 30% { box-shadow: 0 0 0 3px #ffd977; } }
    .gpt-k { flex: none; width: 236px; display: flex; align-items: center; gap: 9px; padding: 6px 8px 6px 6px; border-radius: 12px; border: 1.5px solid rgba(214,160,80,.45); background: linear-gradient(100deg, rgba(110,62,24,.62), rgba(34,20,30,.85) 62%); } .gpt-k > span { width: 52px; height: 52px; flex: none; border-radius: 10px; overflow: hidden; background: radial-gradient(circle at 50% 42%, #5a4562, #1c1322 78%); box-shadow: 0 0 0 1.5px rgba(255,206,120,.45); } .gpt-k > span img { width: 100%; height: 100%; object-fit: cover; display: block; transform: scale(1.42); transform-origin: 50% 38%; } .gpt-k > div { flex: 1; min-width: 0; } .gpt-k b { display: block; font-size: 13.5px; line-height: 1.12; color: #ffe0a0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; } .gpt-k small { display: block; font-size: 11px; line-height: 1.2; color: #cdbb98; } .gpt-k button { flex: none; min-height: 34px; padding: 0 11px; border-radius: 10px; border: 1px solid #ffe9b0; background: linear-gradient(180deg, #f8d67e, #c6872a); color: #2b1604; font-weight: 800; font-size: 12.5px; } .gpt-k button.feito { background: rgba(47,125,76,.8); color: #e4ffe4; border-color: rgba(130,230,150,.5); }
    .gpt-ac { flex: none; width: 214px; display: flex; flex-direction: column; justify-content: center; gap: 7px; } .gpt-ac .vt-b { width: 100%; } .vt-b.fino { min-height: 30px; padding: 3px 10px; font-size: 12px; background: transparent; border-color: rgba(255,206,120,.28); color: #d9c8a6; }
    .vt-saldo i { font-style: normal; font-weight: 700; color: #cdb98f; } .jg-ft { width: 92px; height: 92px; margin: 0 auto 8px; border-radius: 14px; overflow: hidden; background: radial-gradient(circle at 50% 42%, #5a4562, #1c1322 78%); box-shadow: 0 0 0 2px rgba(255,206,120,.5); } .jg-ft img { width: 100%; height: 100%; object-fit: contain; display: block; }
    @media (min-height: 740px) and (min-width: 1100px) { .gpt-n b { font-size: 17px; } .gpt-n small, .gpt-p small { font-size: 13px; } .gpt-k { width: 270px; } .gpt-k > span { width: 64px; height: 64px; } .gpt-k b { font-size: 15px; } .gpt-k small { font-size: 12.5px; } .gpt-ac { width: 250px; } .gpt-lista { min-height: 98px; } }
    @media (max-height: 520px) { .gpt-m { padding: 6px; gap: 6px; } .gpt-n b { font-size: 12px; } .gpt-n small, .gpt-p small { font-size: 9.5px; } .gpt-n img { width: 15px; height: 15px; vertical-align: -3px; } .gpt-p i { height: 6px; } .gpt-t { width: 26px; height: 26px; bottom: 28px; } .vaga span { width: 38px; height: 38px; font-size: 22px; line-height: 33px; } .vaga small { font-size: 10px; } .gpt-b { gap: 7px; } .gpt-c { gap: 5px; } .gpt-abas button { padding: 3px 10px 3px 5px; font-size: 11.5px; min-height: 28px; } .gpt-abas img { width: 19px; height: 19px; } .gpt-lista { min-height: 58px; padding: 5px; gap: 6px; } .gpt-k { width: 196px; gap: 7px; padding: 4px 6px 4px 4px; } .gpt-k > span { width: 42px; height: 42px; } .gpt-k b { font-size: 12px; } .gpt-k small { font-size: 9.5px; } .gpt-k button { min-height: 32px; padding: 0 9px; font-size: 11.5px; } .gpt-ac { width: 168px; gap: 5px; } .gpt-ac .vt-b { min-height: 32px; padding: 3px 8px; font-size: 12px; } .gpt-ac .vt-b.fino { min-height: 24px; font-size: 10.5px; } }`;
  document.head.appendChild(css);
  return { abre, fecha, desenha, quadro, get aberta() { return on(); }, get alvo() { return alvo; }, get _vs() { return vs; } };
})();
