// =====================================================================
//  ⚒️ A Ferraria do Doran, em Solmira (23/12; o Rone: "ele tinha que ter uma barraca ou loja de ferraria mesmo,
//  inclusive precisa melhorar a animação dele"). Criado para o jogo, não está no livro.
//   - a oficina é a peça 'ferraria' de casas3d.js; aqui ficam o lugar dela, a colisão, o fogo, o fole e a placa;
//   - o Doran é um modelo 3D com ossos e tem rotina: martela, esquenta a peça puxando o fole, tempera na água,
//     confere a lâmina e enxuga a testa. Se você chega perto e para, ele olha para você;
//   - o refino e o Despertar são filmados aqui dentro (forja.js chama refina()).
// =====================================================================
'use strict';
const Ferraria = (() => {
  const { M, B, GEO, LITM, V, afila, torno, molda, placa, faixa, domo, aro, assar, esqueleto } = Pintura3D, PI = Math.PI, DUPLO = THREE.DoubleSide;
  const LUGAR = { x: VIL.x - 15.6, z: VIL.z - 12.6, ang: .85 }, SEN = Math.sin(LUGAR.ang), COS = Math.cos(LUGAR.ang);
  const mundo = (lx, lz) => [LUGAR.x + lx * COS + lz * SEN, LUGAR.z - lx * SEN + lz * COS], local = (x, z) => { const dx = x - LUGAR.x, dz = z - LUGAR.z; return [dx * COS - dz * SEN, dx * SEN + dz * COS]; };
  const BIG = [-.3, .95], TOPO = .84;                     /* a bigorna (no chão da oficina) e a altura do tampo dela */

  // =====================================================================  o Doran
  const OSSOS = [['corpo', -1, 0, 0, 0], ['quadril', 0, 0, .62, 0], ['peito', 1, 0, .84, 0], ['cabeca', 2, 0, 1.3, .02], ['bracoD', 2, -.4, 1.2, 0], ['anteD', 4, -.5, .93, 0], ['maoD', 5, -.53, .67, .03], ['bracoE', 2, .4, 1.2, 0], ['anteE', 7, .5, .93, 0], ['maoE', 8, .53, .67, .03], ['pernaD', 1, -.17, .56, 0], ['peD', 10, -.18, .3, 0], ['pernaE', 1, .17, .56, 0], ['peE', 12, .18, .3, 0]];
  function monta(p) {
    const pele = M(0xd39a72, { tx: 'pele' }), camisa = M(0xe0d0ac, { tx: 'pano' }), calca = M(0x4b3b30, { tx: 'pano' }), bota = M(0x2c211b, { tx: 'pele' }), couro = M(0x7a4a28, { tx: 'pele' }), couroE = M(0x4e2e1a, { tx: 'pele' }), barba = M(0xb4521e, { tx: 'pano' }), barbaC = M(0xd4722e, { tx: 'pano' }), latao = M(0xd0a040, { tx: 'metal' }), aco = M(0x9aa2ac, { tx: 'metal' }), pau = M(0x9a7248, { tx: 'pano' }), preto = M(0x120c0a, { puro: true }), fuligem = M(0x6b4a38, { tx: 'pele' }), corado = M(0xd87a5a, { tx: 'pele' });
    /* pernas curtas e botas */
    for (const [s, L] of [[-1, 'D'], [1, 'E']]) { p('perna' + L, afila([[s * .16, .66, 0], [s * .175, .48, .01], [s * .18, .28, 0]], .17, .14, 5, 10), calca); p('pe' + L, afila([[s * .18, .34, 0], [s * .185, .2, 0], [s * .185, .05, 0]], .145, .135, 5, 10), bota); p('pe' + L, torno([[.15, .27], [.172, .3], [.168, .36], [.14, .37]], 12), couroE, s * .182, 0, 0); p('pe' + L, molda(new THREE.SphereGeometry(1, 14, 10), v => { v.y = Math.max(-.55, v.y); }), bota, s * .19, .07, .08, .135, .11, .215); p('pe' + L, GEO.box, latao, s * .185, .2, .14, .07, .06, .03); }
    /* tronco largo, barriga, avental de couro com bolso e alças */
    const oval = v => { v.z *= .84; }; p('quadril', molda(torno([[0, .5], [.25, .52], [.33, .6], [.36, .72], [.35, .86]], 22), oval), calca); p('peito', molda(torno([[.35, .78], [.385, .92], [.4, 1.06], [.37, 1.2], [.25, 1.31], [.13, 1.36]], 22), oval), camisa); p('peito', molda(torno([[.135, 1.3], [.18, 1.33], [.17, 1.38], [.12, 1.4]], 16), oval), camisa);
    const avental = (w0, w1, y0, y1, R0, R1) => molda(new THREE.BoxGeometry(1, 1, .02, 10, 6, 1), v => { const t = v.y + .5, R = R0 + (R1 - R0) * t, a = v.x * (w0 + (w1 - w0) * t) / R, r = R + (v.z > 0 ? .014 : -.01) + (1 - t) * .012 * Math.sin(v.x * 22); v.set(Math.sin(a) * r, y0 + (y1 - y0) * t, Math.cos(a) * r * .86); });
    p('peito', avental(.66, .42, .8, 1.22, .405, .385), couro); p('quadril', avental(.78, .72, .3, .84, .43, .4), couro); p('quadril', avental(.3, .3, .5, .7, .455, .435), couroE); p('quadril', torno([[.395, .77], [.41, .8], [.41, .85], [.39, .87]].map(([a, b]) => [a, b]), 24), couroE, 0, 0, 0, 1, 1, .87); p('quadril', GEO.box, latao, 0, .82, .365, .13, .1, .03); p('quadril', GEO.box, couroE, 0, .82, .378, .07, .045, .02);
    for (const s of [-1, 1]) { p('peito', afila([[s * .18, 1.2, .325], [s * .22, 1.33, .15], [s * .2, 1.35, -.05], [s * .12, 1.15, -.31], [s * .05, .9, -.345]], .03, .028, 12, 6), couroE); p('peito', GEO.sph, latao, s * .18, 1.2, .345, .028, .028, .015); }
    /* braços: manga arregaçada, antebraço forte, luva */
    for (const [s, L] of [[-1, 'D'], [1, 'E']]) { p('braco' + L, GEO.sph, camisa, s * .39, 1.2, 0, .155, .15, .15); p('braco' + L, afila([[s * .39, 1.2, 0], [s * .46, 1.08, 0], [s * .5, .94, 0]], .15, .125, 6, 10), camisa); p('braco' + L, new THREE.TorusGeometry(.115, .035, 6, 14).rotateX(PI / 2), camisa, s * .5, .945, 0, 1, 1.1, 1, 0, 0, -s * .25); p('ante' + L, afila([[s * .5, .96, 0], [s * .52, .84, .01], [s * .53, .7, .03]], .105, .082, 6, 10, t => 1 + .16 * Math.sin(Math.min(1, t * 1.5) * PI)), pele); p('ante' + L, torno([[.088, 0], [.1, .02], [.105, .11], [.094, .13]], 12), couroE, s * .53, .7, .028); p('mao' + L, GEO.sph, couroE, s * .53, .645, .035, .092, .1, .085); p('mao' + L, GEO.sph, couroE, s * .47, .655, .08, .035, .055, .035); for (let k = 0; k < 3; k++) p('mao' + L, GEO.sph, couroE, s * (.505 + k * .035), .575, .06, .028, .04, .035); }
    /* martelo na direita: o cabo continua o antebraço */
    p('maoD', new THREE.CylinderGeometry(.021, .026, .62, 8), pau, -.53, .44, .045); p('maoD', GEO.box, aco, -.53, .17, .045, .125, .12, .2); p('maoD', molda(new THREE.CylinderGeometry(.078, .066, .09, 8), v => v), aco, -.53, .17, .185, 1, 1, 1, PI / 2); p('maoD', molda(new THREE.CylinderGeometry(.066, .045, .1, 4), v => v), aco, -.53, .17, -.1, 1, 1, .7, PI / 2); p('maoD', GEO.box, latao, -.53, .235, .045, .06, .025, .06);
    /* tenaz na esquerda */
    for (const s of [-1, 1]) { p('maoE', afila([[.53 + s * .035, .7, .04], [.53 + s * .03, .5, .045], [.53 - s * .006, .32, .045], [.53 + s * .03, .2, .045], [.53 + s * .012, .11, .045]], .013, .013, 9, 5), aco); } p('maoE', GEO.sph, latao, .53, .33, .06, .022, .022, .014);
    /* cabeça: careca de couro na testa, barba ruiva grande, sobrancelha grossa, nariz de batata */
    p('cabeca', molda(new THREE.SphereGeometry(1, 24, 18), v => { if (v.y < -.2) v.x *= 1 - (-.2 - v.y) * .18; }), pele, 0, 1.63, 0, .31, .305, .295); for (const s of [-1, 1]) { p('cabeca', GEO.sph, pele, s * .312, 1.6, -.01, .05, .075, .045); p('cabeca', GEO.sph, preto, s * .108, 1.655, .268, .034, .052, .026); p('cabeca', GEO.sph, B(0xffffff), s * .1, 1.675, .291, .011, .014, .008); p('cabeca', afila([[s * .035, 1.735, .29], [s * .11, 1.765, .275], [s * .2, 1.73, .215]], .03, .014, 7, 6), barba); p('cabeca', GEO.sph, corado, s * .165, 1.575, .232, .05, .034, .022); }
    p('cabeca', GEO.sph, corado, 0, 1.595, .305, .058, .05, .055); p('cabeca', GEO.sph, fuligem, .2, 1.73, .2, .045, .022, .03, 0, .8, .5); p('cabeca', torno([[.302, 1.775], [.318, 1.78], [.31, 1.84], [.29, 1.845]], 26), couroE, 0, 0, 0, 1, 1, .955); for (let k = 0; k < 5; k++) { const a = (k - 2) * .4; p('cabeca', GEO.sph, latao, Math.sin(a) * .315, 1.81, Math.cos(a) * .3, .017, .017, .012); }
    p('cabeca', molda(new THREE.SphereGeometry(1, 20, 14), v => { const t = Math.max(0, -v.y); v.x *= 1 - t * .42; v.z = v.z * (1 - t * .3) + t * .16; if (v.y > .25 && v.z > .25) v.z *= .62; }), barba, 0, 1.43, .075, .275, .33, .235); for (let k = 0; k < 9; k++) { const u = (k - 4) / 4, L = .34 - Math.abs(u) * .15; p('cabeca', afila([[u * .22, 1.5, .2 - u * u * .09], [u * .2, 1.38, .295 - u * u * .07], [u * .13, 1.42 - L, .3 - u * u * .04], [u * .06, 1.33 - L, .25]], .062, .014, 9, 6), k % 2 ? barbaC : barba); }
    p('cabeca', torno([[.05, 0], [.06, .02], [.05, .045]], 10), latao, 0, 1.055, .262, 1, 1, .9); p('cabeca', GEO.sph, barbaC, 0, 1.025, .255, .045, .05, .04); for (const s of [-1, 1]) p('cabeca', afila([[0, 1.545, .315], [s * .09, 1.53, .315], [s * .19, 1.485, .255], [s * .235, 1.52, .2]], .042, .01, 9, 6), barbaC); for (const s of [-1, 1]) for (let k = 0; k < 3; k++) p('cabeca', afila([[s * .28, 1.74 - k * .05, -.02 - k * .06], [s * .31, 1.62 - k * .03, -.04 - k * .07], [s * .24, 1.46, -.06 - k * .06]], .055, .02, 6, 6), barba); p('cabeca', molda(new THREE.SphereGeometry(1, 18, 10), v => { if (v.z > -.1) v.z = -.1; if (v.y > .35) v.y = .35; }), barba, 0, 1.6, -.02, .318, .3, .31);
  }
  /* contorno escuro, como o dos outros moradores */
  const CONT = (() => { const m = new THREE.MeshBasicMaterial({ color: 0x140c0a, side: THREE.BackSide }); m.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n transformed += normalize(normal) * .016;'); }; m.customProgramCacheKey = () => 'contornoDoran'; return m; })();
  function boneco() {
    const K = assar('doran', OSSOS, monta, { det: 3.2 }), { sk, O } = esqueleto(K, !TOUCH), g = new THREE.Group(), ct = new THREE.SkinnedMesh(K.geo, CONT); ct.bind(sk.skeleton, sk.bindMatrix); g.add(sk, ct); sk.frustumCulled = ct.frustumCulled = false;
    const base = {}; for (const [n] of OSSOS) base[n] = O[n].position.clone();
    /* a peça que ele trabalha: lâmina na ponta da tenaz, da cor do calor */
    const pecaM = new THREE.MeshBasicMaterial({ color: 0xffa030, toneMapped: false }), peca = new THREE.Mesh(placa([[-.04, .1], [.04, .1], [.045, -.34], [0, -.44], [-.045, -.34]], .028, .006), pecaM); peca.position.set(0, -.58, .015); peca.rotation.y = PI / 2; O.maoE.add(peca);
    const brilho = new THREE.Sprite(new THREE.SpriteMaterial({ map: VFX_GLOW(), color: 0xff8a30, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false })); brilho.position.set(0, -.75, .02); brilho.scale.setScalar(.9); O.maoE.add(brilho);
    const sombra = new THREE.Mesh(new THREE.CircleGeometry(.55, 20).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: 0, transparent: true, opacity: .3, depthWrite: false })); sombra.position.y = .02; g.add(sombra);
    return { g, O, base, peca, pecaM, brilho };
  }
  let glowT = null; const VFX_GLOW = () => { if (glowT) return glowT; const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), r = x.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.3, 'rgba(255,255,255,.5)'); r.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = r; x.fillRect(0, 0, 64, 64); return (glowT = new THREE.CanvasTexture(c)); };

  // ---------------- poses: [rotação x, y, z] de cada osso. Braço: x negativo levanta para a frente; z puxa para o meio
  const PARADO = { quadril: [0, 0, 0], peito: [0, 0, 0], cabeca: [0, 0, 0], bracoD: [.06, 0, -.08], anteD: [-.2, 0, 0], maoD: [0, 0, 0], bracoE: [.06, 0, .08], anteE: [-.2, 0, 0], maoE: [0, 0, 0] };
  const SEGURA = { bracoE: [-.3, 0, -.46], anteE: [-.98, 0, 0], maoE: [-.17, 0, 0] };                                  /* a esquerda firma a peça na bigorna */
  const CIMA = { quadril: [0, .07, 0], peito: [-.09, .07, 0], cabeca: [.26, -.1, 0], bracoD: [-1.85, 0, .12], anteD: [-1.35, 0, 0], maoD: [-.45, 0, 0], bracoE: [-.24, 0, -.52], anteE: [-.98, 0, 0], maoE: [-.17, 0, 0] };
  const BATE = { quadril: [0, -.05, 0], peito: [.17, -.05, 0], cabeca: [.2, .06, 0], bracoD: [-.62, 0, .5], anteD: [-.7, 0, 0], maoD: [.2, 0, 0], ...SEGURA };
  const mistura = (a, b, k) => { const r = {}; for (const n of Object.keys(PARADO)) { const p = a[n] || PARADO[n], q = b[n] || PARADO[n]; r[n] = [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k, p[2] + (q[2] - p[2]) * k]; } return r; };
  const FORNO = f => ({ quadril: [.04, .15, 0], peito: [.12 + .08 * f, .1, 0], cabeca: [.1, -.15, 0], bracoE: [-.75, 0, -.25], anteE: [-.5, 0, 0], maoE: [-.2, 0, 0], bracoD: [-2.15 + .75 * f, 0, .2], anteD: [-.75 - .35 * f, 0, 0], maoD: [.3, 0, 0] });
  const TEMPERA = f => ({ peito: [.24 * f, 0, 0], quadril: [.05 * f, -.1, 0], cabeca: [.22, 0, 0], bracoE: [-.95 + .45 * f, 0, -.22], anteE: [-.7 + .35 * f, 0, 0], maoE: [.35 * f, 0, 0], bracoD: [.05, 0, -.12], anteD: [-.35, 0, 0], maoD: [0, 0, 0] });
  const OLHA = f => ({ peito: [-.1, .18, 0], cabeca: [-.16, .3 + .1 * Math.sin(f * 6), .06], bracoE: [-1.2, 0, -.15], anteE: [-1.45, .4 * Math.sin(f * 4), 0], maoE: [-.5, .5 * Math.sin(f * 3), 0], bracoD: [.02, 0, -.1], anteD: [-.3, 0, 0], maoD: [0, 0, 0] });
  const TESTA = f => ({ peito: [-.12, -.06, 0], cabeca: [-.12, .1 * Math.sin(f * 7), 0], bracoD: [-1.55, 0, .62], anteD: [-2.15 + .16 * Math.sin(f * 7), 0, .2], maoD: [.6, 0, 0], bracoE: [.05, 0, .1], anteE: [-.3, 0, 0], maoE: [0, 0, 0] });
  const OMBRO = f => ({ peito: [-.04, 0, 0], cabeca: [-.04 + .05 * Math.sin(f * 2.2), .1 * Math.sin(f * .9), .05 * Math.sin(f * 1.3)], bracoD: [-.55, 0, .12], anteD: [-2.1, 0, 0], maoD: [-.75, 0, 0], bracoE: [.05 + .04 * Math.sin(f * 1.7), 0, .14], anteE: [-.45, 0, 0], maoE: [0, 0, 0] });
  const ERGUE = f => ({ peito: [-.16, 0, 0], cabeca: [-.42, .1, 0], bracoE: [-2.75, 0, -.05], anteE: [-.25, 0, 0], maoE: [.1, 0, 0], bracoD: [-.25, 0, -.35], anteD: [-.9, 0, 0], maoD: [0, 0, 0] });
  const TRISTE = f => ({ peito: [.22, 0, 0], cabeca: [.38, .28 * Math.sin(f * 5), 0], bracoD: [.1, 0, -.05], anteD: [-.15, 0, 0], maoD: [0, 0, 0], bracoE: [-.2, 0, .05], anteE: [-.5, 0, 0], maoE: [0, 0, 0] });

  // =====================================================================  a rotina
  const ONDE = { big: [BIG[0], .12, 0], forno: [-2.3, -.5, -2.72], cocho: [1.15, .32, PI] };
  const ROTINA = [['forno', 'aquece', 4.2], ['big', 'martela', 7], ['forno', 'aquece', 3.2], ['big', 'martela', 6], ['cocho', 'tempera', 2.6], ['big', 'olha', 2.6], ['big', 'testa', 2.2]];
  let D = null, sala = null, foleM = null, correnteM = null, fogo = null, brasa = null, luz = null, passo = 1, t = 0, golpes = 0, estado = 'martela', pos = { x: BIG[0], z: .12, a: 0 }, calor = 1, cur = null, sopra = 0, andar = 0, film = null, n = null, perto = false, tTemp = 0;
  function planta() {
    const y = Math.max(...[[0, 0], [4.4, 3], [-4.4, 3], [4.4, -3], [-4.4, -3]].map(([a, b]) => groundY(...mundo(a, b)))) - .03; sala = new THREE.Group(); sala.position.set(LUGAR.x, y, LUGAR.z); sala.rotation.y = LUGAR.ang; scene.add(sala);
    sala.add(Casas3D.peca('ferraria', o => Casas3D.ferraria(o), {}, [9.8, 7, 9]));
    foleM = Casas3D.peca('fole', o => Casas3D.fole(o)); foleM.position.set(-1.2, .86, -2.05); sala.add(foleM);
    correnteM = new THREE.Mesh(new THREE.CylinderGeometry(.014, .014, 1.15, 5), new THREE.MeshLambertMaterial({ color: 0x3a3a40 })); correnteM.position.set(-1.72, 2.0, -.62); sala.add(correnteM); const anel = new THREE.Mesh(new THREE.TorusGeometry(.07, .016, 5, 12), correnteM.material); anel.position.y = -.62; correnteM.add(anel);
    /* o nome na placa */
    const c = document.createElement('canvas'); c.width = 512; c.height = 112; const x = c.getContext('2d'); x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = 'bold 78px Georgia, serif'; x.lineJoin = 'round'; x.lineWidth = 12; x.strokeStyle = '#1c0f07'; x.strokeText('FERRARIA', 256, 59); const gr = x.createLinearGradient(0, 20, 0, 96); gr.addColorStop(0, '#ffe9a8'); gr.addColorStop(.55, '#e8b548'); gr.addColorStop(1, '#b87a24'); x.fillStyle = gr; x.fillText('FERRARIA', 256, 59);
    const tx = new THREE.CanvasTexture(c); tx.encoding = THREE.sRGBEncoding; tx.anisotropy = 4; const pl = new THREE.Mesh(new THREE.PlaneGeometry(3.7, .81), new THREE.MeshBasicMaterial({ map: tx, transparent: true })); pl.position.set(-1.25, 3.78, 4.105); sala.add(pl);
    luz = new LuzP(0xff8a3a, 1.7, 12, 1.8); luz.position.set(-2.5, 1.7, -.5); sala.add(luz); brasa = new THREE.Sprite(new THREE.SpriteMaterial({ map: VFX_GLOW(), color: 0xff7a28, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); brasa.position.set(-2.98, 1.35, -1.6); brasa.scale.setScalar(2.6); sala.add(brasa);
    smokes.push(new THREE.Vector3(...((q => [q[0], y + 6.9, q[1]])(mundo(-2.98, -2)))));
    /* colisão: paredes, fornalha, esteios, cocho, balcão e o resto; a frente fica aberta */
    const ob = (lx, lz, r) => addOb(...mundo(lx, lz), r); for (let i = -4.4; i <= 4.5; i += .88) ob(i, -3.05, .5); for (let i = -2.6; i <= .3; i += .8) ob(-4.32, i, .45); for (let i = -2.8; i <= 1; i += .8) ob(4.32, i, .42); ob(-2.98, -1.85, 1.25); for (const [a, b] of [[-4.3, 3.05], [4.3, 3.05], [1.75, 3.05], [-4.3, .75], [4.3, .95]]) ob(a, b, .32); ob(1.15, -.55, .62); for (const a of [2.2, 3.0, 3.8]) ob(a, 2.5, .5); ob(-3.35, 2, .55); ob(-3.75, .25, .55); ob(-4.55, 3.85, .4); ob(5.05, -1.4, .85); ob(3.35, -2.05, .5); ob(-1.2, -2.05, .55);
  }
  function inicia() {
    n = NPCS.find(q => q.id === 'smith'); if (!n || !n.g || typeof Golpes === 'undefined') return false; planta();
    D = boneco(); D.g.position.set(pos.x, .13, pos.z); sala.add(D.g); cur = mistura(PARADO, PARADO, 0);
    fogo = Golpes.luz('fogo', { x: 0, y: 0, z: 0, w: 1.5, h: 1.25, cor: 0xff7418, life: 1e9, p: [0, 1, 1], frente: .05, upd: (k, dt, f) => { const [fx, fz] = mundo(-2.98, -1.75); f.m.position.set(fx, sala.position.y + 1.08, fz); f.m.visible = perto; f.u.uK.value = .4; f.u.uTam.value.y = 1.1 + sopra * .75; } });
    return true;
  }
  /* o boneco antigo do Doran sai de cena; ficam só a marca e o ícone em cima dele */
  function limpaAntigo() { if (n.spr || n.inst || n.g.children.length > 2) { for (const c of [...n.g.children]) if (c !== n.bang && c !== n.papel) n.g.remove(c); if (n.spr && n.spr.dispose) n.spr.dispose(); n.spr = n.inst = null; } n.g.rotation.y = 0; n.bangY = 2.55; }

  const daLocal = (lx, ly, lz) => { const [x, z] = mundo(lx, lz); return V(x, sala.position.y + ly, z); };
  function faiscas(forca = 1) {
    if (typeof VFX === 'undefined') return; const p = daLocal(BIG[0] + .02, TOPO + .16, BIG[1] + .05);
    for (let i = 0; i < (TOUCH ? 7 : 12) * forca; i++) { const a = Math.random() * 6.28, q = 1.2 + Math.random() * 3.4; VFX.particle(p, i % 3 ? 0xffb040 : 0xfff0b0, { map: VFX.T.spark, size: .13 + Math.random() * .1, v: V(Math.cos(a) * q, 1.4 + Math.random() * 3, Math.sin(a) * q), g: 9, drag: .6, life: .35 + Math.random() * .4 }); }
    Golpes.luz('estalo', { x: p.x, y: p.y, z: p.z, h: 1.1 * (.8 + forca * .35), cor: 0xffa030, life: .22, frente: .3 });
  }
  const som = vol => { if (perto && !naoVisto() && Math.hypot(P.x - n.x, P.z - n.z) < 26 && !P.semForja) Som.toca('bigorna', { x: n.x, z: n.z, vol: 0.75, alcance: 26, perto: 6 }); };

  function vai(dt, [x, z, a]) {   /* anda até o posto; devolve true quando chegou e virou */
    const dx = x - pos.x, dz = z - pos.z, d = Math.hypot(dx, dz); let quer = a; if (d > .06) { const v = Math.min(d, 1.5 * dt); pos.x += dx / d * v; pos.z += dz / d * v; quer = Math.atan2(dx, dz); andar = Math.min(1, andar + dt * 6); } else andar = Math.max(0, andar - dt * 6);
    let g = ((quer - pos.a + PI) % (PI * 2) + PI * 2) % (PI * 2) - PI; pos.a += g * Math.min(1, dt * 9); return d <= .06 && Math.abs(g) < .12;
  }
  function pose(alvo, dt, vel = 11) { const k = 1 - Math.exp(-dt * vel); for (const nm of Object.keys(PARADO)) { const q = alvo[nm] || PARADO[nm], c = cur[nm], o = D.O[nm]; for (let i = 0; i < 3; i++) c[i] += (q[i] - c[i]) * k; o.rotation.set(c[0], c[1], c[2]); } }
  function corpo(tt) {   /* respiração, passo e peso do corpo */
    const s = Math.sin(tt * 9) * andar; D.O.pernaD.rotation.x = s * .62; D.O.pernaE.rotation.x = -s * .62; D.O.peD.rotation.x = Math.max(0, -s) * .8; D.O.peE.rotation.x = Math.max(0, s) * .8; D.O.corpo.position.y = D.base.corpo.y + Math.abs(Math.cos(tt * 9)) * .035 * andar + Math.sin(tt * 2.1) * .006; D.O.corpo.rotation.z = s * .045;
    D.g.position.set(pos.x, .13, pos.z); D.g.rotation.y = pos.a;
    const h = Math.max(0, Math.min(1, calor)); D.pecaM.color.setRGB(.34 + .66 * Math.min(1, h * 1.7), .37 + .32 * h - .2 * Math.max(0, .6 - Math.abs(h - .35)), .42 - .36 * Math.min(1, h * 1.8) + .3 * Math.max(0, h - .8)); D.brilho.material.opacity = h * .8; D.brilho.visible = h > .05;
  }
  /* um golpe de martelo: f de 0 a 1. Sobe devagar, para um instante, desce seco e quica */
  const golpe = f => f < .46 ? mistura(BATE, CIMA, (1 - Math.cos(f / .46 * PI)) / 2) : f < .54 ? CIMA : f < .63 ? mistura(CIMA, BATE, Math.pow((f - .54) / .09, 2)) : mistura(BATE, CIMA, .10 * Math.sin((f - .63) / .37 * PI));
  let batido = false;
  function rotina(dt) {
    t += dt; const [onde, faz, quanto] = ROTINA[passo], la = ONDE[onde]; if (!vai(dt, la)) { t = 0; golpes = 0; batido = false; pose(faz === 'tempera' || onde === 'forno' ? OLHA(0) : PARADO, dt, 8); return; }
    if (faz === 'martela') { const f = t / 1.02 % 1, i = Math.floor(t / 1.02); if (i >= quanto) return proximo(); pose(golpe(f), dt, 70); if (f < .5) batido = false; else if (f >= .62 && !batido) { batido = true; faiscas(calor > .3 ? 1 : .5); som(); calor = Math.max(.22, calor - .1); } return; }
    if (faz === 'aquece') { const f = .5 - .5 * Math.cos(t * 4.4); pose(FORNO(f), dt, 14); sopra += (f - sopra) * Math.min(1, dt * 9); calor = Math.min(1, calor + dt * .3); if (Math.random() < dt * 9 * f) VFX.particle(daLocal(-2.98 + (Math.random() - .5), 1.25, -1.6), 0xffa040, { map: VFX.T.spark, size: .12, v: V((Math.random() - .5) * .8, 1.6 + Math.random() * 1.6, (Math.random() - .5) * .8), drag: .3, life: .9 }); }
    if (faz === 'tempera') { const f = Math.min(1, t / .5) * (t > 2.1 ? Math.max(0, 1 - (t - 2.1) / .4) : 1); pose(TEMPERA(f), dt, 12); if (t > .45 && calor > .02) { calor = Math.max(0, calor - dt * .9); if (Math.random() < dt * 16) VFX.particle(daLocal(1.15 + (Math.random() - .5) * .5, .75, -.55), 0xe8eef2, { map: VFX.T.smoke, size: .7, grow: 1.8, v: V((Math.random() - .5) * .5, 1.3 + Math.random(), (Math.random() - .5) * .5), drag: .5, life: 1.2, op: .5 }); } }
    if (faz === 'olha') pose(OLHA(t), dt, 7); if (faz === 'testa') pose(TESTA(t), dt, 8); if (t >= quanto) proximo();
  }
  function proximo() { passo = (passo + 1) % ROTINA.length; t = 0; golpes = 0; batido = false; }

  // =====================================================================  o refino filmado
  const GOLPES = [.55, 1.15, 1.75];
  function refina(o) { film = { o, t: 0, i: 0, res: null, y: 0 }; pos.x = ONDE.big[0]; pos.z = ONDE.big[1]; pos.a = 0; andar = 0; calor = 1; document.body.classList.add('na-forja'); }
  function revela(res) { if (!film) return; film.res = res; film.tr = film.t; const p = daLocal(BIG[0], TOPO + .35, BIG[1]);
    if (res === 'sucesso') { calor = 1; Golpes.luz('coluna', { x: p.x, y: p.y - .4, z: p.z, w: 2.2, h: 5, cor: 0xffc23a, life: 1.3 }); Golpes.luz('estalo', { x: p.x, y: p.y + .4, z: p.z, h: 4.2, cor: 0xffd860, life: .6, frente: 1 }); Golpes.luz('onda', { x: p.x, y: sala.position.y + .18, z: p.z, h: 5, cor: 0xffc23a, life: .8 }); for (let i = 0; i < 18; i++) VFX.particle(p, i % 2 ? 0xffd860 : 0xfff4c0, { map: VFX.T.spark, size: .22, speed: 5, g: 5, life: .9 }); }
    else if (res === 'quebrou') { calor = 0; D.peca.visible = false; TREMOR = Math.max(TREMOR, .35); Golpes.luz('explosao', { x: p.x, y: p.y, z: p.z, h: 2.4, cor: 0xff4020, life: .5, frente: 1 }); for (let i = 0; i < 7; i++) { const v = V((Math.random() - .5) * 6, 2 + Math.random() * 3.5, (Math.random() - .5) * 6), q = p.clone(); Golpes.solto('cristal', { cor: 0x9aa2ac, h: .3, life: .8, upd: (k, dt, f) => { v.y -= 11 * dt; q.addScaledVector(v, dt); f.m.position.copy(q); f.m.rotation.x += dt * 9; f.m.scale.setScalar(.35 * (1 - k)); } }); } }
    else { calor = .12; for (let i = 0; i < 8; i++) VFX.particle(p, 0x4a4650, { map: VFX.T.smoke, size: .8, grow: 1.5, speed: 1.2, life: 1.1, op: .55 }); } }
  function acaba() { film = null; if (D) D.peca.visible = true; document.body.classList.remove('na-forja'); passo = 0; t = 0; if (typeof lyra !== 'undefined') lyra.visible = true; }
  function rodaFilme(dt) {
    const f = film; f.t += dt; const g = GOLPES.findIndex(q => f.t < q);
    if (!f.res) { if (g < 0) pose(mistura(BATE, OLHA(f.t), Math.min(1, (f.t - 1.75) / .4)), dt, 20); else { const ini = g ? GOLPES[g - 1] : 0, u = (f.t - ini) / (GOLPES[g] - ini); pose(golpe(Math.max(0, .04 + u * .59)), dt, 80); } if (f.i < 3 && f.t >= GOLPES[f.i]) { f.i++; faiscas(2.4); TREMOR = Math.max(TREMOR, .12); } }
    else { const k = f.t - f.tr; pose(f.res === 'sucesso' ? ERGUE(k) : TRISTE(k), dt, 9); }
    corpo(f.t);
  }
  /* câmera do refino: baixa, na frente da bigorna, chegando devagar */
  const _c = V(0, 0, 0), _o = V(0, 0, 0);
  function filmando() { if (!film || !sala) return false; lyra.visible = false; /* nada se desmancha na frente da câmera */ Pintura3D.HEROI.value.w = 0; const k = Math.min(1, film.t / 2.4), e = 1 - Math.pow(1 - k, 2), s = film.res === 'sucesso' ? Math.min(1, (film.t - film.tr) / .5) : 0, pe = VH > VW ? 1.45 : 1; _c.copy(daLocal(1.35 - e * .4, 1.62 + s * .12, (3.7 - e * .7) * pe)); _o.copy(daLocal(BIG[0] + .06, 1.06 + s * .34, .5)); camera.position.copy(_c); if (TREMOR > 0) { const k = TREMOR * .10, q = TREMOR * 70; camera.position.y -= Math.sin(q) * k; camera.position.x += Math.cos(q * .8) * k * .4; }   /* um baque macio por golpe, sem sortear o lugar da câmera a cada quadro */ camera.lookAt(_o); return true; }

  let tentou = 0;
  function update(dt) {
    if (!sala) { if (typeof NPCS === 'undefined' || (tentou += dt) < .1) return; tentou = 0; if (!inicia()) return; }
    limpaAntigo(); const d = Math.hypot(P.x - LUGAR.x, P.z - LUGAR.z); perto = d < 46; D.g.visible = perto; brasa.visible = perto; if (!perto) return; dt = Math.min(dt, .1);
    sopra *= Math.max(0, 1 - dt * 1.4); const tremula = .82 + .18 * Math.sin(time * 11) * Math.sin(time * 4.3); luz.intensity = (1.5 + sopra * 1.1) * tremula; brasa.material.opacity = (.6 + sopra * .4) * tremula; foleM.scale.y = 1.25 - sopra * .75; correnteM.position.y = 2.05 - sopra * .28;
    if (film) { rodaFilme(dt); return; }
    /* conversa: parado perto dele, ou com a janela aberta, ele para e olha para você */
    const [px, pz] = local(P.x, P.z), dp = Math.hypot(px - pos.x, pz - pos.z), fala = (typeof nearNpc !== 'undefined' && nearNpc === n && dialogOpen) || (dp < 3.3 && !P.moving && !P.alvo);
    if (fala) { tTemp += dt; const a = Math.atan2(px - pos.x, pz - pos.z), g = ((a - pos.a + PI) % (PI * 2) + PI * 2) % (PI * 2) - PI; pos.a += g * Math.min(1, dt * 6); andar = Math.max(0, andar - dt * 6); pose(OMBRO(tTemp), dt, 7); t = 0; } else { tTemp = 0; rotina(dt); }
    corpo(time);
  }
  /* o refino é filmado quando o jogador está na ferraria; longe dela (ou sem a oficina montada) vale o desenho antigo */
  const pode = () => !!sala && !!D && Math.hypot(P.x - LUGAR.x, P.z - LUGAR.z) < 14;
  return { LUGAR, mundo, local, update, pode, refina, revela, acaba, filmando, boneco, get D() { return D; }, get estado() { return ROTINA[passo][1] + (film ? ' filme' : ''); }, vaiPara(i) { passo = i; t = 0; } };
})();
