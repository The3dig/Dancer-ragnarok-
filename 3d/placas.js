// =====================================================================
//  🪧 O que cada NPC faz (o Rone, 25/12: "os npc não dá pra saber qual faz o que"). De longe, o ícone pintado em cima da cabeça; de
//  perto, uma placa com o ícone, o nome e a função. A mesma função aparece embaixo do nome na janela de conversa (retratos.js).
//    Placas.funcao(nome)  → [texto, cor] ou null
//  31/12 (o Rone: "achar npc de teleporte das cidades ou pro limiar está difícil acho q a gente podia identificar mais"): quem leva a outro
//  lugar (Guia de Viagem e Mórbio) tem um facho de luz e uma placa grande que se lê do outro lado da praça; loja, cura, forja e os outros
//  serviços têm o nome embaixo do ícone. A mesma ordem vale na lista do mapa: primeiro quem leva, depois os serviços.
//    Placas.lista(npcs, titulo) → a lista do mapa, separada por função      Placas.leva(n) → a placa grande de quem leva, ou null
// =====================================================================
'use strict';
const Placas = (() => {
  /* tipo: [o que está escrito, ícone (pasta arte/), cor] */
  const TIPO = {
    historia: ['Missões da história', 'npc/pergaminho', '#ffd870'], loja: ['Loja de poções', 'npc/pocao', '#9af0a8'], cura: ['Cura', 'npc/coracao', '#ffa8b8'], forja: ['Forja e refino', 'npc/bigorna', '#ffb070'], viagem: ['Viagem e Limiar', 'npc/mapa', '#5ff2c4'],
    guerra: ['Guerra de Guildas', 'npc/castelo', '#ffb0a0'], arena: ['Arena de Duelos', 'npc/espadas', '#b8d8ff'], templo: ['Templo do Eco Selado', 'npc/templo', '#a8ecf4'], cartas: ['Cripta das Cartas', 'npc/cartas', '#dcb0ff'], leilao: ['Leilão', 'npc/balanca', '#ffc070'], desafio: ['Desafios e prêmios', 'npc/trofeu', '#ffcf60'],
    evolucao: ['Evolução de classe', 'npc/estrelas', '#c0b0ff'], pesca: ['Pesca', 'npc/pesca', '#9ae0f0'], sitio: ['Sítio: plantar e criar', 'npc/broto', '#a8f090'], cata: ['Limiar e Catacumbas', 'npc/caveira', '#d0a0ff'], moveis: ['Casa e móveis', 'npc/poltrona', '#ffc890'], raro: ['Itens raros', 'npc/mala', '#ffd870'],
  };
  const POR_ID = { master: 'historia', guard: 'historia', elder: 'historia', refugee: 'historia', lira: 'historia', maren: 'historia', ilene: 'historia', ondina: 'historia', faroleira: 'historia', shop: 'loja', healer: 'cura', smith: 'forja', warp: 'viagem', guerra: 'guerra', arena: 'arena', templo: 'templo', cartas: 'cartas', leilao: 'leilao', desafio: 'desafio', nosferatur: 'desafio', watch: 'evolucao', pescador: 'pesca', farm: 'sitio', cata: 'cata' };
  const POR_NOME = { 'Mestre de Obras Tibério': 'moveis', 'Governanta Clara': 'moveis', 'Mercador Orlo': 'raro', 'Fazendeira Dália': 'sitio', 'Mórbio, o Coveiro': 'cata' };
  const tipoDe = n => POR_NOME[n.name] || POR_ID[n.id] || null, porNome = nome => { const n = typeof NPCS !== 'undefined' && NPCS.find(q => q.name === nome); return POR_NOME[nome] || (n && POR_ID[n.id]) || null; };
  const funcao = nome => { const t = porNome(nome); return t ? [TIPO[t][0], TIPO[t][2]] : null; };

  const tipoN = n => n.tipoP === undefined ? tipoDe(n) : n.tipoP, LEVA = { viagem: 'Viagem e Limiar', cata: 'Limiar' }, CURTO = { loja: 'Loja', cura: 'Cura', forja: 'Forja', leilao: 'Leilão', raro: 'Itens raros', cartas: 'Cartas', moveis: 'Móveis', evolucao: 'Evolução' };
  const GRUPOS = [['Viagem e Limiar', ['viagem', 'cata']], ['Lojas e serviços', ['loja', 'cura', 'forja', 'leilao', 'raro', 'cartas', 'moveis']], ['Missões e desafios', ['evolucao', 'historia', 'desafio']], ['Outros', null]];

  // ---------------- as duas figuras: o ícone (dividido por todos do mesmo tipo) e a placa escrita (uma para cada um, só enquanto está perto)
  const IM = {}, ICO = {}, img = a => IM[a] || (IM[a] = new Promise((ok, erro) => { const i = new Image(), u = (window.GAME_BASE || '') + 'arte/' + a + '.webp'; let v = 0; i.onload = () => ok(i); i.onerror = () => { if (v++ < 4) setTimeout(() => { i.src = u + '?vez=' + v; }, 2500 * v); else erro(); }; i.src = u; }));   /* 31/12: falhou a internet? pede de novo, senão a roda ficava vazia em cima do NPC */
  const redondo = (x, i, cx, cy, r, cor) => { x.save(); x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fillStyle = '#17102a'; x.fill(); x.clip(); x.drawImage(i, cx - r, cy - r, r * 2, r * 2); x.restore(); x.lineWidth = r * .11; x.strokeStyle = '#3a240c'; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.stroke(); x.lineWidth = r * .07; x.strokeStyle = cor; x.beginPath(); x.arc(cx, cy, r * .97, 0, 7); x.stroke(); };
  const mat = t => somePerto(new THREE.SpriteMaterial({ map: t, depthTest: true, depthWrite: false, fog: false, toneMapped: false, transparent: true })), textura = c => { const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; return t; };   /* com mipmaps: de longe o ícone não fica serrilhado */
  const escrito = (x, t, cx, y, fs, cor) => { x.font = `900 ${fs}px Nunito, sans-serif`; x.textAlign = 'center'; x.lineJoin = 'round'; x.lineWidth = fs * .26; x.strokeStyle = 'rgba(16,8,26,.95)'; x.strokeText(t, cx, y); x.fillStyle = cor; x.fillText(t, cx, y); };
  function icone(tipo) { if (!ICO[tipo]) { const c = document.createElement('canvas'); c.width = c.height = 128; const t = textura(c); ICO[tipo] = mat(t); const nm = CURTO[tipo]; if (nm) { c.width = 256; c.height = 176; } ICO[tipo].userData.p = nm ? [2, 1.375] : [1, 1]; img(TIPO[tipo][1]).then(i => { const x = c.getContext('2d'); redondo(x, i, c.width / 2, 62, 56, TIPO[tipo][2]); if (nm) escrito(x, nm, 128, 160, 42, TIPO[tipo][2]); t.needsUpdate = true; }).catch(() => { }); } const s = new THREE.Sprite(ICO[tipo]); s.center.set(.5, 0); return s; }
  // ---------------- 🔦 quem leva a outro lugar: o facho de luz e o anel no chão
  const FAR = {}; function farol(n, tipo) {
    if (!FAR[tipo]) {
      const cor = TIPO[tipo][2];
      const f = document.createElement('canvas'); f.width = 64; f.height = 256; { const x = f.getContext('2d'), q = x.createLinearGradient(0, 0, 0, 256); q.addColorStop(0, 'rgba(255,255,255,0)'); q.addColorStop(.35, 'rgba(255,255,255,.4)'); q.addColorStop(1, 'rgba(255,255,255,.95)'); x.fillStyle = q; x.fillRect(0, 0, 64, 256); const l = x.createLinearGradient(0, 0, 64, 0); l.addColorStop(0, 'rgba(0,0,0,1)'); l.addColorStop(.5, 'rgba(0,0,0,0)'); l.addColorStop(1, 'rgba(0,0,0,1)'); x.globalCompositeOperation = 'destination-out'; x.fillStyle = l; x.fillRect(0, 0, 64, 256); }
      const an = document.createElement('canvas'); an.width = an.height = 128; { const x = an.getContext('2d'), q = x.createRadialGradient(64, 64, 20, 64, 64, 63); q.addColorStop(0, 'rgba(255,255,255,.1)'); q.addColorStop(.72, 'rgba(255,255,255,.25)'); q.addColorStop(.86, 'rgba(255,255,255,1)'); q.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = q; x.fillRect(0, 0, 128, 128); }
      const luz = (tx, op) => new THREE.MeshBasicMaterial({ map: textura(tx), color: cor, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false, toneMapped: false });
      FAR[tipo] = { facho: somePerto(luz(f, .62)), anel: luz(an, .8), gF: new THREE.PlaneGeometry(2.3, 15).translate(0, 7.5, 0), gA: new THREE.PlaneGeometry(4.2, 4.2).rotateX(-Math.PI / 2) };
    }
    const F = FAR[tipo], g = new THREE.Group(), f = new THREE.Mesh(F.gF, F.facho), a = new THREE.Mesh(F.gA, F.anel); f.renderOrder = 6; a.position.y = .09; g.add(f, a); g.userData = { f }; scene.add(g); return g;
  }
  const semFarol = n => { if (n.farol) { scene.remove(n.farol); n.farol = null; } };
  /* de perto: texto de verdade na tela (nítido no celular e nunca atrás do quadro de avisos ou do poste; os prints do Rone, 25/12) */
  const PERTO = 17, MAX = 7; function escreve(n, tipo) {
    const [txt, arq, cor] = TIPO[tipo], e = document.createElement('div'); e.className = 'npc-pl'; e.style.setProperty('--c', cor); const i = document.createElement('img'), s = document.createElement('span'), b = document.createElement('b'), m = document.createElement('small'); i.alt = ''; i.src = (window.GAME_BASE || '') + 'arte/' + arq + '.webp'; b.textContent = n.name; m.textContent = txt; s.append(b, m); e.append(i, s); document.getElementById('labels').appendChild(e); return e;
  }
  /* a cada quadro: põe cada placa em cima da cabeça do dono; as que se encavalam sobem um degrau */
  function segue() {
    guias(performance.now()); const L = []; for (const n of NPCS) if (n.placaT) { n.plR = null; /* onde a placa está na tela: o clique nela é clique na pessoa (soMouse, game3d.js) */ const d = Math.hypot(n.x - P.x, n.z - P.z), s = n.placaPerto && !n.hidden ? toScreen(n.x, (n.g ? n.g.position.y : groundY(n.x, n.z)) + (n.bangY || 2.3) + .08, n.z) : null; if (!s || !s.vis || s.x < -60 || s.x > VW + 60) { if (n.placaT.style.display !== 'none') n.placaT.style.display = 'none'; continue; } L.push([d, n, s]); }
    L.sort((a, b) => a[0] - b[0]); const postas = []; L.forEach(([d, n, s], k) => { const e = n.placaT; if (k >= MAX) { e.style.display = 'none'; return; } if (e.style.display !== '') e.style.display = ''; if (!n.placaW) { n.placaW = e.offsetWidth; n.placaH = e.offsetHeight; } const z = Math.max(.74, Math.min(1, 1.16 - d / 38)), w = n.placaW * z, h = n.placaH * z; let y = s.y; for (let t = 0; t < 4; t++) { const q = postas.find(q => Math.abs(q[0] - s.x) < (q[2] + w) / 2 && y > q[1] - q[3] && y - h < q[1]); if (!q) break; y = q[1] - q[3] - 2; } postas.push([s.x, y, w, h]); n.plR = [s.x - w / 2, y - h, w, h]; e.style.transform = `translate(${s.x | 0}px,${y | 0}px) translate(-50%,-100%) scale(${z.toFixed(2)})`; });
  }
  /* 🧭 a placa de quem leva a outro lugar, dentro da cidade: fica sempre na tela enquanto ele está à frente (a câmera olha para baixo e, a 20 m, a cabeça
     dele já sai por cima), com a distância; um toque e o herói vai até lá. De perto some e fica a placa com o nome */
  let teto = 60, tetoT = 0; const _g = new THREE.Vector3();
  function guias(agora) {
    const cid = typeof Mapas !== 'undefined' && Mapas.cidade(zoneOf(P.x, P.z)) && !inTower(P.z); if (agora - tetoT > 1000) { tetoT = agora; const m = document.getElementById('menu'); teto = m ? Math.max(40, rectReal(m).bottom + 6) : 60; }
    let k = 0; const perto = {}; if (cid) for (const n of NPCS) { const t = LEVA[tipoN(n)] && !n.hidden ? tipoN(n) : null; if (t) { const d = Math.hypot(n.x - P.x, n.z - P.z); if (!perto[t] || d < perto[t][1]) perto[t] = [n, d]; } }   /* só o desta cidade: da Cidadela dava para ver a placa do guia de Kharum */
    for (const n of NPCS) {
      if (!LEVA[tipoN(n)]) continue; let e = n.guiaT, ok = cid && !n.hidden && n.g && !P.dead && !document.body.classList.contains('com-janela') && !(n.placaT && n.placaT.style.display !== 'none'); const d = ok ? Math.hypot(n.x - P.x, n.z - P.z) : 0; if (ok && (d < 5 || d > 75 || perto[tipoN(n)][0] !== n)) ok = false;
      if (ok) { _g.set(n.x, n.g.position.y + (n.bangY || 2.3) + .4, n.z).applyMatrix4(camera.matrixWorldInverse); ok = _g.z < -2 && Math.abs(_g.x) < -_g.z * 1.5; } if (!ok) { if (e && e.style.display !== 'none') e.style.display = 'none'; continue; }
      if (!e) { const T = tipo(n); e = n.guiaT = document.createElement('button'); e.type = 'button'; e.className = 'npc-guia'; e.style.setProperty('--c', T[2]); e.innerHTML = `<img src="${window.GAME_BASE || ''}arte/${T[1]}.webp" alt=""><span><b>${LEVA[tipoN(n)]}</b><small></small></span>`; e.m = e.querySelector('small'); e.addEventListener('pointerdown', ev => { ev.preventDefault(); ev.stopPropagation(); Audio8.sfx('click'); if (typeof IrAtras !== 'undefined') IrAtras.anda(n.x, n.z, n.name); }); document.getElementById('hud').appendChild(e); }
      _g.applyMatrix4(camera.projectionMatrix); const z = parseFloat(document.getElementById('hud').style.zoom || '1') || 1, x = Math.max(VW * .27, Math.min(VW * .73, (_g.x + 1) * VW / 2)) / z, y = Math.max(teto, Math.min(VH * .42, (1 - _g.y) * VH / 2 - 30 * z)) / z + 40 * k; k++;
      if (e.style.display !== '') e.style.display = ''; const tx = `${Math.round(d)} m`; if (e.m.textContent !== tx) e.m.textContent = tx; e.style.transform = `translate(${x | 0}px,${y | 0}px) translate(-50%,0)`;
    }
  }
  let ac = 0;
  function update(dt) {
    if ((ac += dt) < .12) return; ac = 0; const cx = camera.position.x, cz = camera.position.z;
    for (const n of NPCS) {
      if (n.farol && (n.hidden || !n.g || Math.hypot(n.x - cx, n.z - cz) > 118)) semFarol(n);
      if (!n.g || n.pl || n.voz || n.hidden) continue; const tipo = n.tipoP === undefined ? (n.tipoP = tipoDe(n)) : n.tipoP; if (!tipo) continue; const d = Math.hypot(n.x - cx, n.z - cz), k = n.crianca ? 1 / .62 : 1;
      if (LEVA[tipo] && d < 112) {
        const F = n.farol || (n.farol = farol(n, tipo)), y = n.g.position.y; F.position.set(n.x, y, n.z); F.userData.f.rotation.y = Math.atan2(cx - n.x, cz - n.z); F.userData.f.visible = !(n.beam && n.beam.visible);   /* com missão nova, o facho do ! já está lá */
      }
      if (d > 62) { if (n.placaG) { if (n.placaT) { n.placaT.remove(); n.placaT = n.plR = null; n.placaW = 0; } n.g.remove(n.placaG); n.placaG = n.papel = null; } continue; }
      if (!n.placaG) { const g = new THREE.Group(); if (n.papel) n.g.remove(n.papel); n.papel = n.placaG = g; n.placaI = icone(tipo); n.placaP = n.placaI.material.userData.p; if (LEVA[tipo]) n.placaI.scale.set(0, 0, 1); g.add(n.placaI); n.g.add(g); }
      const perto = d < PERTO + (n.placaPerto ? 2 : 0); if (perto && !n.placaT) n.placaT = escreve(n, tipo); n.placaPerto = perto; n.placaI.visible = !perto;
      if (perto) n.placaAlt = 42 * 2 * Math.max(3, d) * Math.tan(camera.fov * Math.PI / 360) / VH * k; else if (LEVA[tipo]) n.placaAlt = .1; else { const h = .95 * Math.max(1, Math.min(2.1, d / 17)) * k, [a, b] = n.placaP; n.placaI.scale.set(h * a, h * b, 1); n.placaAlt = h * b; }
    }
  }
  const tipo = n => { const t = n.tipoP === undefined ? tipoDe(n) : n.tipoP; return t ? TIPO[t] : null; };   /* [função, ícone, cor], para o minimapa e o mapa */
  const leva = n => LEVA[tipoN(n)] || null, curto = n => { const t = tipoN(n); return LEVA[t] || CURTO[t] || null; };
  /* a lista do mapa: primeiro quem leva a outro lugar, depois loja, cura e forja, depois quem dá missão */
  function lista(L, so) {   /* so: apenas quem leva e os serviços, para a lista pequena ao lado do mundo */
    const G = GRUPOS.map(() => []); for (const n of L) { const t = tipoN(n); let k = GRUPOS.findIndex(q => q[1] && q[1].includes(t)); if (k < 0) k = GRUPOS.length - 1; G[k].push([GRUPOS[k][1] ? GRUPOS[k][1].indexOf(t) : 0, n]); }
    return G.map((g, k) => g.length && !(so && k > 1) ? `<h4>${GRUPOS[k][0]}</h4>` + g.sort((a, b) => a[0] - b[0]).map(([, n]) => { const T = tipo(n); return `<div class="bm-npc${leva(n) ? ' leva' : ''}" data-npc="${NPCS.indexOf(n)}">${T ? `<img src="${window.GAME_BASE || ''}arte/${T[1]}.webp" alt="">` : ''}<b>${k < 2 && T ? `${T[0]}<small>${n.name}</small>` : `${n.name}${T ? `<small style="color:${T[2]}">${T[0]}</small>` : ''}`}</b><em>ir ›</em></div>`; }).join('') : '').join('');
  }
  return { funcao, tipo, leva, curto, lista, update, segue, TIPO };
})();
