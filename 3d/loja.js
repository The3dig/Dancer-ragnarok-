// =====================================================================
//  💎 Loja (pedido do Rone, 29/11): moeda paga, Passe Mensal e Skins.
//  - 💎 Diamantes: a moeda comprada com dinheiro (Google Play, no app Android).
//    Também aparecem alguns no Passe grátis, para todo mundo experimentar.
//  - 🎟️ Passe Mensal: 30 níveis por mês. A trilha GRÁTIS é de todos; a trilha
//    PREMIUM (paga) dá prêmios melhores, diamantes de volta e uma skin exclusiva
//    do mês no nível 30. Pontos do passe: caçar, tarefas do dia, chefes e entrar
//    no jogo todo dia. Vira no dia 1º de cada mês.
//  - 🎨 Skins: mudam a cor do personagem inteiro (todos veem), com brilho, aura e
//    rastro. Só aparência: nenhuma dá vantagem em combate.
//  Compra com dinheiro: Google Play Billing pela Digital Goods API, que só existe
//  quando o jogo roda como app Android da Play Store (TWA). No navegador e no
//  iPhone o botão explica isso. Os produtos têm que ser criados no Play Console
//  com os mesmos códigos de PRODUTOS abaixo.
// =====================================================================
'use strict';
const Loja = (() => {
  // ---------------- produtos da Play Store (códigos iguais aos do Play Console)
  const PRODUTOS = {
    diamantes_100: { n: '100 Diamantes', ic: '💎', d: 100, preco: 'R$ 4,90' },
    diamantes_500: { n: '500 Diamantes (+50 de bônus)', ic: '💎', d: 550, preco: 'R$ 19,90' },
    diamantes_1200: { n: '1.200 Diamantes (+200 de bônus)', ic: '💎', d: 1400, preco: 'R$ 39,90' },
    passe_premium: { n: 'Passe Premium do mês', ic: '🎟️', passe: true, preco: 'R$ 14,90' },
  };
  // 🎁 códigos de presente (fase de teste com os amigos, pedido do Rone): cada código vale uma vez por personagem.
  // AMIGOSFH = os Diamantes certinhos para comprar o Passe Premium do mês
  const PASSE_DIAM = 400;
  const CODIGOS = { AMIGOSFH: { diam: PASSE_DIAM, t: `${PASSE_DIAM} 💎 de presente: dá para ativar o Passe Premium` },
    // 🔨 devolução dos refinos perdidos pelo bug da sacola (03/12): todas as peças equipadas ficam +10 (as acima de +10 continuam). Só para quem perdeu.
    REFINO10: { refino: 10, nomes: ['lady ingrid', 'ludivicki'], t: 'todas as suas peças (equipadas, na mochila e no baú) agora estão no mínimo +10' },
    FHOFFLINE: { diam: 600, t: '600 💎 de presente: dá para liberar a 🌙 Caça offline (300 💎) e comprar skin' } };   // pedido do Rone: mais 600 para o offline e a skin (no lançamento tem wipe)
  const S = () => (P.loja = P.loja || { diam: 0, skins: {}, usa: null, codigos: {}, passe: { mes: '', pts: 0, prem: false, pegou: {}, dia: '' }, compras: [] });
  const mesAtual = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); };
  const fmt = n => Math.round(n).toLocaleString('pt-BR');
  const salvar = () => { try { save(); } catch (e) { } };

  // ---------------------------------------------------------------- 🎨 skins
  // h = giro da cor (radianos), s = saturação, b = brilho, c/m = cor por cima e quanto, n = negativo, anim = cores girando
  // brilho = contorno brilhante, aura/rastro = partículas [cor1, cor2], tipo do rastro
  const RAR = { 1: ['Comum', '#6ab0ff'], 2: ['Épica', '#c27aff'], 3: ['Lendária', '#ffb640'], 4: ['Do Passe', '#3dffd2'] };
  const PRECO = { 1: 150, 2: 400, 3: 900 };
  const SKINS = {
    carmesim: { n: 'Sombra Carmesim', ic: '🩸', r: 1, fx: { h: 0, s: 1.4, b: 0.9, c: 0xc01020, m: 0.45 }, brilho: 0xff2030 },
    jade: { n: 'Guardião de Jade', ic: '🟢', r: 1, fx: { h: 2.2, s: 1.2, b: 1.05 }, brilho: 0x40ff90 },
    celeste: { n: 'Celeste', ic: '🔷', r: 1, fx: { h: 3.6, s: 1.3, b: 1.1 }, brilho: 0x6ac8ff },
    lunar: { n: 'Cinza Lunar', ic: '🌙', r: 1, fx: { s: 0.1, b: 1.25 }, brilho: 0xe8eaff },
    brasa: { n: 'Brasa Viva', ic: '🔥', r: 2, fx: { h: -0.35, s: 1.5, b: 1.1, c: 0xff6a10, m: 0.4 }, brilho: 0xff8a20, aura: [0xff7a20, 0xffd060], rastro: [0xff5a10, 0xffb040], tipo: 'spark' },
    gelo: { n: 'Gelo Eterno', ic: '❄️', r: 2, fx: { h: 3.2, s: 0.55, b: 1.35, c: 0xbfefff, m: 0.4 }, brilho: 0x9af0ff, aura: [0xcff6ff, 0x7ad8ff], rastro: [0xffffff, 0x9ad8ff], tipo: 'smoke' },
    abismo: { n: 'Veneno do Abismo', ic: '☠️', r: 2, fx: { h: 4.6, s: 1.3, b: 0.85, c: 0x7a20d0, m: 0.45 }, brilho: 0xa040ff, aura: [0x8a30ff, 0x40ff80], rastro: [0x5a2a8a, 0x2a0a3a], tipo: 'smoke' },
    ouro: { n: 'Ouro Antigo', ic: '👑', r: 2, fx: { h: -0.15, s: 0.6, b: 1.25, c: 0xffc840, m: 0.55 }, brilho: 0xffd040, aura: [0xffd860, 0xfff0b0], rastro: [0xffe8a0, 0xffffff], tipo: 'spark' },
    fenix: { n: 'Fênix Renascida', ic: '🐦‍🔥', r: 3, fx: { h: -0.3, s: 1.6, b: 1.25, c: 0xff4a10, m: 0.5 }, brilho: 0xffa030, aura: [0xff5a10, 0xffe060], rastro: [0xff3a00, 0xffd040], tipo: 'spark', asas: 0xff7a20 },
    esqueleto: { n: 'Rei Esqueleto', ic: '💀', r: 3, fx: { s: 0.05, b: 1.5, c: 0xeee6cc, m: 0.6 }, brilho: 0x7dff6a, aura: [0x7dff6a, 0xd0ffc0], rastro: [0x5aff6a, 0x1a4a1a], tipo: 'smoke' },
    vazio: { n: 'Vazio Primordial', ic: '🌌', r: 3, fx: { n: 1, h: 2.6, s: 1.4, b: 0.75, c: 0x2a0a5a, m: 0.25 }, brilho: 0xc080ff, aura: [0x9a5aff, 0xffffff], rastro: [0x6a3aff, 0xffffff], tipo: 'spark' },
    ciclo: { n: 'Arco-íris do Ciclo', ic: '🌈', r: 3, fx: { s: 1.5, b: 1.15, anim: true }, brilho: 0xffffff, aura: [0xff6ad0, 0x6ad8ff], rastro: [0xffe06a, 0x6aff9a], tipo: 'spark' },
  };
  // a skin exclusiva do Passe Premium muda todo mês (gira pela lista abaixo)
  const PASSE_SKINS = [
    { id: 'passe_aurora', n: 'Aurora Boreal', ic: '🌠', fx: { h: 2.8, s: 1.4, b: 1.2, anim: true }, brilho: 0x6affd0, aura: [0x6affd0, 0xa06aff], rastro: [0x6affd0, 0xffffff], tipo: 'spark' },
    { id: 'passe_sangue', n: 'Lua de Sangue', ic: '🌑', fx: { h: 0.1, s: 1.6, b: 0.8, c: 0x8a0010, m: 0.55 }, brilho: 0xff1a2a, aura: [0xff1a2a, 0x3a0006], rastro: [0x8a0010, 0x000000], tipo: 'smoke' },
    { id: 'passe_tempestade', n: 'Tempestade', ic: '⚡', fx: { h: 3.9, s: 0.7, b: 1.3, c: 0xbfe4ff, m: 0.35 }, brilho: 0xbfe4ff, aura: [0xffffff, 0x6ab0ff], rastro: [0xbfe4ff, 0xffffff], tipo: 'spark' },
    { id: 'passe_ossario', n: 'Senhor do Ossário', ic: '🦴', fx: { s: 0.2, b: 1.35, c: 0xd0c4a0, m: 0.5 }, brilho: 0x7dff8a, aura: [0x7dff8a, 0x2a4a2a], rastro: [0xd0c4a0, 0x7dff8a], tipo: 'smoke' },
  ];
  for (const k of PASSE_SKINS) SKINS[k.id] = { ...k, r: 4, passe: true };
  const skinDoMes = () => { const d = new Date(); return PASSE_SKINS[(d.getFullYear() * 12 + d.getMonth()) % PASSE_SKINS.length]; };
  const temSkin = id => !!S().skins[id];
  // efeitos para o desenho (spritekit) — o meu e o dos outros jogadores (vai na presença)
  function fxDe(id) { const k = SKINS[id]; return k ? k.fx : null; }
  const brilhoDe = id => { const k = SKINS[id]; return k ? k.brilho : 0; };
  function pres() { const u = S().usa; return { sk: u && temSkin(u) ? u : null }; }
  // partículas em volta (aura nos pés, rastro ao andar e as asas da Fênix): eu e quem está perto
  let acc = 0, racc = 0;
  function particulas(dono, id, x, y, z, andando, dt) {
    const k = SKINS[id]; if (!k || typeof VFX === 'undefined') return;
    dono._skA = (dono._skA || 0) + dt; dono._skR = (dono._skR || 0) + dt;
    if (k.aura && dono._skA > (TOUCH ? 0.1 : 0.06)) { dono._skA = 0; const a = rand(0, TAU), r = rand(0.45, 0.85);
      VFX.particle(new THREE.Vector3(x + Math.cos(a) * r, y + 0.1, z + Math.sin(a) * r), k.aura[irand(0, 1)], { size: rand(0.16, 0.28), v: new THREE.Vector3(0, rand(0.9, 1.8), 0), drag: 0.5, life: rand(0.6, 1.0), op: 0.85 }); }
    if (k.rastro && andando && dono._skR > (TOUCH ? 0.08 : 0.045)) { dono._skR = 0;
      VFX.particle(new THREE.Vector3(x + rand(-0.2, 0.2), y + 0.15, z + rand(-0.2, 0.2)), k.rastro[irand(0, 1)], { map: k.tipo === 'smoke' ? VFX.T.smoke : VFX.T.spark, size: k.tipo === 'smoke' ? 0.55 : 0.24, speed: 0.4, life: rand(0.5, 0.9), grow: k.tipo === 'smoke' ? 1 : 0, spin: true, op: 0.8 }); }
    if (k.asas && Math.random() < dt * 22) { const sd = Math.random() < 0.5 ? -1 : 1, t2 = Math.random();
      VFX.particle(new THREE.Vector3(x + sd * (0.35 + t2 * 1.1), y + 1.5 + Math.sin(t2 * 3) * 0.5 - t2 * 0.3, z), k.asas, { size: rand(0.18, 0.32), v: new THREE.Vector3(sd * 0.3, 0.4, 0), drag: 0.6, life: 0.6, op: 0.75 }); }
  }
  function update(dt) {
    if (typeof running === 'undefined' || !running) return;
    passeDia();
    const u = S().usa; if (u && temSkin(u) && !P.dead) particulas(P, u, P.x, P.y, P.z, P.moving, dt);
    if (typeof Net !== 'undefined' && Net.peers) for (const r of Net.peers()) { const id = r.s && r.s.sk; if (!id || !SKINS[id] || Math.hypot(r.x - P.x, r.z - P.z) > 35) continue; particulas(r, id, r.x, r.s.y || P.y, r.z, r.s.st === 'm' || r.s.st === 'r', dt); }
  }

  // ---------------------------------------------------------------- 🎟️ Passe Mensal
  // pedido do Rone e do Ludi (o passe de 30 níveis acabou em 3 dias): 120 níveis e no máximo 5 níveis por dia (como no Rag).
  // Jogando todo dia termina em ~24 dias, sem passar do mês.
  const NIV = 120, PTS_NIV = 600, MAX_DIA = 5 * PTS_NIV;
  // prêmios: [grátis, premium] de cada nível
  function premio(n, prem) {
    if (!prem) {
      if (n === NIV) return { diam: 60, cr: 200000, ic: '💎', t: '60 💎 + 200 mil coroas' };
      if (n % 40 === 0) return { diam: 30, ic: '💎', t: '30 💎 Diamantes' };
      if (n % 10 === 0) return { it: { frag_carta: 3 }, ic: '🧩', t: '3 fragmentos de carta' };
      if (n % 6 === 0) return { it: { red_g: 5, blue_m: 5 }, ic: '🧪', t: '5 poções grandes de vida e 5 de SP' };
      return { cr: 6000 + n * 400, ic: '💰', t: `${fmt(6000 + n * 400)} coroas` };
    }
    if (n === NIV) { const sk = skinDoMes(); return { skin: sk.id, diam: 200, ic: sk.ic, t: `Skin exclusiva ${sk.n} + 200 💎` }; }
    if (n % 20 === 0) return { diam: 60, ic: '💎', t: '60 💎 Diamantes' };
    if (n % 12 === 0) return { it: { fragmento_dourado: 2 }, ic: '✴️', t: '2 Fragmentos Dourados' };
    if (n % 8 === 0) return { it: { tri_vermelho: 10, tri_verde: 20, tri_amarelo: 40 }, ic: '🔺', t: '40 amarelos, 20 verdes e 10 vermelhos' };
    if (n % 4 === 0) return { it: { frag_carta: 4 }, ic: '🧩', t: '4 fragmentos de carta' };
    return { cr: 18000 + n * 1000, ic: '💰', t: `${fmt(18000 + n * 1000)} coroas` };
  }
  function passe() { const s = S(); if (s.passe.mes !== mesAtual()) s.passe = { mes: mesAtual(), pts: 0, prem: false, pegou: {}, dia: s.passe.dia || '' }; return s.passe; }
  const nivel = () => Math.min(NIV, Math.floor(passe().pts / PTS_NIV));
  function pontos(n, motivo) {
    const p = passe(), antes = nivel(), hoje = new Date().toDateString();
    if (!p.hoje || p.hoje.d !== hoje) p.hoje = { d: hoje, pts: 0 };
    const ganho = Math.max(0, Math.min(n * (p.prem ? 1.25 : 1), MAX_DIA - p.hoje.pts));   // limite do dia
    if (!ganho) { if (!p.avisoLim || p.avisoLim !== hoje) { p.avisoLim = hoje; log('🎟️ Você já subiu <b>5 níveis do Passe hoje</b> (o máximo do dia). Amanhã tem mais!', 'sys'); } return; }
    p.hoje.pts += ganho; p.pts += ganho; const depois = nivel();
    if (depois > antes) { banner(`🎟️ PASSE NÍVEL ${depois}`); Audio8.sfx('level'); log(`🎟️ <b>Passe Mensal: nível ${depois}!</b> Pegue o prêmio no 💎 Loja → 🎟️ Passe.${motivo ? ` <small>(${motivo})</small>` : ''}`, 'gold'); marcar(); }
  }
  // entrar no jogo todo dia dá pontos
  let diaT = 0;
  function passeDia() { if ((diaT -= 1 / 60) > 0) return; diaT = 30; const p = passe(), hoje = new Date().toDateString(); if (p.dia !== hoje) { p.dia = hoje; pontos(250, 'entrou no jogo hoje'); salvar(); } }
  function onKill(m) { if (!m || !m.d) return; pontos(m.d.boss ? 60 : m.d.mini ? 25 : m.d.alfa ? 10 : 2); }
  function pegar(n, prem) {
    const p = passe(), k = (prem ? 'p' : 'g') + n; if (p.pegou[k] || nivel() < n || (prem && !p.prem)) return false;
    const r = premio(n, prem); p.pegou[k] = 1;
    if (r.cr) P.zeny += r.cr; if (r.diam) S().diam += r.diam;
    if (r.it) for (const [id, q] of Object.entries(r.it)) if (ITEMS[id]) P.inv[id] = (P.inv[id] || 0) + q;
    if (r.skin) S().skins[r.skin] = 1;
    Audio8.sfx('buff'); log(`🎟️ Prêmio do nível ${n}${prem ? ' (Premium)' : ''}: <b>${r.t}</b>.`, 'gold'); salvar(); marcar(); return true;
  }
  const temPremio = () => { const p = passe(), n = nivel(); for (let i = 1; i <= n; i++) { if (!p.pegou['g' + i]) return true; if (p.prem && !p.pegou['p' + i]) return true; } return false; };

  // ---------------------------------------------------------------- 🛒 compra com dinheiro (Google Play)
  let servico = null;
  async function play() {
    if (servico) return servico;
    if (!('getDigitalGoodsService' in window)) return null;
    try { servico = await window.getDigitalGoodsService('https://play.google.com/billing'); } catch (e) { servico = null; }
    return servico;
  }
  async function comprar(sku) {
    const Pr = PRODUTOS[sku], sv = await play();
    if (!sv) {
      dialog('🛒 Compra pela Play Store', `As compras com dinheiro (<b>${Pr.n}</b> · ${Pr.preco}) são feitas pela <b>Google Play</b>, no <b>app Android</b> do Reino Quebrado, instalado pela Play Store.<br><br>Aqui (navegador${/iPhone|iPad/.test(navigator.userAgent) ? ' do iPhone' : ''}) a compra não está disponível.<br><br><small>Os Diamantes e as skins ficam na sua conta: comprando no Android, aparecem aqui também.</small>`, [{ label: '← Voltar', fn: () => { abrir(); return true; } }]);
      return;
    }
    try {
      const det = await sv.getDetails([sku]); if (!det || !det.length) { log('🛒 Esse produto ainda não foi criado na Play Store.', 'bad'); return; }
      const req = new PaymentRequest([{ supportedMethods: 'https://play.google.com/billing', data: { sku } }], { total: { label: Pr.n, amount: { currency: det[0].price.currency, value: det[0].price.value } } });
      const resp = await req.show(); const token = resp.details && resp.details.purchaseToken;
      await resp.complete('success');
      // registra a compra no servidor (para conferir com o Google) e entrega
      try { if (typeof Nuvem !== 'undefined' && Nuvem.api) await Nuvem.api('POST', '/conta/compra', { sku, token }); } catch (e) { }
      entregar(sku, token);
      if (!Pr.passe && sv.consume) try { await sv.consume(token); } catch (e) { }   // diamantes: pode comprar de novo
    } catch (e) { if (e && e.name !== 'AbortError') log('🛒 A compra não foi concluída: ' + (e.message || e), 'bad'); }
  }
  // ---------------- 🖼️ tela de "Compra concluída" (arte feita no GPT pelo Rone, sem texto; o jogo escreve por cima)
  // Faixa de cima: título · meio: os cristais · faixa de baixo: o valor. Toque em qualquer lugar fecha.
  function celebrar(titulo, valor, unid, sub, arte) {   // arte: 'passe' usa a arte do Passe (bilhete dourado) no lugar da moldura dos cristais
    let o = document.getElementById('celebra'); if (o) o.remove();
    o = document.createElement('div'); o.id = 'celebra'; if (arte) o.className = 'cb-' + arte;
    const fx = Array.from({ length: 26 }, (_, i) => `<i style="left:${(28 + Math.random() * 44).toFixed(1)}%;top:${(30 + Math.random() * 40).toFixed(1)}%;animation-delay:${(Math.random() * 2.4).toFixed(2)}s;--d:${(1.6 + Math.random() * 1.6).toFixed(2)}s"></i>`).join('');
    o.innerHTML = `<div class="cb-q" style="background-image:url('${window.GAME_BASE || ''}arte/${arte || 'compra'}.webp')">
      <div class="cb-top">${titulo}</div><div class="cb-luz"></div><div class="cb-fx">${fx}</div>
      <div class="cb-bot"><div><b>${valor}</b>${unid ? ` <span>${unid}</span>` : ''}</div>${sub ? `<small>${sub}</small>` : ''}</div></div>
      <div class="cb-toque">toque para continuar</div>`;
    const fechar = () => { o.classList.add('sai'); setTimeout(() => o.remove(), 350); };
    o.addEventListener('pointerdown', e => { e.preventDefault(); if (Date.now() - t0 > 600) fechar(); });
    const t0 = Date.now(); document.body.appendChild(o); Audio8.sfx('level');
  }
  function entregar(sku, token) {
    const s = S(), Pr = PRODUTOS[sku]; if (token && s.compras.includes(token)) return; if (token) s.compras.push(token);
    if (Pr.d) { s.diam += Pr.d; celebrar('Compra concluída', `+${fmt(Pr.d)}`, '💎 Diamantes', 'Obrigado por jogar!'); }
    if (Pr.passe) { passe().prem = true; celebrar('Passe Premium ativo', '👑 Premium', '', 'Prêmios dourados liberados neste mês · +25% de pontos', 'passe'); log('🎟️ <b>Passe Premium ativo neste mês!</b> Os prêmios dourados estão liberados e você ganha 25% mais pontos.', 'gold'); }
    Audio8.sfx('level'); salvar(); marcar();
  }
  // ao abrir o app: compras que ficaram pendentes (fechou no meio, sem internet)
  async function pendentes() { const sv = await play(); if (!sv || !sv.listPurchases) return; try { for (const p of await sv.listPurchases()) if (PRODUTOS[p.itemId] && !S().compras.includes(p.purchaseToken)) { entregar(p.itemId, p.purchaseToken); if (!PRODUTOS[p.itemId].passe && sv.consume) sv.consume(p.purchaseToken).catch(() => { }); } } catch (e) { } }

  // ---------------------------------------------------------------- telas
  const cab = () => `<div class="lj-topo"><span>💎 <b>${fmt(S().diam)}</b> Diamantes</span><span>🎟️ Passe nível <b>${nivel()}</b>/${NIV}${passe().prem ? ' · <b style="color:#ffd040">Premium</b>' : ''}</span></div>`;
  function abrir() {
    dialog('💎 Loja do Reino', `${cab()}Tudo aqui é <b>só aparência</b> ou prêmio do passe: ninguém compra força.`, [
      { label: `🎟️ Passe Mensal${temPremio() ? ' · ❗ prêmio para pegar' : ''}`, fn: () => { telaPasse(); return true; } },
      { label: '🎨 Skins', fn: () => { telaSkins(); return true; } },
      { label: `🌙 Caça offline${typeof Offline !== 'undefined' && Offline.direito ? ' · ✅ liberada' : ' · 300 💎'}`, fn: () => { telaOffline(); return true; } },
      { label: '💎 Comprar Diamantes', fn: () => { telaDiam(); return true; } },
      { label: '🎁 Usar um código de presente', fn: () => { codigo(); return true; } },
      { label: 'Fechar' }]);
  }
  // 🌙 Caça offline também na Loja (pedido do Rone: "onde eu compro o offline?" — antes só dava pelo 🤖 AUTO)
  function telaOffline() {
    if (typeof Offline === 'undefined') return;
    const ok = Offline.direito, pl = Offline.PLANOS[0], s = S();
    dialog('🌙 Caça offline', `<div class="lj-faixa off" style="background-image:url('${window.GAME_BASE || ''}arte/offline_faixa.webp')"><div><b>Caça offline</b><span>${ok ? '✅ Liberada' : `${pl.dias} dias · ${pl.diam} 💎`}</span></div></div>${cab()}
      Feche o jogo e o seu personagem continua caçando por até <b>${Offline.MAX_H} horas por dia</b>. Quando voltar, você recebe os bichos, o XP, as coroas e os itens.<br><br>
      <b>Como usar:</b> vá até um mapa de caça, abra o <b>🤖 AUTO</b>, escolha os bichos e toque em <b>🌙 Ficar offline caçando aqui</b> (item 5).`, [
      ...(ok ? [] : [{ label: s.diam >= pl.diam ? `🌙 Liberar por ${pl.dias} dias — ${pl.diam} 💎` : `🌙 ${pl.diam} 💎 (faltam ${pl.diam - s.diam})`, fn: () => { if (s.diam < pl.diam) { telaDiam(); return true; } Offline.comprar(pl); return false; } }]),
      { label: '🤖 Abrir o AUTO', fn: () => { if (typeof AutoCaca !== 'undefined') setTimeout(() => AutoCaca.abrir(), 50); } },
      { label: '← Voltar', fn: () => { abrir(); return true; } }]);
  }
  function telaDiam() {
    // 🖼️ cartões com a arte do Rone (baú de diamantes; o de 100 e o de 500 são recortes dos diamantes da frente do baú)
    const base = window.GAME_BASE || '', bonus = { diamantes_500: 50, diamantes_1200: 200 };
    const cards = Object.entries(PRODUTOS).filter(([, p]) => p.d).map(([sku, p], i) => `<button class="lj-pac${i === 2 ? ' top' : ''}" data-sku="${sku}">
      ${bonus[sku] ? `<em>+${bonus[sku]} de bônus</em>` : ''}<img src="${base}arte/${sku.replace('diamantes_', 'diam_')}.webp" alt="">
      <b>${fmt(p.d - (bonus[sku] || 0))}</b><span>💎 Diamantes</span><i>${p.preco}</i></button>`).join('');
    dialog('💎 Diamantes', `${cab()}<div class="lj-pacs">${cards}</div><small>Diamantes compram <b>skins</b>, o <b>Passe Premium</b> e a <b>🌙 Caça offline</b>. São vendidos pela <b>Google Play</b>.</small>`, [
      { label: '← Voltar', fn: () => { abrir(); return true; } }]);
    setTimeout(() => document.querySelectorAll('.lj-pac').forEach(b => b.onclick = () => { Audio8.sfx('click'); comprar(b.dataset.sku); }), 0);
  }
  function telaPasse() {
    const p = passe(), n = nivel(), sk = skinDoMes(), fim = new Date(new Date().getFullYear(), new Date().getMonth() + 1, 1), dias = Math.ceil((fim - Date.now()) / 864e5);
    const hj = p.hoje && p.hoje.d === new Date().toDateString() ? p.hoje.pts : 0, prox = n < NIV ? `${fmt(p.pts - n * PTS_NIV)} / ${fmt(PTS_NIV)} pontos para o nível ${n + 1} · hoje: ${Math.floor(hj / PTS_NIV)}/5 níveis` : 'nível máximo!';
    let html = `<div class="lj-faixa" style="background-image:url('${window.GAME_BASE || ''}arte/passe_faixa.webp')"><div><b>Passe Mensal</b><span>Nível <b>${n}</b>/${NIV}</span><em class="${p.prem ? 'pr' : ''}">${p.prem ? '👑 Premium ativo' : 'Grátis'}</em></div></div>${cab()}<div class="lj-barra"><i style="width:${n < NIV ? (p.pts - n * PTS_NIV) / PTS_NIV * 100 : 100}%"></i></div><small>${prox} · acaba em <b>${dias} dia${dias > 1 ? 's' : ''}</b></small><br><small>Pontos: caçar (2 por bicho, 10 alfa, 25 mini, 60 chefe) · 250 por entrar no jogo no dia · Premium ganha 25% a mais.</small>
      <div class="lj-passe">${Array.from({ length: NIV }, (_, i) => i + 1).map(i => { const g = premio(i, false), pr = premio(i, true), ok = n >= i;
        const cel = (r, k, prem) => `<div class="lj-c${prem ? ' pr' : ''}${p.pegou[k] ? ' pego' : ok && (!prem || p.prem) ? ' pode' : ''}${prem && !p.prem ? ' tranca' : ''}" data-pg="${k}" title="${r.t}">${r.ic}${p.pegou[k] ? '<em>✔</em>' : prem && !p.prem ? '<em>🔒</em>' : ''}</div>`;
        return `<div class="lj-col${ok ? ' ok' : ''}"><b>${i}</b>${cel(g, 'g' + i, false)}${cel(pr, 'p' + i, true)}</div>`; }).join('')}</div>
      <small>Linha de cima: <b>grátis</b> · linha dourada: <b>Premium</b> (no nível 30, a skin exclusiva <b>${sk.ic} ${sk.n}</b> + 200 💎). Toque num prêmio liberado para pegar.</small>`;
    dialog('🎟️ Passe Mensal', html, [
      { label: '🎁 Pegar todos os prêmios liberados', fn: () => { let q = 0; for (let i = 1; i <= n; i++) { if (pegar(i, false)) q++; if (p.prem && pegar(i, true)) q++; } if (!q) log('🎟️ Nenhum prêmio novo para pegar.', 'sys'); telaPasse(); return true; } },
      ...(p.prem ? [] : [{ label: S().diam >= PASSE_DIAM ? `⭐ Ativar o Passe Premium com ${PASSE_DIAM} 💎` : `⭐ Ativar o Passe Premium: ${PASSE_DIAM} 💎 (faltam ${PASSE_DIAM - S().diam})`, fn: () => {
        const s2 = S(); if (s2.diam < PASSE_DIAM) { telaDiam(); return true; } s2.diam -= PASSE_DIAM; entregar('passe_premium'); telaPasse(); return true; } },
        { label: `⭐ Ativar pela Google Play — ${PRODUTOS.passe_premium.preco}`, fn: () => { comprar('passe_premium'); return true; } }]),
      { label: '← Voltar', fn: () => { abrir(); return true; } }]);
    const box = document.querySelector('#dialog .lj-passe'); if (box) { box.addEventListener('click', e => { const c = e.target.closest('[data-pg]'); if (!c) return; const k = c.dataset.pg; if (pegar(+k.slice(1), k[0] === 'p')) telaPasse(); }); const at = box.querySelectorAll('.lj-col.ok'); if (at.length) box.scrollLeft = Math.max(0, at[at.length - 1].offsetLeft - 120); }
  }
  function telaSkins() {
    const s = S();
    dialog('🎨 Skins', `${cab()}A skin muda a cor do seu personagem inteiro e todos veem. As épicas e lendárias têm aura e rastro.${s.usa ? `<br>Vestindo: <b>${SKINS[s.usa].ic} ${SKINS[s.usa].n}</b>` : ''}`, [
      ...Object.entries(SKINS).filter(([id, k]) => !k.passe || temSkin(id) || k === skinDoMes()).map(([id, k]) => { const tem = temSkin(id), veste = s.usa === id;
        return { label: `${k.ic} ${k.n} · ${RAR[k.r][0]}${tem ? (veste ? ' — VESTIDA' : ' — sua') : k.passe ? ' — Passe Premium nível 30' : ` — ${PRECO[k.r]} 💎`}`, fn: () => { verSkin(id); return true; } }; }),
      ...(s.usa ? [{ label: '👤 Tirar a skin (visual normal)', fn: () => { s.usa = null; salvar(); telaSkins(); return true; } }] : []),
      { label: '← Voltar', fn: () => { abrir(); return true; } }]);
  }
  // provar: veste por 20 segundos para ver como fica
  let provaT = null;
  function verSkin(id) {
    const s = S(), k = SKINS[id], tem = temSkin(id), preco = PRECO[k.r];
    dialog(`${k.ic} ${k.n}`, `<b style="color:${RAR[k.r][1]}">${RAR[k.r][0]}</b><br><br>${k.aura ? '✨ Aura em volta dos pés<br>' : ''}${k.rastro ? '👣 Rastro ao andar<br>' : ''}${k.asas ? '🔥 Asas de fogo<br>' : ''}${k.fx.anim ? '🌈 Cores que mudam o tempo todo<br>' : ''}🌟 Contorno brilhante<br><br>${tem ? '✅ Você tem esta skin.' : k.passe ? `Só no <b>Passe Premium</b> deste mês, no nível 30.` : `Preço: <b>${preco} 💎</b> (você tem ${fmt(s.diam)})`}`, [
      ...(tem ? [{ label: s.usa === id ? '👤 Tirar' : '👕 Vestir', fn: () => { s.usa = s.usa === id ? null : id; Audio8.sfx('buff'); salvar(); telaSkins(); return true; } }]
        : [{ label: '👀 Provar por 20 segundos', fn: () => { clearTimeout(provaT); const ant = s.usa; s.usa = id; s.skins[id] = s.skins[id] || 'prova'; closeDialog(); log(`👀 Provando <b>${k.n}</b> por 20 segundos.`, 'sys'); provaT = setTimeout(() => { if (s.skins[id] === 'prova') delete s.skins[id]; if (s.usa === id) s.usa = ant; log('👀 A prova acabou.', 'sys'); }, 20000); } },
          ...(!k.passe ? [{ label: s.diam >= preco ? `💎 Comprar por ${preco} Diamantes` : `💎 Faltam ${preco - s.diam} Diamantes`, fn: () => { if (s.diam < preco) { telaDiam(); return true; } s.diam -= preco; s.skins[id] = 1; s.usa = id; Audio8.sfx('level'); banner(`🎨 ${k.n.toUpperCase()}`); log(`🎨 Você comprou a skin <b>${k.ic} ${k.n}</b> e já está vestindo!`, 'gold'); salvar(); telaSkins(); return true; } }] : [])]),
      { label: '← Voltar', fn: () => { telaSkins(); return true; } }]);
  }
  function codigo() {
    const txt = prompt('🎁 Digite o código de presente:'); if (!txt) { abrir(); return; }
    const c = txt.trim().toUpperCase().replace(/\s+/g, ''), C = CODIGOS[c], s = S(); s.codigos = s.codigos || {};
    if (!C) { log('🎁 Esse código não existe.', 'bad'); Audio8.sfx('miss'); abrir(); return; }
    if (s.codigos[c]) { log('🎁 Você já usou esse código neste personagem.', 'bad'); Audio8.sfx('miss'); abrir(); return; }
    if (C.nomes && !C.nomes.includes(String(P.name || '').trim().toLowerCase())) { log('🎁 Esse código não é para este personagem.', 'bad'); Audio8.sfx('miss'); abrir(); return; }
    if (C.refino) { const bau = (P.casa && P.casa.bau) || {}, eq = [...new Set([...Object.values(P.equip || {}), ...Object.keys(P.inv || {}).filter(id => P.inv[id] > 0), ...Object.keys(bau).filter(id => bau[id] > 0)])].filter(id => id && ITEMS[id] && ITEMS[id].kind === 'equip');   /* equipadas, mochila e baú */ if (!eq.length) { log('🔨 Você não tem peças para refinar.', 'bad'); Audio8.sfx('miss'); abrir(); return; }
      P.refine = P.refine || {}; for (const id of eq) P.refine[id] = Math.max(P.refine[id] || 0, C.refino);
      s.codigos[c] = Date.now(); salvar(); celebrar('Refinos devolvidos', `+${C.refino}`, '🔨 em tudo', `${eq.length} peças · desculpa pelo bug!`); log(`🔨 <b>Código aceito!</b> ${C.t}.`, 'gold'); if (typeof buildHotbar === 'function') buildHotbar(); abrir(); return; }
    s.codigos[c] = Date.now(); if (C.diam) s.diam += C.diam; salvar(); celebrar('Presente recebido', `+${fmt(C.diam)}`, '💎 Diamantes', `Código ${c} · Obrigado por jogar!`);
    log(`🎁 <b>Código aceito!</b> ${C.t}.`, 'gold'); abrir();
  }
  function marcar() { const b = document.getElementById('btn-loja'); if (b) b.classList.toggle('badge', temPremio()); }
  function init() {
    const m = document.getElementById('menu'); if (m && !document.getElementById('btn-loja')) { const b = document.createElement('button'); b.id = 'btn-loja'; b.title = 'Loja: Passe e Skins'; b.textContent = '💎'; b.onclick = e => { e.stopPropagation(); Audio8.sfx('click'); if (typeof fecharJanelas === 'function') fecharJanelas('dialog'); abrir(); }; m.insertBefore(b, document.getElementById('btn-mais') || null); }
    passe(); marcar(); pendentes();
  }
  const espera = setInterval(() => { if (typeof running !== 'undefined' && running && typeof P !== 'undefined' && P.name) { clearInterval(espera); init(); } }, 1000);
  // skin do meu personagem / de outro jogador para o desenho
  const meu = () => { const u = S().usa; return u && temSkin(u) ? u : null; };
  return { abrir, celebrar, update, onKill, pontos, pres, fxDe, brilhoDe, meu, SKINS, PRODUTOS, entregar, darDiam(n) { S().diam += n; }, get diam() { return S().diam; } };
})();
