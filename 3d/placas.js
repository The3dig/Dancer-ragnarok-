// =====================================================================
//  🪧 O que cada NPC faz (o Rone, 25/12: "os npc não dá pra saber qual faz o que"). De longe, o ícone pintado em cima da cabeça; de
//  perto, uma placa com o ícone, o nome e a função. A mesma função aparece embaixo do nome na janela de conversa (retratos.js).
//    Placas.funcao(nome)  → [texto, cor] ou null
// =====================================================================
'use strict';
const Placas = (() => {
  /* tipo: [o que está escrito, ícone (pasta arte/), cor] */
  const TIPO = {
    historia: ['Missões da história', 'ui/btn_missoes2', '#ffd870'], loja: ['Loja de poções', 'npc/pocao', '#9af0a8'], cura: ['Cura', 'npc/coracao', '#ffa8b8'], forja: ['Forja e refino', 'npc/bigorna', '#ffb070'], viagem: ['Viagem entre cidades', 'npc/mapa', '#9ad0ff'],
    guerra: ['Guerra de Guildas', 'npc/castelo', '#ffb0a0'], arena: ['Arena de Duelos', 'npc/espadas', '#b8d8ff'], templo: ['Templo do Eco Selado', 'npc/templo', '#a8ecf4'], cartas: ['Cripta das Cartas', 'npc/cartas', '#dcb0ff'], leilao: ['Leilão', 'ui/ic_balanca', '#ffc070'], desafio: ['Desafios e prêmios', 'ui/ic_trofeu', '#ffcf60'],
    evolucao: ['Evolução de classe', 'ui/btn_evo', '#c0b0ff'], pesca: ['Pesca', 'npc/pesca', '#9ae0f0'], sitio: ['Sítio: plantar e criar', 'ui/ic_broto', '#a8f090'], cata: ['Entrada das Catacumbas', 'ui/ic_caveira', '#d0a0ff'], moveis: ['Casa e móveis', 'ui/btn_moveis', '#ffc890'], raro: ['Itens raros', 'npc/mala', '#ffd870'],
  };
  const POR_ID = { master: 'historia', guard: 'historia', elder: 'historia', refugee: 'historia', lira: 'historia', maren: 'historia', ilene: 'historia', ondina: 'historia', faroleira: 'historia', shop: 'loja', healer: 'cura', smith: 'forja', warp: 'viagem', guerra: 'guerra', arena: 'arena', templo: 'templo', cartas: 'cartas', leilao: 'leilao', desafio: 'desafio', nosferatur: 'desafio', watch: 'evolucao', pescador: 'pesca', farm: 'sitio', cata: 'cata' };
  const POR_NOME = { 'Mestre de Obras Tibério': 'moveis', 'Governanta Clara': 'moveis', 'Mercador Orlo': 'raro', 'Fazendeira Dália': 'sitio', 'Mórbio, o Coveiro': 'cata' };
  const tipoDe = n => POR_NOME[n.name] || POR_ID[n.id] || null, porNome = nome => { const n = typeof NPCS !== 'undefined' && NPCS.find(q => q.name === nome); return POR_NOME[nome] || (n && POR_ID[n.id]) || null; };
  const funcao = nome => { const t = porNome(nome); return t ? [TIPO[t][0], TIPO[t][2]] : null; };

  // ---------------- as duas figuras: o ícone (dividido por todos do mesmo tipo) e a placa escrita (uma para cada um, só enquanto está perto)
  const IM = {}, ICO = {}, img = a => IM[a] || (IM[a] = new Promise((ok, erro) => { const i = new Image(); i.onload = () => ok(i); i.onerror = erro; i.src = (window.GAME_BASE || '') + 'arte/' + a + '.webp'; }));
  const redondo = (x, i, cx, cy, r, cor) => { x.save(); x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fillStyle = '#17102a'; x.fill(); x.clip(); x.drawImage(i, cx - r, cy - r, r * 2, r * 2); x.restore(); x.lineWidth = r * .11; x.strokeStyle = '#3a240c'; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.stroke(); x.lineWidth = r * .07; x.strokeStyle = cor; x.beginPath(); x.arc(cx, cy, r * .97, 0, 7); x.stroke(); };
  const mat = t => somePerto(new THREE.SpriteMaterial({ map: t, depthTest: true, depthWrite: false, fog: false, toneMapped: false, transparent: true })), textura = c => { const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; return t; };   /* com mipmaps: de longe o ícone não fica serrilhado */
  function icone(tipo) { if (!ICO[tipo]) { const c = document.createElement('canvas'); c.width = c.height = 128; const t = textura(c); ICO[tipo] = mat(t); img(TIPO[tipo][1]).then(i => { redondo(c.getContext('2d'), i, 64, 64, 58, TIPO[tipo][2]); t.needsUpdate = true; }).catch(() => { }); } const s = new THREE.Sprite(ICO[tipo]); s.center.set(.5, 0); return s; }
  /* de perto: texto de verdade na tela (nítido no celular e nunca atrás do quadro de avisos ou do poste; os prints do Rone, 25/12) */
  const PERTO = 17, MAX = 7; function escreve(n, tipo) {
    const [txt, arq, cor] = TIPO[tipo], e = document.createElement('div'); e.className = 'npc-pl'; e.style.setProperty('--c', cor); const i = document.createElement('img'), s = document.createElement('span'), b = document.createElement('b'), m = document.createElement('small'); i.alt = ''; i.src = (window.GAME_BASE || '') + 'arte/' + arq + '.webp'; b.textContent = n.name; m.textContent = txt; s.append(b, m); e.append(i, s); document.getElementById('labels').appendChild(e); return e;
  }
  /* a cada quadro: põe cada placa em cima da cabeça do dono; as que se encavalam sobem um degrau */
  function segue() {
    const L = []; for (const n of NPCS) if (n.placaT) { const d = Math.hypot(n.x - P.x, n.z - P.z), s = n.placaPerto && !n.hidden ? toScreen(n.x, (n.g ? n.g.position.y : groundY(n.x, n.z)) + (n.bangY || 2.3) + .08, n.z) : null; if (!s || !s.vis || s.x < -60 || s.x > VW + 60) { if (n.placaT.style.display !== 'none') n.placaT.style.display = 'none'; continue; } L.push([d, n, s]); }
    L.sort((a, b) => a[0] - b[0]); const postas = []; L.forEach(([d, n, s], k) => { const e = n.placaT; if (k >= MAX) { e.style.display = 'none'; return; } if (e.style.display !== '') e.style.display = ''; if (!n.placaW) { n.placaW = e.offsetWidth; n.placaH = e.offsetHeight; } const z = Math.max(.74, Math.min(1, 1.16 - d / 38)), w = n.placaW * z, h = n.placaH * z; let y = s.y; for (let t = 0; t < 4; t++) { const q = postas.find(q => Math.abs(q[0] - s.x) < (q[2] + w) / 2 && y > q[1] - q[3] && y - h < q[1]); if (!q) break; y = q[1] - q[3] - 2; } postas.push([s.x, y, w, h]); e.style.transform = `translate(${s.x | 0}px,${y | 0}px) translate(-50%,-100%) scale(${z.toFixed(2)})`; });
  }
  let ac = 0;
  function update(dt) {
    if ((ac += dt) < .12) return; ac = 0; const cx = camera.position.x, cz = camera.position.z;
    for (const n of NPCS) {
      if (!n.g || n.pl || n.voz || n.hidden) continue; const tipo = n.tipoP === undefined ? (n.tipoP = tipoDe(n)) : n.tipoP; if (!tipo) continue; const d = Math.hypot(n.x - cx, n.z - cz), k = n.crianca ? 1 / .62 : 1;
      if (d > 62) { if (n.placaG) { if (n.placaT) { n.placaT.remove(); n.placaT = null; n.placaW = 0; } n.g.remove(n.placaG); n.placaG = n.papel = null; } continue; }
      if (!n.placaG) { const g = new THREE.Group(); if (n.papel) n.g.remove(n.papel); n.papel = n.placaG = g; n.placaI = icone(tipo); g.add(n.placaI); n.g.add(g); }
      const perto = d < PERTO + (n.placaPerto ? 2 : 0); if (perto && !n.placaT) n.placaT = escreve(n, tipo); n.placaPerto = perto; n.placaI.visible = !perto;
      if (perto) n.placaAlt = 42 * 2 * Math.max(3, d) * Math.tan(camera.fov * Math.PI / 360) / VH * k; else { const h = .95 * Math.max(1, Math.min(2.1, d / 17)) * k; n.placaI.scale.set(h, h, 1); n.placaAlt = h; }
    }
  }
  const tipo = n => { const t = n.tipoP === undefined ? tipoDe(n) : n.tipoP; return t ? TIPO[t] : null; };   /* [função, ícone, cor], para o minimapa e o mapa */
  return { funcao, tipo, update, segue, TIPO };
})();
