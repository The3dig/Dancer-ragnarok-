// =====================================================================
//  ⚔️ A INVASÃO DA FORTALEZA (27/12, pedido do Rone: "pra que no final todos possam invadir").
//
//  ABERTA desde 28/12: todo sábado às 21h (hora de Brasília, a primeira em 02/01/2027). O Rone tinha escolhido 20h e, em 28/12,
//  mandou passar para as 21h: às 20h já desce o Primeiro Silêncio, no topo da Torre.
//  Com CONF.modo = null ela fica TRANCADA e nada disto aparece no jogo. Os jeitos de abrir, em CONF:
//    · modo: 'dia'   → começa sozinha nas horas de CONF.dias (hora de Brasília)
//    · modo: 'gente' → começa quando CONF.minimo pessoas estiverem juntas no Abismo Carmesim (um minuto de chamada antes)
//
//  Como é: três partes, em 30 minutos, com a mesma vida para o Reino inteiro (mora no servidor, como o Devorador).
//    1 · A guarda: 160 guardas do chão, primeiro a parede de escudos da ponte, depois a meia-lua na frente do portão
//    2 · O portão: de ferro, com os 40 arqueiros em cima
//    3 · O Comandante da Corporação. Caiu, o caminho até o cristal abre e todo mundo entra
//  A vida é contada em BRAÇOS POR SEGUNDO (um braço = o dano de um herói comum do nível de quem bate, tabela FORCA) e cada
//  pessoa conta no máximo um braço: o nível 5 e o nível 300 valem parecido, e ninguém derruba sozinho. O tamanho da luta
//  acompanha quanta gente está lá, nunca menos que CONF.minimo. Cair não custa nada (a mesma regra da fortaleza fechada).
//  O servidor não mudou: são três "monstros" abertos a todos, dg:cata:*C<hora>:g|p|b:0:chefe (guarda, portão, Comandante).
//  Criado para o jogo, não está no livro. O cristal não quebra aqui: no livro ele só racha quando Kravenox acorda.
// =====================================================================
'use strict';
const CarmesimInvasao = (() => {
  if (typeof Carmesim === 'undefined' || !Carmesim || typeof Partilha === 'undefined') return null;
  const CONF = { modo: 'dia', dias: [{ dia: 6, h: 21 }], minimo: 5, chama: 60, dura: 30 };   /* dias: { dia: 0 a 6 (domingo a sábado), h, m } toda semana, ou { data: '2027-01-02', h, m } uma vez · chama: segundos · dura: minutos */
  const { S, D, POSTOS, X0, Z0, mim, fere, empurra, rajada, atira, grita, GUARDA } = Carmesim, TAU = Math.PI * 2, UN = 1000, PRE = 'dg:cata:*C', BR = 3 * 3600e3;
  const PESO = { g: 130, p: 80, b: 200 }, PISO = .35;   /* braços × segundos por pessoa, em cada parte · quem está batendo conta pelo menos isto por segundo, por mais fraco que seja */
  const agora = () => Date.now() - ((typeof Net !== 'undefined' && Net.dif) || 0), online = () => typeof Net !== 'undefined' && Net.connected && !!Net.me;
  /* dano por segundo de um herói comum em cada nível (medido no simulador de scripts/teste/balanco, com 40% de desconto) */
  const FORCA = [[1, 40], [5, 70], [20, 700], [40, 3200], [60, 8000], [100, 1e5], [150, 1.7e6], [200, 5e6], [300, 3.5e7]];
  const braco = L => { let i = 1; while (i < FORCA.length - 1 && FORCA[i][0] < L) i++; const a = FORCA[i - 1], b = FORCA[i], u = Math.max(0, (L - a[0]) / (b[0] - a[0])); return Math.exp(Math.log(a[1]) + (Math.log(b[1]) - Math.log(a[1])) * u); };

  // ---------------- a invasão em curso: I = { t0, fim, f: { g, p, b } }, igual para todo mundo
  let I = null, forcado = null;
  const pref = () => PRE + Math.round(I.t0 / 1000).toString(36), idDe = k => `${pref()}:${k}:0:chefe`, CV = () => forcado || CONF;
  function fase() {
    if (!I) return ''; const a = agora(); if (a > I.fim) return 'fim'; if (a < I.t0) return 'chama'; const { g, p, b } = I.f;
    return !g || g.vivo ? 'guarda' : !p || p.vivo ? 'portao' : !b || b.vivo ? 'chefe' : 'vitoria';
  }
  const rolando = () => ['guarda', 'portao', 'chefe', 'vitoria'].includes(fase());
  /* as horas marcadas: a ocasião que está valendo agora ou a próxima */
  function horas(q, a) {   /* de uma linha de CONF.dias: a hora marcada, ou a da semana passada, a desta e a da próxima */
    if (q.data) { const [y, m, d] = q.data.split('-').map(Number); return [Date.UTC(y, m - 1, d, q.h, q.m || 0) + BR]; }
    const h = new Date(a - BR), base = Date.UTC(h.getUTCFullYear(), h.getUTCMonth(), h.getUTCDate(), q.h, q.m || 0) + BR, falta = (q.dia - h.getUTCDay() + 7) % 7; return [base + (falta - 7) * 864e5, base + falta * 864e5, base + (falta + 7) * 864e5];
  }
  function ocasiao(depois) {   /* depois: só as que ainda não começaram */
    const a = agora(), dura = depois ? 0 : CV().dura * 60e3; let r = null; for (const q of CV().dias || []) for (const t of horas(q, a)) if (t + dura > a && (!r || t < r)) r = t;
    return r;
  }
  /* para a Agenda (agenda.js): m0 é a hora marcada; t0 e t1, no relógio do aparelho */
  function ocasioes(a, b) {
    const dif = Date.now() - agora(), L = []; if (CV().modo !== 'dia') return L;
    for (const q of CV().dias || []) for (let m = horas(q, a - dif)[0]; m + dif < b; m += q.data ? 9e15 : 7 * 864e5) { const minha = I && Math.abs(I.t0 - m) < 2000, t0 = m + dif, t1 = (minha ? I.fim : m + CV().dura * 60e3) + dif; if (t1 > a && t0 < b) L.push({ t0, t1, m0: m, brasilia: true, caiu: !!minha && fase() === 'vitoria' }); }
    return L;
  }
  /* a data por escrito, sempre na hora de Brasília; quem está em outro fuso vê também a hora do próprio relógio */
  const SEM = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'], dois = k => String(k).padStart(2, '0'), hm = (h, m) => h + 'h' + (m ? dois(m) : '');
  function quando(o) { const d = new Date(o - BR), l = new Date(o), a = hm(d.getUTCHours(), d.getUTCMinutes()), b = hm(l.getHours(), l.getMinutes()), outro = a !== b, q = l.getDay() === d.getUTCDay() ? '' : SEM[l.getDay()] + ' às '; return { dia: `${SEM[d.getUTCDay()]}, ${dois(d.getUTCDate())}/${dois(d.getUTCMonth() + 1)}`, hora: a, fuso: outro ? ` (hora de Brasília; no seu relógio, ${q}${b})` : ' (hora de Brasília)', ja: outro ? ` (${q}${b} no seu relógio)` : '' }; }
  const regra = () => { const q = (CV().dias || [])[0]; return q && !q.data ? `todo ${SEM[q.dia]} às ${hm(q.h, q.m)}`.replace(/^todo (segunda|terça|quarta|quinta|sexta)/, 'toda $1') : ''; };
  const vale = t0 => { const a = agora(), c = CV(); if (!c.modo || t0 > a + (c.chama + 90) * 1000 || t0 < a - 45 * 60e3) return false; return c.modo === 'gente' || Math.abs((ocasiao() || 0) - t0) < 2000; };
  const novaI = t0 => { I = { t0, fim: t0 + CV().dura * 60e3, f: {}, meu: 0, cred: 2, pend: 0, piso: 0, bati: -99, manda: 0, dito: {}, soube: Date.now() }; S.quedas = 0; };

  /* tudo o que o servidor diz sobre a invasão passa por aqui (partilha.js) */
  const RX = /^dg:cata:\*C([0-9a-z]{4,9}):([gpb]):0:chefe$/;
  function rede(t, o) {
    const q = RX.exec(String(o.id)); if (!q || !CV().modo) return null; const t0 = parseInt(q[1], 36) * 1000, k = q[2]; if (!vale(t0)) return null;
    if (!I || (I.t0 !== t0 && (fase() === 'fim' || t0 < I.t0))) { if (I) acaba(); novaI(t0); } if (I.t0 !== t0) return null;
    const f = I.f[k] || (I.f[k] = { max: 1, hp: 1, vivo: true });
    if (t === 'cria') { const novo = !f.sei; f.sei = true; f.max = Math.max(1, o.max || 1); f.hp = o.hp == null ? f.max : o.hp; f.vivo = o.vivo !== false && f.hp > 0; f.x = o.x; f.z = o.z; f.dono = o.dono; if (novo && !f.vivo && k === 'b') I.fim = Math.min(I.fim, agora() + 60e3); }
    else if (t === 'hp') { f.hp = o.hp; f.vivo = true; if (f.max < f.hp) f.max = f.hp; }
    else if (t === 'dono') { f.dono = o.dono; if (chefe && k === 'b') chefe.dono = o.dono; }
    else if (t === 'morre') { if (!f.vivo) return null; f.hp = 0; f.vivo = false; f.sei = true; const eu = (o.dano || {})[Net.me] || 0; if (eu) I.meu = Math.max(I.meu, eu / UN); if (k === 'b') { I.fim = agora() + 4 * 60e3; vitoria(); } }
    return null;
  }

  // ---------------- quem está aqui, e o começo de cada parte
  const pessoas = () => { const L = online() && Net.peers ? Net.peers().filter(r => r.x != null && Math.hypot(r.x - X0, r.z - Z0) < D.R) : []; return Carmesim.dentro() ? [{ peer: online() ? Net.me : 'eu', x: P.x, z: P.z, eu: true }, ...L] : L; };
  function cria(k) {   /* todos os que estão aqui mandam; o servidor fica com o primeiro */
    if (time < (I['ped' + k] || 0)) return; I['ped' + k] = time + 4; const n = Math.max(CV().minimo, pessoas().length), max = Math.round(PESO[k] * n * UN);
    Net.send({ t: 'semente+', l: [{ id: idDe(k), type: k === 'b' ? CHEFE : k === 'p' ? PORTA : GUARDA, max, hp: max, resp: 3600, x: X0, z: Z0 + (k === 'b' ? 47 : 38.6) }] });
  }
  /* o que eu causei vira braço; no máximo um por segundo (com um pouco de folga para o golpe forte) */
  function soma(dano) { I.bati = time; const u = Math.min(I.cred, dano / braco(P.lv || 1)); if (!(u > 0)) return; I.cred -= u; I.pend += u; I.meu += u; }
  function envia(dt) { I.cred = Math.min(4, I.cred + dt); if (time - I.bati < 1.6 && !P.dead) I.piso += PISO * dt; if ((I.manda -= dt) > 0) return; I.manda = .5; const k = { guarda: 'g', portao: 'p', chefe: 'b' }[fase()]; if (I.piso > I.pend) { I.meu += I.piso - I.pend; I.pend = I.piso; } const v = Math.round(I.pend * UN); I.pend = I.piso = 0; if (k && v > 0 && I.f[k]) Net.send({ t: 'd', id: idDe(k), v }); }

  // ---------------- a formação: parede de escudos → meia-lua na frente do portão
  const CX = 38, RAIOS = [14.2, 12.3, 10.4], parede = POSTOS.filter(a => a.gr === 'falange' || a.gr === 'ponte'), lua = POSTOS.filter(a => a.gr === 'beira' || a.gr === 'portao' || a.gr === 'capitao'), arqueiros = POSTOS.filter(a => a.gr === 'muralha');
  const mist = i => (i * 7919 + 13) % 101;   /* mesma ordem embaralhada em todos os jogos */
  const ORDEM = [];
  { const f = parede.filter(a => a.gr === 'falange'), p = parede.filter(a => a.gr === 'ponte'); for (let r = 0; r < 4; r++) ORDEM.push(...[...f.filter(a => a.f === r), ...p.slice(r * 3, r * 3 + 3)].map((a, i) => [mist(i), a]).sort((a, b) => a[0] - b[0]).map(q => q[1])); }
  const N1 = ORDEM.length;   /* 76 */
  { const L = lua.slice().sort((a, b) => (a.gr === 'beira') - (b.gr === 'beira') || Math.hypot(a.x, a.z - 70) - Math.hypot(b.x, b.z - 70)); L.forEach((a, i) => { const r = i % 3, c = Math.floor(i / 3), an = (c - 13.5) / 13.5 * 1.42; a.lua = { x: Math.sin(an) * RAIOS[r], z: CX + Math.cos(an) * RAIOS[r], r: an, f: r, c }; }); for (let r = 0; r < 3; r++) ORDEM.push(...L.filter(a => a.lua.f === r).map(a => [mist(a.lua.c), a]).sort((a, b) => a[0] - b[0]).map(q => q[1])); }
  const NG = ORDEM.length; ORDEM.forEach((a, i) => { a.ord = i; a.c0 = { x: a.x, z: a.z, r: a.r0 }; });   /* 160 */
  let deP = -1, meus = [], chefe = null, porta = null, caiP = 0, veu = null, est = '';
  const fora = i => i < NG - deP;   /* este já caiu? */
  function anda(dt, ja) {   /* a guarda da volta toda corre para a frente do portão, pela beira (nunca por dentro do muro) */
    for (const a of lua) { if (a.no) continue; const b = a.lua, r0 = Math.hypot(a.x, a.z), t0 = Math.atan2(a.x, a.z), r1 = Math.hypot(b.x, b.z), t1 = Math.atan2(b.x, b.z), dr = r1 - r0, da = t1 - t0, d = Math.hypot(dr, da * 50), q = ja ? 1 : Math.min(1, 11 * dt / Math.max(.01, d)); const r = r0 + dr * q, t = t0 + da * q; a.x = Math.sin(t) * r; a.z = Math.cos(t) * r; if (q >= 1) { a.no = true; a.r = b.r; } else a.r = t0 + (da > 0 ? 1 : -1) * 1.45; }
  }
  function sumiu(a, ja) { a.caido = true; a.some = true; a.fora = true; if (a.m) { const m = a.m; tira(m, !ja); } else if (!ja && Math.hypot(a.x - (camera.position.x - X0), a.z - (camera.position.z - Z0)) < 34) burst(new THREE.Vector3(X0 + a.x, a.y + 1.1, Z0 + a.z), 0xff6a5a, 7, 3.4, .5); }
  function tropa(ja) { const g = I.f.g, n = !g ? NG : g.vivo ? Math.max(1, Math.ceil(NG * g.hp / g.max - 1e-6)) : 0; if (n === deP && !ja) return; deP = n; let mudou = false; for (let i = 0; i < NG; i++) if (fora(i) && !ORDEM[i].caido) { sumiu(ORDEM[i], ja); mudou = true; } if (mudou) I.somb = false; }
  const filaDe = () => { for (let r = 0; r < 4; r++) if (parede.some(a => a.f === r && !a.caido)) return r; return -1; }, luaDe = () => { for (let r = 0; r < 3; r++) if (lua.some(a => a.lua.f === r && !a.caido)) return RAIOS[r]; return 0; };

  // ---------------- por onde dá para passar, em cada parte
  const L = { fila: 0, lua: RAIOS[0], porta: false, dentro: false };
  function livre(x, z, r = .45) {
    const d = Math.hypot(x, z); if (d > D.FORA + .3 + r) return false;
    if (z > 0 && Math.abs(x) < 4.9 - r + .45 && d > 59.5) { if (L.fila < 0) return false; return z < 62.7 - L.fila * 1.6 + r - .45; }
    if (d > 61.2 - r) return true;
    if (L.fila >= 0) return !(Math.abs(x) < 12.4 - r && z > 0 && z > 62.7 - L.fila * 1.6 - (60.4 - Math.sqrt(60.4 * 60.4 - x * x)) + r - .45);
    const vao = Math.abs(x) < 4.75 - r && z > 30 && z < 42; if (vao) return !(L.dentro || (L.porta && z > 39 + r)) && z < 40.2 + r;
    if (z > 33 && z < 41.2 + r && Math.abs(x) < 11.7 + r) return true;
    if (d < 41.5 + r && d > 31 - r) { const a = Math.atan2(x, z), k = Math.floor(((a + TAU) % TAU) / TAU * 8), b = (k + .5) / 8 * TAU; if (Math.hypot(x - Math.sin(b) * 36.6, z - Math.cos(b) * 36.6) < 4.8 + r) return true; }
    if (d > 34.2 - r && d < 38.7 + r) return true;
    if (d <= 34.2 - r) return !L.dentro || d < 20.7 + r || Math.abs(Math.atan2(x, z)) > 1.98;
    return false;   /* no meio da meia-lua dá para andar: ali já é briga corpo a corpo */
  }
  function portas() { const F = fase(); L.fila = F === 'guarda' ? filaDe() : -1; L.lua = F === 'guarda' ? luaDe() : 0; L.porta = F === 'chefe' || F === 'vitoria'; L.dentro = F === 'vitoria'; const k = [L.fila, L.lua, L.porta, L.dentro].join(); if (k !== est) { est = k; if (typeof Caminho !== 'undefined' && Caminho.sujo) Caminho.sujo(X0, Z0, D.R); return true; } return false; }

  // ---------------- os que dá para acertar: até oito guardas perto de você, o portão e o Comandante
  const CHEFE = 'carmesim_comandante', PORTA = 'carmesim_portao', nada = { atk: 1, xp: 0, zeny: [0, 0], speed: 0, aggro: 0, respawn: 1e9, objeto: true, drops: [] };
  const poe = (t, v) => Object.defineProperty(MOBDEF, t, { enumerable: false, configurable: true, value: v });
  poe(PORTA, { ...nada, name: 'Portão da Fortaleza', lv: 100, hp: 1e6, def: 0, rad: 2.4, modelo: r => { r.h = 6.4; r.anim = () => { }; return r; } });
  poe(CHEFE, { ...nada, name: 'Comandante da Corporação', lv: 100, hp: 1e6, def: 0, rad: 1.7, modelo: r => Modelos3D.mob(CHEFE, r, 'cr_comandante') });
  function veste(m, o, seg) { const lv = Math.max(1, P.lv || 1), hp = Math.max(1, Math.round(braco(lv) * seg)); m.noRespawn = true; m.carmesim = o; m.inv = true; m.d = { ...MOBDEF[m.type], guarda: false, lv, hp, def: Math.round(Devorador.conta(lv, 3) * .8) }; m.hp = m.maxHp = m.hpV = hp; const sp = m.lab && m.lab.querySelector('span'); if (sp) sp.innerHTML = m.type === GUARDA ? '' : m.d.name; /* oito nomes iguais só atrapalhavam: no guarda fica a barra de vida */ meus.push(m); return m; }
  function tira(m, cai) { const i = meus.indexOf(m); if (i >= 0) meus.splice(i, 1); if (m.carmesim && m.carmesim.m === m) m.carmesim.m = null; if (m === chefe) chefe = null; if (m === porta) porta = null; if (m.dead) return; m.aoMorrer = null; if (cai) killMob(m, { semPremio: true }); else { m.dead = true; mobs = mobs.filter(o => o !== m); scene.remove(m.model.g); m.lab.remove(); } }
  let escT = 0;
  function escolhe(dt) {
    if ((escT -= dt) > 0) return; escT = .3; const p = mim(), F = fase();
    if (F === 'guarda') {
      const Q = (L.fila >= 0 ? parede.filter(a => a.gr === 'ponte' || a.f === L.fila) : lua).filter(a => !a.caido && !(a.volta > time)).map(a => [Math.hypot(a.x - p.x, a.z - p.z) + (a.m ? -2.5 : 0), a]).filter(q => q[0] < 34).sort((a, b) => a[0] - b[0]).slice(0, 8).map(q => q[1]);
      for (const m of meus.slice()) if (m.type === GUARDA && !Q.includes(m.carmesim) && time - (m.lastHit || -99) > 2) { const a = m.carmesim; tira(m); if (!a.caido) a.some = false; }
      let n = 0; for (const a of Q) if (!a.m && n < 2) { n++; const m = veste(spawnMob(GUARDA, null, { x: X0 + a.x, z: Z0 + a.z }), a, 3.6); m.face = a.r; m.pose = a.p; m.model.g.rotation.y = a.r; a.m = m; a.some = true; m.aoMorrer = () => { soma(m.hpV); m.dead = true; tira(m); a.volta = time + 2.4; }; }
      for (const a of ORDEM) if (a.volta && time > a.volta) { a.volta = 0; if (!a.caido && !a.m) a.some = false; }
    } else for (const m of meus.slice()) if (m.type === GUARDA) tira(m, true);
    if (F === 'portao' && I.f.p && !porta) { porta = veste(spawnMob(PORTA, null, { x: X0, z: Z0 + 41.5 }), { x: 0, z: 41.5 }, I.f.p.max / UN); porta.model.g.position.y = 0; }
    if (F !== 'portao' && porta) tira(porta);
    if (F === 'chefe' && I.f.b && !chefe) { const f = I.f.b; chefe = veste(spawnMob(CHEFE, null, { x: f.x || X0, z: f.z || Z0 + 47 }), { x: 0, z: 0 }, f.max / UN); chefe.nid = idDe('b'); chefe.dg = pref(); chefe.dono = f.dono; chefe.fracao = f.max / chefe.maxHp; chefe.nx = chefe.x; chefe.nz = chefe.z; if (Math.hypot(P.x - X0, P.z - Z0) < D.FORA) grita('Então foram vocês que derrubaram o meu portão.', 0, 47); }
    /* o automático de quem já estava caçando aqui segue para a parte seguinte */
    if (typeof AutoCaca !== 'undefined' && AutoCaca.on && P.autoCfg && P.autoCfg.bichos.some(t => t.startsWith('carmesim_'))) { P.autoCfg.bichos = [GUARDA, PORTA, CHEFE]; if (!(P.autoCfg.raio >= 90)) { I.raio0 = P.autoCfg.raio || 30; P.autoCfg.raio = 90; } }
  }
  /* vida que o golpe tirou → braços; e a vida mostrada volta a ser a do servidor */
  function golpes() {
    for (const m of meus) { m.inalcancavel = m.semDano = 0; const d = m.hpV - Math.max(0, m.hp); if (d > 0) { soma(d); S.bateu = time; if (m === porta) S.pancada = time; } m.hpV = m.hp;
      if (m === porta || m === chefe) { const f = I.f[m === porta ? 'p' : 'b']; m.morrendo = 0; m.dead = false; m.hp = m.hpV = Math.max(2, m.maxHp * (f ? f.hp / f.max : 1)); m.stun = 0; }
      else { const a = m.carmesim; m.pose = a.p; m.x = m.tx = m.sx = X0 + a.x + (a.dx || 0); m.z = m.tz = m.sz = Z0 + a.z + (a.dz || 0); m.face = a.r; m.stun = 0; m.moving = false; } }
  }

  // ---------------- o que a guarda faz (cada jogo faz o seu, em cima de quem joga aqui)
  const LAN = .1, FLE = .12, FALAS = { guarda: ['Segurem a ponte!', 'Fechem a brecha!', 'Pela Corporação!', 'Eles são muitos!'], portao: ['Protejam o portão!', 'Mais flechas!', 'Virem a essência fervendo!'], chefe: ['Este cristal vale mais que este reino inteiro.', 'Vocês não sabem o que estão abrindo.', 'Ninguém encosta nele!', 'A Corporação não perde.'] };
  let lanT = 0, fleT = 0, falaT = 6, quenteT = 5, E = null;
  function estoca(dt, p) {
    if (E) { E.t += dt; const q = E.t; for (const a of E.L) { if (a.caido) continue; const k = q < .5 ? -.42 * (q / .5) : q < .64 ? -.42 + 1.35 * ((q - .5) / .14) : q < .95 ? .93 : .93 * Math.max(0, 1 - (q - .95) / .35); a.dx = Math.sin(a.r) * k; a.dz = Math.cos(a.r) * k; a.p = q > .5 && q < 1 ? 'estoca' : 'alerta'; }
      if (!E.bateu && q > .6) { E.bateu = true; if (typeof Som !== 'undefined') Som.toca('t_lanca', { vol: .7, tom: .8 }); const u = mim(); if (!P.dead && E.L.some(a => !a.caido && Math.hypot(a.x - u.x, a.z - u.z) < 4.1)) fere(LAN); }
      if (q > 1.3) { for (const a of E.L) { a.dx = a.dz = 0; a.p = 'alerta'; } E = null; } return; }
    if (P.dead || time < lanT) return; const Q = (L.fila >= 0 ? parede : lua).filter(a => !a.caido && a.t === 'cr_guarda' && Math.hypot(a.x - p.x, a.z - p.z) < 4.4); if (Q.length) { lanT = time + 2.3; E = { t: 0, L: Q }; }
  }
  const noAlcance = p => Math.hypot(p.x, p.z) < D.FORA + 1.5;
  function flechas(p) {
    if (time < fleT) return; const F = fase(); fleT = time + (F === 'portao' ? 2.6 : 3.4) + Math.random() * .8; if (typeof Som !== 'undefined') Som.toca('arco', { vol: .5, tom: .8 });
    if (!P.dead && noAlcance(p)) { rajada(p.x, p.z, 2.3, 1.35, FLE, 5); if (F !== 'guarda') { const a = Math.random() * TAU; rajada(p.x + Math.sin(a) * 4, p.z + Math.cos(a) * 4, 2.2, 1.5, FLE, 4); } }
    for (const q of pessoas().filter(q => !q.eu && noAlcance({ x: q.x - X0, z: q.z - Z0 })).slice(0, 4)) for (let k = 0; k < 4; k++) atira(q.x - X0 + rand(-2, 2), q.z - Z0 + rand(-2, 2), 1.3);
  }
  function quente(p) {   /* essência fervendo, do alto do portão */
    if (time < quenteT || P.dead || Math.hypot(p.x, p.z - 40) > 15) return; quenteT = time + 7 + Math.random() * 3; const x = Math.max(-7, Math.min(7, p.x)), z = Math.max(43, Math.min(50, p.z)); grita('Virem a essência fervendo!', x, 40);
    Chefes.aviso(X0 + x, Z0 + z, 3.6, 1.7, () => { if (typeof VFX !== 'undefined') VFX.wave(X0 + x, Z0 + z, 4, 0xff3040, .5); burst(new THREE.Vector3(X0 + x, 1, Z0 + z), 0xff5040, 16, 6, .7); Audio8.sfx('boom'); const u = mim(); if (Math.hypot(u.x - x, u.z - z) < 3.7) fere(.24); });
  }

  // ---------------- o Comandante: quem controla anda com ele; os golpes grandes saem na mesma hora em todos os jogos
  let onda = null, golK = -1; const mOnda = new THREE.MeshBasicMaterial({ color: 0xc01830, transparent: true, opacity: .55, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }), gOnda = new THREE.CylinderGeometry(1, 1, 1, 48, 1, true);
  function comandante(dt) {
    const m = chefe; if (!m) return; const f = I.f.b, fraco = f && f.hp / f.max < .35, x = m.x - X0, z = m.z - Z0, d = Math.hypot(P.x - m.x, P.z - m.z);
    if (Partilha.meu(m) || !m.dono) {
      let a = null, ad = 1e9; for (const q of pessoas()) { if (q.eu ? P.dead : (q.s && q.s.st === 'd')) continue; const e = Math.hypot(q.x - m.x, q.z - m.z), r = Math.hypot(q.x - X0, q.z - Z0); if (r < 61.5 && e < ad) { ad = e; a = q; } }
      m.moving = false; if (!(m.para > time)) { const ax = a ? a.x : X0, az = a ? a.z : Z0 + 47, e = Math.hypot(ax - m.x, az - m.z), v = (fraco ? 5 : 3.7) * dt; if (e > (a ? 3 : .6)) { for (const g of [0, .6, -.6, 1.2, -1.2]) { const an = Math.atan2(ax - m.x, az - m.z) + g, nx = m.x + Math.sin(an) * v, nz = m.z + Math.cos(an) * v; if (!livre(nx - X0, nz - Z0, 1.2) && Math.hypot(nx - X0, nz - Z0) < 60) { m.x = nx; m.z = nz; m.moving = true; break; } } } if (a) m.face = Math.atan2(ax - m.x, az - m.z); if (a && ad < 4.6 && (m.gT = (m.gT || 1) - dt) <= 0) { m.gT = fraco ? 1.7 : 2.3; m.swing = 1; } }
      m.tx = m.sx = m.nx = m.x; m.tz = m.sz = m.nz = m.z;
    }
    /* a machadada: pega todos na frente dele */
    if (m.swing > .8 && !m.jaB) { m.jaB = true; setTimeout(() => { if (m.dead || P.dead) return; const e = Math.hypot(P.x - m.x, P.z - m.z), an = Math.abs(((Math.atan2(P.x - m.x, P.z - m.z) - m.face + Math.PI * 3) % TAU) - Math.PI); if (e < 5 && an < 1.3) fere(.12); }, 260); } else if (m.swing < .3) m.jaB = false;
    if (onda) { onda.r += dt * 10; onda.g.scale.set(onda.r, 1.3, onda.r); onda.g.material.opacity = .6 * Math.max(0, 1 - onda.r / 24); const e = Math.hypot(P.x - onda.x, P.z - onda.z); if (!onda.bateu && !P.dead && Math.abs(e - onda.r) < 1 && P.y < .7) { onda.bateu = true; fere(.2); } if (onda.r > 24) { scene.remove(onda.g); onda = null; } }
    const passo = fraco ? 7.5 : 10, k = Math.floor((agora() - I.t0) / 1000 / passo); if (k === golK) return; const era = golK; golK = k; if (era < 0 || d > 46) return; const s = (k * 7 + 3) % 5;
    m.para = time + 2; if (s % 2 === 0) { falaMagia(m.x, 5.4, m.z, 'Giro da alabarda!'); m.moving = false; Chefes.aviso(m.x, m.z, 6.6, 1.6, () => { if (m.dead) return; m.swing = 1; m.jaB = true; if (typeof VFX !== 'undefined') VFX.wave(m.x, m.z, 6.6, 0xff4050, .5); TREMOR = Math.max(TREMOR, .5); Audio8.sfx('boom'); if (Math.hypot(P.x - m.x, P.z - m.z) < 6.8) fere(.3); }); }
    else if (s === 1) { falaMagia(m.x, 5.4, m.z, 'Onda do cristal! (pule)'); const ox = m.x, oz = m.z; Chefes.aviso(ox, oz, 4, 1.4, () => { if (m.dead) return; if (onda) scene.remove(onda.g); onda = { x: ox, z: oz, r: 2, g: new THREE.Mesh(gOnda, mOnda) }; onda.g.position.set(ox, .7, oz); scene.add(onda.g); TREMOR = Math.max(TREMOR, .6); Audio8.sfx('boom'); }); }
    else { grita('Arqueiros, comigo!', x, z); const p = mim(); if (!P.dead && noAlcance(p)) for (let j = 0; j < 5; j++) { const a = j / 5 * TAU, r = j ? 3.2 : 0; rajada(p.x + Math.sin(a) * r, p.z + Math.cos(a) * r, 2.4, 1.5 + j * .16, .14, 3); } }
  }

  // ---------------- o portão: treme quando apanha e tomba para dentro; na luta do Comandante, um véu fecha o vão
  function portao(dt) {
    const p = S.porta; if (!p) return; const F = fase(), zp = 37.6; if (veu) veu.visible = F === 'chefe'; if (veu && veu.visible) veu.material.opacity = .34 + Math.sin(time * 3) * .08;
    if (F === 'guarda' || F === 'portao') { caiP = 0; p.visible = true; p.rotation.x = 0; const k = Math.max(0, 1 - (time - (S.pancada || -9)) / .22); p.position.set(Math.sin(time * 90) * .07 * k, 0, -.12 * k); return; }
    if (caiP >= 2.4) { p.visible = false; return; } caiP += dt; const q = Math.min(1, caiP / .95), a = -Math.PI / 2 * q * q; p.rotation.x = a; p.position.set(0, zp * Math.sin(a) + .35 * q, zp - zp * Math.cos(a));
    if (q >= 1 && !I.poeira) { I.poeira = true; TREMOR = Math.max(TREMOR, 1); Audio8.sfx('boom'); for (const x of [-4, 0, 4]) burst(new THREE.Vector3(X0 + x, .6, Z0 + 33), 0x9a8a90, 16, 6, .9); } if (caiP > 1.7) p.position.y -= (caiP - 1.7) * 1.2;
  }
  function fazVeu() { if (veu) return; veu = new THREE.Mesh(new THREE.PlaneGeometry(10.4, 9.9), new THREE.MeshBasicMaterial({ color: 0xd01c30, transparent: true, opacity: .4, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending })); veu.position.set(0, 4.95, 37.4); veu.visible = false; S.g.add(veu); }

  /* a câmera não atravessa a muralha: chega mais perto quando o muro fica entre ela e a pessoa (game3d.js pergunta aqui) */
  function camFora(x, z, y) { if (L.fila >= 0 || y > 12) return false; x -= X0; z -= Z0; const r = Math.hypot(x, z), p = mim(); return r < 60 && Math.hypot(p.x, p.z) < 61.5 && livre(x, z, .5); }

  // ---------------- o laço de quem está lá dentro (chamado pelo carmesim.js no lugar da guarda parada)
  function manda(dt) {
    if (!I || !rolando()) { acaba(); return; } const F = fase(), p = mim(); S.alarme = 1; S.desde = S.desde || time;
    tropa(); portas(); anda(dt); escolhe(dt); golpes(); envia(dt); portao(dt); if (F !== I.eraF) mudou(F);
    { const k = { guarda: 'g', portao: 'p', chefe: 'b' }[F]; if (k && !I.f[k]) cria(k); }
    for (const a of POSTOS) { a.muda = 0; if (E && E.L.includes(a)) continue; a.p = a.t === 'cr_arqueiro' ? 'mira' : 'alerta'; }
    if (F === 'guarda') { estoca(dt, p); flechas(p); } else E = null; if (F === 'portao') { flechas(p); quente(p); } if (F === 'chefe') comandante(dt);
    if (F !== 'vitoria' && time > falaT) { falaT = time + 9 + Math.random() * 5; const T = FALAS[F]; if (F === 'chefe') { if (chefe) falaMagia(chefe.x, 5.6, chefe.z, T[Math.floor(Math.random() * T.length)]); } else grita(T[Math.floor(Math.random() * T.length)], rand(-5, 5), F === 'guarda' && L.fila >= 0 ? 60 : 46); }
    if (F === 'vitoria' && !I.tocou && !P.dead && Math.hypot(p.x, p.z) < 23.4) toca();
    if (!(S.sombraT > time)) { S.sombraT = time + .15; if (S.tropa && (!I.somb || lua.some(a => !a.no))) { I.somb = true; S.tropa.sombras(); } }   /* a sombra de quem caiu ou andou */
    if (P.dead) I.cai = true; else if (I.cai) { I.cai = false; if (Audio8.batalha && F !== 'vitoria') Audio8.batalha('b_bandeiras'); }
    /* o cristal pulsa e devolve o fôlego: ninguém fica sem SP no meio da luta */
    if (!P.dead && noAlcance(p) && F !== 'vitoria') P.sp = Math.min(stats.maxSp(), P.sp + stats.maxSp() * .05 * dt);
    /* o AUTO que caiu na luta volta a caçar sozinho */
    if (P.dead) { if (typeof AutoCaca !== 'undefined' && (AutoCaca.on || I.autoOn)) I.voltaAuto = true; } else if (I.voltaAuto && !AutoCaca.on) { I.voltaAuto = false; I.autoT = time + 1.2; } else if (I.autoT && time > I.autoT) { I.autoT = 0; if (typeof AutoCaca !== 'undefined' && !AutoCaca.on && P.autoCfg) { P.autoCfg.bichos = [GUARDA, PORTA, CHEFE]; AutoCaca.comecar(); } } I.autoOn = typeof AutoCaca !== 'undefined' && AutoCaca.on;
  }
  function mudou(F) {
    const era = I.eraF; I.eraF = F; if (S.tropa) S.tropa.sombras(); if (era === undefined && F !== 'guarda') return; if (Audio8.batalha) Audio8.batalha(F === 'vitoria' ? null : 'b_bandeiras');
    if (F === 'guarda') { banner('⚔️ INVASÃO!'); log(`⚔️ <b>A invasão começou!</b> São três partes: <b>a guarda</b>, <b>o portão</b> e <b>o Comandante</b>. Todo mundo bate junto e o seu nível não importa. Quem cai volta para fora e pode correr para a luta de novo.`, 'gold'); if (typeof Som !== 'undefined') Som.toca('trombeta', { vol: 1, tom: .8 }); }
    if (F === 'portao') { banner('O PORTÃO!'); log('🛡️ <b>Não sobrou guarda em pé no chão.</b> Agora é o portão. Cuidado com o que cai lá de cima.', 'gold'); }
    if (F === 'chefe') { banner('O PORTÃO CAIU'); log('🚪 <b>O portão caiu!</b> O <b>Comandante da Corporação</b> saiu para segurar a entrada.', 'gold'); }
  }
  /* entra no meio da luta: põe tudo no lugar de uma vez */
  function comeca() { Carmesim.recolhe(); fazVeu(); deP = -1; est = ''; for (const a of ORDEM) { a.caido = false; a.fora = false; a.some = false; a.volta = 0; } S.livre = livre; S.camFora = camFora; S.manda = manda; golK = -1; onda = null; const tarde = agora() - I.t0 > 12e3; tropa(true); if (tarde) anda(0, true); portas(); if (fase() === 'chefe' || fase() === 'vitoria') { caiP = 9; I.poeira = true; } }
  function acaba() {
    if (S.manda !== manda) return; S.manda = null; S.livre = null; S.camFora = null; if (I && I.raio0 && P.autoCfg) { P.autoCfg.raio = I.raio0; I.raio0 = 0; } for (const m of meus.slice()) tira(m); if (onda) { scene.remove(onda.g); onda = null; } E = null; if (veu) veu.visible = false; if (S.porta) { S.porta.visible = true; S.porta.rotation.x = 0; S.porta.position.set(0, 0, 0); }
    for (const a of ORDEM) { a.x = a.c0.x; a.z = a.c0.z; a.r = a.c0.r; a.no = a.caido = a.fora = a.some = false; a.volta = 0; a.dx = a.dz = 0; a.m = null; } for (const a of arqueiros) { a.some = false; a.fora = false; } for (const a of POSTOS) a.p = a.pb; if (S.tropa) S.tropa.sombras(); est = ''; if (typeof Caminho !== 'undefined' && Caminho.sujo) Caminho.sujo(X0, Z0, D.R); Carmesim.calma(true);
    const p = mim(); if (Carmesim.dentro() && Math.hypot(p.x, p.z) < D.FORA + .5) { P.x = X0 + rand(-3, 3); P.z = Z0 + Carmesim.CHEGA - 4; P.y = 0; P.vy = 0; camS.x = P.x; camS.z = P.z; Audio8.sfx('warp'); }
  }

  // ---------------- o prêmio
  const hojeBR = () => new Date(agora() - BR).toISOString().slice(0, 10);
  function vitoria() {
    if (chefe) tira(chefe, true); if (onda) { scene.remove(onda.g); onda = null; } for (const a of arqueiros) { a.some = true; a.fora = true; }
    if (I.meu < 6) return; const lv = P.lv || 1, C = P.carm && typeof P.carm === 'object' ? P.carm : (P.carm = { n: 0, dia: '' }), cheio = C.dia !== hojeBR(), ganhou = [], da = (id, n = 1) => { if (!ITEMS[id]) return; P.inv[id] = (P.inv[id] || 0) + n; ganhou.push(`${n}x ${ITEMS[id].name}`); }, cr = Math.round(lv * (cheio ? 3500 : 700)); P.zeny += cr; C.dia = hojeBR(); C.n = (C.n || 0) + 1;
    if (cheio) { da('frag_cisma', lv >= 100 ? 10 : 5); da('frag_carta', lv >= 100 ? 14 : 8); if (lv >= 60) da('nucleo_abismo', lv >= 150 ? 4 : 2); if (lv >= 100) { da('frag_fenda', lv >= 200 ? 5 : 3); da('selo_forja'); da('brasa_ancestral', lv >= 200 ? 2 : 1); } da('fragmento_dourado', lv >= 150 ? 2 : 1); } da(lv >= 100 ? 'red_g' : 'red_m', 4); da('blue_m', 4);
    const xp = Math.round((typeof Tower !== 'undefined' ? Tower.xpCampo(Math.max(10, lv)) : 1000) * (cheio ? 45 : 9)); if (typeof gainXp === 'function') gainXp(xp);
    banner('A FORTALEZA CAIU!'); log(`🏆 <b>O Comandante caiu, e os arqueiros largaram os arcos.</b> O caminho até o cristal está aberto por <b>4 minutos</b>: entre pelo portão!`, 'gold'); log(`🎁 Da invasão: <b>${cr.toLocaleString('pt-BR')} coroas</b>, +${xp.toLocaleString('pt-BR')} XP, ${ganhou.join(', ')}.${cheio ? '' : ' <small>(o prêmio grande é um por dia)</small>'}`, 'item');
    if (typeof Cos !== 'undefined' && Cos.dar && !Cos.tem('titulo', TIT)) { Cos.dar('titulo', TIT); log('🏷️ Você ganhou o título <b>« Invasor do Carmesim »</b>. Para usar: Loja de Visuais, aba Títulos.', 'gold'); }
    Audio8.sfx('level'); try { buildHotbar(); save(); } catch (e) { }
  }
  const TIT = 'invasor_carmesim'; if (typeof Cos !== 'undefined' && Cos.CAT && Cos.CAT.titulo && CONF.modo) Cos.CAT.titulo.items[TIT] = ['« Invasor do Carmesim »', '🔴', null, { desafio: 'Ajude a derrubar a fortaleza do Abismo Carmesim' }];
  function toca() {
    I.tocou = true; TREMOR = Math.max(TREMOR, .8); Audio8.sfx('level'); burst(new THREE.Vector3(P.x, 1.6, P.z), 0xff3a48, 26, 6, 1); banner('🔴 O CRISTAL PULSOU'); if (I.meu >= 6 && ITEMS.frag_cisma) { P.inv.frag_cisma = (P.inv.frag_cisma || 0) + 3; try { save(); } catch (e) { } }
    log(`🔴 <b>Você encostou no Cristal Carmesim.</b> A linha vermelha correu de cima a baixo, e os pedaços tremeram, como se alguém respirasse lá dentro. Ainda não é a hora.${I.meu >= 6 ? ' Um caco ficou na sua mão: <b>3x ' + (ITEMS.frag_cisma ? ITEMS.frag_cisma.name : 'fragmento') + '</b>.' : ''}`, 'gold');
  }

  // ---------------- o quadro no alto da tela
  let el = null; const mmss = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  function quadro() {
    const ali = typeof running !== 'undefined' && running && Carmesim.dentro(), c = CV(); if (!c.modo || !ali) { if (el) el.style.display = 'none'; return; }
    if (!el) { el = document.createElement('div'); el.id = 'carm-q'; el.innerHTML = '<b></b><i><u></u></i><span></span>'; document.body.appendChild(el); const st = document.createElement('style'); st.textContent = `#carm-q{position:fixed;left:50%;transform:translateX(-50%);z-index:12;pointer-events:none;width:min(270px,46vw);padding:5px 12px 6px;border-radius:9px;background:rgba(20,8,14,.78);border:1px solid rgba(255,90,90,.42);color:#f4e6e0;text-align:center;font:600 12px/1.3 inherit;text-shadow:0 1px 2px #000}#carm-q b{display:block;font-size:13px;color:#ffd9a0;letter-spacing:.3px}#carm-q i{display:block;height:6px;border-radius:4px;background:rgba(255,255,255,.13);margin:4px 0 3px;overflow:hidden}#carm-q u{display:block;height:100%;width:0;background:linear-gradient(90deg,#c01828,#ff6a4a);transition:width .4s}#carm-q span{font-size:11px;opacity:.92}`; document.head.appendChild(st); }
    const m = document.getElementById('menu'); let top = 46; try { const r = m && m.getBoundingClientRect(); if (r && r.height) top = r.bottom + 6; } catch (e) { } el.style.top = Math.round(top) + 'px';
    const F = fase(), n = pessoas().length, [b, i, s] = el.children, u = i.firstChild; let t = '', v = null, z = ''; const f = I && I.f[{ guarda: 'g', portao: 'p', chefe: 'b' }[F]], resta = I ? Math.max(0, (I.fim - agora()) / 1000) : 0;
    if (F === 'chama') { t = 'A invasão começa em ' + mmss((I.t0 - agora()) / 1000); z = `${n} ${n === 1 ? 'pessoa' : 'pessoas'} aqui. Fiquem juntos na entrada da ponte.`; }
    else if (F === 'guarda') { t = `1 de 3 · ${(deP < 0 ? NG : deP) + arqueiros.length} guardas de pé`; v = f ? f.hp / f.max : 1; }
    else if (F === 'portao') { t = '2 de 3 · O portão'; v = f ? f.hp / f.max : 1; } else if (F === 'chefe') { t = '3 de 3 · O Comandante'; v = f ? f.hp / f.max : 1; }
    else if (F === 'vitoria') { t = 'A fortaleza caiu!'; z = `Entre e toque no cristal · fecha em ${mmss(resta)}`; }
    else if (c.modo === 'gente') { const e = espera(); t = e > 0 ? 'A guarda está se refazendo' : n >= c.minimo ? 'Tem gente para invadir!' : `Para invadir: ${n} de ${c.minimo} pessoas`; v = e > 0 ? null : Math.min(1, n / c.minimo); z = e > 0 ? `Dá para tentar de novo em ${mmss(e)}` : 'Junte gente aqui fora para começar.'; }
    else { const o = ocasiao(true); if (!o) { el.style.display = 'none'; return; } const q = (o - agora()) / 1000, w = quando(o); t = q < 3600 ? `A invasão começa em ${mmss(q)}` : `Invasão: ${w.dia}, às ${w.hora}`; z = q < 3600 ? 'Fiquem juntos na entrada da ponte.' : 'Todo mundo junto, de qualquer nível' + (w.ja || '.'); }
    if (v !== null) { i.style.display = 'block'; u.style.width = Math.round((F ? v : v) * 100) + '%'; if (!z) z = `${n} ${n === 1 ? 'invasor' : 'invasores'} · ${mmss(resta)}`; } else i.style.display = 'none';
    if (b.textContent !== t) b.textContent = t; if (s.textContent !== z) s.textContent = z; el.style.display = '';
  }
  /* depois de uma invasão, a guarda leva 40 minutos para se refazer (é o tempo que o servidor lembra dela) */
  const espera = () => I && fase() === 'fim' ? Math.max(0, (I.t0 + 41 * 60e3 - agora()) / 1000) : 0;

  // ---------------- o relógio geral: roda em qualquer mapa, duas vezes por segundo
  let euEra = null, pedT = 0, horaT = 0, horaN = 0, juntos = 0, ditos = {};
  function anuncia(o) { if (typeof Anuncio !== 'undefined') Anuncio.mostrar({ ic: '⚔️', cor: 'sangue', som: 'boom', seg: 9, ...(Carmesim.dentro() || (typeof ondeDG === 'function' && ondeDG() && (typeof zone === 'undefined' || zone !== 'limiar')) ? {} : { botao: 'Ir para lá', acao: () => { if (typeof Central !== 'undefined' && Central.porta) Central.porta('carmesim'); } }), ...o }); }
  function tique() {
    const c = CV(); if (!c.modo || typeof running === 'undefined' || !running || !online()) { if (el) el.style.display = 'none'; return; }
    if (euEra !== Net.me) { euEra = Net.me; pedT = horaT = 0; horaN = 0; }
    /* a hora que vale é a do servidor (Net.dif), não a do aparelho: sem ela, espera */
    if (Net.dif === undefined || horaN < 1) { if (Date.now() > horaT) { horaT = Date.now() + 4000; horaN += .5; Net.send({ t: 'mvps', ids: [] }); } if (Net.dif === undefined && horaN < 2) return; }
    const ali = Carmesim.dentro(), F = fase(); if (Date.now() > pedT) { pedT = Date.now() + (ali ? 12e3 : 90e3); Net.send({ t: 'dgver', pref: PRE }); }
    if (F === 'chama' && !I.dito.c) { I.dito.c = 1; anuncia({ tag: 'INVASÃO EM 1 MINUTO', titulo: 'Todos ao Abismo Carmesim!', sub: 'O portal vermelho fica no Limiar. Vale para qualquer nível.' }); }
    /* espera o servidor contar em que parte está: quem entra no jogo no meio não recebe aviso de uma invasão que já acabou */
    if (['guarda', 'portao', 'chefe'].includes(F) && !I.dito.g && (I.f.g || Date.now() - I.soube > 5000)) { I.dito.g = 1; if (!ali) anuncia({ tag: 'INVASÃO', titulo: 'A invasão da fortaleza começou!', sub: 'Portal vermelho, no Limiar. Dá para entrar até no meio da luta, de qualquer nível.' }); }
    if (c.modo === 'dia') { const o = ocasiao(), q = o ? (o - agora()) / 60e3 : 99; if (o && q <= 1 && (!I || I.t0 !== o)) { if (I) acaba(); novaI(o); pedT = 0; return; } for (const m of [15, 5]) if (q > m - 1 && q <= m && !ditos[o + '|' + m]) { ditos[o + '|' + m] = 1; anuncia({ tag: `EM ${m} MINUTOS`, titulo: 'A invasão da fortaleza do cristal', sub: `Às ${quando(o).hora}${quando(o).ja}, no Abismo Carmesim, pelo portal vermelho do Limiar. Vale para qualquer nível.` }); } }
    if (c.modo === 'gente' && ali && (!I || (F === 'fim' && espera() <= 0))) { const L = pessoas(); juntos = L.length >= c.minimo ? juntos + .5 : 0; if (juntos >= 3) { const eu = L.map(q => String(q.peer)).sort()[0] === String(Net.me); if (eu || juntos >= 6) { juntos = 0; novaI(Math.round(agora() / 1000 + c.chama) * 1000); cria('g'); } } } else juntos = 0;
    if (I && F === 'fim' && !I.dito.f) { I.dito.f = 1; const v = I.f.b && I.f.b.sei && !I.f.b.vivo; if (ali) { banner(v ? 'A CORPORAÇÃO VOLTOU' : 'A FORTALEZA AGUENTOU'); log(v ? '🔴 <b>Chegou reforço da Corporação</b>, e a fortaleza se fechou de novo em volta do cristal.' : '🔴 <b>A fortaleza aguentou desta vez.</b> A guarda se refez e fechou a ponte. Com mais gente, ela cai.', 'gold'); } acaba(); }
    if (ali && rolando() && S.feito && S.manda !== manda) comeca(); quadro();
  }
  setInterval(() => { try { tique(); } catch (e) { if (!tique.erro) { tique.erro = 1; console.warn('invasao', e); } } }, 500);
  S.fora = () => { acaba(); if (el) el.style.display = 'none'; };
  S.mapa = (mg, a, b, s) => { if (chefe && !chefe.dead) { mg.fillStyle = '#ffd040'; mg.beginPath(); mg.arc(a + (chefe.x - X0) * s, b + (chefe.z - Z0) * s, 4, 0, TAU); mg.fill(); } };
  S.chegou = () => { pedT = 0; if (!CV().modo || !rolando()) return false; banner('⚔️ INVASÃO!'); log('⚔️ <b>A invasão está acontecendo agora.</b> Corra para a ponte e bata junto com todo mundo: o seu nível não importa.', 'gold'); return true; };
  S.convite = eu => { const c = CV(); if (!c.modo) return null; const b = '<br><br><small>Quem cai volta para fora com a vida cheia, sem perder nada.</small>';
    if (rolando()) return `🔴 <b>Estão invadindo!</b> Eu? Eu só cuido do portal, ${eu}. Se você quer descer, desce.${b}`; if (fase() === 'chama') return `🔴 <b>Tem uma multidão lá embaixo, ${eu}.</b> A invasão vai começar já.${b}`;
    return `🔴 <b>Pode olhar, ${eu}. Passar, não.</b><br><br>Lá embaixo está o <b>Cristal Carmesim</b>, com um abismo em volta, uma ponte só, uma muralha e <b>200 guardas</b>. Sozinho, ninguém chegou nem no portão.<br><br>${c.modo === 'gente' ? `Dizem que, com <b>${c.minimo} pessoas ou mais</b> juntas, dá para invadir. Quero ver.` : aviso2()}${b}`; };
  const aviso2 = () => { const o = ocasiao(true); if (!o) return ''; const w = quando(o), r = regra(); return `Só que ${r ? `<b>${r}</b>` : 'tem dia marcado:'} vem todo mundo junto para invadir. A próxima é <b>${w.dia}, às ${w.hora}</b>${w.fuso}. Quero ver.`; };
  /* na chegada ao Abismo e na placa do portal */
  S.recado = () => { if (CV().modo !== 'dia') return ''; const o = ocasiao(true); if (!o) return ''; const w = quando(o); return `<br><br>⚔️ <b>Invasão de todos: ${w.dia}, às ${w.hora}</b>${w.fuso}. Com todo mundo junto, a fortaleza cai.`; };
  if (CONF.modo === 'dia' && regra()) { const d = Carmesim.DG[0], r = regra(); d.lugar = 'Invasão ' + r; d.placa = [r[0].toUpperCase() + r.slice(1), 'invasão de todos']; }
  return { CONF, ocasioes, rede, fase, livre, braco, PESO, get I() { return I; }, get porta() { return porta; }, get chefe() { return chefe; }, meus: () => meus, pessoas, _testa: o => { if (I) acaba(); I = null; forcado = o ? { ...CONF, ...o } : null; if (o && typeof Cos !== 'undefined') Cos.CAT.titulo.items[TIT] = Cos.CAT.titulo.items[TIT] || ['« Invasor do Carmesim »', '🔴', null, { desafio: 'Ajude a derrubar a fortaleza do Abismo Carmesim' }]; }, _t0: t => { if (I) { I.fim += t - I.t0; I.t0 = t; } } };
})();
