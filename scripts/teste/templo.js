// 🏛️ Joga o Templo do Eco Selado inteiro sozinho (24/12): as seis salas, resolvendo cada quebra-cabeça, até o baú.
//   node scripts/teste/templo.js            (precisa do sobe.sh ligado; abre um jogo próprio)
//   PORTA=9333 node scripts/teste/templo.js (usa o jogo já aberto pelo vivo.js)
const { chromium } = require('playwright'), porta = process.env.PORTA;
const joga = async () => {
  const espera = ms => new Promise(f => setTimeout(f, ms)), out = []; P.lv = 200; dialogOpen = false; const E = MASMORRAS.eco; E.entrar('solo', 1); await espera(300);
  const passo = (n = 1) => { for (let i = 0; i < n; i++) { P.hp = stats.maxHp(); P.dead = false; dialogOpen = false; passoJogo(0.05); } }, S = E._salas(), T = () => TEMPLO[E.run.sala], poe = (lx, lz, y = 0) => { P.x = T().x + lx; P.z = T().z + lz; P.y = y; P.vy = 0; P.moving = false; };
  /* anda em linha reta, devagar, deixando o jogo conferir cada passo */
  const anda = (a, b, y = 0) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.35); for (let i = 1; i <= n; i++) { poe(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, y); passo(); } };
  const caminho = (seguro, linhas, cols) => { /* busca em largura pelas casas seguras, da 1ª à última fileira; pula fileira vazia */ const ini = cols.map((_, c) => [0, c]).filter(([r, c]) => seguro.has(r + ',' + c)), fila = ini.map(q => [q]), vis = new Set(ini.map(String)); while (fila.length) { const p = fila.shift(), [r, c] = p[p.length - 1]; if (r === linhas - 1) return p; for (const [a, b] of [[r + 1, c], [r, c - 1], [r, c + 1], [r + 1, c - 1], [r + 1, c + 1], [r + 2, c]]) { if (a === r + 1 && b !== c && linhas === 6) continue; /* na diagonal só na ponte */ if (a === r + 2 && cols.some((_, k) => seguro.has((r + 1) + ',' + k))) continue; const k = a + ',' + b; if (seguro.has(k) && !vis.has(String([a, b]))) { vis.add(String([a, b])); fila.push([...p, [a, b]]); } } } return null; };
  for (let vez = 0; vez < 6 && E.run; vez++) {
    const i = E.run.sala, s = S[i], q0 = E.run.quedas; let nota = ''; P.protT = 0; passo(4);
    if (i === 0) { const cs = [-4.4, -2.2, 0, 2.2, 4.4], rs = [8.8, 6.6, 4.4, 2.2, 0, -2.2], c = caminho(s.seguro, 6, cs); let a = [0, 11.5]; poe(...a); passo(3); const L = [[cs[c[0][1]], 10.4], ...c.map(([r, k]) => [cs[k], rs[r]]), [cs[c[c.length - 1][1]], -4.6]]; for (const b of L) { anda(a, b); a = b; } nota = c.length + ' placas'; }
    else if (i === 1) { anda([0, 12], [0, 9]); P.protT = time + 60; anda([0, 9], [0, -10]); P.protT = 0; }
    else if (i === 2) { for (const k of s.ordem) { const p = s.pads[k]; poe(0, 0); passo(3); poe(p.x, p.z); passo(14); } nota = s.prox + ' de 4'; }
    else if (i === 3) { /* tenta as 16 combinações de espelho, pisando nas placas */ let ok = false; for (let m = 0; m < 16 && !ok; m++) { for (const e of s.esp) { if (((m >> e.k) & 1) !== e.est) { poe(e.x, e.z + 1.6); passo(2); poe(e.x, e.z + 3.4 > 14 ? 13.9 : e.z + 3.2); passo(2); } } ok = s.aberta; } nota = s.raios.length + ' raios'; }
    else if (i === 4) { const cs = [-3, 0, 3], rs = [8, 5.9, 3.8, 1.7, -0.4, -2.5, -4.6, -6.7], c = caminho(s.firmes, 8, cs); let a = [cs[c[0][1]], 11]; poe(...a); passo(3); let ult = -1; for (const [r, k] of c) { const b = [cs[k], rs[r]]; anda(a, b, r - ult > 1 ? 1.2 : 0); poe(...b); passo(2); a = b; ult = r; } anda(a, [a[0], -9.2]); nota = c.length + ' pedras'; }
    else { passo(10); for (const p of s.pil) { poe(p.x, p.z); passo(24); } const g = s.guardiao; nota = 'escudo ' + (g && !g.invul ? 'caiu' : 'NÃO caiu') + ', corpo ' + (g && g.model.h ? g.model.h.toFixed(1) : '?'); await espera(200); if (g) { g.hp = 1; g.invul = false; for (let k = 0; k < 400 && !g.dead; k++) { poe(g.x - T().x, g.z - T().z + 1.6); P.target = g; if (k > 2) killMob(g); passo(); } } passo(10); poe(0, -8.4); passo(20); nota += ', baú ' + (s.bauAberto ? 'aberto' : 'FECHADO'); }
    passo(4); out.push(`sala ${i + 1}: ${s.aberta ? 'aberta' : 'FECHADA'} · quedas ${E.run ? E.run.quedas - q0 : '?'} · ${nota}`); if (!s.aberta) break; await espera(60); poe(0, -12.4); passo(30); poe(0, -13.3); passo(4);
  }
  return out.join('\n') + '\nterminou em ' + zoneOf(P.x, P.z);
};
(async () => { let p, fim; if (porta) { const b = await chromium.connectOverCDP('http://localhost:' + porta); p = b.contexts()[0].pages()[0]; fim = () => { }; } else { const T = await require('./base').abrir({}); p = T.p; fim = async () => { if (T.errs && T.errs.length) console.log('ERROS', T.errs.join(' | ')); await T.fim(); }; }
  console.log('RES\n' + await p.evaluate(joga).catch(e => 'FALHOU ' + String(e.message || e).slice(0, 500))); await fim(); process.exit(0); })().catch(e => { console.log('FALHOU', e.message.slice(0, 400)); process.exit(1); });
