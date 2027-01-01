// =====================================================================
//  🏰 Guerra de Guildas (ideia do Rone): todo DOMINGO, das 18h às 19h, a Fortaleza das Bandeiras abre. No meio dela está o Coração da
//  Fortaleza, um só para todos. As guildas lutam entre si (PvP livre, menos com a própria guilda), e a que MAIS bater no Coração até ele cair
//  domina a Fortaleza até a próxima guerra: +10% de XP e de drop para todos os membros. O Comandante Varek fica em Solmira.
//
//  Refeita em 01/01/2027 (o Rone, dos eventos da guilda: "Isso é uma coisa que não atacamos"). Medido antes: um nível 200 sozinho derrubava o Coração
//  em 12 segundos, a guerra de uma hora era de quem batesse primeiro, e quem perdia não levava nada. Agora:
//  - A vida é contada em segundos de luta (forca.js): o nível 30 e o 300 empurram parecido, e quanto mais gente dentro, mais o Coração aguenta. Dá uns
//    15 minutos de guerra. Depois de 20 minutos (ou nos últimos 15 da hora) ele racha, e cada golpe passa a valer mais, para a guerra sempre ter fim.
//  - Derrubar alguém de outra guilda vale 20 segundos de Coração. Quem cai volta na beira da Fortaleza em 8 segundos, sem perder nada.
//  - Quem bate ganha prêmio no caminho (5) e no fim (a vencedora leva mais).
//  O servidor não mudou: é um monstro aberto a todos, dg:forte:*G<semana>:<minuto em que nasceu>:chefe.
// =====================================================================
'use strict';
const Guerra = (() => {
  const F = FORTE, R = F.r, DIA = 0, INI = 18, FIM = 19;
  const SAIDA = { x: VIL.x + 8, z: VIL.z - 13.5 };
  const semana = () => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - d.getDay()); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };   // o domingo da semana
  const aberta = () => { const d = new Date(); return d.getDay() === DIA && d.getHours() >= INI && d.getHours() < FIM; };
  /* para a Agenda (agenda.js): as guerras entre dois instantes */
  function ocasioes(a, b) { const L = []; for (const d = new Date(a); d.setHours(0, 0, 0, 0), +d < b; d.setDate(d.getDate() + 1)) { const t = new Date(d), f = new Date(d); t.setHours(INI); f.setHours(FIM); if (d.getDay() === DIA && +t < b && +f > a) L.push({ t0: +t, t1: +f }); } return L; }
  const forcada = () => /guerra/i.test(location.hash);                  // para testar: #guerra no link
  const ativa = () => aberta() || forcada();
  let dona = null, donaT = -99, coracao = null, avisou = '';
  const IMG = 'ic_coracao_forte';
  const esc = t => String(t || '').replace(/[<>&"]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[c]));

  // ---------------- quem domina a Fortaleza (servidor)
  async function buscarDona() { if (typeof Nuvem === 'undefined' || !Nuvem.logado) return; try { dona = await Nuvem.api('GET', '/conta/guerra'); atrasado(); } catch (e) { } }
  const minhaGid = () => typeof Guilda !== 'undefined' && Guilda.minha() ? Guilda.minha() : null;
  const souDona = () => !!(dona && dona.gid && minhaGid() && String(dona.gid) === String(minhaGid()));
  function bonus(k) { return souDona() && (k === 'xp' || k === 'drop') ? 0.1 : 0; }
  const decidida = () => !forcada() && !!dona && dona.semana === semana();
  const dentro = () => inTower(P.z) && zoneOf(P.x, P.z) === 'forte';

  // ---------------- a fortaleza: muralha, quatro torres, panos das guildas e barricadas (montada na primeira visita)
  const g = new THREE.Group(); g.position.set(F.x, 0, F.z); g.visible = false; scene.add(g);
  const BAR = []; for (let k = 0; k < 6; k++) { const a = k / 6 * TAU + .3; BAR.push([Math.sin(a) * 11, Math.cos(a) * 11, a]); addOb(F.x + Math.sin(a) * 11, F.z + Math.cos(a) * 11, 1.25); }
  let portao = null, luz = null, aneis = null, montada = false; const SAIDA_IN = { x: F.x, z: F.z + R - 1.2 }; let armada = false, dentroAntes = false;
  function piso() {   /* lajes em volta do centro, com a estrela da Fortaleza no meio */
    const c = document.createElement('canvas'), N = 1536, m = N / 2, U = m / (R + 1.2); c.width = c.height = N; const q = c.getContext('2d'); let sem = 7; const rd = () => (sem = (sem * 16807) % 2147483647) / 2147483647;   /* U: pontos por metro */
    q.fillStyle = '#3a3740'; q.fillRect(0, 0, N, N); q.translate(m, m);
    for (let r = 5.2 * U, k = 0; r < m; k++) { const e = (1.05 + (k % 3) * .16) * U, n = Math.round((r + e / 2) * TAU / (1.75 * U)), a0 = rd() * TAU; for (let i = 0; i < n; i++) { const a = a0 + i / n * TAU, b = a0 + (i + 1) / n * TAU, l = 104 + rd() * 26 + (k % 2) * 5, f = 1.3 / (r + e); q.fillStyle = `rgb(${l + 6 | 0},${l | 0},${l + 3 | 0})`; q.beginPath(); q.arc(0, 0, r + e - 1, a + f, b - f); q.arc(0, 0, r + 1, b - f, a + f, true); q.fill(); if (rd() < .18) { q.fillStyle = 'rgba(24,20,30,.16)'; q.fill(); } } r += e; }
    q.fillStyle = '#4a3440'; q.beginPath(); q.arc(0, 0, 5.0 * U, 0, TAU); q.fill(); q.strokeStyle = '#a8864a'; for (const [r, w] of [[5.0, .16], [4.55, .06]]) { q.lineWidth = w * U; q.beginPath(); q.arc(0, 0, r * U, 0, TAU); q.stroke(); }
    for (const [r1, r2, cor] of [[4.3, 1.7, '#8a6a3a'], [4.0, 1.5, '#7a2c38'], [2.3, .95, '#a8864a'], [2.0, .8, '#33293c']]) { q.fillStyle = cor; q.beginPath(); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, r = (i % 2 ? r2 : i % 4 ? r1 * .8 : r1) * U; q.lineTo(Math.sin(a) * r, Math.cos(a) * r); } q.fill(); }
    const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 8; return new THREE.MeshLambertMaterial({ map: t });
  }
  function monta() {
    if (montada) return; montada = true; const K = Casas3D, M = K.mat, cx = new THREE.BoxGeometry(1, 1, 1), co = new THREE.ConeGeometry(1, 1, 7), cl = new THREE.CylinderGeometry(1, 1, 1, 7), poe = (p, x, y, z, ry, e = 1) => { p.position.set(x, y, z); p.rotation.y = ry; p.scale.setScalar(e); g.add(p); return p; };
    const chao = new THREE.Mesh(new THREE.CircleGeometry(R + 1.2, 56).rotateX(-Math.PI / 2), piso()); chao.receiveShadow = true; g.add(chao);
    const N = 16, L = TAU * (R + 1.5) / N * 1.04; for (let k = 0; k < N; k++) { const a = (k + .5) / N * TAU; poe(K.peca('forteMuro' + k % 3, o => K.trecho(o, L, 5.4, 60 + k % 3)), Math.sin(a) * (R + 1.5), 0, Math.cos(a) * (R + 1.5), a); }
    for (let k = 0; k < 4; k++) { const a = (k + .5) / 4 * TAU; poe(K.peca('forteTorre' + k % 2, o => K.torreRedonda(o, 2.5, 8.6, { telha: k % 2 ? M.TERRACOTA : M.ARDOSIA, band: M.ESTAND[k % 2] })), Math.sin(a) * (R + 2.6), 0, Math.cos(a) * (R + 2.6), a); }
    [0xa8242c, 0x27508a, 0xc89a34, 0x2f7a4a, 0x6a3a94, 0xa8242c, 0x27508a, 0xc89a34, 0x2f7a4a, 0x6a3a94].forEach((c, k) => { const a = (k + 1) / 11 * TAU; poe(Moveis3D.peca('tapecaria', c, k % 2), Math.sin(a) * (R + .55), 4.7, Math.cos(a) * (R + .55), a + Math.PI, 1.1); });
    const bar = K.peca('forteBarra', o => { for (const [x, y, w, h, r] of [[-.72, .34, .92, .66, .06], [.28, .36, 1.02, .7, -.05], [1.06, .28, .5, .54, .2], [-.3, .92, .98, .46, -.08], [.58, .9, .72, .4, .1]]) { o.p(cx, M.CANTO, x, y, 0, w, h, .82 - y * .18, 0, r); } for (let k = 0; k < 5; k++) { const x = (k - 2) * .52, h = 1.5 + (k % 2) * .25; for (const s of [1, -1]) { o.p(cl, M.PAU, x, .66 + k % 2 * .06, s * .62, .05, h, .05, s * .72, 0, 0); o.p(co, M.FERRO, x, .66 + Math.cos(.72) * h * .56 + k % 2 * .06, s * (.62 + Math.sin(.72) * h * .56), .07, .26, .07, s * .72, 0, 0); } } o.p(cx, M.PAU, 0, .5, .5, 2.9, .11, .11); o.p(cx, M.PAU, 0, .5, -.5, 2.9, .11, .11); });
    BAR.forEach(([x, z, a], k) => poe(k ? bar.clone() : bar, x, 0, z, a));
    const ouro = new THREE.MeshPhongMaterial({ color: 0xd9a63a, emissive: 0x2a1800, shininess: 90 }); aneis = new THREE.Group(); aneis.position.y = 2.6; for (const [r, e] of [[2.7, .07], [2.35, .05]]) { const o = new THREE.Mesh(new THREE.TorusGeometry(r, e, 8, 54), ouro); aneis.add(o); } g.add(aneis);
    luz = new LuzP(0x9ff4ff, 1.5, 34); luz.position.set(0, 4, 0); g.add(luz); const alto = new LuzP(0xffe0c0, 1.1, 70); alto.position.set(0, 14, 0); g.add(alto);
    portao = new THREE.Mesh(new THREE.PlaneGeometry(3, 3.4), new THREE.MeshBasicMaterial({ color: 0xfff0c0, transparent: true, opacity: 0.6, toneMapped: false, side: THREE.DoubleSide })); portao.position.set(0, 1.7, R - 0.6); g.add(portao);
  }

  // ---------------- o Coração
  const UN = 4.5e6, TEMPO = 900, DEGRAU = [60, 150, 270, 420, 600], med = Forca.medidor({ pot: .5, min: .5, max: 1 });
  const pref = () => `dg:forte:*G${semana().replace(/-/g, '')}${forcada() ? 't' : ''}`, t0De = id => parseInt(String(id).split(':')[3], 36) || 0, minuto = () => Math.floor(Date.now() / 60000);
  /* o que eu já fiz nesta guerra (fica no personagem: sair e voltar, ou recarregar, não perde) */
  const W = () => { const k = semana() + (forcada() ? 't' : ''); if (!P.gw || P.gw.sem !== k) { P.gw = { sem: k, s: 0, un: 0, prem: 0, fim: false }; gente.clear(); } return P.gw; };
  const gente = new Map(); let pend = 0, mandaT = 0, pulsoT = 6, parte = 4, pediu = '', pedT = 0, caiu = '', venceu = '', fendaAntes = 1, plT = 0, gT = 0;
  const pessoas = () => 1 + (typeof Net !== 'undefined' && Net.peers ? Net.peers().filter(r => r.s && typeof r.z === 'number' && inTower(r.z) && zoneOf(r.x, r.z) === 'forte').length : 0);
  /* o Coração racha com o tempo: é o que garante um fim */
  function racha() { if (!coracao) return 1; const idade = minuto() - t0De(coracao.nid), d = new Date(), falta = forcada() ? 60 : FIM * 60 - d.getHours() * 60 - d.getMinutes(); return idade >= 30 || falta <= 6 ? 12 : idade >= 20 || falta <= 15 ? 3 : 1; }
  function escalar(m, hp) {
    Forca.veste(m, Math.max(1, P.lv), { nome: 'Coração da Fortaleza', seg: TEMPO, fere: .03, xp: 0, cr: 0, escala: 2.2 }); Object.assign(m.d, { speed: 0, aggro: 0 }); m.coracao = m.evento = m.inv = true; m.towerFloor = 'forte'; m.state = 'idle'; m.fracao = UN / m.maxHp; m.leva = v => med.leva(v);
    m.hp = m.hpV = Math.max(1, Math.min(m.maxHp, (hp == null ? UN : hp) / m.fracao)); const sp = m.lab.querySelector('span'); if (sp) sp.innerHTML = 'Coração da Fortaleza'; coracao = m; med.zera(); pend = 0; parte = Math.ceil(m.hp / m.maxHp * 4); return m;
  }
  const tipoBase = () => MOBDEF.esfera ? 'esfera' : Object.keys(MOBDEF)[0];
  function tira(m) { m.dead = true; scene.remove(m.model.g); m.lab.remove(); mobs = mobs.filter(o => o !== m); if (coracao === m) coracao = null; }
  function criarRemoto(o) {
    if (!String(o.id).startsWith(pref() + ':') || !dentro()) return null; if (coracao && !coracao.dead) { if (t0De(o.id) >= t0De(coracao.nid)) return null; tira(coracao); }   /* dois nasceram na virada do minuto: vale o mais velho, em todos os jogos */
    const m = spawnMob(o.type, null, { x: o.x, z: o.z }); escalar(m, o.hp); m.nid = o.id; m.dg = pref(); m.dono = o.dono; m.nx = o.x; m.nz = o.z; return m;
  }
  function garante() {
    if (coracao && (coracao.dead || !mobs.includes(coracao))) coracao = null; if (coracao) return true; if (caiu === pref() || decidida() || !Net.connected) return false;
    if (pediu !== pref()) { pediu = pref(); pedT = time + 1.6; Net.send({ t: 'dgver', pref: pref() + ':' }); return false; } if (time < pedT) return false; pediu = '';
    if ([...Partilha.dgMortos].some(id => id.startsWith(pref() + ':'))) { caiu = pref(); return false; }
    const m = escalar(spawnMob(tipoBase(), null, { x: F.x, z: F.z })); m.nid = `${pref()}:${minuto().toString(36)}:chefe`; m.dg = pref(); m.dono = Net.me; m.nx = m.x; m.nz = m.z;
    Net.send({ t: 'semente+', l: [{ id: m.nid, type: m.type, max: UN, hp: UN, resp: 3600, x: +m.x.toFixed(2), z: +m.z.toFixed(2) }] }); Partilha.confere(pref() + ':'); return true;
  }
  const premioDe = k => ({ cr: Math.max(3000, 500 * P.lv), xp: Premios.xp(P.lv, 2), ...Castelo.premiosDe(P.lv)[k] });
  function soma(seg) {
    if (!(seg > 0)) return; const w = W(), u = seg * racha() * UN / TEMPO / pessoas(); w.s += seg; w.un += u; pend += u;
    while (w.prem < DEGRAU.length && w.s >= DEGRAU[w.prem]) { const o = premioDe(w.prem++), t = Premios.da(o); log(`<b>Prêmio ${w.prem} de ${DEGRAU.length}</b> da Guerra de Guildas: ${t}.`, 'gold'); Premios.aviso({ img: IMG, tag: `PRÊMIO ${w.prem} DE ${DEGRAU.length}`, titulo: 'Guerra de Guildas', seg: 5 }, o); }
  }
  function pvpKill(nome) { if (!coracao) return; soma(20); floater(P.x, P.y + 2.4, P.z, '+20 segundos', 'zeny'); log(`Você derrubou <b>${esc(nome)}</b>! Vale 20 segundos batendo no Coração.`, 'gold'); }
  /* quanto cada guilda já bateu: cada jogo publica o seu total (gw), e quem sai continua valendo */
  function anota() { for (const r of Net.peers()) if (r.s && r.s.gid && r.s.gw > 0) gente.set(r.peer, { gid: r.s.gid, sig: r.s.gt, n: r.n, un: r.s.gw * 100 }); }
  function contas(dano = {}) {
    const por = new Map(), ja = {}, L = [...gente.entries()]; if (W().un > 0 && minhaGid()) L.push([Net.me, { gid: minhaGid(), sig: Guilda.sigla, n: P.name, un: W().un }]);
    for (const [peer, q] of L) { const k = q.gid + '|' + q.n, v = Math.max(q.un, dano[peer] || 0); if (v <= (ja[k] || 0)) continue; const o = por.get(String(q.gid)) || { gid: q.gid, sig: q.sig, un: 0 }; o.un += v - (ja[k] || 0); ja[k] = v; por.set(String(q.gid), o); }
    return [...por.values()].sort((a, b) => b.un - a.un);
  }
  const fim = v => { const L = P.lv, c = L >= 100, d = L >= 200, [r, b] = Premios.pot(L); return v ? { cr: 3000 * L, xp: Premios.xp(L, 10), emblema_campeao: 3, frag_carta: c ? 14 : 8, frag_cisma: c ? 10 : 5, nucleo_abismo: d ? 4 : 2, ...(c ? { frag_fenda: d ? 5 : 3, fragmento_dourado: 1, brasa_ancestral: d ? 2 : 1 } : { tempera: 5 }), selo_forja: 1, [r]: 5, [b]: 5 } : { cr: 1500 * L, xp: Premios.xp(L, 5), emblema_campeao: 1, frag_carta: c ? 8 : 5, frag_cisma: c ? 5 : 3, nucleo_abismo: d ? 2 : 1, [r]: 5, [b]: 5 }; };
  function paga(v, sig) { const w = P.gw; if (!w || w.fim || w.s < 30) return; w.fim = true; const o = fim(v); log(`${v ? 'A sua guilda venceu' : `A guilda <b>[${esc(sig)}]</b> venceu, e você lutou até o fim`}: ${Premios.da(o)}.`, 'gold'); Premios.aviso({ img: IMG, tag: v ? 'A FORTALEZA É DE VOCÊS' : 'GUERRA DE GUILDAS', titulo: v ? 'Vitória da sua guilda!' : 'Obrigado por lutar', seg: 9 }, o); }
  /* caiu a internet na hora em que o Coração caiu: o prêmio sai quando a pessoa volta */
  function atrasado() { if (dona && P.gw && !P.gw.fim && P.gw.sem === dona.semana && P.gw.s >= 30 && !coracao) paga(souDona(), dona.sigla); }
  // o Coração caiu: quem deu o último golpe grava a vencedora no servidor
  async function coracaoCaiu(msg) {
    if (!String(msg.id).startsWith(pref() + ':')) return; anota(); caiu = pref(); const L = contas(msg.dano), v = L[0], total = L.reduce((a, o) => a + o.un, 0) || 1; Audio8.sfx('boom');
    if (!v) { log('O Coração da Fortaleza caiu, mas ninguém de guilda bateu nele. A Fortaleza continua sem dona.', 'sys'); return; }
    const sig = esc(v.sig || '?'); venceu = sig; banner('O CORAÇÃO DA FORTALEZA CAIU!');
    log(`A guilda <b>[${sig}]</b> bateu mais no Coração (${Math.round(v.un / total * 100)}%) e <b>domina a Fortaleza</b> até a próxima guerra: +10% de XP e de drop para os membros.${L.length > 1 ? ` Depois dela: ${L.slice(1, 3).map(o => `[${esc(o.sig || '?')}] ${Math.round(o.un / total * 100)}%`).join(', ')}.` : ''}`, 'gold');
    if (msg.by === Net.me && typeof Nuvem !== 'undefined' && Nuvem.logado && !forcada()) { try { dona = await Nuvem.api('POST', '/conta/guerra', { semana: semana(), gid: v.gid, sigla: v.sig || '?' }); } catch (e) { } }
    paga(String(v.gid) === String(minhaGid()), v.sig || '?'); setTimeout(buscarDona, 3000);
  }

  // ---------------- entrar, sair, cair
  function entrar() {
    if (!ativa()) { log('A Fortaleza das Bandeiras só abre aos <b>domingos, das 18h às 19h</b>.', 'bad'); Audio8.sfx('miss'); return; }
    if (!minhaGid()) { log('Só quem é de uma <b>guilda</b> entra na guerra. Crie ou entre numa pelo botão Guilda.', 'bad'); Audio8.sfx('miss'); return; }
    if (decidida()) { log(`A guerra de hoje já acabou: a Fortaleza é da guilda <b>[${esc(dona.sigla)}]</b> até domingo que vem.`, 'sys'); Audio8.sfx('miss'); return; }
    if (typeof autoStop === 'function') autoStop(''); if (P.montado && typeof Montaria !== 'undefined') Montaria.descer(); monta(); Casas3D.agora(g);
    Object.assign(P, volta()); P.y = 0; P.face = Math.atan2(F.x - P.x, F.z - P.z); camS.x = P.x; camS.z = P.z; camS.yaw = P.face + Math.PI; armada = false; Audio8.sfx('warp'); buscarDona();
    banner('GUERRA DE GUILDAS'); log('<b>Guerra de Guildas:</b> bata no <b>Coração da Fortaleza</b>. A guilda que mais bater até ele cair domina a Fortaleza até domingo que vem (+10% de XP e de drop). Derrubar alguém de outra guilda vale 20 segundos no Coração, e quem cai volta em 8 segundos, sem perder nada.', 'gold');
  }
  function volta() { const a = Math.random() * TAU; P.protT = time + 4; return { x: F.x + Math.sin(a) * (R - 4), z: F.z + Math.cos(a) * (R - 4) }; }
  function morreu() { P.voltaForte = true; P.deadT = 8; log('Você caiu na guerra. Volta na beira da Fortaleza em 8 segundos, sem perder nada.', 'sys'); }
  function sair(msg) { const q = pontoLivre(SAIDA.x, SAIDA.z); P.x = q.x; P.z = q.z; P.y = groundY(P.x, P.z); P.face = 0; Audio8.sfx('warp'); if (msg) log(msg, 'sys'); }
  function npc(eu) {
    const d = dona && dona.sigla ? `Hoje a Fortaleza é da guilda <b>[${esc(dona.sigla)}]</b>${souDona() ? ', a sua: vocês têm +10% de XP e de drop' : ''}.` : 'Ninguém domina a Fortaleza ainda.', a = ativa() && !decidida();
    dialog('Comandante Varek', `${eu ? `<b>${eu}</b>, ` : ''}todo <b>domingo, das 18h às 19h</b>, as guildas disputam a Fortaleza das Bandeiras. Quem mais bater no Coração dela até ele cair manda lá a semana inteira. ${d}<br><small>${a ? '<b>A guerra está acontecendo agora!</b>' : ativa() ? 'A guerra de hoje já acabou.' : 'Só entra quem é de uma guilda.'}</small><div style="margin-top:9px"><small>Quem luta ganha 5 prêmios pelo caminho e mais um no fim. A guilda vencedora leva:</small><div class="pm-l" style="margin-top:4px">${Premios.curto(fim(true))}</div></div>`, [
      { label: a ? 'Entrar na guerra' : ativa() ? 'A guerra de hoje já acabou' : 'A Fortaleza está fechada (domingo, 18h às 19h)', fn: () => { entrar(); } },
      { label: 'Até mais' }]);
  }
  /* as sentinelas que o Coração chama a cada quarto de vida: só do jogo de cada um, no nível dele */
  function sentinelas() { banner('O CORAÇÃO CHAMOU AS SENTINELAS!'); Audio8.sfx('boom'); const T = Forca.tipos(P.lv); for (let k = 0; k < 3; k++) { const a = Math.random() * TAU, m = spawnMob(T[k % T.length], null, { x: F.x + Math.sin(a) * 6, z: F.z + Math.cos(a) * 6 }); Forca.veste(m, Math.max(3, P.lv), { nome: 'Sentinela da Fortaleza', seg: 2.5 }); m.evento = m.sentF = true; m.towerFloor = 'forte'; m.state = 'chase'; } }
  function luta(dt) {
    if ((gT -= dt) < 0) { gT = 1; anota(); }
    if (garante()) {
      const m = coracao; m.hp = m.hpV; m.morrendo = 0; m.stun = 0; m.atkCd = 9; soma(med.passo(dt)); if ((mandaT -= dt) <= 0) { mandaT = .4; const v = Math.round(pend); if (v > 0) { pend = 0; Net.send({ t: 'd', id: m.nid, v }); } }
      const k = Math.ceil(m.hp / m.maxHp * 4); if (k < parte) { parte = k; if (k > 0) sentinelas(); }
      const q = racha(); if (q > fendaAntes) { banner('O CORAÇÃO RACHOU!'); Audio8.sfx('boom'); TREMOR = Math.max(TREMOR, .8); log(`O <b>Coração da Fortaleza rachou</b>: agora cada golpe vale ${q} vezes mais.`, 'gold'); } fendaAntes = q;
      /* ele pulsa: o círculo avisa, e quem sai de perto não leva */
      if ((pulsoT -= dt) <= 0) { pulsoT = q > 1 ? 7 : 9; const { x, z } = m; if (Math.hypot(P.x - x, P.z - z) < 24) Chefes.aviso(x, z, 6.4, 1.7, () => { if (m.dead) return; if (typeof VFX !== 'undefined') VFX.wave(x, z, 7, 0x60d8ff, .6); Audio8.sfx('hit'); if (!P.dead && Math.hypot(P.x - x, P.z - z) < 6.4) hurtPlayer(m, 5); }, m); }
      if (aneis) { aneis.visible = true; const v = q > 1 ? 2.4 : 1, [a, b] = aneis.children; a.rotation.x = time * .5 * v; a.rotation.y = time * .7 * v; b.rotation.x = 1.2 - time * .6 * v; b.rotation.z = time * .4 * v; luz.color.setHex(q > 1 ? 0xff7a5a : 0x9ff4ff); luz.intensity = 1.4 + Math.sin(time * 3 * v) * .5; }
    } else if (aneis) aneis.visible = false;
    if ((plT -= dt) > 0) return; plT = .3; const w = W(), L = contas(), tot = L.reduce((a, o) => a + o.un, 0) || 1, pr = w.prem < DEGRAU.length && premioDe(w.prem), d = new Date(), falta = forcada() ? 0 : FIM * 60 - d.getHours() * 60 - d.getMinutes();
    Placar.mostra({ img: IMG, titulo: coracao ? 'Coração da Fortaleza' : caiu === pref() ? 'O Coração caiu!' : 'Guerra de Guildas', valor: coracao ? `${Math.min(100, Math.ceil(coracao.hp / coracao.maxHp * 100))}%` : '', p: coracao ? coracao.hp / coracao.maxHp : 0, n: 1, linha: (coracao ? pr ? `Prêmio ${w.prem + 1}: ${Premios.curto(pr)}` : 'Os 5 prêmios são seus' : venceu ? `Venceu a guilda [${venceu}]` : 'O Coração está acordando') + (falta ? `<span>· ${falta > 1 ? `faltam ${falta} min` : 'último minuto'}</span>` : ''), rank: L.length ? L.slice(0, 3).map(o => [`[${o.sig || '?'}]`, `${Math.round(o.un / tot * 100)}%`]) : null });
  }
  function update(dt) {
    if ((donaT -= dt) <= 0) { donaT = 120; buscarDona(); }
    const den = dentro(); g.visible = den;
    const a = ativa(), k = a ? 'on' : 'off';
    if (k !== avisou) { if (a && avisou && !decidida()) { typeof Anuncio !== 'undefined' && Anuncio.mostrar({ img: `${window.GAME_BASE || ''}arte/ui/${IMG}.webp`, cor: 'azul', tag: 'COMEÇOU · ATÉ AS 19H', titulo: 'Guerra de Guildas', sub: 'Fale com o Comandante Varek, em Solmira, para entrar na Fortaleza.', seg: 9 }); log('<b>A Guerra de Guildas começou!</b> Fale com o Comandante Varek, em Solmira, para entrar na Fortaleza das Bandeiras.', 'gold'); } avisou = k; }
    if (!den) { if (dentroAntes) { dentroAntes = false; Placar.some(); for (const m of mobs.filter(o => o.sentF || o.coracao)) tira(m); coracao = null; pediu = ''; } return; }
    if (!dentroAntes) { dentroAntes = true; armada = false; fendaAntes = 1; monta(); }
    if (!a) { sair('A guerra acabou: a Fortaleza fechou.'); return; }
    luta(dt); if (portao) brilhoArco(portao);
    const d = Math.hypot(P.x - SAIDA_IN.x, P.z - SAIDA_IN.z); if (d > 4) armada = true; if (armada && d < 1.6 && !P.dead) sair('Você saiu da Fortaleza.');
  }
  function minimap(mg) {
    const W = mg.canvas.width, H = mg.canvas.height; mg.fillStyle = '#1a1a22'; mg.fillRect(0, 0, W, H); mg.textAlign = 'center';
    mg.fillStyle = '#ffd860'; mg.font = 'bold 13px Georgia'; mg.fillText('Fortaleza', W / 2, H / 2 - 6);
    mg.fillStyle = '#f0e2c0'; mg.font = 'bold 12px sans-serif'; mg.fillText(coracao && !coracao.dead ? `Coração ${Math.ceil(coracao.hp / coracao.maxHp * 100)}%` : caiu === pref() ? 'caiu' : '', W / 2, H / 2 + 12); mg.textAlign = 'left';
  }
  // o estandarte da Fortaleza em Solmira (atrás do Comandante Varek)
  {
    const ex = VIL.x + 8, ez = VIL.z - 17.5, y = groundY(ex, ez), gg = new THREE.Group(); gg.position.set(ex, y, ez); scene.add(gg);
    const mastro = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 5), new THREE.MeshLambertMaterial({ color: 0x5a3a24 })); mastro.position.y = 2.5; gg.add(mastro);
    const band = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.1), new THREE.MeshLambertMaterial({ color: 0xc03030, side: THREE.DoubleSide })); band.position.set(0.85, 4.3, 0); gg.add(band);
    addOb(ex, ez, 0.3);
  }
  /* o que vai na presença (net.js): quanto eu já bati, para o placar das guildas */
  const pres = () => dentro() && ativa() && W().un > 0 ? { gw: Math.round(W().un / 100) } : {};
  const brinca = () => dentro() && ativa() && caiu !== pref() ? { nome: 'Coração da Fortaleza', img: IMG } : null;
  const api = { IMG, ocasioes, aberta, update, minimap, pres: () => null, presenca: pres, brinca, volta, morreu, pvpKill, saida: SAIDA, entrar, sair, npc, criarRemoto, coracaoCaiu, bonus, get dona() { return dona; }, get coracao() { return coracao; }, _w: W, _racha: racha };
  MASMORRAS.forte = api;
  return api;
})();
