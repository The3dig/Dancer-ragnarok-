// =====================================================================
//  💚 Caderninho de amigos (02/01/2027). O Rone, com a foto do cartão da Skyzera: "Gente nova jogando dava pra mandar amigo e ter um. Caderninho de amigos nas opções".
//   - No cartão de qualquer jogador: "Adicionar amigo". A pessoa recebe o pedido na tela (e no caderninho, se não viu na hora) e aceita ou não.
//   - ☰ Mais › Caderninho de amigos: quem está on-line, onde está, nível, e ir até, chamar para o grupo, seguir, emoji. Embaixo, quem está no Reino agora e ainda não é seu amigo.
//   - Não precisa de nada novo no servidor: o pedido, o "aceitei" e o "tirei" vão na presença (campo am), e a lista fica no personagem (P.amizade).
//     am: { p: [[para, id]], ok: [[para, id]], x: [[para, id]] }. O outro lado só aceita um "ok" de quem ele mesmo convidou (S().env).
//  NÃO é o Amigos do Reino (amigos.js), que são as páginas dos amigos homenageados pelo Rone.
// =====================================================================
'use strict';
const Amizade = (() => {
  const el = i => document.getElementById(i), esc = t => String(t ?? '').replace(/[<>&"']/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&#39;' }[c])), k = n => String(n || '').trim().toLowerCase(), MAX = 60;
  const S = () => { const a = P.amizade = P.amizade || {}; a.L = a.L || []; for (const q of ['rec', 'env', 'pend', 'fora']) a[q] = a[q] || {}; return a; };   /* L: amigos · rec: pedidos que chegaram · env: os que mandei · pend: aceitei e ele ainda não soube · fora: tirei e ele ainda não soube */
  const acha = n => S().L.find(a => k(a.n) === k(n)), amigo = n => !!acha(n), gente = () => typeof Net !== 'undefined' && Net.peers ? Net.peers().filter(r => r.n && r.s) : [], naRede = n => gente().find(r => k(r.n) === k(n));
  const guarda = () => { try { save(); } catch (e) { } }, som = s => { try { Audio8.sfx(s); } catch (e) { } };
  const roupa = r => { const v = typeof Vestido !== 'undefined' ? Vestido.de(r.s) : {}, l = r.s.look || {}; return { c: l.cls, g: l.gender, f: l.fase || 0, h: v.gorro || undefined, sk: v.sk || undefined }; };
  const ficha = r => ({ n: r.n, lv: r.s.lv || 1, ...roupa(r), t: r.s.title || '', gt: r.s.gt || '' });
  const classe = (c, g) => { try { return CLASSES[c].name[g] || CLASSES[c].name.f; } catch (e) { return ''; } };
  const figura = a => typeof Vestido !== 'undefined' && a.c ? Vestido.foto({ cls: a.c, fase: a.f || 0, gorro: a.h, sk: a.sk }, () => { if (w && !w.classList.contains('hidden')) desenha(); }) : Padrao.ic('btn_heroi');
  /* lugar que você ainda não conhece não é contado: só se sabe que é longe */
  const longe = r => typeof emTerra === 'function' && emTerra(r.z) && typeof Terras !== 'undefined' && !Terras.visto(mapaDe(r.x, r.z)), onde = r => longe(r) ? 'Num lugar distante' : Grupo.mapa(r.x, r.z);
  const faz = t => { const m = Math.max(0, Math.round((Date.now() - (t || 0)) / 6e4)); return !t ? 'ainda não se viram desde então' : m < 2 ? 'agora há pouco' : m < 60 ? `há ${m} minutos` : m < 1440 ? `há ${Math.round(m / 60)} hora${m < 90 ? '' : 's'}` : m < 2880 ? 'ontem' : `há ${Math.round(m / 1440)} dias`; };

  // ---------------------------------------------------------------- o que vai na presença
  let sai = []; const uid = () => Math.random().toString(36).slice(2, 7), manda = (tipo, para, seg) => { sai = sai.filter(o => !(o.tipo === tipo && o.para === para)); sai.push({ tipo, para, id: uid(), ate: Date.now() + seg * 1e3 }); };
  function pres() { const t = Date.now(); sai = sai.filter(o => t < o.ate); if (!sai.length) return {}; const am = {}; for (const o of sai) (am[o.tipo] = am[o.tipo] || []).push([o.para, o.id]); return { am }; }

  // ---------------------------------------------------------------- pedir, aceitar, tirar
  const ult = new Map(), recusei = new Map();
  function pede(r) {
    if (!r || !r.n || k(r.n) === k(P.name)) return; const a = S(), q = k(r.n); if (amigo(r.n)) { log(`💚 <b>${esc(r.n)}</b> já está no seu caderninho.`, 'sys'); return; }
    if (a.rec[q]) { aceita(r.n); return; } if (a.L.length >= MAX) { log(`💚 O caderninho tem lugar para ${MAX} amigos, e o seu está cheio.`, 'bad'); return; }
    if (Date.now() - (ult.get(q) || 0) < 30e3) { log(`💚 O pedido para <b>${esc(r.n)}</b> já foi. Espere um pouco antes de mandar outro.`, 'sys'); return; }
    ult.set(q, Date.now()); a.env[q] = Date.now(); delete a.fora[q]; { const E = Object.keys(a.env); if (E.length > 80) delete a.env[E[0]]; } manda('p', r.peer, 40); som('buff'); log(`💚 Pedido de amizade enviado para <b>${esc(r.n)}</b>.`, 'gold'); guarda(); desenha();
  }
  const entra = f => { const a = S(), o = acha(f.n); if (o) Object.assign(o, f, { v: Date.now() }); else a.L.push({ ...f, d: Date.now(), v: Date.now() }); delete a.rec[k(f.n)]; delete a.env[k(f.n)]; delete a.fora[k(f.n)]; };
  function aceita(n) {
    const a = S(), q = k(n), r = naRede(n), f = r ? ficha(r) : a.rec[q]; if (!f) return; if (a.L.length >= MAX) { log(`💚 O caderninho tem lugar para ${MAX} amigos, e o seu está cheio.`, 'bad'); return; }
    entra({ n: f.n, lv: f.lv, c: f.c, g: f.g, f: f.f, h: f.h, sk: f.sk, t: f.t, gt: f.gt }); a.pend[q] = 1; festa(f.n); some(n); guarda(); desenha();
  }
  function recusa(n) { const a = S(); delete a.rec[k(n)]; recusei.set(k(n), Date.now() + 6e5); some(n); guarda(); desenha(); }
  function tira(n) { const a = S(), q = k(n); a.L = a.L.filter(o => k(o.n) !== q); delete a.pend[q]; a.fora[q] = 1; if (sel === q) sel = null; log(`📖 <b>${esc(n)}</b> saiu do seu caderninho.`, 'sys'); guarda(); desenha(); }
  function festa(n) { som('level'); if (on0) on0.add(k(n)); log(`💚 Você e <b>${esc(n)}</b> agora são amigos! O nome está no <b>Caderninho de amigos</b>, em ☰ Mais.`, 'gold'); if (typeof burst === 'function') burst(new THREE.Vector3(P.x, P.y + 1.6, P.z), 0xff6a8a, 26, 3, .9); }

  // ---------------------------------------------------------------- o pedido na tela
  let av = null; const some = n => { if (av && (!n || k(av.n) === k(n))) { clearTimeout(av.t); av.el.remove(); av = null; } };
  function avisa(f) {
    some(); const e = document.createElement('div'); e.className = 'seg-pedido cad-ped'; e.innerHTML = `<i class="cad-f">${figura(f)}</i><span><b>${esc(f.n)}</b> quer ser seu amigo<small>Nível ${f.lv}${classe(f.c, f.g) ? ` · ${esc(classe(f.c, f.g))}` : ''}</small></span><button data-n>Agora não</button><button data-s>Aceitar</button>`; document.body.appendChild(e); som('buff');
    e.addEventListener('pointerdown', x => { const b = x.target.closest('button'); if (!b) return; x.preventDefault(); x.stopPropagation(); som('click'); if (b.dataset.s !== undefined) aceita(f.n); else recusa(f.n); }); av = { el: e, n: f.n, t: setTimeout(() => some(), 30e3) };
  }

  // ---------------------------------------------------------------- de olho em quem está no Reino
  const vistos = new Set(); let on0 = null, tmin = 0;
  function olha() {
    if (typeof running === 'undefined' || !running || typeof Net === 'undefined' || !Net.peers || !P.name) return; const a = S(), G = gente(), eu = Net.me; let mudou = false;
    for (const r of G) {
      const m = r.s.am, q = k(r.n); if (m && typeof m === 'object') for (const tipo of ['p', 'ok', 'x']) for (const o of Array.isArray(m[tipo]) ? m[tipo].slice(0, 12) : []) {
        if (!Array.isArray(o) || o[0] !== eu) continue; const id = r.peer + ':' + tipo + ':' + o[1]; if (vistos.has(id)) continue; vistos.add(id);
        if (tipo === 'p') { if (amigo(r.n)) { a.pend[q] = 1; continue; } if ((recusei.get(q) || 0) > Date.now()) continue; a.rec[q] = { ...ficha(r), v: Date.now() }; { const R = Object.keys(a.rec); if (R.length > 30) delete a.rec[R[0]]; } avisa(a.rec[q]); mudou = true; }
        else if (tipo === 'ok') { if (!a.env[q] && !amigo(r.n)) continue; if (!amigo(r.n)) { entra(ficha(r)); festa(r.n); } mudou = true; }
        else if (amigo(r.n)) { a.L = a.L.filter(z => k(z.n) !== q); mudou = true; }
      }
      const f = acha(r.n); if (f) { const nv = ficha(r); if (['lv', 'c', 'f', 'h', 'sk', 't', 'gt'].some(z => f[z] !== nv[z])) { Object.assign(f, nv); mudou = true; } f.v = Date.now(); }
      if (a.pend[q]) { manda('ok', r.peer, 15); delete a.pend[q]; } if (a.fora[q]) { manda('x', r.peer, 15); delete a.fora[q]; }
    }
    if (vistos.size > 400) vistos.clear();
    const on = new Set(G.filter(r => amigo(r.n)).map(r => k(r.n)));
    if (on0) { for (const q of on) if (!on0.has(q)) log(`💚 Seu amigo <b>${esc(acha(q).n)}</b> entrou no Reino.`, 'gold'); } else if (on.size) log(`💚 No Reino agora: ${[...on].map(q => `<b>${esc(acha(q).n)}</b>`).join(', ')}.`, 'gold'); if (on0 || G.length) on0 = on;
    for (const l of document.querySelectorAll('#labels .plabel[data-peer]')) { const r = G.find(z => z.peer === l.dataset.peer); l.classList.toggle('cad-a', !!r && amigo(r.n)); }
    const b = el('btn-amizade'); if (b) b.classList.toggle('badge', Object.keys(a.rec).length > 0);
    if (mudou || Date.now() - tmin > 12e4) { tmin = Date.now(); guarda(); } if (w && !w.classList.contains('hidden')) desenha();
  }
  setInterval(() => { try { olha(); } catch (e) { console.warn('amizade', e); } }, 1000);

  // ---------------------------------------------------------------- o caderninho
  let w = null, sel = null, certeza = null;
  function linha(f, r, pe) { const q = k(f.n); return `<button class="pd-l cad-l${sel === q ? ' sel' : ''}${r ? '' : ' off'}" data-cad="ver" data-n="${esc(f.n)}"><span class="pd-q cad-i">${figura(f)}</span><span class="cad-t"><b>${esc(f.n)}</b><small>Nv ${f.lv} · ${esc(pe)}</small></span><i class="pd-o ${r ? 'v' : 'n'}"></i></button>`; }
  function desenha() {
    if (!w || w.classList.contains('hidden')) return; const a = S(), G = gente(), L = a.L.map(f => ({ f, r: G.find(r => k(r.n) === k(f.n)) })).sort((x, y) => !!y.r - !!x.r || x.f.n.localeCompare(y.f.n)), on = L.filter(o => o.r).length, R = Object.values(a.rec);
    if (sel && !L.some(o => k(o.f.n) === sel)) sel = null; if (!sel && L.length) sel = k(L[0].f.n); const novos = G.filter(r => !amigo(r.n) && !a.rec[k(r.n)]).sort((x, y) => Math.hypot(x.x - P.x, x.z - P.z) - Math.hypot(y.x - P.x, y.z - P.z)).slice(0, 30), T = L.find(o => k(o.f.n) === sel);
    const esq = (R.length ? Padrao.faixa('btn_amigos', 'Querem ser seus amigos') + R.map(f => `<div class="pd-l cad-r"><span class="pd-q cad-i">${figura(f)}</span><span class="cad-t"><b>${esc(f.n)}</b><small>Nv ${f.lv} · ${esc(classe(f.c, f.g))}</small></span><button class="pd-b s" data-cad="nao" data-n="${esc(f.n)}">Agora não</button><button class="pd-b" data-cad="sim" data-n="${esc(f.n)}">Aceitar</button></div>`).join('') : '')
      + Padrao.faixa('btn_amizade', 'Meus amigos', L.length ? `${on} de ${L.length} no Reino` : '') + (L.length ? L.map(({ f, r }) => linha(f, r, r ? onde(r) : 'visto ' + faz(f.v))).join('') : `<p class="cad-v">O seu caderninho ainda está em branco. Toque em <b>Adicionar</b> em quem está no Reino agora, ou no nome de alguém que passar por você.</p>`)
      + Padrao.faixa('btn_grupo', 'No Reino agora', novos.length ? `${novos.length}` : '') + (novos.length ? novos.map(r => { const f = ficha(r), ja = a.env[k(r.n)] && Date.now() - a.env[k(r.n)] < 12e4; return `<div class="pd-l cad-r"><span class="pd-q cad-i">${figura(f)}</span><span class="cad-t"><b>${esc(f.n)}</b><small>Nv ${f.lv} · ${esc(onde(r))}</small></span><button class="pd-b s cad-mais" data-cad="pede" data-n="${esc(f.n)}"${ja ? ' disabled' : ''}>${ja ? 'Pedido enviado' : 'Adicionar'}</button></div>`; }).join('') : `<p class="cad-v">${G.length ? 'Quem está no Reino agora já aparece aí em cima.' : 'Ninguém mais está no Reino agora. Quando alguém entrar, aparece aqui.'}</p>`);
    let dir; if (T) {
      const { f, r } = T, s = r ? r.s : {}, d = r ? Math.round(Math.hypot(r.x - P.x, r.z - P.z)) : 0, mesmo = r && mapaDe(r.x, r.z) === mapaDe(P.x, P.z) && !inTower(r.z) && !inTower(P.z), meuG = r && P.grupo && s.gp === P.grupo, bt = (am, ic, t, x = '') => `<button class="pd-b s cad-b" data-cad="${am}" data-n="${esc(f.n)}"${x}>${Padrao.ic(ic)}${t}</button>`;
      dir = `<div class="cad-g">${figura(f)}</div><h3>${esc(f.n)}</h3><p class="cad-s">Nível <b>${f.lv}</b> · ${esc(classe(f.c, f.g))}${f.gt ? ` · <b>[${esc(f.gt)}]</b>` : ''}${f.t ? `<br>« ${esc(f.t)} »` : ''}</p><p class="cad-o"><i class="pd-o ${r ? 'v' : 'n'}"></i>${r ? `${esc(onde(r))}${mesmo ? `, a ${d} m de você` : ''}${s.st === 'd' ? ' (caído)' : ''}` : `Fora do Reino, visto ${faz(f.v)}`}</p>
        <div class="cad-bs">${r ? `${longe(r) ? '' : bt('ir', 'ic_mapa', 'Ir até')}${meuG ? '' : bt('grupo', 'btn_grupo', 'Chamar para o grupo')}${longe(r) ? '' : bt('segue', 'ic_pegada', 'Seguir')}${bt('emoji', 'btn_chat', 'Mandar emoji')}${bt('cartao', 'btn_heroi', 'Mais opções')}` : ''}${certeza === sel ? `<button class="pd-b s cad-b cad-x" data-cad="tira" data-n="${esc(f.n)}">Tirar mesmo?</button>` : bt('certeza', 'ic_coracao_partido', 'Tirar do caderninho')}</div><small class="cad-d">Amigos desde ${new Date(f.d || Date.now()).toLocaleDateString('pt-BR')}</small>`;
    } else dir = `<div class="cad-g cad-vazio">${Padrao.ic('btn_amizade')}</div><h3>Faça o primeiro amigo</h3><p class="cad-s">Amigo no caderninho: você vê quando ele entra, onde ele está, e vai até ele com um toque.</p>`;
    Padrao.janela(w, { icone: 'btn_amizade', titulo: 'Caderninho de amigos', classe: 'cad-m', topo: `<span class="pd-t">${Padrao.ic('btn_grupo')}${G.length + 1} no Reino</span>`, corpo: [['cad-e pd-r', esq], ['cad-k pd-r', dir]] });
  }
  function toca(a, n) {
    const r = naRede(n); if (a === 'ver') { sel = k(n); certeza = null; } else if (a === 'sim') aceita(n); else if (a === 'nao') recusa(n); else if (a === 'pede') { if (r) pede(r); } else if (a === 'certeza') certeza = k(n); else if (a === 'tira') { certeza = null; tira(n); }
    else if (!r) log(`💚 <b>${esc(n)}</b> acabou de sair do Reino.`, 'sys'); else { fecha(); if (a === 'ir') Jogadores.irAte(r); else if (a === 'segue') Jogadores.seguir(r); else if (a === 'grupo') Grupo.convidar(r); else if (a === 'emoji') Jogadores.emojis(r.peer); else if (a === 'cartao') Jogadores.menu(r.peer); return; } desenha();
  }
  const fecha = () => { if (w) w.classList.add('hidden'); certeza = null; };
  function abre(n) {
    if (!w) { w = document.createElement('div'); w.id = 'amizwin'; w.className = 'win hidden'; document.body.appendChild(w); if (typeof JANELAS !== 'undefined' && !JANELAS.includes('amizwin')) JANELAS.push('amizwin'); w.addEventListener('pointerdown', e => e.stopPropagation()); w.addEventListener('click', e => { if (e.target.closest('[data-fechar]') || e.target === w) { som('click'); fecha(); return; } const b = e.target.closest('[data-cad]'); if (b) { som('click'); toca(b.dataset.cad, b.dataset.n); } }); }
    if (typeof dialogOpen !== 'undefined' && dialogOpen) closeDialog(); if (typeof fecharJanelas === 'function') fecharJanelas('amizwin'); if (n) sel = k(n); w.classList.remove('hidden'); desenha();
  }
  function botao() { const m = el('menu'); if (!m || el('btn-amizade')) return; const b = document.createElement('button'); b.id = 'btn-amizade'; b.title = 'Caderninho de amigos'; b.textContent = '💚'; b.onclick = e => { e.stopPropagation(); som('click'); abre(); }; m.appendChild(b); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', botao); else botao(); setTimeout(botao, 1500);

  const css = document.createElement('style'); css.textContent = `
    #amizwin .pd-w { width: min(980px, 100%); height: min(660px, 100%); } .cad-m { display: flex; min-height: 0; } .cad-e { flex: 1.35; min-width: 0; padding: 9px 11px 12px; display: flex; flex-direction: column; gap: 6px; } .cad-e > * { flex: none; } .cad-k { flex: 1; min-width: 0; padding: 12px 14px; text-align: center; border-left: 1.5px solid rgba(185,138,58,.6); background: radial-gradient(90% 60% at 50% 22%, rgba(60,140,96,.34), transparent 75%), rgba(0,0,0,.22); }
    .cad-l, .cad-r { min-height: 52px; cursor: pointer; } .cad-r { cursor: default; } .cad-l.off { opacity: .68; } .cad-i { width: 42px; height: 42px; } .cad-i img { object-fit: cover !important; object-position: 50% 16%; } .cad-t { flex: 1; min-width: 0; line-height: 1.22; } .cad-t b { display: block; font-size: 14.5px; font-weight: 800; color: #ffe9c0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; } .cad-t small { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; } .cad-l .pd-o { flex: none; margin: 0 3px; } .pd-o.n { background: #6a6074; box-shadow: none; color: #6a6074; }
    .cad-r .pd-b { min-height: 34px; padding: 3px 13px; font-size: 13px; flex: none; } .cad-mais { border-color: #7fe0a0 !important; background: linear-gradient(180deg, #2f8a56, #1c5a38) !important; color: #f2fff6 !important; } .cad-v { padding: 9px 10px; font-size: 13px; line-height: 1.4; color: #cfc2da; }
    .cad-g { height: clamp(118px, 34vh, 210px); display: flex; align-items: center; justify-content: center; } .cad-g img { height: 100%; width: auto; max-width: 100%; object-fit: contain; filter: drop-shadow(0 8px 12px rgba(0,0,0,.55)); } .cad-vazio img { height: 62%; border-radius: 16px; } .cad-k h3 { margin: 4px 0 2px; font: 800 19px/1.15 Cinzel, Georgia, serif; color: #ffe0a0; } .cad-s { font-size: 13px; line-height: 1.35; color: #eadcf0; } .cad-o { margin: 6px 0 10px !important; font-size: 13px; font-weight: 800; color: #fff; } .cad-bs { display: grid; grid-template-columns: 1fr 1fr; gap: 7px; } .cad-b { justify-content: flex-start !important; min-height: 38px !important; } .cad-bs > :only-child { grid-column: 1 / -1; justify-self: center; padding-right: 16px !important; } .cad-b .pd-i { width: 25px; height: 25px; } .cad-x { border-color: #ff9a8a !important; background: rgba(150,30,24,.6) !important; justify-content: center !important; } .cad-d { display: block; margin-top: 9px; opacity: .8; }
    .cad-ped .cad-f { flex: none; width: 46px; height: 46px; border-radius: 10px; overflow: hidden; border: 1px solid rgba(255,206,120,.6); background: #2a1a10; } .cad-ped .cad-f img { width: 100%; height: 100%; object-fit: cover; object-position: 50% 16%; border-radius: 0; } .cad-ped small { display: block; font-size: 12px; color: #e8cfa0; } .plabel.cad-a::before { content: ''; display: inline-block; width: 11px; height: 10px; margin-right: 4px; vertical-align: -1px; background: #ff5a78; clip-path: path('M5.5 10 C1.8 7.2 0 5.2 0 3 C0 1.2 1.3 0 2.9 0 C4 0 5 .6 5.5 1.6 C6 .6 7 0 8.1 0 C9.7 0 11 1.2 11 3 C11 5.2 9.2 7.2 5.5 10 Z'); }
    @media (max-height: 520px) { .cad-e { padding: 6px 8px 8px; gap: 4px; } .cad-k { padding: 7px 9px; } .cad-l, .cad-r { min-height: 42px; } .cad-i { width: 33px; height: 33px; } .cad-t b { font-size: 13px; } .cad-r .pd-b { min-height: 30px; padding: 2px 10px; font-size: 12px; } .cad-g { height: 31vh; } .cad-k h3 { font-size: 16px; margin: 1px 0; } .cad-s { font-size: 11.5px; } .cad-o { margin: 3px 0 6px !important; font-size: 12px; } .cad-bs { gap: 5px; } .cad-b { min-height: 31px !important; font-size: 11.5px !important; padding: 2px 7px 2px 5px !important; } .cad-b .pd-i { width: 20px; height: 20px; } .cad-v { font-size: 12px; padding: 6px 8px; } .cad-d { margin-top: 5px; font-size: 10.5px !important; } }`;
  document.head.appendChild(css);
  return { abre, fecha, pede, aceita, recusa, tira, amigo, pres, _olha: olha };
})();
