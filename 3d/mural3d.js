// =====================================================================
//  📋 O Quadro de Caça das cidades, esculpido de novo (31/12). O Rone, sobre o de Solmira, do lado da Zaíra: "arruma o quadro pro modelo
//  novo. Tá no modelo velho ainda".
//    Mural3D.monta(cidade, contratos)   devolve o quadro pronto (frente = +z, chão = y 0). contratos: as caças daquela cidade (quests.js)
//  O corpo é um só para as nove cidades. Os cartazes da frente são os contratos DE VERDADE da cidade, com o retrato do bicho; eles só são
//  pintados quando alguém chega perto. Os dois lados são iguais (01/01, o Rone, com foto das costas: "Quadro sem arrumar": quem vinha da praça
//  só via bilhetes miúdos): letreiro e contratos em cima, avisos do povo embaixo. Arte nossa; criado para o jogo, não está no livro.
//  Mudar o tamanho: conferir PE (a colisão, em quests.js) e a altura do "!" (ALTO).
// =====================================================================
'use strict';
const Mural3D = (() => {
  const { M, B, GEO, V, afila, rocha, torno, placa, molda, sorteio, verHeroi } = Pintura3D, C = Casas3D, PI = Math.PI, { sin, cos } = Math, caixa = GEO.box, bola = GEO.sph, cil6 = new THREE.CylinderGeometry(1, 1, 1, 7);
  const ALTO = 4.8, PE = [[-.95, .7], [0, .74], [.95, .7]];   /* PE: três círculos lado a lado, [x, raio] */
  const CARV = M(0x5b3a24, { tx: 'pano' }), CARVE = M(0x432a1a, { tx: 'pano' }), TAB = [0x8a5f3c, 0x7c5434, 0x966a44].map(c => M(c, { tx: 'tabua' })), OURO = M(0xd8a640, { tx: 'metal', emissive: 0x5a3c0c, emissiveIntensity: .3 }), FERRO = M(0x2f2d33, { tx: 'metal' }), ACO = M(0xa9b4c0, { tx: 'metal' });
  const PEDRA = M(0x8d8476, { tx: 'pedra', musgo: .35 }), LAJE = M(0x8f8470, { tx: 'pedra' }), OSSO = M(0xcdbb90, { tx: 'pedra' }), ESC = M(0x140d0a, { puro: true }), PAPEL = M(0xe8d6a8, { tx: 'pano' }), ROXO = M(0x5a3a86, { tx: 'pano' }), CHAMA = B(0xffc668), lasca = [1, 2, 3].map(s => rocha(s, 0, .22));
  const TELHA = { telha: M(0x54487a, { tx: 'telha' }), viga: CARV, cume: M(0x8a682c, { tx: 'metal' }) };

  /* caveira de caça, com chifres, no alto do telhado */
  function caveira(o) {
    o.p(molda(new THREE.SphereGeometry(1, 14, 10), v => { if (v.z > 0) { v.x *= 1 - v.z * .42; v.y = v.y * (1 - v.z * .3) - v.z * .34; } }), OSSO, 0, .2, .02, .21, .2, .34);
    for (const s of [-1, 1]) { o.p(bola, ESC, s * .092, .215, .2, .052, .046, .05); o.p(bola, ESC, s * .028, .085, .325, .016, .03, .02); o.p(afila([[s * .13, .27, -.02], [s * .34, .34, -.05], [s * .53, .52, -.02], [s * .55, .78, .06]], .066, .01, 7, 7), OSSO); for (let k = 0; k < 3; k++) o.p(GEO.cone, OSSO, s * (.03 + k * .034), .035 + k * .012, .29 - k * .045, .016, .08, .016, PI); o.p(new THREE.TorusGeometry(.066, .014, 5, 12), OURO, s * .19, .29, -.03, 1, 1, 1, 0, PI / 2); }
    o.p(afila([[0, .33, .16], [0, .36, .02], [0, .3, -.16]], .03, .03, 5, 6), OURO);
  }
  function corpo(o) {
    const rd = sorteio(11);
    /* sapata: dois degraus de pedra e lascas em volta */
    o.p(caixa, PEDRA, 0, .05, 0, 3.0, .2, 1.02); o.p(caixa, LAJE, 0, .2, 0, 2.78, .14, .78); for (let i = 0; i < 9; i++) o.p(lasca[i % 3], i % 2 ? PEDRA : LAJE, (i - 4) * .36 + (rd() - .5) * .1, .0, (i % 2 ? -1 : 1) * (.58 + rd() * .1), .2 + rd() * .09, .07, .15 + rd() * .05, 0, rd() * 6);
    /* postes: madeira quadrada com quinas de ferro, anéis de ouro e capitel */
    for (const s of [-1, 1]) {
      const x = s * 1.26; o.p(caixa, LAJE, x, .34, 0, .44, .2, .46); o.p(caixa, CARV, x, 1.7, 0, .24, 2.72, .24); for (const k of [-1, 1]) o.p(caixa, CARVE, x + k * .1, 1.7, .1, .06, 2.5, .08);
      for (const y of [.56, 2.78]) { o.p(caixa, FERRO, x, y, 0, .29, .15, .29); for (const k of [-1, 1]) o.p(bola, OURO, x + k * .08, y, .15, .025, .025, .02); } o.p(caixa, OURO, x, 1.72, 0, .262, .045, .262);
      o.p(molda(new THREE.BoxGeometry(.42, .2, .42, 1, 2, 1), v => { const t = (v.y + .1) / .2; v.x *= .62 + .38 * t; v.z *= .62 + .38 * t; }), CARVE, x, 3.0, 0);
      o.p(afila([[x - s * .1, 2.4, .02], [x - s * .2, 2.62, .02], [x - s * .46, 2.82, .02]], .055, .045, 5, 6), CARVE);
      /* braço de ferro com a lanterna, do lado de fora */
      o.p(afila([[x + s * .1, 2.36, .05], [x + s * .26, 2.56, .08], [x + s * .44, 2.5, .1]], .022, .016, 6, 5), FERRO); o.p(bola, OURO, x + s * .45, 2.5, .1, .03, .03, .03); o.em(x + s * .44, 2.49, .1, .4, 1.05, () => C.lanterna(o));
    }
    /* a tábua: pranchas de madeira, cada uma num fundo, moldura entalhada com fio de ouro */
    o.p(caixa, ESC, 0, 1.78, 0, 2.26, 1.64, .03); for (let i = 0; i < 8; i++) o.p(caixa, TAB[(i * 5) % 3], -1.0 + i * .2857, 1.78, (rd() - .5) * .012, .276, 1.68, .09);
    for (const y of [.92, 2.64]) { o.p(caixa, CARV, 0, y, 0, 2.4, .17, .2); for (const k of [-1, 1]) o.p(caixa, OURO, 0, y + (y < 2 ? .1 : -.1), k * .088, 2.26, .026, .03); } for (const s of [-1, 1]) for (const k of [-1, 1]) o.p(caixa, OURO, s * 1.125, 1.78, k * .07, .026, 1.6, .03);
    for (const s of [-1, 1]) for (const y of [.97, 2.59]) for (const k of [-1, 1]) { o.p(placa([[-.13, -.13], [.13, -.13], [.13, -.03], [-.03, .13], [-.13, .13]], .018, .004), FERRO, s * 1.02, y + (y < 2 ? .1 : -.1), k * .1, 1, 1, 1, 0, 0, y < 2 ? (s < 0 ? 0 : PI / 2) : (s < 0 ? -PI / 2 : PI)); o.p(bola, OURO, s * 1.07, y + (y < 2 ? .05 : -.05), k * .125, .026, .026, .02); }
    /* friso debaixo do telhado */
    o.p(caixa, CARVE, 0, 2.86, 0, 2.5, .2, .16); for (const k of [-1, 1]) for (let i = 0; i < 9; i++) o.p(bola, OURO, -1.0 + i * .25, 2.86, k * .085, .03, .03, .018);
    /* telhado de ardósia roxa, com a cumeeira de latão velho, e a caveira */
    o.em(0, 0, 0, PI / 2, 1, () => C.telhado(o, TELHA, 1.34, 3.34, .58, 3.06, { fil: 5, esp: .055, cede: .06, abre: .07, nz: 6 })); o.em(0, 3.58, .1, 0, .86, () => caveira(o));
    /* letreiro nos dois beirais (de cima, o telhado tapava as letras), preso por ferros, com florão nas pontas */
    for (const f of [1, -1]) { o.p(caixa, CARVE, 0, 3.1, .84 * f, 2.3, .4, .08); for (const k of [-1, 1]) { o.p(caixa, OURO, 0, 3.1 + k * .2, .85 * f, 2.38, .038, .1); o.p(caixa, OURO, k * 1.16, 3.1, .85 * f, .038, .42, .1); o.p(torno([[0, -.07], [.06, 0], [.03, .05], [.012, .15], [0, .16]], 6), OURO, k * 1.19, 3.1, .86 * f, 1, 1, 1, 0, 0, -k * PI / 2); o.p(afila([[k * .8, 3.24, .8 * f], [k * .8, 3.3, .6 * f], [k * .8, 3.34, .42 * f]], .022, .022, 4, 5), FERRO); } }
    /* prateleira da direita, com o livro de registro, a vela e a pena */
    o.p(caixa, CARV, .74, .99, .24, .7, .05, .32); for (const s of [-1, 1]) o.p(afila([[.74 + s * .26, .97, .34], [.74 + s * .26, .84, .28], [.74 + s * .26, .72, .12]], .025, .025, 4, 5), FERRO); C.livro(o, .68, 1.015, .25, .25, ROXO, 1); o.p(cil6, PAPEL, .98, 1.07, .22, .032, .11, .032); o.p(GEO.cone, CHAMA, .98, 1.16, .22, .016, .07, .016); o.p(torno([[0, 0], [.05, 0], [.055, .05], [.025, .075], [0, .075]], 8), FERRO, .48, 1.015, .28); o.p(afila([[.48, 1.07, .28], [.44, 1.2, .27], [.37, 1.31, .25]], .004, .02, 4, 4), PAPEL);
    /* ao pé do quadro: cesto com contratos enrolados, lanças e escudo encostados */
    o.em(-1.02, .27, .24, .2, 1, () => { o.p(torno([[0, 0], [.13, 0], [.17, .26], [.15, .26], [.12, .03]], 10), M(0xa87a3e, { tx: 'pano' })); for (let i = 0; i < 6; i++) { const a = i * 1.05; o.p(cil6, PAPEL, cos(a) * .07, .31 + (i % 3) * .05, sin(a) * .07, .03, .4, .03, sin(a) * .22, 0, -cos(a) * .22); if (i % 2) o.p(cil6, ROXO, cos(a) * .078, .36 + (i % 3) * .05, sin(a) * .078, .034, .035, .034, sin(a) * .22, 0, -cos(a) * .22); } });
    o.em(1.54, .05, -.02, -.5, 1, () => { for (const s of [0, 1]) { o.p(cil6, CARV, s * .13, .95, 0, .022, 1.9, .022, 0, 0, .1 + s * .07); o.p(placa([[-.05, 0], [.05, 0], [.065, .09], [0, .34], [-.065, .09]], .022, .007), ACO, s * .13 - .095 - s * .066, 1.88, 0, 1, 1, 1, 0, 0, .1 + s * .07); } });
    o.em(1.5, .34, .66, .3, .95, () => { const g = new THREE.CylinderGeometry(.3, .3, .06, 20); o.p(g, ROXO, 0, 0, 0, 1, 1, 1, PI / 2 - .2); o.p(new THREE.TorusGeometry(.3, .035, 6, 22), OURO, 0, 0, .02, 1, 1, 1, -.2); o.p(bola, OURO, 0, 0, .045, .085, .085, .06); for (let k = 0; k < 4; k++) { const a = k * PI / 2 + PI / 4; o.p(caixa, ACO, cos(a) * .16, sin(a) * .16, .035 - sin(a) * .03, .24, .035, .02, -.2, 0, a); } });
  }

  // ---------------- os papéis: pergaminho com a beirada rasgada
  const AVISOS = [
    ['PROCURA-SE', 'Larva da Essência', 'recompensa em coroas', 'larva'], ['AVISO', 'Não entre na Floresta', 'Morta depois do anoitecer', 'olho'], ['VENDE-SE', 'Arado quase novo', 'falar com o Sítio', 'arado'], ['PERDIDO', 'Gato cinza, atende', 'por Bolota', 'gato'], ['FESTA', 'Hoje na praça!', 'traga seu jarro', 'estrela'],
    ['RECOMPENSA', 'Quem achar o anel', 'da Dona Marta', 'anel'], ['PRECISA-SE', 'Ajudante na forja', 'paga bem', 'martelo'], ['CUIDADO', 'Raízes na estrada', 'de Kharum', 'raiz'], ['ACHADO', 'Uma bota, pé esquerdo', 'procurar a guarda', 'bota'], ['CARAVANA', 'Sai ao nascer do sol', 'para a Cidadela', 'roda'],
  ], FT = "Cinzel, Georgia, serif", TINTA = '#3a2110';
  const DES = { larva: x => { for (let k = 0; k < 4; k++) { x.beginPath(); x.arc(-24 + k * 15, 0, 9 - k, 0, 7); x.fill(); } }, olho: x => { x.beginPath(); x.ellipse(0, 0, 26, 13, 0, 0, 7); x.stroke(); x.beginPath(); x.arc(0, 0, 7, 0, 7); x.fill(); }, arado: x => { x.beginPath(); x.moveTo(-26, -10); x.lineTo(14, 8); x.lineTo(26, 14); x.stroke(); x.beginPath(); x.moveTo(10, 4); x.lineTo(16, 18); x.lineTo(28, 16); x.fill(); },
    gato: x => { x.beginPath(); x.arc(0, 4, 14, 0, 7); x.fill(); x.beginPath(); x.moveTo(-12, -4); x.lineTo(-8, -20); x.lineTo(-2, -8); x.moveTo(12, -4); x.lineTo(8, -20); x.lineTo(2, -8); x.fill(); }, estrela: x => { x.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 9 : 22, a = k / 10 * PI * 2 - PI / 2; x.lineTo(cos(a) * r, sin(a) * r); } x.fill(); }, anel: x => { x.lineWidth = 5; x.beginPath(); x.arc(0, 4, 14, 0, 7); x.stroke(); x.beginPath(); x.moveTo(-6, -12); x.lineTo(0, -20); x.lineTo(6, -12); x.fill(); },
    martelo: x => { x.fillRect(-4, -6, 8, 30); x.fillRect(-18, -18, 36, 13); }, raiz: x => { x.beginPath(); x.moveTo(0, -20); x.quadraticCurveTo(-14, 0, -24, 18); x.moveTo(0, -20); x.quadraticCurveTo(6, 4, 4, 20); x.moveTo(0, -20); x.quadraticCurveTo(16, -2, 26, 14); x.stroke(); }, bota: x => { x.fillRect(-8, -20, 16, 28); x.fillRect(-8, 4, 30, 12); }, roda: x => { x.beginPath(); x.arc(0, 0, 20, 0, 7); x.stroke(); for (let k = 0; k < 4; k++) { const a = k / 4 * PI; x.beginPath(); x.moveTo(cos(a) * 20, sin(a) * 20); x.lineTo(-cos(a) * 20, -sin(a) * 20); x.stroke(); } } };
  function pergaminho(x, W, H, rd) {   /* recorta a folha rasgada no retângulo 0,0,W,H e pinta o papel velho */
    const m = Math.max(3, W * .022), n = 13, p = [], j = () => m * (.3 + rd() * 1.1); for (let i = 0; i <= n; i++) p.push([j() + i / n * (W - 2 * m), j()]); for (let i = 1; i <= n; i++) p.push([W - j(), j() + i / n * (H - 2 * m)]); for (let i = n; i >= 0; i--) p.push([j() + i / n * (W - 2 * m), H - j()]); for (let i = n - 1; i > 0; i--) p.push([j(), j() + i / n * (H - 2 * m)]);
    const F = new Path2D(); p.forEach(([a, b], i) => i ? F.lineTo(a, b) : F.moveTo(a, b)); F.closePath(); x.clip(F);
    const g = x.createRadialGradient(W * .5, H * .42, W * .1, W * .5, H * .5, H * .72); g.addColorStop(0, '#f5e6bd'); g.addColorStop(.6, '#e6cf98'); g.addColorStop(1, '#a87e46'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    for (let k = 0; k < 26; k++) { x.fillStyle = `rgba(${rd() < .5 ? '120,80,36' : '255,246,214'},${.05 + rd() * .07})`; x.beginPath(); x.ellipse(rd() * W, rd() * H, W * (.03 + rd() * .12), W * (.02 + rd() * .07), rd() * 3, 0, 7); x.fill(); } x.strokeStyle = 'rgba(84,48,16,.55)'; x.lineWidth = W * .03; x.stroke(F); x.fillStyle = 'rgba(90,52,18,.13)'; x.fillRect(0, H * .495, W, 2);
  }
  function prego(x, cx, cy, r) { x.fillStyle = 'rgba(40,20,8,.4)'; x.beginPath(); x.arc(cx + r * .3, cy + r * .45, r, 0, 7); x.fill(); const g = x.createRadialGradient(cx - r * .35, cy - r * .4, r * .1, cx, cy, r); g.addColorStop(0, '#fff0c0'); g.addColorStop(.5, '#d8a640'); g.addColorStop(1, '#6a4512'); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); }
  function cabe(x, t, W, tam, peso = 800, f = FT) { do { x.font = `${peso} ${tam}px ${f}`; } while (x.measureText(t).width > W && --tam > 9); return tam; }
  function textura(c) { const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 4; return t; }
  function material(t) { const m = new THREE.MeshLambertMaterial({ map: t, alphaTest: .5, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: .1 }); m.onBeforeCompile = sh => verHeroi(sh); m.customProgramCacheKey = () => 'mural'; return m; }
  const fontes = () => document.fonts && document.fonts.load ? Promise.race([Promise.all(['800 30px Cinzel', '800 20px Nunito'].map(f => document.fonts.load(f))), new Promise(r => setTimeout(r, 2500))]).catch(() => 0) : Promise.resolve();

  /* os avisos do povo: uma folha só para os nove quadros */
  const AL = 5, AA = Math.ceil(AVISOS.length / AL); let povo = null;
  function avisos() {
    if (povo) return povo; const c = document.createElement('canvas'); c.width = 160 * AL; c.height = 200 * AA; const x = c.getContext('2d'), t = textura(c), rd = sorteio(7); povo = material(t);
    const pinta = () => { x.clearRect(0, 0, c.width, c.height); AVISOS.forEach(([tit, l1, l2, des], i) => { x.save(); x.translate(i % AL * 160, Math.floor(i / AL) * 200); pergaminho(x, 160, 200, rd); x.fillStyle = x.strokeStyle = TINTA; x.textAlign = 'center'; cabe(x, tit, 136, 24); x.fillText(tit, 80, 42); x.fillRect(26, 51, 108, 2); x.save(); x.translate(80, 98); x.scale(1.25, 1.25); x.lineWidth = 3; DES[des](x); x.restore(); cabe(x, l1, 138, 15, 800, 'Nunito, sans-serif'); x.fillText(l1, 80, 154); cabe(x, l2, 138, 14, 700, 'Nunito, sans-serif'); x.fillText(l2, 80, 173); prego(x, 80, 13, 7); x.restore(); }); t.needsUpdate = true; };
    pinta(); fontes().then(pinta); return povo;
  }
  /* os contratos da cidade: um cartaz para cada, com o retrato do bicho */
  const CW = 256, CH = 352;
  function cartazes(L, mat) {
    const c = mat.map.image, x = c.getContext('2d'), im = L.map(q => { const u = typeof Icones !== 'undefined' && Icones.retrato(q.steps[0].kill); if (!u) return Promise.resolve(null); return new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = u; }); });
    const pinta = F => { x.clearRect(0, 0, c.width, c.height); L.forEach((q, i) => { const st = q.steps[0], D = MOBDEF[st.kill] || { name: st.kill }, rd = sorteio(i + 31), f = F && F[i]; x.save(); x.translate(i * CW, 0); pergaminho(x, CW, CH, rd); x.textAlign = 'center'; x.fillStyle = '#5c1712'; cabe(x, 'PROCURA-SE', 206, 36); x.fillText('PROCURA-SE', CW / 2, 56);
      const X = 30, Y = 70, W = CW - 60, H = 168; x.fillStyle = '#2c1a0e'; x.fillRect(X - 4, Y - 4, W + 8, H + 8); if (f) { const k = Math.max(W / f.width, H / f.height), w = f.width * k, h = f.height * k; x.save(); x.beginPath(); x.rect(X, Y, W, H); x.clip(); x.drawImage(f, X + (W - w) / 2, Y + (H - h) * .32, w, h); x.fillStyle = 'rgba(190,130,60,.2)'; x.fillRect(X, Y, W, H); x.restore(); }
      x.fillStyle = TINTA; cabe(x, D.name.toUpperCase(), 212, 24); x.fillText(D.name.toUpperCase(), CW / 2, 272); cabe(x, `Derrote ${st.n}`, 190, 20, 800, 'Nunito, sans-serif'); x.fillText(`Derrote ${st.n}`, CW / 2, 297); const z = Math.round((q.rw || {}).zeny || 0).toLocaleString('pt-BR') + ' coroas'; x.fillStyle = '#5c1712'; cabe(x, z, 200, 23); x.fillText(z, CW / 2, 326); prego(x, CW / 2, 17, 11); x.restore(); }); mat.map.needsUpdate = true; };
    pinta(null); Promise.all([Promise.all(im), fontes()]).then(([F]) => pinta(F));
  }
  /* folha presa na tábua, com os cantos de baixo descolando. u: [u0, v0, u1, v1] com v de cima para baixo */
  function folha(G, x, y, w, h, a, lado, [u0, v0, u1, v1], dobra) {
    const b = G.p.length / 3; for (let j = 0; j <= 3; j++) for (let i = 0; i <= 2; i++) { const u = i / 2, t = j / 3, px = (u - .5) * w, py = (.5 - t) * h; G.p.push(x + (px * cos(a) - py * sin(a)) * lado, y + px * sin(a) + py * cos(a), lado * (.064 + (i === 1 ? 0 : dobra) * t * t)); G.u.push(u0 + (u1 - u0) * u, 1 - (v0 + (v1 - v0) * t)); }
    for (let j = 0; j < 3; j++) for (let i = 0; i < 2; i++) { const k = b + j * 3 + i; G.i.push(k, k + 3, k + 1, k + 1, k + 3, k + 4); }
  }
  const malha = (G, mat) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(G.p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(G.u, 2)); g.setIndex(G.i); g.computeVertexNormals(); const m = new THREE.Mesh(g, mat); m.receiveShadow = true; return m; };
  let letra = null;
  function letreiro(lado) {
    if (!letra) { const c = document.createElement('canvas'); c.width = 1024; c.height = 160; const x = c.getContext('2d'), t = textura(c); letra = new THREE.MeshLambertMaterial({ map: t, transparent: true, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: .45, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }); letra.onBeforeCompile = sh => verHeroi(sh); letra.customProgramCacheKey = () => 'muralLetra';
      const pinta = () => { x.clearRect(0, 0, 1024, 160); x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; cabe(x, 'QUADRO DE CAÇA', 960, 104); x.lineWidth = 16; x.strokeStyle = '#1c0f07'; x.strokeText('QUADRO DE CAÇA', 512, 84); const g = x.createLinearGradient(0, 36, 0, 130); g.addColorStop(0, '#ffeeb8'); g.addColorStop(.55, '#ecbc50'); g.addColorStop(1, '#b87a24'); x.fillStyle = g; x.fillText('QUADRO DE CAÇA', 512, 84); t.needsUpdate = true; }; pinta(); fontes().then(pinta); }
    const m = new THREE.Mesh(new THREE.PlaneGeometry(2.24, 2.24 * 160 / 1024), letra); m.position.set(0, 3.1, .884 * lado); m.rotation.y = lado > 0 ? 0 : PI; return m;
  }
  function monta(cidade, contratos) {
    const g = new THREE.Group(), rd = (() => { let h = 0; for (const ch of cidade) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return sorteio(h % 9973 + 1); })(), ordem = AVISOS.map((_, i) => i).sort(() => rd() - .5); let prox = 0;
    g.add(C.peca('mural', corpo, {}, [3.4, 4.3, 1.7])); g.add(letreiro(1), letreiro(-1));
    const uvA = () => { const q = ordem[prox++ % ordem.length], a = q % AL, b = Math.floor(q / AL); return [a / AL, b / AA, (a + 1) / AL, (b + 1) / AA]; }, P = { p: [], u: [], i: [] };
    for (const lado of [1, -1]) for (const [x, y] of lado > 0 ? [[-.84, 1.25], [-.4, 1.23], [.05, 1.25]] : [[-.66, 1.25], [-.2, 1.23], [.26, 1.25], [.72, 1.24]]) folha(P, x, y, .33, .41, (rd() - .5) * .12, lado, uvA(), .03 + rd() * .03);
    g.add(malha(P, avisos())); FALTA.push({ g, contratos, rd }); return g;
  }
  /* os cartazes: só quando o herói chega a 70 m (a lista de caças de alguns lugares só fica completa depois de o mapa carregar) */
  const FALTA = [];
  function prega({ g, contratos, rd }) {
    const L = contratos().slice(0, 4), n = L.length, F = { p: [], u: [], i: [] }, w = n > 3 ? .54 : .72, passo = n > 3 ? .555 : .755;
    if (!n) { for (const lado of [1, -1]) [7, 4, 1].forEach((q, i) => folha(F, (i - 1) * .74, 1.97, .6, .75, (rd() - .5) * .08, lado, [q % AL / AL, Math.floor(q / AL) / AA, (q % AL + 1) / AL, (Math.floor(q / AL) + 1) / AA], .04)); g.add(malha(F, avisos())); return; }   /* cidade sem contrato (a Praia): só avisos do povo */
    for (const lado of [1, -1]) L.forEach((q, i) => folha(F, (i - (n - 1) / 2) * passo * lado, 1.98 + (rd() - .5) * .03, w, w * CH / CW, (rd() - .5) * .05, lado, [i * CW / 1024, 0, (i + 1) * CW / 1024, CH / 512], .02 + rd() * .03));
    const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const mat = material(textura(c)); cartazes(L, mat); g.add(malha(F, mat));
  }
  setInterval(() => { if (typeof P === 'undefined' || typeof running === 'undefined' || !running) return; for (let i = FALTA.length - 1; i >= 0; i--) if (Math.hypot(FALTA[i].g.position.x - P.x, FALTA[i].g.position.z - P.z) < 70) { const f = FALTA.splice(i, 1)[0]; try { prega(f); } catch (e) { console.warn('quadro de caça', e); } } }, 600);
  return { monta, ALTO, PE };
})();
