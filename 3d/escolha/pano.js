// =====================================================================
//  Cabelo, vestido e capa soltos (26/12: "o cabelo e as capas mexem pouco, ficam meio duros").
//  O MODELO NÃO MUDA: em repouso cada ponto fica exatamente onde o jogo põe. Aqui entram mechas-guia que caem dos ossos com peso, atraso e vento;
//  a placa de vídeo empurra os pontos do cabelo e do pano pelo quanto a guia saiu do lugar. Vale para o corpo e para os enfeites presos no pano.
//  Pano.veste(q) uma vez, quando o corpo chega; Pano.anda(q, dt) a cada quadro; q.pano.sopra / q.pano.ergue para o golpe levantar tudo.
// =====================================================================
'use strict';
const Pano = (() => {
  const { sin, cos, abs, min, max, hypot, atan2, sqrt, exp, PI, floor } = Math, T2 = PI * 2, NU = 8, NV = 5, N = NU * NV, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), sv = (a, b, x) => { x = min(1, max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  /* quem tem o quê. cab: cabelo preso na cabeça; pan: vestido ou capa preso no quadril. duro: quanto volta depressa para o lugar */
  const QUEM = { lyra: { cab: 1, pan: 1 }, mae: { cab: 1, pan: 1 }, seraphyne: { cab: .9, pan: 1.15, pernas: 1 }, erya: { cab: 1.1, pan: .85 } };
  const medidas = {};

  /* mede o corpo uma vez por herói: onde o cabelo começa e acaba, e a roda do vestido */
  function mede(cls, malha) {
    if (medidas[cls]) return medidas[cls]; const g = malha.geometry, P0 = g.attributes.position, sk = malha.skeleton, ix = {}, pos = {}; sk.bones.forEach((b, i) => { ix[b.name] = i; pos[b.name] = V().setFromMatrixPosition(new THREE.Matrix4().copy(sk.boneInverses[i]).invert()); });
    const M = { ix, pos, pernas: QUEM[cls].pernas, cab: { y0: 0, y1: 9, z: pos.cabeca.z, osso: 'cabeca' }, pan: { y0: pos.quadril.y + .06, y1: .02, z: 0, osso: 'quadril' } }, v = V(); for (let i = 0; i < P0.count; i++) { const [mc] = pesos(malha, i, M); if (mc > .4) { v.fromBufferAttribute(P0, i); M.cab.y0 = max(M.cab.y0, v.y); M.cab.y1 = min(M.cab.y1, v.y); } } M.cab.y0 += .06;
    for (const k of ['cab', 'pan']) { const Q = M[k], s = new Float32Array(N), n = new Float32Array(N); for (let i = 0; i < P0.count; i++) { const m = pesos(malha, i, M)[k === 'cab' ? 0 : 1]; if (m < .3) continue; v.fromBufferAttribute(P0, i); const u = ((atan2(v.x, v.z - Q.z) / T2 * NU) % NU + NU) % NU, w = min(NV - 1, max(0, (Q.y0 - v.y) / (Q.y0 - Q.y1) * (NV - 1))), a = (Math.round(u) % NU) * NV + Math.round(w); s[a] += hypot(v.x, v.z - Q.z); n[a]++; }
      Q.r = new Float32Array(N); for (let u = 0; u < NU; u++) for (let j = 0; j < NV; j++) { let a = 0, b = 0; for (let d = 0; d < 5 && !b; d++) for (const e of [-d, d]) for (let f = 0; f < NV && !b; f++) for (const t of [j - f, j + f]) if (t >= 0 && t < NV) { const o = ((u + e + NU) % NU) * NV + t; a += s[o]; b += n[o]; } Q.r[u * NV + j] = b ? a / b : .25; }
      Q.fixo = Array.from({ length: N }, (_, o) => { const u = o / NV | 0, j = o % NV, a = u / NU * T2; return V(sin(a) * Q.r[o], Q.y0 + (Q.y1 - Q.y0) * j / (NV - 1), Q.z + cos(a) * Q.r[o]); }); Q.comp = (Q.y0 - Q.y1) / (NV - 1); }
    return medidas[cls] = M;
  }
  /* a franja e as mechas da frente do rosto quase não se soltam: o rosto fica limpo, sem sombra em cima */
  const franja = a => .22 + .78 * sv(.75, 1.75, abs(a));
  /* quanto um ponto é cabelo e quanto é pano, pelos ossos que já o seguram */
  const _p = V(), LE = ['getX', 'getY', 'getZ', 'getW']; function pesos(malha, i, M) {
    const g = malha.geometry; if (g.userData.pernas && i >= g.userData.pernas) return [0, 0];   /* as pernas de quem usa vestido (formas.js, calca) */
    const J = g.attributes.skinIndex, W = g.attributes.skinWeight, ix = M.nomes || (M.nomes = null), b = malha.skeleton.bones; let c = 0, q = 0; for (let k = 0; k < 4; k++) { const w = W[LE[k]](i); if (!w) continue; const n = b[J[LE[k]](i)].name; if (n === 'cauda1' || n === 'cauda2' || n === 'cauda3') c += w; else if (n === 'quadril' || n === 'saia' || n === 'pano' || n === 'perna_d' || n === 'perna_e') q += w; }
    if (q > 0) { _p.fromBufferAttribute(g.attributes.position, i); const h = M.pos.quadril.y, px = M.pos.perna_d.x, y = _p.y; if (y > h + .25) q = 0; else q *= sv(h + .04, h - .16, y) * (M.pernas ? sv(.12, .19, min(hypot(_p.x - px, _p.z), hypot(_p.x + px, _p.z))) : .72 + .28 * sv(.05, .24, hypot(_p.x, _p.z))); /* o fundo do vestido vai junto com a barra */ }
    return [c, q];
  }

  const GLSL = `attribute vec4 aPano; uniform vec3 uPano[${N * 2}]; uniform float uPt;
  vec3 panoG(float b, float u, float v){ float u0 = mod(floor(u), ${NU}.), u1 = mod(u0 + 1., ${NU}.), fu = fract(u), v0 = min(floor(v), ${NV - 2}.), fv = v - v0; fu = fu * fu * (3. - 2. * fu); int a = int(b + u0 * ${NV}. + v0 + .5), c = int(b + u1 * ${NV}. + v0 + .5); return mix(mix(uPano[a], uPano[a + 1], fv), mix(uPano[c], uPano[c + 1], fv), fu); }\n`;
  const POE = `\n if (aPano.x > .003) { vec3 dp = panoG(aPano.y, aPano.z, aPano.w); float so = aPano.x * aPano.w * .25; transformed += dp * aPano.x + vec3(sin(uPt * 2.6 + aPano.z * 5.1 + aPano.w * 1.7), 0., cos(uPt * 2.1 + aPano.z * 4.3 + aPano.w * 1.9)) * so * so * .016; }\n`;

  function veste(q) {
    const cls = q.cls, B = q.at.B, K = QUEM[cls]; if (!B || q.pano) return; if (!K) { q.pano = { anda() { }, sopra() { }, ergue: 0 }; return; } const M = mede(cls, B.malhas[0]), U = { uPano: { value: Array.from({ length: N * 2 }, () => V()) }, uPt: { value: 0 } };
    for (const m of B.malhas) {
      const g = m.geometry; if (!g.attributes.aPano) { const P0 = g.attributes.position, a = new Float32Array(P0.count * 4); let tem = 0; for (let i = 0; i < P0.count; i++) { const [c, p] = pesos(m, i, M), Q = c >= p ? M.cab : M.pan, x = P0.getX(i), y = P0.getY(i), z = P0.getZ(i), k = max(c, p) * (c >= p ? franja(atan2(x, z - Q.z)) : 1); if (k < .004) continue; tem++; a.set([k, c >= p ? 0 : N, ((atan2(x, z - Q.z) / T2 * NU) % NU + NU) % NU, min(NV - 1, max(0, (Q.y0 - y) / (Q.y0 - Q.y1) * (NV - 1)))], i * 4); } g.setAttribute('aPano', new THREE.BufferAttribute(a, 4)); g.userData.pano = tem; }
      if (!g.userData.pano) continue; const poe = (mat, chave) => { const c0 = mat.onBeforeCompile, k0 = mat.customProgramCacheKey ? mat.customProgramCacheKey() : ''; mat.onBeforeCompile = (sh, r) => { if (c0) c0(sh, r); Object.assign(sh.uniforms, U); sh.vertexShader = GLSL + sh.vertexShader.replace('#include <skinning_vertex>', '#include <skinning_vertex>' + POE); }; mat.customProgramCacheKey = () => k0 + chave; mat.needsUpdate = true; };
      poe(m.material, 'pano'); const d = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }); poe(d, 'panoS'); m.customDepthMaterial = d;
    }
    q.pano = nova(q, M, K, U);
  }

  function nova(q, M, K, U) {
    const B = q.at.B, L = [['cab', K.cab, 0], ['pan', K.pan, N]].map(([k, f, b]) => ({ Q: M[k], f, b, cab: k === 'cab', osso: B.ossos[M[k].osso], inv: B.malhas[0].skeleton.boneInverses[M.ix[M[k].osso]], x: Array.from({ length: N }, () => V()), v: Array.from({ length: N }, () => V()), r: Array.from({ length: N }, () => V()), ra: Array.from({ length: N }, () => V()), fr: Array.from({ length: NU }, (_, u) => franja(u > NU / 2 ? (u - NU) / NU * T2 : u / NU * T2)) })), m = new THREE.Matrix4(), mi = new THREE.Matrix3(), d = V(), e = V(), c0 = V(), ant = V(); let nasceu = false, t = Math.random() * 9, esc = 1;
    const S = { ergue: 0, erg: 0, sopra(x, y, z, f) { for (const l of L) for (let o = 0; o < N; o++) { const j = o % NV; if (!j) continue; d.set(l.x[o].x - x, l.x[o].y - y + .5, l.x[o].z - z); const n = d.length() || 1; l.v[o].addScaledVector(d, f * (l.cab ? .72 : .5) * j / (NV - 1) / n); } }, anda };
    function anda(dt) {
      if (dt <= 0) return; dt = min(dt, .05); t += dt; S.erg += (S.ergue - S.erg) * min(1, dt * 5); const mesh = B.malhas[0]; c0.setFromMatrixPosition(q.g.matrixWorld); esc = q.g.getWorldScale(e).x * (mesh.matrixWorld.elements[5] ? sqrt(mesh.matrixWorld.elements[4] ** 2 + mesh.matrixWorld.elements[5] ** 2 + mesh.matrixWorld.elements[6] ** 2) : 1); const pulo = !nasceu || c0.distanceTo(ant) > 1.0, dx = c0.x - ant.x, dz = c0.z - ant.z; ant.copy(c0);
      const passos = max(1, Math.ceil(dt / .012)), h = dt / passos;
      for (const l of L) { m.multiplyMatrices(l.osso.matrixWorld, l.inv); const { x, v, r, ra, Q } = l, F = l.f, seg = Q.comp * esc;
        for (let o = 0; o < N; o++) { ra[o].copy(r[o]); r[o].copy(Q.fixo[o]).applyMatrix4(m); if (pulo) { if (nasceu) { x[o].x += dx; x[o].z += dz; if (x[o].distanceTo(r[o]) > .8) { x[o].copy(r[o]); v[o].set(0, 0, 0); } } else { x[o].copy(r[o]); v[o].set(0, 0, 0); } ra[o].copy(r[o]); } }
        for (let p = 1; p <= passos; p++) { const k = p / passos;
          for (let o = 0; o < N; o++) { const j = o % NV, u = o / NV | 0; d.lerpVectors(ra[o], r[o], k); if (!j) { x[o].copy(d); continue; } const f = j / (NV - 1), kk = (l.cab ? li(150, 20, sqrt(f)) : li(210, 38, sqrt(f))) / F, am = 2 * (l.cab ? .24 : .30) * sqrt(kk);
            /* volta para o lugar, vento da praça, e a força que ergue tudo quando junta poder */
            const ve = (.75 + .55 * sin(t * .83 + u * .7) + .45 * sin(t * 2.1 + u * 1.9 + j * .5)) * f * (l.cab ? 1.15 : .8); e.set((d.x - x[o].x) * kk + ve, (d.y - x[o].y) * kk + S.erg * f * (l.cab ? 15 * l.fr[u] : 7) * (.8 + .35 * sin(t * 6 + u * 2.3)), (d.z - x[o].z) * kk - ve * .45);
            if (S.erg > .02 && (!l.cab || l.fr[u] > .5)) { const cx = x[o].x - r[u * NV].x * .5 - c0.x * .5, cz = x[o].z - c0.z, n = hypot(cx, cz) || 1; e.x += cx / n * S.erg * f * 5; e.z += cz / n * S.erg * f * 5; }
            v[o].addScaledVector(e, h).multiplyScalar(exp(-am * h)); x[o].addScaledVector(v[o], h);
            /* a mecha não estica: cada ponto fica à mesma distância do de cima */ const a = x[o - 1]; e.subVectors(x[o], a); const n = e.length() || 1e-4, q0 = max(seg, .02), dl = ra[o].distanceTo(ra[o - 1]) || q0, lim = min(max(n, dl * .90), dl * 1.05); if (lim !== n) { e.multiplyScalar(lim / n); d.addVectors(a, e); v[o].addScaledVector(e.subVectors(d, x[o]), .55 / h * h * 9); x[o].copy(d); }
            if (x[o].y < .035) { x[o].y = .035; if (v[o].y < 0) v[o].y = 0; } }
          /* vizinhas se puxam: o pano não rasga e o cabelo anda em mechas */ const g = (l.cab ? 2.2 : 6.5) * h; for (let o = 0; o < N; o++) { const j = o % NV; if (!j) continue; const A = (o + NV) % N, C = (o - NV + N) % N; d.lerpVectors(ra[o], r[o], k); const ax = (x[A].x - r[A].x + x[C].x - r[C].x) / 2 - (x[o].x - r[o].x), ay = (x[A].y - r[A].y + x[C].y - r[C].y) / 2 - (x[o].y - r[o].y), az = (x[A].z - r[A].z + x[C].z - r[C].z) / 2 - (x[o].z - r[o].z); x[o].x += ax * g; x[o].y += ay * g; x[o].z += az * g; } }
        /* não entra no corpo: o cabelo das costas fica do lado de fora do tronco */ if (l.cab) for (let o = 0; o < N; o++) { const j = o % NV; if (!j) continue; d.subVectors(x[o], r[o]); e.set(r[o].x - c0.x, 0, r[o].z - c0.z); const n = e.length(); if (n < .02) continue; e.divideScalar(n); const p = d.dot(e); if (p < -.035 * esc) { x[o].addScaledVector(e, -.035 * esc - p); } }
        mi.setFromMatrix4(mesh.matrixWorld).invert(); for (let o = 0; o < N; o++) { d.subVectors(x[o], r[o]); if (!l.cab && d.y > .10 * esc) d.y = .10 * esc; const n = d.length(), lim = (l.cab ? .62 : .34) * esc; if (!(n < 9)) { x[o].copy(r[o]); v[o].set(0, 0, 0); d.set(0, 0, 0); } else if (n > lim) d.multiplyScalar(lim / n); U.uPano.value[l.b + o].copy(d).applyMatrix3(mi); } }
      nasceu = true; U.uPt.value = t % 600;
    }
    return S;
  }
  const li = (a, b, k) => a + (b - a) * k;
  return { veste, QUEM };
})();
