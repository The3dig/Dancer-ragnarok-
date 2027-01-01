// =====================================================================
//  Monstros em 3D, com os modelos do jogo de plataforma do Kravenox
//  (kravenox-jogar/plataforma): larvas de segmentos com bocarra, ecos de
//  manto, sentinelas de armadura, raízes com tentáculos e o guerreiro de
//  cristal. Cada tipo é montado uma vez e "achatado" em poucas malhas
//  (uma por material), para o celular desenhar rápido.
// =====================================================================
'use strict';
const Modelos3D = (() => {
  const { GEO, M, B } = Pintura3D;   /* o ateliê (pintura3d.js) */
  const add = (parent, geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); parent.add(m); return m; };
  const addS = (parent, geo, mat, x, y, z, sx, sy, sz) => { const m = add(parent, geo, mat, x, y, z); m.scale.set(sx, sy, sz); return m; };
  const MATX = { crystalV: M(0x3a2068, { emissive: 0x7a3aff, emissiveIntensity: .4, roughness: .2, tx: 'gelo' }) };
  function makeLarva(o){ const g=new THREE.Group(), inner=new THREE.Group(); g.add(inner); const segs=[], n=o.long?8:6;
    const m1=M(o.c1,{roughness:.6}), m2=M(o.c2,{roughness:.5}), core=new THREE.MeshBasicMaterial({color:o.core||0xffaa5a,transparent:true,opacity:.8}), ring=M(0x141a12);
    for(let i=0;i<n;i++){ const t=i/(n-1), r=.25-t*.12, seg=new THREE.Group(); seg.position.set(-i*.2+.55,r,0); seg.userData.y=r; inner.add(seg);
      addS(seg,GEO.sph,m1,0,0,0,r*1.15,r,r); addS(seg,GEO.sph,m2,-r*.25,r*.5,0,r*.6,r*.32,r*.55,false); addS(seg,GEO.sph,core,0,-r*.05,r*.8,r*.38,r*.38,r*.2,false);
      if(i>0) add(seg,new THREE.TorusGeometry(r*.98,r*.08,4,12),ring,0,0,0,false).rotation.y=Math.PI/2;
      if(o.crystal&&i%2===0){ const c=addS(seg,GEO.crystal,MATX.crystalV,0,r*1.15,0,.7,1.8,.7,false); c.rotation.z=rand(-.3,.3); }
      if(o.armor&&i%2===1) addS(seg,new THREE.SphereGeometry(1,10,6,0,Math.PI*2,0,Math.PI/2),M(0x3a3640,{metalness:.5,roughness:.4}),0,r*.1,0,r*1.25,r*1.12,r*1.15);
      if(o.long&&i>0) [-1,1].forEach(z=>{ const l=addS(seg,GEO.cyl,m1,0,-r*.9,z*r*.5,.02,r*.9,.02,false); l.rotation.x=z*.5; });
      segs.push(seg); }
    const head=segs[0];
    add(head,new THREE.TorusGeometry(.13,.04,6,14),M(0x2a1410),.24,0,0,false).rotation.y=Math.PI/2;
    add(head,new THREE.CircleGeometry(.13,14),B(0x120404),.25,0,0,false).rotation.y=Math.PI/2;
    for(let k=0;k<7;k++){ const a=k/7*Math.PI*2, tt=addS(head,GEO.cone,M(0xf2ead8),.25,Math.sin(a)*.1,Math.cos(a)*.1,.02,.08,.02,false); tt.rotation.z=-Math.PI/2; }
    addS(head,GEO.sph,B(0xff3a2a),.1,.2,0,.06,.06,.06,false);
    return {g,inner,segs}; }
  // Ecos, Sombras e Lembranças: mantos com capuz, rosto escuro e olhos brilhando
  function makeGhost(o){ const g=new THREE.Group(), inner=new THREE.Group(); g.add(inner);
    const cl=M(o.c1,{roughness:.85,side:THREE.DoubleSide,transparent:!!o.glow,opacity:o.glow?.88:1,emissive:o.glow?o.c1:0x000000,emissiveIntensity:o.glow?.3:0});
    add(inner,new THREE.ConeGeometry(.36,1.0,12,1,true),cl,0,.5,0);
    const hem=new THREE.Group(); inner.add(hem); for(let k=0;k<9;k++){ const a=k/9*Math.PI*2, c=addS(hem,GEO.cone,cl,Math.cos(a)*.32,.02,Math.sin(a)*.32,.08,.2,.08,false); c.rotation.x=Math.PI; }
    addS(inner,GEO.sph,cl,0,1.02,0,.27,.29,.27); addS(inner,GEO.sph,B(0x07050a),0,.99,.11,.19,.21,.17,false);
    [-1,1].forEach(s=>{ addS(inner,GEO.sph,B(o.eye),s*.075,1.02,.27,.045,.045,.03,false); const sl=addS(inner,GEO.cone,cl,s*.3,.62,.12,.09,.42,.09); sl.rotation.z=s*.7; sl.rotation.x=-.4;
      addS(inner,GEO.sph,M(0x9a9aa8),s*.42,.45,.24,.05,.05,.05,false); });
    if(o.crystal) for(let k=0;k<3;k++){ const c=addS(inner,GEO.crystal,MATX.crystalV,rand(-.2,.2),rand(.3,.8),-.2,.5,1.2,.5,false); c.rotation.z=rand(-.5,.5); }
    return {g,inner,hem}; }
  // Sentinelas: armadura escura, viseira com brilho violeta e espada corroída
  function makeSentinel(o){ const g=new THREE.Group(), inner=new THREE.Group(); g.add(inner);
    const a1=M(o.c1,{metalness:.55,roughness:.45,emissive:o.trim||0x000000,emissiveIntensity:o.trim?.12:0}), a2=M(o.c2,{metalness:.5,roughness:.5}), glow=B(o.eye);
    [-1,1].forEach(s=>{ addS(inner,GEO.box,a2,s*.12,.25,0,.16,.5,.2); addS(inner,GEO.box,a1,s*.12,.04,.04,.18,.08,.28); });
    addS(inner,GEO.box,a1,0,.8,0,.5,.6,.32); addS(inner,GEO.box,a2,0,.62,.17,.32,.5,.02,false); addS(inner,GEO.box,glow,0,.72,.18,.04,.32,.01,false);
    [-1,1].forEach(s=>{ addS(inner,GEO.box,a1,s*.32,1.04,0,.2,.14,.32); addS(inner,GEO.box,a2,s*.32,.78,0,.12,.42,.14); });
    addS(inner,GEO.box,a1,0,1.28,0,.3,.32,.3);
    if(!o.faceless) addS(inner,GEO.box,glow,0,1.3,.155,.2,.04,.01,false);
    if(o.trim) [[0,1.45,.16,.32,.02],[0,.5,.17,.5,.02]].forEach(([x,y,z,w,h])=>addS(inner,GEO.box,B(o.trim),x,y,z,w,h,.01,false));
    const sw=new THREE.Group(); sw.position.set(.34,.58,.12); inner.add(sw);
    addS(sw,GEO.box,M(0x5a4e66,{metalness:.7,roughness:.5}),0,-.1,.12,.07,.9,.04).rotation.x=0; addS(sw,GEO.box,glow,0,-.1,.145,.015,.82,.01,false); addS(sw,GEO.box,a2,0,.36,.12,.22,.05,.08);
    sw.rotation.z=.2;
    return {g,inner,arm:sw}; }
  // Raízes: tronco torcido, tentáculos que se mexem e olhos vermelhos
  function makeRoot(o){ const g=new THREE.Group(), inner=new THREE.Group(); g.add(inner); const tend=[];
    const m1=M(o.c1,{roughness:.9}), m2=M(o.c2,{roughness:.9});
    addS(inner,GEO.sph,m2,0,.04,0,.5,.12,.4); const tr=addS(inner,GEO.cone,m1,0,.55,0,.22,1.1,.22); tr.rotation.y=.4;
    for(let k=0;k<o.n;k++){ const piv=new THREE.Group(); const a=k/o.n*Math.PI*2; piv.position.set(Math.cos(a)*.12,rand(.25,.85),Math.sin(a)*.1); inner.add(piv);
      let par=piv; for(let j=0;j<3;j++){ const seg=new THREE.Group(); seg.position.y=j?.26:0; par.add(seg); addS(seg,GEO.cyl,j%2?m2:m1,0,.13,0,.035-j*.008,.26,.035-j*.008,false); seg.rotation.z=(j?.35:0)*(k%2?1:-1); par=seg; }
      piv.rotation.z=(Math.cos(a)>0?-1:1)*rand(.6,1.3); piv.rotation.x=rand(-.4,.4); piv.userData.base=piv.rotation.z; piv.userData.ph=Math.random()*6; tend.push(piv); }
    for(let k=0;k<o.eyes;k++) addS(inner,GEO.sph,B(o.eye),(k-(o.eyes-1)/2)*.11,.72+(k%2)*.06,.16,.04,.04,.03,false);
    if(o.mouth){ addS(inner,GEO.sph,B(0x120404),0,.5,.17,.12,.06,.04,false); for(let k=0;k<5;k++){ const t=addS(inner,GEO.cone,M(0xe8dcc8),-.08+k*.04,.52,.19,.012,.05,.012,false); t.rotation.z=Math.PI; } }
    return {g,inner,tend}; }
  // Guerreiro Cristalizado: corpo de cristal escuro com brilho violeta
  function makeCrystalman(){ const g=new THREE.Group(), inner=new THREE.Group(); g.add(inner); const m=MATX.crystalV, d=M(0x2a2040,{roughness:.3,metalness:.4});
    [-1,1].forEach(s=>addS(inner,GEO.crystal,d,s*.12,.3,0,.45,1.6,.45)); addS(inner,GEO.crystal,m,0,.85,0,1.2,1.6,.8); addS(inner,GEO.crystal,d,0,1.28,0,.6,.9,.6);
    addS(inner,GEO.box,B(0xd8a8ff),0,1.3,.11,.12,.025,.01,false);
    [-1,1].forEach(s=>{ const c=addS(inner,GEO.crystal,m,s*.34,1.05,0,.4,.9,.4,false); c.rotation.z=s*.6; });
    const arm=new THREE.Group(); arm.position.set(.32,.75,.1); inner.add(arm); const bl=addS(arm,GEO.crystal,m,0,-.2,0,.3,3,.2); bl.rotation.z=.15;
    return {g,inner,arm}; }
  // Mão da Névoa: braços cinzentos que saem do chão
  // Sentinela sem Rosto e Larva-Mãe: as versões de chefe do jogo de plataforma
  function makeSemRosto() { const g = new THREE.Group(), inner = new THREE.Group(); g.add(inner); const S = makeSentinel({ c1: 0x2a2632, c2: 0x16131c, eye: 0xb26bff, faceless: true }); S.g.scale.setScalar(2.0); inner.add(S.g); addS(inner, GEO.box, B(0xb26bff), 0, 2.6, .32, .5, .05, .02); return { g, inner }; }

  // ---------------- bichos do mar da Praia de Cômodo
  function makeCaranguejo(o) {                                              // carapaça larga, 6 patas, duas pinças e olhos em hastes
    const g = new THREE.Group(), inner = new THREE.Group(); g.add(inner);
    const cas = M(o.c1, { roughness: .45 }), esc = M(o.c2, { roughness: .5 }), olho = B(0x111111);
    addS(inner, GEO.sph, cas, 0, .38, 0, .55, .26, .45); addS(inner, GEO.sph, esc, 0, .3, .05, .5, .16, .4);
    for (const sx of [-1, 1]) {
      for (let k = 0; k < 3; k++) { const p1 = addS(inner, GEO.cyl, esc, sx * .55, .26, -.18 + k * .2, .04, .32, .04); p1.rotation.z = sx * 1.0; const p2 = addS(inner, GEO.cyl, cas, sx * .78, .1, -.18 + k * .2, .035, .28, .035); p2.rotation.z = -sx * .35; }
      const br = addS(inner, GEO.cyl, cas, sx * .42, .36, .42, .06, .3, .06); br.rotation.x = 1.2; br.rotation.z = -sx * .4;
      addS(inner, GEO.sph, cas, sx * .52, .4, .66, .18, .14, .2); const dedo = addS(inner, GEO.cone, esc, sx * .48, .42, .84, .07, .2, .07); dedo.rotation.x = Math.PI / 2;
      addS(inner, GEO.cyl, esc, sx * .12, .62, .3, .025, .16, .025); addS(inner, GEO.sph, olho, sx * .12, .71, .3, .05, .05, .05);
    }
    if (o.coroa) for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2, c = addS(inner, GEO.cone, M(0xffd040, { metalness: .6, roughness: .3, emissive: 0x6a4a00 }), Math.cos(a) * .22, .7, Math.sin(a) * .18, .07, .2, .07); }
    return { g, inner };
  }
  function makeMedusa(o) {                                                  // sino translúcido que brilha e tentáculos pendurados
    const g = new THREE.Group(), inner = new THREE.Group(); g.add(inner);
    const sino = M(o.c1, { transparent: true, opacity: .75, emissive: o.c1, emissiveIntensity: .5, roughness: .2, side: THREE.DoubleSide });
    add(inner, new THREE.SphereGeometry(.45, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), sino, 0, .9, 0);
    addS(inner, GEO.sph, B(o.c2), 0, 1.0, 0, .18, .12, .18);
    for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2, t = addS(inner, GEO.cyl, sino, Math.cos(a) * .28, .55, Math.sin(a) * .28, .025, .7, .025); t.rotation.z = Math.cos(a) * .15; }
    return { g, inner };
  }
  function makeTartaruga(o) {                                               // casco com espinhos, cabeça e nadadeiras
    const g = new THREE.Group(), inner = new THREE.Group(); g.add(inner);
    const cas = M(o.c1, { roughness: .6 }), pele = M(o.c2, { roughness: .7 });
    addS(inner, GEO.sph, cas, 0, .4, 0, .65, .38, .75); addS(inner, GEO.sph, pele, 0, .2, 0, .6, .12, .7);
    for (let k = 0; k < 7; k++) { const a = k / 7 * Math.PI * 2, e = addS(inner, GEO.cone, M(0xe8e0c8), Math.cos(a) * .35, .66, Math.sin(a) * .4, .07, .22, .07); e.rotation.z = -Math.cos(a) * .4; }
    addS(inner, GEO.sph, pele, 0, .35, .85, .2, .18, .25); for (const sx of [-1, 1]) { addS(inner, GEO.sph, B(0x111111), sx * .1, .42, 1.0, .04, .04, .04); const n = addS(inner, GEO.sph, pele, sx * .6, .18, .35, .3, .06, .14); n.rotation.y = sx * .5; const t = addS(inner, GEO.sph, pele, sx * .45, .18, -.5, .2, .06, .12); t.rotation.y = -sx * .5; }
    return { g, inner };
  }
  // Mão Pálida: antebraço magro saindo de terra revirada, dedos em garra (livro I, cap. 8)
  function makeMao(o) {
    const g = new THREE.Group(), inner = new THREE.Group(); g.add(inner);
    const pele = M(o.c1, { roughness: .8 }), unha = M(0x2a2420, { roughness: .5 }), terra = M(0x2e2620, { roughness: 1 });
    addS(inner, GEO.sph, terra, 0, 0, 0, .4, .1, .36);
    for (let k = 0; k < 9; k++) { const a = k / 9 * Math.PI * 2 + (k % 2) * .3, rr = .2 + (k % 3) * .08; addS(inner, GEO.sph, terra, Math.cos(a) * rr, .04, Math.sin(a) * rr, .07 + (k % 3) * .03, .06 + (k % 2) * .03, .06 + (k % 3) * .02); }
    const arm = new THREE.Group(); arm.rotation.z = .12; arm.rotation.x = -.1; inner.add(arm);
    add(arm, new THREE.CylinderGeometry(.075, .1, .8, 8), pele, 0, .4, 0);
    addS(arm, GEO.sph, pele, 0, .82, 0, .085, .06, .07);
    addS(arm, GEO.sph, pele, 0, .95, 0, .13, .13, .06);
    for (let k = 0; k < 4; k++) { const len = k === 1 || k === 2 ? .17 : .14, d1 = new THREE.Group(); d1.position.set(-.105 + k * .07, 1.07, 0); d1.rotation.z = (k - 1.5) * .1; d1.rotation.x = .6; arm.add(d1);
      add(d1, new THREE.CylinderGeometry(.022, .026, len, 6), pele, 0, len / 2, 0); addS(d1, GEO.sph, pele, 0, len, 0, .026, .026, .026);
      const d2 = new THREE.Group(); d2.position.y = len; d2.rotation.x = 1.0; d1.add(d2);
      add(d2, new THREE.CylinderGeometry(.016, .022, len * .8, 6), pele, 0, len * .4, 0); addS(d2, GEO.cone, unha, 0, len * .85, .005, .016, .06, .012); }
    const po = new THREE.Group(); po.position.set(.13, .92, .02); po.rotation.z = -.8; po.rotation.x = .3; arm.add(po);
    add(po, new THREE.CylinderGeometry(.022, .03, .14, 6), pele, 0, .07, 0); addS(po, GEO.cone, unha, 0, .16, 0, .018, .05, .014);
    return { g, inner };
  }
  // Sussurro da Névoa: manto de névoa que afina num rabo de fumaça, braços estendidos e olhos frios
  function makeSussurro(o) { const r = novo(), nv = M(o.c1, { transparent: true, opacity: .6, roughness: 1, side: THREE.DoubleSide, emissive: o.c1, emissiveIntensity: .25 });
    add(r.inner, new THREE.LatheGeometry([[.02, 0], [.06, .15], [.12, .35], [.2, .6], [.27, .85], [.3, 1.05], [.26, 1.2], [0, 1.24]].map(([a, b]) => new THREE.Vector2(a, b)), 14), nv, 0, .2, 0);
    addS(r.inner, GEO.sph, nv, 0, 1.5, -.02, .24, .27, .24); addS(r.inner, GEO.sph, B(0x0a0c14), 0, 1.47, .1, .16, .19, .14);
    for (const s of [-1, 1]) addS(r.inner, GEO.sph, B(o.eye), s * .06, 1.5, .23, .03, .022, .02);
    for (const s of [-1, 1]) { const b = add(r.inner, new THREE.ConeGeometry(.08, .7, 8, 1, true), nv, s * .26, 1.05, .22); b.rotation.x = -1.15; b.rotation.z = s * .2;
      for (let d = 0; d < 3; d++) { const dd = addS(r.inner, GEO.cone, nv, s * .3 + (d - 1) * .03, .92, .56, .012, .12, .012); dd.rotation.x = 1.6; } }
    for (let k = 0; k < 4; k++) addS(r.inner, GEO.sph, nv, Math.sin(k * 1.7) * .12, .35 + k * .22, -.2 - k * .04, .1 - k * .015, .14, .1 - k * .015);
    return r; }
  // ================= formas novas (pedido do Rone: "tem muito bicho igual que deveria ter formas diferentes").
  // Antes 11 bichos eram o mesmo fantasma de capuz trocando só a cor. Cada um ganhou silhueta própria. Criadas para o jogo.
  const novo = () => { const g = new THREE.Group(), inner = new THREE.Group(); g.add(inner); return { g, inner }; };
  const tubo = (par, pts, r, mat) => add(par, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), 24, r, 7), mat);
  // Eco Faminto: uma boca enorme que flutua, cheia de dentes, com um rabinho de fumaça
  function makeBoca(o) { const r = novo(), pele = M(o.c1, { roughness: .8 }), dente = M(0xf2ead8, { roughness: .5 }), goela = B(0x2a0610);
    const cima = add(r.inner, new THREE.SphereGeometry(.55, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), pele, 0, .75, 0); cima.rotation.x = -.35;
    const baixo = add(r.inner, new THREE.SphereGeometry(.5, 16, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), pele, 0, .62, .05); baixo.rotation.x = .3;
    addS(r.inner, GEO.sph, goela, 0, .7, .08, .4, .14, .36);
    for (let k = 0; k < 9; k++) { const a = -1.2 + k * 0.3; const d1 = addS(r.inner, GEO.cone, dente, Math.sin(a) * .42, .72, Math.cos(a) * .42, .06, .16, .06); d1.rotation.x = Math.PI;
      const d2 = addS(r.inner, GEO.cone, dente, Math.sin(a + .15) * .38, .63, Math.cos(a + .15) * .38, .05, .13, .05); }
    for (const s of [-1, 1]) addS(r.inner, GEO.sph, B(o.eye), s * .2, 1.05, .32, .07, .09, .05);
    const rabo = addS(r.inner, GEO.cone, M(o.c1, { transparent: true, opacity: .7 }), 0, .2, -.35, .22, .7, .22); rabo.rotation.x = 2.4;
    return r; }
  // Sombra Errante: uma serpente de sombra ondulando no ar
  function makeSerpe(o) { const r = novo(), pele = M(o.c1, { roughness: .6, emissive: o.c1, emissiveIntensity: .15 }), pts = [];
    for (let k = 0; k <= 10; k++) pts.push([Math.sin(k * .9) * .35, .35 + k * .02, -1 + k * .2]);
    tubo(r.inner, pts, .13, pele);
    const cab = addS(r.inner, GEO.sph, pele, pts[10][0], pts[10][1] + .05, pts[10][2] + .1, .2, .17, .3);
    for (const s of [-1, 1]) addS(r.inner, GEO.sph, B(o.eye), pts[10][0] + s * .1, pts[10][1] + .12, pts[10][2] + .28, .04, .05, .04);
    for (let k = 2; k < 10; k += 2) { const p = pts[k], e = addS(r.inner, GEO.cone, B(o.eye), p[0], p[1] + .14, p[2], .04, .14, .04); }
    return r; }
  // Eco das Cinzas: um núcleo de brasa com pedaços de cinza girando em volta
  function makeCinzas(o) { const r = novo(), cinza = M(0x3a3434, { roughness: 1, flatShading: true }), brasa = M(0x2a0a04, { emissive: o.eye, emissiveIntensity: 1.2 });
    addS(r.inner, new THREE.IcosahedronGeometry(1, 0), brasa, 0, .7, 0, .26, .26, .26);
    for (let k = 0; k < 14; k++) { const a = k * 2.399, h = .2 + (k % 5) * .2, rr = .38 + (k % 3) * .14; const c = addS(r.inner, new THREE.IcosahedronGeometry(1, 0), cinza, Math.cos(a) * rr, h, Math.sin(a) * rr, .07 + (k % 3) * .03, .06, .08); c.rotation.set(k, k * 2, 0); }
    for (const s of [-1, 1]) addS(r.inner, GEO.sph, B(0xffe0a0), s * .08, .76, .22, .035, .035, .03);
    return r; }
  // Memória Aprisionada: um cristal alto com um vulto preso dentro
  function makePrisao(o) { const r = novo(), cr = M(o.c1, { transparent: true, opacity: .45, roughness: .1, metalness: .2, emissive: o.c1, emissiveIntensity: .25, flatShading: true });
    addS(r.inner, new THREE.OctahedronGeometry(1, 0), cr, 0, .9, 0, .38, .9, .38);
    const vulto = M(0x1a1420, { roughness: 1 }); addS(r.inner, GEO.sph, vulto, 0, 1.1, 0, .1, .11, .1); addS(r.inner, GEO.cone, vulto, 0, .8, 0, .13, .4, .13);
    for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2, c = addS(r.inner, new THREE.OctahedronGeometry(1, 0), cr, Math.cos(a) * .4, .12, Math.sin(a) * .4, .1, .22, .1); c.rotation.z = Math.cos(a) * .4; }
    return r; }
  // Eco da Cidade: lampião vivo, chama azul presa numa gaiola, pano rasgado embaixo
  function makeLampiao(o) { const r = novo(), ferro = M(0x2a2a30, { metalness: .6, roughness: .4 }), chama = M(0x0a1a2a, { emissive: o.eye, emissiveIntensity: 1.3, transparent: true, opacity: .9 });
    for (const [x, z] of [[-.2, -.2], [.2, -.2], [-.2, .2], [.2, .2]]) addS(r.inner, GEO.cyl, ferro, x, 1.0, z, .02, .55, .02);
    addS(r.inner, GEO.box, ferro, 0, 1.3, 0, .5, .05, .5); addS(r.inner, GEO.box, ferro, 0, .72, 0, .5, .05, .5);
    addS(r.inner, GEO.cone, ferro, 0, 1.45, 0, .32, .25, .32); addS(r.inner, GEO.sph, ferro, 0, 1.6, 0, .05, .05, .05);
    addS(r.inner, GEO.cone, chama, 0, 1.02, 0, .13, .4, .13);
    const pano = M(o.c1, { side: THREE.DoubleSide, transparent: true, opacity: .8 });
    for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2, p = addS(r.inner, GEO.cone, pano, Math.cos(a) * .15, .35, Math.sin(a) * .15, .12, .7, .05); p.rotation.set(Math.PI + Math.sin(a) * .2, a, 0); }
    return r; }
  // Memória Afogada: cabeça curvada e cabelo comprido flutuando como na água
  function makeAfogada(o) { const r = novo(), pele = M(o.c1, { transparent: true, opacity: .8, emissive: o.c1, emissiveIntensity: .2 }), cabelo = M(0x0a2a34, { roughness: .9 });
    addS(r.inner, GEO.sph, pele, 0, 1.0, 0, .22, .25, .22); addS(r.inner, GEO.cone, pele, 0, .62, 0, .25, .6, .2);
    for (const s of [-1, 1]) { const b = addS(r.inner, GEO.cyl, pele, s * .28, .6, .08, .04, .5, .04); b.rotation.z = s * .35; }
    for (let k = 0; k < 9; k++) { const a = k / 9 * Math.PI * 2, x = Math.cos(a) * .18, z = Math.sin(a) * .18 - .05; tubo(r.inner, [[x, 1.1, z], [x * 1.6, .8, z * 1.6 - .1], [x * 2.2 + Math.sin(k) * .1, .4, z * 2 - .25]], .025, cabelo); }
    for (const s of [-1, 1]) addS(r.inner, GEO.sph, B(o.eye), s * .08, 1.0, .19, .03, .015, .02);
    return r; }
  // Lume Errante: chama viva com faíscas em volta
  function makeLume(o) { const r = novo(), f1 = M(0x2a1a04, { emissive: 0xffb040, emissiveIntensity: 1.4 }), f2 = M(0x2a2008, { emissive: 0xfff0a0, emissiveIntensity: 1.5 });
    addS(r.inner, GEO.sph, f1, 0, .45, 0, .3, .3, .3); addS(r.inner, GEO.cone, f1, 0, .85, 0, .26, .7, .26); addS(r.inner, GEO.cone, f2, 0, .72, .02, .14, .45, .14);
    for (let k = 0; k < 7; k++) { const a = k / 7 * Math.PI * 2; addS(r.inner, GEO.sph, f2, Math.cos(a) * .55, .4 + (k % 3) * .25, Math.sin(a) * .55, .04, .04, .04); }
    for (const s of [-1, 1]) addS(r.inner, GEO.sph, B(0x3a1a04), s * .09, .55, .27, .04, .05, .03);
    return r; }
  // Sussurro da Névoa: nuvem de névoa cheia de olhinhos
  function makeNevoa(o) { const r = novo(), nv = M(o.c1, { transparent: true, opacity: .55, roughness: 1 });
    for (let k = 0; k < 7; k++) { const a = k * 2.1; addS(r.inner, GEO.sph, nv, Math.cos(a) * .3, .55 + (k % 3) * .15, Math.sin(a) * .25, .32, .26, .3); }
    for (let k = 0; k < 9; k++) { const a = -0.9 + k * .22; addS(r.inner, GEO.sph, B(o.eye), Math.sin(a) * .48, .5 + (k % 3) * .17, Math.cos(a) * .4, .035, .035, .02); }
    return r; }
  // Dama sem Olhos: vestido branco, cabelo longo e preto escondendo o rosto, que não tem olhos (livro I, cap. 8)
  function makeDama(o) { const r = novo(), vest = M(0xe4e6ee, { side: THREE.DoubleSide, roughness: .8, transparent: true, opacity: .92, emissive: 0x9a9ca8, emissiveIntensity: .7 }), pele = M(0xd8dad6, { roughness: .5, emissive: 0x6a6c70, emissiveIntensity: .6 }), cab = M(0x0a080c, { roughness: .9, side: THREE.DoubleSide });
    add(r.inner, new THREE.LatheGeometry([[.6, 0], [.5, .2], [.38, .6], [.24, 1.0], [.17, 1.3], [.15, 1.42], [0, 1.46]].map(([a, b]) => new THREE.Vector2(a, b)), 18), vest, 0, 0, 0);
    addS(r.inner, GEO.sph, vest, 0, 1.4, 0, .2, .08, .13);
    addS(r.inner, GEO.cyl, pele, 0, 1.5, 0, .05, .14, .05); addS(r.inner, GEO.sph, pele, 0, 1.7, .01, .13, .16, .14);
    addS(r.inner, GEO.sph, cab, 0, 1.73, -.02, .145, .17, .145);
    add(r.inner, new THREE.CylinderGeometry(.14, .2, .95, 12, 1, true, Math.PI * .4, Math.PI * 1.2), cab, 0, 1.28, -.01);
    for (const s of [-1, 1]) { const f = addS(r.inner, GEO.cyl, cab, s * .075, 1.5, .1, .04, .5, .02); f.rotation.z = s * .06; }
    for (const s of [-1, 1]) { const b = addS(r.inner, GEO.cyl, vest, s * .2, 1.12, .02, .045, .5, .045); b.rotation.z = s * .18; addS(r.inner, GEO.sph, pele, s * .26, .84, .04, .045, .07, .04); }
    return r; }
  // Sombra do Vale: vulto alto de manto esfarrapado, capuz caído para a frente e braços até os joelhos
  function makeAlto(o) { const r = novo(), sb = M(o.c1, { roughness: 1, side: THREE.DoubleSide });
    add(r.inner, new THREE.LatheGeometry([[.34, 0], [.3, .4], [.22, 1.0], [.2, 1.45], [.12, 1.7], [0, 1.75]].map(([a, b]) => new THREE.Vector2(a, b)), 12), sb, 0, 0, 0);
    for (let k = 0; k < 11; k++) { const a = k / 11 * Math.PI * 2, c = addS(r.inner, GEO.cone, sb, Math.cos(a) * .31, .05, Math.sin(a) * .31, .06, .3 + (k % 3) * .08, .05); c.rotation.x = Math.PI; }
    const cap = addS(r.inner, GEO.cone, sb, 0, 1.95, .1, .17, .42, .17); cap.rotation.x = .5;
    addS(r.inner, GEO.sph, sb, 0, 1.82, .1, .15, .17, .15); addS(r.inner, GEO.sph, B(0x000000), 0, 1.8, .2, .1, .12, .06);
    for (const s of [-1, 1]) addS(r.inner, GEO.sph, B(o.eye), s * .045, 1.82, .25, .022, .028, .015);
    for (const s of [-1, 1]) { const b = add(r.inner, new THREE.CylinderGeometry(.035, .06, 1.15, 6), sb, s * .27, 1.05, .08); b.rotation.z = s * .14; b.rotation.x = -.15;
      for (let d = 0; d < 3; d++) { const dd = addS(r.inner, GEO.cone, sb, s * .35 + (d - 1) * .03, .42, .17, .015, .2, .015); dd.rotation.x = Math.PI - .3; } }
    return r; }
  // Serpente das Ondas: serpente do mar com barbatanas e escamas brilhando
  function makeSerpMar(o) { const r = novo(), pele = M(o.c1, { roughness: .35, metalness: .3 }), barb = M(o.c2, { side: THREE.DoubleSide, transparent: true, opacity: .8 }), pts = [];
    for (let k = 0; k <= 10; k++) pts.push([Math.sin(k * .8) * .3, .12 + Math.max(0, k - 6) * .14, -1 + k * .18]);
    tubo(r.inner, pts, .16, pele); const h = pts[10];
    addS(r.inner, GEO.sph, pele, h[0], h[1] + .05, h[2] + .12, .2, .17, .32);
    for (const s of [-1, 1]) { addS(r.inner, GEO.sph, B(o.eye), h[0] + s * .11, h[1] + .12, h[2] + .26, .04, .04, .04); const f = addS(r.inner, GEO.cone, barb, h[0] + s * .22, h[1] + .1, h[2], .03, .3, .16); f.rotation.z = -s * 1.2; }
    for (let k = 1; k < 10; k++) { const p = pts[k], f = addS(r.inner, GEO.cone, barb, p[0], p[1] + .16, p[2], .02, .2, .1); }
    return r; }
  // Guarda de Ossos: esqueleto de guarda com costelas, escudo e lança
  function makeEsqueleto(o) { const r = novo(), osso = M(o.c1, { roughness: .6 }), ferro = M(0x5a5a62, { metalness: .5, roughness: .5 });
    for (const s of [-1, 1]) { addS(r.inner, GEO.cyl, osso, s * .1, .3, 0, .035, .6, .035); addS(r.inner, GEO.cyl, osso, s * .26, .95, 0, .03, .55, .03); }
    addS(r.inner, GEO.cyl, osso, 0, .95, -.05, .035, .65, .035);
    for (let k = 0; k < 4; k++) add(r.inner, new THREE.TorusGeometry(.16 - k * .015, .018, 5, 14, Math.PI * 1.4), osso, 0, 1.12 - k * .1, 0).rotation.set(Math.PI / 2, 0, Math.PI * .8);
    addS(r.inner, GEO.box, osso, 0, .65, 0, .28, .06, .14);
    addS(r.inner, GEO.sph, osso, 0, 1.48, 0, .15, .16, .15); for (const s of [-1, 1]) addS(r.inner, GEO.sph, B(o.eye), s * .055, 1.49, .12, .035, .04, .02);
    addS(r.inner, GEO.cyl, ferro, -.32, 1.0, .1, .2, .03, .2).rotation.x = Math.PI / 2;
    addS(r.inner, GEO.cyl, ferro, .32, 1.1, .08, .02, 1.7, .02); addS(r.inner, GEO.cone, ferro, .32, 2.0, .08, .05, .2, .05);
    return r; }
  // ---------------- receitas: tipo do MMO → modelo
  const R = {
    pompom: () => makeLarva({ c1: 0x5c6650, c2: 0x8a9476 }),
    besouro: () => makeLarva({ c1: 0x4e5662, c2: 0x7a8496, core: 0xc88cff, crystal: true }),
    larva: () => makeLarva({ c1: 0x56604a, c2: 0x7e8a6a, long: true }),
    verme: () => makeLarva({ c1: 0x5c6650, c2: 0x8a9476, armor: true, long: true }),
    larvaMae: () => makeLarva({ c1: 0x5a3a66, c2: 0x8a6a9a, core: 0xff7ad0, long: true, armor: true }),
    larvaFogo: () => makeLarva({ c1: 0x5a2a1a, c2: 0x8a4a2a, core: 0xff7828, long: true }),
    zunzum: () => makeBoca({ c1: 0x7a6a90, eye: 0xff5a2a }),
    serpe: () => makeSerpe({ c1: 0x2a2030, eye: 0xc18bff }),
    esfera: () => makeGhost({ c1: 0x5a3a8a, eye: 0xff5a2a, crystal: true }),
    sentinela: () => makeSentinel({ c1: 0x2a2632, c2: 0x16131c, eye: 0xb26bff }),
    guardiao: () => makeSemRosto(),
    fungolino: () => makeRoot({ c1: 0x7a5232, c2: 0x9a7048, eye: 0xff3c3c, eyes: 1, n: 6 }),   // cor de madeira (antes quase preta: sumia no trigo de dia)
    raizPetra: () => makeRoot({ c1: 0x4a3a30, c2: 0x2a201a, eye: 0xe0c060, eyes: 2, n: 8, mouth: true }),
    cristalizado: () => makeCrystalman(),
    // Valdora
    raizNegra: () => makeRoot({ c1: 0x120a0e, c2: 0x241418, eye: 0xff6a20, eyes: 2, n: 9, mouth: true }),
    ecoCinza: () => makeCinzas({ c1: 0x6a6266, eye: 0xff8a3a }),
    larvaCinza: () => makeLarva({ c1: 0x4a4446, c2: 0x6e6668, core: 0xff7a3a, long: true, armor: true }),
    sentinelaMuralha: () => makeSentinel({ c1: 0x3a3238, c2: 0x1a1418, eye: 0xff3a3a }),
    // Floresta Morta (livro I, cap. 4): larvas maiores, de membros alongados; umas com cristais crescendo na carne,
    // outras com pedaços de armadura antiga; raízes que se mexem como ossos; memórias presas nos cristais do Templo
    larvaPernalta: () => { const r = makeLarva({ c1: 0x3e3a34, c2: 0x6e665a, core: 0x9a7aff, long: true }); r.g.scale.set(1.7, 1.9, 1.7); return r; },
    larvaCristal: () => { const r = makeLarva({ c1: 0x2c2638, c2: 0x544468, core: 0xd070ff, long: true, crystal: true }); r.g.scale.setScalar(1.7); return r; },
    larvaAntiga: () => { const r = makeLarva({ c1: 0x4a4238, c2: 0x9a907e, core: 0xffd070, long: true, armor: true }); r.g.scale.setScalar(1.85); return r; },
    raizOssuda: () => { const r = makeRoot({ c1: 0xcfc4a8, c2: 0x8a7e68, eye: 0x9a6aff, eyes: 2, n: 10, mouth: true }); r.g.scale.setScalar(1.3); return r; },
    memoria: () => makePrisao({ c1: 0xd8c078, eye: 0xffffff }),
    guardiaoBranco: () => {                                                   // armadura branca rachada, máscara e lança (a Ordem da Essência)
      const g = new THREE.Group(), inner = new THREE.Group(); g.add(inner);
      const S = makeSentinel({ c1: 0xdcdce4, c2: 0xa4a4b2, eye: 0x7ad8ff, faceless: true }); S.g.scale.setScalar(2.1); inner.add(S.g);
      const haste = M(0xd8c8a0, { roughness: .4 }), ponta = M(0xe8f4ff, { roughness: .2, metalness: .6 }), runa = new THREE.MeshBasicMaterial({ color: 0x7ad8ff });
      const l = add(inner, new THREE.CylinderGeometry(.05, .05, 4.2, 6), haste, .95, 2.2, .35, false); l.rotation.x = .12;
      const pt = add(inner, new THREE.ConeGeometry(.14, .7, 6), ponta, .95, 4.55, .6, false); pt.rotation.x = .12;
      add(inner, new THREE.BoxGeometry(.5, .06, .06), runa, .95, 3.95, .55, false);
      addS(inner, GEO.box, runa, 0, 2.7, .34, .55, .06, .02);
      return { g, inner };
    },
    // Praia de Cômodo: bichos do mar na beira d'água
    caranguejo: () => makeCaranguejo({ c1: 0xd8482a, c2: 0xf0a070 }),
    reiCaranguejo: () => makeCaranguejo({ c1: 0x9a1a3a, c2: 0xe07a6a, coroa: true }),
    medusa: () => makeMedusa({ c1: 0x8ad8ff, c2: 0xff8ad8 }),
    tartaruga: () => makeTartaruga({ c1: 0x4a6a3a, c2: 0x8aa070 }),
    serpenteOnda: () => makeSerpMar({ c1: 0x1a6a7a, c2: 0x5ad0c0, eye: 0x9affff }),
    // Cidade Submersa (livro I, caps. 9 e 10)
    raizSuspensa: () => makeRoot({ c1: 0x120a1a, c2: 0x2a1a3a, eye: 0xc070ff, eyes: 2, n: 11, mouth: true }),
    cristalVivo: () => makeCrystalman(),
    ecoCidade: () => makeLampiao({ c1: 0x3a6a9a, eye: 0x6affff }),
    sentinelaSubmersa: () => makeSentinel({ c1: 0x1a3a4a, c2: 0x0a1a24, eye: 0x5affd0 }),
    larvaAbismo: () => makeLarva({ c1: 0x1a1030, c2: 0x3a2060, core: 0xb070ff, long: true, crystal: true }),
    sombraFonte: () => {                                                    // a sombra atrás da Fonte: manto negro, olhos dourados e raízes
      const r = makeGhost({ c1: 0x05030a, eye: 0xffd040, crystal: true });
      const raiz = M(0x140a10, { roughness: .9 });
      for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2, pts = [new THREE.Vector3(0, .5, 0), new THREE.Vector3(Math.cos(a) * .4, .2, Math.sin(a) * .4), new THREE.Vector3(Math.cos(a) * .8, -.1, Math.sin(a) * .8)];
        add(r.inner, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 8, .04, 5), raiz, 0, 0, 0, false); }
      return r;
    },
    // Rio das Memórias (livro I, cap. 11): nomes do jogo
    memoriaAfogada: () => makeAfogada({ c1: 0x4ab0c8, eye: 0xd8ffff }),
    lumeErrante: () => makeLume({ c1: 0xffe6a0, eye: 0xffffff }),
    raizRio: () => makeRoot({ c1: 0x0a1c22, c2: 0x1a3a44, eye: 0x6affff, eyes: 3, n: 12, mouth: true }),
    soldadoMemoria: () => makeSentinel({ c1: 0x8ab0c0, c2: 0x3a5a68, eye: 0xd8ffff, trim: 0x9af0ff }),
    guardaEspinhos: () => makeSentinel({ c1: 0x2a2a30, c2: 0x141418, eye: 0xffd040, trim: 0xffd040 }),
    guardiaoBrancoRio: () => {                                                // o Guardião Branco (livro I, cap. 11): armadura branca, máscara e lança
      const g = new THREE.Group(), inner = new THREE.Group(); g.add(inner);
      const S = makeSentinel({ c1: 0xf4f4fa, c2: 0xc0c4d0, eye: 0x9af0ff, faceless: true, trim: 0xffe9a8 }); S.g.scale.setScalar(2.3); inner.add(S.g);
      const haste = M(0xe8d8a8, { roughness: .35, metalness: .4 }), ponta = M(0xf0f8ff, { roughness: .15, metalness: .7 }), runa = new THREE.MeshBasicMaterial({ color: 0x9af0ff });
      const l = add(inner, new THREE.CylinderGeometry(.06, .06, 4.8, 6), haste, 1.05, 2.4, .35, false); l.rotation.x = .1;
      const pt = add(inner, new THREE.ConeGeometry(.16, .8, 6), ponta, 1.05, 5.0, .58, false); pt.rotation.x = .1;
      for (let k = 0; k < 3; k++) { const e = add(inner, new THREE.ConeGeometry(.09, .5, 5), runa, -.4 + k * .4, 3.55, .38, false); e.rotation.x = -.2; }   // os três espinhos no peito
      return { g, inner };
    },
    // Vale dos Mortos e Ponte dos Mortos
    maoPalida: () => makeMao({ c1: 0xb4b8ae }),
    sussurro: () => makeSussurro({ c1: 0xb8c4d4, eye: 0x9ad8ff }),
    damaSemOlhos: () => makeDama({ c1: 0x3a3440 }),
    sombraVale: () => makeAlto({ c1: 0x1e1824, eye: 0xff3030 }),
    guardaOssos: () => makeEsqueleto({ c1: 0xe0d6be, eye: 0x9affd8 }),
    // 💀 Catacumbas do Ossário (catacumbas.js, criadas para o jogo, não estão no livro)
    cataOssudo: () => makeEsqueleto({ c1: 0xcfc2a2, eye: 0xff4a30 }),
    cataEspectro: () => makeNevoa({ c1: 0x6a8a82, eye: 0x7dff9a }),
    cataVerme: () => makeLarva({ c1: 0xcfc2a2, c2: 0x8a7a5a, core: 0xff5030, long: true }),
    cataCavaleiro: () => makeSentinel({ c1: 0x5a5448, c2: 0x2a2620, eye: 0x7dff6a }),     // (o desenho vem do CAV; aqui só marca que tem 3D)
    cataCarrasco: () => makeSentinel({ c1: 0x2a2420, c2: 0x141010, eye: 0xff3020 }),
    cataSacerdote: () => makeSentinel({ c1: 0x4a3a5a, c2: 0x201828, eye: 0x9affd0 }),
    cataGuardiao: () => makeSentinel({ c1: 0xc8bc9a, c2: 0x5a5040, eye: 0xffd040 }),
    cataRei: () => makeSentinel({ c1: 0x1a1816, c2: 0x0a0a0a, eye: 0x7dff6a }),
    primeiroGuardiao: () => {                                               // armadura branca, cajado e olhos dourados (livro I, cap. 8)
      const g = new THREE.Group(), inner = new THREE.Group(); g.add(inner);
      const S = makeSentinel({ c1: 0xf4f4f8, c2: 0xc8c8d4, eye: 0xffd040 }); S.g.scale.setScalar(2.2); inner.add(S.g);
      const haste = M(0xe8d8a0, { roughness: .3, metalness: .5 }), orbe = new THREE.MeshBasicMaterial({ color: 0xffd860 });
      add(inner, new THREE.CylinderGeometry(.06, .06, 4.4, 8), haste, 1.0, 2.2, .3, false);
      addS(inner, GEO.sph, orbe, 1.0, 4.5, .3, .26, .26, .26);
      for (let k = 0; k < 3; k++) { const a = k / 3 * Math.PI * 2, c = add(inner, new THREE.TorusGeometry(.32, .03, 6, 16), haste, 1.0, 4.5, .3, false); c.rotation.set(a, a * .5, 0); }
      return { g, inner };
    },
    carrasco: () => { const r = makeSemRosto(); r.g.traverse(o => { if (o.material && o.material.color && o.material.color.getHex() === 0xb26bff) o.material = o.material.clone(), o.material.color.set(0xff3030); }); return r; },
  };
  const SIDE = new Set(['pompom', 'besouro', 'larva', 'verme', 'larvaMae', 'larvaFogo', 'larvaCinza', 'larvaPernalta', 'larvaCristal', 'larvaAntiga', 'larvaAbismo']);   // larvas olham para +x
  const FLOAT = new Set(['memoriaAfogada', 'lumeErrante', 'zunzum', 'esfera', 'ecoCinza', 'memoria', 'medusa', 'sussurro', 'damaSemOlhos', 'ecoCidade', 'sombraFonte']);
  const baseOf = t => (MOBDEF[t] && MOBDEF[t].base) || t;
  let on = true; try { on = localStorage.getItem('monstros3d') !== '0'; } catch (e) { }
  const has = t => on && !!(R[t] || R[baseOf(t)]);
  /* tamanho: o do próprio bicho, o que veio no registro, o da base ou o de um parecido */
  const ALT = {}, altura = (type, t, tam, pad) => { const D = MOBDEF[type] || {}; if (D.alfa && !SPR_MOBS[type]) { const h = altura(D.base, t, tam, pad); return h * (h >= 2.6 ? 1.4 : 1.6); }   /* alfa de bicho sem medida no sprites.js */ return (SPR_MOBS[type] || SPR_MOBS[t] || {}).h || ALT[t] || (SPR_MOBS[D.base] || SPR_MOBS[tam] || {}).h || pad; };

  // ---------------- o acabamento (material pintado, sombra nas dobras, junção das peças) fica em pintura3d.js (22/12)
  const { LITM, juntar, assar, esqueleto, pisca, afila, domo, aro, faixa, torno, placa, molda, pano, rocha, liso } = Pintura3D;
  // ---------------- achatar: todas as peças viram uma malha só (cor, brilho e tipo de superfície por vértice)
  const cache = {};
  function bake(t) {
    if (cache[t]) return cache[t];
    const o = R[t](), root = o.g, lista = [];
    if (SIDE.has(t)) root.rotation.y = -Math.PI / 2;
    root.updateMatrixWorld(true);
    root.traverse(n => { if (n.isMesh) lista.push({ g: n.geometry, mat: n.material, m: n.matrixWorld.clone() }); });
    const geo = juntar(lista), box = geo.boundingBox;
    return (cache[t] = { parts: [{ geo, mat: LITM }], h: box.max.y - Math.min(0, box.min.y), minY: box.min.y, len: box.max.z - box.min.z });
  }

  // ---------------- 🦀 caranguejo VIVO: patas que andam em tripé alternado, pinças que abrem, fecham e beliscam, olhos que balançam.
  // 22/12: refeito em cima da pintura da carta: casco largo com beirada de espinhos e cracas, pinças grandes e serrilhadas;
  // o Rei tem coroa de coral. Era um desenho para cada peça (uns 60 por bicho); agora é uma malha só, com ossos.
  const CRAB = { caranguejo: { c1: 0xc8472c, c2: 0xe8b088, c3: 0x8a2a1a, gar: 1 }, reiCaranguejo: { c1: 0xb8382c, c2: 0xd8b48a, c3: 0x7a1c18, gar: 1.75, rei: true } };
  const OSSOS_CRAB = (() => {
    const L = [['corpo', -1, 0, .34, 0], ['olhoD', 0, -.12, .5, .36], ['olhoE', 0, .12, .5, .36], ['bracoD', 0, -.42, .36, .3], ['bracoE', 0, .42, .36, .3], ['maoD', 3, -.6, .4, .56], ['maoE', 4, .6, .4, .56], ['dedoD', 5, -.56, .5, .72], ['dedoE', 6, .56, .5, .72]];
    for (const s of [-1, 1]) for (let k = 0; k < 4; k++) { const q = L.length, z = .16 - k * .17; L.push(['q' + s + k, 0, s * .5, .34, z], ['j' + s + k, q, s * (.9 - Math.abs(k - 1.2) * .05), .5, z - (k - 1.1) * .17]); }
    return L;
  })();
  function montaCrab(p, o) {
    const PI = Math.PI, cas = M(o.c1, { tx: 'pele', roughness: .4 }), esc = M(o.c3, { tx: 'pele' }), bar = M(o.c2, { tx: 'pele' }), osso = M(0xe8d8b8, { tx: 'pedra' }), preto = B(0x0a0608), olho = B(o.rei ? 0xffb030 : 0xffffff);
    /* casco: mais largo atrás dos olhos, beirada saliente, calombos */
    const casco = molda(new THREE.SphereGeometry(1, 30, 16), v => { const a = Math.atan2(v.x, v.z), c = Math.cos(a), bor = Math.exp(-Math.pow((v.y - .05) / .22, 2)); const k = 1 + bor * .1 + Math.sin(a * 9) * .03 * bor; v.x *= k * (1 + .12 * c); v.z *= k * (c > 0 ? .92 : 1); v.y += .05 * Math.sin(v.x * 7 + 1) * Math.sin(v.z * 6) * (v.y > 0 ? 1 : 0); });
    p('corpo', casco, cas, 0, .4, 0, .62, .27, .48); p('corpo', GEO.sph, bar, 0, .3, .02, .56, .17, .43);
    p('corpo', aro(.09, 30), esc, 0, .385, 0, .63, .5, .485);
    for (let k = 0; k < (o.rei ? 15 : 11); k++) { const a = -2.0 + k / (o.rei ? 14 : 10) * 4.0, x = Math.sin(a), z = Math.cos(a); if (Math.abs(a) < .32) continue; p('corpo', GEO.cone, k % 2 ? cas : esc, x * .68, .4, z * .53, .045, o.rei ? .15 : .1, .045, PI / 2 * z, 0, -PI / 2 * x); }
    /* testa e boca: placas que se mexem sobre a barriga clara */
    p('corpo', GEO.sph, esc, 0, .44, .4, .27, .07, .1, .3); p('corpo', GEO.box, bar, -.05, .3, .44, .075, .13, .05, 0, 0, .08); p('corpo', GEO.box, bar, .05, .3, .44, .075, .13, .05, 0, 0, -.08); p('corpo', GEO.box, preto, 0, .29, .455, .012, .11, .03);
    for (const s of [-1, 1]) { p('corpo', GEO.cone, bar, s * .115, .25, .45, .02, .09, .02, PI, 0, s * .3); }
    /* cracas e calombos no casco */
    for (const [x, z, r] of [[-.25, .02, .06], [.3, -.08, .055], [.06, -.24, .05], [-.12, -.18, .035], [.18, .16, .035], [-.36, -.18, .04]]) { const y = .4 + .27 * Math.sqrt(Math.max(0, 1 - (x / .62) ** 2 - (z / .48) ** 2)); if (o.rei) { p('corpo', new THREE.CylinderGeometry(.55, 1, 1, 8), osso, x, y + r * .3, z, r, r * .9, r, z * .8, 0, -x * .8); p('corpo', GEO.sph, preto, x + x * .03, y + r * .72, z + z * .03, r * .42, r * .16, r * .42); } else p('corpo', GEO.sph, esc, x, y, z, r * 1.2, r * .6, r * 1.2); }
    /* olhos */
    for (const [s, n] of [[-1, 'olhoD'], [1, 'olhoE']]) {
      if (o.rei) { p(n, GEO.sph, esc, s * .13, .47, .43, .06, .055, .05); p(n, GEO.sph, olho, s * .13, .475, .475, .032, .028, .02); p(n, GEO.sph, preto, s * .126, .474, .494, .012, .022, .006); p('corpo', GEO.cone, esc, s * .14, .53, .44, .05, .14, .06, PI / 2, 0, s * .5); }
      else { p(n, GEO.cyl, bar, s * .13, .57, .37, .026, .18, .026); p(n, GEO.sph, preto, s * .13, .68, .375, .062, .062, .062); p(n, GEO.sph, olho, s * .145, .705, .42, .022, .022, .014); }
    }
    /* pinças: braço em dois gomos, mão grande, dedos curvos e serrilhados */
    for (const [s, L] of [[-1, 'D'], [1, 'E']]) { const g = o.gar;
      p('braco' + L, afila([[s * .4, .34, .3], [s * .55, .38, .36], [s * .62, .4, .48]], .075, .06, 5, 8), cas); p('braco' + L, GEO.sph, esc, s * .56, .385, .38, .078, .078, .078);
      p('mao' + L, GEO.sph, esc, s * .62, .4, .52, .07, .07, .07);
      p('mao' + L, molda(new THREE.SphereGeometry(1, 16, 12), v => { v.x *= 1 - .22 * v.z; v.y *= 1 - .1 * v.z; }), cas, s * .6, .4, .62 + .04 * g, .115 * g, .125 * g, .155 * g);
      for (const [y, z] of [[.1, .56], [.13, .66], [.1, .75]]) p('mao' + L, GEO.cone, esc, s * (.6 + .03 * g), .4 + y * g, z, .02 * g, .06 * g, .02 * g, -.3);
      const z0 = .7 + .06 * g; /* dedo de baixo (fixo) e de cima (mexe) */
      p('mao' + L, afila([[s * .6, .33, z0], [s * .6, .29, z0 + .13 * g], [s * .56, .33, z0 + .26 * g], [s * .53, .39, z0 + .31 * g]], .062 * g, .008, 8, 8), cas);
      p('dedo' + L, afila([[s * .58, .47, z0], [s * .57, .55, z0 + .12 * g], [s * .54, .52, z0 + .25 * g], [s * .52, .43, z0 + .31 * g]], .058 * g, .008, 8, 8), esc);
      for (let k = 0; k < 4; k++) { p('mao' + L, GEO.cone, osso, s * .588, .36 + k * .006, z0 + (.05 + k * .055) * g, .014 * g, .035 * g, .014 * g); p('dedo' + L, GEO.cone, osso, s * .57, .47 + k * .002, z0 + (.06 + k * .055) * g, .014 * g, .035 * g, .014 * g, PI); }
    }
    /* patas: quatro de cada lado, coxa grossa que sobe e canela que desce até a ponta */
    for (const s of [-1, 1]) for (let k = 0; k < 4; k++) { const z = .16 - k * .17, dz = -(k - 1.1) * .17, zf = z + dz * 2.5, xj = .9 - Math.abs(k - 1.2) * .05;
      p('q' + s + k, afila([[s * .46, .33, z], [s * .68, .48, z + dz * .5], [s * xj, .5, z + dz]], .066, .05, 6, 7), cas); p('j' + s + k, GEO.sph, esc, s * xj, .5, z + dz, .06, .06, .06);
      p('j' + s + k, afila([[s * xj, .5, z + dz], [s * (xj + .2), .37, z + dz * 1.7], [s * (xj + .27), .01, zf]], .052, .006, 8, 7), k % 2 ? cas : esc); }
    /* coroa de coral do Rei: galhos que se dividem, ponta clara */
    if (o.rei) { const c1 = M(0xc85a4a, { tx: 'pedra' }), c2 = M(0xe89a80, { tx: 'pedra' });
      const galho = (x, z, alt, inc, m) => { const y = .4 + .27 * Math.sqrt(Math.max(0, 1 - (x / .62) ** 2 - (z / .48) ** 2)) - .03, tx = x + inc, tz = z * 1.15; p('corpo', afila([[x, y, z], [x + inc * .3, y + alt * .45, z * 1.05], [tx, y + alt, tz]], .034, .014, 7, 6), m);
        for (const [f, d, dd] of [[.4, .1, .05], [.62, -.1, -.03], [.78, .06, .06]]) p('corpo', afila([[x + inc * f, y + alt * f, z + (tz - z) * f], [x + inc * f + d * .7, y + alt * (f + .12), z + dd], [x + inc * f + d, y + alt * (f + .34), z + dd * 1.4]], .02, .007, 5, 5), m === c1 ? c2 : c1); };
      galho(0, .16, .42, 0, c1); galho(-.16, .14, .36, -.05, c2); galho(.16, .14, .36, .05, c2); galho(-.3, .06, .3, -.1, c1); galho(.3, .06, .3, .1, c1); galho(-.1, -.06, .34, -.02, c1); galho(.12, -.08, .32, .03, c2); galho(-.4, -.06, .2, -.12, c2); galho(.4, -.06, .2, .12, c2); }
  }
  function crabMob(type, t, r) {
    const o = CRAB[t], d = { h: altura(type, t, null, 1.1) }, K = assar('crab_' + t, OSSOS_CRAB, p => montaCrab(p, o));
    const { sk, O } = esqueleto(K, !TOUCH || !!(MOBDEF[type] && MOBDEF[type].boss)), bb = K.geo.boundingBox, H = (d.h || 1.1) * (o.rei ? 1.12 : 1), k = H / (bb.max.y - Math.min(0, bb.min.y));
    const root = new THREE.Group(); root.add(sk); root.scale.setScalar(k); root.position.y = -Math.min(0, bb.min.y) * k; r.g.add(root);
    r.g.addEventListener('removed', () => sk.skeleton.dispose());
    const ph = Math.random() * 10, body = O.corpo, y0 = body.position.y, pernas = [];
    for (const s of [-1, 1]) for (let q = 0; q < 4; q++) pernas.push({ q: O['q' + s + q], j: O['j' + s + q], s, fase: ((q + (s > 0 ? 1 : 0)) % 2) * Math.PI, g: (q - 1.5) * -.12 * s });
    r.m3 = true; r.mats = []; r.h = H; r.body = root;
    r.anim = (m, time) => {
      const mv = m.moving, sw = m.swing || 0, v = mv ? 13 : 0; pisca(sk, m);
      for (const p of pernas) {                                          // tripé alternado: metade levanta e passa para a frente enquanto a outra apoia
        const lev = mv ? Math.max(0, Math.sin(time * v + p.fase)) * .42 : 0;
        p.q.rotation.z = p.s * lev; p.q.rotation.y = p.g + (mv ? Math.cos(time * v + p.fase) * .3 * p.s : Math.sin(time * 1.5 + ph + p.fase) * .03); p.j.rotation.z = -p.s * lev * .7;
      }
      body.position.y = y0 + (mv ? Math.abs(Math.sin(time * v)) * .03 : Math.sin(time * 1.8 + ph) * .012); body.position.z = sw * .22; body.rotation.z = mv ? Math.sin(time * v * .5) * .05 : 0; body.rotation.x = sw * .12;
      for (const [s, L] of [[-1, 'D'], [1, 'E']]) {                      // pinças: abrem e fecham sozinhas e dão o bote no ataque
        O['dedo' + L].rotation.x = -(.12 + Math.max(0, Math.sin(time * 2.6 + ph + s)) * .3 + sw * .55); O['braco' + L].rotation.x = -sw * .7 + Math.sin(time * 2 + ph + s) * .05; O['braco' + L].rotation.y = s * (.05 - sw * .35); O['mao' + L].rotation.x = -.1 - sw * .3;
      }
      O.olhoD.rotation.z = Math.sin(time * 2.5 + ph) * .1; O.olhoE.rotation.z = Math.sin(time * 2.5 + ph + 1) * .1;
      root.scale.setScalar(k * (m.flash > 0 ? 1.06 : 1));
    };
    return r;
  }
  // ---------------- ⚔️ cavaleiros de armadura (pedido do Rone: os Sentinelas, Soldados e Guardiões eram "tudo igual quadrado")
  // É UMA malha só com esqueleto (cada peça presa a um osso): um desenho por monstro, mas com pernas que dobram
  // o joelho ao andar, braços que balançam e golpe com preparo (ergue a arma, desce, volta). Criado no jogo; as cores
  // e as armas seguem o que o livro diz de cada um (Guardião Branco com lança, Primeiro Guardião com cajado).
  // 22/12: armadura refeita em placas (peitoral com quilha, ombreiras e saiote em camadas, joelheira com leque, elmo com
  // viseira), para ficar mais perto das cartas pintadas. elmo: 'bacinete' (viseira pontuda), 'grande' (fenda em T com dois
  // pontos de luz, como os Sentinelas do livro I, cap. 3) ou máscara lisa (semRosto).
  const CAV = {
    sentinela: { c1: 0x4a4458, c2: 0x24202c, friso: 0x7a7688, eye: 0xb26bff, arma: 'espada', escudo: 0x2a2434 },
    sentinelaMuralha: { c1: 0x6a4a4a, c2: 0x2a2024, eye: 0xff3a3a, arma: 'machado', capa: 0x5a1414, crista: 0x8a1a1a },
    sentinelaSubmersa: { c1: 0x2a5a66, c2: 0x12303a, friso: 0x5a8a80, rachada: true, eye: 0x5affd0, arma: 'tridente', crista: 0x1a6a5a, algas: 0x2a5a3a },
    soldadoMemoria: { c1: 0x8ab0c0, c2: 0x3a5a68, eye: 0xd8ffff, trim: 0x9af0ff, arma: 'espada', escudo: 0x3a6a80, capa: 0x1e4a66 },
    guardaEspinhos: { c1: 0x3a3a44, c2: 0x16161a, eye: 0xffd040, trim: 0xffd040, arma: 'alabarda', espinhos: true, capa: 0x3a1010 },
    guardiao: { c1: 0x3a3444, c2: 0x1c1824, friso: 0x6e6880, eye: 0xb26bff, semRosto: true, arma: 'montante', larg: 1.15, capa: 0x3a2050, rachada: true },
    carrasco: { c1: 0x5a2426, c2: 0x1e1214, eye: 0xff3030, semRosto: true, arma: 'machado', grande: true, larg: 1.2, chifres: true, capa: 0x7a1010 },
    guardiaoBranco: { c1: 0xd4d4cc, c2: 0x7a7a78, eye: 0x4ac8ff, trim: 0x7ad8ff, elmo: 'bacinete', rachada: true, musgo: .8, arma: 'lanca', capa: 0xb8b4a8, larg: 1.12 },
    guardiaoBrancoRio: { c1: 0xf0f0f4, c2: 0x9a9eaa, eye: 0x9af0ff, trim: 0x9af0ff, rosto: true, rachada: true, arma: 'lanca', capa: 0xe8e4d8, larg: 1.1 },
    primeiroGuardiao: { c1: 0xf4f4f4, c2: 0xc8b070, eye: 0xffd040, trim: 0xffd040, elmo: 'bacinete', arma: 'cajado', capa: 0xc89a30, crista: 0xffc830, larg: 1.1 },
    // 💀 Catacumbas do Ossário (catacumbas.js): armaduras de osso e ferro velho, olhos de fogo-fátuo
    cataCavaleiro: { c1: 0x6a6252, c2: 0x2e2a22, eye: 0x7dff6a, trim: 0xb8a878, arma: 'montante', capa: 0x1c1c16, crista: 0x3a3a30, larg: 1.1, rachada: true },
    cataCarrasco: { c1: 0x3a2e28, c2: 0x141010, eye: 0xff3020, semRosto: true, arma: 'machado', grande: true, larg: 1.25, chifres: true, capa: 0x4a0a0a },
    cataSacerdote: { c1: 0x4a3a5a, c2: 0x201828, eye: 0x9affd0, trim: 0x9affd0, semRosto: true, arma: 'cajado', capa: 0x2a1a3a },
    cataGuardiao: { c1: 0xcfc2a2, c2: 0x5a5040, eye: 0xffd040, trim: 0xffd040, arma: 'alabarda', grande: true, larg: 1.3, capa: 0x4a1010, espinhos: true, rachada: true },
    cataRei: { c1: 0x2a2822, c2: 0x0c0b0a, eye: 0x7dff6a, trim: 0xffd040, arma: 'montante', grande: true, larg: 1.45, chifres: true, capa: 0x0a3a1a, crista: 0xffd040 },
  };
  const ALTURA_CAV = 2.0;                                                   // topo do elmo no molde
  const ossosCav = L => [['quadril', -1, 0, 1.0, 0], ['peito', 0, 0, 1.22, 0], ['cabeca', 1, 0, 1.6, 0],
    ['ombroD', 1, -.33 * L, 1.5, 0], ['cotoveloD', 3, -.36 * L, 1.2, 0], ['ombroE', 1, .33 * L, 1.5, 0], ['cotoveloE', 5, .36 * L, 1.2, 0],
    ['coxaD', 0, -.13 * (1 + (L - 1) * .9), .96, 0], ['joelhoD', 7, -.13 * (1 + (L - 1) * .9), .54, 0], ['coxaE', 0, .13 * (1 + (L - 1) * .9), .96, 0], ['joelhoE', 9, .13 * (1 + (L - 1) * .9), .54, 0], ['capa', 1, 0, 1.52, -.2]];
  const mistura = (c, d, k) => new THREE.Color(c).lerp(new THREE.Color(d), k).getHex();
  /* armas: apontam para a frente (+z) a partir da mão direita; o cotovelo dobrado as deixa erguidas */
  function montaArma(p, o, osso, hx, hy) {
    const PI = Math.PI, couro = M(0x4a3424, { tx: 'pano' }), ouro = M(o.pedra ? o.c2 : 0xd8b048, { metalness: .8, tx: 'metal' }), aco = M(o.aco || (o.pedra ? o.c1 : 0xc8ccd4), { metalness: .8, tx: o.pedra ? 'pedra' : 'metal' }), fio = M(o.aco ? mistura(o.aco, 0xffffff, .5) : 0xf0f4fa, { metalness: .8, tx: 'metal' }), brilho = B(o.trim || o.eye), A = o.arma;
    const lamina = (len, w, z0, guarda) => {
      p(osso, GEO.cyl, couro, hx, hy, z0 - .02, .024, .22, .024, PI / 2); p(osso, GEO.sph, ouro, hx, hy, z0 - .145, .042, .042, .042);
      p(osso, afila([[-guarda / 2, 0, .05], [-guarda / 4, 0, 0], [0, 0, -.01], [guarda / 4, 0, 0], [guarda / 2, 0, .05]], .02, .02, 8, 6, q => .8 + Math.sin(q * PI) * .6), ouro, hx, hy, z0 + .1);
      p(osso, placa([[-w / 2, 0], [w / 2, 0], [w * .46, len * .82], [0, len], [-w * .46, len * .82]], .014, .012), aco, hx, hy, z0 + .11, 1, 1, 1, PI / 2);
      p(osso, placa([[-w * .14, .02], [w * .14, .02], [w * .08, len * .78], [-w * .08, len * .78]], .042, 0), M(0x5a606c, { metalness: .6, tx: 'metal' }), hx, hy, z0 + .11, 1, 1, 1, PI / 2);
      if (!o.semFio) p(osso, GEO.box, brilho, hx, hy, z0 + .13 + len * .38, w * .1, .05, len * .6);
    };
    const haste = (z0, z1, r, mat) => { p(osso, GEO.cyl, mat, hx, hy, (z0 + z1) / 2, r, z1 - z0, r, PI / 2); for (const z of [z0, -.13, .13]) p(osso, GEO.cyl, ouro, hx, hy, z, r * 1.35, .035, r * 1.35, PI / 2); };
    const lamMachado = (z, q) => { p(osso, placa([[-.05, 0], [-.05, q * .6, -q * .85, q * .4], [0, q * 1.75, q * .85, q * .4], [.05, q * .6, .05, 0]], .022, .012, 7), aco, hx, hy, z, 1, 1, 1, 0, PI / 2, 0); p(osso, placa([[-q * .84, q * .41], [0, q * 1.78, q * .84, q * .41], [0, q * 1.5, -q * .84, q * .41]], .012, .01, 8), fio, hx, hy + .012, z, 1, 1, 1, 0, PI / 2, 0); p(osso, GEO.box, brilho, hx, hy + q * .62, z, .04, .022, q * .8); p(osso, GEO.cone, aco, hx, hy - .12, z, .035, .24, .035, PI); };
    if (A === 'espada') lamina(.95, .085, 0, .28);
    else if (A === 'montante') lamina(1.45, .13, 0, .42);
    else if (A === 'machado') { const g = o.grande ? 1.4 : 1; haste(-.3, .98 * g, .03, couro); lamMachado(.82 * g, .24 * g); p(osso, GEO.cone, aco, hx, hy, 1.02 * g, .035, .16, .035, PI / 2); }
    else if (A === 'lanca' || A === 'alabarda' || A === 'tridente') {
      haste(-.75, 1.62, .027, A === 'lanca' ? M(0xe0d4b4, { tx: 'pano' }) : couro); p(osso, GEO.cone, aco, hx, hy, -.83, .03, .16, .03, -PI / 2);
      if (A === 'tridente') { p(osso, afila([[-.15, 0, .12], [-.14, 0, .0], [0, 0, -.05], [.14, 0, 0], [.15, 0, .12]], .022, .022, 10, 6), aco, hx, hy, 1.66); for (const dx of [-.15, 0, .15]) p(osso, GEO.cone, fio, hx + dx, hy, dx ? 1.92 : 1.95, .032, dx ? .32 : .56, .02, PI / 2); }
      else { p(osso, placa([[-.034, 0], [.034, 0], [.085, .15], [0, .56], [-.085, .15]], .012, .014), aco, hx, hy, 1.6, 1, 1, 1, PI / 2); p(osso, GEO.box, brilho, hx, hy, 1.8, .014, .05, .26);
        if (A === 'lanca') for (const s of [-1, 1]) p(osso, afila([[0, 0, 0], [s * .09, 0, .03], [s * .12, 0, .13]], .02, .004, 5, 5), aco, hx, hy, 1.55); }
      p(osso, new THREE.TorusGeometry(.045, .014, 6, 14), brilho, hx, hy, 1.54); p(osso, pano(.1, .42, .2, .05, 1.2, 9), M(o.capa || o.c1, { side: THREE.DoubleSide, tx: 'pano' }), hx, hy, 1.46, 1, 1, 1, .1);
      if (A === 'alabarda') lamMachado(1.42, .21);
    } else if (A === 'cajado') {
      haste(-.75, 1.36, .03, ouro); const sol = Array.from({ length: 24 }, (_, i) => { const a = i / 24 * PI * 2, q = i % 2 ? .165 : i % 4 ? .24 : .3; return [Math.cos(a) * q, Math.sin(a) * q]; });
      p(osso, placa(sol, .02, .008), ouro, hx, hy, 1.62, 1, 1, 1, PI / 2); p(osso, GEO.sph, brilho, hx, hy, 1.62, .125, .075, .125); p(osso, new THREE.TorusGeometry(.145, .016, 6, 24), fio, hx, hy, 1.62, 1, 1, 1, PI / 2);
      for (const s of [-1, 1]) p(osso, afila([[0, 0, 1.2], [s * .1, 0, 1.28], [s * .13, 0, 1.42]], .022, .006, 6, 6), ouro, hx, hy, 0);
    } else if (A === 'espadaGelo') { const gl = M(0x9ad8f4, { tx: 'gelo', emissive: 0x2a6a9a, emissiveIntensity: .5 });
      p(osso, GEO.cyl, couro, hx, hy, 0, .028, .3, .028, PI / 2); p(osso, rocha(4, 1), gl, hx, hy, .2, .15, .06, .06); p(osso, placa([[-.09, 0], [.09, 0], [.12, .3], [.07, .5], [.1, .8], [0, 1.45], [-.08, .95], [-.05, .7], [-.12, .4]], .02, .022), gl, hx, hy, .22, 1, 1, 1, PI / 2); for (const [x, z, a] of [[.1, .45, .5], [-.1, .7, -.5], [.08, .95, .4]]) p(osso, GEO.cone, gl, hx + x, hy, z, .03, .2, .02, PI / 2, 0, -a);
    }
  }
  /* rosto de gente: usado pelo Guardião Branco sem máscara (livro I, cap. 10: "humano, muito velho, marcado por cicatrizes") */
  function montaRosto(p, f) {
    const PI = Math.PI, pele = M(f.pele, { tx: 'pele' }), som = M(mistura(f.pele, 0x3a2420, .45), { tx: 'pele' }), pelo = M(f.pelo, { tx: 'pano' });
    p('cabeca', molda(new THREE.SphereGeometry(1, 20, 16), v => { const b = Math.max(0, -v.y); v.x *= 1 - b * .28; v.z *= 1 - b * .12; if (v.z > 0) v.z += .06 * Math.exp(-(v.x * v.x) / .5); }), pele, 0, 1.765, .015, .13, .17, .145);
    p('cabeca', afila([[-.1, 1.80, .125], [-.05, 1.795, .155], [-.012, 1.782, .165]], .017, .02, 6, 6), pelo); p('cabeca', afila([[.1, 1.80, .125], [.05, 1.795, .155], [.012, 1.782, .165]], .017, .02, 6, 6), pelo);   /* sobrancelhas fechadas */
    for (const s of [-1, 1]) { p('cabeca', GEO.sph, som, s * .052, 1.768, .142, .032, .02, .014); p('cabeca', GEO.sph, B(f.olho), s * .052, 1.768, .153, .019, .0095, .008); p('cabeca', GEO.sph, pele, s * .075, 1.725, .125, .032, .026, .02); p('cabeca', GEO.sph, pele, s * .133, 1.76, 0, .02, .04, .03); }
    p('cabeca', afila([[0, 1.785, .158], [0, 1.74, .178], [0, 1.715, .186]], .013, .022, 5, 6), pele); p('cabeca', GEO.box, som, 0, 1.672, .147, .062, .008, .012);
    if (f.cicatriz) { const c = M(0x8a3a34, { tx: 'pele' }); p('cabeca', afila([[.03, 1.85, .135], [.055, 1.77, .162], [.075, 1.70, .14]], .006, .005, 6, 4), c); p('cabeca', afila([[-.095, 1.75, .115], [-.06, 1.70, .148], [-.03, 1.655, .148]], .006, .004, 6, 4), c); }
    const rd = Pintura3D.sorteio(f.sem || 5);
    /* cabelo e barba em mechas */
    for (let k = 0; k < (f.cabelo || 13); k++) { const a = PI * .42 + (k / ((f.cabelo || 13) - 1)) * PI * 1.16, x = Math.sin(a) * .125, z = Math.cos(a) * .13, q = f.longo || .16; p('cabeca', afila([[x * .4, 1.925, z * .4 - .01], [x * 1.08, 1.86, z * 1.08], [x * 1.22, 1.74, z * 1.2], [x * (1.25 + rd() * .3), 1.74 - q * (.7 + rd() * .5), z * (1.2 + rd() * .3)]], .034, .006, 7, 5), pelo); }
    p('cabeca', domo(16, 6), pelo, 0, 1.80, -.015, .137, .145, .15, -.25);
    if (f.barba) for (let k = 0; k < 11; k++) { const u = k / 10 - .5, x = u * .19, z = .135 - Math.abs(u) * .12; p('cabeca', afila([[x, 1.675, z], [x * 1.05, 1.62, z + .035], [x * .7, 1.62 - f.barba * (.55 + (1 - Math.abs(u) * 2) * .45), z + .045]], .026, .004, 7, 5), pelo); }
    if (f.bigode) for (const s of [-1, 1]) p('cabeca', afila([[0, 1.70, .172], [s * .05, 1.688, .158], [s * .085, 1.63, .135]], .016, .004, 6, 5), pelo);
  }
  function montaElmo(p, o, a1, a2, bor, tr, glow) {
    const PI = Math.PI, preto = B(0x050408), bico = v => { v.z += .055 * Math.max(0, 1 - Math.abs(v.x) / .17); };
    if (o.rosto) { montaRosto(p, { pele: 0xd8b49a, pelo: 0xf0f0ee, olho: 0x9ad8ff, cicatriz: true, bigode: true, barba: .1, longo: .2, sem: 8 }); return; }
    if (o.semRosto) {
      p('cabeca', torno([[.1, 1.58], [.14, 1.64], [.166, 1.74], [.16, 1.83], [.115, 1.91], [.05, 1.955], [0, 1.965]], 20), a1, 0, 0, -.01, 1, 1, 1.08);
      p('cabeca', molda(new THREE.SphereGeometry(1, 18, 14), v => { const b = Math.max(0, -v.y); v.x *= 1 - b * .3; if (v.z > 0) v.z += .12 * Math.exp(-(v.x * v.x) / .12) * Math.exp(-(v.y * v.y) / .5); }), M(0xece6da, { tx: 'rachado' }), 0, 1.752, .06, .128, .168, .125);
      p('cabeca', GEO.box, glow, 0, 1.785, .197, .018, .15, .014); p('cabeca', afila([[-.135, 1.86, .07], [0, 1.935, .115], [.135, 1.86, .07]], .018, .018, 10, 6), bor);
      for (const s of [-1, 1]) p('cabeca', afila([[s * .14, 1.86, .06], [s * .165, 1.75, .06], [s * .12, 1.62, .1]], .016, .014, 8, 6), bor);
    } else if (o.elmo === 'bacinete') {
      p('cabeca', torno([[.1, 1.58], [.14, 1.63], [.16, 1.71], [.166, 1.78], [.15, 1.86], [.108, 1.935], [.05, 1.985], [0, 2.01]], 22), a1, 0, 0, 0, 1, 1, 1.1);
      p('cabeca', molda(faixa(.182, .21, -1.25, 2.5, 20, .155), bico), a1, 0, 1.70, 0, 1, 1, 1.12);                              /* viseira em bico */
      p('cabeca', molda(faixa(.186, .042, -.86, 1.72, 18), bico), preto, 0, 1.772, 0, 1, 1, 1.12);                               /* fenda dos olhos */
      for (const s of [-1, 1]) { p('cabeca', molda(faixa(.19, .021, s > 0 ? .16 : -.62, .46, 6), v => { bico(v); v.y += Math.abs(v.x) * .12; }), glow, 0, 1.766, 0, 1, 1, 1.12);
        for (let k = 0; k < 4; k++) { const a = s * (.2 + k * .17), z = Math.cos(a) * .172 * 1.12 + .055 * Math.max(0, 1 - Math.abs(Math.sin(a) * .172) / .17); p('cabeca', GEO.box, preto, Math.sin(a) * .172, 1.668, z, .009, .07, .012, 0, a, 0); } }
      p('cabeca', afila([[-.165, 1.80, .06], [-.09, 1.808, .175], [0, 1.815, .248], [.09, 1.808, .175], [.165, 1.80, .06]], .013, .013, 14, 6), bor);
      p('cabeca', afila([[0, 1.60, .20], [0, 1.70, .236], [0, 1.80, .24]], .008, .012, 6, 5), bor); p('cabeca', afila([[0, 1.82, .2], [0, 1.93, .14], [0, 2.02, .02], [0, 1.95, -.12], [0, 1.78, -.185]], .013, .012, 14, 6), bor);
      for (const s of [-1, 1]) p('cabeca', GEO.sph, bor, s * .172, 1.775, .03, .022, .03, .03);
    } else {   /* elmo grande: por dentro é escuro e só se veem dois pontos de luz */
      p('cabeca', torno([[.1, 1.58], [.15, 1.62], [.168, 1.70], [.17, 1.80], [.15, 1.88], [.1, 1.94], [.04, 1.97], [0, 1.975]], 20), a1, 0, 0, 0, 1, 1, 1.08);
      p('cabeca', faixa(.176, .06, -.8, 1.6, 16), preto, 0, 1.768, 0, 1, 1, 1.09); p('cabeca', faixa(.176, .16, -.16, .32, 4, .165), preto, 0, 1.675, 0, 1, 1, 1.09);
      for (const s of [-1, 1]) { p('cabeca', GEO.sph, glow, s * .066, 1.768, .176, .03, .017, .012, 0, 0, s * .25); p('cabeca', afila([[s * .165, 1.735, .09], [s * .09, 1.735, .168], [s * .034, 1.725, .19], [s * .032, 1.6, .176]], .011, .011, 10, 5), bor); }
      p('cabeca', afila([[-.166, 1.805, .08], [-.08, 1.808, .172], [0, 1.81, .192], [.08, 1.808, .172], [.166, 1.805, .08]], .015, .015, 12, 6), bor); p('cabeca', afila([[0, 1.81, .19], [0, 1.92, .125], [0, 1.985, .0], [0, 1.92, -.13], [0, 1.78, -.182]], .017, .015, 12, 6), bor);
    }
    if (o.trim && !o.semRosto) p('cabeca', GEO.crystal, glow, 0, 1.875, .165, .16, .2, .1, -.5);
    if (o.crista) { const m = M(o.crista, { tx: 'pano' }); for (let k = 0; k < 9; k++) { const z = .07 - k * .034; p('cabeca', afila([[0, 1.96 - Math.abs(k - 3) * .008, z], [(k % 2 ? .012 : -.012), 2.10 - k * .008, z - .04], [(k % 2 ? .02 : -.02), 2.08 - k * .03, z - .13]], .026, .007, 6, 5), m); } }
    if (o.chifres) for (const s of [-1, 1]) p('cabeca', afila([[s * .13, 1.85, 0], [s * .25, 1.90, .01], [s * .33, 2.02, .05], [s * .32, 2.18, .11]], .05, .005, 11, 8, q => 1 + Math.sin(q * 40) * .06), M(o.c2, { tx: 'pedra' }));
  }
  function montaCav(p, o) {
    const L = o.larg || 1, PI = Math.PI, tx = o.pedra ? 'pedra' : o.rachada ? 'rachado' : 'metal';
    const a1 = M(o.c1, { metalness: .6, tx, musgo: o.musgo }), a2 = M(o.c2, { metalness: .5, tx: o.pedra ? 'pedra' : 'metal' }), bor = M(o.friso || mistura(o.c1, o.trim && !o.rachada ? 0xc8a050 : 0xb8b4ac, .42), { metalness: .7, tx: o.pedra ? 'pedra' : 'metal' }), lg = 1 + (L - 1) * .9;
    const malha = M(mistura(o.c2, 0x000000, .25), { tx: 'pele' }), couro = M(o.pedra ? o.c2 : 0x4a3424, { tx: o.pedra ? 'pedra' : 'pano' }), ouro = M(o.pedra ? o.c2 : 0xd8b048, { metalness: .8, tx: 'metal' }), glow = B(o.eye), tr = o.trim ? B(o.trim) : a2;
    const aneis = (osso, x, y, z, r, rz, esp = .045, rzz = 0) => p(osso, aro(esp, 22), bor, x, y, z, r, r, rz, 0, 0, rzz);
    /* tronco: peitoral com quilha e peito marcado, gola, faixas da barriga */
    p('peito', molda(torno([[.125, .985], [.162, 1.0], [.178, 1.07], [.204, 1.15], [.242, 1.26], [.268, 1.36], [.27, 1.43], [.24, 1.5], [.18, 1.545], [.1, 1.575]], 28), v => { if (v.z > 0) { v.z += .05 * Math.exp(-(v.x * v.x) / .0022) * liso(1.0, 1.2, v.y) * liso(1.56, 1.45, v.y); v.z += .026 * Math.exp(-((Math.abs(v.x) - .11) ** 2) / .0045 - ((v.y - 1.38) ** 2) / .006); } }), a1, 0, 0, 0, L, 1, .8);
    p('peito', torno([[.165, 1.515], [.14, 1.56], [.108, 1.6], [.112, 1.655]], 18), a2, 0, 0, 0, L * .96, 1, .92); aneis('peito', 0, 1.655, 0, .112 * L * .96, .104, .08); aneis('peito', 0, 1.535, 0, .19 * L, .155, .05);
    for (let k = 0; k < 3; k++) { p('quadril', faixa(.178 + k * .006, .062, 0, PI * 2, 22, .19 + k * .007), k % 2 ? a2 : a1, 0, 1.115 - k * .052, 0, L, 1, .82); }
    p('quadril', aro(.17, 22), couro, 0, .962, 0, .2 * L, .19, .165); p('quadril', GEO.box, ouro, 0, .962, .172, .085, .075, .03); p('quadril', GEO.box, a2, 0, .962, .185, .045, .036, .02);
    for (const s of [-1, 1]) p('quadril', GEO.box, couro, s * .17 * L, .915, .1, .07, .085, .055, 0, s * .8, 0);
    /* saiote em três camadas e as placas da coxa */
    for (let k = 0; k < 3; k++) { const r1 = .198 + k * .022, r2 = .226 + k * .025, y = .92 - k * .066; p('quadril', faixa(r1, .088, 0, PI * 2, 24, r2), k % 2 ? a2 : a1, 0, y, 0, L, 1, .84); aneis('quadril', 0, y - .043, 0, r2 * L, r2 * .84, .032); }
    for (const s of [-1, 1]) { p('quadril', placa([[-.085, .12], [.085, .12], [.1, -.05], [0, -.2], [-.1, -.05]], .02, .012), a1, s * .125 * L, .735, .195, 1, 1, 1, -.14, s * .22, s * .05); p('quadril', placa([[-.094, .13], [.094, .13], [.11, -.054], [0, -.214], [-.11, -.054]], .008, .004), bor, s * .125 * L, .737, .176, 1, 1, 1, -.14, s * .22, s * .05); }
    if (o.capa) p('quadril', pano(.15, .5, .2, .05, 1.3, 5), M(o.capa, { side: THREE.DoubleSide, tx: 'pano' }), 0, .95, .235, 1, 1, 1, .08, PI, 0);
    /* emblema no peito */
    if (o.trim) { p('peito', GEO.crystal, glow, 0, 1.36, .25, .3, .55, .16); for (const s of [-1, 1]) p('peito', afila([[s * .02, 1.27, .245], [s * .09, 1.33, .222], [s * .15, 1.43, .17]], .006, .005, 7, 4), tr); }
    else p('peito', afila([[0, 1.18, .222], [0, 1.32, .268], [0, 1.44, .25]], .007, .007, 6, 4), o.pedra ? glow : bor);
    if (o.algas) { const alga = M(o.algas, { tx: 'pano' }); for (const [x, z, h] of [[-.4, .1, .42], [-.33, .17, .3], [-.1, .24, .2], [.36, .15, .5], [.42, .05, .34], [.15, -.2, .5], [-.2, -.2, .6]]) p('peito', afila([[x * L, 1.52, z * .8], [x * 1.04 * L, 1.5 - h * .5, z * 1.15], [x * .98 * L, 1.5 - h, z * 1.05]], .026, .005, 7, 4), alga); }
    if (o.manto) { const pl = M(o.manto, { tx: 'pano' }), rd = Pintura3D.sorteio(12); for (let k = 0; k < 46; k++) { const a = k / 46 * PI * 2 * 2, cam = k % 2, r = (.24 + cam * .1) * L, y = 1.56 - cam * .07; const x = Math.sin(a) * r, z = Math.cos(a) * r * .72; p('peito', afila([[x * .8, y + .02, z * .8], [x * 1.1, y - .01, z * 1.12], [x * (1.2 + rd() * .16), y - .13 - rd() * .06, z * (1.2 + rd() * .16)]], .042, .006, 5, 5), pl); } }
    for (const s of [-1, 1]) {
      const ob = s < 0 ? 'D' : 'E';
      /* ombreiras: três placas que descem pelo braço, com friso claro */
      for (const [x, y, rx, ry, rz, inc, m] of [[.325, 1.465, .175, .14, .185, .32, a1], [.365, 1.405, .158, .11, .17, .46, a2], [.388, 1.345, .138, .095, .15, .52, a1]]) { p('peito', domo(18, 6), m, s * x * L, y, 0, rx, ry, rz, 0, 0, -s * inc); p('peito', aro(.05, 22), bor, s * x * L, y, 0, rx, rx, rz, 0, 0, -s * inc); }
      p('peito', GEO.sph, ouro, s * .3 * L, 1.555, .13, .018, .018, .018);
      if (o.trim) p('peito', GEO.crystal, tr, s * .4 * L, 1.5, .165, .13, .2, .1, 0, 0, -s * .3);
      if (o.espinhos) for (const z of [-.09, 0, .09]) p('peito', GEO.cone, ouro, s * .41 * L, 1.62, z, .032, .24, .032, 0, 0, -s * .6);
      /* braço: malha, cotoveleira com leque, avambraço, punho largo e a mão fechada */
      p('ombro' + ob, GEO.cyl, malha, s * .345 * L, 1.35, 0, .062, .3, .062); p('cotovelo' + ob, GEO.sph, a1, s * .36 * L, 1.2, -.01, .078, .078, .078); p('cotovelo' + ob, new THREE.CylinderGeometry(1, 1, 1, 14), bor, s * .43 * L, 1.2, -.01, .062, .016, .075, 0, 0, PI / 2);
      p('cotovelo' + ob, torno([[.052, .93], [.06, .98], [.076, 1.08], [.07, 1.17]], 14), a1, s * .365 * L, 0, 0); p('cotovelo' + ob, torno([[.056, .955], [.09, .995], [.086, 1.01]], 14), bor, s * .365 * L, 0, 0);
      p('cotovelo' + ob, GEO.box, malha, s * .37 * L, .895, .012, .085, .095, .09); for (let k = 0; k < 4; k++) p('cotovelo' + ob, GEO.box, a2, s * .37 * L + (k - 1.5) * .022, .875, .06, .018, .06, .035, .5);
      /* perna: malha e placa da coxa, joelheira com leque, caneleira com quilha, sapato em gomos */
      const px = s * .13 * lg, q = lg * 1.12;
      p('coxa' + ob, new THREE.CylinderGeometry(.092 * q, .076 * q, .42, 12), malha, px, .76, 0); p('coxa' + ob, faixa(.1 * q, .3, -1.35, 2.7, 10, .084 * q), a1, px, .73, 0);
      p('joelho' + ob, GEO.sph, a1, px, .54, .045, .085 * q, .085, .075 * q); p('joelho' + ob, new THREE.CylinderGeometry(1, 1, 1, 14), bor, px + s * .078 * q, .54, .02, .058, .014, .07, 0, 0, PI / 2); p('joelho' + ob, afila([[px, .62, .09 * q], [px, .55, .13 * q], [px, .47, .1 * q]], .012, .012, 6, 5), bor);
      p('joelho' + ob, molda(torno([[.06 * q, .1], [.064 * q, .16], [.082 * q, .34], [.086 * q, .42], [.074 * q, .49]], 14), v => { if (v.z > 0) v.z += .022 * Math.exp(-(v.x * v.x) / .0006); }), a1, px, 0, 0); p('joelho' + ob, aro(.07, 16), bor, px, .49, 0, .078 * q, .078, .078 * q);
      p('joelho' + ob, GEO.sph, a2, px, .065, .0, .075 * q, .068, .09); for (let k = 0; k < 3; k++) p('joelho' + ob, domo(12, 5), k % 2 ? a2 : a1, px, .03, .06 + k * .05, (.076 - k * .012) * q, .075 - k * .016, .07); p('joelho' + ob, GEO.cone, a1, px, .035, .24, .035, .1, .028, PI / 2);
    }
    montaElmo(p, o, a1, a2, bor, tr, glow);
    if (o.coroa) { const c = M(o.coroa, { tx: o.pedra ? 'pedra' : 'metal', metalness: .7 }); p('cabeca', aro(.12, 24), c, 0, 1.87, 0, .168, .168, .178); for (let k = 0; k < 9; k++) { const a = k / 9 * PI * 2, x = Math.sin(a), z = Math.cos(a), h = k === 0 ? .3 : k % 2 ? .16 : .24; p('cabeca', afila([[x * .165, 1.87, z * .175], [x * .2, 1.87 + h * .5, z * .21], [x * .17, 1.87 + h, z * .18]], .024, .003, 6, 5), c); } }
    /* capa presa nos ombros, com dobras e barra rasgada */
    if (o.capa) { const pn = M(o.capa, { side: THREE.DoubleSide, tx: 'pano' }); p('capa', pano(.6 * L, 1.16, .55, .09, 5, 3), pn, 0, 1.53, -.205); p('peito', afila([[-.31 * L, 1.5, -.05], [-.16 * L, 1.565, -.17], [0, 1.575, -.2], [.16 * L, 1.565, -.17], [.31 * L, 1.5, -.05]], .034, .034, 12, 6), pn); }
    montaArma(p, o, 'cotoveloD', -.37 * L, .9);
    /* escudo no braço esquerdo, com aro, cravos e o emblema aceso */
    if (o.escudo) { const x = .37 * L + .06, e = [[-.21, .27], [0, .33, .21, .27], [.26, .02, 0, -.42], [-.26, .02, -.21, .27]], cv = v => { v.z -= v.x * v.x * 1.1 + v.y * v.y * .25; };
      p('cotoveloE', molda(placa(e, .03, .012, 8), cv), M(o.escudo, { metalness: .5, tx: 'metal' }), x, 1.02, .1, 1, 1, 1, 0, .5, 0); p('cotoveloE', molda(placa(e, .018, .012, 8), cv), bor, x - .006, 1.02, .088, 1.12, 1.1, 1, 0, .5, 0);
      p('cotoveloE', GEO.crystal, B(o.trim || o.eye), x + .02, 1.05, .135, .42, .62, .22, 0, .5, 0); for (const [ax, ay] of [[-.15, .2], [.15, .2], [0, -.28]]) p('cotoveloE', GEO.sph, bor, x + ax * .88 + .015, 1.02 + ay, .11 - ax * .46, .018, .018, .018); }
  }
  // poses do braço da arma no golpe: [ombro x, cotovelo x, giro do peito] — descanso, preparo e golpe
  const GOLPE = {
    corte: [[0, -.6, 0], [-2.7, -.5, .4], [-.7, .15, -.35]],
    estocada: [[0, -.6, 0], [.5, -1.5, .3], [-1.25, .85, -.25]],
    magia: [[0, -1.1, 0], [-1.0, -1.3, .2], [-1.7, .5, -.1]],
    soco: [[0, -.35, 0], [-2.9, -.3, .1], [-.55, -.1, 0]],
  };
  const TIPO_GOLPE = { espada: 'corte', montante: 'corte', machado: 'corte', espadaGelo: 'corte', lanca: 'estocada', alabarda: 'estocada', tridente: 'estocada', cajado: 'magia', punho: 'soco' };
  const suave = x => x * x * (3 - 2 * x);
  function cavMob(type, t, r) {
    const o = CAV[t], L = o.larg || 1, K = assar('cav_' + t, o.ossos || ossosCav(L), p => (o.monta || montaCav)(p, o)), H = altura(type, t, o.tam, 3), k = H / (o.altura || ALTURA_CAV);
    const { sk, O } = esqueleto(K, !TOUCH || !!(MOBDEF[type] && (MOBDEF[type].boss || MOBDEF[type].mini || MOBDEF[type].alfa)));
    const body = new THREE.Group(); body.add(sk); body.scale.setScalar(k); r.g.add(body);
    const { quadril, peito, cabeca, ombroD, cotoveloD, ombroE, cotoveloE, coxaD, joelhoD, coxaE, joelhoE, capa } = O;
    const G = GOLPE[TIPO_GOLPE[o.arma] || 'corte'], ph = Math.random() * 10, base = quadril.position.y, passo = o.passo || 7.5;
    const doisMaos = o.arma === 'montante' || o.arma === 'espadaGelo' || o.arma === 'punho' || (o.arma === 'machado' && o.grande);
    r.g.addEventListener('removed', () => sk.skeleton.dispose());   /* cavaleiro saiu do mapa: apaga a textura dos ossos */ r.m3 = true; r.mats = []; r.h = H; r.body = body;
    let fase = ph, ultimo = null;
    r.anim = (m, time) => {
      const dt = ultimo === null ? 0 : Math.min(0.1, time - ultimo); ultimo = time; pisca(sk, m);
      const mv = m.moving; fase += dt * (mv ? passo : 0);
      const s = Math.sin(fase), c = Math.cos(fase), a = mv ? 1 : 0;
      // pernas: a coxa vai e volta e o joelho dobra quando a perna passa para a frente
      coxaD.rotation.x = -s * .6 * a; coxaE.rotation.x = s * .6 * a;
      joelhoD.rotation.x = (Math.max(0, c) * .95 + .05) * a; joelhoE.rotation.x = (Math.max(0, -c) * .95 + .05) * a;
      // quadril sobe no meio do passo e gira um pouco; o peito gira ao contrário (andar de gente, não de boneco)
      const resp = Math.sin(time * 1.8 + ph);
      quadril.position.y = base + (mv ? Math.abs(c) * .035 - .02 : resp * .006);
      quadril.rotation.y = s * .1 * a; peito.rotation.set((o.curva || 0) + (mv ? .08 : resp * .015), -s * .16 * a, 0);
      cabeca.rotation.set(-(o.curva || 0) * .7, mv ? s * .06 : Math.sin(time * .6 + ph) * .18, 0);
      // braços balançam ao contrário das pernas, um pouco abertos
      const ab = o.abre || .12;
      ombroE.rotation.set(-s * .5 * a + resp * .02, 0, ab); cotoveloE.rotation.x = -.35 - Math.max(0, -s) * .3 * a;
      ombroD.rotation.set(s * .3 * a, 0, -ab); cotoveloD.rotation.x = G[0][1];
      // golpe: ergue (ou recua) a arma, desce rápido e volta ao descanso
      const sw = m.swing || 0;
      if (sw > 0.01) {
        const pp = 1 - sw; let pose;
        if (pp < .35) { const f = suave(pp / .35); pose = G[0].map((v, i) => v + (G[1][i] - v) * f); }
        else if (pp < .55) { const f = suave((pp - .35) / .2); pose = G[1].map((v, i) => v + (G[2][i] - v) * f); }
        else { const f = suave((pp - .55) / .45); pose = G[2].map((v, i) => v + (G[0][i] - v) * f); }
        ombroD.rotation.x = pose[0]; cotoveloD.rotation.x = pose[1]; peito.rotation.y += pose[2];
        const forca = pp > .35 && pp < .7 ? Math.sin((pp - .35) / .35 * Math.PI) : 0;
        peito.rotation.x += forca * .25; body.position.z = forca * .12 * H;
        if (doisMaos) { ombroE.rotation.x = pose[0] * .9; ombroE.rotation.z = -.25; cotoveloE.rotation.x = pose[1]; }
      } else body.position.z = 0;
      // capa: voa para trás ao andar e balança devagar parada
      if (capa) capa.rotation.x = mv ? .45 + Math.sin(fase * 2) * .08 : .06 + Math.sin(time * 1.3 + ph) * .04;
      if (o.vive) o.vive(O, m, time, ph);
      body.scale.setScalar(k * (m.flash > 0 ? 1.06 : 1));
    };
    return r;
  }
  // ---------------- 🐍 cobras e larvas em GOMOS (pedido da Lady Ingrid: "essas minhocas estão mal feitas, bugam no mapa e não
  // rastejam direito"). O corpo é uma fila de gomos que segue a cabeça: cada gomo fica colado no chão do lugar onde está
  // (morro, duna, praia), a cobra ondula para os lados e a larva anda "em sanfona" (o corpo sobe e desce).
  // 22/12: o corpo virou UMA pele contínua que dobra (antes eram bolinhas, e uns 14 desenhos por bicho; agora é um só).
  // Livro I, cap. 2: "corpos translúcidos que carregavam fragmentos de energia, como se pedaços da própria Essência
  // estivessem presos em carne doente": é a luz entre as dobras e nas bolsas do lado.
  const GOMOS = {
    serpe: { cobra: true, n: 16, c1: 0x3a2a4e, c2: 0x7a5a9a, olho: 0xd8a0ff, esp: 0x8a4ad0, comp: 3.0, gros: 0.17, capuz: true },
    serpenteOnda: { cobra: true, n: 18, c1: 0x1f7284, c2: 0xb8e0c8, olho: 0xffe070, esp: 0x40c0b0, comp: 2.9, gros: 0.19, nadadeira: true },
    pompom: { n: 7, c1: 0x7c8a5c, c2: 0xc8bc94, core: 0xffaa5a, comp: 1.3, gros: 0.3 },
    besouro: { n: 7, c1: 0x5a6478, c2: 0xa8aebc, core: 0xc88cff, comp: 1.3, gros: 0.3, cristal: true },
    larva: { n: 9, c1: 0x6e7a50, c2: 0xc0b48c, core: 0xffaa5a, comp: 1.8, gros: 0.3, patas: true, espinho: true },
    verme: { n: 9, c1: 0x6a6a58, c2: 0xb0a890, core: 0xffaa5a, comp: 1.8, gros: 0.3, patas: true, armadura: 0x8a8478 },
    larvaMae: { n: 10, c1: 0x7a4a74, c2: 0xc89ab0, core: 0xff7ad0, comp: 2.0, gros: 0.34, patas: true, armadura: 0x5a4a5c, ovos: true },
    larvaFogo: { n: 9, c1: 0x5a2a1e, c2: 0x9a5030, core: 0xff7828, comp: 1.8, gros: 0.3, patas: true, armadura: 0x2e2220 },
    larvaCinza: { n: 9, c1: 0x5a5456, c2: 0x8e8684, core: 0xff7a3a, comp: 1.8, gros: 0.3, patas: true, armadura: 0x46403e },
    larvaPernalta: { n: 9, c1: 0x57504a, c2: 0x9a8e7c, core: 0x9a7aff, comp: 2.0, gros: 0.3, patas: true, pernas: true, espinho: true },
    larvaCristal: { n: 9, c1: 0x41395a, c2: 0x7a6a96, core: 0xd070ff, comp: 1.9, gros: 0.3, patas: true, cristal: true },
    larvaAntiga: { n: 10, c1: 0x635a4c, c2: 0xa89c84, core: 0xffd070, comp: 2.0, gros: 0.32, patas: true, armadura: 0xa09478, elmo: true },
    larvaAbismo: { n: 10, c1: 0x2c1e4e, c2: 0x5a3a8a, core: 0xb070ff, comp: 2.0, gros: 0.32, patas: true, cristal: true, espinho: true },
    cataVerme: { n: 13, c1: 0x8a7a64, c2: 0xcfc2a2, core: 0xff5030, comp: 2.8, gros: 0.36, patas: true, armadura: 0xd8ccae, osso: true },   // 💀 Verme de Ossos (catacumbas.js)
  };
  const raioGomo = (o, u) => o.gros * (o.cobra ? (u < .08 ? .8 + u * 2.5 : 1 - Math.pow(u, 1.7) * .9) : 1 - u * .55);
  function montaGomos(p, o) {
    const PI = Math.PI, n = o.n, esp = o.comp / n, R0 = o.gros, pele = M(o.c1, { tx: 'pele', roughness: .5 }), barriga = M(o.c2, { tx: 'pele' }), esc = M(mistura(o.c1, 0x000000, .4), { tx: 'pele' }), dente = M(0xeee4cc, { tx: 'pedra', roughness: .5 }), luz = o.core ? B(o.core) : null, preto = B(0x0a0406);
    const fim = (n - 1) * esp, rd = Pintura3D.sorteio(o.c1 & 1023);
    /* a pele: anéis ao longo do corpo, presos aos dois gomos mais próximos (dobra macia) */
    const casca = (a0, a1, mat, inc) => {
      const na = 7, nz = (n - 1) * (o.cobra ? 3 : 5) + 4, pos = [], ind = [];
      for (let i = 0; i <= nz; i++) { const z = R0 * .45 - i / nz * (fim + R0 * .75), u = Math.max(0, -z) / (fim + .001), ruga = o.cobra ? 1 : 1 + .13 * Math.cos(z / esp * PI * 2), ponta = i === nz ? .02 : i === nz - 1 ? .6 : 1, r = raioGomo(o, Math.min(1, u)) * ruga * ponta * inc;
        for (let j = 0; j <= na; j++) { const a = a0 + (a1 - a0) * j / na, s = Math.sin(a), c = Math.cos(a); pos.push(c * r * (o.cobra ? 1 : 1.12), s * r * (s < 0 ? (o.cobra ? .6 : .82) : (o.cobra ? .82 : .98)), z); } }
      for (let i = 0; i < nz; i++) for (let j = 0; j < na; j++) { const a = i * (na + 1) + j, b = a + na + 1; ind.push(a, a + 1, b, b, a + 1, b + 1); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(ind); g.computeVertexNormals();
      p('g0', g, mat).w = (x, y, z) => { const t = Math.max(0, Math.min(n - 1, -z / esp)), i = Math.min(n - 2, Math.floor(t)); return ['g' + i, 'g' + (i + 1), t - i]; };
    };
    casca(-.35, PI + .35, pele, 1); casca(PI + .3, PI * 2 - .3, barriga, .985);
    for (let i = 0; i < n; i++) {
      const g = 'g' + i, z = -i * esp, u = i / (n - 1), R = raioGomo(o, u);
      if (o.cobra) {
        if (i % 2 === 1 && i < n - 2) p(g, GEO.cone, M(o.esp, { tx: 'pele' }), 0, R * .85, z, R * .16, R * .6, R * .3, -.5);
        if (o.nadadeira && i > 1 && i < n - 1) p(g, placa([[0, 0], [esp * .5, R * 1.1, esp * 1.1, R * .5], [esp * .9, 0]], .006, 0), M(o.esp, { tx: 'pele', side: THREE.DoubleSide }), 0, R * .7, z + esp * .4, 1, 1, 1, 0, PI / 2, 0);
        continue;
      }
      if (luz && i < n - 1) p(g, new THREE.TorusGeometry(1, .06, 5, 18), luz, 0, -R * .02, z - esp * .5, R * .945, R * .8, .8);               /* Essência entre as dobras */
      if (luz && i % 2 === 0) for (const s of [-1, 1]) { p(g, GEO.sph, luz, s * R * 1.02, R * .12, z, R * .17, R * .2, R * .2); p(g, domo(10, 4), esc, s * R * 1.0, R * .17, z, R * .26, R * .24, R * .28, 0, 0, -s * .7); }
      if (o.armadura && i % 2 === (o.osso ? 0 : 1)) { const m = M(o.armadura, { tx: 'rachado', metalness: o.osso ? 0 : .5 }); p(g, molda(domo(16, 5), v => { v.y *= .8 + Math.abs(v.x) * .12; }), m, 0, R * .22, z, R * 1.24, R * 1.02, esp * .82); p(g, aro(.06, 18), M(mistura(o.armadura, 0xffffff, .3), { tx: 'metal', metalness: .5 }), 0, R * .24, z, R * 1.24, R * .5, esp * .82); for (const s of [-1, 1]) p(g, GEO.cone, m, s * R * .85, R * .95, z, R * .12, R * .5, R * .14, -.3, 0, -s * .7); }
      if (o.cristal && i % 2 === 0 && i < n - 1) { const cr = M(o.core, { tx: 'gelo', emissive: o.core, emissiveIntensity: .28 }); for (let k = 0; k < 3; k++) { const h = R * (.7 + rd() * 1.0) * (k ? .7 : 1.25), a = (k ? (k === 1 ? -1 : 1) * (.45 + rd() * .3) : (rd() - .5) * .3); p(g, new THREE.CylinderGeometry(.0, 1, 1, 5), cr, Math.sin(a) * R * .75, R * .75 + h * .35, z + (rd() - .5) * esp * .5, R * .16, h, R * .16, (rd() - .5) * .5, rd() * 3, -a); } }
      if (o.espinho && i > 0 && i < n - 1) for (const a of [-.5, 0, .5]) p(g, GEO.cone, esc, Math.sin(a) * R * .95, Math.cos(a) * R * .95, z, R * .08, R * (a ? .35 : .55), R * .08, -.35, 0, -a);
      if (o.ovos && i > 3 && i < n - 1) for (let k = 0; k < 4; k++) { const a = -.9 + k * .6; p(g, GEO.sph, k % 2 ? luz : barriga, Math.sin(a) * R * 1.05, Math.cos(a) * R * .95, z + (rd() - .5) * esp * .6, R * .24, R * .26, R * .24); }
      if (o.patas && i > 0 && i < n - 1) for (const s of [-1, 1]) { const nm = 'p' + i + (s < 0 ? 'D' : 'E'), L = o.pernas ? 2.1 : 1; p(nm, afila([[s * R * .85, -R * .25, z], [s * R * (1.2 + .35 * L), R * (-.1 + .75 * (L - 1)), z], [s * R * (1.3 + .45 * L), -R * (.45 + .1 * L), z + R * .1], [s * R * (1.25 + .42 * L), -R * .95 * (o.pernas ? 1.02 : 1), z + R * .22]], R * .15, R * .025, 8, 5), i % 2 ? esc : pele); }
    }
    if (o.cobra) {   /* cabeça de víbora: cunha larga atrás, focinho, presas, crista ou capuz */
      const cz = R0 * .4; p('cab', molda(new THREE.SphereGeometry(1, 20, 14), v => { const f = (v.z + 1) / 2; v.x *= 1.25 - f * .55; v.y *= .95 - f * .3; if (v.y > 0 && Math.abs(v.x) > .5) v.y += .12; }), pele, 0, R0 * .08, cz + R0 * .75, R0 * 1.15, R0 * .82, R0 * 1.75);
      p('max', molda(new THREE.SphereGeometry(1, 16, 10), v => { const f = (v.z + 1) / 2; v.x *= 1.2 - f * .5; if (v.y > 0) v.y *= .25; }), barriga, 0, -R0 * .3, cz + R0 * .75, R0 * .95, R0 * .42, R0 * 1.55);
      p('cab', GEO.sph, B(0x5a1020), 0, -R0 * .24, cz + R0 * .9, R0 * .75, R0 * .16, R0 * 1.3);
      for (const s of [-1, 1]) { p('cab', GEO.sph, B(o.olho), s * R0 * .72, R0 * .38, cz + R0 * 1.15, R0 * .19, R0 * .21, R0 * .26); p('cab', GEO.sph, preto, s * R0 * .84, R0 * .39, cz + R0 * 1.2, R0 * .07, R0 * .19, R0 * .09); p('cab', afila([[s * R0 * .55, R0 * .62, cz + R0 * .6], [s * R0 * .78, R0 * .66, cz + R0 * 1.1], [s * R0 * .62, R0 * .5, cz + R0 * 1.6]], R0 * .13, R0 * .06, 7, 5), esc);
        p('cab', afila([[s * R0 * .42, -R0 * .1, cz + R0 * 2.05], [s * R0 * .44, -R0 * .45, cz + R0 * 2.15], [s * R0 * .42, -R0 * .85, cz + R0 * 1.95]], R0 * .11, R0 * .015, 6, 5), dente); p('max', GEO.cone, dente, s * R0 * .4, -R0 * .05, cz + R0 * 1.9, R0 * .06, R0 * .3, R0 * .06);
        if (o.nadadeira) p('cab', placa([[0, 0], [R0 * 1.1, R0 * 1.1, R0 * 2.1, R0 * .7], [R0 * 1.3, R0 * .1, R0 * 1.7, -R0 * .5], [R0 * .8, -R0 * .4, 0, 0]], .006, 0), M(o.esp, { tx: 'pele', side: THREE.DoubleSide }), s * R0 * .8, R0 * .1, cz + R0 * .4, 1, 1, 1, 0, s > 0 ? .7 : PI - .7, 0); }
      if (o.capuz) for (const [k, z] of [[1, -1], [2, -2]]) p('g' + k, molda(new THREE.SphereGeometry(1, 16, 8), v => { v.y *= .4; v.z *= 1 - Math.abs(v.x) * .3; }), k === 1 ? pele : esc, 0, R0 * .1, z * esp, R0 * (2.1 - k * .35), R0 * 1.0, esp * 1.15);
      p('lin', GEO.box, B(0xff4060), 0, -R0 * .2, cz + R0 * 2.6, R0 * .1, R0 * .03, R0 * .9); for (const s of [-1, 1]) p('lin', GEO.box, B(0xff4060), s * R0 * .09, -R0 * .2, cz + R0 * 3.15, R0 * .05, R0 * .03, R0 * .4, 0, s * .4, 0);
      return;
    }
    /* cabeça de larva: funil carnudo, duas fileiras de dentes, quatro mandíbulas em gancho, olhos em fila */
    const cz = R0 * .35, bz = cz + R0 * .95;
    p('cab', molda(new THREE.SphereGeometry(1, 16, 11), v => { const f = Math.max(0, v.z); v.x *= 1 - f * .18; v.y *= 1 - f * .14; v.x += Math.sin(v.y * 9) * .02; }), pele, 0, 0, cz + R0 * .1, R0 * 1.2, R0 * 1.08, R0 * 1.05);
    p('cab', molda(new THREE.TorusGeometry(R0 * .66, R0 * .22, 7, 20), v => { const a = Math.atan2(v.y, v.x); v.multiplyScalar(1 + .06 * Math.sin(a * 8)); }), barriga, 0, 0, bz); p('cab', new THREE.TorusGeometry(R0 * .56, R0 * .1, 5, 16), M(0x7a2a30, { tx: 'pele' }), 0, 0, bz + R0 * .16);
    p('cab', new THREE.ConeGeometry(R0 * .6, R0 * .7, 18, 1, true), M(0x3a1014, { tx: 'pele', side: THREE.DoubleSide }), 0, 0, bz - R0 * .2, 1, 1, 1, -PI / 2); p('cab', new THREE.CircleGeometry(R0 * .3, 14), luz || preto, 0, 0, bz - R0 * .28);
    for (let k = 0; k < 13; k++) { const a = k / 13 * PI * 2; p('cab', afila([[Math.cos(a) * R0 * .6, Math.sin(a) * R0 * .6, bz + R0 * .12], [Math.cos(a) * R0 * .44, Math.sin(a) * R0 * .44, bz + R0 * .34], [Math.cos(a) * R0 * .26, Math.sin(a) * R0 * .26, bz + R0 * .3]], R0 * .075, R0 * .008, 4, 5), dente); }
    for (let k = 0; k < 9; k++) { const a = k / 9 * PI * 2 + .2; p('cab', GEO.cone, dente, Math.cos(a) * R0 * .36, Math.sin(a) * R0 * .36, bz - R0 * .02, R0 * .05, R0 * .24, R0 * .05, 0, 0, a + PI / 2); }
    for (let k = 0; k < 4; k++) { const a = PI / 4 + k * PI / 2, c = Math.cos(a), s = Math.sin(a), g = k < 2 ? .8 : 1.15; p('m' + k, afila([[c * R0 * .8, s * R0 * .72, bz - R0 * .1], [c * R0 * 1.22, s * R0 * 1.05, bz + R0 * .45 * g], [c * R0 * .9, s * R0 * .8, bz + R0 * .95 * g], [c * R0 * .4, s * R0 * .36, bz + R0 * 1.12 * g]], R0 * .17, R0 * .015, 9, 6), o.osso ? dente : M(0xc8b088, { tx: 'pedra' })); }
    for (const s of [-1, 1]) { [[.62, .72, .42, .17], [.86, .42, .3, .13], [.36, .9, .3, .11]].forEach(([x, y, z, r]) => { p('cab', GEO.sph, esc, s * x * R0, y * R0, cz + z * R0, r * R0 * 1.35, r * R0 * 1.3, r * R0 * 1.1); p('cab', GEO.sph, B(o.olho || 0xff4a30), s * x * R0 * 1.06, y * R0 * 1.06, cz + (z + r * .8) * R0, r * R0, r * R0, r * R0 * .7); });
      p('cab', afila([[s * R0 * .5, R0 * .85, cz + R0 * .1], [s * R0 * .95, R0 * 1.55, cz + R0 * .6], [s * R0 * 1.35, R0 * 1.4, cz + R0 * 1.5]], R0 * .07, R0 * .012, 9, 5), esc); }
    if (o.elmo) { p('cab', domo(16, 6), M(o.armadura, { tx: 'rachado', metalness: .5 }), 0, R0 * .3, cz - R0 * .05, R0 * 1.2, R0 * 1.0, R0 * 1.0, -.15); p('cab', afila([[0, R0 * 1.0, cz + R0 * .85], [0, R0 * 1.5, cz + R0 * .1], [0, R0 * 1.1, cz - R0 * .9]], R0 * .12, R0 * .1, 8, 6), M(mistura(o.armadura, 0xffffff, .3), { tx: 'metal', metalness: .5 })); }
  }
  function ossosGomos(o) {
    const n = o.n, esp = o.comp / n, L = []; for (let i = 0; i < n; i++) L.push(['g' + i, -1, 0, 0, -i * esp]);
    const cab = L.length, R0 = o.gros; L.push(['cab', -1, 0, 0, R0 * .4]);
    if (o.cobra) L.push(['max', cab, 0, -R0 * .15, R0 * .4], ['lin', cab, 0, -R0 * .2, R0 * 2.2]); else for (let k = 0; k < 4; k++) { const a = Math.PI / 4 + k * Math.PI / 2; L.push(['m' + k, cab, Math.cos(a) * R0 * .8, Math.sin(a) * R0 * .72, R0 * 1.2]); }
    if (o.patas) for (let i = 1; i < n - 1; i++) for (const s of [-1, 1]) L.push(['p' + i + (s < 0 ? 'D' : 'E'), i, s * raioGomo(o, i / (n - 1)) * .85, 0, -i * esp]);
    return L;
  }
  function gomosMob(type, t, r) {
    const o = GOMOS[t], S = altura(type, t, o.tam, 1.2) / 1.2 * (o.cobra ? 1 : 1.04), K = assar('gomo_' + t, ossosGomos(o), p => montaGomos(p, o), { det: 2.3 * (o.cobra ? 1 : .8) });
    const { sk, O } = esqueleto(K, !TOUCH || !!(MOBDEF[type] && (MOBDEF[type].boss || MOBDEF[type].alfa))), root = new THREE.Group(); root.add(sk); root.scale.setScalar(S); r.g.add(root); sk.frustumCulled = false;
    const n = o.n, esp = o.comp / n, G0 = o.gros, ph = Math.random() * 10; let fase = Math.random() * 10, ultimo = null;
    const cabo = Array.from({ length: n }, (_, i) => O['g' + i]), pata = o.patas ? cabo.map((_, i) => [O['p' + i + 'D'], O['p' + i + 'E']]) : null, xs = new Float32Array(n), ys = new Float32Array(n), zs = new Float32Array(n);
    r.g.addEventListener('removed', () => sk.skeleton.dispose());
    r.m3 = true; r.mats = []; r.h = (G0 * 2.6 + .25) * S; r.body = root;
    r.anim = (m, time) => {
      const dt = ultimo === null ? 0.016 : Math.min(0.1, time - ultimo); ultimo = time; pisca(sk, m);
      const mv = m.moving, sw = m.swing || 0, ry = r.g.rotation.y, sy = Math.sin(ry), cy = Math.cos(ry);
      fase += dt * (mv ? (o.cobra ? 7 : 5) : 1.2);
      const gx = r.g.position.x, gz = r.g.position.z, gy = r.g.position.y, ks = (r.g.scale.y || 1) * S;   // o bicho pode estar maior (variação de tamanho): converte para o tamanho dele
      const chao1 = (lx, lz) => { const wx = gx + (lx * cy + lz * sy) * ks, wz = gz + (-lx * sy + lz * cy) * ks; let h = typeof groundY === 'function' ? groundY(wx, wz) : gy;
        if (o.nadadeira && typeof inPraia === 'function' && inPraia(wx, wz)) h = Math.max(h, MAR_Y - G0 * ks * 0.45);   // no mar a Serpente nada na superfície (antes ia para o fundo, debaixo da água)
        return (h - gy) / ks; };
      const chao = (lx, lz, rr) => Math.max(chao1(lx, lz), chao1(lx, lz + rr), chao1(lx, lz - rr));   // o ponto mais alto debaixo do gomo: no morro ele não entra na terra
      const amp = o.cobra ? (mv ? 0.32 : 0.12) * o.comp / 3 : 0.04, onda = o.cobra ? 0.55 : 0.7;
      // bote: a cabeça avança e (cobra) se ergue
      const bote = Math.sin(Math.min(1, sw) * Math.PI), ergue = o.cobra ? bote * G0 * 2.2 + G0 * .5 : bote * G0 * 0.8;
      let yAnt = 0;
      for (let i = 0; i < n; i++) {
        const t2 = i / n, z = -i * esp + bote * esp * 3 * (1 - t2), x = Math.sin(fase - i * onda) * amp * (o.cobra ? (0.3 + t2) : 1), R1 = raioGomo(o, i / (n - 1));
        const sanfona = o.cobra ? 0 : Math.max(0, Math.sin(fase * 1.6 - i * 0.9)) * (mv ? G0 * 0.55 : G0 * 0.12);
        const piso = chao(x, z, R1 * 0.9) + R1 * (o.cobra ? 0.6 : 0.85);
        let y = piso + sanfona + (i < 4 ? ergue * (1 - i / 4) : 0);
        if (i > 0) y = Math.min(yAnt + esp * 0.6, y); y = Math.max(y, piso); yAnt = y;   // num barranco o corpo fica ligado, mas NUNCA abaixo do chão (antes a trava deixava os gomos dentro do morro)
        xs[i] = x; ys[i] = y; zs[i] = z;
      }
      for (let i = 0; i < n; i++) {
        const a = Math.max(0, i - 1), b = Math.min(n - 1, i + 1), dz = zs[a] - zs[b] || .001, ang = Math.atan2(xs[a] - xs[b], dz), inc = -Math.atan2(ys[a] - ys[b], dz) * .8, g = cabo[i];
        g.position.set(xs[i], ys[i], zs[i]); g.rotation.set(inc, ang, 0);
        if (pata && pata[i][0]) for (let k = 0; k < 2; k++) { const s = k ? 1 : -1, f = Math.sin(fase * 2 + i * 1.1 + k * Math.PI); pata[i][k].rotation.set(mv ? f * .5 : f * .05, 0, mv ? s * Math.max(0, Math.cos(fase * 2 + i * 1.1 + k * Math.PI)) * .35 : 0); }
      }
      const cab = O.cab; cab.position.set(xs[0], ys[0] + (o.cobra ? ergue * 0.2 : 0), zs[0] + G0 * .4); cab.rotation.set(o.cobra ? -bote * 0.5 - .1 : -bote * 0.2 + Math.sin(time * 1.7 + ph) * .05, cabo[0].rotation.y * 1.2 + (mv ? 0 : Math.sin(time * .7 + ph) * .15), 0);
      if (o.cobra) { O.max.rotation.x = .12 + bote * .8; const l = Math.sin(time * 5 + ph) > .5; O.lin.scale.set(1, 1, l ? 1 : .01); }
      else { const ab = .06 + bote * .75 + Math.max(0, Math.sin(time * 3.2 + ph)) * .16; for (let k = 0; k < 4; k++) { const a = Math.PI / 4 + k * Math.PI / 2; O['m' + k].rotation.set(-Math.sin(a) * ab, Math.cos(a) * ab, 0); } }
      root.scale.setScalar(S * (m.flash > 0 ? 1.06 : 1));
    };
    return r;
  }
  // ---------------- um monstro no mundo
  /* quem desenha: o modelo com o nome do próprio bicho (Fendas, Capítulos) ganha do modelo da base */
  const visual = t => PROPRIO[t] || CAV[t] || GOMOS[t] || CRAB[t] ? t : baseOf(t);
  function mob(type, r, quem) {
    const t = quem || visual(type);
    if (PROPRIO[t]) return PROPRIO[t](type, r);
    if (CRAB[t]) return crabMob(type, t, r);
    if (CAV[t]) return cavMob(type, t, r);
    if (GOMOS[t]) return gomosMob(type, t, r);
    const K = bake(t), d = { h: altura(type, t, null, 1.5) };
    const H = (d.h || 1.5) * (SIDE.has(t) ? 0.85 : 1), k = SIDE.has(t) ? (d.h || 1.5) * 1.45 / K.len : H / K.h;
    const body = new THREE.Group(); body.scale.setScalar(k); body.position.y = -K.minY * k; r.g.add(body);
    const cast = !TOUCH || (MOBDEF[type] && (MOBDEF[type].boss || MOBDEF[type].alfa));
    for (const p of K.parts) { const m = new THREE.Mesh(p.geo, p.mat); m.castShadow = cast; body.add(m); }
    const fl = FLOAT.has(t), ph = Math.random() * 10;
    r.m3 = true; r.mats = []; r.h = K.h * k + (fl ? 0.5 : 0); r.body = body;
    r.anim = (m, time) => {
      const mv = m.moving, sw = m.swing || 0; for (const p of body.children) pisca(p, m);
      const bob = fl ? 0.45 + Math.sin(time * 2.4 + ph) * 0.18 : mv ? Math.abs(Math.sin(time * 9 + ph)) * 0.022 * H : 0;   // passo curto (era um pulo de 6%: "pulando Atari")
      body.position.y = -K.minY * k + bob;
      const sq = SIDE.has(t) ? (mv ? Math.sin(time * 10 + ph) * 0.06 : Math.sin(time * 2 + ph) * 0.025) : Math.sin(time * 2.2 + ph) * 0.02;
      const hit = m.flash > 0 ? 1.12 : 1;
      body.scale.set(k * (1 - sq * 0.5) * hit, k * (1 + sq) * hit, k * (1 + sq * 0.6) * hit);
      body.position.z = sw * 0.35 * H;                                   // bote do ataque
      if (t === 'serpe') body.rotation.y = Math.sin(time * (mv ? 7 : 2) + ph) * (mv ? 0.22 : 0.06);   // 🐍 serpenteia rente à areia (antes flutuava e parecia passar por cima do mapa)
      body.rotation.x = sw * 0.25 + (mv && !fl ? 0.06 : 0); body.rotation.z = fl ? Math.sin(time * 1.7 + ph) * 0.08 : mv ? Math.sin(time * 9 + ph) * 0.025 : 0;   // andando: balanço leve (0,07 deixava torto) e inclina para frente
    };
    return r;
  }
  /* outros arquivos (chefes3d.js, capitulos.js) penduram modelos aqui: registra('tipo', { cav: {...} }) para cavaleiro
     com cores próprias, { r: () => modelo solto } ou { faz: (tipo, r) => r } para um modelo com ossos só dele */
  const PROPRIO = {};
  function registra(t, q) { if (q.cav) CAV[t] = q.cav; if (q.gomos) GOMOS[t] = q.gomos; if (q.crab) CRAB[t] = q.crab; if (q.faz) PROPRIO[t] = q.faz; if (q.h) ALT[t] = q.h; R[t] = q.r || R[t] || (() => makeGhost({ c1: 0x444444, eye: 0xffffff })); if (q.float) FLOAT.add(t); }
  return { has, mob, registra, altura, CAV, GOMOS, R, make: { larva: makeLarva, fantasma: makeGhost, raiz: makeRoot, boca: makeBoca, cinzas: makeCinzas, prisao: makePrisao, lampiao: makeLampiao, afogada: makeAfogada, lume: makeLume, nevoa: makeNevoa, dama: makeDama, alto: makeAlto, esqueleto: makeEsqueleto, sussurro: makeSussurro }, montaCav, montaArma, montaRosto, ossosCav, mistura };
})();
