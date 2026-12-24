// 🚶 Os mapas acertam o caminho do AUTO e da caça automática? (pedido do Rone, 24/12)
//   node scripts/teste/caminhos.js [nome,nome]     (precisa do sobe.sh ligado; abre um jogo próprio). Nomes: reino, praia, valdora,
//     floresta, vale, cidade, memorias, masmorras, viagem. Sem nome roda tudo (~3 min): em segundo plano.
//   PORTA=9333 node scripts/teste/caminhos.js vale   (usa o jogo já aberto pelo vivo.js)
//   SO=catacumbas node scripts/teste/caminhos.js masmorras   (só as masmorras com esse nome)
//   TRAVA=1 ... mostra por onde o herói passou quando ele não chega
// Para cada mapa: (1) enche o chão a partir da cidade e vê se todo NPC, passagem e bicho está num lugar aonde dá para chegar;
// (2) manda o herói andar sozinho (o AUTO de verdade, com o relógio acelerado) entre pontos distantes e confere se chegou;
// (3) liga a caça automática de verdade e conta bichos por minuto e tempo parado.
const { chromium } = require('playwright'), porta = process.env.PORTA;
const MAPAS = {
  reino: { ini: [-105, 14], ir: [[-20, 30], [120, 80], [178, 14], [128, -40], [-36, -72], [-172, 6]], caca: [[-10, 24], [100, 20]] },
  praia: { ini: [-440, -750], ir: [[-505, -845], [-515, -700], [-326, -760]], caca: [[-510, -720]] },
  valdora: { ini: [-110, -658], ir: [[-12, -728], [85, -785], [134, -706]], caca: [[-20, -720], [70, -770]] },
  floresta: { ini: [366, -738], ir: [[470, -762], [545, -845], [580, -744], [326, -760]], caca: [[430, -770], [545, -838]] },
  vale: { ini: [742, -738], ir: [[850, -760], [900, -864], [960, -700], [720, -742]], caca: [[830, -750], [880, -790]] },
  cidade: { ini: [1084, -752], ir: [[1140, -704], [1250, -708], [1300, -798], [1190, -792], [1076, -758]], caca: [[1140, -704], [1190, -792], [1250, -708]] },
  memorias: { ini: [1452, -752], ir: [[1515, -712], [1594, -750], [1680, -760], [1520, -812], [1448, -758]], caca: [[1515, -712], [1520, -812], [1594, -750]] },
};
const dentro = async ([nome, M]) => {
      const espera = ms => new Promise(f => setTimeout(f, ms)), R = { nome }; dialogOpen = false; if (!window.__semDesenho) { window.__semDesenho = renderer.render.bind(renderer); renderer.render = () => {}; }   /* não desenha: só a lógica */
      P.lv = 250; const poe = (x, z) => { P.x = x; P.z = z; P.y = groundY(x, z); P.vy = 0; camS.x = x; camS.z = z; camS.y = P.y; P.caca = null; P.qGo = null; }; const cura = () => { dialogOpen = false; /* janela que abre sozinha (presença, aviso) para o herói e o teste ficava preso para sempre */ P.hp = P.maxHp = Math.max(P.maxHp || 0, 9e6); P.hp = stats.maxHp(); P.dead = false; P.sp = stats.maxSp(); };
      poe(...M.ini); await espera(900);
      /* 1. chão alcançável, com a mesma folga do AUTO (0,5 m, grade de 1 m) */
      const vis = new Set(), k = (a, c) => a * 100000 + c, f0 = [Math.floor(M.ini[0]), Math.floor(M.ini[1])], fila = [f0]; vis.add(k(...f0)); const lim = { reino: 420 }[nome] || 330;
      for (let i = 0; i < fila.length; i++) { const [a, c] = fila[i]; for (const [d, e] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = a + d, z = c + e; if (vis.has(k(x, z)) || Math.abs(x - f0[0]) > lim || Math.abs(z - f0[1]) > 260 || blocked(x + 0.5, z + 0.5, 0.5)) continue; vis.add(k(x, z)); fila.push([x, z]); } }
      const chega = (x, z, r) => { for (let a = -Math.ceil(r); a <= r; a++) for (let c = -Math.ceil(r); c <= r; c++) if (Math.hypot(a, c) <= r && vis.has(k(Math.floor(x) + a, Math.floor(z) + c))) return true; return false; };
      const daqui = (x, z) => !inTower(z) && zonaMapa(x, z) === zonaMapa(...M.ini); function zonaMapa(x, z) { return z > -300 ? 'r' : x < -250 ? 'p' : x < 250 ? 'v' : x < 650 ? 'f' : x < 1000 ? 'va' : x < 1400 ? 'c' : 'm'; }
      R.chao = vis.size; R.npcRuim = NPCS.filter(n => daqui(n.x, n.z) && !chega(n.x, n.z, 2.6)).map(n => n.name + '@' + n.x.toFixed(0) + ',' + n.z.toFixed(0)); const ms = mobs.filter(m => !m.dead && daqui(m.x, m.z)); R.bichos = ms.length; R.bichoRuim = ms.filter(m => !chega(m.x, m.z, 1.5)).map(m => m.type + '@' + m.x.toFixed(0) + ',' + m.z.toFixed(0)).slice(0, 12); R.nascRuim = ms.filter(m => m.sx !== undefined && !chega(m.sx, m.sz, 1.5)).map(m => m.type + '@' + m.sx.toFixed(0) + ',' + m.sz.toFixed(0)).slice(0, 12);
      /* 2. andar sozinho, com o relógio acelerado (sem bicho por perto) */
      const passo = (n, dt) => { for (let i = 0; i < n; i++) passoJogo(dt); }; const guarda = mobs.splice(0); R.andar = [];
      /* trajetos: os pontos importantes do mapa e mais 24 pares sorteados (sempre os mesmos), de perto e de ponta a ponta */
      let sm = 7; const rd = () => (sm = (sm * 16807) % 2147483647) / 2147483647, chao = fila.map(([a, c]) => [a + 0.5, c + 0.5]), pares = []; { let de = M.ini; for (const q of M.ir) { pares.push([de, q]); de = q; } } const nS = window.__SORTEADOS ?? 24; for (let t = 0; t < 4000 && pares.length < M.ir.length + nS; t++) { const a = chao[Math.floor(rd() * chao.length)], b = chao[Math.floor(rd() * chao.length)]; if (Math.hypot(a[0] - b[0], a[1] - b[1]) > 22 && ![a, b].some(q => Caminho.evita().some(e => Math.hypot(q[0] - e.x, q[1] - e.z) < e.r + 1.5))) pares.push([a, b]); }   /* não sorteia dentro de portal: ali o jogo troca de mapa */
      /* comprimento do melhor caminho possível, para comparar */
      const melhor = (a, b) => { const D = new Map(), q = [[Math.floor(a[0]), Math.floor(a[1])]], alvo = k(Math.floor(b[0]), Math.floor(b[1])); D.set(k(...q[0]), 0); for (let i = 0; i < q.length; i++) { const [x, z] = q[i], d = D.get(k(x, z)); if (k(x, z) === alvo) return d; for (const [e, f] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const n = k(x + e, z + f); if (vis.has(n) && !D.has(n)) { D.set(n, d + (e && f ? 1.41 : 1)); q.push([x + e, z + f]); } } } return 1e9; };
      let bons = 0, lentos = []; for (const [a, b] of pares) { poe(...a); cura(); P.qGo = { x: b[0], z: b[1], name: 'teste' }; autoStart(true); const t0 = time, L = melhor(a, b), vel = (stats.speed ? stats.speed() : 5) || 5, lim2 = Math.min(L, 900) / vel * 2.2 + 14; let min = 1e9, q = 0, ras = []; while (time - t0 < lim2 && AUTO.on) { cura(); passo(5, 0.05); min = Math.min(min, Math.hypot(P.x - b[0], P.z - b[1])); if (++q % 40 === 0) { ras.push([Math.round(P.x), Math.round(P.z)]); await espera(0); } } autoStop(''); const dt = time - t0; if (min < 4.6) { bons++; if (dt > L / vel * 1.5 + 5) lentos.push(`${a.map(Math.round)}>${b.map(Math.round)}: ${dt.toFixed(0)}s (dava em ${(L / vel).toFixed(0)}s)`); } else R.andar.push(`${a.map(Math.round)}>${b.map(Math.round)} PAROU a ${min.toFixed(0)} m, em ${P.x.toFixed(0)},${P.z.toFixed(0)} (caminho de ${L.toFixed(0)} m)` + (window.__TRAVA ? ' ' + JSON.stringify(ras.slice(-6)) : '')); }
      R.trajetos = bons + ' de ' + pares.length + ' chegaram'; R.lentos = lentos.slice(0, 8); mobs.push(...guarda);
      /* 3. caça automática de verdade, 60 s de jogo em cada ponto */
      R.caca = []; for (const [x, z] of M.caca) { poe(x, z); cura(); passo(10, 0.05); const tipos = [...new Set(mobs.filter(m => !m.dead && !m.d.boss && !m.d.world && Math.hypot(m.x - x, m.z - z) < 40).map(m => m.type))]; P.autoCfg = { bichos: tipos.slice(), skills: [], hp: 0, sp: 0, parar: 0, raio: 45, cura: 0 }; const k0 = P.kills || 0, t0 = time; let parado = 0, esperou = 0, px = P.x, pz = P.z, tp = time; const onde = []; AutoCaca.comecar(); if (!AutoCaca.on) { R.caca.push([`${x},${z}`, 'não ligou', tipos.length]); continue; } while (time - t0 < 60 && AutoCaca.on) { cura(); AutoCaca._tick(); passo(2, 0.05); { const m = P.caca; if (m && !m.dead && Math.hypot(m.x - P.x, m.z - P.z) < CLS().range + 1.5) m.hp = Math.min(m.hp, 1); }   /* um golpe basta: o que interessa aqui é chegar nele */ if (time - tp > 2) { if (Math.hypot(P.x - px, P.z - pz) < 0.6 && !(P.caca && Math.hypot(P.caca.x - P.x, P.caca.z - P.z) < CLS().range + 1.5)) { const vivos = mobs.filter(q => !q.dead && !q.invul && tipos.includes(q.type) && Math.hypot(q.x - x, q.z - z) < 43); if (vivos.length) { parado += 2; if (onde.length < 3) onde.push(`${P.x.toFixed(0)},${P.z.toFixed(0)}` + (P.caca ? '>' + P.caca.type + '@' + P.caca.x.toFixed(0) + ',' + P.caca.z.toFixed(0) : ' sem alvo, vivos ' + vivos.length)); } else esperou += 2; } px = P.x; pz = P.z; tp = time; } if (Math.random() < 0.04) await espera(0); } AutoCaca.parar(''); R.caca.push([`${x},${z}`, (P.kills || 0) - k0 + ' abatidos', 'parado ' + parado + 's' + (onde.length ? ' ' + onde.join(' ; ') : ''), tipos.length + ' tipos' + (esperou ? ', ' + esperou + 's esperando bicho renascer' : '')]); }
      return R;
};
/* masmorras: entra em cada andar, liga a caça automática e conta os bichos e o tempo parado */
const masmorras = async () => {
const DG = [...[0, 1, 2, 3, 4].map(i => ['capítulo ' + (i + 1), () => { P.zeny = 1e6; return Capitulos.entrar(i); }]), ...[0, 3, 7, 9].map(i => ['catacumbas ' + (i + 1), () => Catacumba.irPara(i)]), ...[['mina', 'minas'], ['cripta', 'cripta']].map(([n, z]) => [n, async () => { MASMORRAS[z].entrar('solo', 5); for (let k = 0; k < 90; k++) { P.hp = stats.maxHp(); P.dead = false; dialogOpen = false; passoJogo(0.05); } P.hp = stats.maxHp(); P.dead = false; }])];
const espera = ms => new Promise(f => setTimeout(f, ms)); if (!window.__semDesenho) { window.__semDesenho = renderer.render.bind(renderer); renderer.render = () => {}; }
P.lv = 300; const out = [], passo = n => { for (let i = 0; i < n; i++) passoJogo(0.05); };
for (const [n, f] of DG.filter(q => !window.__SO || q[0].includes(window.__SO))) { try { dialogOpen = false; const r = f(); if (r && r.then) await r; for (let w = 0; w < 24; w++) { await espera(150); passo(4); const F0 = floorAt(P.x, P.z); if (F0 && mobs.filter(m => !m.dead && Math.hypot(m.x - F0.x, m.z - F0.z) < F0.r + 5).length > 3 && w > 4) break; } dialogOpen = false; try { closeDialog(); } catch (e) { } const F = floorAt(P.x, P.z), perto = mobs.filter(m => !m.dead && F && Math.hypot(m.x - F.x, m.z - F.z) < F.r + 5);
  /* todos alcançáveis? */ const semCam = perto.filter(m => { const c = Caminho.acha(P.x, P.z, m.x, m.z); return !c || !c.chegou; }).map(m => m.type + '@' + (m.x - F.x).toFixed(0) + ',' + (m.z - F.z).toFixed(0));
  P.autoCfg = { bichos: [...new Set(perto.filter(m => !m.d.world).map(m => m.type))], chefes: true, skills: [], hp: 0, sp: 0, parar: 0, raio: 200, cura: 0 }; const k0 = P.kills || 0, t0 = time; let parado = 0, px = P.x, pz = P.z, tp = time, onde = []; AutoCaca.comecar(); const ligou = AutoCaca.on;
  while (time - t0 < 60 && AutoCaca.on) { P.hp = stats.maxHp(); P.sp = stats.maxSp(); P.dead = false; dialogOpen = false; AutoCaca._tick(); passo(2); const m = P.caca; if (m && !m.dead && Math.hypot(m.x - P.x, m.z - P.z) < CLS().range + 1.5 + (m.d.rad || 0)) m.hp = Math.min(m.hp, 1); if (time - tp > 2) { if (Math.hypot(P.x - px, P.z - pz) < 0.6 && mobs.some(q => !q.dead && !q.invul && P.autoCfg.bichos.includes(q.type) && F && Math.hypot(q.x - F.x, q.z - F.z) < F.r + 5) && !(m && Math.hypot(m.x - P.x, m.z - P.z) < CLS().range + 1.5)) { parado += 2; onde.push((P.x - (F ? F.x : 0)).toFixed(0) + ',' + (P.z - (F ? F.z : 0)).toFixed(0)); } px = P.x; pz = P.z; tp = time; } if (Math.random() < 0.03) await espera(0); }
  AutoCaca.parar(''); out.push([n, zoneOf(P.x, P.z), perto.length + ' bichos', 'sem caminho ' + semCam.length + ' ' + semCam.slice(0, 4).join(' '), ligou ? (P.kills || 0) - k0 + ' abatidos' : 'AUTO não ligou', 'parado ' + parado + 's ' + [...new Set(onde)].slice(0, 4).join(' ')].join(' | ')); } catch (e) { out.push(n + ' ERRO ' + e.message); } }
return out.join('\n');
};
/* viagem: de Solmira até a Porta dos Três Espinhos e de volta, andando sozinho por todas as passagens */
const viagem = async () => {
const VI = [['ida até a Porta', [-100, 14], [1680, -760], 420], ['volta até Solmira', null, [-100, 14], 420]];
const espera = ms => new Promise(f => setTimeout(f, ms)); if (!window.__semDesenho) { window.__semDesenho = renderer.render.bind(renderer); renderer.render = () => {}; }
P.lv = 250; dialogOpen = false; const V = VI, out = [], g = mobs.splice(0);
for (const [n, a, b, max] of V) { if (a) { P.x = a[0]; P.z = a[1]; P.y = groundY(P.x, P.z); P.vy = 0; } P.caca = null; P.qGo = { x: b[0], z: b[1], name: n }; autoStart(true); const t0 = time; let min = 1e9, zs = [], q = 0, ligou = 0; while (time - t0 < max) { P.hp = stats.maxHp(); P.dead = false; dialogOpen = false; for (let i = 0; i < 5; i++) passoJogo(0.05); mobs.length = 0; const z = zoneOf(P.x, P.z); if (zs[zs.length - 1] !== z) zs.push(z); min = Math.min(min, inTower(P.z) ? 1e9 : Math.hypot(P.x - b[0], P.z - b[1])); if (min < 4) break; if (!AUTO.on) { if (ligou++ > 6) break; if (!P.qGo) P.qGo = { x: b[0], z: b[1], name: n }; autoStart(true); } if (++q % 40 === 0) await espera(0); } autoStop(''); out.push([n, min < 4 ? 'chegou' : 'PAROU em ' + P.x.toFixed(0) + ',' + P.z.toFixed(0), Math.round(time - t0) + 's', 'religou ' + ligou, zs.join('>')].join(' | ')); }
mobs.push(...g); return out.join('\n');
};
(async () => {
  const so = process.argv[2], nomes = Object.keys(MAPAS).filter(n => !so || so.split(',').includes(n)); let p, fim;
  if (porta) { const b = await chromium.connectOverCDP('http://localhost:' + porta); p = b.contexts()[0].pages()[0]; fim = () => p.evaluate(() => { if (window.__semDesenho) { renderer.render = window.__semDesenho; window.__semDesenho = null; } }); }
  else { const T = await require('./base').abrir({}); p = T.p; fim = () => T.fim(); }
  if (process.env.SO) await p.evaluate(s => { window.__SO = s; }, process.env.SO);
  if (process.env.TRAVA) await p.evaluate(() => { window.__TRAVA = 1; });
  for (const [n, f] of [['masmorras', masmorras], ['viagem', viagem]]) if (!so || so.split(',').includes(n)) console.log('RES ' + n + '\n' + await p.evaluate(f).catch(e => 'FALHOU ' + String(e.message || e).slice(0, 300)));
  for (const n of nomes) { const t = Date.now(), r = await p.evaluate(dentro, [n, MAPAS[n]]).catch(e => ({ nome: n, falha: String(e.message || e).slice(0, 400) })); console.log('RES', JSON.stringify(r, null, process.env.TRAVA ? 1 : 0), Math.round((Date.now() - t) / 1000) + 's'); }
  await fim(); process.exit(0);
})().catch(e => { console.log('FALHOU', e.message.slice(0, 500)); process.exit(1); });
