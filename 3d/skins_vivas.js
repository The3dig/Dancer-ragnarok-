// =====================================================================
//  🐲 Skins que mudam a forma do herói (01/01). O Rone, das skins da loja: "elas parecem que só muda a cor, não é uma coisa assim
//  diferente, sabe?" (gostou da Mundo das Estrelas, que fica). Aqui a skin traz peças de verdade: armadura, chifres, capa, asas, vestido.
//   - Cada skin é de um herói só e foi esculpida em cima do corpo dele (scripts/skins/: barro.js, <herói>.js, oficina.html).
//     O jogo recebe um arquivo pronto, arte/skins/<id>.bin, e só baixa quando alguém por perto veste (ou quando a loja mostra).
//   - As peças são presas nos mesmos ossos do corpo (formas.js), então andam, sentam, atacam e caem com ele. Elas tomam o lugar das asas
//     da evolução enquanto a skin está vestida, e as asas da skin crescem junto com a forma (partes com de/ate).
//   - Uma malha só por herói. Chapéu esconde a parte "cabeca"; sentado, montado ou nadando, a parte "capa" some.
//   - Só beleza: nada aqui muda a força de ninguém. Preço e nome ficam em loja.js (SKINS, com fx: { viva: id }).
//  Arquivo: 'SKIN', tamanho do cabeçalho, cabeçalho JSON { nv, ni, lo, hi, ossos, partes: [{ n, g, de, ate, i, c }] }, posição (u16),
//  normal (i8), cor (u8, em raiz), material (metal, luz, tipo, balanço + 128 se for asa), ossos, pesos e índices.
//  Tipo: 0 osso, 1 metal liso, 2 pano, 3 pedra acesa, 4 pele de asa, 5 chapa de escamas, 6 pétala, 7 pelo.
// =====================================================================
'use strict';
const SkinsVivas = (() => {
  /* alto e largo: quantas vezes a altura do herói ela ocupa (a largura cresce com as asas, em três passos). A loja abre o quadro com isso */
  const LISTA = { imperador_dragao: { cls: 'kravenox', v: 1, alto: 1.31, largo: [1.12, 1.42, 1.78] }, mariposa_lua: { cls: 'lyra', v: 1, alto: 1.17, largo: [1.0, 1.12, 1.42] } }, BICHO = { quimera: 1 } /* montaria esculpida: versão do arquivo */, URL0 = (window.GAME_BASE || '') + 'arte/skins/', T = { value: 0 };

  // ---------------- o arquivo: cada skin uma vez só; sai da memória um minuto depois que ninguém mais usa
  const mem = new Map();
  function pega(id) {
    let q = mem.get(id); if (q) { q.usos++; return q; } q = { id, usos: 1, x: null, solto: 0, ix: new Map() }; mem.set(id, q);
    fetch(`${URL0}${id}.bin?v=${(LISTA[id] || BICHO)[LISTA[id] ? 'v' : id]}`).then(r => { if (!r.ok) throw Error(r.status); return r.arrayBuffer(); }).then(b => { q.x = abre(b); }).catch(e => { console.warn('skin não carregou', id, e); mem.delete(id); q.erro = true; }); return q;
  }
  const larga = q => { if (q && --q.usos <= 0) q.solto = performance.now(); };
  setInterval(() => { for (const [id, q] of mem) if (q.usos <= 0 && performance.now() - q.solto > 60000) { for (const g of q.ix.values()) g.dispose(); mem.delete(id); } }, 20000);
  function abre(b) {
    const d = new DataView(b); if (d.getUint32(0) !== 0x534b494e) throw Error('arquivo estranho'); const n = d.getUint32(4), cab = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 8, n))), nv = cab.nv; let o = 8 + n; const p = new Uint16Array(b, o, nv * 3), P = new Float32Array(nv * 3); for (let i = 0; i < nv * 3; i++) P[i] = cab.lo[i % 3] + p[i] / 65535 * (cab.hi[i % 3] - cab.lo[i % 3]); o += nv * 6 + (nv % 2 ? 2 : 0);
    const A = { position: new THREE.BufferAttribute(P, 3) }, le = (nome, C, norm) => { A[nome] = new THREE.BufferAttribute(new C(b, o, nv * 4), 4, norm); o += nv * 4; }; le('normal', Int8Array, true); le('color', Uint8Array, true); le('mat', Uint8Array, false); le('skinIndex', Uint8Array, false); le('skinWeight', Uint8Array, true); return { cab, A, I: new Uint16Array(b, o, cab.ni) };
  }
  /* a malha das partes que aparecem agora; a mesma para todo mundo que está igual */
  function forma(q, fase, sem) {
    const L = q.x.cab.partes.filter(p => fase >= p.de && fase <= p.ate && !sem.includes(p.g)), k = L.map(p => p.n).join(); let g = q.ix.get(k); if (g) return g; const I = new Uint16Array(L.reduce((t, p) => t + p.c, 0)); let o = 0; for (const p of L) { I.set(q.x.I.subarray(p.i, p.i + p.c), o); o += p.c; } g = new THREE.BufferGeometry(); for (const n in q.x.A) g.setAttribute(n, q.x.A[n]); g.setIndex(new THREE.BufferAttribute(I, 1)); q.ix.set(k, g); return g;
  }

  // ---------------- o material: metal com reflexo, chapa de escamas, pano, asa que deixa passar a luz. Usa as luzes do jogo e as contas do corpo (borda, dor, evolução)
  function material(u) {
    const m = new THREE.MeshLambertMaterial({ color: 0xffffff, side: THREE.FrontSide });
    m.onBeforeCompile = sh => { Object.assign(sh.uniforms, { uT: T, uBorda: u.uBorda, uPulso: u.uPulso, uBranco: u.uBranco, uDor: u.uDor, uFecha: u.uFecha, uFechaL: u.uFechaL || { value: 0 }, uCabI: m.userData.cabI, uVento: m.userData.vento });
      sh.vertexShader = 'attribute vec4 mat; attribute vec4 color; uniform float uT; uniform vec3 uFecha, uVento; uniform float uFechaL; uniform vec2 uCabI; varying vec4 vMat; varying vec3 vCor, vMolde;\n' + sh.vertexShader
        .replace('#include <begin_vertex>', `#include <begin_vertex>\n vMolde = position; vCor = color.rgb * color.rgb; float asaV = step(127.5, mat.w), balV = mod(mat.w, 128.) / 127.; vMat = vec4(mat.xy / 255., mat.z, asaV);
          { float oV = sin(uT * 2.3 + position.y * 5. + position.x * 4.) * .6 + sin(uT * 3.7 + position.x * 7. - position.y * 3.) * .4; transformed += normal * balV * oV * (.022 + .030 * uVento.x) * (1. - .35 * asaV); transformed.z -= balV * balV * (1. - asaV) * uVento.x * .16; }`)
        .replace('#include <project_vertex>', '#include <project_vertex>\n{ float xF = mvPosition.x - uFecha.x, aF = abs(xF); if (asaV > .5 && aF > uFecha.y) { mvPosition.x = uFecha.x + sign(xF) * (uFecha.y + (aF - uFecha.y) * uFecha.z); gl_Position = projectionMatrix * mvPosition; }\n#ifdef USE_SKINNING\n else if (uFechaL > 0. && aF > uFecha.y && abs(skinIndex.x - uCabI.x) < .5 && skinWeight.x > .9) { mvPosition.x = uFecha.x + sign(xF) * (uFecha.y + (aF - uFecha.y) * min(1., (uFechaL - uFecha.y) / (uCabI.y - uFecha.y))); gl_Position = projectionMatrix * mvPosition; }\n#endif\n }');
      sh.fragmentShader = `uniform vec3 uBorda; uniform float uT, uPulso, uBranco, uDor; varying vec4 vMat; varying vec3 vCor, vMolde;
        float hS(vec3 p){ p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
        float nS(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(mix(hS(i), hS(i + vec3(1,0,0)), f.x), mix(hS(i + vec3(0,1,0)), hS(i + vec3(1,1,0)), f.x), f.y), mix(mix(hS(i + vec3(0,0,1)), hS(i + vec3(1,0,1)), f.x), mix(hS(i + vec3(0,1,1)), hS(i + vec3(1,1,1)), f.x), f.y), f.z); }
        /* escamas: x = claro da escama, y = emenda, z = inclinação (a de cima cobre a de baixo) */
        vec3 escamas(vec2 q){ float L = floor(q.y); q.x += mod(L, 2.) * .5; vec2 f = vec2(fract(q.x) - .5, fract(q.y)); float d = length(vec2(f.x * 1.25, f.y * .78)); vec2 g = vec2(abs(f.x) - .5, f.y - 1.); float d2 = length(vec2(g.x * 1.25, g.y * .78)); float a = step(.60, d); return vec3(mix(1. - d * .55, .55 - .2 * d2, a), smoothstep(.07, .0, abs(d - .60)), f.y); }\n` + sh.fragmentShader
        .replace('#include <map_fragment>', `#include <map_fragment>\n float tS = vMat.z, metS = vMat.x; vec3 cS = vCor; {
          if (tS > 4.6 && tS < 5.4) { vec2 q = abs(vMolde.x) > .47 && vMolde.y < 1.1 ? vec2(vMolde.z * 15., vMolde.y * 15.) : vMolde.z < -.33 ? vec2(vMolde.x * 15., -vMolde.z * 15.) : vec2(atan(vMolde.x, vMolde.z + .02) * 4.6, vMolde.y * 15.); float lim = smoothstep(.9, .35, max(fwidth(q.x), fwidth(q.y))); vec3 e = escamas(q); cS *= mix(.85, (.45 + .85 * e.x) * (1. - .75 * e.y), lim); cS *= .85 + .3 * nS(vMolde * 60.); }
          else if (tS > .6 && tS < 1.4) { cS *= .78 + .44 * nS(vMolde * vec3(55., 55., 55.)); }
          else if (tS > 1.6 && tS < 2.4) { cS *= .84 + .30 * nS(vMolde * vec3(90., 30., 90.)); }
          else if (tS > 3.6 && tS < 4.4) { float v = nS(vMolde * 7.), w = nS(vMolde * 15. + 9.); cS *= .82 + .22 * smoothstep(.10, .0, abs(v - .5)) + .30 * w; }
          else if (tS > 5.6 && tS < 6.4) cS *= .90 + .20 * nS(vMolde * vec3(70., 14., 70.));
          else if (tS > 6.6) cS *= .62 + .7 * nS(vMolde * vec3(85., 38., 85.));
          else if (tS < .4) cS *= .78 + .40 * nS(vMolde * vec3(18., 60., 18.)); } diffuseColor.rgb = cS;`)
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += cS * vMat.y * (.75 + .45 * uPulso + .12 * sin(uT * 2.1 + vMolde.y * 3.));')
        .replace('#include <output_fragment>', `{ vec3 vF = normalize(vViewPosition), nF = normalize(normal), luzA = (reflectedLight.indirectDiffuse + reflectedLight.directDiffuse * .5) / max(diffuseColor.rgb, vec3(.01)), rf = reflect(-vF, nF); float fr = 1. - saturate(dot(nF, vF)), ceu = rf.y * .5 + .5;
          float bri = smoothstep(.50, .92, ceu) * .75 + smoothstep(.30, .08, ceu) * .16 + pow(saturate(dot(rf, normalize(vec3(.35, .85, .55)))), 24.) * 1.5 + pow(saturate(dot(rf, normalize(vec3(-.7, .4, .3)))), 10.) * .35; outgoingLight = mix(outgoingLight, outgoingLight * .62 + diffuseColor.rgb * bri * min(luzA, vec3(1.6)) * 1.15 + vec3(.9, .95, 1.) * bri * bri * .035 * luzA, metS);
          outgoingLight += uBorda * pow(fr, 3.1) * .30 + vec3(.75, .06, .03) * uDor * (.35 + fr); if (uBranco > .001) { float q = smoothstep(0., .55, uBranco * 1.75 - (1. - fr) * .72 - .06); outgoingLight = mix(outgoingLight, mix(uBorda * 3.2 + vec3(.10), vec3(1.5, 1.38, 1.2), smoothstep(.30, .95, uBranco * .75 + fr * .35)), q); } }
        #include <output_fragment>`); };
    m.userData.vento = { value: new THREE.Vector3() }; m.userData.cabI = { value: new THREE.Vector2(-9, .8) };   /* o osso da cabeça e até onde os chifres ou as antenas vão */ m.customProgramCacheKey = () => 'skinViva'; return m;
  }

  // ---------------- no boneco: o formas.js chama a cada quadro
  const dele = (fx, cls) => fx && fx.viva && LISTA[fx.viva] && LISTA[fx.viva].cls === cls ? fx.viva : null;
  function no3d(a, cls, fase, st, B, u, leve) {
    const id = dele(st.skin, cls); let s = a.viva; if (s && s.id !== id) { tira(a); s = null; } if (!id) return; if (!s) s = a.viva = { id, q: pega(id), m: null, k: '' }; T.value = a.t % 1000; if (!s.q.x) { if (s.q.erro && !s.de) { s.de = 1; setTimeout(() => { if (a.viva === s) a.viva = null; }, 8000); } return; }
    const sem = (st.gorro && a.gorro ? 'cabeca ' : '') + (st.sit || st.nada !== undefined || st.dead ? 'capa' : ''); if (!s.m || s.k !== sem) { const g = forma(s.q, fase, sem ? sem.trim().split(' ') : []); s.k = sem;
      if (!s.m) { const c = B.malhas[0], N = s.q.x.cab.ossos, K = c.skeleton, m = s.m = new THREE.SkinnedMesh(g, material(u)), de = N.map(n => K.bones.findIndex(b => b.name === n)); m.bind(new THREE.Skeleton(de.map(i => K.bones[i]), de.map(i => K.boneInverses[i])), c.bindMatrix); m.frustumCulled = false; m.material.userData.cabI.value.x = N.indexOf('cabeca'); m.castShadow = !leve; m.receiveShadow = false; m.userData._nc = false; m.userData.viva = true; c.parent.add(m); s.velhas = B.malhas.slice(1).filter(x => x.visible); for (const x of s.velhas) x.visible = false; B.malhas.push(m); } else s.m.geometry = g; }
    const v = s.m.material.userData.vento.value; v.x += ((st.moving && !st.sit ? 1 : 0) - v.x) * .12;
  }
  function tira(a) { const s = a.viva; if (!s) return; a.viva = null; if (s.m) { for (const x of s.velhas) x.visible = true; s.m.parent && s.m.parent.remove(s.m); s.m.skeleton.dispose(); s.m.material.dispose(); if (a.B) { const i = a.B.malhas.indexOf(s.m); if (i >= 0) a.B.malhas.splice(i, 1); } } larga(s.q); }
  const folga = (fx, cls, fase) => { const id = dele(fx, cls), L = id && LISTA[id]; return L ? { alto: L.alto, largo: L.largo[fase < 3 ? 0 : fase < 7 ? 1 : 2] } : null; };
  const pronta = a => !a.viva || !!a.viva.m || !!a.viva.q.erro;
  /* montaria esculpida na oficina (montarias_raras.js): a mesma malha e o mesmo material, presos no esqueleto dela. Devolve null enquanto o arquivo não chega */
  const UB = { uBorda: { value: new THREE.Color(.16, .07, .30) }, uPulso: { value: 1 }, uBranco: { value: 0 }, uDor: { value: 0 }, uFecha: { value: new THREE.Vector3(0, 99, 1) } }; let MB = null;
  function bicho(q, n, sk, t) { if (!q.x) return null; T.value = t % 1000; const g = forma(q, n, []); if (!g.boundingSphere) { g.computeBoundingSphere(); g.boundingSphere.radius *= 1.25; } const K = sk.skeleton, de = q.x.cab.ossos.map(n => K.bones.findIndex(b => b.name === n)), m = new THREE.SkinnedMesh(g, MB = MB || material(UB)); m.bind(new THREE.Skeleton(de.map(i => K.bones[i]), de.map(i => K.boneInverses[i])), sk.bindMatrix); m.castShadow = sk.castShadow; m.receiveShadow = false; sk.add(m); return m; }
  return { bicho, pega, LISTA, no3d, tira, material, pronta, dele, folga, T };
})();
