// 🔎 Página travada num laço? Mostra em que linha ela está (24/12). O teste precisa ter aberto o jogo com DEPURA=porta (ou PORTA):
//   DEPURA=9444 node scripts/teste/caminhos.js reino &      node scripts/teste/onde.js 9444 [vezes]
const http = require('http'), porta = process.argv[2] || 9333, vezes = +(process.argv[3] || 3);
http.get(`http://localhost:${porta}/json`, r => { let t = ''; r.on('data', d => t += d); r.on('end', () => {
  const alvo = JSON.parse(t).find(a => a.type === 'page'), ws = new WebSocket(alvo.webSocketDebuggerUrl); let id = 0, n = 0; const S = {}, manda = (m, p) => ws.send(JSON.stringify({ id: ++id, method: m, params: p }));
  ws.onopen = () => { manda('Debugger.enable'); setTimeout(() => manda('Debugger.pause'), 300); };
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.method === 'Debugger.scriptParsed') S[m.params.scriptId] = m.params.url;
    if (m.method === 'Debugger.paused') { console.log('--- parada ' + ++n); for (const f of m.params.callFrames.slice(0, 9)) console.log((f.functionName || '(sem nome)') + '  ' + (S[f.location.scriptId] || '').split('/').pop().split('?')[0] + ':' + (f.location.lineNumber + 1) + ':' + f.location.columnNumber); manda('Debugger.resume'); if (n >= vezes) setTimeout(() => process.exit(0), 200); else setTimeout(() => manda('Debugger.pause'), 400); } };
  setTimeout(() => { console.log('sem resposta (a página pode estar parada de outro jeito)'); process.exit(1); }, 15000); }); }).on('error', e => { console.log('FALHOU', e.message); process.exit(1); });
