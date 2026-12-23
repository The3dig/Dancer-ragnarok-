// =====================================================================
//  🌫️ Ar dos mapas (24/12): lençol de névoa que acompanha o relevo em volta do herói, colunas de fumaça e serras.
//   - Neblina.lencol(grupo, { altura(x,z), dens(x,z), Y: [alturas], cor: 'vec3 em GLSL', forca }) → { poe(), U, m }
//   - Neblina.fumaca(grupo, [[x, y, z, largura, altura, longe(0/1), brasa(0..1)], ...])           → uma malha só
//   - Neblina.serra(cx, cz, rx, rz, base, variação, pontos, semente, tom, norte)                 → geometria com cor
//  TEMPO: chamar Neblina.TEMPO.value = time uma vez por quadro no mapa que usa.
// =====================================================================
'use strict';
const Neblina = (() => {
  const TEMPO = { value: 0 }, V2 = THREE.Vector2;
  function lencol(G, { altura, dens, Y, cor, forca = 0.6, perto = 0.3 }) {
    const N = TOUCH ? 22 : 30, R = TOUCH ? 34 : 42, n1 = N + 1, nV = n1 * n1, pos = new Float32Array(nV * Y.length * 3), aD = new Float32Array(nV * Y.length * 2), ind = [], cel = 2 * R / N, H = new Float32Array(nV), D = new Float32Array(nV);
    Y.forEach((_, k) => { const b = k * nV; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = b + j * n1 + i; ind.push(a, a + n1, a + 1, a + 1, a + n1, a + n1 + 1); } });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('aD', new THREE.BufferAttribute(aD, 2).setUsage(THREE.DynamicDrawUsage)); g.setIndex(ind);
    const U = { tD: { value: DETAIL }, t: TEMPO, c: { value: new V2() }, hor: skyMat.uniforms.horizon };
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, side: THREE.DoubleSide,
      vertexShader: 'attribute vec2 aD; uniform vec2 c; uniform float t; varying vec2 vW; varying vec2 vD; varying float vR; void main(){ vec3 p = position; p.y += .1 * sin(p.x * .31 + t * .5) * cos(p.z * .27 - t * .37); vW = p.xz; vD = aD; vR = length(p.xz - c); gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }',
      fragmentShader: `uniform sampler2D tD; uniform float t; uniform vec3 hor; varying vec2 vW; varying vec2 vD; varying float vR;
        void main(){ vec2 u = vW * .021 + vD.y * .37; float a = texture2D(tD, u + vec2(t * .0075, t * .004)).r; u += (a - .5) * .16; float b = texture2D(tD, u * 2.6 - vec2(t * .011, -t * .006)).r;
          float n = smoothstep(.62, 1.16, a + b * .85 - .08 * vD.y), f = n * vD.x * (1. - smoothstep(${(R * 0.5).toFixed(1)}, ${R.toFixed(1)}, vR)) * (${forca.toFixed(2)} - .1 * vD.y) * (${perto.toFixed(2)} + ${(1 - perto).toFixed(2)} * smoothstep(1.5, 10., vR));
          gl_FragColor = vec4(${cor}, f);
          #include <tonemapping_fragment>
          #include <encodings_fragment>
        }` })); m.frustumCulled = false; m.renderOrder = 3; G.add(m); let gx = 1e9, gz = 1e9;
    return { m, U, poe() { U.c.value.set(P.x, P.z); const x0 = Math.round(P.x / cel) * cel, z0 = Math.round(P.z / cel) * cel; if (x0 === gx && z0 === gz) return; gx = x0; gz = z0;
      for (let j = 0; j < n1; j++) for (let i = 0; i < n1; i++) { const x = x0 + i * cel - R, z = z0 + j * cel - R, k = j * n1 + i; H[k] = altura(x, z); D[k] = dens(x, z); }
      Y.forEach((y, k) => { for (let i = 0; i < nV; i++) { const q = (k * nV + i) * 3; pos[q] = x0 + (i % n1) * cel - R; pos[q + 1] = H[i] + y; pos[q + 2] = z0 + Math.floor(i / n1) * cel - R; aD[(k * nV + i) * 2] = D[i]; aD[(k * nV + i) * 2 + 1] = k; } }); g.attributes.position.needsUpdate = true; g.attributes.aD.needsUpdate = true; } };
  }
  /* colunas de fumaça: quadros em pé que giram para a câmera; sobem, abrem e se inclinam com o vento */
  function fumaca(G, L) {
    const q = new THREE.PlaneGeometry(1, 1, 1, 7).translate(0, 0.5, 0), g = new THREE.InstancedBufferGeometry(); g.index = q.index; g.setAttribute('position', q.attributes.position); g.setAttribute('uv', q.attributes.uv); g.instanceCount = L.length;
    g.setAttribute('iP', new THREE.InstancedBufferAttribute(new Float32Array(L.flatMap(l => l.slice(0, 3))), 3)); g.setAttribute('iS', new THREE.InstancedBufferAttribute(new Float32Array(L.flatMap((l, i) => [l[3], l[4], l[5] || 0, l[6] || 0])), 4)); g.setAttribute('iF', new THREE.InstancedBufferAttribute(new Float32Array(L.map((_, i) => i * 0.37 % 1 + i)), 1));
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { tD: { value: DETAIL }, t: TEMPO, hor: skyMat.uniforms.horizon }, transparent: true, depthWrite: false, side: THREE.DoubleSide,
      vertexShader: `attribute vec3 iP; attribute vec4 iS; attribute float iF; uniform float t; varying vec2 vU; varying vec3 vI; varying float vL; void main(){ vec3 d = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]); d.y = 0.; d = normalize(d); float y = uv.y; vec3 p = iP + d * position.x * iS.x * (.32 + 1.1 * y) + vec3(.62, 0., .3) * iS.y * .34 * y * y + d * sin(y * 5. + t * .3 + iF * 9.) * iS.x * .12 * y; p.y += y * iS.y; vU = uv; vI = vec3(iF, iS.z, iS.w); vec4 v = viewMatrix * vec4(p, 1.); vL = -v.z; gl_Position = projectionMatrix * v; }`,
      fragmentShader: `uniform sampler2D tD; uniform float t; uniform vec3 hor; varying vec2 vU; varying vec3 vI; varying float vL;
        void main(){ float v = mix(.13, .035, vI.y), a = texture2D(tD, vec2(vU.x * .42 + vI.x * .31, vU.y * .55 - t * v * .5)).r, b = texture2D(tD, vec2(vU.x * .9 - vI.x * .17 + (a - .5) * .3, vU.y * 1.3 - t * v)).r, x = abs(vU.x - .5) * 2.;
          float n = smoothstep(.34, .86, a * .62 + b * .5 - x * .42 - vU.y * .13), f = n * smoothstep(1., .5, vU.y) * smoothstep(1., .62, x) * smoothstep(0., .05, vU.y); vec3 c = mix(vec3(.020, .016, .018), vec3(.075, .062, .064), b); c += vec3(1., .30, .06) * vI.z * exp(-vU.y * mix(9., 16., vI.y)) * (.35 + a); float l = mix(smoothstep(30., 120., vL), .55, vI.y); c = mix(c, hor, l * .72);
          gl_FragColor = vec4(c, f * mix(.82, .78, vI.y) * mix(1. - smoothstep(70., 120., vL), 1., vI.y));
          #include <tonemapping_fragment>
          #include <encodings_fragment>
        }` })); m.frustumCulled = false; m.renderOrder = 2; G.add(m); return m;
  }
  /* serra em volta do mapa: cristas quebradas; a cor (1 embaixo, 'tom' no alto) multiplica a cor do horizonte */
  function serra(cx, cz, rx, rz, hb, hv, n, sem, tom, norte = 0) {
    const fr = (x, s) => { const i = Math.floor(x), f = x - i, r = q => { const w = Math.sin(q * 127.1 + s * 311.7) * 43758.5453; return w - Math.floor(w); }; return r(i) + (r(i + 1) - r(i)) * f; }, P2 = [], C = [], I = [], m1 = 5;
    for (let i = 0; i <= n; i++) { const u = i % n, a = u / n * Math.PI * 2, pico = Math.pow(fr(u * 0.16, sem), 1.3) * 0.62 + fr(u * 0.43, sem + 1) * 0.26 + fr(u * 0.97, sem + 2) * 0.12, alt = (hb + hv * pico) * (1 - norte * Math.pow(Math.max(0, -Math.sin(a)), 3));
      for (let j = 0; j < m1; j++) { const f = [0, 0.3, 0.55, 0.8, 1][j], q = fr(u * 1.7 + j * 9, sem + 5) - 0.5, r = 1 - f * 0.05 + q * 0.02 * (j ? 1 : 0); P2.push(cx + Math.cos(a) * rx * r, -30 + (alt + 30) * f, cz + Math.sin(a) * rz * r); const k = 1 - (1 - tom) * Math.pow(f, 0.8) + q * 0.1 * f; C.push(k, k * (1 - 0.02 * f), k * (1 + 0.03 * f)); } }
    for (let i = 0; i < n; i++) for (let j = 0; j < m1 - 1; j++) { const a = i * m1 + j, b = a + m1; I.push(a, a + 1, b, b, a + 1, b + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P2, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); return g;
  }
  return { TEMPO, lencol, fumaca, serra };
})();
