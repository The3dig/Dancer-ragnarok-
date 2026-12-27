// =====================================================================
//  🟣 A Cratera do Cisma e a Cidadela montadas no mapa (24/12). As contas do chão e as formas estão em
//  cisma_pecas.js. Aqui: o lugar de cada coisa, a colisão, a luz roxa, os cristais que flutuam e o raio.
//  Carrega logo depois do tower.js, antes das barracas e dos moradores (eles desviam do que já está no chão).
// =====================================================================
'use strict';
const Cisma = (() => {
  const C3 = Cisma3D, { CR, TEMPO, PONTES, fendaX, fendaW, fendaD } = C3, PI = Math.PI, rd = Pintura3D.sorteio(2412), LEVE = typeof TOUCH !== 'undefined' && TOUCH;
  const gCrat = new THREE.Group(), gCid = new THREE.Group(); scene.add(gCrat, gCid);
  /* As peças paradas são soldadas em blocos de uns 45 m (um desenho por bloco). Só são feitas quando alguém chega perto,
     uma por quadro: primeiro cada forma, depois cada bloco */
  const PECAS = [], obra = new Map(), feitas = new Map(), m0 = new THREE.Matrix4(), v0 = new THREE.Vector3(), q0 = new THREE.Quaternion(), e0 = new THREE.Euler();
  const poe = (G, nome, v, x, z, ry = 0, k = 1, lim = 3, obs = [], y = null) => {
    PECAS.push({ G, nome, v, x, z, m: new THREE.Matrix4().compose(v0.set(x, y != null ? y : groundY(x, z), z), q0.setFromEuler(e0.set(0, ry, 0)), new THREE.Vector3(k, k, k)) });
    for (const [ox, oz, r] of obs) addOb(x + (Math.cos(ry) * ox + Math.sin(ry) * oz) * k, z + (-Math.sin(ry) * ox + Math.cos(ry) * oz) * k, r * k);
  };
  function* constroi(G) {
    const L = PECAS.filter(p => p.G === G).sort((a, b) => Math.hypot(a.x - P.x, a.z - P.z) - Math.hypot(b.x - P.x, b.z - P.z)), B = new Map();
    for (const p of L) { const k = Math.floor(p.x / 46) + ',' + Math.floor((p.z + 23) / 46); if (!B.has(k)) B.set(k, []); B.get(k).push(p); }
    for (const b of B.values()) {
      const pares = []; let cx = 0, cz = 0; for (const p of b) { const c = p.nome + p.v; if (!feitas.has(c)) { feitas.set(c, C3.forma(p.nome, p.v || undefined)); yield; } pares.push([{ geometry: feitas.get(c) }, p.m]); cx += p.x / b.length; cz += p.z / b.length; }
      const d = new THREE.Matrix4().makeTranslation(-cx, 0, -cz), g = Pintura3D.soldar(pares.map(([o, m]) => [o, d.clone().multiply(m)])); g.computeBoundingSphere();
      const m = new THREE.Mesh(g, Pintura3D.LITM); m.position.set(cx, 0, cz); m.castShadow = !LEVE; m.receiveShadow = true; G.add(m); yield;
    }
  }
  const NOISE = `float hA(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); } float rA(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hA(i), hA(i + vec2(1.0, 0.0)), f.x), mix(hA(i + vec2(0.0, 1.0)), hA(i + vec2(1.0, 1.0)), f.x), f.y); }`;

  // ---------------- o chão da cratera: lajes gastas, o risco de luz que desce a espiral e as rachaduras
  const matC = new THREE.MeshLambertMaterial({ color: 0xffffff, flatShading: true });
  matC.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, { tRocha: { value: photo('rocha_clara.jpg') }, tDet: { value: DETAIL }, tFenda: { value: C3.texFenda() }, uT: TEMPO });
    sh.vertexShader = 'attribute vec4 aC; varying vec4 vC; varying vec3 vL;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vC = aC; vL = position;');
    sh.fragmentShader = `uniform sampler2D tRocha, tDet, tFenda; uniform float uT; varying vec4 vC; varying vec3 vL; ${NOISE}\n` + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      vec3 emC = vec3(0.0); { float r = length(vL.xz), th = atan(vL.x, vL.z); if (th < 0.0) th += 6.28318; float q = vC.x, li = vC.y, fora = smoothstep(16.6, 18.4, r);
        vec3 nf = normalize(cross(dFdx(vL), dFdy(vL))); float pe = smoothstep(0.75, 0.45, abs(nf.y));   /* parede do degrau */
        vec2 uv = mix(vL.xz, vec2(th * r, vL.y * 1.4), step(0.5, pe)); float g1 = dot(texture2D(tRocha, uv * 0.2).rgb, vec3(0.34)), g2 = dot(texture2D(tRocha, uv.yx * 0.071).rgb, vec3(0.34)), g3 = texture2D(tDet, vL.xz * 0.047).r;
        vec3 b = mix(vec3(0.046, 0.036, 0.072), vec3(0.215, 0.180, 0.285), smoothstep(0.10, 0.60, g1 * 0.65 + g2 * 0.35)) * (0.72 + 0.56 * g3);
        float s = th * r / 1.45 + floor(li * 5.0 - th / 6.28318 + 0.01) * 0.37, f = fract(s), jt = min(f, 1.0 - f) * 1.45, gasto = rA(vL.xz * 0.55), h = hA(vec2(floor(s), floor(li * 5.0)));
        float laje = (1.0 - pe) * (1.0 - fora) * smoothstep(3.0, 3.8, r) * smoothstep(0.30, 0.55, gasto); b *= mix(1.0, 0.80 + 0.75 * h, laje); b = mix(b, b * 0.18, laje * (1.0 - smoothstep(0.03, 0.11, jt))); b *= 1.0 + 0.75 * (1.0 - pe) * (1.0 - fora) * (smoothstep(0.10, 0.0, q) + 0.5 * smoothstep(0.62, 0.76, q)) * smoothstep(3.6, 4.4, r);   /* a quina de cada volta, gasta e clara */
        b *= mix(1.0, 0.72, pe) * (0.55 + 0.45 * li);
        float volta = li * 5.0, pulso = 0.45 + 0.55 * pow(0.5 + 0.5 * sin(volta * 6.28318 * 0.9 + uT * 1.5), 3.0), fundo = 1.0 - li;
        float risco = exp(-pow((q - ${(1 - CR.deg).toFixed(3)}) / 0.035, 2.0)) * (1.0 - fora) * smoothstep(3.6, 4.4, r) * smoothstep(0.18, 0.5, rA(vec2(th * r * 0.7, li * 9.0)));
        emC += (vec3(0.30, 0.08, 0.95) * 0.9 + vec3(0.7, 0.5, 1.0) * 0.55 * pulso) * risco * (0.55 + 0.9 * fundo) * pulso; emC += vec3(0.20, 0.05, 0.62) * exp(-max(0.0, ${(1 - CR.deg).toFixed(3)} - q) * 5.5) * (1.0 - step(0.77, q)) * 0.22 * (0.2 + fundo) * (1.0 - fora);
        vec2 fd = texture2D(tFenda, vL.xz * 0.052).rg; float bt = 0.7 + 0.3 * sin(uT * 1.4 + r * 0.5); emC += (vec3(0.26, 0.06, 0.80) * fd.g * 0.42 + vec3(0.72, 0.48, 1.0) * fd.r * 0.9) * (0.05 + 0.62 * fundo * fundo * fundo + 0.28 * fora) * bt; b *= 1.0 - 0.6 * fd.r;
        emC += vec3(0.16, 0.05, 0.42) * fundo * fundo * fundo * 0.9;
        diffuseColor.rgb = b; }`).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += emC;');
  };
  const chaoC = new THREE.Mesh(C3.malhaCratera(LEVE ? 110 : 168), matC); chaoC.position.set(CR.x, 0.015, CR.z); chaoC.receiveShadow = true; gCrat.add(chaoC);

  // o olho: o anel de luz do desenho, girando sobre o buraco do Abismo
  const VS = 'varying vec3 vL; void main(){ vL = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
  const olho = new THREE.Mesh(new THREE.CircleGeometry(3.45, 48).rotateX(-PI / 2), new THREE.ShaderMaterial({ uniforms: { uT: TEMPO }, transparent: true, depthWrite: false, vertexShader: VS, fragmentShader: `uniform float uT; varying vec3 vL; ${NOISE}
    void main(){ float r = length(vL.xz), a = atan(vL.x, vL.z), l = log(r + 0.09); float g = 0.5 + 0.5 * sin(a * 3.0 + l * 8.0 + uT * 1.8), h = 0.5 + 0.5 * sin(a * 5.0 + l * 11.0 + uT * 1.1), n = rA(vec2(a * 2.4 + l * 5.0 + uT * 0.6, r * 3.0));
      float anel = exp(-pow((r - 1.78) / 0.12, 2.0)) + 0.6 * exp(-pow((r - 2.62) / 0.06, 2.0)) + 0.5 * exp(-pow((r - 1.12) / 0.05, 2.0)), poco = smoothstep(0.55, 1.5, r);
      vec3 c = mix(vec3(0.006, 0.0, 0.016), vec3(0.30, 0.08, 0.92), g * (0.35 + 0.65 * h) * poco * (0.5 + n * 0.7)); c += vec3(0.80, 0.60, 1.0) * anel * (0.85 + 0.25 * sin(uT * 2.1)) + vec3(0.42, 0.14, 1.0) * exp(-abs(r - 1.78) * 2.6) * 0.55;
      gl_FragColor = vec4(c, 1.0 - smoothstep(2.9, 3.4, r));
      #include <tonemapping_fragment>
      #include <encodings_fragment>
    }` })); olho.position.set(CR.x, -CR.fundo + 0.1, CR.z); olho.renderOrder = 1; gCrat.add(olho);
  // coluna de luz que se vê de longe
  const facho = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 2.2, 20, 28, 1, true), new THREE.ShaderMaterial({ uniforms: { uT: TEMPO, uN: { value: 0 } }, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, vertexShader: 'varying vec3 vL; varying vec3 vN2; varying vec3 vV; void main(){ vL = position; vec4 m = modelViewMatrix * vec4(position, 1.0); vN2 = normalize(normalMatrix * normal); vV = normalize(-m.xyz); gl_Position = projectionMatrix * m; }', fragmentShader: `uniform float uT, uN; varying vec3 vL, vN2, vV; ${NOISE}
    void main(){ float y = vL.y / 20.0 + 0.5, a = atan(vL.x, vL.z), f = rA(vec2(a * 5.0, vL.y * 0.22 - uT * 0.8)) * rA(vec2(a * 9.0 + 3.0, vL.y * 0.1 - uT * 0.5)), b = pow(abs(dot(normalize(vN2), vV)), 1.6); gl_FragColor = vec4(vec3(0.42, 0.16, 1.0) * (0.12 + f * 0.9) * pow(1.0 - y, 1.7) * smoothstep(0.0, 0.06, y) * b * (0.55 + 0.5 * uN), 1.0); }` })); facho.position.set(CR.x, -CR.fundo + 10, CR.z); facho.renderOrder = 4; gCrat.add(facho);

  // pedras soltas na beira de cada volta
  { const L = [], m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    for (let k = 0; k < CR.N; k++) for (let j = 0, n = Math.round(10 + k * 8); j < n; j++) { if (rd() < 0.5) continue; const t = (j + rd() * 0.6) / n, p = (k + 1 + t) / CR.N; if (p > 1.02) continue; const th = t * 2 * PI, r = CR.olho + p * (CR.R - CR.olho) - 0.12, x = CR.x + Math.sin(th) * r, z = CR.z + Math.cos(th) * r, s = 0.55 + rd() * 0.75; L.push([x, C3.crateraY(x + Math.sin(th) * 0.4, z + Math.cos(th) * 0.4) - 0.04 + rd() * 0.09, z, th + (rd() - 0.5) * 0.5, s, (rd() - 0.5) * 0.35]); }
    const im = new THREE.InstancedMesh(C3.forma('laje'), Pintura3D.LITM, L.length); L.forEach(([x, y, z, ry, s, rx], i) => im.setMatrixAt(i, m4.compose(new THREE.Vector3(x, y, z), q.setFromEuler(e.set(rx, ry, rx * 0.7)), new THREE.Vector3(s * 1.25, s, s)))); im.receiveShadow = true; im.frustumCulled = false; gCrat.add(im); }

  // ---------------- as ruínas em volta da cratera (arco por onde se entra, torres, colunas)
  const PIL = [[-2.9, 0, 0.85], [2.9, 0, 0.85]];
  poe(gCrat, 'arco', 0, CR.x + 1.5, CR.z + 22.2, 0.06, 1.05, 3, PIL); poe(gCrat, 'arco', 1, CR.x - 21.5, CR.z + 4.5, PI / 2 - 0.25, 0.9, 3, PIL);
  poe(gCrat, 'monolito', 0, CR.x + 20.5, CR.z + 12.5, 0.7, 1.15, 3, [[0, 0, 1.7]]); poe(gCrat, 'monolito', 0, CR.x - 14.5, CR.z + 20.5, 2.3, 0.85, 3, [[0, 0, 1.7]]); poe(gCrat, 'monolito', 1, CR.x + 15, CR.z - 17.5, 1.9, 1.1, 3, [[0, 0, 1.8]]); poe(gCrat, 'monolito', 2, CR.x + 21.5, CR.z + 1, PI / 2, 1, 3, [[-1.55, 0, 0.85], [1.55, 0, 0.85]]);
  for (const [a, r, v, k] of [[0.42, 20.4, 0, 0.95], [0.95, 19.4, 1, 1], [1.32, 20, 2, 0.95], [2.0, 19.6, 1, 0.9], [2.42, 20, 0, 0.85], [4.35, 20.2, 2, 1], [4.95, 20.6, 1, 1.05], [5.35, 20, 0, 1], [5.8, 21, 1, 0.9]]) { const x = CR.x + Math.sin(a) * r, z = CR.z + Math.cos(a) * r; if (Math.hypot(x + 36, z + 80) < 7 || Math.hypot(x - 4, z + 74) < 3 || Math.abs(z) > 85) continue; poe(gCrat, 'coluna', v, x, z, a + (v === 2 ? 1.2 : rd() * 3), k, 3, v === 2 ? [[-1.7, 0, 0.7], [0, 0, 0.7], [1.7, 0, 0.7]] : [[0, 0, 0.85]]); }

  // ---------------- a fenda da Cidadela
  const Z0 = -86, Z1 = 86, NZ = LEVE ? 150 : 230;
  { const pos = [], cor = [], ind = [], PF = [[0.05, -0.26, 0.17], [-0.25, 0.06, 0.20], [-0.8, 0.34, 0.12], [-1.6, 0.22, 0.09], [-2.7, 0.56, 0.08], [-4.0, 0.42, 0.10], [-5.6, 0.74, 0.20], [-7.2, 0.66, 0.6], [-8.8, 1.0, 1.2]], n = PF.length, rb = Pintura3D.sorteio(88);
    for (const s of [-1, 1]) { const b = pos.length / 3; for (let i = 0; i <= NZ; i++) { const z = Z0 + (Z1 - Z0) * i / NZ, xf = fendaX(z), w = fendaW(z), topo = height(xf + s * (w + 0.6), z);
        for (let k = 0; k < n; k++) { const [y, o, l] = PF[k], j = k ? (rb() - 0.5) * 0.55 : (rb() - 0.5) * 0.12, off = Math.min(o + j, w * 0.82); pos.push(xf + s * (w - off), y + (k ? (rb() - 0.5) * 0.35 : 0) + topo * (k < 2 ? 1 : 0.6), z + (rb() - 0.5) * 0.5); const v = 0.8 + rb() * 0.4, f = Math.max(0, (k - 4) / 4); cor.push(l * v * (0.62 + 0.55 * f), l * v * (0.52 - 0.18 * f), l * v * (0.86 + 0.9 * f)); }
        if (i < NZ) for (let k = 0; k < n - 1; k++) { const p = b + i * n + k, q = p + 1, r = p + n, t = r + 1; if (s < 0) ind.push(p, q, r, q, t, r); else ind.push(p, r, q, q, r, t); } } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3)); g.setIndex(ind); g.computeVertexNormals();
    const par = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, emissive: 0xffffff, side: THREE.DoubleSide })); par.material.onBeforeCompile = sh => { sh.vertexShader = 'varying vec3 vW3;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vW3 = position;'); sh.uniforms.uT = TEMPO; sh.uniforms.tRocha = { value: photo('rocha_clara.jpg') }; sh.fragmentShader = 'varying vec3 vW3; uniform float uT; uniform sampler2D tRocha;\n' + sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb *= 0.25 + 2.6 * dot(texture2D(tRocha, vec2(vW3.z * 0.22, vW3.y * 0.34)).rgb, vec3(0.34));').replace('#include <emissivemap_fragment>', 'float fu = 1.0 - smoothstep(-8.0, -2.2, vW3.y); totalEmissiveRadiance = vColor * fu * (0.5 + 0.1 * sin(uT * 1.3)) + vec3(0.12, 0.03, 0.38) * fu * fu;'); }; gCid.add(par);
    /* o rio de luz no fundo e a bruma que sobe */
    const fita = (y0, y1, dx, larg) => { const p = [], u = [], id = []; for (let i = 0; i <= NZ; i++) { const z = Z0 + (Z1 - Z0) * i / NZ, xf = fendaX(z), w = fendaW(z); if (larg) { p.push(xf - w, y0, z, xf + w, y0, z); u.push(0, z, 1, z); } else { p.push(xf + dx * w, y0, z, xf + dx * w * 0.6, y1, z); u.push(0, z, 1, z); } if (i < NZ) id.push(i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 1, i * 2 + 2, i * 2 + 3); } const g2 = new THREE.BufferGeometry(); g2.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g2.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g2.setIndex(id); return g2; };
    const VU = 'varying vec2 vU; varying float vD; void main(){ vU = uv; vec4 m = modelViewMatrix * vec4(position, 1.0); vD = -m.z; gl_Position = projectionMatrix * m; }';
    const rio = new THREE.Mesh(fita(-7.9, 0, 0, true), new THREE.ShaderMaterial({ uniforms: { uT: TEMPO }, side: THREE.DoubleSide, vertexShader: VU, fragmentShader: `varying vec2 vU; varying float vD; uniform float uT; ${NOISE} void main(){ vec2 p = vec2(vU.x * 3.2, vU.y * 0.55 - uT * 0.55); float a = rA(p + rA(p * 1.7 - uT * 0.3) * 1.6), v = exp(-pow((a - 0.5) / 0.07, 2.0)); vec3 c = mix(vec3(0.10, 0.02, 0.34), vec3(0.42, 0.12, 1.0), a) + vec3(0.85, 0.66, 1.0) * v * 0.9; gl_FragColor = vec4(c, 1.0);
      #include <tonemapping_fragment>
      #include <encodings_fragment>
      }` })); gCid.add(rio);
    const brM = new THREE.ShaderMaterial({ uniforms: { uT: TEMPO }, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, vertexShader: VU, fragmentShader: `varying vec2 vU; varying float vD; uniform float uT; ${NOISE} void main(){ float n = rA(vec2(vU.y * 0.42, vU.x * 2.0 - uT * 0.35)) * rA(vec2(vU.y * 1.3 + 7.0, vU.x * 3.0 - uT * 0.6)); gl_FragColor = vec4(vec3(0.36, 0.12, 0.95) * n * pow(1.0 - vU.x, 1.5) * smoothstep(0.0, 0.12, vU.x) * 0.95 * smoothstep(1.5, 8.0, vD), 1.0); }` });
    for (const dx of [-0.55, 0.55]) { const br = new THREE.Mesh(fita(-5.5, 3.4, dx, false), brM); br.renderOrder = 4; gCid.add(br); }
    /* pedras quebradas na beirada */
    const L = [], im = m => m, m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(); for (const s of [-1, 1]) for (let z = -83; z < 83; z += 0.85 + rd() * 1.25) { if (PONTES.some(p => Math.abs(z - p.z) < p.m + 0.7)) continue; const x = fendaX(z) + s * (fendaW(z) + 0.12 + rd() * 0.6), k = 0.22 + rd() * rd() * 0.75; L.push([x, height(fendaX(z) + s * (fendaW(z) + 1), z) + k * 0.12, z, k]); }
    const geoP = [C3.forma('laje')], ip = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1, 0), new THREE.MeshLambertMaterial({ color: 0xffffff, flatShading: true }), L.length); L.forEach(([x, y, z, k], i) => { ip.setMatrixAt(i, m4.compose(new THREE.Vector3(x, y, z), q.setFromEuler(e.set(rd() * 3, rd() * 6, rd() * 3)), new THREE.Vector3(k * 1.2, k * 0.8, k))); ip.setColorAt(i, new THREE.Color().setHSL(0.74, 0.15, 0.13 + rd() * 0.13)); }); ip.castShadow = !LEVE; ip.receiveShadow = true; ip.frustumCulled = false; gCid.add(ip); }

  // ---------------- a entrada: ponte, portão e muralha
  const GX = 166.2, MX = 165.4; { const x = fendaX(0), ob = []; for (let i = -4; i <= 4; i++) for (const s of [-1, 1]) ob.push([i * 1.08, s * 3.25, 0.5]); poe(gCid, 'ponte', 0, x, 0, 0, 1, 5, ob, 0); }
  for (const p of PONTES.slice(1)) poe(gCid, 'travessia', 0, fendaX(p.z), p.z, 0, 1, 4, [], 0);
  poe(gCid, 'portao', 0, GX, 0, 0, 1, 6, [[0, 5.15, 2.5], [0, -5.15, 2.5], [0, 3.05, 0.6], [0, -3.05, 0.6]], 0);
  const OM = Array.from({ length: 7 }, (_, i) => [-3 + i, 0, 0.72]); for (const [z, v] of [[11.0, 0], [18.0, 1], [25.0, 0], [32.0, 2], [-11.0, 0], [-18.0, 0], [-25.0, 1], [-32.0, 2]]) poe(gCid, 'muro', v, MX, z, PI / 2 + (z < 0 ? PI : 0), 1, 4, OM);
  // a praça: o monumento dos dois irmãos, as piras e os lampiões
  const MON = { x: CIT.x, z: CIT.z }; poe(gCid, 'monumento', 0, MON.x, MON.z, 0.35, 1, 5, [[0, 0, 2.3]]);
  const vazio = (x, z, r = 1.2) => !blocked(x, z, r) && !NPCS.some(n => Math.hypot(n.x - x, n.z - z) < 2.4);
  for (const a of [0.55, 2.2, 3.75, 5.45]) { for (const r of [9.4, 10.4, 8.4, 11.2]) { const x = CIT.x + Math.sin(a) * r, z = CIT.z + Math.cos(a) * r; if (vazio(x, z)) { poe(gCid, 'pira', 0, x, z, a, 1, 3, [[0, 0, 0.8]]); break; } } }
  const LAMP = [[170.6, 3.9], [176.6, 4.2], [169.4, -7.6]]; { const ex = 0.339, ez = -0.941; for (const r of [15.2, 19.6]) for (const s of [-1, 1]) LAMP.push([CIT.x + ex * r - ez * s * 3.6, CIT.z + ez * r + ex * s * 3.6]); for (let k = 0; k < 7; k++) { const a = 0.95 + k * 0.62; LAMP.push([CIT.x + Math.sin(a) * 14.2, CIT.z + Math.cos(a) * 14.2]); } }
  const luzes = []; for (const [x, z] of LAMP) { if (!vazio(x, z, 0.5)) continue; const ry = Math.atan2(-(CIT.z - z), CIT.x - x); poe(gCid, 'lampiao', 0, x, z, ry, 1.1, 2, [[0, 0, 0.35]]); luzes.push([x + Math.cos(ry) * 0.75, groundY(x, z) + 2.88, z - Math.sin(ry) * 0.75, 2.4]); }
  for (const s of [-1, 1]) for (const e of [-1, 1]) luzes.push([fendaX(0) + e * 4.65, 2.3, s * 3.2, 2.8]);

  // ---------------- a serra de agulhas que fecha a cidade, e as ruínas nos descampados
  const AG = [[211.5, -78, 1], [203, -81, 2], [193, -80, 0], [182, -81, 1], [172, -79, 2], [212, -62, 2], [213, -47, 0], [212.5, -8, 1], [213, 8, 2], [212, 22, 0], [213, 37, 1], [211.5, 52, 2], [213, 66, 0], [209, 79, 2], [197, 80, 1], [186, 81, 0], [175, 80, 2], [168, -66, 0], [169, 66, 1], [206, -70, 0], [205, 63, 0]];
  for (const [x, z, v] of AG) if (!blocked(x, z, 1)) poe(gCid, 'agulha', v, x + (rd() - 0.5) * 2, z + (rd() - 0.5) * 2, rd() * 6, 0.85 + rd() * 0.35, 4, [[0, 0, 2.3]]);
  const RU = [['arco', 1, 178, 38, 0.3, PIL], ['monolito', 0, 192, 44, 1.2, [[0, 0, 1.7]]], ['monolito', 2, 201, 34, 0.9, [[-1.55, 0, 0.85], [1.55, 0, 0.85]]], ['coluna', 2, 184, 52, 0.5, [[-1.7, 0, 0.7], [0, 0, 0.7], [1.7, 0, 0.7]]], ['coluna', 1, 174, 50, 0, [[0, 0, 0.85]]], ['coluna', 0, 187, 60, 0, [[0, 0, 0.85]]], ['monolito', 1, 176, 63, 2, [[0, 0, 1.8]]], ['coluna', 1, 198, 55, 1, [[0, 0, 0.85]]],
    ['arco', 0, 180, -46, -0.5, PIL], ['monolito', 0, 172, -52, 2.4, [[0, 0, 1.7]]], ['coluna', 0, 186, -57, 0, [[0, 0, 0.85]]], ['coluna', 2, 178, -63, 1.1, [[-1.7, 0, 0.7], [0, 0, 0.7], [1.7, 0, 0.7]]], ['monolito', 1, 192, -66, 0.4, [[0, 0, 1.8]]], ['coluna', 1, 199, -58, 0, [[0, 0, 0.85]]], ['monolito', 2, 174, -34, 1.3, [[-1.55, 0, 0.85], [1.55, 0, 0.85]]]];
  for (const [n, v, x, z, ry, ob] of RU) if (!blocked(x, z, 1.4)) poe(gCid, n, v, x, z, ry, 0.95 + rd() * 0.2, 3, ob);

  // ---------------- moitas e árvores secas (cópias)
  function copias(G, nome, lista, som) { if (!lista.length) return; const im = new THREE.InstancedMesh(C3.forma(nome), Pintura3D.LITM, lista.length), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(); lista.forEach(([x, z, k, y = 0], i) => im.setMatrixAt(i, m4.compose(new THREE.Vector3(x, groundY(x, z) + y, z), q.setFromEuler(e.set(0, rd() * 6.28, 0)), new THREE.Vector3(k, k * (0.9 + rd() * 0.3), k)))); im.castShadow = !LEVE && !!som; im.receiveShadow = true; im.frustumCulled = false; G.add(im); }
  const espalha = (n, f, ok) => { const L = []; for (let t = 0; t < n * 14 && L.length < n; t++) { const [x, z] = f(); if (ok(x, z) && !L.some(p => Math.hypot(p[0] - x, p[1] - z) < 1.6)) L.push([x, z]); } return L; };
  const emVolta = () => { const a = rd() * 2 * PI, r = 17.8 + rd() * 10; return [CR.x + Math.sin(a) * r, CR.z + Math.cos(a) * r]; }, noErmo = () => [167 + rd() * 44, (rd() < 0.5 ? -1 : 1) * (30 + rd() * 50)], beira = () => { const z = -80 + rd() * 160; return [fendaX(z) + (rd() < 0.5 ? -1 : 1) * (fendaW(z) + 1 + rd() * 3), z]; };
  const okC = (x, z) => Math.abs(z) < 84 && !blocked(x, z, 0.7) && Math.hypot(x + 36, z + 80) > 6 && !(Math.abs(x - CR.x - 1.5) < 3.6 && z > CR.z), okE = (x, z) => !blocked(x, z, 0.8) && Math.hypot(x - TOWER.x, z - TOWER.z) > 14;
  copias(gCrat, 'moita', espalha(LEVE ? 26 : 38, emVolta, okC).map(([x, z]) => [x, z, 0.8 + rd() * 0.8])); copias(gCid, 'moita', [...espalha(LEVE ? 30 : 46, noErmo, okE), ...espalha(26, beira, (x, z) => okE(x, z) && Math.abs(z) > 5)].map(([x, z]) => [x, z, 0.8 + rd() * 0.9]));
  const sec = espalha(8, () => { const a = rd() * 2 * PI, r = 20.5 + rd() * 7; return [CR.x + Math.sin(a) * r, CR.z + Math.cos(a) * r]; }, okC).map(([x, z]) => [x, z, 0.85 + rd() * 0.5]), se2 = espalha(12, noErmo, okE).map(([x, z]) => [x, z, 0.8 + rd() * 0.6]); for (const [x, z, k] of [...sec, ...se2]) addOb(x, z, 0.4 * k); copias(gCrat, 'seca', sec, true); copias(gCid, 'seca', se2, true);

  // ---------------- cristais que flutuam: sobem, descem e giram sozinhos (na placa de vídeo)
  const matK = new THREE.MeshLambertMaterial({ color: 0x7a4ce0, emissive: 0x3c1690, flatShading: true });
  matK.onBeforeCompile = sh => { sh.uniforms.uT = TEMPO; sh.vertexShader = 'uniform float uT; varying float vK;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      { vec3 ip = instanceMatrix[3].xyz; float s = fract(sin(dot(ip.xz, vec2(12.9, 78.2))) * 437.5), a = uT * (0.25 + s * 0.5) + s * 6.28, c = cos(a), n = sin(a); transformed.xz = mat2(c, -n, n, c) * transformed.xz; transformed.y += sin(uT * (0.5 + s * 0.4) + s * 6.28) * 0.55; vK = position.y; }`); sh.fragmentShader = 'varying float vK;\n' + sh.fragmentShader.replace('#include <emissivemap_fragment>', 'vec3 nK = normalize(cross(dFdx(vViewPosition), dFdy(vViewPosition))); float fK = pow(1.0 - abs(dot(nK, normalize(vViewPosition))), 1.5); totalEmissiveRadiance += vec3(0.62, 0.38, 1.0) * fK * 0.8 + vec3(0.25, 0.10, 0.55) * smoothstep(-0.8, 1.1, vK);'); };
  const geoK = C3.cristal(); function cristais(G, L) { const im = new THREE.InstancedMesh(geoK, matK, L.length), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(); L.forEach(([x, y, z, k], i) => im.setMatrixAt(i, m4.compose(new THREE.Vector3(x, y, z), q.setFromEuler(e.set((rd() - 0.5) * 0.7, rd() * 6, (rd() - 0.5) * 0.7)), new THREE.Vector3(k, k, k)))); im.frustumCulled = false; G.add(im); }
  cristais(gCrat, Array.from({ length: LEVE ? 30 : 44 }, () => { const a = rd() * 2 * PI, r = 3 + rd() * 23, x = CR.x + Math.sin(a) * r, z = CR.z + Math.cos(a) * r; return [x, 1.8 + rd() * 9 - (r < 12 ? 2 : 0), z, 0.35 + rd() * rd() * 1.0]; }));
  cristais(gCid, [[MON.x, 4.9, MON.z, 1.25], ...Array.from({ length: LEVE ? 16 : 24 }, () => { const z = -70 + rd() * 140; return [fendaX(z) + (rd() - 0.5) * 7, 2.4 + rd() * 6, z, 0.3 + rd() * 0.6]; }), ...Array.from({ length: LEVE ? 26 : 40 }, () => { const [x, z] = noErmo(); return [x, groundY(x, z) + 3 + rd() * 9, z, 0.4 + rd() * 0.9]; }), ...Array.from({ length: 12 }, () => { const a = rd() * 6.28, r = 12 + rd() * 6; return [TOWER.x + Math.sin(a) * r, 8 + rd() * 26, TOWER.z + Math.cos(a) * r, 0.7 + rd() * 0.9]; })]);
  // pedaços de chão que subiram e nunca desceram
  const ILHAS = []; function ilhas(G, L) { const geo = [C3.forma('ilha', 0), C3.forma('ilha', 1)]; for (const v of [0, 1]) { const M = L.filter((_, i) => i % 2 === v); if (!M.length) continue; const im = new THREE.InstancedMesh(geo[v], Pintura3D.LITM, M.length); im.frustumCulled = false; im.castShadow = false; G.add(im); ILHAS.push({ im, G, L: M.map(q => [...q, rd() * 6.28, 0.05 + rd() * 0.08]) }); } }
  ilhas(gCrat, [[-9, 6.5, 5, 1.5], [7, 8.5, -6, 1.15], [11, 5.4, 9, 0.9], [-6, 10.5, -9, 1.7], [2, 12.5, 3, 1.0], [-14, 8, -4, 0.8]].map(([x, y, z, k]) => [CR.x + x, y, CR.z + z, k])); ilhas(gCid, [[160, 9, 14, 1.2], [156, 11, -16, 1.6], [161, 8, -34, 1.1], [157, 10, 33, 1.4], [184, 12, 46, 1.5], [196, 14, 60, 1.1], [182, 13, -58, 1.7], [204, 11, -52, 1.2]]);

  // ---------------- faíscas subindo e halo dos lampiões
  const matP = new THREE.ShaderMaterial({ uniforms: { uT: TEMPO, uP: { value: innerHeight * (LEVE ? 1.1 : 0.9) } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: 'attribute vec4 aS; uniform float uT, uP; varying float vA; void main(){ float t = fract(uT * aS.x + aS.y); vec3 p = position; p.y += t * aS.z; p.x += sin(uT * 0.7 + aS.y * 40.0) * 0.5; p.z += cos(uT * 0.6 + aS.y * 23.0) * 0.5; vA = sin(t * 3.1416); vec4 m = modelViewMatrix * vec4(p, 1.0); gl_PointSize = min(26.0, aS.w * uP / -m.z); gl_Position = projectionMatrix * m; }', fragmentShader: 'varying float vA; void main(){ vec2 q = gl_PointCoord - 0.5; float d = exp(-dot(q, q) * 22.0) - 0.004; if (d <= 0.0) discard; gl_FragColor = vec4(mix(vec3(0.45, 0.16, 1.0), vec3(0.95, 0.85, 1.0), d) * d * vA, 1.0); }' });
  function faiscas(G, L) { const g = new THREE.BufferGeometry(), p = [], s = []; for (const [x, y, z, h, t] of L) { p.push(x, y, z); s.push(0.05 + rd() * 0.09, rd(), h, t); } g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('aS', new THREE.Float32BufferAttribute(s, 4)); const m = new THREE.Points(g, matP); m.frustumCulled = false; m.renderOrder = 5; G.add(m); }
  faiscas(gCrat, Array.from({ length: LEVE ? 60 : 100 }, () => { const a = rd() * 6.28, r = Math.sqrt(rd()) * 15; return [CR.x + Math.sin(a) * r, C3.crateraY(CR.x + Math.sin(a) * r, CR.z + Math.cos(a) * r), CR.z + Math.cos(a) * r, 5 + rd() * 6, 0.05 + rd() * 0.09]; }));
  faiscas(gCid, Array.from({ length: LEVE ? 90 : 160 }, () => { const z = -80 + rd() * 160; return [fendaX(z) + (rd() - 0.5) * fendaW(z) * 1.6, -6, z, 9 + rd() * 5, 0.05 + rd() * 0.09]; }));
  { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(luzes.flatMap(l => l.slice(0, 3)), 3)); g.setAttribute('aS', new THREE.Float32BufferAttribute(luzes.flatMap(l => [0, 0.5, 0, l[3]]), 4)); const mh = matP.clone(); mh.uniforms = { uT: { value: 0 }, uP: matP.uniforms.uP }; mh.vertexShader = 'attribute vec4 aS; uniform float uP; void main(){ vec4 m = modelViewMatrix * vec4(position, 1.0); gl_PointSize = min(220.0, aS.w * uP / -m.z); gl_Position = projectionMatrix * m; }'; mh.fragmentShader = 'void main(){ vec2 q = gl_PointCoord - 0.5; float d = exp(-dot(q, q) * 20.0) - 0.007; if (d <= 0.0) discard; gl_FragColor = vec4(vec3(0.52, 0.26, 1.0) * d * 0.62, 1.0); }'; const h = new THREE.Points(g, mh); h.frustumCulled = false; h.renderOrder = 5; gCid.add(h); }

  // ---------------- o raio roxo no céu, de vez em quando
  const raioM = new THREE.MeshBasicMaterial({ color: 0xd8b8ff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, side: THREE.DoubleSide, toneMapped: false }), raio = new THREE.Mesh(new THREE.BufferGeometry(), raioM); raio.visible = false; raio.frustumCulled = false; scene.add(raio); let raioT = 0, raioEm = 7;
  function cai() {
    const a = camS.yaw + PI + (Math.random() - 0.5) * 1.5, R = 105, x0 = P.x + Math.sin(a) * R, z0 = P.z + Math.cos(a) * R, tx = Math.cos(a), tz = -Math.sin(a), p = [], id = []; let u = 0, y = 78;
    const ramo = (u0, y0, n, w, q) => { let u = u0, y = y0; for (let i = 0; i < n; i++) { const b = p.length / 3, k = w * (1 - i / n * 0.7); p.push(x0 + tx * (u - k), y, z0 + tz * (u - k), x0 + tx * (u + k), y, z0 + tz * (u + k)); if (i) id.push(b - 2, b - 1, b, b - 1, b + 1, b); if (q && Math.random() < 0.3) ramo(u, y, 5, k * 0.5, 0); u += (Math.random() - 0.5) * 9; y -= 2.5 + Math.random() * 4.5; } }; ramo(u, y, 13, 0.42, 1);
    raio.geometry.dispose(); raio.geometry = new THREE.BufferGeometry(); raio.geometry.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); raio.geometry.setIndex(id); raio.visible = true; raioT = 0.34; if (typeof Som !== 'undefined') Som.toca('trovao', { vol: 0.35, tom: 0.7 + Math.random() * 0.2, atraso: 0.9 + Math.random() * 0.8, bus: 'amb' });
  }
  decor(gCrat, 34); decor(gCid, 100); gCrat.userData.dc = new THREE.Vector3(CR.x, 0, CR.z); gCid.userData.dc = new THREE.Vector3(186, 0, 0);
  /* quanto a região do Cisma pinta o céu: 0 longe, 1 dentro */
  const perto = () => inTower(P.z) || P.z < -300 ? 0 : 1 - C3.liso(17, 42, Math.hypot(P.x - CR.x, P.z - CR.z));
  const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), e4 = new THREE.Euler(), v4 = new THREE.Vector3(), s4 = new THREE.Vector3(); let volta = 0;
  function update(dt) {
    for (const G of [gCrat, gCid]) if (obra.get(G) !== 1 && !inTower(P.z) && P.z > -300 && Math.hypot(P.x - G.userData.dc.x, P.z - G.userData.dc.z) < (G === gCrat ? 125 : 165)) { if (!obra.has(G)) obra.set(G, constroi(G)); if (obra.get(G).next().done) { obra.set(G, 1); feitas.clear(); } break; }
    TEMPO.value = time % 3600; if (!gCrat.visible && !gCid.visible) { raio.visible = false; return; }
    facho.material.uniforms.uN.value = LASTDAY ? LASTDAY.night : 0;
    if (volta ^= 1) for (const I of ILHAS) { if (!I.G.visible) continue; I.L.forEach(([x, y, z, k, f, w], i) => I.im.setMatrixAt(i, m4.compose(v4.set(x, y + Math.sin(time * 0.35 + f) * 0.6, z), q4.setFromEuler(e4.set(Math.sin(time * 0.3 + f) * 0.05, f + time * w, Math.cos(time * 0.26 + f) * 0.05)), s4.set(k, k, k)))); I.im.instanceMatrix.needsUpdate = true; }
    const na = !inTower(P.z) && P.z > -300 && (P.x > 150 || Math.hypot(P.x - CR.x, P.z - CR.z) < 34);
    if (raioT > 0) { raioT -= dt; raioM.opacity = raioT > 0.24 ? 1 : raioT > 0.19 ? 0.15 : Math.max(0, raioT * 4.4); if (raioT <= 0) raio.visible = false; } else if (na && (raioEm -= dt) <= 0) { raioEm = 9 + Math.random() * 16; cai(); }
  }
  return { update, perto, gCrat, gCid, cai, olho, facho };
})();
