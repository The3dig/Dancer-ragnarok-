// =====================================================================
//  🎉 Festa do dia nas vilas (pedido do Rone: "não esquece que acontecem eventos diários nas vilas").
//  Cada dia da semana uma vila faz festa O DIA INTEIRO (todo mundo vê a mesma). Pela vila ficam escondidos 12 objetos
//  da festa (objetos 3D, nada de desenho chapado): encostar num deles dá um presentinho, e achar os 12 dá o prêmio
//  grande do dia. Cada personagem pode achar os 12 uma vez por dia; à meia-noite os objetos trocam de lugar.
//  As festas são criadas para o jogo (não estão no livro).
// =====================================================================
'use strict';
const Festas = (() => {
  const N = 12;
  const hoje = () => new Date().toLocaleDateString('pt-BR');
  const hash = s => { let h = 2166136261; for (const ch of String(s)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  // ---------------- os objetos de cada festa. 01/01/2027: refeitos no ateliê (pintura3d.js), uma malha só cada um; antes eram esferas e cones lisos
  const P3 = Pintura3D, { GEO, V, afila, torno, placa, molda, aro, pano, rocha } = P3, M = P3.M, PI = Math.PI, sn = Math.sin, cs = Math.cos;
  const MAD = M(0x7a5230, { tx: 'tabua' }), VIME = M(0xa9804a, { tx: 'pano' }), VIME2 = M(0x7d5a30, { tx: 'pano' }), OURO = M(0xc49238, { tx: 'metal', metalness: .7 }), FERRO = M(0x6e6a66, { tx: 'metal', metalness: .7 }), COURO = M(0x8a5a34, { tx: 'pele' }), COURO2 = M(0x5e3a20, { tx: 'pele' }), CORDA = M(0xb89a68, { tx: 'pano' }), FOLHA = M(0x5f7e34, { tx: 'pano' });
  const fecha = (o, f) => { const g = new THREE.Group(), m = o.fim(1.1, { luz: .2, fiel: 1.2, semSombra: false }); m.frustumCulled = true; g.add(m); if (f) g.userData.flutua = true; return g; };
  const fruta = (r, al, fundo = .5) => torno([[0, .12 * al], [r * .55, .02 * al], [r * .95, al * .3], [r, al * .55], [r * .8, al * .88], [r * .36, al], [0, al * (1 - fundo * .2)]], 12);
  /* tira de pano que dá a volta numa forma (fita, cinto): caixa fina */
  const tira = (o, m, x, y, z, w, h, d, ry = 0, rx = 0, rz = 0) => o.p(GEO.box, m, x, y, z, w, h, d, rx, ry, rz);
  const OBJ = {
    cesto: () => { const o = P3.obra();
      for (let k = 0; k < 9; k++) { const y = .03 + k * .034, r = .235 + .085 * sn(Math.min(1, k / 6) * PI / 2); o.p(aro(.085, 22), k % 2 ? VIME : VIME2, 0, y, 0, r, .24, r); }   /* vime trançado: aros e varas */
      for (let k = 0; k < 16; k++) { const a = k / 16 * PI * 2, c = cs(a), s = sn(a); o.p(afila([[c * .22, 0, s * .22], [c * .30, .13, s * .30], [c * .335, .31, s * .335]], .016, .013, 4, 4), VIME); }
      o.p(aro(.12, 22), VIME, 0, .325, 0, .335, .3, .335); for (const f of [0, 1]) o.p(afila(Array.from({ length: 9 }, (_, i) => { const a = i / 8 * PI, t = i / 8 * PI * 5 + f * PI; return [-cs(a) * .33 + sn(t) * .012, .32 + sn(a) * .33, cs(t) * .018]; }), .016, .016, 20, 5), f ? VIME : VIME2);
      o.p(molda(new THREE.PlaneGeometry(.36, .34, 8, 8), v => { const t = .17 - v.y; v.set(v.x * (1 + t * .3), .335 - Math.max(0, t - .1) * .95 + sn(v.x * 26) * .012, .2 + Math.min(t, .14) + sn(v.x * 18) * .012); }), M(0xd8c8a4, { tx: 'pano' }), 0, 0, 0);
      const mac = M(0x9a2a1e), maca = fruta(.088, .155), pera = torno([[0, 0], [.06, .01], [.085, .06], [.066, .12], [.034, .17], [.018, .19], [0, .192]], 12);
      for (const [x, z, y, r] of [[-.11, .06, .28, .2], [.07, .13, .28, -.3], [.14, -.04, .30, .5], [-.02, -.02, .36, .1]]) { o.p(maca, mac, x, y, z, 1, 1, 1, r, 0, r); o.p(afila([[0, .14, 0], [.008, .185, 0]], .006, .004, 2, 4), MAD, x, y, z, 1, 1, 1, r, 0, r); }
      o.p(pera, M(0xb09a34), -.13, .30, -.10, 1.1, 1.1, 1.1, -.4, 0, .7); o.p(pera, M(0x8f8a30), .05, .31, -.15, 1, 1, 1, -.7, 0, -.4);
      for (let k = 0; k < 11; k++) o.p(GEO.sph, M(0x5a2a5e), -.20 + (k % 3) * .035, .315 - Math.floor(k / 3) * .03, .15 + (k % 2) * .03, .024, .026, .024);
      for (const [x, z, ry] of [[-.05, .02, .4], [.12, .08, 2], [-.17, .1, -1]]) o.p(placa([[0, 0], [.05, .05, .012, .13], [-.03, .07, 0, 0]], .006, .003), FOLHA, x, .40, z, 1, 1, 1, -1, ry, 0); return fecha(o); },
    concha: () => { const o = P3.obra();
      /* uma valva: leque de costelas. u do bico à borda, a no leque */
      const valva = (u0, u1, fora) => { const n = 7, m = 52, pos = [], ind = []; for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { const u = u0 + (u1 - u0) * i / n, a = (j / m - .5) * 2.55, cost = Math.abs(cs(a * 12)), r = .42 * u * (1 + .055 * cost * u) * (1 - .10 * Math.abs(a) / 1.3), h = .15 * sn(Math.min(1, u * 1.12) * PI * .5) * cs(a * .62) - .17 * u * u * .5 + cost * .020 * u; pos.push(sn(a) * r, cs(a) * r, fora ? h : h - .014); } for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = i * (m + 1) + j, b = a + m + 1; ind.push(a, a + 1, b, b, a + 1, b + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(ind); g.computeVertexNormals(); return g; };
      const CO = [0xb87a62, 0xd2a088, 0xa85e4c, 0xd8ae98, 0xb06a56], uma = () => { [0, .34, .52, .68, .85, 1].reduce((a, b, k) => { o.p(valva(a || .02, b, 1), M(CO[k - 1], { tx: 'pedra' })); return b; }); o.p(valva(.04, .97, 0), M(0xe6d6cc, { roughness: .3 })); for (const s of [-1, 1]) o.p(placa([[0, 0], [s * .11, .01], [s * .085, .085], [0, .05]], .02, .004), M(CO[2], { tx: 'pedra' }), 0, -.012, .006); };
      o.em(0, .05, -.18, 0, 1, () => uma(), PI / 2 + .12); o.em(0, .07, -.20, 0, 1, () => uma(), -.42); o.p(GEO.sph, M(0xe9e4ee, { tx: 'gelo' }), 0, .135, .03, .078, .078, .078);
      for (const [x, z, r] of [[.30, .16, .05], [-.33, .05, .04], [.2, -.24, .035]]) o.p(rocha(x * 90, 1, .2), M(0xcbb78e, { tx: 'pedra' }), x, .01, z, r * 1.5, r * .6, r); return fecha(o); },
    jarro: () => { const o = P3.obra(), BARRO = M(0xb0662e, { tx: 'reboco' }), AZ = M(0x2c6e7c, { tx: 'metal', metalness: .4 });
      o.p(torno([[0, 0], [.13, 0], [.14, .03], [.10, .06], [.14, .12], [.235, .25], [.262, .36], [.235, .46], [.15, .54], [.095, .59], [.088, .68], [.125, .735], [.135, .75], [.10, .745], [.07, .68]], 26), BARRO);
      for (const [y, r, e, m] of [[.045, .118, .1, OURO], [.25, .238, .05, OURO], [.465, .234, .05, OURO], [.575, .105, .12, OURO], [.742, .134, .09, OURO]]) o.p(aro(e, 26), m, 0, y, 0, r, .3, r);
      for (let k = 0; k < 14; k++) { const a = k / 14 * PI * 2; o.p(placa([[-.05, 0], [0, .11], [.05, 0], [0, .028]], .01, .004), k % 2 ? AZ : OURO, sn(a) * .252, .29, cs(a) * .252, 1, 1, 1, -.10, a, 0); }   /* barrado de pontas em volta da barriga */
      for (let k = 0; k < 20; k++) { const a = k / 20 * PI * 2; o.p(GEO.sph, OURO, sn(a) * .186, .512, cs(a) * .186, .013, .013, .013); }
      for (const s of [-1, 1]) { o.p(afila([[s * .09, .66, 0], [s * .22, .70, 0], [s * .285, .58, 0], [s * .235, .44, 0]], .019, .024, 12, 6), OURO); o.p(GEO.sph, AZ, s * .09, .665, 0, .028, .028, .028); }
      for (let k = 0; k < 9; k++) { const a = k * 2.4, r = .03 + (k % 3) * .022; o.p(GEO.cyl, OURO, sn(a) * r, .745 + k * .006, cs(a) * r, .034, .009, .034, .5 * sn(a * 3), a, .5 * cs(a * 2)); } return fecha(o); },
    estandarte: () => { const o = P3.obra(), PAN = M(0x8e2226, { tx: 'pano' }), PAN2 = M(0x5c1218, { tx: 'pano' });
      for (let k = 0; k < 6; k++) { const a = k / 6 * PI * 2; o.p(rocha(k + 3, 1, .2), M(0x8a8278, { tx: 'pedra' }), sn(a) * .11, .035, cs(a) * .11, .075, .055, .07, 0, a, 0); }
      o.p(afila([[0, 0, 0], [.004, .8, 0], [0, 1.62, 0]], .026, .02, 8, 7), MAD); for (const y of [.5, .9, 1.42]) o.p(aro(.3, 12), FERRO, 0, y, 0, .027, .03, .027);
      o.p(placa([[0, .24], [.055, .10, .028, .02], [0, 0], [-.028, .02], [-.055, .10, 0, .24]], .018, .007), OURO, 0, 1.63, 0); o.p(GEO.sph, OURO, 0, 1.63, 0, .034, .03, .034); o.p(afila([[-.36, 1.45, .03], [0, 1.47, .03], [.36, 1.45, .03]], .015, .015, 6, 6), MAD); for (const s of [-1, 1]) o.p(GEO.sph, OURO, s * .37, 1.45, .03, .026, .026, .026);
      const on = v => { const t = -v.y; v.z += sn(v.x * 9 + t * 5) * .028 * t + sn(t * 7) * .02; return v; }; o.p(molda(new THREE.PlaneGeometry(.62, .86, 14, 14).translate(0, -.43, 0), v => { if (v.y < -.66) v.y += (v.y + .66) * -.9 * Math.abs(cs(v.x * PI / .31)) ; on(v); }), PAN, 0, 1.45, .035);
      for (const s of [-1, 1]) o.p(molda(new THREE.PlaneGeometry(.045, .7, 2, 12).translate(s * .285, -.35, 0), on), OURO, 0, 1.45, .041); o.p(molda(new THREE.PlaneGeometry(.60, .05, 14, 1).translate(0, -.05, 0), on), OURO, 0, 1.45, .041);
      const SOL = []; for (let k = 0; k < 24; k++) { const a = k / 24 * PI * 2, r = k % 2 ? .088 : k % 4 ? .125 : .155; SOL.push([sn(a) * r, cs(a) * r]); } o.p(placa(SOL, .008, .003), OURO, 0, 1.13, .066, 1, 1, 1, .05); o.p(GEO.cyl, PAN2, 0, 1.13, .074, .058, .01, .058, PI / 2 + .05); return fecha(o); },
    lanterna: () => { const o = P3.obra(), LUZ = P3.B(0xffb45a), LUZ2 = P3.B(0xf08a34), n = 6;
      for (let k = 0; k < n; k++) { const a = (k + .5) / n * PI * 2, b = k / n * PI * 2, c = (k + 1) / n * PI * 2; for (const [y, h, q, m] of [[1.03, .17, .17, LUZ2], [1.20, .17, .205, LUZ], [1.37, .17, .18, LUZ2]]) o.p(GEO.box, m, sn(a) * q * .87, y, cs(a) * q * .87, q * .98, h, .008, 0, a, 0);
        o.p(afila([[sn(b) * .165, .93, cs(b) * .165], [sn(b) * .222, 1.20, cs(b) * .222], [sn(b) * .178, 1.47, cs(b) * .178]], .014, .014, 8, 5), MAD); for (const [y, q] of [[1.115, .196], [1.285, .207]]) o.p(afila([[sn(b) * q, y, cs(b) * q], [sn(c) * q, y, cs(c) * q]], .008, .008, 2, 4), MAD); }
      o.p(new THREE.CylinderGeometry(.06, .25, .13, 6, 1), M(0x8e2a22, { tx: 'telha' }), 0, 1.545, 0, 1, 1, 1, 0, PI / 6); o.p(new THREE.CylinderGeometry(.20, .21, .03, 6, 1), MAD, 0, 1.475, 0, 1, 1, 1, 0, PI / 6); o.p(new THREE.CylinderGeometry(.18, .15, .035, 6, 1), MAD, 0, .92, 0, 1, 1, 1, 0, PI / 6); o.p(aro(.2, 12), OURO, 0, 1.655, 0, .045, .045, .045, PI / 2);
      for (let k = 0; k < 6; k++) { const a = (k + .5) / 6 * PI * 2; o.p(afila([[sn(a) * .235, 1.49, cs(a) * .235], [sn(a) * .285, 1.475, cs(a) * .285], [sn(a) * .30, 1.525, cs(a) * .30]], .013, .005, 5, 4), OURO); }
      o.p(GEO.sph, OURO, 0, .88, 0, .035, .035, .035); for (let k = 0; k < 7; k++) { const a = k / 7 * PI * 2; o.p(afila([[sn(a) * .01, .86, cs(a) * .01], [sn(a) * .024, .76, cs(a) * .024], [sn(a) * .03, .66, cs(a) * .03]], .009, .005, 4, 4), M(0xa8302a, { tx: 'pano' })); } return fecha(o, 1); },
    suprimento: () => { const o = P3.obra(), MAN = M(0x5f6e4a, { tx: 'pano' }), MAN2 = M(0xa89a6a, { tx: 'pano' });
      const saco = molda(new THREE.BoxGeometry(1, 1, 1, 8, 8, 6), v => { const y = v.y + .5, g = 1 - .28 * Math.pow(Math.abs(v.x) * 2, 4) * .5, b = .86 + .20 * sn(Math.min(1, y * 1.15) * PI); v.set(v.x * .46 * b * (1 - .1 * Math.pow(Math.abs(v.z) * 2, 4)), y * .50 + sn(v.x * 9) * .008, v.z * .30 * b * g + sn(v.x * 11 + y * 8) * .008); }); o.p(saco, COURO);
      o.p(molda(new THREE.PlaneGeometry(.46, .42, 8, 10), v => { const t = .21 - v.y; v.set(v.x * (1 - .25 * Math.max(0, t - .22)), t < .2 ? .515 + .018 * sn(t / .2 * PI) : .52 - (t - .2) * .95, t < .2 ? -.12 + t * 1.45 : .17 + .012 * sn((t - .2) * 14)); }), COURO2);   /* tampa */
      for (const s of [-1, 1]) { tira(o, COURO2, s * .12, .27, .176, .04, .42, .016); o.p(aro(.2, 4), OURO, s * .12, .30, .192, .036, .03, .036, PI / 2, PI / 4, 0); o.p(molda(new THREE.BoxGeometry(.15, .17, .09, 4, 4, 2), v => { v.x *= 1 - .2 * Math.abs(v.y) * 5; }), COURO, s * .255, .15, .03, 1, 1, 1, 0, s * .2); tira(o, COURO2, s * .262, .20, .035, .16, .05, .105, s * .2); }
      o.p(molda(new THREE.CylinderGeometry(.082, .082, .58, 14, 6), v => { const r = 1 + .05 * sn(v.y * 30); v.x *= r; v.z *= r; }), MAN, 0, .60, 0, 1, 1, 1, 0, 0, PI / 2); for (const s of [-1, 1]) { for (const r of [.062, .040, .018]) o.p(aro(.14, 14), MAN2, s * .291, .60, 0, r, .03, r, 0, 0, PI / 2); o.p(aro(.14, 16), COURO2, s * .15, .60, 0, .088, .16, .088, 0, 0, PI / 2); }
      o.p(afila([[.25, .40, .12], [.33, .30, .16], [.32, .18, .18], [.27, .12, .16], [.29, .24, .19]], .014, .014, 14, 5), CORDA); o.p(torno([[0, 0], [.045, 0], [.05, .03], [.05, .12], [.03, .15], [.022, .19], [.028, .2], [0, .2]], 12), FERRO, -.33, .02, .13, 1, 1, 1, .1, 0, .12); return fecha(o); },
    presente: (i = 0) => { const o = P3.obra(), [A, D] = [[0x86243a, 0xc9a24a], [0x27508a, 0xd8c8a0], [0x356c40, 0xc9a24a], [0x94681f, 0x7a2430]][i % 4], CX = M(A, { tx: 'pano' }), FI = M(D, { tx: 'metal', metalness: .3 }), w = .25;
      o.p(placa([[-w, 0], [w, 0], [w, .34], [-w, .34]], .48, .014), CX, 0, .01, 0); o.p(placa([[-w - .02, 0], [w + .02, 0], [w + .02, .085], [-w - .02, .085]], .53, .012), CX, 0, .345, 0);
      for (const ry of [0, PI / 2]) { o.p(placa([[-.043, 0], [.043, 0], [.043, .352], [-.043, .352]], .53, .004), FI, 0, .004, 0, 1, 1, 1, 0, ry); o.p(placa([[-.046, 0], [.046, 0], [.046, .092], [-.046, .092]], .578, .004), FI, 0, .346, 0, 1, 1, 1, 0, ry); }
      const laco = (L, h) => molda(new THREE.PlaneGeometry(1, .075, 16, 1), v => { const t = v.x + .5, a = t * PI * 2; v.set(L * (1 - cs(a)) * .5, h * sn(a) * .5 + .02 + L * .25 * (1 - cs(a)) * .5, v.y * (1 - .55 * Math.pow(Math.abs(cs(a / 2)), 6))); });
      for (const [a, L, h] of [[.5, .20, .13], [PI + .4, .20, .13], [PI / 2 + .4, .15, .10], [-PI / 2 + .5, .15, .10]]) o.p(laco(L, h), FI, 0, .445, 0, 1, 1, 1, 0, a); for (const a of [1.2, -2.1]) o.p(molda(new THREE.PlaneGeometry(1, .06, 8, 1), v => { const t = v.x + .5; v.set(.03 + t * .21, .02 + .02 * sn(t * 7) - t * t * .03 + .012, v.y * (1 + t * .35)); }), FI, 0, .445, 0, 1, 1, 1, 0, a);
      o.p(GEO.sph, FI, 0, .475, 0, .036, .028, .036); return fecha(o); },
  };
  // domingo = 0 ... sábado = 6
  const FESTAS = [
    { nome: 'Festa da Colheita', ic: '🧺', z: 'solmira', c: () => VIL, R: 32, obj: 'cesto', o: 'cestos de frutas', txt: 'Os moradores espalharam cestos de frutas pela capital para quem ajudar na colheita.' },
    { nome: 'Caça às Conchas', ic: '🐚', z: 'praia', c: () => PVILA, R: 24, obj: 'concha', fem: 1, o: 'conchas da sorte', txt: 'A maré trouxe conchas da sorte para a Vila da Praia. Dizem que cada uma guarda um presente.' },
    { nome: 'Feira dos Jarros', ic: '🏺', z: 'kharum', c: () => OAS, R: 26, obj: 'jarro', o: 'jarros dourados', txt: 'Os mercadores de Kharum esconderam jarros dourados pelo oásis. Quem achar, leva o que tem dentro.' },
    { nome: 'Torneio dos Estandartes', ic: '🚩', z: 'cidadela', c: () => ({ x: 186, z: 5 }), R: 22, obj: 'estandarte', o: 'estandartes', txt: 'Os soldados da Cidadela fincaram estandartes pela cidade: quem tocar em todos é campeão do dia.' },
    { nome: 'Noite das Lanternas', ic: '🏮', z: 'clareira', c: () => ({ x: 361, z: -749 }), R: 18, obj: 'lanterna', fem: 1, o: 'lanternas', txt: 'Na Clareira, lanternas acesas flutuam entre as árvores. Cada uma leva um desejo e devolve um presente.' },
    { nome: 'Fogueira dos Viajantes', ic: '🎒', z: 'acampamento', c: () => ({ x: -112, z: -667 }), R: 18, obj: 'suprimento', o: 'sacos de suprimento', txt: 'No Acampamento, os viajantes deixaram sacos de suprimento para quem chega de longe.' },
    { nome: 'Grande Feira de Solmira', ic: '🎁', z: 'solmira', c: () => VIL, R: 34, obj: 'presente', o: 'presentes', txt: 'Sábado é dia de Grande Feira na capital: há presentes escondidos por toda Solmira.' },
  ];
  const festa = () => FESTAS[new Date().getDay()];
  let objs = [], montadoDia = null, avisouZona = null;
  const geoAnel = new THREE.RingGeometry(0.7, 1.0, 28), matAnel = new THREE.MeshBasicMaterial({ color: 0xffd060, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
  const estado = () => { const F = P.festa = P.festa || {}; if (F.d !== hoje()) { F.d = hoje(); F.pegos = []; F.fim = false; } return F; };
  // lugares do dia: sorteados pela data (todos os jogadores veem os objetos no mesmo lugar)
  function montar() {
    for (const o of objs) { scene.remove(o.g); scene.remove(o.g.userData.anel); } objs = [];
    const f = festa(), c = f.c(), h = hash(hoje() + f.nome), rnd = (k) => (hash(h + ':' + k) % 10000) / 10000;
    for (let i = 0, tent = 0; i < N && tent < 400; tent++) {
      const a = rnd(tent * 2) * Math.PI * 2, r = 5 + rnd(tent * 2 + 1) * f.R, x = c.x + Math.sin(a) * r, z = c.z + Math.cos(a) * r;
      if (blocked(x, z, 0.7) || (typeof isWater === 'function' && isWater(x, z)) || objs.some(o => Math.hypot(o.x - x, o.z - z) < 4)) continue;
      const g = OBJ[f.obj](i); g.position.set(x, groundY(x, z), z); g.rotation.y = rnd(tent + 99) * 6.28; g.scale.setScalar(1.25);
      g.traverse(m => { if (m.isMesh) m.castShadow = !TOUCH; }); scene.add(g);
      const anel = new THREE.Mesh(geoAnel, matAnel); anel.rotation.x = -Math.PI / 2; anel.position.set(x, groundY(x, z) + 0.05, z); scene.add(anel); g.userData.anel = anel;   // brilho no chão para achar de longe
      objs.push({ i, x, z, g, y0: g.position.y }); i++;
    }
    montadoDia = hoje();
  }
  /* 01/01/2027: o prêmio acompanha o nível (as poções eram sempre as pequenas, que não servem a ninguém depois do 40) */
  const IMG = () => (typeof Presenca !== 'undefined' && Presenca.FEST_IMG[new Date().getDay()]) || 'ic_presente', NUM = f => f.fem ? 'as' : 'os';
  const doObjeto = (L, s) => { const [r, b] = Premios.pot(L); return { cr: 120 * L, ...(s < .4 ? { [r]: L >= 80 ? 1 : 2 } : s > .9 ? { frag_carta: 1 } : s > .7 ? { [b]: L >= 80 ? 1 : 2 } : {}) }; };
  const doFim = L => { const c = L >= 100, [r, b] = Premios.pot(L); return { cr: 2500 * L, xp: Premios.xp(L, 8), frag_carta: c ? 6 : 4, frag_cisma: c ? 4 : 2, ...(c ? { frag_fenda: 1 } : { tempera: 2 }), [r]: 3, [b]: 3 }; };
  function pegar(o) {
    const F = estado(), f = festa(), L = Math.max(1, P.lv || 1); if (F.pegos.includes(o.i)) return;
    F.pegos.push(o.i); o.g.visible = false; Audio8.sfx('coin'); burst(new THREE.Vector3(o.x, o.y0 + .5, o.z), 0xffe080, 14, 3, .6);
    log(`<b>${f.nome}</b>, ${F.pegos.length} de ${N} ${f.o}: ${Premios.da(doObjeto(L, Math.random()))}.`, 'gold');
    if (F.pegos.length >= N && !F.fim) { F.fim = true; const p = doFim(L); banner(`VOCÊ ACHOU ${f.fem ? 'TODAS' : 'TODOS'}!`); log(`Prêmio do dia da <b>${f.nome}</b>: ${Premios.da(p)}.`, 'gold'); Premios.aviso({ img: IMG(), tag: 'FESTA DO DIA', titulo: `${maiuscula(NUM(f))} ${N} ${f.o}!`, seg: 8 }, p); Audio8.sfx('level'); }
    try { buildHotbar(); save(); } catch (e) { }
  }
  const maiuscula = t => t[0].toUpperCase() + t.slice(1);
  function update(dt) {
    if (typeof running === 'undefined' || !running) return;
    if (montadoDia !== hoje()) montar();
    const F = estado(), f = festa();
    for (const o of objs) {
      const ja = F.pegos.includes(o.i); o.g.visible = !ja; o.g.userData.anel.visible = !ja; if (ja) continue;
      o.g.userData.anel.scale.setScalar(1 + Math.sin(time * 3 + o.i) * 0.15);
      o.g.rotation.y += dt * 0.6; o.g.position.y = o.y0 + (o.g.userData.flutua ? Math.sin(time * 1.3 + o.i) * 0.25 : Math.abs(Math.sin(time * 2 + o.i)) * 0.08);
      if (!inTower(P.z) && Math.hypot(P.x - o.x, P.z - o.z) < 1.6) pegar(o);
    }
    // ao chegar na vila da festa, um aviso (uma vez por dia)
    const zn = typeof zoneOf === 'function' ? zoneOf(P.x, P.z) : null;
    if (zn === f.z && avisouZona !== hoje()) { avisouZona = hoje(); banner(`HOJE: ${f.nome.toUpperCase()}`);
      log(`<b>${f.nome}</b>: ${f.txt} Ache ${NUM(f)} <b>${N} ${f.o}</b> (${F.pegos.length} de ${N}) e ganhe o prêmio do dia.`, 'gold'); }
  }
  // texto curto para o calendário e para as telas de eventos
  function resumo() { const f = festa(), F = estado(); return `Festa de hoje: <b>${f.nome}</b> (${F.pegos.length} de ${N} ${f.o})`; }
  function semana() { const d = new Date().getDay(), DIAS = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
    return FESTAS.map((f, i) => `<b>${DIAS[i]}</b>: ${f.nome}${i === d ? ' (hoje)' : ''}`).join('<br>'); }
  function onde() { const f = festa(), F = estado(), r = objs.filter(o => !F.pegos.includes(o.i)).sort((a, b) => Math.hypot(a.x - P.x, a.z - P.z) - Math.hypot(b.x - P.x, b.z - P.z))[0]; return r ? { x: r.x, z: r.z, name: f.o } : null; }
  return { update, resumo, semana, festa, onde, lista: FESTAS, prog: () => [estado().pegos.length, N], _objs: () => objs, _OBJ: OBJ };
})();
