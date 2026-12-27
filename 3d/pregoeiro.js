// =====================================================================
//  🔨 O palco do leilão, na praça de Solmira (26/12). Criado para o jogo, não está no livro.
//  Um tablado de madeira com cortina de veludo, o púlpito com o sino, a coroa em exposição e o Pregoeiro Anselmo (a ficha dele está no
//  povo3d.js, a conversa abre o Leilao). Fica a oeste da fonte, fora da estrada (que corta a vila em z = 0).
// =====================================================================
'use strict';
const PalcoLeilao = (() => {
  if (typeof Casas3D === 'undefined' || typeof Pintura3D === 'undefined' || typeof VIL === 'undefined') return null;
  const n = NPCS.find(q => q.id === 'leilao'); if (!n) return null;
  const { M, GEO, torno, placa, molda, aro } = Pintura3D, { TABUA, TABUAD, PAU, PAUC, FERRO, LATAO } = Casas3D.mat, cx = GEO.box, cl = GEO.cyl, bl = GEO.sph, cone = GEO.cone, PI = Math.PI;
  const VEL = M(0x8e1a2c, { tx: 'pano' }), VELE = M(0x5c0e1b, { tx: 'pano' }), OURO = M(0xe8ba50, { emissive: 0x5a3c0c }), CREME = M(0xf0e2c0, { tx: 'pano' });
  const RY = n.look9 || Math.atan2(VIL.x - n.x, VIL.z - n.z), ALTO = n.alto || .36, L = 4.4, F = 2.7;
  function palco(o) {
    /* tablado de tábuas, com beirada e dois degraus na frente */
    for (let i = 0; i < 11; i++) o.p(cx, i % 2 ? TABUA : TABUAD, (i - 5) * L / 11, ALTO - .045, 0, L / 11 - .018, .09, F); o.p(cx, PAU, 0, (ALTO - .09) / 2, F / 2 - .05, L + .06, ALTO - .09, .1); o.p(cx, PAU, 0, (ALTO - .09) / 2, -F / 2 + .05, L + .06, ALTO - .09, .1); for (const s of [-1, 1]) o.p(cx, PAU, s * (L / 2 - .02), (ALTO - .09) / 2, 0, .1, ALTO - .09, F);
    for (const s of [-1, 1]) for (const z of [-1, 1]) { o.p(cx, PAUC, s * (L / 2), ALTO / 2 + .02, z * (F / 2), .2, ALTO + .08, .2); o.p(bl, LATAO, s * (L / 2), ALTO + .12, z * (F / 2), .1, .1, .1); }
    o.p(cx, TABUAD, 0, .11, F / 2 + .24, 1.5, .1, .4); o.p(cx, PAU, 0, .05, F / 2 + .24, 1.42, .1, .34);
    /* tapete de veludo com barra de ouro, do degrau ao fundo */
    o.p(cx, VEL, 0, ALTO + .012, .02, 1.16, .02, F - .1); for (const s of [-1, 1]) o.p(cx, OURO, s * .55, ALTO + .024, .02, .05, .012, F - .1); o.p(cx, VEL, 0, .172, F / 2 + .24, 1.16, .02, .41); o.p(cx, VEL, 0, ALTO - .1, F / 2 + .012, 1.16, .24, .02);
    /* a boca de cena: postes, viga, cortina em gomos e bandô com franja */
    const zf = -F / 2 + .16, H = 3.15; for (const s of [-1, 1]) { o.p(cx, PAU, s * (L / 2 - .12), ALTO + H / 2, zf, .17, H, .17); o.p(cx, PAUC, s * (L / 2 - .12), ALTO + .12, zf, .27, .24, .27); o.p(torno([[0, 0], [.11, 0], [.12, .05], [.06, .09], [.11, .16], [.09, .26], [0, .32]], 12), LATAO, s * (L / 2 - .12), ALTO + H + .1, zf); }
    o.p(cx, PAU, 0, ALTO + H, zf, L + .1, .2, .22); o.p(cx, LATAO, 0, ALTO + H - .11, zf + .03, L - .1, .03, .24);
    const N = 25; for (let i = 0; i < N; i++) { const x = (i / (N - 1) - .5) * (L - .62); o.p(cl, i % 2 ? VEL : VELE, x, ALTO + (H - .1) / 2, zf + (i % 2 ? .03 : -.02), .1, H - .1, .07); }
    for (let k = 0; k < 4; k++) { const w = (L - .4) / 4, x = (k - 1.5) * w, f = [[-w / 2, 0], [w / 2, 0]]; for (let i = 0; i <= 8; i++) { const a = i / 8 * PI; f.push([Math.cos(a) * w / 2, -.16 - Math.sin(a) * .36]); } o.p(placa(f, .06, .01), VEL, x, ALTO + H - .1, zf + .13); for (let i = 0; i <= 8; i++) { const a = i / 8 * PI; o.p(cone, OURO, x + Math.cos(a) * w / 2 * .96, ALTO + H - .32 - Math.sin(a) * .36, zf + .15, .022, .09, .022, PI); } }
    /* púlpito: corpo afunilado, brasão da balança, tampo inclinado, sino e martelo */
    o.em(.98, ALTO, .52, 0, 1, () => { o.p(cx, PAU, 0, .05, 0, .74, .1, .56); o.p(placa([[-.29, 0], [.29, 0], [.34, .98], [-.34, .98]], .42, .015), TABUA, 0, .09, 0); for (const s of [-1, 1]) o.p(cx, PAUC, s * .31, .56, .215, .06, .92, .04, 0, 0, -s * .05); o.p(cx, PAUC, 0, 1.03, .215, .72, .06, .05); o.p(cx, TABUAD, 0, 1.1, .02, .82, .05, .56, .2);
      o.p(aro(.022, 26), OURO, 0, .58, .228, .19, .19, .19); o.p(cx, OURO, 0, .58, .235, .022, .24, .02); o.p(cx, OURO, 0, .665, .238, .24, .02, .02); for (const s of [-1, 1]) o.p(torno([[0, 0], [.05, .02], [.055, .045]], 10), OURO, s * .1, .545, .245);
      o.p(torno([[0, .15], [.02, .15], [.028, .12], [.055, .09], [.065, .03], [.085, .0], [.075, 0]], 14), LATAO, -.26, 1.15, .12); o.p(bl, LATAO, -.26, 1.315, .12, .017, .017, .017); o.em(.2, 1.17, .1, .5, 1, () => { o.p(cl, PAUC, 0, 0, .02, .016, .3, .016, PI / 2); o.p(cl, PAU, 0, .02, .17, .05, .17, .05, 0, 0, PI / 2); for (const s of [-1, 1]) o.p(cl, LATAO, s * .07, .02, .17, .054, .018, .054, 0, 0, PI / 2); }); });
    /* a peça da vez: coroa sobre almofada, num pedestal */
    o.em(-1.18, ALTO, .3, 0, 1, () => { o.p(torno([[0, 0], [.33, 0], [.34, .06], [.25, .11], [.18, .2], [.16, .55], [.2, .66], [.3, .72], [.31, .78], [0, .78]], 18), M(0xd8cdb8, { tx: 'pedra' }), 0, 0, 0); o.p(molda(new THREE.SphereGeometry(1, 16, 10), v => { v.y = Math.sign(v.y) * Math.pow(Math.abs(v.y), .7); }), VEL, 0, .85, 0, .25, .085, .25); for (const s of [-1, 1]) for (const z of [-1, 1]) o.p(cone, OURO, s * .19, .82, z * .19, .025, .09, .025, PI);
      o.em(0, .9, 0, 0, 1, () => { o.p(aro(.03, 26), OURO, 0, .03, 0, .21, .21, .4, PI / 2); o.p(new THREE.CylinderGeometry(.225, .2, .12, 26, 1, true), OURO, 0, .09, 0); o.p(aro(.022, 26), OURO, 0, .15, 0, .225, .225, .4, PI / 2); for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; o.p(cone, OURO, Math.cos(a) * .222, .235, Math.sin(a) * .222, .05, .19, .05); o.p(bl, OURO, Math.cos(a) * .222, .34, Math.sin(a) * .222, .024, .024, .024); o.p(bl, i % 2 ? M(0xe04a5a, { emissive: 0x5a0c14 }) : M(0x5ab0ff, { emissive: 0x0c3054 }), Math.cos(a) * .228, .095, Math.sin(a) * .228, .03, .036, .03); } }); });
    /* corda de veludo dos lados e lampiões na viga */
    for (const s of [-1, 1]) { const p = []; for (let i = 0; i <= 10; i++) { const t = i / 10; p.push([s * (L / 2), ALTO + .92 - Math.sin(t * PI) * .2, F / 2 - t * (F - .3)]); } for (const z of [F / 2, .1]) { o.p(cl, LATAO, s * (L / 2), ALTO + .5, z, .03, .9, .03); o.p(bl, LATAO, s * (L / 2), ALTO + .98, z, .06, .06, .06); } o.p(Pintura3D.afila(p, .028, .028, 14, 6), VEL); o.em(s * (L / 2 - .12), ALTO + H - .15, zf + .3, 0, 1, () => Casas3D.lanterna(o, .9)); }
  }
  const g = new THREE.Group(); g.position.set(n.x, groundY(n.x, n.z), n.z); g.rotation.y = RY; scene.add(g);
  /* o Anselmo fica atrás do púlpito: o palco é montado em volta dele */
  const D = new THREE.Vector3(-.98, 0, .02).applyAxisAngle(new THREE.Vector3(0, 1, 0), RY); g.position.x += D.x; g.position.z += D.z;
  const m = Casas3D.peca('palcoLeilao', palco); g.add(m);
  { const c = document.createElement('canvas'); c.width = 512; c.height = 128; const x = c.getContext('2d'), t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; const d = () => { x.clearRect(0, 0, 512, 128); x.fillStyle = '#3a200c'; x.beginPath(); x.roundRect(4, 14, 504, 100, 20); x.fill(); x.lineWidth = 7; x.strokeStyle = '#d8a840'; x.stroke(); x.font = '800 70px Cinzel, Georgia, serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#ffdf9a'; x.shadowColor = '#000'; x.shadowBlur = 8; x.fillText('LEILÃO', 256, 68); t.needsUpdate = true; }; d(); if (document.fonts && document.fonts.load) document.fonts.load('800 70px Cinzel').then(d).catch(() => { });
    const p = new THREE.Mesh(new THREE.PlaneGeometry(1.9, .475), new THREE.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); p.position.set(0, ALTO + 3.36, -F / 2 + .32); g.add(p); }
  /* o tablado é sólido: três círculos lado a lado (a frente fica livre para conversar) */
  for (const s of [-1, 0, 1]) { const v = new THREE.Vector3(s * 1.35, 0, -.25).applyAxisAngle(new THREE.Vector3(0, 1, 0), RY); addOb(g.position.x + v.x, g.position.z + v.z, 1.35); }
  return { g, x: g.position.x, z: g.position.z };
})();
