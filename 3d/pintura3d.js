// =====================================================================
//  🎨 Acabamento de pintura dos monstros (22/12). O Rone viu as cartas pintadas e disse: "não é isso que
//  encontramos no jogo". Aqui fica o ateliê que aproxima o monstro do jogo da pintura:
//   - UM material só para todos (leve no celular): cor por vértice, textura de detalhe (metal riscado, pele,
//     pano, pedra rachada), brilho de metal e um contorno de luz na borda, como nas cartas;
//   - sombra nas dobras (onde uma peça encosta na outra), calculada uma vez por tipo de monstro, aos poucos;
//   - formas que faltavam: tubo que afina (chifre, coral, barba, raiz), rocha lascada, faixa curva, lâmina;
//   - boneco com ossos: as peças viram uma malha só, então cada monstro é UM desenho por quadro.
//  Nada é baixado: a textura é feita por conta aqui dentro.
// =====================================================================
'use strict';
const Pintura3D = (() => {
  const PI = Math.PI, TAU2 = PI * 2;
  const GEO = { sph: new THREE.SphereGeometry(1, 14, 10), box: new THREE.BoxGeometry(1, 1, 1), cone: new THREE.ConeGeometry(1, 1, 8), cyl: new THREE.CylinderGeometry(1, 1, 1, 10), crystal: new THREE.OctahedronGeometry(.22) };
  /* tipo de superfície de cada peça (vai no 4º número do atributo aEm) */
  const TX = { nada: 0, metal: 1, pele: 2, pano: 3, pedra: 4, rachado: 5, liquido: 6, gelo: 7,
    /* construção (23/12), desenhada em metros: reboco liso, tábua em pé, tábua deitada, telha em fileiras, parede de blocos */
    reboco: 8, tabua: 9, tabuaD: 10, telha: 11, bloco: 12, vitral: 13, lisa: 14 };   /* no máximo 15; vitral: vidro de losangos que acende à noite */
  const NOITE = { value: 0 };   /* 0 dia, 1 noite: o jogo atualiza a cada quadro */
  const M = (c, o = {}) => { const { tx, musgo, puro, ...r } = o; const m = new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: .75, metalness: 0 }, r)); if (tx) m.userData.tx = TX[tx]; if (musgo) m.userData.musgo = musgo; if (puro) m.userData.puro = true; return m; };   /* puro: não clareia a cor (tinta e sombra são pretas mesmo) */
  const B = c => new THREE.MeshBasicMaterial({ color: c });
  const txDe = m => m.isMeshBasicMaterial ? 0 : m.userData.tx !== undefined ? m.userData.tx : m.metalness > .3 ? 1 : m.roughness >= .85 ? 3 : 2;

  // ---------------- textura de detalhe: 4 desenhos numa imagem só (vermelho metal, verde pele, azul pano, alfa pedra)
  const sorteio = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const DET = (() => {
    const N = 256, rd = sorteio(20261222), dado = new Uint8Array(N * N * 4), C = [0, 1, 2, 3].map(() => new Float32Array(N * N));
    const ruido = (nx, ny) => { const a = new Float32Array(nx * ny); for (let i = 0; i < a.length; i++) a[i] = rd(); return (x, y) => { const fx = x * nx, fy = y * ny, ix = Math.floor(fx), iy = Math.floor(fy), u = fx - ix, v = fy - iy, s = u * u * (3 - 2 * u), t = v * v * (3 - 2 * v), x0 = ix % nx, x1 = (ix + 1) % nx, y0 = iy % ny * nx, y1 = (iy + 1) % ny * nx; const p = a[y0 + x0] + (a[y0 + x1] - a[y0 + x0]) * s, q = a[y1 + x0] + (a[y1 + x1] - a[y1 + x0]) * s; return p + (q - p) * t; }; };
    const celulas = n => { const px = new Float32Array(n * n), py = new Float32Array(n * n); for (let i = 0; i < n * n; i++) { px[i] = rd(); py[i] = rd(); } return (x, y) => { const fx = x * n, fy = y * n, ix = Math.floor(fx), iy = Math.floor(fy); let a = 9, b = 9; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const k = ((iy + j + n) % n) * n + (ix + i + n) % n, dx = ix + i + px[k] - fx, dy = iy + j + py[k] - fy, d = dx * dx + dy * dy; if (d < a) { b = a; a = d; } else if (d < b) b = d; } return [Math.sqrt(a), Math.sqrt(b)]; }; };
    const r6 = ruido(6, 6), r14 = ruido(14, 14), r40 = ruido(40, 40), r90 = ruido(90, 90), fio = ruido(60, 7), dobra = ruido(9, 4), esc = celulas(15), rac = celulas(6), rac2 = celulas(13);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const u = x / N, v = y / N, i = y * N + x;
      C[0][i] = .5 + (r6(u, v) - .5) * .42 + (r14(u, v) - .5) * .3 + (r40(u, v) - .5) * .16;
      const [e1, e2] = esc(u, v); C[1][i] = .28 + Math.min(1, (e2 - e1) * 2.4) * .34 + (r6(v, u) - .5) * .4 + (r40(u, v) - .5) * .16;
      C[2][i] = .5 + (fio(u, v) - .5) * .42 + (dobra(u, v) - .5) * .5 + (r90(u, v) - .5) * .16;
      const [a1, a2] = rac(u + (r14(u, v) - .5) * .05, v + (r14(v, u) - .5) * .05), [b1, b2] = rac2(u, v), fenda = Math.min(1, (a2 - a1) * 9), lasca = Math.min(1, (b2 - b1) * 5);
      C[3][i] = .12 + fenda * .46 + (r6(u, v) - .5) * .34 + (r40(v, u) - .5) * .24 + (lasca - .8) * .12 + (fenda < .55 && fenda > .3 ? .16 : 0);
    }
    /* riscos finos no metal, claros e escuros */
    for (let k = 0; k < 130; k++) { let x = rd() * N, y = rd() * N; const a = -.5 + rd() * 1.3 + (rd() < .3 ? 1.6 : 0), n = 8 + rd() * 46, f = (rd() < .6 ? 1 : -1) * (.1 + rd() * .24), dx = Math.cos(a), dy = Math.sin(a); for (let j = 0; j < n; j++) { const i = ((y | 0) & 255) * N + ((x | 0) & 255); C[0][i] += f * Math.sin(j / n * PI); x += dx; y += dy; } }
    for (let c = 0; c < 4; c++) { let s = 0; for (const z of C[c]) s += z; s = s / (N * N) - .5; for (let i = 0; i < N * N; i++) dado[i * 4 + c] = Math.max(0, Math.min(255, (C[c][i] - s) * 255)); }
    const t = new THREE.DataTexture(dado, N, N, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
  })();

  // ---------------- o material: Lambert do jogo (luz, sombra e névoa iguais ao resto) + detalhe, metal e contorno
  /* por vértice, em 8 bits: aCor = cor (raiz quadrada, para não formar degraus no escuro) + superfície; aEm = brilho próprio
     (raiz, até 2) + tamanho do desenho de detalhe. Com índices, um monstro ocupa uns 300 KB na placa de vídeo. */
  const F_CAB = 'varying vec4 vCor; varying vec4 vEm; varying vec3 vPO; varying vec3 vNO; uniform sampler2D uDet; uniform float uNoite;\n';
  const F_DET = `float idM = floor(vCor.w + .5); vec3 aNO = abs(vNO); vec2 uvD = (aNO.y > aNO.x && aNO.y > aNO.z) ? vPO.xz : (aNO.x > aNO.z ? vPO.zy : vPO.xy); vec4 dtM = texture2D(uDet, uvD * vEm.w);
    float dM = idM < .5 ? .5 : idM < 1.5 ? dtM.r : idM < 2.5 ? dtM.g : idM < 3.5 ? dtM.b : idM < 4.5 ? dtM.a : idM < 5.5 ? dtM.r * .3 + dtM.a * .7 : idM < 6.5 ? .5 : dtM.a * .4 + dtM.r * .6;
    float fM = idM < .5 ? 0. : idM < 1.5 ? 1.15 : idM < 2.5 ? 1.1 : idM < 3.5 ? 1.0 : idM < 4.5 ? 1.7 : idM < 5.5 ? 1.75 : idM < 6.5 ? 0. : .8;
    float gM = idM < .5 ? 0. : idM < 1.5 ? .6 : idM < 2.5 ? .22 : idM < 3.5 ? .05 : idM < 4.5 ? .07 : idM < 5.5 ? .5 : idM < 6.5 ? 1.5 : 1.1;
    float tomM = max(.12, 1. + (dM - .5) * fM);
    float luzJ = 1.;
    if (idM > 13.5) { gM = .16; tomM = 1. + (dtM.b - .5) * .16; }   /* lisa: pele de gente, sem escama */
    else if (idM > 7.5) { gM = .04; luzJ = 1. - .55 * uNoite; float hN = max(.001, length(vNO.xz)); vec2 q = aNO.y > .92 ? vPO.xz : vec2((vPO.x * vNO.z - vPO.z * vNO.x) / hN, vPO.y / max(.3, hN));   /* anda junto com a parede, em qualquer giro */
      if (idM < 8.5) tomM = 1. + (dtM.r - .5) * .42 + (dtM.a - .5) * .16;
      else if (idM > 12.5) { vec2 g = vec2(q.x + q.y, q.x - q.y) / .19, c = floor(g), f = abs(g - c - .5); float h = fract(sin(dot(c, vec2(12.9898, 78.233))) * 43758.5453); tomM = mix(.16, .72 + .5 * h, smoothstep(.47, .39, max(f.x, f.y))); luzJ = .34 + .62 * uNoite; gM = .9; }
      else { bool deita = idM > 9.5 && idM < 10.5, telh = idM > 10.5 && idM < 11.5; float l;
        if (telh) { float fl = vEm.w * 2.6667, n = floor(fl), y = fl - n, u = q.x / .34 + .5 * mod(n, 2.), cx = floor(u), x = u - cx, h = fract(sin(dot(vec2(cx, n), vec2(12.9898, 78.233))) * 43758.5453), y0 = .34 * pow(abs(x - .5) * 2., 3.);
          l = mix(.4, 1., smoothstep(y0, y0 + .14, y)) * mix(.62, 1., smoothstep(0., .08, x) * smoothstep(0., .08, 1. - x)) * (1. - .26 * smoothstep(.62, 1., y)) * (.8 + .42 * h) * (.9 + .2 * dtM.r); }
        else { vec2 tam = idM > 11.5 ? vec2(.62, .31) : vec2(.24, 2.6); if (deita) q = q.yx; q /= tam; q.x += (idM > 11.5 ? .5 : .37) * mod(floor(q.y), 2.); vec2 c = floor(q), f = q - c; float h = fract(sin(dot(c, vec2(12.9898, 78.233))) * 43758.5453);
          if (idM > 11.5) { vec2 b = vec2(smoothstep(.0, .055, f.x) * smoothstep(.0, .055, 1. - f.x), smoothstep(.0, .1, f.y) * smoothstep(.0, .1, 1. - f.y)); l = mix(.5, 1., b.x * b.y) * (.8 + .4 * h) * (.82 + .36 * dtM.a); }
          else l = mix(.45, 1., smoothstep(0., .07, f.x) * smoothstep(0., .07, 1. - f.x)) * (.84 + .32 * h) * (.72 + .56 * texture2D(uDet, vec2(q.x * .43 + h, q.y * .5)).b); }
        tomM = l; } }
    diffuseColor.rgb *= vCor.rgb * tomM;
    vec3 totalEmissiveRadiance = emissive + vEm.rgb * tomM * luzJ;`;
  const F_LUZ = `vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
    if (idM > .5) { vec3 vM = normalize(vViewPosition); float bM = 1. - saturate(dot(normal, vM)); bM = bM * bM * bM;
      if (idM < 7.5 || idM > 13.5) outgoingLight += bM * (.05 + gM * .13) * (irradiance + .3) * vec3(.8, .92, 1.15);   /* o + .3 segura o contorno à noite */
      #if NUM_DIR_LIGHTS > 0
      { vec3 hM = normalize(directionalLights[0].direction + vM); float sM = pow(saturate(dot(normal, hM)), idM > 5.5 ? 70. : 26.) * gM * (idM > 5.5 ? .5 : .5 * tomM); outgoingLight += sM * directionalLights[0].color * (idM > 5.5 ? vec3(1.) : diffuseColor.rgb * 1.1 + .035); }
      #endif
    }`;
  /* 23/12: o que fica entre a câmera e o herói se desmancha num círculo em volta dele (folhagem, casa, muro).
     uHeroi: posição do herói vista da câmera; w = 0 desliga. Usar em material com vViewPosition (Lambert, Phong) */
  const HEROI = { value: new THREE.Vector4(0, 0, -10, 0) }, CIMA = { value: new THREE.Vector3(0, 1, 0) };   /* CIMA: para onde é "para cima" na vista da câmera; o chão e o tapete não se desmancham */
  /* 26/12 (o Rone, com vídeo: "olha os brilhinhos chatos"): a borda se desmanchava em pontinhos, que piscavam ao andar. Agora o recorte é limpo: a janela
     fecha sozinha perto do herói e a beirada escurece de leve, para não parecer cortada com tesoura */
  const F_VER = `if (uHeroi.w > 0.) { vec3 vH = -vViewPosition; float tH = clamp(dot(vH, uHeroi.xyz) / max(.01, dot(uHeroi.xyz, uHeroi.xyz)), 0., 1.), dH = length(vH - tH * uHeroi.xyz), rH = (.5 + 1.45 * tH) * max(1., uHeroi.w), sH = (1. - tH) * length(uHeroi.xyz);
      if (sH > .5 && dot(vH - uHeroi.xyz, uCima) > -.7 - .13 * (max(1., uHeroi.w) - 1.)) { float rE = rH * .92 * smoothstep(.5, 1.15, sH); if (dH < rE) discard; sombraV = min(sombraV, mix(.42, 1., smoothstep(rE, rE + .26, dH))); } }`;
  const verHeroi = sh => { sh.uniforms.uHeroi = HEROI; sh.uniforms.uCima = CIMA; sh.fragmentShader = 'uniform vec4 uHeroi; uniform vec3 uCima;\n' + sh.fragmentShader.replace('#include <map_fragment>', 'float sombraV = 1.; { float dcV = length(vViewPosition); if (dcV < 1.35) discard; sombraV = mix(.3, 1., smoothstep(1.35, 2.3, dcV)); }\n' + F_VER + '\n#include <map_fragment>\n diffuseColor.rgb *= sombraV;'); };   /* o que encosta na câmera também some, com a beirada escura */
  function acabV(sh) {
    sh.uniforms.uDet = { value: DET }; sh.uniforms.uNoite = NOITE;
    sh.vertexShader = 'attribute vec4 aCor; attribute vec4 aEm; varying vec4 vCor; varying vec4 vEm; varying vec3 vPO; varying vec3 vNO;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vCor = vec4(aCor.rgb * aCor.rgb, aCor.w * 15.9375); vEm = vec4(aEm.rgb * aEm.rgb * 2., aEm.w * 3.); vPO = position; vNO = normal;');
    sh.fragmentShader = F_CAB + sh.fragmentShader.replace('vec3 totalEmissiveRadiance = emissive;', F_DET).replace('vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;', F_LUZ);
  }
  const LITM = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }); LITM.onBeforeCompile = acabV;
  /* cenário que está tapando o herói agora (quem troca é o verPorTras, em game3d.js): só ele paga o desmanche */
  const LITC = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }); LITC.onBeforeCompile = sh => { acabV(sh); verHeroi(sh); }; LITC.customProgramCacheKey = () => 'pinturaVer';
  /* 31/12 (foto do Rone: "pedaços cinza" no ar em Campos Dourados): era o tronco da bétula entre a câmera e o herói. O recorte redondo tirava só o
     meio dele e sobravam o alto pendurado e o toco no chão. Tronco fino agora afina e some INTEIRO quando entra na frente do herói (a sombra fica) */
  const V_TRONCO = `#include <begin_vertex>
    #ifdef USE_INSTANCING
    if (uHeroi.w > 0.) { vec3 bT = (modelViewMatrix * instanceMatrix * vec4(0., 0., 0., 1.)).xyz, hT = uHeroi.xyz - uCima * dot(uHeroi.xyz, uCima); bT -= uCima * dot(bT, uCima);
      float tT = clamp(dot(bT, hT) / max(.01, dot(hT, hT)), 0., 1.), rT = (.5 + 1.45 * tT) * max(1., uHeroi.w) * .92, kT = smoothstep(rT + .1, rT + .8, length(bT - tT * hT));
      transformed *= mix(1., kT, smoothstep(.3, .9, (1. - tT) * length(hT))); }
    #endif`;
  const LITT = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }); LITT.onBeforeCompile = sh => { acabV(sh); verHeroi(sh); sh.vertexShader = 'uniform vec4 uHeroi; uniform vec3 uCima;\n' + sh.vertexShader.replace('#include <begin_vertex>', V_TRONCO); }; LITT.customProgramCacheKey = () => 'pinturaTronco';
  /* levou golpe: o mesmo desenho, aceso por um instante (é o mesmo programa, só muda a luz própria) */
  const LITF = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide, emissive: 0x4a2418 }); LITF.onBeforeCompile = acabV;

  // a luz do MMO é mais escura que a do jogo de plataforma: clareia as cores escuras (menos que antes: a pintura precisa de contraste)
  function tom(m) {
    if (m.userData.puro) return m.color.clone();
    const c = m.color.clone().convertLinearToSRGB(), hsl = {}; c.getHSL(hsl);
    c.setHSL(hsl.h, Math.min(1, hsl.s * (hsl.l > .75 ? .5 : 1)), Math.max(.27, Math.min(.86, hsl.l * 1.2 + .1))); c.convertSRGBToLinear(); return c;
  }

  /* casas e cenário de fora: o sol do mapa é forte e desbota; aqui a cor escurece e satura para chegar na tela como foi escolhida */
  function tomObra(m, e) { const c = m.color.clone(); if (!m.userData.puro) c.setRGB(Math.pow(c.r, e) * .86, Math.pow(c.g, e) * .86, Math.pow(c.b, e) * .86); return c; }   /* e: 1,5 no sol; 1,25 dentro de casa */

  // ---------------- formas
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  /* tubo que afina ao longo de um caminho: chifre, coral, raiz, mecha de barba, tentáculo */
  function afila(pts, r0, r1, seg = 9, rad = 6, f = null) {
    const c = new THREE.CatmullRomCurve3(pts.map(p => V(p[0], p[1], p[2]))), fr = c.computeFrenetFrames(seg, false), pos = [], nor = [], ind = [], p = V(0, 0, 0), n = V(0, 0, 0);
    for (let i = 0; i <= seg; i++) { const t = i / seg, r = (r0 + (r1 - r0) * t) * (f ? f(t) : 1); c.getPointAt(t, p);
      for (let j = 0; j <= rad; j++) { const a = j / rad * TAU2; n.set(0, 0, 0).addScaledVector(fr.normals[i], -Math.cos(a)).addScaledVector(fr.binormals[i], Math.sin(a)).normalize(); pos.push(p.x + r * n.x, p.y + r * n.y, p.z + r * n.z); nor.push(n.x, n.y, n.z); } }
    for (let i = 0; i < seg; i++) for (let j = 0; j < rad; j++) { const a = i * (rad + 1) + j, b = a + rad + 1; ind.push(a, b, a + 1, b, b + 1, a + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(ind); return g;
  }
  /* pedra lascada: faces retas e irregulares */
  function rocha(sem = 1, det = 1, força = .2) {
    const g = new THREE.IcosahedronGeometry(1, det), ps = g.attributes.position, h = (x, y, z) => { const s = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719 + sem * 4.1) * 43758.5453; return s - Math.floor(s); };
    for (let i = 0; i < ps.count; i++) { const x = ps.getX(i), y = ps.getY(i), z = ps.getZ(i), k = 1 + (h(Math.round(x * 50), Math.round(y * 50), Math.round(z * 50)) - .5) * 2 * força; ps.setXYZ(i, x * k, y * k, z * k); }
    g.computeVertexNormals(); return g;
  }
  const domo = (seg = 16, an = 6, ate = PI / 2) => new THREE.SphereGeometry(1, seg, an, 0, TAU2, 0, ate);
  const aro = (esp = .05, seg = 20) => new THREE.TorusGeometry(1, esp, 5, seg).rotateX(PI / 2);   /* deitado, raio 1: usar com escala */
  const faixa = (r, alt, ini, arco, seg = 14, r2 = r) => new THREE.CylinderGeometry(r, r2, alt, seg, 1, true, ini, arco);   /* tira curva; ângulo 0 = frente (+z) */
  const torno = (perfil, seg = 20) => new THREE.LatheGeometry(perfil.map(([r, y]) => new THREE.Vector2(r, y)), seg);
  /* placa recortada (lâmina, escudo, pena): pontos no plano xy, com quina chanfrada */
  function placa(pts, prof = .02, quina = .008, curvas = 4) {
    const s = new THREE.Shape(); pts.forEach((p, i) => i ? (p.length === 4 ? s.quadraticCurveTo(p[0], p[1], p[2], p[3]) : s.lineTo(p[0], p[1])) : s.moveTo(p[0], p[1])); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: prof, bevelEnabled: quina > 0, bevelThickness: quina, bevelSize: quina, bevelSegments: 1, curveSegments: curvas }); g.translate(0, 0, -prof / 2); return g;
  }
  /* entorta uma forma: f(v) muda o ponto; refaz as normais */
  function molda(g, f) { const ps = g.attributes.position, v = V(0, 0, 0); for (let i = 0; i < ps.count; i++) { v.fromBufferAttribute(ps, i); f(v); ps.setXYZ(i, v.x, v.y, v.z); } g.boundingBox = g.boundingSphere = null; g.computeVertexNormals(); return g; }
  /* capa ou manto: pano com dobras e barra rasgada. Topo no 0, desce em -y */
  function pano(larg, alt, abre = .5, rasga = .07, dobras = 5, semente = 3) {
    const rd = sorteio(semente), nx = 16, ny = 9, g = new THREE.PlaneGeometry(1, 1, nx, ny), ps = g.attributes.position, barra = Array.from({ length: nx + 1 }, () => rd());
    for (let i = 0; i < ps.count; i++) { const u = ps.getX(i) + .5, t = .5 - ps.getY(i), w = larg * (1 + t * abre), x = (u - .5) * w, on = Math.sin(u * PI * 2 * dobras) * .5 + Math.sin(u * PI * 2 * dobras * .37 + 1) * .5; ps.setXYZ(i, x, -t * alt - (t > .99 ? (barra[Math.round(u * nx)] - .5) * 2 * rasga : 0), on * .045 * (.25 + t) - Math.abs(u - .5) * .1 * larg + t * -.06); }
    g.computeVertexNormals(); return g;
  }

  // ---------------- juntar: peças → uma forma só (cor, brilho + superfície, osso). lista: [{ g, mat, m (matriz), b (osso) }]
  const liso = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  /* esfera pequena (olho, cravo, gota) usa poucas faces: ninguém vê a diferença e o monstro pesa um terço menos */
  const MINI = new THREE.SphereGeometry(1, 7, 5), MEDIA = new THREE.SphereGeometry(1, 10, 7);
  /* 25/12: a conta é feita uma vez só, direto nas listas finais (antes cada peça era copiada, transformada e medida de novo: 1,1 s da entrada do jogo) */
  const RAIZ = new Uint8Array(4097); for (let i = 0; i <= 4096; i++) RAIZ[i] = Math.round(Math.sqrt(i / 4096) * 255); const r8 = x => x <= 0 ? 0 : x >= 1 ? 255 : RAIZ[(x * 4096 + .5) | 0], M3 = new THREE.Matrix3(), simples = a => a.itemSize === 3 && a.array instanceof Float32Array && !a.isInterleavedBufferAttribute, solta = a => { const r = new Float32Array(a.count * 3); for (let i = 0; i < a.count; i++) { r[i * 3] = a.getX(i); r[i * 3 + 1] = a.getY(i); r[i * 3 + 2] = a.getZ(i); } return r; };
  let VERDE = null;   /* feito na primeira vez que usa: o game3d.js muda como o THREE lê as cores, e ele carrega depois deste arquivo */
  function juntar(lista, op = {}) {
    if (!VERDE) VERDE = new THREE.Color(0x5a7a2e).convertSRGBToLinear();
    let n = 0, ni = 0, bx0 = Infinity, y0 = Infinity, bz0 = Infinity, bx1 = -Infinity, y1 = -Infinity, bz1 = -Infinity; const pecas = [], sombra = !op.semSombra;
    for (const q of lista) {
      if (q.g === GEO.sph) { const s = q.m.getMaxScaleOnAxis() / (op.ref || 1); if (s < .06) q.g = MINI; else if (s < .16) q.g = MEDIA; }
      const g = q.g, A = g.attributes; if (!A.normal) g.computeVertexNormals(); if (!g.boundingBox) g.computeBoundingBox(); const b = g.boundingBox, mx = (b.max.x - b.min.x) / 2, my = (b.max.y - b.min.y) / 2, mz = (b.max.z - b.min.z) / 2, c = A.position.count, E = q.m.elements, l0 = mx * Math.hypot(E[0], E[1], E[2]), l1 = my * Math.hypot(E[4], E[5], E[6]), l2 = mz * Math.hypot(E[8], E[9], E[10]);
      pecas.push({ g, m: q.m, mat: q.mat, b: q.b || 0, w: q.w, vira: q.m.determinant() < 0, ini: n, n: c, fino: Math.min(mx, my, mz) < 1e-4, tam: g.userData.miudo || Math.max(Math.min(l0, l1), Math.min(Math.max(l0, l1), l2)) * 2, fixo: !!A.aV,   /* tam: a segunda maior medida (o que se vê de longe) */
        cen: sombra ? b.getCenter(V(0, 0, 0)) : null, mei: sombra ? V(mx, my, mz) : null, inv: sombra ? q.m.clone().invert() : null, esf: null }); n += c; ni += g.index ? g.index.count : c;
    }
    const pos = new Float32Array(n * 3), nor = new Int8Array(n * 4), cor8 = new Uint8Array(n * 4), em8 = new Uint8Array(n * 4), ind = n > 65535 ? new Uint32Array(ni) : new Uint16Array(ni), si = op.ossos ? new Uint8Array(n * 4) : null, sw = op.ossos ? new Uint8Array(n * 4) : null;
    /* 1) cada ponto no lugar dele */
    for (const q of pecas) {
      const A = q.g.attributes, P = simples(A.position) ? A.position.array : solta(A.position), N = simples(A.normal) ? A.normal.array : solta(A.normal), E = q.m.elements, R = M3.getNormalMatrix(q.m).elements, e0 = E[0], e1 = E[1], e2 = E[2], e4 = E[4], e5 = E[5], e6 = E[6], e8 = E[8], e9 = E[9], e10 = E[10], e12 = E[12], e13 = E[13], e14 = E[14], n0 = R[0], n1 = R[1], n2 = R[2], n3 = R[3], n4 = R[4], n5 = R[5], n6 = R[6], n7 = R[7], n8 = R[8];
      let ax = Infinity, ay = Infinity, az = Infinity, cx = -Infinity, cy = -Infinity, cz = -Infinity;
      for (let i = 0, k = 0, j = q.ini * 3, h = q.ini * 4; i < q.n; i++, k += 3, j += 3, h += 4) {
        const x = P[k], y = P[k + 1], z = P[k + 2], X = e0 * x + e4 * y + e8 * z + e12, Y = e1 * x + e5 * y + e9 * z + e13, Z = e2 * x + e6 * y + e10 * z + e14, u = N[k], v = N[k + 1], w = N[k + 2], a = n0 * u + n3 * v + n6 * w, b = n1 * u + n4 * v + n7 * w, d = n2 * u + n5 * v + n8 * w, l = 127 / (Math.sqrt(a * a + b * b + d * d) || 1);
        pos[j] = X; pos[j + 1] = Y; pos[j + 2] = Z; nor[h] = Math.round(a * l); nor[h + 1] = Math.round(b * l); nor[h + 2] = Math.round(d * l);
        if (X < ax) ax = X; if (X > cx) cx = X; if (Y < ay) ay = Y; if (Y > cy) cy = Y; if (Z < az) az = Z; if (Z > cz) cz = Z;
      }
      if (ax < bx0) bx0 = ax; if (cx > bx1) bx1 = cx; if (ay < y0) y0 = ay; if (cy > y1) y1 = cy; if (az < bz0) bz0 = az; if (cz > bz1) bz1 = cz;
      if (sombra) { const c = V((ax + cx) / 2, (ay + cy) / 2, (az + cz) / 2); let r = 0; for (let j = q.ini * 3, f = j + q.n * 3; j < f; j += 3) { const x = pos[j] - c.x, y = pos[j + 1] - c.y, z = pos[j + 2] - c.z, d = x * x + y * y + z * z; if (d > r) r = d; } q.esf = new THREE.Sphere(c, Math.sqrt(r)); }
    }
    const alt = Math.max(.01, y1 - y0), esc = Math.max(8, Math.min(255, Math.round((op.tile || (op.det || 2.3) / alt) / 3 * 255)));   /* tile: desenhos de detalhe por metro (cenário) */
    /* 2) as faces e a cor de cada ponto */
    let oi = 0;
    pecas.forEach((q, k) => { q.oi = oi;
      if (q.g.index) { const I = q.g.index.array, o = q.ini, a = q.vira ? 2 : 1, b = q.vira ? 1 : 2; for (let i = 0; i < I.length; i += 3) { ind[oi++] = I[i] + o; ind[oi++] = I[i + a] + o; ind[oi++] = I[i + b] + o; } } else for (let i = 0; i < q.n; i++) ind[oi++] = q.ini + i;
      const mt = q.mat, tx = txDe(mt), glow = tx === 0, cor = glow ? new THREE.Color(0) : mt.isMeshStandardMaterial ? op.fiel ? tomObra(mt, op.fiel === true ? 1.5 : op.fiel) : tom(mt) : mt.color,   /* fiel: a cor como foi escolhida, sem clarear (casas) */
         jit = 1 + ((k * 37 % 17) / 17 - .5) * .09;
      const e = glow ? mt.color : mt.emissive && mt.emissive.getHex() ? mt.emissive.clone().multiplyScalar(mt.isMeshStandardMaterial ? mt.emissiveIntensity * 1.3 : 1) : cor.clone().multiplyScalar(op.luz === undefined ? .36 : op.luz);
      const mus = mt.userData.musgo || 0, aV = q.g.attributes.aV, chapado = !!op.chapado, tx16 = tx * 16, cr = cor.r, cg = cor.g, cb = cor.b, er = e.r / 2, eg = e.g / 2, eb = e.b / 2, idx = op.idx;   /* aV: fileira da telha */
      for (let i = 0, j = q.ini * 3, h = q.ini * 4; i < q.n; i++, j += 3, h += 4) { const y = pos[j + 1], ny = nor[h + 1] / 127;
        /* em cima mais claro, embaixo e para baixo mais escuro: volume de pintura */
        const kk = glow ? 1 : chapado ? jit * (.88 + .14 * ny) : jit * (.66 + .38 * liso(0, .6, (y - y0) / alt)) * (.91 + .11 * ny);
        let r = cr, gg = cg, bb = cb;
        if (mus && ny > .1) { const x = pos[j], z = pos[j + 2], s = Math.sin(x * 19.1 + z * 13.3) * Math.sin(y * 17.7 + x * 11.1), a = liso(-.1, .5, s) * mus * Math.min(1, ny * 1.6); r += (VERDE.r - r) * a; gg += (VERDE.g - gg) * a; bb += (VERDE.b - bb) * a; }
        cor8[h] = r8(r * kk); cor8[h + 1] = r8(gg * kk); cor8[h + 2] = r8(bb * kk); cor8[h + 3] = tx16; em8[h] = r8(er * kk); em8[h + 1] = r8(eg * kk); em8[h + 2] = r8(eb * kk); em8[h + 3] = aV ? Math.round(aV.getX(i) * 255) : esc;
        if (si) { if (q.w) { const [oa, ob, pw] = q.w(pos[j], y, pos[j + 2]); si[h] = idx[oa]; si[h + 1] = idx[ob]; sw[h + 1] = Math.round(pw * 255); sw[h] = 255 - sw[h + 1]; } else { si[h] = q.b; sw[h] = 255; } } }
      q.on = oi - q.oi; q.glow = glow; q.g = q.m = null;
    });
    const geo = new THREE.BufferGeometry(); geo.setIndex(new THREE.BufferAttribute(ind, 1)); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(nor, 4, true)); geo.setAttribute('aCor', new THREE.BufferAttribute(cor8, 4, true)); geo.setAttribute('aEm', new THREE.BufferAttribute(em8, 4, true));
    if (si) { geo.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); geo.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4, true)); }
    geo.boundingBox = new THREE.Box3(V(bx0, y0, bz0), V(bx1, y1, bz1)); geo.computeBoundingSphere(); if (si) geo.boundingSphere.radius *= 1.3;   /* folga para braços e armas em movimento */
    geo.userData.corte = op.corte || [alt * .045, alt * .1]; geo.userData.faixas = pecas.map(q => [q.oi, q.on, q.ini, q.n, q.tam, q.fixo]);   /* para simplificar de longe: ver detalhe() */
    if (op.semSombra) return geo;
    fila.push({ geo, pecas, r: alt * .05 }); if (!ligado) { ligado = true; setTimeout(proxima, 400); }
    return geo;
  }
  /* sombra nas dobras: cada ponto olha se tem outra peça logo à frente dele. Um tipo de monstro por vez, em fatias
     curtas, para nunca travar o jogo; o monstro aparece antes e a sombra entra em seguida. */
  const fila = []; let ligado = false;
  function proxima() {
    const K = fila[0]; if (!K) { ligado = false; return; }
    const t0 = performance.now(), { geo, pecas, r } = K, pos = geo.attributes.position.array, nor = geo.attributes.normal.array, cor8 = geo.attributes.aCor.array, em8 = geo.attributes.aEm.array, p = V(0, 0, 0), q = V(0, 0, 0), rn = r / 127;
    if (K.k === undefined) { K.k = 0; K.i = 0; }
    while (K.k < pecas.length) {
      const A = pecas[K.k]; if (A.glow) { K.k++; K.i = 0; continue; }
      if (!A.viz) A.viz = pecas.filter(b => b !== A && !b.glow && !b.fino && b.esf.center.distanceTo(A.esf.center) < b.esf.radius + A.esf.radius + r);
      for (; K.i < A.n; K.i++) {
        const j = A.ini + K.i; let oc = 0; p.set(pos[j * 3] + nor[j * 4] * rn, pos[j * 3 + 1] + nor[j * 4 + 1] * rn, pos[j * 3 + 2] + nor[j * 4 + 2] * rn);
        for (const b of A.viz) { const dx = p.x - b.esf.center.x, dy = p.y - b.esf.center.y, dz = p.z - b.esf.center.z; if (dx * dx + dy * dy + dz * dz > b.esf.radius * b.esf.radius) continue;
          q.copy(p).applyMatrix4(b.inv).sub(b.cen); const ex = q.x / (b.mei.x || 1), ey = q.y / (b.mei.y || 1), ez = q.z / (b.mei.z || 1), d = ex * ex + ey * ey + ez * ez; if (d < 1.35) oc += (1.35 - d) * .75; if (oc > 1) break; }
        if (oc > 0) { const s = Math.sqrt(1 - Math.min(1, oc) * .55); for (let c = 0; c < 3; c++) { cor8[j * 4 + c] *= s; em8[j * 4 + c] *= s; } }
        if ((K.i & 127) === 0 && performance.now() - t0 > 5) { K.i++; return void setTimeout(proxima, 60); }
      }
      A.viz = null; K.k++; K.i = 0;
    }
    geo.attributes.aCor.needsUpdate = true; geo.attributes.aEm.needsUpdate = true; fila.shift(); setTimeout(proxima, 60);
  }

  /* canteiro de obras: junta muitas peças numa malha só (cenário, casa); em(x, y, z, giro, tamanho, fn) monta um conjunto no lugar */
  function obra() {
    const lista = [], pilha = [new THREE.Matrix4()], e = new THREE.Euler(), q = new THREE.Quaternion();
    const mt = (x, y, z, sx, sy, sz, rx, ry, rz) => new THREE.Matrix4().compose(V(x, y, z), q.setFromEuler(e.set(rx, ry, rz)).clone(), V(sx, sy, sz));
    const p = (g, mat, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1, rx = 0, ry = 0, rz = 0) => { const o = { g, mat, m: pilha[pilha.length - 1].clone().multiply(mt(x, y, z, sx, sy, sz, rx, ry, rz)) }; lista.push(o); return o; };
    return { p, po: (osso, g, mat, ...r) => p(g, mat, ...r), em(x, y, z, ry, k, fn, rx = 0, rz = 0) { pilha.push(pilha[pilha.length - 1].clone().multiply(mt(x, y, z, k, k, k, rx, ry, rz))); fn(); pilha.pop(); },
      fim(tile = .4, op = {}) { const m = new THREE.Mesh(juntar(lista, { tile, chapado: true, semSombra: true, ...op }), LITM); m.castShadow = !TOUCH; m.receiveShadow = true; m.frustumCulled = false; return m; } };
  }
  /* várias malhas pintadas (casas de uma rua) viram uma só: um desenho por quadro. lista: [[malha, matriz]] */
  function soldar(lista) {
    let n = 0, ni = 0; for (const [m] of lista) { n += m.geometry.attributes.position.count; ni += m.geometry.index.count; }
    const pos = new Float32Array(n * 3), nor = new Int8Array(n * 4), cor = new Uint8Array(n * 4), em = new Uint8Array(n * 4), ind = n > 65535 ? new Uint32Array(ni) : new Uint16Array(ni), nm = new THREE.Matrix3(), faixas = []; let o = 0, oi = 0;
    for (const [m, mt] of lista) { const A = m.geometry.attributes, c = A.position.count, I = m.geometry.index.array, P = A.position.array, na = A.normal.array, E = mt.elements, R = nm.getNormalMatrix(mt).elements; cor.set(A.aCor.array, o * 4); em.set(A.aEm.array, o * 4);
      for (let i = 0, k = 0, h = 0, j = o * 3, w = o * 4; i < c; i++, k += 3, h += 4, j += 3, w += 4) { const x = P[k], y = P[k + 1], z = P[k + 2], u = na[h], v = na[h + 1], t = na[h + 2], a = R[0] * u + R[3] * v + R[6] * t, b = R[1] * u + R[4] * v + R[7] * t, d = R[2] * u + R[5] * v + R[8] * t, l = 127 / (Math.sqrt(a * a + b * b + d * d) || 1);
        pos[j] = E[0] * x + E[4] * y + E[8] * z + E[12]; pos[j + 1] = E[1] * x + E[5] * y + E[9] * z + E[13]; pos[j + 2] = E[2] * x + E[6] * y + E[10] * z + E[14]; nor[w] = Math.round(a * l); nor[w + 1] = Math.round(b * l); nor[w + 2] = Math.round(d * l); }
      for (const [a, b, d, e, t, x] of m.geometry.userData.faixas || []) faixas.push([a + oi, b, d + o, e, t, x]);
      for (let i = 0; i < I.length; i++) ind[oi++] = I[i] + o; o += c; }
    const g = new THREE.BufferGeometry(); g.setIndex(new THREE.BufferAttribute(ind, 1)); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 4, true)); g.setAttribute('aCor', new THREE.BufferAttribute(cor, 4, true)); g.setAttribute('aEm', new THREE.BufferAttribute(em, 4, true)); g.computeBoundingBox(); g.computeBoundingSphere(); if (faixas.length) { g.userData.faixas = faixas; g.userData.corte = lista[0][0].geometry.userData.corte; } return g;
  }

  /* 24/12: peças paradas espalhadas pelo mapa viram blocos de 'cel' metros, um desenho cada. pecas: [nome, variação, x, z, matriz];
     forma(nome, v) faz a geometria. O bloco só é montado quando alguém chega a R metros, uma peça por quadro (obras, no laço do jogo) */
  const CEN = [], CANTEIRO = []; let obraAtual = null, contaObra = 0;
  function emBlocos(pecas, forma, { cel = 42, R = 135, folga = 28, pai = null, pronto = null } = {}) {
    const F = new Map(), Bl = new Map(); for (const p of pecas) { const k = Math.floor(p[2] / cel) + ',' + Math.floor(p[3] / cel); if (!Bl.has(k)) Bl.set(k, []); Bl.get(k).push(p); }
    for (const b of Bl.values()) { let x = 0, z = 0; for (const p of b) { x += p[2] / b.length; z += p[3] / b.length; }
      CANTEIRO.push({ x, z, R, pai, *faz() { for (const p of b) { const c = p[0] + '|' + p[1]; if (!F.has(c)) { F.set(c, forma(p[0], p[1])); yield; } }
        const d = new THREE.Matrix4().makeTranslation(-x, 0, -z), m = new THREE.Mesh(soldar(b.map(p => [{ geometry: F.get(p[0] + '|' + p[1]) }, d.clone().multiply(p[4])])), LITM); m.position.set(x - (pai ? pai.position.x : 0), 0, z - (pai ? pai.position.z : 0)); m.castShadow = !TOUCH; m.receiveShadow = true; (pai || scene).add(m); if (pai) CEN.push(m); else decor(m, folga);   /* com pai (o Limiar, uma sala): some junto com ele */ if (pronto) pronto(m); } }); }
  }
  /* as obras que faltam de um grupo que saiu do jogo (terras.js) */
  function larga(pai) { for (let i = CANTEIRO.length - 1; i >= 0; i--) if (CANTEIRO[i].pai === pai) CANTEIRO.splice(i, 1); for (let i = CEN.length - 1; i >= 0; i--) { let o = CEN[i]; while (o && o !== pai) o = o.parent; if (o) CEN.splice(i, 1); } obraAtual = null; }
  function obras(px, pz) {
    if (obraAtual) { if (obraAtual.next().done) obraAtual = null; return; } if (!CANTEIRO.length || ++contaObra % 5) return;
    let k = -1, dm = 1e9; CANTEIRO.forEach((c, i) => { const d = Math.hypot(c.x - px, c.z - pz); if (d < c.R && d < dm && (!c.pai || c.pai.visible)) { dm = d; k = i; } }); if (k >= 0) obraAtual = CANTEIRO.splice(k, 1)[0].faz();
  }

  /* de longe, menos faces: some a peça menor que c e, nas grandes, os pontos que caem na mesma casinha de tamanho c viram um só.
     Usa os MESMOS pontos na placa de vídeo (só a lista de faces é nova): quase não gasta memória */
  function reduz(geo, c) {
    const ind = geo.index.array, pos = geo.attributes.position.array, nor = geo.attributes.normal.array, I = new ind.constructor(ind.length), casa = new Map(); let t = 0;
    for (const [oi, on, ini, n, tam, fixo] of geo.userData.faixas) {
      if (tam < c) continue; if (fixo || on <= 72) { I.set(ind.subarray(oi, oi + on), t); t += on; continue; }
      casa.clear(); const r = new Uint32Array(n);
      for (let i = 0; i < n; i++) { const j = ini + i, x = nor[j * 4], y = nor[j * 4 + 1], z = nor[j * 4 + 2], ax = Math.abs(x), ay = Math.abs(y), az = Math.abs(z), lado = ax > ay && ax > az ? (x > 0 ? 0 : 1) : ay > az ? (y > 0 ? 2 : 3) : z > 0 ? 4 : 5;   /* o lado da face entra na conta: quina continua quina */
        const k = (((Math.floor(pos[j * 3] / c) + 512) * 1024 + Math.floor(pos[j * 3 + 1] / c) + 512) * 1024 + Math.floor(pos[j * 3 + 2] / c) + 512) * 6 + lado; let v = casa.get(k); if (v === undefined) casa.set(k, v = j); r[i] = v; }
      for (let i = oi; i < oi + on; i += 3) { const a = r[ind[i] - ini], b = r[ind[i + 1] - ini], d = r[ind[i + 2] - ini]; if (a !== b && b !== d && a !== d) { I[t++] = a; I[t++] = b; I[t++] = d; } }
    }
    if (t > ind.length * .85 || !t) return geo;
    const g = new THREE.BufferGeometry(); g.setIndex(new THREE.BufferAttribute(I.slice(0, t), 1)); for (const k of Object.keys(geo.attributes)) g.setAttribute(k, geo.attributes[k]); g.boundingBox = geo.boundingBox; g.boundingSphere = geo.boundingSphere; return g;
  }
  /* escolhe o nível de uma malha pintada: d = distância até a câmera, px = tamanho de um ponto da tela a 1 m. Cada nível é
     feito na primeira vez que precisa, no máximo dois por rodada (vagas), para nunca dar tranco */
  const vagas = { n: 0 };
  function detalhe(o, d, px, esc = 1) {
    const g0 = o.userData.g0 || (o.userData.g0 = o.geometry), u = g0.userData; if (!u.faixas) return; const k = esc / (Math.max(.1, d) * px * 1.3 * (1 + 3 * Math.max(0, Math.min(1, (d - 32) / 70)))), nv = u.corte[1] * k < 1 ? 1 : u.corte[0] * k < 1 ? 0 : -1;   /* menor que 1,3 ponto na tela; dentro da névoa, onde não se vê o detalhe, até 5 (24/12) */
    let g = g0; if (nv >= 0) { const L = u.longe || (u.longe = []); if (!L[nv]) { if (vagas.n-- <= 0) return; L[nv] = reduz(g0, u.corte[nv]); } g = L[nv]; } if (o.geometry !== g) o.geometry = g;
  }

  // ---------------- boneco com ossos. ossos: [nome, pai, x, y, z] (posição de descanso); monta(p) põe as peças:
  //                  p(osso, forma, material, x, y, z, sx, sy, sz, rx, ry, rz)
  const forma = {};
  function assar(chave, ossos, monta, op = {}) {
    if (forma[chave]) return forma[chave];
    const idx = {}; ossos.forEach((b, i) => idx[b[0]] = i); const lista = [], e = new THREE.Euler(), qt = new THREE.Quaternion();
    const p = (osso, g, mat, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1, rx = 0, ry = 0, rz = 0) => { const q = { g, mat, b: idx[osso] || 0, m: new THREE.Matrix4().compose(V(x, y, z), qt.setFromEuler(e.set(rx, ry, rz)).clone(), V(sx, sy, sz)) }; lista.push(q); return q; };   /* q.w = (x, y, z) => [ossoA, ossoB, peso de B]: pele que dobra entre dois ossos */
    monta(p); const geo = juntar(lista, { ossos: true, idx, ...op });
    return (forma[chave] = { geo, ossos });
  }
  function esqueleto(K, sombra) {
    const O = {}, L = K.ossos.map(b => { const o = new THREE.Bone(); o.name = b[0]; O[b[0]] = o; return o; });
    K.ossos.forEach(([, pai, x, y, z], i) => { if (pai < 0) L[i].position.set(x, y, z); else { const q = K.ossos[pai]; L[i].position.set(x - q[2], y - q[3], z - q[4]); L[pai].add(L[i]); } });
    const sk = new THREE.SkinnedMesh(K.geo, LITM); K.ossos.forEach((b, i) => { if (b[1] < 0) sk.add(L[i]); }); sk.bind(new THREE.Skeleton(L)); sk.castShadow = sombra;
    return { sk, O };
  }
  const pisca = (malha, m) => { const mt = m.flash > 0 ? LITF : LITM; if (malha.material !== mt) malha.material = mt; };
  return { TX, NOITE, HEROI, CIMA, verHeroi, M, B, GEO, DET, LITM, LITF, LITC, LITT, CENARIO: CEN, txDe, V, afila, rocha, domo, aro, faixa, torno, placa, molda, pano, juntar, obra, soldar, emBlocos, obras, larga, assar, esqueleto, pisca, detalhe, reduz, vagas, liso, sorteio, forma, get pendentes() { return fila.length; } };
})();
