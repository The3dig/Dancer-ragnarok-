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
  const PONTE = { x0: -C.LIM.r + 10, x1: AC.x + R - 2, w: 6 };   /* a ponte vai da beira do Limiar até o portão */
  /* Rone 06/12: o coliseu fica do lado OPOSTO à entrada das Catacumbas (que é ao norte). Tudo é montado num
     "quadro" com a arena a oeste e depois girado em volta do centro do Limiar até o sul; o giro é um pouco
     menor que 90° para a ponte não passar em cima do portal de volta à cidade, que fica bem ao sul. */
  const TH = Math.PI / 2 - 0.25, cT = Math.cos(TH), sT = Math.sin(TH);
  const paraQuadro = (lx, lz) => [lx * cT - lz * sT, lx * sT + lz * cT];          /* do Limiar (relativo) para o quadro */
  const doQuadro = (fx, fz) => [fx * cT + fz * sT, -fx * sT + fz * cT];          /* do quadro para o Limiar (relativo) */
  const TIER = 5, TIER_D = 5, TIER_H = 2.6, MURO = 5;
  const NORTE = { x: AC.x, z: AC.z - R + 16 }, SUL = { x: AC.x, z: AC.z + R - 16 };   /* pedestais das estátuas */
  const ROXO = 0x9a4cff, OURO = 0xffc850;

  /* área andável: a ponte e o chão da arena */
  C.ANEXOS.push((wx, wz, r) => {
    const [lx, lz] = paraQuadro(wx, wz);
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

  let G = null; const fogos = [], cristais = [], feixes = [], estatuas = {};
  function montar(pai) {
    G = new THREE.Group(); G.rotation.y = TH; pai.add(G);
    const em = (n, r, k = 0.35) => ({ emissive: new THREE.Color(k, k * 0.95, k * 1.05), emissiveMap: photo(n, r) });
    const pedra = PMc('pedra_templo.jpg', [1, 1], 0xd8d0dc, em('pedra_templo.jpg', [1, 1]));
    const add = (geo, m, x, y, z, p = G) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); p.add(o); return o; };

    // ---------------- ilha, chão e emblema
    const ilha = add(new THREE.CylinderGeometry(R + 32, (R + 32) * 0.35, 70, 64, 1, true), PMc('pedra_necropole.jpg', [30, 5], 0x8a8090, { side: THREE.DoubleSide }), AC.x, -35.05, AC.z);
    const chao = add(new THREE.CircleGeometry(R + 1.5, 96).rotateX(-Math.PI / 2), PMc('piso_arena.jpg', [16, 16], 0xc0a888, em('piso_arena.jpg', [16, 16], 0.14)), AC.x, 0.02, AC.z); chao.receiveShadow = true;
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
    { const a = vaoA(RT, 7.3), mur = PMc('parede_templo.jpg', [44, 2], 0xa8a0b0, em('parede_templo.jpg', [44, 2], 0.2));   /* com o vão do portão: antes o muro de fora tampava a ponte e o herói passava por dentro dele (Rone 07/12) */
      add(new THREE.CylinderGeometry(RT, RT, HT + 0.1, 96, 1, true, Math.PI / 2 + a, Math.PI * 2 - 2 * a), mur, AC.x, HT / 2, AC.z);
      /* paredes dos dois lados do corredor, do muro de dentro ao de fora (tampam o vão embaixo da arquibancada) */
      const cx0 = AC.x + R + 0.3, cx1 = AC.x + RT + 0.3;
      for (const sz of [-1, 1]) add(new THREE.BoxGeometry(cx1 - cx0, HT + 0.1, 0.6), PMc('parede_templo.jpg', [6, 1], 0xa8a0b0, em('parede_templo.jpg', [6, 1], 0.2)), (cx0 + cx1) / 2, HT / 2, sz * 7.6); }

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
      const sg = new THREE.Group(); estatuas[lado] = sg; sg.position.set(P0.x, 3.6, P0.z); sg.scale.setScalar(1.7);   /* ~25 m de altura */ sg.rotation.y = lado === 'escuridao' ? 0 : Math.PI; G.add(sg);
      estatua(sg, lado);
      /* feixe de luz do céu sobre a estátua */
      if (typeof Valdora !== 'undefined' && Valdora.FEIXE) { const fx = add(new THREE.CylinderGeometry(4, 9, 110, 16, 1, true), new THREE.MeshBasicMaterial({ map: Valdora.FEIXE, color: lado === 'luz' ? OURO : ROXO, transparent: true, opacity: 0.3, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, fog: false }), P0.x, 95, P0.z); feixes.push(fx); }   /* começa acima da cabeça: o feixe aditivo por cima deixava o Thornox branco */
      const luz = new THREE.PointLight(lado === 'luz' ? 0xffe0a0 : 0xb070ff, lado === 'luz' ? 1.3 : 2.4, 110, 1.4); luz.position.set(P0.x, 30, P0.z + (lado === 'luz' ? -18 : 18)); G.add(luz);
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
    add(new THREE.BoxGeometry(comp, 1.4, PONTE.w * 2 + 1.2), PMc('piso_templo.jpg', [comp / 6, 2], 0xc8c0c4, em('piso_templo.jpg', [comp / 6, 2], 0.25)), mx, -0.65, 0);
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
      if (luz) col.setHSL(0.6, 0.8, Math.min(0.42, hsl.l + 0.16)); else col.setHSL(0.76, 0.25, Math.min(0.5, hsl.l + 0.08));
      if (c === 0xf0eae0) col.setHex(0xf6f2ea);   /* dentes e garras continuam claros */
      return new THREE.MeshLambertMaterial({ color: col });
    });
    g.traverse(o => { if (o.material && o.material.emissive) o.material.emissive.setHex(luz ? 0x1a2a48 : 0x1a0a24); });
    if (r.eyeM) r.eyeM.color.setHex(luz ? 0x0a0a14 : 0xff1020);
    if (r.luz) { r.luz.color.setHex(luz ? 0x80c0ff : 0xff3040); r.luz.intensity = 1.6; }
    g.userData.r = r;
  }


  // ---------------------------------------------------------------- ⚔️ a batalha (a cada duas semanas, domingo 20h-22h)
  // As estátuas ganham vida. A Luz bate no Kravenox, a Escuridão bate no Thornox; ninguém bate no próprio
  // protetor e os jogadores dos dois lados podem lutar entre si (pvp.js). O protetor que cair primeiro perde.
  // A vida é dividida entre todos: cada um publica o dano que deu (Net, "fd") e a vida é o total menos a soma.
  // Quem tem mais pontos no ciclo entra com o protetor mais forte. Para testar a qualquer hora: #faccoes no link.
  const TIPO = { escuridao: 'protKvx', luz: 'protThx' }, HP_BASE = 6000000, MIN_DANO = 20000;
  if (typeof MOBDEF !== 'undefined') {
    MOBDEF.protKvx = { name: 'Kravenox · Escuridão', lv: 95, hp: HP_BASE, atk: 1400, def: 70, perfura: 0.5, xp: 300000, zeny: [0, 0], speed: 3.2, aggro: 30, rad: 5, respawn: 1e9, boss: true, world: true, drops: [], facLado: 'escuridao' };
    MOBDEF.protThx = { ...MOBDEF.protKvx, name: 'Thornox · Luz', facLado: 'luz' };
  }
  const forcado = () => /faccoes/i.test(location.hash);
  const bosses = {}; let checkT = 0, fimFeito = null, barra = null;
  function janela() {
    if (forcado()) return { c: 'teste', ativa: fimFeito !== 'teste' };
    const pl = typeof Faccoes !== 'undefined' && Faccoes.placar; if (!pl) return { ativa: false };
    const t = Date.now() + pl.dif;
    return { c: pl.ciclo, ativa: t >= pl.batalha && t < pl.fimBatalha && !pl.resultado, pl };
  }
  function batalhaEm(x, z) {
    if (!janela().ativa) return false;
    const [fx, fz] = paraQuadro(x - C.LIM.x, z - C.LIM.z);
    return Math.hypot(fx - AC.x, fz - AC.z) < R + 2;
  }
  /* quem fez mais pontos entra com o protetor mais forte (de 70% a 130% da vida) */
  function fator(lado) { const pl = typeof Faccoes !== 'undefined' && Faccoes.placar, p = pl && pl.pontos; if (!p || !(p.luz + p.escuridao)) return 1; return 0.7 + 0.6 * p[lado] / (p.luz + p.escuridao); }
  function modelo(type, r, mt) {
    const luz = type === 'protThx';
    const out = kravenoxModel(r, luz ? (c => { const col = new THREE.Color(c), h = {}; col.getHSL(h); if (c !== 0xf0eae0) col.setHSL(0.6, 0.8, Math.min(0.42, h.l + 0.16)); return mt(col.getHex()); }) : mt);
    if (luz) { if (r.eyeM) r.eyeM.color.setHex(0x0a0a14); if (r.luz) r.luz.color.setHex(0x80c8ff); r.g.traverse(o => { if (o.material && o.material.emissive && o.material.userData && o.material.userData.em) o.material.emissive.setHex(0x14284a); }); }
    return out;
  }
  function meuDano(c, lado) { return P.facDmg && P.facDmg.c === c ? P.facDmg[lado] || 0 : 0; }
  function addDmg(m, d) { const c = m.facC; if (!P.facDmg || P.facDmg.c !== c) P.facDmg = { c, luz: 0, escuridao: 0 }; P.facDmg[m.d.facLado] += d; }
  function acordar(c) {
    const meu = typeof Faccoes !== 'undefined' ? Faccoes.lado() : null;
    for (const lado of ['escuridao', 'luz']) {
      const P0 = lado === 'escuridao' ? NORTE : SUL, dz = lado === 'escuridao' ? 16 : -16;
      MOBDEF[TIPO[lado]].aggro = lado === meu ? 0 : 30;                 /* o próprio protetor não ataca você */
      const [wx, wz] = doQuadro(P0.x, P0.z + dz);
      const m = spawnMob(TIPO[lado], null, { x: C.LIM.x + wx, z: C.LIM.z + wz });
      m.maxHp = Math.round(HP_BASE * fator(lado)); m.hp = m.maxHp; m.noRespawn = true; m.facC = c; m.face = lado === 'escuridao' ? 0 : Math.PI;
      bosses[lado] = m; if (estatuas[lado]) estatuas[lado].visible = false;
    }
    banner('⚔️ A BATALHA DAS FACÇÕES COMEÇOU ⚔️'); Audio8.sfx('boom');
    log(`⚔️ <b>As estátuas ganharam vida!</b> ${meu === 'luz' ? 'Você é da <b>Luz</b>: derrube o <b>Kravenox</b>' : meu === 'escuridao' ? 'Você é da <b>Escuridão</b>: derrube o <b>Thornox</b>' : 'Escolha um lado'} e proteja o seu. O protetor que cair primeiro perde. Os jogadores do outro lado também podem ser atacados aqui.`, 'gold');
  }
  function dormir() {
    for (const lado of ['escuridao', 'luz']) { const m = bosses[lado]; if (m && !m.dead) { m.dead = true; mobs = mobs.filter(o => o !== m); scene.remove(m.model.g); m.lab.remove(); } bosses[lado] = null; if (estatuas[lado]) estatuas[lado].visible = true; }
  }
  function anunciar(venc) {
    const N = { luz: 'LUZ', escuridao: 'ESCURIDÃO' };
    banner(`🏆 VITÓRIA DA ${N[venc]} 🏆`); Audio8.sfx('level');
    const meu = typeof Faccoes !== 'undefined' ? Faccoes.lado() : null;
    log(`🏆 <b>A ${venc === 'luz' ? 'Luz' : 'Escuridão'} venceu a Batalha das Facções!</b> ${meu === venc ? 'O seu lado ganha as vantagens pelas próximas duas semanas.' : 'Na próxima, o seu lado vem mais forte.'}`, 'gold');
  }
  /* um protetor caiu: o outro lado venceu (vale para todos pelo servidor) */
  function caiu(lado, c) {
    if (fimFeito === c) return; fimFeito = c;
    anunciar(lado === 'luz' ? 'escuridao' : 'luz');
    setTimeout(dormir, 8000);
    if (c !== 'teste' && typeof Nuvem !== 'undefined' && Nuvem.logado) Nuvem.api('POST', '/conta/faccao', { vaga: typeof Contas !== 'undefined' ? Contas.slot || 0 : 0, nome: P.name, lado, acao: 'caiu' }).then(() => Faccoes.buscar(true)).catch(() => { });
  }
  function onKill(m) {
    const lado = m.d.facLado, c = m.facC; bosses[lado] = null;
    const meu = meuDano(c, lado);
    caiu(lado, c);
    if (meu < MIN_DANO && !forcado()) { log(`Você não lutou o bastante contra o ${lado === 'luz' ? 'Thornox' : 'Kravenox'} para ganhar o prêmio (é preciso ${MIN_DANO.toLocaleString('pt-BR')} de dano).`, 'sys'); return; }
    /* quem bateu leva os itens do protetor */
    const MIT = ['arma_soberano', 'coroa_soberano', 'manto_soberano', 'olho_kravenox'].filter(id => typeof ITEMS !== 'undefined' && ITEMS[id]);
    if (MIT.length) { const id = MIT[Math.floor(Math.random() * MIT.length)]; P.inv[id] = (P.inv[id] || 0) + 1; log(`🔴 <b style="color:#ff4a4a">MÍTICO!</b> Você recebeu <b>${ITEMS[id].ic || ''} ${ITEMS[id].name}</b>!`, 'gold'); }
    P.inv.lagrima_soberano = (P.inv.lagrima_soberano || 0) + 2; P.inv.essencia = (P.inv.essencia || 0) + 10; P.inv.red = (P.inv.red || 0) + 40; P.inv.blue = (P.inv.blue || 0) + 30; P.zeny += 80000;
    log('💰 Tesouro do protetor: <b>80.000 cr</b>, 2 Lágrimas do Soberano, 10 Essências, 40 poções vermelhas e 30 azuis.', 'gold');
    if (typeof buildHotbar === 'function') buildHotbar(); if (typeof save === 'function') save();
  }
  function painel() {
    if (!barra) { barra = document.createElement('div'); barra.id = 'facbar'; barra.className = 'hidden'; barra.innerHTML = ['escuridao', 'luz'].map(l => `<div class="fb-l ${l}"><span>${l === 'luz' ? 'THORNOX · LUZ' : 'KRAVENOX · ESCURIDÃO'}</span><i><b></b></i><em></em></div>`).join(''); $('hud').appendChild(barra); }
    const algum = bosses.escuridao || bosses.luz, [pfx, pfz] = paraQuadro(P.x - C.LIM.x, P.z - C.LIM.z), perto = algum && Math.hypot(pfx - AC.x, pfz - AC.z) < R + 30;
    barra.classList.toggle('hidden', !perto); if (!perto) return;
    ['escuridao', 'luz'].forEach((l, i) => { const m = bosses[l], el = barra.children[i], k = m ? Math.max(0, m.hp) / m.maxHp : 0;
      el.querySelector('b').style.width = (k * 100).toFixed(1) + '%'; el.querySelector('em').textContent = m ? Math.ceil(Math.max(0, m.hp)).toLocaleString('pt-BR') : 'caiu'; });
  }
  function batalha(dt) {
    if ((checkT -= dt) <= 0) {
      checkT = 1; const j = janela();
      if (typeof Faccoes !== 'undefined' && j.pl) { const t = Date.now() + j.pl.dif; if (t >= j.pl.batalha - 120e3 && t < j.pl.fimBatalha + 60e3) Faccoes.buscar(); }
      if (j.ativa && !bosses.escuridao && !bosses.luz && fimFeito !== j.c && typeof spawnMob === 'function') acordar(j.c);
      if (!j.ativa && (bosses.escuridao || bosses.luz)) { if (j.pl && j.pl.resultado && fimFeito !== j.c) { fimFeito = j.c; anunciar(j.pl.resultado); } dormir(); }
    }
    for (const lado of ['escuridao', 'luz']) {
      const m = bosses[lado]; if (!m) continue; if (m.dead) { bosses[lado] = null; continue; }
      const outros = typeof Net !== 'undefined' && Net.facOthers ? Net.facOthers(m.facC, lado) : 0;
      m.hp = Math.min(m.hp, m.maxHp - meuDano(m.facC, lado) - outros);
      if (m.hp <= 0) { m.hp = 0; if (meuDano(m.facC, lado) >= MIN_DANO || forcado()) killMob(m); else { killMob(m, { semPremio: true }); bosses[lado] = null; caiu(lado, m.facC); } }
    }
    painel();
  }
  let avisado = false;
  function update(dt, wx, wz) {
    const [lx, lz] = paraQuadro(wx, wz);
    if (!G) return;
    const t = performance.now() / 1000;
    for (const f of fogos) f.material.opacity = 0.75 + Math.sin(t * 11 + f.position.x * 0.7 + f.position.z) * 0.22;
    for (const o of cristais) { o.position.y += Math.sin(t * 0.7 + o.userData.f) * dt * 0.6; o.rotation.y += dt * 0.4; }
    for (const fx of feixes) fx.material.opacity = 0.24 + Math.sin(t * 1.6) * 0.08;
    G.userData.anel.material.opacity = 0.45 + Math.sin(t * 2) * 0.2;
    batalha(dt);
    const naArena = Math.hypot(lx - AC.x, lz - AC.z) < R;
    if (naArena && !avisado) { avisado = true; log('⚔️ <b>Arena das Facções</b>: a cada duas semanas, no domingo às 20h, a <b>Luz</b> e a <b>Escuridão</b> se enfrentam aqui. O lado com mais pontos chega com o protetor mais forte.', 'gold'); }
  }
  function bloq(wx, wz, r) {
    const [lx, lz] = paraQuadro(wx, wz);
    for (const P0 of [NORTE, SUL]) if (Math.hypot(lx - P0.x, lz - P0.z) < 10.5 + r) return true;   /* pedestais das estátuas */
    return false;
  }
  /* a câmera não entra no muro nem na arquibancada (Rone 07/12: a câmera ficava dentro da parede no portão) */
  function cam(wx, wz, y) {
    const [lx, lz] = paraQuadro(wx, wz), d = Math.hypot(lx - AC.x, lz - AC.z), RT = R + 0.6 + TIER * TIER_D;
    if (d < R - 0.3 || d > RT + 3 || y > MURO + TIER * TIER_H + 4) return false;
    return !(lx > AC.x && Math.abs(lz - AC.z) < 3.2);                /* o corredor do portão fica livre */
  }
  C.EXTRAS.push({ montar, update, bloq, cam });
  return { AC, R, NORTE, SUL, modelo, addDmg, onKill, batalhaEm, doQuadro };
})();
