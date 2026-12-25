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
    dragao: { W: 34, hz: .60, amp: .62, v: 22, curva: .62, urro: 'ceu_dragao', asa: 1 },
    grifo: { W: 11, hz: 1.15, amp: .60, v: 15, curva: 1.25, urro: 'ceu_grifo' },
    aguia: { W: 10, hz: .95, amp: .52, v: 16, curva: 1.35, urro: 'ceu_aguia' },
    gargula: { W: 7, hz: 1.9, amp: .72, v: 14, curva: 2.0, urro: 'ceu_gargula' },
  };

  // =====================================================================  o corpo: tudo nas medidas do arquivo (frente +Z, Y para cima)
  const GLSL = `
    uniform float uBate, uAmp, uPlana, uBoca, uTorce, uPesc, uS, uL, uOmb, uY0, uT;
    void rzz(inout vec3 p, inout vec3 n, vec3 o, float a){ float s = sin(a), c = cos(a); p -= o; p = vec3(p.x * c - p.y * s, p.x * s + p.y * c, p.z) + o; n = vec3(n.x * c - n.y * s, n.x * s + n.y * c, n.z); }
    void rxx(inout vec3 p, inout vec3 n, vec3 o, float a){ float s = sin(a), c = cos(a); p -= o; p = vec3(p.x, p.y * c - p.z * s, p.y * s + p.z * c) + o; n = vec3(n.x, n.y * c - n.z * s, n.y * s + n.z * c); }
    void ryy(inout vec3 p, inout vec3 n, vec3 o, float a){ float s = sin(a), c = cos(a); p -= o; p = vec3(p.x * c + p.z * s, p.y, -p.x * s + p.z * c) + o; n = vec3(n.x * c + n.z * s, n.y, -n.x * s + n.z * c); }
    void voa(inout vec3 p, inout vec3 n){
      float ld = sign(p.x), x = abs(p.x) / uS, A = uAmp * (1. - uPlana * .86), f = uBate;
      /* asa: o ombro desce depressa e sobe devagar; a mão da asa vem atrasada e dobra na subida */
      float w1 = smoothstep(uOmb, uOmb + .10, x), w2 = smoothstep(.40, .62, x), w3 = smoothstep(.68, .95, x);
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
    const m = new THREE.MeshLambertMaterial({ map: X.cor, emissiveMap: X.brilho || null, emissive: X.brilho ? 0xffffff : 0x000000, side: THREE.DoubleSide });
    m.onBeforeCompile = sh => { Object.assign(sh.uniforms, u);
      sh.vertexShader = GLSL + `void mexe(inout vec3 p, inout vec3 n){ ${EXTRA[nome] || ''} voa(p, n); }\n` + sh.vertexShader.replace('#include <beginnormal_vertex>', 'vec3 pM = position, nM = normal; mexe(pM, nM); vec3 objectNormal = nM;').replace('#include <begin_vertex>', 'vec3 transformed = pM;');
      /* longe, o ar cobre um pouco, mas a silhueta nunca some na névoa do chão */
      sh.fragmentShader = 'uniform float uFogoB, uPedra;\n' + sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance *= 1. + 2.5 * uFogoB;')
        .replace('#include <output_fragment>', '{ float fr = 1. - saturate(abs(dot(normalize(vViewPosition), normalize(normal)))); outgoingLight += vec3(.55, .62, .85) * pow(fr, 3.) * .16; outgoingLight = mix(outgoingLight, vec3(1., .36, .08) * (.5 + fr), uPedra * .8); }\n#include <output_fragment>')
        .replace('#include <fog_fragment>', '#ifdef USE_FOG\n gl_FragColor.rgb = mix(gl_FragColor.rgb, fogColor, .60 * smoothstep(35., 260., vFogDepth));\n#endif'); };
    m.customProgramCacheKey = () => 'ceuvivo' + nome; return m;
  }
  // ---------------- carregar a escultura e medir (envergadura, comprimento, altura do ombro)
  const pron = {}; function traz(nome) {
    return pron[nome] || (pron[nome] = Promise.resolve(BONECO[nome] ? BONECO[nome]() : Criaturas3D.carrega(nome)).then(X => { const g = X.geo; g.computeBoundingBox(); const b = g.boundingBox; X.S = max(-b.min.x, b.max.x); X.L = max(-b.min.z, b.max.z); const p = g.attributes.position; let s = 0, q = 0; for (let i = 0; i < p.count; i += 3) { const x = abs(p.getX(i)) / X.S; if (x > .22 && x < .40) { s += p.getY(i); q++; } } X.y0 = q ? s / q : (b.min.y + b.max.y) / 2; X.omb = MEDIDA[nome] && MEDIDA[nome].omb || .12; X.boca = MEDIDA[nome] && MEDIDA[nome].boca || [0, X.y0, b.max.z * .97]; return X; }).catch(e => { delete pron[nome]; throw e; }));
  }
  const MEDIDA = {}, BONECO = {};   /* MEDIDA: onde fica o ombro e a boca de cada escultura; BONECO: figura provisória, feita em código (só até a escultura chegar) */

  // =====================================================================  um bicho voando
  const vivos = [], E1 = new THREE.Euler(0, 0, 0, 'YXZ'), A = new V3(), B1 = new V3(), M4 = new THREE.Matrix4();
  function nasce(nome, X, x, y, z, yaw, k = 1) {
    const B = BICHO[nome], u = novoU(X, B), m = new THREE.Mesh(X.geo, material(nome, X, u)), esc = B.W * k / (2 * X.S); m.scale.setScalar(esc); m.frustumCulled = false; m.castShadow = false; m.renderOrder = 1; scene.add(m);
    const b = { nome, B, X, u, m, esc, pos: new V3(x, y, z), yaw, pit: 0, rol: 0, v: B.v, vq: B.v, alvo: new V3(x + sin(yaw) * 50, y, z + cos(yaw) * 50), giro: 0, bate: 1, bateQ: 1, boca: 0, bocaQ: 0, t: 0, asaS: 0, queda: 0, freq: ale(.92, 1.08) }; vivos.push(b); return b;
  }
  function tira(b) { const i = vivos.indexOf(b); if (i >= 0) vivos.splice(i, 1); scene.remove(b.m); b.m.material.dispose(); b.morto = true; }
  const boca = (b, o) => { const [x, y, z] = b.X.boca; o.set(x, y, z).multiplyScalar(b.esc); E1.set(b.pit, b.yaw, b.rol); return o.applyEuler(E1).add(b.pos); };
  function anda(b, dt) {
    const B = b.B; b.t += dt; const u = b.u;
    if (b.queda) {   /* atingido: vira brasa, gira e despenca */
      b.queda += dt; b.vy = (b.vy || 0) - 13 * dt; b.pos.y += b.vy * dt; b.pos.x += sin(b.yaw) * b.v * .45 * dt; b.pos.z += cos(b.yaw) * b.v * .45 * dt; b.rol += dt * 3.4; b.pit += dt * 1.1; u.uPedra.value = min(1, b.queda * 2.4); u.uPlana.value = .3; b.fum = (b.fum || 0) - dt; if (b.fum <= 0) { b.fum = TOUCH ? .16 : .09; fumo(b.pos, 2.6 * b.esc * b.X.S / 3, .45); }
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
    b.m.position.copy(b.pos); b.m.rotation.set(b.pit, b.yaw, b.rol, 'YXZ');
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
    const m = b.jato = new THREE.Group(), c1 = new THREE.Mesh(GJ, JATO), c2 = new THREE.Mesh(GJ, JATO); c2.scale.set(.55, .55, .92); c2.rotation.z = 1.3; m.add(c1, c2); for (const c of [c1, c2]) { c.frustumCulled = false; c.renderOrder = 5; } scene.add(m); b.sopro = { t: 0, dur, alvo: alvo.clone(), chao: !!o.chao, L: o.L || 34, R: o.R || 5.2, mar: 0 }; b.bocaQ = 1;
    Som.toca('ceu_fogo', { x: b.pos.x, z: b.pos.z, vol: 1, alcance: 240, perto: 46, folga: 0, dono: 1, abafa: hypot(b.pos.x - P.x, b.pos.z - P.z) > 90 ? 1500 : 0 });
  }
  function jato(b, dt) {
    const s = b.sopro; if (!s) return; s.t += dt; const k = min(1, s.t / .32), f = s.t > s.dur ? max(0, 1 - (s.t - s.dur) / .45) : 1; if (f <= 0 || b.morto) { scene.remove(b.jato); b.jato = b.sopro = null; b.bocaQ = 0; if (luz) luz.intensity = 0; return; }
    boca(b, A); if (s.segue) s.alvo.copy(s.segue.pos); B1.copy(s.alvo).sub(A); const d = B1.length(), L = min(s.L, d * 1.06); b.jato.position.copy(A); b.jato.lookAt(s.alvo); b.jato.scale.set(s.R * (.35 + .65 * L / s.L) * f, s.R * (.35 + .65 * L / s.L) * f, L); JATO.uniforms.uT.value += dt * .5; JATO.uniforms.uF.value = k * (.35 + .65 * f); b.u.uFogoB.value = k * f;
    if (!luz && !LEVE) { luz = new LuzP(0xff7a28, 0, 60, 1.6); scene.add(luz); } if (luz) { luz.position.copy(A).addScaledVector(B1.normalize(), L * .7); luz.intensity = 3.2 * k * f * (.85 + .3 * Math.random()); }
    if (s.chao && k === 1 && f === 1) { s.mar -= dt; if (s.mar <= 0) { s.mar = TOUCH ? .22 : .13; const x = s.alvo.x + ale(-2, 2), z = s.alvo.z + ale(-2, 2), y = groundY(x, z); if (typeof Golpes !== 'undefined' && Golpes.luz) Golpes.luz('fenda', { x, y: y + .12, z, h: ale(6, 9), cor: 0xff6a2a, life: 5.5, p: [9, .2, 1] }); for (let i = 0; i < (TOUCH ? 1 : 2); i++) { A.set(x + ale(-2, 2), y + ale(.5, 2), z + ale(-2, 2)); fumo(A, ale(3, 5), .42); if (typeof VFX !== 'undefined') VFX.particle(A, 0xff8a30, { size: ale(1.6, 3), speed: 3.4, life: ale(.5, 1), g: -4 }); } } }
  }

  // ---------------- a sombra que corre no chão: chega antes dele
  let somb = null; const NS = 10; function sombra(b) {
    const y0 = groundY(b.pos.x, b.pos.z), alt = b.pos.y - y0, longe = hypot(b.pos.x - P.x, b.pos.z - P.z), op = lim(1 - (alt - 14) / 60, 0, 1) * lim(1 - (longe - 40) / 45, 0, 1) * (1 - (typeof DAY !== 'undefined' ? DAY.night : 0) * .75);
    if (!somb) { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.filter = 'blur(5px)'; g.fillStyle = '#000'; g.beginPath(); g.ellipse(64, 66, 7, 40, 0, 0, 7); g.fill(); for (const s of [-1, 1]) { g.beginPath(); g.moveTo(64, 48); g.quadraticCurveTo(64 + s * 30, 34, 64 + s * 56, 52); g.quadraticCurveTo(64 + s * 44, 58, 64 + s * 40, 72); g.quadraticCurveTo(64 + s * 28, 64, 64 + s * 20, 78); g.quadraticCurveTo(64 + s * 12, 70, 64, 80); g.fill(); } const t = new THREE.CanvasTexture(c), geo = new THREE.PlaneGeometry(1, 1, NS, NS); geo.rotateX(-PI / 2); somb = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: t, color: 0x000000, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, fog: true })); somb.frustumCulled = false; somb.renderOrder = 1; somb.visible = false; scene.add(somb); }
    if (op <= .02) { somb.visible = false; return; } somb.visible = true; somb.material.opacity = .52 * op; const p = somb.geometry.attributes.position, T = b.B.W * 1.25, c = cos(b.yaw), s = sin(b.yaw), larg = max(.35, cos(b.rol)); somb.position.set(b.pos.x, 0, b.pos.z);
    for (let j = 0, i = 0; j <= NS; j++) for (let k = 0; k <= NS; k++, i++) { const lx = -(k / NS - .5) * T * larg, lz = (.5 - j / NS) * T, x = lx * c + lz * s, z = -lx * s + lz * c; p.setXYZ(i, x, groundY(b.pos.x + x, b.pos.z + z) + .12, z); } p.needsUpdate = true;
  }

  // =====================================================================  o olhar: a câmera do jogo quase não mostra o céu; ela levanta de leve, e larga se a pessoa mexer
  let olhar = null; const podeOlhar = () => !(typeof dialogOpen !== 'undefined' && dialogOpen) && !(typeof GuardiaoLimiar !== 'undefined' && document.body.classList.contains('gl-on')) && !document.body.classList.contains('com-janela');
  function olha(para, seg, sobe = 0) { if (olhar || !podeOlhar() || camS.pitch < para + .06) return; olhar = { de: camS.pitch, para, seg, sobe, t: 0, pus: camS.pitch, s0: camS.sobe || 0 }; }
  function guia(dt) {
    const o = olhar; if (!o) return; if (abs(camS.pitch - o.pus) > .004 || !podeOlhar()) { camS.sobe = o.s0; olhar = null; return; } o.t += dt; const k = suave(o.t / 1.1) * (1 - suave((o.t - o.seg) / 1.5)); camS.pitch = o.pus = mistura(o.de, o.para, k); camS.sobe = o.s0 + o.sobe * k; if (o.t > o.seg + 1.5) { camS.pitch = o.de; camS.sobe = o.s0; olhar = null; }
  }

  // =====================================================================  as cenas
  let cena = null, ultima = 0; const sorte = (a, b) => { const s = sin(a * 127.1 + b * 311.7) * 43758.5453; return s - floor(s); }, chao = (x, z) => { try { return max(0, groundY(x, z)); } catch (e) { return 0; } };
  const frente = (d, ang = 0) => { const y = camS.yaw + PI + ang; return [P.x + sin(y) * d, P.z + cos(y) * d]; };   /* um ponto a d metros, para onde a câmera olha */
  const CENAS = {
    /* o dragão surge por trás, passa rente por cima, cospe fogo num lugar vazio lá na frente e vai embora */
    async rasante(r) {
      const X = await traz('dragao'), lado = r() < .5 ? -1 : 1, dir = camS.yaw + PI + lado * (.10 + r() * .28), px = P.x, pz = P.z, y0 = chao(px, pz), ent = [px - sin(dir) * 190 + cos(dir) * lado * 40, pz - cos(dir) * 190 - sin(dir) * lado * 40], b = nasce('dragao', X, ent[0], y0 + 74, ent[1], atan2(px - ent[0], pz - ent[1])); let f = 0; b.vq = b.v = 26; b.bateQ = .75;
      setTimeout(() => urra(b, { vol: .9, tom: .92, perto: 95 }), 500); const fx = px + sin(dir) * 78, fz = pz + cos(dir) * 78, passo = [px + sin(dir) * 7, pz + cos(dir) * 7];
      return { bichos: [b], dur: 34, passo(t, dt) {
        sombra(b); const ao = (b.pos.x - px) * sin(dir) + (b.pos.z - pz) * cos(dir);   /* quanto já passou do herói, na direção do voo */
        if (f === 0) { b.alvo.set(passo[0], chao(...passo) + 17, passo[1]); if (ao > -46 && !b.viu) { b.viu = 1; olha(-.10, 6.2, 1.5); } if (ao > -34) { f = 1; b.bateQ = .12; urra(b, { vol: 1.15, tom: 1, perto: 60, pri: .5 }); } }
        else if (f === 1) { b.alvo.set(fx, chao(fx, fz) + 19, fz); if (ao > -6 && !b.tremeu) { b.tremeu = 1; TREMOR = max(TREMOR, .55); } if (ao > 26) { f = 2; b.olha = -.10; b.vq = 17; sopra(b, A.set(fx, chao(fx, fz), fz), 1.9, { chao: true, L: 60, R: 6.4 }); } }
        else if (f === 2) { b.alvo.set(fx + sin(dir) * 30, chao(fx, fz) + 29, fz + cos(dir) * 30); if (!b.sopro) { f = 3; b.olha = .05; b.bateQ = 1; b.vq = 24; setTimeout(() => { if (!b.morto) urra(b, { vol: .9, tom: .95, perto: 80 }); }, 900); } }
        else { b.alvo.set(px + sin(dir + lado * .5) * 340, y0 + 120, pz + cos(dir + lado * .5) * 340); }
        if (f === 3 && hypot(b.pos.x - P.x, b.pos.z - P.z) > 235) return true; } };
    },
    /* ao longe: um dragão no meio de uma horda de gárgulas; umas caem em brasa, o resto foge */
    async cacada(r) {
      const [XD, XG] = await Promise.all([traz('dragao'), traz('gargula')]), [cx, cz] = frente(104, (r() - .5) * .5), y0 = P.y + 31, n = LEVE ? 3 : TOUCH ? 5 : 8, a0 = r() * TAU, d = nasce('dragao', XD, cx + sin(a0) * 95, y0 + 26, cz + cos(a0) * 95, a0 + PI), G = []; d.agil = 1.35;
      for (let i = 0; i < n; i++) { const a = r() * TAU, g = nasce('gargula', XG, cx + sin(a) * 24, y0 + ale(-6, 9), cz + cos(a) * 24, a + PI / 2, ale(.85, 1.2)); g.fz = r() * TAU; g.raio = 9 + r() * 11; g.alt = ale(-5, 7); g.gi = r() < .5 ? -1 : 1; G.push(g); }
      setTimeout(() => urra(d, { perto: 110, vol: 1 }), 900); setTimeout(() => olha(.02, 8.5, 1), 1500); let prox = 3.4, fim = 0; const ALVOS = min(n - 2, 2 + floor(r() * 2)); let caidas = 0;
      return { bichos: [d, ...G], dur: 40, passo(t, dt) {
        const vivas = G.filter(g => !g.queda && !g.morto);
        if (!fim) { const a = a0 + PI + t * .42; d.alvo.set(cx + sin(a) * 25, y0 + 4 + 7 * sin(t * .6), cz + cos(a) * 25); } else d.alvo.set(cx + sin(a0 + 2) * 340, y0 + 95, cz + cos(a0 + 2) * 340);
        for (const g of vivas) { if (fim) { g.vq = 19; g.alvo.set(g.pos.x + sin(g.fz) * 200, y0 + 30, g.pos.z + cos(g.fz) * 200); continue; } const a = g.fz + t * 1.05 * g.gi, m = .55 + .45 * sin(t * .9 + g.fz * 3); g.alvo.set(d.pos.x + sin(a) * g.raio * m, d.pos.y + g.alt * m + 2.5 * sin(t * 1.7 + g.fz), d.pos.z + cos(a) * g.raio * m); if (g.pos.distanceTo(d.pos) < 7 && t > (g.som || 0)) { g.som = t + ale(3, 7); Som.toca(r() < .5 ? 'ceu_gargula' : 'ceu_choque', { x: g.pos.x, z: g.pos.z, vol: .8, alcance: 220, perto: 60, folga: .2, abafa: 1700, dono: 1 }); } }
        /* sopro numa gárgula: ela acende e despenca */
        if (!fim && t > prox && !d.sopro && caidas < ALVOS) { let q = null, qd = 1e9; for (const g of vivas) { A.copy(g.pos).sub(d.pos); const a = abs(atan2(sin(atan2(A.x, A.z) - d.yaw), cos(atan2(A.x, A.z) - d.yaw))), k = A.length() + a * 14; if (a < 1.1 && k < qd) { qd = k; q = g; } } if (q) { prox = t + ale(3.6, 5); caidas++; sopra(d, q.pos, 1.25, { L: 30, R: 4.6 }); d.sopro.segue = q; setTimeout(() => { if (q.morto) return; q.queda = .001; urra(q, { perto: 70, vol: .8, tom: .9, dur: 900 }); }, 620); } }
        for (const g of G) if (g.queda && !g.morto && g.pos.y < chao(g.pos.x, g.pos.z) + 1) { Som.toca('ceu_quebra', { x: g.pos.x, z: g.pos.z, vol: 1, alcance: 220, perto: 70, folga: 0, abafa: 1500, dono: 1 }); for (let i = 0; i < 5; i++) fumo(g.pos, ale(3, 6), .5); tira(g); }
        if (!fim && (t > 21 || (caidas >= ALVOS && t > prox))) { fim = t; d.agil = 1; urra(d, { perto: 110, vol: 1.1, tom: .94 }); }
        return fim && t > fim + 11; } };
    },
    /* grifo e águia gigante: rodam um atrás do outro, se pegam no ar, soltam pena e cada um vai para um lado */
    async briga(r) {
      const [XG, XA] = await Promise.all([traz('grifo'), traz('aguia')]), [cx, cz] = frente(54 + r() * 14, (r() - .5) * .5), y0 = P.y + 17, g = nasce('grifo', XG, cx - 40, y0 + 8, cz + 14, PI / 2), a = nasce('aguia', XA, cx + 40, y0 + 13, cz - 14, -PI / 2), par = [g, a], seg = !LEVE && r() < .5 ? nasce('aguia', XA, cx + 46, y0 + 18, cz - 4, -PI / 2, .9) : null; let bate = 3.2, fim = 0; for (const q of par) q.agil = 1.5; setTimeout(() => urra(g, { perto: 46, dur: 1100 }), 700); setTimeout(() => urra(a, { perto: 46, dur: 900 }), 1900); setTimeout(() => olha(.08, 6.5, .8), 2000);
      return { bichos: seg ? [g, a, seg] : par, dur: 30, passo(t, dt) {
        const w = t * .95, R = 8.5 + 5 * sin(t * .8); if (!fim) { g.alvo.set(cx + sin(w) * R, y0 + 4 * sin(t * .9), cz + cos(w) * R); a.alvo.set(cx + sin(w + PI * .8) * R, y0 + 3 + 4 * sin(t * .9 + 2), cz + cos(w + PI * .8) * R); if (seg) seg.alvo.set(cx + sin(w * .7 + 2) * 20, y0 + 10, cz + cos(w * .7 + 2) * 20); } else { g.alvo.set(cx - 260, y0 + 60, cz + 120 * (r.l || 1)); a.alvo.set(cx + 260, y0 + 75, cz - 140); if (seg) seg.alvo.set(cx + 250, y0 + 80, cz - 90); }
        if (!fim && t > bate && g.pos.distanceTo(a.pos) < 7.5) { bate = t + ale(2.4, 4); Som.toca('ceu_choque', { x: g.pos.x, z: g.pos.z, vol: 1, alcance: 170, perto: 46, folga: 0, dono: 1 }); urra(r() < .5 ? g : a, { perto: 46, dur: 700, vol: .9 }); if (typeof VFX !== 'undefined') for (let i = 0; i < (TOUCH ? 7 : 14); i++) VFX.particle(A.copy(g.pos).lerp(a.pos, .5), i % 2 ? 0xd8c8a8 : 0x8a6a48, { map: VFX.T.feather, size: ale(.5, .95), speed: 4, g: 1.5, drag: 1.6, life: ale(1.6, 3), spin: true }); for (const q of par) q.v *= 1.45; }
        if (!fim && t > 15.5) { fim = t; urra(a, { perto: 60, dur: 900 }); } return fim && t > fim + 11; } };
    },
    /* bando em cunha, planando alto */
    async bando(r) {
      const nome = r() < .68 ? 'aguia' : 'grifo', X = await traz(nome), n = LEVE ? 3 : 5, dir = camS.yaw + PI + PI / 2 * (r() < .5 ? -1 : 1) + (r() - .5) * .5, [cx, cz] = frente(56 + r() * 20), y0 = P.y + 17 + r() * 6, L = []; for (let i = 0; i < n; i++) { const f = ceil2(i), s = i % 2 ? 1 : -1, x = cx - sin(dir) * (165 + f * 9) + cos(dir) * s * f * 9, z = cz - cos(dir) * (165 + f * 9) - sin(dir) * s * f * 9, b = nasce(nome, X, x, y0 + ale(-1.5, 1.5), z, dir, ale(.82, 1.05)); b.of = [f, s, y0 + ale(-1.5, 1.5)]; b.vq = b.v = 15; L.push(b); } let grito = 3 + r() * 3; setTimeout(() => olha(.12, 5, .6), 5200);
      return { bichos: L, dur: 40, passo(t) { for (const b of L) { const [f, s, y] = b.of, d = 60 + t * 15 - 165; b.alvo.set(cx + sin(dir) * (d - f * 9) + cos(dir) * s * f * 9, y + 1.6 * sin(t * .5 + f), cz + cos(dir) * (d - f * 9) - sin(dir) * s * f * 9); } if (t > grito) { grito = t + ale(5, 9); urra(L[floor(Math.random() * L.length)], { perto: 44, vol: .85, dur: 800 }); } return t > 24 && L.every(b => hypot(b.pos.x - P.x, b.pos.z - P.z) > 190); } };
    },
    /* de noite: duas ou três gárgulas rondando, e somem no escuro */
    async ronda(r) {
      const X = await traz('gargula'), n = LEVE ? 2 : 3, [cx, cz] = frente(46 + r() * 16, (r() - .5) * .5), y0 = P.y + 16, L = []; for (let i = 0; i < n; i++) { const a = r() * TAU, b = nasce('gargula', X, cx + sin(a) * 150, y0 + 20, cz + cos(a) * 150, a + PI); b.fz = a; b.raio = 16 + r() * 12; L.push(b); } let grito = 5; setTimeout(() => olha(.10, 5.5, .7), 6500);
      return { bichos: L, dur: 38, passo(t) { const f = t > 21; for (const b of L) { const a = b.fz + t * .5; if (f) b.alvo.set(cx + sin(b.fz) * 300, y0 + 60, cz + cos(b.fz) * 300); else b.alvo.set(cx + sin(a) * b.raio, y0 + 5 * sin(t * .7 + b.fz), cz + cos(a) * b.raio); } if (t > grito) { grito = t + ale(4, 8); urra(L[floor(Math.random() * L.length)], { perto: 40, vol: .8, dur: 700 }); } return t > 33; } };
    },
  };
  const ceil2 = i => Math.ceil(i / 2);

  // =====================================================================  quando
  const aoAr = () => typeof running !== 'undefined' && running && !P.dead && !inTower(P.z) && !(typeof inCidade === 'function' && inCidade(P.x, P.z)) && !(typeof FILMA !== 'undefined' && FILMA.on);
  const lutaGrande = () => mobs.some(m => !m.dead && m.d && (m.d.boss || m.d.world) && m.alvoEu !== undefined && hypot(m.x - P.x, m.z - P.z) < 45) || (typeof Devorador !== 'undefined' && Devorador.on);
  /* o que passa em cada mapa, de dia e de noite */
  const LISTA = { reino: ['bando', 'briga', 'rasante', 'bando', 'cacada'], praia: ['bando', 'bando', 'briga', 'rasante'], valdora: ['rasante', 'cacada', 'cacada', 'rasante'], floresta: ['ronda', 'cacada', 'briga', 'rasante'], vale: ['ronda', 'ronda', 'cacada', 'rasante'], memorias: ['bando', 'cacada', 'briga', 'rasante'] }, NOITE = ['ronda', 'cacada', 'ronda', 'rasante'];
  async function comeca(nome, semente = Math.random() * 1e4) {
    if (cena) return false; let k = 0; const r = () => sorte(semente, ++k); cena = { nome, espera: true }; ultima = performance.now(); try { Som.traz && Som.traz('ceu'); const c = await CENAS[nome](r); if (!cena || !aoAr()) { for (const b of c.bichos) tira(b); cena = null; return false; } cena = { nome, t: 0, ...c }; return true; } catch (e) { cena = null; return false; }
  }
  function acaba() { if (!cena) return; for (const b of (cena.bichos || []).slice()) { if (b.jato) { scene.remove(b.jato); b.jato = b.sopro = null; } if (!b.morto) tira(b); } cena = null; if (somb) somb.visible = false; if (luz) luz.intensity = 0; }
  let fatia = -1, conf = 0, fora = 0, viu = 0, ligado = false;   /* ligado: só quando as quatro esculturas estiverem em arte/criaturas */
  function update(dt) {
    guia(min(.05, dt)); if (cena && !cena.espera) {
      if (!aoAr()) return acaba(); const d = min(.05, dt); cena.t += d; let fim = false; try { fim = cena.passo(cena.t, d); } catch (e) { fim = true; } for (const b of cena.bichos) if (!b.morto) { anda(b, d); jato(b, d); } if (fim || cena.t > cena.dur) acaba(); return;
    }
    if (!ligado || cena || (conf -= dt) > 0) return; conf = 1; if (!aoAr()) { fora = 0; return; } fora += 1;
    const ag = Date.now() / 1000, F = floor(ag / CADA), s = ag - F * CADA, mapa = mapaDe(P.x, P.z), id = Object.keys(LISTA).indexOf(mapa); if (id < 0) return;
    /* a primeira vez na sessão vem logo, e é o dragão; depois, pelo relógio */
    if (!viu && fora > 70 && !lutaGrande()) { viu = 1; fatia = F; return void comeca('rasante', F * 7 + id); }
    if (F === fatia || fora < 12 || performance.now() - ultima < 70000) return; if (sorte(F, id + 3) > .62) { fatia = F; return; } if (s < 12 + 80 * sorte(F, id + 9)) return; fatia = F; const L = typeof DAY !== 'undefined' && DAY.night > .55 ? NOITE : LISTA[mapa]; let n = L[floor(sorte(F, id + 21) * L.length)]; if (n === 'rasante' && lutaGrande()) n = 'bando'; viu = 1; comeca(n, F * 7 + id);
  }
  return { BICHO, MEDIDA, EXTRA, BONECO, CENAS, cena: (n, s) => comeca(n, s), acaba, update, vivos, traz, get atual() { return cena; }, get ligado() { return ligado; }, set ligado(v) { ligado = v; } };
})();
