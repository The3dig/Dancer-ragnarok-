// =====================================================================
//  📈 Maiores níveis (todos veem) e 📇 Jogadores (só a conta do dono). Pedido do Rone, 24/12: "a gente tinha que saber que
//  level o jogador está, nosso banco de dados de jogadores deveria ser melhor".
//  O servidor guarda uma ficha por personagem (nível, classe, evolução, guilda, tempo jogado, última vez que entrou) e uma linha
//  por dia em que ele jogou. Abre por 🏆 Recordes. Quem é o dono está em servidor/wrangler.toml (DONO_PERSONAGEM).
// =====================================================================
'use strict';
const Niveis = (() => {
  const esc = t => String(t == null ? '' : t).replace(/[<>&"]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[c])), n0 = v => Math.round(v || 0).toLocaleString('pt-BR');
  const css = document.createElement('style'); css.textContent = `
    #nivwin { position: fixed; inset: calc(8px + env(safe-area-inset-top)) calc(8px + env(safe-area-inset-right)) calc(8px + env(safe-area-inset-bottom)) calc(8px + env(safe-area-inset-left)); max-width: 980px; max-height: 760px; margin: auto; z-index: 62; display: flex; flex-direction: column; border-radius: 16px; overflow: hidden; color: #ece6f6; font: 14px/1.35 Nunito, sans-serif; background: linear-gradient(160deg, rgba(34,24,52,.985), rgba(12,9,22,.985)); border: 1px solid rgba(242,200,106,.45); box-shadow: 0 10px 40px rgba(0,0,0,.6); } #nivwin.hidden { display: none; }
    #nivwin .nv-topo { flex: none; display: flex; align-items: center; gap: 10px; padding: 7px 10px 7px 16px; background: linear-gradient(90deg, rgba(120,72,20,.8), rgba(40,20,50,.55)); border-bottom: 1px solid rgba(242,200,106,.35); } #nivwin .nv-topo b { flex: 1; font: 800 18px Cinzel, Georgia, serif; color: #ffe6a8; } #nivwin .nv-topo .x { width: 40px; height: 34px; border-radius: 10px; font-size: 21px; line-height: 1; background: rgba(0,0,0,.35); border: 1px solid rgba(255,255,255,.2); color: #fff; cursor: pointer; }
    #nivwin .nv-res { flex: none; display: grid; grid-template-columns: repeat(6, 1fr); gap: 7px; padding: 9px 12px 3px; } #nivwin .nv-res div { background: rgba(0,0,0,.28); border: 1px solid rgba(255,255,255,.08); border-radius: 10px; padding: 5px 8px; text-align: center; } #nivwin .nv-res b { display: block; font-size: 20px; color: #ffe07a; line-height: 1.15; } #nivwin .nv-res small { color: #cdbfa0; font-size: 11.5px; }
    #nivwin .nv-f { flex: none; display: flex; gap: 6px; align-items: center; padding: 8px 12px; flex-wrap: wrap; } #nivwin .nv-f button { padding: 5px 13px; border-radius: 14px; border: 1px solid rgba(255,255,255,.2); background: rgba(255,255,255,.06); color: #e8e0f2; font: 700 12.5px Nunito, sans-serif; cursor: pointer; } #nivwin .nv-f button.on { background: #6a4a14; border-color: #d8ac54; color: #ffeec0; } #nivwin .nv-f input { flex: 1; min-width: 130px; padding: 6px 12px; border-radius: 14px; border: 1px solid rgba(255,255,255,.2); background: rgba(0,0,0,.3); color: #fff; font: 600 14px Nunito, sans-serif; }
    #nivwin .nv-l { flex: 1; min-height: 0; overflow-y: auto; padding: 4px 10px 12px; } #nivwin .nv-r { display: grid; grid-template-columns: 34px 46px 1fr auto; gap: 10px; align-items: center; padding: 4px 10px 4px 4px; border-radius: 12px; margin-bottom: 4px; background: rgba(255,255,255,.035); } #nivwin .nv-r.eu { background: rgba(242,200,106,.16); box-shadow: inset 0 0 0 1px rgba(242,200,106,.5); } #nivwin .nv-r.ouro { background: linear-gradient(90deg, rgba(242,190,80,.22), rgba(255,255,255,.03)); }
    #nivwin .nv-r i { font: 800 16px Cinzel, Georgia, serif; text-align: center; color: #d9c79a; } #nivwin .nv-r img { width: 46px; height: 46px; object-fit: contain; border-radius: 10px; background: radial-gradient(circle at 50% 55%, color-mix(in srgb, var(--c) 48%, #000), #140c1a 78%); } #nivwin .nv-r img.px { image-rendering: pixelated; } #nivwin .nv-r span b { font-size: 15px; color: #fff; } #nivwin .nv-r span small { display: block; color: #c9bcd8; font-size: 12px; } #nivwin .nv-r em { font-style: normal; color: #ffd98a; font-weight: 800; font-size: 12px; } #nivwin .nv-r u { text-decoration: none; text-align: right; } #nivwin .nv-r u b { font: 800 19px Nunito, sans-serif; color: #ffe07a; } #nivwin .nv-r u small { display: block; font-size: 11.5px; color: #b8abc6; } #nivwin .sobe { color: #8affb0; font-weight: 800; }
    #nivwin .nv-v { padding: 26px; text-align: center; color: #cdbfa0; }
    body.touch #nivwin .nv-topo { padding: 3px 8px 3px 14px; } body.touch #nivwin .nv-topo b { font-size: 15px; } body.touch #nivwin .nv-topo .x { height: 30px; } body.touch #nivwin .nv-res { padding: 6px 10px 0; gap: 5px; } body.touch #nivwin .nv-res b { font-size: 15px; } body.touch #nivwin .nv-res small { font-size: 9.5px; } body.touch #nivwin .nv-f { padding: 6px 10px; } body.touch #nivwin .nv-f button { padding: 4px 10px; font-size: 11.5px; }`; document.head.appendChild(css);

  let win = null, dados = null, modo = 'niveis', ordem = 'lv', busca = '';
  function janela() {
    if (win) return win; win = document.createElement('div'); win.id = 'nivwin'; win.className = 'win hidden'; document.body.appendChild(win);
    win.addEventListener('click', e => { if (e.target.closest('.x')) { win.classList.add('hidden'); return; } const o = e.target.closest('[data-o]'); if (o) { ordem = o.dataset.o; desenha(); } });
    win.addEventListener('input', e => { if (e.target.matches('input')) { busca = e.target.value; lista(); } }); win.addEventListener('keydown', e => e.stopPropagation()); return win;
  }
  /* figura do personagem: a forma em 3D quando existe, senão o retrato do herói */
  const foto = j => { const d3 = typeof Formas !== 'undefined' && Formas.tem(j.cls), C = CLASSES[j.cls]; return d3 ? `<img src="${Formas.URL0}${j.cls}/${Formas.n2(j.fase)}_foto.webp" alt="" loading="lazy">` : C && window.SPR && SPR[C.portrait] ? `<img class="px" src="data:image/png;base64,${SPR[C.portrait]}" alt="" loading="lazy">` : '<img alt="">'; };
  const cor = j => { try { const c = Formas.tem(j.cls) ? Formas.info(j.cls, j.fase).luz : (Degraus.H[j.cls] || {}).cor; return '#' + new THREE.Color(c || 0x8a7aa8).getHexString(); } catch (e) { return '#8a7aa8'; } };
  const classe = j => { try { return className(j.cls, j.gender); } catch (e) { return j.cls || ''; } }, forma = j => { const H = typeof Degraus !== 'undefined' && Degraus.H[j.cls]; return H ? j.fase ? `${j.fase}ª evolução: ${H.forma[j.fase]}` : 'sem evolução ainda' : ''; };
  const ha = (t, a) => { const s = Math.max(0, (a - t) / 1000); return s < 420 ? 'agora' : s < 3600 ? `há ${Math.round(s / 60)} min` : s < 86400 ? `há ${Math.round(s / 3600)} h` : s < 86400 * 45 ? `há ${Math.round(s / 86400)} dia${Math.round(s / 86400) > 1 ? 's' : ''}` : `há ${Math.round(s / 86400 / 30)} meses`; };
  const horas = s => s >= 3600 ? `${n0(s / 3600)} h` : `${Math.round((s || 0) / 60)} min`, subiu = j => j.lv0 ? j.lv - j.lv0 : 0;
  /* quem renasceu passou pelo 110 e voltou ao 1: no total esses níveis contam */
  const total = j => j.lv + 110 * (j.renasceu || 0), renas = j => j.renasceu ? `${j.gender === 'm' ? 'renascido' : 'renascida'} · ${total(j)} no total` : '';
  const ORD = { lv: ['Nível', (a, b) => total(b) - total(a) || b.xp - a.xp], visto: ['Entrou por último', (a, b) => b.visto - a.visto], sobe: ['Subiu na semana', (a, b) => subiu(b) - subiu(a) || b.lv - a.lv], tempo: ['Tempo jogado', (a, b) => b.tempo - a.tempo], coroas: ['Coroas', (a, b) => b.coroas - a.coroas] };

  function lista() {
    const el = win.querySelector('.nv-l'); if (!el || !dados) return; const dono = modo === 'jogadores', b = busca.trim().toLowerCase(); let l = dados.lista.slice(); if (dono) l.sort(ORD[ordem][1]); if (b) l = l.filter(j => `${j.nome} ${j.usuario || ''} ${j.sigla || ''} ${classe(j)}`.toLowerCase().includes(b));
    el.innerHTML = l.length ? l.map((j, i) => `<div class="nv-r${j.nome === P.name ? ' eu' : i < 3 && !b && (!dono || ordem === 'lv') ? ' ouro' : ''}" style="--c:${cor(j)}"><i>${i + 1}</i>${foto(j)}<span><b>${esc(j.nome)}</b> ${j.sigla ? `<em>[${esc(j.sigla)}]</em>` : ''}<small>${esc(classe(j))} · ${esc(forma(j))}${dono ? `<br>conta ${esc(j.usuario)} · ${horas(j.tempo)} jogadas · ${n0(j.abates)} abates · ${n0(j.coroas)} cr${j.diam ? ` · ${n0(j.diam)} 💎` : ''}` : ''}</small></span><u><b>Nv ${j.lv}</b><small>${dono ? `${j.renasceu ? renas(j) + '<br>' : ''}${ha(j.visto, dados.agora)}${subiu(j) > 0 ? `<br><span class="sobe">+${subiu(j)} na semana</span>` : ''}` : renas(j)}</small></u></div>`).join('') : `<div class="nv-v">${b ? 'Ninguém com esse nome.' : 'Ninguém por aqui ainda. Seja o primeiro!'}</div>`;
  }
  function desenha() {
    const dono = modo === 'jogadores', r = dados && dados.resumo;
    win.innerHTML = `<div class="nv-topo"><b>${dono ? 'Jogadores do Reino' : 'Maiores níveis do Reino'}</b><button class="x" aria-label="Fechar">×</button></div>
      ${dono && r ? `<div class="nv-res">${[['Contas', r.contas], ['Personagens', r.personagens], ['Entraram hoje', r.hoje], ['Nos últimos 7 dias', r.semana], ['Nos últimos 30 dias', r.mes], ['Contas novas (7 dias)', r.novos]].map(([t, v]) => `<div><b>${n0(v)}</b><small>${t}</small></div>`).join('')}</div>` : ''}
      <div class="nv-f">${dono ? Object.entries(ORD).map(([k, o]) => `<button data-o="${k}" class="${k === ordem ? 'on' : ''}">${o[0]}</button>`).join('') : ''}<input type="text" placeholder="Procurar por nome, guilda ou classe" value="${esc(busca)}" autocomplete="off" autocapitalize="off"></div>
      <div class="nv-l">${dados ? '' : '<div class="nv-v">Buscando…</div>'}</div>`; if (dados) lista();
  }
  async function abrir(m = 'niveis') {
    modo = m; dados = null; busca = ''; ordem = 'lv'; janela(); if (typeof fecharJanelas === 'function') fecharJanelas('nivwin'); closeDialog(); win.classList.remove('hidden'); desenha();
    try { dados = await Nuvem.api('GET', m === 'jogadores' ? '/conta/jogadores' : '/conta/niveis'); } catch (e) { win.querySelector('.nv-l').innerHTML = `<div class="nv-v">Não deu para buscar agora. ${esc(e && e.message || '')}</div>`; return; }
    if (!win.classList.contains('hidden')) desenha();
  }
  /* o dono do jogo vê o botão da tela completa em Recordes */
  let souDono = null; async function dono() { if (souDono !== null) return souDono; try { souDono = !!(await Nuvem.api('GET', '/conta/souodono')).dono; } catch (e) { return false; } return souDono; }
  return { abrir, dono, foto, classe, forma, renas };
})();
