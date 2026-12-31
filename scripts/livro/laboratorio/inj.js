(() => { const q = new URLSearchParams(location.search);
 if (q.get('cel')) { window.ontouchstart = null; const m0 = window.matchMedia.bind(window); window.matchMedia = s => /coarse/.test(s) ? { matches: true, media: s, addEventListener() {}, addListener() {}, removeEventListener() {}, removeListener() {} } : m0(s); try { Object.defineProperty(navigator, 'maxTouchPoints', { get: () => 5 }); } catch (e) {} }
 window.VITRINE_MS = 6000; localStorage.setItem('kvx_abertura', '2'); localStorage.setItem('reino-tela-antiga', '1');
 window.__labE = []; addEventListener('error', e => window.__labE.push((e.message || '') + ' ' + (e.filename || '').split('/').pop() + ':' + e.lineno)); addEventListener('unhandledrejection', e => window.__labE.push('promessa ' + (e.reason && e.reason.message || e.reason)));
 const w0 = console.warn; console.warn = (...a) => { window.__labE.push('aviso ' + a.map(String).join(' ').slice(0, 200)); w0(...a); };
})();
/* servidor de mentira: abre a conexão, diz quem sou e põe um amigo por perto */
window.__env = []; window.WebSocket = class { constructor(u) { this.url = u; setTimeout(() => { this.readyState = 1; this.onopen && this.onopen({}); this.diz({ t: 'eu', peer: 'eu1' }); this.diz({ t: 'todos', peers: [{ peer: 'lu1', s: window.__amigo() }] }); }, 50); } diz(o) { this.onmessage && this.onmessage({ data: JSON.stringify(o) }); } send(t) { let m; try { m = JSON.parse(t); } catch (e) { return; } if (m.t === 'p') { window.__env = m.s; } } close() { } };
window.__amigo = () => ({ n: 'Ludi', lv: 126, x: 1.6, z: 9.5, y: 0, f: 0, st: 'i', k: 0, hp: 88, rk: 5, gt: 'OLD', ct: '« Lenda Viva »', look: { race: 'humano', cls: 'lyra', gender: 'f', hair: 0, skin: 0, fase: 5 } });
