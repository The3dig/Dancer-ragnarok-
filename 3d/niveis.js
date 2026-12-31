// =====================================================================
//  📈 Maiores níveis (todos veem) e 📇 Jogadores (só a conta do dono). Pedido do Rone, 24/12: "a gente tinha que saber que
//  level o jogador está, nosso banco de dados de jogadores deveria ser melhor".
//  O servidor guarda uma ficha por personagem (nível, classe, evolução, guilda, tempo jogado, última vez que entrou) e uma linha
//  por dia em que ele jogou. Abre por 🏆 Recordes. Quem é o dono está em servidor/wrangler.toml (DONO_PERSONAGEM).
// =====================================================================
'use strict';
const Niveis = (() => {
  const esc = t => String(t == null ? '' : t).replace(/[<>&"]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[c])), n0 = v => Math.round(v || 0).toLocaleString('pt-BR');
  /* 31/12: na moldura escura com dourado (padrao.js) */
  const css = document.createElement('style'); css.textContent = `
    .nv-m { display: flex; flex-direction: column; gap: 9px; padding: 11px 14px; } .nv-m > * { flex: none; } .nv-m > .nv-l { flex: 1; min-height: 0; display: flex; flex-direction: column; gap: 6px; padding-right: 4px; } .nv-l > * { flex: none; }
    .nv-res { display: grid; grid-template-columns: repeat(6, 1fr); gap: 7px; } .nv-res div { padding: 5px 8px; text-align: center; } .nv-res b { display: block; font: 800 20px/1.15 Cinzel, Georgia, serif; color: #ffd77a; } .nv-res small { display: block; line-height: 1.2; } .nv-res:empty, .nv-f:empty { display: none; } .nv-f { display: flex; gap: 6px; flex-wrap: wrap; } .nv-f .pd-a { padding-left: 14px; }
    #nivwin .pd-k input { width: min(330px, 100%); min-height: 34px; padding: 5px 14px; border-radius: 17px; border: 1.5px solid rgba(217,170,72,.45); background: rgba(0,0,0,.38); color: #fff; font: 700 16px 'Nunito', sans-serif; outline: none; } #nivwin .pd-k input:focus { border-color: #ffe08a; } #nivwin .pd-k input::placeholder { color: #a899ba; font-size: 13px; }
    .nv-r { display: grid; grid-template-columns: 40px 52px 1fr auto; gap: 12px; align-items: center; padding: 5px 14px 5px 6px; border-radius: 13px; border: 1.5px solid rgba(255,255,255,.09); background: linear-gradient(90deg, color-mix(in srgb, var(--c) 26%, transparent), rgba(0,0,0,.24) 55%); } .nv-r.ouro { border-color: rgba(217,170,72,.55); } .nv-r.eu { border-color: #ffe08a; box-shadow: 0 0 0 1px #ffe08a; }
    .nv-r > i { font: 800 19px Cinzel, Georgia, serif; text-align: center; color: #d9c7e6; line-height: 0; } .nv-r > i img { width: 34px; height: 34px; } .nv-r > img { width: 52px; height: 52px; object-fit: contain; border-radius: 11px; border: 1.5px solid rgba(217,170,72,.45); background: radial-gradient(circle at 50% 55%, color-mix(in srgb, var(--c) 48%, #000), #140c1a 78%); } .nv-r > img.px { image-rendering: pixelated; }
    .nv-r > span { min-width: 0; } .nv-r > span b { font-size: 16px; color: #fff; } .nv-r em { font-style: normal; color: #ffd98a; font-weight: 800; font-size: 12.5px; } .nv-r > span small { display: block; } .nv-r u { text-decoration: none; text-align: right; } .nv-r u b { font: 800 20px Cinzel, Georgia, serif; color: #ffd77a; white-space: nowrap; } .nv-r u small { display: block; } .nv-r .sobe { color: #8fe39a; font-weight: 800; } .nv-v { padding: 26px; text-align: center; color: #d6cbe0; }
    @media (max-height: 520px) { .nv-m { padding: 7px 9px; gap: 6px; } .nv-res { gap: 5px; } .nv-res div { padding: 3px 5px; } .nv-res b { font-size: 15px; } .nv-res small { font-size: 10px; } .nv-r { grid-template-columns: 32px 42px 1fr auto; gap: 9px; padding: 3px 11px 3px 4px; } .nv-r > img { width: 42px; height: 42px; } .nv-r > i { font-size: 16px; } .nv-r > i img { width: 28px; height: 28px; } .nv-r > span b { font-size: 14px; } .nv-r u b { font-size: 16.5px; } #nivwin .pd-k input { min-height: 30px; } .nv-f .pd-a { padding-left: 10px; } }`; document.head.appendChild(css);

  let win = null, dados = null, modo = 'niveis', ordem = 'lv', busca = '';
  function janela() {
    if (win) return win; win = document.createElement('div'); win.id = 'nivwin'; win.className = 'win hidden'; document.body.appendChild(win);
    win.addEventListener('click', e => { if (e.target.closest('[data-fechar]') || e.target === win) { win.classList.add('hidden'); return; } const o = e.target.closest('[data-o]'); if (o) { ordem = o.dataset.o; desenha(); } });
    win.addEventListener('input', e => { if (e.target.matches('input')) { busca = e.target.value; lista(); } }); win.addEventListener('keydown', e => { if (e.key !== 'Escape') e.stopPropagation(); }); return win;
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
    const el = win && win.querySelector('.nv-l'); if (!el || !dados) return; el._h = null; const dono = modo === 'jogadores', b = busca.trim().toLowerCase(); let l = dados.lista.slice(); if (dono) l.sort(ORD[ordem][1]); if (b) l = l.filter(j => `${j.nome} ${j.usuario || ''} ${j.sigla || ''} ${classe(j)}`.toLowerCase().includes(b));
    el.innerHTML = l.length ? l.map((j, i) => `<div class="nv-r${j.nome === P.name ? ' eu' : i < 3 && !b && (!dono || ordem === 'lv') ? ' ouro' : ''}" style="--c:${cor(j)}"><i>${i < 3 && !b && (!dono || ordem === 'lv') ? Padrao.ic(['carta_ouro', 'carta_prata', 'carta_bronze'][i]) : i + 1}</i>${foto(j)}<span><b>${esc(j.nome)}</b> ${j.sigla ? `<em>[${esc(j.sigla)}]</em>` : ''}<small>${esc(classe(j))} · ${esc(forma(j))}${dono ? `<br>conta ${esc(j.usuario)} · ${horas(j.tempo)} jogadas · ${n0(j.abates)} abates · ${n0(j.coroas)} cr${j.diam ? ` · ${n0(j.diam)} diamantes` : ''}` : ''}</small></span><u><b>Nv ${j.lv}</b><small>${dono ? `${j.renasceu ? renas(j) + '<br>' : ''}${ha(j.visto, dados.agora)}${subiu(j) > 0 ? `<br><span class="sobe">+${subiu(j)} na semana</span>` : ''}` : renas(j)}</small></u></div>`).join('') : `<div class="nv-v">${b ? 'Ninguém com esse nome.' : 'Ninguém por aqui ainda. Seja o primeiro!'}</div>`;
  }
  function desenha() {
    const dono = modo === 'jogadores', r = dados && dados.resumo;
Padrao.janela(win, { icone: 'btn_recordes', titulo: dono ? 'Jogadores do Reino' : 'Maiores níveis', topo: '<input type="text" placeholder="Procurar por nome, guilda ou classe" autocomplete="off" autocapitalize="off">', classe: 'nv-m', corpo: [
      ['nv-res', dono && r ? [['Contas', r.contas], ['Personagens', r.personagens], ['Entraram hoje', r.hoje], ['Nos últimos 7 dias', r.semana], ['Nos últimos 30 dias', r.mes], ['Contas novas (7 dias)', r.novos]].map(([t, v]) => `<div class="pd-c"><b>${n0(v)}</b><small>${t}</small></div>`).join('') : ''],
      ['nv-f', dono ? Object.entries(ORD).map(([k, o]) => `<button data-o="${k}" class="pd-a${k === ordem ? ' on' : ''}">${o[0]}</button>`).join('') : ''],
      ['nv-l pd-r', '<div class="nv-v">Buscando…</div>']] }); win.querySelector('.pd-k input').value = busca; if (dados) lista();
  }
  async function abrir(m = 'niveis') {
    modo = m; dados = null; busca = ''; ordem = 'lv'; janela(); if (typeof fecharJanelas === 'function') fecharJanelas('nivwin'); closeDialog(); win.classList.remove('hidden'); desenha(); Padrao.zera(win);
    try { dados = await Nuvem.api('GET', m === 'jogadores' ? '/conta/jogadores' : '/conta/niveis'); } catch (e) { win.querySelector('.nv-l').innerHTML = `<div class="nv-v">Não deu para buscar agora. ${esc(e && e.message || '')}</div>`; return; }
    if (!win.classList.contains('hidden')) desenha();
  }
  /* o dono do jogo vê o botão da tela completa em Recordes */
  let souDono = null; async function dono() { if (souDono !== null) return souDono; try { souDono = !!(await Nuvem.api('GET', '/conta/souodono')).dono; } catch (e) { return false; } return souDono; }
  return { abrir, dono, foto, classe, forma, renas };
})();
