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
  const OI_D = ['Bom dia!', 'Bom dia, vizinha!', 'Olá!', 'Que dia lindo!', 'Como vai a família?', 'Bom dia, seu Doran!', 'Viu o Primeiro Silêncio no sábado?'];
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
  const arvCidade = [];
  function arvore3D(x, y, z, k) {
    const n = Math.abs(Math.round(x * 3 + z)); arvCidade.push({ x, y, z, k: k * 0.82, ry: Math.abs(x * 2.3 + z) % 6.28, e: n % 4 === 1 ? 'betula' : 'carvalho', v: n % 2 });   /* 24/12: do bosque.js, plantadas juntas no fim (plantarCidade) */
  }
  function arvoreCanteiro(x, z) { const y = gy(x, z);
    pecaEm('canteiroArv', o => K3.canteiro(o, 1.7, 1.7, 21), x, y, z, 0, capG);
    arvore3D(x, y + 0.1, z, 0.95 + (Math.abs(Math.round(x * 3 + z * 7)) % 3) * 0.08); addOb(x, z, 0.8); }   /* árvore igual às do mapa (as pintadas pareciam artificiais, Rone 04/12) */
  /* 24/12: os postes são a peça 'poste' do props.js (lampião pendurado para o lado da rua e cesto de flores atrás), soldados com as miudezas */
  let nPoste = 0; function lampiao(x, z) { Props.poste(x, z, Math.abs(x - VIL.x) < 6.5 ? (x < VIL.x ? Math.PI / 2 : -Math.PI / 2) : z < VIL.z ? 0 : Math.PI, nPoste++); }
  const brilhoL = new THREE.SpriteMaterial({ map: Props.glowTex(), color: 0xffc880, transparent: true, depthWrite: false, toneMapped: false });
  lampPos.forEach(([x, z]) => lampiao(x, z, 1));
  for (const s of [-1, 1]) {
    chaoPedra(VIL.x - 4, VIL.x + 4, s < 0 ? -62 : 17, s < 0 ? -17 : 62);
    for (let z = 22; z <= 56; z += 8) { lampiao(VIL.x - 5, s * z, 1); lampiao(VIL.x + 5, s * z, -1); }
    for (let z = 26; z <= 54; z += 14) { arvoreCanteiro(VIL.x - 6.6, s * z); arvoreCanteiro(VIL.x + 6.6, s * z); }
  }
  chaoPedra(VIL.x - 15, VIL.x + 15, -64, -57);          // praça do castelo
  chaoPedra(VIL.x - 13, VIL.x + 13, 56, 62);            // adro da catedral

  // ---- a fonte da praça (24/12): formas e água em solmira_pecas.js; a altura (FONTE_Y) e a colisão ficam no game3d.js
  { const f = new THREE.Group(); f.position.set(VIL.x, FONTE_Y, VIL.z); scene.add(f); f.add(K3.peca('fonte', o => Solmira3D.fonte(o), {}, [15, 8, 15]), Solmira3D.agua()); f.userData.dc = new THREE.Vector3(VIL.x, 0, VIL.z); f.userData.df = 24; DECOR.push(f);
    for (let k = 0; k < 8; k += 2) { const a = k * Math.PI / 4 + Math.PI / 8; Props.luz(VIL.x + Math.sin(a) * 6.12, FONTE_Y + 2.12, VIL.z + Math.cos(a) * 6.12); } const l = new LuzP(0xffb870, 0.9, 12); l.position.set(VIL.x, FONTE_Y + 2.4, VIL.z + 5.4); scene.add(l); }

  // ---- Castelo de Solmira (norte). 24/12: refeito no ateliê (solmira_pecas.js), uma malha só. Aqui ficam o brasão e os
  // estandartes pintados, as tigelas de fogo e a colisão
  { const cx = VIL.x, y = gy(cx, -72), FG = -64.6;
    const cs = K3.peca('castelo', o => Solmira3D.castelo(o), {}, [27, 40, 24]); cs.position.set(cx, y, FG); scene.add(cs);
    const tela = (W, H, f) => { const c = document.createElement('canvas'); c.width = W; c.height = H; f(c.getContext('2d'), W, H); const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 4; return t; };
    const coroa = (g, x0, y0, k) => { g.fillStyle = '#e8b840'; g.strokeStyle = '#7a5214'; g.lineWidth = 2 * k; g.beginPath(); g.moveTo(x0 - 18 * k, y0 + 12 * k); g.lineTo(x0 - 20 * k, y0 - 10 * k); g.lineTo(x0 - 9 * k, y0); g.lineTo(x0, y0 - 16 * k); g.lineTo(x0 + 9 * k, y0); g.lineTo(x0 + 20 * k, y0 - 10 * k); g.lineTo(x0 + 18 * k, y0 + 12 * k); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = '#c83030'; for (const dx of [-10, 0, 10]) { g.beginPath(); g.arc(x0 + dx * k, y0 + 6 * k, 2.6 * k, 0, 7); g.fill(); } };
    const texBand = tela(128, 384, (g, W, H) => { g.fillStyle = '#8a1c20'; g.beginPath(); g.moveTo(0, 0); g.lineTo(W, 0); g.lineTo(W, H - 10); g.lineTo(W / 2, H - 70); g.lineTo(0, H - 10); g.closePath(); g.fill();
      g.strokeStyle = '#d8a83a'; g.lineWidth = 8; g.stroke(); g.fillStyle = '#d8a83a'; g.fillRect(0, 0, W, 16);
      g.fillStyle = 'rgba(0,0,0,.18)'; for (let x = 10; x < W; x += 22) g.fillRect(x, 16, 6, H - 90);
      coroa(g, W / 2, 130, 2); g.fillStyle = '#d8a83a'; g.fillRect(W / 2 - 3, 190, 6, 70); g.fillRect(W / 2 - 22, 210, 44, 6); });
    const texBrasao = tela(256, 300, (g, W, H) => { g.beginPath(); g.moveTo(20, 10); g.lineTo(W - 20, 10); g.lineTo(W - 20, 150); g.quadraticCurveTo(W - 20, 250, W / 2, H - 6); g.quadraticCurveTo(20, 250, 20, 150); g.closePath();
      g.fillStyle = '#8a1c20'; g.fill(); g.lineWidth = 12; g.strokeStyle = '#d8a83a'; g.stroke(); g.fillStyle = '#1e3a6a'; g.fillRect(W / 2, 16, W / 2 - 26, 130); coroa(g, W / 2, 150, 3.4); });
    addC(new THREE.PlaneGeometry(2.15, 2.55), new THREE.MeshLambertMaterial({ map: texBrasao, transparent: true, alphaTest: 0.3 }), cx, y + 7.75, FG + 0.19, 0, false);
    const bandM = new THREE.MeshLambertMaterial({ map: texBand, transparent: true, alphaTest: 0.3, side: THREE.DoubleSide }); for (const s of [-1, 1]) addC(new THREE.PlaneGeometry(1.05, 3.3), bandM, cx + s * 3.05, y + 7.6, FG + 0.12, 0, false);
    for (const s of [-1, 1]) { const gl = new THREE.Sprite(brilhoL); gl.scale.setScalar(3); gl.position.set(cx + s * 3.6, y + 1.9, FG + 2.1); scene.add(gl); const l = new LuzP(0xffa050, 1.2, 13); l.position.set(cx + s * 3.6, y + 2.3, FG + 2.6); scene.add(l); addOb(cx + s * 3.6, FG + 2.1, 0.55); }
    for (let x = -117; x <= -93; x += 3) for (let z = -81; z <= -65; z += 3) addOb(x, z, 2.2);
  }

  // ---- Catedral (sul), de frente para a praça. Refeita em 24/12 no ateliê (solmira_pecas.js), uma malha só, com o que o Rone
  // pediu em 04/12: pedra velha com defeito, uma torre inteira e outra que perdeu a ponta. A rosácea é nossa desde 31/12 (scripts/icones/menu/molduras.py).
  { const cx = VIL.x, y = gy(cx, 72), FR = 62.7;   /* FR = plano da fachada (virada para a praça, -z) */
    const ct = K3.peca('catedral', o => Solmira3D.catedral(o), {}, [20, 32, 26]); ct.position.set(cx, y, FR); ct.rotation.y = Math.PI; scene.add(ct);
    { const R = 2.02, tx = new THREE.TextureLoader().load((window.GAME_BASE || '') + 'arte/torre/rosacea.webp'); tx.encoding = THREE.sRGBEncoding; tx.anisotropy = 4; addC(new THREE.CircleGeometry(R, 40), new THREE.MeshBasicMaterial({ map: tx, toneMapped: false, color: 0xe0dcd4 }), cx, y + 10.25, FR - 0.07, Math.PI, false); }
    for (let x = -110; x <= -100; x += 2.5) for (let z = 62; z <= 82; z += 2.5) addOb(x, z, 1.6);
    for (const s of [-1, 1]) { addOb(cx + s * 4.9, 64.4, 2.6); for (let z = 65; z <= 82; z += 2.4) addOb(cx + s * 6.6, z, 1.0); }
    addOb(cx + 7.4, 64.0, 1.2); addOb(cx + 7.2, 61.6, 1.2); addOb(cx + 5.8, 61.2, 0.9);   /* andaime e blocos caídos */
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
    });    for (const G of GUARDAS) { G.g = new THREE.Group(); scene.add(G.g); G.act = SpriteKit.actor({ kind: 'dir', base: 's_aldeao', nome: 'Guarda da Cidade' }); G.g.add(G.act.root); G.g.position.set(G.x, groundY(G.x, G.z), G.z); }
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
    if (!quintalPronto && Math.hypot(P.x - VIL.x, P.z - VIL.z) < 120 && !inTower(P.z)) { quintal = quintal || montaQuintal(); if (quintal.next().done) quintalPronto = true; }
    const perto = Math.hypot(P.x - VIL.x, P.z - VIL.z) < 110 && !inTower(P.z);
    for (const L of [...LOJAS, ...BANCAS]) if (L.v) { L.v.g.visible = perto;
      if (!perto) continue;
      const pd = Math.hypot(P.x - L.v.x, P.z - L.v.z);
      L.v.act.update(dt, { face: pd < 5 ? Math.atan2(P.x - L.v.x, P.z - L.v.z) : L.ry, moving: false });
      L.v.cd -= dt; if (L.v.cd <= 0) { L.v.cd = 9 + Math.random() * 12; if (pd < 28) falar(L.v, L.fala[Math.floor(Math.random() * L.fala.length)]); } }   // o vendedor anuncia
    for (const G of GUARDAS) if (G.act) { G.g.visible = perto; if (perto) G.act.update(dt, { face: Math.hypot(P.x - G.x, P.z - G.z) < 4 ? Math.atan2(P.x - G.x, P.z - G.z) : G.face, moving: false }); }   // guardas de vigia
    if (!perto) { for (const b of baloes) b.el.remove(); baloes.length = 0; } else tickBaloes(dt);
  }
  // ---------------- quintais (24/12): hortas, varais, lenha, roseiras, cercas e bancos nos gramados que estavam vazios
  const QUINTAL = [];
  { const rd = Pintura3D.sorteio(515), naRua = (x, z, r) => RUAS_PEDRA.some(([a, b, c, d]) => x > a - r && x < b + r && z > c - r && z < d + r), usados = [];
    const cabe = (x, z, r) => x > X0 + 2.4 + r && x < X1 - 2.4 - r && z > Z0 + 2.4 + r && z < Z1 - 2.4 - r && Math.hypot(x - VIL.x, z - VIL.z) > 21 + r && !blocked(x, z, r * 0.92) && !naRua(x, z, r * 0.8) && !usados.some(u => Math.hypot(u[0] - x, u[1] - z) < u[2] + r + 0.5) && ![...LOJAS, ...BANCAS].some(L => Math.hypot(L.x - x, L.z - z) < 3.4 + r) && !NPCS.some(n => Math.hypot(n.x - x, n.z - z) < 2.2 + r);
    const poe = (nome, v, x, z, ry, s, ob) => { const sn = Math.sin(ry), cs = Math.cos(ry); QUINTAL.push([nome, v, x, z, new THREE.Matrix4().compose(new THREE.Vector3(x, gy(x, z) - 0.02, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), new THREE.Vector3(s, s, s))]); for (const [dx, dz, r] of ob) addOb(x + (dx * cs + dz * sn) * s, z + (-dx * sn + dz * cs) * s, r * s); };
    { const x = VIL.x, z = -38; if (!blocked(x, z, 1.2)) { poe('estatua', 0, x, z, 0, 1, [[0, 0, 1.6]]); usados.push([x, z, 2]); } }
    const RECEITA = [['horta', 7, 2.75, [[-1.4, 0, 1.75], [0, 0, 1.75], [1.4, 0, 1.75]], 1], ['varalRoupa', 6, 1.9, [[-1.7, 0, 0.35], [0, 0.3, 0.6], [1.7, 0, 0.35]], 1], ['lenheiro', 6, 1.6, [[-0.8, 0, 0.65], [0, 0, 0.65], [0.9, 0, 0.65], [1.75, 0.3, 0.4]], 1], ['roseiral', 5, 1.3, [[-0.95, 0, 0.4], [0.95, 0, 0.4]], 1], ['carrinho', 6, 1.4, [[0, -0.3, 0.9], [0, 0.8, 0.6]], 1], ['ripa', 14, 1.7, [[-1.3, 0, 0.3], [-0.45, 0, 0.3], [0.45, 0, 0.3], [1.3, 0, 0.3]], 1], ['banquinho', 9, 1.15, [[-0.6, 0, 0.42], [0.6, 0, 0.42]], 0], ['vasoFlor', 22, 0.45, [[0, 0, 0.36]], 0]];
    for (const [nome, n, r, ob, reto] of RECEITA) for (let t = 0, q = 0; t < 900 && q < n; t++) { const x = X0 + 3 + rd() * (X1 - X0 - 6), z = Z0 + 3 + rd() * (Z1 - Z0 - 6); if (!cabe(x, z, r)) continue; const ry = reto ? Math.floor(rd() * 4) * Math.PI / 2 : x < VIL.x ? Math.PI / 2 : -Math.PI / 2; poe(nome, nome === 'horta' ? q % 3 : nome === 'vasoFlor' ? q % 2 : 0, x, z, ry, 1, ob); usados.push([x, z, r]); q++; }
    for (let t = 0, q = 0; t < 900 && q < 30; t++) { const x = X0 + 3 + rd() * (X1 - X0 - 6), z = Z0 + 3 + rd() * (Z1 - Z0 - 6); if (!cabe(x, z, 0.75)) continue; arvCidade.push({ x, y: gy(x, z) - 0.05, z, k: 0.7 + rd() * 0.5, ry: rd() * 6.28, e: 'hibisco', v: q % 3 }); addOb(x, z, 0.5); usados.push([x, z, 0.7]); q++; }
    { const F = []; for (let t = 0; t < 1500 && F.length < (TOUCH ? 110 : 230); t++) { const x = X0 + 3 + rd() * (X1 - X0 - 6), z = Z0 + 3 + rd() * (Z1 - Z0 - 6); if (naRua(x, z, 0.5) || blocked(x, z, 0.3) || Math.hypot(x - VIL.x, z - VIL.z) < 21 || Math.sin(x * 0.31) * Math.cos(z * 0.27) < 0.05) continue; F.push(new THREE.Matrix4().compose(new THREE.Vector3(x, gy(x, z) - 0.03, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, rd() * 6, 0)), new THREE.Vector3(0.8, 0.8, 0.8).multiplyScalar(0.8 + rd() * 0.5))); }
      const f = Bosque.flores(), im = new THREE.InstancedMesh(f.geo, f.mat, F.length); F.forEach((m, i) => { im.setMatrixAt(i, m); im.setColorAt(i, new THREE.Color(1, 1, 1)); }); im.frustumCulled = false; im.receiveShadow = true; const g = new THREE.Group(); g.add(im); g.userData.dc = new THREE.Vector3(VIL.x, 0, VIL.z); g.userData.df = 90; scene.add(g); DECOR.push(g); }
  }
  /* as peças dos quintais são soldadas em blocos de 40 m, uma por quadro, quando alguém chega perto */
  function* montaQuintal() { const F = new Map(), Bl = new Map(); for (const p of QUINTAL) { const k = Math.floor(p[2] / 40) + ',' + Math.floor(p[3] / 40); if (!Bl.has(k)) Bl.set(k, []); Bl.get(k).push(p); }
    for (const b of [...Bl.values()].sort((a, c) => Math.hypot(a[0][2] - P.x, a[0][3] - P.z) - Math.hypot(c[0][2] - P.x, c[0][3] - P.z))) { let mx = 0, mz = 0; for (const p of b) { const c = p[0] + p[1]; if (!F.has(c)) { F.set(c, Solmira3D.forma(p[0], p[1])); yield; } mx += p[2] / b.length; mz += p[3] / b.length; } const d = new THREE.Matrix4().makeTranslation(-mx, 0, -mz), g = Pintura3D.soldar(b.map(p => [{ geometry: F.get(p[0] + p[1]) }, d.clone().multiply(p[4])])); g.computeBoundingSphere(); const m = new THREE.Mesh(g, Pintura3D.LITM); m.position.set(mx, 0, mz); m.castShadow = !TOUCH; m.receiveShadow = true; scene.add(m); decor(m, 30); yield; } }
  let quintal = null, quintalPronto = false;
  if (arvCidade.length) Bosque.mata(arvCidade);
  /* quem dá para chamar com o clique (game3d.js): moradores, vendedores e guardas */
  function diz(o, txt) { const i = baloes.findIndex(b => b.alvo === o); if (i >= 0) { baloes[i].el.remove(); baloes.splice(i, 1); } while (baloes.length >= 4) baloes.shift().el.remove(); falar(o, txt); }
  const VIGIA = ['Tudo calmo por aqui.', 'De olho no portão, sempre.', 'Se for sair, volte antes de escurecer.', 'O Comandante Varek cuida das guildas, perto do chafariz.'];
  let gentes = null; function povo() { if (!moradores) return []; if (!gentes) { gentes = [...moradores]; for (const L of [...LOJAS, ...BANCAS]) if (L.v) { L.v.fala = L.fala; gentes.push(L.v); } for (const G of GUARDAS) if (G.act) { G.fala = VIGIA; gentes.push(G); } for (const o of gentes) o.diz = t => diz(o, t); } return moradores[0].g.visible ? gentes : []; }
  return { update: updateVila, moradores: () => moradores || [], povo };
})();
