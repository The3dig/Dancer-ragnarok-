// Guarda o jogo no aparelho (gerado por scripts/site/lista.py; não editar no site: o modelo é Dancer/scripts/site/sw_modelo.js).
//  - Cada arquivo é guardado com a impressão digital dele (lista.json). Abrir o jogo não vai à internet: sai tudo do aparelho.
//  - Versão nova: ao abrir, confere este arquivinho; se mudou, mostra "Atualizando", baixa SÓ o que mudou e abre a nova.
//  - Imagens, modelos e sons vêm quando são usados pela primeira vez e ficam guardados até mudarem.
//  - Músicas e vídeos ficam com o navegador (o iPhone não toca mídia guardada aqui).
const VERSAO = '@VERSAO@', IMPRESSAO = '@IMPRESSAO@', CACHE = 'kvx-arquivos-1';
const BASE = new URL('./', self.location).href, EH_MUSICA = p => /(^|\/)(musica|video)\//.test(p), chave = (p, h) => BASE + p + '?h=' + h;
let LISTA = null;
async function lista() {
  if (LISTA) return LISTA; const c = await caches.open(CACHE), k = chave('lista.json', IMPRESSAO); let r = await c.match(k);
  if (!r) { r = await fetch(k, { cache: 'no-store' }); if (!r.ok) throw new Error('lista'); await c.put(k, r.clone()); }
  return LISTA = await r.json();   /* { c: { código: impressão }, a: { arte: impressão } } */
}
async function digital(r) { const b = await crypto.subtle.digest('SHA-1', await r.arrayBuffer()); return [...new Uint8Array(b)].slice(0, 5).map(x => x.toString(16).padStart(2, '0')).join(''); }
/* o arquivo desta versão: do aparelho ou, se ainda não está lá, da internet */
async function pega(p, h) {
  const c = await caches.open(CACHE), k = chave(p, h), tem = await c.match(k); if (tem) return tem;
  /* na 1ª visita a página baixou antes deste guardador existir: aproveita o que o navegador já tem, se for o certo */
  try { const v = await fetch(BASE + p, { cache: 'only-if-cached', mode: 'same-origin' }); if (v.ok && v.status === 200 && await digital(v.clone()) === h) { c.put(k, v.clone()).catch(() => { }); return v; } } catch (e) { }
  const r = await fetch(k); if (r.ok && r.status === 200) c.put(k, r.clone()).catch(() => { }); return r;
}
/* na instalação: aproveita o que o navegador ou a versão antiga já baixaram (confere pela impressão digital) antes de ir à internet */
async function garante(c, p, h) {
  const k = chave(p, h); if (await c.match(k)) return 0;
  for (const acha of [() => caches.match(BASE + p, { ignoreSearch: true }), () => fetch(BASE + p, { cache: 'force-cache' })]) { try { const r = await acha(); if (r && r.ok && await digital(r.clone()) === h) { await c.put(k, r); return 0; } } catch (e) { } }
  const r = await fetch(k, { cache: 'no-store' }); if (!r.ok) throw new Error(p + ' ' + r.status); const n = +(r.headers.get('content-length') || 0); await c.put(k, r); return n;
}
async function conta(m) { for (const cl of await self.clients.matchAll({ includeUncontrolled: true, type: 'window' })) cl.postMessage(m); }
self.addEventListener('install', e => e.waitUntil((async () => {
  const L = await lista(), c = await caches.open(CACHE), falta = []; for (const [p, h] of Object.entries(L.c)) if (!(await c.match(chave(p, h)))) falta.push([p, h]);
  let i = 0, feitos = 0; await conta({ kvx: 'baixa', feitos, total: falta.length }); const vai = async () => { while (i < falta.length) { const [p, h] = falta[i++]; await garante(c, p, h); feitos++; if (feitos % 3 === 0 || feitos === falta.length) await conta({ kvx: 'baixa', feitos, total: falta.length }); } }; await Promise.all(Array.from({ length: 8 }, vai));
  /* primeira vez com este guardador: traz da versão antiga as imagens que não mudaram, em vez de baixar de novo */
  for (const n of await caches.keys()) if (/^kravenox-mmo/.test(n)) { const v = await caches.open(n); for (const q of await v.keys()) { try { const p = decodeURIComponent(q.url.slice(BASE.length).split('?')[0]), h = q.url.startsWith(BASE) && L.a[p]; if (!h || await c.match(chave(p, h))) continue; const r = await v.match(q); if (r && r.ok && await digital(r.clone()) === h) await c.put(chave(p, h), r); } catch (x) { } } }
  await self.skipWaiting();
})()));
self.addEventListener('activate', e => e.waitUntil((async () => {
  await self.clients.claim(); const L = await lista(), c = await caches.open(CACHE);
  for (const n of await caches.keys()) if (n !== CACHE && /^kravenox-mmo/.test(n)) await caches.delete(n);   /* só os guardados antigos deste jogo (o mesmo endereço tem outros jogos) */
  for (const q of await c.keys()) { const u = new URL(q.url), p = decodeURIComponent(q.url.slice(BASE.length).split('?')[0]), h = u.searchParams.get('h'); if (p === 'lista.json' ? h !== IMPRESSAO : (L.c[p] || L.a[p]) !== h) await c.delete(q); }   /* joga fora o que mudou ou saiu do jogo */
})()));
/* saiu versão nova? (resposta em até 1,5 s; sem internet ou internet ruim, abre a que está no aparelho) */
async function temNova() {
  try { const t = await Promise.race([fetch(BASE + 'sw.js', { cache: 'no-store' }).then(r => r.ok ? r.text() : ''), new Promise(f => setTimeout(() => f(''), 1500))]); const m = t.match(/const VERSAO = '([^']+)'/); return !!m && m[1] !== VERSAO; } catch (e) { return false; }
}
const ATUALIZA = `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>Reino Quebrado Online</title><style>
html,body{margin:0;height:100%;background:radial-gradient(ellipse at 50% 38%,#2c1a4c,#0a0614 70%);color:#f3e6c8;font-family:Georgia,serif;display:flex;align-items:center;justify-content:center;text-align:center}
b{display:block;font-size:26px;letter-spacing:2px;color:#f2c86a;text-shadow:0 2px 12px rgba(242,160,60,.45);margin-bottom:6px}p{margin:6px 0 16px;font-size:15px;color:#d8cce8}
.t{width:min(300px,70vw);height:10px;border-radius:6px;background:rgba(255,255,255,.12);overflow:hidden;margin:0 auto;border:1px solid rgba(242,200,106,.4)}.t i{display:block;height:100%;width:4%;background:linear-gradient(90deg,#c98a2c,#ffe09a);transition:width .25s}small{display:block;margin-top:10px;color:#9a8cb0;font-size:12px}
</style></head><body><div><b>REINO QUEBRADO</b><p>Atualizando o jogo</p><div class="t"><i></i></div><small>Baixando só o que mudou</small></div><script>
var s=navigator.serviceWorker,i=document.querySelector('i'),m=document.querySelector('small'),foi=false;function abre(){if(foi)return;foi=true;var u=new URL(location.href);u.searchParams.set('jafoi','1');u.searchParams.set('r',Date.now().toString(36));location.replace(u.href)}
s.addEventListener('controllerchange',function(){i.style.width='100%';abre(false)});s.addEventListener('message',function(e){var d=e.data||{};if(d.kvx==='baixa'){i.style.width=(d.total?Math.max(4,Math.round(d.feitos/d.total*100)):100)+'%';if(d.total)m.textContent='Baixando só o que mudou: '+d.feitos+' de '+d.total}});
s.getRegistration().then(function(r){return r?r.update():abre(true)}).catch(function(){abre(true)});setTimeout(function(){abre(true)},45000);
</script></body></html>`;
self.addEventListener('fetch', e => {
  const q = e.request; if (q.method !== 'GET' || !q.url.startsWith(BASE)) return; let p = decodeURIComponent(q.url.slice(BASE.length).split(/[?#]/)[0]); if (EH_MUSICA(p) || p === 'sw.js' || p === 'lista.json') return; if (!p || p.endsWith('/')) p += 'index.html';
  e.respondWith((async () => {
    if (q.mode === 'navigate' && !/[?&]jafoi=1/.test(q.url) && await temNova()) return new Response(ATUALIZA, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } });
    let h = null; try { const L = await lista(); h = L.c[p] || L.a[p]; } catch (x) { }
    if (h) { try { return await pega(p, h); } catch (x) { const v = await caches.match(BASE + p, { ignoreSearch: true }); if (v) return v; throw x; } }
    return fetch(q);
  })());
});
