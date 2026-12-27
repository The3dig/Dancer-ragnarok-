// =====================================================================
//  🔴 A FORTALEZA DO ABISMO CARMESIM: o cenário e os 200 guardas (27/12, pedido do Rone).
//  Do livro I (o fundo do Abismo Carmesim): o cristal negro que pulsa, cortado por uma linha vermelha.
//  Criado para o jogo, não está no livro: a Corporação (nome provisório), a muralha, a ponte e os guardas.
//  No livro o cristal racha e se parte em fragmentos negros; aqui a Corporação juntou os pedaços e prendeu
//  tudo com garras de ferro: por isso ele é feito de fatias tortas, com a luz vermelha vazando entre elas.
//
//  Como os 200 guardas cabem no celular:
//   · o cavaleiro de verdade (pintura3d + esqueleto) é congelado em poucas poses; os de perto são CÓPIAS
//     dessas poses (um desenho por pose, com menos faces quanto mais longe);
//   · os de longe viram FOTOS dele mesmo, tiradas de 8 lados na hora em que se entra: os 200 num desenho só.
//  Quem decide a pose de cada um é o carmesim.js (sossego, lança baixa, golpe).
//  Medidas em metros, com o cristal no 0,0 e a entrada para o lado +z (sul).
// =====================================================================
'use strict';
const CenaCarmesim = (() => {
  if (typeof Pintura3D === 'undefined' || typeof Modelos3D === 'undefined' || typeof Chefes3D === 'undefined') return null;
  const { M, B, GEO, afila, rocha, aro, torno, placa, molda, pano, sorteio, obra, reduz, LITM } = Pintura3D, { tracos } = Chefes3D;
  const PI = Math.PI, T2 = PI * 2, DUPLO = THREE.DoubleSide, V = (x, y, z) => new THREE.Vector3(x, y, z);
  const caixa = GEO.box, cil = GEO.cyl, bola = GEO.sph, cil8 = new THREE.CylinderGeometry(1, 1, 1, 8), ponta = new THREE.CylinderGeometry(0, 1, 1, 6), elo = molda(new THREE.TorusGeometry(1, .28, 4, 9), v => { v.y *= 1.45; });
  /* R: o paredão de fora · BORDA: até onde se anda · FORA e DENTRO: as duas beiras do abismo · MURO: a muralha · PONTE: meia largura da ponte */
  const D = { R: 116, BORDA: 109.5, FORA: 78, DENTRO: 62, MURO: 36, PONTE: 7, PORTAO: 5.2, ALTO: 10, ARCO: 105.5 };

  // ---------------- o emblema da Corporação: um cristal preso entre duas garras
  const arco = (r, a0, a1, n) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [Math.sin(a) * r, Math.cos(a) * r]; });
  const EMB_CRISTAL = [[[0, .34], [.13, .08], [0, -.34], [-.13, .08], [0, .34]], [[-.13, .08], [0, .02], [.13, .08]], [[0, .02], [0, -.34]]];
  const EMB_GARRA = [[...arco(.5, PI * .93, PI * .13, 12), [.02, .52]], [...arco(.5, -PI * .93, -PI * .13, 12), [-.02, .52]], [[-.11, -.49], [0, -.62], [.11, -.49]], [[.46, .19], [.31, .13]], [[-.46, .19], [-.31, .13]], [[.4, -.3], [.25, -.2]], [[-.4, -.3], [-.25, -.2]]];
  const embA = tracos(EMB_CRISTAL, .055, .05), embB = tracos(EMB_GARRA, .075, .05);
  const emblema = (p, prata, luz, x, y, z, k, rx = 0, ry = 0, osso) => { if (osso) { p(osso, embB, prata, x, y, z, k, k, k, rx, ry, 0); p(osso, embA, luz, x, y, z, k, k, k, rx, ry, 0); } else { p(embB, prata, x, y, z, k, k, k, rx, ry, 0); p(embA, luz, x, y, z, k, k, k, rx, ry, 0); } };

  // ---------------- os guardas: a mesma farda para todos (grafite, friso de prata e capa carmesim)
  const FARDA = { c1: 0x3a3c48, c2: 0x15161c, friso: 0xa4aab8, eye: 0xff2434, trim: 0xff3a48, capa: 0x7c0c1a, aco: 0xc4c8d2, elmo: 'bacinete' };
  function escudoTorre(p, o) {   /* escudo de torre, quase da altura do peito ao joelho */
    const L = o.larg || 1, pr = M(o.friso, { metalness: .8, tx: 'metal' }), fe = M(0x23242c, { metalness: .6, tx: 'metal' }), x = .30 * L, y = .93, z = .27, cv = v => { v.z -= v.x * v.x * .9; };
    const F = [[-.29, .5], [0, .6], [.29, .5], [.31, -.36], [0, -.62], [-.31, -.36]];
    p('cotoveloE', molda(placa(F, .035, .012, 4), cv), fe, x, y, z); p('cotoveloE', molda(placa(F.map(([a, b]) => [a * 1.1, b * 1.06]), .02, .012, 4), cv), pr, x, y, z - .02);
    p('cotoveloE', GEO.box, M(o.capa, { tx: 'pano' }), x, y, z + .002, .16, 1.0, .052); emblema(p, pr, B(o.trim), x, y + .06, z + .045, .46, 0, 0, 'cotoveloE');
    for (const [a, b] of [[-.22, .4], [.22, .4], [-.23, -.32], [.23, -.32]]) p('cotoveloE', bola, pr, x + a, y + b, z - .02, .026, .026, .026);
  }
  function arcoArma(p, o) {   /* arco comprido na mão esquerda, com as pontas de prata; aljava nas costas */
    const L = o.larg || 1, md = M(0x2a1a1c, { tx: 'pano' }), pr = M(o.friso, { metalness: .8, tx: 'metal' }), x = .37 * L, y = .9;
    p('cotoveloE', afila([[x, y - .1, .92], [x, y - .19, .62], [x, y - .12, .22], [x, y - .06, 0], [x, y - .12, -.22], [x, y - .19, -.62], [x, y - .1, -.92]], .024, .024, 16, 6, q => .55 + Math.sin(q * PI) * .75), md);
    for (const s of [-1, 1]) p('cotoveloE', afila([[x, y - .1, s * .9], [x, y - .02, s * .99], [x, y + .05, s * .95]], .018, .005, 5, 5), pr);
    p('cotoveloE', cil, B(0xffb0b0), x, y - .1, 0, .005, 1.84, .005, PI / 2);
    p('peito', cil8, md, -.1, 1.34, -.3, .085, .62, .07, 0, 0, .35); for (let k = 0; k < 6; k++) p('peito', cil, B(0xff5a5a), -.2 + (k % 3) * .035, 1.68 + (k % 2) * .03, -.33 + Math.floor(k / 3) * .05, .011, .16, .011, 0, 0, .35);
  }
  /* as poses: [ombroD x, cotoveloD x, ombroE x, cotoveloE x, ombroE z, peito x, peito y, coxas (abertura), giro da capa, avanço] */
  const POSES = {
    descanso: [-.42, -1.16, -.04, -.06, .10, 0, 0, 0, .06, 0],       /* lança em pé, escudo ao lado */
    alerta: [.52, -.60, -.62, .58, -.16, .10, -.22, .34, .16, 0],    /* lança baixa por cima do escudo */
    estoca: [-1.05, .98, -.50, .46, -.10, .26, -.5, .62, .4, .55],
    vigia: [-.1, -.35, -.35, -.5, .1, .04, 0, 0, .06, 0],            /* arqueiro no parapeito */
    mira: [-1.1, -2.0, -1.45, -.08, -.16, -.06, -.55, .2, .1, 0],
  };
  function aplica(O, nome) {
    const q = POSES[nome] || POSES.descanso; O.ombroD.rotation.set(q[0], 0, -.12); O.cotoveloD.rotation.x = q[1]; O.ombroE.rotation.set(q[2], 0, q[4]); O.cotoveloE.rotation.x = q[3]; O.peito.rotation.set(q[5], q[6], 0); O.cabeca.rotation.set(-q[5], -q[6] * .9, 0);
    O.coxaE.rotation.x = -q[7]; O.coxaD.rotation.x = q[7] * .8; O.joelhoE.rotation.x = q[7] * .9; O.joelhoD.rotation.x = q[7] * .35; if (O.capa) O.capa.rotation.x = q[8]; O.quadril.position.z = q[9];
  }
  /* vive: chamado pelo modelos3d.js no fim de cada quadro. m.pose vem do carmesim.js (guardas de verdade da frente) */
  let ossos = null;
  const vive = (O, m) => { ossos = O; if (m.pose && !(m.swing > .01)) aplica(O, m.pose); };
  /* o cabo da lança nunca some na versão simples (miudo: conta como peça grande); sem ele ficava só a ponta no ar */
  const CABO = new THREE.CylinderGeometry(.03, .03, 2.37, 5); CABO.userData.miudo = 1;
  Modelos3D.registra('cr_guarda', { h: 2.35, cav: { ...FARDA, arma: 'lanca', vive, monta: (p, o) => { Modelos3D.montaCav(p, o); escudoTorre(p, o); p('cotoveloD', CABO, M(0xb8aa92, { tx: 'pano' }), -.37, .9, .435, 1, 1, 1, PI / 2); } } });
  Modelos3D.registra('cr_arqueiro', { h: 2.3, cav: { ...FARDA, arma: 'nenhuma', elmo: undefined, vive, monta: (p, o) => { Modelos3D.montaCav(p, o); arcoArma(p, o); } } });
  Modelos3D.registra('cr_capitao', { h: 3.1, cav: { ...FARDA, c1: 0x54202a, friso: 0xd8b258, arma: 'alabarda', grande: true, larg: 1.18, espinhos: true, crista: 0xd8152a, vive, monta: (p, o) => { Modelos3D.montaCav(p, o); emblema(p, M(0xd8b258, { metalness: .8, tx: 'metal' }), B(0xff3a48), 0, 1.2, -.36, .34, 0, PI, 'capa'); } } });

  /* o Comandante da invasão (carmesim_invasao.js): o capitão, bem maior, com o ferro escuro e o cristal no peito */
  Modelos3D.registra('cr_comandante', { h: 4.7, cav: { ...FARDA, c1: 0x2a1016, c2: 0x1c1a22, friso: 0xe0b850, arma: 'alabarda', grande: true, larg: 1.34, espinhos: true, crista: 0xff2a38, monta: (p, o) => { Modelos3D.montaCav(p, o); emblema(p, M(0xe0b850, { metalness: .8, tx: 'metal' }), B(0xff3a48), 0, 1.2, -.36, .4, 0, PI, 'capa'); p('peito', GEO.crystal, B(0xff2a3a), 0, .34, .4, .34, .62, .26); } } });

  // ---------------- o molde de uma pose: os pontos do cavaleiro já dobrados, sem ossos
  function congela(tipo, poses) {
    const r = Modelos3D.mob(tipo, { g: new THREE.Group(), mats: [] }, tipo); let sk = null; r.g.traverse(q => { if (q.isSkinnedMesh) sk = q; });
    const g0 = sk.geometry, P = g0.attributes.position.array, N = g0.attributes.normal.array, I = g0.attributes.skinIndex.array, W = g0.attributes.skinWeight.array, n = g0.attributes.position.count, saida = {}, m0 = new THREE.Matrix4();
    const cheia = g0.index, meio = reduz(g0, .13).index, longe = reduz(g0, .25).index;
    for (const nome of poses) {
      r.anim({ moving: false, swing: 0, flash: 0, seed: 0, pose: nome, x: 0, z: 0 }, .8); r.g.updateMatrixWorld(true); sk.skeleton.update(); const Bm = sk.skeleton.boneMatrices, E = sk.bindMatrix.elements, pos = new Float32Array(n * 3), nor = new Int8Array(n * 4), bx = new THREE.Box3(), v = V(0, 0, 0);
      for (let i = 0; i < n; i++) { const j = i * 3, h = i * 4, x0 = P[j], y0 = P[j + 1], z0 = P[j + 2], x = E[0] * x0 + E[4] * y0 + E[8] * z0 + E[12], y = E[1] * x0 + E[5] * y0 + E[9] * z0 + E[13], z = E[2] * x0 + E[6] * y0 + E[10] * z0 + E[14], u = N[h], w = N[h + 1], t = N[h + 2]; let X = 0, Y = 0, Z = 0, a = 0, b = 0, c = 0;
        for (let k = 0; k < 2; k++) { const p = W[h + k] / 255; if (!p) continue; const o = I[h + k] * 16; X += p * (Bm[o] * x + Bm[o + 4] * y + Bm[o + 8] * z + Bm[o + 12]); Y += p * (Bm[o + 1] * x + Bm[o + 5] * y + Bm[o + 9] * z + Bm[o + 13]); Z += p * (Bm[o + 2] * x + Bm[o + 6] * y + Bm[o + 10] * z + Bm[o + 14]); a += p * (Bm[o] * u + Bm[o + 4] * w + Bm[o + 8] * t); b += p * (Bm[o + 1] * u + Bm[o + 5] * w + Bm[o + 9] * t); c += p * (Bm[o + 2] * u + Bm[o + 6] * w + Bm[o + 10] * t); }
        pos[j] = X; pos[j + 1] = Y; pos[j + 2] = Z; const l = 127 / (Math.hypot(a, b, c) || 1); nor[h] = Math.round(a * l); nor[h + 1] = Math.round(b * l); nor[h + 2] = Math.round(c * l); bx.expandByPoint(v.set(X, Y, Z)); }
      const aP = new THREE.BufferAttribute(pos, 3), aN = new THREE.BufferAttribute(nor, 4, true); m0.identity();
      saida[nome] = [meio, longe].map(ix => { const g = new THREE.BufferGeometry(); g.setIndex(ix || cheia); g.setAttribute('position', aP); g.setAttribute('normal', aN); g.setAttribute('aCor', g0.attributes.aCor); g.setAttribute('aEm', g0.attributes.aEm); g.boundingBox = bx.clone(); g.boundingSphere = bx.getBoundingSphere(new THREE.Sphere()); return g; });
    }
    sk.skeleton.dispose(); return saida;
  }
  /* a lista de fileiras da folha de fotos (tipo, pose) */
  const FOTOS = [['cr_guarda', 'descanso'], ['cr_guarda', 'alerta'], ['cr_guarda', 'estoca'], ['cr_arqueiro', 'vigia'], ['cr_arqueiro', 'mira'], ['cr_capitao', 'descanso'], ['cr_capitao', 'alerta']];
  const LADO = 4.0, BAIXO = -.45, CEL = 160, NL = FOTOS.length, FILA = {}; FOTOS.forEach(([t, p], i) => { FILA[t + '|' + p] = i; });
  let MOLDES = null; const moldes = () => MOLDES || (MOLDES = { cr_guarda: congela('cr_guarda', ['descanso', 'alerta', 'estoca']), cr_arqueiro: congela('cr_arqueiro', ['vigia', 'mira']), cr_capitao: congela('cr_capitao', ['descanso', 'alerta']) });

  /* tira as fotos com as próprias luzes do lugar: a foto de longe fica igual ao guarda de perto */
  function fotografa(ren, luzes) {
    const K = moldes(), rt = new THREE.WebGLRenderTarget(CEL * 8, CEL * NL, { samples: 4, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }), cena = luzes.parent || scene, some = [], a0 = ren.getRenderTarget(), cc = new THREE.Color(), ca = ren.getClearAlpha(), ac = ren.autoClear, sa = ren.shadowMap.autoUpdate, f = cena.fog, fn = f.near, ff = f.far;
    rt.texture.encoding = THREE.sRGBEncoding; rt.texture.anisotropy = 2;
    for (const o of cena.children) if (o.visible && !o.isLight) some.push(o);   /* some tudo por um instante, menos as luzes */
    const vis = some.map(o => o.visible); some.forEach(o => { o.visible = false; }); f.near = 1e5; f.far = 2e5;
    const eixo = new THREE.Group(), cam = new THREE.OrthographicCamera(-LADO / 2, LADO / 2, LADO / 2, -LADO / 2, .1, 40), cima = .2; eixo.position.set(luzes.x, 0, luzes.z); cena.add(eixo);
    cam.position.set(luzes.x, LADO / 2 + BAIXO + Math.sin(cima) * 18, luzes.z + Math.cos(cima) * 18); cam.lookAt(luzes.x, LADO / 2 + BAIXO, luzes.z); cam.updateMatrixWorld();
    ren.getClearColor(cc); ren.autoClear = false; ren.shadowMap.autoUpdate = false; ren.setClearColor(0x241014, 0); ren.setRenderTarget(rt); ren.clear();
    FOTOS.forEach(([t, p], l) => { const m = new THREE.Mesh(K[t][p][0], LITM); m.frustumCulled = false; eixo.add(m); for (let k = 0; k < 8; k++) { m.rotation.y = -k * PI / 4; rt.viewport.set(k * CEL, l * CEL, CEL, CEL); rt.scissor.set(k * CEL, l * CEL, CEL, CEL); rt.scissorTest = true; ren.setRenderTarget(rt); ren.render(cena, cam); } eixo.remove(m); });
    rt.scissorTest = false; rt.viewport.set(0, 0, CEL * 8, CEL * NL); ren.setRenderTarget(a0); ren.setClearColor(cc, ca); ren.autoClear = ac; ren.shadowMap.autoUpdate = sa; f.near = fn; f.far = ff; some.forEach((o, i) => { o.visible = vis[i]; }); cena.remove(eixo);
    return rt;
  }

  // ---------------- a tropa: 200 guardas em cópias (perto) e fotos (longe)
  /* cada guarda: { x, y, z, r (para onde olha), t (tipo), p (pose), k (tamanho), some } */
  function tropa(g, lista) {
    const K = moldes(), n = lista.length, m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), eu = new THREE.Euler(), pv = V(0, 0, 0), sv = V(1, 1, 1), G = {};
    for (const [t, p] of FOTOS) G[t + '|' + p] = K[t][p].map(geo => { const im = new THREE.InstancedMesh(geo, LITM, Math.min(n, 110)); im.count = 0; im.visible = false; im.frustumCulled = false; im.castShadow = false; im.receiveShadow = false; im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); g.add(im); return im; });
    const geo = new THREE.InstancedBufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute([-.5, 0, 0, .5, 0, 0, .5, 1, 0, -.5, 1, 0], 3)); geo.setIndex([0, 1, 2, 0, 2, 3]);
    const aL = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4), aF = new THREE.InstancedBufferAttribute(new Float32Array(n * 2), 2); aL.setUsage(THREE.DynamicDrawUsage); aF.setUsage(THREE.DynamicDrawUsage); geo.setAttribute('aL', aL); geo.setAttribute('aF', aF); geo.instanceCount = 0;
    const mat = new THREE.ShaderMaterial({ fog: true, side: DUPLO, uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { uT: { value: null }, uL: { value: new THREE.Vector3(LADO, BAIXO, NL) } }]),
      vertexShader: `attribute vec4 aL; attribute vec2 aF; uniform vec3 uL; varying vec2 vU; varying vec2 vC;
        #include <fog_pars_vertex>
        void main(){ vec3 c = (modelMatrix * vec4(aL.xyz, 1.)).xyz; vec2 d = cameraPosition.xz - c.xz; d /= max(.001, length(d)); float a = atan(d.x, d.y) - aL.w; float k = mod(floor(a / .7853982 + .5), 8.);
          vec3 w = c + vec3(d.y, 0., -d.x) * position.x * uL.x * aF.y + vec3(0., (position.y * uL.x + uL.y) * aF.y, 0.);
          vU = vec2(position.x + .5, position.y); vC = vec2(k, aF.x); vec4 mvPosition = viewMatrix * vec4(w, 1.); gl_Position = projectionMatrix * mvPosition;
          #include <fog_vertex>
        }`,
      fragmentShader: `uniform sampler2D uT; uniform vec3 uL; varying vec2 vU; varying vec2 vC;
        #include <fog_pars_fragment>
        void main(){ vec2 u = clamp(vU, .01, .99); vec4 t = texture2D(uT, vec2((vC.x + u.x) / 8., (vC.y + u.y) / uL.z)); if (t.a < .42) discard; gl_FragColor = vec4(t.rgb, 1.);
          #include <tonemapping_fragment>
          #include <encodings_fragment>
          #include <fog_fragment>
        }` });
    const longe = new THREE.Mesh(geo, mat); longe.frustumCulled = false; g.add(longe);
    /* sombra redonda no chão, uma por guarda, num desenho só */
    const sT = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(0,0,0,.72)'); gr.addColorStop(.55, 'rgba(0,0,0,.42)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
    const noChao = lista.filter(a => a.y < .5), so = new THREE.InstancedMesh(new THREE.PlaneGeometry(2.3, 2.3).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ map: sT, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 }), noChao.length); so.frustumCulled = false; so.renderOrder = 1; g.add(so);
    const sombras = () => { noChao.forEach((a, i) => so.setMatrixAt(i, a.some ? m4.makeScale(0, 0, 0) : m4.compose(pv.set(a.x, .05, a.z), q4.identity(), sv.setScalar(a.k || 1)))); so.instanceMatrix.needsUpdate = true; }; sombras();
    /* PERTO: até onde vai o guarda inteiro. Celular 25 m, computador 40 m, modo leve 13 m */
    const leve = typeof MODO_LEVE !== 'undefined' && MODO_LEVE, PERTO = leve ? 13 : TOUCH ? 25 : 40, INTEIRO = leve ? 0 : TOUCH ? 11 : 17;
    function arruma(cx, cz) {
      for (const k in G) for (const im of G[k]) im.count = 0; let f = 0;
      for (const a of lista) { if (a.some) continue; const d = Math.hypot(a.x - cx, a.z - cz), lim = a.perto ? PERTO + 2.5 : PERTO; a.perto = d < lim; const c = a.t + '|' + a.p;
        if (a.perto) { const im = G[c][d < INTEIRO ? 0 : 1]; if (im.count < im.instanceMatrix.count) { im.setMatrixAt(im.count++, m4.compose(pv.set(a.x + (a.dx || 0), a.y, a.z + (a.dz || 0)), q4.setFromEuler(eu.set(0, a.r, 0)), sv.setScalar(a.k || 1))); continue; } }
        aL.setXYZW(f, a.x + (a.dx || 0), a.y, a.z + (a.dz || 0), a.r); aF.setXY(f, FILA[c], a.k || 1); f++; }
      geo.instanceCount = f; longe.visible = f > 0; aL.needsUpdate = aF.needsUpdate = true;
      for (const k in G) for (const im of G[k]) { im.visible = im.count > 0; if (im.count) im.instanceMatrix.needsUpdate = true; }
    }
    return { lista, arruma, sombras, longe, foto(rt) { mat.uniforms.uT.value = rt.texture; }, solta() { sT.dispose(); so.geometry.dispose(); so.material.dispose(); geo.dispose(); mat.dispose(); for (const k in G) for (const im of G[k]) im.dispose(); } };
  }
  // =====================================================================  o cenário
  const tela = (w, h, f, rep) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); } t.anisotropy = 4; return t; };
  const luz = (cor, op) => new THREE.MeshBasicMaterial({ color: cor, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, side: DUPLO, toneMapped: false, fog: false });
  const giro = (r, a) => [Math.sin(a) * r, Math.cos(a) * r];

  function mats() {
    return { fe: M(0x2e2f3a, { metalness: .6, tx: 'metal' }), fe2: M(0x1b1c24, { metalness: .5, tx: 'metal' }), pr: M(0x9aa0b0, { metalness: .8, tx: 'metal' }), mu: M(0x6e6a78, { tx: 'bloco' }), mu2: M(0x4a4652, { tx: 'bloco' }), pd: M(0x4a444e, { tx: 'pedra' }), pe: M(0x38323c, { tx: 'pedra' }), pp: M(0x585260, { tx: 'pedra' }), ca: M(0x5c4c56, { tx: 'pedra', emissive: 0x38121c, emissiveIntensity: .9 }), cb: M(0x453a44, { tx: 'pedra', emissive: 0x2a0c14, emissiveIntensity: .9 }),
      ct: M(0x9c1222, { tx: 'pano', side: DUPLO }), rub: B(0xff2a3a), rub2: B(0xc01424), jan: B(0xff9a50), cris: M(0xb01428, { tx: 'gelo', emissive: 0xc00c20, emissiveIntensity: .75 }), md: M(0x4a3026, { tx: 'pano' }), aco: M(0x6a6e78, { metalness: .8, tx: 'metal' }), po: M(0x2c2a34, { metalness: .5, tx: 'metal' }) };
  }
  const estandarte = (p, m, y = 7, larg = 1.9, alt = 4.4) => { p(cil8, m.fe2, 0, y / 2, 0, .1, y, .1); p(cil8, m.pr, 0, y - .3, .12, .06, larg + .5, .06, 0, 0, PI / 2); p(ponta, m.pr, 0, y + .45, 0, .16, .9, .16); p(pano(larg, alt, .04, .22, 2, 3), m.ct, 0, y - .35, .2); emblema(p, m.pr, m.rub, 0, y - .35 - alt * .46, .3, larg * .8); };
  const poste = (p, m, y = 4.6) => { p(cil8, m.fe2, 0, .18, 0, .5, .36, .5); p(cil8, m.fe, 0, y / 2, 0, .11, y, .11); for (const s of [-1, 1]) { p(afila([[0, y - .5, 0], [s * .5, y - .1, 0], [s * .85, y - .35, 0]], .07, .045, 7, 5), m.fe); p(ponta, m.fe2, s * .85, y - .52, 0, .24, .26, .24); p(GEO.crystal, m.rub, s * .85, y - .95, 0, .85, 1.5, .85); p(cil8, m.fe2, s * .85, y - 1.36, 0, .13, .1, .13); } p(ponta, m.pr, 0, y + .3, 0, .12, .7, .12); };
  const cristais = (p, m, rd, n = 5, k = 1) => { for (let j = 0; j < n; j++) { const a = j * 1.3 + rd(), h = (j ? .8 + rd() * 1.5 : 2.7) * k, q = j ? .5 * k : 0; p(ponta, m.cris, Math.sin(a) * q, h * .42, Math.cos(a) * q, .3 * k, h, .3 * k, j ? Math.cos(a) * .5 : 0, 0, j ? -Math.sin(a) * .5 : 0); } };

  /* 1 · o fundo do abismo: paredão, céu lá em cima, chão de fora, o poço vermelho */
  function caverna(S, u) {
    const { g } = S, rd = sorteio(1917), m = u.m, nor = [obra(), obra(), obra(), obra()];
    const ceu = new THREE.Mesh(new THREE.SphereGeometry(190, 28, 16), new THREE.MeshBasicMaterial({ side: THREE.BackSide, fog: false, depthWrite: false, map: tela(8, 256, (x, w, h) => { const q = x.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#e08a70'); q.addColorStop(.05, '#96403c'); q.addColorStop(.17, '#4a1a26'); q.addColorStop(.4, '#2a1018'); q.addColorStop(.55, '#341018'); q.addColorStop(1, '#0a0306'); x.fillStyle = q; x.fillRect(0, 0, w, h); }) })); ceu.renderOrder = -.5; g.add(ceu);   /* depois do céu do jogo (-1), que cobria este */
    /* paredão em volta: pedras grandes empilhadas que se fecham para dentro lá no alto */
    const N = 46; for (let c = 0; c < 4; c++) for (let k = 0; k < N; k++) { const a = (k + (c % 2) * .5) / N * T2, r = D.R + [2, 5, 3, -5][c] + rd() * 4, [x, z] = giro(r, a), h = [9, 11, 12, 11][c] + rd() * 5, y = [2, 14, 28, 42][c] + rd() * 4; nor[Math.floor(((a % T2) + T2) % T2 / T2 * 4) % 4].p(rocha(k % 11 + c * 11, 1, .3), c % 2 ? m.cb : (k % 3 ? m.ca : m.cb), x, y, z, 9 + rd() * 4, h, 8 + rd() * 3, rd() * .4, rd() * 6, rd() * .4); }
    /* espinhos de pedra caindo do teto e cristais vermelhos nascendo do paredão */
    for (let k = 0; k < 26; k++) { const a = k / 26 * T2 + rd() * .2, [x, z] = giro(D.R - 4 - rd() * 16, a), h = 9 + rd() * 14; nor[Math.floor(((a % T2) + T2) % T2 / T2 * 4) % 4].p(ponta, m.cb, x, 58 - h * .3, z, 2.6 + rd() * 2, h * 1.6, 2.6 + rd() * 2, PI, rd() * 6, 0); }
    for (let k = 0; k < 24; k++) { const a = k / 24 * T2 + .08, s = Math.abs(Math.sin(a / 2 - 0)) < .12; if (s) continue; const [x, z] = giro(D.R - 5.5 - rd() * 2, a), O = nor[Math.floor(a / T2 * 4) % 4]; O.em(x, -.2, z, rd() * 6, 1.1 + rd() * 1.1, () => cristais(O.p, m, rd)); u.ob(x, z, 1.7); }
    /* pedras soltas no chão de fora */
    for (let k = 0; k < 30; k++) { const a = .35 + rd() * (T2 - .7), r = 84 + rd() * 24, [x, z] = giro(r, a), q = .7 + rd() * 1.5; nor[Math.floor(a / T2 * 4) % 4].p(rocha(k % 9, 1, .3), k % 2 ? m.pd : m.pe, x, q * .35, z, q * 1.3, q, q, 0, rd() * 6, 0); u.ob(x, z, q * 1.05); }
    for (const O of nor) { const ms = O.fim(.16); ms.frustumCulled = true; ms.castShadow = false; g.add(ms); }
    /* o chão: basalto partido por fora, laje da Corporação por dentro */
    const cha = new THREE.MeshLambertMaterial({ map: u.pedra(8, 0x4a444c, .5, 0x160a10, null, 1), color: 0xffffff }), lj = laje(), chb = new THREE.MeshLambertMaterial({ map: lj, color: 0xffffff }), planta = (geo, k) => { const P = geo.attributes.position, U = geo.attributes.uv; for (let i = 0; i < P.count; i++) U.setXY(i, P.getX(i) / k, P.getZ(i) / k); return geo; };
    lj.wrapS = lj.wrapT = THREE.RepeatWrapping;   /* sem isto a laje só aparecia no meio, e o pátio ficava preto */
    const c1 = new THREE.Mesh(planta(new THREE.RingGeometry(D.FORA, D.R + 4, 96, 3).rotateX(-PI / 2), 17), cha), c2 = new THREE.Mesh(planta(new THREE.RingGeometry(.4, D.DENTRO, 72, 9).rotateX(-PI / 2), 9), chb); c1.receiveShadow = c2.receiveShadow = true; g.add(c1, c2);
    /* o poço: paredes que descem até a luz vermelha. A cor já vem pintada nos pontos (não gasta luz) */
    const poco = (r, sinal) => { const nx = 120, ny = 9, P = [], C = [], I = [], alt = 30, a0 = new THREE.Color(0x6a1c22), a1 = new THREE.Color(0xff5030), c = new THREE.Color(), rn = Array.from({ length: (nx + 1) * (ny + 1) }, () => rd());
      for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const q = rn[j * (nx + 1) + i % nx], t = j / ny, a = i / nx * T2, rr = r + (j ? sinal * (-1.2 + q * 3.2 - t * 3) : 0); P.push(Math.sin(a) * rr, -t * alt + (j ? (q - .5) * 3 : 0), Math.cos(a) * rr); c.copy(a0).lerp(a1, Math.pow(t, 1.15)).multiplyScalar(.55 + rn[(j * 31 + i % nx * 7) % rn.length] * .75); C.push(c.r, c.g, c.b); }
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + nx + 1; I.push(a, b, a + 1, b, b + 1, a + 1); } const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); q.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); q.setIndex(I); return q; };
    const mp = new THREE.MeshBasicMaterial({ vertexColors: true, side: DUPLO, fog: false }); g.add(new THREE.Mesh(poco(D.FORA, 1), mp), new THREE.Mesh(poco(D.DENTRO, -1), mp));
    const rio = u.pedra(5, 0x7a0c10, .5, 0xff6a2a, null, 1); u.rio = rio; const fundo = new THREE.Mesh(planta(new THREE.RingGeometry(D.DENTRO - 4, D.FORA + 4, 72, 1).rotateX(-PI / 2), 20), new THREE.MeshBasicMaterial({ map: rio, color: 0xffffff, fog: false, toneMapped: false })); fundo.position.y = -28; g.add(fundo);
    /* a claridade que sobe do poço, em três véus */
    const veu = tela(256, 32, (x, w, h) => { const q = x.createLinearGradient(0, 0, 0, h); q.addColorStop(0, 'rgba(255,60,40,0)'); q.addColorStop(.5, 'rgba(255,60,40,1)'); q.addColorStop(1, 'rgba(255,60,40,0)'); x.fillStyle = q; x.fillRect(0, 0, w, h); });
    u.veus = []; for (const [y, op] of [[-17, .75], [-8, .5], [-2.4, .34]]) { const geo = new THREE.RingGeometry(D.DENTRO - .5, D.FORA + .5, 72, 1).rotateX(-PI / 2), P = geo.attributes.position, U = geo.attributes.uv; for (let i = 0; i < P.count; i++) U.setXY(i, .5, (Math.hypot(P.getX(i), P.getZ(i)) - D.DENTRO + .5) / (D.FORA - D.DENTRO + 1)); const v = new THREE.Mesh(geo, luz(0xff3a2a, op)); v.material.map = veu; v.position.y = y; v.renderOrder = 2; g.add(v); u.veus.push([v, op]); }
    /* a luz do poço lambe as duas beiras do chão */
    for (const [r0, r1, inv] of [[D.FORA, D.FORA + 7, 0], [D.DENTRO - 6, D.DENTRO, 1]]) { const geo = new THREE.RingGeometry(r0, r1, 96, 3).rotateX(-PI / 2), P = geo.attributes.position, C = []; for (let i = 0; i < P.count; i++) { const t = (Math.hypot(P.getX(i), P.getZ(i)) - r0) / (r1 - r0), q = inv ? t : 1 - t; C.push(q * q * .62, q * q * .07, q * q * .05); } geo.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); const o = new THREE.Mesh(geo, luz(0xffffff, .8)); o.material.vertexColors = true; o.material.polygonOffset = true; o.material.polygonOffsetFactor = -2; o.position.y = .02; o.renderOrder = 1; g.add(o); }
  }
  /* laje escura encaixada, com um veio vermelho de vez em quando */
  const laje = () => tela(512, 512, (x, w, h) => { const rd = sorteio(77), n = 6, q = w / n; x.fillStyle = '#100a10'; x.fillRect(0, 0, w, h); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const v = 58 + rd() * 22, X = i * q + (j % 2 ? q / 2 : 0); for (const dx of [0, -w]) { x.fillStyle = `rgb(${v + 2},${v},${v + 8})`; x.fillRect(X + dx + 2, j * q + 2, q - 4, q - 4); x.fillStyle = 'rgba(255,240,240,.07)'; x.fillRect(X + dx + 2, j * q + 2, q - 4, 3); x.fillStyle = 'rgba(0,0,0,.3)'; x.fillRect(X + dx + 2, j * q + q - 6, q - 4, 4); } }
    for (let k = 0; k < 900; k++) { x.fillStyle = `rgba(${rd() < .5 ? '0,0,0' : '210,190,200'},${.03 + rd() * .06})`; x.fillRect(rd() * w, rd() * h, 2 + rd() * 14, 1 + rd() * 2); } });

  /* 2 · o lado de fora: a estrada, as placas, os restos de quem tentou, a ponte */
  function deFora(S, u) {
    const { g } = S, m = u.m, O = obra(), { p, em } = O, rd = sorteio(4242);
    /* estrada de laje do arco até a ponte */
    for (let z = 79; z < 107; z += 1.5) for (let k = 0; k < 4; k++) p(caixa, (k + Math.round(z * 2 / 3)) % 3 ? m.pd : m.pp, (k - 1.5) * 2.3 + rd() * .15, -.03, z + rd() * .1, 2.2, .14, 1.42, 0, (rd() - .5) * .05, 0);
    for (const z of [101, 94, 86.5]) for (const s of [-1, 1]) { em(s * 6.4, 0, z, 0, 1, () => poste(p, m)); u.ob(s * 6.4, z, .5); }
    for (const s of [-1, 1]) { em(s * 10.4, 0, 80.6, 0, 1.15, () => estandarte(p, m, 8)); u.ob(s * 10.4, 80.6, .5); }
    /* o aviso: duas pedras com o emblema e o recado escrito */
    const txt = tela(512, 384, (x, w, h) => { x.fillStyle = '#17141a'; x.fillRect(0, 0, w, h); x.strokeStyle = '#8a90a0'; x.lineWidth = 10; x.strokeRect(12, 12, w - 24, h - 24); x.textAlign = 'center'; x.fillStyle = '#ff4a50'; x.font = 'bold 62px Georgia'; x.fillText('ALTO!', w / 2, 92); x.fillStyle = '#e8e2dc'; x.font = 'bold 40px Georgia'; x.fillText('ESTE CRISTAL', w / 2, 164); x.fillText('TEM DONO', w / 2, 212); x.fillStyle = '#c8bcb8'; x.font = 'italic 32px Georgia'; x.fillText('Da ponte para lá,', w / 2, 278); x.fillText('ninguém passa.', w / 2, 320); });
    for (const s of [-1, 1]) { const ry = -s * .32; em(s * 14.4, 0, 85, ry, 1, () => { p(caixa, m.mu2, 0, .3, 0, 4.6, .6, 1.5); p(placa([[-2, 0], [2, 0], [1.75, 4.6], [0, 5.4], [-1.75, 4.6]], .7, .08), m.mu, 0, .5, 0); emblema(p, m.pr, m.rub, 0, 4.75, .5, 1.1); for (const q of [-1, 1]) p(cil8, m.pr, q * 1.95, 2.4, .1, .09, 4, .09); }); const t = new THREE.Mesh(new THREE.PlaneGeometry(3.3, 2.5), new THREE.MeshLambertMaterial({ map: txt, emissive: 0xffffff, emissiveMap: txt, emissiveIntensity: .35 })), [sx, cx] = [Math.sin(ry), Math.cos(ry)]; t.position.set(s * 14.4 + sx * .47, 2.55, 85 + cx * .47); t.rotation.y = ry; g.add(t); u.ob(s * 14.4 - cx * 1.3, 85 + sx * 1.3, 1.1); u.ob(s * 14.4, 85, 1.1); u.ob(s * 14.4 + cx * 1.3, 85 - sx * 1.3, 1.1); }
    /* armas largadas por quem tentou passar, e flechas fincadas no chão */
    const larga = [[-3.4, 81.5, .5], [4.2, 83, -.4], [-9.5, 88, .3], [10, 90.5, .6], [-15, 82, -.5], [16.5, 81.5, .4], [2.2, 88.5, .2]];
    for (const [x, z, q] of larga) em(x, 0, z, rd() * 6, 1, () => { p(placa([[-.07, 0], [.07, 0], [.06, 1.1], [0, 1.3], [-.06, 1.1]], .02, .01), m.aco, 0, -.25, 0, 1, 1, 1, q * .4, 0, q); p(caixa, m.fe, -Math.sin(q) * 1.05, 1.0, 0, .4, .07, .07, q * .4, 0, q); p(cil8, m.md, -Math.sin(q) * 1.2, 1.17, 0, .035, .3, .035, q * .4, 0, q); });
    for (const [x, z] of [[-7, 84], [7.5, 87], [-18, 84.5]]) p(torno([[0, .1], [.4, .07], [.62, 0]], 12), m.fe, x, .06, z, 1, 1, 1, .2, 0, .15);
    for (let k = 0; k < 46; k++) { const x = (rd() - .5) * (k < 30 ? 11 : 26), z = k < 30 ? 64 + rd() * 14 : 80 + rd() * 5; p(cil, m.md, x, .3, z, .018, .75, .018, -.5 + (rd() - .5) * .3, 0, (rd() - .5) * .5); p(caixa, m.rub2, x + .02, .62, z - .17, .1, .16, .02, -.5, rd() * 3, 0); }
    /* a ponte única: tabuleiro, arcos embaixo, muretas baixas com pontas e correntes */
    for (let z = 61.9; z < 78.2; z += 1.36) for (let k = 0; k < 6; k++) p(caixa, (k + Math.round(z)) % 3 ? m.mu : m.mu2, (k - 2.5) * 2.34, -.42, z, 2.28, .92, 1.33);
    for (const s of [-1, 1]) { p(caixa, m.fe, s * 7.0, -.35, 70, .55, 1.5, 17); p(caixa, m.fe, s * 7.0, .42, 70, .3, .16, 16.6); for (let k = 0; k < 9; k++) { const z = 62.2 + k * 1.95; p(caixa, m.fe2, s * 7.0, .4, z, .42, 1, .42); p(ponta, m.fe, s * 7.0, 1.25, z, .17, .75, .17, 0, PI / 4, 0); } p(afila([[s * 5.4, -13, 61.4], [s * 5.4, -4.4, 65.6], [s * 5.4, -1.6, 70], [s * 5.4, -4.4, 74.4], [s * 5.4, -13, 78.6]], .9, .9, 16, 6), m.mu2); }
    for (const [x, z] of [[-7.7, 79.2], [7.7, 79.2], [-7.7, 61.9], [7.7, 61.9]]) { em(x, 0, z, 0, 1, () => { p(caixa, m.mu, 0, 1.6, 0, 1.5, 3.2, 1.5); p(caixa, m.fe, 0, 3.3, 0, 1.8, .3, 1.8); p(ponta, m.fe2, 0, 4.1, 0, .9, 1.4, .9, 0, PI / 4, 0); p(GEO.crystal, m.rub, 0, 2.2, .78, 1.3, 2.2, .5); p(GEO.crystal, m.rub, 0, 2.2, -.78, 1.3, 2.2, .5); }); u.ob(x, z, .95); }
    const ms = O.fim(.4); ms.frustumCulled = true; g.add(ms); ms.geometry.computeBoundingSphere();
    /* arco de saída */
    const A = obra(), z0 = D.ARCO; for (const s of [-1, 1]) { A.p(caixa, m.mu, s * 2.3, 2.4, z0, 1, 4.8, 1); A.p(caixa, m.mu2, s * 2.3, .3, z0, 1.4, .6, 1.4); u.ob(s * 2.3, z0, .7); } A.p(placa([[-3.1, 0], [3.1, 0], [2.4, 1.1], [0, 1.9], [-2.4, 1.1]], 1, .06), m.mu, 0, 4.7, z0); A.p(GEO.crystal, B(0x8ad0ff), 0, 5.6, z0 - .6, 1.6, 2.2, .6); g.add(A.fim(.4));
    S.luz = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 4.6), new THREE.MeshBasicMaterial({ color: 0x7ac8ff, transparent: true, opacity: .6, toneMapped: false, side: DUPLO, depthWrite: false })); S.luz.position.set(0, 2.3, z0 - .1); g.add(S.luz);
  }

  /* 3 · a fortaleza: muralha, torres com garras, portão e a sede lá dentro */
  /* faces retas: a parede de blocos precisa de um lado reto para as juntas em pé aparecerem */
  const reta = geo => { const q = geo.index ? geo.toNonIndexed() : geo; q.computeVertexNormals(); return q; };
  const garraTopo = (p, m, y, k) => { for (let j = 0; j < 4; j++) { const a = j * PI / 2 + PI / 4, s = Math.sin(a), c = Math.cos(a); p(afila([[s * 2.7 * k, y - .4, c * 2.7 * k], [s * 3.5 * k, y + 1.9 * k, c * 3.5 * k], [s * 2.4 * k, y + 4.2 * k, c * 2.4 * k], [s * .75 * k, y + 5.2 * k, c * .75 * k]], .5 * k, .06 * k, 10, 5), m.fe); } p(GEO.crystal, m.rub, 0, y + 2.5 * k, 0, 5.2 * k, 9.5 * k, 5.2 * k); };
  function fortaleza(S, u) {
    const { g } = S, m = u.m, F = obra(), T = obra(), R0 = D.MURO, H = D.ALTO, abre = Math.asin((D.PORTAO + 2.4) / R0);
    const perfil = [[R0 + 2.6, 0], [R0 + 1.9, 1.4], [R0 + 1.35, 2], [R0 + 1.1, H - 1.4], [R0 + 2.0, H - .7], [R0 + 2.0, H + .9], [R0 + 1.45, H + .9], [R0 + 1.45, H], [R0 - 1.5, H], [R0 - 1.5, H - .5], [R0 - 1.3, 0]].map(([r, y]) => new THREE.Vector2(r, y));
    /* a frente (sul) numa malha, o resto noutra: o que está atrás da câmera não se desenha */
    const lado = a => Math.cos(a) > .12 ? F : T;
    F.p(reta(new THREE.LatheGeometry(perfil, 9, abre, PI * .46 - abre)), m.mu); F.p(reta(new THREE.LatheGeometry(perfil, 9, T2 - PI * .46, PI * .46 - abre)), m.mu); T.p(reta(new THREE.LatheGeometry(perfil, 26, PI * .46, T2 - PI * .92)), m.mu);
    for (let k = 0; k < 96; k++) { const a = (k + .5) / 96 * T2, q = Math.min(a, T2 - a); if (q < abre + .02) continue; const [x, z] = giro(R0 + 1.72, a); lado(a).p(caixa, k % 2 ? m.mu : m.mu2, x, H + 1.35, z, 1.3, .95, .56, 0, a, 0); }
    for (let k = 0; k < 32; k++) { const a = (k + .5) / 32 * T2, q = Math.min(a, T2 - a); if (q < abre + .05) continue; const O = lado(a), [x, z] = giro(R0 + 1.9, a);
      O.em(x, 0, z, a, 1, () => { if (k % 2) { O.p(caixa, m.mu2, 0, 3.6, .3, 1.5, 7.2, 1.7); O.p(caixa, m.mu, 0, 7.4, .1, 1.7, .5, 1.5); O.p(ponta, m.fe, 0, 5.4, 1.55, .3, 1.7, .3, PI / 2.6, 0, 0); } else { O.p(pano(2.2, 5.6, .03, .25, 2, 3 + k % 4), m.ct, 0, 8.6, -.2, 1, 1, 1, .06); emblema(O.p, m.pr, m.rub, 0, 5.8, .12, 1.7); O.p(cil8, m.pr, 0, 8.65, -.1, .08, 2.7, .08, 0, 0, PI / 2); } for (const s of [-1, 1]) O.p(caixa, m.rub2, s * 2.25, 5.2, -.62, .16, 1.5, .3); }); }
    /* oito torres redondas, cada uma com um cristal preso em garras */
    for (let k = 0; k < 8; k++) { const a = (k + .5) / 8 * T2, O = lado(a), [x, z] = giro(R0 + .6, a); O.em(x, 0, z, a, 1, () => { O.p(reta(torno([[4.7, 0], [4.3, 1.6], [3.7, 2.4], [3.5, 12.4], [4.3, 13.4], [4.3, 15.2], [3.8, 15.2], [3.8, 14.4], [0, 14.4]], 12)), m.mu); O.p(aro(.05, 18), m.fe, 0, 4, 0, 3.8, 3.8, 3.8); O.p(aro(.05, 18), m.fe, 0, 10.6, 0, 3.7, 3.7, 3.7); for (let j = 0; j < 8; j++) { const b = j / 8 * T2; O.p(caixa, m.mu2, Math.sin(b) * 4.05, 15.7, Math.cos(b) * 4.05, 1.3, 1, .6, 0, b, 0); } for (const b of [-.7, 0, .7]) { O.p(caixa, m.rub, Math.sin(b) * 3.55, 7.6, Math.cos(b) * 3.55, .4, 2, .25, 0, b, 0); O.p(caixa, m.fe2, Math.sin(b) * 3.6, 6.4, Math.cos(b) * 3.6, .8, .25, .4, 0, b, 0); } emblema(O.p, m.pr, m.rub, 0, 11.7, 3.75, 1.7); garraTopo(O.p, m, 15.2, 1); }); }
    /* o portão: dois torreões quadrados, a padieira com o emblema e as folhas de ferro fechadas */
    const zp = R0 + 1.6; for (const s of [-1, 1]) F.em(s * (D.PORTAO + 3), 0, zp - .4, 0, 1, () => { F.p(caixa, m.mu2, 0, .8, .2, 6.6, 1.6, 7); F.p(caixa, m.mu, 0, 7.4, 0, 5.8, 13.2, 6); F.p(caixa, m.mu2, 0, 14.4, 0, 6.8, 1.1, 7); for (let j = 0; j < 4; j++) for (const q of [-1, 1]) F.p(caixa, m.mu, (j - 1.5) * 1.95, 15.4, q * 3.1, 1.05, 1.0, .7); for (const y of [5.6, 10.6]) { F.p(caixa, m.rub, 0, y, 3.02, .55, 2.3, .2); F.p(caixa, m.fe2, 0, y - 1.45, 3.1, 1.3, .3, .5); } F.p(caixa, m.fe, 0, 8.2, 3.0, 5.9, .35, .3); for (const q of [-1, 1]) F.p(caixa, m.mu2, q * 2.6, 7.3, 3.1, .8, 12.6, .8); garraTopo(F.p, m, 14.9, .72); });
    F.p(caixa, m.mu, 0, 11.7, zp - .6, D.PORTAO * 2 + .6, 3.6, 4.6); F.p(caixa, m.mu2, 0, 13.6, zp - .6, D.PORTAO * 2 + .8, .8, 5.2); for (let j = 0; j < 6; j++) F.p(caixa, m.mu, (j - 2.5) * 1.8, 14.4, zp + 1.6, 1, .9, .6); emblema(F.p, m.pr, m.rub, 0, 11.7, zp + 1.85, 3.0);
    const porta = obra(); for (const s of [-1, 1]) { porta.p(placa([[0, 0], [D.PORTAO, 0], [D.PORTAO, 9.4], [0, 10.6]].map(([x, y]) => [x * s, y]), .5, .05), m.po, 0, 0, zp + .5); for (let j = 0; j < 5; j++) { porta.p(caixa, m.fe, s * D.PORTAO / 2, 1 + j * 2, zp + .85, D.PORTAO - .3, .34, .22); for (let i = 0; i < 5; i++) porta.p(ponta, m.pr, s * (.6 + i * .98), 1 + j * 2, zp + 1.05, .13, .35, .13, PI / 2, 0, 0); } porta.p(caixa, m.fe, s * .28, 5, zp + .9, .3, 9.6, .3); if (s > 0) porta.p(caixa, m.rub, 0, 5, zp + .84, .12, 9.4, .12); porta.p(aro(.12, 16), m.pr, s * 1.0, 4.1, zp + 1.16, .5, .5, .5, PI / 2, 0, 0); } emblema(porta.p, m.pr, m.rub, 0, 6.6, zp + 1.25, 2.8); const mp = porta.fim(.4, { corte: [.1, .26] }); mp.castShadow = false; g.add(mp); S.porta = mp;
    /* a sede da Corporação, atrás do cristal: blocos altos em meia-lua, com janelas acesas */
    const sede = [[PI, 26.5, 11, 25, 7], [PI - .46, 26.5, 9, 20, 7], [PI + .46, 26.5, 9, 20, 7], [PI - .88, 27, 8, 15.5, 6], [PI + .88, 27, 8, 15.5, 6]];
    sede.forEach(([a, r, w, h, d], i) => { const [x, z] = giro(r, a); T.em(x, 0, z, a + PI, 1, () => { T.p(caixa, m.mu, 0, h / 2, 0, w, h, d); T.p(caixa, m.mu2, 0, 1, 0, w + 1, 2, d + 1); for (const y of [h * .36, h * .68, h]) T.p(caixa, m.fe, 0, y, 0, w + .6, .5, d + .6); for (const s of [-1, 0, 1]) { T.p(caixa, m.mu2, s * (w / 2 - .3), h / 2, d / 2, .9, h, .9); if (s) for (let y = 4; y < h - 2; y += 3.1) T.p(caixa, i % 2 ? m.jan : m.rub, s * w * .24, y, d / 2 + .06, w * .14, 1.7, .16); } T.p(pano(w * .3, h * .46, .02, .3, 2, 5), m.ct, 0, h * .93, d / 2 + .55); emblema(T.p, m.pr, m.rub, 0, h * .74, d / 2 + .75, w * .27); garraTopo(T.p, m, h + .4, i ? .75 : 1.1); }); });
    for (const O of [F, T]) { const ms = O.fim(.4); ms.frustumCulled = true; ms.castShadow = false; /* a sombra da muralha escurecia o pátio inteiro */ g.add(ms); }
  }

  /* 4 · o cristal negro, remontado e preso */
  function cristal(S, u) {
    const { g } = S, m = u.m, rd = sorteio(666), C = new THREE.Group(), O = obra(), neg = M(0x0c080e, { tx: 'metal', puro: true, emissive: 0x24040a, emissiveIntensity: .6 }), neg2 = M(0x170b13, { tx: 'metal', puro: true, emissive: 0x340810, emissiveIntensity: .6 }), fogo = B(0xff2a34), claro = B(0xff8a7a);
    /* fatias: [altura de baixo, altura de cima, raio de baixo, raio de cima, desvio x, z, giro, tombo] */
    const FAT = [[0, 4.6, 1.2, 4.6, 0, 0, 0, 0], [5.0, 9.4, 4.7, 5.4, .35, -.2, .14, .03], [9.9, 15.4, 5.4, 5.2, -.4, .25, -.1, -.04], [16.0, 20.6, 5.1, 4.4, .45, .15, .2, .05], [21.2, 26.0, 4.3, 3.1, -.3, -.3, -.16, -.05], [26.7, 31.2, 2.9, 1.5, .4, .2, .3, .08], [31.9, 36, 1.35, 0, .1, .1, .1, .05]];
    FAT.forEach(([y0, y1, r0, r1, x, z, ry, rz], i) => { const h = y1 - y0, geo = molda(new THREE.CylinderGeometry(r1, r0, h, 7, 2), v => { const a = Math.atan2(v.x, v.z); v.y += Math.sin(a * 2.3 + i * 1.7) * .3 * (Math.abs(v.y) > h * .4 ? 1 : 0); const k = 1 + Math.sin(a * 3.1 + i + v.y) * .05; v.x *= k; v.z *= k; }).toNonIndexed(); geo.computeVertexNormals(); O.p(geo, i % 2 ? neg2 : neg, x, 3 + (y0 + y1) / 2, z, 1, 1, 1, 0, ry, rz); if (i < FAT.length - 1) O.p(cil8, fogo, x * .5, 3 + y1 + .28, z * .5, r1 * .86, .9, r1 * .86, 0, ry, 0);
      for (let k = 0; k < 7; k++) { const a = (k + .5) / 7 * T2 + ry, q0 = r0 * 1.005, q1 = r1 * 1.005; if (k % 2 === i % 2) O.p(afila([[x + Math.sin(a) * q0, 3 + y0 + .2, z + Math.cos(a) * q0], [x + Math.sin(a) * (q0 + q1) / 2, 3 + (y0 + y1) / 2, z + Math.cos(a) * (q0 + q1) / 2], [x + Math.sin(a) * q1, 3 + y1 - .2, z + Math.cos(a) * q1]], .05, .05, 4, 4), m.rub2); } });
    /* a linha vermelha que corta o cristal de cima a baixo (livro I), virada para a ponte */
    const lin = [[-1.3, 5.2, 3.5], [.7, 8.6, 4.75], [-.6, 12.4, 5.45], [1.3, 16.2, 5.15], [-.3, 20.2, 5.0], [.9, 24.4, 4.25], [-.2, 28.6, 3.5], [.6, 32.4, 2.3], [.1, 36.2, 1.0]]; O.p(afila(lin, .2, .1, 44, 5, q => .6 + .6 * Math.abs(Math.sin(q * 21))), fogo); O.p(afila(lin.map(([x, y, z]) => [x, y, z + .1]), .08, .04, 44, 4), claro); for (const [i, dx, dy] of [[1, 2.4, 1.6], [3, -2.6, 1.8], [4, 2.2, 2], [6, -1.6, 1.4]]) { const [x, y, z] = lin[i]; O.p(afila([[x, y, z], [x + dx * .5, y + dy * .3, z - .1], [x + dx, y + dy, z - .75]], .12, .02, 8, 4), fogo); }
    const mc = O.fim(.3); mc.castShadow = false; C.add(mc); C.scale.set(1.62, 1, 1.62); C.position.y = 11;
    /* as garras, os colares de ferro e o chão da máquina */
    const Q = obra(); for (const [r, y, h] of [[13, .5, 1], [10.5, 1.4, .9], [8, 2.2, .8]]) { Q.p(new THREE.CylinderGeometry(r, r + .5, h, 12), m.mu2, 0, y, 0); Q.p(aro(.02, 24), m.rub2, 0, y + h / 2 + .02, 0, r - .35, r - .35, r - .35); }
    for (let k = 0; k < 6; k++) { const a = (k + .5) / 6 * T2, s = Math.sin(a), c = Math.cos(a); Q.p(afila([[s * 11.5, 0, c * 11.5], [s * 14.4, 8, c * 12.2], [s * 10.4, 16, c * 10.4], [s * 7.4, 21, c * 7.4], [s * 5.2, 23.4, c * 5.2]], 1.15, .2, 16, 6), m.fe); for (let j = 0; j < 4; j++) { const y = 3 + j * 4.2, r = 12 - (j > 1 ? (j - 1) * .7 : 0); Q.p(cil8, m.fe2, s * r, y, c * r, 1.3, .35, 1.3); } Q.p(ponta, m.fe2, s * 4.9, 23.5, c * 4.9, .5, 2, .5, PI / 2 * -c, 0, PI / 2 * s); Q.p(GEO.crystal, m.rub, s * 12.9, 9, c * 12.9, 2.4, 3.6, 2.4); }
    for (const [r, y] of [[7.2, 14], [6.6, 21.5]]) { Q.p(aro(.075, 30), m.fe, 0, y, 0, r, r, r); Q.p(aro(.03, 30), m.rub2, 0, y + .55, 0, r + .15, r, r + .15); for (let k = 0; k < 12; k++) { const a = k / 12 * T2; Q.p(caixa, m.fe2, Math.sin(a) * r, y, Math.cos(a) * r, 1, 1.3, 1.3, 0, a, 0); } }
    const mq = Q.fim(.36); mq.castShadow = false; mq.scale.set(1.5, 1.32, 1.5); g.add(mq);
    const W = obra();
    /* correntes das oito torres até o colar de cima */
    for (let k = 0; k < 8; k++) { const a = (k + .5) / 8 * T2, [x0, z0] = giro(33, a), [x1, z1] = giro(10.6, a), n = TOUCH ? 15 : 22; for (let j = 0; j <= n; j++) { const t = j / n, y = 15.4 + (28.4 - 15.4) * t - Math.sin(t * PI) * 3.4; W.p(elo, j % 2 ? m.fe : m.fe2, x0 + (x1 - x0) * t, y, z0 + (z1 - z0) * t, .5, .82, .5, PI / 2 - .25 * (1 - 2 * t), a, j % 2 ? PI / 2 : 0); } }
    const mw = W.fim(.36); mw.castShadow = false; g.add(mw);
    /* pedaços que ainda não encaixaram, girando em volta */
    const P = obra(); for (let k = 0; k < 30; k++) { const a = rd() * T2, r = 7.5 + rd() * 6, y = 15 + rd() * 24, q = .35 + rd() * .95; P.p(k % 3 ? ponta : GEO.crystal, k % 4 ? neg2 : m.cris, Math.sin(a) * r, y, Math.cos(a) * r, q * (k % 3 ? .8 : 4), q * (k % 3 ? 2.6 : 6), q * (k % 3 ? .8 : 4), rd() * 3, rd() * 3, rd() * 3); } const mf = P.fim(.3); mf.castShadow = false; C.add(mf); g.add(C);
    /* claridade em volta (sempre de frente para a câmera) e os fios de luz que vão para as torres */
    const hal = new THREE.Sprite(new THREE.SpriteMaterial({ map: tela(128, 128, x => { const im = x.createImageData(128, 128); for (let j = 0; j < 128; j++) for (let i = 0; i < 128; i++) { const d = Math.min(1, Math.hypot(i - 63.5, j - 63.5) / 63), v = Math.pow(1 - d, 2.4) * 255, o = (j * 128 + i) * 4; im.data[o] = im.data[o + 1] = im.data[o + 2] = v; im.data[o + 3] = 255; } x.putImageData(im, 0, 0); }), color: 0xff2838, transparent: true, opacity: .4, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, toneMapped: false })); hal.position.set(0, 33, 0); hal.scale.set(96, 104, 1); g.add(hal);
    const fx = []; for (let k = 0; k < 8; k++) { const a = (k + .5) / 8 * T2, [x, z] = giro(D.MURO + .6, a), A = V(0, 31, 0), Bp = V(x, 17.8, z), d = Bp.clone().sub(A), c = new THREE.CylinderGeometry(.13, .13, d.length(), 5, 1, true); c.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().normalize())); c.translate((A.x + Bp.x) / 2, (A.y + Bp.y) / 2, (A.z + Bp.z) / 2); fx.push(c); }
    let np = 0; for (const c of fx) np += c.attributes.position.count; const fp = new Float32Array(np * 3), fi = []; let o = 0; for (const c of fx) { fp.set(c.attributes.position.array, o * 3); for (const i of c.index.array) fi.push(i + o); o += c.attributes.position.count; } const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.BufferAttribute(fp, 3)); fg.setIndex(fi); const feixes = new THREE.Mesh(fg, luz(0xff4a50, .5)); g.add(feixes);
    S.cristal = { C, mc, mf, hal, feixes };
  }
  /* brasas subindo do poço */
  function brasas(S, u) {
    const n = TOUCH ? 90 : 150, P = new Float32Array(n * 3), V0 = [], rd = sorteio(9); for (let i = 0; i < n; i++) V0.push([D.DENTRO + 1 + rd() * (D.FORA - D.DENTRO - 2), rd() * T2, rd() * 40, 2 + rd() * 4, rd() * 6]); const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(P, 3)); const pt = new THREE.Points(geo, new THREE.PointsMaterial({ map: u.brilho, color: 0xff6a3a, size: .7, transparent: true, opacity: .9, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); pt.frustumCulled = false; S.g.add(pt);
    return t => { for (let i = 0; i < n; i++) { const [r, a, y, v, f] = V0[i], h = (y + t * v) % 36; P[i * 3] = Math.sin(a + Math.sin(t * .3 + f) * .02) * r; P[i * 3 + 1] = h - 18; P[i * 3 + 2] = Math.cos(a + Math.sin(t * .3 + f) * .02) * r; } geo.attributes.position.needsUpdate = true; };
  }
  /* monta tudo. u: { ob(x, z, r), pedra (textura de pedra partida), brilho (textura redonda) } */
  function monta(S, u) {
    u.m = mats(); caverna(S, u); deFora(S, u); fortaleza(S, u); cristal(S, u); const sobe = brasas(S, u), { g } = S;
    g.add(new LuzC(0xc2bccc, 0x4a2028, .92));
    const lz = (cor, f, al, x, y, z) => { const l = new LuzP(cor, f, al, 1.2); l.position.set(x, y, z); g.add(l); return l; };
    const l0 = lz(0xff5a50, 1.5, 90, 0, 30, 16); lz(0xffe6d8, .9, 44, 0, 8, 96); lz(0xffd8d0, 1.5, 70, 0, 26, 62); for (const a of [PI * .5, PI, PI * 1.5]) { const [x, z] = giro(90, a); lz(0xffb8a8, 1.0, 66, x, 14, z); }
    /* dt e força (0 sossego, 1 alarme) */
    return (t, forca) => { const q = Math.pow(.5 + .5 * Math.sin(t * (1.5 + forca * 1.6)), 3), { C, mf, hal, feixes } = S.cristal; mf.rotation.y = t * .09; mf.position.y = Math.sin(t * .5) * .5; C.position.y = 11 + Math.sin(t * .7) * .16; hal.material.opacity = .42 + q * .3 + forca * .08; feixes.material.opacity = .25 + q * .5; l0.intensity = 1.1 + q * .9; u.rio.offset.set(t * .012, t * .02); u.veus.forEach(([v, op], i) => { v.material.opacity = op * (.85 + .25 * Math.sin(t * .8 + i * 2)); }); sobe(t); };
  }
  return { D, POSES, FOTOS, moldes, fotografa, tropa, emblema, aplica, monta, giro };
})();

/* 🔴 o portal no Limiar: um pedaço da mesma fortaleza (a moldura, a placa e o véu são os de todos os portais, limiar_pecas.js) */
if (typeof CenaCarmesim !== 'undefined' && CenaCarmesim && typeof Limiar3D !== 'undefined') {
  const { M, B, GEO, afila, torno, aro, pano } = Pintura3D, PI = Math.PI, cx = GEO.box, cone = GEO.cone;
  Limiar3D.OBS.carmesim = [[4.75, .6, 1.15], [4.75, -.6, 1.15]]; Limiar3D.FOGO.carmesim = []; Limiar3D.TOPO.carmesim = 16.4;
  Limiar3D.FACH.carmesim = (o, r) => {
    const A = M(0x86829a, { tx: 'bloco' }), P = M(0x716c84, { tx: 'pedra' }), C = M(0x9c97ae, { tx: 'pedra' }), E = M(0x4a4658, { tx: 'pedra' }), FE = M(0x454757, { tx: 'metal' }), PR = M(0xb8becc, { tx: 'metal' }), RU = B(0xff2a3a), CT = M(0xb81428, { tx: 'pano', side: THREE.DoubleSide });
    Limiar3D.escada(o, [C, P, E], 0xff3a48, r); o.p(Limiar3D.murada([[4.2, 0], [4.2, 10.7], [-4.2, 10.7], [-4.2, 0]], 1.5), A); Limiar3D.moldura(o, [C, P], { g: .62, prof: 1.76, n: 9 }); Limiar3D.contorna(o, RU, .34, .04, .92); Limiar3D.contorna(o, E, .78, .09, .82);
    o.p(cx, C, 0, 10.8, 0, 8.6, .3, 2.0); for (let i = 0; i < 6; i++) for (const z of [-.72, .72]) o.p(cx, i % 2 ? P : A, -3.25 + i * 1.3, 11.35, z, .78, .8, .42);
    /* pontas da grade erguida, no alto da passagem */ for (let i = -3; i <= 3; i++) { const y = 8.55 - Math.abs(i) * .28; o.p(cx, FE, i * .5, y, 0, .12, 1.1, .12); o.p(cone, PR, i * .5, y - .72, 0, .13, .4, .13, PI); } o.p(cx, FE, 0, 8.1, 0, 3.4, .12, .16);
    /* duas torres com as garras e o cristal, iguais às da muralha */
    for (const s of [-1, 1]) o.em(s * 4.75, 0, 0, 0, 1, () => { o.p(cx, E, 0, .5, 0, 2.7, 1.1, 2.9); o.p(cx, A, 0, 6.2, 0, 2.1, 11.4, 2.3); for (const y of [3.6, 8.2]) o.p(cx, FE, 0, y, 0, 2.24, .24, 2.44); o.p(cx, C, 0, 12.0, 0, 2.6, .5, 2.8); for (const x of [-.85, .85]) for (const z of [-.95, .95]) o.p(cx, P, x, 12.6, z, .7, .75, .7);
      for (let j = 0; j < 4; j++) { const a = j * PI / 2 + PI / 4, sn = Math.sin(a), c = Math.cos(a); o.p(afila([[sn * .8, 12.2, c * .8], [sn * 1.25, 13.2, c * 1.25], [sn * .85, 14.4, c * .85], [sn * .2, 15.0, c * .2]], .2, .03, 9, 5), FE); } o.p(GEO.crystal, RU, 0, 13.6, 0, 2.0, 3.8, 2.0);
      for (const z of [-1, 1]) { o.em(0, 0, z * 1.2, z > 0 ? 0 : PI, 1, () => { o.p(pano(1.25, 4.2, .03, .2, 2, 4), CT, 0, 7.9, .1); CenaCarmesim.emblema(o.p, PR, RU, 0, 6.1, .24, .95); o.p(cx, RU, 0, 10.1, .02, .3, 1.5, .08); }); } });
    for (const z of [-1, 1]) o.em(0, 9.75, z * .98, z > 0 ? 0 : PI, 1, () => CenaCarmesim.emblema(o.p, PR, RU, 0, 0, 0, 1.9));
    /* corrente grossa de torre a torre */ for (const z of [-1, 1]) Limiar3D.corrente(o, [-3.7, 7.6, z * 1.15], [3.7, 7.6, z * 1.15], -1.4, 26, FE, .13);
  };
  if (typeof Gente3D !== 'undefined' && Gente3D.GENTE['povo_Guarda da Corporação']) Gente3D.GENTE.carmesim = Gente3D.GENTE['povo_Guarda da Corporação'];
}
