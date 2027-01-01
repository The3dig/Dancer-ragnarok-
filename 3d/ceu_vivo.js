// =====================================================================
//  🐉 CÉU VIVO (25/12, o Rone: "bota como cenário uns dragões passando de vez em quando, uns grifos, águias, gárgulas de enfeite, e eles
//  se atacam de vez em quando [...] vc passando e um dragão do nada passa rugindo e soltando fogo e vai embora, ou ver ele atacando
//  ao longe uma horda de gárgulas; lembrando, são enfeites").
//   - Só enfeite: não têm vida, não batem em ninguém, não dão nada e não passam pelo servidor.
//   - A hora e a cena saem do relógio (fatias de CADA segundos): quem está no mesmo mapa vê a mesma cena na mesma hora.
//   - Cada bicho é uma escultura só (arte/criaturas/<nome>.glb), que bate asa, abre a boca e inclina na curva pela placa de vídeo. Tudo
//     (escultura e som) só desce quando a primeira cena vai começar; a entrada do jogo não pesa.
//   - Testar: CeuVivo.cena('rasante' | 'cacada' | 'briga' | 'bando' | 'ronda').
//  Criado para o jogo, não está no livro.
// =====================================================================
'use strict';
const CeuVivo = (() => {
  if (typeof Criaturas3D === 'undefined' || typeof Som === 'undefined') return null;
  const V3 = THREE.Vector3, PI = Math.PI, TAU = PI * 2, { sin, cos, min, max, abs, hypot, atan2, floor } = Math, lim = (v, a, b) => max(a, min(b, v)), mistura = (a, b, k) => a + (b - a) * k, suave = k => { k = lim(k, 0, 1); return k * k * (3 - 2 * k); }, ale = (a, b) => a + Math.random() * (b - a);
  const LEVE = typeof MODO_LEVE !== 'undefined' && MODO_LEVE, CADA = 150;
  /* envergadura (m), batidas por segundo, força da batida, velocidade (m/s), curva (rad/s) */
  const BICHO = {
    dragao: { W: 34, hz: .60, amp: .62, v: 22, curva: .62, urro: 'ceu_dragao', asa: 1, luz: 2.0, peso: 'smoothstep(.36, .75, ab) * smoothstep(.80, .95, p.y)', boca: [0, 1.25, 4.3] },
    grifo: { W: 11, hz: 1.15, amp: .60, v: 15, curva: 1.25, urro: 'ceu_grifo', luz: 1.55, peso: 'smoothstep(.32, .70, ab) * smoothstep(.85, 1.0, p.y)' },
    aguia: { W: 10, hz: .95, amp: .52, v: 16, curva: 1.35, urro: 'ceu_aguia', luz: 1.8, peso: 'smoothstep(.28, .62, ab) * step(-1.5, p.z) * smoothstep(.55, .75, p.y)' },   /* atrás de z = -1,5 é o leque da cauda */
    gargula: { W: 7, hz: 1.9, amp: .72, v: 14, curva: 2.0, urro: 'ceu_gargula', luz: 1.8, peso: 'smoothstep(.34, .75, ab) * smoothstep(1.0, 1.1, p.y)' },   /* os braços ficam abaixo da asa */
  };

  // =====================================================================  o corpo: tudo nas medidas do arquivo (frente +Z, Y para cima)
  const GLSL = `
    uniform float uBate, uAmp, uPlana, uBoca, uTorce, uPesc, uS, uL, uOmb, uY0, uT;
    void rzz(inout vec3 p, inout vec3 n, vec3 o, float a){ float s = sin(a), c = cos(a); p -= o; p = vec3(p.x * c - p.y * s, p.x * s + p.y * c, p.z) + o; n = vec3(n.x * c - n.y * s, n.x * s + n.y * c, n.z); }
    void rxx(inout vec3 p, inout vec3 n, vec3 o, float a){ float s = sin(a), c = cos(a); p -= o; p = vec3(p.x, p.y * c - p.z * s, p.y * s + p.z * c) + o; n = vec3(n.x, n.y * c - n.z * s, n.y * s + n.z * c); }
    void ryy(inout vec3 p, inout vec3 n, vec3 o, float a){ float s = sin(a), c = cos(a); p -= o; p = vec3(p.x * c + p.z * s, p.y, -p.x * s + p.z * c) + o; n = vec3(n.x * c + n.z * s, n.y, -n.x * s + n.z * c); }
    void voa(inout vec3 p, inout vec3 n){
      float ld = sign(p.x), ab = abs(p.x), x = ab / uS, A = uAmp * (1. - uPlana * .86), f = uBate;
      /* asa: o ombro desce depressa e sobe devagar; a mão da asa vem atrasada e dobra na subida */
      float w1 = PESO, w2 = smoothstep(.40, .62, x), w3 = smoothstep(.68, .95, x);
      float a1 = A * (sin(f) + .22 * sin(2. * f)) + .10 * uPlana + .05 * sin(uT * 1.3) * uPlana, a2 = A * .78 * sin(f - .95) - .16 * A * max(0., cos(f)), a3 = A * .5 * sin(f - 1.7) + .10 * uPlana;
      rzz(p, n, vec3(ld * .62 * uS, uY0, 0.), ld * w3 * a3 * .8); rzz(p, n, vec3(ld * .42 * uS, uY0, 0.), ld * w2 * a2); rzz(p, n, vec3(ld * uOmb * uS, uY0, 0.), ld * w1 * a1);
      p.z -= w2 * uS * .10 * A * max(0., cos(f));                               /* na subida a ponta recolhe para trás */
      /* corpo: sobe quando a asa desce; cauda e pescoço em onda, e os dois acompanham a curva */
      float z = p.z / uL, tr = smoothstep(-.10, -1., z), fr = smoothstep(.12, .95, z);
      p.y += uS * .055 * A * -cos(f + .5) * (1. - w1);
      p.y += uL * tr * tr * (.085 * sin(uT * 1.9 + z * 4.2) + .05 * A * sin(f - 2.2)); p.x += uL * tr * tr * (.10 * sin(uT * 1.35 + z * 3.4) - .42 * uTorce);
      p.x += uL * fr * fr * .30 * uTorce; p.y += uL * fr * fr * (.03 * sin(uT * 1.6) + uPesc);
    }
  `;
  const EXTRA = { };   /* { nome: GLSL a mais }: queixo, pata... nas medidas de cada escultura */
  const novoU = (X, B) => ({ uBate: { value: Math.random() * 6 }, uAmp: { value: B.amp }, uPlana: { value: 0 }, uBoca: { value: 0 }, uTorce: { value: 0 }, uPesc: { value: 0 }, uS: { value: X.S }, uL: { value: X.L }, uOmb: { value: X.omb }, uY0: { value: X.y0 }, uT: { value: Math.random() * 50 }, uFogoB: { value: 0 }, uPedra: { value: 0 } });
  function material(nome, X, u) {
    const m = new THREE.MeshLambertMaterial({ map: X.cor, emissiveMap: nome === 'dragao' ? X.brilho : null, emissive: nome === 'dragao' ? 0xffffff : 0x000000, side: THREE.DoubleSide });
    m.onBeforeCompile = sh => { Object.assign(sh.uniforms, u);
      sh.vertexShader = GLSL.replace('PESO', BICHO[nome].peso) + `void mexe(inout vec3 p, inout vec3 n){ ${EXTRA[nome] || ''} voa(p, n); }\n` + sh.vertexShader.replace('#include <beginnormal_vertex>', 'vec3 pM = position, nM = normal; mexe(pM, nM); vec3 objectNormal = nM;').replace('#include <begin_vertex>', 'vec3 transformed = pM;');
      /* longe, o ar cobre um pouco, mas a silhueta nunca some na névoa do chão */
      sh.fragmentShader = 'uniform float uFogoB, uPedra;\n' + sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>\n diffuseColor.rgb *= ${BICHO[nome].luz.toFixed(2)};`).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance *= 1.2 + 3. * uFogoB;')
        .replace('#include <output_fragment>', '{ float fr = 1. - saturate(abs(dot(normalize(vViewPosition), normalize(normal)))); outgoingLight += vec3(.55, .62, .85) * pow(fr, 3.) * .16; outgoingLight = mix(outgoingLight, vec3(1., .36, .08) * (.5 + fr), uPedra * .8); }\n#include <output_fragment>')
        .replace('#include <fog_fragment>', '#ifdef USE_FOG\n gl_FragColor.rgb = mix(gl_FragColor.rgb, fogColor, .60 * smoothstep(35., 260., vFogDepth));\n#endif'); };
    m.customProgramCacheKey = () => 'ceuvivo' + nome; return m;
  }
  // ---------------- carregar a escultura e medir (envergadura, comprimento, altura do ombro)
  const pron = {}; function traz(nome) {
    return pron[nome] || (pron[nome] = Criaturas3D.carrega(nome).then(X => { const g = X.geo; g.computeBoundingBox(); const b = g.boundingBox; X.S = max(-b.min.x, b.max.x); X.L = max(-b.min.z, b.max.z); const p = g.attributes.position; let s = 0, q = 0; for (let i = 0; i < p.count; i += 3) { const x = abs(p.getX(i)) / X.S; if (x > .22 && x < .40) { s += p.getY(i); q++; } } X.y0 = q ? s / q : (b.min.y + b.max.y) / 2; X.omb = .12; X.yc = (b.min.y + b.max.y) / 2; X.boca = BICHO[nome].boca || [0, X.y0, b.max.z * .97]; return X; }).catch(e => { delete pron[nome]; throw e; }));
  }

  // =====================================================================  um bicho voando
  const vivos = [], E1 = new THREE.Euler(0, 0, 0, 'YXZ'), A = new V3(), B1 = new V3(), M4 = new THREE.Matrix4();
  function nasce(nome, X, x, y, z, yaw, k = 1) {
    const B = BICHO[nome], u = novoU(X, B), m = new THREE.Mesh(X.geo, material(nome, X, u)), esc = B.W * k / (2 * X.S); m.scale.setScalar(esc); m.frustumCulled = false; m.castShadow = false; m.renderOrder = 1; scene.add(m);
    const b = { nome, B, X, u, m, esc, pos: new V3(x, y, z), yaw, pit: 0, rol: 0, v: B.v, vq: B.v, alvo: new V3(x + sin(yaw) * 50, y, z + cos(yaw) * 50), giro: 0, bate: 1, bateQ: 1, boca: 0, bocaQ: 0, t: 0, asaS: 0, queda: 0, freq: ale(.92, 1.08) }; vivos.push(b); return b;
  }
  function tira(b) { const i = vivos.indexOf(b); if (i >= 0) vivos.splice(i, 1); scene.remove(b.m); b.m.material.dispose(); b.morto = true; }
  const boca = (b, o) => { const [x, y, z] = b.X.boca; o.set(x, y - b.X.yc, z).multiplyScalar(b.esc); E1.set(b.pit, b.yaw, b.rol); return o.applyEuler(E1).add(b.pos); };
  function anda(b, dt) {
    const B = b.B; b.t += dt; const u = b.u;
    if (b.queda) {   /* atingido: vira brasa, gira e despenca */
      b.queda += dt; b.vy = (b.vy || 0) - 13 * dt; b.pos.y += b.vy * dt; b.pos.x += sin(b.yaw) * b.v * .45 * dt; b.pos.z += cos(b.yaw) * b.v * .45 * dt; b.rol += dt * 3.4; b.pit += dt * 1.1; u.uPedra.value = min(1, b.queda * 2.4); u.uPlana.value = .3; b.fum = (b.fum || 0) - dt; if (b.fum <= 0) { b.fum = TOUCH ? .16 : .09; fumo(b.pos, 2.6 * b.esc * b.X.S / 3, .45); }
    } else if (b.trilho) {   /* coreografia: a posição vem da curva; o corpo aponta para onde vai e inclina na virada */
      const x0 = b.pos.x, y0 = b.pos.y, z0 = b.pos.z; b.tr = (b.tr || 0) + dt; b.trilho(b.tr, b.pos); const vx = (b.pos.x - x0) / dt, vy = (b.pos.y - y0) / dt, vz = (b.pos.z - z0) / dt, vh = hypot(vx, vz); b.v = hypot(vh, vy);
      if (vh > .6) { let d = atan2(vx, vz) - b.yaw; d = atan2(sin(d), cos(d)); const g = d * min(1, dt * 9); b.yaw += g; b.giro += (g / dt - b.giro) * min(1, dt * 5); } b.pit += (lim(-atan2(vy, max(4, vh)), -.8, .8) - b.pit) * min(1, dt * 5); b.rol += (lim(-b.giro * .85, -1.25, 1.25) - b.rol) * min(1, dt * 4.5);
      const q = b.bateQ !== 1 ? b.bateQ : lim(.55 + b.pit * -1.7 + abs(b.giro) * .4 + .35 * sin(b.t * .55 + b.freq * 9), .06, 1); b.bate += (q - b.bate) * min(1, dt * 1.6); u.uPlana.value = 1 - b.bate; u.uTorce.value += (lim(b.giro / B.curva, -1, 1) * .5 - u.uTorce.value) * min(1, dt * 3); u.uPesc.value += ((b.olha || 0) - u.uPesc.value) * min(1, dt * 2.2);
    } else {
      const dx = b.alvo.x - b.pos.x, dy = b.alvo.y - b.pos.y, dz = b.alvo.z - b.pos.z, dh = hypot(dx, dz), yq = atan2(dx, dz); let d = yq - b.yaw; d = atan2(sin(d), cos(d)); const cm = B.curva * (b.agil || 1), gq = lim(d * 1.7, -cm, cm); b.giro += (gq - b.giro) * min(1, dt * 2.6); b.yaw += b.giro * dt;
      const pq = lim(-atan2(dy, max(6, dh)), -.75, .85); b.pit += (pq - b.pit) * min(1, dt * 1.5); b.rol += (lim(-b.giro * 1.15, -1.15, 1.15) - b.rol) * min(1, dt * 2.4);
      b.v += (b.vq * (1 + .28 * sin(b.pit)) - b.v) * min(1, dt * 1.2); const c = cos(b.pit); b.pos.x += sin(b.yaw) * c * b.v * dt; b.pos.z += cos(b.yaw) * c * b.v * dt; b.pos.y -= sin(b.pit) * b.v * dt;
      /* descendo ou em linha reta ele plana; subindo ou virando, bate */
      const q = b.bateQ !== 1 ? b.bateQ : lim(.55 + b.pit * -1.9 + abs(b.giro) * .5 + .35 * sin(b.t * .55 + b.freq * 9), .04, 1); b.bate += (q - b.bate) * min(1, dt * 1.3); u.uPlana.value = 1 - b.bate; u.uTorce.value += (b.giro / B.curva * .5 - u.uTorce.value) * min(1, dt * 3); u.uPesc.value += ((b.olha || 0) - u.uPesc.value) * min(1, dt * 2.2);
    }
    b.boca += (b.bocaQ - b.boca) * min(1, dt * 7); u.uBoca.value = b.boca; const f0 = u.uBate.value; u.uBate.value += dt * TAU * B.hz * b.freq * (.45 + .75 * b.bate); u.uT.value += dt;
    /* o golpe da asa faz vento (só o dragão, e só de perto) */
    if (B.asa && b.bate > .3 && floor(f0 / TAU - .3) !== floor(u.uBate.value / TAU - .3) && !b.queda) { const d = b.pos.distanceTo(A.set(P.x, P.y, P.z)); if (d < 110) Som.toca('ceu_asa', { x: b.pos.x, z: b.pos.z, vol: .8 * b.bate * (d < 40 ? 1.3 : 1), alcance: 120, perto: 26, folga: .1, dono: 1, treme: .16 }); }
    b.m.rotation.set(b.pit, b.yaw, b.rol, 'YXZ'); b.m.position.set(0, -b.X.yc * b.esc, 0).applyEuler(b.m.rotation).add(b.pos);   /* a escultura tem o zero na barriga: gira pelo meio do corpo */
  }
  const urra = (b, o = {}) => { b.bocaQ = 1; clearTimeout(b.cala); b.cala = setTimeout(() => { b.bocaQ = 0; }, (o.dur || 1500)); const d = hypot(b.pos.x - P.x, b.pos.z - P.z); Som.toca(b.B.urro, { x: b.pos.x, z: b.pos.z, vol: o.vol || 1, tom: o.tom || 1, alcance: o.alcance || 260, perto: o.perto || 62, folga: 0, dono: 1, pri: o.pri, abafa: d > 90 ? mistura(3200, 900, lim((d - 90) / 130, 0, 1)) : 0, eco: 1.4 }); };

  // =====================================================================  fogo: um jato só, desenhado no shader, e o que ele faz no chão
  const JATO = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendEquation: THREE.AddEquation, uniforms: { uT: { value: 0 }, uF: { value: 0 } },
    vertexShader: 'varying vec2 u; varying vec3 vN, vV; uniform float uT; void main(){ u = uv; vec3 p = position; float z = p.z, r = mix(.035, 1., pow(z, .8)); p.xy *= r * (1. + .16 * sin(z * 9. - uT * 17. + p.x * 5.) + .10 * sin(z * 21. - uT * 29. + p.y * 7.)); p.x += .05 * z * sin(uT * 7. + z * 5.); vec4 q = modelViewMatrix * vec4(p, 1.); vN = normalize(normalMatrix * vec3(position.xy, .2)); vV = normalize(-q.xyz); gl_Position = projectionMatrix * q; }',
    fragmentShader: `varying vec2 u; varying vec3 vN, vV; uniform float uT, uF; float h(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); } float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
      void main(){ float z = u.y, a = u.x * 14., q = n(vec2(a, z * 5. - uT * 9.)) * .55 + n(vec2(a * 2.1 + 4., z * 11. - uT * 15.)) * .30 + n(vec2(a * 4.3, z * 24. - uT * 22.)) * .15; float b = pow(abs(dot(normalize(vN), normalize(vV))), 1.5), cab = smoothstep(uF * 1.25, uF * 1.25 - .22, z) * smoothstep(0., .03, z); float k = smoothstep(z * .62 + .02, z * .62 + .42, q + .16) * b * cab; float calor = clamp(k * 1.5 * (1.25 - z), 0., 1.);
        vec3 c = mix(vec3(.62, .07, .01), vec3(1., .30, .03), smoothstep(.08, .42, calor)); c = mix(c, vec3(1., .62, .16), smoothstep(.40, .80, calor)); c = mix(c, vec3(1., .90, .60), smoothstep(.85, 1.25, k * 1.5 * (1.1 - z))); float al = clamp(k * 1.35, 0., 1.); gl_FragColor = vec4(c * al * 1.25, al * .86); 
        #include <tonemapping_fragment>
        #include <encodings_fragment>
      }` });
  const GJ = new THREE.CylinderGeometry(1, 1, 1, 22, 14, true); GJ.rotateX(PI / 2); GJ.translate(0, 0, .5);   /* de z=0 (boca) a z=1 */
  function fumo(p, tam, op, cor = 0x2c2622) { if (LEVE || typeof VFX === 'undefined') return; VFX.particle(p, cor, { map: VFX.T.smoke, size: tam, grow: 2.2, speed: 1.4, op, life: ale(1.2, 2.2), g: -1.2, spin: true }); }
  let luz = null; function sopra(b, alvo, dur, o = {}) {   /* abre a boca e cospe um jato na direção do alvo por dur segundos */
    const m = b.jato = new THREE.Group(), c1 = new THREE.Mesh(GJ, JATO), c2 = new THREE.Mesh(GJ, JATO); c2.scale.set(.55, .55, .92); c2.rotation.z = 1.3; m.add(c1, c2); for (const c of [c1, c2]) { c.frustumCulled = false; c.renderOrder = 5; } scene.add(m); b.sopro = { t: 0, dur, alvo: alvo.clone(), chao: !!o.chao, L: o.L || 34, R: o.R || 5.2, mar: 0, vel: o.vel || null }; b.bocaQ = 1;
    Som.toca('ceu_fogo', { x: b.pos.x, z: b.pos.z, vol: 1, alcance: 240, perto: 46, folga: 0, dono: 1, abafa: hypot(b.pos.x - P.x, b.pos.z - P.z) > 90 ? 1500 : 0 });
  }
  function jato(b, dt) {
    const s = b.sopro; if (!s) return; s.t += dt; const k = min(1, s.t / .32), f = s.t > s.dur ? max(0, 1 - (s.t - s.dur) / .45) : 1; if (f <= 0 || b.morto) { scene.remove(b.jato); b.jato = b.sopro = null; b.bocaQ = 0; if (luz) luz.intensity = 0; return; }
    boca(b, A); if (s.segue) s.alvo.copy(s.segue.pos); if (s.vel && s.t < s.dur) { s.alvo.addScaledVector(s.vel, dt); if (s.chao) s.alvo.y = chao(s.alvo.x, s.alvo.z); } B1.copy(s.alvo).sub(A); const d = B1.length(), L = min(s.L, d * 1.06); b.jato.position.copy(A); b.jato.lookAt(s.alvo); b.jato.scale.set(s.R * (.35 + .65 * L / s.L) * f, s.R * (.35 + .65 * L / s.L) * f, L); JATO.uniforms.uT.value += dt * .5; JATO.uniforms.uF.value = k * (.35 + .65 * f); b.u.uFogoB.value = k * f;
    if (!luz && !LEVE) { luz = new LuzP(0xff7a28, 0, 60, 1.6); scene.add(luz); } if (luz) { luz.position.copy(A).addScaledVector(B1.normalize(), L * .7); luz.intensity = 3.2 * k * f * (.85 + .3 * Math.random()); }
    if (s.chao && k === 1 && s.t < s.dur) { s.mar -= dt; if (s.mar <= 0) { s.mar = TOUCH ? .17 : .10; const x = s.alvo.x + ale(-2.2, 2.2), z = s.alvo.z + ale(-2.2, 2.2), y = groundY(x, z); if (typeof Golpes !== 'undefined' && Golpes.luz) { Golpes.luz('fogo', { x, y: y - .3, z, w: ale(5, 8), h: ale(6, 10), cor: 0xff7a1c, life: ale(2.4, 4.2), p: [0, 1, 1], frente: .4 }); Golpes.luz('fenda', { x, y: y + .12, z, h: ale(6, 9), cor: 0xff6a2a, life: 6, p: [9, .2, 1] }); } A.set(x, y + 2.5, z); fumo(A, ale(4, 7), .40); if (typeof VFX !== 'undefined') VFX.particle(A, 0xff8a30, { size: ale(.5, 1.1), speed: 6, life: ale(.8, 1.6), g: -3 }); } }
  }

  // ---------------- a sombra que corre no chão: chega antes dele
  let somb = null; const NS = 10; function sombra(b) {
    const y0 = groundY(b.pos.x, b.pos.z), alt = b.pos.y - y0, longe = hypot(b.pos.x - P.x, b.pos.z - P.z), op = lim(1 - (alt - 14) / 60, 0, 1) * lim(1 - (longe - 40) / 45, 0, 1) * (1 - (LASTDAY ? LASTDAY.night : 0) * .75);
    if (!somb) { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.filter = 'blur(5px)'; g.fillStyle = '#000'; g.beginPath(); g.ellipse(64, 66, 7, 40, 0, 0, 7); g.fill(); for (const s of [-1, 1]) { g.beginPath(); g.moveTo(64, 48); g.quadraticCurveTo(64 + s * 30, 34, 64 + s * 56, 52); g.quadraticCurveTo(64 + s * 44, 58, 64 + s * 40, 72); g.quadraticCurveTo(64 + s * 28, 64, 64 + s * 20, 78); g.quadraticCurveTo(64 + s * 12, 70, 64, 80); g.fill(); } const t = new THREE.CanvasTexture(c), geo = new THREE.PlaneGeometry(1, 1, NS, NS); geo.rotateX(-PI / 2); somb = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: t, color: 0x000000, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, fog: true })); somb.frustumCulled = false; somb.renderOrder = 1; somb.visible = false; scene.add(somb); }
    if (op <= .02) { somb.visible = false; return; } somb.visible = true; somb.material.opacity = .52 * op; const p = somb.geometry.attributes.position, T = b.B.W * 1.25, c = cos(b.yaw), s = sin(b.yaw), larg = max(.35, cos(b.rol)); somb.position.set(b.pos.x, 0, b.pos.z);
    for (let j = 0, i = 0; j <= NS; j++) for (let k = 0; k <= NS; k++, i++) { const lx = -(k / NS - .5) * T * larg, lz = (.5 - j / NS) * T, x = lx * c + lz * s, z = -lx * s + lz * c; p.setXYZ(i, x, groundY(b.pos.x + x, b.pos.z + z) + .12, z); } p.needsUpdate = true;
  }

  // =====================================================================  o olhar: a câmera do jogo quase não mostra o céu; ela levanta de leve, e larga se a pessoa mexer
  let olhar = null; const podeOlhar = () => !(typeof dialogOpen !== 'undefined' && dialogOpen) && !(typeof GuardiaoLimiar !== 'undefined' && document.body.classList.contains('gl-on')) && !document.body.classList.contains('com-janela');
  function olha(para, seg, sobe = 0) { const o = olhar; if (o && o.t < o.seg || !podeOlhar() || camS.pitch < para + .06) return; olhar = { de: o ? o.de : camS.pitch, para, seg, sobe, t: 0, pus: camS.pitch, s0: o ? o.s0 : camS.sobe || 0, ini: camS.pitch }; }
  function guia(dt) {
    const o = olhar; if (!o) return; if (abs(camS.pitch - o.pus) > .004 || !podeOlhar()) { camS.sobe = o.s0; olhar = null; return; } o.t += dt; const k = suave(o.t / 1.1) * (1 - suave((o.t - o.seg) / 1.5)); camS.pitch = o.pus = mistura(o.t < o.seg ? o.ini : o.de, o.para, k); camS.sobe = o.s0 + o.sobe * k; if (o.t > o.seg + 1.5) { camS.pitch = o.de; camS.sobe = o.s0; olhar = null; }
  }

  // =====================================================================  as cenas
  let cena = null, ultima = 0; const sorte = (a, b) => { const s = sin(a * 127.1 + b * 311.7) * 43758.5453; return s - floor(s); }, chao = (x, z) => { try { return max(0, groundY(x, z)); } catch (e) { return 0; } };
  const frente = (d, ang = 0) => { const y = camS.yaw + PI + ang; return [P.x + sin(y) * d, P.z + cos(y) * d]; };   /* um ponto a d metros, para onde a câmera olha */
  /* quadro: um palco na frente da câmera, a d metros e h de altura. Q(o, direita, cima, fundo) põe o ponto; com true, só a direção */
  const quadro = (d, h, ang = 0) => { const y = camS.yaw + PI + ang, s = sin(y), c = cos(y), cx = P.x + s * d, cz = P.z + c * d, cy = P.y + h; return (o, x, up, z, dir) => o.set((dir ? 0 : cx) - c * x + s * z, (dir ? 0 : cy) + up, (dir ? 0 : cz) + s * x + c * z); };
  const herm = (p0, v0, p1, v1, T) => (t, o) => { const k = min(1, t / T), k2 = k * k, k3 = k2 * k, a = 2 * k3 - 3 * k2 + 1, b = (k3 - 2 * k2 + k) * T, c = -2 * k3 + 3 * k2, d = (k3 - k2) * T; o.set(p0.x * a + v0.x * b + p1.x * c + v1.x * d, p0.y * a + v0.y * b + p1.y * c + v1.y * d, p0.z * a + v0.z * b + p1.z * c + v1.z * d); if (t > T) o.addScaledVector(v1, t - T); return o; };
  const vel = (f, t) => { const a = new V3(), b = new V3(); f(t, a); f(t + .05, b); return b.sub(a).multiplyScalar(20); }, rumo = (f, t) => { const v = vel(f, t); return [v.x, v.z]; };
  const ate = (f, de, v0, T) => herm(de, v0, f(T, new V3()), vel(f, T), T), sai = (f, t0, para, T) => { const p = f(t0, new V3()), v = para.clone().sub(p).multiplyScalar(1.25 / T); return herm(p, vel(f, t0), para, v, T); };   /* entra numa curva; sai dela para longe */
  const CENAS = {
    /* o dragão surge por trás, passa rente por cima, cospe fogo num lugar vazio lá na frente e vai embora */
    async rasante(r) {
      const H = [];
      const X = await traz('dragao'), px = P.x, pz = P.z, y0 = chao(px, pz), limpo = d => { let ruim = 0; for (let k = 34; k <= 80; k += 9) { const x = px + sin(d) * k, z = pz + cos(d) * k; if (NPCS.some(n => hypot(n.x - x, n.z - z) < 11) || (typeof naCidadeXZ === 'function' && naCidadeXZ(x, z))) return false; if (blocked(x, z)) ruim++; } return ruim < 3; };   /* nada de queimar gente, casa ou barraca: sem lugar vazio, o jato sai no ar */
      const y = camS.yaw + PI, L = [.12, -.12, .26, -.26, .4, -.4].map(q => y + q * (r() < .5 ? 1 : -1)), dir = L.find(limpo) || L[0], fogo = limpo(dir), lado = sin(dir - y) < 0 ? -1 : 1, sd = sin(dir), cd = cos(dir), ent = [px - sd * 190 + cd * lado * 40, pz - cd * 190 - sd * lado * 40], em = k => [px + sd * k, pz + cd * k];
      const b = nasce('dragao', X, ent[0], y0 + 74, ent[1], atan2(px - ent[0], pz - ent[1])); let f = 0; b.vq = b.v = 26; b.bateQ = .75; H.push([0.5, () => { if (!b.morto) urra(b, { vol: .9, tom: .92, perto: 95 }); }]); const passa = em(7), adiante = em(62);
      return { hora: H, bichos: [b], dur: 36, passo(t, dt) {
        sombra(b); const ao = (b.pos.x - px) * sd + (b.pos.z - pz) * cd;   /* quanto já passou do herói, na direção do voo */
        if (f === 0) { b.alvo.set(passa[0], chao(...passa) + 17, passa[1]); if (ao > -46 && !b.viu) { b.viu = 1; olha(-.10, 6.4, 1.5); } if (ao > -34) { f = 1; b.bateQ = .12; urra(b, { vol: 1.15, tom: 1, perto: 60, pri: .5 }); } }
        else if (f === 1) { b.alvo.set(adiante[0], chao(...adiante) + 18, adiante[1]); if (ao > -6 && !b.tremeu) { b.tremeu = 1; TREMOR = max(TREMOR, .55); } if (ao > 8) { f = 2; b.olha = -.12; b.vq = 17; if (fogo) { const q = em(40); sopra(b, A.set(q[0], chao(...q), q[1]), 2.1, { chao: true, L: 46, R: 8.5, vel: new V3(sd * 18, 0, cd * 18) }); } else { b.vq = 15; const q = em(ao + 58); sopra(b, A.set(q[0], b.pos.y - 7, q[1]), 2.3, { L: 44, R: 9, vel: new V3(sd * 16, -.6, cd * 16) }); } } }
        else if (f === 2) { const q = em(120); b.alvo.set(q[0], chao(...adiante) + 22, q[1]); if (!b.sopro && ao > 40) { f = 3; b.olha = .05; b.bateQ = 1; b.vq = 24; H.push([0.9, () => { if (!b.morto) urra(b, { vol: .9, tom: .95, perto: 80 }); }]); } }
        else b.alvo.set(px + sin(dir + lado * .5) * 340, y0 + 120, pz + cos(dir + lado * .5) * 340);
        return f === 3 && hypot(b.pos.x - P.x, b.pos.z - P.z) > 235; } };
    },
    /* ao longe: um dragão cruza a vista no meio de uma horda de gárgulas; umas caem em brasa, o resto foge */
    async cacada(r) {
      const H = [];
      const [XD, XG] = await Promise.all([traz('dragao'), traz('gargula')]), Q = quadro(88, 30, (r() - .5) * .3), n = LEVE ? 3 : TOUCH ? 5 : 8, ld = r() < .5 ? -1 : 1, T0 = 5, d = nasce('dragao', XD, 0, 0, 0, 0), G = []; let tf = 1e9, foge = null;
      const curva = (t, o) => Q(o, 34 * ld * sin(t * .46 - 1.2), 4.5 * sin(t * .78 + 1), 13 * sin(t * .92 - 2.4)), entra = ate(curva, Q(new V3(), -170 * ld, 26, 46), Q(new V3(), 24 * ld, -2, -5, true), T0);
      const dragao = (t, o) => t < T0 ? entra(t, o) : t < tf ? curva(t, o) : foge(t - tf, o); d.trilho = dragao; dragao(0, d.pos); d.yaw = atan2(...rumo(dragao, 0));
      for (let i = 0; i < n; i++) { const g = nasce('gargula', XG, 0, 0, 0, 0, ale(.9, 1.25)), fz = i / n * TAU + r(), raio = 10 + r() * 9, w = (1.0 + r() * .6) * (i % 2 ? -1 : 1), h = 4 + r() * 5; g.volta = (t, o) => { const a = fz + t * w, k = raio * (.62 + .38 * sin(t * .9 + fz * 3)); return Q(o, k * cos(a) * 1.2, h * sin(a * 1.3 + fz * 2), k * sin(a), true); };
        g.trilho = (t, o) => { dragao(max(0, t - .3), o); g.volta(t, B1); if (g.vitima !== undefined) { const q = suave((t - g.vitima) / .8); const [fx, fz2] = rumo(dragao, t), m = hypot(fx, fz2) || 1; A.set(fx / m * 36, 2.5 * sin(t * 3), fz2 / m * 36); B1.lerp(A, q); } if (g.foge) g.foge(t, o); else o.add(B1); }; g.trilho(0, g.pos); G.push(g); }
      H.push([1.5, () => { if (!d.morto) urra(d, { perto: 105, vol: 1 }); }]); H.push([2.2, () => olha(.02, 11, 1)]); let prox = 6.2, caidas = 0; const ALVOS = min(n - 2, LEVE ? 1 : 3);
      return { hora: H, bichos: [d, ...G], dur: 36, passo(t) {
        const vivas = G.filter(g => !g.queda && !g.morto);
        for (const g of vivas) if (t > (g.som || 2) && r() < .02) { g.som = t + ale(3, 6); Som.toca(r() < .5 ? 'ceu_gargula' : 'ceu_choque', { x: g.pos.x, z: g.pos.z, vol: .8, alcance: 220, perto: 58, folga: .25, abafa: 1900, dono: 1 }); }
        if (t < tf && t > prox && caidas < ALVOS && !d.sopro) { const g = vivas.find(g => g.vitima === undefined); if (g) { prox = t + 3.6; caidas++; g.vitima = g.tr || t; g.arde = t + 1.0; g.cai = t + 1.9; } }
        for (const g of vivas) if (g.arde && t > g.arde) { g.arde = 0; if (!d.sopro) { sopra(d, g.pos, 1.4, { L: 40, R: 6.4 }); d.sopro.segue = g; } }
        for (const g of vivas) if (g.cai && t > g.cai) { g.cai = 0; { g.queda = .001; g.v = 13; if (d.sopro) d.sopro.segue = null; urra(g, { perto: 66, vol: .8, tom: .9, dur: 900 }); } }
        for (const g of G) if (g.queda && !g.morto && g.pos.y < chao(g.pos.x, g.pos.z) + 1) { Som.toca('ceu_quebra', { x: g.pos.x, z: g.pos.z, vol: 1, alcance: 220, perto: 66, folga: 0, abafa: 1600, dono: 1 }); for (let i = 0; i < 5; i++) fumo(g.pos, ale(3, 6), .5); tira(g); }
        if (tf > 1e8 && t > 18.5) { tf = d.tr; foge = sai(curva, tf, Q(new V3(), 210 * ld, 74, 120), 11); urra(d, { perto: 105, vol: 1.1, tom: .94 }); for (const g of vivas) { const a = r() * TAU, k0 = g.tr, p0 = g.pos.clone(), v = new V3(sin(a) * 17, 3.5, cos(a) * 17); g.foge = (tt, o) => o.copy(p0).addScaledVector(v, tt - k0); } }
        return t > tf + 11; } };
    },
    /* grifo e águia gigante: rodam um em volta do outro, se agarram no ar, soltam pena e cada um vai para um lado */
    async briga(r) {
      const H = [];
      const [XG, XA] = await Promise.all([traz('grifo'), traz('aguia')]), Q = quadro(46 + r() * 8, 16, (r() - .5) * .3), g = nasce('grifo', XG, 0, 0, 0, 0), a = nasce('aguia', XA, 0, 0, 0, 0), T0 = 3.4, TB = [5.2, 8.4, 11.6], TF = 15.5;
      const raio = t => { let k = 11 + 2.5 * sin(t * 1.1); for (const b of TB) k = mistura(k, 1.9, Math.exp(-((t - b) * (t - b)) / .28)); return k; }, danca = f => (t, o) => { const w = t * 1.25 + f, k = raio(t); let cai = 0; for (const b of TB) cai -= 3.4 * Math.exp(-((t - b - .35) * (t - b - .35)) / .5); return Q(o, k * cos(w) * 1.25, cai + 2.6 * sin(t * .9 + f), k * sin(w) * .8); };
      [[g, 0, -1], [a, PI, 1]].forEach(([b, f, l]) => { const dz = danca(f), en = ate(dz, Q(new V3(), 120 * l, 12, 40), Q(new V3(), -20 * l, 0, -4, true), T0), fo = sai(dz, TF, Q(new V3(), 170 * l, 46, 120), 9.5); b.trilho = (t, o) => t < T0 ? en(t, o) : t < TF ? dz(t, o) : fo(t - TF, o); b.trilho(0, b.pos); b.yaw = atan2(...rumo(b.trilho, 0)); });
      H.push([0.9, () => { if (!g.morto) urra(g, { perto: 46, dur: 1100 }); }]); H.push([2.3, () => { if (!a.morto) urra(a, { perto: 46, dur: 900 }); }]); H.push([1.9, () => olha(.06, 9.5, .8)]); let k = 0;
      return { hora: H, bichos: [g, a], dur: 28, passo(t) {
        if (k < TB.length && t > TB[k] - .15) { k++; Som.toca('ceu_choque', { x: g.pos.x, z: g.pos.z, vol: 1, alcance: 170, perto: 44, folga: 0, dono: 1 }); urra(k % 2 ? a : g, { perto: 46, dur: 700, vol: .9 }); if (typeof VFX !== 'undefined') for (let i = 0; i < (TOUCH ? 8 : 15); i++) VFX.particle(A.copy(g.pos).lerp(a.pos, .5), i % 2 ? 0xd8c8a8 : 0x8a6a48, { map: VFX.T.feather, size: ale(.6, 1.1), speed: 5, g: 1.4, drag: 1.5, life: ale(1.8, 3.4), spin: true }); }
        if (t > TF && !g.adeus) { g.adeus = 1; urra(a, { perto: 60, dur: 900 }); } return t > TF + 9.4; } };
    },
    /* bando em cunha, cruzando a vista */
    async bando(r) {
      const H = [];
      const nome = r() < .68 ? 'aguia' : 'grifo', X = await traz(nome), n = LEVE ? 3 : 5, ld = r() < .5 ? -1 : 1, Q = quadro(48 + r() * 14, 15 + r() * 4, (r() - .5) * .2), L = []; for (let i = 0; i < n; i++) { const f = ceil2(i), sl = i % 2 ? 1 : -1, b = nasce(nome, X, 0, 0, 0, 0, ale(.84, 1.04)), h = ale(-1, 1), z = ale(-1, 1); b.trilho = (t, o) => Q(o, ld * (t * 14.5 - 150 - f * 8.5), h + 1.5 * sin(t * .5 + f) + f * .7, sl * f * 7 + z + 10 * sin(t * .13 - 1)); b.trilho(0, b.pos); b.yaw = atan2(...rumo(b.trilho, 0)); L.push(b); } let grito = 4 + r() * 2; H.push([6.2, () => olha(.10, 6.5, .6)]);
      return { hora: H, bichos: L, dur: 27, passo(t) { if (t > grito) { grito = t + ale(4, 7); urra(L[floor(Math.random() * L.length)], { perto: 44, vol: .85, dur: 800 }); } return t > 25; } };
    },
    /* de noite: gárgulas rondando em círculo, e somem no escuro */
    async ronda(r) {
      const H = [];
      const X = await traz('gargula'), n = LEVE ? 2 : 3, Q = quadro(42 + r() * 10, 14, (r() - .5) * .3), L = [], T0 = 5, TF = 17; for (let i = 0; i < n; i++) { const f = i / n * TAU + r() * .6, R = 15 + r() * 8, b = nasce('gargula', X, 0, 0, 0, 0, ale(.95, 1.2)), roda = (t, o) => Q(o, R * cos(t * .85 + f), 3 * sin(t * .8 + f * 2), R * .7 * sin(t * .85 + f)), en = ate(roda, Q(new V3(), 130 * (i % 2 ? 1 : -1), 30, 80), Q(new V3(), (i % 2 ? -1 : 1) * 18, -3, -9, true), T0), fo = sai(roda, TF, Q(new V3(), 150 * (i % 2 ? -1 : 1), 55, 130), 9); b.trilho = (t, o) => t < T0 ? en(t, o) : t < TF ? roda(t, o) : fo(t - TF, o); b.trilho(0, b.pos); b.yaw = atan2(...rumo(b.trilho, 0)); L.push(b); } let grito = 4; H.push([4.2, () => olha(.08, 8, .7)]);
      return { hora: H, bichos: L, dur: 28, passo(t) { if (t > grito) { grito = t + ale(3, 6); urra(L[floor(Math.random() * L.length)], { perto: 40, vol: .8, dur: 700 }); } return t > TF + 9; } };
    },
  };
  const ceil2 = i => Math.ceil(i / 2);

  // =====================================================================  quando
  const aoAr = () => typeof running !== 'undefined' && running && !P.dead && !inTower(P.z) && !(typeof inCidade === 'function' && inCidade(P.x, P.z)) && !(typeof FILMA !== 'undefined' && FILMA.on);
  const lutaGrande = () => mobs.some(m => !m.dead && m.d && (m.d.boss || m.d.world || m.d.field) && m.state === 'chase' && hypot(m.x - P.x, m.z - P.z) < 45) || (typeof Devorador !== 'undefined' && Devorador.info().ativo);
  /* o que passa em cada mapa, de dia e de noite */
  const LISTA = { reino: ['bando', 'briga', 'rasante', 'bando', 'cacada'], praia: ['bando', 'bando', 'briga', 'rasante'], valdora: ['rasante', 'cacada', 'cacada', 'rasante'], floresta: ['ronda', 'cacada', 'briga', 'rasante'], vale: ['ronda', 'ronda', 'cacada', 'rasante'], memorias: ['bando', 'cacada', 'briga', 'rasante'] }, NOITE = ['ronda', 'cacada', 'ronda', 'rasante'];
  async function comeca(nome, semente = Math.random() * 1e4) {
    if (cena) return false; let k = 0; const r = () => sorte(semente, ++k); cena = { nome, espera: true }; ultima = performance.now(); try { Som.traz && Som.traz('ceu'); const c = await CENAS[nome](r); if (!cena || !aoAr()) { for (const b of c.bichos) tira(b); cena = null; return false; } cena = { nome, t: 0, ...c }; return true; } catch (e) { cena = null; return false; }
  }
  function acaba() { if (!cena) return; for (const b of (cena.bichos || []).slice()) { if (b.jato) { scene.remove(b.jato); b.jato = b.sopro = null; } if (!b.morto) tira(b); } cena = null; if (olhar && olhar.t < olhar.seg) olhar.t = olhar.seg; if (somb) somb.visible = false; if (luz) luz.intensity = 0; }
  /* 31/12: uma criatura que passa por causa de alguém (entradas.js): voa num trilho dado, fora das cenas do relógio, no mundo ou num palco (pai) */
  const visitas = []; async function visita(nome, o) {
    const X = await traz(nome); if (o.vivo && !o.vivo()) return; const b = nasce(nome, X, 0, 0, 0, 0, o.k || 1); if (o.pai) o.pai.add(b.m); b.trilho = o.trilho; o.trilho(0, b.pos); const q = new V3(); o.trilho(.05, q); b.yaw = atan2(q.x - b.pos.x, q.z - b.pos.z); if (o.fogo) { b.u.uPedra.value = 1; b.u.uFogoB.value = 1; } visitas.push({ b, o, t: 0 });
  }
  function andaVisitas(dt) { for (let i = visitas.length - 1; i >= 0; i--) { const { b, o } = visitas[i], v = visitas[i]; v.t += dt; if (v.t > o.dur || (o.vivo && !o.vivo())) { if (o.pai) o.pai.remove(b.m); tira(b); visitas.splice(i, 1); continue; } anda(b, dt); if (o.urra && v.t > o.urra && !v.urrou) { v.urrou = 1; if (!o.mudo) urra(b, { vol: o.pai ? .5 : 1.1, perto: 60 }); else { b.bocaQ = 1; setTimeout(() => { b.bocaQ = 0; }, 1500); } } } }
  let fatia = -1, conf = 0, fora = 0, viu = 0, ligado = true;
  function update(dt) {
    guia(min(.05, dt)); if (visitas.length) andaVisitas(min(.05, dt)); if (cena && !cena.espera) {
      if (!aoAr()) return acaba(); const d = min(.05, dt); cena.t += d; for (const q of cena.hora || []) if (!q.foi && cena.t >= q[0]) { q.foi = 1; q[1](); } let fim = false; try { fim = cena.passo(cena.t, d); } catch (e) { fim = true; } for (const b of cena.bichos) if (!b.morto) { anda(b, d); jato(b, d); } if (fim || cena.t > cena.dur) acaba(); return;
    }
    if (!ligado || cena || (conf -= dt) > 0) return; conf = 1; if (!aoAr()) { fora = 0; return; } fora += 1;
    const ag = Date.now() / 1000, F = floor(ag / CADA), s = ag - F * CADA, mapa = mapaDe(P.x, P.z), id = Object.keys(LISTA).indexOf(mapa); if (id < 0) return;
    /* a primeira vez na sessão vem logo, e é o dragão; depois, pelo relógio */
    if (!viu && fora > 70 && !lutaGrande()) { viu = 1; fatia = F; return void comeca('rasante', F * 7 + id); }
    if (F === fatia || fora < 12 || performance.now() - ultima < 70000) return; if (sorte(F, id + 3) > .62) { fatia = F; return; } if (s < 12 + 80 * sorte(F, id + 9)) return; fatia = F; const L = LASTDAY && LASTDAY.night > .55 ? NOITE : LISTA[mapa]; let n = L[floor(sorte(F, id + 21) * L.length)]; if (n === 'rasante' && lutaGrande()) n = 'bando'; viu = 1; comeca(n, F * 7 + id);
  }
  return { BICHO, EXTRA, CENAS, cena: (n, s) => comeca(n, s), acaba, update, vivos, traz, visita, olha, get atual() { return cena; }, get ligado() { return ligado; }, set ligado(v) { ligado = v; } };
})();
