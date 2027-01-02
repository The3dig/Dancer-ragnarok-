// =====================================================================
//  🎅 Gorro de Natal (24/12): brinde do Rone para o Ludi, aberto com um código de presente (loja.js, CODIGOS).
//  Criado para o jogo, não está no livro.
//   - Gorro.cuida(a, tipo, ...): o boneco (formas.js) chama a cada quadro e o gorro aparece ou sai da cabeça dele. Serve nos seis
//     heróis e em qualquer forma. Nos outros jogadores (que são fotos do modelo) o gorro é a peça 3D posta em cima da foto.
//   - Gorro.presente({ carta, aoVestir }): a caixa cai do céu, treme, abre e o gorro voa para a cabeça de quem ganhou.
//   - O prazo fica em cosmeticos.js (CAT.gorro, 'ate').
// =====================================================================
'use strict';
const Gorro = (() => {
  const { M, V, afila, molda, placa, obra } = Pintura3D, PI = Math.PI;
  /* onde assenta em cada herói, nas medidas do modelo (antes do tamanho da forma): altura da barra, frente/trás, raio, tombo para trás */
  const CABECA = { kravenox: [1.505, -.05, .400, -.17], thornox: [1.53, -.06, .425, -.15], lyra: [1.585, -.02, .325, -.10], seraphyne: [1.645, -.01, .285, -.10], erya: [1.42, -.03, .325, -.10], mae: [1.655, -.03, .300, -.10] };

  // ---------------- a peça (raio 1; o tamanho vem da cabeça): barra de pelo, cone com dobras, ponta caída com pompom e um broche do Reino
  const F = {};
  const felpa = (g, k, n) => molda(g, v => { const s = Math.sin(v.x * n + 1.3) * Math.sin(v.y * n * 1.1 + .7) * Math.sin(v.z * n + 2.1) + .5 * Math.sin(v.x * n * 2.3 + v.z * n * 1.9) * Math.sin(v.y * n * 2.1); v.multiplyScalar(1 + s * k); });
  function formas() {
    if (F.base) return F; const verm = M(0x980a1a, { tx: 'pano' }), escu = M(0x6a0614, { tx: 'pano' }), neve = M(0xf4f1ea, { tx: 'pano' }), ouro = M(0xd8a032, { tx: 'metal', metalness: .8, roughness: .35 });
    let o = obra(); o.p(felpa(new THREE.TorusGeometry(1, .25, 12, 34).rotateX(PI / 2), .035, 9), neve, 0, .02, 0);
    /* pregas do pano: giram um pouco enquanto sobem */
    o.p(molda(new THREE.CylinderGeometry(.62, 1.0, 1.06, 30, 8, true), v => { const a = Math.atan2(v.x, v.z), y = v.y + .53, k = 1 + .035 * Math.sin(a * 7 + y * 4) * Math.min(1, y * 2) + .02 * Math.sin(y * 17 + a * 2); v.x = v.x * k + .05 * y * y; v.z *= k; }), verm, 0, .60, 0);
    o.p(new THREE.CircleGeometry(.96, 24).rotateX(PI / 2), escu, 0, .10, 0);
    /* broche: os três espinhos do Reino */
    for (const [x, h, r] of [[0, .40, 0], [-.15, .28, .30], [.15, .28, -.30]]) o.p(placa([[-.055, 0], [0, h], [.055, 0], [0, -.07]], .05, .012), ouro, x, .34, .985 - Math.abs(x) * .16, 1, 1, 1, -.30, 0, r);
    F.base = o.fim(2.4); F.base.geometry.computeBoundingSphere();
    o = obra(); const cam = [[0, -.10, 0], [.05, .30, -.02], [.30, .66, -.05], [.74, .74, -.06], [1.10, .46, -.05], [1.24, .08, -.04]];
    o.p(molda(afila(cam, .635, .13, 22, 22, t => 1 - .10 * Math.sin(t * PI) + .035 * Math.sin(t * 26)), v => { v.z *= 1 + .05 * Math.sin(v.x * 9); }), verm);
    F.ponta = o.fim(2.4); o = obra(); o.p(felpa(new THREE.SphereGeometry(.30, 20, 15), .10, 13), neve); F.pompom = o.fim(2.4); return F;
  }
  function peca() {
    const f = formas(), g = new THREE.Group(), p = new THREE.Group(), b = new THREE.Group(), cop = m => { const c = new THREE.Mesh(m.geometry, m.material); c.castShadow = !TOUCH; c.frustumCulled = false; c.userData._nc = false; return c; };
    g.add(cop(f.base)); p.position.set(.05, 1.12, 0); p.add(cop(f.ponta)); b.position.set(1.25, -.04, -.04); b.add(cop(f.pompom)); p.add(b); g.add(p); return { g, p, b, bal: [0, 0], v: [0, 0], face: null, t: Math.random() * 9 };
  }
  /* a ponta balança como pano: cai para trás quando ele anda, sobra na curva e demora um pouco para parar */
  function balanca(q, dt, st) {
    q.t += dt; const f = st.face || 0; let gira = q.face === null ? 0 : f - q.face; q.face = f; while (gira > PI) gira -= 2 * PI; while (gira < -PI) gira += 2 * PI; const anda = st.moving && !st.dead ? 1 : 0, d = Math.min(.05, dt || 0);
    const alvo = [-.10 * anda + Math.sin(q.t * 1.7) * .025 + anda * Math.sin(q.t * 11) * .09, Math.sin(q.t * 1.3) * .03 + anda * Math.sin(q.t * 5.5) * .07 - Math.max(-.6, Math.min(.6, gira * 3))];
    for (const i of [0, 1]) { q.v[i] += ((alvo[i] - q.bal[i]) * 90 - q.v[i] * 9) * d; q.bal[i] += q.v[i] * d; } q.p.rotation.set(q.bal[0], q.bal[1] * .6, q.bal[1]); q.b.rotation.set(-q.bal[0] * 1.6, 0, -q.bal[1] * 1.8);
  }
  const tira = a => { if (a.esconde) a.esconde(null); if (a.gorro) { a.gorro.g.removeFromParent(); a.gorro = null; } if (a.coroa) { a.coroa.m.geometry = a.coroa.G; a.coroa = null; } };
  /* 26/12: a coroa que flutua em cima do Thornox sai enquanto ele usa chapéu (as faces presas só na cabeça ficam de fora) */
  function semCoroa(a, B, cls) {
    const m = B.malhas[1]; if (cls !== 'thornox' || a.coroa || !m) return; const G = m.geometry;
    if (!G.userData.sem) { const h = m.skeleton.bones.findIndex(b => b.name === 'cabeca'), si = G.attributes.skinIndex, sw = G.attributes.skinWeight, I = G.index.array, F = [], cab = i => (si.getX(i) === h ? sw.getX(i) : 0) + (si.getY(i) === h ? sw.getY(i) : 0) + (si.getZ(i) === h ? sw.getZ(i) : 0) + (si.getW(i) === h ? sw.getW(i) : 0) > .5; for (let i = 0; i < I.length; i += 3) if (!cab(I[i])) F.push(I[i], I[i + 1], I[i + 2]); const g = new THREE.BufferGeometry(); for (const k in G.attributes) g.setAttribute(k, G.attributes[k]); g.setIndex(F); G.userData.sem = g; }
    a.coroa = { m, G }; m.geometry = G.userData.sem;
  }

  /* 26/12: além do gorro de Natal, qualquer chapéu do jogo (chapeus.js). O gorro cai para trás e de lado; o elmo assenta reto */
  const nova = (tipo, cls) => tipo === 'natal' ? Object.assign(peca(), { tipo }) : typeof Chapeus !== 'undefined' ? Chapeus.peca(tipo, cls) : null;
  const lugar = (tipo, cls) => { const [y, z, r, rx] = CABECA[cls]; return tipo === 'natal' ? [y, z, r, rx, -.06] : [y, z, r, typeof Chapeus !== 'undefined' && Chapeus.INTEIRO[tipo] ? 0 : rx * .3, 0]; };
  // ---------------- vestir: no modelo (preso no osso da cabeça) ou em cima da foto dos outros jogadores
  const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _p = V(0, 0, 0), _e = new THREE.Euler();
  function no3d(a, tipo, B, cls, dt, st) {
    if (!tipo || !CABECA[cls] || a.semGorro) return tira(a); if (a.gorro && a.gorro.tipo !== tipo) tira(a);
    if (!a.gorro) { const m = B.malhas[0], i = m.skeleton.bones.findIndex(b => b.name === 'cabeca'); if (i < 0) return; const [y, z, r, rx, rz] = lugar(tipo, cls), q = nova(tipo, cls); if (!q) return; a.gorro = q; const L = new THREE.Group(); _m.compose(_p.set(0, y, z), _q.setFromEuler(_e.set(rx, 0, rz)), V(r, r, r)); _m.premultiply(m.skeleton.boneInverses[i]); _m.decompose(L.position, L.quaternion, L.scale); L.add(q.g); m.skeleton.bones[i].add(L); q.g = L; semCoroa(a, B, cls); q.onde = [y, z, r]; }
    /* a cabeça só some quando o elmo já chegou: sem internet, o herói não fica sem cabeça */
    { const q = a.gorro; if (q.corte && a.esconde && !q.fechou && q.pronto()) { q.fechou = true; a.esconde(q.onde, q.corte, q.bojo); } }
    (a.gorro.anda || balanca)(a.gorro, dt, st);
  }
  /* a foto foi tirada por uma câmera quase deitada, de uma das 8 direções (d): a peça é virada do mesmo jeito e acompanha o plano da foto */
  const FOTOQ = []; function daFoto(d, DIR) { if (!FOTOQ[d]) { const an = d / DIR * PI * 2, c = new THREE.Object3D(); c.position.set(Math.sin(an) * 8, 1.35, Math.cos(an) * 8); const cam = new THREE.OrthographicCamera(); cam.position.copy(c.position); cam.lookAt(0, 0, 0); FOTOQ[d] = cam.quaternion.clone().invert(); } return FOTOQ[d]; }
  function naFoto(a, tipo, cls, root, tam, d, DIR, dt, st) {
    if (!tipo || !CABECA[cls]) return tira(a); if (a.gorro && a.gorro.tipo !== tipo) tira(a);
    if (!a.gorro) { const [y, z, r, rx, rz] = lugar(tipo, cls), q = nova(tipo, cls); if (!q) return; a.gorro = q; const L = new THREE.Group(), C = new THREE.Group(); C.position.set(0, y, z); C.rotation.set(rx, 0, rz); C.scale.setScalar(r); C.add(q.g); L.add(C); root.add(L); q.g = L; }
    const q = a.gorro; root.getWorldQuaternion(_q2).invert(); q.g.quaternion.copy(_q2).multiply(camera.quaternion).multiply(daFoto(d, DIR)); q.g.scale.setScalar(tam); q.g.position.set(0, (st.jump || 0) - (st.sit ? .22 : 0), 0); if (q.recua) q.g.position.add(V(0, 0, -(q.recua * tam)).applyQuaternion(camera.quaternion).applyQuaternion(_q2)); /* capuz e turbante: o rosto da foto fica na frente do forro */ q.g.visible = !st.dead && (st.fade ?? 1) > .5 && (!TOUCH || Math.abs(camera.position.x - root.getWorldPosition(_p).x) + Math.abs(camera.position.z - _p.z) < 30); (q.anda || balanca)(q, dt, st);
  }

  // ---------------- a caixa de presente
  let cx = null; const CONF = [0xe01830, 0x1f9a4a, 0xffd060, 0xffffff];
  const particula = (p, cor, o) => { if (typeof VFX !== 'undefined') VFX.particle(p, cor, o); };
  function caixa() {
    const verde = M(0x14693a, { tx: 'pano' }), verm = M(0x980a1a, { tx: 'pano' }), ouro = M(0xd8a032, { tx: 'metal', metalness: .8, roughness: .35 }), g = new THREE.Group(); let o = obra();
    o.p(new THREE.BoxGeometry(1.1, .82, 1.1), verm, 0, .41, 0); for (const r of [0, PI / 2]) { o.p(new THREE.BoxGeometry(.24, .835, 1.115), ouro, 0, .41, 0, 1, 1, 1, 0, r, 0); } for (const [x, y, z] of [[.33, .60, .56], [-.34, .24, .56], [.36, .20, .56], [-.32, .62, .56]]) for (const r of [0, PI / 2, PI, -PI / 2]) o.p(placa([[0, .09], [.026, .026], [.09, 0], [.026, -.026], [0, -.09], [-.026, -.026], [-.09, 0], [-.026, .026]], .012, .004), verde, x * Math.cos(r) + z * Math.sin(r), y, -x * Math.sin(r) + z * Math.cos(r), 1, 1, 1, 0, r, 0);
    const corpo = o.fim(1.4); g.add(corpo); o = obra(); o.p(new THREE.BoxGeometry(1.24, .22, 1.24), verm, 0, .11, 0); for (const r of [0, PI / 2]) o.p(new THREE.BoxGeometry(.26, .235, 1.255), ouro, 0, .11, 0, 1, 1, 1, 0, r, 0);
    /* laço: quatro voltas e duas pontas */
    for (let k = 0; k < 4; k++) { const a = k * PI / 2 + PI / 4, s = Math.sin(a), c = Math.cos(a); o.p(afila([[0, .24, 0], [s * .26, .50, c * .26], [s * .44, .40, c * .44], [s * .30, .25, c * .30], [0, .25, 0]], .055, .055, 16, 8), ouro); } o.p(new THREE.SphereGeometry(.11, 14, 10), ouro, 0, .29, 0); for (const s of [-1, 1]) o.p(afila([[0, .27, 0], [s * .22, .26, .16], [s * .46, .10, .40], [s * .52, -.16, .60]], .05, .035, 10, 6), ouro);
    const tampa = new THREE.Group(); tampa.add(o.fim(1.4)); tampa.position.y = .80; g.add(tampa); return { g, tampa };
  }
  function presente(op) {
    if (cx) return; const w = camS.yaw || 0; let x = P.x, z = P.z;
    /* ao lado do herói, do jeito que a câmera vê: direita, esquerda ou mais para a frente (atrás das asas ninguém via a caixa) */
    for (const [d, f] of [[2.7, .5], [-2.7, .5], [2.2, 1.8], [-2.2, 1.8], [0, 3.2], [0, -2.4]]) { const X = P.x + Math.cos(w) * d - Math.sin(w) * f, Z = P.z - Math.sin(w) * d - Math.cos(w) * f; if (typeof blocked === 'function' && blocked(X, Z, .8)) continue; x = X; z = Z; break; }
    const y = inTower(z) ? P.y : groundY(x, z), C = caixa(); C.g.position.set(x, y + 11, z); C.g.rotation.y = Math.atan2(P.x - x, P.z - z); scene.add(C.g); cx = { ...C, x, y, z, t: 0, op, chap: null, fase: 0 };
    if (typeof autoStop === 'function') autoStop(''); P.face = Math.atan2(x - P.x, z - P.z); if (typeof banner === 'function') banner('🎁 CHEGOU UM PRESENTE');
  }
  function update(dt) {
    const c = cx; if (!c) return; c.t += dt; const t = c.t, S = Math.sin, topo = V(c.x, c.y + 1.1, c.z);
    if (Math.random() < dt * 14) particula(V(c.x + rand(-3, 3), c.y + rand(3, 5), c.z + rand(-3, 3)), 0xffffff, { size: rand(.06, .13), v: V(rand(-.3, .3), -.9, rand(-.3, .3)), drag: .1, life: 3, op: .9 });   /* neve em volta */
    if (t < .85) { const k = t / .85; c.g.position.y = c.y + 11 * (1 - k * k); }
    else { if (c.fase < 1) { c.fase = 1; Audio8.sfx('boom'); if (typeof VFX !== 'undefined') VFX.wave(c.x, c.z, 2.4, 0xffe6a0, .5); TREMOR = Math.max(TREMOR, .25); }
      const q = t - .85, sal = Math.max(0, S(q * 9) * Math.exp(-q * 4.5)); c.g.position.y = c.y + sal * .5; const a = q > .9 && q < 2.4 ? Math.max(0, S((q - .9) * PI * 2)) : 0; c.g.rotation.z = a * S(t * 46) * .07; c.g.scale.set(1 + a * .03, 1 - a * .05, 1 + a * .03); if (a > .5 && Math.random() < dt * 12) particula(topo.clone(), 0xffd060, { size: .22, speed: 1.4, g: -1, life: .7 }); }
    if (t > 3.3 && c.fase < 2) { c.fase = 2; Audio8.sfx('trombeta'); if (typeof VFX !== 'undefined') VFX.flash(topo, 0xffe6a0, 6); for (let i = 0; i < (TOUCH ? 46 : 80); i++) particula(topo.clone(), CONF[i % 4], { size: rand(.10, .22), speed: rand(3, 8), g: 6, life: rand(1.2, 2.4), spin: true }); c.chap = (c.op.coisa || peca)(); c.chap.g.scale.setScalar(.36); c.chap.g.position.copy(topo); scene.add(c.chap.g); c.de = topo.clone(); }
    if (c.fase >= 2) { const k = Math.min(1, (t - 3.3) / .9); c.tampa.position.set(k * 1.1, .80 + 2.0 * S(k * PI * .72) - .8 * k * k, -k * .9); c.tampa.rotation.set(-k * 2.6, k * 1.2, k * .8); }
    if (c.chap) { const k = t - 3.3, h = L.sprite && L.sprite.h ? L.sprite.h * .92 : 1.6; if (k < 1.5) { c.chap.g.position.set(c.x, c.y + 1.0 + 1.5 * Math.min(1, k / .9) + S(k * 4) * .08, c.z); c.chap.g.rotation.set(-.15, k * 5.5, 0); } else if (k < 2.3) { const u = (k - 1.5) / .8, e = u * u * (3 - 2 * u), a = V(c.x, c.y + 2.5, c.z), b = V(P.x, P.y + h, P.z); c.chap.g.position.lerpVectors(a, b, e); c.chap.g.position.y += S(u * PI) * 1.2; c.chap.g.rotation.set(-.15 * (1 - u), 8.25 + (P.face - 8.25 % (2 * PI)) * e, 0); if (Math.random() < dt * 40) particula(c.chap.g.position.clone(), 0xffe6a0, { size: .16, speed: .6, life: .6 }); }
      else { scene.remove(c.chap.g); c.chap = null; if (c.op.aoVestir) c.op.aoVestir(); Audio8.sfx('level'); const q = V(P.x, P.y + h, P.z); if (typeof VFX !== 'undefined') { VFX.flash(q, 0xffffff, 3.4); VFX.wave(P.x, P.z, 2.6, 0xff5a6a, .6); } for (let i = 0; i < 26; i++) particula(q.clone(), i % 2 ? 0xffffff : 0xff5a6a, { size: rand(.10, .20), speed: rand(1, 3.4), g: 1.6, life: rand(.8, 1.6) }); c.fim = t; } if (!c.op.coisa) balanca(c.chap || c.falso || (c.falso = peca()), dt, { moving: true, face: 0 }); }
    if (c.fim && c.fase < 3 && t - c.fim > 3.4) { c.fase = 3; if (c.op.carta) c.op.carta(); }
    if (c.fim && t - c.fim > 9) { const k = Math.min(1, (t - c.fim - 9) / 1.2); c.g.scale.setScalar(Math.max(.001, 1 - k)); if (k >= 1) { scene.remove(c.g); c.g.traverse(m => { if (m.geometry) m.geometry.dispose(); }); cx = null; } }
  }
  /* neve caindo de leve em volta de quem está com o gorro */
  let nv = 0; function neve(dt) { if ((nv -= dt) > 0) return; nv = TOUCH ? .5 : .32; particula(V(P.x + rand(-1.3, 1.3), P.y + rand(2.4, 3.1), P.z + rand(-1.3, 1.3)), 0xffffff, { size: rand(.05, .10), v: V(rand(-.2, .2), -.75, rand(-.2, .2)), drag: .1, life: 2.6, op: .85 }); }
  return { peca, caixa, no3d, naFoto, tira, presente, update, neve, CABECA, get abrindo() { return !!cx; } };
})();
