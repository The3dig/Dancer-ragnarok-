// =====================================================================
//  Rio das Memórias — livro I, cap. 11 ("O Sétimo Sino") e o começo do 12.
//  Os irmãos caem da Cidade Submersa num lago subterrâneo: "A água brilhava.
//  Sob a superfície havia milhares de pequenas luzes ... eram memórias:
//  rostos, batalhas, cidades, milhares de anos de história guardados ali."
//  Na margem, "uma porta enorme, diferente de todas as outras. Não tinha
//  fechadura, apenas uma marca no centro: três espinhos." Do outro lado,
//  "um céu branco. No centro dele, uma árvore imensa: raízes que atravessavam
//  o mundo, tronco de cristal e, no lugar das folhas, milhares de olhos."
//  O Guardião Branco (cap. 11) guarda o caminho até a Fonte.
//  Níveis 86 a 110. Chega-se caindo de O Fundo (Cidade Submersa).
//  Criado para o jogo: a Margem das Memórias (acampamento), as Galerias
//  Afogadas, os moradores e os monstros (nomes do jogo, baseados no livro).
// =====================================================================
'use strict';
const Memorias = (() => {
  const B = { x0: 1420, z0: -880, w: 300, h: 240 }, LARG = 2.2;
  const ILHAS = MILHAS, PONTES = MPONTES.map(([a, b]) => ({ A: ILHAS[a], B: ILHAS[b] }));
  const segD = (px, pz, ax, az, bx, bz) => { const dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((px - ax) * dx + (pz - az) * dz) / (dx * dx + dz * dz))); return Math.hypot(px - ax - dx * t, pz - az - dz * t); };
  const ilhaDe = (x, z, r = 0) => ILHAS.findIndex(i => Math.hypot(x - i.x, z - i.z) < i.r - r);
  const naPonte = (x, z, r = 0) => PONTES.some(p => segD(x, z, p.A.x, p.A.z, p.B.x, p.B.z) < LARG - r);
  function h(x, z) { return ilhaDe(x, z) >= 0 || naPonte(x, z) ? 0.3 : -2; }
  function out(x, z, r = 0.45) { return ilhaDe(x, z, r + 0.3) < 0 && !naPonte(x, z, r); }
  const ZN = ['margem', 'rio', 'rio', 'galerias', 'porta'];
  function zona(x, z) { const i = ilhaDe(x, z); return i >= 0 ? ZN[i] : 'rio'; }
  MEM_H = h; MEM_OUT = out; MEM_ZONA = zona;

  const G = new THREE.Group(); G.visible = false; scene.add(G);
  const ctex = (w, hh, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = hh; draw(c.getContext('2d'), w, hh); const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; return t; };
  const GLOW = ctex(64, 64, g => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.3, 'rgba(255,255,255,.5)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
  const brilho = (x, y, z, cor, s, op = 0.5) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, color: cor, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: op, toneMapped: false })); m.position.set(x, y, z); m.scale.setScalar(s); G.add(m); return m; };
  /* 24/12: o lago inteiro refeito (peças em rio_memorias.js). Ângulos: seno = x, cosseno = z; 0 olha para o sul */
  const TEMPO = { value: 0 }, Y = 0.3, AGUA_Y = -0.35, CM = [B.x0 + B.w / 2, B.z0 + B.h / 2], fogos = [], lanternas = [], PI = Math.PI;
  const poeXZ = (nome, v, x, y, z, ry, k = 1, lim = [5, 8, 5], obs = [], ...extra) => {
    const m = RioMem.peca(nome, v, lim, ...extra); m.position.set(x, y, z); m.rotation.y = ry; m.scale.setScalar(k); G.add(m);
    for (const [lx, lz, R] of obs) addOb(x + (lx * Math.cos(ry) + lz * Math.sin(ry)) * k, z + (-lx * Math.sin(ry) + lz * Math.cos(ry)) * k, R * k); return m;
  };
  const poe = (I, nome, v, a, r, ry, k, lim, obs, ...extra) => poeXZ(nome, v, I.x + Math.sin(a) * r, Y, I.z + Math.cos(a) * r, ry, k, lim, obs, ...extra);

  // ---------------------------------------------------------------- o lago: "a água brilhava. Sob a superfície havia milhares de pequenas luzes"
  const agua = new THREE.Mesh(new THREE.CircleGeometry(1, 64).rotateX(-PI / 2).scale(B.w / 2 + 60, 1, B.h / 2 + 60), new THREE.ShaderMaterial({ uniforms: { tD: { value: DETAIL }, t: TEMPO, hor: skyMat.uniforms.horizon, cam: { value: camera.position }, ilhas: { value: ILHAS.map(i => new THREE.Vector3(i.x, i.z, i.r + 0.9)) } },
    vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `uniform sampler2D tD; uniform float t; uniform vec3 hor, cam; uniform vec3 ilhas[5]; varying vec3 vW;
      vec3 h3(vec2 p) { return fract(sin(vec3(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)), dot(p, vec2(419.2, 371.9)))) * 43758.5453); }
      /* pontos de luz em camadas de profundidade: andam com o olhar, como luzes de verdade no fundo */
      vec3 luzes(vec2 p, float esc, float s) { vec2 c = floor(p / esc), f = p / esc - c; vec3 h = h3(c + s), cor = h.z < .56 ? vec3(.35, .9, 1.) : h.z < .82 ? vec3(1., .78, .36) : vec3(.72, .5, 1.); vec2 o = .5 + .3 * sin(t * (.18 + h.xy * .25) + h.yx * 6.28); float d = length(f - o), g = .012 / (d * d + .006); return cor * g * step(.34, h.x) * (.45 + .55 * sin(t * (.6 + h.y) + h.z * 40.)) * smoothstep(.5, .28, d); }
      void main(){ vec3 V = cam - vW; float L = length(V); V /= L; vec2 p = vW.xz; float a = texture2D(tD, p * .028 + vec2(t * .010, t * .006)).r, b = texture2D(tD, p * .041 - vec2(t * .008, -t * .011)).r; vec2 on = vec2(a - .5, b - .5);
        vec3 c = mix(vec3(.002, .012, .019), vec3(.007, .05, .066), smoothstep(.35, .7, texture2D(tD, p * .007 + on * .06).r));
        c += vec3(.05, .26, .32) * pow(max(0., 1. - abs(a - b) * 9.), 5.) * .55 * smoothstep(75., 12., L);   /* rede de luz da superfície */
        vec2 inc = V.xz / max(.22, V.y); float perto = smoothstep(80., 20., L); c += (luzes(p - inc * 1.2 + on * .7, 2.3, 1.) * .5 + luzes(p - inc * 3.4 + on * 1.4, 3.4, 7.) * .55) * .34 * perto + luzes(p - inc * 7. + on * 2., 5.2, 13.) * .22 * perto;
        float m = 0.; for (int i = 0; i < 5; i++) { float d = length(p - ilhas[i].xy) - ilhas[i].z; m = max(m, smoothstep(3.6, 0., abs(d - .4 + on.x * 2.4)) * (.35 + .65 * smoothstep(.35, .65, fract(d * .55 - t * .16 + a)))); } c += vec3(.10, .36, .42) * m * .5;
        float fr = pow(1. - max(0., V.y), 4.); c += hor * fr * (.7 + 1.1 * a); c += vec3(.4, .85, 1.) * pow(max(0., on.x + on.y + .32), 3.) * fr * 1.5;
        gl_FragColor = vec4(mix(c, hor, smoothstep(60., 175., L)), 1.);
        #include <tonemapping_fragment>
        #include <encodings_fragment>
      }` })); agua.position.set(CM[0], AGUA_Y, CM[1]); G.add(agua);

  // ---------------------------------------------------------------- "eram memórias: rostos, batalhas, cidades": as pinturas do próprio jogo, ondulando embaixo d'água
  const LEMBR = { rostos: ['primeiroGuardiao', 'damaSemOlhos', 'cataRei', 'kravenox', 'cataSacerdote', 'carrasco', 'soldadoMemoria', 'cap_cprisao_prisioneiro', 'guardiaoBrancoRio', 'cap_cespinhos_devoto', 'cataCavaleiro', 'fd_sineiro'].map(n => 'arte/cartas/' + n + '.webp'), lugares: ['bn_forte', 'bn_torre', 'bn_templo', 'bn_cata', 'bn_arena', 'bn_abismo'].map(n => 'arte/ui/' + n + '.webp') };
  const memorias = (() => {
    const T = TOUCH ? 512 : 1024, cv = document.createElement('canvas'); cv.width = cv.height = T; const x = cv.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, T, T); const tex = new THREE.CanvasTexture(cv); tex.generateMipmaps = false; tex.minFilter = THREE.LinearFilter;
    /* folha: 12 rostos (6 por linha, metade de cima) e 6 lugares (2 por linha, metade de baixo) */
    const vaga = i => i < 12 ? [(i % 6) / 6, Math.floor(i / 6) / 4, 1 / 6, 1 / 4] : [((i - 12) % 2) / 2, 0.5 + Math.floor((i - 12) / 2) / 6, 1 / 2, 1 / 6];
    let pedidas = false; const carrega = () => { if (pedidas) return; pedidas = true; [...LEMBR.rostos, ...LEMBR.lugares].forEach((src, i) => { const im = new Image(); im.crossOrigin = 'anonymous'; im.onload = () => { const [u, v, w, hh] = vaga(i), al = w / hh, ai = im.width / im.height, sw = ai > al ? im.height * al : im.width, sh = ai > al ? im.height : im.width / al; try { x.drawImage(im, (im.width - sw) / 2, ai > al ? 0 : (im.height - sh) * 0.18, sw, sh, u * T, v * T, w * T, hh * T);
        /* clareia cada pintura até ela aparecer na água (as escuras sumiam) */
        const D = x.getImageData(Math.ceil(u * T), Math.ceil(v * T), Math.floor(w * T), Math.floor(hh * T)), d = D.data, H = new Uint32Array(256), n = d.length / 4; for (let q = 0; q < d.length; q += 4) H[(d[q] * 3 + d[q + 1] * 5 + d[q + 2] * 2) / 10 | 0]++; let lo = 0, hi = 255, c = 0; while (c < n * 0.12) c += H[lo++]; c = 0; while (c < n * 0.03) c += H[hi--]; const k = 235 / Math.max(40, hi - lo); for (let q = 0; q < d.length; q += 4) for (let e = 0; e < 3; e++) d[q + e] = (d[q + e] - lo) * k; x.putImageData(D, Math.ceil(u * T), Math.ceil(v * T)); tex.needsUpdate = true; } catch (e) { } }; im.src = (window.GAME_BASE || '') + src; }); };
    const pos = [], uv = [], cx = [], ind = [], rd = Pintura3D.sorteio(77), L = []; const mete = (px, pz, i, ang, k) => { const [u, v, w, hh] = vaga(i), W = (i < 12 ? 5.0 : 11.5) * k, H = (i < 12 ? 14.5 : 8.6) * k,   /* esticadas para trás, como letra pintada no asfalto: da margem a figura aparece na proporção certa */ b = pos.length / 3, c = Math.cos(ang), s = Math.sin(ang), f = rd() * 6.28; L.push([px, pz, Math.max(W, H) / 2]); for (const [a, q] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const lx = a * W / 2, lz = q * H / 2; pos.push(px + lx * c + lz * s, AGUA_Y + 0.05, pz - lx * s + lz * c); uv.push(u + (a + 1) / 2 * w, 1 - (v + (q + 1) / 2 * hh)); cx.push(a, q, f, i < 12 ? 0 : 1); } ind.push(b, b + 2, b + 1, b, b + 3, b + 2); };
    /* em volta de cada margem, com o alto virado para fora: quem está na pedra vê a figura em pé */
    const GUARDA = [[0, 3, 7, 12, 14], [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], [5, 6, 10, 16, 12, 16, 9], [13, 14, 15, 12, 17, 13, 4], [3, 8, 17, 14, 0]]; ILHAS.forEach((I, k) => { const l = GUARDA[k], n = l.length; l.forEach((i, j) => { for (let q = 0; q < 6; q++) { const a = (j + 0.5 + (rd() - 0.5) * 0.3 + q * 0.17) / n * TAU + k, r = I.r + (i < 12 ? 8.6 : 6.4) + rd() * 1.6, px = I.x + Math.sin(a) * r, pz = I.z + Math.cos(a) * r; if (naPonte(px, pz, -4.6) || L.some(o => Math.hypot(o[0] - px, o[1] - pz) < (i < 12 ? 6.4 : 9)) || ILHAS.some(o => o !== I && Math.hypot(o.x - px, o.z - pz) < o.r + 7)) continue; mete(px, pz, i, a + PI, 0.95 + rd() * 0.3); break; } }); });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('aC', new THREE.Float32BufferAttribute(cx, 4)); g.setIndex(ind);
    const U = { tM: { value: tex }, tD: { value: DETAIL }, t: TEMPO, eu: { value: new THREE.Vector2() } }, m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false,
      vertexShader: 'attribute vec4 aC; varying vec2 vU; varying vec4 vC; varying vec2 vW; void main(){ vU = uv; vC = aC; vW = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: `uniform sampler2D tM, tD; uniform float t; uniform vec2 eu; varying vec2 vU; varying vec4 vC; varying vec2 vW;
        void main(){ float a = texture2D(tD, vW * .06 + vec2(t * .021, t * .013)).r - .5, b = texture2D(tD, vW * .05 - vec2(t * .017, -t * .019)).r - .5; vec2 w = vec2(a, b) * vec2(.05, .06) * (vC.w > .5 ? vec2(1.4, .5) : vec2(.55, .8)); vec3 c = texture2D(tM, vU + w).rgb; float l = dot(c, vec3(.3, .55, .15));
          vec2 q = vC.xy + vec2(a, b) * .35; float mk = smoothstep(1., .55, length(q * vec2(1., .97))), on = .5 + .5 * sin(t * .42 + vC.z), d = length(vW - eu);
          float g = smoothstep(.03, .62, l); vec3 cor = mix(vec3(.004, .035, .05), vec3(.36, .86, .95), g); cor = mix(cor, c * vec3(.75, 1., 1.1), .42); cor += vec3(.5, .9, 1.) * pow(max(0., 1. - abs(a - b) * 16.), 6.) * .10;
          gl_FragColor = vec4(cor, mk * (.45 + .5 * on) * smoothstep(40., 17., d));
          #include <encodings_fragment>
        }` })); m.frustumCulled = false; m.renderOrder = 1; G.add(m); return { carrega, U, L, m };
  })();

  // ---------------------------------------------------------------- a caverna: parede, teto, pontas, colunas, pirilampos e cachoeiras
  const cav = RioMem.peca('caverna', 0, [B.w, 40, B.h], B.w / 2 + 46, B.h / 2 + 40, 36); cav.position.set(CM[0], 0, CM[1]); cav.castShadow = false; G.add(cav);
  const rdC = Pintura3D.sorteio(909), livreAgua = (x, z, r) => ILHAS.every(I => Math.hypot(x - I.x, z - I.z) > I.r + r) && !naPonte(x, z, -r);
  { const o = new THREE.Object3D(), n = TOUCH ? 46 : 74; for (let v = 0; v < 2; v++) { const im = new THREE.InstancedMesh(RioMem.forma('ponta', v), Pintura3D.LITM, n); im.frustumCulled = false; im.castShadow = false; for (let k = 0; k < n; k++) { const x = B.x0 - 10 + rdC() * (B.w + 20), z = B.z0 - 10 + rdC() * (B.h + 20), L = 3 + rdC() * rdC() * 15, e = L * (0.75 + rdC() * 0.6); o.position.set(x, 32.5 + rdC() * 2, z); o.rotation.set(0, rdC() * 6, 0); o.scale.set(e, L, e); o.updateMatrix(); im.setMatrixAt(k, o.matrix); } G.add(im); } }
  { let f = 0; for (let k = 0; k < 400 && f < (TOUCH ? 9 : 13); k++) { const x = B.x0 + rdC() * B.w, z = B.z0 + rdC() * B.h; if (!livreAgua(x, z, 9)) continue; poeXZ('coluna', f % 3, x, AGUA_Y, z, rdC() * 6, 0.85 + rdC() * 0.5, [8, 44, 8], [], 34, f % 3); f++; } }
  /* pirilampos no teto: o "céu" da caverna */
  const pirilampos = (() => { const N = TOUCH ? 420 : 760, pos = new Float32Array(N * 3), cor = new Float32Array(N * 3), c = new THREE.Color(); for (let i = 0; i < N; i++) { const gx = rdC() * 6.28, gr = Math.sqrt(rdC()), g = Math.floor(rdC() * 14), bx = CM[0] + Math.sin(g * 2.4) * 95, bz = CM[1] + Math.cos(g * 1.7) * 75, e = rdC() < 0.6 ? 26 : 150; const x = e < 100 ? bx + Math.cos(gx) * gr * e : CM[0] + Math.cos(gx) * gr * (B.w / 2), z = e < 100 ? bz + Math.sin(gx) * gr * e : CM[1] + Math.sin(gx) * gr * (B.h / 2); pos.set([x, 29.5 + rdC() * 3 - Math.pow(Math.hypot(x - CM[0], z - CM[1]) / 190, 2) * 6, z], i * 3); c.setHSL(0.5 + rdC() * 0.06, 0.9, 0.55 + rdC() * 0.25); cor.set([c.r, c.g, c.b], i * 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(cor, 3)); const p = new THREE.Points(g, new THREE.PointsMaterial({ map: GLOW, size: 0.95, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, toneMapped: false })); p.frustumCulled = false; G.add(p); return p; })();
  /* cachoeiras: o que ainda cai da Cidade Submersa */
  (function cascatas() {
    const pos = [], uv = [], ind = [], L = []; for (let k = 0; k < 600 && L.length < 6; k++) { const x = B.x0 + 10 + rdC() * (B.w - 20), z = B.z0 + 10 + rdC() * (B.h - 20); if (!livreAgua(x, z, 10) || L.some(q => Math.hypot(q[0] - x, q[1] - z) < 60)) continue; L.push([x, z, 2.4 + rdC() * 2.6]); }
    for (const [x, z, w] of L) { for (let f = 0; f < 2; f++) { const a = f * 1.3 + x, n = 8; for (let j = 0; j <= n; j++) { const y = AGUA_Y + 34 * (1 - j / n), b = pos.length / 3, q = w * (0.55 + 0.6 * j / n) * (f ? 0.8 : 1); for (const s of [-1, 1]) { pos.push(x + Math.cos(a) * s * q, y, z + Math.sin(a) * s * q); uv.push((s + 1) / 2 + f * 3 + x, j / n); } if (j) ind.push(b - 2, b - 1, b, b - 1, b + 1, b); } } brilho(x, 0.6, z, 0x9aeaff, w * 4.6, 0.32); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ind); const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { tD: { value: DETAIL }, t: TEMPO }, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: 'uniform sampler2D tD; uniform float t; varying vec2 vU; void main(){ float x = fract(vU.x), a = texture2D(tD, vec2(vU.x * .55, vU.y * .5 - t * .42)).r, b = texture2D(tD, vec2(vU.x * 1.3 + .4, vU.y * .9 - t * .68)).r, n = smoothstep(.42, .95, a * .6 + b * .55), e = smoothstep(0., .3, x) * smoothstep(1., .7, x); vec3 c = mix(vec3(.05, .3, .42), vec3(.75, .97, 1.), n) * n * e * (.25 + .6 * vU.y); gl_FragColor = vec4(c * .8, 1.); }' })); m.frustumCulled = false; m.renderOrder = 2; G.add(m);
  })();
  /* flores de luz na água, perto das margens */
  const flores = (() => { const L = [], n = TOUCH ? 34 : 60; for (let k = 0; k < 900 && L.length < n; k++) { const I = ILHAS[k % 5], a = rdC() * TAU, r = I.r + 2.2 + rdC() * rdC() * 13, x = I.x + Math.sin(a) * r, z = I.z + Math.cos(a) * r; if (!livreAgua(x, z, 1.7) || memorias.L.some(q => Math.hypot(q[0] - x, q[1] - z) < q[2] * 0.8) || L.some(q => Math.hypot(q.x - x, q.z - z) < 1.8)) continue; L.push({ x, z, k: 0.6 + rdC() * 0.75, r: rdC() * 6, f: rdC() * 6 }); } const im = new THREE.InstancedMesh(RioMem.forma('lotus'), Pintura3D.LITM, L.length); im.frustumCulled = false; im.castShadow = false; G.add(im); return { im, L }; })();

  // ---------------------------------------------------------------- as margens, cada uma com um tipo de memória
  ILHAS.forEach((I, k) => poeXZ('margem', k, I.x, Y, I.z, 0, 1, [I.r * 2, 4, I.r * 2], [], I.r, k));
  PONTES.forEach((p, i) => { const dx = p.B.x - p.A.x, dz = p.B.z - p.A.z, L = Math.hypot(dx, dz), ux = dx / L, uz = dz / L, c = L - p.A.r - p.B.r + 1.4, m = p.A.r - 0.7 + c / 2, v = i < 2 ? 0 : 1; const b = RioMem.peca('passagem', i, [5, 4, c], c, v); b.position.set(p.A.x + ux * m, Y, p.A.z + uz * m); b.rotation.y = Math.atan2(-ux, -uz); G.add(b); });
  const M0 = ILHAS[0], PT = ILHAS[4];
  {
    const [MG, RN, RS, GA] = ILHAS, cristal = (I, a, r, k, s) => { poe(I, 'cacho', s, a, r, a, k, [4, 4, 4], [[0, 0, 0.55]]); brilho(I.x + Math.sin(a) * r, Y + 0.8 * k, I.z + Math.cos(a) * r, 0x8ae8ff, 2.6 * k, 0.3); };
    /* Margem: acampamento de quem pesca memórias */
    for (const [dx, dz, ry] of [[-7, -6, 0.4], [7, -6, -0.4], [-8, 6, 2.6]]) { const b = Casas3D.peca('tendaM', o => Casas3D.tenda(o, 0x4a7488, 21), {}, [7, 4, 7]); b.position.set(M0.x + dx, Y, M0.z + dz); b.rotation.y = ry; G.add(b); addOb(M0.x + dx, M0.z + dz, 2.4); }
    const fog = Casas3D.peca('fogueira', o => Casas3D.fogueira(o)); fog.position.set(M0.x + 6, Y + 0.02, M0.z + 2); G.add(fog); addOb(M0.x + 6, M0.z + 2, 1.1); fogos.push([M0.x + 6, Y + 0.18, M0.z + 2, 0xff8a28, 1.4, 1.5]);   // fogueira fora do centro: antes quem chegava caía em cima dela e ficava preso
    for (let k = 0; k < 6; k++) { const a = k / 6 * TAU + 0.35, x = M0.x + Math.sin(a) * 12.6, z = M0.z + Math.cos(a) * 12.6, ry = a * 1.3; poeXZ('poste', 0, x, Y, z, ry, 1, [1, 3, 1], [[0, 0, 0.35]]); lanternas.push(brilho(x + Math.cos(ry) * 0.42, Y + 2.22, z - Math.sin(ry) * 0.42, 0x8ae8ff, 2.0, 0.75)); }
    poe(MG, 'potes', 0, 2.62, 11.6, 2.62 + PI, 1, [4, 3, 1], [[-1.1, 0, 0.8], [0, 0, 0.8], [1.1, 0, 0.8]]); poe(MG, 'rede', 0, 0.02, 13.2, PI, 1, [4, 3, 1], [[-1.9, 0, 0.35], [1.9, 0, 0.35], [0, 0, 0.6]]); poe(MG, 'rede', 0, -0.62, 13, PI - 0.62, 1, [4, 3, 1], [[-1.9, 0, 0.35], [1.9, 0, 0.35], [0, 0, 0.6]]);
    for (const [a, r, ry] of [[-0.25, 19.2, 1.2], [3.2, 18.8, 0.3]]) poeXZ('barco', 0, MG.x + Math.sin(a) * r, AGUA_Y + 0.06, MG.z + Math.cos(a) * r, ry, 1.1, [3, 3, 5]);
    /* norte: os rostos que o rio lembra */
    [[0, PI * 0.96, 10.5, 1.15], [1, -2.32, 9.5, 1.0], [2, 2.32, 9.5, 1.0], [3, 0.12, 7.5, 0.62]].forEach(([v, a, d, k]) => { const r = RN.r + d * 0.62; poeXZ('rosto', v, RN.x + Math.sin(a) * r, AGUA_Y - 0.6, RN.z + Math.cos(a) * r, a + PI, k, [9, 11, 9]); }); cristal(RN, 1.2, 18, 1.5, 1); cristal(RN, -1.0, 18.4, 1.2, 2); poe(RN, 'galeria', 2, 0, 0, 0.5, 1, [3, 6, 3], [[0, 0, 1.5]]); cristal(RN, 0.62, 17.8, 1.8, 3);
    /* sul: batalhas */
    poe(RS, 'batalha', 0, 0, 0, 0.4, 1, [4, 12, 4], [[0, 0, 1.7]]); poe(RS, 'batalha', 1, 0.5, 15.2, 0.5 + PI, 1.1, [4, 6, 4], [[0, 0, 1.6], [-1.6, 0.4, 0.9], [1.5, 0.4, 0.9]]); poe(RS, 'batalha', 3, -0.35, 14.6, 2.2, 1.1, [4, 5, 7], [[0, 0, 1.5], [0, 2, 1.1], [0, -2, 1.1]]); poe(RS, 'batalha', 1, 3.5, 15.4, 3.5 + PI, 1, [4, 6, 4], [[0, 0, 1.5], [-1.6, 0.4, 0.8], [1.5, 0.4, 0.8]]); poeXZ('batalha', 2, RS.x + 5, AGUA_Y - 0.1, RS.z + RS.r + 5.5, 1.85, 1.35, [6, 8, 11]); poeXZ('batalha', 2, RS.x - 20, AGUA_Y - 0.5, RS.z - 15, -0.7, 1.2, [6, 8, 11]); cristal(RS, 2.55, 16, 1.3, 4);
    /* galerias: as cidades afogadas */
    for (const [v, a, r] of [[0, PI, 15.5], [0, 0, 15.5], [1, 0.78, 16.5], [1, -2.42, 16.5]]) poe(GA, 'galeria', v, a, r, a + PI, 1, [13, 9, 2], v ? [[-3.4, 0, 0.8], [0, 0, 0.8], [3.4, 0, 1.2]] : [[-5.1, 0, 0.8], [-1.7, 0, 0.8], [1.7, 0, 0.8], [5.1, 0, 0.8]]); for (const [a, r] of [[2.42, 17.4], [-0.72, 17.2]]) poe(GA, 'galeria', 3, a, r, a + PI, 1.05, [5, 5, 2], [[-1.4, 0, 0.9], [0, 0, 0.9], [1.4, 0, 0.9]]); poe(GA, 'galeria', 2, 0, 0, -PI / 2, 1.1, [3, 6, 3], [[0, 0, 1.5]]); for (const [a, r, v] of [[PI, 27, 0], [0, 27.5, 1], [0.5, 31, 0], [-2.6, 31, 1]]) poeXZ('galeria', v, GA.x + Math.sin(a) * r, AGUA_Y - 1.6, GA.z + Math.cos(a) * r, a + PI + 0.12, 1, [13, 9, 2]); cristal(GA, 1.95, 19, 1.6, 5); cristal(GA, -1.25, 19, 1.3, 1);
  }

  // ---------------------------------------------------------------- a Porta dos Três Espinhos (livro): enorme, sem fechadura, uma marca no centro
  const PX = PT.x + PT.r - 3; { poeXZ('porta', 0, PX + 0.4, Y, PT.z, -PI / 2, 1, [42, 32, 10]); for (let z = -10; z <= 10; z += 1.7) addOb(PX + (Math.abs(z) > 6 ? -1.4 : 0.1), PT.z + z, 1.3);
    for (const s of [-1, 1]) fogos.push([PX - 0.8, Y + 8.3, PT.z + s * 5.9, 0x7ae8ff, 1.5, 1.9]); for (const [a, r, v] of [[-2.25, 14.5, 0], [-0.9, 14.5, 1]]) poe(PT, 'cacho', v + 6, a, r, 0, 2.0, [4, 4, 4], [[0, 0, 0.55]]);
    const l = new LuzP(0xe8f8ff, 1.5, 36); l.position.set(PX - 5, 8, PT.z); G.add(l); }
  const marcaLuz = brilho(PX - 0.6, Y + 6.1, PT.z, 0xfff0c0, 9, 0.4), ceuLuz = brilho(PX - 0.2, Y + 6, PT.z, 0xffffff, 15, 0.3);
  const PORTA_PT = { x: PX - 3, z: PT.z };

  // luzes da caverna
  { const l = new LuzP(0xffb070, 1.3, 26); l.position.set(M0.x + 3, 4, M0.z + 1); G.add(l); for (const I of ILHAS.slice(1, 4)) { const q = new LuzP(0x6ad8ff, 0.9, 34); q.position.set(I.x, 7, I.z); G.add(q); } }

  /* a queda (em O Fundo) e a luz que devolve são peças de luz do golpes.js, acesas na primeira visita */
  let acesas = false; const acende = () => { if (acesas || typeof Golpes === 'undefined') return; acesas = true;
    Golpes.luz('portal', { x: MGATE_C.x, y: 0.46, z: MGATE_C.z, w: 5.2, h: 5.2, cor: 0x5ad8ff, p: [0, 1, 1], modo: 3, life: 1e9, upd: (k, d2, f) => { f.m.visible = inCidade(P.x, P.z) && Math.hypot(P.x - MGATE_C.x, P.z - MGATE_C.z) < 60; f.u.uK.value = 0.4; } });
    Golpes.luz('coluna', { x: MGATE.x, y: Y, z: MGATE.z, w: 5, h: 26, cor: 0x9af0ff, life: 1e9, upd: (k, d2, f) => { f.m.visible = dentro && Math.hypot(P.x - MGATE.x, P.z - MGATE.z) < 90; f.u.uK.value = 0.3; } });
    for (const [x, y, z, cor, w, hh] of fogos.splice(0)) Golpes.luz('fogo', { x, y, z, w, h: hh, cor, life: 1e9, p: [0, 1, 1], frente: 0.1, upd: (k, d2, f) => { f.m.visible = dentro && Math.hypot(P.x - x, P.z - z) < 60; f.u.uK.value = 0.4; } }); };
  brilho(MGATE.x, 1, MGATE.z, 0x9af0ff, 4, 0.7);

  // ---------------------------------------------------------------- mapas
  const map = { x0: B.x0, z0: B.z0, w: B.w, h: B.h, places: ILHAS.map(I => [I, I.n]).concat([[{ x: MGATE.x, z: MGATE.z + 4 }, '⬆ Cidade']]), cities: [{ c: ILHAS[0], z: 'margem', n: 'Margem das Memórias', R: 16 }] };
  function paint(W, H) {
    const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), img = x.createImageData(W, H);
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      const wx = B.x0 + (i + 0.5) / W * B.w, wz = B.z0 + (j + 0.5) / H * B.h, o = (j * W + i) * 4, il = ilhaDe(wx, wz), pt = naPonte(wx, wz);
      let r = 6, g = 26, b = 36; if (il >= 0) { r = 96; g = 112; b = 120; } else if (pt) { r = 80; g = 92; b = 100; } else if ((i * 7 + j * 13) % 61 === 0) { r = 160; g = 230; b = 255; }
      img.data[o] = r; img.data[o + 1] = g; img.data[o + 2] = b; img.data[o + 3] = 255;
    }
    x.putImageData(img, 0, 0); return c;
  }
  let painted = false;
  map.pintar = () => ensureMaps();
  function ensureMaps() { if (painted) return; painted = true; map.mm = paint(180, 144); map.base = paint(B.w, B.h); }

  // ---------------------------------------------------------------- atravessar
  function blackout() { const f = document.getElementById('tfade'); if (!f) return; f.style.transition = 'none'; f.style.opacity = 1; void f.offsetWidth; f.style.transition = 'opacity 1.2s'; requestAnimationFrame(() => requestAnimationFrame(() => { f.style.opacity = 0; })); }
  function go(to) {
    const t = to === 'memorias' ? { x: MGATE.x + 4.5, z: MGATE.z, face: Math.PI / 2 } : { x: MGATE_C.x - 6, z: MGATE_C.z, face: -Math.PI / 2 };
    P.x = t.x; P.z = t.z; P.y = groundY(P.x, P.z); P.vy = 0; P.face = t.face; camS.x = P.x; camS.z = P.z; camS.y = P.y; camS.yaw = P.face + Math.PI; camS.dist = Math.min(camS.dist, 12); camS.cur = 6;
    if (typeof AUTO !== 'undefined') { AUTO.cx = P.x; AUTO.cz = P.z; AUTO.chk = 0; AUTO.tgT = 0; }
    blackout(); Audio8.sfx('warp');
    if (to === 'memorias') { if (!P.memSeen) { P.memSeen = 1; log('💧 Você saltou — e dessa vez não havia abismo, mas água. <i>"A água brilhava. Sob a superfície havia milhares de pequenas luzes ... eram memórias: rostos, batalhas, cidades, milhares de anos de história guardados ali."</i> <b>Este é o Rio das Memórias.</b>', 'gold'); } else log('💧 Você voltou ao <b>Rio das Memórias</b>.', 'sys'); }
    else log('A luz te puxa para cima: você voltou para <b>O Fundo</b>, na Cidade Submersa.', 'sys');
  }
  let dentro = false, armada = true, cool = 0;
  const inMemX = (x, z) => inMem(x, z);
  const of = new THREE.Object3D();
  function update(dt) {
    cool -= dt;
    const v = inMemX(P.x, P.z); if (v !== dentro) { dentro = v; G.visible = v; if (v) ensureMaps(); }
    if (v || inCidade(P.x, P.z)) acende();
    const dQ = Math.hypot(P.x - MGATE_C.x, P.z - MGATE_C.z), dS = Math.hypot(P.x - MGATE.x, P.z - MGATE.z);
    if (!armada && (v ? dS : dQ) > 6) armada = true;
    if (!P.dead && cool <= 0 && armada) {
      if (!v && inCidade(P.x, P.z) && dQ < 2.4) { if (P.lv < 84) { if (typeof autoStop === 'function') autoStop(''); log('💧 A água te devolve para O Fundo. <b>O Rio das Memórias é para o nível 86</b> (a partir do 84).', 'bad'); P.x -= 3; cool = 1.5; } else { if (!portalTravado()) { cool = 1.5; armada = false; go('memorias'); return; } } }
      if (v && dS < 2.6) { if (!portalTravado()) { cool = 1.5; armada = false; go('cidade'); return; } }
    }
    if (!v) return;
    TEMPO.value = time; memorias.carrega(); memorias.U.eu.value.set(P.x, P.z);
    flores.L.forEach((q, i) => { of.position.set(q.x + Math.sin(time * 0.3 + q.f) * 0.18, AGUA_Y + 0.05 + Math.sin(time * 0.9 + q.f) * 0.035, q.z); of.rotation.set(Math.sin(time * 0.8 + q.f) * 0.05, q.r + Math.sin(time * 0.2 + q.f) * 0.3, 0); of.scale.setScalar(q.k); of.updateMatrix(); flores.im.setMatrixAt(i, of.matrix); }); flores.im.instanceMatrix.needsUpdate = true;
    pirilampos.material.opacity = 0.8 + Math.sin(time * 0.7) * 0.2; for (const l of lanternas) l.material.opacity = 0.6 + Math.sin(time * 4 + l.position.x) * 0.2;
    marcaLuz.material.opacity = 0.3 + Math.sin(time * 1.6) * 0.16; ceuLuz.material.opacity = 0.22 + Math.sin(time * 0.9) * 0.08;
  }
  // a porta: fechada; só os três irmãos abrem (livro). Falar perto dela mostra a passagem do livro.
  function nearest() {
    if (!dentro || Math.hypot(P.x - PORTA_PT.x, P.z - PORTA_PT.z) > 4) return null;
    return { label: '🚪 Tocar na Porta dos Três Espinhos', fn: () => dialog('🚪 A Porta dos Três Espinhos', '<i>"Não tinha fechadura, apenas uma marca no centro: três espinhos."</i><br>Você pousa a mão na marca. Ela brilha, mas a porta não abre.<br><br><i>"Falta alguém."</i> Só os três irmãos juntos abrem esta porta. Pela fresta, uma luz branca, e o silêncio de mil olhos olhando para você.', [{ label: 'Afastar a mão' }]) };
  }
  return { update, nearest, map, G, memorias, get dentro() { return dentro; } };
})();
