// =====================================================================
//  ⚔️ ARENA DAS FACÇÕES (Rone 06/12: "uma Big arena gigantesca com os dois lutando")
//  Uma ilha própria no Vazio, a oeste do Limiar, ligada à Central por uma ponte.
//  Um coliseu de pedra com arquibancadas em degraus, estandartes da Escuridão
//  (norte, roxo) e da Luz (sul, dourado), braseiros, e as duas estátuas gigantes:
//  Kravenox ao norte e Thornox ao sul. A cada duas semanas, domingo às 20h,
//  é aqui a batalha das facções (etapa 2b).
//  Criado para o jogo, não está no livro.
// =====================================================================
'use strict';
const ArenaFac = (() => {
  const C = typeof Catacumba !== 'undefined' ? Catacumba : null;
  if (!C || !C.EXTRAS || !C.ANEXOS) return null;
  const AC = { x: -330, z: 0 }, R = 70;                          /* centro (relativo ao Limiar) e raio do chão de luta */
  const PONTE = { x0: -C.LIM.r + 10, x1: AC.x + R - 2, w: 6 };   /* a ponte vai da beira oeste do Limiar até o portão */
  const TIER = 5, TIER_D = 5, TIER_H = 2.6, MURO = 5;
  const NORTE = { x: AC.x, z: AC.z - R + 16 }, SUL = { x: AC.x, z: AC.z + R - 16 };   /* pedestais das estátuas */
  const ROXO = 0x9a4cff, OURO = 0xffc850;

  /* área andável: a ponte e o chão da arena */
  C.ANEXOS.push((lx, lz, r) => {
    if (lx < PONTE.x0 && lx > PONTE.x1 - 4 && Math.abs(lz) < PONTE.w - r) return true;
    return Math.hypot(lx - AC.x, lz - AC.z) < R - 1 - r;
  });

  // ---------------------------------------------------------------- materiais
  const fogoTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 40, 2, 32, 36, 30);
    r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.3, 'rgba(255,255,255,.75)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64);
    const t = new THREE.CanvasTexture(c); return t; })();
  /* estandarte provisório (desenhado): troca pela pintura do Gemini quando chegar */
  function estandarte(cor1, cor2, simbolo) {
    const c = document.createElement('canvas'); c.width = 256; c.height = 512; const g = c.getContext('2d');
    const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, cor1); gr.addColorStop(1, cor2); g.fillStyle = gr;
    g.beginPath(); g.moveTo(0, 0); g.lineTo(256, 0); g.lineTo(256, 440); g.lineTo(128, 512); g.lineTo(0, 440); g.closePath(); g.fill();
    g.strokeStyle = '#d8b060'; g.lineWidth = 10; g.stroke();
    g.translate(128, 220); g.fillStyle = '#f4e0a8';
    if (simbolo === 'espinho') { for (let k = 0; k < 10; k++) { g.rotate(Math.PI / 5); g.beginPath(); g.moveTo(-10, 30); g.lineTo(0, 92); g.lineTo(10, 30); g.fill(); } g.beginPath(); g.arc(0, 0, 32, 0, 7); g.fillStyle = '#1a0828'; g.fill(); g.fillStyle = '#ff3040'; g.fillRect(-18, -6, 12, 8); g.fillRect(6, -6, 12, 8); }
    else { for (let k = 0; k < 12; k++) { g.rotate(Math.PI / 6); g.fillRect(-4, 36, 8, 56); } g.beginPath(); g.arc(0, 0, 36, 0, 7); g.fill(); }
    const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; return t;
  }
  /* emblema provisório do chão: metade roxa, metade dourada */
  function emblema() {
    const c = document.createElement('canvas'); c.width = c.height = 1024; const g = c.getContext('2d');
    g.translate(512, 512);
    g.fillStyle = '#2a1040'; g.beginPath(); g.arc(0, 0, 500, Math.PI / 2, Math.PI * 1.5); g.fill();
    g.fillStyle = '#c89a38'; g.beginPath(); g.arc(0, 0, 500, -Math.PI / 2, Math.PI / 2); g.fill();
    g.lineWidth = 26; g.strokeStyle = '#d8b060'; g.beginPath(); g.arc(0, 0, 488, 0, 7); g.stroke(); g.lineWidth = 10; g.beginPath(); g.arc(0, 0, 420, 0, 7); g.stroke();
    g.fillStyle = '#0e0618'; g.beginPath(); g.arc(0, -150, 150, 0, 7); g.fill(); g.fillStyle = '#fff0c0'; g.beginPath(); g.arc(0, 150, 150, 0, 7); g.fill();
    const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 8; return t;
  }
  function placa(txt, sub) {
    const c = document.createElement('canvas'); c.width = 2048; c.height = 400; const g = c.getContext('2d');
    g.fillStyle = '#120c08'; g.fillRect(0, 0, 2048, 400); g.strokeStyle = '#c8a050'; g.lineWidth = 20; g.strokeRect(12, 12, 2024, 376);
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 170px Cinzel, Georgia, serif'; g.fillStyle = '#ffe8b0'; g.fillText(txt, 1024, 160);
    g.font = '800 80px Nunito, sans-serif'; g.fillStyle = '#c8b090'; g.fillText(sub, 1024, 310);
    const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 8; return t;
  }

  let G = null; const fogos = [], cristais = [], feixes = [];
  function montar(pai) {
    G = new THREE.Group(); pai.add(G);
    const em = (n, r, k = 0.35) => ({ emissive: new THREE.Color(k, k * 0.95, k * 1.05), emissiveMap: photo(n, r) });
    const pedra = PMc('pedra_templo.jpg', [1, 1], 0xd8d0dc, em('pedra_templo.jpg', [1, 1]));
    const add = (geo, m, x, y, z, p = G) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); p.add(o); return o; };

    // ---------------- ilha, chão e emblema
    const ilha = add(new THREE.CylinderGeometry(R + 32, (R + 32) * 0.35, 70, 64, 1, true), PMc('pedra_necropole.jpg', [30, 5], 0x8a8090, { side: THREE.DoubleSide }), AC.x, -35.05, AC.z);
    const chao = add(new THREE.CircleGeometry(R + 1.5, 96).rotateX(-Math.PI / 2), PMc('piso_templo.jpg', [22, 22], 0x9a92a0, em('piso_templo.jpg', [22, 22], 0.1)), AC.x, 0.02, AC.z); chao.receiveShadow = true;
    /* emblema pintado pelo Gemini (Rone 06/12): Escuridão em cima (norte, lado do Kravenox), Luz embaixo; o desenhado fica até a imagem carregar */
    const embM = new THREE.MeshBasicMaterial({ map: emblema(), toneMapped: false, transparent: true, opacity: 0.95, depthWrite: false });
    new THREE.TextureLoader().load((window.GAME_BASE || '') + 'arte/emblema_faccoes.webp', t => { t.encoding = THREE.sRGBEncoding; t.anisotropy = 8; embM.map = t; embM.needsUpdate = true; });
    const emb = add(new THREE.CircleGeometry(24, 64).rotateX(-Math.PI / 2), embM, AC.x, 0.06, AC.z);
    G.userData.emb = emb;
    /* anel de luz em volta do emblema */
    const anel = add(new THREE.RingGeometry(24.2, 25.2, 96).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffe0a0, transparent: true, opacity: 0.6, toneMapped: false }), AC.x, 0.07, AC.z); G.userData.anel = anel;

    // ---------------- muro e arquibancadas em degraus (com o vão do portão a leste, para a ponte)
    const vaoA = (r, meia) => Math.asin(Math.min(0.9, meia / r));
    const paredeM = PMc('parede_templo.jpg', [36, 1], 0xd8d0dc, { ...em('parede_templo.jpg', [36, 1], 0.3), side: THREE.BackSide });
    { const a = vaoA(R + 0.6, 7); const m = add(new THREE.CylinderGeometry(R + 0.6, R + 0.6, MURO, 96, 1, true, Math.PI / 2 + a, Math.PI * 2 - 2 * a), paredeM, AC.x, MURO / 2, AC.z); }
    /* friso dourado no topo do muro */
    { const a = vaoA(R + 0.5, 7); add(new THREE.CylinderGeometry(R + 0.5, R + 0.5, 0.8, 96, 1, true, Math.PI / 2 + a, Math.PI * 2 - 2 * a), PMc('friso_templo.jpg', [40, 1], 0xffffff, { ...em('friso_templo.jpg', [40, 1], 0.5), side: THREE.BackSide }), AC.x, MURO - 0.4, AC.z); }
    for (let i = 0; i < TIER; i++) {
      const ri = R + 0.6 + i * TIER_D, hi = MURO + i * TIER_H, a = vaoA(ri, 8 + i * 1.5);
      add(new THREE.RingGeometry(ri, ri + TIER_D, 96, 1, a, Math.PI * 2 - 2 * a).rotateX(-Math.PI / 2), PMc('piso_templo.jpg', [3, 30], 0xb8b0b8, { ...em('piso_templo.jpg', [3, 30], 0.2), side: THREE.DoubleSide }), AC.x, hi, AC.z);
      if (i < TIER - 1) add(new THREE.CylinderGeometry(ri + TIER_D, ri + TIER_D, TIER_H, 96, 1, true, Math.PI / 2 + vaoA(ri + TIER_D, 9.5 + i * 1.5), Math.PI * 2 - 2 * vaoA(ri + TIER_D, 9.5 + i * 1.5)), paredeM, AC.x, hi + TIER_H / 2, AC.z);
    }
    const RT = R + 0.6 + TIER * TIER_D, HT = MURO + (TIER - 1) * TIER_H;   /* borda de fora e altura do último degrau */
    add(new THREE.CylinderGeometry(RT, RT, HT + 0.1, 96, 1, true), PMc('parede_templo.jpg', [44, 2], 0xa8a0b0, em('parede_templo.jpg', [44, 2], 0.2)), AC.x, HT / 2, AC.z);

    // ---------------- colunas com braseiros na borda de cima (roxo ao norte, dourado ao sul)
    const N = 24;
    for (let k = 0; k < N; k++) {
      const ang = k / N * Math.PI * 2 + Math.PI / N; if (Math.abs(Math.atan2(Math.sin(ang), Math.cos(ang))) < 0.12) continue;   /* deixa o portão livre */
      const x = AC.x + Math.cos(ang) * (RT - 1.4), z = AC.z + Math.sin(ang) * (RT - 1.4), cor = z < AC.z ? ROXO : OURO;
      add(new THREE.BoxGeometry(1.6, 9, 1.6), pedra, x, HT + 4.5, z).rotation.y = -ang;
      add(new THREE.CylinderGeometry(1.4, 0.7, 1.2, 10), pedra, x, HT + 9.6, z);
      const f = new THREE.Sprite(new THREE.SpriteMaterial({ map: fogoTex, color: cor, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, toneMapped: false }));
      f.position.set(x, HT + 11.4, z); f.scale.set(3.2, 4.2, 1); G.add(f); fogos.push(f);
    }

    // ---------------- estandartes no muro (pintura em superfície plana)
    const eM = new THREE.MeshLambertMaterial({ map: estandarte('#3a1060', '#12041e', 'espinho'), transparent: true, alphaTest: 0.3, side: THREE.DoubleSide, emissive: 0x2a0a40 });
    const lM = new THREE.MeshLambertMaterial({ map: estandarte('#e8b840', '#8a5a10', 'sol'), transparent: true, alphaTest: 0.3, side: THREE.DoubleSide, emissive: 0x4a3410 });
    /* pinturas do Gemini (Rone 06/12) entram no lugar das desenhadas assim que carregam */
    const pinta = (arq, m) => new THREE.TextureLoader().load((window.GAME_BASE || '') + 'arte/' + arq, t => { t.encoding = THREE.sRGBEncoding; t.anisotropy = 4; m.map = t; m.emissive.setHex(0x40343c); m.emissiveMap = t; m.needsUpdate = true; });
    pinta('estandarte_escuridao.webp', eM); pinta('estandarte_luz.webp', lM);
    for (let k = 0; k < 28; k++) {
      const ang = k / 28 * Math.PI * 2 + Math.PI / 28; if (Math.abs(Math.atan2(Math.sin(ang), Math.cos(ang))) < 0.25) continue;
      const x = AC.x + Math.cos(ang) * (R + 0.35), z = AC.z + Math.sin(ang) * (R + 0.35);
      const b = add(new THREE.PlaneGeometry(3.1, 6.2), z < AC.z ? eM : lM, x, 3.3, z); b.lookAt(AC.x, 3.3, AC.z);
    }

    // ---------------- as duas estátuas gigantes nos pedestais
    for (const [P0, lado] of [[NORTE, 'escuridao'], [SUL, 'luz']]) {
      add(new THREE.CylinderGeometry(9.5, 10.5, 3.6, 28), pedra, P0.x, 1.8, P0.z);
      add(new THREE.CylinderGeometry(10.6, 10.6, 0.6, 28), PMc('friso_templo.jpg', [10, 1], 0xffffff, em('friso_templo.jpg', [10, 1], 0.5)), P0.x, 0.3, P0.z);
      const sg = new THREE.Group(); sg.position.set(P0.x, 3.6, P0.z); sg.scale.setScalar(1.7);   /* ~25 m de altura */ sg.rotation.y = lado === 'escuridao' ? 0 : Math.PI; G.add(sg);
      estatua(sg, lado);
      /* feixe de luz do céu sobre a estátua */
      if (typeof Valdora !== 'undefined' && Valdora.FEIXE) { const fx = add(new THREE.CylinderGeometry(2.5, 7, 140, 16, 1, true), new THREE.MeshBasicMaterial({ map: Valdora.FEIXE, color: lado === 'luz' ? OURO : ROXO, transparent: true, opacity: 0.3, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, fog: false }), P0.x, 70, P0.z); feixes.push(fx); }
      const luz = new THREE.PointLight(lado === 'luz' ? 0xffd890 : 0xb070ff, 2.4, 110, 1.4); luz.position.set(P0.x, 30, P0.z + (lado === 'luz' ? -18 : 18)); G.add(luz);
    }

    // ---------------- portão leste (torres, arco e a placa com o nome)
    const gx = AC.x + R + 1;
    for (const s of [-1, 1]) {
      add(new THREE.BoxGeometry(6, 24, 6), pedra, gx + 2, 12, s * 10);
      add(new THREE.ConeGeometry(4.6, 6, 4), pedra, gx + 2, 27, s * 10).rotation.y = Math.PI / 4;
      const f = new THREE.Sprite(new THREE.SpriteMaterial({ map: fogoTex, color: s < 0 ? ROXO : OURO, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, toneMapped: false }));
      f.position.set(gx + 2, 31, s * 10); f.scale.set(2.6, 3.8, 1); G.add(f); fogos.push(f);
    }
    add(new THREE.BoxGeometry(5, 4, 26), pedra, gx + 2, 18, 0);
    const pm = new THREE.MeshBasicMaterial({ map: placa('ARENA DAS FACÇÕES', 'domingo às 20h · a cada duas semanas'), toneMapped: false });
    for (const s of [-1, 1]) { const p = add(new THREE.PlaneGeometry(19, 3.7), pm, gx + 2 + s * 2.55, 18, 0); p.rotation.y = s * Math.PI / 2; }

    // ---------------- ponte (deque de pedra, mureta, postes com lanternas)
    const comp = PONTE.x0 - PONTE.x1 + 8, mx = (PONTE.x0 + PONTE.x1) / 2;
    add(new THREE.BoxGeometry(comp, 1.4, PONTE.w * 2 + 1.2), PMc('piso_templo.jpg', [comp / 6, 2], 0xc8c0c4, em('piso_templo.jpg', [comp / 6, 2], 0.25)), mx, -0.69, 0);
    for (const s of [-1, 1]) {
      add(new THREE.BoxGeometry(comp, 1.1, 0.6), pedra, mx, 0.55, s * (PONTE.w + 0.3));
      for (let x = PONTE.x1 + 6; x < PONTE.x0; x += 12) {
        add(new THREE.BoxGeometry(0.9, 4.6, 0.9), pedra, x, 2.3, s * (PONTE.w + 0.3));
        const cor = (Math.round(x / 12) + (s > 0 ? 1 : 0)) % 2 ? ROXO : OURO;
        add(new THREE.SphereGeometry(0.5, 12, 8), new THREE.MeshBasicMaterial({ color: cor, toneMapped: false }), x, 5, s * (PONTE.w + 0.3));
        const f = new THREE.Sprite(new THREE.SpriteMaterial({ map: fogoTex, color: cor, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, toneMapped: false })); f.position.set(x, 5.1, s * (PONTE.w + 0.3)); f.scale.set(2.2, 2.2, 1); G.add(f); fogos.push(f);
      }
    }
    /* entrada da ponte no Limiar: dois obeliscos e a placa */
    for (const s of [-1, 1]) add(new THREE.BoxGeometry(1.6, 9, 1.6), pedra, PONTE.x0 - 1, 4.5, s * (PONTE.w + 1.2));
    { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: placa('ARENA DAS FACÇÕES', 'siga a ponte'), toneMapped: false, fog: false })); sp.position.set(PONTE.x0 - 1, 11.5, 0); sp.scale.set(13, 2.55, 1); G.add(sp); }

    // ---------------- cristais roxos e dourados flutuando em volta
    for (let k = 0; k < 28; k++) {
      const a = k / 28 * Math.PI * 2, rr = RT + 14 + (k % 4) * 9, cor = Math.sin(a) < 0 ? ROXO : OURO;
      const o = add(new THREE.OctahedronGeometry(1.2 + (k % 3), 0), new THREE.MeshBasicMaterial({ color: cor, transparent: true, opacity: 0.85, toneMapped: false }), AC.x + Math.cos(a) * rr, 6 + (k % 5) * 7, AC.z + Math.sin(a) * rr);
      o.userData.f = k * 1.7; cristais.push(o);
    }
  }

  // ---------------------------------------------------------------- estátuas (o mesmo corpo: Kravenox de pedra escura, Thornox azul-claro)
  function estatua(g, lado) {
    if (typeof kravenoxModel !== 'function') return;
    const r = { g }, luz = lado === 'luz';
    kravenoxModel(r, c => {
      const col = new THREE.Color(c), hsl = {}; col.getHSL(hsl);
      if (luz) col.setHSL(0.58, 0.55, Math.min(0.85, hsl.l + 0.32)); else col.setHSL(0.76, 0.25, Math.min(0.5, hsl.l + 0.08));
      if (c === 0xf0eae0) col.setHex(0xf6f2ea);   /* dentes e garras continuam claros */
      return new THREE.MeshLambertMaterial({ color: col });
    });
    g.traverse(o => { if (o.material && o.material.emissive) o.material.emissive.setHex(luz ? 0x1a2a48 : 0x1a0a24); });
    if (r.eyeM) r.eyeM.color.setHex(luz ? 0x0a0a14 : 0xff1020);
    if (r.luz) { r.luz.color.setHex(luz ? 0x80c0ff : 0xff3040); r.luz.intensity = 1.6; }
    g.userData.r = r;
  }

  let avisado = false;
  function update(dt, lx, lz) {
    if (!G) return;
    const t = performance.now() / 1000;
    for (const f of fogos) f.material.opacity = 0.75 + Math.sin(t * 11 + f.position.x * 0.7 + f.position.z) * 0.22;
    for (const o of cristais) { o.position.y += Math.sin(t * 0.7 + o.userData.f) * dt * 0.6; o.rotation.y += dt * 0.4; }
    for (const fx of feixes) fx.material.opacity = 0.24 + Math.sin(t * 1.6) * 0.08;
    G.userData.anel.material.opacity = 0.45 + Math.sin(t * 2) * 0.2;
    const naArena = Math.hypot(lx - AC.x, lz - AC.z) < R;
    if (naArena && !avisado) { avisado = true; log('⚔️ <b>Arena das Facções</b>: a cada duas semanas, no domingo às 20h, a <b>Luz</b> e a <b>Escuridão</b> se enfrentam aqui. O lado com mais pontos chega com o protetor mais forte.', 'gold'); }
  }
  function bloq(lx, lz, r) {
    for (const P0 of [NORTE, SUL]) if (Math.hypot(lx - P0.x, lz - P0.z) < 10.5 + r) return true;   /* pedestais das estátuas */
    return false;
  }
  C.EXTRAS.push({ montar, update, bloq });
  return { AC, R, NORTE, SUL };
})();
