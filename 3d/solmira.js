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
    t.add(Casas3D.peca('torreSino', o => Casas3D.torreSino(o)));
    // relógio na frente (virado para a praça)
    const rel = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
      g.fillStyle = '#f2e6c8'; g.beginPath(); g.arc(64, 64, 60, 0, 7); g.fill(); g.lineWidth = 6; g.strokeStyle = '#4a3a2a'; g.stroke();
      g.fillStyle = '#4a3a2a'; for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; g.fillRect(64 + Math.sin(a) * 48 - 3, 64 - Math.cos(a) * 48 - 3, 6, 6); }
      g.lineWidth = 5; g.beginPath(); g.moveTo(64, 64); g.lineTo(64, 30); g.moveTo(64, 64); g.lineTo(88, 72); g.stroke(); return new THREE.CanvasTexture(c); })();
    const rm = new THREE.Mesh(new THREE.CircleGeometry(1.1, 24), new THREE.MeshLambertMaterial({ map: rel })); rm.position.set(0, 7.6, 1.84); t.add(rm);
    addOb(x, z, 2.6); }

  // ---------------- portões leste e oeste, com torrinhas, muro curto e a placa
  const placaTex = (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 64; const g = c.getContext('2d');
    g.fillStyle = '#5a3a22'; g.fillRect(0, 0, 256, 64); g.strokeStyle = '#c8962a'; g.lineWidth = 5; g.strokeRect(4, 4, 248, 56);
    g.fillStyle = '#f2d890'; g.font = 'bold 34px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('SOLMIRA', 128, 34); return new THREE.CanvasTexture(c); })();
  const K3 = Casas3D, pecaEm = (chave, faz, x, y, z, ry, pai) => { const m = K3.peca(chave, faz); m.position.set(x, y, z); m.rotation.y = ry; (pai || cid).add(m); return m; };
  /* muralha em pedaços de 7,6 m (quatro desenhos que se repetem); cada pedaço só é desenhado quando está na tela e perto */
  const TR = 7.62; let nTr = 0;
  function pedacoMuro(x, z, ry, pai) { const a = [-1, 0, 1].map(k => gy(x + Math.cos(ry) * k * TR / 2, z - Math.sin(ry) * k * TR / 2)); const v = nTr++ % 4; return pecaEm('muro' + v, o => K3.trecho(o, TR, 4.4, v * 7 + 3), x, Math.min(...a) - 0.15, z, ry, pai); }
  function portao(lado) {
    const x = VIL.x + lado * 38, zs = [VIL.z - 6.5, VIL.z + 6.5], yb = Math.max(gy(x, zs[0]), gy(x, zs[1]));
    for (const z of zs) { pecaEm('torrinha', o => K3.torreRedonda(o, 1.5, 7.4, { telha: K3.mat.TERRACOTA }), x, gy(x, z) - 0.3, z, 0); addOb(x, z, 1.7); }
    pecaEm('passadico', o => K3.passadico(o, 10.6), x, yb, VIL.z, Math.PI / 2);
    for (const f of [1, -1]) {                                                                   // uma placa para cada lado (de um lado só, por dentro lia "ARIMLOS")
      const placa = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 0.8), new THREE.MeshLambertMaterial({ map: placaTex, emissive: 0x3a3020 }));
      placa.position.set(x + f * 1.3, yb + 4.72, VIL.z); placa.rotation.y = f > 0 ? Math.PI / 2 : -Math.PI / 2; cid.add(placa); }
    add(new THREE.BoxGeometry(2.56, 0.9, 3.3), madeira, x, yb + 4.72, VIL.z, 0, false);
    zs.forEach((z, i) => { pecaEm('estandarte' + i, o => K3.estandarte(o, K3.mat.ESTAND[i]), x - lado * 1.55, gy(x, z) + 5.6, z, lado > 0 ? -Math.PI / 2 : Math.PI / 2);
      const s = Math.sign(z - VIL.z); pedacoMuro(x, z + s * 5.1, Math.PI / 2); for (let k = 0; k < 4; k++) addOb(x, z + s * (2.4 + k * 2), 1.1); });   /* muro saindo de cada torrinha */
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
  const BANCAS = [], banca = (g, x, z, ry) => { BANCAS.push({ x, z, ry, tipo: g.userData.tipo }); return g; };   /* cada barraca de rua ganha um vendedor (mais abaixo) */
  // do lado sul a oeste ficam mais para fora, longe da tenda da Cartomante Zaíra
  [[21, -1], [27, -1], [21, 1], [27, 1], [-22, -1], [-27, 1], [-32.5, 1]].forEach(([dx, s]) => {
    const x = VIL.x + dx, z = VIL.z + s * 7.8, ry = s < 0 ? 0 : Math.PI; feira.attach(banca(house(x, z, ry, 3.2, 2.4, null, 'tent'), x, z, ry));
  });
  fundir(feira); decor(feira, 30);

  // ---------------- canteiros de flores na frente das casas novas e bancos na rua
  [-150, -115, -28, 28, 65, 115, 150].forEach((g, i) => {
    const [x, z] = P2(31.2, g + (i % 2 ? 7 : -7));
    pecaEm('canteiro' + i % 3, o => K3.canteiro(o, 1.8, 0.7, i % 3 * 11 + 4), x, gy(x, z), z, Math.atan2(VIL.x - x, VIL.z - z)); addOb(x, z, 1);
  });
  for (const lado of [1, -1]) for (const zz of [-4.3, 4.3]) { const x = VIL.x + lado * 30.5, z = VIL.z + zz; pecaEm('banco', o => K3.banco(o), x, gy(x, z), z, zz > 0 ? Math.PI : 0); }

  fundir(cid); decor(cid, 40);

  // ---------------- lojinhas de enfeite (pedido do Rone: "lojinhas que nem são pra gente", com a cidade acordando
  // como no começo de um desenho clássico: cada um no seu ofício, gente comprando e se cumprimentando).
  // Ficam na frente das casas novas; o jogador não compra nelas. Criadas para o jogo.
  const LOJAS = [
    { g: -150, nome: 'Padaria', placa: [.78, 2.44, 1.24, 1.7], v0: [.78, 0], tipo: 'pao', cor: '#c8863a', vend: 's_mascate', fala: ['Pão quentinho, saindo do forno!', 'Broa de milho fresquinha!', 'Bolo de fubá, só hoje!'] },
    { g: -115, nome: 'Livraria', placa: [0, 2.64, 1.24, 1.9], v0: [0, .1], tipo: 'livros', cor: '#4a5f8a', vend: 's_ancia', fala: ['Chegou um livro novo de Auren!', 'Histórias do Reino, quem quer?', 'Ler faz bem, viu?'] },
    { g: -28, nome: 'Peixaria', placa: [0, 3.3, -.9, 2], v0: [0, -.35], tipo: 'peixe', cor: '#3a7a9a', vend: 's_aldeao', fala: ['Peixe fresco do rio!', 'Olha a sardinha!', 'Pescado hoje cedinho!'] },
    { g: 28, nome: 'Floricultura', placa: [0, 3.4, -.55, 2.1], v0: [0, -1.0], tipo: 'flores', cor: '#c05a7a', vend: 's_ancia', fala: ['Flores para a moça bonita!', 'Rosas do Sítio, cheirosas!', 'Um buquê alegra a casa!'] },
    { g: 65, nome: 'Alfaiate', placa: [0, 3.42, -1.0, 1.9], v0: [0, .05], tipo: 'tecidos', cor: '#7a4a8a', vend: 's_senhora', fala: ['Costuro capa sob medida!', 'Tecido bom, preço justo!', 'Remendo na hora!'] },
    { g: 115, nome: 'Quitanda', placa: [0, 2.62, 1.26, 1.8], v0: [0, -.85], tipo: 'quitanda', cor: '#5a8a3a', vend: 's_aldea', fala: ['Maçã docinha, freguesa!', 'Abóbora, cenoura e couve!', 'Fruta madura é aqui!'] },
  ];
  const mercG = new THREE.Group(); scene.add(mercG);
  for (const L of LOJAS) {
    const a = L.g * Math.PI / 180, ux = Math.cos(a), uz = Math.sin(a), tx = -uz, tz = ux;        // u: da fonte para a loja; t: ao longo do balcão
    const em = (r, t) => [VIL.x + ux * r + tx * t, VIL.z + uz * r + tz * t];
    const ry = Math.atan2(-ux, -uz), [cx, cz] = em(31.5, 0), y0 = gy(cx, cz);   // virada para a praça
    const loja = new THREE.Group(); loja.position.set(cx, y0, cz); loja.rotation.y = ry; mercG.add(loja);
    /* 23/12: cada ofício com a sua construção (LOJA em casas3d.js). placa: onde vai o nome; v: onde fica o vendedor (x ao lado, z para a frente) */
    loja.add(Casas3D.loja(L.tipo)); const [px, py, pz, W] = L.placa, pl = Casas3D.placaNome(L.nome, null, W); pl.position.set(px, py, pz); loja.add(pl);
    const doLocal = (lx, lz) => em(31.5 - lz, -lx);                                             // do desenho da loja para o mapa
    for (const lx of [-1.45, 0, 1.45]) addOb(...doLocal(lx, 0), 1.15);
    if (L.tipo === 'pao') { const [fx, fz] = doLocal(-1.4, -.55); smokes.push(new THREE.Vector3(fx, y0 + 3.9, fz)); }   // fumaça do forno
    L.vendedor = doLocal(...L.v0); L.fregues = doLocal(L.v0[0], 2.1); L.ry = ry;
  }
  decor(mercG, 30);

  /* quem cuida de cada barraca de rua: rosto, lugar e o que anuncia. Criados para o jogo */
  const FEIRANTE = {
    frutas: { v: [[0, -.25]], rostos: ['s_aldea', 's_velha', 's_aldeao'], fala: ['Fruta docinha, direto do Sítio!', 'Leve três e pague duas!', 'Pode provar, freguês!'] },
    pocoes: { v: [[0, .25]], rostos: ['s_estranho', 's_ancia'], fala: ['Poção que cura até saudade!', 'Cuidado, essa aí borbulha!', 'Receita da minha avó!'] },
    tecidos: { v: [[2.35, 1.3]], rostos: ['s_mascate', 's_senhora'], fala: ['Seda de Kharum, veja o brilho!', 'Vim de longe com esse carroção!', 'Lã para o inverno!'] },
  };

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
  /* 23/12: o cumprimento combina com a hora do Reino (à noite diziam "Que dia lindo!") */
  const OI_D = ['Bom dia!', 'Bom dia, vizinha!', 'Olá!', 'Que dia lindo!', 'Como vai a família?', 'Bom dia, seu Doran!', 'Viu o Kravenox no sábado?'];
  const OI_N = ['Boa noite!', 'Boa noite, vizinha!', 'Olha quantas estrelas!', 'Hora de fechar a barraca.', 'Já acendeu o lampião?', 'Boa noite, seu Doran!', 'Não vá longe no escuro, hein!'];
  const oi = () => { const l = LASTDAY && LASTDAY.night > 0.4 ? OI_N : OI_D; return l[Math.floor(Math.random() * l.length)]; };
  const COMPRA = {   /* o que o freguês pede em cada loja */
    todos: ['Vou levar este!', 'Quanto custa?', 'Embrulha para presente?'], pao: ['Dois pães, por favor!', 'Ainda está quentinho?', 'Um bolo de fubá!'], livros: ['Tem história de dragão?', 'Vou levar este aqui!', 'Esse eu já li!'], peixe: ['Está fresco mesmo?', 'Um quilo de sardinha!', 'Pode limpar para mim?'],
    flores: ['Um buquê, por favor!', 'Essas são do Sítio?', 'Que cheiro bom!'], tecidos: ['Faz uma capa para mim?', 'Tem dessa em azul?', 'Só um remendo aqui!'], quitanda: ['Essa abóbora é das grandes!', 'Me vê meia dúzia!', 'As maçãs estão lindas!'],
  };

  // ================= 🏰 A capital (pedido do Rone: "aumenta a cidade pra valer, tipo Prontera no Rag; é a nossa capital,
  // tem que ser grande"). Muralha em volta de tudo (CAPITAL, em game3d.js), Avenida Real até o Castelo ao norte,
  // avenida até a Catedral ao sul, bairros de casas, praça de mercado e parque. Criado para o jogo.
  const capG = new THREE.Group(); scene.add(capG);
  const addC = (geo, mat, x, y, z, ry = 0, sombra = true) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.y = ry; m.castShadow = sombra; m.receiveShadow = true; capG.add(m); return m; };
  const muroM = PMc('pedra.jpg', [2, 1.4], 0xbcb09c), claro = PMc('pedra.jpg', [2, 2], 0xe0d8c8), ardosia = new THREE.MeshLambertMaterial({ color: 0x4a5a78 });
  const X0 = CAPITAL.x0, X1 = CAPITAL.x1, Z0 = CAPITAL.z0, Z1 = CAPITAL.z1;
  // ---- muralha (com ameias) e torres
  function trechoMuro(xa, za, xb, zb) {
    const L = Math.hypot(xb - xa, zb - za), n = Math.max(1, Math.round(L / TR)), ry = Math.atan2(-(zb - za), xb - xa);
    for (let i = 0; i < n; i += 4) {   /* de quatro em quatro numa malha só (30 m): um desenho por quadro */
      const g = new THREE.Group(), pd = []; for (let j = i; j < Math.min(n, i + 4); j++) { const t = (j + 0.5) / n, m = pedacoMuro(xa + (xb - xa) * t, za + (zb - za) * t, ry, g); m.updateMatrix(); pd.push([m, m.matrix]); }
      const c = pd[Math.floor(pd.length / 2)][0].position.clone(), desl = new THREE.Matrix4().makeTranslation(-c.x, -c.y, -c.z), mu = new THREE.Mesh(Pintura3D.soldar(pd.map(([m, mt]) => [m, desl.clone().multiply(mt)])), Pintura3D.LITM); mu.position.copy(c); mu.castShadow = mu.receiveShadow = true; scene.add(mu); Pintura3D.CENARIO.push(mu); }
    for (let d = 0; d <= L; d += 1.5) addOb(xa + (xb - xa) * d / L, za + (zb - za) * d / L, 1.0);
  }
  function torreGrande(x, z, r = 2.8, h = 9) { pecaEm('torre' + r, o => K3.torreRedonda(o, r, h, { telha: r > 3 ? K3.mat.ARDOSIA : K3.mat.TERRACOTA, band: K3.mat.ESTAND[r > 3 ? 1 : 0] }), x, gy(x, z) - 0.4, z, 0, scene); addOb(x, z, r + 0.4); }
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
    pecaEm('canteiroArv', o => K3.canteiro(o, 1.7, 1.7, 21), x, y, z, 0, capG);
    arvore3D(x, y + 0.1, z, 0.95 + (Math.abs(Math.round(x * 3 + z * 7)) % 3) * 0.08); addOb(x, z, 0.8); }   /* árvore igual às do mapa (as pintadas pareciam artificiais, Rone 04/12) */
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
  for (const [x, z, r] of [[-136, 67, Math.PI / 2], [-136, 74, Math.PI / 2], [-128, 79, Math.PI], [-121, 79, Math.PI], [-121, 67, -Math.PI / 2]]) merc.attach(banca(house(x, z, r, 3.2, 2.4, null, 'tent'), x, z, r));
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
    BANCAS.forEach((B, i) => { const F = FEIRANTE[B.tipo] || FEIRANTE.frutas, [lx, lz] = F.v[0], c = Math.cos(B.ry), n = Math.sin(B.ry), g = new THREE.Group(); scene.add(g); const act = SpriteKit.actor({ kind: 'dir', base: F.rostos[i % F.rostos.length] }); g.add(act.root);
      B.fala = F.fala; B.v = { g, act, x: B.x + lx * c + lz * n, z: B.z - lx * n + lz * c, cd: 4 + Math.random() * 14 }; g.position.set(B.v.x, groundY(B.v.x, B.v.z), B.v.z); });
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
          if (m.no.loja) { m.face = m.no.loja.ry + Math.PI; if (Math.random() < 0.6) { const F = COMPRA[m.no.loja.tipo] || COMPRA.todos; falar(m, F[Math.floor(Math.random() * F.length)]); } } }
        else { m.x += dx / d * passo; m.z += dz / d * passo; m.face = Math.atan2(dx, dz); anda = true; }
      }
      if (anda && Math.random() < dt * 0.25) { const o = moradores.find(o => o !== m && Math.hypot(o.x - m.x, o.z - m.z) < 2.5); if (o) falar(m, oi()); }   // cruzou com alguém: cumprimenta
      // parado perto de você: olha para você
      const pd = Math.hypot(P.x - m.x, P.z - m.z);
      m.g.position.set(m.x, groundY(m.x, m.z), m.z);
      m.act.update(dt, { face: !anda && pd < 4 ? Math.atan2(P.x - m.x, P.z - m.z) : m.face, moving: anda });
    }
  }
  function updateVila(dt) {
    update(dt);
    const perto = Math.hypot(P.x - VIL.x, P.z - VIL.z) < 110 && !inTower(P.z);
    for (const L of [...LOJAS, ...BANCAS]) if (L.v) { L.v.g.visible = perto;
      if (!perto) continue;
      const pd = Math.hypot(P.x - L.v.x, P.z - L.v.z);
      L.v.act.update(dt, { face: pd < 5 ? Math.atan2(P.x - L.v.x, P.z - L.v.z) : L.ry, moving: false });
      L.v.cd -= dt; if (L.v.cd <= 0) { L.v.cd = 9 + Math.random() * 12; if (pd < 28) falar(L.v, L.fala[Math.floor(Math.random() * L.fala.length)]); } }   // o vendedor anuncia
    for (const G of GUARDAS) if (G.act) { G.g.visible = perto; if (perto) G.act.update(dt, { face: Math.hypot(P.x - G.x, P.z - G.z) < 4 ? Math.atan2(P.x - G.x, P.z - G.z) : G.face, moving: false }); }   // guardas de vigia
    if (!perto) { for (const b of baloes) b.el.remove(); baloes.length = 0; } else tickBaloes(dt);
  }
  return { update: updateVila, moradores: () => moradores || [] };
})();
