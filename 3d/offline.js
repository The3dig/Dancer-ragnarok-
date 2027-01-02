// =====================================================================
//  🌙 Caça offline (pedido do Rone: muita gente não consegue ficar com o jogo aberto o tempo todo).
//  Quem paga em 💎 Diamantes ganha o direito de usar por alguns dias. No 🤖 AUTO aparece o botão
//  "Ficar offline caçando": o personagem começa a caçar ali os bichos escolhidos e você pode fechar o jogo.
//  Quando volta, o jogo conta o tempo fora (até 6 h por dia) e entrega o que ele teria caçado:
//  bichos abatidos, XP, coroas, itens e o bestiário, num ritmo um pouco menor que o da caça com o jogo aberto.
//  O ritmo é medido na própria caça automática (quantos bichos por minuto você mata ali com o AUTO ligado);
//  sem medida, é uma estimativa pela sua força e pela vida dos bichos.
//  ⏱️ A conta do tempo é feita no SERVIDOR (hora do servidor e limite de 6 h por dia guardados lá): mudar o relógio do
//  celular não dá mais caça. Sem servidor (jogando sem internet / testes) cai na conta antiga, feita no aparelho.
// =====================================================================
'use strict';
const Offline = (() => {
  const PLANOS = [{ id: 'd30', dias: 30, diam: 300 }];   // pedido do Rone: a compra vale só 30 dias
  const MAX_H = 6;                                      // pedido do Rone: no máximo 6 horas de caça offline por dia (para não ficar só nisso)
  const EF = 0.8;                                       // 80% do ritmo da caça com o jogo aberto
  const S = () => { const o = (P.offline = P.offline || { ate: 0, ligado: null, saiu: 0, vivo: 0, ritmo: {} }); o.ritmo = o.ritmo || {}; return o; };
  const fmt = n => Math.round(n).toLocaleString('pt-BR');
  const salvar = () => { try { save(); } catch (e) { } };
  const direito = () => S().ate > Date.now();
  const hojeStr = () => new Date().toDateString();
  const usadoHoje = () => { const o = S(); if (o.dia !== hojeStr()) { o.dia = hojeStr(); o.usado = 0; } return o.usado || 0; };   // segundos já usados hoje
  const restaHoje = () => Math.max(0, MAX_H * 3600 - usadoHoje());
  const diasRestam = () => Math.max(0, Math.ceil((S().ate - Date.now()) / 864e5));
  const chave = l => [...l].sort().join(',');
  const hms = s => { const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); return h ? `${h} h ${String(m).padStart(2, '0')} min` : `${m} min`; };

  // ---------------- ⏱️ servidor: guarda quando você saiu e quanto já usou hoje
  const vaga = () => { try { return Number(String(SAVE_KEY).slice(-1)) || 0; } catch (e) { return 0; } };
  async function srv(acao) {
    if (typeof Nuvem === 'undefined' || !Nuvem.logado) return null;
    try { const r = await Nuvem.api('POST', '/conta/offline', { vaga: vaga(), acao, max: MAX_H * 3600 }); if (r && typeof r.resta === 'number') { const o = S(); o.dia = hojeStr(); o.usado = MAX_H * 3600 - r.resta; } return r; } catch (e) { return null; }
  }

  // ---------------- comprar o direito
  function comprar(pl) {
    const L = P.loja; if (!L || (L.diam || 0) < pl.diam) { log(`🌙 Faltam <b>${pl.diam - ((L && L.diam) || 0)} 💎</b> para a Caça offline de ${pl.dias} dias. Abra a 💎 Loja.`, 'bad'); Audio8.sfx('miss'); return false; }
    L.diam -= pl.diam; const o = S(); o.ate = Math.max(o.ate, Date.now()) + pl.dias * 864e5;
    if (typeof Loja !== 'undefined' && Loja.celebrar) Loja.celebrar('Caça offline liberada', `🌙 ${pl.dias} dias`, '', `Até ${MAX_H} h de caça por dia com o jogo fechado · no 🤖 AUTO`, 'offline'); else banner(`🌙 CAÇA OFFLINE · ${pl.dias} DIAS`);
    log(`🌙 <b>Caça offline liberada</b> por mais ${pl.dias} dias (até ${new Date(o.ate).toLocaleDateString('pt-BR')}). No 🤖 AUTO, escolha os bichos e toque em <b>Ficar offline caçando</b>.`, 'gold');
    salvar(); return true;
  }

  // ---------------- ritmo: quantos segundos por bicho (medido no AUTO ou estimado)
  function medir() {
    if (typeof AutoCaca === 'undefined' || !AutoCaca.on || !AutoCaca.sessao) return;
    const s = AutoCaca.sessao(); if (s.seg < 120 || s.kills < 4 || !s.bichos.length) return;
    S().ritmo[chave(s.bichos)] = Math.max(2, s.seg / s.kills);
  }
  function estimar(tipos) {
    const ds = tipos.map(t => MOBDEF[t]).filter(Boolean); if (!ds.length) return null;
    const forca = Math.max(stats.atk(), stats.matk()), hp = ds.reduce((a, d) => a + d.hp, 0) / ds.length, def = ds.reduce((a, d) => a + (d.def || 0), 0) / ds.length;
    const golpe = Math.max(1, forca - def * 0.5), golpes = hp / golpe;
    return Math.max(4, Math.min(900, golpes * 1.0 + 3));          // ~1 golpe por segundo + 3 s andando até o próximo
  }
  function ritmo(tipos) { return S().ritmo[chave(tipos)] || estimar(tipos); }
  const forteDemais = tipos => tipos.some(t => MOBDEF[t] && MOBDEF[t].lv > P.lv + 15);

  // ---------------- ligar e desligar
  async function ligar() {
    if (!direito()) { log('🌙 Compre a <b>Caça offline</b> com 💎 no 🤖 AUTO para usar.', 'bad'); return; }
    if (typeof AutoCaca === 'undefined') return;
    if (!AutoCaca.on) AutoCaca.comecar(); if (!AutoCaca.on) return;   // não deu para começar (sem bicho, na cidade…)
    const tipos = AutoCaca.sessao().bichos.filter(t => MOBDEF[t] && !MOBDEF[t].boss && !MOBDEF[t].world);
    if (!tipos.length) { log('🌙 Escolha pelo menos um bicho comum (chefe não vale na caça offline).', 'bad'); return; }
    if (forteDemais(tipos)) { log('🌙 Esses bichos são fortes demais para você caçar offline (mais de 15 níveis acima). Escolha outros.', 'bad'); Audio8.sfx('miss'); return; }
    await srv('ligar');
    S().ligado = { t: Date.now(), bichos: tipos, zona: typeof zoneOf === 'function' ? zoneOf(P.x, P.z) : '' }; S().vivo = Date.now(); S().saiu = 0;
    const r = ritmo(tipos);
    if (restaHoje() < 60) { log(`🌙 Você já usou as ${MAX_H} h de caça offline de hoje. Amanhã tem mais.`, 'bad'); S().ligado = null; return; }
    log(`🌙 <b>Caça offline ligada:</b> ${tipos.map(t => MOBDEF[t].name).join(', ')} (uns <b>${fmt(3600 / r * EF)}</b> bichos por hora).`, 'gold');
    // 🔒 pedido do Rone: ligou, o jogo fecha sozinho e volta para a tela de entrada (o personagem fica caçando offline)
    Audio8.sfx('level'); salvar(); S().saiu = Date.now();
    const v = document.createElement('div'); v.id = 'off-sai';
    v.innerHTML = `<div><b>🌙 Caça offline ligada</b><span>Seu personagem vai caçar até <b>${hms(restaHoje())}</b> enquanto você está fora.</span><small>Fechando o jogo…</small></div>`;
    document.body.appendChild(v);
    setTimeout(() => { try { if (typeof Contas !== 'undefined' && Contas.trocar) Contas.trocar(); else (window.recarregar || (() => location.reload()))(); } catch (e) { (window.recarregar || (() => location.reload()))(); } }, 2600);
  }
  function desligar(msg) { const o = S(); if (!o.ligado) return; srv('desligar'); o.ligado = null; o.saiu = 0; if (msg) log(msg, 'sys'); salvar(); }
  const ligado = () => !!S().ligado;

  // ---------------- a conta de quando volta
  function recompensar(doServidor) {
    const o = S(), L = o.ligado; if (!L) return; if (typeof Terras !== 'undefined') L.bichos.forEach(Terras.garante);   /* bicho de um lugar que entra no jogo só depois do login */
    const fim = Math.min(Date.now(), o.ate), ini = o.saiu || o.vivo || L.t;
    let fora = Math.max(0, (fim - ini) / 1000), seg = Math.min(fora, restaHoje());
    if (doServidor) { fora = doServidor.fora; seg = doServidor.seg; }   // ⏱️ o servidor manda: quanto tempo passou e quanto vale hoje
    if (seg < 60) { if (fora >= 60) { o.saiu = 0; o.vivo = Date.now(); log(`🌙 A caça offline de hoje já acabou (máximo de ${MAX_H} h por dia). Amanhã tem mais.`, 'sys'); salvar(); } return; }
    const tipos = L.bichos.filter(t => MOBDEF[t]); if (!tipos.length) return;
    const r = ritmo(tipos) || 30, N = Math.floor(seg / r * EF); if (N < 1) return;
    const lv0 = P.lv, ganhos = {}, porTipo = {}; let xpT = 0, cr = 0, xpLote = 0;
    const dropMul = bmul('drop') * (1 + gBon('drop'));
    for (let i = 0; i < N; i++) {
      const t = tipos[i % tipos.length], d = MOBDEF[t];
      const dif = P.lv - d.lv, mult = dif > 8 ? 0.3 : dif > 5 ? 0.6 : 1;
      const xp = Math.round(d.xp * mult * (1 + gBon('xp'))); xpLote += xp; xpT += xp;
      cr += Math.round(irand(...d.zeny) * (1 + gBon('cr')));
      for (const [it, ch] of d.drops) if (Math.random() < ch * dropMul) {
        const id = it.startsWith('carta_') && typeof Vida !== 'undefined' && Vida.tierCarta ? Vida.tierCarta(it) : it;
        if (ITEMS[id]) ganhos[id] = (ganhos[id] || 0) + 1;
      }
      porTipo[t] = (porTipo[t] || 0) + 1;
      try { if (typeof Vida !== 'undefined') Vida.onKill({ type: t, d }); } catch (e) { }
      if (xpLote && (i % 50 === 49 || i === N - 1)) { gainXp(xpLote); xpLote = 0; }   // de 50 em 50: o XP de cada bicho acompanha o nível que sobe
    }
    P.zeny += cr; for (const id in ganhos) P.inv[id] = (P.inv[id] || 0) + ganhos[id];
    P.kills = (P.kills || 0) + N;
    if (typeof Loja !== 'undefined' && Loja.pontos) Loja.pontos(Math.min(N * 2, 1500), 'caça offline');
    if (typeof Guilda !== 'undefined' && Guilda.contribuir) try { Guilda.contribuir(xpT); } catch (e) { }
    o.saiu = 0; o.vivo = Date.now(); if (!doServidor) o.usado = usadoHoje() + seg;
    buildHotbar(); salvar();
    const itens = Object.entries(ganhos).sort((a, b) => b[1] - a[1]).map(([id, n]) => `${ITEMS[id].ic || '📦'} ${ITEMS[id].name} ×${fmt(n)}`).join('<br>');
    log(`🌙 <b>Caça offline:</b> ${fmt(N)} bichos em ${hms(seg)}, +${fmt(xpT)} XP, +${fmt(cr)} cr.`, 'gold');
    dialog('🌙 Enquanto você estava fora', `${faixa('Enquanto você estava fora', hms(seg))}Seu personagem caçou por <b>${hms(seg)}</b>${seg < fora - 60 ? ` <small>(o máximo é ${MAX_H} h de caça offline por dia; hoje acabou)</small>` : ''}.<br><br>
      ⚔️ <b>${fmt(N)}</b> abatidos: ${Object.entries(porTipo).map(([t, n]) => `${MOBDEF[t].name} ×${fmt(n)}`).join(', ')}<br>
      ✨ <b>+${fmt(xpT)} XP</b>${P.lv > lv0 ? ` · subiu do nível ${lv0} para o <b>${P.lv}</b>!` : ''}<br>
      💰 <b>+${fmt(cr)}</b> coroas<br><br>${itens ? `<b>Itens:</b><br>${itens}` : '<small>Nenhum item desta vez.</small>'}<br><br>
      <small>Hoje ainda restam <b>${hms(restaHoje())}</b> de caça offline. A caça offline continua ligada enquanto o 🤖 AUTO estiver caçando. Liberada por mais ${diasRestam()} dia(s).</small>`, [{ label: 'Que bom!', fn: () => { } }]);
    Audio8.sfx('level');
  }

  // ---------------- saiu do jogo / voltou
  function saiu() { const o = S(); if (!o.ligado) return; if (typeof AutoCaca !== 'undefined' && !AutoCaca.on && o.vivo) { o.saiu = o.vivo; } else o.saiu = Date.now(); medir(); salvar(); }
  let conferido = false;
  async function voltou() {
    const o = S(); if (!o.ligado || !(o.saiu || o.vivo)) { conferido = true; return; }
    const r = await srv('voltar');
    if (r) { if (r.fora >= 90) recompensar(r); }                     // ⏱️ conta do servidor
    else { if (!o.saiu && Date.now() - o.vivo < 90e3) return; recompensar(); }   // sem servidor: conta no aparelho
    // recarregou o jogo: a caça automática parou, então a offline também (é só ligar de novo no AUTO)
    conferido = true;
    if (typeof AutoCaca !== 'undefined' && !AutoCaca.on) desligar('🌙 A caça offline foi desligada porque o jogo recomeçou. Para continuar, ligue de novo no 🤖 AUTO.');
  }
  // ⏱️ pedido do Ludi ("ele não matou quase nada"): ao voltar para o jogo, o aviso de "ainda estou aqui" saía ANTES da conta e
  // zerava o tempo fora no servidor. Agora: ao sair avisa a hora certa; ao voltar, primeiro faz a conta e só depois volta a avisar.
  let visivelT = Date.now();
  document.addEventListener('visibilitychange', () => { if (document.hidden) { saiu(); if (S().ligado) srv('vivo'); } else { visivelT = Date.now(); conferido = false; setTimeout(voltou, 800); } });
  window.__voltou = voltou;   // (testes)
  addEventListener('pagehide', saiu);
  let vivoN = 0;
  // a cada 20 s com o AUTO caçando: marca que ainda está vivo e mede o ritmo
  setInterval(() => {
    if (typeof P === 'undefined' || !P.offline || !P.offline.ligado) return;
    if (document.hidden || !conferido || Date.now() - visivelT < 5000) return;   // escondido ou acabou de voltar: não mexe na hora do servidor
    if (typeof AutoCaca !== 'undefined' && AutoCaca.on) { P.offline.vivo = Date.now(); medir(); if ((vivoN = (vivoN + 1) % 3) === 0) srv('vivo'); }
    else if (running && !document.hidden && conferido) desligar('🌙 Caça offline desligada (o 🤖 AUTO parou).');
  }, 20000);
  // ao entrar no jogo
  let entrou = false;
  setInterval(() => { if (entrou || typeof running === 'undefined' || !running || typeof P === 'undefined' || !P.lv) return; entrou = true; setTimeout(voltou, 2500); }, 1000);

  // 🖼️ arte do Rone (o aventureiro dormindo e o espírito caçando)
  const faixa = (t, sub) => `<div class="lj-faixa off" style="background-image:url('${window.GAME_BASE || ''}arte/offline_faixa.webp')"><div><b>${t}</b>${sub ? `<span>${sub}</span>` : ''}</div></div>`;
  // ---------------- parte do 🤖 AUTO
  function htmlAuto(btn) {
    const o = S();
    if (!direito()) return `<h4>Caça offline <small>com o jogo fechado</small></h4>
      <div class="au-off">${faixa('Caça offline', '')}<small>Feche o jogo e o personagem continua caçando aqui por até ${MAX_H} h por dia. A compra vale 30 dias. Quando voltar, você recebe os bichos, o XP, as coroas e os itens.</small>
      <div class="au-l">${PLANOS.map(pl => btn('off_comprar', pl.id, `🌙 ${pl.dias} dias · ${pl.diam} 💎`, false)).join('')}</div>
      <small>Você tem ${fmt((P.loja && P.loja.diam) || 0)} 💎.</small></div>`;
    const C = P.autoCfg || {}, tipos = (C.bichos || []).filter(t => MOBDEF[t]), r = tipos.length ? ritmo(tipos) : null;
    return `<h4>Caça offline <small>liberada por mais ${diasRestam()} dia(s) · hoje restam ${hms(restaHoje())}</small></h4>
      <div class="au-off">${faixa('Caça offline', o.ligado ? '✅ Ligada' : '')}${o.ligado ? `<div>✅ <b>Ligada.</b> Pode fechar o jogo: ele continua caçando por até ${hms(restaHoje())} (hoje). ${btn('off_desl', '', 'Desligar', false)}</div>`
        : `${btn('off_ligar', '', '🌙 Ficar offline caçando aqui', false)}<small>${r ? `Ritmo: uns <b>${fmt(3600 / r * EF)}</b> bichos por hora${S().ritmo[chave(tipos)] ? ' (medido na sua caça)' : ' (estimado; caçando uns minutos com o AUTO ele mede o seu ritmo de verdade)'}.` : 'Escolha os bichos em “Caçar agora”.'}</small>`}
      ${diasRestam() <= 3 ? `<div class="au-l">${PLANOS.map(pl => btn('off_comprar', pl.id, `Renovar +${pl.dias} dias · ${pl.diam} 💎`, false)).join('')}</div>` : ''}</div>`;
  }
  function acaoAuto(a, v) {
    if (a === 'off_comprar') { const pl = PLANOS.find(p => p.id === v); if (pl) comprar(pl); return true; }
    if (a === 'off_ligar') { ligar(); return true; }
    if (a === 'off_desl') { desligar('🌙 Caça offline desligada.'); return true; }
    return false;
  }

  return { htmlAuto, acaoAuto, ligar, desligar, comprar, recompensar, get ligado() { return ligado(); }, get direito() { return direito(); }, PLANOS, MAX_H };
})();
