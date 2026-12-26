// =====================================================================
//  💀 O andar vivo das Catacumbas (24/12): levanta os trechos que estão à vista, joga fora os que ficaram longe e cuida do
//  que se mexe (fogo das tochas e velas, água das gárgulas, névoa rente ao chão). Criado para o jogo, não está no livro.
//   Cata3D.andar(planta) → { PL, G, agora(x, z), update(dt, x, z), tochas(), fim() }   (x e z contados do meio do andar)
// =====================================================================
'use strict';
(() => {
  const { CEL, MC, PIL, PEDRA, U, planta, cela } = Cata3D, PI = Math.PI, LEVE = TOUCH;

  // ---------------- fogo: todas as chamas do andar num desenho só (quadros que olham para a câmera)
  /* tipos: 0 tocha e braseiro, 1 vela, 2 olhos no escuro, 3 clarão, 4 luz que cai do alto */
  const matC = new THREE.ShaderMaterial({ uniforms: { t: U.uT }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    vertexShader: `attribute vec3 iP; attribute vec4 iS; attribute vec3 iC; uniform float t; varying vec2 q; varying vec3 c; varying vec3 d;
      void main(){ vec4 o = modelViewMatrix * vec4(iP, 1.); float tp = iS.z, h = tp < .5 ? 3.6 : tp < 1.5 ? 4.4 : tp < 2.5 ? 1. : tp < 3.5 ? 1.6 : 1.; q = position.xy * h; c = iC; d = vec3(tp, iS.w, -o.z);
        if (tp > 3.5) { vec3 dir = vec3(viewMatrix[0][0], 0., viewMatrix[2][0]); vec3 w = iP + normalize(dir) * position.x * iS.x + vec3(0., (position.y + .5) * iS.y, 0.); gl_Position = projectionMatrix * modelViewMatrix * vec4(w, 1.); return; }
        float up = tp < 1.5 ? .42 : 0.; vec3 cima = normalMatrix * vec3(0., 1., 0.); cima = normalize(mix(vec3(0., 1., 0.), cima, .75)); o.xyz += vec3(1., 0., 0.) * q.x * iS.x + cima * (q.y + up) * iS.y; o.xyz *= 1. - min(.03, .55 / max(1., -o.z)); gl_Position = projectionMatrix * o; }`,
    fragmentShader: `uniform float t; varying vec2 q; varying vec3 c; varying vec3 d;
      float h2(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); } float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h2(i), h2(i + vec2(1., 0.)), f.x), mix(h2(i + vec2(0., 1.)), h2(i + vec2(1., 1.)), f.x), f.y); }
      void main(){ float some = exp(-d.z * d.z * .00016); vec3 r;
        if (d.x < 1.5) { float y = q.y + .5, viva = d.x < .5 ? 1. : .35, tt = t * (d.x < .5 ? 2.6 : 1.4) + d.y * 7.; float x = q.x + ((n2(vec2(q.x * 2.2 + d.y, y * 2.1 - tt)) - .5) * .62 + (n2(vec2(q.x * 5., y * 4.6 - tt * 1.7)) - .5) * .3) * max(0., y) * viva;
          float w = .46 * smoothstep(-.12, .28, y) * pow(max(0., 1.04 - y), .72), f = smoothstep(1., .25, abs(x) / max(.001, w)) * step(-.12, y) * smoothstep(1.05, .7, y), nu = smoothstep(.72, .05, abs(x) / max(.001, w * .8)) * smoothstep(.8, .1, y);
          float p = .9 + .1 * sin(t * 9. + d.y * 20.) * viva; r = c * f * 1.15 + mix(c, vec3(1., .93, .74), .72) * nu * 1.25 + c * exp(-dot(q, q) * (d.x < .5 ? 1.05 : .9)) * (d.x < .5 ? .30 : .20) * p; float b = max(0., 1. - length(q) / (d.x < .5 ? 1.8 : 2.2)); r *= min(1., b * 3.); }
        else if (d.x < 2.5) { float ab = step(.12, abs(sin(t * .37 + d.y * 9.) * sin(t * .23 + d.y * 4.))) ; vec2 a = vec2(abs(q.x) - .3, q.y) * vec2(3.2, 1.2); r = c * smoothstep(.34, .1, length(a)) * ab * 2.2; }
        else if (d.x < 3.5) { r = c * exp(-dot(q, q) * 3.) * (.62 + .06 * sin(t * 1.3 + d.y * 5.)) * smoothstep(.8, .55, length(q)); }
        else { float x = abs(q.x) * 2., y = q.y + .5, l = mix(.62, .2, y); r = c * smoothstep(l, 0., x) * (.03 + .05 * y) * (.75 + .5 * n2(vec2(q.x * 9., t * .13))) * smoothstep(0., .12, y); }
        gl_FragColor = vec4(r * some, 1.);
        #include <tonemapping_fragment>
        #include <encodings_fragment>
      }` });

  // ---------------- água que cai da boca das gárgulas
  const matA = new THREE.ShaderMaterial({ uniforms: { t: U.uT, c: { value: new THREE.Color(1, 1, 1) } }, transparent: true, depthWrite: false, side: THREE.DoubleSide,
    vertexShader: 'attribute vec4 iP; attribute vec2 iS; varying vec2 u; varying float l; void main(){ float y = 1. - uv.y, a = iP.w; vec3 p = vec3(position.x * iS.x * (1. + .5 * y), 0., 0.); p.z += .55 * sqrt(y); p.y = -y * iS.y; p = vec3(p.x * cos(a) + p.z * sin(a), p.y, p.z * cos(a) - p.x * sin(a)); vec4 v = modelViewMatrix * vec4(iP.xyz + p, 1.); u = vec2(uv.x * iS.x, y * iS.y); l = -v.z; gl_Position = projectionMatrix * v; }',
    fragmentShader: `uniform float t; uniform vec3 c; varying vec2 u; varying float l; float h2(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); } float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h2(i), h2(i + vec2(1., 0.)), f.x), mix(h2(i + vec2(0., 1.)), h2(i + vec2(1., 1.)), f.x), f.y); }
      void main(){ float a = n2(vec2(u.x * 9., u.y * .9 - t * 3.4)), b = n2(vec2(u.x * 23., u.y * 2.2 - t * 6.)), f = smoothstep(.28, .8, a * .7 + b * .45); vec3 r = mix(c * .04, c * .30 + .05, f); gl_FragColor = vec4(r, (.30 + .5 * f) * exp(-l * l * .0002));
        #include <tonemapping_fragment>
        #include <encodings_fragment>
      }` });

  // ---------------- listas: um desenho para todas as chamas (ou quedas d'água) de um lugar. poe(lista) troca tudo
  function lista(q, max, attrs, mat, ordem, uv, escreve) {
    const g = new THREE.InstancedBufferGeometry(); g.index = q.index; g.setAttribute('position', q.attributes.position); if (uv) g.setAttribute('uv', q.attributes.uv); for (const [n, t] of attrs) g.setAttribute(n, new THREE.InstancedBufferAttribute(new Float32Array(max * t), t).setUsage(THREE.DynamicDrawUsage)); g.instanceCount = 0;
    const m = new THREE.Mesh(g, mat); m.frustumCulled = false; m.renderOrder = ordem; m.visible = false; m.userData._nc = false;
    return { m, max, poe(L, x = 0, z = 0) { let n = 0; for (const o of L) { if (n >= max) break; escreve(g.attributes, o, n++, x, z); } this.fecha(n); }, junta(o, n, x, z) { if (n < max) escreve(g.attributes, o, n, x, z); }, fecha(n) { n = Math.min(n, max); g.instanceCount = n; m.visible = n > 0; for (const [a] of attrs) g.attributes[a].needsUpdate = true; } };
  }
  const _c = new THREE.Color();
  /* chama: [x, y, z, largura, altura, cor, tipo] */
  const fogos = max => lista(new THREE.PlaneGeometry(1, 1), max, [['iP', 3], ['iS', 4], ['iC', 3]], matC, 6, false, (A, h, n, x, z) => { A.iP.array.set([x + h[0], h[1], z + h[2]], n * 3); A.iS.array.set([h[3], h[4], h[6], (n * .618) % 1], n * 4); _c.setHex(h[5]); A.iC.array.set([_c.r ** 1.25, _c.g ** 1.25, _c.b ** 1.25], n * 3); });
  /* queda d'água: [x, y, z, giro, largura, altura] */
  const aguas = max => lista(new THREE.PlaneGeometry(1, 1, 1, 6).translate(0, .5, 0), max, [['iP', 4], ['iS', 2]], matA, 4, true, (A, w, n, x, z) => { A.iP.array.set([x + w[0], w[1], z + w[2], w[3]], n * 4); A.iS.array.set([w[4], w[5]], n * 2); });
  let BR = null; const tela = { brilho: () => { if (BR) return BR; const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), q = g.createRadialGradient(32, 32, 1, 32, 32, 31); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(.3, 'rgba(255,255,255,.5)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); return BR = new THREE.CanvasTexture(c); } };

  // ---------------- o andar
  function andar(PL) {
    const { GN } = PL, G = new THREE.Group(), feitas = new Map(), M2 = PL.MEIO; let obra = null, tl = 0, sujo = false, vis = new Map(), dono = [];
    const fg = fogos(700), ag = aguas(40); G.add(fg.m, ag.m); matA.uniforms.c.value.setRGB(...PL.corT.map(v => .35 + .4 * v));
    const id = (i, j) => i * 100 + j, dist = (c, x, z) => Math.hypot(Math.max(0, Math.abs(x - c.x) - MC), Math.max(0, Math.abs(z - c.z) - MC));
    /* quais trechos se enxergam daqui: raios que atravessam só os arcos abertos */
    function olha(x, z, yaw, abre, n, alcance = 104) {
      const V = new Map(); for (let q = 0; q < n; q++) { const a = yaw + (q / (n - 1) - .5) * abre, dx = Math.sin(a), dz = Math.cos(a); let px = x + M2, pz = z + M2, i = Math.floor(px / CEL), j = Math.floor(pz / CEL), d = 0;
        for (let s = 0; s < 9; s++) { if (i < 0 || j < 0 || i >= GN || j >= GN) break; const c = PL.cel[i][j], h = id(i, j); if (!(V.get(h) <= d)) V.set(h, d); const tx = dx > 0 ? ((i + 1) * CEL - px) / dx : dx < 0 ? (i * CEL - px) / dx : 1e9, tz = dz > 0 ? ((j + 1) * CEL - pz) / dz : dz < 0 ? (j * CEL - pz) / dz : 1e9, t = Math.min(tx, tz); px += dx * t; pz += dz * t; d += t; if (d > alcance) break;
          const pelo = tx < tz, l = pelo ? (dx > 0 ? 'l' : 'o') : dz > 0 ? 's' : 'n', m = pelo ? pz - j * CEL - MC : px - i * CEL - MC; if (c.fech[l] || Math.abs(m) > MC - 2.2) break; if (pelo) i += dx > 0 ? 1 : -1; else j += dz > 0 ? 1 : -1; } }
      return V;
    }
    function pronta(c, r) { const O = { c, uso: performance.now(), m: [] }; for (const n of ['grande', 'miudo']) if (r[n]) { const m = new THREE.Mesh(r[n], PEDRA); m.position.set(c.x, 0, c.z); m.receiveShadow = false; m.userData._nc = false; m.matrixAutoUpdate = false; m.updateMatrix(); G.add(m); O[n] = m; } feitas.set(id(c.i, c.j), O); sujo = true; }
    const comeca = c => ({ c, g: cela(PL, c.i, c.j) });
    function trabalha(ms) { const t0 = performance.now(); while (performance.now() - t0 < ms) { if (!obra) return; const r = obra.g.next(); if (r.done) { pronta(obra.c, r.value); obra = null; return; } } }
    /* fogo e água: só dos trechos prontos */
    function acende() { sujo = false; let n = 0, a = 0; dono = []; for (const o of feitas.values()) { const c = o.c, q = c.L; for (const h of q.chama) fg.junta(h, n++, c.x, c.z); for (const w of q.agua) ag.junta(w, a++, c.x, c.z); for (const t of q.tocha) dono.push({ x: c.x + t[0], y: t[1], z: c.z + t[2] }); } fg.fecha(n); ag.fecha(a); }
    function solta(h) { const o = feitas.get(h); if (!o) return; for (const n of ['grande', 'miudo']) if (o[n]) { G.remove(o[n]); o[n].geometry.dispose(); } feitas.delete(h); sujo = true; }
    /* no instante da chegada (tela escura): levanta de uma vez o que se vê dali */
    function agora(x, z, longe = 46) { const V = olha(x, z, 0, PI * 2, 48, longe), F = [...V.entries()].sort((a, b) => a[1] - b[1]); obra = null; for (const [h] of F) { if (feitas.has(h)) continue; const c = PL.cel[Math.floor(h / 100)][h % 100], g = cela(PL, c.i, c.j); let r = g.next(); while (!r.done) r = g.next(); pronta(c, r.value); } acende(); }
    function update(dt, x, z, cx, cz, yaw, fov) {
      U.uT.value = time % 1000; const agr = performance.now();
      { vis = olha(Math.max(-M2 + .1, Math.min(M2 - .1, cx)), Math.max(-M2 + .1, Math.min(M2 - .1, cz)), yaw, Math.min(PI * 2, fov + .5), 56); for (const h of olha(x, z, 0, PI * 2, 12, 20).keys()) if (!vis.has(h)) vis.set(h, 10); for (const h of vis.keys()) { const o = feitas.get(h); if (o) o.uso = agr; } }
      for (const [h, o] of feitas) { const v = agr - o.uso < 420, d = dist(o.c, x, z); if (o.grande) o.grande.visible = v && d < 100; if (o.miudo) o.miudo.visible = v && d < (LEVE ? 36 : 52); }
      if (!obra) { let m = null, md = 1e9; for (const [h, d] of vis) if (!feitas.has(h) && d < md) { md = d; m = h; } if (m === null && (tl -= dt) <= 0) { tl = .25; for (const l of PL.cel) for (const c of l) { const h = id(c.i, c.j), d = dist(c, x, z); if (d < 62 && d + 40 < md && !feitas.has(h)) { md = d + 40; m = h; } } } if (m !== null) obra = comeca(PL.cel[Math.floor(m / 100)][m % 100]); }
      trabalha(LEVE ? 4.5 : 7); for (const [h, o] of feitas) if (agr - o.uso > 6000 && dist(o.c, x, z) > 96) { solta(h); break; } if (sujo) acende();
    }
    return { PL, G, agora, update, olha, tochas: () => dono, get prontas() { return feitas.size; }, get vendo() { let n = 0; for (const o of feitas.values()) if (o.grande.visible) n++; return n; }, feitas, fim() { for (const h of [...feitas.keys()]) solta(h); obra = null; for (const q of [fg, ag]) q.m.geometry.dispose(); } };
  }
  Object.assign(Cata3D, { andar, matC, matA, fogos, aguas, tela });
})();
