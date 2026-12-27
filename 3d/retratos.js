// =====================================================================
//  🗣️ Quem fala aparece ao lado da conversa (25/12). O busto de cada NPC é uma foto do modelo dele (scripts/retratos_npc.js);
//  os personagens do livro usam a mesma figura dos outros jogos do Rone (kit-kravenox/personagens, do Quadros do Cisma).
//  A janela de conversa (#dialog) é a mesma de sempre: aqui só se põe a figura encostada nela, por cima da beirada da esquerda.
//    Retratos.de(nome)      endereço da figura, ou null
//    Retratos.fala(titulo)  chamado por dialog(): "💬 Mestra Odete" → mostra a Mestra Odete
// =====================================================================
'use strict';
const Retratos = (() => {
  const TEM = {"Mestra Odete":"mestra-odete","Irmã Celina":"irma-celina","Pregoeiro Anselmo":"pregoeiro-anselmo","Mercador Bento":"mercador-bento","Guarda Tobias":"guarda-tobias","Comandante Varek":"comandante-varek","Mestre Brakus":"mestre-brakus","Estudiosa Ilka":"estudiosa-ilka","Cartomante Zaíra":"cartomante-zaira","Guia de Viagem Lúcio":"guia-de-viagem-lucio","Ludivicki":"ludivicki","Caçadora Ivanna":"cacadora-ivanna","Curandeira Samira":"curandeira-samira","Mercador Farid":"mercador-farid","Guia de Viagem Nadira":"guia-de-viagem-nadira","Anciã Zahra":"ancia-zahra","Rivas":"rivas","Vigia Morvan":"vigia-morvan","Curandeira Ilsa":"curandeira-ilsa","Mercador Dravo":"mercador-dravo","Guia de Viagem Bram":"guia-de-viagem-bram","Imperio":"imperio","Arauto Vex":"arauto-vex","Arlen, o Refugiado":"arlen-o-refugiado","Curandeira Wenna":"curandeira-wenna","Mascate Iara":"mascate-iara","Guia de Viagem Tessa":"guia-de-viagem-tessa","Balhulk":"balhulk","Skye":"skye","Velha Brígida":"velha-brigida","Lira":"lira","Eremita Odila":"eremita-odila","Mascate Corvo":"mascate-corvo","Guia de Viagem Ione":"guia-de-viagem-ione","Andarilho Teodor":"andarilho-teodor","Michel Temmer":"michel-temmer","Mórbio, o Coveiro":"morbio-o-coveiro","Nosferatur":"nosferatur","Curandeira Marisa":"curandeira-marisa","Peixeiro Bené":"peixeiro-bene","Guia de Viagem Davi":"guia-de-viagem-davi","Pescador Zé do Mar":"pescador-ze-do-mar","Faroleira Rosa":"faroleira-rosa","Coveira Maren":"coveira-maren","Curandeira Brisa":"curandeira-brisa","Mascate Osvaldo":"mascate-osvaldo","Guia de Viagem Tália":"guia-de-viagem-talia","Vigia Severo":"vigia-severo","Will Sacer":"will-sacer","Náufraga Ilene":"naufraga-ilene","Curandeira Nádia":"curandeira-nadia","Mascate Teodoro":"mascate-teodoro","Guia de Viagem Elói":"guia-de-viagem-eloi","Vidente Oren":"vidente-oren","Urakin Star":"urakin-star","Guardiã Ondina":"guardia-ondina","Curandeira Iara":"curandeira-iara","Mascate Tobias do Rio":"mascate-tobias-do-rio","Guia de Viagem Caio":"guia-de-viagem-caio","Fazendeira Dália":"fazendeira-dalia","Viajante Perdido":"viajante-perdido","Eco Sussurrante":"eco-sussurrante","Guarda Bertoldo":"guarda-bertoldo","Capitão da Guarda de Auren":"capitao-da-guarda-de-auren","Criada Matilde":"criada-matilde","Cozinheiro Godofredo":"cozinheiro-godofredo","Bibliotecário Anselmo":"bibliotecario-anselmo","Bobo da Corte":"bobo-da-corte","Governanta Clara":"governanta-clara","Mestre de Obras Tibério":"mestre-de-obras-tiberio","Mercador Orlo":"mercador-orlo","Guarda da Cidade":"guarda-da-cidade","Aster":"aster","A Velha do Templo":"a-velha-do-templo","O Bibliotecário":"o-bibliotecario","A Mulher sem Rosto":"a-mulher-sem-rosto","Liora":"liora","Ferreiro Doran":"ferreiro-doran"};   /* gerado */
  const APELIDO = { 'Bobo da Corte Pipo': 'Bobo da Corte', 'Fazendeira Dália': 'Fazendeira Dália', 'Encomenda do dia': 'Fazendeira Dália' };   /* título da janela → de quem é a figura */
  const sem = t => String(t || '').replace(/<[^>]*>/g, '').replace(/^[^\p{L}]+/u, '').trim();
  const nomeDe = t => { const n = sem(t), k = APELIDO[n] || n; return TEM[k] ? k : null; };
  const de = nome => { const k = nomeDe(nome); return k ? `${window.GAME_BASE || ''}arte/falas/${TEM[k]}.webp` : null; };
  let el = null, quem = null, obs = null; const larg = {};
  /* onde começa e acaba o desenho dentro da figura (de 0 a 1): os braços abertos de um ocupam a figura toda, outro é estreito */
  function lados(im) {
    const k = im.src; if (larg[k]) return larg[k]; if (!im.complete || !im.naturalWidth) return [.02, .98];
    try { const c = document.createElement('canvas'), W = c.width = 60, A = c.height = 87, g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0, W, A); const p = g.getImageData(0, 0, W, A).data; let a = W, b = 0;
      for (let y = 0; y < A; y++) for (let x = 0; x < W; x++) if (p[(y * W + x) * 4 + 3] > 40) { if (x < a) a = x; if (x > b) b = x; } return larg[k] = b > a ? [a / W, (b + 1) / W] : [0, 1]; } catch (e) { return larg[k] = [0, 1]; }
  }
  /* a figura fica AO LADO da janela, e as duas juntas no meio da tela: só 8 px dela passam por trás da borda, onde não há letra. Tudo medido na régua do próprio #hud (enc-sonda, 100 px),
     porque ele tem "zoom" (barra.js): com a medida da tela, no computador (120% ou 135%) a figura ia parar em cima do texto (foto do Rone, 27/12) */
  function lugar() {
    const d = document.getElementById('dialog'), h = document.getElementById('hud'); if (!el || !quem || !d || !h || d.classList.contains('hidden')) return;
    let s = document.getElementById('enc-sonda'); if (!s) { s = document.createElement('div'); s.id = 'enc-sonda'; s.style.cssText = 'position:absolute;left:0;top:0;width:100px;height:1px;visibility:hidden;pointer-events:none'; h.appendChild(s); }
    const o = s.getBoundingClientRect(), k = o.width / 100, H = h.getBoundingClientRect(), r = d.getBoundingClientRect(); if (!(k > 0) || !r.width) return;
    const W = H.width / k, A = H.height / k, w = r.width / k, base = (r.bottom - o.top) / k, [a, b] = lados(el.querySelector('img')), SOB = 8, M = 8;
    let L = Math.min(W * .27, A * .6, 270); const livre = W - w - M * 2 + SOB; if (L * (b - a) > livre) L = livre / (b - a);   /* tela estreita: a figura encolhe; sem lugar nenhum, some */
    const cabe = L > 70; el.classList.toggle('sem-lugar', !cabe); const v = cabe ? L * (b - a) : 0, dx = cabe ? Math.min((v - SOB) / 2, (W - w) / 2 - M) : 0, esq = (W - w) / 2 + dx, alt = L * 520 / 360;
    d.style.setProperty('--ret-dx', dx.toFixed(1) + 'px'); if (!cabe) return;
    el.style.width = L + 'px'; el.style.height = alt + 'px'; el.style.left = esq + SOB - L * b + 'px'; el.style.top = Math.max(2, Math.min(base + 2, A) - alt) + 'px';
  }
  function fala(titulo) {
    const d = document.getElementById('dialog'), k = nomeDe(titulo); if (!d) return; d.classList.toggle('com-retrato', !!k); const t = d.querySelector('.wt'); if (t && t.firstChild && t.firstChild.nodeType === 3) { const f = typeof Placas !== 'undefined' && Placas.funcao(k || sem(titulo)); if (k || f) t.firstChild.nodeValue = sem(t.firstChild.nodeValue);   /* com a figura ou a função, o balãozinho do título sobra */ if (f) { const s = document.createElement('small'); s.className = 'dlg-papel'; s.style.color = f[1]; s.textContent = f[0]; t.insertBefore(s, t.firstChild.nextSibling); } }
    if (!k) { some(); return; }
    if (!el) { el = document.createElement('div'); el.id = 'dlg-retrato'; el.innerHTML = '<i></i><img alt="">'; d.after(el); addEventListener('resize', lugar); if (typeof ResizeObserver !== 'undefined') { obs = new ResizeObserver(lugar); obs.observe(d); } }
    if (quem !== k) { quem = k; const im = el.querySelector('img'); im.onload = lugar; im.src = de(k); el.classList.remove('entra'); void el.offsetWidth; el.classList.add('entra'); } lugar(); requestAnimationFrame(lugar);
  }
  function some() { quem = null; if (el) el.classList.remove('entra'); }
  return { de, fala, some, lugar, lados, TEM, get quem() { return quem; } };
})();
