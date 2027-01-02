// =====================================================================
//  🎙️ Voz ao vivo no grupo (02/01/2027). O Rone: "Perguntaram agora se dá pra virar canal de voz", "entram no chat do grupo, libera o microfone e ali todo mundo conversa em tempo real
//  sem precisar de um Discord".
//   - Só existe para quem está num grupo, e só ouve e fala quem tocou no microfone. Começa desligado; sair do grupo sai da conversa.
//   - A voz vai DIRETO de um aparelho para o outro (WebRTC, cada um ligado a cada um, até 8). O servidor só entrega o "aperto de mão" entre eles, pela mensagem 'voz' que ele já
//     repassava desde o rádio de novembro (uma a cada 2 s por jogador, até 7 destinos): por isso tudo o que há para dizer vai junto, numa fila. mime 'rtc1' separa da gravação antiga.
//   - Quem oferece é sempre o de código menor (Net.me), para os dois não oferecerem ao mesmo tempo. A ligação é guardada pelo NOME: o código muda quando a internet cai e volta.
//   - Sem servidor de retransmissão (isso custa): em algumas redes de celular a ligação direta não passa, e a pessoa aparece como "sem ligação direta".
// =====================================================================
'use strict';
const VozGrupo = (() => {
  const el = i => document.getElementById(i), esc = t => String(t ?? '').replace(/[<>&"]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[c])), k = n => String(n || '').toLowerCase(), B = () => window.GAME_BASE || '';
  const GELO = { iceServers: [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] }] }, C = new Map();   /* C: nome → a ligação com a pessoa */
  let on = false, mudo = false, entrando = false, fluxo = null, fila = [], ultEnvio = 0, meuNivel = 0, w = null, music0 = 1, falaT = 0; const calados = new Set();
  const daVoz = () => typeof RTCPeerConnection !== 'undefined' && navigator.mediaDevices && navigator.mediaDevices.getUserMedia, grupo = () => typeof Grupo !== 'undefined' ? Grupo.membros() : [], naVoz = () => grupo().filter(r => r.s && r.s.vz);
  const pres = () => on ? { vz: mudo ? 2 : 1 } : {}, uid = () => Math.random().toString(36).slice(2, 8), som = s => { try { Audio8.sfx(s); } catch (e) { } };

  // ---------------------------------------------------------------- o aperto de mão (fila: uma mensagem a cada 2,2 s leva o que houver para todos)
  const manda = (peer, d) => { fila = fila.filter(q => !(q[0] === peer && q[1].t === d.t)); fila.push([peer, d]); };
  function despacha() { if (!fila.length || Date.now() - ultEnvio < 2200) return; const L = fila.splice(0, 7); if (Net.send({ t: 'voz', para: [...new Set(L.map(q => q[0]))], n: P.name, a: JSON.stringify(L), mime: 'rtc1', seg: 0 })) ultEnvio = Date.now(); else fila.unshift(...L); }
  /* espera os caminhos aparecerem, para a proposta ir inteira numa mensagem só */
  const gelou = pc => new Promise(f => { if (pc.iceGatheringState === 'complete') return f(); const t = setTimeout(f, 1600); pc.addEventListener('icegatheringstatechange', () => { if (pc.iceGatheringState === 'complete') { clearTimeout(t); f(); } }); });
  /* voz não precisa de música: 28 kb/s e silêncio que não gasta internet */
  const leve = s => s.replace(/(a=fmtp:\d+ [^\r\n]*useinbandfec=1)/, '$1;usedtx=1;maxaveragebitrate=28000');
  function corta(n) { const c = C.get(n); if (!c) return; C.delete(n); try { c.pc.onconnectionstatechange = c.pc.ontrack = null; c.pc.close(); } catch (e) { } if (c.au) { c.au.pause(); c.au.srcObject = null; c.au.remove(); } }
  function nova(r, id) {
    const n = k(r.n), v = C.get(n), pc = new RTCPeerConnection(GELO), c = { n: r.n, peer: r.peer, id, pc, t: Date.now(), nivel: 0, estado: 'ligando', tent: (v ? v.tent : 0) + 1, sem: v ? v.sem : 0, ok: 0 }; corta(n); C.set(n, c);
    for (const t of fluxo.getAudioTracks()) pc.addTrack(t, fluxo);
    pc.ontrack = e => { const a = c.au || (c.au = document.createElement('audio')); a.autoplay = true; a.setAttribute('playsinline', ''); a.srcObject = e.streams[0] || new MediaStream([e.track]); a.muted = calados.has(n); a.style.display = 'none'; document.body.appendChild(a); const p = a.play(); if (p && p.catch) p.catch(() => { }); };
    pc.onconnectionstatechange = () => { const s = pc.connectionState; if (s === 'connected') { if (!c.ok) som('buff'); c.ok = Date.now(); c.estado = 'ok'; c.tent = c.sem = c.ruim = 0; } else if (s === 'failed') { c.estado = 'caiu'; c.ruim = Date.now(); } else if (s === 'disconnected') c.ruim = c.ruim || Date.now(); desenha(); };
    return c;
  }
  async function oferece(r) { const c = nova(r, uid()); try { await c.pc.setLocalDescription(await c.pc.createOffer()); await gelou(c.pc); if (C.get(k(r.n)) === c) manda(r.peer, { t: 'o', id: c.id, s: leve(c.pc.localDescription.sdp) }); } catch (e) { c.estado = 'caiu'; c.ruim = Date.now(); } }
  async function sinal(m) {
    if (!on || !fluxo || !m || typeof m.a !== 'string') return; const r = grupo().find(q => q.peer === m.de); if (!r) return; let L; try { L = JSON.parse(m.a); } catch (e) { return; } if (!Array.isArray(L)) return;
    for (const q of L.slice(0, 8)) { if (!Array.isArray(q) || q[0] !== Net.me || !q[1]) continue; const d = q[1];
      try {
        if (d.t === 'o' && typeof d.s === 'string') { const c = nova(r, String(d.id)); await c.pc.setRemoteDescription({ type: 'offer', sdp: d.s }); await c.pc.setLocalDescription(await c.pc.createAnswer()); await gelou(c.pc); if (C.get(k(r.n)) === c) manda(r.peer, { t: 'a', id: c.id, s: leve(c.pc.localDescription.sdp) }); }
        else if (d.t === 'a' && typeof d.s === 'string') { const c = C.get(k(r.n)); if (c && c.id === d.id && c.pc.signalingState === 'have-local-offer') await c.pc.setRemoteDescription({ type: 'answer', sdp: d.s }); }
        else if (d.t === 'q' && Net.me < r.peer) { const c = C.get(k(r.n)); if (!c || c.estado !== 'ok') oferece(r); }
      } catch (e) { const c = C.get(k(r.n)); if (c) { c.estado = 'caiu'; c.ruim = Date.now(); } }
    }
  }
  const SEM = 3;   /* três tentativas sem ligar: a rede não deixa; continua tentando, com calma */
  function cuida() {
    if (!on) return; if (!P.grupo) { sai('🎙️ Você saiu do grupo e da conversa de voz.'); return; } const ag = Date.now(), L = naVoz(), vivos = new Set(L.map(r => k(r.n)));
    for (const r of L) {
      const n = k(r.n), c = C.get(n), eu = Net.me && Net.me < r.peer; if (c) { c.peer = r.peer; c.visto = ag; c.mudo = r.s.vz === 2; }
      if (!c) { if (eu) oferece(r); else if (!fila.some(q => q[0] === r.peer) && ag - (pedi.get(n) || 0) > 7000) { pedi.set(n, ag); if (pediu.has(n)) manda(r.peer, { t: 'q' }); pediu.add(n); } continue; }
      if (c.estado === 'ok' && !(c.ruim && ag - c.ruim > 7000)) continue;
      if (c.tent >= SEM && ag - c.t > 8000) c.sem = 1; const espera = c.tent >= SEM ? 25000 : c.ruim ? 4000 : 9000; if (ag - c.t > espera) { if (eu) oferece(r); else { c.t = ag; c.tent++; manda(r.peer, { t: 'q' }); } }
    }
    const noReino = new Set(Net.peers().map(r => k(r.n))); for (const [n, c] of [...C]) if (!vivos.has(n) && (noReino.has(n) || ag - (c.visto || c.t) > 12000)) { corta(n); pediu.delete(n); }   /* saiu da conversa ou do grupo: corta já. Sumiu do Reino: espera 12 s, que pode ser só a internet dele piscando */ despacha();
  }
  const pedi = new Map(), pediu = new Set();

  // ---------------------------------------------------------------- entrar, calar, sair
  async function entra() {
    if (on || entrando) return; if (!grupo().length) { log('🎙️ A voz é do grupo: chame alguém para o grupo primeiro.', 'sys'); return; } if (window.top !== window) { log('🎙️ Aqui dentro desta página o microfone não funciona. Abra o jogo direto no navegador.', 'bad'); return; }
    if (!daVoz()) { log('🎙️ Este navegador não tem conversa por voz. Use o Safari ou o Chrome atualizado.', 'bad'); return; } entrando = true;
    try { if (navigator.audioSession) navigator.audioSession.type = 'play-and-record'; } catch (e) { }
    try { fluxo = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); }
    catch (e1) { try { if (e1 && e1.name === 'NotAllowedError') throw e1; fluxo = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch (e) { entrando = false; semMic(e); return; } }
    entrando = false; on = true; mudo = false; C.clear(); fila = []; pedi.clear(); pediu.clear(); vigia();
    for (const t of [200, 1200, 3000]) setTimeout(acorda, t); som('buff'); log('🎙️ Você entrou na <b>voz do grupo</b>. Quem também entrar conversa com você ao vivo.', 'gold'); desenha(); botao();
  }
  /* o telefone tocou, a tela apagou, outro aplicativo pegou o microfone: quando a pessoa volta ao jogo, pega o microfone de novo e troca nas ligações abertas, sem cair da conversa */
  const vigia = () => { for (const t of fluxo.getAudioTracks()) t.addEventListener('ended', renova); };
  async function renova() {
    if (!on || renova.vai) return; renova.vai = true; try { while (document.hidden) await new Promise(f => setTimeout(f, 500)); if (!on) return; const f = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }), v = fluxo; if (!on) { f.getTracks().forEach(t => t.stop()); return; } fluxo = f; const t = f.getAudioTracks()[0]; t.enabled = !mudo; for (const c of C.values()) for (const q of c.pc.getSenders()) await q.replaceTrack(t); v.getTracks().forEach(q => q.stop()); vigia(); }
    catch (e) { sai('🎙️ O aparelho desligou o microfone. Toque nele para voltar à conversa.'); } finally { renova.vai = false; }
  }
  /* ligar o microfone interrompe o som do jogo no iPhone por um instante: chama ele de volta */
  const acorda = () => { try { Audio8.init(); } catch (e) { } };
  function semMic(e) {
    const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1), app = navigator.standalone || matchMedia('(display-mode: standalone)').matches, nome = e && e.name;
    const t = nome === 'NotFoundError' ? 'Não achei nenhum microfone neste aparelho.' : nome === 'NotReadableError' ? 'O microfone está sendo usado por outro aplicativo (ligação, gravador). Feche o outro e toque de novo.'
      : ios ? (app ? 'O iPhone está bloqueando o microfone para o jogo. Abra <b>Ajustes, Safari, Microfone</b>, escolha <b>Perguntar</b> ou <b>Permitir</b>, feche o jogo e abra de novo.' : 'O Safari está bloqueando o microfone. Toque em <b>aA</b>, ao lado do endereço, depois em <b>Ajustes do Site</b>, e em <b>Microfone</b> escolha <b>Permitir</b>.')
        : 'O navegador está bloqueando o microfone. Toque no cadeado ao lado do endereço, em <b>Permissões</b>, e libere o <b>Microfone</b>.';
    if (typeof Grupo !== 'undefined') Grupo.janelinha('Microfone bloqueado', t, [{ label: 'Entendi' }], { ic: 'btn_voz' }); else log('🎙️ ' + t, 'bad');
  }
  function sai(msg) { if (!on) return; on = false; for (const n of [...C.keys()]) corta(n); if (fluxo) for (const t of fluxo.getTracks()) t.stop(); fluxo = null; fila = []; musica(1); for (const t of [300, 1500]) setTimeout(acorda, t); try { if (navigator.audioSession) navigator.audioSession.type = 'auto'; } catch (e) { } log(msg || '🎙️ Você saiu da voz do grupo.', 'sys'); desenha(); botao(); }
  function cala(v = !mudo) { if (!on) return; mudo = v; for (const t of fluxo.getAudioTracks()) t.enabled = !mudo; som('click'); desenha(); botao(); }
  function calaOutro(n) { const q = k(n); if (calados.has(q)) calados.delete(q); else calados.add(q); const c = C.get(q); if (c && c.au) c.au.muted = calados.has(q); desenha(); }

  // ---------------------------------------------------------------- quem está falando (o nível vem do próprio navegador) e a música mais baixa enquanto alguém fala
  async function mede() {
    if (!on) return; for (const c of C.values()) { if (c.estado !== 'ok') { c.nivel = 0; continue; } let v = 0; try { const R = c.pc.getReceivers()[0], f = R && R.getSynchronizationSources && R.getSynchronizationSources()[0]; if (f && typeof f.audioLevel === 'number') v = Date.now() - 0 && f.audioLevel; else (await c.pc.getStats()).forEach(s => { if (s.type === 'inbound-rtp' && typeof s.audioLevel === 'number') v = s.audioLevel; }); } catch (e) { } c.nivel = Math.max(v, c.nivel * .6); }
    { const c = [...C.values()].find(q => q.estado === 'ok'); let v = 0; if (c && !mudo) try { (await c.pc.getStats()).forEach(s => { if (s.type === 'media-source' && typeof s.audioLevel === 'number') v = s.audioLevel; }); } catch (e) { } meuNivel = Math.max(v, meuNivel * .6); }
    const fala = [...C.values()].some(c => c.nivel > .03 && !calados.has(k(c.n))); if (fala) falaT = Date.now(); musica(Date.now() - falaT < 1500 ? .3 : 1); pinta();
  }
  function musica(v) { if (v === music0) return; music0 = v; try { if (Audio8.volume && typeof Som !== 'undefined') Audio8.volume(Som.cfg.m * v); } catch (e) { } }

  // ---------------------------------------------------------------- o botão na tela e quem está falando
  let fal = null;
  function botao() {
    const r = el('rail'); if (!r) return; let b = el('btn-voz'); const G = grupo().length > 0 || on; if (!b) { if (!G) return; b = document.createElement('button'); b.id = 'btn-voz'; b.title = 'Voz do grupo'; b.innerHTML = '<b></b>'; b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); som('click'); if (on) abre(); else convida(); }); r.appendChild(b); }
    { const i = el('chat-item'); let c = el('chat-voz'); if (i && !c) { c = document.createElement('button'); c.id = 'chat-voz'; c.title = 'Falar ao vivo com o grupo'; c.addEventListener('click', e => { e.preventDefault(); som('click'); if (on) abre(); else convida(); }); i.after(c); } if (c) { c.style.display = G ? '' : 'none'; c.style.backgroundImage = `url(${B()}arte/ui/btn_voz.webp)`; c.classList.toggle('vz-on', on && !mudo); } }   /* no chat também: "entram no chat do grupo, libera o microfone" */
    b.style.display = G ? '' : 'none'; b.style.backgroundImage = `url(${B()}arte/ui/btn_voz.webp)`; const n = naVoz().length, q = b.querySelector('b'); q.textContent = n ? n + (on ? 1 : 0) : ''; q.style.display = n ? '' : 'none'; b.classList.toggle('vz-on', on && !mudo); b.classList.toggle('vz-mudo', on && mudo); b.classList.toggle('vz-chama', !on && n > 0);
  }
  function pinta() {
    const b = el('btn-voz'); if (b) b.style.setProperty('--n', on && !mudo ? Math.min(1, meuNivel * 5).toFixed(2) : 0); if (!fal) { fal = document.createElement('div'); fal.id = 'voz-fala'; (el('hud') || document.body).appendChild(fal); }
    const L = on ? [...C.values()].filter(c => c.nivel > .03 && !calados.has(k(c.n))).slice(0, 4) : [], h = L.map(c => `<span>${esc(c.n)}</span>`).join(''); if (fal._h !== h) { fal._h = h; fal.innerHTML = h; const r = el('rail'); if (r && h) { fal.style.left = r.offsetLeft + r.offsetWidth + 8 + 'px'; fal.style.top = r.offsetTop + 4 + 'px'; } }
    if (w && !w.classList.contains('hidden')) for (const q of w.querySelectorAll('[data-vn]')) { const c = C.get(q.dataset.vn), v = q.dataset.vn === '' ? meuNivel : c ? c.nivel : 0; q.classList.toggle('fala', v > .03); q.querySelector('.vz-b i').style.width = Math.min(100, v * 320) + '%'; }
  }
  function convida() { const L = naVoz(); Grupo.janelinha('Voz do grupo', `Converse ao vivo com o seu grupo, sem sair do jogo.<br><small>O aparelho vai pedir o <b>microfone</b>. Só ouve você quem é do seu grupo e também entrou. Com fone de ouvido fica melhor.</small>${L.length ? `<br><br>Já na conversa: <b>${L.map(r => esc(r.n)).join(', ')}</b>.` : ''}`, [{ label: 'Entrar na conversa', fn: () => { entra(); } }, { label: 'Agora não' }], { ic: 'btn_voz', perg: true }); }

  // ---------------------------------------------------------------- a janela: quem está, mudo, calar alguém, sair
  const ESTADO = { ligando: 'Ligando...', caiu: 'Ligando de novo...', ok: 'Na conversa' };
  function desenha() {
    if (!w || w.classList.contains('hidden')) return; if (!on) { w.classList.add('hidden'); return; } const L = grupo(), foto = s => typeof Vestido !== 'undefined' ? Vestido.foto(s) : '';
    const linha = (n, vn, v, st, bt) => `<div class="pd-l vz-l" data-vn="${esc(vn)}"><span class="pd-q vz-f">${v}</span><span class="vz-t"><b>${esc(n)}</b><small>${st}</small><span class="vz-b"><i></i></span></span>${bt}</div>`;
    const corpo = linha(P.name, '', foto(Vestido.meu()), mudo ? 'Seu microfone está desligado' : 'Você está no ar', '') + L.map(r => { const q = k(r.n), c = C.get(q), vz = r.s.vz; return linha(r.n, q, foto(Vestido.de(r.s)), !vz ? 'Ainda não entrou na voz' : c && c.sem && c.estado !== 'ok' ? 'Sem ligação direta: a rede de um de vocês não deixa' : vz === 2 && c && c.estado === 'ok' ? 'Microfone desligado' : ESTADO[c ? c.estado : 'ligando'], vz ? `<button class="pd-b s" data-vz="cala" data-n="${esc(r.n)}">${calados.has(q) ? 'Ouvir' : 'Calar'}</button>` : ''); }).join('');
    Padrao.janela(w, { icone: 'btn_voz', titulo: 'Voz do grupo', classe: 'vz-m', topo: `<span class="pd-t">${naVoz().length + 1} na conversa</span>`, corpo: [['vz-e pd-r', corpo], ['vz-p', `<button class="pd-b${mudo ? '' : ' s'} vz-g" data-vz="mudo">${mudo ? 'Ligar meu microfone' : 'Desligar meu microfone'}</button><button class="pd-b s vz-g vz-s" data-vz="sai">Sair da conversa</button>`]] }); pinta();
  }
  function abre() {
    if (!w) { w = document.createElement('div'); w.id = 'vozwin'; w.className = 'win hidden'; document.body.appendChild(w); if (typeof JANELAS !== 'undefined' && !JANELAS.includes('vozwin')) JANELAS.push('vozwin'); w.addEventListener('pointerdown', e => e.stopPropagation());
      w.addEventListener('click', e => { if (e.target.closest('[data-fechar]') || e.target === w) { som('click'); w.classList.add('hidden'); return; } const b = e.target.closest('[data-vz]'); if (!b) return; som('click'); const a = b.dataset.vz; if (a === 'mudo') cala(); else if (a === 'sai') sai(); else calaOutro(b.dataset.n); }); }
    if (typeof dialogOpen !== 'undefined' && dialogOpen) closeDialog(); if (typeof fecharJanelas === 'function') fecharJanelas('vozwin'); w.classList.remove('hidden'); desenha();
  }
  setInterval(() => { if (typeof running === 'undefined' || !running) return; try { cuida(); botao(); if (on) desenha(); } catch (e) { console.warn('voz', e); } }, 700); setInterval(() => { if (on) mede().catch(() => { }); }, 180);
  addEventListener('pagehide', () => { if (on) sai(''); });

  const css = document.createElement('style'); css.textContent = `
    #btn-voz b { background: #2f9a58; } #btn-voz.vz-on { border-color: #7dffb0; box-shadow: 0 0 0 calc(1px + var(--n, 0) * 7px) rgba(110,255,170,.55); } #btn-voz.vz-mudo { border-color: #ff8a7a; } #btn-voz.vz-mudo::after { content: ''; position: absolute; left: 50%; top: 8%; width: 3px; height: 84%; margin-left: -1.5px; border-radius: 2px; background: #ff4a3a; box-shadow: 0 0 0 1px rgba(0,0,0,.6); transform: rotate(45deg); } #btn-voz.vz-chama { animation: vzchama 1.6s infinite; } @keyframes vzchama { 50% { box-shadow: 0 0 0 3px rgba(110,255,170,.6); } }
    #chatbox #chat-voz { flex: none; width: 40px; min-width: 40px; padding: 0; background-position: center; background-size: 30px 30px !important; background-repeat: no-repeat; background-color: rgba(18,12,28,.6); } #chatbox #chat-voz.vz-on { box-shadow: 0 0 0 2px #7dffb0; }
    #voz-fala { position: absolute; z-index: 5; display: flex; gap: 5px; pointer-events: none; } #voz-fala span { padding: 3px 10px 3px 8px; border-radius: 12px; background: rgba(14,40,26,.86); border: 1px solid #7dffb0; color: #e8fff0; font: 800 12px/1.25 'Nunito', sans-serif; } #voz-fala span::before { content: ''; display: inline-block; width: 7px; height: 7px; margin-right: 5px; border-radius: 50%; background: #7dffb0; box-shadow: 0 0 6px #7dffb0; }
    #vozwin .pd-w { width: min(560px, 100%); height: min(560px, 100%); } .vz-m { display: flex; flex-direction: column; min-height: 0; } .vz-e { flex: 1; min-height: 0; padding: 10px 12px; display: flex; flex-direction: column; gap: 7px; } .vz-l { cursor: default; flex: none; min-height: 54px; } .vz-f { width: 44px; height: 44px; } .vz-f img { object-fit: cover !important; object-position: 50% 16%; } .vz-l.fala { border-color: #7dffb0; } .vz-l.fala .vz-f { border-color: #7dffb0; box-shadow: 0 0 10px rgba(110,255,170,.6); } .vz-t { flex: 1; min-width: 0; line-height: 1.2; } .vz-t b { display: block; font-size: 15px; color: #ffe9c0; } .vz-t small { display: block; } .vz-b { display: block; height: 4px; margin-top: 4px; border-radius: 2px; background: rgba(255,255,255,.1); overflow: hidden; } .vz-b i { display: block; height: 100%; width: 0; background: linear-gradient(90deg, #3ac07a, #b8ffd0); transition: width .15s; }
    .vz-p { flex: none; display: flex; gap: 10px; padding: 10px 12px 12px; border-top: 1.5px solid rgba(185,138,58,.5); background: rgba(0,0,0,.24); } .vz-g { flex: 1; min-height: 42px !important; justify-content: center; font-size: 14.5px !important; } .vz-s { border-color: #ff9a8a !important; } @media (max-height: 520px) { .vz-e { padding: 7px 9px; gap: 5px; } .vz-l { min-height: 44px; } .vz-f { width: 35px; height: 35px; } .vz-t b { font-size: 13.5px; } .vz-p { padding: 7px 9px 8px; } .vz-g { min-height: 36px !important; font-size: 13px !important; } }`;
  document.head.appendChild(css);
  return { entra, sai, cala, abre, convida, sinal, pres, get on() { return on; }, get mudo() { return mudo; }, _C: C };
})();
