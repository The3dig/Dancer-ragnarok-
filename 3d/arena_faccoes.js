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

  // ---------------------------------------------------------------- 24/12: tudo refeito no ateliê (arena_pecas.js): coliseu de gomos, plateia
  // de almas, portal com duas torres, ponte de pedra e, nos pedestais, Kravenox e Thornox na décima forma. Eram uns 480 desenhos; são uns 30.
  // A arena só é montada quando alguém anda para o sul da ilha, em etapas, uma por quadro.
  function placa(txt, sub, W2 = 2048, H2 = 512) {
    const c = document.createElement('canvas'), q = TOUCH ? 0.5 : 1; c.width = W2 * q; c.height = H2 * q; const g = c.getContext('2d'); g.scale(q, q); const f = g.createLinearGradient(0, 0, W2, 0); f.addColorStop(0, '#2a1248'); f.addColorStop(0.42, '#150c1c'); f.addColorStop(0.58, '#1c1208'); f.addColorStop(1, '#6a4412'); g.fillStyle = f; g.fillRect(0, 0, W2, H2);
    for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(${i % 2 ? '255,220,180' : '0,0,0'},${0.03 + (i % 5) * 0.012})`; g.beginPath(); g.ellipse((i * 397) % W2, (i * 211) % H2, 60 + (i * 37) % 120, 8 + (i * 13) % 22, i, 0, 7); g.fill(); } const o = g.createLinearGradient(0, 0, 0, H2); [[0, '#fff0b8'], [0.3, '#d9a441'], [0.55, '#8a5a1c'], [0.8, '#e8bc5a'], [1, '#7a4c14']].forEach(([k, v]) => o.addColorStop(k, v)); g.strokeStyle = o; g.lineWidth = 16; g.strokeRect(20, 20, W2 - 40, H2 - 40);
    /* a lua de um lado e o sol do outro */ g.fillStyle = '#c8a0ff'; g.beginPath(); g.arc(210, H2 / 2, 110, 0.6, 5.68); g.arc(262, H2 / 2, 92, 5.4, 0.88, true); g.fill(); g.fillStyle = '#ffd468'; g.beginPath(); g.arc(W2 - 210, H2 / 2, 66, 0, 7); g.fill(); for (let k = 0; k < 12; k++) { g.save(); g.translate(W2 - 210, H2 / 2); g.rotate(k / 12 * Math.PI * 2); g.beginPath(); g.moveTo(-14, 80); g.lineTo(0, k % 2 ? 112 : 132); g.lineTo(14, 80); g.fill(); g.restore(); }
    g.textAlign = 'center'; g.textBaseline = 'middle'; let fs = 190; do { g.font = `900 ${fs}px Cinzel, Georgia, serif`; fs -= 6; } while (g.measureText(txt).width > W2 - 760 && fs > 60); g.shadowColor = 'rgba(0,0,0,.9)'; g.shadowBlur = 16; g.shadowOffsetY = 6; const l = g.createLinearGradient(0, H2 * 0.2, 0, H2 * 0.62); l.addColorStop(0, '#fffaf0'); l.addColorStop(1, '#f0c868'); g.fillStyle = l; g.fillText(txt, W2 / 2, H2 * 0.42); g.font = '700 74px Georgia, serif'; g.fillStyle = '#eadcc2'; g.fillText(sub, W2 / 2, H2 * 0.74);
    const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 8; return t;
  }
  let G = null, A = null, obra = null, plate = null, feixes = [], voa = null, anelM = null, pai0 = null; const estatuas = {};
  const NG = 20, PORTA = Math.PI / 2, da = Math.PI * 2 / NG;
  function montar(pai) {
    pai0 = pai; G = new THREE.Group(); G.rotation.y = TH; pai.add(G); const A3 = Arena3D, H = A3.mats('escuridao'), D = A3.mats('luz');
    /* o que se vê da ilha: a ponte e o pórtico da entrada */
    const comp = PONTE.x0 - PONTE.x1 + 6, pt = A3.malha(o => A3.ponte(o, comp, PONTE.w, H, D), 2.0); pt.position.set((PONTE.x0 + PONTE.x1) / 2, 0, 0); G.add(pt);
    const px = A3.malha(o => { for (const s of [-1, 1]) { const { S: [B, P, C, E], V, LZ } = s < 0 ? H : D; o.em(0, 0, s * (PONTE.w + 1.6), 0, 1, () => { const cx = Pintura3D.GEO.box; o.p(cx, E, 0, .5, 0, 3.4, 1.0, 3.4); o.p(cx, C, 0, 1.1, 0, 2.9, .4, 2.9); o.p(cx, B, 0, 5.2, 0, 2.1, 8.2, 2.1); o.p(cx, C, 0, 9.5, 0, 2.8, .6, 2.8); o.p(new THREE.OctahedronGeometry(1, 0), V, 0, 11.4, 0, .9, 1.7, .9); for (const x of [-1, 1]) { o.p(A3.arcoCego(.55, 3.4), Pintura3D.M(0x120a18), x * 1.06, 3.4, 0, 1, 1, 1, 0, x * Math.PI / 2); o.p(A3.arcoCego(.32, 2.6), LZ, x * 1.10, 3.7, 0, 1, 1, 1, 0, x * Math.PI / 2); } }); o.p(Pintura3D.GEO.box, C, 0, 8.6, s * PONTE.w / 2 + s * .4, 1.2, .8, PONTE.w + .8); for (const q of [.22, .7]) Limiar3D.corrente(o, [0, 8.2, s * PONTE.w * q], [0, 7.3, s * PONTE.w * q], 0, 4, Casas3D.mat.FERRO, .11); } }, 2.0); px.position.set(PONTE.x0 - 1, 0, 0); G.add(px);
    const pl = new THREE.MeshBasicMaterial({ map: placa('ARENA DAS FACÇÕES', 'siga a ponte'), toneMapped: false, fog: false }); for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(9.6, 2.4), pl); p.position.set(PONTE.x0 - 1 + s * .08, 6.1, 0); p.rotation.y = s * Math.PI / 2; G.add(p); }
    A = new THREE.Group(); A.position.set(AC.x, 0, AC.z); G.add(A);
  }
  function* levanta() {
    const A3 = Arena3D, H = A3.mats('escuridao'), D = A3.mats('luz'), base = { R, MURO, TD: TIER_D, TH: TIER_H, NT: TIER, N: NG, porta: PORTA, gal: 5.6, vao: 7.6, fora: true, meio: true, aberta: true }, FZ = [], add = m => { A.add(m); return m; };
    const il = add(A3.malha(o => A3.ilha(o, R + TIER * TIER_D + 6), 3)); il.position.y = -.1; add(A3.piso({ R, dentro: 25.2, metade: true })).position.y = .02; yield;
    const embM = new THREE.MeshLambertMaterial({ transparent: true, opacity: 0, depthWrite: false }); new THREE.TextureLoader().load((window.GAME_BASE || '') + 'arte/emblema_faccoes.webp', t => { t.encoding = THREE.sRGBEncoding; t.anisotropy = 8; embM.map = embM.emissiveMap = t; embM.emissive.setHex(0x8a8090); embM.opacity = 1; embM.needsUpdate = true; }); add(new THREE.Mesh(new THREE.CircleGeometry(24.4, 64).rotateX(-Math.PI / 2), embM)).position.y = .06;   /* emblema pintado do Rone */
    anelM = add(new THREE.Mesh(new THREE.RingGeometry(24.4, 25.3, 96).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffe0a0, transparent: true, opacity: .6, toneMapped: false, depthWrite: false }))); anelM.position.y = .08;
    const r1 = add(A3.malha(o => A3.coliseu(o, { ...base, de: 1, ate: 10, S: H.S, V: H.V, lado: 'escuridao' }))); yield; add(A3.malha(o => A3.coliseu(o, { ...base, de: 11, ate: 20, S: D.S, V: D.V, lado: 'luz' }))); yield;
    const RT = R + .6 + TIER * TIER_D, pr = add(A3.malha(o => A3.portal(o, H, D))); pr.position.set(RT + 3.4, 0, 0); pr.rotation.y = -Math.PI / 2;   /* a torre roxa do lado da Escuridão (-z) */ const tx = placa('ARENA DAS FACÇÕES', 'domingo às 20h · a cada duas semanas'), pm = new THREE.MeshBasicMaterial({ map: tx, toneMapped: false }); for (const s of [-1, 1]) { const p = add(new THREE.Mesh(new THREE.PlaneGeometry(16.8, 4.1), pm)); p.position.set(RT + 3.4 + s * 2.32, 19.45, 0); p.rotation.y = s * Math.PI / 2; } yield;
    for (const [P0, lado, L] of [[NORTE, 'escuridao', H], [SUL, 'luz', D]]) { const pd = add(A3.malha(o => A3.pedestal(o, L, lado))); pd.position.set(P0.x - AC.x, 0, P0.z - AC.z); pd.rotation.y = lado === 'luz' ? Math.PI : 0; for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2 + Math.PI / 4; FZ.push([P0.x - AC.x + Math.sin(a) * 8.6, 6.2, P0.z - AC.z + Math.cos(a) * 8.6, 2.2, 3.0, lado === 'luz' ? 0xffb040 : 0x9a4cff]); } yield;
      const sg = new THREE.Group(); sg.position.set(P0.x - AC.x, 3.6, P0.z - AC.z); sg.rotation.y = lado === 'escuridao' ? 0 : Math.PI; estatuas[lado] = sg; A.add(sg); const at = Formas.ator(lado === 'luz' ? 'thornox' : 'kravenox', 10, true); at.root.scale.setScalar(23 / at.h); at.luz0 = at.spr; sg.add(at.root); sg.userData.at = at; if (bosses[lado]) sg.visible = false;
      if (Valdora.FEIXE) { const fx = add(A3.feixe(7, 12, 110, lado === 'luz' ? OURO : ROXO, .26)); fx.position.set(P0.x - AC.x, 58, P0.z - AC.z); feixes.push(fx); }
      const luz = new LuzP(lado === 'luz' ? 0xffe0a0 : 0xb070ff, lado === 'luz' ? 1.3 : 2.2, 110, 1.4); luz.position.set(P0.x - AC.x, 26, P0.z - AC.z + (lado === 'luz' ? -20 : 20)); A.add(luz); yield; }
    /* panos pintados do Rone no muro, fogos das divisas e a plateia */ const pinta = arq => { const m = new THREE.MeshLambertMaterial({ transparent: true, alphaTest: .3, side: THREE.DoubleSide, opacity: 0 }); new THREE.TextureLoader().load((window.GAME_BASE || '') + 'arte/' + arq, t => { t.encoding = THREE.sRGBEncoding; t.anisotropy = 4; m.map = m.emissiveMap = t; m.emissive.setHex(0x706470); m.opacity = 1; m.needsUpdate = true; }); return m; }, pn = [[], []];
    for (let k = 1; k <= NG; k++) for (const e of [-1, 1]) { if (k === 1 && e < 0 || k === NG && e > 0) continue; /* o portão */ const a = PORTA + (k - .5) * da + e * da * .24; pn[Math.cos(a) < 0 ? 0 : 1].push([a, R + .22, .55, 2.35, 4.7]); } add(A3.panos(pn[0], pinta('estandarte_escuridao.webp'))); add(A3.panos(pn[1], pinta('estandarte_luz.webp')));
    for (let k = 2; k <= NG + 1; k++) { const l = k === 11 ? -.02 : k === NG + 1 ? .02 - da * 10 : 0, a = PORTA + (k - 1) * da + l, z = Math.cos(a), x = Math.sin(a); /* na linha do fundo, uma tocha de cada cor */ FZ.push([x * (R + .8), MURO + 1.75, z * (R + .8), 1.9, 2.8, z < 0 ? 0x9a4cff : 0xffb040]); }
    for (const s of [-1, 1]) for (let i = 0; i < 2; i++) FZ.push([R + 8 + i * 11, 5.0, s * 6.7, 1.2, 1.8, s < 0 ? 0x9a4cff : 0xffb040]); const F = Cata3D.fogos(FZ.length * 2); F.poe([...FZ.map(f => [...f, 0]), ...FZ.map(f => [f[0], f[1] + .2, f[2], f[3] * 2.6, f[3] * 2.6, f[5] === 0xffb040 ? 0x7a4408 : 0x4a1ca0, 3])]); F.m.frustumCulled = false; A.add(F.m); yield;
    plate = A3.plateia({ R, MURO, TD: TIER_D, TH: TIER_H, NT: TIER, N: NG, porta: PORTA, passo: 2.0, cheio: .74, tam: 1.75, meio: true, vao: 7.6, max: TOUCH ? 460 : 1000, cores: (x, z) => z < 0 ? [0xb47aff, 0x8a4cff, 0xd8a8ff, 0x6a7aff] : [0xffd068, 0xffb040, 0xfff0b8, 0xff9a50] }); A.add(plate.m); yield;
    /* cristais e pedras em volta, um desenho */ voa = A3.malha(o => { for (let k = 0; k < 34; k++) { const a = k / 34 * Math.PI * 2, rr = RT + 16 + (k % 4) * 9, L = Math.cos(a) < 0 ? H : D; o.p(k % 3 ? new THREE.OctahedronGeometry(1, 0) : Pintura3D.rocha(k, 1, .22), k % 3 ? L.V : L.S[3], Math.sin(a) * rr, 5 + (k * 7 % 5) * 8, Math.cos(a) * rr, 1.2 + k % 3 * .7, 2.2 + k % 3 * 1.1, 1.2 + k % 3 * .7, k, k, k); } }); A.add(voa);
  }

  // ---------------------------------------------------------------- ⚔️ a batalha (a cada duas semanas, domingo 20h-22h)
  // As estátuas ganham vida. A Luz bate no Kravenox, a Escuridão bate no Thornox; ninguém bate no próprio
  // protetor e os jogadores dos dois lados podem lutar entre si (pvp.js). O protetor que cair primeiro perde.
  // 01/01/2027, refeita: a vida era fixa (6 milhões) e um golpe de um herói comum do nível 300 já passava disso. Agora ela é contada em SEGUNDOS DE
  // LUTA (forca.js): TEMPO segundos de um herói comum sozinho, do nível que for; mais gente derruba mais depressa, mas não na mesma conta (GENTE).
  // A conta é a do Forca.coletivo (fica em P.facDmg e vai para a presença em "fd"). Três prêmios pelo caminho e um no fim, para os dois lados. Cair não custa nada.
  // Quem tem mais pontos no ciclo entra com o protetor mais forte. Para testar a qualquer hora: #faccoes no link.
  const TIPO = { escuridao: 'protKvx', luz: 'protThx' }, LADOS = ['escuridao', 'luz'], TEMPO = 300, GENTE = .35, DEGRAU = [45, 120, 240], MINIMO = 20, NOCAUTE = 12, IMG = 'selo_dg_facc', NOME = { luz: 'Luz', escuridao: 'Escuridão' }, HEROI = { luz: 'Thornox', escuridao: 'Kravenox' };
  if (typeof MOBDEF !== 'undefined') {
    MOBDEF.protKvx = { name: 'Kravenox · Escuridão', lv: 95, hp: 6000000, atk: 1400, def: 70, perfura: 0.5, xp: 0, zeny: [0, 0], speed: 3.2, aggro: 30, rad: 5, respawn: 1e9, boss: true, world: true, drops: [], facLado: 'escuridao' };
    MOBDEF.protThx = { ...MOBDEF.protKvx, name: 'Thornox · Luz', facLado: 'luz' };
  }
  const forcado = () => /faccoes/i.test(location.hash), outro = l => l === 'luz' ? 'escuridao' : 'luz', meuLado = () => typeof Faccoes !== 'undefined' ? Faccoes.lado() : null;
  const bosses = {}; let checkT = 0, redeT = 0, fimFeito = null, barra = null, aliados = 1, rivais = 0, voltaAuto = false, autoT = 0, autoOn = false;
  function janela() {
    if (forcado()) return { c: 'teste', ativa: fimFeito !== 'teste' };
    const pl = typeof Faccoes !== 'undefined' && Faccoes.placar; if (!pl) return { ativa: false };
    const t = Date.now() + pl.dif;
    return { c: pl.ciclo, ativa: t >= pl.batalha && t < pl.fimBatalha && !pl.resultado, pl };
  }
  const naArena = (x, z, folga = 2) => { const [fx, fz] = paraQuadro(x - C.LIM.x, z - C.LIM.z); return Math.hypot(fx - AC.x, fz - AC.z) < R + folga; };
  const batalhaEm = (x, z) => janela().ativa && naArena(x, z);
  /* quem fez mais pontos entra com o protetor mais forte (de 70% a 130% da vida) */
  function fator(lado) { const pl = typeof Faccoes !== 'undefined' && Faccoes.placar, p = pl && pl.pontos; if (!p || !(p.luz + p.escuridao)) return 1; return 0.7 + 0.6 * p[lado] / (p.luz + p.escuridao); }
  const vida = lado => TEMPO * fator(lado), luta = Forca.coletivo({ campo: 'facDmg', rede: 'fd', cheia: vida, gente: GENTE, med: { max: 1.6 }, quais: LADOS }), falta = luta.falta;
  function modelo(type, r) {   /* 24/12: o protetor é o herói de verdade, na décima forma, com 15 m */
    const at = Formas.ator(type === 'protThx' ? 'thornox' : 'kravenox', 10, true); at.root.scale.setScalar(15 / at.h); r.g.add(at.root); r.h = 15; r.mats = []; r.body = at.root; r.m3 = true; r.g.addEventListener('removed', () => at.dispose());
    let ult = null; r.anim = (m, t) => { const dt = ult === null ? 0 : Math.min(.1, t - ult); ult = t; at.update(dt * .8, { moving: m.moving, vel: 5, atk: m.swing || 0, flash: m.flash > 0, dead: m.dead, fury: m.hp < m.maxHp * .35, face: m.face }); };
    return r;
  }
  const addDmg = (m, d) => luta.bate(m, d);   /* chamado a cada golpe (game3d.js) */
  function conta() {   /* quem está na arena agora */
    const eu = meuLado(); aliados = 1; rivais = 0; for (const r of typeof Net !== 'undefined' && Net.peers ? Net.peers() : []) if (typeof r.x === 'number' && r.s.st !== 'd' && r.s.look && naArena(r.x, r.z)) { if (Faccoes.lado(r.s.look.cls) === eu) aliados++; else rivais++; }
  }
  /* no nível de quem joga (e de novo se a pessoa sobe de nível no meio). O próprio protetor não ataca você */
  function veste(m, lado) { const eu = meuLado(), L = Math.max(3, P.lv); Forca.veste(m, L, { nome: MOBDEF[TIPO[lado]].name, seg: vida(lado), fere: .03, xp: 0, cr: 0 }); Object.assign(m.d, { boss: true, world: true, perfura: .5, zeny: [0, 0], aggro: lado === eu ? 0 : 30, speed: 3.2 }); m.vestL = L; m.evento = lado !== eu; const sp = m.lab.querySelector('span'); if (sp) sp.textContent = m.d.name; }
  function acordar(c) {
    luta.abre(c); redeT = 0; const eu = meuLado();
    for (const lado of LADOS) {
      const P0 = lado === 'escuridao' ? NORTE : SUL, dz = lado === 'escuridao' ? 16 : -16, [wx, wz] = doQuadro(P0.x, P0.z + dz);
      const m = spawnMob(TIPO[lado], null, { x: C.LIM.x + wx, z: C.LIM.z + wz });
      veste(m, lado); m.facC = c; m.face = lado === 'escuridao' ? 0 : Math.PI; m.gT = 7; m.gK = 0;
      bosses[lado] = m; if (estatuas[lado]) estatuas[lado].visible = false;
    }
    banner('A BATALHA DAS FACÇÕES'); Audio8.sfx('boom'); if (typeof Som !== 'undefined') Som.toca('trombeta', { vol: 1, tom: .8 });
    log(`⚔️ <b>As estátuas ganharam vida!</b> ${eu ? `Você é da <b>${NOME[eu]}</b>: derrube o <b>${HEROI[outro(eu)]}</b>` : 'Escolha um lado'} e proteja o seu. O protetor que cair primeiro perde, e quem é do outro lado também pode ser atacado aqui. Vale <b>o tempo de luta</b>, não o seu nível. Cair não custa nada.`, 'gold');
  }
  function dormir() {
    for (const lado of LADOS) { const m = bosses[lado]; if (m && !m.dead) { m.dead = true; mobs = mobs.filter(o => o !== m); scene.remove(m.model.g); m.lab.remove(); } bosses[lado] = null; if (estatuas[lado]) estatuas[lado].visible = true; }
  }

  // ---------------- os prêmios, no nível de cada um
  const doCaminho = (L, k) => { const c = L >= 100, d = L >= 200, [r, b] = Premios.pot(L); return { cr: Math.max(1500, 900 * L * (k + 1)), xp: Premios.xp(L, 2 + k), ...[{ frag_carta: c ? 5 : 3, [r]: 3 }, { frag_cisma: c ? 6 : 3, nucleo_abismo: d ? 2 : 1, [b]: 3 }, { selo_forja: 1, ...(c ? { frag_fenda: d ? 4 : 2 } : { tempera: 4 }), [r]: 4 }][k] }; };
  const doFim = (L, v) => { const c = L >= 100, d = L >= 200, [r, b] = Premios.pot(L); return v ? { cr: 6000 * L, xp: Premios.xp(L, 12), lagrima_soberano: 2, brasa_ancestral: d ? 6 : c ? 4 : 2, frag_carta: c ? 20 : 12, frag_cisma: c ? 15 : 8, nucleo_abismo: d ? 6 : 3, ...(c ? { frag_fenda: d ? 8 : 5, fragmento_dourado: 2 } : {}), selo_forja: 2, essencia: 10, [r]: 8, [b]: 8 } : { cr: 3000 * L, xp: Premios.xp(L, 6), brasa_ancestral: d ? 3 : c ? 2 : 1, frag_carta: c ? 10 : 6, frag_cisma: c ? 8 : 4, nucleo_abismo: d ? 3 : 1, ...(c ? { frag_fenda: d ? 4 : 2 } : {}), essencia: 5, [r]: 5, [b]: 5 }; };
  function caminho(f) {
    while (f.prem < DEGRAU.length && f.s >= DEGRAU[f.prem]) { const o = doCaminho(P.lv, f.prem++); log(`<b>Prêmio ${f.prem} de ${DEGRAU.length}</b> da Batalha das Facções: ${Premios.da(o)}.`, 'gold'); Premios.aviso({ img: IMG, tag: `PRÊMIO ${f.prem} DE ${DEGRAU.length}`, titulo: 'Batalha das Facções', seg: 5 }, o); }
  }
  /* o prêmio do fim: uma vez por batalha, para os dois lados, por onde quer que o resultado chegue (o protetor caindo na minha frente ou o servidor avisando).
     Antes só ganhava quem visse a queda, e quem lutou podia ficar sem nada */
  function paga(c, venc) {
    const f = P.facDmg, eu = meuLado(); if (!f || f.c !== c || f.v !== 2 || f.pago || !eu || !venc) return; if (f.s < MINIMO) { if (f.s > 0) { f.pago = 1; log(`A batalha acabou. Para o prêmio do fim é preciso lutar pelo menos ${MINIMO} segundos contra o protetor do outro lado.`, 'sys'); } return; }
    f.pago = 1; const v = venc === eu, o = doFim(P.lv, v); log(`${v ? `O protetor da ${NOME[outro(eu)]} caiu. Seu lado venceu` : 'O outro lado venceu, e você lutou até o fim'}: ${Premios.da(o)}.`, 'gold'); Premios.aviso({ img: IMG, tag: v ? `VITÓRIA DA ${NOME[eu].toUpperCase()}` : 'BATALHA DAS FACÇÕES', titulo: v ? `${HEROI[outro(eu)]} caiu!` : 'Obrigado por lutar', seg: 10 }, o);
    if (v) {   /* só quem vence: uma peça do Soberano, o anel do lado que caiu e a relíquia */
      const MIT = ['arma_soberano', 'coroa_soberano', 'manto_soberano', 'olho_kravenox'].filter(id => ITEMS[id]), id = MIT[Math.floor(Math.random() * MIT.length)]; if (id) { Premios.da({ [id]: 1 }); log(`${Premios.ico(id)} Do protetor: <b style="color:#ff6a5a">${ITEMS[id].name}</b>!`, 'gold'); }
      const an = eu === 'luz' ? 'anel_meianoite' : 'anel_meiodia'; if (typeof Arsenal !== 'undefined' && Arsenal && ITEMS[an] && (!Arsenal.tem(an) || Math.random() < .3)) { Arsenal.da(an); setTimeout(() => { banner(ITEMS[an].name.toUpperCase()); log(`${Premios.ico(an)} Você tomou o <b>${ITEMS[an].name}</b>! O par dele fica com quem luta do outro lado: junte os dois e o <b>Eclipse</b> acorda (dá para trocar com um amigo).`, 'gold'); }, 2600); }
      if (typeof Reliquias !== 'undefined') setTimeout(() => Reliquias.ganha(eu === 'luz' ? 'medalhao_meianoite' : 'medalhao_meiodia', 2), 6000);
    }
    try { buildHotbar(); save(); } catch (e) { }
  }
  function anunciar(venc) {
    banner(`VITÓRIA DA ${NOME[venc].toUpperCase()}`); Audio8.sfx('level'); const eu = meuLado();
    log(`🏆 <b>A ${NOME[venc]} venceu a Batalha das Facções!</b> ${eu === venc ? 'O seu lado ganha <b>+10% de XP e de drop</b> pelas próximas duas semanas.' : 'Na próxima, o seu lado vem mais forte.'}`, 'gold');
  }
  /* um protetor caiu: o outro lado venceu (vale para todos pelo servidor) */
  function caiu(lado, c) {
    if (fimFeito === c) return; fimFeito = c; const m = bosses[lado], venc = outro(lado); falta[lado] = 0;
    if (m && !m.dead) { m.hp = 0; killMob(m, luta.lutou() >= MINIMO && meuLado() !== lado ? {} : { semPremio: true }); } bosses[lado] = null;
    TREMOR = Math.max(TREMOR, .9); anunciar(venc); setTimeout(() => paga(c, venc), 1800); setTimeout(dormir, 8000);
    if (c !== 'teste' && typeof Nuvem !== 'undefined' && Nuvem.logado) Nuvem.api('POST', '/conta/faccao', { vaga: typeof Contas !== 'undefined' ? Contas.slot || 0 : 0, nome: P.name, lado, acao: 'caiu' }).then(() => Faccoes.buscar(true)).catch(() => { });
  }
  const onKill = () => { };   /* o prêmio sai em paga() */
  /* o resultado pode chegar com a pessoa longe daqui, ou no dia seguinte (faccoes.js chama a cada minuto) */
  function confere(pl) { const f = P.facDmg; if (!pl || !f || f.v !== 2 || f.pago) return; if (f.c === pl.ciclo && pl.resultado) paga(f.c, pl.resultado); else if (f.c === pl.ciclo - 1 && pl.anterior) paga(f.c, pl.anterior); }

  // ---------------- os golpes do protetor: círculo no chão e tempo para sair. Cada jogo faz o do protetor que ataca quem joga nele
  const FALA = { escuridao: ['Garras do Vazio!', 'O chão se parte!', 'Chuva de cristais!'], luz: ['Lança do Sol!', 'Clarão da Aurora!', 'Juízo da Luz!'] };
  function golpes(m, lado, dt) {
    const d = Math.hypot(P.x - m.x, P.z - m.z); if (m.dead || P.dead || d > 32 || (m.gT -= dt) > 0) return; const furia = m.hp < m.maxHp * .35, cor = lado === 'luz' ? OURO : ROXO, k = m.gK++ % (furia ? 3 : 2); m.gT = furia ? 6.5 : 9; m.swing = 1;
    const cai = (x, z, r, t, parte) => Chefes.aviso(x, z, r, t, () => { if (m.dead) return; if (typeof VFX !== 'undefined') VFX.wave(x, z, r, cor, .5); burst(new THREE.Vector3(x, 1, z), cor, r > 6 ? 26 : 12, 6, .7); Audio8.sfx('boom'); TREMOR = Math.max(TREMOR, r > 6 ? .5 : .25); if (!P.dead && Math.hypot(P.x - x, P.z - z) < r + .1) hurtPlayer(m, parte); }, m);
    falaMagia(m.x, 13, m.z, FALA[lado][k]); if (k === 0) cai(P.x, P.z, 4.6, 1.6, 4.4); else if (k === 1) cai(m.x, m.z, 11, 2.1, 5.4); else for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2 + m.gK, r = i ? 5.4 : 0; cai(P.x + Math.sin(a) * r, P.z + Math.cos(a) * r, 3.1, 1.5 + i * .22, 3.4); }
  }
  /* derrubar alguém do outro lado também pesa no protetor dele. A mesma pessoa só conta de novo depois de um minuto */
  const derrubei = new Map();
  function pvpKill(nome) { const j = janela(), eu = meuLado(); if (!j.ativa || !eu || time - (derrubei.get(nome) ?? -99) < 60) return; derrubei.set(nome, time); luta.abre(j.c); luta.pesa(outro(eu), NOCAUTE); log(`⚔️ Você derrubou <b>${String(nome).replace(/[<>&]/g, '')}</b>: o protetor da ${NOME[outro(eu)]} sentiu, como ${NOCAUTE} segundos de luta.`, 'gold'); }
  /* cair aqui não custa nada, para bicho ou para gente (game3d.js e pvp.js perguntam) */
  function morreu() { P.voltaFac = true; P.deadT = 6; log('Você caiu na batalha. Volta no portão da arena em 6 segundos, sem perder nada.', 'sys'); }
  function volta() { const [x, z] = doQuadro(AC.x + R - 9, rand(-4, 4)); P.protT = time + 3; return { x: C.LIM.x + x, z: C.LIM.z + z }; }

  const mmss = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  function painel() {
    if (!barra) { barra = document.createElement('div'); barra.id = 'facbar'; barra.className = 'hidden'; barra.innerHTML = `<div class="fb-b">${LADOS.map(l => `<div class="fb-l ${l}"><span>${HEROI[l]}<u>${NOME[l]}</u></span><i><b></b></i></div>`).join('<em>×</em>')}</div><p></p>`; document.body.appendChild(barra); }
    const algum = bosses.escuridao || bosses.luz, perto = algum && naArena(P.x, P.z, 30); barra.classList.toggle('hidden', !perto); if (!perto) return;
    const mn = document.getElementById('menu'), rc = mn && mn.getBoundingClientRect(); barra.style.top = Math.round(rc && rc.height ? rc.bottom + 6 : 46) + 'px';
    LADOS.forEach(l => { const el = barra.querySelector('.' + l), k = bosses[l] ? falta[l] : 0; el.querySelector('b').style.width = (k * 100).toFixed(1) + '%'; el.querySelector('u').textContent = `${NOME[l]} · ${bosses[l] ? Math.max(1, Math.ceil(k * 100)) + '%' : 'caiu'}`; });
    const f = P.facDmg || {}, p = f.prem < DEGRAU.length ? `próximo prêmio em ${mmss(Math.max(0, DEGRAU[f.prem] - f.s))} de luta` : 'você já ganhou os três do caminho', t = `${aliados} do seu lado, ${rivais} do outro · ${p}`, e = barra.lastElementChild; if (e.textContent !== t) e.textContent = t;
  }
  function batalha(dt) {
    if ((checkT -= dt) <= 0) {
      checkT = 1; const j = janela();
      if (typeof Faccoes !== 'undefined' && j.pl) { const t = Date.now() + j.pl.dif; if (t >= j.pl.batalha - 120e3 && t < j.pl.fimBatalha + 60e3) Faccoes.buscar(); }
      if (j.ativa && !bosses.escuridao && !bosses.luz && fimFeito !== j.c && typeof spawnMob === 'function') acordar(j.c);
      if (!j.ativa && (bosses.escuridao || bosses.luz)) { if (j.pl && j.pl.resultado && fimFeito !== j.c) { fimFeito = j.c; anunciar(j.pl.resultado); paga(j.c, j.pl.resultado); } dormir(); }
    }
    const eu = meuLado(), m = eu && bosses[outro(eu)]; if (bosses.escuridao || bosses.luz) {
      const c = (bosses.escuridao || bosses.luz).facC, f = luta.abre(c);
      if (m && !m.dead) { if (luta.passo(dt, outro(eu), aliados)) caminho(f); golpes(m, outro(eu), dt); }
      if ((redeT -= dt) <= 0) { redeT = .5; conta(); luta.junta(); }
      for (const lado of LADOS) { const b = bosses[lado]; if (!b) continue; if (b.dead || !mobs.includes(b)) { bosses[lado] = null; continue; } if (b.vestL !== Math.max(3, P.lv)) veste(b, lado); b.hp = Math.max(1, b.maxHp * falta[lado]); if (falta[lado] <= 0 && fimFeito !== c) { caiu(lado, c); break; } }
      /* o automático de quem caiu volta a lutar sozinho */
      if (typeof AutoCaca !== 'undefined') { if (P.dead) { if (AutoCaca.on || autoOn) voltaAuto = true; } else if (voltaAuto && !AutoCaca.on) { voltaAuto = false; autoT = time + 1.2; } else if (autoT && time > autoT) { autoT = 0; if (!AutoCaca.on && naArena(P.x, P.z)) AutoCaca.comecar(); } autoOn = AutoCaca.on; }
    }
    painel();
  }
  /* o automático luta aqui sem ter que escolher bicho (auto.js) */
  const brinca = () => { const eu = meuLado(), m = eu && bosses[outro(eu)]; return m && !m.dead && naArena(P.x, P.z, 10) ? { nome: 'Batalha das Facções', img: IMG } : null; };
  let avisado = false;
  function update(dt, wx, wz) {
    const [lx, lz] = paraQuadro(wx, wz);
    if (!G) return; const t = performance.now() / 1000, dA = Math.hypot(lx - AC.x, lz - AC.z), algum = bosses.escuridao || bosses.luz;
    if (!obra && (dA < 292 || algum || janela().ativa)) obra = levanta(); if (obra && obra.vivo !== false) { if (obra.next().done) obra.vivo = false; }   /* uma etapa por quadro */
    if (dA < 260) { if (voa) voa.position.y = Math.sin(t * .5) * 1.4; for (const fx of feixes) fx.material.opacity = 0.22 + Math.sin(t * 1.6) * 0.07; if (anelM) anelM.material.opacity = 0.45 + Math.sin(t * 2) * 0.2; if (plate) plate.anima(t, algum ? 1 : .34); for (const l of ['escuridao', 'luz']) { const g = estatuas[l]; if (g && g.visible) g.userData.at.update(dt * .45, { face: g.rotation.y }); } }
    batalha(dt);
    if (dA < R && !avisado) { avisado = true; log('⚔️ <b>Arena das Facções</b>: a cada duas semanas, no domingo às 20h, a <b>Luz</b> e a <b>Escuridão</b> se enfrentam aqui. O lado com mais pontos chega com o protetor mais forte.', 'gold'); }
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
  return { AC, R, NORTE, SUL, modelo, addDmg, onKill, batalhaEm, doQuadro, brinca, morreu, volta, pvpKill, confere, doFim, doCaminho, get _estado() { return { bosses, falta, luta, aliados, rivais, vida, janela: janela() }; } };
})();
