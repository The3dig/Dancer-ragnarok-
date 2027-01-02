// =====================================================================
//  🐦 Montarias. A primeira (e por enquanto única) é VALTRION, a Ave de Guerra Celeste,
//  prêmio secreto da aventura do Balhulk (ideia do Rone: o Balhulk era cavaleiro de crítico
//  no Ragnarok e montava um peco peco; aqui é uma criatura nossa, original, em homenagem).
//  A escultura (penas, asas em leque, armadura, sela e cauda) fica em valtrion.js, feita no ateliê (24/12).
//  Montado: +25% de velocidade. Montado não ataca: ao atacar ou usar habilidade, desce sozinho.
//  Não entra nas masmorras, na Arena nem na Guerra. Os outros jogadores veem a montaria.
// =====================================================================
'use strict';
const Montaria = (() => {
  const ID = 'valtrion', SELA = 2.02, VEL = 1.25;
  if (typeof ITEMS !== 'undefined') ITEMS[ID] = { name: 'Valtrion, a Ave de Guerra', ic: '🐦', kind: 'montaria', use: 'montaria', sell: 0, price: 0, desc: 'Montaria: +25% de velocidade. Montado não dá para lutar.' };
  /* 31/12: as montarias raras da loja (montarias_raras.js) são só a APARÊNCIA. Nível, velocidade e bônus são sempre os da Valtrion (ninho.js).
     Quem ainda não tem a Valtrion pode montar na que comprou, mas anda na velocidade normal, sem bônus nenhum: aí quem chama é a Sela Rara. */
  const SELA_RARA = 'sela_rara'; if (typeof ITEMS !== 'undefined') ITEMS[SELA_RARA] = { name: 'Sela Rara', ic: '🐾', img: (window.GAME_BASE || '') + 'arte/icones/sela_rara.webp', kind: 'cos', use: 'montaria', sell: 0, price: 0, preso: true, desc: 'Chama a montaria que você comprou nos Raros da loja. Só beleza: ela anda na mesma velocidade que você.' };
  const R3 = () => typeof Raras3D !== 'undefined' ? Raras3D : null, temRara = id => !!(P.loja && P.loja.raros && P.loja.raros['montaria:' + id]) && !!R3() && !!R3().LISTA[id];
  const rara = () => { const e = P.loja && P.loja.eq && P.loja.eq.montaria; return e && temRara(e) ? e : null; }, aparencia = () => rara() || ID, nomeDe = id => id !== ID && R3() && R3().LISTA[id] ? R3().LISTA[id].n : 'Valtrion';
  const BLOQ = ['minas', 'cripta', 'eco', 'arena', 'forte', 'fsinos', 'fcinzas', 'ftrono'];   // 🌀 também nas Fendas do Vazio

  // ---------------- a ave: escultura e movimento em valtrion.js; aqui ficam a sombra, o estandarte, o rastro e o som
  const M = {};
  function mats() {
    if (M.estandarte) return M;
    M.sombra = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.32, depthWrite: false }); M.disco = new THREE.CircleGeometry(1, 24).rotateX(-Math.PI / 2);
    // estandarte: o brasão do cavaleiro (escudo com espada) desenhado
    const c = document.createElement('canvas'); c.width = 128; c.height = 256; const g = c.getContext('2d'); g.scale(2, 2);
    g.fillStyle = '#a8182a'; g.fillRect(0, 0, 64, 128); g.fillStyle = '#7a0e1c'; g.fillRect(0, 0, 6, 128); g.fillRect(58, 0, 6, 128); g.fillStyle = '#e8b84a'; g.fillRect(6, 0, 2, 128); g.fillRect(56, 0, 2, 128);
    g.fillStyle = '#e8b84a'; g.beginPath(); g.moveTo(32, 30); g.lineTo(50, 38); g.lineTo(48, 62); g.lineTo(32, 76); g.lineTo(16, 62); g.lineTo(14, 38); g.closePath(); g.fill();
    g.fillStyle = '#1b2a5a'; g.fillRect(30, 36, 4, 34); g.fillRect(22, 46, 20, 4); g.fillStyle = '#8ae8ff'; g.beginPath(); g.arc(32, 41, 3, 0, 6.3); g.fill();
    g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.moveTo(0, 108); g.lineTo(32, 128); g.lineTo(64, 108); g.lineTo(64, 128); g.lineTo(0, 128); g.fill();
    const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding;
    M.estandarte = new THREE.MeshLambertMaterial({ map: t, side: THREE.DoubleSide, transparent: true, alphaTest: 0.5 }); M.pano = new THREE.PlaneGeometry(0.46, 0.92, 4, 6).translate(-0.23, -0.46, 0); return M;
  }
  const nivelMeu = () => typeof Ninho !== 'undefined' && Ninho ? Math.max(1, Ninho.nivel()) : 1;
  function criar(n = 1, id = aparencia()) {
    if (id !== ID && R3()) { const o = R3().criar(id, n); if (o) { mats(); o.id = id; o.X = { luz: R3().LISTA[id].c[0], pena: R3().LISTA[id].c[1] }; if (TOUCH) { const d = new THREE.Mesh(M.disco, M.sombra); d.position.set(0, .03, -.1); d.scale.set(.85, 1, 1.4); o.raiz.add(d); o.sk.castShadow = false; o.disco = d; } return o; } }
    mats(); const X = typeof Ninho !== 'undefined' && Ninho ? Ninho.PAL[n] : null, o = Valtrion3D.criar(X || undefined); o.n = n; o.X = X; o.id = ID;
    if (TOUCH) { const d = new THREE.Mesh(M.disco, M.sombra); d.position.set(0, 0.03, -0.1); d.scale.set(0.8, 1, 1.35); o.raiz.add(d); o.sk.castShadow = false; o.disco = d; }
    o.bandeira = new THREE.Mesh(M.pano, M.estandarte); o.bandeira.position.set(-0.352, 3.40 - o.base, -0.73); o.O.corpo.add(o.bandeira); return o;
  }

  // ---------------- animação (parada, andando, correndo)
  const P_TRAIL = new THREE.Vector3();
  function animar(o, dt, mov, vel) {
    if (o.disco) o.disco.visible = !(o.alto > .12);
    o.t += dt; const t = o.t, corre = (mov ? Math.min(1, vel / 6) : 0) * (1 - (o.alto || 0)); o.fase += dt * (mov ? 7 + vel * 1.1 : 0); const f = o.fase;
    if (o.rara) { R3().animar(o, dt, mov, vel); if (!o.inteira) { const p = o.raiz.getWorldPosition(P_TRAIL), d = Math.hypot(p.x - camera.position.x, p.z - camera.position.z); const px = 2 * Math.tan(camera.fov * Math.PI / 360) / innerHeight; Pintura3D.detalhe(o.sk, d, px); if (o.escul) Esculpidas.perto(o, d, px); if (d < 45) { o.raiz.updateMatrixWorld(); R3().pinga(o, dt, mov, null, o.raiz.matrixWorld); } } if (mov && !(o.alto > .3) && typeof VFX !== 'undefined') pisa(o, f); return; }
    Valtrion3D.animar(o, dt, mov, vel); o.bandeira.rotation.y = Math.PI / 2 + Math.sin(t * 3 + f) * (0.12 + corre * 0.25);
    if (!o.inteira) { const p = o.raiz.getWorldPosition(P_TRAIL); Pintura3D.detalhe(o.sk, Math.hypot(p.x - camera.position.x, p.z - camera.position.z), 2 * Math.tan(camera.fov * Math.PI / 360) / innerHeight); }
    // rastro: penas douradas e brilho nos passos (só quando corre e só para quem está perto)
    if (mov && typeof VFX !== 'undefined' && Math.random() < dt * 9 * corre) {
      o.raiz.updateMatrixWorld(); P_TRAIL.set(0, 1.4, -1.6).applyMatrix4(o.raiz.matrixWorld);
      VFX.particle(P_TRAIL.clone(), Math.random() < 0.5 ? (o.X ? o.X.luz : 0x9ae0ff) : (o.X ? o.X.pena : 0xffd060), { map: VFX.T.feather, size: 0.35 + .02 * (o.n || 1), speed: 0.8, g: 1.5, life: 0.9, spin: true });
    }
    if (mov && !(o.alto > .3) && typeof VFX !== 'undefined') {
      const passo = Math.floor(f / Math.PI); if (passo !== o.passo) { o.passo = passo; const p = o.pernas[passo % 2]; p.pe.updateMatrixWorld(); p.pe.getWorldPosition(P_TRAIL); VFX.wave(P_TRAIL.x, P_TRAIL.z, 0.45, 0xffd060, 0.45); patada(o, passo); }
    }
  }

  /* pisada das raras: uma onda na cor dela e um passo macio, mais grave nas pesadas */
  function pisa(o, f) { const tom = R3().LISTA[o.rara].som, passo = Math.floor(f / Math.PI); if (!tom || passo === o.passo) return; o.passo = passo; const p = o.pernas[passo % 2]; p.pe.updateMatrixWorld(); p.pe.getWorldPosition(P_TRAIL); if (o.n >= 2) VFX.wave(P_TRAIL.x, P_TRAIL.z, .40 + .02 * o.n, o.X.luz, .4);
    if (typeof Som === 'undefined' || passo % 2) return; const eu = o === minha; Som.toca('mt_passo', { ...(eu ? {} : { x: P_TRAIL.x, z: P_TRAIL.z, alcance: 16, perto: 5 }), vol: (eu ? .26 : .16), tom: tom * (passo % 4 ? 1.05 : .97), treme: .08, folga: .12, eco: .35 }); }
  /* som da ave (24/12: o Ludi reclamou do passo dela): pata macia (só uma das duas se ouve), pena de leve e um pio raro */
  let pioT = 12; function patada(o, passo) {
    if (typeof Som === 'undefined') return; const eu = o === minha, x = o.raiz.position.x + (o.raiz.parent && o.raiz.parent !== scene ? o.raiz.parent.position.x : 0), z = o.raiz.position.z + (o.raiz.parent && o.raiz.parent !== scene ? o.raiz.parent.position.z : 0), q = eu ? {} : { x, z, alcance: 16, perto: 5 };
    if (passo % 2 === 0) Som.toca('mt_passo', { ...q, vol: 0.24 * (eu ? 1 : 0.6), tom: passo % 4 ? 1.06 : 0.97, treme: 0.08, folga: 0.12, eco: 0.35 });   /* só uma das patas: as duas viravam um tremor */
    if (eu && passo % 10 === 0) Som.toca('mt_pena', { vol: 0.13, folga: 0.5, eco: 0.3 }); if (eu && time > pioT) { pioT = time + 26 + Math.random() * 30; Som.toca('mt_pia', { vol: 0.34, treme: 0.1, eco: 0.9 }); }
  }

  // ---------------- o seu personagem
  let minha = null, avisoT = 0;
  const tem = () => !!(P.inv && P.inv[ID] > 0);
  const pode = () => tem() || !!rara();   /* tem() = a Valtrion de verdade: é ela que vale para a jornada, o livro e os amigos */
  const podeAqui = () => { const z = typeof zoneOf === 'function' ? zoneOf(P.x, P.z) : ''; const fa = typeof floorAt === 'function' && inTower(P.z) ? floorAt(P.x, P.z) : null; if (fa && fa.lim) return true;   /* no Limiar (Central das Masmorras) pode montar (Rone 06/12) */
    return !BLOQ.includes(z) && !(typeof inTower === 'function' && inTower(P.z) && !['torre', 'topo', 'abismo', 'abfundo'].includes(z)); };
  function subir(calado) {
    if (!pode() || P.dead) return; const nm = nomeDe(aparencia());
    if (!podeAqui()) { log(`🐾 ${nm} não entra aqui (masmorras, Arena e Guerra).`, 'bad'); Audio8.sfx('miss'); return; }
    P.montado = true; P.sit = false; Som.toca('mt_sobe', { vol: 0.7, treme: 0.04 });
    if (rara() && typeof VFX !== 'undefined') { const c = R3().LISTA[rara()].c; VFX.flash(new THREE.Vector3(P.x, P.y + 1.4, P.z), c[0], 3, .35); VFX.wave(P.x, P.z, 2.6, c[0], .6); for (let i = 0; i < 14; i++) VFX.particle(new THREE.Vector3(P.x, P.y + 1, P.z), c[i % 2], { map: VFX.T.spark, size: .34, speed: 3.4, g: 1, life: .9, spin: true }); }
    else if (typeof VFX !== 'undefined') { VFX.flash(new THREE.Vector3(P.x, P.y + 1.4, P.z), 0x9ae0ff, 4, 0.4); VFX.wave(P.x, P.z, 2.6, 0xffd060, 0.6); for (let i = 0; i < 16; i++) VFX.particle(new THREE.Vector3(P.x, P.y + 1.2, P.z), i % 2 ? 0x9ae0ff : 0xffd060, { map: VFX.T.feather, size: 0.4, speed: 4, g: 2, life: 1, spin: true }); }
    if (!P.montouVez && !calado && tem()) { P.montouVez = 1; log('🐦 Você montou na <b>Valtrion</b>! <b>+25% de velocidade</b>. Montado não dá para lutar: ao atacar, você desce sozinho.', 'gold'); }
  }
  /* luta: desceu para lutar; do nível 5 em diante ela segue em frente e atropela */
  function descer(msg, luta) { if (!P.montado) return; if (luta && typeof Ninho !== 'undefined' && Ninho) Ninho.carga(); P.montado = false; Som.toca('mt_pena', { vol: 0.8 }); if (msg) log(msg, 'sys'); }
  function alternar() { if (P.montado) descer(); else subir(); }
  function update(dt) {
    sela(); if (P.montado && (!pode() || P.dead || !podeAqui())) descer(P.dead || !pode() ? null : `🐾 Você desceu: ${nomeDe(aparencia())} não entra aqui.`);
    if (P.montado) {
      if (minha && (minha.n !== nivelMeu() || minha.id !== aparencia())) renova(); if (!minha) { minha = criar(nivelMeu()); scene.add(minha.raiz); minha.ux = P.x; minha.uz = P.z; }
      { const d = Math.hypot(P.x - minha.ux, P.z - minha.uz); minha.ux = P.x; minha.uz = P.z; if (d > 0 && d < 3 && typeof Ninho !== 'undefined' && Ninho) Ninho.andou(d); }
      minha.raiz.visible = true; minha.raiz.position.set(P.x, P.y, P.z); const Z = typeof Ninho !== 'undefined' && Ninho ? Ninho.N : null; minha.raiz.rotation.set(0, P.face, Z ? Z.rol * Z.k : 0, 'YXZ'); minha.alto = Z ? Z.k : 0; minha.bf = Z ? Z.fase : 0; minha.bk = Z ? Z.bate : 0; minha.vy = Z ? Z.vy : 0;
      animar(minha, dt, P.moving, P.moving ? stats.speed() : 0);
    } else if (minha) minha.raiz.visible = false;
  }
  /* a Sela Rara aparece na bolsa só para quem comprou uma montaria e ainda não tem a Valtrion (com ela, o item dela já chama a aparência escolhida) */
  let selaT = 0; function sela() { const ag = performance.now(); if (ag < selaT) return; selaT = ag + 700; if (!P.inv) return; const quer = !tem() && !!R3() && Object.keys(R3().LISTA).some(temRara); if (quer && !(P.inv[SELA_RARA] > 0)) { P.inv[SELA_RARA] = 1; if (typeof buildHotbar === 'function') buildHotbar(); } else if (!quer && P.inv[SELA_RARA]) delete P.inv[SELA_RARA]; }
  /* altura de quem está montado: o = a montaria desenhada (a sua ou a de outro jogador) */
  const altura = o => o && o.rara ? R3().altura(o) : SELA;
  /* 01/01 (o Rone: "Deveria ter pernas"): quem montava ficava com as pernas dentro do bicho. Aqui o bicho é medido uma vez, em volta da sela (meia dúzia de milissegundos):
     topo = onde a pessoa senta; alto(x) = altura do lombo a x metros do meio; largo(y) = meia largura na altura y. Tudo contado de altura(o), então acompanha o lombo que sobe e desce.
     Quem põe a perna de cada lado é o formas.js */
  function assento(o) {
    if (!o) return null; if (o.assento) return o.assento; const A0 = altura(o), q = new THREE.Vector3(), r = new THREE.Vector3(), b = new THREE.Vector3(), inv = new THREE.Matrix4(), D = .05, N = 36, alto = new Float32Array(N).fill(-9), larg = new Float32Array(40), meio = [], col = Array.from({ length: N }, () => []), lin = Array.from({ length: 40 }, () => []); o.raiz.updateMatrixWorld(true); inv.copy(o.raiz.matrixWorld).invert();
    const conta = (x, y, z) => { if (z < -.10 || z > .30) return; x = Math.abs(x); y -= A0; if (y > .55 || y < -1.2) return; if (x < .16 && z < .18) meio.push(y); const i = Math.floor(x / D); if (i < N) col[i].push(y); const j = Math.floor((y + 1.2) / D); if (j >= 0 && j < 40) lin[j].push(x); };
    o.raiz.traverse(m => {
      if (!m.isMesh || !m.visible || !m.geometry.attributes.position) return; const G = m.geometry.attributes, P = G.position, J = G.skinIndex, W = G.skinWeight, n = P.count, X = new Float32Array(n * 3), w8 = W && W.array instanceof Uint8Array && !W.normalized ? 255 : 1, E = W ? ['X', 'Y', 'Z', 'W'].slice(0, W.itemSize) : [], MB = m.isSkinnedMesh ? m.skeleton.bones.map((bo, i) => new THREE.Matrix4().multiplyMatrices(bo.matrixWorld, m.skeleton.boneInverses[i])) : null;
      for (let i = 0; i < n; i++) { b.fromBufferAttribute(P, i); if (MB) { q.set(0, 0, 0); let t = 0; for (const e of E) { const w = W['get' + e](i) / w8; if (!(w > 0)) continue; q.addScaledVector(r.copy(b).applyMatrix4(MB[J['get' + e](i)]), w); t += w; } if (t < .01) { X[i * 3 + 2] = 99; continue; } q.multiplyScalar(1 / t); } else q.copy(b).applyMatrix4(m.matrixWorld); q.applyMatrix4(inv); X[i * 3] = q.x; X[i * 3 + 1] = q.y; X[i * 3 + 2] = q.z; conta(q.x, q.y, q.z); }
      const I = m.geometry.index ? m.geometry.index.array : null, L = I ? I.length : n; for (let k = 0; k + 2 < L; k += 3) { const a = (I ? I[k] : k) * 3, c = (I ? I[k + 1] : k + 1) * 3, d = (I ? I[k + 2] : k + 2) * 3; if (Math.min(X[a + 2], X[c + 2], X[d + 2]) > .30 || Math.max(X[a + 2], X[c + 2], X[d + 2]) < -.10) continue; conta((X[a] + X[c]) / 2, (X[a + 1] + X[c + 1]) / 2, (X[a + 2] + X[c + 2]) / 2); conta((X[c] + X[d]) / 2, (X[c + 1] + X[d + 1]) / 2, (X[c + 2] + X[d + 2]) / 2); conta((X[a] + X[c] + X[d]) / 3, (X[a + 1] + X[c + 1] + X[d + 1]) / 3, (X[a + 2] + X[c + 2] + X[d + 2]) / 3); } });
    /* fivela, arção, ponta de cristal e espinho não contam como lombo: vale o ponto abaixo do qual está quase tudo */
    const cume = (L, k) => { L.sort((a, c) => a - c); return L.length ? L[Math.min(L.length - 1, Math.floor(L.length * k))] : null; }, topo = cume(meio, .80) ?? 0; let ant = topo; for (let i = 0; i < N; i++) { const v = cume(col[i], .84); alto[i] = v === null ? -9 : i * D < .60 ? Math.min(v, ant + .01) : v; if (v !== null) ant = alto[i]; } for (let j = 0; j < 40; j++) larg[j] = cume(lin[j], .93) ?? 0;
    return o.assento = { topo, alto: x => { const i = Math.abs(x) / D; return i >= N ? -9 : alto[Math.floor(i)]; }, largo: y => { const j = Math.floor((y + 1.2) / D); return j < 0 || j >= 40 ? 0 : larg[j]; } };
  }
  function renova() { if (minha) { scene.remove(minha.raiz); minha = null; } }
  const mult = () => (P.montado && tem() ? (typeof Ninho !== 'undefined' && Ninho ? Ninho.vel() : VEL) : 1);
  const pres = () => (P.montado ? { mt: aparencia(), ...(nivelMeu() > 1 ? { ml: nivelMeu() } : {}) } : {});
  // ---------------- os outros jogadores (net.js chama a cada quadro)
  function remoto(r, s, mov, dt) {
    if (s.mt && s.st !== 'd') {
      const nr = Math.max(1, Math.min(10, +s.ml || 1)); const qm = s.mt !== ID && R3() && R3().LISTA[s.mt] ? s.mt : ID; if (r.mont && (r.mont.n !== nr || r.mont.id !== qm)) { r.g.remove(r.mont.raiz); r.mont = null; } if (!r.mont) { r.mont = criar(nr, qm); r.g.add(r.mont.raiz); }
      r.mont.raiz.visible = true; const v = mov ? (r.vel = Math.hypot(r.tx - r.x, r.tz - r.z) / Math.max(dt, 0.016)) : 0; { const o = r.mont, h = nr >= 10 && s.y !== undefined ? s.y - groundY(s.x, s.z) : 0; o.alto = (o.alto || 0) + ((h > 1.6 ? 1 : 0) - (o.alto || 0)) * Math.min(1, dt * 3); o.bk = .55; o.bf = (o.bf || 0) + dt * 5.6; } animar(r.mont, dt, mov, Math.min(9, v || 6));
      return true;
    }
    if (r.mont) r.mont.raiz.visible = false;
    return false;
  }
  return { ID, SELA, altura, assento, aparencia, nomeDe, pode, get minha() { return minha; }, criar, animar, renova, subir, descer, alternar, update, mult, pres, remoto, tem, podeAqui };
})();
