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
    guerra: ['Guerra de Guildas', 'npc/castelo', '#ffb0a0'], arena: ['Arena de Duelos', 'npc/espadas', '#b8d8ff'], templo: ['Templo do Eco Selado', 'npc/templo', '#a8ecf4'], cartas: ['Cripta das Cartas', 'npc/cartas', '#dcb0ff'], desafio: ['Desafios e prêmios', 'ui/ic_trofeu', '#ffcf60'],
    evolucao: ['Evolução de classe', 'ui/btn_evo', '#c0b0ff'], pesca: ['Pesca', 'npc/pesca', '#9ae0f0'], sitio: ['Sítio: plantar e criar', 'ui/ic_broto', '#a8f090'], cata: ['Entrada das Catacumbas', 'ui/ic_caveira', '#d0a0ff'], moveis: ['Casa e móveis', 'ui/btn_moveis', '#ffc890'], raro: ['Itens raros', 'npc/mala', '#ffd870'],
  };
  const POR_ID = { master: 'historia', guard: 'historia', elder: 'historia', refugee: 'historia', lira: 'historia', maren: 'historia', ilene: 'historia', ondina: 'historia', faroleira: 'historia', shop: 'loja', healer: 'cura', smith: 'forja', warp: 'viagem', guerra: 'guerra', arena: 'arena', templo: 'templo', cartas: 'cartas', desafio: 'desafio', nosferatur: 'desafio', watch: 'evolucao', pescador: 'pesca', farm: 'sitio', cata: 'cata' };
  const POR_NOME = { 'Mestre de Obras Tibério': 'moveis', 'Governanta Clara': 'moveis', 'Mercador Orlo': 'raro', 'Fazendeira Dália': 'sitio', 'Mórbio, o Coveiro': 'cata' };
  const tipoDe = n => POR_NOME[n.name] || POR_ID[n.id] || null, porNome = nome => { const n = typeof NPCS !== 'undefined' && NPCS.find(q => q.name === nome); return POR_NOME[nome] || (n && POR_ID[n.id]) || null; };
  const funcao = nome => { const t = porNome(nome); return t ? [TIPO[t][0], TIPO[t][2]] : null; };

  // ---------------- as duas figuras: o ícone (dividido por todos do mesmo tipo) e a placa escrita (uma para cada um, só enquanto está perto)
  const IM = {}, ICO = {}, img = a => IM[a] || (IM[a] = new Promise((ok, erro) => { const i = new Image(); i.onload = () => ok(i); i.onerror = erro; i.src = (window.GAME_BASE || '') + 'arte/' + a + '.webp'; }));
  const redondo = (x, i, cx, cy, r, cor) => { x.save(); x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fillStyle = '#17102a'; x.fill(); x.clip(); x.drawImage(i, cx - r, cy - r, r * 2, r * 2); x.restore(); x.lineWidth = r * .11; x.strokeStyle = '#3a240c'; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.stroke(); x.lineWidth = r * .07; x.strokeStyle = cor; x.beginPath(); x.arc(cx, cy, r * .97, 0, 7); x.stroke(); };
  const mat = t => somePerto(new THREE.SpriteMaterial({ map: t, depthTest: true, depthWrite: false, fog: false, toneMapped: false, transparent: true })), textura = c => { const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.minFilter = THREE.LinearFilter; t.generateMipmaps = false; return t; };
  function icone(tipo) { if (!ICO[tipo]) { const c = document.createElement('canvas'); c.width = c.height = 128; const t = textura(c); ICO[tipo] = mat(t); img(TIPO[tipo][1]).then(i => { redondo(c.getContext('2d'), i, 64, 64, 58, TIPO[tipo][2]); t.needsUpdate = true; }).catch(() => { }); } const s = new THREE.Sprite(ICO[tipo]); s.center.set(.5, 0); return s; }
  function escreve(n, tipo) {
    const [txt, arq, cor] = TIPO[tipo], c = document.createElement('canvas'), x = c.getContext('2d'), H = 132, fN = '800 40px Cinzel, Georgia, serif', fT = '800 32px Nunito, sans-serif'; x.font = fN; const a = x.measureText(n.name).width; x.font = fT; const b = x.measureText(txt).width, W = Math.ceil(Math.max(a, b) + 176); c.width = W; c.height = H;
    const ox = 62, r = 22, L = W - 8, T = 16, B = H - 16; const g = x.createLinearGradient(0, T, 0, B); g.addColorStop(0, 'rgba(38,24,60,.94)'); g.addColorStop(1, 'rgba(14,8,26,.94)'); x.beginPath(); x.moveTo(ox, T); x.lineTo(L - r, T); x.quadraticCurveTo(L, T, L, T + r); x.lineTo(L, B - r); x.quadraticCurveTo(L, B, L - r, B); x.lineTo(ox, B); x.closePath(); x.fillStyle = g; x.fill(); x.lineWidth = 4; x.strokeStyle = '#d9a63a'; x.stroke(); x.lineWidth = 1.5; x.strokeStyle = 'rgba(255,236,180,.45)'; x.strokeRect(ox, T + 7, L - ox - 9, B - T - 14);
    x.textAlign = 'left'; x.textBaseline = 'alphabetic'; x.shadowColor = 'rgba(0,0,0,.9)'; x.shadowBlur = 6; x.font = fN; x.fillStyle = '#ffe6a8'; x.fillText(n.name, 142, 62); x.font = fT; x.fillStyle = cor; x.fillText(txt, 142, 100); x.shadowBlur = 0; const t = textura(c), s = new THREE.Sprite(mat(t)); s.center.set(.5, 0); s.userData.prop = W / H; img(arq).then(i => { redondo(x, i, 66, 66, 62, cor); t.needsUpdate = true; }).catch(() => { }); return s;
  }
  let ac = 0;
  function update(dt) {
    if ((ac += dt) < .12) return; ac = 0; const cx = camera.position.x, cz = camera.position.z;
    for (const n of NPCS) {
      if (!n.g || n.pl || n.voz || n.hidden) continue; const tipo = n.tipoP === undefined ? (n.tipoP = tipoDe(n)) : n.tipoP; if (!tipo) continue; const d = Math.hypot(n.x - cx, n.z - cz), k = n.crianca ? 1 / .62 : 1;
      if (d > 62) { if (n.placaG) { if (n.placaT) { n.placaT.material.map.dispose(); n.placaT.material.dispose(); n.placaT = null; } n.g.remove(n.placaG); n.placaG = n.papel = null; } continue; }
      if (!n.placaG) { const g = new THREE.Group(); if (n.papel) n.g.remove(n.papel); n.papel = n.placaG = g; n.placaI = icone(tipo); g.add(n.placaI); n.g.add(g); }
      const perto = d < 17 + (n.placaT && n.placaT.visible ? 2 : 0); if (perto && !n.placaT) { n.placaT = escreve(n, tipo); n.placaG.add(n.placaT); } if (n.placaT) n.placaT.visible = perto; n.placaI.visible = !perto;
      if (perto) { const h = .62 * Math.max(1, Math.min(1.75, d / 8.5)) * k; n.placaT.scale.set(h * n.placaT.userData.prop, h, 1); n.placaAlt = h; } else { const h = .95 * Math.max(1, Math.min(2.1, d / 17)) * k; n.placaI.scale.set(h, h, 1); n.placaAlt = h; }
    }
  }
  const tipo = n => { const t = n.tipoP === undefined ? tipoDe(n) : n.tipoP; return t ? TIPO[t] : null; };   /* [função, ícone, cor], para o minimapa e o mapa */
  return { funcao, tipo, update, TIPO };
})();
