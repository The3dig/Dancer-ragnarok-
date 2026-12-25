// =====================================================================
//  🎭 Palco dos heróis (24/12). O Rone: "na hora que escolher o personagem tem que ter uma animação simples de como são e como
//  ficam, usando as skills, pra pessoa ver qual vão escolher, e tem que explicar ali de que lado da facção eles são" e "trocar o
//  char do login pro modelo".
//   - Uma arena partida ao meio (peças do arena_pecas.js): de um lado a Escuridão, com o Kravenox gigante; do outro a Luz, com o
//     Thornox gigante. 25/12, o Rone: "a luz e a escuridão não estão bem divididas, está maior o lado da luz". Agora a linha passa
//     exatamente no meio da tela (céu, muro e chão), com um gigante de cada lado, e o lado do herói escolhido acende.
//   - Criar: o herói mostra sozinho como começa, as evoluções e uma habilidade de cada fase. Dá para tocar numa forma ou numa
//     habilidade e ver só ela. O jeito de jogar e o lado dele ficam na ficha.
//   - Vagas: os personagens da conta aparecem de corpo inteiro, na forma em que estão.
//  Só existe enquanto a tela está aberta: ao entrar no jogo tudo sai da memória. Chamado por contas.js e pelo laço do game3d.js.
//  Criado para o jogo, não está no livro.
// =====================================================================
'use strict';
const Palco = (() => {
  const X = -1500, Z = 1200, R = 40, { sin, cos, max, min, abs, PI, exp } = Math, T2 = PI * 2, V = (x, y, z) => new THREE.Vector3(x, y, z), li = (a, b, k) => a + (b - a) * k, sv = (a, b, x) => { const t = max(0, min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  ZONAS_EXTRA.push({ i: 'palco', mina: true, zona: 'palco', x: X, z: Z, y: 0, r: R }); ZONES.palco = { name: 'Palco dos heróis', music: 't_reino' };
  /* de que lado cada um joga e como ele é (notas de 1 a 5 e a apresentação: [fase, habilidade]) */
  const HEROI = {
    kravenox: { jeito: 'Corpo a corpo', n: [5, 3, 1, 2, 3], show: [[0, 'espinhos'], [1, 'vorazes'], [3, 'garrasAbismo'], [5, 'chuvaCarmesim'], [7, 'abismoInterior'], [10, 'soberano_kravenox']] },
    seraphyne: { jeito: 'De longe', n: [1, 2, 5, 2, 4], show: [[0, 'toque'], [1, 'portal'], [3, 'espelho'], [5, 'correntesVazio'], [7, 'estilhacos'], [10, 'soberano_seraphyne']] },
    mae: { jeito: 'Corpo a corpo', n: [5, 4, 1, 4, 2], show: [[0, 'laminaAntiga'], [1, 'correntesBrancas'], [3, 'corteEntre'], [5, 'protecaoMae'], [7, 'passosTremem'], [10, 'soberano_mae']] },
    thornox: { jeito: 'De longe', n: [2, 4, 4, 5, 1], show: [[0, 'rajada'], [1, 'barreira'], [3, 'lancaCeu'], [5, 'solNascente'], [7, 'pedras'], [10, 'soberano_thornox']] },
    lyra: { jeito: 'De longe', n: [1, 2, 4, 5, 3], show: [[0, 'lembranca'], [1, 'prisao'], [3, 'aguasMem'], [5, 'memoriaColetiva'], [7, 'milMemorias'], [10, 'soberano_lyra']] },
    erya: { jeito: 'De longe', n: [1, 3, 5, 4, 3], show: [[0, 'marca'], [1, 'quintaMarca'], [3, 'possibilidades'], [5, 'portaEscolha'], [7, 'tormenta'], [10, 'soberano_erya']] },
  };
  const NOTA = ['Força', 'Defesa', 'Magia', 'Cura', 'Agilidade'];
  const lado = c => Faccoes.lado(c) || 'luz', nome = c => CLASSES[c].name.f, el = id => document.getElementById(id);

  let on = false, modo = '', G = null, obra = null, ceu = null, gig = {}, boneco = null, guarda = null, t = 0, az = -PI / 2, azA = -PI / 2, dist = 6, AR = null, F = null, FZ = [], ladoFixo = null, lk = .5, altV = 2.2, zoom = 1, zoomA = 1;
  // ---------------------------------------------------------------- a arena (em etapas, uma por quadro)
  function* levanta() {
    const A3 = Arena3D, E = A3.mats('escuridao'), D = A3.mats('luz'), base = { R, MURO: 4.6, TD: 4, TH: 2.3, NT: 3, N: 20, porta: PI / 2, gal: 5.2, fora: false, k0: .8, meio: true }, add = m => { AR.add(m); return m; }; AR = new THREE.Group(); G.add(AR); FZ = []; F = null;
    ceu = LimiarIlha.outroCeu(true); G.add(ceu); astros(.90, .335, -.285); add(A3.piso({ R, dentro: 13.4, metade: true })).position.y = 0; yield;
    const em = new THREE.MeshLambertMaterial({ transparent: true, opacity: 0, depthWrite: false }); new THREE.TextureLoader().load((window.GAME_BASE || '') + 'arte/emblema_faccoes.webp', x => { x.encoding = THREE.sRGBEncoding; x.anisotropy = 8; em.map = em.emissiveMap = x; em.emissive.setHex(0x6a6070); em.opacity = 1; em.needsUpdate = true; }); add(new THREE.Mesh(new THREE.CircleGeometry(12.8, 56).rotateX(-PI / 2), em)).position.y = .04;
    add(new THREE.Mesh(new THREE.RingGeometry(12.8, 13.3, 72).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: 0xffe0a0, transparent: true, opacity: .55, toneMapped: false, depthWrite: false }))).position.y = .05; yield;
    add(A3.malha(o => A3.coliseu(o, { ...base, de: 1, ate: 10, S: E.S, V: E.V, lado: 'escuridao' }))); yield; add(A3.malha(o => A3.coliseu(o, { ...base, de: 11, ate: 20, S: D.S, V: D.V, lado: 'luz' }))); yield;
    for (const [l, L, s] of [['escuridao', E, -1], ['luz', D, 1]]) {
      const g0 = add(new THREE.Group()), pd = A3.malha(o => A3.pedestal(o, L, l)); pd.scale.multiplyScalar(KP); g0.add(pd); yield;
      const at = Formas.ator(s > 0 ? 'thornox' : 'kravenox', 10, true, { limpo: 1 }), g = new THREE.Group(); at.root.scale.setScalar(12 / at.h); g.add(at.root); g.position.y = 3.6 * KP; g0.add(g); gig[l] = { at, g: g0, s, fx: null }; gigantes(onde, soF); yield;
      if (typeof Valdora !== 'undefined' && Valdora.FEIXE) { const fx = gig[l].fx = A3.feixe(5, 8.5, 80, s > 0 ? 0xffc850 : 0x9a4cff, .24); fx.position.y = 42; g0.add(fx); fx.material.userData.meu = 1; }
    }
    /* tochas nas divisas; em cima da linha, uma de cada cor */ for (let k = 1; k <= 22; k++) { const n = k - 1, l = n === 0 || n === 10 ? .021 : 0, a = PI / 2 + (n > 20 ? 10 : n) * T2 / 20 + (n > 20 ? .021 : n === 0 ? l : n === 20 ? -.021 : -l), z = cos(a); FZ.push([sin(a) * (R + .7), 6.0, z * (R + .7), 1.4, 2.0, z < 0 ? 0x9a4cff : 0xffb040]); }
    F = Cata3D.fogos((FZ.length + 8) * 2); acende(); F.m.frustumCulled = false; add(F.m); yield;
    const pinta = arq => { const m = new THREE.MeshLambertMaterial({ transparent: true, alphaTest: .3, side: THREE.DoubleSide, opacity: 0 }); new THREE.TextureLoader().load((window.GAME_BASE || '') + 'arte/' + arq, x => { x.encoding = THREE.sRGBEncoding; m.map = m.emissiveMap = x; m.emissive.setHex(0x706470); m.opacity = 1; m.needsUpdate = true; }); return m; }, pn = [[], []];
    for (let k = 1; k <= 20; k++) { const a = PI / 2 + (k - .5) * T2 / 20; pn[cos(a) < 0 ? 0 : 1].push([a, R + .16, .5, 1.9, 3.8]); } add(A3.panos(pn[0], pinta('estandarte_escuridao.webp'))); add(A3.panos(pn[1], pinta('estandarte_luz.webp'))); yield;
    const pl = A3.plateia({ R, MURO: 4.6, TD: 4, TH: 2.3, NT: 3, N: 20, porta: PI / 2, passo: 2.1, cheio: .7, tam: 1.5, k0: .8, meio: true, max: TOUCH ? 240 : 520, cores: (x, z) => z < 0 ? [0xb47aff, 0x8a4cff, 0xd8a8ff, 0x6a7aff] : [0xffd068, 0xffb040, 0xfff0b8, 0xff9a50] }); add(pl.m); G.userData.pl = pl;
  }
  /* os gigantes: 'fundo' (na tela, um de cada lado da linha) ou 'pontas' (nas pontas da arena: os vídeos) */
  const KP = .62; let onde = 'fundo', soF = 0;
  function gigantes(o, soFeixe) { onde = o; soF = soFeixe; for (const l in gig) { const q = gig[l], s = q.s; for (const c of q.g.children) c.visible = c === q.fx || !soFeixe; if (o === 'fundo') { q.g.position.set(29, 0, s * 10.6); q.g.rotation.y = -PI / 2 - s * .46; } else { q.g.position.set(0, 0, s * (R - 9)); q.g.rotation.y = s > 0 ? PI : 0; } } acende(); }
  function acende() { if (!F) return; const L = FZ.slice(); for (const l in gig) { const q = gig[l], p = q.g.position; for (let i = 0; i < 4; i++) { const a = i / 4 * T2 + PI / 4 + q.g.rotation.y; L.push([p.x + sin(a) * 8.6 * KP, 6.2 * KP, p.z + cos(a) * 8.6 * KP, 1.5, 2.1, q.s > 0 ? 0xffb040 : 0x9a4cff]); } } F.poe([...L.map(f => [...f, 0]), ...L.map(f => [f[0], f[1] + .2, f[2], f[3] * 2.6, f[3] * 2.6, f[5] === 0xffb040 ? 0x7a4408 : 0x4a1ca0, 3])]); }
  /* para onde fica o eclipse (o sol da Luz fica no lugar espelhado) */ function astros(x, y, z) { if (ceu && ceu.material.uniforms.uE) ceu.material.uniforms.uE.value.set(x, y, z).normalize(); }
  /* boneco de treino: madeira, palha e um alvo pintado */
  function fazBoneco() {
    const { M, GEO } = Pintura3D, PAU = M(0x6a4326, { tx: 'tabua' }), PALHA = M(0xc79a4a, { tx: 'pano' }), CORDA = M(0x5a3a20), VERM = M(0xa8322a, { tx: 'tabua' }), CLARO = M(0xe8dcc0, { tx: 'tabua' }), cl = GEO.cyl, bl = GEO.sph;
    const m = Limiar3D.pecaM(o => {
      o.p(cl, PAU, 0, .62, 0, .075, 1.24, .075); for (let i = 0; i < 2; i++) o.p(cl, PAU, 0, .06, 0, .06, 1.1, .06, PI / 2, i * PI / 2); o.p(cl, PAU, 0, 1.24, 0, .055, 1.36, .055, 0, 0, PI / 2);
      o.p(bl, PALHA, 0, 1.06, 0, .30, .42, .24); o.p(bl, PALHA, 0, 1.68, 0, .19, .21, .19); for (const s of [-1, 1]) { o.p(cl, PALHA, s * .47, 1.24, 0, .10, .34, .10, 0, 0, PI / 2); o.p(cl, CORDA, s * .33, 1.24, 0, .108, .04, .108, 0, 0, PI / 2); o.p(cl, CORDA, s * .62, 1.24, 0, .108, .04, .108, 0, 0, PI / 2); }
      o.p(cl, CORDA, 0, 1.49, 0, .125, .05, .125); o.p(cl, CORDA, 0, .80, 0, .22, .05, .18); for (const [r, mt, z] of [[.27, PAU, .235], [.235, CLARO, .262], [.165, VERM, .272], [.10, CLARO, .282], [.05, VERM, .292]]) o.p(cl, mt, 0, 1.10, z, r, .035, r, PI / 2);
    }); m.castShadow = true; m.userData.meu = 1; m.scale.setScalar(.86); return m;
  }
  const alvo = { x: X, z: Z, dead: false, model: { h: 1.85 }, d: { rad: .4 }, hp: 1, maxHp: 1, bateu: 9 };

  // ---------------------------------------------------------------- quem está no palco
  const gente = [];   /* { cls, fase, at, g, x, z, alt } */
  function poe(cls, fase, x = 0, z = 0) {
    const at = Formas.tem(cls) ? Formas.ator(cls, fase, true, { limpo: 1 }) : SpriteKit.actor(CLASSES[cls].sprite), g = new THREE.Group(); g.add(at.root); g.position.set(x, 0, z); G.add(g); const q = { cls, fase, at, g, x, z, d3: Formas.tem(cls), atk: 0, mov: false, face: 0, faceA: 0, br: 0, brA: 0 }; gente.push(q); return q;
  }
  function tira(q) { const i = gente.indexOf(q); if (i >= 0) gente.splice(i, 1); G.remove(q.g); try { q.at.dispose && q.at.dispose(); } catch (e) { } }
  const limpaGente = () => { for (const q of gente.slice()) tira(q); eu = null; };
  const tam = q => q && q.d3 ? Formas.info(q.cls, q.fase).tam : 1, alto = q => 1.8 * tam(q), largo = q => !q || !q.d3 ? 1.5 : alto(q) * (q.fase >= 8 ? 1.75 : q.fase >= 6 ? 1.4 : q.fase >= 3 ? 1.05 : .8), topo = q => !q ? 2.2 : alto(q) * (q.fase >= 8 ? 1.42 : q.fase >= 5 ? 1.25 : 1.12) + .15;

  // ---------------------------------------------------------------- a apresentação
  let eu = null, rot = null, esp = 0, prova = null, sorte = 0;
  const pronto = q => !q.d3 || !!q.at.B;
  function* troca(cls, fase, seco) {
    const velho = eu, novo = poe(cls, fase); novo.g.visible = false; const t0 = t; while (!pronto(novo) && t - t0 < 9) { if (!velho && t - t0 > .25) carregando(true); yield 0; } carregando(false);
    if (!on || !gente.includes(novo)) return; linha(fase);
    if (velho && !seco) { const cor = Formas.tem(cls) ? Formas.info(cls, fase).luz : 0xffd890; velho.brA = 1; Som.toca('carga', { vol: .28, tom: 1.35, folga: 0 }); yield .34; fx('onda', { x: X, y: .12, z: Z, h: 6.5, cor, life: .7 }); fx('coluna', { x: X, y: 0, z: Z, w: 2.6, h: 7, cor, life: .75, frente: .2 }); fx('estalo', { x: X, y: 1.2, z: Z, h: 4.6, cor, life: .4, frente: .8 }); Som.toca('asas', { vol: .34, folga: 0 }); }
    if (velho) { novo.face = velho.face; novo.faceA = velho.faceA; novo.cresce0 = tam(velho) / tam(novo); tira(velho); } else { novo.face = novo.faceA = azA + .3; fx('onda', { x: X, y: .12, z: Z, h: 5, cor: 0xffffff, life: .6 }); }
    novo.g.visible = true; novo.br = seco ? .5 : 1; novo.brA = 0; novo.nasce = t; eu = novo; P.cls = cls;
  }
  const fx = (n, o) => { try { Golpes.luz(n, o); } catch (e) { } };
  const faceAlvo = () => Math.atan2(alvo.x - X, alvo.z - Z);
  /* a habilidade de verdade: a mesma cena e o mesmo som do jogo, no boneco de treino */
  function* usa(id) {
    const s0 = SKILLS.find(s => s.id === id); if (!s0 || !eu) return; const s = typeof scaleSkill === 'function' ? scaleSkill(s0, 5) : s0, mira = ['strike', 'blast', 'bolt', 'step', 'drain', 'charge'].includes(s.type), perto = s.type === 'strike' || s.type === 'charge' || s.type === 'step', q = eu;
    legenda(s0); q.faceA = azA + (mira ? 1.05 : .22);   /* de três quartos: quem escolhe precisa ver o rosto */ zoomA = s.type === 'nova' || s.type === 'blast' && (s.r || 0) > 3.4 ? 1.42 : mira ? 1.45 : 1; yield .30; if (eu !== q) return;
    P.x = X; P.z = Z; P.y = 0; P.face = mira ? faceAlvo() : q.faceA; q.atk = 1; if (perto) q.corre = t; if (typeof Som !== 'undefined') Som.magia(s, .62); yield perto ? .16 : .12; if (eu !== q || !on) return;
    const f = P.face, de = V(X + sin(f) * .6, 1.05 * tam(q), Z + cos(f) * .6), bate = () => { alvo.bateu = t; };
    try {
      if (s.type === 'bolt' || s.type === 'drain') { const n = max(1, s.shots || 1); for (let j = 0; j < n; j++) setTimeout(() => { if (on && eu) try { Cenas.tiro(s, de.clone(), alvo, bate, j) || VFX.shoot(s, de.clone(), alvo, bate, j); } catch (e) { bate(); } }, j * 130); }
      else { if (!Cenas.toca(s, mira ? alvo : null, { x0: X, z0: Z })) VFX[s.type === 'nova' ? 'nova' : 'buff'](s); if (mira || s.type === 'nova') setTimeout(bate, 260); }
    } catch (e) { console.warn('palco', id, e); }
    yield s.id.startsWith('soberano') ? 2.6 : s.type === 'buff' || s.type === 'heal' ? 1.5 : 1.3; if (eu === q) { q.faceA = azA + .3; zoomA = 1; }
  }
  function* mostra(cls, volta) {
    const H = HEROI[cls]; if (!volta) { yield* troca(cls, 0, true); yield 1.0; } else if (Formas.tem(cls)) yield* troca(cls, 0);
    for (let i = 0; i < H.show.length; i++) { const [f, id] = H.show[i]; if (i && Formas.tem(cls)) { yield* troca(cls, f); yield .95; } else if (i) linha(f); yield* usa(id); yield .55; }
    yield 1.6; yield* mostra(cls, true);
  }
  function* sozinha(cls, f, id) {   /* a pessoa tocou numa forma ou numa habilidade: fica nela, e depois de um tempo a apresentação volta */
    if (f !== null && (!eu || eu.fase !== f) && Formas.tem(cls)) { yield* troca(cls, f); yield .8; } else if (f !== null) linha(f); if (id) yield* usa(id); else { const H = HEROI[cls].show, q = H.filter(h => h[0] <= (f || 0)).pop(); yield .5; yield* usa(q[1]); } yield 11; yield* mostra(cls, true);
  }
  const roda = g => { rot = g; esp = 0; zoomA = 1; };
  function andaRoteiro(dt) { if (!rot) return; if (typeof esp === 'number') { esp -= dt; if (esp > 0) return; } const r = rot, v = r.next(); if (rot !== r) return; if (v.done) rot = null; else esp = v.value || 0; }

  // ---------------------------------------------------------------- quadro a quadro
  const S0 = {}; let livreR = { x0: 0, x1: 1, y0: 0, y1: 1 };
  /* o pedaço da tela que sobra para o herói, entre as colunas e a ficha */
  function livre() {
    if (modo === 'vagas') { const c = document.querySelector('#slots .sl-row'), r = c && c.getBoundingClientRect(); livreR = { x0: 0, x1: VW, y0: VH * .13, y1: r && r.height ? r.top + 4 : VH * .62 }; return; }
    const f = document.querySelector('#title .pl-ficha'), a = el('pl-esc'), b = el('pl-luz'), l = el('pl-linha'); if (!f) return; const rf = f.getBoundingClientRect(), ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect(), rl = l.getBoundingClientRect(); livreR = { x0: ra.right, x1: rb.left, y0: ra.top - 8, y1: rl.height ? rl.top : rf.top };
  }
  let medeT = 0;
  function quadro(dt) {
    t += dt; P.x = X; P.z = Z; P.y = 0; if (obra) { const r = obra.next(); if (r.done) obra = null; } Pintura3D.obras(X, Z); if (LimiarIlha.tempo) LimiarIlha.tempo(); Cata3D.U.uT.value = time % 1000; Arena3D.U.uT.value = time % 1000; if (G.userData.pl) G.userData.pl.anima(t, .4);
    for (const l in gig) gig[l].at.update(dt * .45, { face: 0 });
    andaRoteiro(dt); az += (azA - az) * (1 - exp(-dt * 2.6)); zoom += (zoomA - zoom) * (1 - exp(-dt * 3.2)); const balanco = modo === 'criar' ? sin(t * .33) * .03 : 0, a = az + balanco;
    /* o boneco de treino fica à direita do herói, na tela */
    if (modo === 'criar') { const k = 1.8 + .4 * tam(eu), b = .6; alvo.x += (X + cos(azA) * k - sin(azA) * b - alvo.x) * min(1, dt * 6); alvo.z += (Z - sin(azA) * k - cos(azA) * b - alvo.z) * min(1, dt * 6); boneco.position.set(alvo.x - X, 0, alvo.z - Z); const s = t - alvo.bateu; boneco.rotation.set(0, az + .1, 0); boneco.children.length; boneco.rotation.x = s < 1.6 ? sin(s * 17) * .26 * exp(-s * 3.6) : 0; boneco.rotation.z = s < 1.6 ? sin(s * 13) * .16 * exp(-s * 3.4) : 0; } boneco.visible = modo === 'criar' && !!eu;
    for (const q of gente) {
      q.face += Math.atan2(sin(q.faceA - q.face), cos(q.faceA - q.face)) * min(1, dt * 7); q.atk = max(0, q.atk - dt / .62); q.br += (q.brA - q.br) * min(1, dt * (q.brA ? 7 : 3.4)); if (q.d3) { q.at.branco = q.br < .02 ? 0 : q.br; const s = q.nasce ? t - q.nasce : 9; q.at.cresce = s < 1.2 ? li(q.cresce0 || .92, 1, 1 - exp(-s * 5) * cos(s * 9)) : 1; q.at.abre = s < 1.3 ? max(.02, 1 - exp(-s * 4.2) * cos(s * 7)) : 1; }
      /* golpe de perto: vai até o boneco e volta */ let av = 0; if (q.corre) { const s = t - q.corre; av = s < .18 ? sv(0, .18, s) : 1 - sv(.42, .95, s); if (s > 1) q.corre = 0; } q.g.position.set(q.x + sin(q.face) * av * .85, 0, q.z + cos(q.face) * av * .85); if (q === eu) { P.x = X + q.g.position.x; P.z = Z + q.g.position.z; }
      q.g.rotation.y = q.d3 ? q.face : 0; q.at.update(dt, { face: q.face, moving: false, atk: q.atk, vel: 6, flash: false, sit: false, jump: 0, gorro: q.gorro });
    }
    if (typeof VFX !== 'undefined') VFX.update(dt); SpriteKit.tick(dt); updateFx(dt);
    /* câmera: mede o espaço livre da tela e põe o herói inteiro no meio dele */
    if ((medeT -= dt) <= 0) { medeT = .4; livre(); } const L = livreR, tg = Math.tan(camera.fov * PI / 360), W = max(60, L.x1 - L.x0), H = max(60, L.y1 - L.y0); let hM, wM;
    if (modo === 'vagas') { hM = 2.25; wM = 1; for (const q of gente) hM = max(hM, topo(q)); } else { hM = max(2.2, topo(eu)); wM = max(1.7, largo(eu)); }
    altV += (hM - altV) * min(1, dt * 2.6); const d = max(altV * VH / (2 * tg * H * .94), modo === 'vagas' ? 5.4 : wM * VH / (2 * tg * W * .98)) * zoom; dist += (d - dist) * min(1, dt * 3.4); const cy = altV * .5, sobe = modo === 'vagas' ? -.10 : -.34;
    camera.position.set(X + sin(a) * dist, cy + sobe, Z + cos(a) * dist); camera.lookAt(X, cy, Z); if (TREMOR > 0) { TREMOR = max(0, TREMOR - dt * 1.6); const k = min(1, TREMOR) * .10; camera.position.x += (Math.random() - .5) * k; camera.position.y += (Math.random() - .5) * k; }
    camera.setViewOffset(VW, VH, VW / 2 - (L.x0 + L.x1) / 2, VH / 2 - (L.y0 + L.y1) / 2, VW, VH); if (ceu) ceu.position.set(camera.position.x - X, 0, camera.position.z - Z);
    /* luz: fria do lado escuro, dourada do lado da Luz */
    const meu = modo === 'criar' && ladoFixo === null ? lado(CREATE.cls) : '', ka = ladoFixo !== null ? ladoFixo : !meu ? .5 : meu === 'luz' ? .82 : .18; lk += (ka - lk) * (ladoFixo !== null ? 1 : 1 - exp(-dt * 2.6)); for (const l in gig) { const f = gig[l].fx; if (f) f.material.opacity += ((!meu ? .13 : l === meu ? .16 : .04) - f.material.opacity) * min(1, dt * 3); }
    const k = lk, m = (p, q) => li(p, q, k); sun.intensity = m(1.25, 1.45); sun.color.setRGB(m(.86, 1), m(.80, .92), m(1, .76)); hemi.intensity = m(.78, .82); hemi.color.setRGB(m(.60, .96), m(.50, .86), m(.95, .74)); hemi.groundColor.setRGB(m(.22, .36), m(.14, .27), m(.32, .18)); scene.fog.color.setRGB(m(.10, .16), m(.045, .09), m(.18, .15)); scene.fog.near = 60; scene.fog.far = 330; renderer.setClearColor(scene.fog.color, 1);
    sun.position.set(X + sin(a + .75) * 9, 13, Z + cos(a + .75) * 9); sun.target.position.set(X, 0, Z); sky.visible = false; lyra.visible = false; ribbon.visible = false; if (modo === 'vagas') etiquetas();
  }

  // ---------------------------------------------------------------- a ficha (tela de criar)
  const foto = c => Formas.tem(c) ? `${Formas.URL0}${c}/03_foto.webp` : window.SPR && SPR[CLASSES[c].portrait] ? 'data:image/png;base64,' + SPR[CLASSES[c].portrait] : '';
  const rotulo = () => 'Começar';
  function monta() {
    const T = el('title'); if (T.querySelector('.pl-ficha')) return;
    for (const [id, l] of [['pl-esc', 'escuridao'], ['pl-luz', 'luz']]) { const d = document.createElement('div'); d.id = id; d.className = 'pl-lado ' + l; d.innerHTML = `<b>${Faccoes.NOME[l]}</b>` + Faccoes.HEROIS[l].map(c => `<button data-h="${c}"><img src="${foto(c)}" alt="" class="${Formas.tem(c) ? '' : 'px'}"><span>${nome(c)}</span></button>`).join(''); T.appendChild(d); }
    const l = document.createElement('div'); l.id = 'pl-linha'; T.appendChild(l); const h = document.createElement('div'); h.id = 'pl-hab'; T.appendChild(h); T.querySelector('.create').classList.add('pl-ficha');
    T.addEventListener('click', e => { const h = e.target.closest('[data-h]'), f = e.target.closest('[data-f]'), s = e.target.closest('[data-s]'); if (h && h.dataset.h !== CREATE.cls) { Audio8.sfx('click'); escolhe(h.dataset.h); } else if (f) { Audio8.sfx('click'); roda(sozinha(CREATE.cls, +f.dataset.f, null)); } else if (s) { Audio8.sfx('click'); roda(sozinha(CREATE.cls, null, s.dataset.s)); } });
  }
  function ficha() {
    const c = CREATE.cls, C = CLASSES[c], l = lado(c), H = HEROI[c], T = el('title'); T.dataset.lado = l; T.querySelectorAll('[data-h]').forEach(b => b.classList.toggle('on', b.dataset.h === c));
    const hs = [...new Set(H.show.map(q => q[1]))].map(id => SKILLS.find(s => s.id === id)).filter(Boolean);
    el('c-info').innerHTML = `<div class="pl-cab"><h2>${nome(c)}</h2><span class="pl-selo">${Faccoes.NOME[l]}</span></div><p class="pl-papel">${C.role}</p>
      <div class="pl-notas">${NOTA.map((n, i) => `<span><small>${n}</small><i>${[1, 2, 3, 4, 5].map(k => `<u class="${k <= H.n[i] ? 'on' : ''}"></u>`).join('')}</i></span>`).join('')}<span><small>Luta</small><em>${H.jeito}</em></span></div>
      <div class="pl-sks">${hs.map(s => `<button data-s="${s.id}" title="${s.name}">${skIco(s)}</button>`).join('')}<small>toque para ver</small></div>
      <div class="pl-fac"><b>Lado da ${Faccoes.NOME[l]}</b> com ${Faccoes.HEROIS[l].filter(h => h !== c).map(nome).join(' e ')}. Todos jogam juntos, mas o que você faz soma pontos para o seu lado. A cada duas semanas, no domingo às 20h, Luz e Escuridão se enfrentam na Arena das Facções.</div>`;
    const b = el('btn-new'); if (!b.disabled) b.textContent = rotulo();
  }
  let linhaC = '', linhaF = -1;
  function linha(f) {
    const c = CREATE.cls, l = el('pl-linha'); if (!l || modo !== 'criar') return; const D = Degraus.H[c], d3 = Formas.tem(c); if (linhaC !== c) { linhaC = c; l.innerHTML = `<div class="pl-nome"></div><div class="pl-pts">${Array.from({ length: 11 }, (_, i) => `<button data-f="${i}" aria-label="${D.forma[i]}"><i></i></button>`).join('')}</div>`; }
    linhaF = f; l.querySelector('.pl-nome').innerHTML = `<small>${f ? Degraus.QUANDO[f] : 'Como começa'}</small><b>${D.forma[f]}</b>${d3 ? '' : '<em>as formas em 3D estão chegando</em>'}`; l.querySelectorAll('[data-f]').forEach(b => { b.classList.toggle('on', +b.dataset.f === f); b.classList.toggle('foi', +b.dataset.f < f); });
  }
  let legT = 0;
  function legenda(s) { const h = el('pl-hab'); if (!h) return; h.innerHTML = `${skIco(s)}<div><b>${s.name}</b><small>${s.desc || ''}</small></div>`; h.classList.add('on'); clearTimeout(legT); legT = setTimeout(() => h.classList.remove('on'), 2900); }
  function carregando(v) { const T = el('title'); if (T) T.classList.toggle('pl-carrega', !!v); }

  function escolhe(c) {
    CREATE.cls = c; CREATE.gender = CLASSES[c].gender; Object.assign(P, CREATE); refreshSkills(); azA = -PI / 2; ladoFixo = null; ficha(); linhaC = ''; linha(0); el('pl-hab').classList.remove('on'); for (const q of gente.slice()) if (q !== eu) tira(q); if (eu) { tira(eu); eu = null; } roda(mostra(c)); livre();
  }

  // ---------------------------------------------------------------- vagas da conta
  let lista = [];
  function vagas(l) { lista = l; abre('vagas'); limpaGente(); rot = null; azA = -PI / 2; l.forEach((s, i) => { if (s && CLASSES[s.cls]) { const q = poe(s.cls, Degraus.fase(s)); q.vaga = i; q.gorro = typeof Cos !== 'undefined' && Cos.gorroDe ? Cos.gorroDe(s) : null; q.face = q.faceA = azA + (1 - i) * .16; q.br = .8; } }); livre(); medeT = 0; }
  /* cada boneco fica em cima do cartão dele */
  function etiquetas() {
    const cs = document.querySelectorAll('#slots .sl-card'), tg = Math.tan(camera.fov * PI / 360), m = 2 * tg * dist / VH; for (const q of gente) { const c = cs[q.vaga]; if (!c) continue; const r = c.getBoundingClientRect(), dx = (r.left + r.width / 2 - (livreR.x0 + livreR.x1) / 2) * m; q.z = dx; q.x = -abs(dx) * .06; }
  }

  // ---------------------------------------------------------------- abrir e fechar
  function abre(m) {
    if (!on) {
      on = true; guarda = { x: P.x, y: P.y, z: P.z, face: P.face, near: scene.fog.near, far: scene.fog.far, fov: camera.fov }; G = new THREE.Group(); G.position.set(X, 0, Z); scene.add(G); obra = levanta(); boneco = fazBoneco(); G.add(boneco); window.PALCO = true; document.body.classList.add('no-palco');
    }
    if (modo !== m) { modo = m; az = azA = -PI / 2; ladoFixo = null; dist = 7; } medeT = 0;
  }
  function criar() { monta(); abre('criar'); limpaGente(); escolhe(CREATE.cls); }
  function fecha() {
    if (!on) return; rot = null; limpaGente(); for (const l in gig) try { gig[l].at.dispose(); } catch (e) { } gig = {}; obra = null; on = false; modo = ''; window.PALCO = false; document.body.classList.remove('no-palco');
    const meus = new Set(); G.traverse(o => meus.add(o)); for (let i = Pintura3D.CENARIO.length - 1; i >= 0; i--) if (meus.has(Pintura3D.CENARIO[i])) Pintura3D.CENARIO.splice(i, 1);
    G.traverse(o => { if (o === ceu) return; if (o.geometry) o.geometry.dispose(); const m = o.material; if (m && m !== Pintura3D.LITM && m !== Pintura3D.LITC && o !== ceu && (m.isMeshBasicMaterial || m.isMeshLambertMaterial && m.map && !m.userData.fixo && m.transparent)) { if (m.map && m.map !== (typeof Valdora !== 'undefined' && Valdora.FEIXE)) m.map.dispose(); m.dispose(); } }); scene.remove(G); if (ceu) { ceu.geometry.dispose(); ceu.material.dispose(); } G = null; ceu = null; AR = F = null; onde = 'fundo'; soF = 0;
    P.x = guarda.x; P.y = guarda.y; P.z = guarda.z; P.face = guarda.face; scene.fog.near = guarda.near; scene.fog.far = guarda.far; sky.visible = true; lyra.visible = true; camera.clearViewOffset(); TREMOR = 0;
  }
  return { criar, vagas, fecha, quadro, ficha, escolhe, rotulo, usa: id => roda(sozinha(CREATE.cls, null, id)), forma: f => roda(sozinha(CREATE.cls, f, null)), HEROI, get on() { return on; }, get modo() { return modo; }, get eu() { return eu; }, get gente() { return gente; }, get G() { return G; }, get obra() { return obra; }, get livre() { return livreR; },
    /* para os vídeos (scripts/video): monta a cena que quiser, sem a apresentação */ _: { poe, tira, limpa: limpaGente, roda, usa, troca, alvo, fica(q) { eu = q; }, lado(a) { az = azA = a; ladoFixo = (1 - cos(a)) / 2; }, gigantes, astros, arena(dz) { if (AR) AR.position.z = dz; }, boneco: () => boneco, gig: () => gig } };
})();
