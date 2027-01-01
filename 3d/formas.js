// =====================================================================
//  🐉 As formas dos heróis em 3D (24/12). Pedido do Rone: o Kravenox do Quadros do Cisma "ficou absurdo" e tem que evoluir
//  assim aqui, de corpo inteiro, até o nível 300; depois os outros cinco heróis no mesmo molde.
//   - arte/formas/<heroi>/: corpo.glb (corpo, esqueleto e animações: um só para as dez formas), NN_cor / NN_brilho (pintura e
//     o que acende), NN_asas.glb (asas e lâminas da forma). Quem prepara é o scripts/formas_heroi.py, a partir do kit que o
//     outro Claude deixa em kravenox-jogar/kit-kravenox.
//   - Formas.ator(cls, fase, eu) devolve um boneco com a mesma interface do SpriteKit.actor (root, h, update(dt, st)), então
//     o resto do jogo não precisa saber que ele é 3D. O seu herói é o modelo de verdade, e os outros jogadores que estão perto
//     também (outro()); os de longe usam fotos do modelo em 8 direções (uma folha por forma), para a cidade cheia não pesar.
//   - Formas.cena(cls, para) é a cena da evolução. Quem decide a fase (missões e poderes) é o degraus.js.
// =====================================================================
'use strict';
const Formas = (() => {
  const URL0 = (window.GAME_BASE || '') + 'arte/formas/', PI = Math.PI, V = (x, y, z) => new THREE.Vector3(x, y, z), lerp1 = (a, b, k) => a + (b - a) * Math.min(1, Math.max(0, k)), liso = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  /* fase 0 = antes da primeira missão (a forma 1, menor e com os olhos quase apagados). luz: rachaduras; asa: ponta das lâminas; tam: altura */
  /* 31/12 (o Rone: "o tamanho do kravenox do lud tá bem maior que os outros players"): antes o tam ia de 0,84 a 1,40 e o Kravenox do nível 281
     tinha 2,4 m ao lado de gente de 1,5 m. Agora cada forma cresce só um pouco: os irmãos (largos e de cabeça grande, parecem maiores) vão de 1,55 a 1,75 m, a Seraphyne e a Mãe de 1,6 a 1,8 m, e as
     meninas de 1,4 a 1,7 m. Vale igual para como a pessoa se vê e para como os outros a veem. */
  const F = (luz, asa, tam, br) => ({ luz, asa, tam, br });
  const FORMAS = {
    kravenox: [F(0x5a1a12, 0x5a1a12, 0.88, 0.28), F(0xff3018, 0xff3018, 0.895, 1), F(0xff3c1e, 0xff3c1e, 0.91, 1), F(0xff541c, 0xff5a18, 0.92, 1), F(0xff3c22, 0xff6a1c, 0.93, 1), F(0xff2c4a, 0xff3c58, 0.94, 1), F(0xfa3296, 0xff38a8, 0.95, 1), F(0xbe46ff, 0xb048ff, 0.96, 1), F(0x786eff, 0x6a7cff, 0.965, 1), F(0xff7022, 0xff8a20, 0.97, 1), F(0xffb03c, 0xffb030, 0.98, 1)],
    /* Thornox: o mesmo corpo do irmão, em azul, com luz lisa e dourada (aprovado pelo Rone em 23/12: "com luz é melhor, pode fazer tudo") */
    thornox: [F(0x2a4a8a, 0x2a4a8a, 0.86, 0.30), F(0x5c8cf0, 0xffb040, 0.875, 1), F(0xd89a40, 0xffb040, 0.89, 1), F(0xffa428, 0xffb040, 0.9, 1), F(0xffac30, 0xffbc48, 0.91, 1), F(0xffb434, 0xffc450, 0.92, 1), F(0xffbc3c, 0xffcc58, 0.93, 1), F(0xffc246, 0xffd264, 0.94, 1), F(0xffca50, 0xffd870, 0.95, 1), F(0xffd25c, 0xffe080, 0.96, 1), F(0xffe48c, 0xfff0b8, 0.97, 1)],
    /* Lyra (folha aprovada pelo Rone em 24/12: "está linda e fantástica"). É uma criança (livro I, cap. 10): vestido longo e nada justo em qualquer forma, traje ou efeito, e cresce pouco */
    lyra: [F(0x4a6a94, 0x4a6a94, 0.84, 0.35), F(0x9cc8f0, 0x5aaeff, 0.86, 1), F(0x86c4ff, 0x4aa8ff, 0.87, 1), F(0x74bcff, 0x3ea2ff, 0.88, 1), F(0x68b6ff, 0x38a0ff, 0.89, 1), F(0x5cb2ff, 0x34a0ff, 0.9, 1), F(0x56b0ff, 0x30a0ff, 0.91, 1), F(0x5cb8ff, 0x3aa8ff, 0.925, 1), F(0x68c0ff, 0x48b2ff, 0.94, 1), F(0x7ccaff, 0x5cc0ff, 0.955, 1), F(0x9cdcff, 0x8fdcff, 0.97, 1)],
    /* Seraphyne (aprovada pelo Rone em 24/12): a marca vermelha da testa vira violeta e fica branca na última; o eclipse cresce atrás dela */
    seraphyne: [F(0x3a2266, 0x3a2266, 0.9, 0.30), F(0x8f55f2, 0x9a5cff, 0.92, 1), F(0x8a50f0, 0x9658ff, 0.93, 1), F(0x8448f0, 0x9050ff, 0.94, 1), F(0x7c40f0, 0x8a4aff, 0.95, 1), F(0x7a3cf2, 0x8a48ff, 0.96, 1), F(0x7a38f2, 0x9050ff, 0.97, 1), F(0x8444f4, 0x9a5cff, 0.985, 1), F(0x9050f6, 0xa66cff, 1, 1), F(0x9a5cf8, 0xb47cff, 1.015, 1), F(0xb88cff, 0xdcb8ff, 1.03, 1)],
    /* Erya é uma criança de uns oito anos (livro II, cap. 1): vestido longo e largo, nada justo, em qualquer forma, traje ou efeito; cresce pouco. O livro dela abre e as portas aparecem */
    erya: [F(0x1a5a3c, 0x1a5a3c, 0.86, 0.35), F(0x30c47c, 0x62e8a4, 0.88, 1), F(0x30ca80, 0x68eca8, 0.9, 1), F(0x32d084, 0x6cf0ac, 0.91, 1), F(0x36d488, 0x72f2b0, 0.92, 1), F(0x38d88a, 0x78f4b4, 0.93, 1), F(0x3cdc8e, 0x80f8ba, 0.945, 1), F(0x44e096, 0x88fcc0, 0.96, 1), F(0x50e6a0, 0x8dffc6, 0.975, 1), F(0x66ecb0, 0xa8ffd4, 0.99, 1), F(0x8cf4c8, 0xc8ffe4, 1, 1)],
    /* Mãe: tudo o que a prendia (correntes, cristal, tronco) passa a lutar com ela */
    mae: [F(0x6a4034, 0x6a4034, 0.9, 0.35), F(0xff8a62, 0xffb090, 0.92, 1), F(0xff8c66, 0xffb494, 0.93, 1), F(0xff906c, 0xffba9c, 0.94, 1), F(0xff9472, 0xffc0a4, 0.95, 1), F(0xff9878, 0xffc6ac, 0.96, 1), F(0xff9c7e, 0xffccb4, 0.97, 1), F(0xffa286, 0xffd2bc, 0.98, 1), F(0xffaa90, 0xffd8c6, 0.995, 1), F(0xffb49c, 0xffe0d0, 1.01, 1), F(0xffc6b2, 0xffeade, 1.025, 1)],
  };
  /* jeito de cada um. pecas: forma em que começam as peças além do corpo; sat, ganho, tom: pele; borda: luz de contorno; ac e ad: quanto as peças acendem (brilho da textura e a própria cor) */
  const JEITO = {
    kravenox: { pecas: 3, sat: .42, ganho: 1.22, tom: [1.0, 1.04, 1.26], borda: .6, ac: 1.45, ad: 1 },
    lyra: { cai: 'joelhos', pecas: 1, sat: 1.04, ganho: .90, tom: [1, 1, 1.02], borda: .20, ac: 1.12, ad: 0, rosto: 1.04 },
    seraphyne: { pecas: 0, sat: 1.04, ganho: 1.0, tom: [1, 1, 1.02], borda: .26, ac: 1.12, ad: 0, rosto: 1.18 },
    erya: { cai: 'joelhos', pecas: 0, sat: 1.04, ganho: 1.12, tom: [1, 1, 1], borda: .24, ac: 1.12, ad: 0, rosto: .91 },
    mae: { pecas: 0, sat: 1.04, ganho: .92, tom: [1, 1, 1], borda: .18, ac: 1.10, ad: 0, rosto: 1.18 },
    thornox: { pecas: 1, sat: 1.08, ganho: 1.12, tom: [1, 1, 1], borda: .34, ac: 1.12, ad: 0 },
  };
  const tem = cls => !!FORMAS[cls], info = (cls, f) => FORMAS[cls][Math.max(0, Math.min(10, f | 0))], n2 = f => String(Math.max(1, f)).padStart(2, '0');

  // ---------------- carregar (cada coisa uma vez; o que não está em uso sai da memória)
  const corpos = {}, pecas = new Map();
  const gltf = url => new Promise((ok, no) => new THREE.GLTFLoader().load(url, ok, undefined, no));
  function corpo(cls) { return corpos[cls] || (corpos[cls] = gltf(`${URL0}${cls}/corpo.glb`).then(g => { let m = null; g.scene.traverse(o => { if (o.isSkinnedMesh) m = o; }); return { cena: g.scene, malha: m, clipes: typeof Andar !== 'undefined' ? Andar.troca(cls, g.scene, g.animations) : g.animations }; }).catch(e => { delete corpos[cls]; throw e; })); }
  /* a cópia da imagem é solta assim que chega na placa de vídeo. Se o telefone tomar a placa (ligação), poeImagem() baixa de novo e põe na MESMA textura (volta.js) */
  const vivas = new Set();
  function poeImagem(t, url, max, w, h) { return new Promise((ok, no) => { const im = new Image(); im.crossOrigin = 'anonymous'; im.onload = () => { if (t.fora) return ok(t); const k = Math.min(1, max / im.width), c = document.createElement('canvas'); c.width = w || im.width * k; c.height = h || im.height * k; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, c.width, c.height); if (t.refaz) { t.calma = true; t.dispose(); t.calma = false; }   /* o lugar na placa já nasceu com o tamanho da imagem vazia (1 × 1): larga e pede outro */ t.image = c; t.needsUpdate = true; t.onUpdate = () => { t.onUpdate = null; c.width = c.height = 1; }; t.refaz = () => poeImagem(t, url, max, w, h); if (!vivas.has(t)) { vivas.add(t); t.addEventListener('dispose', () => { if (t.calma) return; t.fora = true; vivas.delete(t); }); } ok(t); }; im.onerror = no; im.src = url; }); }
  function textura(url, max) { const t = new THREE.Texture(); t.flipY = false; t.encoding = THREE.sRGBEncoding; t.anisotropy = 4; return poeImagem(t, url, max); }
  if (window.Volta) Volta.refaz.push(refaz); else addEventListener('load', () => { if (window.Volta) Volta.refaz.push(refaz); });
  function refaz() { for (const [k, f] of folhas) if (f.rt) { f.rt.dispose(); folhas.delete(k); } return Promise.all([...vivas].map(t => t.refaz().catch(() => { }))); }
  /* tudo de uma forma: { cor, brilho, asas (malhas) }. usos conta quem está usando */
  function peca(cls, f, grande) {
    const k = cls + n2(f) + (grande ? 'G' : 'P'); let p = pecas.get(k); if (p) { p.usos++; return p; }
    const u = `${URL0}${cls}/${n2(f)}_`, mx = grande && !TOUCH ? 1024 : 512; p = { k, usos: 1, x: null }; pecas.set(k, p);
    p.pronto = Promise.all([textura(u + 'cor.webp', mx), textura(u + 'brilho.webp', mx), f >= JEITO[cls].pecas ? gltf(u + 'asas.glb') : null]).then(([cor, brilho, g]) => { const asas = []; if (g) g.scene.traverse(o => { if (o.isSkinnedMesh) asas.push(o); }); if (asas.length > 1) asas.splice(0, asas.length, junta(asas)); return p.x = { cor, brilho, asas }; }).catch(e => { pecas.delete(k); throw e; });
    return p;
  }
  /* asas, adornos e cajado viram uma malha só (mesmo material, mesmo esqueleto) */
  function junta(l) {
    const g = new THREE.BufferGeometry(), A = ['position', 'normal', 'uv', 'skinIndex', 'skinWeight'], ix = []; let n = 0;
    for (const k of A) { const a0 = l[0].geometry.attributes[k], tot = l.reduce((t, m) => t + m.geometry.attributes[k].count, 0), arr = new a0.array.constructor(tot * a0.itemSize); let o = 0; for (const m of l) { const a = m.geometry.attributes[k]; for (let i = 0; i < a.count; i++) for (let c = 0; c < a.itemSize; c++) arr[o++] = a.isInterleavedBufferAttribute ? a.data.array[i * a.data.stride + a.offset + c] : a.array[i * a.itemSize + c]; } g.setAttribute(k, new THREE.BufferAttribute(arr, a0.itemSize, a0.normalized)); }
    for (const m of l) { for (const i of m.geometry.index.array) ix.push(i + n); n += m.geometry.attributes.position.count; m.geometry.dispose(); } g.setIndex(ix); l[0].geometry = g; return l[0];
  }
  function solta(p) { if (!p || --p.usos > 0) return; pecas.delete(p.k); p.pronto.then(x => { x.cor.dispose(); x.brilho.dispose(); for (const a of x.asas) { a.geometry.dispose(); for (const q of ['map', 'emissiveMap']) if (a.material[q]) a.material[q].dispose(); a.material.dispose(); } }).catch(() => { }); }

  // ---------------- 31/12: skins de matéria (loja.js, fx.mat): o corpo vira céu, lava, gelo... O desenho nasce do lugar na pele, sem textura nova
  /* uMat = [qual, tempo, força, tamanho]; uMa e uMb = as duas cores. Sem skin dessas, qual = 0 e nada é calculado */
  const novaMat = () => ({ uMat: { value: new THREE.Vector4(0, 0, 1, 1) }, uMa: { value: new THREE.Color(1, 1, 1) }, uMb: { value: new THREE.Color(0, 0, 0) } }), MATERIA = `uniform vec4 uMat; uniform vec3 uMa, uMb; float fRo = 0.; /* fRo = quanto é rosto */
    float h31(vec3 p){ p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
    float n3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(mix(h31(i), h31(i + vec3(1,0,0)), f.x), mix(h31(i + vec3(0,1,0)), h31(i + vec3(1,1,0)), f.x), f.y), mix(mix(h31(i + vec3(0,0,1)), h31(i + vec3(1,0,1)), f.x), mix(h31(i + vec3(0,1,1)), h31(i + vec3(1,1,1)), f.x), f.y), f.z); }
    /* células: x = distância à beira, y = sorte da célula */
    vec2 cela(vec3 p){ vec3 i = floor(p), f = fract(p); float a = 9., b = 9., s = 0.; for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) for (int z = -1; z <= 1; z++) { vec3 o = vec3(float(x), float(y), float(z)), k = i + o; float h = h31(k); vec3 r = o + vec3(h, fract(h * 57.31), fract(h * 113.7)) - f; float d = dot(r, r); if (d < a) { b = a; a = d; s = h; } else if (d < b) b = d; } return vec2(sqrt(b) - sqrt(a), fract(s * 91.7)); }
    /* 01/01: tinta (q = 20), para as skins de cor. Antes a skin GIRAVA a cor do herói, e cada um caía numa cor: a "Jade" deixava o Thornox vermelho e a Erya roxa. Agora a cor
       do nome (a) pinta o corpo pelo claro e escuro dele, a segunda (b) pinta o dourado e o que brilha, e a pele de gente fica natural (pelo tom; no rosto, também o branco do olho) */
    vec3 tinta(vec3 c, vec3 p, vec3 n, float fr, inout vec3 e){
      vec3 e0 = e / .35, d = max(c - e0 * .55, vec3(0.)); float l = dot(d, vec3(.299, .587, .114)), r = max(d.r, .02), t = clamp(pow(l, .45) * 1.02 + .06, 0., 1.), g = d.g / r, z = d.b / r;
      vec3 k = t < .5 ? mix(uMa * .05, uMa * .80, t * 2.) : mix(uMa * .80, mix(uMa, vec3(1.), .40), t * 2. - 1.);
      /* sem isto a cor fica chapada, de plástico: mancha de pele, sombra embaixo e, nos dois irmãos, a barriga e as costas em outro tom */
      float ru = n3(p * 4.5) * .55 + n3(p * 11.) * .30 + n3(p * 24.) * .15; k *= .58 + .50 * smoothstep(-.75, .70, n.y);
      #ifdef GENTE
      k *= .86 + .28 * ru;
      #else
      k *= .52 + .96 * ru * ru + .22 * ru; k = mix(k, k * .42 + uMb * .05, smoothstep(.50, .66, n3(p * 3.1 + 9.)) * .55);
      #ifdef CORPO
      float ba = smoothstep(.10, .25, p.z) * smoothstep(.36, .20, abs(p.x)) * smoothstep(.34, .50, p.y) * smoothstep(1.06, .90, p.y), co = smoothstep(.0, -.22, p.z) * smoothstep(.55, .95, p.y); k = mix(k, mix(uMa, uMb, .42) * (.16 + .62 * t) * (.70 + .6 * ru), ba * .70); k *= 1. - .48 * co;
      #endif
      #endif
      k = mix(k, uMb * (.20 + .95 * t), smoothstep(.40, .52, g) * smoothstep(.42, .22, z) * smoothstep(.06, .20, d.r)); float pl = 0.;
      #ifdef GENTE
      pl = smoothstep(.87, .78, g) * smoothstep(.33, .45, z) * smoothstep(.18, .36, d.r);
      #endif
      #ifdef ROSTO
      float y = p.y - ROSTO; pl = max(pl, fRo * smoothstep(.97, .88, g) * smoothstep(.30, .42, z) * smoothstep(.10, .24, d.r)); pl = max(pl, fRo * smoothstep(.22, .17, abs(p.x)) * smoothstep(.06, .11, y) * smoothstep(.37, .31, y) * smoothstep(.40, .56, d.r) * smoothstep(.72, .84, min(g, z)));
      #endif
      e = mix(uMb * dot(e0, vec3(.35, .45, .30)) * 1.3, e0, pl); return mix(k, d, pl);
    }
    /* c = cor pronta do herói; p = lugar na pele; fr = quanto olha de lado. Devolve a cor e soma a luz em e */
    vec3 materia(vec3 c, vec3 p, vec3 n, float fr, inout vec3 e){
      if (uMat.x > 19.5) return tinta(c, p, n, fr, e);
      float q = uMat.x, t = uMat.y, l = dot(c, vec3(.299, .587, .114)), v = .28 + .88 * pow(clamp(l * 2.2, 0., 1.), .7); p *= uMat.w; vec3 b = c, g = vec3(0.);
      if (q < 1.5) { float ne = n3(p * 3.1 + t * .05) * .6 + n3(p * 7. - t * .04) * .4; b = mix(uMb, uMa, smoothstep(.35, .75, ne)) * v * .7; g = uMa * pow(ne, 3.) * .55; for (int k = 0; k < 2; k++) { vec3 s = p * (k == 0 ? 15. : 29.), i = floor(s); float h = h31(i + float(k) * 7.); vec3 o = vec3(.5) + (vec3(h, fract(h * 31.7), fract(h * 71.3)) - .5) * .5; float d = length(fract(s) - o); g += vec3(1., .96, .86) * step(.66, fract(h * 17.)) * smoothstep(.26, .0, d) * (.55 + .75 * sin(t * (1. + h * 3.) + h * 40.)); } }
      else if (q < 2.5) { vec2 z = cela(p * 5. + .3 * n3(p * 8.)); float f = smoothstep(.10, .0, z.x), qn = n3(p * 3. + vec3(0., -t * .35, 0.)); b = uMb * v * (.6 + .6 * z.y); g = mix(uMa, vec3(1., .85, .45), f * f * .75) * (f * (.45 + 1.5 * qn) + .12 * smoothstep(.5, 0., z.x) * qn); }
      else if (q < 3.5) { vec2 z = cela(p * 5.2); float lz = fract(z.y * 3.7); b = mix(uMb, uMa, .25 + .75 * lz) * v * (.72 + .55 * abs(dot(n, normalize(vec3(z.y - .5, lz - .3, .6))))); g = uMa * (smoothstep(.07, .0, z.x) * .55 + pow(fr, 2.) * .32 + step(.985, fract(z.y * 5. + t * .12)) * .8); }
      else if (q < 4.5) { vec2 z = cela(p * 3.6 + .35 * n3(p * 4.)); float f = smoothstep(.055, .018, z.x); b = mix(uMb * (.55 + .6 * v), uMa * .8, f); g = uMa * f * (.55 + .45 * sin(t * 1.6 + p.y * 3.)); }
      else if (q < 5.5) { vec3 w = p * 4.2 + vec3(0., -t * .22, 0.); float a = n3(w + n3(w * 1.7 + t * .3) * 1.6), k = pow(1. - abs(a * 2. - 1.), 9.); b = mix(uMb, uMa * .5, smoothstep(0., 1.9, p.y / uMat.w)) * v * .8; g = uMa * k * 1.25 + uMa * pow(fr, 2.5) * .5; }
      else if (q < 6.5) { float T = floor(t * 7.), r = 0.; for (int k = 0; k < 2; k++) { vec3 w = p * (k == 0 ? 2.6 : 4.6) + vec3(0., T * 3.7 + float(k) * 9., 0.); float a = n3(w) * .65 + n3(w * 2.3) * .35; r += smoothstep(.035, .0, abs(a - .5)) * step(.35, h31(vec3(T, float(k), 3.))); } float nu = n3(p * 3. + t * .25); b = mix(uMb, uMb * 2.4, nu) * v; g = (uMa + vec3(.35)) * r * 1.3 + uMa * nu * nu * .18; }
      else if (q < 7.5) { float a = n3(p * vec3(5., 2.6, 5.) + vec3(0., -t * .9, 0.)), y = clamp(p.y / uMat.w / 1.8, 0., 1.); b = uMb * v * .45; g = uMa * (pow(fr, 1.7) * .85 + smoothstep(.55, .9, a) * (.25 + .65 * (1. - y)) + .05); }
      else if (q < 8.5) { vec3 r = normalize(n + vec3(.18 * (n3(p * 5. + t * .25) - .5), .18 * (n3(p * 5. - t * .2 + 7.) - .5), 0.)); float a = r.y * .5 + .5, f = smoothstep(.42, .50, a) * .55 + smoothstep(.72, .98, a) * .9 + smoothstep(.22, .05, a) * .25 + smoothstep(.06, .0, abs(a - .60)) * .4 + .14; f = mix(f, .62 + .34 * smoothstep(.35, .9, a), fRo * .9); b = mix(uMb, uMa, f) * (.40 + .35 * v); g = uMa * (pow(f, 3.) * .16 + pow(fr, 3.) * .35); }
      else if (q < 9.5) { b = mix(uMb, uMa, smoothstep(.25, .9, n3(p * 2.2))) * (.5 + .55 * v); for (int k = 0; k < 2; k++) { vec3 w = p * (k == 0 ? 4.6 : 7.4) + vec3(sin(t * .6 + p.y * 2.) * .4, t * (.55 + .3 * float(k)), 0.), i = floor(w), f = fract(w) - .5; float h = h31(i + float(k) * 5.), a = h * 6.28; vec2 u = mat2(cos(a), -sin(a), sin(a), cos(a)) * f.xy; float pt = smoothstep(.0, .05, .30 - length(vec2(u.x * 1.9, u.y)) - .10 * smoothstep(.12, .0, abs(u.x)) * step(.1, u.y)) * step(.42, h) * smoothstep(.5, .25, abs(f.z)); b = mix(b, vec3(.92, .22, .42), pt * .85); g += vec3(1., .25, .45) * pt * .22; } g += uMa * pow(fr, 2.5) * .25; }
      else if (q < 10.5) { vec3 w = p * 9. + vec3(0., -t * .25, 0.); vec2 u = vec2(w.x + w.z * .8, w.y), i = floor(u), f = fract(u); float h = h31(vec3(i * 1.37 + 3.1, 4.7)), a = h31(vec3(i.yx * 1.83 + 9.4, 2.3)), r = 0.; float cx = .28 + .44 * fract(h * 3.3); r = max(r, step(.25, h) * smoothstep(.08, .03, abs(f.x - cx)) * step(.14, f.y) * step(f.y, .86)); r = max(r, step(.6, h) * smoothstep(.08, .03, abs(f.x - f.y * .5 - .22)) * step(.2, f.y) * step(f.y, .8)); r = max(r, step(.5, a) * smoothstep(.09, .03, abs(f.y - (.3 + .4 * h))) * step(.16, f.x) * step(f.x, .60)); r = max(r, step(a, .45) * smoothstep(.09, .03, abs(f.x + f.y - .6 - h * .8)) * step(.2, f.y) * step(f.y, .8) * step(.2, f.x) * step(f.x, .8)); r *= step(.38, fract(h * 7.3)); b = uMb * v; g = uMa * r * (.35 + .9 * smoothstep(-.2, 1., sin(t * 1.3 - p.y / uMat.w * 3.2 + h * 1.5))) + uMa * pow(fr, 3.) * .35; }
      else if (q < 11.5) { float a = n3(vec3(atan(n.x, n.y) * 2., t * .5, p.y * 2.)); b = uMb * v * .18; g = mix(uMa, vec3(1., .97, .88), pow(fr, 3.)) * pow(fr, 1.9 - a * .7) * 2.1; }
      else { float y = p.y / uMat.w, a = sin(p.x * 2.6 + n3(p * 1.6 + t * .18) * 5. + t * .5), f = pow(.5 + .5 * sin(y * 5.5 + a * 1.5 - t * .55), 2.2); b = uMb * v * .8; g = mix(uMa, vec3(.55, .25, 1.), .5 + .5 * sin(y * 3. + t * .4 + a)) * f * .85 + uMa * pow(fr, 2.5) * .35; }
      e += g * uMat.z; return mix(mix(vec3(l), c, .2), b, .94); }
  `;
  // ---------------- o material: casca escura com brilho de vinil, borda acesa na cor da forma e as rachaduras respirando
  const novoU = () => ({ uBorda: { value: new THREE.Color(1, .2, .1) }, uPulso: { value: 1 }, uBranco: { value: 0 }, uDor: { value: 0 }, uTom: { value: new THREE.Vector4(0, 1, 1, 0) }, uMix: { value: new THREE.Vector4(1, 1, 1, 0) }, ...novaMat(), uElmo: { value: new THREE.Vector4(0, 0, 1, 0) }, uCorte: { value: new THREE.Vector4(-1.6, 0, 2.6, 0) }, uBojo: { value: new THREE.Vector4(-.7, 1, 1.3, 1.1) }, uFecha: { value: new THREE.Vector3(0, 9, 1) }, uFechaL: { value: 0 } });
  const nf = v => Number(v).toFixed(3);
  const PELE = 'vec3 giraCor(vec3 c, float h){ const vec3 k = vec3(.57735); float a = cos(h); return c * a + cross(k, c) * sin(h) + k * dot(k, c) * (1. - a); }\nvec3 pele(vec3 c){ c = mix(c, vec3(1.) - c * .85, uTom.w); c = giraCor(c, uTom.x); float l = dot(c, vec3(.299, .587, .114)); c = mix(vec3(l), c, uTom.y) * uTom.z; return mix(c, uMix.rgb * (.12 + l * 1.3), uMix.w); }\n';
  function tinge(u, q, t) { const T = u.uTom.value, M = u.uMix.value; T.set(q ? q.h || 0 : 0, q ? q.s ?? 1 : 1, q ? q.b ?? 1 : 1, q ? q.n || 0 : 0); if (q && q.anim) T.x = (t * .6) % 6.283; if (q && q.c !== undefined) { _c.setHex(q.c); M.set(_c.r, _c.g, _c.b, q.m || 0); } else M.w = 0; const K = q && q.mat; u.uMat.value.set(K ? K.q : 0, t % 1000, K ? K.k || 1 : 1, K ? K.e || 1 : 1); if (K) { u.uMa.value.setHex(K.a); u.uMb.value.setHex(K.b); if (K.gira) for (const [c, d] of [[u.uMa.value, 0], [u.uMb.value, .36]]) { const h = { h: 0, s: 0, l: 0 }; _c.setHex(d ? K.b : K.a).getHSL(h); c.setHSL(K.gira > 1 ? (h.h + .13 * Math.sin(t * .5 + d * 4) + 1) % 1 : (h.h + d + t * .07) % 1, h.s, h.l); }   /* gira 2: só balança em volta da própria cor */ } }
  function pinta(cls, map, emissiveMap, u, asa) { const J = JEITO[cls];
    const m = new THREE.MeshLambertMaterial({ map, emissiveMap, emissive: 0xffffff, side: asa ? THREE.DoubleSide : THREE.FrontSide });
    /* 27/12: elmo fechado (chapeus.js, INTEIRO): o que é preso na cabeça e está dentro dele não é desenhado (cabelo, espinho, chifre, tiara) */
    const cab = m.userData.cab = { value: new THREE.Vector4(-1, -1, -1, -1) }, mao = m.userData.mao = { value: new THREE.Vector4(-1, -1, -1, -1) };
    m.onBeforeCompile = sh => { Object.assign(sh.uniforms, u, asa ? { uCab: cab, uMao: mao } : { uCab: cab });
      sh.vertexShader = 'uniform vec4 uCab; varying vec3 vMolde; varying float vCab;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vMolde = position; vCab = 0.;\n#ifdef USE_SKINNING\n for (int i = 0; i < 4; i++) vCab += dot(skinWeight, vec4(equal(skinIndex, vec4(uCab[i]))));\n#endif');
      /* 31/12: asas recolhidas (a.fecha, janela do grupo): o que passa de uFecha.y do meio do corpo chega mais perto; o que está na mão fica na mão. Fora dali uFecha.z = 1 e nada muda */
      if (asa) sh.vertexShader = 'uniform vec3 uFecha; uniform vec4 uMao;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n{ float nM = 0.;\n#ifdef USE_SKINNING\n for (int i = 0; i < 4; i++) nM += dot(skinWeight, vec4(equal(skinIndex, vec4(uMao[i]))));\n#endif\n float xF = mvPosition.x - uFecha.x, aF = abs(xF); if (aF > uFecha.y) { mvPosition.x = uFecha.x + sign(xF) * (uFecha.y + (aF - uFecha.y) * mix(uFecha.z, 1., min(nM, 1.))); gl_Position = projectionMatrix * mvPosition; } }');
      sh.fragmentShader = (J.rosto ? '#define GENTE\n' + (asa ? '' : '#define ROSTO ' + nf(J.rosto) + '\n') : asa ? '' : '#define CORPO\n') + 'uniform vec4 uElmo, uCorte, uBojo; varying vec3 vMolde; varying float vCab; uniform vec3 uBorda; uniform float uPulso, uBranco, uDor; uniform vec4 uTom, uMix;\n' + PELE + MATERIA + sh.fragmentShader
        .replace('#include <map_fragment>', `if (uElmo.w > .5 && vCab > .4) { vec3 qE = vec3(vMolde.x, vMolde.y - uElmo.x, vMolde.z - uElmo.y) / uElmo.z; float dE = dot(qE.xz, qE.xz); vec3 bE = (qE - vec3(0., uBojo.x, 0.)) / uBojo.yzw; if ((uElmo.w < 1.5 || dot(bE, bE) > 1. || qE.z < -.15) && qE.y > uCorte.x + uCorte.y * qE.z && qE.y < 2.4 && dE < uCorte.z) discard; if (uCorte.w > 0. && qE.y <= uCorte.x && sqrt(dE) > uCorte.w + (uCorte.x - qE.y) * 1.1) discard; }\n #include <map_fragment>\n ${asa ? 'diffuseColor.rgb = pele(diffuseColor.rgb * ' + nf(J.ad ? 1.7 : 1.15) + ' + .004);' : '{ vec3 d0 = diffuseColor.rgb; d0 = mix(vec3(dot(d0, vec3(.3, .59, .11))), d0, ' + nf(J.sat) + ') * vec3(' + J.tom.map(nf).join(',') + ') * ' + nf(J.ganho) + '; diffuseColor.rgb = pele(d0 + .003); }'}`)
        /* 01/01: o rosto é redondo e a parte de baixo olha para o chão: do nariz ao queixo ficava cinza (e um borrão preto nas skins de metal). Ali a luz entra como se viesse de frente */
        .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n ${asa || !J.rosto ? '' : '{ float fR = fRo = smoothstep(-.03, .08, vMolde.z) * smoothstep(' + nf(J.rosto - .11) + ', ' + nf(J.rosto - .03) + ', vMolde.y) * (1. - smoothstep(' + nf(J.rosto + .48) + ', ' + nf(J.rosto + .6) + ', vMolde.y)); vec3 cR = normalize((viewMatrix * vec4(0., 1., 0., 0.)).xyz); float uR = dot(normal, cR); normal = normalize(normal + cR * (fR * .85 * max(0., .34 - uR) * smoothstep(-1., -.75, uR))); }'}`)
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n totalEmissiveRadiance = giraCor(totalEmissiveRadiance, uTom.x) * uPulso${asa ? ' * ' + nf(J.ac) + (J.ad ? ' + diffuseColor.rgb * (1. + .8 * uPulso) * ' + nf(J.ad) : '') : ' * .95'};\n if (uMat.x > .5) { float frM = 1. - saturate(dot(normalize(normal), normalize(vViewPosition))); vec3 cM = diffuseColor.rgb + totalEmissiveRadiance * .55; totalEmissiveRadiance *= .35; diffuseColor.rgb = materia(cM, vMolde, normalize(normal), frM, totalEmissiveRadiance); }`)
        .replace('#include <output_fragment>', `{ vec3 vF = normalize(vViewPosition), nF = normalize(normal); float fr = 1. - saturate(dot(nF, vF)), b1 = pow(fr, 3.1); vec3 luzA = reflectedLight.indirectDiffuse / max(diffuseColor.rgb, vec3(.01));
          vec3 rf = reflect(-vF, nF); float ve = pow(saturate(dot(rf, normalize(vec3(.35, .85, .55)))), 26.) * .16 + pow(saturate(dot(rf, normalize(vec3(-.7, .4, .3)))), 12.) * .05;
          outgoingLight += (vec3(.9, .95, 1.1) * (ve + b1 * .10)) * (luzA + .10) + uBorda * b1 * ${asa ? nf(J.borda * .58) : nf(J.borda)}; outgoingLight += vec3(.75, .06, .03) * uDor * (.35 + fr); if (uBranco > .001) { float q = smoothstep(0., .55, uBranco * 1.75 - (1. - fr) * .72 - .06); vec3 hot = mix(uBorda * 3.2 + vec3(.10), vec3(1.5, 1.38, 1.2), smoothstep(.30, .95, uBranco * .75 + fr * .35)); outgoingLight = mix(outgoingLight + totalEmissiveRadiance * uBranco * 3., hot, q); } }
        #include <output_fragment>`); };
    m.customProgramCacheKey = () => 'forma' + cls + (asa ? 'A' : 'C'); return m;
  }

  // ---------------- brilho atrás do corpo e brasas subindo (só placa de vídeo)
  let TB = null; const texB = () => { if (TB) return TB; const c = document.createElement('canvas'); c.width = c.height = 96; const g = c.getContext('2d'), q = g.createRadialGradient(48, 48, 2, 48, 48, 47); q.addColorStop(0, 'rgba(255,255,255,.95)'); q.addColorStop(.35, 'rgba(255,255,255,.42)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 96, 96); return TB = new THREE.CanvasTexture(c); };
  /* clarão atrás do corpo: some antes de chegar no chão (o redondo era cortado pela pedra e aparecia uma linha reta) */
  let TH = null; const texH = () => { if (TH) return TH; const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), q = g.createRadialGradient(64, 62, 3, 64, 62, 62); q.addColorStop(0, 'rgba(255,255,255,.9)'); q.addColorStop(.3, 'rgba(255,255,255,.5)'); q.addColorStop(.62, 'rgba(255,255,255,.16)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); g.globalCompositeOperation = 'destination-in'; const v = g.createLinearGradient(0, 70, 0, 126); v.addColorStop(0, 'rgba(0,0,0,1)'); v.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = v; g.fillRect(0, 0, 128, 128); return TH = new THREE.CanvasTexture(c); };
  const TEMPO = { value: 0 };
  function brasas(n, cor, alt) {
    const g = new THREE.BufferGeometry(), p = new Float32Array(n * 3), s = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, r = .35 + Math.random() * .75; p.set([Math.sin(a) * r, Math.random() * .4, Math.cos(a) * r], i * 3); s.set([Math.random(), .5 + Math.random() * .8, .6 + Math.random()], i * 3); } g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('s', new THREE.BufferAttribute(s, 3));
    const m = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: { t: TEMPO, c: { value: new THREE.Color(cor) }, h: { value: alt }, k: { value: 1 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: 'attribute vec3 s; uniform float t, h; varying float a; void main(){ float f = fract(s.x + t * .22 * s.y); vec3 p = position; float w = f * 3. + s.x * 20.; p.x += sin(w) * .22; p.z += cos(w * 1.2) * .22; p.y += f * h; a = smoothstep(0., .15, f) * smoothstep(1., .5, f) * (.6 + .4 * sin(t * 9. + s.x * 50.)); vec4 v = modelViewMatrix * vec4(p, 1.); gl_PointSize = s.z * 46. / max(.6, -v.z); gl_Position = projectionMatrix * v; }', fragmentShader: 'uniform vec3 c; uniform float k; varying float a; void main(){ float r = length(gl_PointCoord - .5) * 2.; float b = smoothstep(1., 0., r); gl_FragColor = vec4(mix(c, vec3(1.), b * b * .6) * b * a * k, 1.); }' }));
    m.frustumCulled = false; m.renderOrder = 5; m.userData._nc = false; return m;
  }
  const sombraG = new THREE.CircleGeometry(.52, 20).rotateX(-PI / 2), sombraM = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: .34, depthWrite: false });

  // ---------------- montar o boneco: esqueleto próprio, corpo e asas presos nele
  function monta(cls, C, X, u) {
    const cena = THREE.SkeletonUtils.clone(C.cena), ossos = {}; let corpoM = null; cena.traverse(o => { if (o.isBone) ossos[o.name] = o; if (o.isSkinnedMesh) corpoM = o; }); const malhas = [];
    corpoM.material = pinta(cls, X.cor, X.brilho, u, false); malhas.push(corpoM);
    for (const a of X.asas) { const m = new THREE.SkinnedMesh(a.geometry, pinta(cls, a.material.map, a.material.emissiveMap, u, true)); m.bind(new THREE.Skeleton(a.skeleton.bones.map(b => ossos[b.name]), a.skeleton.boneInverses), a.bindMatrix); corpoM.parent.add(m); malhas.push(m); }
    for (const m of malhas) { m.frustumCulled = false; m.castShadow = true; m.receiveShadow = false; m.userData._nc = false; /* cabeça e, nas meninas e na Mãe, as mechas compridas (nos irmãos esses ossos são a cauda) */ m.material.userData.cab.value.fromArray(['cabeca', 'cauda1', 'cauda2', 'cauda3'].map((n, i) => i && (cls === 'kravenox' || cls === 'thornox') ? -1 : m.skeleton.bones.findIndex(b => b.name === n))), m.material.userData.mao.value.fromArray(['braco_e', 'mao_e', 'braco_d', 'mao_d'].map(n => m.skeleton.bones.findIndex(b => b.name === n))); }
    const mx = new THREE.AnimationMixer(cena), A = {}; for (const c of C.clipes) { const a = mx.clipAction(c); a.play(); a.setEffectiveWeight(c.name === 'parado' ? 1 : 0); A[c.name] = a; } A.atacando.paused = true; if (!A.correndo) A.correndo = A.andando; A.andando.paused = A.correndo.paused = true;
    return { cena, ossos, malhas, mx, A };
  }

  // ---------------- o seu herói (modelo de verdade)
  const _q = new THREE.Quaternion(), _q1 = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _v = V(0, 0, 0), _m4 = new THREE.Matrix4(), EX = V(1, 0, 0), EY = V(0, 1, 0), EZ = V(0, 0, 1);
  function ator(cls, fase, eu, op = {}) {
    if (!tem(cls)) return null; if (!eu) return outro(cls, fase);
    const root = new THREE.Group(), giro = new THREE.Group(), I = info(cls, fase), u = novoU(), a = { root, fase, h: 1.8 * I.tam, t: Math.random() * 9, w: 0, wa: 0, wd: 0, ws: 0, wn: 0, abre: 1, morto: false, forma3d: true };
    root.add(giro); const sb = new THREE.Mesh(sombraG, sombraM); sb.position.y = .03; sb.renderOrder = -1; sb.scale.setScalar(I.tam); root.add(sb);
    const luz = new THREE.Sprite(new THREE.SpriteMaterial({ map: texH(), color: I.luz, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, opacity: 0 })); luz.center.set(.5, 0); luz.position.y = .04; luz.scale.set((2.4 + fase * .2) * I.tam, (2.3 + fase * .1) * I.tam, 1); luz.renderOrder = -.4; root.add(luz);
    const br = fase >= 4 && !(op.outro && TOUCH) ? brasas(6 + (fase - 4) * 3, I.asa, 2.3 * I.tam) : null; if (br) root.add(br);
    /* enquanto o modelo não chega (primeira vez, internet lenta) aparece o desenho antigo */
    let prov = null; const S0 = CLASSES[cls].sprite; const p = peca(cls, fase, !op.outro || TOUCH); let B = null;   /* o dos outros usa a pintura menor (no celular as duas são iguais: é a mesma) */
    const tarde = op.limpo ? 0 : setTimeout(() => { if (!B && !a.morto && typeof SpriteKit !== 'undefined') { prov = SpriteKit.actor(S0, { shadow: false }); root.add(prov.root); } }, 350);
    Promise.all([corpo(cls), p.pronto]).then(([C, X]) => { clearTimeout(tarde); if (a.morto) return; B = monta(cls, C, X, u); if (op.outro && TOUCH) for (const m of B.malhas) m.castShadow = false; a.B = B; giro.add(B.cena); if (prov) { root.remove(prov.root); prov.dispose(); prov = null; } }).catch(e => { console.warn('Forma 3D não carregou, fica o desenho', e); });
    const vira = (osso, eixo, ang) => { if (!osso || Math.abs(ang) < .001) return; giro.getWorldQuaternion(_q1); osso.parent.getWorldQuaternion(_q2); _q.setFromAxisAngle(eixo, ang); _q.premultiply(_q1).multiply(_q1.invert()); osso.quaternion.premultiply(_q.premultiply(_q2.clone().invert()).multiply(_q2)); };
    a.update = (dt, st = {}) => {
      a.t += dt; TEMPO.value = a.t % 1000; if (prov) prov.update(dt, st); const noite = Pintura3D.NOITE.value, k = I.br;
      const cor = st.dourado ? 0xffb428 : st.traje && (st.trajeK || 0) >= .2 ? st.traje : I.luz;   /* a marca de classe (fraquinha) não tinge a forma: só traje de verdade */ u.uBorda.value.setHex(cor).multiplyScalar((fase ? .55 : .16) + .25 * noite); if (st.fury) u.uBorda.value.setRGB(1.5, .1, .05);
      a.raiva = lerp1(a.raiva || 0, st.fury ? 1 : 0, dt * 6); const resp = .5 + .5 * Math.sin(a.t * 2.1); u.uPulso.value = k * (.92 + .28 * resp + .75 * a.wa + .9 * a.raiva) * (st.dead ? .25 : 1) * (1 + .15 * noite); u.uDor.value = st.flash ? 1 : Math.max(0, u.uDor.value - dt * 5); u.uBranco.value = a.branco || 0;
      const gs = typeof Gestos !== 'undefined' ? Gestos : null; tinge(u, gs && gs.pele(a) || st.skin, a.t);
      const op = (.10 + .035 * fase) * (.75 + .25 * resp) * (.55 + .45 * noite) * (fase ? 1 : .3) * (1 + a.wa) * (st.dead ? .2 : 1); luz.material.opacity = Math.min(.75, op); luz.material.color.setHex(cor); if (br) br.material.uniforms.k.value = st.dead ? 0 : .8 + .4 * noite; sb.visible = !st.dead && st.nada === undefined && !(st.jump > 1);
      if (!B) return;
      /* misturar parado, andando e atacando */
      const mv = st.moving && !st.dead && !st.sit, atk = st.atk || 0; a.w = lerp1(a.w, mv ? 1 : 0, dt * 9); a.wa = lerp1(a.wa, atk > .02 && !st.dead ? 1 : 0, dt * (atk > .02 ? 22 : 8)); a.wd = lerp1(a.wd, st.dead ? 1 : 0, dt * 5); a.ws = lerp1(a.ws, st.sit && !st.dead ? 1 : 0, dt * 8); a.wn = lerp1(a.wn, st.nada !== undefined ? 1 : 0, dt * 7);
      const A = B.A; A.parado.setEffectiveWeight(1 - a.w); 
      /* anda ou corre conforme a velocidade (andar.js); os dois movimentos dividem a mesma passada */
      const nd = st.nada !== undefined, vv = st.vel === undefined ? 6 : st.vel, cr = nd ? 0 : Andar.corre(vv); a.cr = a.cr === undefined ? cr : lerp1(a.cr, cr, dt * 6); a.fz = ((a.fz || 0) + dt * (nd ? 1.2 : Andar.ritmo(vv, I.tam, a.cr))) % 1; A.andando.time = A.correndo.time = a.fz;
      if (A.correndo === A.andando) A.andando.setEffectiveWeight(a.w); else { A.andando.setEffectiveWeight(a.w * (1 - a.cr)); A.correndo.setEffectiveWeight(a.w * a.cr); } A.parado.timeScale = st.dead ? 0 : 1;
      if (atk > .02) a.ta = .16 + (1 - Math.min(1, atk)) * .62; A.atacando.time = a.ta || 0; A.atacando.setEffectiveWeight(a.wa * 2.2); if (a.antes) { for (const [o, q] of a.antes) o.quaternion.copy(q); a.antes = null; }   /* o mixer não regrava osso que não mudou no clipe: sem isto o gesto somava a cada quadro */ if (gs && gs.duro(a)) { /* a estátua: guarda a pose uma vez e volta para ela em cada quadro */ if (!a.fixa) { B.mx.update(dt); a.fixa = Object.values(B.ossos).map(o => [o, o.position.clone(), o.quaternion.clone()]); } else for (const [o, p, q] of a.fixa) { o.position.copy(p); o.quaternion.copy(q); } } else { a.fixa = null; B.mx.update(dt); }
      /* o corpo inteiro: pulo, tombo, sentar, nadar */
      giro.position.set(0, (st.jump || 0), 0); giro.quaternion.identity(); giro.scale.setScalar(I.tam * (a.cresce || 1)); const O = B.ossos;
      const joe = JEITO[cls].cai === 'joelhos', ws = joe ? Math.max(a.ws, a.wd) : a.ws;   /* a Lyra não tomba: cai de joelhos, de cabeça baixa */
      if (a.wd > .01 && !joe) { giro.quaternion.setFromAxisAngle(EX, -PI / 2 * .96 * a.wd); giro.position.y += .34 * I.tam * a.wd; }
      if (ws > .01) giro.position.y -= .26 * I.tam * ws;
      if (st.nada !== undefined && typeof Nado !== 'undefined' && Nado.S) { const N = Nado.S, f = st.face || 0; /* a cabeça aponta para onde ele nada; parado, fica em pé batendo as pernas */ _v.set(N.dx || 0, N.sob ? N.vy : 0, N.dz || 0); const l = _v.length(); if (l > .9) _v.divideScalar(l); else _v.set(0, 1, 0); if (l > .9 && !N.sob) _v.set(_v.x * .8, .6, _v.z * .8).normalize(); _v.applyAxisAngle(EY, -f); const fr = _w.set(0, -1, 0).addScaledVector(EZ, _v.y > .85 ? 3 : .6); fr.addScaledVector(_v, -fr.dot(_v)).normalize(); const la = _x.crossVectors(_v, fr).normalize(); _m4.makeBasis(la, _v, fr); _q.setFromRotationMatrix(_m4); a.qn = (a.qn || new THREE.Quaternion()).slerp(_q, Math.min(1, dt * 5)); giro.quaternion.copy(a.qn); giro.position.y += .9 * I.tam; giro.translateY(-.9 * I.tam); } else if (a.qn) a.qn.identity();
      const pose = ws > .02 || a.wn > .02 || (st.jump === undefined && false) || a.pulo; if (pose) { giro.updateWorldMatrix(true, true);
        if (ws > .02) { const mt = st.jump > 0; for (const [n, s] of [['perna_e', -1], ['perna_d', 1]]) { vira(O[n], EX, -(mt ? .7 : 1.35) * ws); vira(O[n], EZ, s * (mt ? .75 : .18) * ws); } vira(O.braco_e, EX, -.35 * ws); vira(O.braco_d, EX, -.35 * ws); vira(O.tronco, EX, .10 * ws); if (joe && a.wd > .02) { vira(O.tronco, EX, .42 * a.wd); vira(O.cabeca, EX, .34 * a.wd); vira(O.cauda1, EX, -.70 * a.wd); } }
        if (a.wn > .02) { const b = Math.sin(a.t * 9), q = Nado.S && Nado.S.mexe ? 1 : .45, r = a.t * (q > .5 ? 5.2 : 2.6); vira(O.perna_e, EX, (.15 + .55 * b * q) * a.wn); vira(O.perna_d, EX, (.15 - .55 * b * q) * a.wn); if (q > .5) { vira(O.braco_e, EX, (-1.5 + 1.25 * Math.sin(r)) * a.wn); vira(O.braco_d, EX, (-1.5 + 1.25 * Math.sin(r + PI)) * a.wn); } else for (const [n, s] of [['braco_e', -1], ['braco_d', 1]]) vira(O[n], EZ, s * (.5 + .3 * Math.sin(r)) * a.wn); vira(O.cabeca, EX, -.35 * a.wn * (q > .5 ? 1 : 0)); } }
      if (gs && (st.gesto || a.ges)) { giro.updateWorldMatrix(true, true); a.antes = Object.values(O).map(o => [o, o.quaternion.clone()]); gs.pose(a, st, dt, (n, e, x) => vira(O[n], e === 'x' ? EX : e === 'y' ? EY : EZ, x), giro, st.solta); }   /* 31/12: danças e gestos */
      /* asas: abrem na cena da evolução, tremem no golpe e batem na esquiva */
      if (O.asa_e) { const e = a.abre, bt = 1 + .10 * a.wa * Math.sin(a.t * 24) + (st.plana ? .22 * Math.sin(a.t * 17) : 0); for (const n of ['asa_e', 'asa_d', 'saia']) if (O[n]) O[n].scale.setScalar(Math.max(.001, e) * (n === 'saia' ? 1 : bt)); }
      if ((a.viva || st.skin && st.skin.viva) && typeof SkinsVivas !== 'undefined') SkinsVivas.no3d(a, cls, fase, st, B, u, op.outro && TOUCH);   /* 01/01: skins com peças de verdade */
      if ((st.gorro || a.gorro) && typeof Gorro !== 'undefined') Gorro.no3d(a, st.gorro, B, cls, dt, st);   /* 🎅 */
    };
    /* lugar = [altura, frente, raio] do chapéu; corte = [altura, tombo, até onde esconde (distância ao quadrado), largura da boca do elmo: o cabelo comprido sai dali e vai abrindo]; null mostra a cabeça de novo. Com bojo = [altura do meio, raios x, y, z] (capuz, turbante) o rosto que cabe lá dentro continua aparecendo */
    a.esconde = (lugar, corte, bojo) => { if (lugar) { u.uElmo.value.set(lugar[0], lugar[1], lugar[2], bojo ? 2 : 1); if (bojo) u.uBojo.value.fromArray(bojo); u.uCorte.value.set(corte[0], corte[1], corte[2], corte[3] || 0); } else u.uElmo.value.w = 0; };
    /* recolhe as asas para caberem numa largura (janela do grupo): xc = o meio do corpo na vista da câmera, de = até onde nada muda, k = quanto sobra do resto */
    a.fecha = (xc, de, k, L) => { u.uFecha.value.set(xc, de, k); u.uFechaL.value = L || 0; };   /* L = meia largura livre: chifre e antena das skins (skins_vivas.js) se ajeitam por ela */
    a.dispose = () => { a.morto = true; if (a.viva) SkinsVivas.tira(a); if (a.gorro) Gorro.tira(a); if (a.ges && typeof Gestos !== 'undefined') Gestos.tira(a); clearTimeout(tarde); if (prov) prov.dispose(); solta(p); if (B) for (const m of B.malhas) m.material.dispose(); luz.material.dispose(); if (br) { br.geometry.dispose(); br.material.dispose(); } };
    a.mat = luz.material; a.spr = luz; a.shadow = sb; a.set = S0; return a;
  }
  const _c = new THREE.Color(), _w = V(0, 0, 0), _x = V(0, 0, 0);

  // ---------------- os outros jogadores: fotos do modelo em 8 direções (parado 1, correndo 8, atacando 2)
  /* 25/12: as folhas vêm prontas (arte/formas/<herói>/NN_anda.webp, feitas por scripts/folhas_outros.js; refazer quando o modelo ou o
     andar mudar). Antes cada aparelho fotografava os modelos na hora: demorava, pesava e, até ficar pronto, aparecia o boneco antigo. */
  const DIR = 8, QUA = 11, PAS = 8, folhas = new Map(); let filaF = [], fazendo = false;
  /* celular: no máximo 9 folhas abertas (uns 3 MB cada). Passou disso, o outro jogador usa a folha mais parecida do mesmo herói */
  function folha(cls, fase) { let k = cls + fase, f = folhas.get(k); if (!f && TOUCH && folhas.size >= 9) { for (const q of folhas.values()) if (q.cls === cls && (!f || Math.abs(q.fase - fase) < Math.abs(f.fase - fase))) f = q; if (f) k = f.k; } if (!f) { f = { k, cls, fase, tex: null, uso: 0, L: fase >= 8 ? 1.75 : fase >= 5 ? 1.45 : fase >= 3 ? 1.25 : 1.12, alt: fase >= 8 ? 2.95 : fase >= 5 ? 2.45 : 2.2 }; folhas.set(k, f); pronta(f); } f.uso = performance.now(); return f; }
  const faz1 = f => { filaF.push(f); proximaF(); };
  /* baixa a folha pronta; no celular ela é reduzida antes de ir para a placa. Se faltar, fotografa aqui mesmo */
  function pronta(f) { if (Formas_cel) { faz1(f); return; } const t = new THREE.Texture(), url = `${URL0}${f.cls}/${n2(f.fase)}_anda.webp?v=${FOLHAS_V}`; t.encoding = THREE.sRGBEncoding; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; poeImagem(t, url, 1e9, TOUCH ? 112 * DIR : 0, TOUCH ? 112 * QUA : 0).then(() => { if (folhas.get(f.k) !== f) { t.dispose(); return; } f.tex = t; }).catch(() => faz1(f)); }
  let Formas_cel = 0; const FOLHAS_V = 1;   /* subir quando as folhas forem refeitas */
  async function proximaF() {
    if (fazendo || !filaF.length) return; fazendo = true; const f = filaF.shift(), I = info(f.cls, f.fase); let p = null;
    try { p = peca(f.cls, f.fase, false); const [C, X] = await Promise.all([corpo(f.cls), p.pronto]); await new Promise(r => setTimeout(r, 60)); const u = novoU(), B = monta(f.cls, C, X, u), cena = new THREE.Scene(), giro = new THREE.Group(); giro.add(B.cena); cena.add(giro, new THREE.HemisphereLight(0xdfe6f4, 0x4a4038, 1.05)); const sol = new THREE.DirectionalLight(0xfff2dc, 1.5); sol.position.set(3, 6, 5); cena.add(sol);
      u.uBorda.value.setHex(I.luz).multiplyScalar(f.fase ? .6 : .18); u.uPulso.value = I.br * 1.1; const L = f.L, alt = f.alt, cam = new THREE.OrthographicCamera(-L, L, alt - .06, -.06, .1, 40); const CEL = Formas_cel || (TOUCH ? 112 : 160), rt = new THREE.WebGLRenderTarget(CEL * DIR, CEL * QUA, { samples: 0, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }); rt.texture.encoding = THREE.sRGBEncoding;
      const A = B.A, r0 = renderer.getRenderTarget(), c0 = renderer.getClearColor(new THREE.Color()), a0 = renderer.getClearAlpha(), au = renderer.autoClear, sh = renderer.shadowMap.enabled, tm = renderer.toneMapping; const vai = () => { renderer.setRenderTarget(rt); renderer.setClearColor(0x000000, 0); renderer.autoClear = false; renderer.shadowMap.autoUpdate = renderer.shadowMap.autoUpdate; }, volta = () => { rt.scissorTest = false; renderer.setRenderTarget(r0); renderer.setClearColor(c0, a0); renderer.autoClear = au; }; vai(); rt.viewport.set(0, 0, CEL * DIR, CEL * QUA); renderer.clear(); volta();
      for (let q = 0; q < QUA; q++) { A.parado.setEffectiveWeight(q ? 0 : 1); if (A.correndo !== A.andando) A.andando.setEffectiveWeight(0); A.correndo.setEffectiveWeight(q > 0 && q <= PAS ? 1 : 0); A.atacando.setEffectiveWeight(q > PAS ? 1 : 0); A.parado.time = .3; A.correndo.time = ((q - 1 + PAS) % PAS) / PAS; A.atacando.time = q === PAS + 1 ? .26 : .5; A.andando.paused = A.correndo.paused = A.parado.paused = true; B.mx.update(0); vai(); for (let d = 0; d < DIR; d++) { const an = d / DIR * PI * 2; cam.position.set(Math.sin(an) * 8, 2.2, Math.cos(an) * 8); cam.lookAt(0, 2.2 - 8 * .16, 0); cam.position.y = 1.35; cam.lookAt(0, 0, 0); cam.updateMatrixWorld(); rt.viewport.set(d * CEL, q * CEL, CEL, CEL); rt.scissor.set(d * CEL, q * CEL, CEL, CEL); rt.scissorTest = true; renderer.setRenderTarget(rt); renderer.render(cena, cam); } volta(); await new Promise(r => setTimeout(r, 30)); }
      f.rt = rt; f.tex = rt.texture; for (const m of B.malhas) m.material.dispose(); } catch (e) { console.warn('folha da forma', e); f.erro = true; } if (p) solta(p); fazendo = false; if (filaF.length) setTimeout(proximaF, 120);
  }
  /* quadradinho próprio de cada jogador: a folha é a mesma para todos e só muda o pedaço que ele mostra (clonar a textura de uma foto tirada na placa dá imagem vazia) */
  const quadro = () => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-.5, -.5, 0, .5, -.5, 0, .5, .5, 0, -.5, .5, 0]), 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(8), 2)); g.setIndex([0, 1, 2, 0, 2, 3]); return g; };
  function foto(cls, fase) {
    const root = new THREE.Group(), I = info(cls, fase), S0 = CLASSES[cls].sprite, f = folha(cls, fase), prov = SpriteKit.actor(S0); let spr = null, mat = null, cel = -1, halo = null; const uF = { uTom: { value: new THREE.Vector4(0, 1, 1, 0) }, uMix: { value: new THREE.Vector4(1, 1, 1, 0) }, ...novaMat() }; root.add(prov.root); prov.root.visible = false; /* o desenho antigo só aparece se a folha não chegar em 6 s */ const a = { root, fase, h: 1.8 * I.tam, t: Math.random() * 9, spr: prov.spr, mat: prov.mat, shadow: prov.shadow, set: S0 };
    a.update = (dt, st = {}) => { a.t += dt; f.uso = performance.now(); if (!f.tex) { a.esp = (a.esp || 0) + dt; prov.root.visible = a.esp > 6; prov.update(dt, st); return; }
      if (!spr) { mat = new THREE.SpriteMaterial({ map: f.tex, alphaTest: .35, transparent: false, toneMapped: false }); mat.onBeforeCompile = sh => { Object.assign(sh.uniforms, uF); sh.fragmentShader = (JEITO[cls].rosto ? '#define GENTE\n' : '') + 'uniform vec4 uTom, uMix;\n' + PELE + MATERIA + sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n diffuseColor.rgb = max(pele(diffuseColor.rgb), vec3(0.)); if (uMat.x > .5) { vec2 uM = fract(vUv * vec2(' + DIR + '.,' + QUA + '.)) * vec2(2.5, 2.3); vec3 eM = vec3(0.); float bM = 1. - texture2D(map, vUv + vec2(.0028, 0.)).a * texture2D(map, vUv - vec2(.0028, 0.)).a * texture2D(map, vUv + vec2(0., .002)).a; diffuseColor.rgb = materia(diffuseColor.rgb, vec3(uM, .5), vec3((uM.x - 1.25) * .7, .4, .8), .25 + .7 * bM, eM); diffuseColor.rgb += eM * .8; }'); }; mat.customProgramCacheKey = () => 'fotoForma' + (JEITO[cls].rosto ? 'G' : ''); spr = new THREE.Sprite(mat); spr.geometry = quadro(); const l = f.L * 2 * I.tam; spr.scale.set(l, f.alt * I.tam, 1); spr.center.set(.5, .06 / f.alt); root.remove(prov.root); const sb = new THREE.Mesh(sombraG, sombraM); sb.position.y = .03; sb.renderOrder = -1; sb.scale.setScalar(I.tam); root.add(spr, sb); if (fase >= 5) { halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: texH(), color: I.luz, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, opacity: 0 })); halo.center.set(.5, 0); halo.position.y = .04; halo.scale.set((2.4 + fase * .2) * I.tam, (2.3 + fase * .1) * I.tam, 1); halo.renderOrder = -.4; root.add(halo); } a.spr = spr; a.mat = mat; a.sb = sb; }
      tinge(uF, st.skin, a.t);   /* 31/12: a skin não chegava à foto: quem usava a branca era visto cinza pelos outros */
      root.getWorldPosition(_v); const rel = Math.atan2(camera.position.x - _v.x, camera.position.z - _v.z) - (st.face || 0), d = ((Math.round(rel / (PI * 2) * DIR) % DIR) + DIR) % DIR, atk = st.atk || 0, q = atk > .05 && !st.dead ? PAS + (atk > .55 ? 1 : 2) : st.moving && !st.sit ? 1 + Math.floor(a.t * PAS * Andar.ritmo(6.2, I.tam, 1)) % PAS : 0;
      if (cel !== d + q * DIR) { cel = d + q * DIR; const U = spr.geometry.attributes.uv, u0 = d / DIR, u1 = (d + 1) / DIR, v0 = q / QUA, v1 = (q + 1) / QUA; U.array.set([u0, v0, u1, v0, u1, v1, u0, v1]); U.needsUpdate = true; }
      if (halo) { const dh = Math.abs(camera.position.x - _v.x) + Math.abs(camera.position.z - _v.z); halo.visible = dh < 26 && !st.dead; halo.material.color.setHex(st.dourado ? 0xffb428 : st.traje && (st.trajeK || 0) >= .2 ? st.traje : I.luz); halo.material.opacity = (.08 + .03 * fase) * (.55 + .45 * Pintura3D.NOITE.value) * (.85 + .15 * Math.sin(a.t * 2)); }
      spr.position.y = (st.jump || 0) - (st.sit ? .22 : 0); mat.rotation = lerp1(mat.rotation, st.dead ? PI / 2 : 0, dt * 8); a.sb.visible = !st.dead && !(st.jump > 1); _c.copy(SpriteKit.light); if (st.flash) _c.setRGB(1, .35, .35); mat.color.copy(_c);
      /* quem passa colado na câmera some (igual aos desenhos) */ const cx = camera.position.x - _v.x, cz = camera.position.z - _v.z, dc = Math.hypot(cx, cz); let op = st.fade ?? 1; if (dc < 4 && Math.abs(_v.x - P.x) + Math.abs(_v.z - P.z) > .4 && cx * (P.x - camera.position.x) + cz * (P.z - camera.position.z) < 0) op *= Math.max(0, Math.min(1, (dc - 2) / 2)); mat.transparent = op < 1; mat.opacity = op; if ((st.gorro || a.gorro) && typeof Gorro !== 'undefined') Gorro.naFoto(a, st.gorro, cls, root, I.tam, d, DIR, dt, { ...st, fade: op }); };
    a.dispose = () => { if (a.gorro) Gorro.tira(a); prov.dispose(); if (mat) { mat.dispose(); spr.geometry.dispose(); } if (halo) halo.material.dispose(); }; return a;
  }
  // ---------------- o outro jogador: de perto é o modelo de verdade, vestido como ele; de longe, a foto
  /* 31/12 (o Rone, com o print do Ludi de skin branca e gorro: "só que os outros precisam ver"): a foto não mostrava a cor da skin nem fechava a cabeça
     dentro do elmo. Os mais perto (o grupo antes) viram o próprio modelo 3D, igual ao que a pessoa vê nela mesma; os de longe continuam foto, com a cor da
     skin. O modelo custa duas malhas e 18 ossos: menos memória que a folha de fotos. */
  const VAGAS = () => TOUCH ? (typeof QUAL !== 'undefined' && QUAL.level === 0 ? 2 : 5) : 12, ALCANCE = () => TOUCH ? 24 : 38, outros = new Set(); let repT = 0;
  function reparte() {
    const t = performance.now(); if (t - repT < 350) return; repT = t; const L = [];
    for (const a of outros) { if (t - a.visto > 1500) { a.quer = false; continue; } const d = a.dist - (a.amigo ? 12 : 0) - (a.quer ? 3 : 0) - (a.viva3 ? 9 : 0); if (a.dist < ALCANCE() + (a.quer ? 4 : 0) && !a.longe) L.push([d, a]); else a.quer = false; }
    L.sort((x, y) => x[0] - y[0]); const n = VAGAS(); L.forEach((x, i) => { x[1].quer = i < n; });
  }
  function outro(cls, fase) {
    const root = new THREE.Group(), I = info(cls, fase), po = V(0, 0, 0), ant = V(0, 0, 0); let F = null, M = null, esp = 0, sem = 0, vel = 0, junta = 0, morto = false;
    const a = { root, fase, h: 1.8 * I.tam, set: CLASSES[cls].sprite, outro: true, quer: false, amigo: false, longe: false, dist: 1e9, visto: performance.now(), get spr() { return (M || F || {}).spr; }, get mat() { return (M || F || {}).mat; }, get shadow() { return (M || F || {}).shadow; }, get B() { return M && M.B; } };
    const tiraM = () => { if (!M) return; root.remove(M.root); M.root.traverse(o => { if (o.skeleton) o.skeleton.dispose(); }); M.dispose(); M = null; }, tiraF = () => { if (!F) return; root.remove(F.root); F.dispose(); F = null; };
    a.update = (dt, st = {}) => {
      if (morto) return; a.visto = performance.now(); a.viva3 = !!(st.skin && st.skin.viva);   /* a foto não mostra as peças da skin: quem usa uma vira o modelo antes */ root.getWorldPosition(po); a.dist = Math.hypot(po.x - P.x, po.z - P.z); reparte();
      if (dt > 0) { const v = Math.min(12, Math.hypot(po.x - ant.x, po.z - ant.z) / dt); vel += (v - vel) * Math.min(1, dt * 5); } ant.copy(po);
      if (a.quer) { sem = 0; if (!M) { M = ator(cls, fase, true, { limpo: 1, outro: 1 }); M.root.visible = false; root.add(M.root); } } else if (M && (sem += dt) > 4) tiraM();
      if (M && M.B && a.quer) {
        if (F) { if ((junta += dt) > 6) tiraF(); else F.root.visible = false; }   /* a foto espera uns segundos: quem fica indo e voltando não a baixa toda hora */
        /* atrás da câmera não desenha; colado nela, na frente do seu herói, some para não tampar */
        const cx = po.x - camera.position.x, cz = po.z - camera.position.z, dc = Math.hypot(cx, cz), fx = P.x - camera.position.x, fz = P.z - camera.position.z; M.root.visible = !a.longe && cx * fx + cz * fz > -2.5 * Math.hypot(fx, fz) && !(dc < 2.4 && a.dist > .4) && (st.fade ?? 1) > .3;
        if (!M.root.visible) return; M.pula = (M.pula || 0) + dt; if (TOUCH && a.dist > 13 && (M.par = !M.par)) return; M.update(M.pula, { ...st, vel: Math.max(2.5, vel) }); M.pula = 0; return;
      }
      junta = 0; if (M) M.root.visible = false; if (!F) { if (a.quer && (esp += dt) < 1.4) return; F = foto(cls, fase); root.add(F.root); } F.root.visible = true; F.update(dt, st);
    };
    a.dispose = () => { morto = true; outros.delete(a); tiraM(); tiraF(); }; outros.add(a); return a;
  }
  /* folhas que ninguém usa há 2 minutos saem da memória */
  setInterval(() => { const t = performance.now(); for (const [k, f] of folhas) if (f.tex && t - f.uso > 120000) { (f.rt || f.tex).dispose(); folhas.delete(k); } }, 30000);

  return { FORMAS, tem, info, ator, corpo, peca, solta, folhas, outros, URL0, n2, /* gerador das folhas: */ _cel: n => { Formas_cel = n; }, _folha: folha, cena: (c, f, troca, n, p, t, fim) => { if (!fim) troca(); }, get texB() { return texB(); } };
})();
