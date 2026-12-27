// =====================================================================
//  💀 As peças das Catacumbas do Ossário (24/12). Criado para o jogo, não está no livro.
//  Pedido do Rone: "redesenha ela toda, com corredores bem mais largos e mais compridos, deixa ela sombria; hoje é tudo
//  desenho lá dentro". Aqui não há foto colada em parede: cada pedra, osso, nicho e estátua é forma de verdade.
//   - fabrica(): junta milhares de pedras numa malha só por trecho de corredor (um desenho por trecho);
//   - a luz das tochas é ASSADA nos pontos (fica guardada na malha): dá para ter dezenas de tochas sem pesar no celular.
//     Só as mais próximas também acendem de verdade, por cima, para tremer e iluminar os bichos;
//   - abóbada em ogiva com nervuras, feixes de colunas, e um "miolo" de parede para cada tema (NICHO).
//  Quem decide o que vai em cada lugar (e a colisão) é o catacumbas.js.
// =====================================================================
'use strict';
const Cata3D = (() => {
  const { M, B, GEO, V, afila, rocha, torno, placa, molda, aro, pano, sorteio, obra, TX } = Pintura3D, PI = Math.PI, T2 = PI * 2;
  /* medidas de um trecho (cela): 28 m de lado, parede de 5 m de espessura, corredor livre de 23 m */
  const CEL = 28, MC = CEL / 2, T = 5, FACE = MC - T / 2, PIL = 3.6, LIVRE = 2.4, Y0 = 7.4, RV = 7.4, AV = 11, TOPO = Y0 + RV;
  const liso = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const ogiva = u => { u = Math.abs(u); if (u >= 1) return 0; const c = 0.42; return Math.sqrt(((1 + c) ** 2 - (u + c) ** 2) / ((1 + c) ** 2 - c * c)); };   /* arco com ponta: 1 no meio, 0 na beira */
  const teto = (x, z) => Y0 + RV * Math.max(ogiva(x / AV), ogiva(z / AV));   /* altura da abóbada dentro do trecho */

  // ---------------- cores (o tema do andar tinge a pedra)
  const PED = M(0x8f8678, { tx: 'pedra' }), PEDC = M(0xa89e8e, { tx: 'pedra' }), PEDE = M(0x6c645a, { tx: 'pedra' }), RACH = M(0x837a6d, { tx: 'rachado' }), OSSO = M(0xd9c9a2, { tx: 'pele' }), OSSOE = M(0xb39f78, { tx: 'pele' }), NEG = M(0x070605, { puro: true }), FER = M(0x47413d, { roughness: .5, metalness: .5 }), FERR = M(0x6e4a34, { roughness: .6, metalness: .4 }), BRO = M(0x9a7440, { roughness: .4, metalness: .6 }), MAD = M(0x5c4431, { tx: 'tabua' }), MADE = M(0x40301f, { tx: 'tabuaD' }), CERA = M(0xe9dcb4), PANO = M(0x6a5e50, { tx: 'pano' }), PANOE = M(0x3c3530, { tx: 'pano' }), RAIZ = M(0x6b5640, { tx: 'pano' }), TERRA = M(0x3d342a, { tx: 'rachado' }), GELO = M(0xa8d8f0, { tx: 'gelo', emissive: 0x16303c, emissiveIntensity: .6 });

  // ---------------- a fábrica: vai escrevendo pontos e faces; no fim assa a luz
  const r8 = x => x <= 0 ? 0 : x >= 1 ? 255 : Math.round(Math.sqrt(x) * 255), SQ = new Float32Array(256); for (let i = 0; i < 256; i++) SQ[i] = (i / 255) ** 2;
  function fabrica(cap = 6000) {
    let ci = cap * 3, n = 0, ni = 0, pos = new Float32Array(cap * 3), nor = new Int8Array(cap * 4), cor = new Uint8Array(cap * 4), em = new Uint8Array(cap * 4), ind = new Uint32Array(ci);
    const cresce = (a, b) => { if (n + a > cap) { cap = Math.max(Math.ceil(cap * 1.7), n + a); const r = (A, k) => { const q = new A.constructor(cap * k); q.set(A); return q; }; pos = r(pos, 3); nor = r(nor, 4); cor = r(cor, 4); em = r(em, 4); } if (ni + b > ci) { ci = Math.max(Math.ceil(ci * 1.7), ni + b); const q = new Uint32Array(ci); q.set(ind); ind = q; } };
    const pt = (x, y, z, a, b, c, r, g, bl, tx, esc) => { const i = n * 3, j = n * 4; pos[i] = x; pos[i + 1] = y; pos[i + 2] = z; nor[j] = a * 127; nor[j + 1] = b * 127; nor[j + 2] = c * 127; cor[j] = r8(r); cor[j + 1] = r8(g); cor[j + 2] = r8(bl); cor[j + 3] = tx * 16; em[j] = em[j + 1] = em[j + 2] = 0; em[j + 3] = esc; return n++; };
    const F = {
      get n() { return n; }, get ni() { return ni; }, pt,
      tri(a, b, c) { ind[ni++] = a; ind[ni++] = b; ind[ni++] = c; },
      /* quadrado por 4 cantos (anti-horário visto de frente). C = [r, g, b] linear */
      quad(p, C, tx = TX.pedra, esc = 40, N = null) {
        cresce(4, 6); let nx, ny, nz; if (N) [nx, ny, nz] = N; else { const [a, b, c] = p, ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2]; nx = uy * vz - uz * vy; ny = uz * vx - ux * vz; nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l; }
        const i = n; for (const q of p) pt(q[0], q[1], q[2], nx, ny, nz, C[0], C[1], C[2], tx, esc); ind[ni++] = i; ind[ni++] = i + 1; ind[ni++] = i + 2; ind[ni++] = i; ind[ni++] = i + 2; ind[ni++] = i + 3;
      },
      /* quadrado que brilha sozinho (lava, luz de porta). cores por canto */
      brilho(p, cores) { const i = n; F.quad(p, [0, 0, 0], TX.nada, 0); for (let k = 0; k < 4; k++) { const c = cores[k % cores.length], j = (i + k) * 4; em[j] = r8(c[0] / 2); em[j + 1] = r8(c[1] / 2); em[j + 2] = r8(c[2] / 2); } },
      /* pedra talhada: frente um pouco torta e quinas quebradas. O = centro; U, W = lados; Q = para fora; a, b = meias medidas; q = quina */
      pedra(ox, oy, oz, ux, uy, uz, wx, wy, wz, qx, qy, qz, a, b, q, r, g, bl, tx, esc, rd, lasca = 0) {
        cresce(20, 30); const t1 = (rd() - .5) * .09, t2 = (rd() - .5) * .09, S = [[-1, -1], [1, -1], [1, 1], [-1, 1]], F4 = [], O4 = [], canto = lasca ? Math.floor(rd() * 4) : -1;
        for (let k = 0; k < 4; k++) { const [s, t] = S[k], e = k === canto ? .08 + rd() * .2 : 0, fa = s * (a - q - e), fb = t * (b - q - e), alt = fa * t1 + fb * t2 - (k === canto ? .05 : 0); F4.push(ox + ux * fa + wx * fb + qx * alt, oy + uy * fa + wy * fb + qy * alt, oz + uz * fa + wz * fb + qz * alt); O4.push(ox + ux * s * a + wx * t * b - qx * q * 1.3, oy + uy * s * a + wy * t * b - qy * q * 1.3, oz + uz * s * a + wz * t * b - qz * q * 1.3); }
        let nx = qx - ux * t1 - wx * t2, ny = qy - uy * t1 - wy * t2, nz = qz - uz * t1 - wz * t2; const l = Math.hypot(nx, ny, nz); nx /= l; ny /= l; nz /= l;
        const i = n; for (let k = 0; k < 4; k++) pt(F4[k * 3], F4[k * 3 + 1], F4[k * 3 + 2], nx, ny, nz, r, g, bl, tx, esc); ind[ni++] = i; ind[ni++] = i + 1; ind[ni++] = i + 2; ind[ni++] = i; ind[ni++] = i + 2; ind[ni++] = i + 3;
        for (let k = 0; k < 4; k++) { const m = (k + 1) & 3, su = k === 1 ? 1 : k === 3 ? -1 : 0, sw = k === 2 ? 1 : k === 0 ? -1 : 0, ex = (qx + ux * su + wx * sw) * .7071, ey = (qy + uy * su + wy * sw) * .7071, ez = (qz + uz * su + wz * sw) * .7071, d = .82, j = n;
          pt(O4[k * 3], O4[k * 3 + 1], O4[k * 3 + 2], ex, ey, ez, r * d * .7, g * d * .7, bl * d * .7, tx, esc); pt(O4[m * 3], O4[m * 3 + 1], O4[m * 3 + 2], ex, ey, ez, r * d * .7, g * d * .7, bl * d * .7, tx, esc); pt(F4[m * 3], F4[m * 3 + 1], F4[m * 3 + 2], ex, ey, ez, r * d, g * d, bl * d, tx, esc); pt(F4[k * 3], F4[k * 3 + 1], F4[k * 3 + 2], ex, ey, ez, r * d, g * d, bl * d, tx, esc);
          ind[ni++] = j; ind[ni++] = j + 1; ind[ni++] = j + 2; ind[ni++] = j; ind[ni++] = j + 2; ind[ni++] = j + 3; }
      },
      /* forma pronta (do ateliê) numa posição. C tinge */
      malha(geo, m, C = null) {
        const A = geo.attributes, c = A.position.count, I = geo.index.array, P0 = A.position.array, N0 = A.normal.array, C0 = A.aCor.array, E0 = A.aEm.array, e = m.elements; cresce(c, I.length);
        /* normal: cofatores (vale com esticada desigual e com espelho) */
        const a = e[0], b = e[1], c0 = e[2], d = e[4], f = e[5], g = e[6], h = e[8], i0 = e[9], j0 = e[10], k0 = f * j0 - g * i0, k1 = g * h - d * j0, k2 = d * i0 - f * h, k3 = c0 * i0 - b * j0, k4 = a * j0 - c0 * h, k5 = b * h - a * i0, k6 = b * g - c0 * f, k7 = c0 * d - a * g, k8 = a * f - b * d, det = a * k0 + b * k1 + c0 * k2, si = det < 0 ? -1 : 1;
        const r = C ? C[0] : 1, v = C ? C[1] : 1, z = C ? C[2] : 1;
        for (let q = 0; q < c; q++) { const x = P0[q * 3], y = P0[q * 3 + 1], w = P0[q * 3 + 2], i = (n + q) * 3, j = (n + q) * 4, o = q * 4; pos[i] = a * x + d * y + h * w + e[12]; pos[i + 1] = b * x + f * y + i0 * w + e[13]; pos[i + 2] = c0 * x + g * y + j0 * w + e[14];
          const nx = N0[o], ny = N0[o + 1], nz = N0[o + 2]; let X = (k0 * nx + k3 * ny + k6 * nz) * si, Y = (k1 * nx + k4 * ny + k7 * nz) * si, Z = (k2 * nx + k5 * ny + k8 * nz) * si; const l = 127 / (Math.sqrt(X * X + Y * Y + Z * Z) || 1); nor[j] = X * l; nor[j + 1] = Y * l; nor[j + 2] = Z * l;
          if (C) { cor[j] = r8(SQ[C0[o]] * r); cor[j + 1] = r8(SQ[C0[o + 1]] * v); cor[j + 2] = r8(SQ[C0[o + 2]] * z); } else { cor[j] = C0[o]; cor[j + 1] = C0[o + 1]; cor[j + 2] = C0[o + 2]; } cor[j + 3] = C0[o + 3]; em[j] = E0[o]; em[j + 1] = E0[o + 1]; em[j + 2] = E0[o + 2]; em[j + 3] = E0[o + 3]; }
        if (det < 0) for (let q = 0; q < I.length; q += 3) { ind[ni++] = I[q] + n; ind[ni++] = I[q + 2] + n; ind[ni++] = I[q + 1] + n; } else for (let q = 0; q < I.length; q++) ind[ni++] = I[q] + n; n += c;
      },
      /* a luz: cada ponto soma as tochas que o enxergam (mais fraca de lado e de longe) e escurece nas dobras */
      *assa(L, amb, dobra, ceu = null) {
        const q = L.length; for (let i = 0; i < n; i++) { const a = i * 3, b = i * 4, x = pos[a], y = pos[a + 1], z = pos[a + 2], nx = nor[b] / 127, ny = nor[b + 1] / 127, nz = nor[b + 2] / 127; let r = amb[0], g = amb[1], bl = amb[2]; if (ceu) { const c = ceu(y, ny); r += c[0]; g += c[1]; bl += c[2]; }
          for (let k = 0; k < q; k++) { const l = L[k], dx = l.x - x, dy = l.y - y, dz = l.z - z, d2 = dx * dx + dy * dy + dz * dz; if (d2 > l.r2) continue; const d = Math.sqrt(d2) || .01; let w = 1 - d2 / l.r2; const c = (nx * dx + ny * dy + nz * dz) / d; w = w * w * l.f / (1 + d2 * l.q) * (c > 0 ? .2 + .8 * c : .2 * (1 + c)); if (w < .002) continue;
            if (l.vao) { const V0 = l.vao, t = V0.x ? (V0.e - l.x) / (x - l.x || 1e-6) : (V0.e - l.z) / (z - l.z || 1e-6); if (t < 0 || t > 1) { if (t < 0) continue; } else { const s = Math.abs(V0.x ? l.z + t * (z - l.z) : l.x + t * (x - l.x)); if (s > V0.l + .8) continue; if (s > V0.l - .8) w *= (V0.l + .8 - s) / 1.6; } }
            r += w * l.c[0]; g += w * l.c[1]; bl += w * l.c[2]; }
          const o = dobra(x, y, z); em[b] = r8(SQ[em[b]] + SQ[cor[b]] * r * o / 2); em[b + 1] = r8(SQ[em[b + 1]] + SQ[cor[b + 1]] * g * o / 2); em[b + 2] = r8(SQ[em[b + 2]] + SQ[cor[b + 2]] * bl * o / 2); if ((i & 1023) === 1023) yield; }
      },
      fim() { const g = new THREE.BufferGeometry(); g.setIndex(new THREE.BufferAttribute(n > 65535 ? ind.slice(0, ni) : new Uint16Array(ind.subarray(0, ni)), 1)); g.setAttribute('position', new THREE.BufferAttribute(pos.slice(0, n * 3), 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor.slice(0, n * 4), 4, true)); g.setAttribute('aCor', new THREE.BufferAttribute(cor.slice(0, n * 4), 4, true)); g.setAttribute('aEm', new THREE.BufferAttribute(em.slice(0, n * 4), 4, true)); g.computeBoundingSphere(); return g; },
    };
    return F;
  }
  const _q = new THREE.Quaternion(), _e = new THREE.Euler();
  const mt = (x, y, z, sx = 1, sy = 1, sz = 1, rx = 0, ry = 0, rz = 0) => new THREE.Matrix4().compose(V(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz)).clone(), V(sx, sy, sz));

  // ---------------- o material: o do ateliê, com a luz assada tremendo como fogo e o chão molhado que reflete as tochas de perto
  const U = { uT: { value: 0 }, uCau: { value: 0 }, uMol: { value: 0 }, uHL: { value: 0.85 }, uHC: { value: new THREE.Color(1, .8, .55) } };
  const PEDRA = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide });
  PEDRA.onBeforeCompile = sh => {
    Pintura3D.LITM.onBeforeCompile(sh); Object.assign(sh.uniforms, U, { uHeroi: Pintura3D.HEROI });
    sh.fragmentShader = sh.fragmentShader.replace('if (idM < 7.5) outgoingLight += bM', 'if (idM < 7.5) outgoingLight += .12 * bM');   /* o contorno azulado dos monstros lavava o piso visto de raspão */
    sh.fragmentShader = 'uniform float uT, uMol, uHL, uCau; uniform vec3 uHC; uniform vec4 uHeroi;\n' + sh.fragmentShader
      .replace('vec3 totalEmissiveRadiance = emissive + vEm.rgb * tomM * luzJ;', `float fogo = 1. + .07 * sin(uT * 8.3 + vPO.x * .13) + .05 * sin(uT * 17.7 + vPO.z * .21 + 1.3); vec3 totalEmissiveRadiance = vEm.rgb * tomM * fogo;
    { vec3 dH = -vViewPosition - uHeroi.xyz; float d2 = dot(dH, dH); totalEmissiveRadiance += diffuseColor.rgb * uHC * uHL / (1. + d2 * .035); }   /* um resto de luz em volta do herói: nunca fica no breu total */
    if (uCau > .01 && vPO.y < -.7) { vec2 cP = vPO.xz * .16 + vPO.y * .05; float c1 = texture2D(uDet, cP + vec2(uT * .017, uT * .011)).a, c2 = texture2D(uDet, cP * 1.31 - vec2(uT * .013, -uT * .019)).a; float cz = pow(1. - clamp(min(c1, c2) * 1.35, 0., 1.), 3.2); totalEmissiveRadiance += diffuseColor.rgb * vec3(.55, 1., 1.) * cz * uCau * (.35 + .65 * max(0., vNO.y)) * exp((vPO.y + .7) * .085); }`)
      .replace('#include <lights_fragment_begin>', THREE.ShaderChunk.lights_fragment_begin.replace('RE_Direct( directLight, geometry, material, reflectedLight );', '{ directLight.color *= .4; RE_Direct( directLight, geometry, material, reflectedLight ); }'))   /* a tocha de perto já está na luz assada: aqui só o tremor */
      .replace('vec3 outgoingLight = reflectedLight.directDiffuse', `#if NUM_POINT_LIGHTS > 0
    if (uMol > .01 && vNO.y > .8 && vPO.y < .5) { float m1 = texture2D(uDet, vPO.xz * .031 + .3).a, m2 = texture2D(uDet, vPO.xz * .11).r, wM = uMol * smoothstep(.42, .82, m1 * .7 + m2 * .4); if (wM > .01) { vec3 vV = normalize(vViewPosition), nM = normalize(normal + vec3(m2 - .5, 0., m1 - .5) * .16); diffuseColor.rgb *= 1.;
      for (int i = 0; i < NUM_POINT_LIGHTS; i++) { vec3 lV = pointLights[i].position + vViewPosition; float dL = length(lV); vec3 rV = reflect(-vV, nM); float cS = saturate(dot(rV, lV / dL)), sp = pow(cS, 220.) * .9 + pow(cS, 30.) * .10; totalEmissiveRadiance += pointLights[i].color * sp * wM * getDistanceAttenuation(dL, 26., 1.2) * .8; } totalEmissiveRadiance *= 1. - .25 * wM; } }
    #endif
    vec3 outgoingLight = reflectedLight.directDiffuse`);
  };
  PEDRA.customProgramCacheKey = () => 'cataPedra';

  const A = { M, B, V, PED, PEDC, PEDE, RACH, OSSO, OSSOE, NEG, FER, FERR, BRO, MAD, MADE, CERA, PANO, PANOE, RAIZ, TERRA, GELO };
  return { CEL, MC, T, FACE, PIL, LIVRE, Y0, RV, AV, TOPO, ogiva, teto, liso, fabrica, mt, PEDRA, U, A, r8, SQ };
})();
