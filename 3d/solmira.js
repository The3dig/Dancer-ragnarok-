// =====================================================================
//  🏘️ Solmira vira uma mini cidade (pedido do Rone). Criado para o jogo, não está no livro.
//  Tudo fica de 17 a 40 m da fonte, longe dos NPCs da praça (que ficam até 16 m) e sem
//  bloquear a estrada (que corta a vila de leste a oeste, em z = 0):
//  - segundo anel de casas (entre as 7 que já existiam);
//  - torre do sino ao norte;
//  - portões de pedra com torrinhas e a placa "SOLMIRA" nas entradas leste e oeste;
//  - rua de pedra da praça até os portões, com postes de lampião;
//  - barracas de feira dos dois lados da rua.
// =====================================================================
'use strict';
const Solmira = (() => {
  const cid = new THREE.Group(); scene.add(cid);
  const pedra = PMc('pedra.jpg', [1, 2], 0xc8bca8), pedraE = PMc('pedra.jpg', [1, 1], 0x9a9080), madeira = PMc('madeira.jpg', [0.3, 1], 0x5a4030);
  const telha = PMc('telha.jpg', [1.5, 1.5], 0xa85a44), ferro = new THREE.MeshLambertMaterial({ color: 0x2c2a2a });
  const luz = new THREE.MeshBasicMaterial({ color: 0xffc070, toneMapped: false });   // lampião aceso, sem luz de verdade (não pesa)
  const add = (geo, mat, x, y, z, ry = 0, sombra = true) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.y = ry; m.castShadow = sombra; m.receiveShadow = true; cid.add(m); return m; };
  const gy = (x, z) => groundY(x, z);
  const P2 = (r, graus) => { const a = graus * Math.PI / 180; return [VIL.x + Math.cos(a) * r, VIL.z + Math.sin(a) * r]; };

  // ---------------- segundo anel de casas (de frente para a fonte)
  const casas = new THREE.Group(); scene.add(casas);
  [[36, -150, '#6a5a4a'], [36, -115, '#5e5650'], [37, -28, '#7a5a44'], [37, 28, '#56606a'], [36, 65, '#7a4e40'], [36, 115, '#5a5e54'], [36, 150, '#6e5a48']]
    .forEach(([r, g, c], i) => { const [x, z] = P2(r, g); casas.attach(house(x, z, Math.atan2(VIL.x - x, VIL.z - z), i % 2 ? 6 : 5.5, i % 3 ? 5 : 4.6, c, 'wood')); });
  fundir(casas); decor(casas, 30);

  // ---------------- torre do sino (ao norte)
  { const [x, z] = P2(37, -68), y0 = gy(x, z), ry = Math.atan2(VIL.x - x, VIL.z - z);
    const t = new THREE.Group(); t.position.set(x, y0, z); t.rotation.y = ry; cid.add(t);
    const peca = (geo, mat, px, py, pz) => { const m = new THREE.Mesh(geo, mat); m.position.set(px, py, pz); m.castShadow = m.receiveShadow = true; t.add(m); return m; };
    peca(new THREE.BoxGeometry(4.4, 0.6, 4.4), pedraE, 0, 0.3, 0);
    peca(new THREE.BoxGeometry(3.6, 9, 3.6), PMc('pedra.jpg', [1.5, 4], 0xc8bca8), 0, 4.8, 0);
    peca(new THREE.BoxGeometry(4, 0.35, 4), pedraE, 0, 9.4, 0);
    for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) peca(new THREE.BoxGeometry(0.55, 2.6, 0.55), pedra, a * 1.6, 10.9, b * 1.6);   // os quatro pilares do campanário
    peca(new THREE.BoxGeometry(4, 0.35, 4), pedraE, 0, 12.35, 0);
    const telhado = peca(new THREE.ConeGeometry(3.1, 3.6, 4), telha, 0, 14.3, 0); telhado.rotation.y = Math.PI / 4;
    peca(new THREE.CylinderGeometry(0.05, 0.05, 1.4), ferro, 0, 16.6, 0);
    peca(new THREE.LatheGeometry([[0, 0.9], [0.25, 0.88], [0.4, 0.6], [0.48, 0.2], [0.62, 0], [0.55, -0.05]].map(([a, b]) => new THREE.Vector2(a, b)), 16), new THREE.MeshPhongMaterial({ color: 0xc8962a, shininess: 80, side: THREE.DoubleSide }), 0, 10.4, 0);
    // relógio na frente (virado para a praça) e porta em arco
    const rel = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
      g.fillStyle = '#f2e6c8'; g.beginPath(); g.arc(64, 64, 60, 0, 7); g.fill(); g.lineWidth = 6; g.strokeStyle = '#4a3a2a'; g.stroke();
      g.fillStyle = '#4a3a2a'; for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; g.fillRect(64 + Math.sin(a) * 48 - 3, 64 - Math.cos(a) * 48 - 3, 6, 6); }
      g.lineWidth = 5; g.beginPath(); g.moveTo(64, 64); g.lineTo(64, 30); g.moveTo(64, 64); g.lineTo(88, 72); g.stroke(); return new THREE.CanvasTexture(c); })();
    const rm = new THREE.Mesh(new THREE.CircleGeometry(1.1, 24), new THREE.MeshLambertMaterial({ map: rel })); rm.position.set(0, 7.6, 1.82); t.add(rm);
    const porta = new THREE.Mesh(new THREE.ShapeGeometry((() => { const s = new THREE.Shape(); s.moveTo(-0.7, 0); s.lineTo(-0.7, 1.6); s.absarc(0, 1.6, 0.7, Math.PI, 0, true); s.lineTo(0.7, 0); s.closePath(); return s; })(), 12), PMc('madeira.jpg', [0.6, 1], 0x6a4a30));
    porta.position.set(0, 0.6, 1.82); t.add(porta);
    addOb(x, z, 2.6); }

  // ---------------- portões leste e oeste, com torrinhas, muro curto e a placa
  const placaTex = (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 64; const g = c.getContext('2d');
    g.fillStyle = '#5a3a22'; g.fillRect(0, 0, 256, 64); g.strokeStyle = '#c8962a'; g.lineWidth = 5; g.strokeRect(4, 4, 248, 56);
    g.fillStyle = '#f2d890'; g.font = 'bold 34px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('SOLMIRA', 128, 34); return new THREE.CanvasTexture(c); })();
  const panos = [0x8a2a2a, 0x2a4a7a].map(c => new THREE.MeshLambertMaterial({ color: c, side: THREE.DoubleSide }));
  function torrinha(x, z) {
    const y = gy(x, z) - 0.6;
    add(new THREE.CylinderGeometry(1.45, 1.6, 7.6, 12), PMc('pedra.jpg', [3, 3], 0xc8bca8), x, y + 3.8, z);
    add(new THREE.CylinderGeometry(1.75, 1.75, 0.5, 12), pedraE, x, y + 7.8, z);
    for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; add(new THREE.BoxGeometry(0.5, 0.7, 0.5), pedraE, x + Math.cos(a) * 1.5, y + 8.4, z + Math.sin(a) * 1.5, -a); }
    add(new THREE.ConeGeometry(1.9, 2.8, 12), telha, x, y + 9.9, z);
    addOb(x, z, 1.7);
  }
  function portao(lado) {
    const x = VIL.x + lado * 38, zs = [VIL.z - 6.5, VIL.z + 6.5];
    zs.forEach(z => torrinha(x, z));
    const yb = Math.max(gy(x, zs[0]), gy(x, zs[1]));
    add(new THREE.BoxGeometry(1.1, 0.8, 13), madeira, x, yb + 5.6, VIL.z);                       // viga do portão
    add(new THREE.BoxGeometry(0.9, 0.5, 11.5), pedraE, x, yb + 6.2, VIL.z);
    for (const f of [1, -1]) {                                                                   // uma placa para cada lado (de um lado só, por dentro lia "ARIMLOS")
      const placa = new THREE.Mesh(new THREE.PlaneGeometry(4, 1), new THREE.MeshLambertMaterial({ map: placaTex }));
      placa.position.set(x + f * 0.58, yb + 4.85, VIL.z); placa.rotation.y = f > 0 ? Math.PI / 2 : -Math.PI / 2; cid.add(placa); }
    add(new THREE.BoxGeometry(1.05, 1.1, 4.2), madeira, x, yb + 4.85, VIL.z, 0, false);
    for (const [i, z] of zs.entries()) {                                                         // estandartes pendurados nas torrinhas
      const p = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 2.6), panos[i]); p.position.set(x - lado * 1.62, gy(x, z) + 4.4, z); p.rotation.y = lado > 0 ? Math.PI / 2 : -Math.PI / 2; cid.add(p);
      // muro curto saindo de cada torrinha para longe da estrada
      const s = Math.sign(z - VIL.z);
      for (let k = 0; k < 4; k++) { const zz = z + s * (2.4 + k * 2), yy = gy(x, zz);
        add(new THREE.BoxGeometry(1.1, 3.4, 2.05), PMc('pedra.jpg', [1, 1.6], 0xbcb09c), x, yy + 1.2, zz);
        add(new THREE.BoxGeometry(1.2, 0.6, 0.8), pedraE, x, yy + 3.2, zz - 0.5); addOb(x, zz, 1.1); }
    }
  }
  portao(1); portao(-1);

  // ---------------- rua de pedra da praça até os portões (acompanha o chão)
  // (a rua de pedra da praça até os portões agora é pintada no chão: RUAS_PEDRA em game3d.js)

  // ---------------- árvores e iluminação pintadas (folha do Gemini, pedido do Rone: estilo medieval como os drops)
  // desenho em pé que sempre olha para a câmera, como no Ragnarok
  const _matPint = {};
  function pintado(nome, x, y, z, alt) {
    let m = _matPint[nome];
    if (!m) {
      const t = new THREE.TextureLoader().load((window.GAME_BASE || '') + 'arte/cenario/' + nome + '.webp', tx => { const a = tx.image.width / tx.image.height; for (const sp of m.sps) sp.scale.set(sp.userData.alt * a, sp.userData.alt, 1); });
      t.encoding = THREE.sRGBEncoding; t.anisotropy = 4;
      m = _matPint[nome] = new THREE.SpriteMaterial({ map: t, alphaTest: 0.35, color: 0xf0ece4 }); m.sps = [];
    }
    const sp = new THREE.Sprite(m); sp.center.set(0.5, 0.02); sp.userData.alt = alt; sp.scale.set(alt * 0.7, alt, 1); sp.position.set(x, y, z);
    m.sps.push(sp); cid.add(sp); return sp;
  }
  // ---------------- postes de lampião ao longo da rua (lampião aceso, sem luz de verdade para não pesar)
  const lampPos = [];   /* postes 3D criados mais abaixo (lampiao3D); os desenhos em pé pareciam errados, Rone 04/12 */
  for (const lado of [1, -1]) for (const d of [20, 27, 34]) for (const zz of [-4.1, 4.1]) {
    if (lado < 0 && d === 20 && zz > 0) continue;                                              // ali fica a tenda da Cartomante Zaíra
    const x = VIL.x + lado * d, z = VIL.z + zz, y = gy(x, z);
    lampPos.push([x, z, y]);
  }

  // ---------------- barracas de feira dos dois lados da rua (de frente para ela)
  const feira = new THREE.Group(); scene.add(feira);
  // do lado sul a oeste ficam mais para fora, longe da tenda da Cartomante Zaíra
  [[21, -1], [27, -1], [21, 1], [27, 1], [-22, -1], [-27, 1], [-32.5, 1]].forEach(([dx, s]) => {
    const x = VIL.x + dx, z = VIL.z + s * 7.8; feira.attach(house(x, z, s < 0 ? 0 : Math.PI, 3.2, 2.4, null, 'tent'));
  });
  fundir(feira); decor(feira, 30);

  // ---------------- canteiros de flores na frente das casas novas e bancos na rua
  const flor = [0xe85a6a, 0xf2c040, 0xb070e0, 0xf0f0f0].map(c => new THREE.MeshLambertMaterial({ color: c })), folha = new THREE.MeshLambertMaterial({ color: 0x4a7a3a });
  [[-150], [-115], [-28], [28], [65], [115], [150]].forEach(([g], i) => {
    const [x, z] = P2(31.2, g + (i % 2 ? 7 : -7)), y = gy(x, z), a = Math.atan2(VIL.x - x, VIL.z - z);
    add(new THREE.BoxGeometry(1.8, 0.45, 0.7), pedraE, x, y + 0.22, z, a, false);
    add(new THREE.BoxGeometry(1.6, 0.12, 0.55), new THREE.MeshLambertMaterial({ color: 0x4a3426 }), x, y + 0.46, z, a, false);
    for (let k = 0; k < 6; k++) { const ox = (k - 2.5) * 0.27, b = add(new THREE.SphereGeometry(0.14, 6, 4), k % 2 ? folha : flor[(k + i) % 4], x + Math.cos(-a) * ox, y + 0.62, z + Math.sin(-a) * ox, 0, false); }
    addOb(x, z, 1);
  });
  for (const lado of [1, -1]) for (const zz of [-4.3, 4.3]) {
    const x = VIL.x + lado * 30.5, z = VIL.z + zz, y = gy(x, z);
    add(new THREE.BoxGeometry(1.8, 0.1, 0.5), madeira, x, y + 0.48, z, 0, false);
    add(new THREE.BoxGeometry(1.8, 0.45, 0.08), madeira, x, y + 0.75, z + Math.sign(zz) * 0.24, 0, false);
    for (const dx of [-0.75, 0.75]) add(new THREE.BoxGeometry(0.1, 0.45, 0.45), ferro, x + dx, y + 0.22, z, 0, false);
  }

  fundir(cid); decor(cid, 40);

  // ---------------- lojinhas de enfeite (pedido do Rone: "lojinhas que nem são pra gente", com a cidade acordando
  // como no começo de um desenho clássico: cada um no seu ofício, gente comprando e se cumprimentando).
  // Ficam na frente das casas novas; o jogador não compra nelas. Criadas para o jogo.
  const LOJAS = [
    { g: -150, nome: 'Padaria', em: '🥖', cor: ['#c8863a', '#f2e0b8'], vend: 's_mascate', fala: ['Pão quentinho, saindo do forno!', 'Broa de milho fresquinha!', 'Bolo de fubá, só hoje!'] },
    { g: -115, nome: 'Livraria', em: '📚', cor: ['#5a6a8a', '#e8e0c8'], vend: 's_ancia', fala: ['Chegou um livro novo de Auren!', 'Histórias do Reino, quem quer?', 'Ler faz bem, viu?'] },
    { g: -28, nome: 'Peixaria', em: '🐟', cor: ['#3a7a9a', '#e8f0f2'], vend: 's_aldeao', fala: ['Peixe fresco do rio!', 'Olha a sardinha!', 'Pescado hoje cedinho!'] },
    { g: 28, nome: 'Floricultura', em: '💐', cor: ['#c05a7a', '#f6e4ea'], vend: 's_ancia', fala: ['Flores para a moça bonita!', 'Rosas do Sítio, cheirosas!', 'Um buquê alegra a casa!'] },
    { g: 65, nome: 'Alfaiate', em: '🧵', cor: ['#7a4a8a', '#ece0f0'], vend: 's_senhora', fala: ['Costuro capa sob medida!', 'Tecido bom, preço justo!', 'Remendo na hora!'] },
    { g: 115, nome: 'Quitanda', em: '🍎', cor: ['#5a8a3a', '#eef2d8'], vend: 's_aldea', fala: ['Maçã docinha, freguesa!', 'Abóbora, cenoura e couve!', 'Fruta madura é aqui!'] },
  ];
  const listra = (a, b) => { const c = document.createElement('canvas'); c.width = 64; c.height = 8; const x = c.getContext('2d'); for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? b : a; x.fillRect(i * 8, 0, 8, 8); } const t = new THREE.CanvasTexture(c); t.magFilter = THREE.NearestFilter; return t; };
  const placaLoja = (L) => { const c = document.createElement('canvas'); c.width = 160; c.height = 48; const x = c.getContext('2d');
    x.fillStyle = '#5a3a22'; x.fillRect(0, 0, 160, 48); x.strokeStyle = '#c8962a'; x.lineWidth = 4; x.strokeRect(3, 3, 154, 42);
    x.font = '26px sans-serif'; x.textBaseline = 'middle'; x.fillText(L.em, 10, 25); x.fillStyle = '#f2d890'; x.font = 'bold 19px Georgia, serif'; x.fillText(L.nome, 44, 26); return new THREE.CanvasTexture(c); };
  const mercG = new THREE.Group(); scene.add(mercG);
  const bolinha = (cor, x, y, z, sx, sy, sz) => { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 8, 6), new THREE.MeshLambertMaterial({ color: cor })); m.position.set(x, y, z); m.scale.set(sx, sy, sz); mercG.add(m); return m; };
  const caixa = (cor, x, y, z, w, h, d, ry = 0) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshLambertMaterial({ color: cor })); m.position.set(x, y, z); m.rotation.y = ry; mercG.add(m); return m; };
  for (const L of LOJAS) {
    const a = L.g * Math.PI / 180, ux = Math.cos(a), uz = Math.sin(a), tx = -uz, tz = ux;        // u: da fonte para a loja; t: ao longo do balcão
    const em = (r, t) => [VIL.x + ux * r + tx * t, VIL.z + uz * r + tz * t];
    const ry = Math.atan2(-ux, -uz);                                                              // virado para a praça
    const [bx, bz] = em(31.6, 0), y0 = gy(bx, bz);
    // balcão, toldo listrado em dois postes e a placa
    add(new THREE.BoxGeometry(2.8, 0.95, 0.75), PMc('madeira.jpg', [1, 0.5], 0x8a6040), bx, y0 + 0.48, bz, ry);
    add(new THREE.BoxGeometry(3, 0.1, 0.9), PMc('madeira.jpg', [1, 0.3], 0xa07850), bx, y0 + 1.0, bz, ry, false);
    for (const t of [-1.5, 1.5]) { const [px, pz] = em(31.1, t); add(new THREE.CylinderGeometry(0.06, 0.07, 2.7, 6), madeira, px, y0 + 1.35, pz, 0, false); }
    const toldo = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 2.2), new THREE.MeshLambertMaterial({ map: listra(L.cor[0], L.cor[1]), side: THREE.DoubleSide }));
    const [ax, az] = em(32.1, 0); toldo.position.set(ax, y0 + 2.75, az); toldo.rotation.order = 'YXZ'; toldo.rotation.y = ry; toldo.rotation.x = -Math.PI / 2 + 0.35; cid.add(toldo);
    const placa = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.48), new THREE.MeshLambertMaterial({ map: placaLoja(L), side: THREE.DoubleSide }));
    const [sx, sz] = em(30.95, 0); placa.position.set(sx, y0 + 3.25, sz); placa.rotation.y = ry; cid.add(placa);
    addOb(bx, bz, 1.3);
    // a mercadoria em cima do balcão
    const yb = y0 + 1.08, P3 = (t, dr = 0) => em(31.6 + dr, t);
    if (L.nome === 'Padaria') { for (let k = 0; k < 5; k++) { const [x, z] = P3(-1 + k * 0.5); bolinha(k % 2 ? 0xc8863a : 0xb06a28, x, yb + 0.1, z, 0.22, 0.12, 0.14); } { const [x, z] = P3(0, 0.2); const bg = caixa(0xd8a050, x, yb + 0.05, z, 1.6, 0.08, 0.1, ry); bg.rotation.z = 0.25; } }
    if (L.nome === 'Livraria') for (let k = 0; k < 4; k++) for (let h = 0; h < 3 - (k % 2); h++) { const [x, z] = P3(-1.05 + k * 0.7); caixa([0x8a2a2a, 0x2a4a7a, 0x3a6a3a, 0x7a5a2a][(k + h) % 4], x, yb + 0.06 + h * 0.13, z, 0.5, 0.12, 0.36, ry + (h - 1) * 0.15); }
    if (L.nome === 'Peixaria') { const [x, z] = P3(0); caixa(0xeef4f6, x, yb + 0.06, z, 2.4, 0.1, 0.6, ry); for (let k = 0; k < 6; k++) { const [x2, z2] = P3(-1 + k * 0.4); const f = bolinha(0x8aa8b8, x2, yb + 0.16, z2, 0.07, 0.07, 0.22); f.rotation.y = ry + 0.4; } }
    if (L.nome === 'Floricultura') for (let k = 0; k < 5; k++) { const [x, z] = P3(-1 + k * 0.5); const v = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.1, 0.22, 8), new THREE.MeshLambertMaterial({ color: 0xb8643a })); v.position.set(x, yb + 0.11, z); mercG.add(v); for (let f = 0; f < 3; f++) bolinha([0xe85a6a, 0xf2c040, 0xb070e0, 0xf6f6f6, 0xff8a40][(k + f) % 5], x + (f - 1) * 0.07, yb + 0.33 + (f % 2) * 0.06, z, 0.08, 0.08, 0.08); }
    if (L.nome === 'Alfaiate') for (let k = 0; k < 4; k++) { const [x, z] = P3(-0.9 + k * 0.6); const r = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.55, 10), new THREE.MeshLambertMaterial({ color: [0x9a3a5a, 0x3a5a9a, 0xd8c070, 0x4a8a6a][k] })); r.position.set(x, yb + 0.11, z); r.rotation.z = Math.PI / 2; r.rotation.y = ry; mercG.add(r); }
    if (L.nome === 'Quitanda') for (let k = 0; k < 3; k++) { const [x, z] = P3(-0.9 + k * 0.9); caixa(0x9a7048, x, yb + 0.1, z, 0.7, 0.2, 0.45, ry); for (let f = 0; f < 6; f++) bolinha([0xc83a2a, 0xf09a30, 0x6aa83a][k], x + ((f % 3) - 1) * 0.16 * Math.cos(-ry), yb + 0.26, z + ((f % 3) - 1) * 0.16 * Math.sin(-ry) + (f > 2 ? 0.1 : -0.06), 0.08, 0.08, 0.08); }
    L.vendedor = em(32.7, 0); L.fregues = em(29.8, 0); L.ry = ry;
  }
  fundir(mercG); decor(mercG, 30);

  // ---------------- balões de fala (vendedores anunciando e moradores se cumprimentando)
  const baloes = [];
  function falar(alvo, txt) {
    if (baloes.length >= 4 || baloes.some(b => b.alvo === alvo)) return;
    const el = document.createElement('div'); el.className = 'bubble fala-vila'; el.textContent = txt; document.getElementById('labels').appendChild(el);
    baloes.push({ el, alvo, t: 3.6 });
  }
  function tickBaloes(dt) {
    for (let i = baloes.length - 1; i >= 0; i--) { const b = baloes[i]; b.t -= dt;
      const sp = toScreen(b.alvo.x, groundY(b.alvo.x, b.alvo.z) + 2.5, b.alvo.z);
      if (b.t <= 0) { b.el.remove(); baloes.splice(i, 1); continue; }
      b.el.style.display = sp.vis && !(typeof dialogOpen !== 'undefined' && dialogOpen) ? '' : 'none';   /* com janela aberta, os balões somem */ b.el.style.opacity = Math.min(1, b.t * 2);
      b.sx = sp.x; b.sy = sp.y; }
    /* balões perto um do outro ficam empilhados (antes um cobria o outro e parecia fora do lugar) */
    const vis = baloes.filter(b => b.el.style.display !== 'none').sort((a, b) => b.sy - a.sy);
    vis.forEach((b, i) => { for (let j = 0; j < i; j++) { const o = vis[j]; if (Math.abs(o.sx - b.sx) < 150 && b.sy > o.sy - 34) b.sy = o.sy - 34; }
      b.el.style.transform = `translate(${b.sx | 0}px,${b.sy | 0}px) translate(-50%,-100%)`; });
  }
  const OI = ['Bom dia!', 'Bom dia, vizinha!', 'Olá!', 'Que dia lindo!', 'Como vai a família?', 'Bom dia, seu Doran!', 'Viu o Kravenox no sábado?'];
  const COMPRA = ['Dois pães, por favor!', 'Quanto custa?', 'Vou levar este!', 'Me vê um quilo?', 'Está fresquinho?', 'Embrulha para presente?'];

  // ================= 🏰 A capital (pedido do Rone: "aumenta a cidade pra valer, tipo Prontera no Rag; é a nossa capital,
  // tem que ser grande"). Muralha em volta de tudo (CAPITAL, em game3d.js), Avenida Real até o Castelo ao norte,
  // avenida até a Catedral ao sul, bairros de casas, praça de mercado e parque. Criado para o jogo.
  const capG = new THREE.Group(); scene.add(capG);
  const addC = (geo, mat, x, y, z, ry = 0, sombra = true) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.y = ry; m.castShadow = sombra; m.receiveShadow = true; capG.add(m); return m; };
  const muroM = PMc('pedra.jpg', [2, 1.4], 0xbcb09c), claro = PMc('pedra.jpg', [2, 2], 0xe0d8c8), ardosia = new THREE.MeshLambertMaterial({ color: 0x4a5a78 });
  const X0 = CAPITAL.x0, X1 = CAPITAL.x1, Z0 = CAPITAL.z0, Z1 = CAPITAL.z1;
  // ---- muralha (com ameias) e torres
  function trechoMuro(xa, za, xb, zb) {
    const L = Math.hypot(xb - xa, zb - za), n = Math.max(1, Math.ceil(L / 3)), ry = Math.atan2(xb - xa, zb - za);
    for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, x = xa + (xb - xa) * t, z = za + (zb - za) * t, y = gy(x, z);
      addC(new THREE.BoxGeometry(1.5, 4.8, L / n + 0.05), muroM, x, y + 1.9, z, ry);
      addC(new THREE.BoxGeometry(1.7, 0.75, 0.9), pedraE, x, y + 4.6, z, ry, false); }
    for (let d = 0; d <= L; d += 1.5) addOb(xa + (xb - xa) * d / L, za + (zb - za) * d / L, 1.0);
  }
  function torreGrande(x, z, r = 2.8, h = 9) {
    const y = gy(x, z) - 0.4;
    addC(new THREE.CylinderGeometry(r, r + 0.3, h, 14), PMc('pedra.jpg', [4, 3], 0xc8bca8), x, y + h / 2, z);
    addC(new THREE.CylinderGeometry(r + 0.35, r + 0.35, 0.5, 14), pedraE, x, y + h + 0.2, z);
    for (let k = 0; k < 10; k++) { const a = k / 10 * TAU; addC(new THREE.BoxGeometry(0.6, 0.8, 0.6), pedraE, x + Math.cos(a) * (r + 0.1), y + h + 0.8, z + Math.sin(a) * (r + 0.1), -a, false); }
    addC(new THREE.ConeGeometry(r + 0.6, r * 1.3, 14), telha, x, y + h + 1.2 + r * 0.65, z);
    addOb(x, z, r + 0.4);
  }
  trechoMuro(X0, Z0, X1, Z0); trechoMuro(X0, Z1, X1, Z1);
  for (const x of [X0, X1]) { trechoMuro(x, Z0, x, VIL.z - 15.5); trechoMuro(x, VIL.z + 15.5, x, Z1); }
  for (const [x, z] of [[X0, Z0], [X1, Z0], [X0, Z1], [X1, Z1]]) torreGrande(x, z, 3.2, 11);
  for (const [x, z] of [[X0, -48], [X1, -48], [X0, 48], [X1, 48], [VIL.x - 19, Z0], [VIL.x + 19, Z0], [VIL.x - 19, Z1], [VIL.x + 19, Z1]]) torreGrande(x, z);

  // ---- avenidas de pedra com lampiões e canteiros com árvore
  const calcA = PMc('calcada.jpg', [1, 1], 0xd8ccb8); calcA.polygonOffset = true; calcA.polygonOffsetFactor = -2;
  function chaoPedra(xa, xb, za, zb) {
    const w = xb - xa, d = zb - za, geo = new THREE.PlaneGeometry(w, d, Math.ceil(w / 2), Math.ceil(d / 2)); geo.rotateX(-Math.PI / 2);
    const q = geo.attributes.position, uv = geo.attributes.uv, cx = (xa + xb) / 2, cz = (za + zb) / 2;
    for (let i = 0; i < q.count; i++) { const wx = cx + q.getX(i), wz = cz + q.getZ(i); q.setY(i, gy(wx, wz) + 0.05); uv.setXY(i, wx / 6.25, wz / 6.25); }
    geo.dispose();   /* pintada no chão (RUAS_PEDRA em game3d.js), sem placa por cima */
  }
  const copa = new THREE.MeshLambertMaterial({ color: 0x4a7a34, flatShading: true });
  const troncoM = PM('casca.jpg', [1, 3]), folhaOutono = cardMat('folhas.png'); folhaOutono.color.setRGB(1.25, 0.9, 0.55);
  function arvore3D(x, y, z, k) {
    const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = x * 2.3 + z; g.scale.setScalar(k); scene.add(g);
    const t = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.32, 3.6, 7), troncoM); t.position.y = 1.8; t.castShadow = true; g.add(t);
    const f = new THREE.Mesh(LEAF_G, Math.abs(Math.round(x + z)) % 4 === 1 ? folhaOutono : leafMat); f.castShadow = !TOUCH; g.add(f);
    if (typeof FOLIAGE !== 'undefined') FOLIAGE.push(f);
  }
  function arvoreCanteiro(x, z) { const y = gy(x, z);
    addC(new THREE.BoxGeometry(1.3, 0.4, 1.3), pedraE, x, y + 0.2, z, 0, false);
    arvore3D(x, y + 0.35, z, 0.95 + (Math.abs(Math.round(x * 3 + z * 7)) % 3) * 0.08); addOb(x, z, 0.8); }   /* árvore igual às do mapa (as pintadas pareciam artificiais, Rone 04/12) */
  const lampXYZ = [];   /* 05/12: os postes eram 12 peças cada (centenas de desenhos por quadro, Solmira travava no celular); agora são instâncias, ver montarPostes() */
  function lampiao(x, z, lado) { const y = gy(x, z); lampXYZ.push([x, y, z]); addOb(x, z, 0.3); }   /* poste 3D (o desenho em pé parecia "jogado ali", Rone 04/12) */
  const ferroL = new THREE.MeshLambertMaterial({ color: 0x2a2624 }), vidroL = new THREE.MeshBasicMaterial({ color: 0xffd890 }), pedraL = new THREE.MeshLambertMaterial({ color: 0x8a8070, flatShading: true });
  const brilhoL = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,220,150,0.9)'); gr.addColorStop(1, 'rgba(255,200,120,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); return new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.6 }); })();
  function lampiao3D(g) {
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 0.35, 8), pedraL); b.position.y = 0.17; g.add(b);
    const haste = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.075, 3.2, 6), ferroL); haste.position.y = 1.9; g.add(haste);
    const braco = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.6), ferroL); braco.position.set(0, 3.35, 0.28); g.add(braco);
    const cx = new THREE.Group(); cx.position.set(0, 3.0, 0.55); g.add(cx);
    const vd = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.12, 0.38, 6), vidroL); cx.add(vd);
    const tp = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.2, 6), ferroL); tp.position.y = 0.29; cx.add(tp);
    const fd = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.05, 6), ferroL); fd.position.y = -0.21; cx.add(fd);
    for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2, gr = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.4, 0.025), ferroL); gr.position.set(Math.cos(a) * 0.155, 0, Math.sin(a) * 0.155); cx.add(gr); }
  }
  function montarPostes() {
    const n = lampXYZ.length; if (!n) return;
    const proto = new THREE.Group(); lampiao3D(proto); fundir(proto); const mt = new THREE.Matrix4();
    proto.traverse(m => { if (!m.isMesh) return; const im = new THREE.InstancedMesh(m.geometry, m.material, n); im.castShadow = m.castShadow && !TOUCH; im.receiveShadow = true;
      lampXYZ.forEach(([x, y, z], i) => im.setMatrixAt(i, mt.makeTranslation(x, y, z))); im.instanceMatrix.needsUpdate = true; im.frustumCulled = false; scene.add(im); });
    const pos = new Float32Array(n * 3); lampXYZ.forEach(([x, y, z], i) => pos.set([x, y + 3.0, z + 0.55], i * 3));
    const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    scene.add(new THREE.Points(pg, new THREE.PointsMaterial({ map: brilhoL.map, size: 1.6, transparent: true, depthWrite: false, toneMapped: false })));
  }
  lampPos.forEach(([x, z]) => lampiao(x, z, 1));
  for (const s of [-1, 1]) {
    chaoPedra(VIL.x - 4, VIL.x + 4, s < 0 ? -62 : 17, s < 0 ? -17 : 62);
    for (let z = 22; z <= 56; z += 8) { lampiao(VIL.x - 5, s * z, 1); lampiao(VIL.x + 5, s * z, -1); }
    for (let z = 26; z <= 54; z += 14) { arvoreCanteiro(VIL.x - 6.6, s * z); arvoreCanteiro(VIL.x + 6.6, s * z); }
  }
  montarPostes();
  chaoPedra(VIL.x - 15, VIL.x + 15, -64, -57);          // praça do castelo
  chaoPedra(VIL.x - 13, VIL.x + 13, 56, 62);            // adro da catedral

  // ---- Castelo de Solmira (norte)
  /* 04/12 (Rone: "e a vez do castelo"): mesma pedra velha da Catedral (padrão), base escura, telhado de ardósia com
     textura e as pontas levemente tortas, ameias que caíram e janelas com peitoril */
  { const cx = VIL.x, y = gy(cx, -72), stone = pedraVelha(0xd6cfc2, y, 1), stoneE = pedraVelha(0x9a9285, y, 1), ardosiaT = PMc('telha.jpg', [3, 2], 0x56607a);
    addC(new THREE.BoxGeometry(18, 11, 11), stone, cx, y + 5.5, -74);                                        // corpo principal
    for (let k = -8; k <= 8; k += 2) if (k !== -4 && k !== 6) addC(new THREE.BoxGeometry(1, 0.8 + (k * 7 % 5) * 0.08, 1), stone, cx + k, y + 11.5, -68.6, 0, false);   // ameias (duas caíram)
    addC(new THREE.BoxGeometry(18.6, 1.3, 11.6), stoneE, cx, y + 0.65, -74); addC(new THREE.BoxGeometry(8.5, 1.2, 4.5), stoneE, cx, y + 0.6, -66.6);   // base escura
    /* 04/12 (Rone: "castelo ainda não está legal"): portaria nova em 3D. Arco ogival com três arquivoltas, porta de
       madeira com ferragens atrás da grade levadiça meio erguida, duas torres redondas com seteiras e telhado,
       mata-cães no alto, brasão da coroa, estandartes com franja, tochas acesas e degraus de pedra. */
    const FG = -64.6, madeiraP = new THREE.MeshLambertMaterial({ map: photo('madeira.jpg', [0.5, 1]), color: 0xb07a48, emissive: 0x5a3418 }), escuro = new THREE.MeshBasicMaterial({ color: 0x120c08 }), ouro = new THREE.MeshLambertMaterial({ color: 0xc89a3a });
    const arcoC = (w, h) => { const s = new THREE.Shape(), r = w / 2, hb = h - w * 0.75; s.moveTo(-r, 0); s.lineTo(r, 0); s.lineTo(r, hb); s.quadraticCurveTo(r, h - w * 0.2, 0, h); s.quadraticCurveTo(-r, h - w * 0.2, -r, hb); s.closePath(); return s; };
    const tela = (W, H, f) => { const c = document.createElement('canvas'); c.width = W; c.height = H; f(c.getContext('2d'), W, H); const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 4; return t; };
    const coroa = (g, x0, y0, k) => { g.fillStyle = '#e8b840'; g.strokeStyle = '#7a5214'; g.lineWidth = 2 * k; g.beginPath(); g.moveTo(x0 - 18 * k, y0 + 12 * k); g.lineTo(x0 - 20 * k, y0 - 10 * k); g.lineTo(x0 - 9 * k, y0); g.lineTo(x0, y0 - 16 * k); g.lineTo(x0 + 9 * k, y0); g.lineTo(x0 + 20 * k, y0 - 10 * k); g.lineTo(x0 + 18 * k, y0 + 12 * k); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = '#c83030'; for (const dx of [-10, 0, 10]) { g.beginPath(); g.arc(x0 + dx * k, y0 + 6 * k, 2.6 * k, 0, 7); g.fill(); } };
    const texBand = tela(128, 384, (g, W, H) => { g.fillStyle = '#8a1c20'; g.beginPath(); g.moveTo(0, 0); g.lineTo(W, 0); g.lineTo(W, H - 10); g.lineTo(W / 2, H - 70); g.lineTo(0, H - 10); g.closePath(); g.fill();
      g.strokeStyle = '#d8a83a'; g.lineWidth = 8; g.stroke(); g.fillStyle = '#d8a83a'; g.fillRect(0, 0, W, 16);
      g.fillStyle = 'rgba(0,0,0,.18)'; for (let x = 10; x < W; x += 22) g.fillRect(x, 16, 6, H - 90);
      coroa(g, W / 2, 130, 2); g.fillStyle = '#d8a83a'; g.fillRect(W / 2 - 3, 190, 6, 70); g.fillRect(W / 2 - 22, 210, 44, 6); });
    const texBrasao = tela(256, 300, (g, W, H) => { g.beginPath(); g.moveTo(20, 10); g.lineTo(W - 20, 10); g.lineTo(W - 20, 150); g.quadraticCurveTo(W - 20, 250, W / 2, H - 6); g.quadraticCurveTo(20, 250, 20, 150); g.closePath();
      g.fillStyle = '#8a1c20'; g.fill(); g.lineWidth = 12; g.strokeStyle = '#d8a83a'; g.stroke(); g.fillStyle = '#1e3a6a'; g.fillRect(W / 2, 16, W / 2 - 26, 130); coroa(g, W / 2, 150, 3.4); });
    /* corpo da portaria e base */
    addC(new THREE.BoxGeometry(9, 9.5, 4.4), stone, cx, y + 4.75, FG - 2.2);
    addC(new THREE.BoxGeometry(9.4, 1.2, 4.7), stoneE, cx, y + 0.6, FG - 2.2);
    addC(new THREE.BoxGeometry(9.3, 0.3, 4.6), stoneE, cx, y + 6.6, FG - 2.2, 0, false);   /* friso */
    /* mata-cães: mísulas, parapeito saliente e ameias */
    for (let k = -4; k <= 4; k++) addC(new THREE.BoxGeometry(0.35, 0.7, 0.6), stoneE, cx + k, y + 9.15, FG + 0.2, 0, false);
    addC(new THREE.BoxGeometry(9.6, 1.1, 0.8), stone, cx, y + 10, FG + 0.15);
    for (let k = -4; k <= 4; k += 2) addC(new THREE.BoxGeometry(0.9, 0.9, 0.8), stone, cx + k, y + 11, FG + 0.15, 0, false);
    /* arco: três arquivoltas de pedra */
    for (let k = 0; k < 3; k++) { const w = 3.4 + k * 0.55, h = 5.2 + k * 0.32, fora = arcoC(w + 0.45, h + 0.3); fora.holes.push(new THREE.Path(arcoC(w, h).getPoints(16)));
      addC(new THREE.ExtrudeGeometry(fora, { depth: 0.5 - k * 0.12, bevelEnabled: false, curveSegments: 10 }), k === 1 ? stoneE : stone, cx, y, FG - 0.02 + (2 - k) * 0.0, 0); }
    addC(new THREE.ShapeGeometry(arcoC(3.4, 5.2), 10), escuro, cx, y + 0.01, FG + 0.01, 0, false);
    /* porta de madeira com tábuas, travessas e cravos de ferro (recuada no arco) */
    addC(new THREE.ShapeGeometry(arcoC(3.1, 4.7), 10), madeiraP, cx, y + 0.01, FG + 0.03, 0, false);
    addC(new THREE.BoxGeometry(0.05, 4.5, 0.05), escuro, cx, y + 2.25, FG + 0.05, 0, false);
    for (const hh of [0.9, 2.3, 3.6]) { addC(new THREE.BoxGeometry(3.0, 0.14, 0.06), ferro, cx, y + hh, FG + 0.07, 0, false);
      for (let k = -5; k <= 5; k++) if (k) addC(new THREE.SphereGeometry(0.045, 5, 4), ferro, cx + k * 0.26, y + hh, FG + 0.11, 0, false); }
    for (const sx of [-0.25, 0.25]) addC(new THREE.TorusGeometry(0.16, 0.035, 5, 12), ouro, cx + sx, y + 1.9, FG + 0.12, 0, false);
    /* grade levadiça meio erguida, com pontas */
    { const gw = 3.3, gy0 = y + 2.3, gh = 3.4;
      for (let k = -3; k <= 3; k++) { addC(new THREE.BoxGeometry(0.1, gh, 0.1), ferro, cx + k * gw / 7, gy0 + gh / 2, FG + 0.22, 0, false); addC(new THREE.ConeGeometry(0.08, 0.3, 4), ferro, cx + k * gw / 7, gy0 - 0.12, FG + 0.22, 0, false).rotation.x = Math.PI; }
      for (const hh of [0.3, 1.3, 2.3]) addC(new THREE.BoxGeometry(gw, 0.09, 0.09), ferro, cx, gy0 + hh, FG + 0.24, 0, false); }
    /* brasão da coroa sobre o portão */
    addC(new THREE.BoxGeometry(2.3, 2.7, 0.15), stoneE, cx, y + 7.5, FG + 0.05, 0, false);
    addC(new THREE.PlaneGeometry(1.9, 2.25), new THREE.MeshLambertMaterial({ map: texBrasao, transparent: true, alphaTest: 0.3 }), cx, y + 7.5, FG + 0.14, 0, false);
    /* estandartes com haste de ferro e pontas de ouro */
    const bandM = new THREE.MeshLambertMaterial({ map: texBand, transparent: true, alphaTest: 0.3, side: THREE.DoubleSide });
    for (const s of [-1, 1]) { const bx = cx + s * 3.3;
      addC(new THREE.PlaneGeometry(1.1, 3.3), bandM, bx, y + 5.15, FG + 0.12, 0, false);
      addC(new THREE.CylinderGeometry(0.04, 0.04, 1.5, 6), ferro, bx, y + 6.85, FG + 0.14, 0, false).rotation.z = Math.PI / 2;
      for (const e of [-0.75, 0.75]) addC(new THREE.SphereGeometry(0.08, 6, 5), ouro, bx + e, y + 6.85, FG + 0.14, 0, false); }
    /* tochas acesas dos dois lados do arco */
    const chama = new THREE.MeshBasicMaterial({ color: 0xffa040, toneMapped: false });
    for (const s of [-1, 1]) { const tx = cx + s * 2.55;
      addC(new THREE.BoxGeometry(0.12, 0.12, 0.45), ferro, tx, y + 3.05, FG + 0.22, 0, false);
      addC(new THREE.CylinderGeometry(0.14, 0.07, 0.35, 6), ferro, tx, y + 3.3, FG + 0.42, 0, false);
      addC(new THREE.ConeGeometry(0.13, 0.42, 6), chama, tx, y + 3.66, FG + 0.42, 0, false);
      const gl = new THREE.Sprite(brilhoL); gl.scale.setScalar(2.2); gl.position.set(tx, y + 3.7, FG + 0.45); scene.add(gl); }
    /* degraus de pedra */
    for (let k = 0; k < 3; k++) addC(new THREE.BoxGeometry(6.2 - k * 0.6, 0.12 * (k + 1), 0.55), stoneE, cx, y + 0.06 * (k + 1), FG + 1.5 - k * 0.5, 0, false);
    /* torres da portaria, com seteiras, mata-cães e telhado */
    for (const s of [-1, 1]) { const tx = cx + s * 5.8, tz = FG - 1.3;
      addC(new THREE.CylinderGeometry(1.9, 2.1, 12, 16), stone, tx, y + 6, tz);
      addC(new THREE.CylinderGeometry(2.2, 2.2, 1.0, 16), stoneE, tx, y + 0.5, tz);
      addC(new THREE.CylinderGeometry(2.05, 2.05, 0.25, 16), stoneE, tx, y + 6.6, tz, 0, false);
      for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; addC(new THREE.BoxGeometry(0.3, 0.6, 0.5), stoneE, tx + Math.sin(a) * 2.05, y + 11.7, tz + Math.cos(a) * 2.05, a, false); }
      addC(new THREE.CylinderGeometry(2.35, 2.35, 0.9, 16), stone, tx, y + 12.4, tz);
      for (let k = 0; k < 10; k++) { if (s > 0 && k === 3) continue; const a = k / 10 * Math.PI * 2; addC(new THREE.BoxGeometry(0.6, 0.7, 0.4), stone, tx + Math.sin(a) * 2.2, y + 13.2, tz + Math.cos(a) * 2.2, a, false); }
      addC(new THREE.ConeGeometry(2.0, 4.4, 16), ardosiaT, tx, y + 15.1, tz).rotation.z = s * 0.02;
      addC(new THREE.SphereGeometry(0.14, 6, 5), ouro, tx, y + 17.35, tz, 0, false);
      for (const hh of [3.2, 8.6]) { addC(new THREE.BoxGeometry(0.14, 1.1, 0.1), escuro, tx, y + hh, tz + 1.97 - (hh > 5 ? 0.04 : 0), 0, false); addC(new THREE.BoxGeometry(0.5, 0.12, 0.1), escuro, tx, y + hh, tz + 1.97, 0, false); } }
    /* vitral das janelas (mesmo vidro da Catedral) com moldura de pedra em arco */
    const vidroC = new THREE.MeshBasicMaterial({ map: new THREE.TextureLoader().load((window.GAME_BASE || '') + 'arte/torre/vitral_vidro.webp', t => { t.encoding = THREE.sRGBEncoding; }), toneMapped: false });
    const janelaC = (w, h, x, yy, z) => { const g = new THREE.Group(); g.position.set(x, yy, z); capG.add(g);
      const vg = new THREE.ShapeGeometry(arcoC(w, h), 8), uv = vg.attributes.uv, ps = vg.attributes.position;
      for (let k = 0; k < ps.count; k++) uv.setXY(k, (ps.getX(k) + w / 2) / w, ps.getY(k) / h);
      const v = new THREE.Mesh(vg, vidroC); v.position.z = 0.04; g.add(v);
      const fora = arcoC(w + 0.4, h + 0.25); fora.holes.push(new THREE.Path(arcoC(w, h).getPoints(16).map(q => new THREE.Vector2(q.x, q.y + 0.1))));
      const mg = new THREE.ExtrudeGeometry(fora, { depth: 0.22, bevelEnabled: false, curveSegments: 8 }); mg.translate(0, -0.1, 0); g.add(new THREE.Mesh(mg, stoneE));
      const pt = new THREE.Mesh(new THREE.BoxGeometry(w + 0.6, 0.16, 0.4), stoneE); pt.position.set(0, -0.12, 0.16); g.add(pt); };
    for (const [dx, dz] of [[-10, -68], [10, -68], [-10, -80], [10, -80]]) {                              // 4 torres redondas
      addC(new THREE.CylinderGeometry(2.4, 2.6, 15, 14), stone, cx + dx, y + 7.5, dz);
      addC(new THREE.CylinderGeometry(2.75, 2.75, 0.5, 14), stoneE, cx + dx, y + 15, dz); addC(new THREE.ConeGeometry(3, 6, 14), ardosiaT, cx + dx, y + 18, dz).rotation.z = (dx * dz % 7) * 0.006;
      addC(new THREE.CylinderGeometry(0.04, 0.04, 2), ferro, cx + dx, y + 22, dz, 0, false);
      addC(new THREE.PlaneGeometry(1, 0.6), new THREE.MeshLambertMaterial({ color: 0x9a2a2a, side: THREE.DoubleSide }), cx + dx + 0.5, y + 22.6, dz, 0, false); }
    addC(new THREE.BoxGeometry(7, 20, 7), stone, cx, y + 10, -76);                                          // torre central
    const tp = addC(new THREE.ConeGeometry(5.6, 7, 4), ardosiaT, cx, y + 23.5, -76); tp.rotation.z = 0.012; tp.rotation.y = Math.PI / 4;
    for (const [px, py, pz] of [[-6, 5.2, -68.48], [6, 5.2, -68.48], [0, 13, -72.48], [-2, 13, -72.48], [2, 13, -72.48]]) janelaC(px === 0 ? 1.1 : 0.9, px === 0 ? 2.4 : 2.0, cx + px, y + py, pz);
    for (let x = -117; x <= -93; x += 3) for (let z = -81; z <= -65; z += 3) addOb(x, z, 2.2);
  }

  // ---- Catedral (sul), de frente para a praça. Refeita em 04/12 (pedido do Rone: "tipo medieval igual a torre,
  // mas com um pouco mais de defeito, tá muito certinho, e esse vitral tá horrível"): pedra gasta e manchada,
  // contrafortes, torres desiguais (uma perdeu a ponta e uns ameias), rachaduras, musgo na base e rosácea de pedra.
  { const cx = VIL.x, y = gy(cx, 72), FR = 62.7;   /* FR = plano da fachada (virada para a praça, -z) */
    const rnd = (() => { let q = 9137; return () => (q = q * 16807 % 2147483647) / 2147483647; })();
    /* pedra velha (04/12, Rone: "ainda está meio que desenho, acho que é a cor"): em vez de cor lisa com luz própria,
       os blocos têm tamanho real em qualquer face (textura pelo espaço do mundo), cada bloco num tom, sujeira
       escorrida de cima, base encardida e um pouco de verde de umidade perto do chão. A luz própria ficou bem fraca. */
    const pedraC = pedraVelha(0xd6cfc2, y, 1), pedraV = pedraVelha(0xc2b9aa, y, 1), pedraEsc = pedraVelha(0x9a9285, y, 1);
    const musgo = new THREE.MeshLambertMaterial({ color: 0x5a6a44 }), telhado = PMc('telha.jpg', [3, 2], 0x5a6070), fresta = new THREE.MeshBasicMaterial({ color: 0x2a241e });
    const vidroG = new THREE.MeshBasicMaterial({ map: new THREE.TextureLoader().load((window.GAME_BASE || '') + 'arte/torre/vitral_vidro.webp', t => { t.encoding = THREE.sRGBEncoding; }), toneMapped: false });
    const arco = (w, h) => { const s = new THREE.Shape(), r = w / 2, hb = h - w * 0.75; s.moveTo(-r, 0); s.lineTo(r, 0); s.lineTo(r, hb); s.quadraticCurveTo(r, h - w * 0.2, 0, h); s.quadraticCurveTo(-r, h - w * 0.2, -r, hb); s.closePath(); return s; };
    /* janela gótica: vidro pintado + moldura de pedra em relevo (como as da Torre) */
    const janela = (w, h, x, yy, z, ry) => {
      const g = new THREE.Group(); g.position.set(x, yy, z); g.rotation.y = ry; capG.add(g);
      const vg = new THREE.ShapeGeometry(arco(w, h), 8), uv = vg.attributes.uv, ps = vg.attributes.position;
      for (let k = 0; k < ps.count; k++) uv.setXY(k, (ps.getX(k) + w / 2) / w, ps.getY(k) / h);
      const v = new THREE.Mesh(vg, vidroG); v.position.z = 0.05; g.add(v);
      const fora = arco(w + 0.45, h + 0.3); fora.holes.push(new THREE.Path(arco(w, h).getPoints(16).map(p => new THREE.Vector2(p.x, p.y + 0.1))));
      const mg = new THREE.ExtrudeGeometry(fora, { depth: 0.25, bevelEnabled: false, curveSegments: 8 }); mg.translate(0, -0.1, 0); g.add(new THREE.Mesh(mg, pedraV));
      const pt = new THREE.Mesh(new THREE.BoxGeometry(w + 0.7, 0.18, 0.45), pedraV); pt.position.set(0, -0.12, 0.18); g.add(pt);
    };
    /* nave e base de pedra escura com musgo */
    addC(new THREE.BoxGeometry(11, 9, 19), pedraC, cx, y + 4.5, 72.5);
    addC(new THREE.BoxGeometry(11.5, 1.1, 19.5), pedraEsc, cx, y + 0.55, 72.5);
    for (let k = 0; k < 14; k++) { const lado = k % 2 ? 1 : -1, z = 64 + rnd() * 17, w = 0.8 + rnd() * 1.6;
      addC(new THREE.BoxGeometry(0.08, 0.25 + rnd() * 0.5, w), musgo, cx + lado * 5.78, y + 0.25 + rnd() * 0.3, z, 0, false); }
    /* telhado de duas águas com o cume levemente torto */
    const tri = new THREE.Shape(); tri.moveTo(-6.3, 0); tri.lineTo(6.3, 0); tri.lineTo(0.15, 5.2); tri.closePath();
    const tg = new THREE.ExtrudeGeometry(tri, { depth: 19.4, bevelEnabled: false }); tg.translate(0, 0, -9.7);
    addC(tg, [pedraC, telhado], cx, y + 9, 72.9).rotation.z = 0.008;   /* frontão de pedra, águas de telha */
    /* contrafortes nas laterais (cada um um pouco diferente) */
    for (const lado of [-1, 1]) for (let z = 66; z <= 80; z += 4.6) {
      const h = 6.2 + rnd() * 1.2, b = addC(new THREE.BoxGeometry(0.9, h, 1.1), pedraV, cx + lado * 5.95, y + h / 2, z + (rnd() - 0.5) * 0.3);
      b.rotation.z = lado * (rnd() - 0.3) * 0.03;
      const top = addC(new THREE.BoxGeometry(0.9, 1.2, 1.1), pedraV, cx + lado * 5.75, y + h + 0.3, z); top.rotation.z = lado * 0.55;
      janela(1.0, 3.1, cx + lado * 5.52, y + 3.4, z + 2.3, lado * Math.PI / 2);
    }
    /* fachada: portal em arco ogival com arquivoltas, porta de madeira e rachaduras */
    for (let k = 0; k < 3; k++) {
      const w = 2.6 + k * 0.7, h = 4.2 + k * 0.35,   /* arcos mais baixos para não encostar na rosácea (Rone, 04/12) */ fora = arco(w + 0.5, h + 0.35); fora.holes.push(new THREE.Path(arco(w, h).getPoints(16)));
      const g = new THREE.ExtrudeGeometry(fora, { depth: 0.35 - k * 0.08, bevelEnabled: false, curveSegments: 10 });
      addC(g, k === 1 ? pedraEsc : pedraV, cx, y, FR - 0.32 + k * 0.1, Math.PI);
    }
    addC(new THREE.ShapeGeometry(arco(2.6, 4.2), 10), PMc('madeira.jpg', [0.6, 1], 0x4a3020), cx, y + 0.02, FR - 0.04, Math.PI, false);
    addC(new THREE.BoxGeometry(0.06, 4.0, 0.04), fresta, cx, y + 2.0, FR - 0.08, 0, false);
    for (const [x0, y0, pts] of [[-3.6, 3.2, [[0.4, 0.9], [-0.2, 0.8], [0.3, 0.7]]], [3.1, 6.8, [[-0.3, 0.7], [0.25, 0.9]]], [-4.4, 7.5, [[0.2, -0.8], [-0.3, -0.6]]]]) {
      let px = cx + x0, py = y + y0;
      for (const [dx, dy] of pts) { const L = Math.hypot(dx, dy), r = addC(new THREE.BoxGeometry(0.05, L, 0.03), fresta, px + dx / 2, py + dy / 2, FR - 0.04, 0, false); r.rotation.z = -Math.atan2(dx, dy); px += dx; py += dy; }
    }
    /* rosácea pintada no Gemini pelo Rone (04/12), já com o rendilhado de pedra; aqui só o anel de pedra em volta */
    { const R = 2.1, rc = y + 8.1, tx = new THREE.TextureLoader().load((window.GAME_BASE || '') + 'arte/torre/rosacea.webp'); tx.encoding = THREE.sRGBEncoding; tx.anisotropy = 4;
      addC(new THREE.CircleGeometry(R, 40), new THREE.MeshBasicMaterial({ map: tx, toneMapped: false, color: 0xe0dcd4 }), cx, rc, FR - 0.05, Math.PI, false);
      addC(new THREE.TorusGeometry(R + 0.08, 0.2, 6, 40), pedraV, cx, rc, FR - 0.1, 0, false);
      addC(new THREE.TorusGeometry(R + 0.45, 0.12, 4, 40), pedraEsc, cx, rc, FR - 0.08, 0, false); }
    /* torres desiguais: a da esquerda alta com flecha; a da direita perdeu a ponta e ficou com ameias quebradas */
    for (const s of [-1, 1]) {
      const alta = s < 0, H = alta ? 17 : 13.5, W = alta ? 3.9 : 3.6, tx = cx + s * 4.7;
      addC(new THREE.BoxGeometry(W, H, W), pedraC, tx, y + H / 2, 63.3).rotation.z = s * 0.006;
      addC(new THREE.BoxGeometry(W + 0.35, 1.3, W + 0.35), pedraEsc, tx, y + 0.65, 63.3);
      for (const hh of [5.5, 10.5]) addC(new THREE.BoxGeometry(W + 0.2, 0.25, W + 0.2), pedraV, tx, y + hh, 63.3, 0, false);
      janela(0.8, 2.2, tx, y + (alta ? 12.2 : 8.4), 63.3 - W / 2 - 0.02, Math.PI);
      janela(0.7, 1.8, tx, y + 7.2 - (alta ? 0 : 1.2), 63.3 - W / 2 - 0.02, Math.PI);
      if (alta) {
        addC(new THREE.BoxGeometry(W + 0.4, 0.35, W + 0.4), pedraV, tx, y + H + 0.17, 63.3);
        addC(new THREE.ConeGeometry(2.7, 8, 4), telhado, tx, y + H + 4.3, 63.3, Math.PI / 4).rotation.z = 0.025;
        for (const [ax, az] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) addC(new THREE.ConeGeometry(0.35, 1.6, 4), pedraV, tx + ax * W / 2, y + H + 1.1, 63.3 + az * W / 2, Math.PI / 4);
      } else {
        addC(new THREE.BoxGeometry(W + 0.3, 0.4, W + 0.3), pedraV, tx, y + H + 0.2, 63.3);
        for (let k = 0; k < 12; k++) { if (k === 2 || k === 7 || k === 8) continue;   /* ameias que caíram */
          const lado = Math.floor(k / 3), t = (k % 3 - 1) * (W / 2.6), [mx, mz] = [[t, -W / 2], [W / 2, t], [-t, W / 2], [-W / 2, -t]][lado];
          addC(new THREE.BoxGeometry(0.6, 0.6 + rnd() * 0.35, 0.6), pedraV, tx + mx, y + H + 0.6, 63.3 + mz); }
        addC(new THREE.BoxGeometry(0.7, 0.45, 0.6), pedraV, tx + 1.2, y + 0.22, 61.0).rotation.y = 0.5;   /* pedra caída no chão */
      }
    }
    for (let x = -110; x <= -100; x += 2.5) for (let z = 62; z <= 82; z += 2.5) addOb(x, z, 1.6);
    for (const s of [-1, 1]) addOb(cx + s * 4.7, 63.3, 2.6);
  }

  // ---- bairros de casas (de frente para a avenida)
  const bairro = new THREE.Group(); scene.add(bairro);
  const CORES = ['#7a5546', '#5a5e64', '#6e5a44', '#4e545a', '#7a5a40', '#5e5048', '#585e5e', '#6a4a3a', '#56606a'];
  const CASAS_CAP = [];
  let ci = 0;
  for (const z of [-47, -58, -69, -79, 47, 58, 69]) for (const x of [-133, -124, -86, -77]) {
    if (z > 60 && x < -110) continue;                                    // ali fica a praça do mercado
    if (z === 69 && x === -77) continue;                                 // e ali o parque
    CASAS_CAP.push([x, z]); bairro.attach(house(x, z, x < VIL.x ? Math.PI / 2 : -Math.PI / 2, 5.2, 4.6, CORES[ci++ % CORES.length], 'wood'));
  }
  fundir(bairro); decor(bairro, 45);
  // praça do mercado (sudoeste) e parque com lago (sudeste)
  const merc = new THREE.Group(); scene.add(merc);
  for (const [x, z, r] of [[-136, 67, Math.PI / 2], [-136, 74, Math.PI / 2], [-128, 79, Math.PI], [-121, 79, Math.PI], [-121, 67, -Math.PI / 2]]) merc.attach(house(x, z, r, 3.2, 2.4, null, 'tent'));
  fundir(merc); decor(merc, 30);
  chaoPedra(-139, -117, 63, 82);
  { const y = gy(-80, 77), agua = new THREE.Mesh(new THREE.CircleGeometry(4.2, 24).rotateX(-Math.PI / 2), typeof waterMat !== 'undefined' ? waterMat : new THREE.MeshLambertMaterial({ color: 0x4a8ab8 }));
    agua.position.set(-80, y + 0.08, 77); capG.add(agua);
    addC(new THREE.TorusGeometry(4.3, 0.3, 6, 28).rotateX(Math.PI / 2), pedraE, -80, y + 0.15, 77, 0, false); addOb(-80, 77, 4.4);
    for (const [x, z] of [[-91, 73], [-90, 81], [-72, 72], [-71, 81], [-86, 70]]) arvoreCanteiro(x, z); }

  // ---- guardas nos portões e no castelo (ficam parados, de vigia)
  const GUARDAS = [[X0 + 2.2, -4], [X0 + 2.2, 4], [X1 - 2.2, -4], [X1 - 2.2, 4], [VIL.x - 3, -62], [VIL.x + 3, -62]].map(([x, z]) => ({ x, z, face: z < -50 ? 0 : x < VIL.x ? -Math.PI / 2 : Math.PI / 2 }));
  fundir(capG); decor(capG, 70);

  // ---------------- moradores andando pela cidade (pedido do Rone: "muitas pessoas andando")
  // Cada um vai de ponto em ponto (volta da praça, rua de pedra e a porta das casas), só por caminho livre,
  // e para um pouco em cada lugar. Cada jogador vê os seus (não passam pelo servidor). Criados para o jogo.
  const NOS = [];
  const livre = (x, z) => !blocked(x, z, 0.4);
  for (let k = 0; k < 18; k++) { const [x, z] = P2(19.5, k * 20); NOS.push({ x, z }); }                  // volta da praça
  for (const lado of [1, -1]) for (const d of [23, 29, 35]) for (const zz of [-1.6, 1.6]) NOS.push({ x: VIL.x + lado * d, z: VIL.z + zz });   // rua
  const CASAS = [[-125, -22], [-84, -24], [-127, 22], [-84, 22], [-135, -6], ...[[36, -150], [36, -115], [37, -28], [37, 28], [36, 65], [36, 115], [36, 150]].map(([r, g]) => P2(r, g))];
  const ehLoja = (hx, hz) => LOJAS.some(L => { const [lx, lz] = P2(36, L.g); return Math.hypot(lx - hx, lz - hz) < 3; });
  for (const [hx, hz] of CASAS) { if (ehLoja(hx, hz)) continue; const d = Math.hypot(VIL.x - hx, VIL.z - hz), k = 4.6 / d; NOS.push({ x: hx + (VIL.x - hx) * k, z: hz + (VIL.z - hz) * k, porta: true }); }   // na frente da porta
  for (const L of LOJAS) NOS.push({ x: L.fregues[0], z: L.fregues[1], loja: L });                     // no balcão das lojinhas
  // a capital: avenidas, praças do castelo e da catedral, ruas dos bairros, mercado, parque e a porta das casas novas
  for (const sg of [-1, 1]) { for (const z of [24, 32, 40, 48, 56]) for (const dx of [-2, 2]) NOS.push({ x: VIL.x + dx, z: sg * z });
    for (const z of [44, 52, 63, 74]) for (const x of [-118, -129, -92, -81]) NOS.push({ x, z: sg * z }); }
  for (const dx of [-12, -6, 6, 12]) { NOS.push({ x: VIL.x + dx, z: -60 }); NOS.push({ x: VIL.x + dx, z: 59 }); }
  for (const [x, z] of [[-128, 70], [-130, 76], [-126, 65], [-86, 66], [-74, 76], [-86, 82]]) NOS.push({ x, z });
  for (const [hx, hz] of CASAS_CAP) NOS.push({ x: hx + (hx < VIL.x ? 3.9 : -3.9), z: hz, porta: true });
  const caminhoLivre = (a, b) => { const d = Math.hypot(b.x - a.x, b.z - a.z), n = Math.ceil(d / 0.6); for (let i = 1; i <= n; i++) if (!livre(a.x + (b.x - a.x) * i / n, a.z + (b.z - a.z) * i / n)) return false; return true; };
  const ROSTOS = ['s_aldea', 's_aldeao', 's_senhora', 's_mascate', 's_menina', 's_menino', 's_ancia', 's_refugiada'];   /* o leitor saiu: cabeça enorme e corpo de barril (Rone, 04/12: "boneco feio") */
  let moradores = null;
  function criar() {
    const nos = NOS.filter(n => livre(n.x, n.z));
    // ligações: cada ponto conhece os pontos perto (até 15 m) que dá para alcançar em linha reta
    for (const n of nos) n.viz = nos.filter(o => o !== n && Math.hypot(o.x - n.x, o.z - n.z) < 15 && caminhoLivre(n, o));
    const usaveis = nos.filter(n => n.viz.length);
    moradores = Array.from({ length: 30 }, (_, i) => {
      const base = ROSTOS[i % ROSTOS.length], crianca = /menin/.test(base), no = usaveis[(i * 7) % usaveis.length];
      const g = new THREE.Group(); scene.add(g);
      const act = SpriteKit.actor({ kind: 'dir', base }); g.add(act.root);
      return { g, act, x: no.x, z: no.z, no, alvo: null, para: Math.random() * 4, face: Math.random() * TAU, vel: crianca ? 2.3 : 1.2 + Math.random() * 0.5 };
    });    for (const G of GUARDAS) { G.g = new THREE.Group(); scene.add(G.g); G.act = SpriteKit.actor({ kind: 'dir', base: 's_aldeao' }); G.g.add(G.act.root); G.g.position.set(G.x, groundY(G.x, G.z), G.z); }
    for (const L of LOJAS) { const g = new THREE.Group(); scene.add(g); const act = SpriteKit.actor({ kind: 'dir', base: L.vend }); g.add(act.root);
      L.v = { g, act, x: L.vendedor[0], z: L.vendedor[1], cd: 3 + Math.random() * 10 }; g.position.set(L.v.x, groundY(L.v.x, L.v.z), L.v.z); }
  }
  function update(dt) {
    const perto = Math.hypot(P.x - VIL.x, P.z - VIL.z) < 110 && !inTower(P.z);
    if (moradores) for (const m of moradores) m.g.visible = perto;
    if (!perto) return;
    if (!moradores) { if (typeof SpriteKit === 'undefined' || !SpriteKit.ready) return; criar(); }
    for (const m of moradores) {
      let anda = false;
      if (m.para > 0) m.para -= dt;
      else {
        if (!m.alvo) { const v = m.no.viz, lj = v.filter(n => n.loja); m.alvo = lj.length && Math.random() < 0.45 ? lj[Math.floor(Math.random() * lj.length)] : v[Math.floor(Math.random() * v.length)]; }   // gostam de passar nas lojinhas
        const dx = m.alvo.x - m.x, dz = m.alvo.z - m.z, d = Math.hypot(dx, dz), passo = m.vel * dt;
        if (d <= passo) { m.x = m.alvo.x; m.z = m.alvo.z; m.no = m.alvo; m.alvo = null; m.para = m.no.loja ? 5 + Math.random() * 5 : m.no.porta ? 2 + Math.random() * 5 : Math.random() < 0.4 ? 1 + Math.random() * 3 : 0;
          if (m.no.loja) { m.face = m.no.loja.ry + Math.PI; if (Math.random() < 0.6) falar(m, COMPRA[Math.floor(Math.random() * COMPRA.length)]); } }
        else { m.x += dx / d * passo; m.z += dz / d * passo; m.face = Math.atan2(dx, dz); anda = true; }
      }
      if (anda && Math.random() < dt * 0.25) { const o = moradores.find(o => o !== m && Math.hypot(o.x - m.x, o.z - m.z) < 2.5); if (o) falar(m, OI[Math.floor(Math.random() * OI.length)]); }   // cruzou com alguém: cumprimenta
      // parado perto de você: olha para você
      const pd = Math.hypot(P.x - m.x, P.z - m.z);
      m.g.position.set(m.x, groundY(m.x, m.z), m.z);
      m.act.update(dt, { face: !anda && pd < 4 ? Math.atan2(P.x - m.x, P.z - m.z) : m.face, moving: anda });
    }
  }
  function updateVila(dt) {
    update(dt);
    const perto = Math.hypot(P.x - VIL.x, P.z - VIL.z) < 110 && !inTower(P.z);
    for (const L of LOJAS) if (L.v) { L.v.g.visible = perto;
      if (!perto) continue;
      const pd = Math.hypot(P.x - L.v.x, P.z - L.v.z);
      L.v.act.update(dt, { face: pd < 5 ? Math.atan2(P.x - L.v.x, P.z - L.v.z) : L.ry, moving: false });
      L.v.cd -= dt; if (L.v.cd <= 0) { L.v.cd = 9 + Math.random() * 12; if (pd < 28) falar(L.v, L.fala[Math.floor(Math.random() * L.fala.length)]); } }   // o vendedor anuncia
    for (const G of GUARDAS) if (G.act) { G.g.visible = perto; if (perto) G.act.update(dt, { face: Math.hypot(P.x - G.x, P.z - G.z) < 4 ? Math.atan2(P.x - G.x, P.z - G.z) : G.face, moving: false }); }   // guardas de vigia
    if (!perto) { for (const b of baloes) b.el.remove(); baloes.length = 0; } else tickBaloes(dt);
  }
  return { update: updateVila, moradores: () => moradores || [] };
})();
