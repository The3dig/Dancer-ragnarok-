// =====================================================================
//  LYRA: RITMO PERDIDO — spin-off 3D de "Dançarina: A Fita de Seda"
//  Combate rítmico: golpes no tempo da música causam mais dano.
// =====================================================================
'use strict';
const $ = id => document.getElementById(id);
const rand = (a, b) => a + Math.random() * (b - a);
const irand = (a, b) => Math.floor(rand(a, b + 1));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (e0, e1, x) => { const t = clamp((x - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t); };
const TAU = Math.PI * 2;
function mulberry(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const R = mulberry(2024);
const TOUCH = matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
document.body.classList.add('touch'); if (!TOUCH) document.body.classList.add('pc');   // no computador também usa a tela do celular (pedido do Rone: no Mac ficava tudo fora do lugar); teclado e mouse continuam valendo
const rr = (a, b) => a + R() * (b - a);

// ---------------------------------------------------------------- renderer
// cores em sRGB + tone mapping cinematográfico
THREE.ColorManagement.legacyMode = false;
{ const setHSL0 = THREE.Color.prototype.setHSL; THREE.Color.prototype.setHSL = function (h, s, l) { setHSL0.call(this, h, s, l); return this.convertSRGBToLinear(); }; }
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.debug.checkShaderErrors = false;   /* 22/12: conferir erro de cada shader parava o jogo a cada material novo (3 perguntas seguidas à placa de vídeo) */
// placas e cartazes nítidos mesmo vistos de lado ou de cima (pedido do Rone: "todas as placas do jogo estão desfocadas"):
// toda textura desenhada no jogo (CanvasTexture) ganha filtro anisotrópico
{ const MAXA = Math.min(8, renderer.capabilities.getMaxAnisotropy() || 1), CT = THREE.CanvasTexture;
  try { THREE.CanvasTexture = class extends CT { constructor(...a) { super(...a); this.anisotropy = MAXA; } }; } catch (e) { } }
renderer.setPixelRatio(Math.min(devicePixelRatio, TOUCH ? 1.25 : 2));   /* 06/12: era 1,0 no celular (imagem borrada, Rone); o jogo ficou mais leve na v281 */
/* 🐢 25/12: modo leve. Escolhido na Ajuda ou ligado sozinho no celular fraco (o Rone: "o nosso não roda no celular da minha filha"). Os sinais:
   o jogo fechou enquanto abria (a marca 'entrando' só some depois de 25 s jogando ou ao sair do jogo), pouca memória ou placa de vídeo antiga */
const MODO_LEVE = (() => {
  try {
    const L = localStorage, v = L.getItem('modoLeve'), caiu = L.getItem('entrando') === '1', solta = () => L.removeItem('entrando'), liga = q => { L.setItem('modoLeve', '1'); L.setItem('leveAuto', q); return true; };
    L.setItem('entrando', '1'); addEventListener('pagehide', solta); document.addEventListener('visibilitychange', () => { if (document.hidden) solta(); }); let n = 0; const iv = setInterval(() => { if (running && ++n >= 8) { solta(); clearInterval(iv); } }, 3000);
    if (v === '1') return true; if (!TOUCH) return false; if (caiu) return liga('caiu'); if (v === '0') return false;
    const gl = renderer.getContext(), e = gl.getExtension('WEBGL_debug_renderer_info'), pv = e ? String(gl.getParameter(e.UNMASKED_RENDERER_WEBGL)) : '', m = navigator.deviceMemory || 8;
    if (m <= 2 || /Mali-(4\d\d|T\d+|G31|G51|G52)|Adreno \(TM\) ([1-5]\d\d|6[01]\d)|PowerVR (SGX|Rogue G)|Vivante|Tegra/i.test(pv)) return liga('fraco');
  } catch (e) { } return false;
})();
// o celular ficou sem memória de vídeo (o iPhone "perde" o desenho 3D): a imagem congelava pela metade e só o chat
// continuava funcionando (bug da Lady Ingrid na Ponte dos Mortos). Agora o jogo avisa, salva, liga o modo leve e recarrega sozinho.
renderer.domElement.addEventListener('webglcontextlost', e => {
  e.preventDefault(); if (window.Volta) return Volta.perdeu();   /* 31/12: espera a imagem voltar e segue de onde estava (volta.js); o resto daqui só vale enquanto o jogo ainda está abrindo */
  try { localStorage.setItem('modoLeve', '1'); } catch (er) { }
  const d = document.createElement('div'); d.id = 'perdeu3d';
  d.innerHTML = '<div><b>🔄 A imagem do jogo travou</b><br>O celular ficou sem memória de vídeo. Seu progresso está salvo.<br>Voltando em instantes, com o <b>🐢 Modo leve</b> ligado.</div>';
  document.body.appendChild(d);
  try { if (typeof save === 'function') save(); } catch (er) { }
  setTimeout(() => (window.recarregar || (() => location.reload()))(), 2500);
}, false);
// tamanho real da área visível: no iPhone (Safari e app do Claude) a moldura pode
// crescer para caber num canvas antigo após girar a tela; por isso o canvas segue
// sempre 100% do elemento e o tamanho é medido nele, nunca imposto.
let VW = innerWidth, VH = innerHeight;
function measure() {
  const de = document.documentElement, vv = window.visualViewport;
  VW = Math.max(1, Math.round(Math.min(de.clientWidth || innerWidth, vv ? vv.width : 1e9, innerWidth)));
  VH = Math.max(1, Math.round(Math.min(de.clientHeight || innerHeight, vv ? vv.height : 1e9, innerHeight))); if (window.Tela && Tela.cheia) VH = Tela.cheia;
}
measure();
renderer.setSize(VW, VH, false);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = TOUCH ? THREE.PCFShadowMap : THREE.PCFSoftShadowMap;
if (TOUCH) renderer.shadowMap.autoUpdate = false;               // no celular a sombra é refeita a cada 2 quadros
renderer.outputEncoding = THREE.sRGBEncoding;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.domElement.id = 'cv3';
document.body.prepend(renderer.domElement);

const scene = new THREE.Scene();
/* 21/12: o celular fechava. A cada quadro o three.js recalculava a posição de tudo, até das salas escondidas
   (milhares de peças). Agora o que está escondido no primeiro nível da cena é pulado; quando aparece, recalcula sozinho. */
scene.updateMatrixWorld = function (force) {
  if (this.matrixAutoUpdate) this.updateMatrix();
  if (this.matrixWorldNeedsUpdate || force) { this.matrixWorld.copy(this.matrix); this.matrixWorldNeedsUpdate = false; force = true; }
  for (const c of this.children) if (c.visible || c.isLight || c.userData._nh) c.updateMatrixWorld(force);   /* _nh: escondido pela névoa, precisa da posição certa para reaparecer */
};
/* 22/12: sala grande escondida há mais de 1 minuto devolve a memória das formas à placa de vídeo
   (elas voltam sozinhas quando a sala aparece de novo). Só grupos grandes (salas e masmorras). */
setInterval(() => {
  const t = performance.now();
  for (const c of scene.children) {
    const u = c.userData; if (c.visible) { u._oc = 0; u._lib = false; continue; }
    if (u._lib || c.isLight) continue; if (!u._oc) { u._oc = t; continue; }
    if (t - u._oc < 60e3) continue;
    let n = 0; c.traverse(() => n++); u._lib = true; if (n < 150) continue;
    c.traverse(o => { if (o.geometry && o.geometry.dispose) o.geometry.dispose(); });
  }
}, 10e3);
const SKY_GREEN = new THREE.Color(0xc6d3d2), SKY_DESERT = new THREE.Color(0xf2bd7c);
const SERRA_DESERTO = new THREE.Color(0xc8703c), SOL_DESERTO = new THREE.Color(1, 0.84, 0.6), CEU_DESERTO = new THREE.Color(0xffd9a8);
const SKY_TOP_G = new THREE.Color(0x3f7cb4), SKY_TOP_D = new THREE.Color(0x3f86c4);
scene.fog = new THREE.Fog(SKY_GREEN.clone(), MODO_LEVE && TOUCH ? 22 : TOUCH ? 32 : 38, MODO_LEVE && TOUCH ? 78 : TOUCH ? 125 : 165);   /* celular: névoa mais perto, menos coisa desenhada (05/12) */
const FOG_N = scene.fog.near, FOG_F = scene.fog.far, FRIO_SOL = new THREE.Color(0x8fa0c4), FRIO_CEU = new THREE.Color(0x67738f); let floFog = false;
// céu em gradiente com sol
const skyMat = new THREE.ShaderMaterial({
  uniforms: { top: { value: SKY_TOP_G.clone() }, horizon: { value: SKY_GREEN.clone() }, sunDir: { value: new THREE.Vector3(0.5, 0.75, 0.3).normalize() }, night: { value: 0 }, cisma: { value: 0 }, tempo: { value: 0 } },
  vertexShader: 'varying vec3 vDir; void main(){ vDir = normalize(position); vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position = vec4(p.xy, p.w * 0.9999, p.w); }',
  fragmentShader: `uniform vec3 top; uniform vec3 horizon; uniform vec3 sunDir; uniform float night, cisma, tempo; varying vec3 vDir;
    void main(){ vec3 d = normalize(vDir); float h = clamp(d.y, 0.0, 1.0);
      vec3 c = mix(horizon, top, pow(h, 0.5));
      float s = max(dot(d, sunDir), 0.0);
      // nuvens: ruído em camadas projetado no céu
      vec2 q = d.xz / (d.y + 0.18) * 1.6;
      float n = 0.0, a = 0.5;
      for (int i = 0; i < 5; i++) { n += a * (sin(q.x * 1.7 + sin(q.y * 1.3)) * cos(q.y * 1.9 + sin(q.x * 0.7)) * 0.5 + 0.5); q *= 2.03; q += vec2(1.7, 9.2); a *= 0.5; }
      float cl = smoothstep(0.52, 0.78, n) * smoothstep(0.0, 0.25, d.y);
      vec3 cc = mix(c * 1.25 + 0.06, vec3(0.95, 0.9, 0.82) * (0.4 + dot(c, vec3(0.6))), pow(s, 4.0) * 0.5);
      c = mix(c, cc, cl * 0.7);
      c += vec3(1.0, 0.88, 0.7) * (pow(s, 600.0) * 2.5 + pow(s, 10.0) * 0.22) * (1.0 - night * 0.8);
      // estrelas à noite (e a lua do lado oposto ao sol)
      vec3 sd = floor(d * 220.0); float st = fract(sin(dot(sd, vec3(12.9898, 78.233, 37.719))) * 43758.5453);
      c += vec3(0.9, 0.92, 1.0) * step(0.9975, st) * night * smoothstep(0.05, 0.3, d.y) * (1.0 - cl);
      float mo = max(dot(d, -sunDir), 0.0); c += vec3(0.8, 0.85, 1.0) * (pow(mo, 900.0) * 1.6 + pow(mo, 30.0) * 0.08) * night;
      /* a ferida do Cisma: "uma faixa escura atravessava o horizonte como uma cicatriz" (livro I, cap. 8) */
      if (cisma > 0.0) {
        float az = atan(d.x, -d.z), r1 = sin(az * 9.0 + 1.0) * 0.45 + sin(az * 21.0 + 2.7) * 0.27 + sin(az * 47.0 + 0.4) * 0.17, r2 = abs(fract(az * 13.0 + 0.3) - 0.5) + abs(fract(az * 31.0) - 0.5) * 0.6 + abs(fract(az * 71.0 + 0.7) - 0.5) * 0.35 - 0.48, ctr = 0.235 + 0.085 * sin(az * 1.5 + 0.5) + 0.02 * r1;
        float larg = max(0.0, (0.030 + 0.014 * sin(az * 4.0 + 0.8) + 0.010 * r1 + 0.020 * r2) * (1.0 - smoothstep(0.85, 1.7, abs(az - 0.1)))), dy = d.y - ctr - 0.008 * r2 * sin(az * 5.0), fora = max(abs(dy) - larg, 0.0);
        float corpo = larg > 0.0005 ? 1.0 - smoothstep(0.72, 1.0, abs(dy) / larg) : 0.0, brasa = (exp(-abs(abs(dy) - larg) * 330.0) * 1.1 + exp(-abs(abs(dy) - larg) * 60.0) * 0.32) * smoothstep(0.0, 0.012, larg) * (0.45 + 0.55 * sin(az * 17.0 + dy * 60.0 + tempo * 0.5) * sin(az * 6.3 + 1.0) + 0.35), halo = exp(-fora * 8.0) * min(1.0, larg * 28.0), g = 0.0;
        for (int i = 0; i < 8; i++) { float f = float(i), s1 = mod(f, 2.0) * 2.0 - 1.0, L1 = 0.09 + 0.09 * fract(sin(f * 12.9) * 43.7), u = (dy * s1 - larg * 0.6) / L1; if (u > 0.0 && u < 1.0) { float xx = az + 1.25 - f * 0.36 - sin(f * 7.3) * 0.12 - s1 * 0.14 * u - 0.035 * sin(u * 11.0 + f) * u; g += (1.0 - smoothstep(0.0, 0.010 * (1.0 - u) + 0.0015, abs(xx))) * (1.0 - u * 0.6); } }
        c = mix(c, c * 0.6 + vec3(0.17, 0.02, 0.035), halo * 0.75 * cisma); c = mix(c, vec3(0.010, 0.0, 0.016), corpo * cisma);
        c += (vec3(1.0, 0.27, 0.09) * brasa * 1.05 + vec3(1.0, 0.2, 0.08) * g * 0.75) * cisma * (0.78 + 0.22 * sin(tempo * 0.8 + az * 6.0)); c += vec3(1.0, 0.42, 0.22) * step(0.990, st) * corpo * cisma * 0.8;
      }
      gl_FragColor = vec4(c, 1.0);
      #include <tonemapping_fragment>
      #include <encodings_fragment>
    }`,
  side: THREE.BackSide, depthWrite: false, fog: false,
});
const sky = new THREE.Mesh(new THREE.SphereGeometry(300, 32, 16), skyMat); sky.frustumCulled = false; sky.renderOrder = -1; scene.add(sky);
// sombreado estilo anime (3 tons) e contornos
const TOON_GRAD = (() => { const t = new THREE.DataTexture(new Uint8Array([70, 150, 255]), 3, 1, THREE.RedFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
const OUTLINE = new THREE.MeshBasicMaterial({ color: 0x1b1222, side: THREE.BackSide });
OUTLINE.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed = position + normal * 0.022;'); };
function addOutline(root) {
  const list = [];
  root.traverse(o => { if (o.isMesh && !o.isOutline && !o.material.transparent && o.material.side !== THREE.DoubleSide && !o.material.isMeshBasicMaterial) list.push(o); });
  for (const o of list) { const ol = new THREE.Mesh(o.geometry, OUTLINE); ol.isOutline = true; ol.castShadow = false; o.add(ol); }
}
const camera = new THREE.PerspectiveCamera(55, VW / VH, 0.1, 400);
const hemi = new THREE.HemisphereLight(0xb9c6d2, 0x3a3326, 0.6); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffe0bc, 1.7);
sun.castShadow = true; sun.shadow.mapSize.set(TOUCH ? 1024 : 2048, TOUCH ? 1024 : 2048);
Object.assign(sun.shadow.camera, { left: -35, right: 35, top: 35, bottom: -35, near: 1, far: 140 });
sun.shadow.bias = -0.0008;
scene.add(sun, sun.target);
// 💡 22/12: número FIXO de luzes. Cada mapa tinha as suas (43 no jogo todo) e, ao ligar ou desligar uma, o aparelho refazia
// TODOS os materiais: era a travada ao trocar de lugar. Agora existem sempre as mesmas luzes de verdade (3 no celular,
// 5 no computador) e elas vão para as lâmpadas acesas mais perto de você. Para acender algo no mapa: new LuzP(cor, força,
// alcance, queda), igual a uma PointLight; para o clima de uma sala fechada: new LuzC(céu, chão, força).
class LuzP extends THREE.Object3D { constructor(cor = 0xffffff, forca = 1, alcance = 0, queda = 2) { super(); this.isLight = this.isLuzP = true; this.type = 'LuzP'; this.color = new THREE.Color(cor); this.intensity = forca; this.distance = alcance; this.decay = queda; LUZES.lista.push(new WeakRefSeguro(this)); } }
class LuzC extends THREE.Object3D { constructor(ceu = 0xffffff, chao = 0x000000, forca = 1) { super(); this.isLight = this.isLuzC = true; this.type = 'LuzC'; this.color = new THREE.Color(ceu); this.groundColor = new THREE.Color(chao); this.intensity = forca; LUZES.salas.push(new WeakRefSeguro(this)); } }
const WeakRefSeguro = typeof WeakRef !== 'undefined' ? WeakRef : class { constructor(o) { this.o = o; } deref() { return this.o; } };   /* luz de monstro que morreu sai da memória sozinha */
const LUZES = { lista: [], salas: [], postos: [], sala: new THREE.HemisphereLight(0xffffff, 0x000000, 0), t: 0, px: 1e9, pz: 1e9 };
for (let i = 0; i < (TOUCH ? 3 : 5); i++) { const l = new THREE.PointLight(0xffffff, 0, 30, 1.5); scene.add(l); LUZES.postos.push({ l, alvo: null, k: 0, sai: false }); }
scene.add(LUZES.sala);
{ const v = new THREE.Vector3(), acesa = o => { for (let p = o; p; p = p.parent) { if (!p.visible) return false; if (p === scene) return true; } return false; };
  LUZES.update = dt => {
    const cx = camera.position.x, cz = camera.position.z, pulo = Math.hypot(cx - LUZES.px, cz - LUZES.pz) > 25; LUZES.px = cx; LUZES.pz = cz;
    if (pulo || (LUZES.t -= dt) <= 0) {
      LUZES.t = 0.2; const c = []; let mortos = 0;
      for (const w of LUZES.lista) { const o = w.deref(); if (!o) { mortos++; continue; } if (!(o.intensity > 0.01) || !acesa(o)) continue; o.getWorldPosition(v); const al = o.distance || 90, d = Math.hypot(v.x - P.x, v.z - P.z), f = 1 - d / (al * 1.2 + 14); if (f > 0) c.push([o, o.intensity * f * f * Math.min(1.6, 0.6 + al / 60)]); }
      if (mortos > 40) LUZES.lista = LUZES.lista.filter(w => w.deref());
      c.sort((a, b) => b[1] - a[1]); const quer = new Set(c.slice(0, LUZES.postos.length).map(q => q[0]));
      for (const p of LUZES.postos) { p.sai = !p.alvo || !quer.has(p.alvo); if (!p.sai) quer.delete(p.alvo); }
      for (const o of quer) { const p = LUZES.postos.find(q => q.sai && (pulo || q.k < 0.05)); if (p) { p.alvo = o; p.sai = false; p.k = pulo ? 1 : 0; } }
      let s = null; for (const w of LUZES.salas) { const o = w.deref(); if (o && acesa(o) && (!s || o.intensity > s.intensity)) s = o; }
      if (s) { LUZES.sala.color.copy(s.color); LUZES.sala.groundColor.copy(s.groundColor); LUZES.sala.intensity = s.intensity; } else LUZES.sala.intensity = 0;
    }
    for (const p of LUZES.postos) { const a = p.alvo; p.k = p.sai || !a ? Math.max(0, p.k - dt * 5) : Math.min(1, p.k + dt * 4); if (!a || p.k <= 0) { p.l.intensity = 0; if (p.sai) p.alvo = null; continue; } a.getWorldPosition(p.l.position); p.l.color.copy(a.color); p.l.distance = a.distance; p.l.decay = a.decay; p.l.intensity = a.intensity * p.k; }
  };
}
// ---------------------------------------------------------------- tratamento de cor de cinema (pós-processamento)
const POST = (() => {
  if (!renderer.capabilities.isWebGL2) return null;
  const half = renderer.extensions.has('EXT_color_buffer_float') || renderer.extensions.has('EXT_color_buffer_half_float');
  const rt = new THREE.WebGLRenderTarget(4, 4, { type: half ? THREE.HalfFloatType : THREE.UnsignedByteType, samples: TOUCH ? 0 : 4 });
  const mat = new THREE.ShaderMaterial({
    uniforms: { tD: { value: rt.texture }, frio: { value: 1 }, onda: { value: 0 }, t: { value: 0 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: `uniform sampler2D tD; uniform float frio, onda, t; varying vec2 vUv;
      void main(){
        vec2 uv = onda > .01 ? vUv + vec2(sin(vUv.y * 17. + t * 1.9), cos(vUv.x * 13. + t * 1.5)) * .0042 * onda * (1. - pow(abs(vUv - .5) * 2., vec2(6.))) : vUv;   /* debaixo d'água a vista ondula */
        vec3 c = texture2D(tD, uv).rgb;
        float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
        c = mix(vec3(l), c, 0.8);                                                     // menos saturação
        c += vec3(-0.012, 0.0, 0.018) * frio * (1.0 - smoothstep(0.0, 0.25, l));      // sombras frias (nas catacumbas quase nada: o preto virava azul)
        c += vec3(0.02, 0.01, -0.012) * smoothstep(0.35, 1.0, l);                     // luzes quentes
        c = pow(max(c, 0.0), vec3(1.08));                                             // contraste
        float v = smoothstep(0.98, 0.38, length((vUv - 0.5) * vec2(1.15, 1.0)));
        c *= mix(0.58, 1.0, v);                                                       // vinheta
        gl_FragColor = vec4(c, 1.0);
        #include <encodings_fragment>
      }`,
    depthTest: false, depthWrite: false, toneMapped: false,
  });
  const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat); q.frustumCulled = false;
  const ps = new THREE.Scene(); ps.add(q); const pc = new THREE.Camera();
  return { frio: mat.uniforms.frio, onda: mat.uniforms.onda, t: mat.uniforms.t, render() {
    const w = renderer.domElement.width, h = renderer.domElement.height;
    if (rt.width !== w || rt.height !== h) rt.setSize(w, h);
    renderer.setRenderTarget(rt); renderer.render(scene, camera); renderer.setRenderTarget(null); renderer.render(ps, pc);
  } };
})();
const QUAL = { level: MODO_LEVE ? 0 : TOUCH ? 1 : 2, acc: 0, frames: 0, slow: 0, leveFeito: false };
let drawN = 0;
const draw = () => { if ((typeof Chapeus !== 'undefined' && Chapeus.quadro()) || (typeof Mascotes !== 'undefined' && Mascotes.quadro()) || (typeof Livro !== 'undefined' && Livro && Livro.quadro()) || (typeof Vitrine !== 'undefined' && Vitrine.quadro()) || (typeof GrupoTela !== 'undefined' && GrupoTela.quadro()) || (typeof Amigos !== 'undefined' && Amigos.quadro())) return; if (TOUCH && (drawN++ % 3 === 0)) renderer.shadowMap.needsUpdate = true;   /* 22/12: sombra a cada 3 quadros no celular (era 2) */ return (POST && QUAL.level >= 1) ? POST.render() : renderer.render(scene, camera); };
/* 05/12 (Solmira travando no celular): o que está inteiro além do fim da névoa não aparece, mas era desenhado (uns 300 objetos).
   A cada meio segundo esses objetos são escondidos; céu, horizonte e brilhos sem névoa (fog: false) ficam como estão. */
const _ncS = new THREE.Sphere(), _vpA = new THREE.Vector3(), _vpB = new THREE.Vector3(); let vpT = 0;
/* 23/12: casa, muro ou barraca entre a câmera e o herói: troca para o material que se desmancha em volta dele. Seis vezes por
   segundo, só contas; poucas peças trocam. Folhagem já nasce com isso (upNormals) */
let vpAb = 1;
function verPorTras(dt) {
  camera.updateMatrixWorld(); const H = Pintura3D.HEROI.value; _vpA.set(P.x, P.y + 1.1, P.z); _vpB.copy(_vpA).applyMatrix4(camera.matrixWorldInverse); 
  /* na casa, com a câmera dentro do corredor da porta, o recorte em volta do herói abre bem mais: a parede não tapa a sala */
  let ab = P.montado ? 1.7 : 1;   /* 27/12: montado, o recorte abre mais: a copa da árvore tapava a cabeça da ave e ela parecia cortada */
  if (inTower(P.z)) { const f = floorAt(camera.position.x, camera.position.z); if (f && f.casa && Math.max(Math.abs(camera.position.x - f.x), Math.abs(camera.position.z - f.z)) > (f.meia || 7.1) - .3) ab = 3.4; } vpAb += (ab - vpAb) * Math.min(1, dt * 9);
  H.set(_vpB.x, _vpB.y, _vpB.z, running && !P.dead ? vpAb : 0); Pintura3D.CIMA.value.set(0, 1, 0).transformDirection(camera.matrixWorldInverse);
  if ((vpT -= dt) > 0) return; vpT = 0.16; const c = camera.position, dx = _vpA.x - c.x, dy = _vpA.y - c.y, dz = _vpA.z - c.z, L = dx * dx + dy * dy + dz * dz || 1, { LITM, LITC, CENARIO } = Pintura3D;
  for (const o of CENARIO) { const g = o.geometry; if (!g.boundingSphere || o.userData.inteiro) continue; /* inteiro: peça que nunca se recorta (os livros da Biblioteca) */ _ncS.copy(g.boundingSphere).applyMatrix4(o.matrixWorld); const q = _ncS.center, t = Math.max(0, Math.min(1, ((q.x - c.x) * dx + (q.y - c.y) * dy + (q.z - c.z) * dz) / L)), d = Math.hypot(q.x - c.x - dx * t, q.y - c.y - dy * t, q.z - c.z - dz * t), m = d < _ncS.radius + 1.5 * (P.montado ? 1.7 : 1) ? LITC : LITM; if (o.material !== m) o.material = m; }
}
function nevoaCull() {
  if (!scene.fog || !running) return;
  const lim = scene.fog.far + 6, cp = camera.position, px1 = 2 * Math.tan(camera.fov * Math.PI / 360) / innerHeight * (MODO_LEVE ? 2.4 : 1);   /* modo leve: as peças miúdas somem mais cedo */ Pintura3D.vagas.n = 4;
  for (const raiz of scene.children) if (raiz.visible || raiz.userData._nh) raiz.traverse(o => {   /* 22/12: pula as salas escondidas */
    if (!(o.isMesh || o.isSprite || o.isPoints) || o.isInstancedMesh || o === sky || !o.geometry) return;
    const ud = o.userData;
    /* 22/12: no celular só projeta sombra o que está perto (a sombra desenhava 400 peças a mais por quadro) */
    if (TOUCH && o.isMesh) { if (ud._cs === undefined) ud._cs = o.castShadow; if (ud._cs) { if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); _ncS.copy(o.geometry.boundingSphere).applyMatrix4(o.matrixWorld); o.castShadow = _ncS.center.distanceTo(P) - _ncS.radius < 42; } }
    /* monstro, casa e móvel do ateliê: de longe, sem as peças miúdas (pintura3d.js) */
    if (o.material === Pintura3D.LITM || o.material === Pintura3D.LITF || o.material === Pintura3D.LITC) { if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); _ncS.copy(o.geometry.boundingSphere).applyMatrix4(o.matrixWorld); Pintura3D.detalhe(o, _ncS.center.distanceTo(cp) - _ncS.radius * 0.6, px1, o.matrixWorld.getMaxScaleOnAxis()); }
    if (ud._nc === undefined) { const ms = Array.isArray(o.material) ? o.material : [o.material]; ud._nc = ms.every(m => m && m.fog !== false); }
    if (!ud._nc) return;
    if (!o.visible && !ud._nh) return;
    if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere();
    _ncS.copy(o.geometry.boundingSphere).applyMatrix4(o.matrixWorld);
    const longe = _ncS.center.distanceTo(cp) - _ncS.radius > lim;
    if (longe && o.visible) { o.visible = false; ud._nh = true; }
    else if (!longe && ud._nh) { o.visible = true; ud._nh = false; }
  });
}
setInterval(nevoaCull, 500);
function applyQuality() {
  const lv = QUAL.level;
  FOLIAGE.forEach(im => im.castShadow = lv >= 2);
  if (lv === 0) {
    sun.castShadow = false;          // sem sombras: corta metade do trabalho da placa de vídeo
    renderer.setPixelRatio(Math.min(devicePixelRatio, MODO_LEVE ? 0.85 : 1.0)); lastFit = ''; fitScreen();
    sun.shadow.mapSize.set(512, 512); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; }
    if (window.grassIM) window.grassIM.visible = false;
  }
}
function watchFps(dt) {
  if (MODO_LEVE && !QUAL.leveFeito) { QUAL.leveFeito = true; applyQuality(); }
  QUAL.acc += dt; QUAL.frames++;
  if (QUAL.acc < 2) return;
  const fps = QUAL.frames / QUAL.acc; QUAL.acc = 0; QUAL.frames = 0;
  if (fps < (FRAME_MS ? 24 : 40) && QUAL.level > 0) { if (++QUAL.slow >= 2) { QUAL.level--; QUAL.slow = 0; applyQuality(); log(`⚙️ Gráficos ajustados para o seu aparelho (nível ${QUAL.level}).`, 'sys'); } }
  else QUAL.slow = 0;
}
// ---------------------------------------------------------------- andar sozinho até a missão (toque na missão do quadro)
const AUTO = { on: false, t: 0, side: 1, chk: 0, cx: 0, cz: 0, hp: 0, tg: null, tgT: 0 };
function autoStart(quieto) {
  /* 31/12: o destino a menos de 4 m contava como chegada ANTES de o herói andar, e o AUTO, sem destino, ia para a missão da vez: era clicar na pessoa e ele sair andando */
  { const g = P.qGo, a = AUTO.on; AUTO.on = true; const T = questTarget(); if (g && !P.qGo) { AUTO.on = false; document.body.classList.remove('walking'); return; } AUTO.on = a; if (!T) { if (!quieto) { const so = typeof Quests !== 'undefined' && Quests.sozinho ? Quests.sozinho() : ''; log(so ? `🔎 Este lugar o automático não conhece. Procure você: <b>${so}</b>.` : 'Essa missão não tem um lugar para ir agora.', 'sys'); }; return; } }
  if (typeof AutoCaca !== 'undefined' && AutoCaca.on && !(P.qGo && P.qGo.name === 'o ponto de caça') && !(typeof Jogadores !== 'undefined' && Jogadores.seguindo)) AutoCaca.parar('🤖 Você escolheu outro destino: caça automática parada.');   /* 01/01: a caça e a caminhada puxavam cada uma para um lado, e com a caça ligada nenhum portal deixa passar */
  Object.assign(AUTO, { on: true, chk: 0, cx: P.x, cz: P.z, hp: P.hp, tgT: 0, fuga: null, stuck: 0 }); document.body.classList.add('walking');
  if (!quieto) log('🚶 Andando sozinho até o objetivo. Mexa o joystick para parar.', 'sys');
}
/* 31/12 (o Rone, indo até o Vigia Morvan: "Faz o jogador parar perto dele também quando chega"): quem vai até um morador para ao lado, de
   frente e no alcance da conversa. Antes o AUTO largava a 3 ou 4 m, de lado (a conversa abre a menos de 3), e, vindo de outro mapa, nem parava. */
function npcDoAlvo(T) { if (!T || T.quadro || T.name === 'o ponto marcado') return null; if (T.npcN) return NPCS.find(n => n.name === T.npcN) || null; const q = T.fim || T; let b = null, bd = 1.8; for (const n of NPCS) if (!n.hidden) { const d = Math.hypot(n.x - q.x, n.z - q.z); if (d < bd) { bd = d; b = n; } } return b; }
const alcanceNpc = n => (n.raio || 3) - .6;
function chegouAlvo(T, msg) { const n = npcDoAlvo(T); if (n) P.face = Math.atan2(n.x - P.x, n.z - P.z); if (T === P.qGo && !T.seguir) P.qGo = null; autoStop(msg); if (n && P.falarCom === n && !dialogOpen) { P.falarCom = null; talk(n); } }
function autoStop(msg) { if (!AUTO.on) return; AUTO.on = false; document.body.classList.remove('walking'); if (msg) log(msg, 'sys'); $('quest').dataset.h = ''; }
// 🏰 muralha de Solmira (pedido do Rone: o AUTO ficava indo e voltando no muro): se você e o alvo estão de lados diferentes
// do muro, passa pelo portão (leste ou oeste) que der o caminho mais curto: primeiro até a frente dele, depois atravessa
function capitalWp(T) {
  const C = CAPITAL, den = (x, z) => x > C.x0 && x < C.x1 && z > C.z0 && z < C.z1;
  if (!T || inTower(P.z) || inTower(T.z)) return null;
  const a = den(P.x, P.z), b = den(T.x, T.z);
  // fora dos dois lados (ex.: do Sítio, a oeste, para a Passagem do Norte, a leste): o muro está no meio, então ENTRA pelo
  // portão do seu lado e depois sai pelo outro (pedido do Rone: a Lady travou no portão indo caçar a Larva Antiga)
  const lado = x => x <= C.x0 ? -1 : x >= C.x1 ? 1 : 0;   /* o muro vai quase de ponta a ponta do mapa: só o lado importa */
  const atravessa = !a && !b && lado(P.x) * lado(T.x) < 0;
  if (a === b && !atravessa) return null;
  const custo = o => Math.hypot(P.x - o.x, P.z - VIL.z) + Math.hypot(T.x - o.x, T.z - VIL.z);
  const g = atravessa ? (lado(P.x) < 0 ? { x: C.x0, s: -1 } : { x: C.x1, s: 1 }) : [{ x: C.x0, s: -1 }, { x: C.x1, s: 1 }].reduce((m, o) => custo(o) < custo(m) ? o : m);
  const zc = Math.max(VIL.z - 8, Math.min(VIL.z + 8, P.z)), dentro = { x: g.x - g.s * 4, z: zc }, fora = { x: g.x + g.s * 4, z: zc };
  const ini = a ? dentro : fora, fim = a ? fora : dentro;
  return Math.hypot(P.x - ini.x, P.z - ini.z) > 2.5 && Math.abs(P.x - g.x) > 3 ? ini : fim;
}
// próximo ponto do caminho: se o rio estiver no meio, passa pela ponte mais perto
function autoWaypoint(T) {
  if (typeof Caminho !== 'undefined' && Caminho.cobre(P, T)) return { x: T.x, z: T.z, end: true };   /* 24/12: o caminho agora é do mapa inteiro (caminho.js): portão, ponte e túnel saem dele; o resto é para quando não der */
  { const cw = capitalWp(T); if (cw) return cw; }
  // Templo da Primeira Raiz: para sair ou entrar, passa pela boca do túnel (a sala redonda só tem saída ao sul;
  // antes o AUTO ia reto até a Lira e ficava dando cabeçada na parede da sala)
  if (typeof Floresta !== 'undefined' && Floresta.noTemplo) { const a = Floresta.noTemplo(P.x, P.z), b = Floresta.noTemplo(T.x, T.z), e = Floresta.entrada;
    const naBoca = Math.abs(P.x - e.x) < 2.5 && P.z < e.z + 1.5;          // já na frente da passagem, entrando: segue
    if (a !== b && (a || (Math.hypot(P.x - e.x, P.z - e.z) > 2 && !naBoca))) return { x: e.x, z: e.z }; }
  const sp = Math.sign(P.x - riverX(P.z)), st = Math.sign(T.x - riverX(T.z));
  if (sp === st || sp === 0 || inTower(P.z) || inTower(T.z) || inNorte(P.z) || inNorte(T.z)) return { x: T.x, z: T.z, end: true };
  const bz = BRIDGES.reduce((a, b) => Math.abs(b - (P.z + T.z) / 2) + Math.abs(b - P.z) * 0.5 < Math.abs(a - (P.z + T.z) / 2) + Math.abs(a - P.z) * 0.5 ? b : a), bx = riverX(bz);
  if (Math.abs(P.z - bz) > 1.4 || Math.abs(P.x - bx) > 8) return { x: bx + sp * 7.5, z: bz };
  return { x: bx - sp * 8, z: bz };
}
// passagens entre mapas: quem anda sozinho vai até o meio do arco (e atravessa), não para na frente
const PORTAS = () => [PGATE, RGATE_P, VGATE_R, VGATE_V, VGATE_VF, FGATE, FGATE_V, VALE_GATE, VGATE_C, CGATE, MGATE_C, MGATE];
function portaPerto(T) { if (!T) return null; for (const g of PORTAS()) if (Math.hypot(T.x - g.x, T.z - g.z) < 6) return g; return null; }
// ---- caminho em volta dos obstáculos (A* numa grade de 1 m, no máximo ~70 m de lado)
function linhaLivre(ax, az, bx, bz) { const L = Math.hypot(bx - ax, bz - az), n = Math.ceil(L / 0.5); for (let k = 1; k <= n; k++) { const t = k / n; if (blocked(ax + (bx - ax) * t, az + (bz - az) * t, 0.5)) return false; } return typeof Caminho === 'undefined' || !Caminho.cruza(ax, az, bx, bz); }
function acharCaminho(sx, sz, tx, tz) {
  if (typeof Caminho !== 'undefined') return Caminho.acha(sx, sz, tx, tz);
  let gx = tx, gz = tz; const D = Math.hypot(tx - sx, tz - sz); if (D > 45) { gx = sx + (tx - sx) / D * 45; gz = sz + (tz - sz) / D * 45; }   // longe: um pedaço de cada vez (era 30 m: não dava a volta no lago do Oásis)
  const S = 1, M = 20, x0 = Math.floor(Math.min(sx, gx) - M), z0 = Math.floor(Math.min(sz, gz) - M), W = Math.ceil(Math.max(sx, gx) + M) - x0, H = Math.ceil(Math.max(sz, gz) + M) - z0;
  const N = W * H, livre = new Int8Array(N).fill(-1), g = new Float32Array(N).fill(1e9), de = new Int32Array(N).fill(-1), fech = new Uint8Array(N);
  const idx = (i, j) => j * W + i, cx = i => x0 + i * S + 0.5, cz = j => z0 + j * S + 0.5;
  const ok = (i, j) => { if (i < 0 || j < 0 || i >= W || j >= H) return false; const k = idx(i, j); if (livre[k] < 0) livre[k] = blocked(cx(i), cz(j), 0.5) ? 0 : 1; return livre[k] === 1; };
  const si = Math.floor(sx - x0), sj = Math.floor(sz - z0); let ti = Math.floor(gx - x0), tj = Math.floor(gz - z0);
  if (!ok(ti, tj)) { let best = null, bd = 1e9; for (let r = 1; r <= 6 && !best; r++) for (let a = -r; a <= r; a++) for (const [i, j] of [[ti + a, tj - r], [ti + a, tj + r], [ti - r, tj + a], [ti + r, tj + a]]) if (ok(i, j)) { const dd = Math.hypot(i - si, j - sj); if (dd < bd) { bd = dd; best = [i, j]; } } if (!best) return null; [ti, tj] = best; }
  const aberto = [idx(si, sj)]; g[idx(si, sj)] = 0; let exp = 0, fim = -1;
  const h = k => Math.hypot(k % W - ti, Math.floor(k / W) - tj);
  while (aberto.length && exp < 9000) {
    let bi = 0, bf = 1e9; for (let q = 0; q < aberto.length; q++) { const f = g[aberto[q]] + h(aberto[q]); if (f < bf) { bf = f; bi = q; } }
    const k = aberto[bi]; aberto[bi] = aberto[aberto.length - 1]; aberto.pop(); if (fech[k]) continue; fech[k] = 1; exp++;
    const i = k % W, j = Math.floor(k / W); if (i === ti && j === tj) { fim = k; break; }
    for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      const ni = i + di, nj = j + dj; if (!ok(ni, nj)) continue; if (di && dj && (!ok(i + di, j) || !ok(i, j + dj))) continue;   // não corta quina
      const nk = idx(ni, nj), ng = g[k] + (di && dj ? 1.414 : 1); if (ng < g[nk]) { g[nk] = ng; de[nk] = k; aberto.push(nk); }
    }
  }
  if (fim < 0) return null;
  const pts = []; for (let k = fim; k >= 0 && k !== idx(si, sj); k = de[k]) pts.push({ x: cx(k % W), z: cz(Math.floor(k / W)) });
  return pts.reverse();
}
function segueDir(a, dt, dx, dz) {
  if ((AUTO.chk += dt) > 2) { const moved = Math.hypot(P.x - AUTO.cx, P.z - AUTO.cz); if (moved < 0.8) { AUTO.stuck = (AUTO.stuck || 0) + 1; AUTO.refaz = 1; if (AUTO.stuck > 1 && AUTO.rota && AUTO.rota.pts[0] && typeof Caminho !== 'undefined') Caminho.entupiu(AUTO.rota.pts[0]); if (AUTO.stuck > 12) { AUTO.stuck = 0; autoStop('🚶 Caminho bloqueado. Ande um pouco e toque na missão de novo.'); return null; } } else AUTO.stuck = 0; AUTO.chk = 0; AUTO.cx = P.x; AUTO.cz = P.z; }
  return { x: Math.sin(a), z: Math.cos(a) };
}
function autoDir(dt) {
  if (typeof Nado !== 'undefined' && Nado.guiado) return Nado.auto(dt);   /* no poço o AUTO nada sozinho pela rota */
  if ((AUTO.tgT -= dt) <= 0) { AUTO.tgT = 0.4; AUTO.tg = questTarget(); }
  const T = AUTO.tg;
  if (!T) { autoStop('🚶 Objetivo concluído.'); return null; }
  if (P.noAr) return null;   /* quem leva é o ninho.js */
  // levar um golpe não para mais a caminhada; só para se a vida ficar baixa (aí é hora de lutar ou tomar poção)
  if (P.hp < stats.maxHp() * 0.3 && !P.falarCom) { autoStop('⚠️ Vida baixa: parou de andar sozinho. Lute ou tome uma poção.'); return null; }   // (era 50%: parava demais no meio da missão)
  const pt = npcDoAlvo(T) ? null : portaPerto(T) /* quem mora ao lado de uma passagem (os dois da Margem) é a pessoa, não a passagem */, W0 = autoWaypoint(pt || T), W = pt && W0.end ? { x: pt.x, z: pt.z } : W0, dx = W.x - P.x, dz = W.z - P.z, d = Math.hypot(dx, dz);
  const nA = W.end ? npcDoAlvo(T) : null;
  if (nA) { const dn = Math.hypot(nA.x - P.x, nA.z - P.z), rA = alcanceNpc(nA); if (dn < rA + 1.6 && dn > rA) { if (AUTO.pn !== nA || dn < AUTO.pd - .12) { AUTO.pn = nA; AUTO.pd = dn; AUTO.pt = time; } } else AUTO.pn = null;
    if (dn <= rA || (AUTO.pn === nA && time - AUTO.pt > .9)) { chegouAlvo(T, `🧭 Você chegou: <b>${nA.name}</b>.`); AUTO.pn = null; return null; } }   /* balcão ou gente no meio: não chega mais perto, então já está ao lado dele */
  else if (W.end && (d < (T.quadro ? 1.1 : T.name === 'o ponto marcado' || T.grave /* a sacola só é pega a menos de 2,2 m: parava do lado dela */ ? 1.2 : 3) || (T.quadro && Math.hypot(P.x - T.quadro.x, P.z - T.quadro.z) < 2.3 && P.z > T.quadro.z))) { if (T.quadro) P.face = Math.atan2(T.quadro.x - P.x, T.quadro.z - P.z); if (T === P.qGo && !T.seguir) P.qGo = null; autoStop(T.quadro ? '' : '🚶 Você chegou.'); return null; }   // chegou
  let a = Math.atan2(dx, dz);
  const free = ang => !blocked(P.x + Math.sin(ang) * 1.3, P.z + Math.cos(ang) * 1.3) && !blocked(P.x + Math.sin(ang) * 0.6, P.z + Math.cos(ang) * 0.6);
  // 🧭 caminho de verdade (pedido do Rone: o AUTO travava em carroça, barraca, cerca "em qualquer lugar"):
  // se a linha reta até o alvo está bloqueada, calcula uma rota pela grade em volta (A*) e segue ponto a ponto
  {
    const reto = d < 1.5 || (d < 70 && linhaLivre(P.x, P.z, W.x, W.z));   /* só vai reto quando a reta inteira está livre (antes olhava 18 m: em ilha ia até a beira e voltava) */
    const R = AUTO.rota;
    if (!reto && (!R || time - R.t > 4 || Math.hypot(R.ax - W.x, R.az - W.z) > 3 || AUTO.refaz || (time - R.t > 0.6 && R.pts[0] && !linhaLivre(P.x, P.z, R.pts[0].x, R.pts[0].z)))) { AUTO.refaz = 0; const pts = acharCaminho(P.x, P.z, W.x, W.z); AUTO.rota = pts ? { pts, t: time, ax: W.x, az: W.z } : null; }
    const Rt = reto ? null : AUTO.rota;
    /* 24/12: só larga um ponto quando pisou nele ou já enxerga o próximo (antes largava a 0,9 m e, na quina da ponte, mirava num ponto tapado) */
    if (Rt) { const pisa = Math.max(0.4, stats.speed() * dt * 0.8); while (Rt.pts.length > 1 && (Math.hypot(Rt.pts[0].x - P.x, Rt.pts[0].z - P.z) < pisa || linhaLivre(P.x, P.z, Rt.pts[1].x, Rt.pts[1].z))) Rt.pts.shift();
      const q = Rt.pts[0]; if (q) { a = Math.atan2(q.x - P.x, q.z - P.z); if (free(a) || Math.hypot(q.x - P.x, q.z - P.z) < 1.2 || linhaLivre(P.x, P.z, q.x, q.z)) { AUTO.fuga = null; return segueDir(a, dt, dx, dz); } } }
  }
  // desvia de árvores, casas e pedras: testa o caminho à frente e gira até achar passagem
  // obstáculo grande (tenda, casa): contorna pelo mesmo lado até ver o alvo livre de novo (antes desviava pouco e ficava
  // indo e voltando na frente da tenda da Zaíra seguindo o Ludi)
  if (AUTO.fuga && AUTO.fuga.t > 0 && free(AUTO.fuga.a)) { AUTO.fuga.t -= dt; a = AUTO.fuga.a; }
  else if (!free(a)) {
    let ok = false; const lado = AUTO.side || 1;
    for (const k of [1, 2, 3, 4, 5, 6, 7]) for (const s of [lado, -lado]) { const b = a + s * k * 0.42; if (!ok && free(b)) { a = b; ok = true; AUTO.side = s; } }
    if (!ok) a += Math.PI;
    else if (Math.abs(a - Math.atan2(dx, dz)) > 0.8) AUTO.fuga = { a, t: 0.5 };              // desvio grande: segue nele meio segundo
  }
  if ((AUTO.chk += dt) > 2) {                                      // preso: foge para o lado e tenta pelo outro; se não sair, desiste
    const moved = Math.hypot(P.x - AUTO.cx, P.z - AUTO.cz);
    if (moved < 0.8) { AUTO.side = -(AUTO.side || 1); AUTO.stuck = (AUTO.stuck || 0) + 1; AUTO.fuga = { a: Math.atan2(dx, dz) + AUTO.side * (1.3 + AUTO.stuck * 0.3), t: 1.2 };
      AUTO.refaz = 1; AUTO.rota = null;
      if (AUTO.stuck > 12) { AUTO.stuck = 0; autoStop('🚶 Caminho bloqueado. Ande um pouco e toque na missão de novo.'); return null; } }
    else AUTO.stuck = 0;
    AUTO.chk = 0; AUTO.cx = P.x; AUTO.cz = P.z;
  }
  return { x: Math.sin(a), z: Math.cos(a) };
}
// ---------------------------------------------------------------- dia e noite
const SUN_OFF = new THREE.Vector3(40, 34, 22);
let LASTDAY = null;
const DAYC = { horizon: new THREE.Color(), top: new THREE.Color(), sunC: new THREE.Color(), hemiC: new THREE.Color(), sunDir: new THREE.Vector3() };
const C_ = h => new THREE.Color(h);
const PRAIA_H_ = C_(0xaddcf0), PRAIA_T_ = C_(0x1c70c6), PRAIA_PS = C_(0xff9c5c), PRAIA_PT = C_(0x5c4f98), MEM_H_ = C_(0x0c2a34), MEM_T = C_(0x02080a), CID_H_ = C_(0x241a3a), CID_T = C_(0x06040e), VALE_H_ = C_(0x5a5a66), VALE_T = C_(0x1c161c), LUAR = C_(0x9aaad0), FLO_H = C_(0x343844), FLO_T = C_(0x0c0a12), DARK_H = C_(0x4a1830), DARK_T = C_(0x12081c), MOUNT_C = C_(0x2a3440), ASH_H = C_(0x5a4440), ASH_T = C_(0x1e1418);
const SUNSET_H = C_(0xd8905a), SUNSET_T = C_(0x5a5a8a), NIGHT_H = C_(0x1c2436), NIGHT_T = C_(0x060914);
function dayCycle() {
  const forced = /noite/.test(location.hash) ? 0.0 : /tarde/.test(location.hash) ? 0.79 : /dia/.test(location.hash) ? 0.5 : null;
  const t = forced ?? ((Date.now() / 1000 / 1800 + 0.2) % 1);          // 0..1 (0,25 manhã · 0,5 meio-dia · 0,75 fim de tarde)
  const ang = (t - 0.25) * Math.PI * 2, elev = Math.sin(ang + Math.PI / 2 - Math.PI / 2) ;
  const e = Math.sin((t - 0.2) / 0.62 * Math.PI);                         // elevação do sol: dia de 0,2 a 0,82
  const light = clamp(e * 1.4, 0, 1), dusk = clamp(1 - Math.abs(e) * 2.2, 0, 1), night = clamp(-e * 2.5, 0, 1);
  const az = (t - 0.2) / 0.62 * Math.PI;                                    // o sol atravessa o céu
  SUN_OFF.set(Math.cos(az) * 45, 8 + Math.max(e, 0.12) * 40, 22 + Math.sin(az) * 6);
  DAYC.sunDir.copy(SUN_OFF).normalize(); if (night > 0) DAYC.sunDir.y = Math.max(DAYC.sunDir.y, 0.15);
  DAYC.sunC.setRGB(1, 0.88 - dusk * 0.28, 0.74 - dusk * 0.4);
  DAYC.hemiC.set(0xb9c6d2).lerp(C_(0x5a6a9a), night);
  DAYC.horizon.copy(SUNSET_H).lerp(NIGHT_H, night); DAYC.top.copy(SUNSET_T).lerp(NIGHT_T, night);
  return { t, light, night, dusk, sunDir: DAYC.sunDir, sunC: DAYC.sunC, hemiC: DAYC.hemiC, horizon: DAYC.horizon, top: DAYC.top,
    mixH: Math.max(dusk * 0.7, night * 0.92), mixT: Math.max(dusk * 0.45, night * 0.95), sunI: 0.25 + 1.45 * light, hemiI: 0.42 + 0.22 * light };
}
// 📏 posição real de um elemento dentro do HUD (que tem "zoom", barra.js): o Safari mede SEM o zoom, e o clique no mapa
// ia parar no lugar errado ("não dá para chegar aí" no Rei Caranguejo). Corrige quando o navegador não contou o zoom.
function rectReal(el) {
  const r = el.getBoundingClientRect(), hud = document.getElementById('hud'), z = parseFloat((hud && hud.style.zoom) || '1') || 1;
  if (z === 1 || !hud || !hud.contains(el)) return r;
  let pr = document.getElementById('enc-sonda'); if (!pr) { pr = document.createElement('div'); pr.id = 'enc-sonda'; pr.style.cssText = 'position:absolute;left:0;top:0;width:100px;height:1px;visibility:hidden;pointer-events:none'; hud.appendChild(pr); }
  const wv = pr.getBoundingClientRect().width; if (!(wv > 0) || Math.abs(wv - 100 * z) <= Math.abs(wv - 100)) return r;
  return { left: r.left * z, top: r.top * z, width: r.width * z, height: r.height * z, right: r.right * z, bottom: r.bottom * z };
}
let lastFit = '';
// 🖤 tela preta com os botões em cima (o iPhone tirou a placa de vídeo do jogo): quem cuida agora é o volta.js
function fitScreen() {
  const ae = document.activeElement; if (ae && ae.tagName === 'INPUT' && running) return;   // teclado aberto: mantém o tamanho
  measure();
  const k = VW + 'x' + VH; if (k === lastFit) return; lastFit = k;
  renderer.setSize(VW, VH, false); camera.aspect = VW / VH; camera.updateProjectionMatrix();
  document.body.style.setProperty('--vh', VH + 'px');
}
if (window.visualViewport) visualViewport.addEventListener('resize', fitScreen);
setInterval(fitScreen, 700);
addEventListener('resize', fitScreen);
addEventListener('orientationchange', () => { fitScreen(); setTimeout(fitScreen, 300); setTimeout(fitScreen, 900); });
// 📱 iPhone às vezes volta do recarregar achando que a tela está em pé (metade da largura e o aviso
// "Vire o celular" aparecendo deitado; print do Rone). Se o aparelho está deitado e a página está estreita, refaz a medida.
function consertaDeitado() {
  const o = typeof window.orientation === 'number' ? Math.abs(window.orientation) === 90 : (screen.orientation && /landscape/.test(screen.orientation.type));
  document.body && document.body.classList.toggle('deitado', !!o);
  if (!o || innerWidth >= innerHeight) return;
  const m = document.querySelector('meta[name=viewport]'); if (!m) return;
  const c = m.content.replace(/, *height=device-height/, ''); m.content = c + ', height=device-height'; setTimeout(() => { m.content = c; lastFit = ''; fitScreen(); }, 60);
}
/* 📱 faixa preta embaixo no iPhone (cinco prints do Rone, 25/12). Aberto pela Tela de Início, o iOS às vezes recarrega o jogo descontando da
   altura a barra do relógio (59 pontos), que deitado nem existe. O certo é a tela inteira do aparelho (screen). Primeiro o jogo cutuca o iOS de
   cinco jeitos para ele medir de novo; se nenhum resolver, põe um botão na própria faixa: se a pessoa consegue ver e tocar ali, dá para usar
   aquele pedaço, e a tela toda passa a ir até o fim (fica lembrado para a próxima vez) */
window.Tela = (() => {
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent), app = () => navigator.standalone === true || matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches, meta = () => document.querySelector('meta[name=viewport]'), M0 = meta() ? meta().content : '', T = { cheia: 0, nota: [], get falta() { return falta(); } }; let passo = 0, ult = 0, bom = 0, faixa = null;
  const altura = () => innerWidth > innerHeight ? Math.min(screen.width, screen.height) : Math.max(screen.width, screen.height);
  function falta() { if (!ios || !app()) return 0; const a = document.activeElement; if (a && /INPUT|TEXTAREA/.test(a.tagName)) return 0; const largo = innerWidth > innerHeight ? Math.max(screen.width, screen.height) : Math.min(screen.width, screen.height); if (Math.abs(innerWidth - largo) > 4) return 0; const f = altura() - innerHeight; return f > 8 && f < 130 ? f : 0; }
  const mede = () => { lastFit = ''; fitScreen(); }, troca = (c, ms) => { const m = meta(); if (!m) return; m.content = c; setTimeout(() => { m.content = M0; setTimeout(mede, 60); }, ms); };
  const CUTUCA = [
    () => troca(M0.replace('viewport-fit=cover', 'viewport-fit=contain'), 70),
    () => troca(M0 + ', height=' + altura(), 90),
    () => { const m = meta(), n = document.createElement('meta'); n.name = 'viewport'; n.content = M0; if (m) m.remove(); document.head.appendChild(n); setTimeout(mede, 90); },
    () => { const e = document.documentElement; e.style.setProperty('position', 'static', 'important'); e.style.height = altura() + 'px'; scrollTo(0, 1); setTimeout(() => { scrollTo(0, 0); e.style.removeProperty('position'); e.style.height = ''; mede(); }, 110); },
    () => troca('width=' + innerWidth + ', initial-scale=1, maximum-scale=1, viewport-fit=cover', 130),
  ];
  function estica(H) { T.cheia = H; const e = document.documentElement; e.style.setProperty('--tela', (H || 0) + 'px'); e.classList.toggle('tela-cheia', !!H); if (faixa) { faixa.remove(); faixa = null; } mede(); dispatchEvent(new Event('resize')); }
  function poeFaixa(f) {
    if (faixa) { faixa.style.top = innerHeight + 'px'; faixa.style.height = f + 'px'; return; } document.documentElement.style.setProperty('--tela', altura() + 'px'); document.documentElement.classList.add('tela-sonda');   /* a página passa a ter a altura inteira, só para a faixa poder aparecer */
    faixa = document.createElement('button'); faixa.id = 'tela-faixa'; faixa.type = 'button'; faixa.textContent = 'Toque aqui para usar a tela inteira'; faixa.style.top = innerHeight + 'px'; faixa.style.height = f + 'px';
    faixa.addEventListener('pointerdown', ev => { ev.preventDefault(); ev.stopPropagation(); try { localStorage.setItem('telaInteira', '1'); } catch (e) { } T.nota.push('faixa tocada'); document.documentElement.classList.remove('tela-sonda'); estica(altura()); }); document.body.appendChild(faixa);
  }
  function confere() {
    const f = falta(); if (f) bom = 0; else { if (!bom) bom = Date.now(); if (T.cheia) estica(0); if (faixa) { faixa.remove(); faixa = null; document.documentElement.classList.remove('tela-sonda'); } if (passo && Date.now() - bom > 2000) { T.nota.push(`certo depois do jeito ${passo}`); passo = 0; } return; }
    if (T.cheia) { if (T.cheia !== altura()) estica(altura()); return; } let ja = false; try { ja = localStorage.getItem('telaInteira') === '1'; } catch (e) { }
    if (passo < CUTUCA.length) { if (Date.now() - ult < 650) return; ult = Date.now(); T.nota.push(`falta ${f}, jeito ${passo + 1}`); try { CUTUCA[passo](); } catch (e) { } passo++; return; }
    if (ja) return estica(altura()); if (Date.now() - ult > 900) poeFaixa(f);
  }
  setInterval(confere, 350); addEventListener('orientationchange', () => { passo = 0; ult = Date.now(); }); return T;
})();
/* 📱 Android: a barra do sistema volta quando a pessoa puxa a cortina (para gravar a tela, por exemplo) e ficava como uma faixa branca em cima do jogo
   (vídeos do Ludi, 25/12). O toque seguinte pede a tela inteira de novo. Desligar: localStorage.telaAndroid = '0' */
if (/Android/.test(navigator.userAgent)) { let ult = 0; addEventListener('pointerup', () => {
  if (document.fullscreenElement || !document.fullscreenEnabled || typeof running === 'undefined' || !running || innerWidth < innerHeight || Date.now() - ult < 8000) return; const a = document.activeElement; if (a && /INPUT|TEXTAREA/.test(a.tagName)) return;
  let nao = false; try { nao = localStorage.getItem('telaAndroid') === '0'; } catch (e) { } if (nao || Math.min(screen.width, screen.height) - innerHeight < 10) return; ult = Date.now(); try { const r = document.documentElement.requestFullscreen({ navigationUI: 'hide' }); if (r && r.catch) r.catch(() => { }); } catch (e) { }
}, true); }
/* recarregar o jogo: no app do iPhone uma visita nova à página (em vez do reload) evita que ele herde a medida errada */
window.recarregar = () => { if (/iPhone|iPad|iPod/.test(navigator.userAgent)) { const u = new URL(location.href); u.searchParams.set('r', Date.now().toString(36)); location.replace(u.href); setTimeout(() => location.reload(), 2500); } else location.reload(); };
setInterval(consertaDeitado, 1000); addEventListener('pageshow', () => setTimeout(consertaDeitado, 300)); addEventListener('orientationchange', () => setTimeout(consertaDeitado, 500));
addEventListener('pageshow', () => { lastFit = ''; fitScreen(); setTimeout(() => { lastFit = ''; fitScreen(); }, 600); });   // voltou/recarregou: mede de novo

// ---------------------------------------------------------------- texturas procedurais
function noiseCanvas(size, fn) {
  const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d'), im = g.createImageData(size, size);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) { const [r, gg, b] = fn(x, y); const i = (y * size + x) * 4; im.data[i] = r; im.data[i + 1] = gg; im.data[i + 2] = b; im.data[i + 3] = 255; }
  g.putImageData(im, 0, 0); return c;
}
const vnoise = (() => { const P = new Float32Array(4096); for (let i = 0; i < 4096; i++) P[i] = Math.random(); const at = (x, y, w) => P[((y % w + w) % w) * 64 % 4096 + ((x % w + w) % w) % 64];
  return (x, y, f, w) => { const X = x * f, Y = y * f, xi = Math.floor(X), yi = Math.floor(Y), tx = X - xi, ty = Y - yi, sx = tx * tx * (3 - 2 * tx), sy = ty * ty * (3 - 2 * ty);
    const a = at(xi, yi, w), b = at(xi + 1, yi, w), c = at(xi, yi + 1, w), d = at(xi + 1, yi + 1, w); return (a + (b - a) * sx) + ((c + (d - c) * sx) - (a + (b - a) * sx)) * sy; }; })();
function texFrom(c, rep) { const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; if (rep) t.repeat.set(rep, rep); t.encoding = THREE.sRGBEncoding; return t; }
// detalhe do chão (cinza, multiplicado pela cor do terreno)
const DETAIL = (() => { const c = noiseCanvas(256, (x, y) => { let v = 0, a = 0.5, f = 1 / 32; for (let o = 0; o < 5; o++) { v += a * vnoise(x, y, f, 256 * f); a *= 0.5; f *= 2; } v = v * 0.8 + Math.random() * 0.2; const k = Math.round(v * 255); return [k, k, k]; });
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t; })();
// pedra em blocos irregulares
function stoneCanvas(base, dark) {
  const S = 256, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d');
  g.fillStyle = dark; g.fillRect(0, 0, S, S);
  let y = 0, row = 0;
  while (y < S) { const h = 26 + Math.random() * 14; let x = row % 2 ? -20 : 0;
    while (x < S) { const w = 34 + Math.random() * 30, l = 0.8 + Math.random() * 0.35; g.fillStyle = base; g.globalAlpha = 1; g.fillRect(x + 2, y + 2, w - 4, h - 4);
      g.fillStyle = `rgba(0,0,0,${(1 - l) * 0.9})`; if (l < 1) g.fillRect(x + 2, y + 2, w - 4, h - 4); g.fillStyle = `rgba(255,255,255,${(l - 1) * 0.6})`; if (l > 1) g.fillRect(x + 2, y + 2, w - 4, h - 4);
      x += w; }
    y += h; row++; }
  const im = g.getImageData(0, 0, S, S); for (let i = 0; i < im.data.length; i += 4) { const n = (Math.random() - 0.5) * 22; im.data[i] += n; im.data[i + 1] += n; im.data[i + 2] += n; } g.putImageData(im, 0, 0);
  return c;
}
function woodCanvas(base) {
  const S = 128, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'); g.fillStyle = base; g.fillRect(0, 0, S, S);
  for (let i = 0; i < 70; i++) { g.strokeStyle = `rgba(0,0,0,${0.08 + Math.random() * 0.14})`; g.lineWidth = 1 + Math.random() * 2; const x = Math.random() * S; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + 6, S / 3, x - 6, S * 2 / 3, x + 3, S); g.stroke(); }
  for (let y = 0; y < S; y += 32) { g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, y, S, 2); }
  return c;
}
const TEX = {
  stone: texFrom(stoneCanvas('#8a847a', '#3e3a35')), sandstone: texFrom(stoneCanvas('#b89c74', '#6e5a40')), darkstone: texFrom(stoneCanvas('#5a5560', '#24222a')),
  wood: texFrom(woodCanvas('#4a3626')), plank: texFrom(woodCanvas('#5c4632')),
};
// texturas fotográficas (ambientCG, CC0) em 3d/tex
const TLOAD = new THREE.TextureLoader();
const PHOTO = {}, PHOTO_B = {};
function photo(n, rep) {
  const k = n + (rep ? rep.join('x') : '');
  if (PHOTO[k]) return PHOTO[k];
  /* 22/12: cada repetição carregava a imagem de novo (pedra.jpg 39 vezes na memória do celular).
     Agora a imagem é baixada uma vez e as repetições são cópias leves que dividem a mesma imagem. */
  let b = PHOTO_B[n];
  if (!b) { b = PHOTO_B[n] = { c: [] }; b.t = TLOAD.load(`${window.GAME_BASE || ''}tex/${n}`, () => { for (const c of b.c) c.needsUpdate = true; }); b.t.wrapS = b.t.wrapT = THREE.RepeatWrapping; b.t.encoding = THREE.sRGBEncoding; b.t.anisotropy = 4; }
  const t = b.t.clone(); b.c.push(t);
  if (rep) t.repeat.set(rep[0], rep[1]);
  return (PHOTO[k] = t);
}
const PM = (n, rep, c = 0xffffff, o = {}) => new THREE.MeshLambertMaterial({ map: photo(n, rep), color: c, ...o });
const TM = (t, rep, c = 0xffffff) => { const tt = t.clone(); tt.needsUpdate = true; tt.repeat.set(rep[0], rep[1]); return new THREE.MeshLambertMaterial({ map: tt, color: c }); };

const matCache = {};
const M = (c, o) => { const k = c + JSON.stringify(o || {}); return matCache[k] || (matCache[k] = new THREE.MeshLambertMaterial({ color: c, flatShading: true, ...o })); };
function mesh(geo, mat, x = 0, y = 0, z = 0, parent = null, shadow = true) {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z);
  m.castShadow = shadow; m.receiveShadow = true;
  (parent || scene).add(m); return m;
}

// junta as peças de um objeto (casa, quiosque…) que usam o mesmo material numa peça só: o celular desenha
// uma vez por material em vez de uma vez por peça (casas detalhadas sem pesar)
// materiais compartilhados (mesma textura e cor = mesmo material): permite juntar peças de várias casas
const MATC = {};
const PMc = (n, rep, c = 0xffffff, o) => { const k = n + rep + (c.isColor ? c.getHex() : c) + JSON.stringify(o || {}); return MATC[k] || (MATC[k] = PM(n, rep, c, o)); };
// pedra velha (padrão de toda construção de pedra, 04/12): blocos com tamanho real em qualquer face (textura pelo
// espaço do mundo), cada bloco num tom, sujeira escorrida, base encardida e verde de umidade perto do chão.
// base = altura do chão da construção; tocha = 1 acende uma luz quente de baixo para cima (fachadas na sombra).
const PEDRAV = {};
function pedraVelha(cor, base = 0, tocha = 0, liso = 0) {
  const k = cor + ':' + base.toFixed(2) + ':' + tocha + ':' + liso; if (PEDRAV[k]) return PEDRAV[k];
  const m = new THREE.MeshLambertMaterial({ map: photo(liso ? 'torre_parede.jpg' : 'pedra.jpg', [1, 1]), color: cor });   /* liso: blocos de pedra de verdade (o pedra.jpg é um quadriculado que parece pixel) */
  m.onBeforeCompile = sh => {
    sh.uniforms.tRuido = { value: DETAIL }; sh.uniforms.uBase = { value: base }; sh.uniforms.uTocha = { value: tocha };
    sh.vertexShader = 'varying vec3 vPM; varying vec3 vNM;\n' + sh.vertexShader.replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\n vPM = (modelMatrix * vec4(transformed, 1.0)).xyz; vNM = normalize(mat3(modelMatrix) * objectNormal);');
    sh.fragmentShader = 'uniform sampler2D tRuido; uniform float uBase; uniform float uTocha; varying vec3 vPM; varying vec3 vNM;\n' + sh.fragmentShader.replace('#include <map_fragment>', `
      vec3 an = abs(vNM); vec2 pu = an.y > 0.6 ? vPM.xz : (an.x > an.z ? vPM.zy : vPM.xy);
      diffuseColor *= texture2D(map, pu * ${liso ? 'vec2(0.3, 0.3)' : 'vec2(0.42, 0.55)'});
      vec2 bl = floor(pu * vec2(0.85, 1.6));
      float tom = fract(sin(dot(bl, vec2(12.9898, 78.233))) * 43758.5453);
      float hz = vPM.y - uBase;
      float esc = texture2D(tRuido, vec2(pu.x * 0.09, hz * 0.012)).r;
      float manch = texture2D(tRuido, pu * 0.05).r;
      diffuseColor.rgb *= 0.88 + 0.2 * mix(tom, 0.5, ${liso ? '1.0' : '0.0'});
      diffuseColor.rgb *= mix(1.0, 0.7, smoothstep(0.5, 0.78, esc) * smoothstep(1.5, 9.0, hz));
      diffuseColor.rgb *= mix(0.68, 1.0, smoothstep(0.0, 2.6, hz));
      totalEmissiveRadiance += uTocha * diffuseColor.rgb * vec3(1.0, 0.82, 0.62) * mix(0.75, 0.22, smoothstep(0.0, 15.0, hz)) * (0.7 + 0.6 * tom);
      diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.72, 0.84, 0.58), smoothstep(0.55, 0.8, manch) * (1.0 - smoothstep(0.0, 3.5, hz)));
      diffuseColor.rgb *= 0.92 + 0.16 * manch;`);
  };
  return (PEDRAV[k] = m);
}
function fundir(grupo) {
  grupo.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(grupo.matrixWorld).invert(), porMat = new Map(), tirar = [];
  grupo.traverse(o => {
    if (!o.isMesh || o.isInstancedMesh || o === grupo || Array.isArray(o.material) || !o.geometry.attributes.uv) return;
    const geo = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone());
    for (const k of Object.keys(geo.attributes)) if (!['position', 'normal', 'uv'].includes(k)) geo.deleteAttribute(k);
    geo.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld)); geo.clearGroups();
    if (!porMat.has(o.material)) porMat.set(o.material, []); porMat.get(o.material).push(geo); tirar.push(o);
  });
  for (const o of tirar) o.parent.remove(o);
  for (const [mat, geos] of porMat) {
    const n = geos.reduce((t, g) => t + g.attributes.position.count, 0), pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2);
    let i = 0; for (const g of geos) { pos.set(g.attributes.position.array, i * 3); nor.set(g.attributes.normal.array, i * 3); uv.set(g.attributes.uv.array, i * 2); i += g.attributes.position.count; g.dispose(); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    geo.computeBoundingSphere(); const m = new THREE.Mesh(geo, mat); m.castShadow = !mat.transparent && !mat.isMeshBasicMaterial; m.receiveShadow = true; grupo.add(m);
  }
  // os grupos que ficaram vazios (janelas etc.) saem
  for (const c of [...grupo.children]) if (c.isGroup && !c.children.length) grupo.remove(c);
  return grupo;
}
// enfeites longe demais (além da névoa) não são desenhados: cada lugar só aparece quando você está perto
const DECOR = [];
function decor(g, folga = 0) { const c = new THREE.Box3().setFromObject(g).getCenter(new THREE.Vector3()); g.userData.dc = c; g.userData.df = folga; DECOR.push(g); return g; }
// no fim da montagem do mundo: todo enfeite parado e pequeno (casa, cerca, ponte, barril, NPC…) entra na lista
let enfeitesFeitos = false;
function registrarEnfeites() {
  if (enfeitesFeitos) return; enfeitesFeitos = true;
  const pular = new Set([lyra, ...clouds]), esf = new THREE.Sphere(), cx = new THREE.Box3();
  for (const o of scene.children) {
    if (pular.has(o) || DECOR.includes(o) || o.isInstancedMesh || o.isPoints || o.isLight || o.isCamera || (o.isMesh && o.frustumCulled === false)) continue;
    if (!(o.isMesh || o.isGroup)) continue;
    cx.setFromObject(o); if (cx.isEmpty()) continue; cx.getBoundingSphere(esf);
    if (!isFinite(esf.radius) || esf.radius > 70 || Math.abs(esf.center.z) > 250) continue;      // grandes (terreno, céu) e o que fica fora do mapa (Torre, casa, Valdora) ficam de fora
    o.userData.dc = esf.center.clone(); o.userData.df = esf.radius; DECOR.push(o);
  }
}
let decorT = 0;
function decorTick(dt) {
  if ((decorT -= dt) > 0) return; decorT = 0.5;
  const fora = inTower(P.z) || inNorte(P.z);
  for (const g of DECOR) g.visible = !fora && Math.hypot(g.userData.dc.x - P.x, g.userData.dc.z - P.z) < scene.fog.far + 10 + g.userData.df;   /* 23/12: era 190 fixo; além da névoa não se vê nada */
}
// ---------------------------------------------------------------- mundo
const WX = 220, WZ = 90;
const VIL = { x: -105, z: 0 }, OAS = { x: 120, z: 55 }, RUIN = { x: 128, z: -52 }, LAIR = { x: -20, z: -64 };
// 🏰 Solmira, a capital (pedido do Rone: "aumenta a cidade pra valer, tipo Prontera"): a muralha cerca este retângulo
const CAPITAL = { x0: VIL.x - 38, x1: VIL.x + 38, z0: -84, z1: 84 };
const foraCapital = (x, z) => Math.max(0, CAPITAL.x0 - x, x - CAPITAL.x1, CAPITAL.z0 - z, z - CAPITAL.z1);   // 0 dentro; metros até a muralha fora
const naCapital = (x, z, m = 0) => x > CAPITAL.x0 - m && x < CAPITAL.x1 + m && z > CAPITAL.z0 - m && z < CAPITAL.z1 + m;
// Reino Quebrado (extremo leste): Cidadela do Cisma e a Torre do Cisma
const CIT = { x: 188, z: 4 }, TOWER = { x: 196, z: -30 };
// Valdora (livro I, caps. 14–15): mapa novo ao norte, fora do Reino (z < -300), ligado pela Passagem do Norte
const VCAMP = { x: -110, z: -668 }, VHILL = { x: -12, z: -735 }, VCITY = { x: 85, z: -795 };
const VGATE_R = { x: 84, z: -84 }, VGATE_V = { x: -110, z: -645 };            // passagem no Reino (Areias Rubras) e chegada em Valdora
const emTerra = z => z < -1250, inNorte = z => z < -300;   /* emTerra: as terras de longe (terras.js); inNorte: qualquer mapa fora do Reino */
const inVal = z => z < -300 && z > -1250;
// Floresta Morta e Templo da Primeira Raiz (livro I, caps. 4 e 5): mapa a leste de Valdora (x > 250), níveis 40–55
const FGATE = { x: 318, z: -760 }, VGATE_VF = { x: 138, z: -705 };              // chegada na Floresta e passagem em Valdora
const FCLAR = { x: 362, z: -748 }, FGUARD = { x: 470, z: -772 }, FWALL = { x: 545, z: -812 }, FHALL = { x: 545, z: -850 };
const inFlo = (x, z) => inVal(z) && x > 250 && x < 650;
// Vale dos Mortos e Ponte dos Mortos (livro I, cap. 8): a leste da Floresta Morta (x > 650), níveis 55–72
const FGATE_V = { x: 586, z: -742 }, VALE_GATE = { x: 714, z: -742 };          // passagem no leste da Floresta e chegada no Vale
const VIGIL = { x: 742, z: -742 }, VPONTE = { x0: -836, z1: -872, x: 900 }, VGUARD = { x: 900, z: -868 };
const inVale = (x, z) => inVal(z) && x > 650 && x < 1000;
// Cidade Submersa (livro I, caps. 9 e 10): ilhas de uma cidade suspensa no vazio (x > 1000), níveis 70–86
const VGATE_C = { x: 900, z: -873 }, CGATE = { x: 1070.9, z: -758.4 };           // a queda no fim da Ponte dos Mortos e a chegada na Cidade
const CREF = { x: 1084, z: -760 };
// ilhas da cidade (centro e raio) e as pontes entre elas; o último trecho é o caminho invisível (livro I, cap. 10)
const CILHAS = [{ x: 1084, z: -760, r: 16, n: 'Refúgio Suspenso' }, { x: 1140, z: -712, r: 19, n: 'Praça Quebrada' }, { x: 1190, z: -800, r: 17, n: 'Torres Rachadas' },
  { x: 1250, z: -716, r: 19, n: 'Jardim de Cristais' }, { x: 1300, z: -806, r: 16, n: 'O Fundo' }];
const CPONTES = [[0, 1], [1, 2], [1, 3], [3, 4], [2, 4, 'invisivel']];
const inCidade = (x, z) => inVal(z) && x > 1000 && x < 1400;
// Rio das Memórias (livro I, cap. 11): lago subterrâneo depois da Cidade Submersa, a leste dela (memorias.js). Níveis 86 a 110.
const MILHAS = [{ x: 1452, z: -760, r: 16, n: 'Margem das Memórias' }, { x: 1515, z: -702, r: 21, n: 'Rio das Memórias (norte)' }, { x: 1520, z: -822, r: 19, n: 'Rio das Memórias (sul)' },
  { x: 1594, z: -760, r: 22, n: 'Galerias Afogadas' }, { x: 1672, z: -760, r: 19, n: 'Porta dos Três Espinhos' }];
const MPONTES = [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4]];
const inMem = (x, z) => inVal(z) && x >= 1400;
const MGATE_C = { x: 1312, z: -797 }, MGATE = { x: 1444, z: -760 }, MREF = MILHAS[0];   // a queda em O Fundo e a chegada na Margem
let MEM_H = null, MEM_OUT = null, MEM_ZONA = null;
// Praia de Cômodo: lugar tranquilo, criado para o jogo (não está no livro), a oeste (x < -250), sem monstros
const MAR_Y = -0.35;   // altura da água do mar da Praia (praia.js e a Serpente das Ondas)
// 🤖 pedido do Rone: caçando no AUTO o personagem passou por cima do portal da Praia e foi parar lá ("tchau farm").
// Enquanto a caça automática está ligada, nenhum portal/passagem/cratera leva para outro mapa (dá um aviso, no máximo a cada 20 s).
let portalAvisoT = 0;
function portalTravado() {
  if (P.noAr) return true;
  if (typeof AutoCaca === 'undefined' || !AutoCaca.on) return false;
  if (typeof Jogadores !== 'undefined' && Jogadores.seguindo) return false;   // seguindo alguém: vai atrás pelo portal
  if (performance.now() - portalAvisoT > 20000) { portalAvisoT = performance.now(); log('🤖 A caça automática passou por um portal e <b>não entrou</b> (com o AUTO ligado, os portais ficam travados).', 'sys'); }
  return true;
}
const PVILA = { x: -440, z: -760 }, PPIER = { z: -792 }, PFAROL = { x: -505, z: -858 }, PGATE = { x: -318, z: -760 }, RGATE_P = { x: -36, z: -80 };   /* pedido do Rone (01/12): saiu do meio do campo das Larvas (-50,-16), onde o AUTO caçando entrava nele; agora fica ao sul da Cratera do Cisma, na beira do campo */   // (pedido do Rone: no oeste, atrás do muro de Solmira, o "seguir" e o AUTO empacavam no portão; agora fica a LESTE da cidade, fora do muro, perto do Guarda Tobias; antes: -162,-26 e -206,-40)            // chegada na praia e passagem no Reino (oeste)
const inPraia = (x, z) => inVal(z) && x < -250;
let PRAIA_H = null, PRAIA_OUT = null, PRAIA_ZONA = null, VALE_H = null, VALE_OUT = null, VALE_ZONA = null, CID_H = null, CID_OUT = null, CID_ZONA = null;   // praia.js e vale.js preenchem                     // praia.js preenche (antes de construir o mapa)
// em que mapa está um ponto (para setas de missão, mapa e passagens)
const mapaDe = (x, z) => inTower(z) ? 'torre' : emTerra(z) ? (typeof Terras !== 'undefined' ? Terras.mapaDe(x, z) : 'reino') : z < -300 ? (x >= 1400 ? 'memorias' : x > 1000 ? 'cidade' : x > 650 ? 'vale' : x > 250 ? 'floresta' : x < -250 ? 'praia' : 'valdora') : 'reino';
const TZ = 420;                                                   // andares da torre ficam fora do mapa (z ~ 420)
// Torre do Cisma: 90 andares + topo (eram 30; Rone 06/12 pediu +60). Do 41º em diante os andares ficam nas colunas 10 a 19.
// Cada andar é um salão redondo e grande; colada na parede, uma
// escadaria curva SOBE 7 m até a porta do andar de cima, e do outro lado outra escadaria curva DESCE
// por um vão no chão até o andar de baixo (as duas dão a volta pela beira do salão).
const TOP = 90, STAIR_L = 14, STAIR_W = 2.4, STAIR_H = 7;
const FLOORS = Array.from({ length: TOP + 1 }, (_, i) => ({ i, x: -250 + (i < 40 ? i % 10 : 10 + (i - 40) % 10) * 100, z: TZ + 140 + Math.floor(i < 40 ? i / 10 : (i - 40) / 10) * 110, y: 40 + i * STAIR_H, r: i === TOP ? 38 : 30 }));
// Abismo do Cisma: a Torre ao contrário, descendo pela Cratera. 30 andares (id 100 a 129) e o Fundo (id 130), onde dorme o Verme Colossal
const AB_N = 30, AB_FUNDO = 100 + AB_N;
const ABF = Array.from({ length: AB_N + 1 }, (_, k) => ({ i: 100 + k, k, ab: true, fundo: k === AB_N, x: -250 + (k % 10) * 100, z: TZ + 140 + (4 + Math.floor(k / 10)) * 110, y: -10 - k * STAIR_H, r: k === AB_N ? 40 : 30 }));
const FL = id => id >= 100 ? ABF[id - 100] : FLOORS[id];
// escadarias laterais: ângulo (θ: x = sen θ, z = cos θ) onde começam, quanto da volta ocupam e a largura
const RAMPA = { sobe: 0.55 * Math.PI, desce: -0.45 * Math.PI, volta: 0.5 * Math.PI, larg: 4.2 };
function rampa(f, x, z) {
  if (!f || f.casa || f.mina) return null;
  const dx = x - f.x, dz = z - f.z, r = Math.hypot(dx, dz); if (r < f.r - RAMPA.larg - 0.3 || r > f.r + 0.6) return null;
  const th = Math.atan2(dx, dz), em = a0 => { const d = ((th - a0) % TAU + TAU) % TAU; return d <= RAMPA.volta ? d / RAMPA.volta : -1; };
  if (f.ab || f.i < TOP) { const p = em(RAMPA.sobe); if (p >= 0) return { tipo: 'sobe', p }; }
  if (f.fundo) return null;
  const p = em(RAMPA.desce); if (p >= 0) return { tipo: 'desce', p };
  return null;
}
// ponto da escadaria: p de 0 (embaixo/no chão) a 1 (no fim), na faixa do meio
function pontoRampa(f, tipo, p) { const th = (tipo === 'sobe' ? RAMPA.sobe : RAMPA.desce) + p * RAMPA.volta, r = f.r - RAMPA.larg / 2 - 0.2; return { x: f.x + Math.sin(th) * r, z: f.z + Math.cos(th) * r, th }; }
const inTower = z => z > 300;
const CASA = { i: 'casa', casa: true, x: 520, z: TZ, y: 0, r: 8 };
const CASA_SALAS = Array.from({ length: 8 }, (_, k) => ({ i: 'casa' + (k + 1), casa: true, sala: k + 1, x: 520 - 30 * (k + 1), z: TZ, y: 0, r: 8 }));   // cômodos da casa (comodos.js), a oeste da sala            // interior da casa do Sítio (fora do mapa, como a Torre)
const CASA_SEG = { i: 'casa9', casa: true, sala: 9, x: 460, z: TZ + 30, y: 0, r: 8, meia: 4.5, portas: [] };   // o cômodo que só o Vigia conta (biblioteca.js)
/* a casa por dentro é quadrada e cada porta tem um corredor; portas: [[lado, posição]], lado 0 norte (-z), 1 oeste (-x), 2 sul (+z), 3 leste (+x).
   26/12: antes a área de andar (e a da câmera) era um círculo, e os cantos tinham um "vidro" a 2 metros da parede */
CASA.portas = []; for (const f of CASA_SALAS) f.portas = [];
function casaFora(f, x, z, r) {
  const dx = x - f.x, dz = z - f.z, M = f.meia || 7.1, L = M - r; if (Math.abs(dx) <= L && Math.abs(dz) <= L) return false;
  for (const [k, c] of f.portas) { const ao = k === 0 ? -dz : k === 1 ? -dx : k === 2 ? dz : dx, de = (k % 2 ? dz : dx) - c; if (ao > 0 && ao < M + 3.5 - r && Math.abs(de) < 1.16 - r * 0.9) return false; }
  return true;
}
const casaTeto = (f, x, z) => Math.max(Math.abs(x - f.x), Math.abs(z - f.z)) > (f.meia || 7.1) ? 4.2 : (f.alt || (typeof ALT_CASA !== 'undefined' ? ALT_CASA : 6.2)) - 0.5;   /* o corredor é mais baixo que a sala */
const MINA = { i: 'mina', mina: true, zona: 'minas', x: 720, z: TZ, y: 0, r: 24 };           // Mina da Forja (minas.js): caverna dos materiais de refino, fora do mapa
const CRIPTA = { i: 'cripta', mina: true, zona: 'cripta', x: 800, z: TZ, y: 0, r: 24 };       // Cripta das Cartas (cartas.js): fragmentos e Cartas Arcanas, fora do mapa
const MASMORRAS = {};
const ZONAS_EXTRA = [];   // 🌀 salas fora do mapa registradas por outros arquivos (fendas.js: as Fendas do Vazio)
// Templo do Eco Selado (templo.js): 6 salas retangulares em fila, fora do mapa (uma de cada vez é desenhada)
const FORTE = { i: 'forte', mina: true, zona: 'forte', x: 1400, z: TZ, y: 0, r: 26 };          // 🏰 Fortaleza das Bandeiras (guerra.js)
const ARENA = { i: 'arena', mina: true, zona: 'arena', x: 1300, z: TZ, y: 0, r: 22 };
const CASTELO = { i: 'castelo', mina: true, zona: 'castelo', x: 1600, z: TZ, y: 0, r: 68 };   // r = 28 × 2,4 (castelo maior, 27/11)   // 🏰 castelo da guilda (castelo.js): cada guilda só vê os seus          // ⚔️ Arena de Solmira (arena.js)
const TEMPLO = Array.from({ length: 6 }, (_, i) => ({ i: 'templo' + i, mina: true, templo: true, zona: 'eco', sala: i, x: 900 + i * 50, z: TZ, y: 0, r: 17 }));                                                                           // masmorras "escape" (minas.js) registradas pela zona
function floorAt(x, z) {
  const row = Math.round((z - TZ - 140) / 110), col = Math.round((x + 250) / 100), f = row >= 0 && col >= 0 && col < 10 ? (row >= 4 ? ABF[(row - 4) * 10 + col] : FLOORS[row * 10 + col]) : row >= 0 && row <= 5 && col >= 10 && col < 20 ? FLOORS[40 + row * 10 + col - 10] : null;
  if (f && Math.hypot(x - f.x, z - f.z) < f.r + 6) return f;
  if (Math.hypot(x - CASA.x, z - CASA.z) < CASA.r + 6) return CASA;
  if (Math.abs(z - TZ) < 20 && x < 500 && x > 250) for (const R of CASA_SALAS) if (Math.hypot(x - R.x, z - R.z) < R.r + 6) return R;
  if (Math.hypot(x - CASA_SEG.x, z - CASA_SEG.z) < CASA_SEG.r + 6) return CASA_SEG;
  if (Math.hypot(x - MINA.x, z - MINA.z) < MINA.r + 6) return MINA;
  if (Math.hypot(x - CRIPTA.x, z - CRIPTA.z) < CRIPTA.r + 6) return CRIPTA;
  for (const S of TEMPLO) if (Math.abs(x - S.x) < 20 && Math.abs(z - S.z) < 20) return S;
  if (Math.hypot(x - ARENA.x, z - ARENA.z) < ARENA.r + 6) return ARENA;
  if (Math.hypot(x - FORTE.x, z - FORTE.z) < FORTE.r + 6) return FORTE;
  if (Math.hypot(x - CASTELO.x, z - CASTELO.z) < CASTELO.r + 6) return CASTELO;
  for (const F of ZONAS_EXTRA) if (Math.hypot(x - F.x, z - F.z) < F.r + 6) return F;
  if (z > 1500 && typeof Catacumba !== 'undefined') return Catacumba.andarEm(x, z);   // 💀 Catacumbas do Ossário (catacumbas.js)
  return null;
}
// altura nas escadarias laterais (rampa suave sob os degraus)
function stairRise(f, x, z) { const r = rampa(f, x, z); return !r ? 0 : r.tipo === 'sobe' ? r.p * STAIR_H : -r.p * STAIR_H; }
const riverX = z => 20 + Math.sin(z * 0.08) * 4;
const FARM = { x: -176, z: 0 };   // Sítio de Solmira (vida.js)
const WHEAT = [[-42, -42, 20, 14], [-22, 22, 18, 12], [30, -38, 13, 10], [-48, 30, 12, 10]];
function dRoad(x, z) {
  let d = Math.abs(z);
  if (x < -162 || x > 200) d = 99;
  const bd = Math.abs(x - 115) + (z < 0 ? -z : z > 40 ? z - 40 : 0);
  return Math.min(d, bd);
}
function zoneOf(x, z) {
  if (inTower(z)) { const f = floorAt(x, z); return f && f.casa ? 'casa' : f && f.zona ? f.zona : f && f.fundo ? 'abfundo' : f && f.ab ? 'abismo' : f && f.i === TOP ? 'topo' : 'torre'; }
  if (emTerra(z)) return typeof Terras !== 'undefined' ? Terras.zona(x, z) : 'campos';
  if (z < -300 && x >= 1400) return MEM_ZONA ? MEM_ZONA(x, z) : 'rio';
  if (z < -300 && x > 1000) return CID_ZONA ? CID_ZONA(x, z) : 'cidade';
  if (z < -300 && x > 650) return VALE_ZONA ? VALE_ZONA(x, z) : 'vale';
  if (z < -300 && x > 250) return typeof Floresta !== 'undefined' ? Floresta.zona(x, z) : 'floresta';
  if (z < -300 && x < -250) return PRAIA_ZONA ? PRAIA_ZONA(x, z) : 'praia';
  if (z < -300) { const dc = Math.hypot(x - VCITY.x, z - VCITY.z); return Math.hypot(x - VCAMP.x, z - VCAMP.z) < 18 ? 'acampamento' : dc < 40 ? 'valdora' : 'estrada'; }
  if (x > 158) return 'cidadela';
  if (Math.hypot(x - LAIR.x, z - LAIR.z) < 24) return 'lair';
  if (Math.hypot(x - FARM.x, z - FARM.z) < 22) return 'sitio';
  if (x < -62) return 'solmira';
  if (Math.hypot(x - OAS.x, z - OAS.z) < 34) return 'kharum';
  if (x >= 48) return 'areias';
  return 'campos';
}
/* 23/12: dunas das Areias Rubras: cristas compridas, subida mansa do lado do vento e queda do outro. O vento sopra para (.86, .5) */
function duna(x, z) {
  const u = (x * 0.86 + z * 0.5 + Math.sin(z * 0.045) * 5.5 + Math.sin(x * 0.03 + z * 0.021) * 4) / 34, p = u - Math.floor(u), c = p < 0.7 ? 0.5 - 0.5 * Math.cos(p / 0.7 * Math.PI) : 0.5 + 0.5 * Math.cos((p - 0.7) / 0.3 * Math.PI);
  return c * (3.1 + 2.3 * Math.sin(x * 0.041 - z * 0.067 + 1.3)) * (0.62 + 0.38 * Math.sin(z * 0.052 + x * 0.018)) - 0.5;
}
function height(x, z) {
  if (emTerra(z)) return typeof Terras !== 'undefined' ? Terras.h(x, z) : 0;
  if (z < -300 && x >= 1400) return MEM_H ? MEM_H(x, z) : 0;
  if (z < -300 && x > 1000) return CID_H ? CID_H(x, z) : 0;
  if (z < -300 && x > 650) return VALE_H ? VALE_H(x, z) : 0;
  if (z < -300 && x > 250) return typeof Floresta !== 'undefined' ? Floresta.h(x, z) : 0;
  if (z < -300 && x < -250) return PRAIA_H ? PRAIA_H(x, z) : 0;
  if (z < -300) return typeof Valdora !== 'undefined' ? Valdora.h(x, z) : 0;
  let h = Math.sin(x * 0.05) * Math.cos(z * 0.06) * 1.6 + Math.sin(x * 0.13 + z * 0.09) * 0.6;
  const des = smooth(42, 58, x);
  if (des > 0) h = h * (1 - des * 0.7) + des * (1 - smooth(144, 160, x)) * duna(x, z);
  let f = smooth(3, 10, dRoad(x, z));
  f *= smooth(2, 14, foraCapital(x, z));   // chão plano dentro da muralha da capital
  f *= smooth(20, 30, Math.hypot(x - FARM.x, z - FARM.z));
  f *= smooth(26, 36, Math.hypot(x - OAS.x, z - OAS.z));
  f *= smooth(14, 22, Math.hypot(x - RUIN.x, z - RUIN.z));
  f *= smooth(19, 27, Math.hypot(x - LAIR.x, z - LAIR.z));
  f *= smooth(26, 40, Math.hypot(x - CIT.x, z - CIT.z));
  /* praça plana nos portais da beira norte (Praia em -36,-80 e Passagem do Norte em 84,-84): antes ficavam enterrados na rampa da borda do mundo (Rone 05/12) */
  const dPort = Math.min(Math.hypot(x + 36, z + 80), Math.hypot(x - 84, z + 84)), praca = smooth(8, 15, dPort);
  f *= praca;
  const naFenda = x > 140 && x < 176, dFe = naFenda ? Cisma3D.fendaD(x, z) : 99; if (naFenda) f *= smooth(2.5, 9, dFe);   /* 24/12: chão plano na beira da fenda da Cidadela */
  h *= f;
  const rd = Math.abs(x - riverX(z));
  if (rd < 10) { h = lerp(Math.max(h, 0.3), h, smooth(6, 10, rd)); h -= 2.4 * (1 - smooth(2.6, 4.6, rd)); }
  const od = Math.hypot(x - OAS.x, z - OAS.z);
  if (od < 12) h -= 2.2 * (1 - smooth(6, 9, od));
  if (Math.abs(x) > WX - 6 || Math.abs(z) > WZ - 6) h += (Math.max(Math.abs(x) - WX + 6, Math.abs(z) - WZ + 6, 0)) * 1.2 * smooth(10, 18, dPort);
  if (naFenda && Cisma3D.naPonte(x, z)) return 0.12 * (1 - smooth(4.4, 5.6, Math.abs(x - Cisma3D.fendaX(0)))) * (Math.abs(z) < 4 ? 1 : 0.4);
  if (dFe < 0) return -9;
  if (Cisma3D.naCratera(x, z, 4)) h += Cisma3D.crateraY(x, z);   /* a Cratera do Cisma: a espiral que desce até o Abismo */
  return h;
}
const BRIDGES = [-58, 0, 56];   // pontes sobre o rio (z)
const onBridge = (x, z) => Math.abs(x - riverX(z)) < 6 && BRIDGES.some(bz => Math.abs(z - bz) < 2.6);
const groundY = (x, z) => inTower(z) ? towerY(x, z) : onBridge(x, z) ? Math.max(0.35, height(x, z)) : height(x, z);
// altura para os PÉS de quem está de pé: o ponto mais alto embaixo do corpo (no desnível o personagem afundava no morro)
const pisoY = (x, z) => { const c = groundY(x, z); if (inTower(z)) return c; let m = c; for (const [dx, dz] of [[0.35, 0], [-0.35, 0], [0, 0.35], [0, -0.35]]) m = Math.max(m, groundY(x + dx, z + dz)); return Math.min(m, c + 0.6); };
const nearWater = (x, z) => Math.abs(x - riverX(z)) < 5 || Math.hypot(x - OAS.x, z - OAS.z) < 9.5;
function towerY(x, z) { const f = floorAt(x, z) || FLOORS[0]; return f.y + stairRise(f, x, z) + (f.ext ? f.ext(x, z) : 0); }   /* ext: degraus de algum andar (ex.: portais da Central no Limiar) */
const isWater = (x, z) => z > -300 && !inTower(z) && !onBridge(x, z) && nearWater(x, z) && height(x, z) < -0.45;

function groundColor(x, z, y, c) {
  const n = Math.sin(x * 0.9) * Math.cos(z * 0.7) * 0.03 + Math.sin(x * 0.31 + z * 0.17) * 0.03;
  const des = smooth(44, 56, x) * smooth(22, 30, Math.hypot(x - OAS.x, z - OAS.z));
  const patch = Math.sin(x * 0.045 + Math.cos(z * 0.06) * 2) * Math.cos(z * 0.05 - x * 0.02);
  c.setHSL(0.24 + n + patch * 0.025, 0.3 + patch * 0.05, 0.25 + n * 1.5 + patch * 0.03);
  if (des > 0) { const s = new THREE.Color().setHSL(0.065 + n * 0.3, 0.52, 0.5 + n * 1.5 + duna(x, z) * 0.018); c.lerp(s, des); }
  for (const [wx, wz, ww, wd] of WHEAT) if (x > wx && x < wx + ww && z > wz && z < wz + wd) c.setHSL(0.11, 0.42, 0.38 + n);
  const rd = dRoad(x, z);
  if (rd < 3.4) c.setHSL(0.075, 0.22, 0.32 + n);
  const vd = Math.hypot(x - VIL.x, z - VIL.z);
  if (vd < 17) { const k = (Math.floor(x * 1.2) + Math.floor(z * 1.2)) & 1; c.setHSL(0.08, 0.05, 0.34 + k * 0.03 + n); }
  const od = Math.hypot(x - OAS.x, z - OAS.z);
  if (od < 17 && od > 7) c.setHSL(0.11, 0.45, 0.72 + n);
  if (od >= 7 && od < 10.5) c.setHSL(0.28, 0.5, 0.4 + n);
  if (y < -0.3 && !onBridge(x, z) && nearWater(x, z)) c.setHSL(0.1, 0.35, 0.42);
  const rq = smooth(150, 164, x);
  if (rq > 0) {
    const dk = new THREE.Color().setHSL(0.76, 0.18, 0.17 + n * 1.5);
    const vein = Math.abs(Math.sin(x * 0.55 + Math.sin(z * 0.3) * 2.2) + Math.cos(z * 0.5 + Math.sin(x * 0.2)));
    if (vein < 0.09) dk.setHSL(0.78, 0.8, 0.45);
    if (Math.hypot(x - CIT.x, z - CIT.z) < 22 && dRoad(x, z) > 3.4) dk.setHSL(0.75, 0.06, 0.3 + ((Math.floor(x * 0.8) + Math.floor(z * 0.8)) & 1) * 0.04);
    c.lerp(dk, rq);
  }
  const lair = Math.hypot(x - LAIR.x, z - LAIR.z);
  if (lair < 20) {
    c.setHSL(0.76, 0.22, 0.16 + n + smooth(14, 20, lair) * 0.1);
    const crack = Math.abs(Math.sin(x * 0.9 + Math.sin(z * 0.4) * 2) + Math.cos(z * 0.8 + Math.sin(x * 0.3)));
    if (crack < 0.12 && lair < 17) c.setHSL(0.02, 0.9, 0.45);
  }
  const ruin = Math.hypot(x - RUIN.x, z - RUIN.z);
  if (ruin < 13) c.setHSL(0.06, 0.4, 0.55 + n);
  return c;
}

// [xa, xb, za, zb] dos trechos de rua de pedra de Solmira (portões, avenidas, praças do castelo e da catedral)
const RUAS_PEDRA = [[VIL.x + 14, VIL.x + 54, VIL.z - 3.2, VIL.z + 3.2], [VIL.x - 54, VIL.x - 14, VIL.z - 3.2, VIL.z + 3.2],
  [VIL.x - 4, VIL.x + 4, 14, 62], [VIL.x - 4, VIL.x + 4, -62, -14], [VIL.x - 15, VIL.x + 15, -64, -57], [VIL.x - 13, VIL.x + 13, 56, 62], [-139, -117, 63, 82],
  /* 24/12: ruelas dos bairros, na frente das casas (eram gramados vazios) */
  ...[-129, -118.1, -91.9, -81.1].flatMap(x => [[x - 1.35, x + 1.35, -83, -43], [x - 1.35, x + 1.35, 43, x < VIL.x ? 63 : 66]]), ...[-52.6, 52.6].flatMap(z => [[-131, VIL.x - 4, z - 1.2, z + 1.2], [VIL.x + 4, -79, z - 1.2, z + 1.2]])];
/* 25/12: o chão de cada mapa em pedaços (os mesmos vértices, cada pedaço com os seus triângulos): o que está atrás da câmera ou além da névoa
   não é desenhado. Eram 43 mil triângulos por quadro, sempre */
function fatias(m, nx, nz) {
  m.receiveShadow = true; if (!m.geometry.index) return m; const g0 = m.geometry, ix = g0.index.array, p = g0.attributes.position, L = Array.from({ length: nx * nz }, () => []), G = new THREE.Group(); if (!g0.boundingBox) g0.computeBoundingBox(); const b = g0.boundingBox, lx = b.max.x - b.min.x || 1, lz = b.max.z - b.min.z || 1;
  for (let k = 0; k < ix.length; k += 3) { const x = (p.getX(ix[k]) + p.getX(ix[k + 1]) + p.getX(ix[k + 2])) / 3, z = (p.getZ(ix[k]) + p.getZ(ix[k + 1]) + p.getZ(ix[k + 2])) / 3; L[Math.min(nz - 1, Math.floor((z - b.min.z) / lz * nz)) * nx + Math.min(nx - 1, Math.floor((x - b.min.x) / lx * nx))].push(ix[k], ix[k + 1], ix[k + 2]); }
  const v = new THREE.Vector3(); for (const l of L) { if (!l.length) continue; const g = new THREE.BufferGeometry(); for (const k in g0.attributes) g.setAttribute(k, g0.attributes[k]); g.setIndex(l); g.boundingBox = new THREE.Box3(); for (const i of l) g.boundingBox.expandByPoint(v.fromBufferAttribute(p, i)); g.boundingSphere = g.boundingBox.getBoundingSphere(new THREE.Sphere()); const q = new THREE.Mesh(g, m.material); q.receiveShadow = true; G.add(q); }
  G.position.copy(m.position); G.rotation.copy(m.rotation); return G;
}
// terreno: grama/musgo de base, com terra (estrada), areia, calçamento e rocha misturados por região
function groundMix(x, z, y) {
  const n = Math.sin(x * 0.9) * Math.cos(z * 0.7) * 0.05 + Math.sin(x * 0.31 + z * 0.17) * 0.05;
  const ouro = smooth(0.1, 0.9, Math.sin(x * 0.045 + Math.cos(z * 0.06) * 2) * Math.cos(z * 0.05 - x * 0.02) + 0.35), t = [lerp(0.72, 1.02, ouro) + n, lerp(0.86, 0.90, ouro) + n, lerp(0.52, 0.46, ouro) + n], w = [0, 0, 0, 0];   /* 24/12: campo verde vivo com manchas douradas */   // tinta; pesos: estrada, areia, calçada, rocha
  const od = Math.hypot(x - OAS.x, z - OAS.z), borda = Math.sin(z * 0.19 + Math.sin(x * 0.3) * 1.3) * 3.4 + Math.sin(z * 0.07) * 4;   /* a areia entra na mata em línguas, sem linha reta */
  const des = smooth(42, 53, x + borda) * smooth(9.6, 12.2, od + Math.sin(x * 0.8) * Math.cos(z * 0.7) * 1.1);   /* em Kharum só a beira da água tem verde */
  w[1] = des; if (des > 0) { t[0] = lerp(t[0], 1.02 + n * 0.6, des); t[1] = lerp(t[1], 1 + n * 0.6, des); t[2] = lerp(t[2], 0.98 + n * 0.6, des); }
  for (const [wx, wz, ww, wd] of WHEAT) if (x > wx && x < wx + ww && z > wz && z < wz + wd) { w[0] = 0.7; t[0] = 1.1; t[1] = 0.95; t[2] = 0.6; }
  const rd = dRoad(x, z); w[0] = Math.max(w[0], 1 - smooth(2.2, 3.8, rd));
  if (y < -0.3 && !onBridge(x, z) && nearWater(x, z)) w[0] = 1;
  if (des > 0.02) w[1] = des * (1 - 0.5 * (1 - smooth(1.3, 3.6, rd + n * 12)));   /* a estrada continua no deserto: trilha de areia batida */
  const vd = Math.hypot(x - VIL.x, z - VIL.z); w[2] = 1 - smooth(14, 17.5, vd);
  if (od < 24) { const k = smooth(12.6, 13.8, od + n * 6) * (1 - smooth(19, 21.5, od + n * 9)); if (k > 0) { w[2] = Math.max(w[2], k); t[0] = lerp(t[0], 1.36, k); t[1] = lerp(t[1], 1.02, k); t[2] = lerp(t[2], 0.72, k); } }   /* praça de arenito em volta do oásis */
  // ruas de pedra de Solmira pintadas no próprio chão, com a beira se misturando na grama como a praça
  // (pedido do Rone 04/12: antes eram placas soltas com meio-fio em pedaços, "essa separação")
  for (const [xa, xb, za, zb] of RUAS_PEDRA) {
    const dx = Math.max(xa - x, 0, x - xb), dz = Math.max(za - z, 0, z - zb);
    if (dx < 3 && dz < 3) w[2] = Math.max(w[2], 1 - smooth(-0.4, 1.8, Math.hypot(dx, dz) + n * 9));
  }
  const rq = smooth(150, 164, x);
  if (rq > 0) {
    w[3] = Math.max(w[3], rq); t[0] = lerp(t[0], 0.86, rq); t[1] = lerp(t[1], 0.78, rq); t[2] = lerp(t[2], 0.98, rq);
    w[0] *= 1 - rq; w[1] *= 1 - rq; w[2] *= 1 - rq;   /* 24/12: a rocha do Cisma e o calçamento da cidade são desenhados no próprio material (buildTerrain) */
  }
  const lair = Math.hypot(x - LAIR.x, z - LAIR.z);
  if (lair < 34) {   /* a terra em volta da cratera morreu: a mancha entra na grama em línguas */
    const an = Math.atan2(x - LAIR.x, z - LAIR.z), k = 1 - smooth(20.5, 27.5, lair + Math.sin(an * 5 + 1) * 2.2 + Math.sin(an * 11) * 1.3 + n * 14); w[3] = Math.max(w[3], k); w[0] *= 1 - k; t[0] = lerp(t[0], 0.9, k); t[1] = lerp(t[1], 0.84, k); t[2] = lerp(t[2], 1, k);
  }
  return { t, w };
}
(function buildTerrain() {
  const geo = new THREE.PlaneGeometry(WX * 2, WZ * 2, TOUCH ? 230 : 352, TOUCH ? 94 : 144);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position, col = new Float32Array(pos.count * 3), wts = new Float32Array(pos.count * 4);
  /* 24/12: a fenda da Cidadela. Em cada fileira, dois pontos vão exatamente para as beiradas e os do meio afundam; as paredes e o fundo são de cisma.js */
  const NX = geo.parameters.widthSegments + 1, DX = WX * 2 / (NX - 1), fundo = new Set();
  for (let r = 0; r < pos.count / NX; r++) { const z = pos.getZ(r * NX), xf = Cisma3D.fendaX(z), w = Cisma3D.fendaW(z); let a = Math.round((xf - w + WX) / DX), b = Math.round((xf + w + WX) / DX); if (b - a < 2) { a = Math.floor((xf + WX) / DX); b = a + 2; } for (let i = a; i <= b; i++) { pos.setX(r * NX + i, xf - w + 2 * w * (i - a) / (b - a)); if (i > a && i < b) fundo.add(r * NX + i); } }
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i); let y = fundo.has(i) ? -40 : Cisma3D.fendaD(x, z) < 0.02 && Math.abs(x) > 140 ? 0 : height(x, z);
    if (Cisma3D.naCratera(x, z, -0.2)) y = -11; else if (Cisma3D.naCratera(x, z, 3.2)) y = -0.05;   /* aqui aparece a malha própria da cratera */
    pos.setY(i, y);
    const g = groundMix(x, z, y); col.set(g.t, i * 3); wts.set(g.w, i * 4);
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  geo.setAttribute('aW', new THREE.BufferAttribute(wts, 4));
  geo.computeVertexNormals();
  const tm = new THREE.MeshLambertMaterial({ vertexColors: true });
  const U = { tGrama: photo('grama.jpg'), tMusgo: photo('musgo.jpg'), tTerra: photo('terra.jpg'), tAreia: photo('areia.jpg'), tCalcada: photo('calcada.jpg'), tRocha: photo('rocha_clara.jpg'), detailMap: DETAIL, tFenda: Cisma3D.texFenda() };
  tm.onBeforeCompile = sh => {
    for (const k in U) sh.uniforms[k] = { value: U[k] }; sh.uniforms.uT = Cisma3D.TEMPO;
    sh.vertexShader = 'attribute vec4 aW; varying vec4 vW; varying vec2 vWXZ;\n' + sh.vertexShader.replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\n vWXZ = (modelMatrix * vec4(transformed, 1.0)).xz; vW = aW;');
    sh.fragmentShader = 'uniform sampler2D tGrama, tMusgo, tTerra, tAreia, tCalcada, tRocha, detailMap, tFenda; uniform float uT; varying vec4 vW; varying vec2 vWXZ;\n' + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      vec2 uv = vWXZ * 0.22;
      float nb = texture2D(detailMap, vWXZ * 0.018).r;
      vec3 c = mix(texture2D(tGrama, uv).rgb, texture2D(tMusgo, uv * 0.7).rgb, smoothstep(0.42, 0.62, nb));
      c = mix(c, texture2D(tTerra, uv * 0.9).rgb, clamp(vW.x, 0.0, 1.0));
      if (vW.y > 0.003) {   /* areia rubra: duas cores em manchas, grão fino e marolas do vento (somem de longe para não chiar) */
        float a1 = texture2D(detailMap, vWXZ * 0.0125).r, a2 = texture2D(detailMap, vWXZ * 0.105).r, a3 = texture2D(detailMap, vWXZ * 0.47).r, longe = length(vViewPosition);
        float onda = sin(dot(vWXZ, vec2(0.86, 0.5)) * 13.0 + a1 * 30.0 + a2 * 7.0), marca = smoothstep(0.35, 0.65, a1 * 0.55 + a2 * 0.45);
        float rubra = step(20.0, vWXZ.x) * step(-300.0, vWXZ.y);   /* só nas Areias Rubras; na praia a areia é clara */
        vec3 areia = mix(mix(vec3(0.60, 0.44, 0.25), vec3(0.72, 0.57, 0.36), marca), mix(vec3(0.35, 0.118, 0.040), vec3(0.52, 0.215, 0.083), marca), rubra) * (0.84 + 0.32 * a3);
        areia *= 1.0 + onda * 0.11 * (1.0 - smoothstep(9.0, 36.0, longe)) * (0.45 + a2);
        c = mix(c, areia, clamp(vW.y, 0.0, 1.0));
      }
      c = mix(c, texture2D(tCalcada, vWXZ * 0.16).rgb * vec3(0.98, 0.92, 0.84), clamp(vW.z, 0.0, 1.0));   /* mesma cor das ruas de pedra (pedido do Rone: um piso diferente do outro) */
      vec3 rk = texture2D(tRocha, uv * 0.5).rgb * 0.85, emC = vec3(0.0);
      if (vW.w > 0.003 && vWXZ.y > -300.0) {   /* 24/12: a terra do Cisma (Cidadela e volta da Cratera): basalto roxo, rachaduras acesas e o calçamento da cidade */
        float dCr = distance(vWXZ, vec2(-20.0, -64.0)), g1 = dot(texture2D(tRocha, vWXZ * 0.21).rgb, vec3(0.34)), g2 = dot(texture2D(tRocha, vWXZ.yx * 0.063).rgb, vec3(0.34)), g3 = texture2D(detailMap, vWXZ * 0.047).r, longe = length(vViewPosition), mk = 0.0, pt = 0.0;
        rk = mix(vec3(0.050, 0.040, 0.078), vec3(0.225, 0.190, 0.298), smoothstep(0.10, 0.60, g1 * 0.65 + g2 * 0.35)) * (0.72 + 0.56 * g3);
        if (vWXZ.x > 140.0) {
          vec2 q = vWXZ - vec2(188.0, 4.0); float r = length(q), j = 9.0, h = 0.0, on = (texture2D(detailMap, vWXZ * 0.11).r - 0.5) * 2.4;
          if (r < 15.0) { float a0 = r / 1.2, ia = floor(a0), n = floor(5.0 + ia * 5.2), aa = (atan(q.x, q.y) / 6.28318 + 0.5) * n + ia * 0.37; j = min(min(fract(a0), 1.0 - fract(a0)) * 1.2, min(fract(aa), 1.0 - fract(aa)) * 6.28318 * r / n); h = fract(sin(dot(vec2(ia, floor(aa)), vec2(12.9898, 78.233))) * 43758.5); mk = 1.0 - smoothstep(13.0, 14.6, r + on); }
          else { vec2 al = vWXZ.x < 178.0 ? vec2(vWXZ.x, vWXZ.y) : vec2(dot(q, vec2(0.339, -0.941)), dot(q, vec2(0.941, 0.339))); float dentro = vWXZ.x < 178.0 ? step(163.0, vWXZ.x) : step(0.0, al.x) * step(al.x, 23.0); vec2 g = vec2(al.x / 1.5 + 0.5 * mod(floor(al.y / 0.95), 2.0), al.y / 0.95), f = fract(g); j = min(min(f.x, 1.0 - f.x) * 1.5, min(f.y, 1.0 - f.y) * 0.95); h = fract(sin(dot(floor(g), vec2(12.9898, 78.233))) * 43758.5); mk = dentro * (1.0 - smoothstep(2.5, 3.3, abs(al.y) + on * 0.4)); }
          if (mk > 0.0) { vec3 s = mix(vec3(0.100, 0.088, 0.135), vec3(0.300, 0.265, 0.370), clamp(h * 0.62 + g1 * 0.55, 0.0, 1.0)) * (0.62 + 0.75 * g3); float li = (1.0 - smoothstep(0.025, 0.090, j)) * (1.0 - 0.85 * smoothstep(14.0, 38.0, longe)); s = mix(s, vec3(0.022, 0.016, 0.036), li); rk = mix(rk, s, mk); emC += vec3(0.40, 0.13, 0.95) * li * mk * (1.0 - smoothstep(3.0, 9.0, r)) * (0.6 + 0.4 * sin(uT * 1.1 - r * 1.4)); }
          float xf = 157.6 + 1.7 * sin(vWXZ.y * 0.075) + 0.8 * sin(vWXZ.y * 0.21 + 1.3), wf = 1.9 + 0.7 * sin(vWXZ.y * 0.13 + 0.7) + 0.35 * sin(vWXZ.y * 0.41); pt = exp(-max(0.0, abs(vWXZ.x - xf) - wf) * 0.20) * (1.0 - mk) + 0.20 * (1.0 - mk);
        } else pt = 0.75 * (1.0 - smoothstep(18.0, 29.0, dCr));
        vec2 fd = texture2D(tFenda, vWXZ * 0.052).rg; rk *= 1.0 - 0.62 * fd.r * (1.0 - mk);
        emC += (vec3(0.26, 0.06, 0.80) * fd.g * 0.45 + vec3(0.72, 0.48, 1.0) * fd.r) * pt * (0.7 + 0.3 * sin(uT * 1.4 + g3 * 9.0)); emC *= clamp(vW.w, 0.0, 1.0);
      }
      c = mix(c, rk, clamp(vW.w, 0.0, 1.0));
      if (vWXZ.y < -1250.0) {   /* as terras de longe: a foto só dá o desenho (sem cor própria); a cor do chão é a da ficha do lugar */
        vec3 k3 = vec3(0.30, 0.55, 0.15); float m0 = mix(0.20, 0.064, clamp(vW.x, 0.0, 1.0)); m0 = mix(m0, 0.50, clamp(vW.y, 0.0, 1.0)); m0 = mix(m0, 0.173, clamp(vW.z, 0.0, 1.0)); m0 = mix(m0, 0.148, clamp(vW.w, 0.0, 1.0)); c = vec3(clamp(dot(c, k3) / m0, 0.25, 2.1));
      }
      float dA = texture2D(detailMap, vWXZ * 0.031).r;
      diffuseColor.rgb *= c * mix(0.8 + 0.4 * dA, 1.0, clamp(vW.z, 0.0, 1.0));`).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += emC;');
  };
  const t = fatias(new THREE.Mesh(geo, tm), 8, 2); scene.add(t); window.TERRAIN_MAT = tm;
})();

// água
// ---------------------------------------------------------------- cordilheiras no horizonte (silhuetas na névoa)
const mountains = (() => {
  const P = [], C = [], I = [];
  /* 24/12: três serras em camadas. O pé de cada uma tem a cor da névoa (some no horizonte), o alto é azulado e as pontas mais altas têm neve.
     A cor de cada ponto multiplica a do horizonte (dayCycle), por isso vale para o dia, a tarde e a noite */
  const ring = (cx, cz, rx, rz, n, hBase, hVar, seed, tom, neve) => {
    const b = P.length / 3, F = [[-20, 1, 0], [0.16, 0.92, 0], [0.62, 0.35, 0], [0.86, 0, 0], [1, 0, 1]];
    for (let i = 0; i <= n; i++) {
      const a = i / n * TAU, dente = Math.abs(Math.sin(a * 17 + seed)) * 0.42 + Math.abs(Math.sin(a * 41 + seed * 3)) * 0.16 + Math.abs(Math.sin(a * 83 + seed)) * 0.07, h = hBase + hVar * (0.5 + 0.5 * Math.sin(a * 7 + seed) * Math.cos(a * 3.3 + seed * 2)) + hVar * dente;
      F.forEach(([f, nevoa, topo], k) => { const vai = k > 1 && k < 4 ? Math.sin(a * 60 + k * 2 + seed) * 0.05 : 0, y = k ? h * (f + vai) : f, r = 1 - (k > 1 ? 0.012 * k : 0), lado = 0.94 + 0.09 * Math.sin(a * 34 + k + seed), w = neve && topo && h > hBase + hVar * 0.72 ? 1 : 0; P.push(cx + Math.cos(a) * rx * r, y, cz + Math.sin(a) * rz * r); const T = [tom[0], tom[1], tom[2]].map(c => (c + (1.0 - c) * nevoa) * (nevoa > 0.9 ? 1 : lado)); C.push(...T.map(c => c + (1.16 - c) * w)); });
      if (i < n) for (let k = 0; k < 4; k++) { const p = b + i * 5 + k, q = p + 5; I.push(p, q, p + 1, p + 1, q, q + 1); }
    }
  };
  ring(0, 0, WX + 132, WZ + 172, 220, 40, 50, 4.1, [0.74, 0.84, 0.99], true);
  ring(0, 0, WX + 100, WZ + 140, 200, 24, 30, 2.2, [0.62, 0.75, 0.88], false);
  ring(0, 0, WX + 70, WZ + 110, 180, 9, 20, 1.3, [0.50, 0.63, 0.66], false);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I);
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, fog: false, side: THREE.DoubleSide, color: 0x7a8490 }));
  m.renderOrder = -0.5; scene.add(m); return m;
})();
// vagalumes à noite perto do jogador
const fireflies = (() => {
  const N = 60, pos = new Float32Array(N * 3), seeds = [];
  for (let i = 0; i < N; i++) seeds.push([Math.random() * 30 - 15, Math.random() * 30 - 15, Math.random() * TAU, 0.6 + Math.random() * 1.4]);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const dot = (() => { const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d'); const gr = x.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(230,255,160,.8)'); gr.addColorStop(1, 'rgba(200,255,120,0)'); x.fillStyle = gr; x.fillRect(0, 0, 32, 32); return new THREE.CanvasTexture(c); })();
  const pts = new THREE.Points(g, new THREE.PointsMaterial({ map: dot, color: 0xc8ff70, size: 0.32, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
  pts.frustumCulled = false; scene.add(pts); return { pts, seeds, pos };
})();
function updateFireflies(dt, k) {
  const zoneOk = P.x < 44 && !inTower(P.z);
  fireflies.pts.material.opacity = zoneOk ? k * (0.6 + 0.4 * Math.sin(time * 3)) : 0;
  if (!zoneOk || k <= 0.02) return;
  fireflies.seeds.forEach(([ox, oz, ph, sp], i) => {
    const x = P.x + ox + Math.sin(time * 0.4 * sp + ph) * 2, z = P.z + oz + Math.cos(time * 0.33 * sp + ph) * 2;
    const fp = fireflies.pos; fp[i * 3] = x; fp[i * 3 + 1] = groundY(x, z) + 0.6 + Math.sin(time * sp + ph) * 0.5; fp[i * 3 + 2] = z;
  });
  fireflies.pts.geometry.attributes.position.needsUpdate = true;
}
// água: mapa de normais de ondas (gerado) que desliza, com brilho do sol
const WAVES = (() => {
  const N = 256, h = new Float32Array(N * N);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let v = 0, a = 1, f = 1 / 32; for (let o = 0; o < 4; o++) { v += a * vnoise(x, y, f, N * f); a *= 0.5; f *= 2; } h[y * N + x] = v; }
  const c = noiseCanvas(N, (x, y) => { const at = (i, j) => h[((j + N) % N) * N + (i + N) % N]; const dx = (at(x + 1, y) - at(x - 1, y)) * 3, dy = (at(x, y + 1) - at(x, y - 1)) * 3, l = Math.hypot(dx, dy, 1);
    return [Math.round((-dx / l * 0.5 + 0.5) * 255), Math.round((-dy / l * 0.5 + 0.5) * 255), Math.round((1 / l * 0.5 + 0.5) * 255)]; });
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(6, 6); return t;
})();
const waterMat = new THREE.MeshPhongMaterial({ color: 0x34565f, specular: 0x5a6a70, shininess: 40, transparent: true, opacity: 0.88, normalMap: WAVES, normalScale: new THREE.Vector2(0.35, 0.35) });
{
  /* o rio é de campos.js (24/12) */
  const pg = new THREE.CircleGeometry(9.5, 32); pg.rotateX(-Math.PI / 2);
  const pond = new THREE.Mesh(pg, waterMat); pond.position.set(OAS.x, -0.55, OAS.z); scene.add(pond);
}
// as pontes são de campos.js (24/12)

// ---------------------------------------------------------------- obstáculos (grade espacial)
const OB = new Map(), CELL = 8;
function addOb(x, z, r) {
  const o = { x, z, r };
  for (let i = Math.floor((x - r) / CELL); i <= Math.floor((x + r) / CELL); i++)
    for (let j = Math.floor((z - r) / CELL); j <= Math.floor((z + r) / CELL); j++) {
      const k = i + ',' + j; if (!OB.has(k)) OB.set(k, []); OB.get(k).push(o);
    }
  if (typeof Caminho !== 'undefined') Caminho.sujo(x, z, r);
}
/* tira o que o addOb pôs (tenda do Mercador Raro, que vem e vai) */
function tiraOb(x, z, r) { for (let i = Math.floor((x - r) / CELL); i <= Math.floor((x + r) / CELL); i++) for (let j = Math.floor((z - r) / CELL); j <= Math.floor((z + r) / CELL); j++) { const L = OB.get(i + ',' + j), k = L ? L.findIndex(o => o.x === x && o.z === z && o.r === r) : -1; if (k >= 0) L.splice(k, 1); } if (typeof Caminho !== 'undefined') Caminho.sujo(x, z, r); }
// o ponto livre mais perto de (x, z), em espiral até 6 m: quem sai de uma masmorra nunca nasce preso num NPC ou numa parede.
// (eram duas funções com este mesmo nome, e a segunda anulava a primeira: sem lugar livre, sair da Arena dava erro)
function pontoLivre(x, z) {
  if (!blocked(x, z)) return { x, z };
  for (let r = 0.5; r <= 6; r += 0.5) for (let k = 0; k < 16; k++) { const a = k / 16 * TAU, px = x + Math.sin(a) * r, pz = z + Math.cos(a) * r; if (!blocked(px, pz)) return { x: px, z: pz }; }
  return { x, z };
}
function blocked(x, z, r = 0.45) {
  if (inTower(z)) { const f = floorAt(x, z); if (f && f.templo && typeof Templo !== 'undefined') return Templo.bloqueia(f, x, z, r); if (f && f.cata) return Catacumba.bloqueia(f, x, z, r); if (f && f.bloq && f.bloq(x - f.x, z - f.z, r)) return true;   /* bloq: o que fecha a passagem num lugar (a fortaleza do Abismo Carmesim) */ if (!f || (f.casa ? casaFora(f, x, z, r) : Math.hypot(x - f.x, z - f.z) > f.r - 0.5 - r) || (typeof Tower !== 'undefined' && Tower.selada(f, x, z))) return true; const l = OB.get(Math.floor(x / CELL) + ',' + Math.floor(z / CELL)); if (l) for (const o of l) if (Math.hypot(x - o.x, z - o.z) < o.r + r) return true; return false; }
  if (emTerra(z)) { if (typeof Terras === 'undefined' || Terras.out(x, z, r)) return true; }
  else if (z < -300 && x >= 1400) { if (!MEM_OUT || MEM_OUT(x, z, r)) return true; }
  else if (z < -300 && x > 1000) { if (!CID_OUT || CID_OUT(x, z, r)) return true; }
  else if (z < -300 && x > 650) { if (!VALE_OUT || VALE_OUT(x, z, r)) return true; }
  else if (z < -300 && x > 250) { if (typeof Floresta === 'undefined' || Floresta.out(x, z, r)) return true; }
  else if (z < -300 && x < -250) { if (!PRAIA_OUT || PRAIA_OUT(x, z, r)) return true; }
  else if (z < -300) { if (typeof Valdora === 'undefined' || Valdora.out(x, z, r)) return true; }
  else if (Math.abs(x) > WX - 4 || Math.abs(z) > WZ - 4 || Cisma3D.cai(x, z, r)) return true;
  if (isWater(x, z)) return true;
  const l = OB.get(Math.floor(x / CELL) + ',' + Math.floor(z / CELL));
  if (l) for (const o of l) if (Math.hypot(x - o.x, z - o.z) < o.r + r) return true;
  return false;
}
function freeSpot(x, z, minRoad = 5) {
  return Math.hypot(x - LAIR.x, z - LAIR.z) > 27 && !blocked(x, z, 1.2) && dRoad(x, z) > minRoad && Math.abs(x - riverX(z)) > 7;
}

// ---------------------------------------------------------------- vegetação (instanced)
function instanced(geo, mat, list, setup) {
  const im = new THREE.InstancedMesh(geo, mat, list.length);
  im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false;   // as cópias se espalham pelo mapa: a esfera da malha não serve para cortar
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3(), c = new THREE.Color();
  list.forEach((o, i) => { setup(o, p, q, s, c); m4.compose(p, q, s); im.setMatrixAt(i, m4); im.setColorAt(i, c); });
  scene.add(im); cortavel(im, list); return im;
}
/* 23/12: cópias espalhadas pelo mapa (pedra, capim, trigo, flor): eram desenhadas as do mapa INTEIRO a cada quadro. Agora só as
   que estão dentro da névoa; refaz a lista a cada 5 m andados, junto com as árvores (refreshTrees) */
const CORTA = [];
function cortavel(im, list) { const xz = new Float32Array(list.length * 2); list.forEach((o, i) => { xz[i * 2] = o.x; xz[i * 2 + 1] = o.z; }); CORTA.push({ im, xz, n: list.length, mt: im.instanceMatrix.array.slice(), cor: im.instanceColor ? im.instanceColor.array.slice() : null }); }
function cortaLonge() {
  const R = scene.fog.far + 9, R2 = R * R;
  for (const c of CORTA) { const M = c.im.instanceMatrix.array, C = c.cor && c.im.instanceColor.array; let k = 0;
    for (let i = 0; i < c.n; i++) { const dx = c.xz[i * 2] - P.x, dz = c.xz[i * 2 + 1] - P.z; if (dx * dx + dz * dz > R2) continue; M.set(c.mt.subarray(i * 16, i * 16 + 16), k * 16); if (C) C.set(c.cor.subarray(i * 3, i * 3 + 3), k * 3); k++; }
    if (!k && !c.im.count) continue; c.im.count = k; c.im.instanceMatrix.needsUpdate = true; if (C) c.im.instanceColor.needsUpdate = true; }
}
const trees = [], rocks = [], cacti = [], palms = [];
// anel de árvores da vila
for (let a = 0; a < TAU; a += 0.09) {
  const x = VIL.x + Math.cos(a) * rr(44, 50), z = VIL.z + Math.sin(a) * rr(44, 50);
  if (Math.abs(z) < 7 || x < -WX + 3 || naCapital(x, z, 4)) continue;   // dentro da capital não (a cidade cresceu)
  trees.push({ x, z, s: rr(1, 1.5) });
}
for (let i = 0; i < 3200 && trees.length < 470; i++) {
  const x = rr(-WX + 5, 46), z = rr(-WZ + 5, WZ - 5);
  if ((Math.hypot(x - VIL.x, z - VIL.z) < 52 && x < -55) || naCapital(x, z, 6)) continue;
  if (Math.hypot(x - FARM.x, z - FARM.z) < 24) continue;
  if (WHEAT.some(([wx, wz, ww, wd]) => x > wx - 2 && x < wx + ww + 2 && z > wz - 2 && z < wz + wd + 2)) continue;
  if (!freeSpot(x, z, 6) || (x > 24 && rr(0, 1) < smooth(24, 40, x) * 0.93)) continue;   /* a mata vai rareando antes do deserto */
  trees.push({ x, z, s: rr(0.8, 1.4) });
}
// nada de árvore na frente das passagens (a árvore nasce em lugar sorteado e às vezes travava o caminho da Praia)
const longeDasPassagens = o => Math.hypot(o.x - RGATE_P.x, o.z - RGATE_P.z) > 16 && Math.hypot(o.x - VGATE_R.x, o.z - VGATE_R.z) > 16;
for (let i = trees.length - 1; i >= 0; i--) if (!longeDasPassagens(trees[i])) trees.splice(i, 1);
trees.forEach(t => addOb(t.x, t.z, 0.7));
for (let i = 0; i < 1500 && cacti.length < 38; i++) {
  const x = rr(56, WX - 5), z = rr(-WZ + 5, WZ - 5);
  if (x > 150 || Math.hypot(x - OAS.x, z - OAS.z) < 36 || Math.hypot(x - RUIN.x, z - RUIN.z) < 18 || !freeSpot(x, z)) continue;
  cacti.push({ x, z, s: rr(0.8, 1.3), r: rr(0, TAU) });   // capim seco: dá para atravessar
}
for (let i = 0; i < 1500 && rocks.length < 62; i++) {
  const x = rr(-60, WX - 5), z = rr(-WZ + 5, WZ - 5);
  if (x > 50 && x < 156 || Math.hypot(x - CIT.x, z - CIT.z) < 30 || !freeSpot(x, z)) continue;   /* no deserto as pedras são as de deserto.js */
  if (!longeDasPassagens({ x, z })) continue;
  const s = rr(0.5, x > 50 ? 1.8 : 1); rocks.push({ x, z, s }); addOb(x, z, s * 0.8);
}
for (let a = 0; a < TAU; a += TAU / 14) palms.push({ x: OAS.x + Math.cos(a) * 11.5, z: OAS.z + Math.sin(a) * 11.5, s: rr(0.9, 1.2), lean: rr(-0.2, 0.2) });
for (const [x, z, k] of [[95.6, -17, 1], [102.4, -11.4, 1.15], [101, -17.6, 0.9]]) palms.push({ x, z, s: k, lean: 0.1 });   /* palmeiras só onde tem água: no poço do deserto */
palms.forEach(p => addOb(p.x, p.z, 0.5));

// árvores de cartões (como nos MMOs clássicos): tronco com casca real + galhos e folhas fotográficos
const FOLIAGE = [];
function cardGeo(quads) {
  // cada quad: [cx, cy, cz, yaw, pitch, w, h, ox, vertical]; u vai de ox a ox+w; normais para cima (luz uniforme, como folhagem de MMO)
  const P = [], U = [], N = [], I = [];
  quads.forEach(([cx, cy, cz, yaw, pitch, w, h, ox = 0, vert = false], k) => {
    const ca = Math.cos(-pitch), sa = Math.sin(-pitch), cy_ = Math.cos(yaw), sy = Math.sin(yaw);
    for (const [u, v] of [[ox, -h / 2], [ox + w, -h / 2], [ox + w, h / 2], [ox, h / 2]]) {
      let x = u, y = vert ? v : 0, z = vert ? 0 : v;
      const x1 = x * ca - y * sa, y1 = x * sa + y * ca;
      P.push(cx + x1 * cy_ + z * sy, cy + y1, cz - x1 * sy + z * cy_);
    }
    U.push(0, 0, 1, 0, 1, 1, 0, 1); for (let i = 0; i < 4; i++) N.push(0, 1, 0);
    const b = k * 4; I.push(b, b + 1, b + 2, b, b + 2, b + 3);
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setIndex(I);
  g.computeBoundingSphere(); return g;
}
// folhagem dos dois lados recebe a mesma luz (normal sempre para cima, sem inverter no verso)
const upNormals = m => { m.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', 'float faceDirection = 1.0; vec3 normal = normalize( vNormal ); vec3 geometryNormal = normal;'); Pintura3D.verHeroi(sh); }; return m; };
const cardMat = (n) => upNormals(new THREE.MeshLambertMaterial({ map: photo(n), alphaTest: 0.45, side: THREE.DoubleSide, emissive: 0x0c120a }));
/* 24/12: as árvores do Reino são do bosque.js (cinco espécies). Quem mora onde: salgueiro na beira do rio, choupo na estrada,
   bétula dourada perto do trigo, pinheiro em manchas escuras e carvalho no resto. De perto a árvore inteira, de longe a foto dela */
const VAR_T = { carvalho: 3, betula: 2, choupo: 1, salgueiro: 1, pinheiro: 2 };
trees.forEach(t => {
  const h = k => { const v = Math.sin(t.x * 12.9898 + t.z * 78.233 + k * 31.7) * 43758.5453; return v - Math.floor(v); }, rio = Math.abs(t.x - riverX(t.z)), m = Math.sin(t.x * 0.045 + 1.3) * Math.cos(t.z * 0.05 - 0.4) + 0.4 * Math.sin(t.x * 0.11 + t.z * 0.07);
  const trigo = WHEAT.some(([wx, wz, ww, wd]) => t.x > wx - 11 && t.x < wx + ww + 11 && t.z > wz - 11 && t.z < wz + wd + 11), a = h(1);
  const e = rio < 11 ? (a < 0.5 ? 'salgueiro' : a < 0.75 ? 'betula' : 'carvalho') : Math.abs(t.z) < 13 && t.x > -64 ? (a < 0.42 ? 'choupo' : a < 0.7 ? 'betula' : 'carvalho') : trigo ? (a < 0.4 ? 'betula' : a < 0.6 ? 'choupo' : 'carvalho') : m > 0.22 ? (a < 0.82 ? 'pinheiro' : 'betula') : m < -0.45 ? (a < 0.62 ? 'betula' : 'carvalho') : a < 0.62 ? 'carvalho' : a < 0.84 ? 'pinheiro' : 'betula';
  t.e = e; t.v = Math.floor(h(2) * VAR_T[e]); t.k = t.s * { carvalho: 1.12, betula: 1.05, choupo: 0.98, salgueiro: 1.0, pinheiro: 1.02 }[e]; t.ry = h(3) * TAU; t.y = height(t.x, t.z);
});
Bosque.mata(trees);
let treeRef = { x: 1e9, z: 1e9 };
function refreshTrees() {
  Bosque.atualiza(P.x, P.z, scene.fog.far + 9, renderer, inTower(P.z) ? () => true : null);
  if (Math.hypot(P.x - treeRef.x, P.z - treeRef.z) < 5) return; treeRef = { x: P.x, z: P.z }; cortaLonge();
}
window.rockList = rocks;   /* 24/12: as pedras são do ateliê (props.js) */
// deserto: moitas de capim seco fotográfico (no lugar dos cactos)
instanced(cardGeo([0, 1, 2].map(k => [0, 0.7, 0, k * Math.PI / 3, 0, 2.0, 1.5, -1.0, true])), cardMat('capim_seco.png'), cacti, (o, p, q, s, c) => { p.set(o.x, height(o.x, o.z), o.z); s.setScalar(o.s); q.setFromEuler(new THREE.Euler(0, o.r, 0)); c.setHSL(0.1, 0.25, 0.85); });
// trigo
{
  const stalks = [];
  for (const [wx, wz, ww, wd] of WHEAT) for (let x = wx; x < wx + ww; x += 0.7) for (let z = wz; z < wz + wd; z += 0.7) stalks.push({ x: x + rr(0, 0.5), z: z + rr(0, 0.5), h: rr(0.8, 1.2) });
  window.WHEAT_STALKS = stalks;
}
// grama que balança e flores
const windU = { value: 0 };
const naCinza = (x, z) => x > -9 && x < -3 && z > 66 && z < 88;   /* um pedaço dos Campos onde nada nasce. A planta fica com tamanho zero em vez de sair da lista: tirar mudaria o sorteio de tudo o que vem depois */
{
  // trigo: tufos de espigas (textura desenhada) que ondulam com o vento, em ondas que correm pelo campo
  const c = document.createElement('canvas'); c.width = 128; c.height = 256; const g = c.getContext('2d');
  let sd = 7; const rn = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
  for (let k = 0; k < 16; k++) {
    const x0 = 10 + rn() * 108, top = 20 + rn() * 70, lean = (rn() - 0.5) * 22, hue = 38 + rn() * 10, li = 48 + rn() * 18;
    g.strokeStyle = `hsl(${hue},45%,${li - 10}%)`; g.lineWidth = 2;
    g.beginPath(); g.moveTo(x0, 256); g.quadraticCurveTo(x0 + lean * 0.3, 160, x0 + lean, top + 40); g.stroke();
    for (let j = 0; j < 9; j++) {                       // grãos da espiga
      const t = j / 9, ex = x0 + lean + Math.sin(j * 2.1) * 0.5, ey = top + 40 - t * 44;
      g.fillStyle = `hsl(${hue},${60 + rn() * 15}%,${li + rn() * 10}%)`;
      g.beginPath(); g.ellipse(ex + (j % 2 ? 3 : -3), ey, 2.6, 5, (j % 2 ? 0.5 : -0.5), 0, TAU); g.fill();
    }
    g.strokeStyle = `hsla(${hue},50%,75%,.6)`; g.lineWidth = 0.8;   // pragana
    for (let j = 0; j < 5; j++) { const ey = top + 36 - j * 9, ex = x0 + lean; g.beginPath(); g.moveTo(ex, ey); g.lineTo(ex + (j % 2 ? 7 : -7), ey - 14); g.stroke(); }
  }
  const tex = new THREE.CanvasTexture(c); tex.encoding = THREE.sRGBEncoding;
  const wm = new THREE.MeshLambertMaterial({ map: tex, alphaTest: 0.35, side: THREE.DoubleSide });
  wm.onBeforeCompile = sh => {
    sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', 'float faceDirection = 1.0; vec3 normal = normalize( vNormal ); vec3 geometryNormal = normal;');
    sh.uniforms.uTime = windU; Pintura3D.verHeroi(sh);
    sh.vertexShader = 'uniform float uTime;\n' + sh.vertexShader.replace('#include <begin_vertex>',
      'vec3 transformed = position; float wx = instanceMatrix[3].x, wz = instanceMatrix[3].z; float gust = sin(uTime * 1.3 - wx * 0.22 - wz * 0.12) * 0.5 + 0.5; float h = max(position.y, 0.0); float sw = (0.12 + 0.35 * gust) * h * h + sin(uTime * 3.1 + wx * 1.7 + wz * 1.3) * 0.04 * h; transformed.x += sw; transformed.z += sw * 0.4; transformed.y -= sw * sw * 0.3;');
  };
  const wg = cardGeo([0, 1, 2].map(k => [0, 0.6, 0, k * Math.PI / 3, 0, 1.2, 1.2, -0.6, true]));
  const clumps = window.WHEAT_STALKS.filter((_, i) => i % 2 === 0);
  window.wheat = instanced(wg, wm, clumps, (o, p, q, s, c) => { p.set(o.x, height(o.x, o.z), o.z); s.set(1, o.h, 1); if (naCinza(o.x, o.z)) s.setScalar(0); q.setFromEuler(new THREE.Euler(0, o.x * 2.3 + o.z, 0)); c.setHSL(0.122 + rr(-0.012, 0.012), 0.62, 0.70 + rr(-0.08, 0.07)); });
  window.wheat.castShadow = false;
}
{
  const grassOk = (x, z) => x < 44 && dRoad(x, z) > 3.8 && Math.hypot(x - VIL.x, z - VIL.z) > 18 && Math.hypot(x - VIL.x + 15.6, z - VIL.z + 12.6) > 6 /* ferraria */ && Math.hypot(x - LAIR.x, z - LAIR.z) > 21 &&
    !isWater(x, z) && Math.abs(x - riverX(z)) > 5.5 && !WHEAT.some(([wx, wz, ww, wd]) => x > wx && x < wx + ww && z > wz && z < wz + wd) && Math.abs(x) < WX - 6 && Math.abs(z) < WZ - 6;
  const gg = cardGeo([[0, 0.45, 0, 0, 0, 1.3, 0.9, -0.65, true], [0, 0.45, 0, Math.PI / 2, 0, 1.3, 0.9, -0.65, true], [0, 0.45, 0, Math.PI / 4, 0, 1.3, 0.9, -0.65, true]]);
  const gm = new THREE.MeshLambertMaterial({ map: photo('capim.png'), alphaTest: 0.4, side: THREE.DoubleSide });
  gm.onBeforeCompile = sh => {
    sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', 'float faceDirection = 1.0; vec3 normal = normalize( vNormal ); vec3 geometryNormal = normal;');
    sh.uniforms.uTime = windU; Pintura3D.verHeroi(sh);
    sh.vertexShader = 'uniform float uTime;\n' + sh.vertexShader.replace('#include <begin_vertex>',
      'vec3 transformed = position; float ph = instanceMatrix[3].x * 0.35 + instanceMatrix[3].z * 0.27; transformed.x += sin(uTime * 2.2 + ph) * position.y * 0.25; transformed.z += cos(uTime * 1.7 + ph) * position.y * 0.15;');
  };
  const N = TOUCH ? 3800 : 9000, list = [];   /* 23/12: era 2200 no celular; como só o de perto é desenhado, cabe mais capim */
  for (let i = 0; i < N * 3 && list.length < N; i++) { const x = rr(-WX + 6, 44), z = rr(-WZ + 6, WZ - 6); if (grassOk(x, z)) list.push({ x, z, s: rr(0.45, 0.85), r: rr(0, TAU) }); }
  const grass = instanced(gg, gm, list, (o, p, q, s, c) => { p.set(o.x, height(o.x, o.z), o.z); s.set(o.s, o.s * rr(0.8, 1.3), o.s); if (naCinza(o.x, o.z)) s.setScalar(0); q.setFromEuler(new THREE.Euler(0, o.r, 0)); c.setHSL(0.2 + rr(0, 0.05), 0.2, 0.85 + rr(-0.08, 0.08)); });
  grass.castShadow = false; window.grassIM = grass;
  /* as flores são de campos.js (bosque.js pinta as figuras) */
}

// palmeiras do oásis (casas3d.js): quatro desenhos que se repetem
palms.forEach((p, i) => { const k = i % 4, m = Casas3D.peca('palmeira' + k, o => Casas3D.palmeira(o, k + 1, 4.4 + k * 0.35, [0.7, 1.2, 0.35, 1.0][k]), {}, [5, 6, 5]); m.position.set(p.x, height(p.x, p.z), p.z); m.scale.setScalar(p.s); m.rotation.y = i * 2.4; scene.add(m); });

// ---------------------------------------------------------------- construções
const smokes = [];
function house(x, z, rot, w, d, roofC, style) {
  const g = new THREE.Group(); g.position.set(x, groundY(x, z), z); g.rotation.y = rot; scene.add(g);
  if (style === 'sand') {
    // casa de adobe (casas3d.js): cúpula azulejada, torre de vento ou quarto alto com varanda
    g.add(Casas3D.deserto(w, d, Math.abs(Math.round(x * 3 + z)) % 3));
  } else if (style === 'tent') {
    // barraca de feira (casas3d.js): cada tipo com a sua mercadoria; por dentro, o fundo com as nossas peças (31/12, scripts/icones/menu/barracas.py)
    const k = Math.abs(Math.round(x + z * 3)) % 3, tipo = roofC && roofC.fundo || ['frutas', 'pocoes', 'tecidos'][k], cor = typeof roofC === 'string' ? roofC : roofC && roofC.cor || ['#a83a2e', '#2e5a8a', '#8a6a2a'][k];
    const novo = !(roofC && roofC.fundo) && { pocoes: 'pocoes', tecidos: 'carrocao' }[tipo]; g.userData.tipo = tipo;
    if (novo) { g.add(Casas3D.loja(novo)); addOb(x, z, 1.9); return g; }   /* 23/12: pavilhão das poções e carroção de tecidos têm construção própria (casas3d.js, LOJA) */
    g.add(Casas3D.barraca(w, d, tipo, cor));
    const BANCA = (roofC && roofC.fundo ? 'fundo_' : 'banca_') + tipo, bm = MATC[BANCA] || (MATC[BANCA] = new THREE.MeshLambertMaterial({ color: 0xd8d0c4, emissive: 0x3a3430, map: (() => { const t = TLOAD.load((window.GAME_BASE || '') + 'arte/cenario/' + BANCA + '.webp'); t.encoding = THREE.sRGBEncoding; return t; })() }));
    if (!bm.emissiveMap) { bm.emissiveMap = bm.map; bm.needsUpdate = true; }   /* acende um pouco, mas escurece à noite como o resto (antes ficava sempre aceso e parecia quadro) */
    const fb = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.2, 1.98), bm); fb.position.set(0, 1.2, -d / 2 + 0.075); g.add(fb);
  } else {
    // casa de vila (casas3d.js): seis famílias, espelhadas ou não. A do Sítio tem varanda e a porta no meio (é por ela que se entra)
    const h = Math.abs(Math.round(x * 7 + z * 13)), sitio = style === 'sitio', c = Casas3D.vila(w, d, sitio ? 0 : /^praia/.test(style) ? 9 + (+style.slice(5) || 0) % 3 : h % 6, sitio ? { sitio: true, px: 0 } : undefined); g.add(c); if (!sitio && h % 4 > 1) c.scale.x = -1;
    const f = c.userData.fumaca.clone(); f.x *= c.scale.x; smokes.push(f.applyAxisAngle(new THREE.Vector3(0, 1, 0), rot).add(g.position));
  }
  addOb(x, z, Math.max(w, d) / 2 + 0.3);
  return g;
}
// Vila de Solmira
{ // as 7 casas viram um conjunto só por material (a vila inteira em poucas chamadas de desenho)
  const casas = new THREE.Group(); scene.add(casas);
  [[-125, -22, '#7a5546'], [-84, -24, '#6e5a44'], [-127, 22, '#4e545a'], [-84, 22, '#5e5048'], [-135, -6, '#585e5e']]
    .forEach(([x, z, c]) => casas.attach(house(x, z, Math.atan2(VIL.x - x, VIL.z - z), 5, 4.5, c, 'wood')));
  fundir(casas); decor(casas, 30);
}
// chafariz de pedra torneada: bacia com borda arredondada, pé esculpido e taça de onde a água cai
/* o chafariz fica na altura do chão mais alto embaixo dele: antes ficava no 0 e o chão da praça (um pouco mais alto)
   atravessava a água, aparecendo em quadrados dentro da bacia ("água quadrada", Rone 04/12) */
const FONTE_Y = (() => { let m = -9; for (let r = 0; r <= 7.4; r += 0.6) for (let a = 0; a < TAU; a += 0.3) m = Math.max(m, height(VIL.x + Math.cos(a) * r, VIL.z + Math.sin(a) * r)); return m; })();
addOb(VIL.x, VIL.z, 7.1);   /* 24/12: a fonte nova (formas e água) fica em solmira_pecas.js e é posta pelo solmira.js */
// Oásis de Kharum
{ const oasisG = new THREE.Group(); scene.add(oasisG);
  [[100, 48, '#6a7a80'], [118, 77, '#8a5a44'], [141, 64, '#6a7058'], [142, 42, '#9a7a4a'], [100, 68, null]]
    .forEach(([x, z, c]) => oasisG.attach(house(x, z, Math.atan2(OAS.x - x, OAS.z - z), 6, 5, c, 'sand')));
  [[106, 32, '#7a3a2e'], [124, 31, '#3e4e5a'], [131, 34, '#5a4a3a']].forEach(([x, z, c]) => oasisG.attach(house(x, z, 0, 3.2, 2.4, c, 'tent')));
  fundir(oasisG); decor(oasisG, 30); }
// ruínas do Guardião: colunas, colosso sem rosto e obeliscos ficam em deserto.js
// nuvens
const clouds = [];
for (let i = 0; i < 0; i++) {
  const g = new THREE.Group(); g.position.set(rr(-WX, WX), rr(28, 40), rr(-WZ, WZ)); scene.add(g);
  for (let k = 0; k < 4; k++) mesh(new THREE.IcosahedronGeometry(rr(2, 4), 1), new THREE.MeshLambertMaterial({ color: 0xffffff, flatShading: true }), k * 2.5 - 4, rr(-0.5, 0.5), rr(-1, 1), g, false);
  clouds.push(g);
}

// ---------------------------------------------------------------- materiais de personagem
const toon = c => new THREE.MeshToonMaterial({ color: c, gradientMap: TOON_GRAD });
const SKIN = toon(0xffd9be), HAIR = toon(0xff7b6b), HAIR_D = toon(0xd9534f), CLOTH = toon(0x1fb5a8), CLOTH_D = toon(0x13887e), GOLD = toon(0xffcf40), SILK = 0xff4fa3, EYE = toon(0x3a2a4a);

// ---------------------------------------------------------------- personagem (gerado por avatar.js)
const lyra = new THREE.Group(); scene.add(lyra);
// 🌟 pedido do Ludi: quem desperta a 4ª classe muda de cor (sem skin comprada): um tom próprio de cada herói por cima da pele
const FX_QUARTA = { kravenox: { h: 0, s: 1.35, b: 0.95, c: 0xd02030, m: 0.3 }, thornox: { h: 0.6, s: 1.2, b: 1.12, c: 0xffd040, m: 0.3 }, lyra: { h: 3.2, s: 1.2, b: 1.05, c: 0x60b0ff, m: 0.3 },
  seraphyne: { h: 4.6, s: 1.25, b: 0.95, c: 0x9a50ff, m: 0.32 }, erya: { h: 0, s: 0.7, b: 1.2, c: 0xf0f4ff, m: 0.35 }, mae: { h: 1.4, s: 1.2, b: 1.0, c: 0x40d080, m: 0.3 } };
let L = buildAvatar(lyra, { race: 'humano', cls: 'dancarina', gender: 'f', hair: 0, skin: 0 });
let body = L.body;
function rebuildAvatar() {
  L = buildAvatar(lyra, { race: P.race, cls: P.cls, gender: P.gender, hair: P.hair, skin: P.skin, eu: true, fase: typeof Degraus !== 'undefined' ? Degraus.corpo() : undefined });
  body = L.body; ribbon.visible = !!L.ribbon;
  lyra.updateMatrixWorld(true); L.handR.getWorldPosition(ribPts[0]); ribPts.forEach(p => p.copy(ribPts[0]));
}

// fita de seda (rastro físico)
const RIB_N = 26, ribPts = Array.from({ length: RIB_N }, () => new THREE.Vector3());
const ribGeo = new THREE.BufferGeometry();
ribGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(RIB_N * 2 * 3), 3));
{ const idx = []; for (let i = 0; i < RIB_N - 1; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } ribGeo.setIndex(idx); }
const ribbon = new THREE.Mesh(ribGeo, new THREE.MeshBasicMaterial({ color: SILK, side: THREE.DoubleSide }));
ribbon.frustumCulled = false; scene.add(ribbon);
const _v = new THREE.Vector3(), _d = new THREE.Vector3(), _s = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
function updateRibbon(dt) {
  L.handR.getWorldPosition(ribPts[0]);
  const seg = P.dance > 0 ? 0.11 : 0.085;
  for (let i = 1; i < RIB_N; i++) {
    const p = ribPts[i];
    p.y -= (P.dance > 0 ? 0.3 : 1.6) * dt;
    p.x += Math.sin(time * 6 + i * 0.5) * 0.01; p.z += Math.cos(time * 5 + i * 0.4) * 0.01;
    _d.subVectors(p, ribPts[i - 1]);
    const l = _d.length() || 1;
    p.copy(ribPts[i - 1]).addScaledVector(_d, seg / l);
    const gy = groundY(p.x, p.z) + 0.03; if (p.y < gy) p.y = gy;
  }
  const arr = ribGeo.attributes.position.array;
  for (let i = 0; i < RIB_N; i++) {
    const a = ribPts[Math.max(0, i - 1)], b = ribPts[Math.min(RIB_N - 1, i + 1)];
    _d.subVectors(b, a); _s.crossVectors(_d, UP); if (_s.lengthSq() < 1e-6) _s.set(1, 0, 0); _s.normalize();
    const w = 0.055 * (1 - i / RIB_N * 0.5);
    const p = ribPts[i];
    arr.set([p.x + _s.x * w, p.y + w * 0.6, p.z + _s.z * w, p.x - _s.x * w, p.y - w * 0.6, p.z - _s.z * w], i * 6);
  }
  ribGeo.attributes.position.needsUpdate = true;
  ribGeo.computeBoundingSphere();
}

// ---------------------------------------------------------------- monstros (os mesmos do jogo 2D)
const MOBDEF = {
  pompom:    { name: 'Larva da Essência', lv: 1, hp: 40, atk: 5, def: 0, xp: 9, zeny: [2, 6], speed: 1.6, aggro: 0, respawn: 8, drops: [['red', 0.18]] },
  zunzum:    { name: 'Eco Faminto', lv: 3, hp: 60, atk: 8, def: 1, xp: 16, zeny: [4, 10], speed: 2.8, aggro: 7, respawn: 10, drops: [['red', 0.2], ['blue', 0.05]] },
  fungolino: { name: 'Raiz Rastejante', lv: 5, hp: 110, atk: 12, def: 3, xp: 30, zeny: [6, 15], speed: 1.4, aggro: 0, respawn: 12, drops: [['red', 0.25], ['blue', 0.08]] },
  besouro:   { name: 'Larva Cristalina', lv: 9, hp: 200, atk: 19, def: 6, xp: 60, zeny: [12, 28], speed: 2.2, aggro: 8, respawn: 12, drops: [['red', 0.3], ['blue', 0.1]] },
  serpe:     { name: 'Sombra Errante', lv: 12, hp: 300, atk: 26, def: 8, xp: 95, zeny: [18, 40], speed: 2.6, aggro: 9, respawn: 14, drops: [['red', 0.3], ['blue', 0.15]] },
  kravenox:  { name: 'O Primeiro Silêncio', lv: 160, hp: 10000000, atk: 2200, def: 95, perfura: 0.65, xp: 900000, zeny: [8000, 12000], speed: 3.4, aggro: 40, rad: 5, respawn: 1e9, boss: true, world: true, drops: [['blue', 1], ['blue', 1], ['blue', 1], ['red', 1], ['red', 1], ['red', 1]] },
  vermeColosso: { name: 'Verme Colossal', lv: 100, hp: 4000000, atk: 1300, def: 85, perfura: 0.6, xp: 260000, zeny: [15000, 25000], speed: 0, aggro: 0, rad: 6, respawn: 1e9, boss: true, world: true, drops: [['presa_verme', 1], ['presa_verme', 1], ['quitina_colossal', 0.5], ['blue', 1], ['red', 1]] },
  larva:     { name: 'Larva Alongada', lv: 14, hp: 520, atk: 34, def: 10, xp: 180, zeny: [20, 45], speed: 2.4, aggro: 13, respawn: 1e9, drops: [['red', 0.4], ['blue', 0.15]] },
  verme:     { name: 'Larva Encouraçada', lv: 16, hp: 640, atk: 40, def: 12, xp: 230, zeny: [25, 55], speed: 2.0, aggro: 12, respawn: 1e9, drops: [['red', 0.4], ['blue', 0.2]] },
  esfera:    { name: 'Fragmento Errante', lv: 17, hp: 560, atk: 44, def: 16, xp: 260, zeny: [30, 60], speed: 3.0, aggro: 15, respawn: 1e9, drops: [['blue', 0.3]] },
  sentinela: { name: 'Sentinela do Vazio', lv: 19, hp: 1000, atk: 52, def: 20, xp: 380, zeny: [40, 90], speed: 2.6, aggro: 16, respawn: 1e9, drops: [['red', 0.5], ['blue', 0.3]] },
  // 24/12, do universo do Rone (esculturas do Quadros do Cisma): o autômato redondo da Cratera do Cisma e os vermes de dentes das areias (nome provisório)
  vermeDentes: { name: 'Verme de Dentes', lv: 16, hp: 610, atk: 39, def: 11, xp: 215, zeny: [24, 52], speed: 2.3, aggro: 8, respawn: 16, drops: [['red', 0.4], ['blue', 0.12]] },
  esferica: { name: 'Sentinela Esférica', lv: 20, hp: 1150, atk: 55, def: 24, xp: 420, zeny: [45, 95], speed: 2.4, aggro: 9, respawn: 22, drops: [['red', 0.35], ['blue', 0.25]] },
  // livro I, cap. 21: "corpos alongados, asas de cristal, olhos vazios"; saem das nuvens na Ponte dos Céus, logo depois de Valdora
  servoPrimeiro: { name: 'Servo do Primeiro', lv: 36, hp: 4300, atk: 121, def: 35, xp: 2300, zeny: [125, 250], speed: 3.2, aggro: 13, respawn: 24, drops: [['red', 0.45], ['blue', 0.35]] },
  // Valdora: Raízes Negras na estrada, Ecos das Cinzas, Larvas das Cinzas, Sentinelas do Vazio nas muralhas
  raizNegra: { name: 'Raiz Negra', lv: 24, hp: 2000, atk: 72, def: 22, xp: 900, zeny: [60, 120], speed: 1.8, aggro: 10, respawn: 20, drops: [['red', 0.4], ['blue', 0.2]] },
  ecoCinza:  { name: 'Eco das Cinzas', lv: 26, hp: 2100, atk: 84, def: 18, xp: 1050, zeny: [70, 140], speed: 3.0, aggro: 14, respawn: 20, drops: [['red', 0.4], ['blue', 0.25]] },
  larvaCinza: { name: 'Larva das Cinzas', lv: 28, hp: 2800, atk: 90, def: 26, xp: 1300, zeny: [80, 160], speed: 2.4, aggro: 12, respawn: 22, drops: [['red', 0.45], ['blue', 0.25]] },
  sentinelaMuralha: { name: 'Sentinela da Muralha', lv: 32, hp: 3800, atk: 112, def: 34, xp: 2000, zeny: [120, 240], speed: 2.8, aggro: 16, respawn: 25, drops: [['red', 0.5], ['blue', 0.35]] },
  carrasco:  { name: 'Carrasco de Valdora', lv: 36, hp: 60000, atk: 150, def: 40, xp: 22000, zeny: [3000, 4500], speed: 2.6, aggro: 18, respawn: 300, boss: true, mini: true, drops: [['blue', 1], ['red', 1], ['red', 1], ['essencia', 1]] },
  guardiao:  { name: 'Sentinela sem Rosto', lv: 22, hp: 14000, atk: 64, def: 24, xp: 2600, zeny: [600, 900], speed: 2.4, aggro: 16, respawn: 180, boss: true, mini: true, drops: [['blue', 1], ['red', 1], ['red', 1]] },
  // Floresta Morta e Templo da Primeira Raiz (níveis 40–55)
  larvaPernalta: { name: 'Larva Pernalta', lv: 40, hp: 4800, atk: 130, def: 38, xp: 2600, zeny: [130, 260], speed: 2.8, aggro: 13, respawn: 22, drops: [['red', 0.5], ['blue', 0.3]] },
  raizOssuda: { name: 'Raiz Ossuda', lv: 43, hp: 5600, atk: 142, def: 46, xp: 3000, zeny: [150, 290], speed: 1.9, aggro: 10, respawn: 22, drops: [['red', 0.5], ['blue', 0.3]] },
  larvaCristal: { name: 'Larva Cristalizada', lv: 46, hp: 6400, atk: 156, def: 50, xp: 3600, zeny: [170, 330], speed: 2.5, aggro: 13, respawn: 24, drops: [['red', 0.5], ['blue', 0.35]] },
  larvaAntiga: { name: 'Larva Antiga', lv: 50, hp: 8000, atk: 170, def: 58, xp: 4400, zeny: [200, 380], speed: 2.3, aggro: 14, respawn: 25, drops: [['red', 0.55], ['blue', 0.35]] },
  memoria: { name: 'Memória Aprisionada', lv: 53, hp: 7600, atk: 186, def: 50, xp: 5000, zeny: [220, 420], speed: 3.0, aggro: 15, respawn: 25, drops: [['blue', 0.5]] },
  // Praia de Cômodo: bichos do mar na beira d'água (a vila e o píer continuam tranquilos)
  caranguejo: { name: 'Caranguejo Rubro', lv: 18, hp: 900, atk: 50, def: 18, xp: 330, zeny: [40, 80], speed: 2.2, aggro: 8, respawn: 18, drops: [['red', 0.4], ['blue', 0.15]] },
  medusa: { name: 'Medusa Errante', lv: 22, hp: 1300, atk: 62, def: 14, xp: 520, zeny: [50, 100], speed: 1.6, aggro: 10, respawn: 18, drops: [['blue', 0.3]] },
  tartaruga: { name: 'Tartaruga Espinhosa', lv: 26, hp: 2400, atk: 70, def: 30, xp: 900, zeny: [60, 120], speed: 1.2, aggro: 7, respawn: 20, drops: [['red', 0.45], ['blue', 0.2]] },
  serpenteOnda: { name: 'Serpente das Ondas', lv: 30, hp: 2600, atk: 95, def: 24, xp: 1300, zeny: [80, 160], speed: 3.0, aggro: 13, respawn: 22, drops: [['red', 0.45], ['blue', 0.25]] },
  reiCaranguejo: { name: 'Rei Caranguejo', lv: 34, hp: 50000, atk: 140, def: 40, xp: 18000, zeny: [2500, 4000], speed: 2.4, aggro: 16, respawn: 300, boss: true, mini: true, drops: [['blue', 1], ['red', 1]] },
  // Vale dos Mortos e Ponte dos Mortos (níveis 55–72)
  maoPalida: { name: 'Mão Pálida', lv: 55, hp: 9000, atk: 200, def: 60, xp: 5600, zeny: [240, 460], speed: 1.0, aggro: 6, respawn: 25, drops: [['red', 0.55], ['blue', 0.35]] },
  sussurro: { name: 'Sussurro da Névoa', lv: 58, hp: 9500, atk: 215, def: 55, xp: 6200, zeny: [260, 500], speed: 3.0, aggro: 14, respawn: 25, drops: [['blue', 0.45]] },
  damaSemOlhos: { name: 'Dama sem Olhos', lv: 62, hp: 12000, atk: 240, def: 66, xp: 7600, zeny: [300, 560], speed: 2.6, aggro: 13, respawn: 26, drops: [['red', 0.55], ['blue', 0.4]] },
  sombraVale: { name: 'Sombra do Vale', lv: 65, hp: 12500, atk: 260, def: 64, xp: 8400, zeny: [320, 600], speed: 3.2, aggro: 15, respawn: 26, drops: [['blue', 0.45]] },
  guardaOssos: { name: 'Guarda de Ossos', lv: 68, hp: 16000, atk: 280, def: 80, xp: 9800, zeny: [360, 680], speed: 2.4, aggro: 14, respawn: 28, drops: [['red', 0.6], ['blue', 0.4]] },
  primeiroGuardiao: { name: 'O Primeiro Guardião', lv: 72, hp: 220000, atk: 340, def: 90, xp: 120000, zeny: [12000, 18000], speed: 2.8, aggro: 18, respawn: 480, boss: true, mini: true, drops: [['blue', 1], ['red', 1]] },
  // Cidade Submersa (níveis 70–86)
  raizSuspensa: { name: 'Raiz Suspensa', lv: 70, hp: 17000, atk: 300, def: 84, xp: 11000, zeny: [420, 760], speed: 1.8, aggro: 12, respawn: 28, drops: [['red', 0.6], ['blue', 0.4]] },
  cristalVivo: { name: 'Cristal Vivo', lv: 73, hp: 21000, atk: 320, def: 100, xp: 12500, zeny: [460, 820], speed: 2.0, aggro: 12, respawn: 28, drops: [['red', 0.6], ['blue', 0.4]] },
  ecoCidade: { name: 'Eco da Cidade', lv: 76, hp: 18000, atk: 340, def: 80, xp: 13800, zeny: [480, 860], speed: 3.0, aggro: 15, respawn: 28, drops: [['blue', 0.5]] },
  sentinelaSubmersa: { name: 'Sentinela Submersa', lv: 79, hp: 24000, atk: 360, def: 104, xp: 15500, zeny: [520, 920], speed: 2.6, aggro: 15, respawn: 30, drops: [['red', 0.6], ['blue', 0.45]] },
  larvaAbismo: { name: 'Larva do Abismo', lv: 82, hp: 26000, atk: 380, def: 96, xp: 17000, zeny: [560, 980], speed: 2.6, aggro: 14, respawn: 30, drops: [['red', 0.6], ['blue', 0.45]] },
  // Rio das Memórias (livro I, cap. 11): nomes do jogo, baseados no livro
  memoriaAfogada: { name: 'Memória Afogada', lv: 86, hp: 30000, atk: 410, def: 112, xp: 20000, zeny: [600, 1050], speed: 2.6, aggro: 14, respawn: 30, drops: [['red_m', 0.4], ['blue_m', 0.3]] },
  lumeErrante: { name: 'Lume Errante', lv: 90, hp: 31000, atk: 440, def: 104, xp: 22500, zeny: [640, 1100], speed: 3.2, aggro: 15, respawn: 30, drops: [['blue_m', 0.45]] },
  raizRio: { name: 'Raiz do Rio', lv: 95, hp: 40000, atk: 470, def: 126, xp: 26000, zeny: [700, 1200], speed: 2.0, aggro: 13, respawn: 32, drops: [['red_m', 0.5], ['blue_m', 0.3]] },
  soldadoMemoria: { name: 'Soldado de Memória', lv: 100, hp: 46000, atk: 500, def: 140, xp: 30000, zeny: [760, 1300], speed: 2.6, aggro: 15, respawn: 32, drops: [['red_m', 0.55], ['blue_m', 0.35]] },
  guardaEspinhos: { name: 'Guarda dos Três Espinhos', lv: 106, hp: 54000, atk: 540, def: 156, xp: 35000, zeny: [820, 1400], speed: 2.6, aggro: 16, respawn: 34, drops: [['red_g', 0.3], ['blue_m', 0.4]] },
  guardiaoBrancoRio: { name: 'O Guardião Branco', lv: 110, hp: 620000, atk: 600, def: 170, xp: 420000, zeny: [30000, 42000], speed: 3.0, aggro: 20, respawn: 900, boss: true, mini: true, drops: [['red_g', 1], ['blue_g', 1]] },
  sombraFonte: { name: 'A Sombra da Fonte', lv: 86, hp: 320000, atk: 450, def: 110, xp: 200000, zeny: [18000, 26000], speed: 3.0, aggro: 20, respawn: 600, boss: true, mini: true, drops: [['blue', 1], ['red', 1]] },
  guardiaoBranco: { name: 'Guardião Branco', lv: 56, hp: 140000, atk: 235, def: 62, xp: 60000, zeny: [6000, 9000], speed: 2.8, aggro: 18, respawn: 420, boss: true, mini: true, drops: [['blue', 1], ['red', 1]] },
};
const ITEMS = { red: { name: 'Poção Vermelha', price: 25 }, blue: { name: 'Poção Azul', price: 90 } };

function mobModel(type) {
  const g = new THREE.Group(), mats = [];
  const mt = c => { const m = new THREE.MeshLambertMaterial({ color: c }); mats.push(m); return m; };
  const ms = c => { const m = new THREE.MeshToonMaterial({ color: c }); mats.push(m); return m; };
  const r = { g, mats };
  if (type === 'vermeColosso' && typeof Verme !== 'undefined') return Verme.modelo(r, mt);
  if (MOBDEF[type] && MOBDEF[type].modelo) return MOBDEF[type].modelo(r, mt);   /* 🧱 modelo próprio (jogos.js: bichos e objetos de blocos) */
  if (MOBDEF[type] && MOBDEF[type].facLado && typeof ArenaFac !== 'undefined') return ArenaFac.modelo(type, r, mt);   /* ⚔️ protetores da Arena das Facções */
  if (type === 'kravenox') return silencioModel(r, mt);                 /* 🤫 o chefe do topo agora é o Primeiro Silêncio (o id interno continua 'kravenox') */
  if (typeof ModelosIA !== 'undefined' && ModelosIA.has(type)) return ModelosIA.mob(type, r);        // chefes refeitos em 3D com IA (Meshy)
  if (typeof Modelos3D !== 'undefined' && Modelos3D.has(type)) return Modelos3D.mob(type, r);   // monstros 3D do jogo de plataforma
  if (typeof SpriteKit !== 'undefined' && SpriteKit.ready && SPR_MOBS[type]) return spriteMob(type, r);
  if (['larva', 'verme', 'esfera', 'sentinela'].includes(type)) return towerMobModel(type, r, mt);
  if (ModelKit.ready && MOB_MODELS[type]) return mobFromModel(type, r);
  if (type === 'kravenox') return silencioModel(r, mt);
  switch (type) {
    case 'pompom': {
      const b = new THREE.Group(); g.add(b); r.b = b;
      mesh(new THREE.SphereGeometry(0.5, 18, 14), ms(0xff9ec7), 0, 0, 0, b);
      for (let i = 0; i < 10; i++) { const a = i * TAU / 10; mesh(new THREE.SphereGeometry(0.16, 8, 6), ms(0xf07aa8), Math.cos(a) * 0.45, -0.1, Math.sin(a) * 0.45, b); }
      [-0.16, 0.16].forEach(x => mesh(new THREE.SphereGeometry(0.06, 8, 6), ms(0x222222), x, 0.08, 0.45, b));
      mesh(new THREE.SphereGeometry(0.05, 6, 5), ms(0xd0507a), 0, -0.04, 0.48, b);
      const leaf = mesh(new THREE.SphereGeometry(0.12, 8, 6), ms(0x7ad36a), 0.05, 0.56, 0, b); leaf.scale.set(0.6, 1.6, 0.6); leaf.rotation.z = -0.5;
      r.anim = (m, t) => { const k = Math.abs(Math.sin(t * 6 + m.seed)); b.position.y = 0.5 + k * 0.45; const sq = 1 - k; b.scale.set(1 + sq * 0.15, 1 - sq * 0.15, 1 + sq * 0.15); };
      r.h = 1.3; break;
    }
    case 'zunzum': {
      const b = new THREE.Group(); g.add(b);
      const bd = mesh(new THREE.SphereGeometry(0.32, 14, 10), ms(0xf4c430), 0, 0, 0, b); bd.scale.set(1, 0.95, 1.4);
      [-0.12, 0.1].forEach(z => { const s = mesh(new THREE.TorusGeometry(0.3, 0.05, 6, 16), ms(0x2a2a2a), 0, 0, z, b); });
      mesh(new THREE.SphereGeometry(0.22, 12, 8), ms(0xf4c430), 0, 0.05, 0.48, b);
      [-0.09, 0.09].forEach(x => mesh(new THREE.SphereGeometry(0.05, 6, 5), ms(0x111111), x, 0.1, 0.66, b));
      const st = mesh(new THREE.ConeGeometry(0.06, 0.25, 6), ms(0x222222), 0, 0, -0.55, b); st.rotation.x = -Math.PI / 2;
      const wm = new THREE.MeshLambertMaterial({ color: 0xe0f0ff, transparent: true, opacity: 0.65, side: THREE.DoubleSide });
      const w1 = new THREE.Group(), w2 = new THREE.Group(); w1.position.set(-0.1, 0.25, 0); w2.position.set(0.1, 0.25, 0); b.add(w1, w2);
      mesh(new THREE.CircleGeometry(0.3, 10), wm, -0.3, 0, 0, w1, false).rotation.x = -Math.PI / 2;
      mesh(new THREE.CircleGeometry(0.3, 10), wm, 0.3, 0, 0, w2, false).rotation.x = -Math.PI / 2;
      r.anim = (m, t) => { b.position.y = 1.3 + Math.sin(t * 4 + m.seed) * 0.2; w1.rotation.z = Math.sin(t * 50) * 0.6; w2.rotation.z = -Math.sin(t * 50) * 0.6; };
      r.h = 2; break;
    }
    case 'fungolino': {
      const b = new THREE.Group(); g.add(b);
      mesh(new THREE.CylinderGeometry(0.28, 0.32, 0.55, 12), ms(0xf7ecd8), 0, 0.32, 0, b);
      [-0.1, 0.1].forEach(x => mesh(new THREE.SphereGeometry(0.045, 6, 5), ms(0x333333), x, 0.4, 0.29, b));
      const cap = mesh(new THREE.SphereGeometry(0.62, 16, 8, 0, TAU, 0, Math.PI / 2), ms(0xd64545), 0, 0.55, 0, b); cap.scale.y = 0.75;
      [[0.2, 0.9, 0.3], [-0.3, 0.8, 0.2], [0, 0.95, -0.25], [0.35, 0.7, -0.25], [-0.2, 0.75, -0.4]].forEach(([x, y, z]) => mesh(new THREE.SphereGeometry(0.08, 6, 5), ms(0xffffff), x, y, z, b));
      [-0.12, 0.12].forEach(x => mesh(new THREE.SphereGeometry(0.1, 6, 5), ms(0xe8dcc8), x, 0.05, 0, b));
      r.anim = (m, t) => { b.rotation.z = m.moving ? Math.sin(t * 9) * 0.15 : 0; b.position.y = m.moving ? Math.abs(Math.sin(t * 9)) * 0.08 : 0; };
      r.h = 1.4; break;
    }
    case 'besouro': {
      const b = new THREE.Group(); g.add(b); b.scale.setScalar(1.1);
      const sh = mesh(new THREE.SphereGeometry(0.6, 16, 10, 0, TAU, 0, Math.PI / 2), mt(0xb0182a), 0, 0.25, 0, b); sh.scale.set(1, 0.9, 1.25);
      mesh(new THREE.BoxGeometry(0.02, 0.55, 1.4), mt(0x5a0a12), 0, 0.5, 0, b);
      mesh(new THREE.SphereGeometry(0.28, 10, 8), mt(0x2a0a0a), 0, 0.3, 0.75, b);
      const horn = mesh(new THREE.ConeGeometry(0.07, 0.5, 6), mt(0x2a0a0a), 0, 0.55, 0.95, b); horn.rotation.x = 0.6;
      [-0.12, 0.12].forEach(x => mesh(new THREE.SphereGeometry(0.04, 6, 5), mt(0xffd23f), x, 0.38, 0.98, b));
      r.legs = [];
      for (let i = 0; i < 6; i++) { const s = i < 3 ? -1 : 1, z = (i % 3 - 1) * 0.4; const l = mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.5), mt(0x3a1010), s * 0.6, 0.15, z, b); l.rotation.z = s * 0.9; r.legs.push(l); }
      r.anim = (m, t) => { r.legs.forEach((l, i) => l.rotation.x = m.moving ? Math.sin(t * 16 + i * 2) * 0.5 : 0); };
      r.h = 1.4; break;
    }
    case 'serpe': {
      const segs = [];
      for (let i = 0; i < 8; i++) segs.push(mesh(new THREE.SphereGeometry(0.28 - i * 0.02, 10, 8), mt(i % 2 ? 0xd4a052 : 0x9a6a30), 0, 0.25, -i * 0.38, g));
      const head = new THREE.Group(); g.add(head);
      const hd = mesh(new THREE.SphereGeometry(0.3, 12, 8), mt(0xd4a052), 0, 0, 0, head); hd.scale.set(1, 0.8, 1.3);
      [-0.13, 0.13].forEach(x => mesh(new THREE.SphereGeometry(0.05, 6, 5), mt(0xcc0000), x, 0.1, 0.28, head));
      const neck = mesh(new THREE.CylinderGeometry(0.2, 0.26, 0.9, 8), mt(0xd4a052), 0, 0.55, 0.15, g); neck.rotation.x = 0.4;
      r.anim = (m, t) => { segs.forEach((s, i) => s.position.x = Math.sin(t * 5 + i * 0.8 + m.seed) * 0.18); head.position.set(Math.sin(t * 2) * 0.08, 1.0 + Math.sin(t * 3) * 0.08, 0.35); };
      r.h = 1.8; break;
    }
    case 'guardiao': {
      const b = new THREE.Group(); g.add(b); b.scale.setScalar(2.4);
      const c = 0xc08a52, d = 0x8a5a32;
      r.lg = [-0.3, 0.3].map(x => mesh(new THREE.BoxGeometry(0.4, 0.8, 0.45), mt(d), x, 0.4, 0, b));
      mesh(new THREE.BoxGeometry(1.2, 1.0, 0.8), mt(c), 0, 1.3, 0, b);
      mesh(new THREE.BoxGeometry(1.22, 0.1, 0.82), mt(d), 0, 1.05, 0, b);
      const core = mesh(new THREE.OctahedronGeometry(0.16), new THREE.MeshLambertMaterial({ color: 0x50dcff, emissive: 0x2090c0 }), 0, 1.35, 0.42, b);
      r.ar = [-1, 1].map(s => { const p = new THREE.Group(); p.position.set(s * 0.78, 1.65, 0); b.add(p); mesh(new THREE.BoxGeometry(0.35, 1.1, 0.4), mt(c), 0, -0.5, 0, p); return p; });
      mesh(new THREE.BoxGeometry(0.6, 0.5, 0.55), mt(c), 0, 2.05, 0, b);
      const eyeM = new THREE.MeshLambertMaterial({ color: 0x50dcff, emissive: 0x30b0e0 });
      [-0.13, 0.13].forEach(x => mesh(new THREE.BoxGeometry(0.1, 0.07, 0.05), eyeM, x, 2.1, 0.28, b));
      mesh(new THREE.BoxGeometry(0.7, 0.12, 0.65), mt(0xe8c070), 0, 2.36, 0, b);
      r.anim = (m, t) => { r.ar[0].rotation.x = Math.sin(t * 2) * 0.3 - (m.swing || 0) * 2; r.ar[1].rotation.x = -Math.sin(t * 2) * 0.3 - (m.swing || 0) * 2; core.rotation.y = t * 2; r.lg[0].rotation.x = m.moving ? Math.sin(t * 5) * 0.4 : 0; r.lg[1].rotation.x = m.moving ? -Math.sin(t * 5) * 0.4 : 0; };
      r.h = 6.5; break;
    }
  }
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; } });
  if (!TOUCH) addOutline(g);
  return r;
}

const MOB_MODELS = {
  pompom:    { m: 'slime_pink', h: 0.85, idle: 'Idle', walk: 'Walk', atk: 'Bite_Front', die: 'Death' },
  zunzum:    { m: 'bee', h: 0.75, y: 0.9, idle: 'Flying', walk: 'Flying', atk: 'Bite_Front', die: 'Death' },
  fungolino: { m: 'mushroom_imp', h: 1.15, idle: 'Idle', walk: 'Walk', atk: 'Bite_Front', die: 'Death' },
  besouro:   { m: 'crab', h: 0.95, idle: 'Idle', walk: 'Walk', atk: 'Bite_Front', die: 'Death' },
  serpe:     { m: 'raptor', h: 1.35, idle: 'Velociraptor_Idle', walk: 'Velociraptor_Run', atk: 'Velociraptor_Attack', die: 'Velociraptor_Death', tint: { '*': 0xc8955a } },
  guardiao:  { m: 'orc_brute', h: 3.6, idle: 'Idle', walk: 'Walk', atk: 'Weapon', die: 'Death', tint: { Orc_Main: 0xc79a5c, Orc_Secondary: 0x8a5a32 } },
  // Kravenox mantém o visual original (kravenoxModel em kravenox.js)
};
// arte dos inimigos do RPG Kravenox (inimigos do livro)
const SPR_MOBS = {
  pompom:    { img: 'e_larva', h: 1.25 },
  zunzum:    { img: 'e_eco', h: 1.9, float: true },
  fungolino: { img: 'e_raizRast', h: 1.9 },
  besouro:   { img: 'e_larvaCristal', h: 1.5 },
  serpe:     { img: 'e_sombra', h: 1.2 },
  guardiao:  { img: 'e_semRosto', h: 5.2 },
  larva:     { img: 'e_larvaLonga', h: 1.7 },
  verme:     { img: 'e_larvaArmor', h: 1.9 },
  esfera:    { img: 'e_fragmento', h: 2.0, float: true },
  sentinela: { img: 'e_sentinela', h: 2.8 },
  kravenox:  { set: { kind: 'hero', base: 'k' }, px: 22 / 34 },        // o próprio Kravenox, gigante
  raizNegra: { img: 'e_raizRast', h: 2.4 }, ecoCinza: { img: 'e_eco', h: 2.2, float: true }, larvaCinza: { img: 'e_larvaLonga', h: 2.0 },
  sentinelaMuralha: { img: 'e_sentinela', h: 3.0 }, carrasco: { img: 'e_semRosto', h: 5.6 },
  memoriaAfogada: { img: 'e_eco', h: 2.6, float: true }, lumeErrante: { img: 'e_fragmento', h: 2.2, float: true }, raizRio: { img: 'e_raizRast', h: 3.2 }, soldadoMemoria: { img: 'e_sentinela', h: 3.3 }, guardaEspinhos: { img: 'e_sentinela', h: 3.6 }, guardiaoBrancoRio: { img: 'e_sentinela', h: 6.5 },
  raizSuspensa: { img: 'e_raizRast', h: 3.0 }, cristalVivo: { img: 'e_fragmento', h: 3.0 }, ecoCidade: { img: 'e_eco', h: 2.4, float: true }, sentinelaSubmersa: { img: 'e_sentinela', h: 3.2 }, larvaAbismo: { img: 'e_larvaLonga', h: 2.8 }, sombraFonte: { img: 'e_sombra', h: 6.5, float: true },
  maoPalida: { img: 'e_raizRast', h: 1.6 }, sussurro: { img: 'e_eco', h: 2.2, float: true }, damaSemOlhos: { img: 'e_eco', h: 2.7, float: true }, sombraVale: { img: 'e_sombra', h: 2.4, float: true }, guardaOssos: { img: 'e_sentinela', h: 3.0 }, primeiroGuardiao: { img: 'e_semRosto', h: 5.8 },
  caranguejo: { img: 'e_larva', h: 1.1 }, reiCaranguejo: { img: 'e_larva', h: 3.0 }, medusa: { img: 'e_eco', h: 1.8, float: true }, tartaruga: { img: 'e_larva', h: 1.4 }, serpenteOnda: { img: 'e_larvaLonga', h: 2.2 },
  larvaPernalta: { img: 'e_larvaLonga', h: 2.6 }, raizOssuda: { img: 'e_raizRast', h: 2.8 }, larvaCristal: { img: 'e_larvaLonga', h: 2.4 }, larvaAntiga: { img: 'e_larvaLonga', h: 2.8 }, memoria: { img: 'e_eco', h: 2.4, float: true }, guardiaoBranco: { img: 'e_semRosto', h: 5.4 },
};
function spriteMob(type, r) {
  const d = SPR_MOBS[type];
  const a = SpriteKit.actor(d.set || { kind: 'one', img: d.img }, { h: d.h, px: d.px, float: d.float });
  r.g.add(a.root); r.spr = a; r.h = a.h + (d.float ? 0.5 : 0); r.mats = []; r.lt = 0;
  r.anim = (m, t) => {
    const dt = Math.min(0.1, r.lt ? t - r.lt : 0); r.lt = t;
    a.update(dt, { face: m.face, moving: m.moving, atk: m.swing || 0, flash: m.flash > 0, fury: m.enraged, beam: m.beam, sleeping: m.sleeping });
  };
  return r;
}
function mobFromModel(type, r) {
  const d = MOB_MODELS[type], inst = ModelKit.instance(d.m, d.h);
  const holder = new THREE.Group(); holder.position.y = d.y || 0; holder.add(inst.root); r.g.add(holder);
  if (d.tint) for (const [mn, c] of Object.entries(d.tint)) { if (mn === '*') inst.mats.forEach(m => m.color.lerp(new THREE.Color(c), 0.5)); else inst.tint(mn, c); }
  r.mats = inst.mats.filter(m => m.emissive);
  r.inst = inst; r.h = d.h + (d.y || 0); r.def = d;
  r.lt = 0; r.lastSwing = 0;
  inst.play(d.idle);
  r.anim = (m, t) => {
    const dt = Math.min(0.1, r.lt ? t - r.lt : 0); r.lt = t;
    const sw = Math.max(m.swing || 0, m.roar > 0.3 ? 1 : 0);
    if (sw > 0.9 && r.lastSwing <= 0.9) inst.play(type === 'kravenox' && Math.random() < 0.5 ? d.atk2 : d.atk, { once: true, restart: true, speed: 1.3 });
    else if (sw <= 0.05) inst.play(m.moving ? d.walk : d.idle, { speed: m.moving ? 1.2 : 1 });
    r.lastSwing = sw;
    if (type === 'kravenox') inst.tint('Dragon_Main', m.enraged ? 0x5a1020 : 0x2c1a3c);
    inst.update(dt);
  };
  r.g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  return r;
}

// ---------------------------------------------------------------- NPCs
const NPCS = [
  { id: 'master', name: 'Mestra Odete', x: VIL.x + 7.2, z: VIL.z + 7.2, look: [0x9b4dca, 0x2b2b5a, 'flower'] },
  { id: 'healer', name: 'Irmã Celina', x: VIL.x - 7.2, z: VIL.z - 7.2, look: [0xffffff, 0xf2e6c9, 'veil'] },
  { id: 'shop', name: 'Mercador Bento', x: VIL.x + 7.2, z: VIL.z - 7.2, look: [0x7a5a2a, 0x5a3a1a, 'cap'] },
  { id: 'guard', name: 'Guarda Tobias', x: VIL.x + 40, z: VIL.z - 5, look: [0x6a6f7a, 0x333333, 'helm'] },
  { id: 'healer', name: 'Curandeira Samira', x: OAS.x - 4, z: OAS.z - 27, look: [0xf4f0e6, 0x1a1a1a, 'veil'] },
  { id: 'shop', name: 'Mercador Farid', x: OAS.x + 4, z: OAS.z - 21, look: [0xb5651d, 0x2a1a0a, 'turban'] },
  { id: 'watch', name: 'Vigia Morvan', x: CIT.x + 2, z: CIT.z - 16, look: [0x2a2430, 0x1a1a1a, 'helm'] },
  { id: 'healer', name: 'Curandeira Ilsa', x: CIT.x - 8, z: CIT.z + 2, look: [0x3a2848, 0xd8d8d8, 'veil'] },
  { id: 'shop', name: 'Mercador Dravo', x: CIT.x + 8, z: CIT.z + 3, look: [0x5a2a2a, 0x2a1a0a, 'cap'] },
  { id: 'smith', name: 'Ferreiro Doran', x: VIL.x - 15.08, z: VIL.z - 11.75, /* na frente da bigorna, dentro da ferraria (ferraria.js) */ look: [0x4a3a2a, 0x2a1a0a, 'cap'] },
  { id: 'guerra', name: 'Comandante Varek', x: VIL.x + 8, z: VIL.z - 15.5, look: [0x3a3a4a, 0x8a2a2a, 'helm'] },   // Guerra de Guildas (guerra.js)
  { id: 'arena', name: 'Mestre Brakus', x: VIL.x + 15, z: VIL.z - 9, look: [0x8a3a2a, 0x3a2a1a, 'helm'] },   // na frente do portão da Arena (arena.js)
  { id: 'templo', name: 'Estudiosa Ilka', x: VIL.x + 10, z: VIL.z - 10, look: [0x4a6a8a, 0x2a2a3a, 'cap'] },   // na frente da entrada do Templo (templo.js)
  { id: 'leilao', name: 'Pregoeiro Anselmo', x: VIL.x - 17.4, z: VIL.z + 6.4, raio: 4, alto: .36, look: [0x7a1828, 0x2a1a0a, 'cap'] },   // no palco do leilão (pregoeiro.js), a oeste da fonte
  { id: 'cartas', name: 'Cartomante Zaíra', x: VIL.x - 14.6, z: VIL.z + 12.2, look: [0x5a2a7a, 0x1a1030, 'veil'] },   // 31/12: 6 m longe do Quadro de Caça (estava a 2 m; o Rone: "afasta ela um pouco do quadro")
  { id: 'warp', city: 'solmira', name: 'Guia de Viagem Lúcio', x: VIL.x - 2, z: VIL.z + 13, look: [0x3a5a8a, 0x2a1a0a, 'cap'] },
  { id: 'warp', city: 'kharum', name: 'Guia de Viagem Nadira', x: OAS.x - 20, z: OAS.z - 12, look: [0xb5651d, 0x1a1a1a, 'veil'] },
  { id: 'warp', city: 'cidadela', name: 'Guia de Viagem Bram', x: CIT.x - 12, z: CIT.z - 6, look: [0x3a3442, 0x1a1a1a, 'helm'] },
  { id: 'elder', name: 'Anciã Zahra', x: OAS.x + 14, z: OAS.z - 14, look: [0x6c3483, 0xe0e0e0, 'veil'] },
  // Acampamento dos refugiados de Valdora
  { id: 'refugee', name: 'Arlen, o Refugiado', x: VCAMP.x + 5, z: VCAMP.z - 4, look: [0x5a4a3a, 0x2a1a0a, 'cap'] },
  { id: 'healer', name: 'Curandeira Wenna', x: VCAMP.x - 7, z: VCAMP.z + 1, look: [0xd8d0c0, 0x6a4a2a, 'veil'] },
  { id: 'shop', name: 'Mascate Iara', x: VCAMP.x + 4, z: VCAMP.z + 9, look: [0x8a5a2a, 0x2a1a0a, 'veil'] },
  { id: 'warp', city: 'acampamento', name: 'Guia de Viagem Tessa', x: VCAMP.x - 3, z: VCAMP.z + 8, look: [0x3a4a5a, 0x1a1a1a, 'cap'] },
  // Nosferatur: menino da Praia de Cômodo (pedido do Rone, nome escrito assim mesmo)
  { id: 'nosferatur', dsf: 'nosferatur', name: 'Nosferatur', crianca: true, x: PVILA.x - 3, z: PVILA.z + 4, look: [0x3a2a4a, 0x1a1a1a, 'cap'] },
  // Clareira de Lira (Floresta Morta)
  { id: 'lira', name: 'Lira', x: FCLAR.x - 4, z: FCLAR.z - 5, look: [0x2a2430, 0x0a0a0a, 'veil'] },
  { id: 'healer', name: 'Eremita Odila', x: FCLAR.x + 5, z: FCLAR.z - 4, look: [0xd8d0c0, 0x8a8a8a, 'veil'] },
  { id: 'shop', name: 'Mascate Corvo', x: FCLAR.x - 6, z: FCLAR.z + 4, look: [0x2a2a2a, 0x1a1a1a, 'cap'] },
  { id: 'warp', city: 'clareira', name: 'Guia de Viagem Ione', x: FCLAR.x + 1, z: FCLAR.z - 8, look: [0x3a4a5a, 0x1a1a1a, 'cap'] },
  { id: 'desafio', dsf: 'teodor', name: 'Andarilho Teodor', x: FCLAR.x + 7, z: FCLAR.z + 5, look: [0x4a3a2a, 0x6a6a6a, 'cap'] },
  // Praia de Cômodo (praia.js)
  { id: 'healer', name: 'Curandeira Marisa', x: PVILA.x + 4, z: PVILA.z - 7, look: [0xf0e8d8, 0x3a2a1a, 'veil'] },
  { id: 'shop', name: 'Peixeiro Bené', x: PVILA.x - 7, z: PVILA.z + 5, look: [0x3a6a8a, 0x2a1a0a, 'cap'] },
  { id: 'warp', city: 'praia', name: 'Guia de Viagem Davi', x: PVILA.x + 7, z: PVILA.z + 7, look: [0x3a4a5a, 0x1a1a1a, 'cap'] },
  { id: 'pescador', name: 'Pescador Zé do Mar', x: -508, z: PPIER.z + 5, look: [0x8a6a3a, 0x6a6a6a, 'cap'] },
  { id: 'faroleira', name: 'Faroleira Rosa', x: PFAROL.x + 9, z: PFAROL.z + 8, look: [0x2a3a6a, 0x5a3a2a, 'veil'] },
  // Vigília do Vale (Vale dos Mortos)
  { id: 'maren', name: 'Coveira Maren', x: VIGIL.x + 3, z: VIGIL.z - 5, look: [0x3a3a3a, 0x8a8a8a, 'veil'] },
  { id: 'healer', name: 'Curandeira Brisa', x: VIGIL.x - 5, z: VIGIL.z - 3, look: [0xe8e4dc, 0x6a4a2a, 'veil'] },
  { id: 'shop', name: 'Mascate Osvaldo', x: VIGIL.x - 4, z: VIGIL.z + 6, look: [0x4a3a2a, 0x2a2a2a, 'cap'] },
  { id: 'warp', city: 'vigilia', name: 'Guia de Viagem Tália', x: VIGIL.x + 6, z: VIGIL.z + 7, look: [0x3a4a5a, 0x1a1a1a, 'cap'] },
  { id: 'desafio', dsf: 'severo', name: 'Vigia Severo', x: VIGIL.x + 9, z: VIGIL.z - 1, look: [0x2a2a3a, 0x4a4a4a, 'helm'] },
  // Refúgio Suspenso (Cidade Submersa)
  { id: 'ilene', name: 'Náufraga Ilene', x: CREF.x + 4, z: CREF.z - 5, look: [0x5a6a8a, 0x8a8a9a, 'veil'] },
  { id: 'healer', name: 'Curandeira Nádia', x: CREF.x - 5, z: CREF.z - 4, look: [0xe8e4dc, 0x4a3a2a, 'veil'] },
  { id: 'shop', name: 'Mascate Teodoro', x: CREF.x - 5, z: CREF.z + 5, look: [0x4a3a5a, 0x2a2a2a, 'cap'] },
  { id: 'warp', city: 'refugio', name: 'Guia de Viagem Elói', x: CREF.x + 2, z: CREF.z + 8, look: [0x3a4a5a, 0x1a1a1a, 'cap'] },
  { id: 'ondina', name: 'Guardiã Ondina', x: MREF.x + 4, z: MREF.z - 5, look: [0x3a7a8a, 0xd8e8f0, 'veil'] },   // Rio das Memórias (criada para o jogo)
  { id: 'healer', name: 'Curandeira Iara', x: MREF.x - 5, z: MREF.z - 4, look: [0xe8f0f4, 0x3a5a6a, 'veil'] },
  { id: 'shop', name: 'Mascate Tobias do Rio', x: MREF.x - 5, z: MREF.z + 5, look: [0x2a4a5a, 0x1a1a1a, 'cap'] },
  { id: 'warp', city: 'margem', name: 'Guia de Viagem Caio', x: MREF.x + 2, z: MREF.z + 8, look: [0x3a5a6a, 0x1a1a1a, 'cap'] },
  { id: 'desafio', dsf: 'oren', name: 'Vidente Oren', x: CREF.x + 9, z: CREF.z + 1, look: [0x2a1a3a, 0x9a9aa8, 'veil'] },
  // mestres dos Desafios (desafios.js): caçadas e entregas longas com prêmios que só existem lá
  { id: 'desafio', dsf: 'ludivicki', name: 'Ludivicki', x: VIL.x + 8, z: VIL.z + 13, look: [0x3a7a4a, 0x2a1a0a, 'cap'] },   // amigo do Rone
  { id: 'desafio', dsf: 'ivanna', name: 'Caçadora Ivanna', x: VIL.x + 12, z: VIL.z + 2, look: [0x4a6a2a, 0x6a3a1a, 'cap'] },
  { id: 'desafio', dsf: 'zahir', name: 'Rivas', x: OAS.x + 9, z: OAS.z - 12, look: [0xc8a060, 0x1a1a1a, 'turban'] },
  { id: 'desafio', dsf: 'imperium', name: 'Imperio', x: CIT.x - 10, z: CIT.z + 12, look: [0x5a1a6a, 0xffcf40, 'helm'] },   // amigo do Rone
  { id: 'desafio', dsf: 'balhulk', name: 'Balhulk', x: VCAMP.x - 6, z: VCAMP.z + 9, look: [0x24408e, 0xd9a63a, 'helm'] },   // amigo do Rone (cavaleiro de crítico)
  { id: 'desafio', dsf: 'vex', name: 'Arauto Vex', x: CIT.x + 5, z: CIT.z + 10, look: [0x2a1a3a, 0x0a0a0a, 'helm'] },
  { id: 'desafio', dsf: 'skye', name: 'Skye', x: VCAMP.x - 8, z: VCAMP.z - 7, look: [0x2a1a2a, 0x1a1a1a, 'veil'] },   // amiga do Rone (Milena), assassina
  { id: 'desafio', dsf: 'temmer', name: 'Michel Temmer', x: FCLAR.x - 9, z: FCLAR.z - 1, look: [0x6a3a2a, 0x2a1a1a, 'cap'] },   // amigo do Rone (Diogo)
  { id: 'desafio', dsf: 'sacer', name: 'Will Sacer', x: VIGIL.x - 10, z: VIGIL.z - 3, look: [0xf0ecdc, 0xc8a050, 'cap'] },     // sacerdote
  { id: 'desafio', dsf: 'urakin', name: 'Urakin Star', x: CREF.x - 2, z: CREF.z - 10, look: [0x2a3a6a, 0xfff0a0, 'cap'] },
  { id: 'desafio', dsf: 'brigida', name: 'Velha Brígida', x: VCAMP.x + 2, z: VCAMP.z - 10, look: [0x5a5a5a, 0xd0d0d0, 'veil'] },
];
const NPC_SPR = { 'Guardiã Ondina': 'senhora', 'Curandeira Iara': 'aldea', 'Mascate Tobias do Rio': 'mascate', 'Guia de Viagem Caio': 'aldeao', 'Comandante Varek': 'aldeao', 'Mestre Brakus': 'estranho', 'Estudiosa Ilka': 'bibliotecario', 'Cartomante Zaíra': 'refugiada', 'Mestra Odete': 'ancia', 'Irmã Celina': 'senhora', 'Mercador Bento': 'mascate', 'Guarda Tobias': 'aldeao', 'Curandeira Samira': 'aldea', 'Mercador Farid': 'mascate', 'Vigia Morvan': 'estranho', 'Curandeira Ilsa': 'refugiada', 'Mercador Dravo': 'refugiado', 'Anciã Zahra': 'velha', 'Ferreiro Doran': 'refugiado', 'Guia de Viagem Lúcio': 'aldeao', 'Guia de Viagem Nadira': 'aldea', 'Guia de Viagem Bram': 'estranho', 'Caçadora Ivanna': 'aldea', 'Rivas': 'mascate', 'Arauto Vex': 'estranho', 'Velha Brígida': 'velha', 'Lira': 'refugiada', 'Eremita Odila': 'velha', 'Mascate Corvo': 'mascate', 'Guia de Viagem Ione': 'aldea', 'Andarilho Teodor': 'estranho', 'Nosferatur': 'aldeao', 'Curandeira Marisa': 'senhora', 'Peixeiro Bené': 'mascate', 'Guia de Viagem Davi': 'aldeao', 'Pescador Zé do Mar': 'aldeao', 'Faroleira Rosa': 'aldea', 'Coveira Maren': 'velha', 'Curandeira Brisa': 'senhora', 'Mascate Osvaldo': 'mascate', 'Guia de Viagem Tália': 'aldea', 'Vigia Severo': 'estranho', 'Náufraga Ilene': 'refugiada', 'Curandeira Nádia': 'senhora', 'Mascate Teodoro': 'mascate', 'Guia de Viagem Elói': 'aldeao', 'Vidente Oren': 'velha', 'Skye': 'refugiada', 'Michel Temmer': 'refugiado', 'Will Sacer': 'aldeao', 'Urakin Star': 'estranho', 'Ludivicki': 'aldeao', 'Imperio': 'estranho', 'Balhulk': 'aldeao' };
function spriteNPCs() {
  for (const n of NPCS) {
    if (typeof Povo3D !== 'undefined' && Povo3D.tem(n)) { Povo3D.prepara(n); continue; }   /* 24/12: gente de corpo inteiro (povo3d.js) */
    const a = SpriteKit.actor({ kind: 'dir', base: 's_' + (NPC_SPR[n.name] || 'aldeao') });
    for (const c of [...n.g.children]) if (c !== n.bang && c !== n.papel) n.g.remove(c);
    n.g.add(a.root); n.spr = a; n.face0 = n.g.rotation.y; n.bangY = a.h + 0.45;
  }
}
function upgradeNPCs() {
  for (const n of NPCS) {
    const [cloth, hair, hat] = n.look, fem = ['veil', 'flower'].includes(hat);
    const inst = ModelKit.instance(fem ? 'hooded_adventurer' : 'worker', 1.72);
    if (!inst) return;
    for (const c of [...n.g.children]) if (c !== n.bang && c !== n.papel) n.g.remove(c);
    if (fem) { inst.tint('DarkBrown', cloth); inst.tint('LightBrown', 0xe8d8b0); const sw = inst.obj.getObjectByName('Sword') || inst.mesh('Sword'); if (sw) sw.visible = false; }
    else { inst.tint('Shirt', cloth); inst.tint('Hair', hair); inst.tint('Pants', 0x4a3a2a); }
    inst.play(fem ? 'Idle' : 'Man_Idle');
    n.g.add(inst.root); n.inst = inst;
    inst.root.traverse(o => { if (o.isMesh) o.castShadow = true; });
  }
}
const NPC_UP = new THREE.Vector3(), _npcV = new THREE.Vector3();
function npcAcima(n, o, y) { n.g.getWorldPosition(_npcV); _npcV.addScaledVector(NPC_UP, y * n.g.scale.y); o.position.copy(n.g.worldToLocal(_npcV)); }
const MARKS = {};
function markTex(k) {
  if (MARKS[k]) return MARKS[k];
  const [t, col] = k.split(':'), c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  const live = col !== '#7a7a88';                       // novidade brilha; em andamento fica apagado
  if (live) {                                           // medalhão colorido com brilho, borda branca e sinal grande
    const r = x.createRadialGradient(64, 64, 20, 64, 64, 64); r.addColorStop(0, col + 'ff'); r.addColorStop(0.55, col + 'aa'); r.addColorStop(1, col + '00'); x.fillStyle = r; x.fillRect(0, 0, 128, 128);
    x.beginPath(); x.arc(64, 64, 40, 0, TAU); x.fillStyle = col; x.fill(); x.fillStyle = 'rgba(10,0,40,.35)'; x.fill(); x.lineWidth = 7; x.strokeStyle = '#fff'; x.stroke();
    const h = x.createLinearGradient(0, 24, 0, 104); h.addColorStop(0, 'rgba(255,255,255,.3)'); h.addColorStop(0.5, 'rgba(255,255,255,0)'); x.fillStyle = h; x.beginPath(); x.arc(64, 64, 36, 0, TAU); x.fill();
    x.font = 'bold 64px Verdana'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 8; x.strokeStyle = '#1a1020'; x.strokeText(t, 64, 68); x.fillStyle = '#fff'; x.fillText(t, 64, 68);
  } else { x.font = 'bold 84px Verdana'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 9; x.strokeStyle = '#000'; x.strokeText(t, 64, 68); x.fillStyle = col; x.fillText(t, 64, 68); }
  const tx = new THREE.CanvasTexture(c); tx.encoding = THREE.sRGBEncoding; return (MARKS[k] = tx);
}
const BEAM_G = new THREE.CylinderGeometry(0.35, 0.7, 9, 14, 1, true).translate(0, 4.5, 0), RING_G = new THREE.RingGeometry(0.7, 1.15, 32).rotateX(-Math.PI / 2);
function npcMark(n) {
  let k = '';
  if (n.hidden && Math.hypot(n.x - P.x, n.z - P.z) > 14) { if (n.markK !== 'h') { n.markK = 'h'; n.bang.visible = false; if (n.beam) n.beam.visible = n.ring.visible = false; } return; }
  const qm = typeof Quests !== 'undefined' ? Quests.mark(n) : null;
  if (qm) k = qm; else
  if (false) { }
  else if (n.id === 'farm') k = P.farmSeen ? '' : '!:#7dff9a';
  else if ((n.id === 'desafio' || n.id === 'nosferatur') && typeof Desafios !== 'undefined') k = Desafios.mark(n);
  else if (n.id === 'watch' && typeof Evo !== 'undefined') k = Evo.mark();
  const live = !!k && !k.endsWith('#7a7a88');
  if (n.beam && n.beam.visible) {                       // pulso do medalhão, coluna de luz e anel no chão
    const p = 1 + Math.sin(time * 5) * 0.12, d = Math.min(2.4, Math.max(1, Math.hypot(n.x - P.x, n.z - P.z) / 14));
    n.bang.scale.setScalar(1.9 * p * d); n.beam.material.opacity = 0.32 + Math.sin(time * 3) * 0.12; n.ring.rotation.y += 0.03; n.ring.scale.setScalar(1 + (time * 0.8 % 1) * 0.8); n.ring.material.opacity = 0.9 * (1 - time * 0.8 % 1);
  }
  if (n.markK === k) return; n.markK = k;
  n.bang.visible = !!k; if (k) { n.bang.material.map = markTex(k); n.bang.material.toneMapped = false; n.bang.material.fog = false; n.bang.material.transparent = true; n.bang.material.needsUpdate = true; n.bang.scale.setScalar(live ? 1.9 : 0.6); n.bang.renderOrder = 999; }
  if (live && !n.beam) {
    const am = () => somePerto(new THREE.MeshBasicMaterial({ transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, fog: false }));
    n.beam = new THREE.Mesh(BEAM_G, am()); n.ring = new THREE.Mesh(RING_G, am()); n.ring.position.y = 0.08; n.g.add(n.beam, n.ring);
  }
  if (n.beam) { n.beam.visible = n.ring.visible = live; if (live) { const c = new THREE.Color(k.split(':')[1]); n.beam.material.color.copy(c); n.ring.material.color.copy(c); } }
}
// o que cada NPC de serviço faz, em cima da cabeça (ideia do Ludi): 🧪 consumíveis e equipamentos, ❤️ cura, ⚒️ ferreiro, 🧭 viagem
const PAPEL = { guerra: '🏰', arena: '⚔️', templo: '🏛️', cartas: '🃏', shop: '🧪', healer: '❤️', smith: '⚒️', warp: '🧭', pescador: '🎣' };
// ícones pintados sobre a cabeça dos NPCs (nossos desde 31/12, scripts/icones/menu); o emoji fica só de reserva
const ICO_NPC = { '🧪': 'pocao', '❤️': 'coracao', '⚒️': 'bigorna', '🧭': 'mapa', '🎣': 'pesca', '🃏': 'cartas', '⚔️': 'espadas', '🏛️': 'templo', '🏰': 'castelo', '🧳': 'mala' }, ICO_NPC_T = {};
/* 23/12: marca de missão, ícone de NPC e coluna de luz vão sumindo quando estão colados na câmera (o "!" tapava metade da tela) */
function somePerto(m) {
  m.onBeforeCompile = sh => {
    sh.vertexShader = 'varying float vPerto;\n' + sh.vertexShader.replace(m.isSpriteMaterial ? 'gl_Position = projectionMatrix * mvPosition;' : '#include <project_vertex>', t => t + '\n vPerto = smoothstep(3.2, 6.5, -mvPosition.z);');
    sh.fragmentShader = 'varying float vPerto;\n' + sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n diffuseColor.a *= vPerto;');
  };
  m.customProgramCacheKey = () => 'somePerto'; return m;
}
function iconeSprite(em) {
  const nm = ICO_NPC[em];
  if (nm) {
    const t = ICO_NPC_T[nm] || (ICO_NPC_T[nm] = (() => { const t = new THREE.TextureLoader().load((window.GAME_BASE || '') + 'arte/npc/' + nm + '.webp'); t.encoding = THREE.sRGBEncoding; return t; })());
    const s = new THREE.Sprite(somePerto(new THREE.SpriteMaterial({ map: t, depthTest: true, fog: false, toneMapped: false, transparent: true }))); s.scale.setScalar(1.05); return s;
  }
  const c = document.createElement('canvas'); c.width = c.height = 96; const x = c.getContext('2d');
  x.fillStyle = 'rgba(16,10,24,.78)'; x.beginPath(); x.arc(48, 48, 44, 0, TAU); x.fill(); x.lineWidth = 5; x.strokeStyle = '#f2c86a'; x.stroke();
  x.font = '58px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(em, 48, 52);
  const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding;
  const s = new THREE.Sprite(somePerto(new THREE.SpriteMaterial({ map: t, depthTest: true, fog: false, toneMapped: false, transparent: true }))); s.scale.setScalar(1.0); return s;   // maior: antes não dava para ver qual era
}
function bangSprite() {
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
  x.font = 'bold 54px Verdana'; x.textAlign = 'center'; x.lineWidth = 6; x.strokeStyle = '#000'; x.strokeText('!', 32, 52); x.fillStyle = '#ffcf40'; x.fillText('!', 32, 52);
  const s = new THREE.Sprite(somePerto(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), depthTest: false, fog: false, toneMapped: false, transparent: true }))); s.scale.setScalar(0.6); return s;   // transparente: sem ele aparecia um quadrado em volta do medalhão
}
for (const n of NPCS) {
  const [cloth, hair, hat] = n.look;
  const g = new THREE.Group(); g.position.set(n.x, groundY(n.x, n.z), n.z); scene.add(g);
  if (n.crianca) g.scale.setScalar(0.62);                                       // criança: bem menor que os adultos
  g.rotation.y = Math.atan2(VIL.x - n.x, VIL.z - n.z) + (n.x > 0 ? Math.PI : 0);
  mesh(new THREE.CylinderGeometry(0.2, 0.36, 1.2, 10), toon(cloth), 0, 0.6, 0, g);
  mesh(new THREE.CylinderGeometry(0.18, 0.2, 0.25, 10), toon(cloth), 0, 1.3, 0, g);
  mesh(new THREE.SphereGeometry(0.17, 12, 10), SKIN, 0, 1.58, 0, g);
  mesh(new THREE.SphereGeometry(0.18, 12, 8, 0, TAU, 0, Math.PI / 2), toon(hair), 0, 1.6, -0.01, g);
  [-0.06, 0.06].forEach(x => mesh(new THREE.SphereGeometry(0.022, 6, 4), EYE, x, 1.58, 0.155, g, false));
  if (hat === 'veil') mesh(new THREE.ConeGeometry(0.28, 0.7, 10, 1, true), new THREE.MeshToonMaterial({ color: n.x > 0 ? 0x2a9d8f : 0xd9534f, side: THREE.DoubleSide }), 0, 1.5, -0.03, g);
  if (hat === 'cap') mesh(new THREE.CylinderGeometry(0.19, 0.2, 0.12, 10), toon(0xe0c060), 0, 1.74, 0, g);
  if (hat === 'helm') mesh(new THREE.SphereGeometry(0.2, 10, 8, 0, TAU, 0, Math.PI / 2), toon(0xaaaabb), 0, 1.62, 0, g);
  if (hat === 'turban') mesh(new THREE.TorusGeometry(0.15, 0.08, 8, 14), toon(0xf4d03f), 0, 1.72, 0, g).rotation.x = Math.PI / 2;
  if (hat === 'flower') for (let k = 0; k < 5; k++) mesh(new THREE.SphereGeometry(0.035, 6, 4), toon(0xff8ac0), 0.12 + Math.cos(k * TAU / 5) * 0.04, 1.72 + Math.sin(k * TAU / 5) * 0.04, 0.05, g, false);
  const bang = bangSprite(); bang.position.y = 2.3; g.add(bang); n.bang = bang; n.g = g;
  const pap = PAPEL[n.id]; if (pap) { const ps = iconeSprite(pap); ps.position.y = 2.75; g.add(ps); n.papel = ps; }   // ícone do que ele faz (🧪 loja, ❤️ cura...)
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  addOutline(g);
  addOb(n.x, n.z, n.id === 'smith' ? 0.95 : 1.6);   /* o Doran trabalha dentro da oficina: dá para entrar e andar em volta */
}

// ---------------------------------------------------------------- jogadora
const P = {
  name: 'Lyra', race: 'humano', cls: 'dancarina', gender: 'f', hair: 0, skin: 0,
  lv: 1, xp: 0, zeny: 60, statPts: 3, str: 3, agi: 3, vit: 3, int: 3, dex: 3, luk: 3,
  hp: 1, sp: 1, inv: { red: 5, blue: 1 }, x: VIL.x, z: VIL.z + 10, y: 0, vy: 0, face: Math.PI,
  skillLv: {}, skillPts: 0,
  atkCd: 0, attackAnim: 0, dance: 0, cast: 0, sit: false, dead: false, deadT: 0, regenT: 0, cds: {}, buffs: {},
  combo: 0, comboT: 0, best: 0, dashT: 0, dashCd: 0, home: 'solmira', quest: 0, qcount: 0, hurtT: 0,
};
const CLS = () => CLASSES[P.cls] || CLASSES.dancarina;
let SKILLS = [];
function refreshSkills() { SKILLS = [...CLS().skills, ...((typeof TIER_SKILLS !== 'undefined' && TIER_SKILLS[P.cls]) || []), ...((typeof EXTRA_SKILLS !== 'undefined' && EXTRA_SKILLS[P.cls]) || [])].map((s, i) => ({ ...s, key: String(i + 1), ...(s.mult && CLS().magic ? { magic: true } : {}) })); }   /* 26/12: golpe de mago é sempre de magia (cinco da Erya e um do Thornox batiam com o ataque físico, que neles é quase nada) */
const SK_MAX = 10;                 // até o 10 o ganho é inteiro; no caminho os pontos (1 por nível) não dão para tudo
/* 01/01/2027 (foto de um jogador com tudo no 10 e 34 pontos parados): os pontos que SOBRAM levam a habilidade do 11 ao 15. Só abre quando todas as que a pessoa já pode aprender estão
   no 10: assim ninguém gasta cedo num ganho menor e a força de quem está no caminho não muda. Do 11 em diante cada nível vale uma parte do que valia: SK_ALEM.dano para dano, cura e
   passivas; SK_ALEM.bonus para os reforços (fúria, bênção), que se multiplicam entre si. Duração, atordoar e tempo de invocação param no 10: senão um reforço ficaria ligado o tempo todo.
   Medido no nível 300 com todos os pontos no que mais rende: de 22% a 36% mais dano (com o ganho inteiro seria de 135% a 190%). Ver o ESTADO.md */
const SK_TOPO = 15, SK_ALEM = { dano: 0.4, bonus: 0.2 };
const skK = (L, f = SK_ALEM.dano) => L <= SK_MAX ? L - 1 : SK_MAX - 1 + (L - SK_MAX) * f;
function skPas(L) { return L <= SK_MAX ? L : SK_MAX + (L - SK_MAX) * SK_ALEM.dano; }
// passivas: soma de cada bônus × nível aprendido (sempre ligado)
function pas(k) { let v = (typeof Renascer !== 'undefined' && (k === 'hp' || k === 'sp')) ? Renascer.bonus(k) : 0; for (const s of SKILLS) if (s.type === 'passiva' && s.pas && s.pas[k] && tierOk(s)) v += s.pas[k] * skPas((P.skillLv && P.skillLv[s.id]) || 0); return v; }
const tierOk = s => s.fase ? typeof Degraus !== 'undefined' && Degraus.fase() >= s.fase : (s.tier || 0) <= (P.tier || 0);
const tierName = () => (typeof TIERS !== 'undefined' && TIERS[P.cls] ? TIERS[P.cls][P.tier || 0] : className(P.cls, P.gender));
refreshSkills();
// bônus de buffs: multiplicativos (atk, matk, aspd, speed) e aditivos (def, crit, poison, regen)
function bmul(k) { let v = 1 + (['atk', 'matk', 'aspd', 'speed'].includes(k) && typeof pas === 'function' ? pas(k) : 0); for (const id in P.buffs) { const m = P.buffs[id].mods; if (m && m[k] !== undefined) v *= m[k]; } return v; }
function badd(k) { let v = ['def', 'crit', 'regen'].includes(k) && typeof pas === 'function' ? pas(k) : 0; for (const id in P.buffs) { const m = P.buffs[id].mods; if (m && m[k] !== undefined) v += m[k]; } return v; }
const gearB = k => (typeof Vida !== 'undefined' ? Vida.gear(k) : 0) + (typeof Mascotes !== 'undefined' ? Mascotes.bonus(k) : 0);   // equipamentos + mascote que está junto
// vantagens da guilda (guilda.js): xp, cr, desc, hp, dano, drop
const gBon = k => (typeof Chapeus !== 'undefined' && running ? Chapeus.bonus(k) : 0) + (typeof Livro !== 'undefined' && Livro && running ? Livro.bonus(k) : 0) + (k === 'dano' && typeof Renascer !== 'undefined' ? Renascer.bonus('dano') : 0) + (typeof Poderes !== 'undefined' && running ? Poderes.v(k) : 0) + (typeof Vida !== 'undefined' && Vida.cartaBonus && running ? Vida.cartaBonus(k) : 0) + (typeof Guilda !== 'undefined' && running ? (Guilda.bonus()[k] || 0) : 0) + (typeof Guerra !== 'undefined' && running ? Guerra.bonus(k) : 0) + (typeof Comodos !== 'undefined' && running ? Comodos.bonus(k) : 0);   // + 🏠 Descansado (conforto da casa)   // + a Fortaleza (guilda que venceu a guerra)
/* caminhos de atributos (atributos.js, medido em 26/12, no ar em 27/12): VIT só aumentava 12% da resistência e custava um terço do dano, e do nível 110
   em diante o atributo principal valia menos que a DES, porque quase tudo vinha do equipamento. Agora cada ponto do principal dá +0,15% de dano e cada
   ponto de VIT dá +0,5% de vida, -0,2% de dano sofrido e +0,3% de cura, por cima do que já davam. Ninguém perde nada */
const PRINC = .0015;
const stats = {
  atk: () => { const c = CLS(); const main = c.dmg === 'dex' ? P.dex * 2 + P.str * 0.5 : P.str * 2 + P.dex * 0.5; return Math.round((6 + P.lv + main + P.luk * 0.3 + (c.magic ? 0 : gearB('pow'))) * bmul('atk') * (1 + gBon('dano')) * (c.magic ? 1 : 1 + PRINC * P[c.dmg])); },
  matk: () => Math.round((6 + P.lv + P.int * 3 + P.dex * 0.3 + (CLS().magic ? gearB('pow') : 0)) * bmul('matk') * (1 + gBon('dano')) * (CLS().magic ? 1 + PRINC * P.int : 1)),
  def: () => Math.floor(P.vit * 0.6) + badd('def') + gearB('def'),
  maxHp: () => Math.round(((80 + P.vit * 13 + P.lv * 11) * CLS().hp * (1 + 0.12 * (P.tier || 0)) + gearB('hp')) * (1 + gBon('hp')) * (1 + pas('hp')) * (1 + .005 * P.vit)),
  /* VIT também é casca: tira 0,2% do dano sofrido por ponto, até 25%; e cura melhor quem tem corpo: +0,3% por ponto, em você e no grupo */
  casca: () => 1 - Math.min(.25, .002 * P.vit),
  cura: () => 1 + .003 * P.vit,
  maxSp: () => Math.round(((25 + P.int * 7 + P.lv * 3) * CLS().sp + gearB('sp')) * (1 + pas('sp')) * (typeof Livro !== 'undefined' && Livro && running ? 1 + Livro.bonus('sp') : 1)),
  aspd: () => Math.max(0.2, CLS().aspd * (1 - P.agi * 0.009 - P.dex * 0.003)) / bmul('aspd') * (typeof Degraus !== 'undefined' ? Degraus.aspd() : 1) * (typeof Poderes !== 'undefined' ? Poderes.aspd() : 1),
  // recarga das habilidades (pedido do Wesley: "tipo a DEX servia pra isso" no Ragnarok): DEX tira 0,3% por ponto, INT 0,1%; no máximo 40% a menos
  cdMul: () => Math.max(0.6, 1 - P.dex * 0.003 - P.int * 0.001) * (typeof Poderes !== 'undefined' ? 1 - Poderes.v('recarga') : 1),
  speed: () => 6.2 * bmul('speed') * (typeof Degraus !== 'undefined' ? Degraus.vel() : 1) * (1 + gearB('spd') + (typeof Poderes !== 'undefined' ? Poderes.v('vel') : 0)) * (typeof Montaria !== 'undefined' ? Montaria.mult() : 1),
  flee: () => Math.min(0.6, 0.03 + P.agi * 0.011 + P.luk * 0.003 + pas('flee')),
  critBruto: () => CLS().crit + P.luk * 0.004 + badd('crit') + gearB('crit'),
  crit: () => Math.min(0.75, stats.critBruto()),
  /* 26/12: o crítico para em 75%, e do nível 110 em diante o equipamento já passa disso: a sobra era jogada fora (e carta de crítico não fazia nada).
     Agora cada 1% que passa do teto vira 0,3% de dano no golpe crítico */
  critSobra: () => Math.max(0, stats.critBruto() - 0.75) * 0.3,
};
// nível máximo 300 (era 200 até 11/12; o Rone subiu junto com as Fendas do Vazio). Como no Ragnarok, cada nível pesa bem mais que o anterior
const LV_MAX = 300;
const xpNeed = lv => Math.floor((40 + 25 * Math.pow(lv, 2.2)) * (1 + Math.max(0, lv - 30) / 15));   // do 30 em diante sobe mais devagar (no 79: ~4x)
// pontos de atributo: poucos por nível, e cada ponto custa mais quanto mais alto o atributo
// (do 1 ao 10 custa 1, do 11 ao 20 custa 2, do 21 ao 30 custa 3…), como no Ragnarok
const ptsNivel = lv => 2 + Math.floor(lv / 20);
const custoStat = x => 1 + Math.floor((x - 1) / 10);
const ptsTotais = (lv, tier) => { let t = 3; for (let l = 2; l <= lv; l++) t += ptsNivel(l); return t + 5 * (tier || 0); };

const QUESTS = [
  { mob: 'pompom', n: 5, txt: 'Derrote 5 Larvas da Essência nos Campos Dourados', xp: 60, zeny: 80, red: 3 },
  { mob: 'zunzum', n: 5, txt: 'Derrote 5 Ecos Famintos', xp: 120, zeny: 120, red: 4 },
  { mob: 'fungolino', n: 5, txt: 'Derrote 5 Raízes Rastejantes', xp: 220, zeny: 160, blue: 2 },
  { mob: 'besouro', n: 6, txt: 'Derrote 6 Larvas Cristalinas nas Areias Rubras', xp: 500, zeny: 300, red: 5 },
  { mob: 'serpe', n: 5, txt: 'Derrote 5 Sombras Errantes', xp: 900, zeny: 400, blue: 3 },
  { mob: 'guardiao', n: 1, txt: 'Derrote a Sentinela sem Rosto nas ruínas', xp: 2500, zeny: 1500, blue: 5 },
];

// ---------------------------------------------------------------- estado
let mobs = [], drops = [], fx = [], floaters = [], respawnQ = [], corpses = [];
let ambAcc = 0, stepAcc = 0;
let time = 0, running = false, zone = null, nearNpc = null, nearUse = null, dialogOpen = false;
const keys = {};
const camS = { yaw: Math.PI, pitch: 0.42, dist: 9, x: 0, y: 0, z: 0 };

const SPAWNS = [
  { type: 'pompom', n: 26, area: [-58, 14, -84, 84] }, { type: 'zunzum', n: 15, area: [-58, 14, -84, 84] },
  { type: 'fungolino', n: 25, area: [-40, 45, -84, 84] },
  { type: 'besouro', n: 24, area: [55, 145, -84, 84] }, { type: 'serpe', n: 17, area: [62, 145, -84, 84] },
  { type: 'guardiao', n: 1, at: RUIN },
  // Valdora
  { type: 'raizNegra', n: 20, area: [-125, -25, -730, -660] }, { type: 'ecoCinza', n: 17, area: [-70, 30, -790, -700] },
  { type: 'larvaCinza', n: 17, area: [-40, 120, -720, -665] }, { type: 'ecoCinza', n: 10, area: [-140, -60, -840, -740] },
  { type: 'sentinelaMuralha', n: 18, area: [VCITY.x - 26, VCITY.x + 26, VCITY.z - 26, VCITY.z + 26] }, { type: 'carrasco', n: 1, at: { x: VCITY.x, z: VCITY.z + 9 } },
  // Floresta Morta (níveis 40–55) e Templo da Primeira Raiz
  { type: 'larvaPernalta', n: 20, area: [330, 430, -800, -690] }, { type: 'raizOssuda', n: 15, area: [380, 470, -730, -660] },
  { type: 'larvaCristal', n: 19, area: [420, 530, -760, -680] }, { type: 'larvaAntiga', n: 20, area: [490, 590, -800, -700] },
  { type: 'memoria', n: 6, area: [534, 556, -864, -838] }, { type: 'memoria', n: 3, area: [541, 549, -834, -816] },
  { type: 'guardiaoBranco', n: 1, at: { x: FGUARD.x, z: FGUARD.z - 4 } },
  // Praia de Cômodo: só na beira do mar (longe da vila e do píer)
  { type: 'caranguejo', n: 10, area: [-528, -505, -872, -815] }, { type: 'caranguejo', n: 10, area: [-528, -505, -740, -655] },
  { type: 'medusa', n: 8, area: [-530, -514, -870, -812] }, { type: 'medusa', n: 6, area: [-530, -514, -745, -660] },
  { type: 'tartaruga', n: 6, area: [-526, -500, -860, -818] }, { type: 'tartaruga', n: 6, area: [-526, -500, -720, -660] },
  { type: 'serpenteOnda', n: 5, area: [-530, -505, -880, -862] }, { type: 'serpenteOnda', n: 5, area: [-530, -505, -680, -648] },
  { type: 'reiCaranguejo', n: 1, at: { x: -510, z: -690 } },
  // Vale dos Mortos (névoa e túmulos) e Ponte dos Mortos
  { type: 'maoPalida', n: 24, area: [770, 880, -790, -690] }, { type: 'sussurro', n: 20, area: [790, 930, -820, -700] },
  { type: 'damaSemOlhos', n: 17, area: [840, 960, -800, -670] }, { type: 'sombraVale', n: 17, area: [860, 980, -830, -760] },
  { type: 'guardaOssos', n: 6, area: [897, 903, -868, -840] }, { type: 'guardaOssos', n: 6, area: [870, 930, -834, -812] },
  { type: 'primeiroGuardiao', n: 1, at: { x: VGUARD.x, z: VGUARD.z } },
  // Cidade Submersa: cada ilha com os seus (o Refúgio, a primeira, fica tranquilo)
  { type: 'raizSuspensa', n: 10, area: [1126, 1154, -726, -698] }, { type: 'ecoCidade', n: 6, area: [1126, 1154, -726, -698] },
  { type: 'cristalVivo', n: 8, area: [1178, 1202, -812, -788] }, { type: 'sentinelaSubmersa', n: 6, area: [1178, 1202, -812, -788] },
  { type: 'cristalVivo', n: 6, area: [1236, 1264, -730, -702] }, { type: 'ecoCidade', n: 6, area: [1236, 1264, -730, -702] }, { type: 'larvaAbismo', n: 6, area: [1236, 1264, -730, -702] },
  { type: 'larvaAbismo', n: 5, area: [1290, 1310, -816, -796] }, { type: 'sentinelaSubmersa', n: 4, area: [1290, 1310, -816, -796] },
  { type: 'sombraFonte', n: 1, at: { x: 1306, z: -812 } },
  // Rio das Memórias (a Margem, a primeira, fica tranquila)
  { type: 'memoriaAfogada', n: 10, area: [1502, 1528, -716, -690] }, { type: 'lumeErrante', n: 6, area: [1502, 1528, -716, -690] },
  { type: 'memoriaAfogada', n: 6, area: [1508, 1532, -834, -810] }, { type: 'lumeErrante', n: 6, area: [1508, 1532, -834, -810] }, { type: 'raizRio', n: 5, area: [1508, 1532, -834, -810] },
  { type: 'raizRio', n: 7, area: [1580, 1608, -774, -746] }, { type: 'soldadoMemoria', n: 8, area: [1580, 1608, -774, -746] },
  { type: 'soldadoMemoria', n: 4, area: [1660, 1680, -770, -750] }, { type: 'guardaEspinhos', n: 7, area: [1658, 1680, -772, -748] },
  { type: 'guardiaoBrancoRio', n: 1, at: { x: 1676, z: -760 } },
  // 24/12: espécies novas (sempre no fim da lista: o número da linha é o que os aparelhos usam para dividir os bichos)
  { type: 'vermeDentes', n: 12, area: [118, 165, -44, 34] }, { type: 'servoPrimeiro', n: 13, area: [98, 142, -792, -720] },
  ...[[-6, -58], [-31, -52], [-10, -78], [-24, -49], [-3, -69]].map(([x, z]) => ({ type: 'esferica', n: 1, at: { x, z } })),
];
// bicho comum não nasce dentro de cidade (a área da Raiz Negra cobria o Acampamento de Valdora)
function naCidadeXZ(x, z) { const k = zoneOf(x, z), zn = ZONES[k]; if (!zn || !zn.town) return false; if (k === 'praia') return Math.hypot(x - PVILA.x, z - PVILA.z) < 24; if (k === 'kharum') return Math.hypot(x - OAS.x, z - OAS.z) < 28; return true; }   /* Kharum: a zona tem 34 m, mas as casas acabam antes; na beira o bicho achava que você estava na cidade e fugia (04/12) */   // a Praia é uma zona só: cidade é só a vila
function spawnMob(type, area, at) {
  const d = MOBDEF[type]; let x, z, t = 0;
  if (at) { x = at.x; z = at.z; }
  else do { x = rand(area[0], area[1]); z = rand(area[2], area[3]); t++; }
  while (t < 300 && (blocked(x, z, 1) || naCidadeXZ(x, z) || dRoad(x, z) < 4 || Math.hypot(x - P.x, z - P.z) < 18 || Math.hypot(x - OAS.x, z - OAS.z) < 34 || (type !== 'guardiao' && Math.hypot(x - RUIN.x, z - RUIN.z) < 16) || Math.hypot(x - LAIR.x, z - LAIR.z) < 26));
  const model = mobModel(type);
  model.g.position.set(x, groundY(x, z), z); scene.add(model.g);
  const lab = document.createElement('div'); lab.className = 'mlabel' + (d.boss ? ' boss' : d.alfa ? ' alfa' : '');
  lab.innerHTML = `<span>${d.name} <small>Nv ${d.lv}</small></span><i><b></b></i>`; $('labels').appendChild(lab);
  const m = { type, d, x, z, sx: x, sz: z, hp: d.hp, maxHp: d.hp, seed: rand(0, 10), state: 'idle', timer: rand(0, 3), tx: x, tz: z, stun: 0, atkCd: 1, flash: 0, face: rand(0, TAU), moving: false, model, lab, area, at };
  mobs.push(m); return m;
}

// ---------------------------------------------------------------- efeitos
const fxGeo = { dot: new THREE.OctahedronGeometry(0.07), ring: new THREE.RingGeometry(0.92, 1, 48) };
fxGeo.ring.rotateX(-Math.PI / 2);
// ponto redondo e macio para partículas (sem textura cada ponto vira um quadrado)
let _pontoTex = null;
function pontoTex() { if (_pontoTex) return _pontoTex; const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d'), r = g.createRadialGradient(16, 16, 0, 16, 16, 16); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.45, 'rgba(255,255,255,.6)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 32, 32); _pontoTex = new THREE.CanvasTexture(c); return _pontoTex; }
function burst(pos, color, n = 12, speed = 4, life = 0.7) { if (running && naoVisto()) return; if (Calma.cx) { n = Math.ceil(Calma.qtd(n) * .7); color = Calma.corDe(color); }
  for (let i = 0; i < n; i++) {
    const m = new THREE.Mesh(fxGeo.dot, new THREE.MeshBasicMaterial({ color, transparent: true }));
    m.position.copy(pos); scene.add(m);
    const a = rand(0, TAU), e = rand(-0.3, 1.2), s = rand(speed * 0.3, speed);
    fx.push({ m, v: new THREE.Vector3(Math.cos(a) * Math.cos(e) * s, Math.sin(e) * s + 2, Math.sin(a) * Math.cos(e) * s), life, max: life, kind: 'dot' });
  }
}
function ring(x, z, r, color, life = 0.5, y) { if (running && naoVisto()) return;
  const m = new THREE.Mesh(fxGeo.ring, new THREE.MeshBasicMaterial({ color, transparent: true, side: THREE.DoubleSide, depthWrite: false }));
  m.position.set(x, (y ?? groundY(x, z)) + 0.15, z); scene.add(m);
  fx.push({ m, life, max: life, kind: 'ring', r });
}
function slash(color) { if (running && naoVisto()) return;
  if (typeof VFX !== 'undefined') return VFX.arc(color, false);
  const geo = new THREE.RingGeometry(1.0, 2.6, 24, 1, -Math.PI * 0.45, Math.PI * 0.9);
  geo.rotateX(-Math.PI / 2);
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color, transparent: true, side: THREE.DoubleSide, depthWrite: false, opacity: 0.8 }));
  m.position.set(P.x, P.y + 1.0, P.z); m.rotation.y = P.face - Math.PI / 2; scene.add(m);
  fx.push({ m, life: 0.22, max: 0.22, kind: 'slash', own: geo });
}
const noteTex = ['♪', '♫', '♬'].map((ch, i) => {
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
  x.font = 'bold 50px serif'; x.textAlign = 'center'; x.fillStyle = ['#ff4fa3', '#ffcf40', '#4fd1ff'][i]; x.fillText(ch, 32, 50);
  return new THREE.CanvasTexture(c);
});
function notes(n = 3) {
  for (let i = 0; i < n; i++) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: noteTex[irand(0, 2)], transparent: true, depthWrite: false }));
    s.scale.setScalar(0.5); s.position.set(P.x + rand(-0.8, 0.8), P.y + rand(1.6, 2.2), P.z + rand(-0.8, 0.8)); scene.add(s);
    fx.push({ m: s, v: new THREE.Vector3(rand(-0.5, 0.5), rand(1, 1.6), rand(-0.5, 0.5)), life: 1.3, max: 1.3, kind: 'note' });
  }
}
function updateFx(dt) {
  for (const f of fx) {
    f.life -= dt; const a = Math.max(0, f.life / f.max);
    if (f.kind === 'dot') { f.v.y -= 9 * dt; f.m.position.addScaledVector(f.v, dt); f.m.material.opacity = a; f.m.rotation.x += dt * 8; }
    else if (f.kind === 'note') { f.m.position.addScaledVector(f.v, dt); f.m.material.opacity = a; }
    else if (f.kind === 'ring') { const s = f.r * (0.2 + (1 - a) * 0.8); f.m.scale.set(s, 1, s); f.m.material.opacity = a; }
    else if (f.kind === 'slash') { f.m.material.opacity = a * 0.85; f.m.position.set(P.x, P.y + 1.0, P.z); }
    if (f.life <= 0) { scene.remove(f.m); f.m.material.dispose(); if (f.own) f.own.dispose(); }
  }
  fx = fx.filter(f => f.life > 0);
}
const _p = new THREE.Vector3();
function toScreen(x, y, z) {
  _p.set(x, y, z).project(camera);
  return { x: (_p.x + 1) / 2 * VW, y: (1 - _p.y) / 2 * VH, vis: _p.z < 1 && Math.abs(_p.x) < 1.2 && Math.abs(_p.y) < 1.2 };
}
// ✨ nome da magia em cima da cabeça de quem soltou (pedido do Rone)
function falaMagia(x, y, z, txt) { floater(x, y, z, txt, 'magia'); }
/* 25/12 (vídeo do Ludi: nome de golpe, SP, vida e dano escritos uns por cima dos outros): um nome de golpe por vez, a poção do automático não
   escreve a cada gole, e os números do mesmo instante abrem em leque */
const FLU = { sp: -9, heal: -9, t: -9, k: 0 };
/* número de dano curto: 343 mil, 50,7 mi, 1,2 bi */
const danoTxt = n => n < 1e5 ? String(n) : n < 1e6 ? Math.round(n / 1e3) + ' mil' : n < 1e9 ? (n / 1e6).toFixed(n < 1e8 ? 1 : 0).replace('.', ',').replace(/,0$/, '') + ' mi' : (n / 1e9).toFixed(1).replace('.', ',').replace(/,0$/, '') + ' bi';
function floater(x, y, z, txt, cls) { if (running && naoVisto()) return; const c = cls || '', dano = typeof txt === 'number' && (c === '' || c === 'crit' || c === 'mag');
  /* 01/01 (o Ludi: "muita poluição visual"): os golpes que caem juntos no mesmo bicho viram um número só, somado */
  if (dano) { const v = Calma.jeito === 'cheio' ? null : floaters.find(f => f.n && f.t < .24 && Math.abs(f.ox - x) < .9 && Math.abs(f.oz - z) < .9); if (v) { v.n += txt; if (c === 'crit') v.el.className = 'dmg crit'; v.el.textContent = danoTxt(v.n); return; } }
  if (c === 'magia') { const v = floaters.find(f => f.c === 'magia' && f.t < 0.9 && Math.hypot(f.x - x, f.z - z) < 2.5); if (v) { v.el.textContent = txt; v.x = x; v.y = y; v.z = z; v.t = 0; return; } }
  else if ((c === 'sp' || c === 'heal') && String(txt)[0] === '+') { if (time - FLU[c] < (c === 'sp' ? 4 : 1.2)) return; FLU[c] = time; }
  if (time - FLU.t > 0.25) FLU.k = 0; else FLU.k++; FLU.t = time; const k = FLU.k, leque = k ? ((k % 2 ? 1 : -1) * Math.ceil((k % 6) / 2)) * 0.62 : 0, yaw = typeof camS !== 'undefined' ? camS.yaw : 0;
  if (floaters.length >= (Calma.jeito === 'cheio' ? TOUCH ? 13 : 30 : Calma.jeito === 'suave' ? TOUCH ? 9 : 14 : 6)) { const v = floaters.shift(); if (v) v.el.remove(); }
  const el = document.createElement('div'); el.className = 'dmg ' + c; el.textContent = dano ? danoTxt(txt) : txt;
  $('labels').appendChild(el); floaters.push({ el, c, n: dano ? txt : 0, ox: x, oz: z, x: x + leque * Math.cos(yaw) + rand(-0.12, 0.12), y: y + (k % 3) * 0.32, z: z - leque * Math.sin(yaw), t: 0 });
}

// ---------------------------------------------------------------- UI helpers
// 💬 tocar nas mensagens abre o quadro grande para ler as de trás (pedido do Rone); tocar de novo (ou fora) fecha
setTimeout(() => {
  const c = $('chat'); if (!c || c.dataset.grande) return; c.dataset.grande = 1;
  let t0 = 0, y0 = 0;
  c.addEventListener('pointerdown', e => { t0 = performance.now(); y0 = e.clientY; e.stopPropagation(); });
  c.addEventListener('pointerup', e => { if (performance.now() - t0 > 350 || Math.abs(e.clientY - y0) > 10) return; const abre = !c.classList.contains('grande'); c.classList.toggle('grande', abre); Audio8.sfx('click'); c.scrollTop = c.scrollHeight; });
  document.addEventListener('pointerdown', e => { if (c.classList.contains('grande') && !c.contains(e.target) && !e.target.closest('.enc-btn,.enc')) c.classList.remove('grande'); }, true);
}, 1500);
// 💡 quem tem habilidade ativa e nunca usou (o Balhulk achava que eram passivas): uma dica durante a caçada
setInterval(() => {
  if (typeof running === 'undefined' || !running || P.usouSkill || P.dicaSkill2 || dialogOpen) return;
  const ativas = SKILLS.filter(sk => (P.skillLv[sk.id] || 0) > 0 && sk.type !== 'passiva'); if (!ativas.length) return;
  const zn = ZONES[zoneOf(P.x, P.z)]; if (!zn || zn.town || !mobs.some(m => !m.dead && Math.hypot(m.x - P.x, m.z - P.z) < 15)) return;
  P.dicaSkill2 = 1; banner('💡 USE AS SUAS HABILIDADES'); log(`💡 Você tem <b>${ativas.map(sk => sk.icon + ' ' + sk.name).join(', ')}</b>, mas ainda não usou. Elas <b>não são automáticas</b>: toque no ícone na <b>barra de baixo</b> (ou tecla 1 a 8). Fazem muito mais dano que o ataque normal!`, 'gold');
}, 20000);
// 🎨 o emoji do começo da linha vira o ícone pintado do jogo, quando existe um (pedido do Rone, 04/12)
// ícone pintado pequeno (arte/ui, feitos em scripts/icones/menu), para usar no lugar de emoji nas janelas
function uiIc(n, cls = 'ui-ic') { return `<img class="${cls}" src="${(window.GAME_BASE || '')}arte/ui/${n}.webp" alt="">`; }
const UI_TAB = { tudo: 'inv_tudo', arma: 'inv_armas', roupa: 'inv_roupas', equip: 'inv_equip', mat: 'inv_material', carta: 'inv_cartas', uso: 'inv_usaveis', sitio: 'inv_sitio', missao: 'btn_missoes2', mascote: 'ic_pegada' };
const LOG_IC = { /* folha E (07/12) e ícones que já existiam */ '✨': 'ic_faisca', '🔥': 'ic_chama', '🎤': 'ic_trombeta', '📢': 'ic_trombeta', '⚗': 'ic_alambique', '⚠': 'ic_aviso', '🏠': 'ic_casa', '⚒': 'ic_forja', '🔨': 'ic_forja', '🚫': 'ic_proibido', '💧': 'ic_gota', '📦': 'ic_caixote', '💔': 'ic_coracao_partido', '🚪': 'ic_porta', '🗿': 'ic_estatua', '🗡': 'ic_adaga', '⚖': 'ic_balanca', '🪝': 'ic_anzol', '🌱': 'ic_broto', '🔮': 'ic_bola_cristal', '💰': 'ic_moedas', '🐦': 'ic_passaro', '📌': 'ic_alfinete', '✅': 'ic_selo', '♻': 'ic_ciclo', '🪤': 'ic_isca', '🃏': 'inv_cartas', '🐛': 'ic_verme', '🗼': 'dg_torre', '🏛': 'dg_templo', '🏪': 'btn_loja', '🤝': 'btn_trocar', '🏰': 'ic_guilda', '🤖': 'ic_engrenagem', '📅': 'btn_tarefas', '🎟': 'ic_bilhete', '👂': 'ic_orelha', '🌙': 'ic_lua', '🎁': 'ic_presente', '📨': 'ic_carta', '✉️': 'ic_carta', '🐾': 'ic_pegada', '📖': 'ic_livro', '📚': 'ic_livro', '🌍': 'ic_globo', '💬': 'btn_chat', '👥': 'btn_grupo', '🛡️': 'ic_guilda', '🏆': 'ic_trofeu', '💀': 'ic_caveira', '☠️': 'btn_kvx', '☠': 'btn_kvx', '📜': 'btn_missoes2', '🧭': 'ic_mapa', '⚙️': 'ic_engrenagem', '⚙': 'ic_engrenagem', '👑': 'ic_coroa', '🔔': 'ic_sino', '📣': 'ic_sino', '🎒': 'btn_bag', '⚔️': 'ic_espadas', '⭐': 'btn_evo', '💝': 'btn_amigos' };
const LOG_RE = new RegExp('^(' + Object.keys(LOG_IC).sort((a, b) => b.length - a.length).join('|') + ')\\uFE0F?\\s*');
function log(html, cls = '') {
  html = String(html).replace(LOG_RE, (t, e) => `<img class="log-ic" src="${(window.GAME_BASE || '')}arte/ui/${LOG_IC[e]}.webp" alt="">`);
  const el = document.createElement('div'); el.className = 'line ' + cls; el.innerHTML = html;
  const c = $('chat'), noFim = !c.classList.contains('grande') || c.scrollHeight - c.scrollTop - c.clientHeight < 40; c.appendChild(el); while (c.children.length > 250) c.removeChild(c.firstChild); if (noFim) c.scrollTop = c.scrollHeight;   // aberto e lendo as antigas: não pula para o fim
}
function banner(txt) { const b = $('banner'); b.textContent = txt; if (typeof pintaEmojis === 'function') pintaEmojis(b); b.classList.remove('show'); void b.offsetWidth; b.classList.add('show'); }
function judge(txt, cls) { const j = $('judge'); j.textContent = txt; j.className = cls; void j.offsetWidth; j.classList.add('pop'); }

// ---------------------------------------------------------------- ritmo
function rhythm() {
  const b = Audio8.beat();
  if (!b || !Audio8.musicOn) return { k: 1, grade: null };
  if (b.offset < 0.085) return { k: 1.6, grade: 'perfect' };
  if (b.offset < 0.15) return { k: 1.2, grade: 'good' };
  return { k: 1, grade: 'miss' };
}
function applyRhythm(r) {
  if (r.grade === 'perfect') { P.combo++; P.comboT = 3; judge('PERFEITO!', 'perfect'); ring(P.x, P.z, 1.6, 0xffcf40, 0.35); }
  else if (r.grade === 'good') { P.comboT = 3; judge('BOM', 'good'); }
  else if (r.grade === 'miss') { if (P.combo >= 3) log(`Combo de ${P.combo} perdido!`, 'bad'); P.combo = 0; judge('fora do ritmo', 'miss'); }
  P.best = Math.max(P.best, P.combo);
  return r.k * (1 + Math.min(1, P.combo * 0.05));
}

// ---------------------------------------------------------------- combate
function dmgMob(m, base, crit, magic, color) {
  if (m.dead) return 0;
  if (m.isPeer) return PvP.hit(m, base, crit);
  if (P.visita) { floater(m.x, groundY(m.x, m.z) + 1, m.z, 'Visita', 'miss'); if (time > (dmgMob.av || 0)) { dmgMob.av = time + 8; log('👁️ Você está <b>de visita</b>: os mortos não te enxergam e os seus golpes atravessam. A caçada nas Catacumbas começa no nível 110.', 'sys'); } P.caca = null; return 0; }
  if (m.invul) { floater(m.x, groundY(m.x, m.z) + 1, m.z, 'Imune', 'miss'); return 0; }      // Verme debaixo da terra
  // 🛡️ pedido do Balhuk: puxava o bicho para fora, ele parava no limite e morria de longe sem reagir.
  // Bicho voltando para casa não toma dano (desvia), como nos MMOs: quando chega, está curado.
  if (m.state === 'return' && m.esquiva && (m.retT || 0) < 5 && !(m.nid && typeof Partilha !== 'undefined' && !Partilha.meu(m)) && m.towerFloor === undefined && !m.d.world) {   /* só nos primeiros 5 s da volta e só no bicho que este jogo controla (o da Lady ficava 'voltando' para sempre: Desviou sem parar) */ if (m.desvT && time - m.desvT < 15) m.semDano = time; m.desvT = time; if (P.caca === m) P.caca = null; if (P.alvo === m) P.alvo = null;   /* bicho desviando: o AUTO larga e procura outro (Rone 08/12: ficava parado batendo nele e gastava o offline) */ if (time - (m.evadeT || 0) > 0.6) { m.evadeT = time; floater(m.x, groundY(m.x, m.z) + 1.4, m.z, 'Desviou', 'miss'); } return 0; }
  // monstro comum bem mais fraco que você cai mais rápido (lv 62 contra lv 12: golpe 3x). Chefe, mini e chefe de campo não.
  const gapLv = !m.d.boss && !m.d.mini && !m.d.field && !m.d.alfa ? Math.max(0, P.lv - (m.d.lv || 1)) : 0;
  if (typeof Degraus !== 'undefined') base = Degraus.dano(m, base);   /* 👣 poderes das evoluções (degraus.js) */
  if (typeof Poderes !== 'undefined') base = Poderes.dano(m, base);   /* ⚡ relíquias, conjuntos e cartas fundidas (poderes.js) */
  let dmg = Math.max(1, Math.round(base * (1 + Math.min(2, gapLv * 0.04)) * rand(0.9, 1.1) - m.d.def * (magic ? 0.4 : 1) * (typeof Poderes !== 'undefined' ? 1 - Poderes.v('perfura') : 1)));
  if (crit) dmg = Math.round(dmg * (1.8 + stats.critSobra() + (typeof Poderes !== 'undefined' ? Poderes.v('critDano') : 0)));
  if (m.d.facLado && typeof Faccoes !== 'undefined' && Faccoes.lado() === m.d.facLado) { floater(m.x, groundY(m.x, m.z) + m.model.h, m.z, 'É o seu protetor!', 'miss'); return 0; }   /* ⚔️ ninguém bate no protetor do próprio lado */
  if (m.devora) dmg = Math.max(1, Math.round(dmg * Devorador.escudo(dmg)));   /* 🌑 a carapaça do Devorador */
  /* 🪤 captura ligada (mascotes.js): o golpe para em 5% da vida, venha de onde vier (espinhos, insígnias, companheiros), para o bicho não morrer */
  if (typeof Mascotes !== 'undefined' && Mascotes.cap) { dmg = Mascotes.segura(m, dmg); if (!(dmg > 0)) { m.flash = 0.12; m.state = 'chase'; m.lastHit = time; return 0; } }
  if (typeof Bots !== 'undefined' && Bots.dentro) Bots.mede(dmg);   /* 🤖 os bots do grupo batem perto do que você bate */
  m.hp -= dmg; m.flash = 0.12; m.state = 'chase'; m.lastHit = time; Som.golpe(m, crit, magic);
  if (m.type === 'vermeColosso' && typeof Verme !== 'undefined') Verme.addDmg(dmg);
  if (m.type === 'kravenox') { Kvx.addDmg(dmg); if (typeof Desafios !== 'undefined') Desafios.danoKvx(dmg); }
  if (m.d.facLado && typeof ArenaFac !== 'undefined') ArenaFac.addDmg(m, dmg);
  if (m.tmvp) TerrasMvp.bate(m, dmg); else if (m.d.field && typeof Chefes !== 'undefined') Chefes.addDmg(dmg);
  if (typeof Ranking !== 'undefined') Ranking.dano(dmg);
  if (typeof Tarefas !== 'undefined') Tarefas.evento('dano', dmg);                // 🏆 dano da corrida (masmorras, Templo, Torre, Abismo)
  floater(m.x, groundY(m.x, m.z) + m.model.h, m.z, dmg, crit ? 'crit' : magic ? 'mag' : '');
  const rb = pas('roubo') + (typeof Poderes !== 'undefined' ? Poderes.v('roubo') : 0); if (rb > 0 && !P.dead) P.hp = Math.min(stats.maxHp(), P.hp + dmg * rb);      // passiva de roubo de vida
  Audio8.sfx(crit ? 'crit' : 'hit');
  _p.set(m.x, groundY(m.x, m.z) + m.model.h * 0.5, m.z);
  burst(_p.clone(), color ?? (crit ? 0xffcf40 : 0xffffff), crit ? 10 : 5, 3, 0.4);
  if (!magic && badd('poison') > 0) poison(m, stats.atk() * 0.3, 5);
  Calma.meu(() => { if (typeof Degraus !== 'undefined') Degraus.golpeou(m, base, crit); if (typeof Poderes !== 'undefined') Poderes.golpeou(m, dmg, crit); });
  if (m.nid && typeof Partilha !== 'undefined') { Partilha.dano(m, dmg); if (m.hp <= 1 && !m.morrendo) m.morrendo = time; m.hp = Math.max(1, m.hp); return dmg; }
  if (m.hp <= 0) killMob(m);
  return dmg;
}
/* 🤖 31/12: golpe de um bot do grupo (bots.js). Não é golpe da pessoa: não rouba vida, não envenena, não dispara relíquia nem carta e não conta no recorde de dano */
function dmgAjudante(m, base, cor) {
  if (m.dead || m.invul || m.isPeer) return 0; const dmg = Math.max(1, Math.round(base)); m.hp -= dmg; m.flash = 0.12; m.lastHit = time; if (m.state !== 'chase') m.state = 'chase';
  if (Math.hypot(m.x - P.x, m.z - P.z) < 24) { floater(m.x, groundY(m.x, m.z) + m.model.h, m.z, dmg, 'ajuda'); burst(new THREE.Vector3(m.x, groundY(m.x, m.z) + m.model.h * 0.5, m.z), cor ?? 0xffffff, 3, 2.4, 0.3); }
  if (m.nid && typeof Partilha !== 'undefined') { Partilha.dano(m, dmg, true); if (m.hp <= 1 && !m.morrendo) m.morrendo = time; m.hp = Math.max(1, m.hp); return dmg; }
  if (m.hp <= 0) killMob(m); return dmg;
}
/* 26/12: cada golpe novo zerava o relógio, e quem batia mais de uma vez por segundo nunca queimava nem envenenava ninguém.
   Agora o relógio continua de onde estava e vale a queimadura mais forte */
function poison(m, dps, t) { if (m.dead) return; const o = m.dot && m.dot.t > 0 ? m.dot : null; m.dot = { dps: Math.max(dps, o ? o.dps : 0), t: Math.max(t, o ? o.t : 0), acc: o ? o.acc : 0 }; }
function killMob(m, o = {}) {
  m.dead = true; mobs = mobs.filter(o => o !== m);
  burst(new THREE.Vector3(m.x, groundY(m.x, m.z) + 0.6, m.z), m.d.boss ? 0xffcf40 : 0xffe0f0, m.d.boss ? 70 : 18, m.d.boss ? 9 : 4, 0.9);
  Som.bicho(m, 'morre'); if (m.d.boss) Audio8.sfx('boom');
  m.lab.remove();
  if (m.model.inst) { m.model.inst.play(m.model.def.die, { once: true, restart: true }); corpses.push({ g: m.model.g, inst: m.model.inst, t: 1.6 }); }
  else if (m.model.spr) corpses.push({ g: m.model.g, spr: m.model.spr, face: m.face, t: 1.1 });
  else if (m.model.m3) corpses.push({ g: m.model.g, m3: m.model.body, t: 1.0 });
  else scene.remove(m.model.g);
  Calma.meu(() => { if (typeof Degraus !== 'undefined') Degraus.caiu(m); if (typeof Poderes !== 'undefined' && !o.leech && !m.d.objeto) Poderes.caiu(m); });
  if (typeof Ninho !== 'undefined' && Ninho) Ninho.caiu(m, o);   /* 🪹 o que restou das irmãs da ave */
  if (typeof Reliquias !== 'undefined' && !o.leech && !m.d.objeto) Reliquias.caiu(m, o);   /* 🏺 cada chefe tem a sua relíquia */
  if (typeof Arsenal !== 'undefined' && Arsenal && !o.leech && !m.d.objeto) Arsenal.caiu(m, o);   /* 🔥 Brasas Ancestrais dos chefes */
  if (o.semPremio) return;                                              // morreu na mão de outro jogador
  if (m.aoMorrer) m.aoMorrer(m);                                        /* 🧱 jogos.js: solta moedas */
  if (m.d.objeto) return;                                               /* objeto quebrado não dá XP nem conta como bicho */
  if (!o.leech && (m.type === 'cataRei' || m.type === 'cataGuardiao') && typeof Net !== 'undefined' && Net.send) Net.send({ t: 'mvpmorte', id: 'cx:' + m.type, nome: m.d.name });   // 👑 painel de MVP: quem derrubou
  if (o.leech) {                                                        // 🍼 carona do grupo (leech): proporcional à diferença de nível
    // quanto mais abaixo de quem matou, mais rápido sobe (para encostar), mas sem virar elevador:
    // 11 níveis abaixo: até 0,45% de um nível por bicho · 20 abaixo: 0,9% · 40 abaixo: 1,9% · 60+ abaixo: 2,9% (teto 3%)
    const gap = Math.max(11, (o.lvK || P.lv + 11) - P.lv), pct = Math.min(0.03, 0.004 + (gap - 10) * 0.0005);
    const xp = Math.max(1, Math.round(Math.min(m.d.xp * 0.6, xpNeed(P.lv) * pct) * (1 + gBon('xp'))));
    if (!P.leechAviso3) { P.leechAviso3 = 1; log('🍼 <b>Carona no grupo:</b> quando alguém bem mais forte do seu grupo mata <b>perto</b> de você, você ganha XP: quanto maior a diferença de nível, mais você ganha. E o bicho <b>conta nas suas missões</b> e no bestiário, mas só se você estiver lá junto, no mapa. Itens e coroas só para quem mata.', 'gold'); }
    log(`🍼 +${xp} XP de carona${o.de ? ` (${o.de} derrotou ${m.d.name})` : ''}`, 'xp');
    P.kills = (P.kills || 0) + 1; if (typeof Tarefas !== 'undefined') Tarefas.evento('mata');
    if (typeof Vida !== 'undefined') Vida.onKill(m); if (typeof Quests !== 'undefined') Quests.onKill(m); if (typeof Evo !== 'undefined') Evo.onKill(m); if (typeof Desafios !== 'undefined') Desafios.onKill(m);
    const q = QUESTS[P.quest]; if (q && q.mob === m.type && P.qcount < q.n) { P.qcount++; if (P.qcount === q.n) log(`📜 Missão concluída! Volte à <b>Mestra Odete</b>.`, 'gold'); }
    gainXp(xp); return;
  }
  if (!o.ajuda || o.ajuda >= 0.25 || o.grupo) { P.kills = (P.kills || 0) + 1; if (typeof Trajes !== 'undefined') Trajes.kill(); }
  if (m.castelo && typeof Castelo !== 'undefined') Castelo.onKill(m);
  if (typeof Tarefas !== 'undefined' && (!o.ajuda || o.ajuda >= 0.25 || o.grupo)) { Tarefas.evento('mata'); if (m.d.boss || m.d.mini || m.d.alfa || m.d.field || m.towerGuard) Tarefas.evento('chefe'); }   // 📅 tarefas
  if (o.ajuda) {                                                       // ajudou a matar: XP pela parte do dano (e conta na missão se foi boa parte)
    const dif = P.lv - m.d.lv, pen = o.grupo && !m.d.semPen ? (dif > 8 ? 0.3 : dif > 5 ? 0.6 : 1) : 1;   // no grupo vale o mesmo desconto de nível de quem matou
    const xp = Math.max(1, Math.round(m.d.xp * o.ajuda * pen * (1 + gBon('xp')))); if (typeof Guilda !== 'undefined') Guilda.contribuir(xp);
    log(o.grupo ? `👥 O grupo derrotou <b>${m.d.name}</b>! +${xp} XP <small>(dividido entre ${o.n || 2}${o.w < 1 ? ', menos pela diferença de nível' : ''})</small>` : `🤝 <b>${m.d.name}</b> caiu com a sua ajuda! +${xp} XP`, 'xp'); gainXp(xp);
    if (o.ajuda >= 0.25 || o.grupo) { if (typeof Quests !== 'undefined') Quests.onKill(m); if (typeof Evo !== 'undefined') Evo.onKill(m); if (typeof Desafios !== 'undefined') Desafios.onKill(m); }
    return;
  }
  drops.push(makeDrop('zeny', Math.round(irand(...m.d.zeny) * (1 + gBon('cr'))), m.x, m.z));
  const dropMul = bmul('drop') * (m.plundered && time - m.plundered < 3 ? 1.8 : 1) * (1 + gBon('drop')) * (typeof Eventos !== 'undefined' ? Eventos.mult('drop') : 1) * (typeof Faccoes !== 'undefined' ? Faccoes.bonus() : 1);   // ⚡ Hora Dourada e ⚖️ lado vencedor
  const bc = typeof Vida !== 'undefined' && Vida.bonusCarta ? Vida.bonusCarta(m.type) : 1;          // nível de caça do bestiário: carta um pouco mais fácil
  const repartir = typeof Grupo !== 'undefined' && Grupo.repartidor && !m.d.alfa && !m.boneco ? (m.cata ? cataSorteio(m) : Grupo.repartidor(m)) : null;   // também nos monstros de evento (só do meu jogo)   // 🎁 em grupo: um item para cada, na vez de cada um
  for (const [it, ch] of m.d.drops) if (Math.random() < ch * dropMul * (it.startsWith('carta_') ? bc * (1 + (typeof Poderes !== 'undefined' ? Poderes.v('carta') : 0)) : 1) * (ch < 0.05 && typeof Desafios !== 'undefined' && Desafios.falta && Desafios.falta(it) ? 2 : 1)) {
    const para = repartir ? repartir() : null;
    const id2 = it.startsWith('carta_') && typeof Vida !== 'undefined' && Vida.tierCarta ? Vida.tierCarta(it) : it;      // carta: Simples, Forte, Invocada ou Suprema
    if (para && para.cata) para.add(id2); else if (para) Grupo.enviar(para, id2, 1, m.d.name); else drops.push(makeDrop(id2, 1, m.x + rand(-1, 1), m.z + rand(-1, 1)));
  }
  const diff = P.lv - m.d.lv, mult = m.d.semPen ? 1 : diff > 8 ? 0.3 : diff > 5 ? 0.6 : 1;   /* 🌀 Fendas do Vazio: o XP já vem pelo nível de quem joga, sem desconto */
  const nGrupo = typeof Grupo !== 'undefined' && !m.d.alfa ? Grupo.quantosPerto(m) : 1;
  if (!m.nid && !m.d.alfa && !m.boneco && typeof Grupo !== 'undefined' && Grupo.avisarMorte) Grupo.avisarMorte(m);   // monstro só do meu jogo: avisa o grupo do mesmo mapa               // em grupo: XP dividido igual entre quem está perto
  const xp = Math.round(m.d.xp * mult * (nGrupo > 1 ? Grupo.parteXp(m) : (o.parte ?? 1)) * (1 + gBon('xp')) * (typeof Eventos !== 'undefined' ? Eventos.mult('xp') : 1));
  if (typeof Guilda !== 'undefined') Guilda.contribuir(xp);
  if (xp > 0) log(`Você derrotou <b>${m.d.name}</b>! +${xp} XP${nGrupo > 1 ? ` <small>(dividido no grupo entre ${nGrupo})</small>` : o.parte != null && o.parte < 0.99 ? ` <small>(${Math.round(o.parte * 100)}% do dano)</small>` : ''}`, 'xp');
  if (typeof Vida !== 'undefined') Vida.onKill(m);
  if (typeof Loja !== 'undefined') Loja.onKill(m); if (typeof Desafios !== 'undefined') Desafios.onKill(m);
  if (typeof Evo !== 'undefined') Evo.onKill(m);
  if (typeof Quests !== 'undefined') Quests.onKill(m);
  if (typeof Chefes !== 'undefined') Chefes.onKill(m); if (m.tmvp) TerrasMvp.onKill(m);
  if (typeof Alfas !== 'undefined') Alfas.onKill(m);
  gainXp(xp);
  const q = QUESTS[P.quest];
  if (q && q.mob === m.type && P.qcount < q.n) { P.qcount++; if (P.qcount === q.n) log(`📜 Missão concluída! Volte à <b>Mestra Odete</b>.`, 'gold'); }
  if (m.type === 'guardiao' && m.towerFloor === undefined && !m.chefeDono) log('🏆 <b>A Sentinela sem Rosto caiu!</b> As ruínas estão livres.', 'gold');
  if (m.d.facLado && typeof ArenaFac !== 'undefined') { ArenaFac.onKill(m); return; }
  if (m.type === 'kravenox') { Kvx.onKill(m); return; }
  if (m.type === 'vermeColosso' && typeof Verme !== 'undefined') { Verme.onKill(m); return; }
  if (m.noRespawn || m.nid) return;                                     // os compartilhados renascem pelo servidor
  respawnQ.push({ type: m.type, area: m.area, at: m.at, t: m.d.respawn });
}
const dropGeo = { zeny: new THREE.CylinderGeometry(0.18, 0.18, 0.05, 12), red: new THREE.SphereGeometry(0.16, 10, 8), blue: new THREE.SphereGeometry(0.16, 10, 8) };
dropGeo.mat = new THREE.BoxGeometry(0.26, 0.26, 0.26);
const dropMat = { mat: new THREE.MeshLambertMaterial({ color: 0xc8b070, emissive: 0x302810 }), zeny: new THREE.MeshLambertMaterial({ color: 0xf5c518, emissive: 0x604000 }), red: new THREE.MeshLambertMaterial({ color: 0xe8312f, emissive: 0x400000 }), blue: new THREE.MeshLambertMaterial({ color: 0x2f7ae8, emissive: 0x001840 }) };
const DROP_ESPERA = 2.5;                               // segundos que o drop fica no chão antes de voar para você
let pegouN = 0;                                        // escalona os nomes que sobem da cabeça quando vários itens chegam juntos
// 💀 Catacumbas (pedido do Rone): o drop é UM só e é repartido no sorteio. Cada item que cai vai para um dos que bateram
// no bicho (qualquer um, não importa quem deu mais dano). O jogo de quem matou sorteia e manda a parte de cada um de uma vez.
function cataSorteio(m) {
  const quem = Object.keys(m.danoPor || {}).filter(p => p !== (typeof Net !== 'undefined' && Net.me) && Net.peers().some(r => r.peer === p));
  if (!quem.length) return null;
  const lista = [null, ...quem], conta = {};
  setTimeout(() => { for (const p in conta) { const r = Net.peers().find(x => x.peer === p); if (r) for (const id in conta[p]) Grupo.enviar(r, id, conta[p][id], m.d.name); } }, 0);
  return () => { const p = lista[Math.floor(Math.random() * lista.length)]; if (!p) return null; return { cata: true, add: id => { (conta[p] = conta[p] || {})[id] = (conta[p][id] || 0) + 1; } }; };
}
function makeDrop(id, n, x, z) {
  const m = typeof Vida !== 'undefined' && Vida.dropMesh ? Vida.dropMesh(id, n) : new THREE.Mesh(dropGeo[id] || dropGeo.mat, dropMat[id] || dropMat.mat); m.castShadow = true;
  if (id === 'zeny' && m.isMesh) m.rotation.x = Math.PI / 2;
  m.position.set(x, (typeof pisoY === 'function' ? pisoY(x, z) : groundY(x, z)) + 0.4, z); scene.add(m);   /* pisoY: chão de verdade também em Torre/Catacumbas (antes ficava enterrado) */
  return { id, n, x, z, m, t: 0 };
}
function gainXp(n) {
  if (typeof Renascer !== 'undefined' && n > 0) n = Math.max(1, Math.round(n * Renascer.xpMul()));   // 🔥 renascido: o XP vale 40%
  if (typeof Faccoes !== 'undefined' && n > 0) n = Math.round(n * Faccoes.bonus());   /* ⚖️ lado que venceu a última batalha: +10% */
  if (typeof BoasVindas !== 'undefined' && n > 0) n *= BoasVindas.xp();   /* 🎁 quem acabou de chegar: XP em dobro até o nível 30 */
  if (P.lv < LV_MAX && P.xp >= xpNeed(P.lv)) P.xp = xpNeed(P.lv) - 1;   // XP que sobrou do tempo do máximo 200 (save da nuvem também passa aqui)
  P.xp += n;
  while (P.xp >= xpNeed(P.lv) && P.lv < LV_MAX) {
    P.xp -= xpNeed(P.lv); P.lv++;
    P.statPts += ptsNivel(P.lv);
    P.hp = stats.maxHp(); P.sp = stats.maxSp();
    Audio8.sfx('subiu');
    for (let i = 0; i < 4; i++) setTimeout(() => ring(P.x, P.z, 2 + i, 0xffcf40, 0.7), i * 120);
    burst(new THREE.Vector3(P.x, P.y + 1, P.z), 0xffcf40, 40, 6, 1.1);
    floater(P.x, P.y + 2.6, P.z, 'LEVEL UP!', 'lvl');
    log(`✨ <b>Nível ${P.lv}!</b> Você ganhou pontos de atributo (${TOUCH ? 'botão 📊' : 'tecla C'}).`, 'gold');
    P.skillPts++;
    log(`📜 +1 ponto de habilidade! Abra a árvore (${TOUCH ? 'botão 📜' : 'tecla K'}).`, 'gold');
    buildHotbar();
  }
}
let levouEm = -99;   /* a hora do último golpe levado: quem está apanhando não teleporta pelo mapa (quests.js, barraViagem) */
function hurtPlayer(m, mult = 1) {
  if (P.dead || P.dashT > 0 || (P.protT && time < P.protT)) return;          // dash ou proteção de chegada (Torre)
  if (Math.random() < (m.type === 'kravenox' || m.servoKvx || m.type === 'vermeColosso' || m.servoVerme ? Math.min(0.15, stats.flee()) : m.d.perfura ? Math.min(0.3, stats.flee()) : stats.flee())) {   /* contra o Kravenox a esquiva quase não salva: fuja dos círculos */ floater(P.x, P.y + 2, P.z, 'Miss', 'miss'); Som.toca('corte', { vol: 0.4, tom: 1.25 }); return; }
  // antes era só "ataque − defesa": com equipamento refinado a defesa passava do ataque dos bichos e cada golpe tirava 1
  // (o Ludi não morria nunca). Agora a defesa corta muito, mas o golpe sempre leva pelo menos 40% do ataque.
  const bruto = (m.fere ? Forca.atk(m.fere * mult, m) : m.d.atk * mult) * rand(0.85, 1.15); let dmg = Math.max(1, Math.round(Math.max(bruto - stats.def(), bruto * (m.d.perfura || 0.4)) * stats.casca()));   // Abismo e Kravenox atravessam mais a defesa
  if (typeof Poderes !== 'undefined') { dmg = Poderes.recebe(m, dmg); if (dmg <= 0) { Poderes.levou(m); return; } }
  P.hp -= dmg; P.hurtT = 0.2; levouEm = time; P.sit = false;
  floater(P.x, P.y + 2, P.z, dmg, 'hurt'); Audio8.sfx('ouch'); hurtFlash(dmg / stats.maxHp()); breakCast(); if (typeof Degraus !== 'undefined') Degraus.levou(m, dmg); if (typeof Poderes !== 'undefined') Poderes.levou(m);
  if (P.hp <= 0 && !(typeof Degraus !== 'undefined' && Degraus.segura()) && !(typeof Poderes !== 'undefined' && Poderes.segura())) { P.hp = 0; P.dead = true; P.deadT = typeof Res !== 'undefined' ? Res.espera() : 3; P.combo = 0; onDeath(); }
}
// aviso de evolução de classe: grande no topo quando aparece; depois do toque vira um quadrinho
// embaixo do quadro do Kravenox (e volta a ficar grande quando muda de fase: provação pronta etc.)
let evoT = 0, evoSeen = '';
function evoCard(dt) {
  if ((evoT -= dt) > 0 || typeof Evo === 'undefined' || !Evo.card) return; evoT = 0.4;
  let el = $('evocard');
  if (!el) {
    el = document.createElement('div'); el.id = 'evocard'; $('hud').appendChild(el);
    el.addEventListener('click', () => { Audio8.sfx('click'); const c = Evo.card(); if (!c) return; P.evoMini = c.k; evoT = 0; if (c.k !== 'hunt') { Degraus.ateMorvan(); return; } const t = Evo.target(); if (!t) return; P.qGo = { ...t }; log(`🧭 A seta leva até <b>${t.name}</b>.`, 'sys'); if (typeof autoStart === 'function' && !inTower(P.z)) autoStart(); $('quest').dataset.h = ''; evoT = 0; });
  }
  const c = Evo.card();
  if (!c || dialogOpen || !$('chatbox').classList.contains('hidden')) { el.classList.add('hidden'); return; }                       // não cobre as janelas de conversa
  const mini = c.k === 'hunt' || P.evoMini === c.k;
  if (mini && !(P.ui && P.ui.evo)) { el.classList.add('hidden'); return; }
  const html = mini ? `<div class="wb">⭐ ${c.mini} <b class="ev-ir">›</b></div>` : c.txt;
  if (el.dataset.h !== html) { el.innerHTML = html; el.dataset.h = html; if (!mini && c.k !== 'hunt' && evoSeen !== c.txt) { evoSeen = c.txt; Audio8.sfx('buff'); el.classList.remove('pulse'); void el.offsetWidth; el.classList.add('pulse'); } }
  el.classList.toggle('mini', mini); el.classList.toggle('win', mini);
  if (mini) { const k = $('rail'), r = k && k.getBoundingClientRect(); if (r && r.height) { el.style.top = (r.bottom + 6) + 'px'; el.style.left = r.left + 'px'; el.style.width = ''; } }
  else { el.style.top = el.style.left = el.style.width = ''; }
  el.classList.remove('hidden');
}
// ---------------- barra de vida do chefe perto de você (no topo da tela): nome, nível e quanto falta
let bossT = 0;
function bossBar(dt) {
  Musica.tick(dt);
  if ((bossT -= dt) > 0) return; bossT = 0.12;
  let bar = $('bossbar');
  if (!bar) { bar = document.createElement('div'); bar.id = 'bossbar'; bar.className = 'hidden'; bar.innerHTML = '<div class="kn"></div><div class="kt"><b></b><em></em></div><div class="kesc"></div>'; $('hud').appendChild(bar); }
  let best = null, bd = 1e9;
  for (const m of mobs) {
    if (m.dead || m.type === 'kravenox' || m.servoKvx || m.servoVerme || m.d.facLado || !(m.d.boss || m.d.mini || m.d.field || m.d.alfa || m.towerGuard)) continue;
    const d = Math.hypot(m.x - P.x, m.z - P.z); if (m.d.alfa && d > 14 && m.state !== 'chase' && m.hp >= m.maxHp) continue;   /* o alfa mora ali: a barra só na luta ou bem perto (de longe, quem avisa é o alfas.js) */
    if (d < 40 && d < bd) { bd = d; best = m; }
  }
  if (!best) { bar.classList.add('hidden'); return; }
  const pct = Math.max(0, best.hp / best.maxHp * 100);
  const kn = `${best.d.alfa ? '⭐' : '☠'} ${best.d.name.toUpperCase()} <small>Nv ${best.d.lv}</small>`;
  if (bar.dataset.n !== kn) { bar.querySelector('.kn').innerHTML = kn; bar.dataset.n = kn; }
  bar.querySelector('.kt b').style.width = pct + '%';
  bar.querySelector('.kt em').textContent = best.type === 'vermeColosso' || best.devora || best.fbSlot !== undefined ? `${Math.max(1, Math.ceil(pct))}%` : `${Math.max(0, Math.ceil(best.hp)).toLocaleString('pt-BR')} / ${best.maxHp.toLocaleString('pt-BR')} (${pct < 1 && pct > 0 ? '<1' : Math.round(pct)}%)`;
  bar.classList.toggle('alfa', !!best.d.alfa); bar.classList.remove('hidden');
  const ke = bar.querySelector('.kesc'), et = best.type === 'vermeColosso' && typeof Verme !== 'undefined' ? Verme.txtLuta() : best.devora ? Devorador.txtLuta() : best.tmvp ? TerrasMvp.txtLuta() : best.fbSlot !== undefined ? Chefes.txtLuta() : '';
  if (ke.dataset.t !== et) { ke.dataset.t = et; ke.innerHTML = et; }
  const ev = $('evocard'), er = ev && !ev.classList.contains('hidden') && !ev.classList.contains('mini') ? ev.getBoundingClientRect() : null;
  bar.style.top = er && er.height ? (er.bottom + 4) + 'px' : '';                       // não fica embaixo do aviso grande de evolução
}
// ---------------- barra de ícones (estilo Ragnarok): os quadros ficam fechados; bolinha vermelha avisa novidade
let railT = 0;
function railTick(dt) {
  if ((railT -= dt) > 0) return; railT = 0.4;
  /* 22/12 (revisão de telas): com um painel aberto, tutorial e avisos grandes saem da frente (voltam ao fechar) */
  { let larg = 0; for (const w of document.querySelectorAll('.win:not(.hidden):not(#status):not(#quest):not(#chat)')) larg = Math.max(larg, w.offsetWidth);
    document.body.classList.toggle('com-janela', larg > 0);
    /* tela cheia (Ficha, Bestiário...): analógico, AUTO, botões e barra não ficam desenhados por cima */
    document.body.classList.toggle('com-janela-cheia', larg > innerWidth * 0.7); }
  P.ui = P.ui || { kvx: false, evo: false, quest: false }; P.ui.evo = false;
  let r = $('rail');
  if (!r) {
    r = document.createElement('div'); r.id = 'rail'; $('hud').appendChild(r);
    r.innerHTML = '<button data-p="quest" title="Missões"><i>📜</i><b></b></button><button data-p="evo" title="Evolução do seu herói"><i>⭐</i><b></b></button><button data-p="amigos" title="Amigos do Reino"><i>🤝</i><b></b></button><button data-p="kvx" title="O Primeiro Silêncio"><i>☠️</i><b></b></button>';
    r.addEventListener('pointerdown', e => { const b = e.target.closest('[data-p]'); if (!b) return; e.preventDefault(); e.stopPropagation(); Audio8.sfx('click');
      const k = b.dataset.p; if (k === 'quest') { if (typeof Quests !== 'undefined') Quests.journal(); return; } if (k === 'amigos') { if (typeof Desafios !== 'undefined') Desafios.amigos(); railT = 0; return; }
      /* 31/12 (o Rone: "Sabe o que não sei é pra que serve esse segundo botão"): só ligava um cartãozinho; agora abre a janela da evolução, na forma da vez, com o que falta */
      if (k === 'evo') { P.ui.evo = false; if (typeof Degraus !== 'undefined') Degraus.painel(true); railT = 0; return; }
      const was = P.ui[k]; P.ui.kvx = P.ui.evo = false; P.ui[k] = !was;
      $('quest').dataset.h = ''; evoT = 0; railT = 0; });
  }
  const st = $('status').getBoundingClientRect();
  r.style.top = (st.bottom + 6) + 'px'; r.style.left = st.left + 'px';
  const set = (k, txt) => { const b = r.querySelector(`[data-p="${k}"]`); b.classList.toggle('on', !!P.ui[k]); const d = b.querySelector('b'); d.textContent = txt || ''; d.style.display = txt ? '' : 'none'; };
  const ready = typeof Quests !== 'undefined' && Quests.readyCount ? Quests.readyCount() : 0;
  const novasQ = !ready && typeof Quests !== 'undefined' && Quests.novasCount ? Quests.novasCount() : 0;
  set('quest', ready ? String(ready) : novasQ ? '!' : '');
  set('amigos', typeof Desafios !== 'undefined' && Desafios.amigosAviso ? Desafios.amigosAviso() : ''); r.querySelector('[data-p="quest"]').classList.remove('on');
  const c = typeof Evo !== 'undefined' && Evo.card ? Evo.card() : null;
  r.querySelector('[data-p="evo"]').style.display = c ? '' : 'none';
  set('evo', c && c.k !== 'hunt' ? '!' : '');
  const live = typeof Kvx !== 'undefined' && Kvx.active;
  set('kvx', live ? '!' : '');
  const kv = $('kvx');
  r.querySelector('[data-p="kvx"]').classList.toggle('vivo', !!live);                 // ☠ pisca vermelho enquanto ele está acordado
  // o quadro do Kravenox só abre quando você toca no ☠ (antes ficava aberto, grande, o tempo todo)
  if (kv) { const show = !!P.ui.kvx; kv.style.display = show ? '' : 'none'; if (show) { const rr = r.getBoundingClientRect(); kv.style.top = (rr.bottom + 6) + 'px'; kv.style.left = rr.left + 'px'; kv.style.transform = 'none'; kv.style.width = ''; } }
}
function hurtFlash(k) {
  let el = $('hurtfx'); if (!el) { el = document.createElement('div'); el.id = 'hurtfx'; document.body.appendChild(el); }
  el.style.opacity = Math.min(0.85, 0.35 + k * 3); clearTimeout(el._t); el._t = setTimeout(() => { el.style.opacity = 0; }, 90);
}
// morrer: perde 5% da XP do nível e a SACOLA cai no chão com toda a pilhagem (materiais, cartas,
// colheita e equipamentos que não estavam no corpo); 10% de chance de uma peça equipada ir junto.
// Guarde as coisas no baú da sua casa para não perder. Até 3 sacolas; a mais velha some.
const LOOT_KINDS = ['mat', 'carta', 'colheita', 'equip'];
function onDeath() {
  if (typeof Arena !== 'undefined' && inTower(P.z) && zoneOf(P.x, P.z) === 'arena') { Arena.morreu(); return; }
  if (inTower(P.z) && zoneOf(P.x, P.z) === 'forte') { Guerra.morreu(); return; }   // ⚔️ na arena não se perde nada
  if (P.z > 300 && MASMORRAS[zoneOf(P.x, P.z)] && MASMORRAS[zoneOf(P.x, P.z)].morreu) { MASMORRAS[zoneOf(P.x, P.z)].morreu(); return; }   /* 🔴 lugar onde cair não custa nada (carmesim.js) */
  if (typeof ArenaFac !== 'undefined' && ArenaFac && ArenaFac.batalhaEm(P.x, P.z)) { ArenaFac.morreu(); return; }   /* ⚔️ batalha das facções */
  P.mortes = (P.mortes || 0) + 1;
  const lost = Math.min(P.xp, Math.floor(xpNeed(P.lv) * 0.05));
  P.xp -= lost; P.deathXp = lost;
  Audio8.sfx('die');
  log(`💔 Você desmaiou e perdeu <b>${lost} XP</b>... voltando para a cidade.`, 'bad');
  const items = {};
  for (const id of Object.keys(P.inv)) if (P.inv[id] > 0 && ITEMS[id] && LOOT_KINDS.includes(ITEMS[id].kind)) { items[id] = P.inv[id]; P.inv[id] = 0; }
  const eq = Object.entries(P.equip || {}).filter(([, id]) => id);
  let eqLost = null;
  if (eq.length && Math.random() < 0.10) { const [sl, id] = eq[Math.floor(Math.random() * eq.length)]; P.equip[sl] = null; items[id] = (items[id] || 0) + 1; eqLost = id; }
  if (!Object.keys(items).length) return;
  const zn = zoneOf(P.x, P.z), fT = inTower(P.z) ? floorAt(P.x, P.z) : null;
  const at = zn === 'casa' ? { x: FARM.x - 11, z: FARM.z + 1 } : MASMORRAS[zn] ? { ...MASMORRAS[zn].saida } : fT && !fT.casa ? { x: P.x, z: P.z, andar: fT.i } : inTower(P.z) ? { x: Tower.door.x + rand(-3, 3), z: Tower.door.z + 2 } : { x: P.x, z: P.z };
  P.graves = P.graves || []; if (P.grave) { P.graves.push({ x: P.grave.x, z: P.grave.z, items: { [P.grave.id]: P.grave.n } }); P.grave = null; }
  P.graves.push({ x: at.x, z: at.z, items, t: Date.now(), andar: at.andar });
  while (P.graves.length > 3) { P.graves.shift(); log('💨 Sua sacola mais antiga foi saqueada e sumiu.', 'bad'); }
  buildGraves(); buildHotbar();
  const n = Object.values(items).reduce((a, b) => a + b, 0);
  log(`🎒 Sua <b>sacola</b> caiu com <b>${n} itens</b> da pilhagem!${eqLost ? ` Junto foi <b>${ITEMS[eqLost].ic} ${ITEMS[eqLost].name}</b> que estava equipado.` : ''} Ela ficou em <b>${typeof MVP !== 'undefined' && MVP.lugar ? MVP.lugar(at.x, at.z) : 'onde você caiu'}</b>. <a href="#" class="lk-sacola" onclick="irSacola();return false">📍 Ir até a sacola</a> <small>(também no botão 🎒 do lado esquerdo) · Dica: guarde no baú da sua casa no Sítio.</small>`, 'bad');
}
let graveObjs = [];
const sackGeo = new THREE.SphereGeometry(0.55, 14, 10), knotGeo = new THREE.ConeGeometry(0.22, 0.4, 10);
function buildGraves() {
  graveObjs.forEach(o => scene.remove(o)); graveObjs = [];
  if (P.grave) { P.graves = P.graves || []; P.graves.push({ x: P.grave.x, z: P.grave.z, items: { [P.grave.id]: P.grave.n } }); P.grave = null; }
  for (const gv of (P.graves || [])) {
    const g = new THREE.Group(); g.position.set(gv.x, groundY(gv.x, gv.z), gv.z);
    const cloth = PM('palha.jpg', [2, 2], new THREE.Color(1.15, 0.85, 0.55));
    const sack = new THREE.Mesh(sackGeo, cloth); sack.scale.set(1, 0.85, 1); sack.position.y = 0.45; sack.castShadow = true; g.add(sack);
    const knot = new THREE.Mesh(knotGeo, cloth); knot.position.y = 1.05; knot.rotation.x = Math.PI; g.add(knot);
    const rope = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.04, 6, 14), new THREE.MeshLambertMaterial({ color: 0x6a4a2a })); rope.rotation.x = Math.PI / 2; rope.position.y = 0.88; g.add(rope);
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.35, 6, 12, 1, true), new THREE.MeshBasicMaterial({ color: 0xffb040, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, fog: false })); beam.position.y = 3; g.add(beam);
    beam.onBeforeRender = () => { beam.material.opacity = 0.35 + 0.2 * Math.sin(time * 3); };
    scene.add(g); graveObjs.push(g);
  }
  const last = (P.graves || [])[P.graves ? P.graves.length - 1 : 0];
  if (last && last.andar >= 100) P.qGo = { x: LAIR.x, z: LAIR.z + 3, name: `sua sacola (${last.andar === AB_FUNDO ? 'Fundo' : last.andar - 99 + 'º andar'} do Abismo)`, grave: true };   // no Abismo: a seta leva até a cratera
  else if (last && last.andar != null) P.qGo = { x: Tower.door.x, z: Tower.door.z, name: `sua sacola (${last.andar === TOP ? 'topo' : last.andar + 1 + 'º andar'} da Torre)`, grave: true };   // na Torre: a seta leva até a porta
  else if (last) P.qGo = { x: last.x, z: last.z, name: 'sua sacola', grave: true };
  else if (P.qGo && P.qGo.grave) P.qGo = null;
}
const buildGrave = buildGraves;
// 🎒 pedido do Rone: morreu longe e não achou a sacola. Botão fixo na tela (enquanto houver sacola) e link no aviso: leva até ela.
function irSacola() {
  const gv = (P.graves || [])[(P.graves || []).length - 1]; if (!gv) { log('🎒 Você não tem sacola caída.', 'sys'); return; }
  buildGraves(); const q = P.qGo && P.qGo.grave ? P.qGo : { x: gv.x, z: gv.z, name: 'sua sacola', grave: true }; P.qGo = q;
  if (typeof autoStart === 'function') autoStart();
  log(`🎒 Indo até <b>${q.name}</b>${typeof MVP !== 'undefined' && MVP.lugar && gv.andar == null ? ` (${MVP.lugar(gv.x, gv.z)})` : ''}. Mexa o joystick para parar.`, 'sys');
}
setInterval(() => {
  let b = $('btn-sacola'); const tem = typeof P !== 'undefined' && P.graves && P.graves.length && running;
  if (!tem) { if (b) b.remove(); return; }
  if (!b) { b = document.createElement('button'); b.id = 'btn-sacola'; b.title = 'Ir até a sua sacola'; b.onclick = () => { Audio8.sfx('click'); irSacola(); }; ($('mapbox') || document.body).appendChild(b); }
  const n = P.graves.reduce((t, g) => t + Object.values(g.items || {}).reduce((a, c) => a + c, 0), 0); b.innerHTML = `🎒<small>${n}</small>`;
}, 1500);
function checkGrave() {
  if (P.dead || !P.graves || !P.graves.length) return;
  const i = P.graves.findIndex(gv => Math.hypot(P.x - gv.x, P.z - gv.z) < 2.2); if (i < 0) return;
  const gv = P.graves.splice(i, 1)[0], got = [];
  for (const [id, n] of Object.entries(gv.items)) { P.inv[id] = (P.inv[id] || 0) + n; got.push(`${n > 1 ? n + '× ' : ''}${ITEMS[id] ? ITEMS[id].ic : ''}`); }
  /* a sacola era o destino: para ali (o AUTO seguia ligado e ia para a missão da vez). Passou por ela a caminho de outro lugar: continua indo */
  const ia = P.qGo && P.qGo.grave, dest = ia ? null : P.qGo; if (ia) P.qGo = null; buildGraves(); if (dest) P.qGo = dest; else if (ia && AUTO.on) autoStop(''); buildHotbar();
  Audio8.sfx('level'); burst(new THREE.Vector3(P.x, P.y + 1, P.z), 0xffb040, 30, 4, 0.8);
  log(`🎒 Você recuperou a sacola: ${got.join(' ')} (está na mochila).`, 'gold');
}
function nearestMob(r, cone = true) {
  if (alvoOk() && Math.hypot(P.alvo.x - P.x, P.alvo.z - P.z) <= r + (P.alvo.d.rad ?? (P.alvo.d.boss ? 1.6 : 0))) return P.alvo;   // 🎯 o alvo escolhido vem primeiro
  let best = null, bs = 1e9;
  for (const m of mobs) {
    const dx = m.x - P.x, dz = m.z - P.z, d = Math.hypot(dx, dz);
    if (d > r + (m.d.rad ?? (m.d.boss ? 1.6 : 0))) continue;
    let ang = Math.abs(((Math.atan2(dx, dz) - P.face + Math.PI) % TAU + TAU) % TAU - Math.PI);
    const score = d + (cone ? ang * 1.5 : 0);
    if (score < bs) { bs = score; best = m; }
  }
  if (typeof PvP !== 'undefined') for (const t of PvP.targets(r)) {          // jogadores (PvP)
    const dx = t.x - P.x, dz = t.z - P.z, d = Math.hypot(dx, dz);
    const ang = Math.abs(((Math.atan2(dx, dz) - P.face + Math.PI) % TAU + TAU) % TAU - Math.PI), score = d + (cone ? ang * 1.5 : 0);
    if (score < bs) { bs = score; best = t; }
  }
  return best;
}
function handPos() { const v = new THREE.Vector3(); (L.orb || L.handR).getWorldPosition(v); return v; }
function attack() { return Calma.meu(attack0); }
function attack0() {
  if (typeof Nado !== 'undefined' && Nado.ativo) return;   /* na água o botão grande é o de mergulhar */
  if (P.noAr) return;
  if (P.dead || dialogOpen || P.atkCd > 0) return;
  if (alvoOk() && !P.caca && Math.hypot(P.alvo.x - P.x, P.alvo.z - P.z) > CLS().range + 0.4 + (P.alvo.d.rad ?? (P.alvo.d.boss ? 1.6 : 0))) { P.caca = P.alvo; return; }   // alvo longe: vai até ele
  if (P.montado && typeof Montaria !== 'undefined') Montaria.descer(null, true);          // montado não luta: desce e ataca
  // atacar não para a caminhada até a missão: dá para ir andando e batendo (só para com vida baixa)
  const c = CLS();
  P.atkCd = stats.aspd(); P.attackAnim = 1; P.sit = false; P.atkSeq = (P.atkSeq || 0) + 1;
  const k = c.rhythm ? applyRhythm(rhythm()) : 1;
  const m = nearestMob(c.range + 0.4);
  if (m) P.face = Math.atan2(m.x - P.x, m.z - P.z);
  if (c.ranged) {
    if (!m) return;
    Som.ataque(c, k > 1.3);
    const base = c.magic ? stats.matk() * 0.9 : stats.atk();
    const hit = t => dmgMob(t, base * k, Math.random() < stats.crit(), c.magic, c.proj);
    if (typeof VFX !== 'undefined') VFX.basic(c, handPos(), m, hit); else shoot(handPos(), m, c.proj, false, hit);
  } else {
    slash(k > 1.3 ? 0xffcf40 : c.colors.accent);
    Som.ataque(c, k > 1.3);
    if (m && Math.hypot(m.x - P.x, m.z - P.z) < c.range + (m.d.rad ?? (m.d.boss ? 1.6 : 0))) {
      dmgMob(m, stats.atk() * k, Math.random() < stats.crit());
      if (c.hitFx === 'garra') clawFx(m);
    }
  }
}
function clawFx(m) {
  if (typeof SpriteKit === 'undefined' || !SpriteKit.ready) return;
  const big = m.d.rad ? 4 : 1;
  SpriteKit.fx(P.atkSeq % 2 ? 'fx_garra1' : 'fx_garra2', { x: m.x, y: groundY(m.x, m.z) + Math.min(m.model.h * 0.55, 4), z: m.z, h: 1.7 * big, life: 0.28, flip: Math.random() < 0.5 });
}
function skillFx(s, tgt) {
  if (!s.fx || typeof SpriteKit === 'undefined' || !SpriteKit.ready || typeof Cenas !== 'undefined' && Cenas.tem(s)) return false;   /* quem tem cena própria desenha tudo em cenas.js */
  if (s.fx === 'espinhos') {
    const gy = groundY(tgt.x, tgt.z);
    SpriteKit.fx('fx_espinhos', { x: tgt.x, y: gy, z: tgt.z, h: 3.4, bottom: true, life: 0.65, cor: s.color });
    for (let j = 0; j < 4; j++) { const a = rand(0, TAU), r = rand(1, s.r); SpriteKit.fx('fx_espinhos2', { x: tgt.x + Math.cos(a) * r, y: groundY(tgt.x + Math.cos(a) * r, tgt.z + Math.sin(a) * r), z: tgt.z + Math.sin(a) * r, h: 1.5, bottom: true, life: 0.5, cor: s.color }); }
  } else if (s.fx === 'espinhos2') {
    for (let j = 0; j < 14; j++) { const a = j / 14 * TAU + rand(0, 0.3), r = rand(1.5, s.r); const x = P.x + Math.cos(a) * r, z = P.z + Math.sin(a) * r; SpriteKit.fx(j % 3 ? 'fx_espinhos2' : 'fx_espinhos', { x, y: groundY(x, z), z, h: j % 3 ? 1.7 : 2.6, bottom: true, life: 0.6, cor: s.color }); }
  } else if (s.fx === 'raio') {
    const to = new THREE.Vector3(tgt.x, groundY(tgt.x, tgt.z) + Math.min(tgt.model.h * 0.5, 4), tgt.z);
    SpriteKit.fx('fx_raio', { from: handPos(), to, h: 1.1, life: 0.5, cor: s.color });
    SpriteKit.fx('fx_explosao', { x: to.x, y: to.y, z: to.z, h: 2.2, life: 0.45, grow: 1.5, cor: s.color });
    return true;                                                     // raio acerta na hora
  }
  return false;
}
function healP(h) { h = Math.round(h); if (h <= 0 || P.dead) return; P.hp = Math.min(stats.maxHp(), P.hp + h); floater(P.x, P.y + 2.4, P.z, '+' + h, 'heal'); }
function addBuff(id, dur, mods, icon) { P.buffs[id] = { t: dur, mods, icon }; }
const nearAt = (x, z, r) => mobs.filter(m => Math.hypot(m.x - x, m.z - z) < r + (m.d.rad ?? (m.d.boss ? 1.6 : 0)));
function nearestN(r, n) {
  const l = mobs.filter(m => Math.hypot(m.x - P.x, m.z - P.z) < r).sort((a, b) => Math.hypot(a.x - P.x, a.z - P.z) - Math.hypot(b.x - P.x, b.z - P.z)).slice(0, n);
  for (let i = 0; l.length && l.length < n; i++) l.push(l[i]);
  return l;
}
/* 🌫️ o que sai da mão de quem joga passa pela calma.js: mais suave e, com skin, na cor dela */
function useSkill(i) { return Calma.meu(() => useSkill0(i)); }
function useSkill0(i) { const cd0 = SKILLS[i] ? (P.cds[SKILLS[i].id] || 0) : 0; setTimeout(() => { try { const s0 = SKILLS[i]; if (s0 && !P.dead && (P.cds[s0.id] || 0) > cd0 + 0.01) { if (Calma.jeito === 'cheio' || typeof AutoCaca === 'undefined' || !AutoCaca.on) falaMagia(P.x, P.y + 2.9, P.z, s0.icon + ' ' + s0.name); if (typeof Poderes !== 'undefined') Poderes.usou(s0.id); } } catch (e) { } }, 0);   /* só se a habilidade saiu mesmo (começou a recarga) */ P.usouSkill = 1;
  const c = CLS();
  if (!SKILLS[i] || P.dead || dialogOpen || P.noAr) return;
  if (P.montado && typeof Montaria !== 'undefined' && SKILLS[i].type !== 'passiva') Montaria.descer(null, true);
  if (SKILLS[i].type === 'passiva') { log(`${SKILLS[i].icon} <b>${SKILLS[i].name}</b> é passiva: já vale sozinha, não precisa usar.`, 'sys'); return; }
  const L = P.skillLv[SKILLS[i].id] || 0;
  if (!L) { log(`${SKILLS[i].name} ainda não foi aprendida. Use a árvore de habilidades (${TOUCH ? '📜' : 'K'}).`, 'bad'); return; }
  let s = scaleSkill(SKILLS[i], L);
  if ((P.cds[s.id] || 0) > 0) return;
  if (P.sp < s.sp) { log('SP insuficiente!', 'bad'); return; }
  if (s.hpCost && P.hp <= stats.maxHp() * s.hpCost + 1) { log('HP insuficiente para o pacto!', 'bad'); return; }
  if (s.type === 'res') { if (typeof Res === 'undefined' || !Res.usar(Math.min(1, 0.25 * L), s.name)) return; P.sp -= s.sp; P.cds[s.id] = s.cd * stats.cdMul(); (P.cdMax || (P.cdMax = {}))[s.id] = P.cds[s.id]; P.sit = false; P.cast = 1; return; }   // 🕊️ ressuscitar um amigo caído
  const targeted = ['strike', 'blast', 'bolt', 'step', 'drain', 'charge'].includes(s.type);
  const range = s.type === 'strike' ? c.range + 0.8 : (s.type === 'step' || s.type === 'charge') ? 12 : Math.max(c.range, 10);
  const tgt = targeted ? nearestMob(range) : null;
  if (targeted && !tgt) { log('Nenhum alvo ao alcance.', 'bad'); return; }
  P.sp -= s.sp; P.cds[s.id] = s.cd * stats.cdMul(); (P.cdMax || (P.cdMax = {}))[s.id] = P.cds[s.id]; P.sit = false; const temSom = Som.magia(s);   /* o som desta habilidade (uma assinatura só) */
  if ((s.lv >= 12 || s.tier) && !['passiva', 'bolt', 'drain'].includes(s.type) && typeof VFX !== 'undefined' && VFX.supremo) VFX.supremo(s);   /* projéteis (fantasminhas da Erya, lanças) já têm o efeito deles: o círculo e a coluna em volta atrapalhavam */   // ✨ as habilidades fortes ficaram mais bonitas
  if (s.hpCost) { const c2 = Math.round(stats.maxHp() * s.hpCost); P.hp -= c2; floater(P.x, P.y + 2, P.z, c2, 'hurt'); }
  if (tgt) P.face = Math.atan2(tgt.x - P.x, tgt.z - P.z);
  const k = c.rhythm ? applyRhythm(rhythm()) : 1;
  if (c.rhythm) { P.dance = 1; notes(4); } else P.cast = 1;
  P.atkSeq = (P.atkSeq || 0) + 1;
  const base = (s.magic ? stats.matk() : stats.atk()) * (s.mult || 1) * k;
  const crit = () => Math.random() < stats.crit() + (s.critBonus || 0);
  const hitOne = (m, b) => {
    for (let h = 0; h < (s.hits || 1); h++) dmgMob(m, b, crit(), s.magic, s.color);
    if (s.stun && !m.dead && !m.d.boss) m.stun = Math.max(m.stun, s.stun);   // chefes não ficam atordoados
    if (s.poison) poison(m, stats.matk() * 0.35 * s.poison, 6);
  };
  const center = new THREE.Vector3(P.x, P.y + 1, P.z);
  const instant = skillFx(s, tgt);
  if (s.fury && typeof SpriteKit !== 'undefined' && SpriteKit.ready && !(typeof Cenas !== 'undefined' && Cenas.tem(s))) SpriteKit.fx('fx_explosao', { x: P.x, y: P.y + 1, z: P.z, h: 3, life: 0.5, grow: 2 });
  switch (s.type) {
    case 'strike':
      VFX.strike(s, tgt); if (!temSom) Som.toca('corte', { vol: 0.5 }); hitOne(tgt, base);
      if (s.heal) healP(stats.maxHp() * s.heal * stats.cura());
      if (s.plunder) tgt.plundered = time;
      if (s.steal) { const z = irand(5, 12) + tgt.d.lv * 2; P.zeny += z; Audio8.sfx('coin'); floater(P.x, P.y + 2, P.z, `+${z} cr`, 'zeny'); }
      break;
    case 'nova':
      Audio8.sfx(s.mult >= 3 ? 'boom' : 'skill');
      VFX.nova(s);
      nearAt(P.x, P.z, s.r).forEach(m => hitOne(m, base));
      if (s.heal) healP(stats.maxHp() * s.heal * stats.cura());
      if (s.regen) addBuff(s.id + '_regen', s.regen, { regen: 0.03 }, '💚');
      break;
    case 'blast': {
      const x = tgt.x, z = tgt.z, gy = groundY(x, z);
      VFX.blast(s, tgt); if (typeof Cenas === 'undefined' || !Cenas.tem(s)) Audio8.sfx('boom');
      nearAt(x, z, s.r).forEach(m => hitOne(m, base));
      break;
    }
    case 'bolt': {
      Audio8.sfx('skill');
      if (instant) { hitOne(tgt, base); break; }
      const list = s.spread ? nearestN(range, s.shots) : Array(s.shots || 1).fill(tgt);
      list.forEach((t, j) => setTimeout(() => { if (!P.dead && !t.dead) VFX.shoot(s, handPos(), t, m => hitOne(m, base), j); }, j * (s.fx === 'espiritos' ? 90 : 130)));
      break;
    }
    case 'drain':
      Audio8.sfx('skill');
      VFX.shoot(s, handPos(), tgt, m => { const d = dmgMob(m, base, crit(), true, s.color); healP(d * s.steal); VFX.drain(s, m); });
      break;
    case 'step': {
      const a = Math.atan2(tgt.x - P.x, tgt.z - P.z);
      const nx = tgt.x + Math.sin(a) * 1.3, nz = tgt.z + Math.cos(a) * 1.3;
      const x0 = P.x, z0 = P.z;
      if (!blocked(nx, nz)) { P.x = nx; P.z = nz; P.y = groundY(nx, nz); }
      P.face = a + Math.PI; Audio8.sfx('whip'); VFX.dash(s, x0, z0, tgt);
      dmgMob(tgt, base, true, false, s.color);
      break;
    }
    case 'charge': {
      const a = Math.atan2(tgt.x - P.x, tgt.z - P.z), d = Math.hypot(tgt.x - P.x, tgt.z - P.z) - 1.4;
      const x0 = P.x, z0 = P.z, sx = P.x, sz = P.z;
      for (let t = 0; t < d; t += 0.7) { const x = sx + Math.sin(a) * t, z = sz + Math.cos(a) * t; if (blocked(x, z)) break; P.x = x; P.z = z; }
      P.y = groundY(P.x, P.z); Audio8.sfx('boom'); VFX.dash(s, x0, z0, tgt); VFX.wave(tgt.x, tgt.z, 2.8, s.color, 0.45); VFX.flash(new THREE.Vector3(tgt.x, groundY(tgt.x, tgt.z) + 1, tgt.z), s.color, 3); hitOne(tgt, base);
      break;
    }
    case 'buff':
      addBuff(s.id, s.dur, s.mods, s.icon); Audio8.sfx('buff'); VFX.buff(s);
      if (s.heal) { s = { ...s, heal: s.heal * (1 + pas('cura')) }; healP(stats.maxHp() * s.heal * stats.cura()); }
      log(`${s.icon} <b>${s.name}</b> ativo por ${s.dur}s.`, 'gold');
      if (typeof Grupo !== 'undefined') Grupo.apoio(s);              // proteção também no grupo perto
      break;
    case 'heal':
      s = { ...s, pct: s.pct * (1 + pas('cura')) };                   // passivas de cura
      Audio8.sfx('heal'); healP(stats.maxHp() * s.pct * stats.cura()); VFX.heal(s);
      if (typeof Grupo !== 'undefined') Grupo.apoio(s);              // cura também no grupo perto
      break;
    case 'summon':
      Audio8.sfx('skill'); VFX.summon(s); summon(s.minion, s.life);
      break;
  }
}

// ---------------------------------------------------------------- projéteis
let projs = [];
const projGeo = new THREE.SphereGeometry(0.13, 8, 6);
function shoot(from, target, color, big, onHit) {
  const m = new THREE.Mesh(projGeo, new THREE.MeshBasicMaterial({ color }));
  if (big) m.scale.setScalar(1.9);
  m.position.copy(from); scene.add(m);
  projs.push({ m, target, onHit, color });
}
function updateProjs(dt) {
  for (const p of projs) {
    const t = p.target;
    if (!t || t.dead) { p.done = true; continue; }
    _v.set(t.x, groundY(t.x, t.z) + t.model.h * 0.5, t.z);
    _d.subVectors(_v, p.m.position); const d = _d.length();
    if (d < 0.5) { p.done = true; p.onHit(t); continue; }
    p.m.position.addScaledVector(_d, Math.min(1, 24 * dt / d));
    if (Math.random() < 0.5) burst(p.m.position.clone(), p.color, 1, 0.5, 0.25);
  }
  projs = projs.filter(p => { if (p.done) { scene.remove(p.m); p.m.material.dispose(); } return !p.done; });
}

// ---------------------------------------------------------------- invocações
let minions = [];
function summon(kind, life) {
  const g = new THREE.Group(); scene.add(g);
  const bone = toon(0xe8e4d0), glow = new THREE.MeshLambertMaterial({ color: 0x50dcff, emissive: 0x50dcff, emissiveIntensity: 0.8 });
  const mn = { kind, g, life, cd: 0.5, face: P.face, swing: 0 };
  if (kind === 'skeleton' && ModelKit.ready) {
    mn.inst = ModelKit.instance('skeleton', 1.7); g.add(mn.inst.root); mn.inst.play('Skeleton_Spawn', { once: true });
    mn.spawnT = mn.inst.clip('Skeleton_Spawn'); mn.arm = new THREE.Group();
  } else if (kind === 'skeleton') {
    [-0.1, 0.1].forEach(x => mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.8), bone, x, 0.4, 0, g));
    mesh(new THREE.CylinderGeometry(0.2, 0.15, 0.5, 6), bone, 0, 1.05, 0, g);
    for (let i = 0; i < 3; i++) mesh(new THREE.TorusGeometry(0.17 - i * 0.02, 0.025, 4, 10), bone, 0, 0.95 + i * 0.12, 0, g).rotation.x = Math.PI / 2;
    mesh(new THREE.SphereGeometry(0.17, 10, 8), bone, 0, 1.5, 0, g);
    [-0.06, 0.06].forEach(x => mesh(new THREE.SphereGeometry(0.035, 6, 4), new THREE.MeshBasicMaterial({ color: 0x7dff4a }), x, 1.52, 0.14, g));
    mn.arm = new THREE.Group(); mn.arm.position.set(0.25, 1.25, 0); g.add(mn.arm);
    mesh(new THREE.BoxGeometry(0.05, 0.8, 0.02), toon(0x9a9aa8), 0, -0.4, 0.1, mn.arm).rotation.x = 0.3;
  } else {
    mesh(new THREE.CylinderGeometry(0.4, 0.55, 0.4, 8), toon(0x5a6470), 0, 0.2, 0, g);
    mesh(new THREE.CylinderGeometry(0.12, 0.2, 1.6, 6), toon(0xd08a30), 0, 1.1, 0, g);
    mn.orb = mesh(new THREE.OctahedronGeometry(0.28), glow, 0, 2.2, 0, g);
  }
  mn.x = P.x + Math.sin(P.face + 1) * 1.6; mn.z = P.z + Math.cos(P.face + 1) * 1.6;
  if (blocked(mn.x, mn.z)) { mn.x = P.x; mn.z = P.z; }
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  minions.push(mn);
  burst(new THREE.Vector3(mn.x, groundY(mn.x, mn.z) + 0.8, mn.z), kind === 'skeleton' ? 0x7dff4a : 0x50dcff, 30, 3, 0.8);
  log(kind === 'skeleton' ? '💀 Um esqueleto se ergue para lutar ao seu lado!' : '🗼 Torre de Raios montada!', 'gold');
}
function updateMinions(dt) {
  for (const mn of minions) {
    mn.life -= dt; mn.cd -= dt; mn.swing = Math.max(0, mn.swing - dt * 3);
    const reach = mn.kind === 'tower' ? 12 : 10;
    let tgt = null, bd = 1e9;
    for (const m of mobs) { const d = Math.hypot(m.x - mn.x, m.z - mn.z); if (d < reach && d < bd) { bd = d; tgt = m; } }
    const go = (tx, tz, sp) => {
      const dx = tx - mn.x, dz = tz - mn.z, d = Math.hypot(dx, dz); if (d < 0.05) return;
      const nx = mn.x + dx / d * sp * dt, nz = mn.z + dz / d * sp * dt;
      if (!blocked(nx, nz)) { mn.x = nx; mn.z = nz; }
      mn.face = Math.atan2(dx, dz);
    };
    if (mn.kind === 'skeleton') {
      if (!tgt) { if (Math.hypot(P.x - mn.x, P.z - mn.z) > 2.5) go(P.x, P.z, 5.5); }
      else if (bd > 1.6) go(tgt.x, tgt.z, 4.5);
      else { mn.face = Math.atan2(tgt.x - mn.x, tgt.z - mn.z); if (mn.cd <= 0) { mn.cd = 1.1; mn.swing = 1; dmgMob(tgt, stats.matk() * 0.75, Math.random() < 0.08, true, 0xe8e4d0); } }
      mn.arm.rotation.x = -mn.swing * 2;
      if (mn.inst) {
        mn.spawnT -= dt;
        if (mn.spawnT <= 0) mn.inst.play(mn.swing > 0.9 ? 'Skeleton_Attack' : (tgt && bd > 1.6) || (!tgt && Math.hypot(P.x - mn.x, P.z - mn.z) > 2.5) ? 'Skeleton_Running' : 'Skeleton_Idle', { once: mn.swing > 0.9, restart: mn.swing > 0.99 });
        mn.inst.update(dt);
      }
    } else {
      mn.orb.rotation.y += dt * 3; mn.orb.position.y = 2.2 + Math.sin(time * 4) * 0.1;
      if (tgt && mn.cd <= 0) { mn.cd = 0.9; const from = new THREE.Vector3(); mn.orb.getWorldPosition(from); shoot(from, tgt, 0x50dcff, false, m => dmgMob(m, stats.atk() * 0.8, false, true, 0x50dcff)); }
    }
    mn.g.position.set(mn.x, groundY(mn.x, mn.z), mn.z); mn.g.rotation.y = mn.face;
    if (mn.life <= 0) { burst(new THREE.Vector3(mn.x, mn.g.position.y + 0.8, mn.z), 0xaaaaaa, 20, 3, 0.6); scene.remove(mn.g); }
  }
  minions = minions.filter(mn => mn.life > 0);
}
function usePotion(id) {
  if (P.dead) return;
  if (!P.inv[id]) { log(`Sem ${ITEMS[id].name}.`, 'bad'); return; }
  const I = ITEMS[id];
  if (I.lvMin && P.lv < I.lvMin) { log(`${I.ic} <b>${I.name}</b> só pode ser usada a partir do <b>nível ${I.lvMin}</b>.`, 'bad'); Audio8.sfx('miss'); return; }
  P.inv[id]--; Audio8.sfx('pocao');
  if (I.rec === 'hp') { const v = Math.round(stats.maxHp() * I.pct * (1 + (typeof Poderes !== 'undefined' ? Poderes.v('pocao') : 0))); P.hp = Math.min(stats.maxHp(), P.hp + v); floater(P.x, P.y + 2.4, P.z, '+' + v, 'heal'); }
  else if (I.rec === 'sp') { const v = Math.round(stats.maxSp() * I.pct * (1 + (typeof Poderes !== 'undefined' ? Poderes.v('pocao') : 0))); P.sp = Math.min(stats.maxSp(), P.sp + v); floater(P.x, P.y + 2.4, P.z, '+' + v + ' SP', 'sp'); }
  else if (id === 'red') { P.hp = Math.min(stats.maxHp(), P.hp + 60); floater(P.x, P.y + 2.4, P.z, '+60', 'heal'); }
  else { const v = 40 + Math.round(stats.maxSp() * 0.08); P.sp = Math.min(stats.maxSp(), P.sp + v); floater(P.x, P.y + 2.4, P.z, '+' + v + ' SP', 'sp'); }
  buildHotbar();
}

// ---------------------------------------------------------------- atualização
const ZONES = {
  solmira: { name: 'Vila de Solmira', music: 'c_solmira', town: true },
  sitio: { name: 'Sítio de Solmira', music: 'c_sitio' },
  campos: { name: 'Campos Dourados', music: 'c_campos' },
  areias: { name: 'Areias Rubras', music: 'q_alem' },
  lair: { name: 'Cratera do Cisma', music: 'q_origem' },
  abismo: { name: 'Abismo do Cisma', music: 'm_abismo' },
  abfundo: { name: 'Ninho do Verme Colossal', music: 'q_reiVazio' },
  cidadela: { name: 'Cidadela do Cisma', music: 'c_cidadela', town: true },
  torre: { name: 'Torre do Cisma', music: 'm_torre' },         // épica sombria (scripts/compor_novas.py): o Rone não gostou do doom (torre_doom.mp4, guardado) nem da metal ópera (torre_opera.mp4)
  topo: { name: 'Topo da Torre do Cisma', music: 'm_topo' },   // 27/12: era a mesma da Torre (scripts/som/musicas6.py)
  casa: { name: 'Sua Casa', music: 'c_casa' },
  minas: { name: 'Mina da Forja', music: 'm_mina' },
  cripta: { name: 'Cripta das Cartas', music: 'm_cripta' },
  eco: { name: 'Templo do Eco Selado', music: 'm_eco' },
  cata: { name: 'Catacumbas do Ossário', music: 'm_catacumbas' },
  limiar: { name: 'Limiar', music: 'm_limiar' },
  arena: { name: 'Arena de Duelos', music: 'b_arena' },
  forte: { name: 'Fortaleza das Bandeiras', music: 'b_bandeiras' },
  kharum: { name: 'Oásis de Kharum', music: 'c_kharum', town: true },
  acampamento: { name: 'Acampamento de Valdora', music: 'c_acampamento', town: true },
  estrada: { name: 'Estrada de Valdora', music: 'q_guerra' },
  clareira: { name: 'Clareira de Lira', music: 'c_clareira', town: true },
  floresta: { name: 'Floresta Morta', music: 'q_floresta' },
  templo: { name: 'Templo da Primeira Raiz', music: 'm_raiz' },
  praia: { name: 'Praia de Cômodo', music: 'c_praia', town: true },
  vigilia: { name: 'Vigília do Vale', music: 'c_vigilia', town: true },
  vale: { name: 'Vale dos Mortos', music: 'q_vale' },
  ponte: { name: 'Ponte dos Mortos', music: 'm_ponte' },
  refugio: { name: 'Refúgio Suspenso', music: 'c_refugio', town: true },
  cidade: { name: 'Cidade Submersa', music: 'm_submersa' },
  margem: { name: 'Margem das Memórias', music: 'c_margem', town: true }, rio: { name: 'Rio das Memórias', music: 'q_entre' }, galerias: { name: 'Galerias Afogadas', music: 'q_aster' }, porta: { name: 'Porta dos Três Espinhos', music: 'q_espinhos' },
  fundo: { name: 'O Fundo da Cidade', music: 'm_fundo' },
  valdora: { name: 'Ruínas de Valdora', music: 'q_valdora' },
};
// ❤️ vida baixa (pedido do Rone: "fico concentrado no MVP e nem vejo que estou morrendo"): borda vermelha pulsando,
// coração batendo e aviso; quanto menos vida, mais forte
let perigoT = 0, perigoAvisou = false;
function tickPerigo(dt) {
  const f = P.dead ? 1 : P.hp / stats.maxHp(), perigo = !P.dead && f < 0.3;
  document.body.classList.toggle('perigo', perigo); document.body.classList.toggle('perigo2', perigo && f < 0.15);
  if (!perigo) { perigoAvisou = false; return; }
  if (!perigoAvisou) { perigoAvisou = true; banner('❤️ VIDA BAIXA!'); log('❤️ <b>Vida baixa!</b> Tome uma poção ou se afaste.', 'bad'); }
  if ((perigoT -= dt) <= 0) { perigoT = f < 0.15 ? 0.6 : 0.95; Audio8.sfx('coracao'); }
}
// 🚪 botão de sair das masmorras (pedido do Rone: "botão de sair nas DG, principalmente Torre e Cratera")
const btnSairDG = (() => { const b = document.createElement('button'); b.id = 'btn-sair-dg'; b.className = 'hidden'; b.innerHTML = '🚪 Sair'; document.body.appendChild(b);
  b.addEventListener('pointerdown', e => { e.stopPropagation(); e.preventDefault(); Audio8.sfx('click'); const o = ondeDG(); if (!o) return;
    dialog('🚪 Sair', `Quer mesmo sair de <b>${o.nome}</b>?${o.aviso ? `<br><small>${o.aviso}</small>` : ''}`, [{ label: '✅ Sim, sair', fn: () => { o.sair(); } }, { label: 'Ficar' }]); }); return b; })();
function ondeDG() {
  if (!inTower(P.z) || P.dead) return null; const z = zoneOf(P.x, P.z);
  if (z === 'casa' || /^casa/.test(z) || z === 'castelo') return null;
  if (typeof MASMORRAS !== 'undefined' && MASMORRAS[z] && MASMORRAS[z].saida) return { nome: MASMORRAS[z].nome || 'a masmorra', aviso: MASMORRAS[z].aviso || 'A corrida desta vez não conta.', sair: () => { const s = MASMORRAS[z].saida; P.x = s.x; P.z = s.z; P.y = groundY(P.x, P.z); P.vy = 0; camS.x = P.x; camS.z = P.z; Audio8.sfx('warp'); } };
  if (typeof Tower !== 'undefined' && Tower.floor >= 100) return { nome: 'o Abismo', aviso: 'Você volta para a Cratera do Cisma.', sair: () => Tower.enter(99) };
  if (typeof Tower !== 'undefined' && Tower.floor >= 0) return { nome: 'a Torre do Cisma', aviso: 'Você sai pela porta da Torre.', sair: () => Tower.enter(-1) };
  return null;
}
let sairT = 0;
function update(dt) {
  tickAlvo(); tickPerigo(dt);
  if ((sairT -= dt) <= 0) { sairT = 0.5; btnSairDG.classList.toggle('hidden', !ondeDG()); }
  time += dt; windU.value = time; Bosque.VENTO.value = time % 3600; WAVES.offset.set(time * 0.012, time * 0.02);
  updatePlayer(dt);
  // monstro muito longe (outro mapa): não pensa nem desenha (agora há mais monstros por mapa)
  for (const m of mobs) {
    const longe = !m.d.boss && !m.d.mini && Math.abs(m.x - P.x) + Math.abs(m.z - P.z) > 170;
    if (longe !== !!m.longe) { m.longe = longe; if (m.model && m.model.g) m.model.g.visible = !longe; }
    if (!longe) updateMob(m, dt);
  }
  separarMobs(dt);
  for (const r of respawnQ) r.t -= dt;
  respawnQ = respawnQ.filter(r => { if (r.t <= 0) { spawnMob(r.type, r.area, r.at); return false; } return true; });
  for (const d of drops) {
    d.t += dt; d.m.rotation.y += dt * (d.m.userData.flat ? 0.6 : 3);
    // pega sozinho: o item fica 2,5 s no chão para dar tempo de ver (pedido do Rone: "ficou tão bonito, deixa lá uns 2 segundos") e depois voa para você (até 60 m)
    const dd = Math.hypot(P.x - d.x, P.z - d.z);
    if (d.t > 300 && dd > 60) { d.taken = true; scene.remove(d.m); continue; }   /* 22/12: item esquecido longe some em 5 min (antes ficava para sempre na memória) */
    if (d.t > DROP_ESPERA && !P.dead && dd < 60) { const k = Math.min(1, dt * (6 + d.t * 6)); d.x += (P.x - d.x) * k; d.z += (P.z - d.z) * k; d.m.position.set(d.x, P.y + 0.8 + Math.min(1.5, dd * 0.15), d.z); }
    else d.m.position.y = (typeof pisoY === 'function' ? pisoY(d.x, d.z) : groundY(d.x, d.z)) + 0.4 + (d.m.userData.flat ? 0 : Math.sin(d.t * 4) * 0.1) + (d.t < 0.5 ? Math.sin(d.t / 0.5 * Math.PI) * 0.9 : 0);   // pulinho ao sair do bicho
  }
  if (typeof Vida !== 'undefined') Vida.update(dt);
  if (typeof Quests !== 'undefined') Quests.update(dt);
  if ((ambAcc += dt) > 0.25) { ambAcc = 0; const zz = zoneOf(P.x, P.z); Audio8.ambient(zz === 'areias' || zz === 'kharum' ? 'deserto' : zz === 'torre' || zz === 'topo' || zz === 'cidadela' || zz === 'lair' ? 'torre' : zz === 'solmira' || zz === 'sitio' ? 'vila' : 'campo', (LASTDAY ? LASTDAY.night : 0) > 0.5); }
  if (P.moving && P.onGround && !P.dead && (stepAcc += dt * stats.speed() / 6.2) > 0.34) { stepAcc = 0; Audio8.step(P.x > 48); }
  updateFx(dt); updateProjs(dt); updateMinions(dt); Tower.update(dt); Cisma.update(dt); Campos.update(dt); if (typeof Valdora !== 'undefined') Valdora.update(dt); if (typeof Floresta !== 'undefined') Floresta.update(dt); if (typeof Praia !== 'undefined') Praia.update(dt); if (typeof Vale !== 'undefined') Vale.update(dt); if (typeof Cidade !== 'undefined') Cidade.update(dt); if (typeof Memorias !== 'undefined') Memorias.update(dt); if (typeof Terras !== 'undefined') Terras.update(dt); if (typeof BoasVindas !== 'undefined') BoasVindas.update(dt); if (typeof Solmira !== 'undefined' && Solmira.update) Solmira.update(dt); if (typeof Cidades !== 'undefined') Cidades.update(dt); if (typeof Festas !== 'undefined') Festas.update(dt); if (typeof Conversas !== 'undefined') Conversas.update(dt); Kvx.update(dt); decorTick(dt); Net.update(dt); if (typeof Partilha !== 'undefined') Partilha.update(dt); if (typeof Guilda !== 'undefined') Guilda.update(dt); if (typeof Grupo !== 'undefined') Grupo.update(dt); if (typeof Verme !== 'undefined') Verme.update(dt); if (typeof Mascotes !== 'undefined') Mascotes.update(dt); if (typeof Presenca !== 'undefined') Presenca.update(dt); if (typeof Jornada !== 'undefined') Jornada.update(dt); Net.tickMyBubble(dt);
  for (const c of corpses) { c.t -= dt; if (c.inst) c.inst.update(dt); else if (c.spr) c.spr.update(dt, { dead: true, face: c.face, fade: Math.min(1, c.t * 1.5) }); else if (c.m3) { c.m3.rotation.z = Math.min(Math.PI / 2, c.m3.rotation.z + dt * 6); } if (c.t < 0.5) c.g.position.y -= dt * 2; if (c.t <= 0) scene.remove(c.g); }
  corpses = corpses.filter(c => c.t > 0);
  for (const n of NPCS) if (n.inst) n.inst.update(dt); else if (n.spr) n.spr.update(dt, { face: Math.hypot(P.x - n.x, P.z - n.z) < 7 ? Math.atan2(P.x - n.x, P.z - n.z) : n.face0 });
  if (typeof CeuVivo !== 'undefined' && CeuVivo) CeuVivo.update(dt);   /* 🐉 dragões, grifos, águias e gárgulas de enfeite */
  if (typeof Povo3D !== 'undefined') Povo3D.update(dt); if (typeof Placas !== 'undefined') Placas.update(dt);   /* 🪧 o que cada um faz */
  for (const c of clouds) { c.position.x += dt * 1.2; if (c.position.x > WX + 20) c.position.x = -WX - 20; }
  if (Math.random() < dt * 2 && smokes.length) {
    const s = smokes[irand(0, smokes.length - 1)];
    if (Math.hypot(s.x - P.x, s.z - P.z) < 60) {
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.3, 6, 5), new THREE.MeshBasicMaterial({ color: 0xdddddd, transparent: true, opacity: 0.5 }));
      m.position.copy(s); scene.add(m);
      fx.push({ m, v: new THREE.Vector3(rand(-0.2, 0.2), 0.8, rand(-0.2, 0.2)), life: 2.5, max: 2.5, kind: 'note', own: m.geometry });
    }
  }
  // o NPC desenhado fica sempre de frente para a tela (deita junto com a câmera); o ícone sobe na mesma direção,
  // senão a cabeça e a bolinha se desencontravam quando a câmera inclina ou o jogador anda em volta (pedido do Rone)
  NPC_UP.setFromMatrixColumn(camera.matrixWorld, 1).normalize();
  for (const n of NPCS) { const yb = (n.bangY || 2.3) + 0.35 + (n.papel ? (n.placaAlt || .5) + .25 : 0) + Math.sin(time * 3) * 0.15, yp = (n.bangY || 2.3) + (n.placaG ? .02 : 0.25);
    if (n.spr) { npcAcima(n, n.bang, yb); if (n.papel) npcAcima(n, n.papel, yp); }
    else { n.bang.position.set(0, yb, 0); if (n.papel) n.papel.position.set(0, yp, 0); }
    npcMark(n); }
  let z = zoneOf(P.x, P.z); if (z === 'cata' && typeof Catacumba !== 'undefined' && (Catacumba.andarEm(P.x, P.z) || {}).lim) z = 'limiar';   /* a ilha tem o nome e a música dela */
  if (z !== zone) {
    zone = z; Audio8.play(Musica.de(z)); if (ARTE_CIDADE[z]) cartazCidade(z); else banner(ZONES[z].name); $('zonename').textContent = ZONES[z].name;
    log(`Você entrou em <b>${ZONES[z].name}</b>.`, 'sys');
    if (ZONES[z].town) P.home = z;
  }
  if (P.combo && (P.comboT -= dt) <= 0) { if (P.combo >= 3) log(`Combo final: ${P.combo}`, 'sys'); P.combo = 0; }
  // ciclo de dia e noite (30 min por dia; dia mais longo que a noite)
  const DAY = LASTDAY = dayCycle();
  Pintura3D.NOITE.value = inTower(P.z) ? 1 : DAY.night;   /* vitrais das casas acendem de noite (e dentro das salas) */
  sky.material.uniforms.sunDir.value.copy(DAY.sunDir); Bosque.SOL.value.copy(DAY.sunDir); sky.material.uniforms.night.value = DAY.night;
  sun.intensity = DAY.sunI; sun.color.copy(DAY.sunC); hemi.intensity = DAY.hemiI; hemi.color.copy(DAY.hemiC);
  // nos mapas de fora (Valdora, Floresta, Praia) a noite tem luar: antes o chão ficava preto e só sobravam vultos
  if (inVal(P.z) && DAY.night > 0) { hemi.intensity = Math.max(hemi.intensity, 0.42 + 0.85 * DAY.night); hemi.color.lerp(LUAR, 0.6 * DAY.night); sun.intensity = Math.max(sun.intensity, 0.55 * DAY.night); sun.color.lerp(LUAR, DAY.night); }
  /* 23/12: luar também no mapa do Reino (Solmira, campos, deserto), mais leve: no celular a noite ficava preta */
  else if (!inTower(P.z) && DAY.night > 0) { hemi.intensity = Math.max(hemi.intensity, 0.42 + 0.5 * DAY.night); hemi.color.lerp(LUAR, 0.45 * DAY.night); sun.intensity = Math.max(sun.intensity, 0.45 * DAY.night); sun.color.lerp(LUAR, 0.9 * DAY.night); }
  const des = inTower(P.z) ? 0 : smooth(40, 70, P.x);
  skyMat.uniforms.horizon.value.copy(SKY_GREEN).lerp(SKY_DESERT, des); skyMat.uniforms.top.value.copy(SKY_TOP_G).lerp(SKY_TOP_D, des); const dark = inTower(P.z) ? 1 : inNorte(P.z) ? 0 : Math.max(smooth(150, 166, P.x), typeof Cisma !== 'undefined' ? 0.86 * Cisma.perto() : 0);
  skyMat.uniforms.horizon.value.lerp(DAY.horizon, DAY.mixH); skyMat.uniforms.top.value.lerp(DAY.top, DAY.mixT);
  if (des > 0 && dark < 1) { const k = des * (1 - dark) * DAY.light; sun.intensity *= 1 + 0.12 * k; sun.color.lerp(SOL_DESERTO, 0.45 * k); hemi.color.lerp(CEU_DESERTO, 0.5 * k); }   /* sol forte e quente no deserto */
  if (dark > 0) { skyMat.uniforms.horizon.value.lerp(DARK_H, dark); skyMat.uniforms.top.value.lerp(DARK_T, dark); }
  if (inCidade(P.x, P.z)) { skyMat.uniforms.horizon.value.lerp(CID_H_, 0.95); skyMat.uniforms.top.value.lerp(CID_T, 0.95); }
  if (inMem(P.x, P.z)) { skyMat.uniforms.horizon.value.lerp(MEM_H_, 0.97); skyMat.uniforms.top.value.lerp(MEM_T, 0.97); }
  else if (inVale(P.x, P.z)) { skyMat.uniforms.horizon.value.lerp(VALE_H_, 0.9); skyMat.uniforms.top.value.lerp(VALE_T, 0.9); }
  else if (inFlo(P.x, P.z)) { skyMat.uniforms.horizon.value.lerp(FLO_H, 0.97); skyMat.uniforms.top.value.lerp(FLO_T, 0.97); }
  else if (inPraia(P.x, P.z)) { const kd = (1 - DAY.night) * Math.min(1, DAY.light * 1.1); skyMat.uniforms.horizon.value.lerp(PRAIA_H_, 0.85 * kd); skyMat.uniforms.top.value.lerp(PRAIA_T_, 0.95 * kd); if (DAY.dusk > 0) { skyMat.uniforms.horizon.value.lerp(PRAIA_PS, 0.78 * DAY.dusk); skyMat.uniforms.top.value.lerp(PRAIA_PT, 0.62 * DAY.dusk); } }   /* 24/12: céu azul de praia */
  else if (inVal(P.z) && !inPraia(P.x, P.z)) { skyMat.uniforms.horizon.value.lerp(ASH_H, 0.85); skyMat.uniforms.top.value.lerp(ASH_T, 0.85); }
  skyMat.uniforms.cisma.value = inVale(P.x, P.z) ? 1 : inFlo(P.x, P.z) ? 0.6 : inTower(P.z) || inVal(P.z) ? 0 : 0.8 * dark; skyMat.uniforms.tempo.value = time;   /* a cicatriz no céu, vista também da Floresta Morta */
  /* 🌑 25/12 (o Rone: "era um mapa meio que sombrio e não está mais"): a Floresta Morta vive num fim de tarde sem sol. Luz fraca e fria, névoa fechada;
     na Clareira de Lira clareia um pouco. De noite escurece menos, para o celular não ficar preto */
  { const k = inFlo(P.x, P.z) && typeof Floresta !== 'undefined' && Floresta.escuro ? Floresta.escuro(P.x, P.z) : 0, n = 1 - 0.55 * DAY.night;
    if (k > 0) { floFog = true; sun.intensity *= 1 - 0.68 * k * n; sun.color.lerp(FRIO_SOL, 0.8 * k); hemi.intensity *= 1 - 0.4 * k * n; hemi.color.lerp(FRIO_CEU, 0.75 * k); scene.fog.near = lerp(FOG_N, 8, k); scene.fog.far = lerp(FOG_F, TOUCH ? 74 : 92, k); }
    else if (floFog) { floFog = false; scene.fog.near = FOG_N; scene.fog.far = FOG_F; } }
  if (typeof Terras !== 'undefined') Terras.luz(skyMat.uniforms, sun, hemi, scene.fog, DAY);
  if (typeof Biblioteca !== 'undefined') Biblioteca.luz(hemi, sun);
  if (typeof Devorador !== 'undefined' && !emTerra(P.z)) Devorador.ceu(skyMat.uniforms, hemi, sun);   /* 🌑 Noite Vermelha */
  if (typeof Props !== 'undefined' && Props.setNight) Props.setNight(DAY.night);
  mountains.material.color.copy(skyMat.uniforms.horizon.value).multiplyScalar(1 - 0.45 * dark).lerp(MOUNT_C, 0.10 * (1 - des)).lerp(SERRA_DESERTO, 0.16 * des * (1 - dark) * (1 - DAY.night)); mountains.scale.y = 1 - 0.6 * des * (1 - dark);   /* no deserto o fundo é serra avermelhada na poeira, não um paredão marrom */
  updateFireflies(dt, DAY.night * (1 - dark));
  scene.fog.color.copy(skyMat.uniforms.horizon.value);
  if (typeof SpriteKit !== 'undefined') SpriteKit.setLight((1 - 0.3 * dark) * (0.62 + 0.38 * DAY.light));
}

function updatePlayer(dt) {
  if (P.dead) {
    P.deadT -= dt;
    if (P.deadT <= 0) {
      P.dead = false; P.hp = Math.round(stats.maxHp() * 0.5); P.sp = Math.round(stats.maxSp() * 0.5);
      const h = P.voltaFac ? ArenaFac.volta() : P.voltaCastelo && typeof Castelo !== 'undefined' ? Castelo.volta() : P.voltaForte && typeof Guerra !== 'undefined' ? Guerra.volta() : P.voltaArena && typeof Arena !== 'undefined' ? Arena.volta() : typeof Carmesim !== 'undefined' && Carmesim && Carmesim.dentro() ? Carmesim.volta() : emTerra(P.z) && typeof Terras !== 'undefined' && Terras.dentro ? Terras.casa(Terras.dentro.cid.z) : inMem(P.x, P.z) ? { x: MREF.x + 3, z: MREF.z + 7 } : inCidade(P.x, P.z) ? { x: CREF.x + 3, z: CREF.z + 7 } : homePos();   /* nas terras do fundo, volta para a cidade de lá */
      if (P.voltaForte) { P.voltaForte = false; P.hp = stats.maxHp(); P.sp = stats.maxSp(); }
      if (P.voltaFac) { P.voltaFac = false; P.hp = stats.maxHp(); P.sp = stats.maxSp(); }
      if (P.voltaCastelo) { P.voltaCastelo = false; P.hp = stats.maxHp(); P.sp = stats.maxSp(); }   /* 22/12: esta linha estava dentro do comentário: quem morria no Duelo uma vez voltava sempre para o castelo */
      P.x = h.x; P.z = h.z; P.y = groundY(P.x, P.z);
    }
    return;
  }
  for (const k in P.cds) P.cds[k] = Math.max(0, P.cds[k] - dt);
  for (const k in P.buffs) { P.buffs[k].t -= dt; if (P.buffs[k].t <= 0) delete P.buffs[k]; }
  P.cast = Math.max(0, P.cast - dt * 2.5);
  P.atkCd -= dt; P.attackAnim = Math.max(0, P.attackAnim - dt * 4); P.dance = Math.max(0, P.dance - dt * 1.5);
  P.hurtT = Math.max(0, P.hurtT - dt); P.dashCd -= dt; Calma.meu(() => { if (typeof Degraus !== 'undefined') Degraus.update(dt); if (typeof Poderes !== 'undefined') Poderes.update(dt); });

  P.regenT += dt;
  if (P.regenT >= (P.sit ? 1 : 3)) {
    P.regenT = 0;
    P.hp = Math.min(stats.maxHp(), P.hp + Math.max(1, Math.floor(stats.maxHp() * 0.02 + P.vit * 0.3)));
    // SP volta devagar em pé (1%) e mais rápido sentado (2,5%), como no Ragnarok: na luta, poção azul ou sentar
    P.sp = Math.min(stats.maxSp(), P.sp + Math.max(1, Math.floor(stats.maxSp() * (P.sit ? 0.025 : 0.01) + P.int * (P.sit ? 0.2 : 0.1))));
  }
  const rg = badd('regen'); if (rg) P.hp = Math.min(stats.maxHp(), P.hp + stats.maxHp() * rg * dt);

  let ix = 0, iz = 0;
  if (!dialogOpen) {
    if (keys.w || keys.arrowup) iz += 1; if (keys.s || keys.arrowdown) iz -= 1;
    if (keys.a) ix += 1; if (keys.d) ix -= 1;
    if (joy.x || joy.y) { ix -= joy.x; iz -= joy.y; }
    if (typeof Controle !== 'undefined' && (Controle.x || Controle.y)) { ix -= Controle.x; iz -= Controle.y; }   // controle (Xbox etc.)
    if (keys.arrowleft) camS.yaw += dt * 2.2; if (keys.arrowright) camS.yaw -= dt * 2.2;
  }
  P.moving = false;
  let vx = 0, vz = 0;
  if ((ix || iz) && AUTO.on) autoStop('');
  if ((ix || iz) && P.caca) P.caca = null;
  if ((ix || iz) && (P.falarCom || P.falarPovo)) P.falarCom = P.falarPovo = null;
  if (P.falarPovo && !dialogOpen) { const o = P.falarPovo; if (Math.hypot(o.x - P.x, o.z - P.z) < 3 || (!AUTO.on && !P.qGo && Math.hypot(o.x - P.x, o.z - P.z) < 6)) { P.qGo = null; if (AUTO.on) autoStop(''); falaPovo(o); } }
  if (P.falarCom && !dialogOpen && Math.hypot(P.falarCom.x - P.x, P.falarCom.z - P.z) < (P.falarCom.raio || 3) - .3) { const n = P.falarCom; P.falarCom = null; if (AUTO.on) autoStop(''); talk(n); }
  if (!ix && !iz && P.caca && !dialogOpen) {                       // PC: monstro clicado — vai até ele e ataca até cair
    const m = P.caca, d = Math.hypot(m.x - P.x, m.z - P.z);
    const limite = typeof AutoCaca !== 'undefined' && AutoCaca.on ? 140 : 45;   // na caça automática o raio pode ser grande (antes largava o bicho a 45 m, escolhia de novo e ficava parado)
    if (m.dead || !mobs.includes(m) || d > limite || P.dead) P.caca = null;
    else { P.face = Math.atan2(m.x - P.x, m.z - P.z); const alc = CLS().range - (CLS().ranged ? 0.3 : 0.6) + (m.d.rad ?? (m.d.boss ? 1.6 : 0));   // chega um pouco DENTRO do alcance (antes parava 20 cm fora e batia no vento para sempre)
      const pare = typeof TerrasMvps !== 'undefined' && AutoCaca.on && TerrasMvps.parado(), sv = !pare && typeof Desvio !== 'undefined' && AutoCaca.on ? Desvio.para(m, alc) : null;   /* no automático, sai do círculo antes de bater */
      if (pare) { if (d <= alc) attack(); }
      else if (sv) { const e = Math.hypot(sv.x - P.x, sv.z - P.z), sp = stats.speed(); if (e > .35) { vx = (sv.x - P.x) / e * sp; vz = (sv.z - P.z) / e * sp; P.face = Math.atan2(vx, vz); P.moving = true; P.sit = false; } else if (d <= alc) attack(); }
      else if (d > alc) {
        // contorna árvore, carroça e cerca até o bicho (antes ia em linha reta e ficava empurrando o obstáculo para sempre)
        let tx = m.x, tz = m.z; const cw = typeof Caminho !== 'undefined' ? null : capitalWp(m); if (cw) { tx = cw.x; tz = cw.z; }   // do outro lado do muro de Solmira: vai pelo portão
        if (!linhaLivre(P.x, P.z, tx, tz)) {
          const R = P.cacaRota; if (!R || R.m !== m || time - R.t > 1.5) { const q = acharCaminho(P.x, P.z, tx, tz); P.cacaRota = { m, t: time, pts: q || [], custo: q && q.chegou ? q.custo : null, sem: q && q.chegou ? 0 : R && R.m === m && R.sem || time }; }   /* sem: desde quando não existe caminho até ele */
          const pts = P.cacaRota.pts, pisa = Math.max(0.4, stats.speed() * dt * 0.8); while (pts.length > 1 && (Math.hypot(pts[0].x - P.x, pts[0].z - P.z) < pisa || linhaLivre(P.x, P.z, pts[1].x, pts[1].z))) pts.shift();
          if (pts[0]) { tx = pts[0].x; tz = pts[0].z; }
        }
        const dd = Math.hypot(tx - P.x, tz - P.z) || 1, sp = stats.speed(); vx = (tx - P.x) / dd * sp; vz = (tz - P.z) / dd * sp; P.face = Math.atan2(vx, vz); P.moving = true; P.sit = false;
        // não chega de jeito nenhum (outro lado do rio, cercado): larga esse e a caça automática escolhe outro
        const C = P.cacaChk, dz2 = cw ? Math.hypot(tx - P.x, tz - P.z) : P.cacaRota && P.cacaRota.m === m && time - P.cacaRota.t < 1.6 && P.cacaRota.custo ? Math.max(d, P.cacaRota.custo) : d;   /* dando a volta, o que tem que diminuir é o caminho que falta, não a reta */
        /* 02/01: bicho preso entre árvores. O vaivém dele contava como "estou chegando" e o automático ficava uns 20 s olhando. Agora também larga se não existe caminho há 3 s, ou se passou do tempo que a caminhada levaria */
        if (!C || C.m !== m || m.hp < C.hp) P.cacaChk = { m, t: time, d: dz2, t0: time, lim: 5 + 1.8 * dz2 / sp, hp: m.hp };
        else {
          if (time - C.t0 < 2) C.lim = Math.max(C.lim, 5 + 1.8 * dz2 / sp); const cr = P.cacaRota, sem = cr && cr.m === m && time - cr.t < 1.6 ? cr.sem : 0;
          if (sem && time - sem > 3 || time - C.t0 > C.lim || time - C.t > 3 && dz2 > C.d - 0.8) { m.inalcancavel = time; P.caca = null; P.cacaRota = null; P.cacaChk = null; } else if (time - C.t > 3) { C.t = time; C.d = dz2; }
        }
      } else { P.cacaChk = null; attack(); } }
  }
  if (!ix && !iz && AUTO.on && !dialogOpen) {                      // andando sozinho até o objetivo da missão
    const d = autoDir(dt);
    if (d) {
      P.sit = false;
      let df = ((Math.atan2(d.x, d.z) - P.face + Math.PI) % TAU + TAU) % TAU - Math.PI;
      if (P.attackAnim <= 0.3) P.face += df * Math.min(1, dt * 16);
      const sp = stats.speed() * (P.attackAnim > 0.5 ? 0.5 : 1); vx = d.x * sp; vz = d.z * sp; P.moving = true;   // golpeando, anda mais devagar
    }
  }
  if (ix || iz) {
    P.sit = false;
    const l = Math.hypot(ix, iz); ix /= l; iz /= l;
    const fx_ = Math.sin(camS.yaw + Math.PI), fz = Math.cos(camS.yaw + Math.PI);
    vx = fx_ * iz + fz * ix; vz = fz * iz - fx_ * ix;
    const tf = Math.atan2(vx, vz);
    let df = ((tf - P.face + Math.PI) % TAU + TAU) % TAU - Math.PI;
    if (P.attackAnim <= 0.3) P.face += df * Math.min(1, dt * 14);
    const sp = stats.speed() * (P.attackAnim > 0.5 ? 0.5 : 1);
    vx *= sp; vz *= sp; P.moving = true;
  }
  if (P.dashT > 0) { P.dashT -= dt; vx = Math.sin(P.face) * 17; vz = Math.cos(P.face) * 17; if (Math.random() < 0.6) burst(new THREE.Vector3(P.x, P.y + 0.3, P.z), 0xffffff, 1, 1, 0.3); }
  if (typeof Nado !== 'undefined' && Nado.ativo) { const v = Math.hypot(vx, vz); if (v > 5.2) { vx *= 5.2 / v; vz *= 5.2 / v; } P.dashT = 0; }   /* nadar é mais devagar que correr */
  const nx = P.x + vx * dt, nz = P.z + vz * dt;
  // já está DENTRO de um lugar bloqueado (beira do rio, empurrão de bicho): deixa sair andando para qualquer lado
  // (antes recusava todo passo e o AUTO da Lady Ingrid travou na margem do rio nos Campos Dourados)
  const alto = typeof Ninho !== 'undefined' && Ninho && Ninho.ar(dt, vx, vz);
  if (alto) { /* quem manda é o ninho.js */ } else if (!P.dead && blocked(P.x, P.z) && (!inTower(P.z) || zoneOf(P.x, P.z) === 'casa' || (typeof Catacumba !== 'undefined' && Catacumba.atual >= 0 && P.y > -0.5))) {   /* em casa também: o móvel novo pode cair em cima de você */ const f = pontoLivre(P.x, P.z); if (f) { P.x += (f.x - P.x) * Math.min(1, dt * 8); P.z += (f.z - P.z) * Math.min(1, dt * 8); } }
  else { if (!blocked(nx, P.z)) P.x = nx; if (!blocked(P.x, nz)) P.z = nz; }
  const gy = pisoY(P.x, P.z);
  if (alto) { } else if (typeof Nado !== 'undefined' && Nado.passo(dt, vx, vz)) { /* água funda: quem manda é o nado (nado.js) */ } else {
  P.vy -= 20 * dt; P.y += P.vy * dt;
  if (P.y <= gy) { P.y = gy; P.vy = 0; P.onGround = true; } else P.onGround = P.y - gy < 0.05; }
  if (Object.keys(P.buffs).length && Math.random() < 0.2) burst(new THREE.Vector3(P.x, P.y + rand(0.3, 1.5), P.z), CLS().colors.accent, 1, 0.8, 0.5);

  for (const d of drops) if (!P.noAr && d.t > DROP_ESPERA && Math.hypot(d.x - P.x, d.z - P.z) < 1.3) {
    d.taken = true; scene.remove(d.m);
    if (d.id === 'zeny') { P.zeny += d.n; Audio8.sfx('coin'); floater(d.x, P.y + 1.5, d.z, `+${d.n} cr`, 'zeny'); }
    else { P.inv[d.id] = (P.inv[d.id] || 0) + d.n; if (typeof d.id === 'string' && d.id.startsWith('mestre_') && typeof CartasPoder !== 'undefined' && CartasPoder) CartasPoder.ganhou(d.id); Audio8.sfx((ITEMS[d.id].rar || 0) >= 3 || /^carta_/.test(d.id) ? 'raro' : 'pick'); floater(P.x, P.y + 2.2 + (pegouN++ % 3) * 0.45, P.z, `+${ITEMS[d.id].ic || '📦'} ${ITEMS[d.id].name}`, 'item'); if (!(typeof Vida !== 'undefined' && Vida.pickMsg(d.id, d.n))) log(`Você pegou <b>${ITEMS[d.id].name}</b>.`, 'item'); buildHotbar(); }
  }
  drops = drops.filter(d => !d.taken);
  checkGrave();

  nearNpc = null;
  if (!P.noAr) for (const n of NPCS) if (Math.hypot(n.x - P.x, n.z - P.z) < (n.raio || 3)) nearNpc = n;
  // quadro de caça mais perto que o NPC: fica com o quadro (antes o NPC do lado "roubava" o toque)
  if (nearNpc && typeof Quests !== 'undefined' && Quests.quadroPerto && Quests.quadroPerto() < Math.hypot(nearNpc.x - P.x, nearNpc.z - P.z)) nearNpc = null;
  const pr = $('prompt'); if (!pr.dataset.on) { pr.dataset.on = 1; pr.style.pointerEvents = 'auto'; pr.style.cursor = 'pointer'; pr.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); if (dialogOpen || P.dead) return; if (nearNpc) talk(nearNpc); else if (nearUse) nearUse.fn(); }); }   /* o aviso "Falar com" também é botão: antes tapava o clique */
  nearUse = !nearNpc ? ((typeof Livros !== 'undefined' && Livros.nearest()) || (typeof Ranking !== 'undefined' && Ranking.nearest()) || (typeof Eventos !== 'undefined' && Eventos.nearest()) || (typeof Praia !== 'undefined' && Praia.nearest()) || (typeof Memorias !== 'undefined' && Memorias.nearest()) || (typeof Tower !== 'undefined' && Tower.nearest && Tower.nearest()) || (typeof Casa !== 'undefined' && Casa.nearest()) || (typeof Comodos !== 'undefined' && Comodos.nearest()) || (typeof Castelo !== 'undefined' && Castelo.nearest()) || (typeof Vida !== 'undefined' && Vida.nearest()) || (typeof Mascotes !== 'undefined' && Mascotes.nearest()) || (typeof Quests !== 'undefined' && Quests.nearest()) || null) : null;
  if (nearNpc && !dialogOpen) { pr.innerHTML = typeof Controle !== 'undefined' && Controle.ligado ? `🎮 <b>[A]</b> Falar com ${nearNpc.name}` : TOUCH ? `Toque 💬 para falar com ${nearNpc.name}` : `<b>[F]</b> Falar com ${nearNpc.name}`; pr.classList.remove('hidden'); }
  else if (nearUse && !dialogOpen) { pr.innerHTML = typeof Controle !== 'undefined' && Controle.ligado ? `🎮 <b>[A]</b> ${nearUse.label}` : TOUCH ? `Toque 💬: ${nearUse.label}` : `<b>[F]</b> ${nearUse.label}`; pr.classList.remove('hidden'); }
  else pr.classList.add('hidden');
  $('t-talk').classList.toggle('hidden', !(nearNpc || nearUse) || dialogOpen);
}

// monstros que perseguem você se espalham em volta em vez de ocupar o mesmo ponto (os nomes ficavam encavalados)
function separarMobs(dt) {
  const perto = mobs.filter(m => !m.dead && (m.state === 'chase' || m.moving) && Math.hypot(m.x - P.x, m.z - P.z) < 22 && !(m.nid && typeof Partilha !== 'undefined' && !Partilha.meu(m)) && m.type !== 'kravenox');
  for (let i = 0; i < perto.length; i++) for (let j = i + 1; j < perto.length; j++) {
    const a = perto[i], b = perto[j], dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz) || 0.01, min = 1.1 + (a.d.rad || 0) + (b.d.rad || 0) + (a.d.boss || a.d.mini ? 1 : 0) + (b.d.boss || b.d.mini ? 1 : 0);
    if (d >= min) continue;
    const k = Math.min(0.5, (min - d) * 0.5) * Math.min(1, dt * 8), ux = dx / d, uz = dz / d;
    // chefe não é empurrado pelos bichos menores (pedido do Balhuk: a Larva Incendiária chamava ajudantes, eles ficavam entre ela e
    // o jogador e empurravam a Larva para trás: ela "andava" sem nunca chegar e ficava parada apanhando). Só o menor sai da frente.
    const gA = a.d.boss || a.d.mini || a.d.field ? 1 : 0, gB = b.d.boss || b.d.mini || b.d.field ? 1 : 0, ka = gA > gB ? 0 : gB > gA ? k * 2 : k, kb = gB > gA ? 0 : gA > gB ? k * 2 : k;
    if (ka && !blocked(a.x - ux * ka, a.z - uz * ka, 0.4)) { a.x -= ux * ka; a.z -= uz * ka; }
    if (kb && !blocked(b.x + ux * kb, b.z + uz * kb, 0.4)) { b.x += ux * kb; b.z += uz * kb; }
  }
}
// mini chefes, alfas e chefes de campo chamam monstrinhos da região quando a luta começa (ideia do Ludi)
function invocar(m, dt) {
  if (m.tmvp) return;   /* os chefes das Terras lutam sozinhos: os golpes deles já enchem o chão */
  if (m.invocado || m.servoKvx || m.dg || m.d.world || !(m.d.mini || m.d.alfa || m.d.field) || P.dead) return;
  if (m.hp >= m.maxHp || Math.hypot(m.x - P.x, m.z - P.z) > 22) return;              // só depois que você bate nele
  if (m.invT === undefined) m.invT = 3;
  if ((m.invT -= dt) > 0) return; m.invT = 14;
  const meus = mobs.filter(o => o.chefeDono === m && !o.dead); if (meus.length >= 6) return;
  let t = m.d.base && MOBDEF[m.d.base] ? m.d.base : null;
  if (!t) { let bd = 1e9; for (const sp of SPAWNS) { const D = MOBDEF[sp.type]; if (!D || D.boss || D.mini || D.field || D.alfa) continue; const cx = sp.at ? sp.at.x : (sp.area[0] + sp.area[1]) / 2, cz = sp.at ? sp.at.z : (sp.area[2] + sp.area[3]) / 2, d = Math.hypot(cx - m.x, cz - m.z); if (d < bd) { bd = d; t = sp.type; } } }
  if (inTower(m.z) && m.towerFloor !== undefined) { const viz = mobs.find(o => o.towerFloor === m.towerFloor && !o.d.mini && !o.chefeDono); t = viz ? viz.type : t; }
  if (!t) return;
  const n = Math.min(3, 6 - meus.length), base = mobs.find(o => o.towerFloor === m.towerFloor && o.type === t && !o.d.mini && !o.chefeDono);
  for (let k = 0; k < n; k++) {
    const a = rand(0, TAU); let x = m.x + Math.sin(a) * 2.5, z = m.z + Math.cos(a) * 2.5; if (blocked(x, z)) { x = m.x; z = m.z; }
    const o = spawnMob(t, null, { x, z }); o.chefeDono = m; o.invocado = true; o.noRespawn = true; o.state = 'chase';
    const d0 = base ? base.d : o.d, kf = Math.max(1, m.d.lv - 2) / d0.lv;
    o.d = { ...d0, lv: Math.max(1, m.d.lv - 2), hp: Math.round(d0.hp * (base ? 0.6 : Math.pow(kf, 1.5) * 0.6)), atk: Math.round(d0.atk * (base ? 0.8 : kf * 0.8)), xp: Math.round(d0.xp * (base ? 0.3 : kf * 0.3)), aggro: 30, respawn: 1e9, drops: [['red', 0.1]], name: 'Cria de ' + m.d.name };
    o.hp = o.maxHp = o.d.hp; if (m.towerFloor !== undefined) o.towerFloor = m.towerFloor; if (m.masm) o.masm = m.masm;
    const sp = o.lab.querySelector('span'); if (sp) sp.innerHTML = `${o.d.name} <small>Nv ${o.d.lv}</small>`;
    burst(new THREE.Vector3(x, groundY(x, z) + 0.5, z), 0x9a5aff, 12, 3, 0.5);
  }
  ring(m.x, m.z, 4, 0x9a5aff, 0.6); Audio8.sfx('warp');
  if (!m.invAviso) { m.invAviso = 1; log(`👾 <b>${m.d.name}</b> chamou ajudantes!`, 'bad'); }
}
function updateMob(m, dt) {
  invocar(m, dt);
  if (m.chefeDono && m.chefeDono.dead && !m.dead) { m.dead = true; mobs = mobs.filter(o => o !== m); scene.remove(m.model.g); m.lab.remove(); burst(new THREE.Vector3(m.x, groundY(m.x, m.z) + 0.5, m.z), 0x9a5aff, 10, 2, 0.4); return; }   // o chefe caiu: as crias somem
  // monstro compartilhado que zerou a vida: espera o servidor confirmar a morte sem atacar; sem resposta em 4 s, cai aqui mesmo
  if (m.morrendo) {
    m.moving = false; m.atkCd = Math.max(m.atkCd, 0.5);
    if (time - m.morrendo > 4) { m.morrendo = 0; if (typeof Net !== 'undefined') Net.send({ t: 'd', id: m.nid, v: 1e6 }); killMob(m); return; }
    return;
  }
  if (m.dot) {
    m.dot.t -= dt; m.dot.acc += dt;
    if (m.dot.acc >= 1) { m.dot.acc = 0; let d = Math.max(1, Math.round(m.dot.dps)); if (typeof Mascotes !== 'undefined' && Mascotes.cap) d = Mascotes.segura(m, d); if (d > 0) { if (m.nid && typeof Partilha !== 'undefined') { Partilha.dano(m, d); m.hp = Math.max(1, m.hp - d); } else m.hp -= d; floater(m.x, groundY(m.x, m.z) + m.model.h, m.z, d, 'poison'); burst(new THREE.Vector3(m.x, groundY(m.x, m.z) + 0.6, m.z), 0x7dff4a, 4, 1.5, 0.5); if (m.hp <= 0) { killMob(m); return; } } }
    if (m.dot && m.dot.t <= 0) m.dot = null;
  }
  m.flash = Math.max(0, m.flash - dt); m.atkCd -= dt; m.moving = false; m.swing = Math.max(0, (m.swing || 0) - dt * 2);
  // Raiz Rastejante: de dia fica parada, disfarçada de tronco; à noite acorda, anda, ataca e vale mais XP
  if (m.type === 'fungolino') {
    const noite = !!(LASTDAY && LASTDAY.night > 0.35);
    if (noite !== m.noite) { m.noite = noite; const b = MOBDEF.fungolino; m.d = noite ? { ...b, aggro: 9, speed: 2.0, xp: Math.round(b.xp * 1.5) } : { ...b, speed: 0.01 }; const sp = m.lab.querySelector('span'); if (sp) sp.innerHTML = `${b.name}${noite ? ' 🌙' : ' 💤'} <small>Nv ${b.lv}</small>`; }
  }
  if (m.d.objeto) { m.state = 'idle'; m.timer = 9; m.tx = m.x; m.tz = m.z; m.atkCd = 9; }   /* 🧱 objeto que quebra (jogos.js): não anda nem ataca */
  if (m.tmvp) { TerrasMvps.roteiro(m, dt); return; }   /* 👑 os chefes das Terras seguem o relógio (terras/mvps.js) */
  if (m.type === 'kravenox') Kvx.ai(m, dt);
  else if (m.type === 'vermeColosso' && typeof Verme !== 'undefined') Verme.ai(m, dt);
  // chefe e mini-chefe que ficam presos (ex.: Primeiro Guardião na entrada da ponte) pulam até o jogador em vez de parar de atacar
  if ((m.d.boss || m.d.mini || time - (m.lastHit || -99) < 6) && !m.d.world && !m.invul && !m.morrendo && !P.dead && !m.aj && m.type !== 'kravenox' && m.type !== 'vermeColosso' && !(m.nid && typeof Partilha !== 'undefined' && !Partilha.meu(m)) && !(typeof naCidadeXZ === 'function' && naCidadeXZ(P.x, P.z))) {   // comum apanhando e preso também salta (pedido do Balhuk)
    const dP = Math.hypot(m.x - P.x, m.z - P.z);
    // "preso" = a cada 1 s, não chegou nem meio metro mais perto (empurrão dos vizinhos não conta)
    if (!(m.state === 'chase' && !(m.stun > 0) && dP < 25 && dP > (m.d.rad || 1.6) + 3.5)) { m.presoT = 0; m.chkD = dP; m.chkT = 0; }
    else if ((m.chkT = (m.chkT || 0) + dt) >= 1) { m.presoT = dP > (m.chkD ?? 1e9) - 0.5 ? (m.presoT || 0) + m.chkT : 0; m.chkD = dP; m.chkT = 0; }
    if (m.presoT > 2.5) {
      m.presoT = 0; m.chkD = undefined; let nx = P.x + (m.x - P.x) / dP * 2.6, nz = P.z + (m.z - P.z) / dP * 2.6;
      if (blocked(nx, nz, 0.8)) { nx = P.x; nz = P.z; }
      burst(new THREE.Vector3(m.x, groundY(m.x, m.z) + 1, m.z), 0xffffff, 18, 3, 0.5);
      m.x = m.tx = nx; m.z = m.tz = nz; ring(nx, nz, 3, 0xff6040, 0.5); Audio8.sfx('boom'); m.atkCd = 0.6;
      if (!m.pulouAviso && (m.d.boss || m.d.mini)) { m.pulouAviso = 1; log(`💥 <b>${m.d.name}</b> saltou até você: chefe não fica preso.`, 'bad'); }
    }
  }
  if (m.nid && typeof Partilha !== 'undefined' && !Partilha.meu(m)) Partilha.mover(m, dt);
  else if ((m.d.field || m.d.mini) && typeof Chefes !== 'undefined' && Chefes.ai(m, dt)) return;
  else if (m.stun > 0) m.stun -= dt;
  else {
    const dP = Math.hypot(m.x - P.x, m.z - P.z);
    if (m.state !== 'chase' && m.state !== 'return' && m.d.aggro && dP < m.d.aggro && !P.dead && !P.visita && !P.noAr) { m.state = 'chase'; Som.bicho(m, 'ataca'); }   /* voltando para casa não volta a perseguir: antes ia e voltava no mesmo quadro, ficava parado com 'Desviou' sem fim (Rone 08/12) */
    const reach = (m.d.boss ? 4.2 : 1.6) + (m.esc ? m.d.rad : 0), aj = typeof Bots !== 'undefined' && Bots.dentro && m.state === 'chase' ? Bots.alvoDe(m) : null;   /* 🤖 este está atrás de um bot do grupo */ if (!aj) m.aj = null;
    if (m.state === 'chase') {
      // longe demais de casa: volta (e se cura um pouco). Na Torre o salão é fechado: ninguém foge, ninguém se cura.
      // Também não se cura se acabou de apanhar (antes o chefe que saltava longe voltava a encher a vida a cada golpe).
      const chefeC = m.d.boss || m.d.field || m.d.mini, brigando = chefeC && time - (m.lastHit || -99) < 10;   // chefe apanhando não volta para casa: vem atrás de quem bate
      const naCidade = m.towerFloor === undefined && !m.invasor && (naCidadeXZ(P.x, P.z) || naCidadeXZ(m.x, m.z));   // ...mas nunca entra em cidade
      const longeCasa = m.towerFloor === undefined && !brigando && Math.hypot(m.x - m.sx, m.z - m.sz) > (m.d.field ? 70 : 32);
      if (P.dead || naCidade || longeCasa) { m.state = 'return'; if (time - (m.voltaT || -99) > 12) { m.voltaT = time; m.retT = 0; } m.esquiva = longeCasa;   /* o tempo da volta não zera a cada ida e vinda */   /* só desvia quem foi puxado longe de casa (o abuso do Balhuk); na beira da cidade ficava 'Desviou' sem parar e travava o AUTO (pedido do Rone, 04/12) */ if (time - (m.lastHit || -99) > 6) { m.hp = Math.min(m.maxHp, m.hp + m.maxHp * 0.25); if (m.nid && typeof Partilha !== 'undefined') Partilha.cura(m); } }
      else if (aj) { if (Math.hypot(m.x - aj.x, m.z - aj.z) > reach) stepMob(m, aj.x, aj.z, m.d.speed * 1.3, dt); else { m.face = Math.atan2(aj.x - m.x, aj.z - m.z); if (m.atkCd <= 0) { m.atkCd = 1.6; m.swing = 1; Som.bicho(m, 'ataca'); Bots.apanha(aj, m); } } }
      else if (dP > reach) stepMob(m, P.x, P.z, m.d.speed * 1.3, dt);
      else {
        m.face = Math.atan2(P.x - m.x, P.z - m.z);
        if (m.atkCd <= 0) {
          m.atkCd = m.d.boss ? 1.5 : 1.6; m.swing = 1; Som.bicho(m, 'ataca');
          hurtPlayer(m);
          if (m.d.boss && Math.random() < 0.35) { ring(m.x, m.z, 7, 0xe0a050, 0.6); Audio8.sfx('boom'); if (dP < 7) hurtPlayer(m, 0.7); }
        }
      }
    } else if (m.state === 'return') {
      m.retT = (m.retT || 0) + dt;
      // preso no caminho de volta: volta direto para casa (antes ficava parado no limite e apanhava de longe sem reagir)
      if (Math.hypot(m.x - m.sx, m.z - m.sz) < 1 || m.retT > 8) { if (m.retT > 8) { m.x = m.tx = m.sx; m.z = m.tz = m.sz; } m.state = 'idle'; m.retT = 0; if (!m.d.world && m.towerFloor === undefined) { m.hp = m.maxHp; if (m.nid && typeof Partilha !== 'undefined') Partilha.cura(m); } }
      else stepMob(m, m.sx, m.sz, m.d.speed * 1.6, dt);
    } else {
      m.timer -= dt;
      if (m.timer <= 0) { m.timer = rand(2, 5); const a = rand(0, TAU), r = rand(1, 5); m.tx = m.sx + Math.cos(a) * r; m.tz = m.sz + Math.sin(a) * r; if (!m.invasor && m.towerFloor === undefined && naCidadeXZ(m.tx, m.tz)) { m.tx = m.sx; m.tz = m.sz; }
        // ficou dentro da cidade (nasceu lá numa versão antiga ou foi empurrado): sai andando para fora
        if (!m.invasor && m.towerFloor === undefined && naCidadeXZ(m.x, m.z)) { for (let k = 0; k < 16; k++) { const a2 = k / 16 * TAU, x2 = m.x + Math.sin(a2) * 14, z2 = m.z + Math.cos(a2) * 14; if (!naCidadeXZ(x2, z2) && !blocked(x2, z2, 0.8)) { m.tx = x2; m.tz = z2; m.sx = x2; m.sz = z2; break; } } } }
      if (Math.hypot(m.tx - m.x, m.tz - m.z) > 0.2) stepMob(m, m.tx, m.tz, m.d.speed * 0.5, dt);
    }
  }
  const g = m.model.g;
  const far = Math.hypot(m.x - P.x, m.z - P.z) > (m.d.boss ? (TOUCH ? 90 : 140) : (TOUCH ? 48 : 70));
  g.visible = !far;
  if (far) return;
  g.position.set(m.x, pisoY(m.x, m.z), m.z);
  let df = ((m.face - g.rotation.y + Math.PI) % TAU + TAU) % TAU - Math.PI;
  g.rotation.y += df * Math.min(1, dt * 8);
  if (m.stun <= 0 || m.model.spr) m.model.anim(m, time); else g.rotation.z = Math.sin(time * 8) * 0.1;
  if (m.stun <= 0) g.rotation.z = 0;
  if (m.flash > 0 && !(m.fT > time)) { m.fT = time + 0.3; m.fA = time + 0.08; }   /* 25/12: pisca a cada golpe, sem ficar aceso o tempo todo */
  const aceso = m.fA > time; for (const mt of m.model.mats) mt.emissive.setHex(aceso ? 0xffffff : (mt.userData.em || 0));   // brilho próprio (ex.: Kravenox) volta depois do golpe
}
// andar suave de quem vem pela rede (outros jogadores e bichos de outro dono). Pedido do Rone: "andam muito mal".
// Antes corria até o ponto novo e freava (aos trancos, ~7 vezes por segundo); agora anda em velocidade constante,
// calculada para chegar ao ponto na hora em que o próximo deve chegar. Longe demais (teleporte): pula direto.
function segueSuave(o, tx, tz, dt) {
  if (o._ltx !== tx || o._ltz !== tz) {
    const ag = performance.now(), iv = o._lt ? (ag - o._lt) / 1000 : 0.15;
    if (iv > 0.04 && iv < 0.5) o._iv = o._iv ? o._iv * 0.75 + iv * 0.25 : iv;
    o._lt = ag; o._ltx = tx; o._ltz = tz;
    o._v = Math.hypot(tx - o.x, tz - o.z) / ((o._iv || 0.15) * 1.25);
  }
  const dx = tx - o.x, dz = tz - o.z, d = Math.hypot(dx, dz);
  if (d > 8) { o.x = tx; o.z = tz; return 0; }
  if (d < 0.001) return 0;
  const passo = Math.min(d, (o._v || 0) * dt + (d > 1.5 ? d * dt * 2 : 0));   // ficou muito para trás: apressa um pouco
  o.x += dx / d * passo; o.z += dz / d * passo;
  return d;
}
function stepMob(m, tx, tz, sp, dt) {
  const dx = tx - m.x, dz = tz - m.z, d = Math.hypot(dx, dz);
  if (d < 0.01) return;
  const vx = dx / d * sp * dt, vz = dz / d * sp * dt, r = (m.d.field || m.d.alfa) ? 0.45 : m.d.rad ? m.d.rad * 0.6 : m.d.boss ? 1.2 : 0.5;
  let moved = false;
  if (!blocked(m.x + vx, m.z, r)) { m.x += vx; moved = true; }
  if (!blocked(m.x, m.z + vz, r)) { m.z += vz; moved = true; }
  if (!moved && (m.d.field || m.d.alfa)) {                          // chefes contornam árvores e pedras
    const a0 = Math.atan2(dx, dz), st = sp * dt;
    for (const k of [0.6, -0.6, 1.2, -1.2, 1.8, -1.8]) { const a = a0 + k, nx = m.x + Math.sin(a) * st, nz = m.z + Math.cos(a) * st; if (!blocked(nx, nz, r)) { m.x = nx; m.z = nz; moved = true; break; } }
  }
  if (!moved) { m.tx = m.x; m.tz = m.z; m.timer = 0; }
  m.face = Math.atan2(dx, dz); m.moving = moved;
}

// ---------------------------------------------------------------- animação da Lyra
function animateLyra(dt) {
  if (L.sprite) return animateSprite(dt);
  if (L.model) return animateModel(dt);
  lyra.position.set(P.x, P.y, P.z);
  lyra.rotation.y = P.face + (P.dance > 0 ? (1 - P.dance) * TAU * 2 : 0);
  const t = time, run = P.moving && P.onGround;
  const sw = run ? Math.sin(t * 13) : 0;
  body.position.y = P.dead ? 0 : (P.sit ? -0.45 : (run ? Math.abs(Math.sin(t * 13)) * 0.06 : Math.sin(t * 2.5) * 0.015)) + (P.dance > 0 ? Math.sin(P.dance * Math.PI) * 0.5 : 0);
  body.rotation.x = P.dead ? -Math.PI / 2 : (run ? 0.12 : 0);
  if (P.dead) body.position.y = 0.2;
  L.legL.rotation.x = P.sit ? -1.5 : sw * 0.8; L.legR.rotation.x = P.sit ? -1.5 : -sw * 0.8;
  if (!P.onGround && !P.sit) { L.legL.rotation.x = -0.6; L.legR.rotation.x = 0.3; }
  if (L.skirt) L.skirt.scale.set(1 + (P.dance > 0 ? 0.35 : run ? 0.08 : 0), 1, 1 + (P.dance > 0 ? 0.35 : run ? 0.08 : 0));
  if (L.skirt) L.skirt.rotation.y = Math.sin(t * 3) * 0.1;
  if (L.cape) L.cape.rotation.x = 0.12 + (run ? 0.5 : 0) + Math.sin(t * 4) * 0.05;
  if (L.orb) L.orb.scale.setScalar(1 + Math.sin(t * 5) * 0.15);
  if (P.cast > 0) {
    L.armR.rotation.set(-1.6 - Math.sin(P.cast * Math.PI) * 0.8, 0, 0.1); L.armL.rotation.set(-1.4, 0, -0.1);
  } else if (P.attackAnim > 0 && CLS().ranged) {
    L.armR.rotation.set(-1.5, 0, 0.1); L.armL.rotation.set(-1.5 + (CLS().weapon === 'bow' ? 0 : 1.2), 0, -0.1);
  } else if (P.attackAnim > 0) {
    const a = 1 - P.attackAnim;
    L.armR.rotation.set(-2.6 + a * 3.4, 0, 0.3 - a * 0.9); L.armL.rotation.set(0.3, 0, -0.4);
  } else if (P.dance > 0) {
    L.armR.rotation.set(0, 0, 2.6 + Math.sin(t * 14) * 0.3); L.armL.rotation.set(0, 0, -2.6 - Math.sin(t * 14) * 0.3);
  } else {
    L.armR.rotation.set(-sw * 0.8, 0, 0.18 + Math.sin(t * 2) * 0.03); L.armL.rotation.set(sw * 0.8, 0, -0.18 - Math.sin(t * 2) * 0.03);
  }
  if (L.tail) L.tail.rotation.x = 0.2 + (run ? 0.5 : 0) + Math.sin(t * (run ? 13 : 2.5)) * 0.15;
  if (L.tail) L.tail.rotation.z = Math.sin(t * 2) * 0.15;
  L.head.rotation.y = P.sit ? 0 : Math.sin(t * 0.7) * 0.15;
  lyra.visible = !(P.hurtT > 0 && Math.floor(time * 30) % 2);
  if (L.ribbon) updateRibbon(dt);
}

function animateSprite(dt) {
  lyra.position.set(P.x, P.y, P.z); lyra.rotation.y = P.face;
  const mont = !!P.montado && typeof Montaria !== 'undefined';
  if (mont) Montaria.update(dt); else if (typeof Montaria !== 'undefined') Montaria.update(dt);
  const nd = typeof Nado !== 'undefined' && Nado.ativo;
  L.sprite.update(dt, { nada: nd ? Nado.S.ang : undefined, vel: stats.speed(), face: P.face, moving: nd ? Nado.S.mexe : P.moving && P.onGround && !mont, jump: mont ? Montaria.altura(Montaria.minha) : P.flutua || 0, mt: mont ? Montaria.minha : null, plana: P.planaT > 0, atk: Math.max(P.attackAnim, P.cast), gorro: typeof Chapeus !== 'undefined' ? Chapeus.visual() : null, dead: P.dead, flash: P.hurtT > 0, fury: !!P.buffs.furia, sit: P.sit || mont, gesto: typeof Gestos !== 'undefined' && !mont ? Gestos.meu() : null, dourado: typeof Cos !== 'undefined' && Cos.nivelIrmandade ? Cos.nivelIrmandade() : 0, traje: typeof Loja !== 'undefined' && Loja.meu() ? Loja.brilhoDe(Loja.meu()) : typeof Trajes !== 'undefined' ? Trajes.cor() : 0, trajeK: typeof Loja !== 'undefined' && Loja.meu() ? 0.24 : typeof Trajes !== 'undefined' ? Trajes.forca() : 0, skin: (typeof Loja !== 'undefined' && Loja.fxDe(Loja.meu())) || ((P.tier || 0) >= 3 && !L.sprite.forma3d ? FX_QUARTA[P.cls] || FX_QUARTA.erya : null), gy: (running ? groundY(P.x, P.z) : P.y) - P.y });
  lyra.visible = true;
}
function animateModel(dt) {
  lyra.position.set(P.x, P.y, P.z);
  lyra.rotation.y = P.face + (P.dance > 0 ? (1 - P.dance) * TAU * 2 : 0);
  const a = L.inst, C = CLS();
  let st, once = false, speed = 1, restart = false;
  if (P.dead) { st = 'Death'; once = true; }
  else if (P.dashT > 0) { st = 'Roll'; once = true; speed = 1.7; }
  else if (P.attackAnim > 0 || P.cast > 0) {
    st = (C.ranged || (P.cast > 0 && !C.rhythm)) ? 'Gun_Shoot' : (C.weapon === 'club' ? 'Punch_Right' : 'Sword_Slash'); once = true;
    speed = Math.max(1.3, a.clip(st) / Math.max(0.3, stats.aspd()));
    restart = P.atkSeq !== L.lastSeq; L.lastSeq = P.atkSeq;
  }
  else if (P.dance > 0) st = 'Wave';
  else if (P.moving && P.onGround) { st = 'Run'; speed = stats.speed() / 6.2; }
  else if (P.hurtT > 0) { st = 'HitRecieve'; once = true; }
  else if (P.sit) st = 'Interact';
  else st = (C.weapon === 'ribbon' || C.ranged) ? 'Idle' : 'Idle_Sword';
  a.play(st, { once, speed, restart });
  a.update(dt);
  updateFollow(L);
  if (L.orb) L.orb.scale.setScalar(1 + Math.sin(time * 5) * 0.15);
  if (L.cape) L.cape.rotation.x = 0.1 + (P.moving ? 0.5 : 0) + Math.sin(time * 4) * 0.05;
  lyra.visible = !(P.hurtT > 0 && Math.floor(time * 30) % 2);
  if (L.ribbon) updateRibbon(dt);
}

// ---------------------------------------------------------------- câmera
/* 22/12: brilho do arco de saída das salas. Quem entra nasce perto do arco e a câmera ficava ATRÁS dele, olhando através da luz:
   a tela inteira saía tingida (no Fliperama, tudo rosa). Agora ele quase some quando está entre a câmera e o herói. */
const _ba = new THREE.Vector3(), _bn = new THREE.Vector3();
function brilhoArco(m, base = 0.45, vel = 2) {
  m.getWorldPosition(_ba); m.getWorldDirection(_bn); const lado = (x, z) => (x - _ba.x) * _bn.x + (z - _ba.z) * _bn.z, dc = lado(camera.position.x, camera.position.z), dp = lado(P.x, P.z);
  m.material.opacity = dc * dp < 0 ? 0.04 : (base + Math.sin(time * vel) * 0.15) * Math.min(1, Math.max(0.05, (Math.abs(dc) - 0.6) / 2.2));
}
let TREMOR = 0;                                                   // tremor da tela (golpes grandes)
function updateCamera(dt) {
  if (window.VR_ATIVO && typeof VR !== 'undefined') { TREMOR = Math.max(0, TREMOR - dt); VR.cameraVR(); return; }   // 🥽 câmera maquete
  if (typeof Ferraria !== 'undefined' && Ferraria.filmando()) { TREMOR = Math.max(0, TREMOR - dt); return; }   /* o refino é filmado na bigorna. O tremor do golpe acaba aqui também: até a 482 ele só diminuía na câmera normal, e a tela tremia a cena inteira */
  const big = inTower(P.z) && (Tower.floor === TOP || Tower.floor === AB_FUNDO);                   // topo da torre: câmera para o gigante
  camS.pitch = clamp(camS.pitch, -0.45, 1.25);   /* dá para olhar de baixo para cima (antes parava em 0,08) */
  camS.dist = clamp(camS.dist, big ? 10 : 3, big ? 40 : TOUCH ? 22 : 32);   /* 22/12: o limite estava dentro do comentário: a roda do mouse passava por dentro do herói ou ia até sumir */
  // a câmera nunca gira sozinha: só quem joga vira a câmera (antes ela se alinhava nas escadarias da Torre e trocava a direção do joystick)
  /* 25/12: chefe colossal (mais de 8 m) em luta: a câmera recua e sobe aos poucos, para caber o bicho e o herói */
  if ((camS.colT = (camS.colT || 0) - dt) <= 0) { camS.colT = 0.4; camS.colA = !big && mobs.some(m => !m.dead && m.state === 'chase' && ((m.model && m.model.h) || 0) * (m.esc || 1) > 8 && Math.hypot(m.x - P.x, m.z - P.z) < 26) ? 1 : 0; }
  camS.col = lerp(camS.col || 0, camS.colA || 0, Math.min(1, dt * 1.2)); const alt10 = typeof Ninho !== 'undefined' && Ninho ? Ninho.N.k : 0, longe = camS.dist * (1 + 0.95 * camS.col + 0.55 * alt10);
  const tx = P.x, ty = P.y + (big ? 4.5 : 1.3) + 3 * camS.col + 1.4 * alt10, tz = P.z;
  camS.x = lerp(camS.x, tx, Math.min(1, dt * 10)); camS.y = lerp(camS.y, ty + (camS.sobe || 0), Math.min(1, dt * 10));   /* sobe: a cena da evolução baixa a mira para o herói ficar mais alto na tela */ camS.z = lerp(camS.z, tz, Math.min(1, dt * 10));
  // aproxima a câmera quando uma árvore/casa fica entre ela e o personagem
  const dx = Math.sin(camS.yaw) * Math.cos(camS.pitch), dy = Math.sin(camS.pitch), dz = Math.cos(camS.yaw) * Math.cos(camS.pitch);
  let want = longe; const templo = P.z < -813 && P.z > -870 && inFlo(P.x, P.z) && typeof Floresta !== 'undefined' && Floresta.out;   /* no Templo da Primeira Raiz a câmera não atravessa a parede */
  for (let k = 1; k <= 16; k++) {
    const d = longe * k / 16, x = camS.x + dx * d, z = camS.z + dz * d, y = camS.y + dy * d;
    if (templo && z < -813.5 && (templo(x, z, 0.12) || y > (Math.hypot(x - FHALL.x, z - FHALL.z) < 14.5 ? 11 : 4.6))) { want = Math.max(1.6, longe * (k - 1) / 16); break; }
    const l = OB.get(Math.floor(x / CELL) + ',' + Math.floor(z / CELL));
    if (l && y < groundY(x, z) + 5 && !(inTower(P.z) && zoneOf(P.x, P.z) === 'castelo') && l.some(o => o.r > 2 && Math.hypot(x - o.x, z - o.z) < o.r + 0.8)) { want = Math.max(2.2, longe * (k - 1) / 16); break; }
    if (inTower(camS.z) && zoneOf(camS.x, camS.z) !== 'castelo') { const fc = floorAt(x, z); if (!fc || (fc.casa ? casaFora(fc, x, z, 0.15) || y > (fc.y || 0) + casaTeto(fc, x, z) : !fc.cata && Math.hypot(x - fc.x, z - fc.z) > fc.r - 0.4)) {   // na casa a câmera fica embaixo do teto
      want = Math.max(1.4, longe * (k - 1) / 16); break; } }
    if (typeof Castelo !== 'undefined' && Castelo.camFora(x, z, y)) { want = Math.max(1.6, longe * (k - 1) / 16); break; }
    if (z > 640 && z < 960 && x > 3600 && typeof Carmesim !== 'undefined' && Carmesim && Carmesim.S.camFora && Carmesim.S.camFora(x, z, y)) { want = Math.max(2.4, longe * (k - 1) / 16); break; }   /* na invasão da fortaleza a câmera não entra no muro (carmesim_invasao.js) */
    if (z > 1500 && typeof Catacumba !== 'undefined' && Catacumba.camFora(x, z, y)) { want = Math.max(1.6, longe * (k - 1) / 16); break; }   // 💀 nas Catacumbas a câmera não entra na parede nem no teto   // 🏰 dentro do castelo a câmera não atravessa parede nem teto   // só a parede da Torre aproxima a câmera (corrimão e pilar não)
  }
  camS.cur = lerp(camS.cur ?? want, want, Math.min(1, dt * (want < (camS.cur ?? want) ? 20 : 2.5)));
  const cx = camS.x + dx * camS.cur, cz = camS.z + dz * camS.cur;
  let cy = camS.y + dy * camS.cur;
  cy = Math.max(cy, (inTower(cz) ? groundY(camS.x, camS.z) : height(cx, cz)) + 0.6);
  if (typeof Nado !== 'undefined' && Nado.ativo) cy = Nado.camera(cy);
  camera.position.set(cx, cy, cz);
  camera.lookAt(camS.x, camS.y, camS.z);
  verPorTras(dt);
  if (TREMOR > 0) { TREMOR = Math.max(0, TREMOR - dt); const k = Math.min(1, TREMOR) * 0.5; camera.position.x += rand(-k, k); camera.position.y += rand(-k, k); camera.position.z += rand(-k, k); }   // tremor dos golpes grandes do Kravenox
  refreshTrees();   /* folha e galho na frente do herói somem no próprio material (verHeroi) */
  sun.position.set(P.x + SUN_OFF.x, P.y + SUN_OFF.y, P.z + SUN_OFF.z); sun.target.position.set(P.x, P.y, P.z);
}

// ---------------------------------------------------------------- HUD
function updateLabels() {
  for (const m of mobs) {
    const d = Math.hypot(m.x - P.x, m.z - P.z);
    const show = d < (m.d.boss ? 45 : m.d.alfa ? 35 : 22) && (m.hp < m.maxHp || d < 9 || m.d.boss || m.d.alfa);
    if (!show) { m.lab.style.display = 'none'; continue; }
    const s = toScreen(m.x, groundY(m.x, m.z) + m.model.h + 0.3, m.z);
    if (!s.vis) { m.lab.style.display = 'none'; continue; }
    m.lab.style.display = 'block';
    m.lab.style.transform = `translate(${s.x | 0}px,${s.y | 0}px) translate(-50%,-100%)`;
    m.lab.querySelector('b').style.width = (m.hp / m.maxHp * 100) + '%';
    m.lab.classList.toggle('stun', m.stun > 0);
  }
  for (const f of floaters) {
    f.t += 1 / 60; const s = toScreen(f.x, f.y + f.t * 1.2, f.z);
    f.el.style.transform = `translate(${s.x | 0}px,${s.y | 0}px) translate(-50%,-50%)`;
    f.el.style.opacity = s.vis ? 1 - f.t : 0;
    if (f.t > 1) f.el.remove();
  }
  floaters = floaters.filter(f => f.t <= 1);
  const ps = toScreen(P.x, P.y + 2.2, P.z);
  $('pname').style.transform = `translate(${ps.x | 0}px,${ps.y | 0}px) translate(-50%,-100%)`;
  // o seu nome igual ao dos outros (pedido da Lady Ingrid): [guilda] nome, nível, classe e título
  { const G = typeof Guilda !== 'undefined' && Guilda.pres ? Guilda.pres() : {}, el = $('pname'), cor = el.querySelector('span') ? el.querySelector('span').style.color : '';
    const tt = typeof Cos !== 'undefined' ? Cos.titulo() : P.title ? `« ${P.title} »` : '', tit = tt ? ' · ' + tt : '', rk = typeof Livro !== 'undefined' && Livro ? Livro.selo(Livro.rank()) : '', h = [rk, G.gt, P.name, P.lv, tierName(), tit, cor].join('|');
    if (el.dataset.meu !== h) { el.dataset.meu = h; el.innerHTML = `<span style="${cor ? 'color:' + cor : ''}">${G.gt ? `<em class="gtag aliada">[${G.gt}]</em> ` : ''}${rk}<span class="nr-n">${P.name}</span></span> <span class="lv">Nv ${P.lv}</span><small>${tierName()}${tit}</small>`; } if (typeof NomesRaros !== 'undefined') NomesRaros.noMeu(); }
}
function updateHUD() {
  const pontoLivre = typeof Atributos !== 'undefined' ? Atributos.falta() : P.statPts > 0; $('btn-stat').classList.toggle('badge', pontoLivre); $('btn-skill').classList.toggle('badge', P.skillPts > 0);
  const mh = stats.maxHp(), ms = stats.maxSp(), need = xpNeed(P.lv);
  $('st-name').textContent = P.name;
  $('st-lv').textContent = `${tierName()} · Nv ${P.lv}`;
  $('hpbar').style.width = (P.hp / mh * 100) + '%'; $('spbar').style.width = (P.sp / ms * 100) + '%'; $('xpbar').style.width = (P.xp / need * 100) + '%';
  $('hptxt').textContent = `${Math.ceil(P.hp)} / ${mh}`; $('sptxt').textContent = `${Math.floor(P.sp)} / ${ms}`; $('xptxt').textContent = `${(P.xp / need * 100).toFixed(1)}%`;
  $('zeny').textContent = P.zeny.toLocaleString('pt-BR');
  $('btn-stat').classList.toggle('alert', pontoLivre);
  $('btn-skill').classList.toggle('alert', SKILLS.some((s, i) => canLearn(i)));
  if (!$('skillwin').classList.contains('hidden')) renderSkills();
  document.querySelectorAll('.slot[data-skill]').forEach(el => {
    const s = SKILLS[+el.dataset.skill];
    const resta = P.cds[s.id] || 0; el.querySelector('.cd').style.height = (resta / ((P.cdMax && P.cdMax[s.id]) || s.cd) * 100) + '%';
    { let n = el.querySelector('.cdn'); if (resta > 0.05) { if (!n) { n = document.createElement('span'); n.className = 'cdn'; el.appendChild(n); } n.textContent = (resta >= 10 ? Math.ceil(resta) : resta.toFixed(1).replace('.', ',')) + 's'; } else if (n) n.remove(); el.classList.toggle('recarga', resta > 0.05); }   // os segundos que faltam em cima do ícone
    el.classList.toggle('locked', !(P.skillLv[s.id] > 0 && tierOk(s))); el.classList.toggle('nosp', P.sp < scaleSkill(s, P.skillLv[s.id] || 1).sp);
  });
  let b = '';
  const NB = { sorte: '🍀 Poção da Sorte: +30% de chance de drop', lar: '🏠 Descansado: bônus de XP, drop e coroas por ter saído de casa (cresce com o conforto dos móveis)' };
  const tempoB = t => t >= 3600 ? `${Math.floor(t / 3600)}h${String(Math.floor(t % 3600 / 60)).padStart(2, '0')}` : t >= 90 ? `${Math.ceil(t / 60)} min` : `${Math.ceil(t)}s`;   // 3470s virou "58 min"
  for (const id in P.buffs) b += `<span title="${NB[id] || ''}">${P.buffs[id].icon || '✦'} ${tempoB(P.buffs[id].t)}</span>`;
  if (P.sit) b += '<span>🧘 Descansando</span>';
  if (typeof Guilda !== 'undefined') b += Guilda.hud();
  $('buffs').innerHTML = b;
  $('combo').innerHTML = P.combo >= 2 ? `<b>${P.combo}</b> COMBO<small>+${Math.min(100, P.combo * 5)}% dano</small>` : '';
  const q = QUESTS[P.quest];
  const qt = questTarget(), qd = qt ? Math.round(Math.hypot(qt.x - P.x, qt.z - P.z)) : 0;
  const qh = q ? `<div class="wt">📜 Missão</div><div class="wb">${q.txt}<br><b>${Math.min(P.qcount, q.n)} / ${q.n}</b>${P.qcount >= q.n ? ' — fale com a Mestra Odete' : ''}${qt && qd > 5 ? `<br><span class="qd">📍 ${qd} m · siga a seta dourada</span>` : ''}</div>` : '';
  const ui = P.ui || {};
  const qh2 = (typeof Quests !== 'undefined' ? Quests.html(!ui.quest) : qh) || `<div class="wt">📜 Missões</div><div class="wb">Todas concluídas!</div>`;
  const dsf = (typeof Grupo !== 'undefined' ? Grupo.html() : '') + (typeof Desafios !== 'undefined' && Desafios.painel ? Desafios.painel() : '');                // etapa dos amigos/desafios que você está caçando
  const qh3 = dsf ? (qh2.endsWith('</div></div>') ? qh2.slice(0, -6) + dsf + '</div>' : qh2 + `<div class="wb">${dsf}</div>`) : qh2;
  if ($('quest').dataset.h !== qh3) { const Q = $('quest'), w = Q.querySelector('.wb'), st = w ? w.scrollTop : 0; Q.innerHTML = qh3; Q.dataset.h = qh3; if (st) { const n = Q.querySelector('.wb'); if (n) n.scrollTop = st; } Encolher.arruma(); }
  if (!$('quest').dataset.on) { $('quest').dataset.on = 1; Encolher.toque($('quest'), e => { if (e.target.closest('[data-grupo]') && typeof Grupo !== 'undefined') { Grupo.painel(); return; } { const ev = e.target.closest('[data-evo]'); if (ev && typeof Quests !== 'undefined') { Quests.evoVai(ev.dataset.evo); $('quest').dataset.h = ''; return; } } if (e.target.closest('[data-dsf]') && typeof Desafios !== 'undefined') { Desafios.abrirFoco(); return; } if (e.target.closest('[data-qgo]')) { if (AUTO.on) autoStop('🚶 Parou.'); else autoStart(); $('quest').dataset.h = ''; return; } if (e.target.closest('.wt, .qmore') && typeof Quests !== 'undefined') { Audio8.sfx('click'); Quests.journal(); return; } const t = e.target.closest('[data-q]'); if (t && typeof Quests !== 'undefined') { const same = P.qFocus === t.dataset.q; if (same && AUTO.on) autoStop('🚶 Parou.'); else Quests.quadroVai(t.dataset.q); $('quest').dataset.h = ''; } }); }
  if (!$('statwin').classList.contains('hidden')) renderStats();
}
// indicador de ritmo
const bc = $('beatcv'), bg = bc.getContext('2d');
function drawBeat() {
  const W = bc.width, H = bc.height, cx = W / 2;
  bc.style.display = CLS().rhythm ? '' : 'none';
  if (!CLS().rhythm) return;
  bg.clearRect(0, 0, W, H);
  const b = Audio8.beat();
  bg.fillStyle = 'rgba(20,26,40,.55)'; bg.beginPath(); bg.roundRect(0, 0, W, H, 10); bg.fill();
  if (!b || !Audio8.musicOn) { bg.fillStyle = '#aab'; bg.font = '11px Verdana'; bg.textAlign = 'center'; bg.fillText('ligue a música (M) para o ritmo', cx, H / 2 + 4); return; }
  const span = W / 2 - 14;
  for (let k = 0; k < 4; k++) {
    const until = (1 - b.phase) + k;
    const off = until / 3 * span;
    if (off > span) continue;
    const a = 1 - off / span;
    for (const s of [-1, 1]) {
      bg.fillStyle = `rgba(255,${k ? 120 : 207},${k ? 180 : 64},${0.3 + a * 0.7})`;
      bg.beginPath(); bg.roundRect(cx + s * off - 3, H / 2 - 10, 6, 20, 3); bg.fill();
    }
  }
  const pulse = Math.max(0, 1 - b.phase * 4);
  bg.strokeStyle = `rgba(255,207,64,${0.5 + pulse * 0.5})`; bg.lineWidth = 3;
  bg.beginPath(); bg.arc(cx, H / 2, 13 + pulse * 5, 0, TAU); bg.stroke();
  bg.fillStyle = `rgba(255,79,163,${0.4 + pulse * 0.6})`; bg.beginPath(); bg.arc(cx, H / 2, 7, 0, TAU); bg.fill();
}
// minimapa
const mm = $('minimap'), mg = mm.getContext('2d');
mm.addEventListener('click', e => { e.stopPropagation(); Audio8.sfx('click'); fecharJanelas('bigmap'); BigMap.show(); });
/* o desenho do minimapa está em mapas.js (fotos de cima de cada mapa e a planta dos andares) */
// ---------------------------------------------------------------- mapa grande (toque no minimapa)
const BigMap = (() => {
  let open = false, box = null, cv = null, g = null, fundoEl = null, euEl = null, view = null, vm = null;   // vm: lugar aberto no mapa (null = onde a pessoa está)   // view: null = reino inteiro; senão a cidade aberta
  const PLACES = [[VIL, 'Vila de Solmira'], [FARM, 'Sítio'], [OAS, 'Oásis de Kharum'], [CIT, 'Cidadela do Cisma'], [TOWER, 'Torre do Cisma'], [LAIR, 'Cratera do Cisma ↓ Abismo'], [RUIN, 'Ruínas'], [VGATE_R, 'Passagem do Norte ↑']];
  const CITIES = [{ c: VIL, z: 'solmira', n: 'Vila de Solmira', R: 32 }, { c: OAS, z: 'kharum', n: 'Oásis de Kharum', R: 36 }, { c: CIT, z: 'cidadela', n: 'Cidadela do Cisma', R: 34 }, { c: FARM, z: 'sitio', n: 'Sítio de Solmira', R: 24 }];
  // área mostrada (em coordenadas do mundo)
  const area = () => { if (view) return { x0: view.c.x - view.R * 1.6, z0: view.c.z - view.R, w: view.R * 3.2, h: view.R * 2 }; const M = vmMap(); return { x0: M.x0, z0: M.z0, w: M.w, h: M.h }; };
  /* o Limiar também tem mapa (25/12): a ilha com as portas das masmorras e, na lista ao lado, para onde ir */
  const noLim = () => { const f = inTower(P.z) && floorAt(P.x, P.z); return !!(f && f.lim) && typeof Central !== 'undefined' && !!Central; };
  const vistaLimiar = () => { const L = Catacumba.LIM; return { limiar: true, n: 'Limiar', z: 'limiar', c: { x: L.x + 8, z: L.z - 4 }, R: 154, M: { x0: L.x - 185, z0: L.z - 155, w: 345, h: 590 } }; };
  const vmMap = () => (view && view.M) || (vm && mapaReg(vm)) || curMap();
  const places = () => vmMap().places || PLACES, cities = () => vmMap().cities || CITIES;
  const npcsOf = v => NPCS.filter(n => !n.hidden && Math.hypot(n.x - v.c.x, n.z - v.c.z) < v.R * 1.5);
  // ---------------- Mapa do Mundo: todos os lugares, os níveis, as passagens e "você está aqui"
  const REG = [
    { id: 'vale', n: 'Vale dos Mortos', lv: 'Nv 55–72', x: 0.52, y: 0.02, w: 0.22, h: 0.4, cor: '#4a4650', cid: ['Vigília do Vale', 'Ponte dos Mortos', '🚪 oeste → Floresta', '⬇ queda → Cidade'], M: () => typeof Vale !== 'undefined' && Vale.map },
    { id: 'cidade', n: 'Cidade Submersa', lv: 'Nv 70–86', x: 0.76, y: 0.02, w: 0.22, h: 0.4, cor: '#2a2040', cid: ['Refúgio Suspenso', 'Jardim de Cristais', 'O Fundo', '⬆ luz → Vale'], M: () => typeof Cidade !== 'undefined' && Cidade.map },
    { id: 'memorias', n: 'Rio das Memórias', lv: 'Nv 86–110', x: 0.8, y: 0.02, w: 0.19, h: 0.4, cor: '#0c3a46', cid: ['Margem das Memórias', 'Galerias Afogadas', 'Porta dos Três Espinhos', '⬆ luz → Cidade'], M: () => typeof Memorias !== 'undefined' && Memorias.map },
    { id: 'praia', n: 'Praia de Cômodo', lv: 'Nv 18–34 na beira do mar', x: 0.02, y: 0.52, w: 0.2, h: 0.36, cor: '#c8b478', cid: ['Vila de Cômodo · Farol', 'Píer (pesca)', '🚪 leste → Reino'], M: () => typeof Praia !== 'undefined' && Praia.map },
    { id: 'reino', n: 'Reino Quebrado', lv: 'Nv 1–22', x: 0.27, y: 0.5, w: 0.44, h: 0.48, cor: '#6a8a4a', cid: ['Solmira · Sítio · Campos Dourados', 'Areias Rubras · Oásis de Kharum', 'Cidadela do Cisma · Cratera', '🚪 norte (Areias) → Valdora', '🚪 sul (Cratera) → Praia'], M: () => Object.assign({}, REINO_MAP) },
    { id: 'torre', n: 'Torre do Cisma', lv: 'Nv 18–150 · 90 andares', x: 0.77, y: 0.54, w: 0.21, h: 0.34, cor: '#5a3a7a', cid: ['Primeiro Silêncio no topo', '(sábado, 20h)', '🚪 porta na Cidadela'] },
    { id: 'valdora', n: 'Terras de Valdora', lv: 'Nv 24–40', x: 0.02, y: 0.02, w: 0.23, h: 0.4, cor: '#7a5a4a', cid: ['Acampamento · Ruínas', '🚪 sul → Reino', '🚪 leste → Floresta'], M: () => typeof Valdora !== 'undefined' && Valdora.map },
    { id: 'floresta', n: 'Floresta Morta', lv: 'Nv 40–55', x: 0.27, y: 0.02, w: 0.23, h: 0.4, cor: '#3e3e52', cid: ['Clareira de Lira', 'Templo da Primeira Raiz', '🚪 oeste → Valdora', '🚪 leste → Vale'], M: () => typeof Floresta !== 'undefined' && Floresta.map },
  ];
  const LIG = [['praia', 'reino', 'arco a leste de Solmira (fora do muro)'], ['reino', 'valdora', 'Passagem do Norte (Areias Rubras)'], ['valdora', 'floresta', 'arco do leste de Valdora'], ['floresta', 'vale', 'arco do leste da Floresta'], ['vale', 'cidade', 'a queda no fim da ponte'], ['cidade', 'memorias', 'a queda em O Fundo'], ['reino', 'torre', 'porta na Cidadela do Cisma']];
  const regDe = () => inTower(P.z) ? 'torre' : mapaDe(P.x, P.z);
  // o próximo passo do caminho até um lugar (passagem ou porta)
  function rota(de, para) {
    if (typeof Terras !== 'undefined' && (Terras.POR[de] || Terras.POR[para])) { const r = Terras.rota(de, para); if (r && !r.velho) return r; if (r) para = r.velho; }
    if (de === 'praia') return { x: PGATE.x - 4, z: PGATE.z, name: 'o arco de volta ao Reino' };
    if (de === 'memorias') return { x: MGATE.x + 3, z: MGATE.z, name: 'a luz de volta à Cidade Submersa' };
    if (de === 'cidade') return para === 'memorias' ? { x: MGATE_C.x, z: MGATE_C.z, name: 'a queda em O Fundo (Rio das Memórias)' } : { x: CGATE.x + 3, z: CGATE.z, name: 'a luz de volta ao Vale' };
    if (de === 'vale') return para === 'cidade' || para === 'memorias' ? { x: VGATE_C.x, z: VGATE_C.z + 3, name: 'a queda no fim da Ponte dos Mortos' } : { x: VALE_GATE.x + 4, z: VALE_GATE.z, name: 'o arco de volta à Floresta Morta' };
    if (de === 'floresta') return para === 'vale' || para === 'cidade' || para === 'memorias' ? { x: FGATE_V.x - 4, z: FGATE_V.z, name: 'o arco do leste (Vale dos Mortos)' } : { x: FGATE.x + 4, z: FGATE.z, name: 'o arco de volta a Valdora' };
    if (de === 'valdora') return para === 'floresta' || para === 'vale' || para === 'cidade' || para === 'memorias' ? { x: VGATE_VF.x - 4, z: VGATE_VF.z, name: 'o arco do leste (Floresta Morta)' } : { x: VGATE_V.x, z: VGATE_V.z + 4, name: 'a passagem de volta ao Reino' };
    if (para === 'praia') return { x: RGATE_P.x + 4, z: RGATE_P.z, name: 'o arco da Praia de Cômodo (ao sul da Cratera do Cisma)' };
    if (para === 'torre') return { x: Tower.door.x, z: Tower.door.z + 5, name: 'a porta da Torre do Cisma' };
    return { x: VGATE_R.x, z: VGATE_R.z - 4, name: 'a Passagem do Norte (Valdora)' };
  }
  // ---------------- o mapa de verdade: cada lugar desenhado do jeito que é, um do lado do outro
  // (as terras do norte ficam longe do Reino no mundo; aqui elas encostam, para caber na tela)
  const mapaReg = id => { const M = id === 'reino' ? Object.assign({}, REINO_MAP) : (REG.find(r => r.id === id) || {}).M?.(); return M || null; };
  // quadros do mapa (fração da tela 16:9): em cima as terras do norte, embaixo Praia, Reino e Torre
  // 🗺️ o mapa do mundo, versão 2 (pedido do Rone: "pode ficar melhor"): um CONTINENTE só, com as regiões como territórios
  // que dividem fronteiras irregulares, litoral com água rasa, montanhas com luz e sombra, florestas, dunas, túmulos, rio e
  // estradas. A Cidade Submersa é um arquipélago flutuando no vazio, a leste; o Rio das Memórias fica num recorte redondo,
  // "sob a Cidade". A Torre aparece dentro do Reino, onde ela fica. Tocar num território abre o mapa dele.
  const TERR = ['praia', 'reino', 'valdora', 'floresta', 'vale'], ARQ = { cx: 0.84, cy: 0.3 }, INSET = { cx: 0.865, cy: 0.75, r: 0.2 };        // r em fração da ALTURA
  /* 25/12: o desenho vem pronto (arte/mapas/mundo.webp) e a grade dos territórios também (mundo_dados.js): scripts/mapa_mundo.py */
  let GRADE = null; const grade = () => GRADE || (GRADE = (() => { const D = MUNDO_DADOS, reg = new Int8Array(D.gw * D.gh); let k = 0; for (const c of D.grade.split(' ')) { const n = parseInt(c.slice(1), 36); reg.fill(c[0] === '.' ? -1 : +c[0], k, k + n); k += n; } return { gw: D.gw, gh: D.gh, reg, caixa: D.caixa }; })());
  function layout(W = 16, H = 9) {
    const Gd = grade(), L = {};
    TERR.forEach((id, i) => { const [x0, y0, x1, y1] = Gd.caixa[i]; L[id] = { id, x: x0 * W, y: y0 * H, w: (x1 - x0) * W, h: (y1 - y0) * H, cx: (x0 + x1) / 2 * W, cy: (y0 + y1) / 2 * H, rx: (x1 - x0) / 2 * W, ry: (y1 - y0) / 2 * H, M: mapaReg(id) }; });
    L.cidade = { id: 'cidade', x: 0.76 * W, y: 0.15 * H, w: 0.17 * W, h: 0.31 * H, cx: ARQ.cx * W, cy: ARQ.cy * H, rx: 0.135 * W, ry: 0.225 * H, M: mapaReg('cidade') };
    const ir = INSET.r * H; L.memorias = { id: 'memorias', x: INSET.cx * W - ir, y: INSET.cy * H - ir, w: ir * 2, h: ir * 2, cx: INSET.cx * W, cy: INSET.cy * H, rx: ir, ry: ir * 0.8, M: mapaReg('memorias') };
    const tp = ptQ(L.reino, Tower.door.x, Tower.door.z); L.torre = { id: 'torre', x: tp[0] - 0.02 * W, y: tp[1] - 0.06 * H, w: 0.04 * W, h: 0.08 * H, cx: tp[0], cy: tp[1], rx: 0.02 * W, ry: 0.04 * H, M: null };
    return L;
  }
  const ptQ = (T, x, z) => { const M = T.M; if (!M || !M.w) return [T.cx, T.cy]; const u = (x - M.x0) / M.w - 0.5, v = (z - M.z0) / M.h - 0.5; return [T.cx + u * 2 * T.rx * 0.78, T.cy + v * 2 * T.ry * 0.78]; };
  // qual lugar está debaixo do toque (frações da tela)
  function regiaoEm(fx, fy) {
    if (Math.hypot((fx - INSET.cx) * 16 / 9, fy - INSET.cy) < INSET.r) return 'memorias';
    if (fx > 0.75 && fx < 0.95 && fy > 0.13 && fy < 0.48) return 'cidade';
    const L = layout(1600, 900), tp = L.torre; if (Math.hypot(fx * 1600 - tp.cx, fy * 900 - tp.cy) < 40) return 'torre';
    const Gd = grade(), i = Math.min(Gd.gw - 1, Math.max(0, Math.floor(fx * Gd.gw))), j = Math.min(Gd.gh - 1, Math.max(0, Math.floor(fy * Gd.gh))), r = Gd.reg[j * Gd.gw + i];
    return r >= 0 ? TERR[r] : null;
  }
  const regPt = (x, z) => { const r = inTower(z) ? 'torre' : mapaDe(x, z); return r; };
  function cliqueMundo(fx, fy) {
    const id = regiaoEm(fx, fy); if (!id) return; const T = { id };
    Audio8.sfx('click'); const aqui = regDe();
    if (T.id === 'torre') { if (aqui === 'torre') { log(/^(torre|topo)$/.test(zoneOf(P.x, P.z)) ? 'Você já está na Torre do Cisma.' : 'Você está num lugar fechado: saia primeiro pelo portal.', 'sys'); return; } if (aqui === 'reino') go(Tower.door.x, Tower.door.z + 5, 'a porta da Torre do Cisma'); else { const w = rota(aqui, 'torre'); go(w.x, w.z, `${w.name}, caminho para a Torre do Cisma`, { reg: 'torre', regN: 'Torre do Cisma' }); } return; }
    show(null, T.id === aqui ? null : T.id);
  }
  /* 31/12 (o Rone: "não tá legal ainda", "lento", "cortados", "muito confuso"): o desenho do lugar é uma folha pronta que só desliza e cresce (a placa de
     vídeo faz isso sozinha) e os nomes ficam numa segunda folha, do tamanho da janela do mapa. Por isso arrastar ficou leve, a letra não cresce junto e
     nenhum nome sai cortado na beirada nem em cima do outro. */
  const PAS = [[VGATE_R, 'reino', VGATE_V, 'valdora'], [RGATE_P, 'reino', PGATE, 'praia'], [VGATE_VF, 'valdora', FGATE, 'floresta'], [FGATE_V, 'floresta', VALE_GATE, 'vale'], [VGATE_C, 'vale', CGATE, 'cidade'], [MGATE_C, 'cidade', MGATE, 'memorias']];
  /* as letras já contornadas ficam guardadas prontas: escrever de novo a cada quadro do arrasto era o que mais pesava */
  const F_N = '800 §px Cinzel, Georgia, serif', F_L = '800 §px Nunito, sans-serif', LET = new Map(); let esc = 1;
  const medir = (t, fs, fonte = F_N) => letreiro(t, fs, '#fff', fonte).w;
  function letreiro(t, fs, cor, fonte) {
    fs = Math.round(fs * 2) / 2; const k = t + '|' + fs + '|' + cor + '|' + fonte + '|' + esc; let L = LET.get(k); if (L) return L; if (LET.size > 260) LET.clear();
    const c = document.createElement('canvas'), x = c.getContext('2d'), fo = fonte.replace('§', fs * esc), b = Math.max(2.4, fs * .26) * esc; x.font = fo; const w = x.measureText(t).width; c.width = Math.ceil(w + b * 2 + 2); c.height = Math.ceil(fs * esc * 1.5 + b);
    x.font = fo; x.textAlign = 'center'; x.lineJoin = 'round'; x.lineWidth = b; x.strokeStyle = 'rgba(20,10,26,.9)'; const by = fs * esc * 1.12 + b / 2; x.strokeText(t, c.width / 2, by); x.fillStyle = cor; x.fillText(t, c.width / 2, by); L = { c, w: w / esc, by: by / esc }; LET.set(k, L); return L;
  }
  const letra = (t, x, y, fs, cor, fonte = F_N) => { const L = letreiro(t, fs, cor, fonte), W = L.c.width / esc; g.drawImage(L.c, Math.round((x - W / 2) * esc) / esc, Math.round((y - L.by) * esc) / esc, W, L.c.height / esc); };
  /* quem já ocupou lugar na folha dos nomes: [x, y do meio, largura, altura] */
  let usados = []; const cabe = (x, y, w, h) => !usados.some(o => Math.abs(o[0] - x) < (o[2] + w) / 2 && Math.abs(o[1] - y) < (o[3] + h) / 2), ocupa = (x, y, w, h) => usados.push([x, y, w, h]);
  const nivel = lv => { const m = String(lv).match(/(\d+)\D+(\d+)/); return !m ? 0 : P.lv < +m[1] - 3 ? 2 : P.lv > +m[2] + 6 ? 1 : 0; }, COR_NV = ['#ffd75e', '#a9d98c', '#ff8f7c'];   /* 0 na sua faixa, 1 mais fácil, 2 perigoso */
  /* até onde a missão (ou o "ir até lá") leva: as passagens do caminho ficam acesas */
  let trajT = 0, traj = null; function trajeto(aqui) {
    const t = performance.now(); if (t - trajT < 600) return traj; trajT = t; traj = null; try {
      const q = P.qGo || (typeof Quests !== 'undefined' && Quests.target && Quests.target()); if (!q || inTower(P.z)) return null; const fim = q.fim || q, la = q.reg || (inTower(fim.z) ? null : mapaDe(fim.x, fim.z)); if (!la) return null;
      const pas = new Set(), ant = { [aqui]: null }, fila = [aqui]; while (fila.length) { const r = fila.shift(); if (r === la) break; PAS.forEach(([, a, , b], i) => { const n = a === r ? b : b === r ? a : null; if (n && !(n in ant)) { ant[n] = [r, i]; fila.push(n); } }); } for (let r = la; ant[r]; r = ant[r][0]) pas.add(ant[r][1]);
      traj = { pas, la, x: q.fim || !q.reg ? fim.x : null, z: fim.z };
    } catch (e) { } return traj;
  }
  // ---------------- Mapa do Mundo: por cima da imagem pronta, os nomes, os brasões, as passagens e você
  function nomesMundo() {
    const W = tam.w, H = tam.h, w2 = W * zoom, h2 = H * zoom, aqui = regDe(), f = Math.max(11.5, W / 66) * Math.min(1.3, 1 + (zoom - 1) * .12), L = layout(w2, h2), pt = (T, x, z) => { const q = ptQ(T, x, z); return [q[0] + mx, q[1] + my]; }, vis = (x, y, m) => x > -m && y > -m && x < W + m && y < H + m;
    const tj = trajeto(aqui);
    /* passagens: discretas; só o caminho da missão fica aceso */
    PAS.forEach(([a, ra, b, rb], i) => { const A = pt(L[ra], a.x, a.z), B = pt(L[rb], b.x, b.z), cx = (A[0] + B[0]) / 2 + (B[1] - A[1]) * .14, cy = (A[1] + B[1]) / 2 - (B[0] - A[0]) * .14, on = tj && tj.pas.has(i); g.save(); g.lineCap = 'round'; g.setLineDash(on ? [f * .5, f * .45] : [.1, f * .5]); g.beginPath(); g.moveTo(A[0], A[1]); g.quadraticCurveTo(cx, cy, B[0], B[1]); if (on) { g.lineWidth = f * .3; g.strokeStyle = 'rgba(30,12,0,.7)'; g.stroke(); } g.lineWidth = f * (on ? .17 : .13); g.strokeStyle = on ? '#ffdc5a' : 'rgba(214,240,255,.5)'; g.stroke(); g.restore(); for (const q of [A, B]) if (vis(q[0], q[1], f)) Mapas.portal(g, q[0], q[1], f * (on ? .36 : .27)); });
    /* você */
    const zn = zoneOf(P.x, P.z), naTorre = /^(torre|topo|abismo|abfundo)$/.test(zn), T = L[aqui], eu = aqui === 'torre' ? (naTorre ? [L.torre.cx + mx, L.torre.cy + my - f * 1.7] : null) : T ? pt(T, P.x, P.z) : null;
    /* brasões primeiro (todos, para nenhum nome cair em cima de um), depois os nomes */
    const br = []; for (const T of Object.values(L)) for (const c of (T.id === 'reino' ? CITIES : (T.M && T.M.cities) || [])) { const [x, y] = pt(T, c.c.x, c.c.z); br.push({ c, x, y, reg: T.id }); }
    const r = f * 1.02; for (const b of br) { const s = Mapas.img(brasao(b.c.z)); if (s && vis(b.x, b.y, r)) g.drawImage(s, b.x - r, b.y - r, r * 2, r * 2); ocupa(b.x, b.y, r * 2, r * 2); } brasoes = br;
    const tor = [L.torre.cx + mx, L.torre.cy + my - f * 1.7]; if (vis(tor[0], tor[1], f)) Mapas.icone(g, 'ui/dg_torre', tor[0], tor[1], f * .85, '#c89aff'); ocupa(tor[0], tor[1], f * 1.9, f * 1.9);
    if (eu) { ocupa(eu[0], eu[1], f * 1.3, f * 1.3); marca(eu[0], eu[1], f); } else marca();
    const fs = Math.max(9.5, f * .64); for (const b of br) { const nm = curto(b.c), w = medir(nm, fs), L4 = [[b.x, b.y + r + fs * .62], [b.x, b.y - r - fs * .55], [b.x + r + w / 2 + 3, b.y], [b.x - r - w / 2 - 3, b.y]], inteiro = q => q[0] - w / 2 > 8 && q[0] + w / 2 < W - 8 && q[1] > fs * .7 + 6 && q[1] < H - fs * .7 - 6, q = L4.find(q => inteiro(q) && cabe(q[0], q[1], w + 2, fs)); if (!q || !vis(b.x, b.y, r * .5)) continue; ocupa(q[0], q[1], w + 4, fs * 1.15); letra(nm, q[0], q[1] + fs * .36, fs, '#fff4d8'); }
    /* o nome da terra e o nível dela, sempre inteiros e dentro do pedaço da terra que está à vista */
    const fn = f * 1.1, fl = Math.max(10, f * .74), ALTO = { cidade: -.92, memorias: -.62, reino: .68, praia: .42, valdora: -.02, floresta: .34, vale: .2 }, LADO = { reino: 1.2, praia: .6 };
    for (const id of [...TERR, 'cidade', 'memorias']) { const T = L[id], R = REG.find(q => q.id === id), w = Math.max(medir(R.n, fn), 40), h = fn * 1.05 + fl * 1.45, x0 = Math.max(4, T.cx + mx - T.rx), x1 = Math.min(W - 4, T.cx + mx + T.rx), y0 = Math.max(4, T.cy + my - T.ry * 1.02), y1 = Math.min(H - 4, T.cy + my + T.ry); if (x1 - x0 < w * .62 || y1 - y0 < h) continue;
      const px = T.cx + mx + (LADO[id] || 0) * f, py = T.cy + my + T.ry * ALTO[id], dx = x => Math.max(w / 2 + 13, Math.min(W - w / 2 - 13, x)), dy = y => Math.max(h / 2 + 10, Math.min(H - h / 2 - 9, y)); let ach = null; for (let a = 0; a < 6 && !ach; a++) for (let k = 0; k < (a ? 10 : 1); k++) { const an = k / 10 * TAU, x = dx(px + Math.cos(an) * a * f * 1.5), y = dy(py + Math.sin(an) * a * f * 1.1); if (x > x0 && x < x1 && y > y0 && y < y1 && cabe(x, y, w + 8, h + fn * .3)) { ach = [x, y]; break; } } if (!ach) continue;
      const [x, y] = ach, lv = R.lv.replace(/ na beira do mar$/, ''), cr = COR_NV[nivel(lv)], wl = medir(lv, fl, F_L) + fl * 1.1, yl = y + h / 2 - fl * .72; ocupa(x, y, w + 6, h); letra(R.n, x, y - h / 2 + fn * .86, fn, '#ffe6a8'); g.beginPath(); g.roundRect(x - wl / 2, yl - fl * .68, wl, fl * 1.36, fl * .68); g.fillStyle = 'rgba(18,10,26,.82)'; g.fill(); g.lineWidth = 1.2; g.strokeStyle = cr; g.stroke(); letra(lv, x, yl + fl * .35, fl, cr, F_L); }
    if (tj && tj.x !== null && tj.x !== undefined && L[tj.la]) { const q = pt(L[tj.la], tj.x, tj.z); if (vis(q[0], q[1], f)) Mapas.estrela(g, q[0], q[1], f * .5); }
    if (!eu) letra(`Você está em: ${noLim() ? 'Limiar' : (ZONES[zn] || {}).name || 'lugar fechado'} (fora deste mapa)`, W * .36, H - f * .9, f * .86, '#ffd0e4', F_L);
  }
  let brasoes = [];
  /* o VOCÊ é uma pecinha à parte, que pulsa sozinha: o mapa não precisa ser redesenhado por causa dela. A placa vai para o lado que estiver livre */
  function marca(x, y, f) {
    euEl.classList.toggle('so', view !== 'mundo');
    if (x === undefined || x < -f || y < -f || x > tam.w + f || y > tam.h + f) { euEl.style.display = 'none'; return; }
    const fs = f * .72, w = fs * 3.7, h = fs * 1.35, D = f * 1.45, L = [[0, D], [0, -D], [D + w / 2 - f * .6, 0], [-D - w / 2 + f * .6, 0], [0, D * 2.2], [0, -D * 2.2]].filter(q => x + q[0] - w / 2 > 3 && x + q[0] + w / 2 < tam.w - 3 && y + q[1] - h / 2 > 3 && y + q[1] + h / 2 < tam.h - 3), q = L.find(q => cabe(x + q[0], y + q[1], w, h)) || L[0] || [0, D];
    ocupa(x + q[0], y + q[1], w + 4, h + 2); euEl.style.display = ''; euEl.style.transform = `translate(${x}px,${y}px)`; euEl.style.setProperty('--f', f + 'px'); const b = euEl.lastChild; b.style.transform = `translate(-50%,-50%) translate(${q[0]}px,${q[1]}px)`;
  }
  function show(city, reg) {
    if (reg !== undefined || city === 'mundo') vm = reg || null;
    if (city === 'mundo' && reg === undefined && show.abrindo && noLim()) city = vistaLimiar();   /* quem está no Limiar vê primeiro a ilha */
    const lim = city && city.limiar, mundo = !lim && (city === 'mundo' || (inTower(P.z) && !vm));
    if (!box) {
      box = document.createElement('div'); box.id = 'bigmap';
      box.innerHTML = '<div class="bm-in"><div class="bm-t"><button class="bm-back">← Reino</button><span class="bm-n">Mapa do Reino</span><span class="bm-zoom"><button class="bm-zm" title="Diminuir">−</button><button class="bm-zp" title="Ampliar">+</button></span><button class="bm-x" title="Fechar">✕</button></div><div class="bm-body"><div class="bm-cv"><canvas class="bm-fundo"></canvas><canvas class="bm-nomes"></canvas><div class="bm-eu"><i></i><b>VOCÊ</b></div></div><div class="bm-list"></div></div><div class="bm-leg"></div></div>';
      $('hud').appendChild(box); fundoEl = box.querySelector('.bm-fundo'); cv = box.querySelector('.bm-nomes'); euEl = box.querySelector('.bm-eu'); g = cv.getContext('2d'); prepararZoom();
      box.addEventListener('click', e => {
        if (e.target.closest('.bm-zp')) { Audio8.sfx('click'); zoomBotao(1.5); return; }
        if (e.target.closest('.bm-zm')) { Audio8.sfx('click'); zoomBotao(1 / 1.5); return; }
        if (e.target.closest('.bm-x') || e.target === box) { Audio8.sfx('click'); hide(); return; }
        if (e.target.closest('.bm-back')) { Audio8.sfx('click'); if (view && view !== 'mundo' && !view.limiar) show(null); else show('mundo'); return; }
        const pt = e.target.closest('[data-porta]'); if (pt) { irPorta(Central.portas()[+pt.dataset.porta]); return; }
        const it = e.target.closest('[data-npc]'); if (it) { const n = NPCS[+it.dataset.npc]; go(n.x, n.z, n.name); return; }
      });
      wrap.addEventListener('click', e => {
        if (e.target.closest('.bm-cartao')) return;
        if (arrastou) { arrastou = false; return; }                              // foi arrasto ou pinça no mapa ampliado, não clique
        const { r, k } = escala(), ox = (e.clientX - r.left) / k, oy = (e.clientY - r.top) / k, fx = (ox - mx) / (tam.w * zoom), fy = (oy - my) / (tam.h * zoom);
        if (view === 'mundo') { const raio = Math.max(17, tam.w / 58), b = brasoes.map(b => [Math.hypot(b.x - ox, b.y - oy), b]).sort((a, b) => a[0] - b[0])[0]; if (b && b[0] < raio) { cartao(b[1]); return; } cartao(null); cliqueMundo(fx, fy); return; }
        const A = area(), wx = A.x0 + fx * A.w, wz = A.z0 + fy * A.h;
        if (!view) { const c = cities().find(c => Math.hypot(wx - c.c.x, wz - c.c.z) < 14); if (c) { Audio8.sfx('click'); show(c); return; } }
        if (view && view.limiar) { const d = Central.portas().find(d => Math.hypot(d.x - wx, d.z - wz) < 15); irPorta(d || { px: wx, pz: wz, nome: 'o ponto marcado' }); return; }
        if (view) { const n = npcsOf(view).find(n => Math.hypot(n.x - wx, n.z - wz) < 2.5); if (n) { go(n.x, n.z, n.name); return; } }
        const aqui = regDe(), la = vm || aqui;
        if (!view && typeof Alfas !== 'undefined') { const q = 15 / (r.width / A.w) / zoom, a = Alfas.noMapa(la).map(a => [Math.hypot(a.x - wx, a.z - wz), a]).sort((a, b) => a[0] - b[0])[0]; if (a && a[0] < Math.max(4, q)) { Audio8.sfx('click'); hide(); Alfas.ir(a[1].t); return; } }   /* tocou no alfa: vai até ele e ataca */
        if (la !== aqui && la !== 'torre') {                                  // ponto em outro mapa: vai passagem por passagem
          if (aqui === 'torre') { log('Saia da Torre primeiro (desça até o 1º andar).', 'sys'); return; }
          const r = REG.find(r => r.id === la), w = rota(aqui, la); go(w.x, w.z, `${w.name}, caminho para ${r.n}`, { reg: la, regN: r.n, fim: { x: wx, z: wz } }); return;
        }
        if (blocked(wx, wz) && !inTower(wz)) { let ok = false; for (let i = 1; i < 8 && !ok; i++) for (let k = 0; k < 8; k++) { const a = k / 8 * TAU, x = wx + Math.cos(a) * i, z = wz + Math.sin(a) * i; if (!blocked(x, z)) { go(x, z, 'o ponto marcado'); ok = true; break; } } if (!ok) log('Não dá para chegar aí.', 'bad'); return; }
        go(wx, wz, 'o ponto marcado');
      });
    }
    if (mundo) return showMundo();
    cartao(null); view = city || null;
    box.querySelector('.bm-back').style.display = '';
    const rvm = vm && REG.find(r => r.id === vm);
    titulo(view ? view.n : (REG.find(r => r.id === (vm || regDe())) || { n: 'Mapa do Reino' }).n, 'arte/' + (lim ? 'ui/ic_porta' : view ? brasao(view.z) : 'ui/ic_mapa'));
    box.querySelector('.bm-back').innerHTML = !view || lim ? `<img src="${window.GAME_BASE || ''}arte/ui/ic_globo.webp" alt="">Mundo` : '← ' + (REG.find(r => r.id === (vm || regDe())) || { n: 'Voltar' }).n;
    const list = box.querySelector('.bm-list'); list.dataset.mundo = '';
    if (lim) { list.style.display = ''; list.innerHTML = '<h4>Para onde você quer ir?</h4>' + Central.portas().map((d, i) => `<div class="bm-npc" data-porta="${i}"><img src="${window.GAME_BASE || ''}arte/${d.ic}.webp" alt=""><b>${d.nome}<small style="color:${d.css}">${d.lv}</small></b><em>ir ›</em></div>`).join(''); }
    else if (view) { list.style.display = ''; list.innerHTML = Placas.lista(npcsOf(view)) || '<i>Ninguém aqui.</i>'; list.scrollTop = 0; }
    else list.style.display = 'none';
    box.querySelector('.bm-leg').innerHTML = view ? '<span>Toque num morador (na lista ou no mapa) e o seu herói vai sozinho até ele.</span>' : '<span>Toque num ponto: o seu herói vai sozinho até lá, mesmo em outro mapa. Toque numa cidade para abrir o mapa dela. Pinça ou + amplia; arraste para mover.</span>';
    const A = area(), listW = view ? larguraLista() : 0, LT = innerWidth / zHud(), AT = innerHeight / zHud();
    const baixo = innerHeight < 480, r = Math.min((LT - (baixo ? 36 : 48) - listW) / A.w, (AT - (baixo ? 58 : 100)) / A.h); if (view) { list.style.width = listW + 'px'; list.style.maxHeight = Math.round(A.h * r) + 'px'; }
    tam = { w: Math.round(A.w * r), h: Math.round(A.h * r) }; zoom = 1; mx = my = 0;
    wrap.style.margin = view ? '' : '0 auto';   // mapa estreito (Valdora) no meio, não encostado no canto
    box.classList.remove('hidden'); document.body.classList.add('com-mapa'); open = true; ajustar();
  }
  function irPorta(d) { Audio8.sfx('click'); hide(); P.qGo = { x: d.px, z: d.pz, name: d.nome, clique: true }; log(`Indo até <b>${d.nome}</b>. Mexa o joystick para parar.`, 'sys'); if (typeof autoStart === 'function') autoStart(true); }
  function go(x, z, name, extra) {
    Audio8.sfx('click'); hide();
    if (!extra) { const aqui = regDe(), la = inTower(z) ? 'torre' : mapaDe(x, z), r = REG.find(r => r.id === la);   // morador ou ponto em outro mapa
      if (r && la !== aqui && la !== 'torre' && aqui !== 'torre') { const w = rota(aqui, la); extra = { reg: la, regN: r.n, fim: { x, z } }; name = `${name} (${r.n})`; x = w.x; z = w.z; } }
    P.qGo = { x, z, name, ...(extra || {}) }; log(`🧭 Indo até <b>${name}</b>. Mexa o joystick para parar.`, 'sys');
    if (typeof autoStart === 'function') autoStart(); $('quest').dataset.h = '';
  }
  function hide() { if (box) box.classList.add('hidden'); document.body.classList.remove('com-mapa'); open = false;
    cancelAnimationFrame(anim); anim = dedos = 0; if (cv) cv.width = cv.height = fundoEl.width = fundoEl.height = 1; fundoChave = ''; LET.clear(); }   // fechou: devolve a memória das imagens grandes do mapa (no iPhone ela é pouca)
  /* tocou no brasão de uma cidade no mapa do mundo: quem é, o nível da terra e as duas coisas que dá para fazer */
  function cartao(b) {
    let e = wrap && wrap.querySelector('.bm-cartao'); if (!b) { if (e) e.remove(); return; } Audio8.sfx('click'); if (!e) { e = document.createElement('div'); e.className = 'bm-cartao'; wrap.appendChild(e); }
    const R = REG.find(q => q.id === b.reg), c = b.c, V = typeof Quests !== 'undefined' && Quests.viagem, G0 = window.GAME_BASE || '', perto = !inTower(P.z) && Math.hypot(c.c.x - P.x, c.c.z - P.z) < c.R * 1.2, bt = (k, t, cl = '') => `<button data-c="${k}" class="${cl}">${t}</button>`;
    const quem = sub => `<img src="${G0}arte/${brasao(c.z)}.webp" alt=""><b>${c.n}<small>${sub}</small></b>`, sub = perto ? 'você está aqui' : `${R.n} · ${R.lv.replace(/ na beira do mar$/, '')}`; let pediu = 0;
    e.classList.toggle('alto', b.y > tam.h * .6);   /* cidade do sul: o cartão sobe para não cobrir a cidade */
    /* Teleportar: o preço sempre à vista; o primeiro toque só pergunta, e o Sim nasce longe do dedo e só vale depois de meio segundo */
    const abre = (nota, ruim) => { const por = V && V.tem(c.z) && !perto ? V.barra(c.z) : null; e.innerHTML = `${quem(nota ? `<i class="${ruim ? 'ruim' : ''}">${nota}</i>` : sub)}<span>${por == null ? '' : bt('tele', `Teleportar<em>${V.visitou(c.z) ? `${V.preco} coroas` : 'não visitada'}</em>`, por ? 'nao' : '')}${perto || inTower(P.z) ? '' : bt('ir', 'Ir até lá')}${bt('ver', 'Ver o mapa')}</span>`; };
    const pergunta = () => { pediu = performance.now(); e.innerHTML = `${quem(`Teleportar por <i>${V.preco} coroas</i>? Você tem ${Math.floor(P.zeny).toLocaleString('pt-BR')}.`)}<span>${bt('volta', 'Agora não')}${bt('sim', `Sim, ir<em>${V.preco} coroas</em>`)}</span>`; };
    abre(); e.onpointerdown = ev => ev.stopPropagation(); e.onclick = ev => { const q = ev.target.closest('[data-c]'); if (!q) return; ev.stopPropagation(); const k = q.dataset.c; if (k === 'sim' && performance.now() - pediu < 500) return; Audio8.sfx('click');
      if (k === 'ver') { const reg = b.reg; cartao(null); vm = reg === regDe() ? null : reg; show(c); return; }
      if (k === 'volta') { abre(); return; }
      if (k === 'tele' || k === 'sim') { const por = V.barra(c.z); if (por) { Audio8.sfx('miss'); abre(por, true); return; } if (k === 'tele') { pergunta(); return; } hide(); V.ir(c.z); return; }
      const n = npcsOf(c).find(n => Placas.leva(n)) || npcsOf(c)[0] || c.c; go(n.x, n.z, c.n); };
  }
  // 🔍 zoom e arrasto. No celular: um dedo arrasta, dois ampliam. No Mac: dois dedos no trackpad arrastam o mapa ampliado, a pinça e a roda do mouse
  // ampliam, e o mouse arrasta segurando. A folha do fundo só recebe a conta nova da posição; nada é redesenhado nela durante o gesto.
  let zoom = 1, mx = 0, my = 0, tam = null, wrap = null, arrastou = false, anim = 0, quadro = 0, tGesto = 0, dedos = 0;   /* mx, my: onde está o canto do mapa dentro da janela */
  const ZMAX = 4, gesto = () => { tGesto = performance.now(); };
  const prende = () => { mx = Math.max(tam.w * (1 - zoom), Math.min(0, mx)); my = Math.max(tam.h * (1 - zoom), Math.min(0, my)); };
  function aplica() { prende(); fundoEl.style.transform = `translate3d(${mx}px,${my}px,0) scale(${zoom})`; box.querySelector('.bm-zm').disabled = zoom <= 1.001; box.querySelector('.bm-zp').disabled = zoom >= ZMAX - .001; wrap.classList.toggle('solto', zoom > 1.001); }
  const pede = () => { gesto(); if (!quadro) quadro = requestAnimationFrame(() => { quadro = 0; if (open) { aplica(); nomes(); } }); };   /* um desenho por quadro da tela, por mais avisos que o trackpad mande */
  function ajustar() {
    wrap.style.width = tam.w + 'px'; wrap.style.height = tam.h + 'px'; for (const c of [fundoEl, cv]) { c.style.width = tam.w + 'px'; c.style.height = tam.h + 'px'; }
    esc = Math.max(1, Math.min(2, (devicePixelRatio || 1) * zHud())); cv.width = Math.round(tam.w * esc); cv.height = Math.round(tam.h * esc); fundoChave = ''; aplica(); draw(true);
  }
  const escala = () => { const r = rectReal(wrap); return { r, k: r.width / (wrap.offsetWidth || 1) }; };   // pixels de tela por pixel do mapa (a barra pode estar com zoom)
  function zoomEm(novo, cx, cy) {
    novo = Math.max(1, Math.min(ZMAX, novo)); if (Math.abs(novo - zoom) < 1e-4) return; const { r, k } = escala(), ox = (cx - r.left) / k, oy = (cy - r.top) / k; mx = ox - (ox - mx) / zoom * novo; my = oy - (oy - my) / zoom * novo; zoom = novo; prende(); pede();   // o ponto debaixo dos dedos fica parado
  }
  function zoomBotao(f) {   /* + e −: cresce macio, em vez de pular */
    const { r } = escala(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, z0 = zoom, z1 = Math.max(1, Math.min(ZMAX, zoom * f)), t0 = performance.now(); cancelAnimationFrame(anim); const passo = () => { const u = Math.min(1, (performance.now() - t0) / 200), e = 1 - (1 - u) ** 3; zoomEm(z0 + (z1 - z0) * e, cx, cy); anim = u < 1 && open ? requestAnimationFrame(passo) : 0; }; passo();
  }
  function prepararZoom() {
    wrap = box.querySelector('.bm-cv'); const pts = new Map(); let ini = null, pin = null, vel = [0, 0], ult = null;
    const recomeca = () => { const [a] = [...pts.values()]; ini = a ? { x: a.x, y: a.y, mx, my } : null; ult = a ? [a.x, a.y, performance.now()] : null; vel = [0, 0]; };
    wrap.addEventListener('pointerdown', e => { cancelAnimationFrame(anim); anim = 0; pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); dedos = pts.size; if (pts.size === 1) { arrastou = false; recomeca(); }
      if (pts.size === 2) { const [a, b] = [...pts.values()]; pin = { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, z: zoom, cx: (a.x + b.x) / 2, cy: (a.y + b.y) / 2 }; arrastou = true; } });
    const mexe = e => { const q = pts.get(e.pointerId); if (!q) return; q.x = e.clientX; q.y = e.clientY; const { k } = escala();
      if (pts.size >= 2 && pin) { const [a, b] = [...pts.values()], cx = (a.x + b.x) / 2, cy = (a.y + b.y) / 2; mx += (cx - pin.cx) / k; my += (cy - pin.cy) / k; pin.cx = cx; pin.cy = cy; zoomEm(pin.z * Math.hypot(a.x - b.x, a.y - b.y) / pin.d, cx, cy); pede(); return; }
      if (ini && pts.size === 1) { const dx = q.x - ini.x, dy = q.y - ini.y; if (!arrastou && Math.hypot(dx, dy) > 7) { arrastou = true; try { wrap.setPointerCapture(e.pointerId); } catch (x) { } }
        if (arrastou && zoom > 1) { mx = ini.mx + dx / k; my = ini.my + dy / k; const t = performance.now(), d = Math.max(4, t - ult[2]); vel = [vel[0] * .6 + (q.x - ult[0]) / k / d * .4, vel[1] * .6 + (q.y - ult[1]) / k / d * .4]; ult = [q.x, q.y, t]; pede(); } } };
    wrap.addEventListener('pointermove', mexe);
    const solta = e => { if (!pts.delete(e.pointerId)) return; dedos = pts.size; const um = !pin && !pts.size; if (pts.size < 2) pin = null;
      if (um && arrastou && zoom > 1 && ult && performance.now() - ult[2] < 60 && Math.hypot(...vel) > .12) { let [vx, vy] = vel, t = performance.now(); const passo = () => { const n = performance.now(), d = Math.min(40, n - t); t = n; mx += vx * d; my += vy * d; prende(); const q = Math.exp(-d / 170); vx *= q; vy *= q; pede(); anim = open && Math.hypot(vx, vy) > .02 ? requestAnimationFrame(passo) : 0; }; passo(); }   /* solta e o mapa ainda desliza um pouco */
      recomeca(); };
    wrap.addEventListener('pointerup', solta); wrap.addEventListener('pointercancel', solta);
    /* roda: a do mouse amplia. No trackpad, dois dedos passeiam pelo mapa ampliado; com o mapa inteiro na tela, eles ampliam. O gesto não muda de função no meio */
    let modo = null, tRoda = 0; wrap.addEventListener('wheel', e => { e.preventDefault(); cancelAnimationFrame(anim); anim = 0; const t = performance.now(), wd = Math.abs(e.wheelDeltaY || 0), mouse = e.deltaMode === 1 || (!e.deltaX && wd >= 120 && wd % 120 === 0); if (t - tRoda > 220) modo = null; tRoda = t; if (e.ctrlKey) modo = 'pinca'; else if (!modo || modo === 'pinca') modo = mouse || zoom <= 1.001 ? 'amplia' : 'passeia';
      if (modo === 'passeia') { mx -= e.deltaX; my -= e.deltaY; pede(); } else zoomEm(zoom * Math.exp(-Math.max(-60, Math.min(60, e.deltaY * (e.deltaMode === 1 ? 16 : 1))) * (e.ctrlKey ? .012 : .0045)), e.clientX, e.clientY); }, { passive: false });
    /* a pinça do trackpad no Safari do Mac chega por outro aviso */
    let z0 = 1; const g1 = e => { if (pts.size) return; e.preventDefault(); if (e.type === 'gesturestart') z0 = zoom; else if (e.scale) zoomEm(z0 * e.scale, e.clientX, e.clientY); }; if (!TOUCH) for (const n of ['gesturestart', 'gesturechange', 'gestureend']) wrap.addEventListener(n, g1, { passive: false });
  }
  function titulo(t, ic) { box.querySelector('.bm-n').innerHTML = `<img src="${window.GAME_BASE || ''}${ic}.webp" alt="">${t}`; }
  /* no computador a tela do jogo é ampliada (zoom do #hud): a conta do mapa era feita sem isso e o título, o ✕ e a lista ficavam cortados */
  const zHud = () => parseFloat(getComputedStyle($('hud')).zoom) || 1, larguraLista = () => Math.min(250, innerWidth / zHud() * .3);
  function showMundo() {
    view = 'mundo'; const LT = innerWidth / zHud(), AT = innerHeight / zHud();
    box.querySelector('.bm-back').style.display = 'none';
    titulo('Mapa do Mundo', 'arte/ui/ic_globo');
    /* 31/12 (o Rone: "achar npc de teleporte das cidades ou pro limiar está difícil"): um toque no minimapa já mostra, ao lado do mundo, quem leva a
       outro lugar, a loja e a cura da cidade em que a pessoa está (ou da mais perto); no segundo toque o herói vai sozinho */
    { const l = box.querySelector('.bm-list'), estreita = LT < 620, c = inTower(P.z) || estreita ? null : cities().slice().sort((a, b) => Math.hypot(a.c.x - P.x, a.c.z - P.z) - Math.hypot(b.c.x - P.x, b.c.z - P.z))[0];
      l.style.display = c ? '' : 'none'; l.dataset.mundo = c ? '1' : ''; if (c) { const dentro = Math.hypot(c.c.x - P.x, c.c.z - P.z) < c.R * 1.5; l.innerHTML = `<div class="bm-aqui"><b>${c.n}</b><small>${dentro ? 'você está aqui' : 'a cidade mais perto'}</small></div>${Placas.lista(npcsOf(c), true)}<button class="bm-abre">Ver o mapa da cidade</button>`; l.querySelector('.bm-abre').onclick = e => { e.stopPropagation(); Audio8.sfx('click'); show(c); }; l.scrollTop = 0; } }
    box.querySelector('.bm-leg').innerHTML = `<span>Toque numa cidade para ir até ela, ou numa terra para abrir o mapa dela. Pinça ou + amplia; arraste para passear.</span><span class="bm-nv"><i style="background:${COR_NV[0]}"></i>bom para o seu nível <i style="background:${COR_NV[1]}"></i>mais fácil <i style="background:${COR_NV[2]}"></i>perigoso</span>`;
    const lst = box.querySelector('.bm-list'), lw = lst.dataset.mundo ? larguraLista() : 0, r = Math.min((LT - 44 - lw) / 16, (AT - (innerHeight < 480 ? 58 : 110)) / 9); if (lw) { lst.style.width = lw + 'px'; lst.style.maxHeight = Math.round(9 * r) + 'px'; }
    tam = { w: Math.round(16 * r), h: Math.round(9 * r) }; zoom = 1; mx = my = 0; cartao(null);
    wrap.style.margin = '0 auto';
    box.classList.remove('hidden'); document.body.classList.add('com-mapa'); open = true; ajustar();
  }
  let fundoChave = '', ultDraw = 0, tFundo3d = 0;
  /* a folha do fundo: pintada uma vez, quando a foto chega ou quando se abre outro lugar. A folha dos nomes: a cada gesto e duas vezes por segundo (gente e bichos andando) */
  function fundo() {
    const mundo = view === 'mundo', A = mundo ? null : area(), lim = view && view.limiar, reg = mundo ? 'mundo' : lim ? 'limiar' : vm || regDe(), cid = mundo || lim ? null : view, chave = [reg, cid && cid.z, A && A.x0 | 0, A && A.z0 | 0, tam.w, Mapas.estado(reg, cid)].join('|'); if (chave === fundoChave) return; fundoChave = chave;
    const c = fundoEl, x = c.getContext('2d'), im = Mapas.foto(cid ? reg : Mapas.grande(reg)); let W = cid ? 1400 : mundo ? (im ? im.naturalWidth : 800) : im ? im.naturalWidth : 800; W = Math.min(W, 2600, lim ? 1200 : 9999); c.width = W; c.height = Math.round(W * tam.h / tam.w); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high';
    if (mundo && im) { x.drawImage(im, 0, 0, c.width, c.height); return; } if (!mundo && Mapas.fundo(x, c.width, c.height, reg, vmMap(), A, cid)) return;
    x.fillStyle = mundo ? '#143a58' : '#1a1424'; x.fillRect(0, 0, c.width, c.height); x.fillStyle = '#f2c86a'; x.font = `700 ${Math.round(W / 34)}px Cinzel, Georgia, serif`; x.textAlign = 'center'; x.fillText(Mapas.falhou(reg) ? 'Sem internet para abrir o mapa' : 'Abrindo o mapa...', W / 2, c.height / 2);
  }
  function draw(forca) {
    if (!open || !tam) return; const agora = performance.now(); if (!forca && (agora - ultDraw < 500 || agora - tGesto < 120)) return; ultDraw = agora; fundo(); nomes();
  }
  function nomes() {
    g.setTransform(esc, 0, 0, esc, 0, 0); g.clearRect(0, 0, tam.w, tam.h); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.lineJoin = 'round'; g.textAlign = 'center'; usados = [];
    if (view === 'mundo') return nomesMundo();
    const A = area(), k = tam.w * zoom / A.w, X = x => mx + (x - A.x0) * k, Z = z => my + (z - A.z0) * k, W = tam.w, H = tam.h, cresce = Math.min(1.3, 1 + (zoom - 1) * .12);
    const lim = view && view.limiar, reg = lim ? 'limiar' : vm || regDe(), f = Math.max(12, W / (view ? 46 : 62)) * cresce, vis = (x, y, m) => x > -m && y > -m && x < W + m && y < H + m;
    rosa(W, H); const euAqui = lim || !(inTower(P.z) || (vm && vm !== regDe()));
    const alfas = view || typeof Alfas === 'undefined' ? [] : Alfas.noMapa(reg); for (const m of [...mobs.filter(m => !m.dead && m.d.boss), ...alfas]) ocupa(X(m.x), Z(m.z), f * 1.8, f * 1.8);
    if (!view) for (const c of cities()) ocupa(X(c.c.x), Z(c.c.z), f * 2.7, f * 2.7);
    if (euAqui) { ocupa(X(P.x), Z(P.z), f * 1.4, f * 1.4); marca(X(P.x), Z(P.z), f); } else marca();
    /* escreve no primeiro lugar livre (o ponto é o meio da letra), sempre inteiro dentro da janela; sem lugar, não escreve */
    const poe = (t, L, fs, cor, fonte = F_N) => { const w = medir(t, fs, fonte); for (const [a, b] of L) { const x = Math.max(w / 2 + 11, Math.min(W - w / 2 - 11, a)), y = Math.max(fs * .7 + 8, Math.min(H - fs * .7 - 8, b)); if (Math.abs(x - a) > w * .62 + f || Math.abs(y - b) > f * 1.5 || !cabe(x, y, w + 2, fs)) continue; letra(t, x, y + fs * .36, fs, cor, fonte); ocupa(x, y, w + 6, fs * 1.18); return true; } return false; };
    const volta = (x, y, r, fs, w) => [[x, y + r + fs * .68], [x, y - r - fs * .6], [x + r + w / 2 + 4, y], [x - r - w / 2 - 4, y]];
    /* passagens para outros mapas */
    const sai = saidas(reg).map(([q, d]) => { const x = X(q.x), y = Z(q.z), r = f * .62; if (!vis(x, y, f)) return null; const a = Math.max(r * 1.5, Math.min(W - r * 1.5, x)), b = Math.max(r * 1.5, Math.min(H - r * 1.5, y)); Mapas.portal(g, a, b, r); ocupa(a, b, r * 2.2, r * 2.2); return [a, b, r, d]; }).filter(Boolean);
    if (!view) {
      /* cidades com o brasão delas; os outros lugares só com o nome */
      for (const c of cities()) { const x = X(c.c.x), y = Z(c.c.z), s = Mapas.img(brasao(c.z)), r = f * 1.35, fs = f * .98, nc = curto(c); if (!vis(x, y, r)) continue; if (s) g.drawImage(s, x - r, y - r, r * 2, r * 2); poe(nc, volta(x, y, r, fs, medir(nc, fs)), fs, '#ffe6a8'); }
    }
    for (const [a, b, r, d] of sai) { const fs = f * .72; poe(d, volta(a, b, r * 1.1, fs, medir(d, fs)).concat([[a, b + r + fs * 1.9], [a, b - r - fs * 1.9], [a, b - r - fs * 3.6], [a, b + r + fs * 3.6], [a, b - r - fs * 4.6]]), fs, '#bfe4ff'); }
    if (!view) {
      const cid = cities(), em = (x, y, fs, n) => { const L = [[x, y]]; for (let q = 1; q < n; q++) L.push([x, y + (q % 2 ? 1 : -1) * Math.ceil(q / 2) * fs * 1.22]); return L; };
      for (const [p, n] of places()) { if (cid.some(c => Math.hypot(c.c.x - p.x, c.c.z - p.z) < 12) || /[←→↑↓⬆⬇]/.test(n) || saidas(reg).some(q => q[1] === n)) continue; const fs = f * .85, x = X(p.x), y = Z(p.z); if (vis(x, y, 0)) poe(n, em(x, y, fs, 7), fs, '#fff4d8'); }
      /* que monstro vive onde, com o nível: uma plaquinha escura, para ler por cima de qualquer chão */
      for (const [nm, bx, bz, lv] of bichosDe(reg)) { const fs = f * .68, x = X(bx), y = Z(bz), tx = `${nm}  Nv ${lv}`, w = medir(tx, fs, F_L) + fs * 1.1, h = fs * 1.5; if (!vis(x, y, 0)) continue; const q = em(x, y, fs * 1.2, 11).map(([a, b]) => [Math.max(w / 2 + 10, Math.min(W - w / 2 - 10, a)), Math.max(h / 2 + 9, Math.min(H - h / 2 - 9, b))]).find(q => cabe(q[0], q[1], w + 2, h)); if (!q) continue; const cor = COR_NV[P.lv >= lv - 3 ? P.lv > lv + 12 ? 1 : 0 : 2]; ocupa(q[0], q[1], w + 4, h + 2); g.beginPath(); g.roundRect(q[0] - w / 2, q[1] - h / 2, w, h, h / 2); g.fillStyle = 'rgba(18,10,26,.74)'; g.fill(); letra(tx, q[0], q[1] + fs * .36, fs, cor, F_L); }
    }
    for (const m of mobs) { if (m.dead || !m.d.boss || m.x < A.x0 || m.x > A.x0 + A.w || m.z < A.z0 || m.z > A.z0 + A.h) continue; Mapas.icone(g, 'ui/ic_caveira', X(m.x), Z(m.z), f * .85, '#ff4a4a'); }
    /* ⭐ os alfas vivos: o lobo dourado e o nível; em vermelho, o que ainda é forte para você */
    for (const a of alfas) { const x = X(a.x), y = Z(a.z), r = f * .82, fs = f * .66, cor = a.ok ? '#ffc83a' : '#ff6a4a', tx = `Alfa Nv ${a.lv}`; if (!vis(x, y, r)) continue; Mapas.icone(g, 'ui/ic_lobo', x, y, r, cor); poe(tx, volta(x, y, r, fs, medir(tx, fs)), fs, a.ok ? '#ffe08a' : '#ffb0a0'); }
    if (lim) for (const d of Central.portas()) { const x = X(d.x), y = Z(d.z), r = f * 1.05, fs = f * .68; if (!vis(x, y, r)) continue; Mapas.icone(g, d.ic, x, y, r, d.css); ocupa(x, y, r * 2, r * 2); const nm = { cata: 'Catacumbas', fcinzas: 'Cinzas', ftrono: 'Trono', fsinos: 'Campanário', cripta: 'Cripta', templo: 'Templo', mina: 'Mina', arena: 'Duelos', jfliper: 'Fliperama', jcorrida: 'Trilha', jblocos: 'Blocos', capitulos: 'Capítulos', facc: 'Facções' }[d.id] || d.nome; poe(nm, volta(x, y, r, fs, medir(nm, fs, F_L)), fs, '#fff4d8', F_L); }
    else if (view) for (const n of npcsOf(view)) { const x = X(n.x), y = Z(n.z), T = typeof Placas !== 'undefined' && Placas.tipo(n), r = f * (Placas.leva(n) ? 1.35 : .92); if (T) { if (Placas.leva(n)) { g.beginPath(); g.arc(x, y, r * 1.35, 0, TAU); g.fillStyle = T[2] + '55'; g.fill(); } Mapas.icone(g, T[1], x, y, r, T[2]); } else { g.beginPath(); g.arc(x, y, r * .4, 0, TAU); g.fillStyle = '#ffcf40'; g.fill(); g.lineWidth = 2; g.strokeStyle = '#120a1c'; g.stroke(); } ocupa(x, y, r * 2, r * 2); }
    /* primeiro quem leva a outro lugar, depois os serviços (pelo que fazem) e, onde couber, o nome dos outros */
    if (view && !lim) for (const n of npcsOf(view).sort((a, b) => (Placas.leva(b) ? 2 : Placas.curto(b) ? 1 : 0) - (Placas.leva(a) ? 2 : Placas.curto(a) ? 1 : 0))) { const cu = Placas.curto(n), le = Placas.leva(n), nm = cu || n.name, x = X(n.x), y = Z(n.z), fs = f * (le ? .86 : cu ? .72 : .58), F0 = '900 §px Nunito, sans-serif', r = f * (le ? 1.35 : .92); if (vis(x, y, r)) poe(nm, volta(x, y, r, fs, medir(nm, fs, F0)), fs, cu ? Placas.tipo(n)[2] : '#fff4d8', F0); }
    if (typeof Net !== 'undefined' && Net.peers) for (const r of Net.peers()) { g.fillStyle = r.s && r.s.gp && r.s.gp === P.grupo ? '#7dff6a' : '#6ab0ff'; g.beginPath(); g.arc(X(r.x), Z(r.z), f * .24, 0, TAU); g.fill(); }
    const qt = questTarget(), px = X(P.x), pz = Z(P.z);
    if (qt) {
      const tx = X(qt.x), tz = Z(qt.z), q = f * .15;
      g.save(); g.lineCap = 'round'; g.beginPath(); g.moveTo(px, pz); if (AUTO.on && AUTO.rota && AUTO.rota.pts && AUTO.rota.pts.length) for (const w of AUTO.rota.pts) g.lineTo(X(w.x), Z(w.z)); else g.lineTo(tx, tz); g.setLineDash([4 * q, 3 * q]); g.lineWidth = 2.6 * q; g.strokeStyle = 'rgba(40,20,0,.6)'; g.stroke(); g.lineWidth = 1.5 * q; g.strokeStyle = '#ffdc5a'; g.stroke(); g.restore(); if (vis(tx, tz, f)) Mapas.estrela(g, tx, tz, f * .55);
    }
    if (!lim && (inTower(P.z) || (vm && vm !== regDe()))) return;   /* olhando o mapa de outro lugar: você não está nele */
    Mapas.eu(g, px, pz, f * .62);
  }
  const curto = c => ({ solmira: 'Solmira', kharum: 'Kharum', cidadela: 'Cidadela', sitio: 'Sítio', acampamento: 'Acampamento', clareira: 'Clareira', vigilia: 'Vigília', refugio: 'Refúgio', margem: 'Margem', praia: 'Vila de Cômodo' })[c.z] || c.n;
  const brasao = z => 'ui/selo_' + z;
  /* a rosa dos ventos, parada no canto (a moldura do mapa está no style3d.css: não cresce nem sai cortada com o zoom) */
  let ROSA = null; function rosa(W, H) {
    const l = Math.max(3.4, Math.min(6, W / 200)), T = l * 11; if (!ROSA || ROSA.l !== l || ROSA.e !== esc) { const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = c.height = Math.ceil(T * esc); g.scale(esc, esc); ROSA = { c, l, e: esc }; const x = T / 2, y = T * .58, r = l * 3.6;
      for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, rr = k % 2 ? r * .55 : r; g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.moveTo(0, -rr); g.lineTo(r * .16, 0); g.lineTo(-r * .16, 0); g.closePath(); g.fillStyle = k % 2 ? '#c98f34' : '#ffe6a8'; g.fill(); g.strokeStyle = '#2a1608'; g.lineWidth = 1; g.stroke(); g.restore(); } g.font = `800 ${l * 2.6}px Cinzel, Georgia, serif`; g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = l * .8; g.strokeStyle = '#1c1008'; g.strokeText('N', x, y - r - l * .4); g.fillStyle = '#ffe6a8'; g.fillText('N', x, y - r - l * .4); }
    g.drawImage(ROSA.c, W - T - 4, H - T - 4, T, T); ocupa(W - T / 2 - 4, H - T / 2 - 4, T * .8, T * .9);
  }
  /* as passagens de cada mapa: [lugar, para onde leva] */
  const saidas = reg => ({ reino: [[VGATE_R, 'Valdora'], [RGATE_P, 'Praia de Cômodo'], [Tower.door, 'Torre do Cisma'], [LAIR, 'Abismo']], praia: [[PGATE, 'Reino']], valdora: [[VGATE_V, 'Reino'], [VGATE_VF, 'Floresta Morta']], floresta: [[FGATE, 'Valdora'], [FGATE_V, 'Vale dos Mortos']], vale: [[VALE_GATE, 'Floresta Morta'], [VGATE_C, 'Cidade Submersa']], cidade: [[CGATE, 'Vale dos Mortos'], [MGATE_C, 'Rio das Memórias']], memorias: [[MGATE, 'Cidade Submersa']] })[reg] || [];
  /* onde vive cada monstro comum deste mapa: [nome, x, z, nível] (o meio da área dele) */
  const bichosDe = reg => { const L = []; for (const s of SPAWNS) { const D = MOBDEF[s.type]; if (!D || !s.area || D.boss || s.type.endsWith('_alfa')) continue; const x = (s.area[0] + s.area[1]) / 2, z = (s.area[2] + s.area[3]) / 2; if (mapaDe(x, z) !== reg || L.some(q => q[0] === D.name)) continue; const n = L.filter(q => Math.abs(q[1] - x) < 1 && Math.abs(q[2] - z) < 1).length; L.push([D.name, x, z, D.lv]); } return L.sort((a, b) => a[3] - b[3]); };
  // prepara o mapa do mundo em segundo plano, um pouco depois que o jogo abre (assim ele abre na hora)
  /* 25/12: não desenha mais o mapa do mundo 12 s depois de entrar (travava 0,7 s bem no começo do jogo): só quando a pessoa abre o mapa */
  return { rota, show: () => { show.abrindo = true; show('mundo'); show.abrindo = false; }, regiao: () => show(null, null), hide, draw, get open() { return open; }, /* para os testes */ _b: () => brasoes, _e: () => ({ z: zoom, mx, my, w: tam.w, h: tam.h }),
    /* com o mapa aberto o mundo 3D, escurecido lá atrás, é desenhado poucas vezes por segundo, e nenhuma enquanto a pessoa mexe no mapa: era ele que segurava o arrasto. O jogo em si não para */
    folga: () => { if (!open) return false; const t = performance.now(); if ((dedos && arrastou) || anim || t - tGesto < 260 || t - tFundo3d < 200) return true; tFundo3d = t; return false; } };
})();
function entradaDe(t) {
  const z = zoneOf(t.x, t.z), quem = t.name ? ` (${t.name} está lá dentro)` : '';
  if (z === 'abismo' || z === 'abfundo') return { x: LAIR.x, z: LAIR.z + 6, name: 'a boca do Abismo, na Cratera' + quem };
  if (typeof MASMORRAS !== 'undefined' && MASMORRAS[z] && MASMORRAS[z].saida) return { x: MASMORRAS[z].saida.x, z: MASMORRAS[z].saida.z, name: 'a entrada da masmorra' + quem };
  if (z === 'casa' || /^casa/.test(z)) return { x: FARM.x - 11, z: FARM.z + 1, name: 'a casa' + quem };
  if (z === 'castelo') return null;
  return { x: Tower.door.x, z: Tower.door.z + 3, name: 'a porta da Torre do Cisma' + quem };
}
function questTarget() {
  if (typeof Quests !== 'undefined') {
    if (inTower(P.z)) return P.qGo && (P.qGo.seguir || P.qGo.clique) && inTower(P.qGo.z) ? P.qGo : null;   // seguindo alguém, ou o ponto clicado no chão (no castelo, na casa e nas masmorras o clique não andava)   // seguindo alguém dentro da Torre: anda até ele no mesmo andar
    let t = Quests.target(); if (!t) return null;
    // o alvo está dentro da Torre, do Abismo, de uma masmorra ou de uma casa (lugares "fora do mapa"): vai até a ENTRADA
    // (antes andava em linha reta até a posição lá dentro e ficava preso no mato seguindo o Imperyon na Torre)
    if (inTower(t.z)) { const e = entradaDe(t); if (!e) return null;
      if (t === P.qGo && Math.hypot(P.x - e.x, P.z - e.z) < 4) { log(`🧭 Você chegou: <b>${e.name}</b>. Entre para encontrar.`, 'sys'); P.qGo = null; return null; }
      t = e; }
    const aqui = mapaDe(P.x, P.z); let la = mapaDe(t.x, t.z); if (aqui === la || la === 'torre') return t;
    if (emTerra(P.z) || emTerra(t.z)) { const r = typeof Terras !== 'undefined' && Terras.rota(aqui, la); if (!r) return t; if (!r.velho) return r; la = r.velho; }
    // o caminho entre os mapas: Reino ↔ Valdora ↔ Floresta Morta
    if (aqui === 'praia') return { x: PGATE.x - 4, z: PGATE.z, name: 'Passagem para o Reino' };
    if (aqui === 'reino') return la === 'praia' ? { x: RGATE_P.x, z: RGATE_P.z, name: 'Passagem para a Praia' } : { x: VGATE_R.x, z: VGATE_R.z - 4, name: 'Passagem do Norte' };   // (antes ia sempre para o norte, mesmo querendo a Praia)
    if (aqui === 'memorias') return { x: MGATE.x + 3, z: MGATE.z, name: 'A luz de volta à Cidade Submersa' };
    if (aqui === 'cidade') return la === 'memorias' ? { x: MGATE_C.x, z: MGATE_C.z, name: 'A queda em O Fundo' } : { x: CGATE.x + 3, z: CGATE.z, name: 'A luz de volta ao Vale' };
    if (aqui === 'vale') return la === 'cidade' || la === 'memorias' ? { x: VGATE_C.x, z: VGATE_C.z + 3, name: 'A queda no fim da Ponte dos Mortos' } : { x: VALE_GATE.x + 4, z: VALE_GATE.z, name: 'Passagem para a Floresta Morta' };
    if (aqui === 'floresta') return la === 'vale' || la === 'cidade' || la === 'memorias' ? { x: FGATE_V.x - 4, z: FGATE_V.z, name: 'Passagem do Vale dos Mortos' } : { x: FGATE.x + 4, z: FGATE.z, name: 'Passagem para Valdora' };
    return la === 'floresta' || la === 'vale' || la === 'cidade' || la === 'memorias' ? { x: VGATE_VF.x - 4, z: VGATE_VF.z, name: 'Passagem da Floresta Morta' } : { x: VGATE_V.x, z: VGATE_V.z + 4, name: 'Passagem do Norte' };
  }
  const q = QUESTS[P.quest]; if (!q || inTower(P.z)) return null;
  if (P.qcount >= q.n) { const n = NPCS.find(n => n.id === 'master'); return { x: n.x, z: n.z }; }
  let best = null, bd = 1e9;
  for (const m of mobs) if (m.type === q.mob) { const d = Math.hypot(m.x - P.x, m.z - P.z); if (d < bd) { bd = d; best = m; } }
  if (best) return { x: best.x, z: best.z };
  const sp = SPAWNS.find(s => s.type === q.mob); if (!sp) return null;
  return sp.at ? { x: sp.at.x, z: sp.at.z } : { x: (sp.area[0] + sp.area[1]) / 2, z: (sp.area[2] + sp.area[3]) / 2 };
}
const qArrow = (() => {
  const c = document.createElement('canvas'); c.width = 256; c.height = 128; const g = c.getContext('2d');
  for (let k = 0; k < 3; k++) {                       // três setas (›››), com brilho
    const x = 40 + k * 66, a = 0.45 + k * 0.27;
    g.save(); g.shadowColor = 'rgba(255,200,90,1)'; g.shadowBlur = 18; g.lineCap = 'round'; g.lineJoin = 'round';
    g.strokeStyle = `rgba(255,214,120,${a})`; g.lineWidth = 16;
    g.beginPath(); g.moveTo(x, 26); g.lineTo(x + 38, 64); g.lineTo(x, 102); g.stroke(); g.restore();
  }
  const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.3), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false }));
  m.geometry.rotateX(-Math.PI / 2); m.geometry.rotateY(-Math.PI / 2);   // seta aponta para +z
  m.renderOrder = 6; scene.add(m); return m;
})();
function updateQuestArrow() {
  const t = running && !P.dead ? questTarget() : null, d = t ? Math.hypot(t.x - P.x, t.z - P.z) : 0;
  qArrow.visible = !!t && d > 5;
  if (!qArrow.visible) return;
  const a = Math.atan2(t.x - P.x, t.z - P.z), slide = (time * 1.2) % 1;
  const r = 2.0 + slide * 0.5, x = P.x + Math.sin(a) * r, z = P.z + Math.cos(a) * r;
  qArrow.position.set(x, (inTower(P.z) ? P.y : groundY(x, z)) + 0.12, z);
  qArrow.rotation.y = a;
  qArrow.material.opacity = 0.55 + 0.45 * Math.sin(slide * Math.PI);
}
const REINO_MAP = { x0: -WX, z0: -WZ, w: WX * 2, h: WZ * 2 };
function curMap() { const T = emTerra(P.z) && typeof Terras !== 'undefined' && Terras.map(mapaDe(P.x, P.z)); return T ? T : inMem(P.x, P.z) && typeof Memorias !== 'undefined' ? Memorias.map : inCidade(P.x, P.z) && typeof Cidade !== 'undefined' ? Cidade.map : inVale(P.x, P.z) && typeof Vale !== 'undefined' ? Vale.map : inPraia(P.x, P.z) && typeof Praia !== 'undefined' ? Praia.map : inFlo(P.x, P.z) && typeof Floresta !== 'undefined' ? Floresta.map : inVal(P.z) && typeof Valdora !== 'undefined' ? Valdora.map : REINO_MAP; }
function drawMinimap() { if (typeof Mapas !== 'undefined') Mapas.mini(); }
function useHot(id) {
  if (!(P.inv[id] > 0)) { log(`Sem ${ITEMS[id].name}.`, 'bad'); return; }
  if (ITEMS[id].use === 'tp') return useWing(id);
  if (ITEMS[id].use === 'pot') return usePotion(id);
  if (typeof Vida !== 'undefined' && Vida.use) { Vida.use(id); buildHotbar(); }
}
// toque que funciona mesmo com outro dedo no joystick (o 'click' do iPhone falha com dois dedos)
function tapOn(el, fn) { el.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); Audio8.init(); fn(); }); }
// ---------------- Asas (estilo Ragnarok): Mosca = salto aleatório no mesmo mapa/andar; Borboleta = volta para a cidade (3 s, quebra se apanhar)
function useWing(id) {
  if (P.dead || dialogOpen) return;
  if (!(P.inv[id] > 0)) { log(`Sem ${ITEMS[id].name}. O Mercador vende.`, 'bad'); return; }
  const zn = zoneOf(P.x, P.z);
  if (zn === 'casa') { log('Aqui dentro não dá para usar asas.', 'sys'); return; }
  if (id === 'asa_mosca') {
    let tx = null, tz = null;
    if (inTower(P.z)) { const f = floorAt(P.x, P.z); for (let i = 0; i < 40 && f; i++) { const a = rand(0, TAU), r = rand(2, f.r - 3), x = f.x + Math.cos(a) * r, z = f.z + Math.sin(a) * r; if (!blocked(x, z) && !rampa(f, x, z)) { tx = x; tz = z; break; } } }
    else for (let i = 0; i < 60; i++) { const a = rand(0, TAU), r = rand(15, 55), x = P.x + Math.cos(a) * r, z = P.z + Math.sin(a) * r; if ((inNorte(P.z) ? mapaDe(x, z) === mapaDe(P.x, P.z) : Math.abs(x) < WX - 8 && Math.abs(z) < WZ - 8) && !blocked(x, z) && !isWater(x, z) && zoneOf(x, z) === zn) { tx = x; tz = z; break; } }
    if (tx === null) { log('A Asa de Mosca não achou lugar para pousar. Tente de novo.', 'sys'); return; }
    P.inv[id]--; burst(new THREE.Vector3(P.x, P.y + 1, P.z), 0x9ad0ff, 24, 3, 0.6);
    P.x = tx; P.z = tz; P.y = groundY(tx, tz); P.vy = 0; camS.x = P.x; camS.z = P.z;
    Audio8.sfx('warp'); burst(new THREE.Vector3(P.x, P.y + 1, P.z), 0x9ad0ff, 24, 3, 0.6); if (typeof autoStop === 'function') autoStop('');
    buildHotbar(); return;
  }
  if (P.wingT > 0) return;
  P.wingT = 3; P.wingMax = 3; Audio8.sfx('buff'); log('🦋 Asa de Borboleta: conjurando… não leve golpes por 3 segundos!', 'sys');
}
function wingTick(dt) {
  let bar = $('castbar');
  if (!(P.wingT > 0)) { if (bar) bar.classList.add('hidden'); return; }
  if (!bar) { bar = document.createElement('div'); bar.id = 'castbar'; bar.innerHTML = '<span>🦋 Voltando para a cidade…</span><i><b></b></i>'; $('hud').appendChild(bar); }
  bar.classList.remove('hidden'); P.wingT -= dt; bar.querySelector('b').style.width = Math.min(100, (1 - P.wingT / P.wingMax) * 100) + '%';
  if (Math.random() < 0.3) burst(new THREE.Vector3(P.x + rand(-0.6, 0.6), P.y + rand(0.2, 1.8), P.z + rand(-0.6, 0.6)), 0xffc0f0, 1, 1, 0.6);
  if (P.wingT <= 0) {
    P.wingT = 0; if (!(P.inv.asa_borboleta > 0) || P.dead) return;
    P.inv.asa_borboleta--;
    const h = homePos();
    P.x = h.x; P.z = h.z; P.y = groundY(P.x, P.z); P.vy = 0; camS.x = P.x; camS.z = P.z;
    Audio8.sfx('warp'); burst(new THREE.Vector3(P.x, P.y + 1, P.z), 0xffc0f0, 40, 4, 0.9); log('🦋 Você voltou para a cidade.', 'gold');
    if (typeof autoStop === 'function') autoStop(''); buildHotbar();
  }
}
function homePos() {
  const T = typeof Terras !== 'undefined' && Terras.casa(P.home); if (T) return T;
  return P.home === 'kharum' ? { x: OAS.x - 4, z: OAS.z - 22 } : P.home === 'cidadela' ? { x: CIT.x - 6, z: CIT.z + 8 } : P.home === 'acampamento' ? { x: VCAMP.x, z: VCAMP.z + 4 } : { x: VIL.x, z: VIL.z + 10 };
}
function breakCast() { if (P.wingT > 0) { P.wingT = 0; log('🦋 A conjuração da Asa de Borboleta foi interrompida!', 'bad'); Audio8.sfx('miss'); } }
// ---------------- barra de atalhos (como no Ragnarok): uma barra de 8 espaços; o jogador escolhe o que vai em cada um (✏️)
// P.bar[i] = 's:<id da habilidade>' | 'i:<id do item>' | null. Teclas 1 a 8.
// Fora do modo ✏️, tocar num espaço vazio não faz nada (antes abria a janela de escolha no meio da luta).
const BAR_N = 8, BAR_KEYS = ['1', '2', '3', '4', '5', '6', '7', '8'];
let barEdit = false;
function ensureBar() {
  if (!(Array.isArray(P.bar) && P.bar.length === BAR_N)) {
    // barra antiga (12 espaços): guarda os 8 primeiros atalhos que estavam ocupados
    const velha = Array.isArray(P.bar) ? P.bar.filter(Boolean) : null;
    const l = velha && velha.length ? velha : SKILLS.filter(s => tierOk(s) && s.type !== 'passiva').map(s => 's:' + s.id).concat((P.hot || ['red', 'blue']).filter(id => ITEMS[id]).map(id => 'i:' + id));
    P.bar = Array.from({ length: BAR_N }, (_, i) => l[i] || null);
  }
  // 3 barras de atalho (pedido do Rone: ex. habilidades na 1, consumíveis na 2). P.bar é sempre a barra que está à mostra.
  if (!Array.isArray(P.bars) || P.bars.length !== 3) { P.bars = [P.bar, Array(BAR_N).fill(null), Array(BAR_N).fill(null)]; P.barIdx = 0; }
  const i = P.barIdx || 0; if (P.bars[i] !== P.bar) P.bars[i] = P.bar;
  return P.bar;
}
function trocarBarra() {
  ensureBar(); P.barIdx = ((P.barIdx || 0) + 1) % 3;
  if (!(Array.isArray(P.bars[P.barIdx]) && P.bars[P.barIdx].length === BAR_N)) P.bars[P.barIdx] = Array(BAR_N).fill(null);
  P.bar = P.bars[P.barIdx]; Audio8.sfx('click'); buildHotbar();
  if (!P.bar.some(Boolean)) log(`🔢 Barra <b>${P.barIdx + 1}</b> está vazia: toque em ✏️ e escolha o que fica em cada espaço.`, 'sys');
}
// põe (ou tira) uma habilidade/item no 1º espaço livre — usado pela mochila e pela árvore de habilidades
// está em alguma das 3 barras?
function naBarra(e) { ensureBar(); return P.bars.some(b => Array.isArray(b) && b.includes(e)); }
// pôr: pergunta em QUAL barra (1, 2 ou 3) e vai para o 1º espaço livre dela (depois dá para arrastar no ✏️).
// tirar: sai de todas as barras. depois(): chamado quando escolheu (para redesenhar a janela de onde veio)
function barToggle(e, depois) {
  ensureBar();
  if (naBarra(e)) { for (const b of P.bars) if (Array.isArray(b)) { const i = b.indexOf(e); if (i >= 0) b[i] = null; } buildHotbar(); return false; }
  const nome = e.startsWith('s:') ? (SKILLS.find(s => s.id === e.slice(2)) || {}).name : (ITEMS[e.slice(2)] || {}).name;
  const opts = [0, 1, 2].map(k => { const b = Array.isArray(P.bars[k]) && P.bars[k].length === BAR_N ? P.bars[k] : (P.bars[k] = Array(BAR_N).fill(null)), livres = b.filter(x => !x).length;
    return { label: `🔢 Barra ${k + 1}${k === (P.barIdx || 0) ? ' (a que está à mostra)' : ''} · ${livres ? livres + ' espaço' + (livres > 1 ? 's' : '') + ' livre' + (livres > 1 ? 's' : '') : 'cheia'}`, fn: () => {
      const j = b.indexOf(null); if (j < 0) { log(`A barra ${k + 1} está cheia. Escolha outra ou abra o ✏️ e troque um espaço.`, 'bad'); Audio8.sfx('miss'); return true; }
      b[j] = e; Audio8.sfx('click'); log(`📌 <b>${nome || 'Atalho'}</b> foi para a <b>barra ${k + 1}</b>${k !== (P.barIdx || 0) ? ' (toque no número ao lado do ✏️ para trocar de barra)' : ''}. No ✏️ dá para arrastar para o espaço que quiser.`, 'sys');
      buildHotbar(); if (depois) depois(); } }; });
  opts.push({ label: 'Cancelar' });
  dialog('📌 Pôr no atalho', `Em qual barra vai <b>${nome || 'este atalho'}</b>?`, opts);
  return null;
}
function barUse(e) {
  if (!e) return;
  if (e.startsWith('s:')) { const i = SKILLS.findIndex(s => s.id === e.slice(2)); if (i >= 0 && tierOk(SKILLS[i])) useSkill(i); }
  else if (e.startsWith('i:') && ITEMS[e.slice(2)]) useHot(e.slice(2));
}
// escolher o que vai num espaço
function barPick(i) {
  const b = ensureBar(), opts = [];
  SKILLS.forEach(s => { if (tierOk(s) && P.skillLv[s.id] > 0 && s.type !== 'passiva') opts.push({ label: `${s.icon} ${s.name}${b[i] === 's:' + s.id ? ' ✔' : ''}`, fn: () => { const o = b.indexOf('s:' + s.id); if (o >= 0) b[o] = null; b[i] = 's:' + s.id; buildHotbar(); } }); });
  Object.keys(ITEMS).filter(id => (ITEMS[id].use || ITEMS[id].heal || ITEMS[id].spH || id === 'red' || id === 'blue') && P.inv[id] > 0).forEach(id => opts.push({ label: `${ITEMS[id].ic || '🧪'} ${ITEMS[id].name} ×${P.inv[id]}${b[i] === 'i:' + id ? ' ✔' : ''}`, fn: () => { const o = b.indexOf('i:' + id); if (o >= 0) b[o] = null; b[i] = 'i:' + id; buildHotbar(); } }));
  opts.push({ label: '⬜ Deixar vazio', fn: () => { b[i] = null; buildHotbar(); } }, { label: 'Fechar' });
  dialog(`✏️ Atalho ${BAR_KEYS[i]}`, 'Escolha o que fica neste espaço. Quando terminar, toque em ✏️ de novo.', opts);
}
// ✏️ no modo de editar: segure um atalho e arraste para outro espaço (troca os dois); só tocar abre a escolha
function arrastarAtalho(ev, i, el) {
  ev.preventDefault(); ev.stopPropagation(); Audio8.init();
  const x0 = ev.clientX, y0 = ev.clientY, b = ensureBar(); let fant = null;
  const mover = e => {
    if (!fant) { if (!b[i] || Math.hypot(e.clientX - x0, e.clientY - y0) < 10) return; fant = el.cloneNode(true); fant.classList.add('atalho-fantasma'); document.body.appendChild(fant); el.classList.add('atalho-origem'); }
    fant.style.left = e.clientX + 'px'; fant.style.top = e.clientY + 'px';
    document.querySelectorAll('#hotbar .slot.atalho-alvo').forEach(s => s.classList.remove('atalho-alvo'));
    const t = document.elementFromPoint(e.clientX, e.clientY), sl = t && t.closest('#hotbar .slot[data-i]'); if (sl && +sl.dataset.i !== i) sl.classList.add('atalho-alvo');
  };
  const soltar = e => {
    window.removeEventListener('pointermove', mover); window.removeEventListener('pointerup', soltar); window.removeEventListener('pointercancel', soltar);
    if (!fant) { barPick(i); return; }
    fant.remove(); const t = document.elementFromPoint(e.clientX, e.clientY), sl = t && t.closest('#hotbar .slot[data-i]');
    if (sl && +sl.dataset.i !== i) { const j = +sl.dataset.i; [b[i], b[j]] = [b[j], b[i]]; Audio8.sfx('click'); }
    buildHotbar();
  };
  window.addEventListener('pointermove', mover); window.addEventListener('pointerup', soltar); window.addEventListener('pointercancel', soltar);
}
function buildHotbar() {
  const hb = $('hotbar'); hb.innerHTML = ''; const old = $('hotbar2'); if (old) old.remove();
  const b = ensureBar();
  {
    const grp = document.createElement('div'); grp.className = 'hbg' + (barEdit ? ' edit' : ''); hb.appendChild(grp);
    for (let i = 0; i < BAR_N; i++) {
      const e = b[i], el = document.createElement('div'); el.className = 'slot';
      const k = `<span class="k">${BAR_KEYS[i]}</span>`;
      if (e && e.startsWith('s:') && SKILLS.some(s => s.id === e.slice(2))) {
        const si = SKILLS.findIndex(s => s.id === e.slice(2)), s = SKILLS[si], lv = P.skillLv[s.id] || 0;
        if (typeof _HAB !== 'undefined' && _HAB[P.cls]) el.classList.add('sknova'); el.dataset.skill = si; el.title = `${s.name} (Nv ${s.lv}, ${s.sp} SP, recarga ${(Math.round(s.cd * stats.cdMul() * 10) / 10).toString().replace('.', ',')}s)\n${s.desc}`;
        el.innerHTML = `<span class="ic">${skIco(s)}</span>${k}${lv ? `<span class="slv">${lv}</span>` : ''}<span class="cost">${lv && tierOk(s) ? scaleSkill(s, lv).sp : '🔒'}</span><div class="cd"></div>`;
      } else if (e && e.startsWith('i:') && ITEMS[e.slice(2)]) {
        const id = e.slice(2); el.className = 'slot pot ' + id; el.title = ITEMS[id].name;
        el.innerHTML = `<span class="ic">${ITEMS[id].img ? `<img class="ico-hb" src="${ITEMS[id].img}" alt="">` : ITEMS[id].ic || (id === 'red' ? '🧪' : '💧')}</span>${k}<span class="cost">x${P.inv[id] || 0}</span>`;
        if (!(P.inv[id] > 0)) el.style.opacity = 0.45;
      } else { el.className = 'slot vazio'; el.innerHTML = `<span class="ic">${barEdit ? '+' : ''}</span>${k}`; }
      el.dataset.i = i;
      if (barEdit) el.addEventListener('pointerdown', ev => arrastarAtalho(ev, i, el)); else tapOn(el, () => barUse(e));
      grp.appendChild(el);
    }
  }
  const ed = document.createElement('div'); ed.className = 'slot hbedit' + (barEdit ? ' on' : ''); ed.title = 'Editar atalhos'; ed.innerHTML = '<span class="ic">✏️</span>';
  tapOn(ed, () => { barEdit = !barEdit; Audio8.sfx('click'); if (barEdit) log('✏️ Toque num espaço da barra para escolher a habilidade ou o item, ou <b>segure e arraste</b> um atalho para outro espaço. Toque em ✏️ de novo para terminar.', 'sys'); buildHotbar(); });
  hb.appendChild(ed);
  const nb = document.createElement('div'); nb.className = 'slot hbnum'; nb.title = 'Trocar de barra (são 3)'; nb.innerHTML = `<span class="ic">${(P.barIdx || 0) + 1}</span><span class="k">barra</span>`;
  tapOn(nb, trocarBarra); hb.appendChild(nb);
}
// 📜 Ficha do personagem (pedido do Rone): tela cheia, XP com %, e números que mostram que nenhum personagem é igual ao outro
const fmtN = v => Math.round(v || 0).toLocaleString('pt-BR');
function fichaEstilo() {
  const tot = STAT_KEYS.reduce((a, k) => a + P[k], 0) || 1, ord = [...STAT_KEYS].sort((a, b) => P[b] - P[a]);
  const EST = { str: 'golpes pesados', agi: 'velocidade e esquiva', vit: 'resistência', int: 'magia e SP', dex: 'precisão, pontaria e recarga das habilidades', luk: 'sorte e crítico' };
  const igual = P[ord[0]] - P[ord[STAT_KEYS.length - 1]] <= 3;
  return { tot, ord, txt: igual ? 'Equilibrado: um pouco de tudo' : `Focado em ${EST[ord[0]]}${P[ord[1]] >= P[ord[0]] * 0.6 ? ` e ${EST[ord[1]]}` : ''}` };
}
function fichaCodigo() {   // "impressão digital" do personagem: nome, nível, pontos e equipamentos
  const txt = [P.name, P.cls, P.lv, P.tier || 0, ...STAT_KEYS.map(k => P[k]), JSON.stringify(P.equip || {})].join('|');
  let h = 2166136261; for (let i = 0; i < txt.length; i++) { h ^= txt.charCodeAt(i); h = Math.imul(h, 16777619); }
  const x = (h >>> 0).toString(36).toUpperCase().padStart(7, '0'); return x.slice(0, 3) + '-' + x.slice(3, 7);
}
function renderStats() { if (typeof Atributos !== 'undefined') Atributos.desenha(); }   /* a janela inteira é do atributos.js (27/12) */
$('statwin').addEventListener('click', e => { const b = e.target.closest('[data-close]'); if (b) toggleStats(); if (e.target.closest('[data-jorn]')) { toggleStats(); Jornada.abrir(); } if (e.target.closest('[data-formas]')) { toggleStats(); Degraus.painel(); } });
// ---------------- Reset de atributos e de habilidades (20/11): 3 de graça de cada; depois, só com o item comprado no Mercador (caro)
const RESET_GRATIS = 3;
const RESET_INFO = { hab: { nome: 'habilidades', item: 'reset_hab', ic: '📜' }, atr: { nome: 'atributos', item: 'reset_atr', ic: '🔄' } };
const resetGratisRestam = t => Math.max(0, RESET_GRATIS - (((P.resetUsos || {})[t]) || 0));
function botaoReset(t) { const g = resetGratisRestam(t), n = P.inv[RESET_INFO[t].item] || 0; return `<button class="btn-reset" data-reset="${t}" title="Devolve todos os pontos para escolher de novo">♻️ Resetar ${g ? `<small>(${g} grátis)</small>` : n ? `<small>(tem ${n} ${RESET_INFO[t].ic})</small>` : ''}</button>`; }
function fazerReset(t) {
  if (t === 'atr') {
    const r = CLASSES[P.cls].hero ? {} : (RACES[P.race] || { bonus: {} }).bonus, c = CLASSES[P.cls].bonus || {};
    for (const k of STAT_KEYS) P[k] = Math.max(1, 3 + (r[k] || 0) + (c[k] || 0));
    P.cam = P.camAnt = null;   /* resetou: quer distribuir à mão (ou escolher outro caminho) */
    P.statPts = ptsTotais(P.lv, P.tier) + (P.ptsExtra || 0) + (P.ptsRen || 0);   // + pontos dos cômodos completos da casa e do renascimento
  } else {
    let tot = 0; for (const id in P.skillLv) tot += P.skillLv[id] || 0;
    const primeira = SKILLS[0].id; P.skillLv = { [primeira]: 1 }; P.skillPts += Math.max(0, tot - 1);
    const b = ensureBar(); for (let i = 0; i < b.length; i++) if (b[i] && b[i].startsWith('s:') && !(P.skillLv[b[i].slice(2)] > 0)) b[i] = null;
  }
  P.hp = Math.min(P.hp, stats.maxHp()); P.sp = Math.min(P.sp, stats.maxSp());
  burst(new THREE.Vector3(P.x, P.y + 1, P.z), 0xb8d8ff, 30, 3, 0.8); Audio8.sfx('level'); buildHotbar(); save();
  if (t === 'atr') { log(`🔄 Atributos resetados! Você tem <b>${P.statPts}</b> pontos para distribuir de novo.`, 'gold'); if ($('statwin').classList.contains('hidden')) toggleStats(); else renderStats(); }
  else { log(`📜 Habilidades resetadas! Você tem <b>${P.skillPts}</b> pontos para escolher de novo.`, 'gold'); if ($('skillwin').classList.contains('hidden')) toggleSkills(); else renderSkills(); }
}
function pedirReset(t, viaItem) {
  const I = RESET_INFO[t], it = ITEMS[I.item], g = resetGratisRestam(t), tem = P.inv[I.item] || 0;
  const aviso = `Todos os pontos de <b>${I.nome}</b> voltam para você escolher de novo${t === 'hab' ? ' (a 1ª habilidade fica no nível 1)' : ''}.`;
  const usar = gratis => () => { if (gratis) { P.resetUsos = P.resetUsos || {}; P.resetUsos[t] = (P.resetUsos[t] || 0) + 1; } else { if (!(P.inv[I.item] > 0)) return; P.inv[I.item]--; } fazerReset(t); };
  if (!viaItem && g > 0) return dialog(`♻️ Resetar ${I.nome}`, `${aviso}<br>Você ainda tem <b>${g} de ${RESET_GRATIS}</b> resets grátis de ${I.nome}. Depois disso, só com ${it.ic} <b>${it.name}</b> (${it.price.toLocaleString('pt-BR')} cr no Mercador).`, [{ label: `♻️ Resetar (grátis, sobram ${g - 1})`, fn: usar(true) }, { label: 'Cancelar' }]);
  if (tem > 0) return dialog(`${it.ic} ${it.name}`, `${aviso}<br>Gasta 1 ${it.ic} <b>${it.name}</b> (você tem ${tem}).`, [{ label: `${it.ic} Usar e resetar`, fn: usar(false) }, { label: 'Cancelar' }]);
  dialog(`♻️ Resetar ${I.nome}`, `Seus ${RESET_GRATIS} resets grátis de ${I.nome} já foram usados.<br>Agora precisa de ${it.ic} <b>${it.name}</b>, que o <b>Mercador</b> vende por <b>${it.price.toLocaleString('pt-BR')} cr</b>. É caro de propósito: pense bem no seu caminho! 😉`, [{ label: 'Entendi' }]);
}
// segurar o + vai adicionando sozinho (cada vez mais rápido)
let statHold = null;
const addStat = k => { const c = k ? custoStat(P[k]) : 1e9; if (k && P.statPts >= c) { P[k]++; P.statPts -= c; Audio8.sfx('click'); renderStats(); return true; } return false; };
$('statwin').addEventListener('pointerdown', e => {
  const b = e.target.closest('[data-st]'); if (!b) return; e.preventDefault();
  const k = b.dataset.st; if (!addStat(k)) return;
  let wait = 380; const tick = () => { if (!addStat(k)) return stopHold(); wait = Math.max(60, wait * 0.8); statHold = setTimeout(tick, wait); };
  statHold = setTimeout(tick, wait);
});
const stopHold = () => { clearTimeout(statHold); statHold = null; };
addEventListener('pointerup', stopHold); addEventListener('pointercancel', stopHold);
function toggleStats() { $('skillwin').classList.add('hidden'); $('statwin').classList.toggle('hidden'); if (typeof Atributos !== 'undefined') Atributos.zera(); renderStats(); }

// ---------------------------------------------------------------- árvore de habilidades
// (até que nível vai e quanto vale cada um: SK_MAX, SK_TOPO e SK_ALEM, lá em cima, junto das passivas)
const skFaltam10 = () => SKILLS.filter(s => tierOk(s) && P.lv >= s.lv && (P.skillLv[s.id] || 0) < (s.max || SK_MAX)).length;
const skAbre = (s, L) => L < (s.max || SK_MAX) || (!s.max && L < SK_TOPO && !skFaltam10());   /* ainda cabe ponto nesta? */
const skTeto = s => s.max || ((P.skillLv[s.id] || 0) > SK_MAX || !skFaltam10() ? SK_TOPO : SK_MAX);   /* o número que a janela mostra */
// estrutura igual para todas as classes: [inicial] → [ramo A, ramo B] → [final]
const SK_REQ = [[], [[0, 2]], [[0, 3]], [[1, 3], [2, 2]], [[3, 1]], [[4, 2]], [[5, 2]], [[6, 3]]];
function scaleSkill(s, L) {
  const k = skK(L), kb = skK(L, SK_ALEM.bonus), kt = Math.min(L, SK_MAX) - 1, o = { ...s };   /* k: dano e cura; kb: reforços; kt: tempos */
  if (s.mult) o.mult = s.mult * (1 + 0.2 * k);
  if (s.stun) o.stun = s.stun * (1 + 0.1 * kt);
  if (s.dur) o.dur = Math.round(s.dur * (1 + 0.1 * kt));
  if (s.pct) o.pct = s.pct * (1 + 0.1 * k);
  if (s.heal) o.heal = s.heal * (1 + 0.15 * k);
  if (s.life) o.life = Math.round(s.life * (1 + 0.15 * kt));
  if (s.poison) o.poison = s.poison * (1 + 0.2 * k);
  if (s.mods) { o.mods = {}; for (const [m, v] of Object.entries(s.mods)) o.mods[m] = ['def', 'crit', 'poison', 'regen'].includes(m) ? v * (1 + 0.25 * kb) : 1 + (v - 1) * (1 + 0.25 * kb); }
  // custo cresce com o nível do personagem (no 60, ~2,2x), mas nenhuma habilidade passa de 20% do SP máximo
  o.sp = Math.max(s.sp, Math.round(Math.min(s.sp * (1 + 0.1 * k) * (1 + P.lv / 50), stats.maxSp() * 0.2)));
  return o;
}
function reqMet(i) { const s = SKILLS[i]; return tierOk(s) && (SK_REQ[i] || []).every(([j, lv]) => (P.skillLv[SKILLS[j].id] || 0) >= lv) && (!s.pre || (P.skillLv[s.pre[0]] || 0) >= s.pre[1]); }
function canLearn(i) { const s = SKILLS[i]; return P.skillPts > 0 && skAbre(s, P.skillLv[s.id] || 0) && P.lv >= s.lv && reqMet(i); }
// ✅ pontos de habilidade só valem depois de CONFIRMAR (pedido do Rone: ele colocou errado e teve que resetar).
// Enquanto não confirma, dá para desfazer tudo de uma vez.
let skRasc = null, skSel = 0;
function learn(i) {
  if (!canLearn(i)) return;
  if (!skRasc) skRasc = { lv: { ...P.skillLv }, pts: P.skillPts };
  const s = SKILLS[i]; P.skillLv[s.id] = (P.skillLv[s.id] || 0) + 1; P.skillPts--; skSel = i;
  Audio8.sfx('click'); renderSkills();
}
function skConfirmar() {
  if (!skRasc) return;
  for (const s of SKILLS) if (!skRasc.lv[s.id] && P.skillLv[s.id]) { log(`✨ Você aprendeu <b>${s.icon} ${s.name}</b>!`, 'gold'); if (s.type !== 'passiva' && !ensureBar().includes('s:' + s.id) && ensureBar().includes(null)) ensureBar()[ensureBar().indexOf(null)] = 's:' + s.id; }
  const novas = SKILLS.filter(sk => !skRasc.lv[sk.id] && P.skillLv[sk.id] && sk.type !== 'passiva');
  if (novas.length && !P.dicaSkill) { P.dicaSkill = 1; setTimeout(() => dialog('✨ Habilidade nova!', `<b>${novas.map(sk => sk.icon + ' ' + sk.name).join(', ')}</b> ${novas.length > 1 ? 'foram' : 'foi'} para a <b>barra de baixo</b>.<br><br>Habilidades <b>não funcionam sozinhas</b> (só as marcadas como <i>passiva</i>): <b>toque no ícone</b> na barra (ou tecla 1 a 8) para usar. Cada uma gasta SP e tem um tempo de recarga.<br><small>Dá para mudar o que fica na barra com o ✏️ e ter 3 barras (botão 1/2/3).</small>`, [{ label: 'Entendi' }]), 400); }
  const n = skRasc.pts - P.skillPts; skRasc = null; Audio8.sfx('buff'); log(`✅ ${n} ponto${n > 1 ? 's' : ''} de habilidade confirmado${n > 1 ? 's' : ''}.`, 'sys');
  buildHotbar(); renderSkills(); save();
}
function skDesfazer() { if (!skRasc) return; P.skillLv = skRasc.lv; P.skillPts = skRasc.pts; skRasc = null; Audio8.sfx('miss'); renderSkills(); }
/* o que o reforço dá (antes a ficha só dizia quanto tempo dura, e subir o nível parecia não mudar nada) */
const MOD_N = { atk: 'ataque', matk: 'magia', aspd: 'velocidade de golpe', speed: 'velocidade', def: 'defesa', crit: 'crítico', regen: 'HP por segundo' };
const modTxt = mods => Object.entries(mods || {}).filter(([k]) => MOD_N[k]).map(([k, v]) => { const d = k === 'def' ? Math.round(v * 10) / 10 : Math.round((['crit', 'regen'].includes(k) ? v : v - 1) * 1000) / 10; return `${d < 0 ? '' : '+'}${String(d).replace('.', ',')}${k === 'def' ? '' : '%'} de ${MOD_N[k]}`; });
const PAS_N = { atk: ['ataque', '%'], matk: ['magia', '%'], aspd: ['vel. de golpe', '%'], speed: ['velocidade', '%'], hp: ['HP', '%'], sp: ['SP', '%'], def: ['defesa', ''], crit: ['crítico', '%'], flee: ['esquiva', '%'], regen: ['HP por segundo', '%'], roubo: ['roubo de vida', '%'], cura: ['cura', '%'] };
function describe(s, L) {
  if (s.type === 'passiva') return Object.entries(s.pas).map(([k, v]) => { const [n, u] = PAS_N[k] || [k, '']; const t = v * skPas(Math.max(1, L)); return `+${u ? (Math.round(t * (k === 'regen' ? 10000 : 1000)) / (k === 'regen' ? 100 : 10)).toString().replace('.', ',') + '%' : (Math.round(t * 10) / 10).toString().replace('.', ',')} de ${n}`; }).join(' · ');
  const e = scaleSkill(s, Math.max(1, L)), bits = [];
  if (e.mult) bits.push(`${Math.round(e.mult * 100)}% de dano${e.hits > 1 ? ` ×${e.hits}` : ''}`);
  if (e.stun) bits.push(`atordoa ${e.stun.toFixed(1)}s`);
  if (e.mods) bits.push(...modTxt(e.mods));
  if (e.dur) bits.push(`dura ${e.dur}s`);
  if (e.pct) bits.push(`cura ${Math.round(e.pct * 100)}%`);
  if (e.heal) bits.push(`cura ${Math.round(e.heal * 100)}%`);
  if (e.life) bits.push(`dura ${e.life}s`);
  bits.push(`${e.sp} SP`);
  if (s.cd) { const m = stats.cdMul(), f = v => (Math.round(v * 10) / 10).toString().replace('.', ','); bits.push(m < 0.995 ? `⏱️ recarga ${f(s.cd)}s → <b>${f(s.cd * m)}s</b> com a sua DEX` : `⏱️ recarga ${f(s.cd)}s`); }
  return bits.join(' · ');
}
/* 31/12: na moldura escura com dourado (padrao.js), como a mochila: o caminho das quatro classes à esquerda e a ficha da habilidade tocada à direita */
function skFalta(i) {
  const s = SKILLS[i], reqs = []; if (P.lv < s.lv && !s.fase) reqs.push(`nível ${s.lv}`);
  if (s.pre && (P.skillLv[s.pre[0]] || 0) < s.pre[1]) { const ps = SKILLS.find(o => o.id === s.pre[0]); if (ps) reqs.push(`${ps.name} Nv ${s.pre[1]}`); }
  if (!tierOk(s)) reqs.push(s.fase ? 'a última evolução (nível 300, com o Vigia Morvan)' : s.tier >= 3 ? `4ª classe (${TIERS[P.cls][s.tier]}): renascer no Grande Ciclo e chegar de novo ao 110` : `${s.tier === 1 ? '2ª' : '3ª'} classe (${TIERS[P.cls][s.tier]})`);
  for (const [j, lv] of (SK_REQ[i] || [])) if ((P.skillLv[SKILLS[j].id] || 0) < lv) reqs.push(`${SKILLS[j].name} Nv ${lv}`);
  return reqs;
}
const e15 = s => s.dur || s.stun || s.life;   /* tem tempo que parou no 10 */
function renderSkills() {
  const w = $('skillwin'), ic = Padrao.ic; if (w.parentNode !== document.body) document.body.appendChild(w);   /* tela cheia mora no body, como a mochila: a pergunta do jogo abre por cima dela */
  const n10 = skFaltam10(), max = skTeto, nova = s => skRasc ? (P.skillLv[s.id] || 0) - (skRasc.lv[s.id] || 0) : 0; skSel = Math.min(skSel, SKILLS.length - 1);
  const no = i => { const s = SKILLS[i], L = P.skillLv[s.id] || 0, n = nova(s);
    return `<div class="pd-l sk-n${L ? ' tem' : skFalta(i).length ? ' trava' : ''}${i === skSel ? ' sel' : ''}${n ? ' novo' : ''}" data-sel="${i}"><span class="sk-i">${skIco(s)}</span><span class="sk-t"><b>${s.name}</b><small>${L}/${max(s)}${n ? ` <u>+${n}</u>` : ''}${s.type === 'passiva' ? ' <em>passiva</em>' : ''}</small></span>${canLearn(i) ? `<button class="sk-m" data-learn="${i}" aria-label="Colocar 1 ponto">+</button>` : ''}</div>`; };
  const classe = (t, nome, abre) => { const on = (P.tier || 0) >= t, L = SKILLS.map((s, i) => [s, i]).filter(([s, i]) => i < 8 ? (i < 4 ? 0 : i < 6 ? 1 : 2) === t : (s.tier || 0) === t).map(([, i]) => i);
    return `<div class="sk-c${on ? '' : ' off'}"><h4><small>${t + 1}ª classe</small>${nome}${on ? '' : `<i>${abre}</i>`}</h4>${L.map(no).join('')}</div>`; };
  const T = TIERS[P.cls] || [], cols = [classe(0, T[0] || '', '')]; if (SKILLS.length > 4) cols.push(classe(1, T[1], 'a partir do nível 20, com o Vigia Morvan, na Cidadela'), classe(2, T[2], 'provação a partir do nível 40'), classe(3, T[3] || '?', 'renasça no Grande Ciclo e chegue de novo ao 110'));
  const i = skSel, s = SKILLS[i], L = s ? P.skillLv[s.id] || 0 : 0, falta = s ? skFalta(i) : [], usados = skRasc ? skRasc.pts - P.skillPts : 0, g = resetGratisRestam('hab'), tr = P.inv[RESET_INFO.hab.item] || 0;
  const ficha = s ? `<div class="sk-r pd-r"><div class="sk-top"><span class="sk-g">${skIco(s)}</span><div><b>${s.name}</b><small>Nível ${L} de ${max(s)}${s.type === 'passiva' ? ' · <em>passiva</em>' : ''}</small></div></div>
      <div class="sk-pp">${Array.from({ length: max(s) }, (_, q) => `<i class="${q < L - nova(s) ? 'on' : q < L ? 'nv' : ''}${q >= SK_MAX ? ' al' : ''}"></i>`).join('')}</div><p>${s.desc}</p>
      <div class="sk-ef"><small>${L ? 'Agora' : 'No nível 1'}</small><span>${describe(s, Math.max(1, L)).replace(/⏱️ ?/, '')}</span></div>${L && L < max(s) ? `<div class="sk-ef px"><small>No próximo nível</small><span>${describe(s, L + 1).replace(/⏱️ ?/, '')}</span></div>` : ''}
      ${L >= SK_MAX && max(s) > SK_MAX && L < SK_TOPO ? `<p class="sk-nt">Do 11 ao 15 cada nível dá um ganho menor${e15(s) ? ', e o tempo não aumenta' : ''}.</p>` : ''}${s.type === 'passiva' ? '<p class="sk-nt">Passiva: funciona sozinha, sem tocar em nada.</p>' : ''}${falta.length ? `<div class="sk-fa"><small>Precisa de</small>${falta.map(q => `<span>${q}</span>`).join('')}</div>` : ''}</div>
    <div class="sk-b">${canLearn(i) ? `<button class="pd-b" data-learn="${i}">Colocar 1 ponto</button>` : `<span class="sk-nt">${L >= (s.max || SK_TOPO) ? 'Já está no nível máximo.' : L >= SK_MAX && n10 ? `O 11 ao 15 abre quando todas as suas habilidades chegarem ao 10. ${n10 > 1 ? 'Faltam' : 'Falta'} ${n10}.` : falta.length ? 'Ainda não dá para aprender.' : P.skillPts > 0 ? '' : (P.lv >= LV_MAX ? 'Sem pontos agora.' : 'Sem pontos agora: cada nível dá 1.')}</span>`}${L && tierOk(s) && s.type !== 'passiva' ? `<button class="pd-b s" data-pin="${i}">${ic('ic_alfinete')}${naBarra('s:' + s.id) ? 'Tirar da barra' : 'Pôr na barra'}</button>` : ''}</div>` : '';
  Padrao.janela(w, { icone: 'btn_skill', titulo: 'Habilidades', classe: 'sk-m0', topo: skRasc ? `<span class="sk-av">${usados} ponto${usados > 1 ? 's' : ''} colocado${usados > 1 ? 's' : ''}<small>sobra${P.skillPts === 1 ? '' : 'm'} ${P.skillPts}</small></span><button class="pd-b sk-ok" data-skok>Confirmar</button><button class="pd-b s" data-skvolta>Desfazer</button>`
    : `<span class="pd-t sk-pt"><b>${P.skillPts}</b> ponto${P.skillPts === 1 ? '' : 's'} para usar</span><button class="pd-b s" data-reset="hab" title="Devolve todos os pontos para escolher de novo">${ic('ic_ciclo')}Resetar${g ? ` (${g} grátis)` : tr ? ` (tem ${tr})` : ''}</button>`, corpo: [['sk-cs pd-r', cols.join('')], ['sk-d', ficha]] });
}
$('skillwin').addEventListener('click', e => {
  if (e.target === $('skillwin') || e.target.closest('[data-fechar]')) return toggleSkills();
  if (e.target.closest('[data-reset]')) return pedirReset('hab');
  if (e.target.closest('[data-skok]')) return skConfirmar();
  if (e.target.closest('[data-skvolta]')) return skDesfazer();
  const b = e.target.closest('[data-learn]'); if (b) { learn(+b.dataset.learn); return; }
  const sn = e.target.closest('[data-sel]'); if (sn && !e.target.closest('button')) { skSel = +sn.dataset.sel; Audio8.sfx('click'); const r = $('skillwin').querySelector('.sk-r'); if (r) r.scrollTop = 0; renderSkills(); return; }
  const pn = e.target.closest('[data-pin]'); if (pn) { const s = SKILLS[+pn.dataset.pin], r = barToggle('s:' + s.id, () => renderSkills()); Audio8.sfx('click'); if (r === true) log(`📌 <b>${s.name}</b> foi para a barra de atalhos.`, 'sys'); renderSkills(); }
});
function toggleSkills() {
  // fechando com pontos sem confirmar: pergunta (não perde nada sem querer)
  if (skRasc && !$('skillwin').classList.contains('hidden')) { const n = skRasc.pts - P.skillPts; dialog('📜 Pontos de habilidade', `Você colocou <b>${n}</b> ponto${n > 1 ? 's' : ''} e ainda não confirmou.`, [{ label: '✅ Confirmar', fn: () => { skConfirmar(); $('skillwin').classList.add('hidden'); } }, { label: '↩️ Desfazer', fn: () => { skDesfazer(); $('skillwin').classList.add('hidden'); } }, { label: 'Continuar escolhendo' }]); return; }
  $('statwin').classList.add('hidden'); $('skillwin').classList.toggle('hidden'); renderSkills();
}

// ---------------------------------------------------------------- diálogos
// desenhos nos painéis (lá eles ficam bonitos; em pé no mundo 3D pareciam figurinha colada, Rone 04/12)
/* 24/12: cartão-postal redondo de cada cidade, a foto do lugar de verdade (scripts/selos_cidades.js). Antes era uma barraca solta no meio da tela e não dava para saber que cidade era (print do Rone) */
const ARTE_CIDADE = { solmira: 'a capital do Reino', kharum: 'o oásis das Areias Rubras', cidadela: 'na beira da fenda', acampamento: 'a caminho de Valdora', clareira: 'o coração da Floresta Morta', praia: 'a vila dos pescadores', vigilia: 'antes do Vale dos Mortos', refugio: 'acima da Cidade Submersa', margem: 'no Rio das Memórias' };
const seloCidade = z => (window.GAME_BASE || '') + 'arte/ui/selo_' + z + '.webp';
function cartazCidade(z) {
  const n = ARTE_CIDADE[z]; if (!n) return;
  let c = document.getElementById('cartaz'); if (!c) { c = document.createElement('div'); c.id = 'cartaz'; document.body.appendChild(c); }
  c.innerHTML = `<img src="${seloCidade(z)}" alt=""><div><b>${ZONES[z].name}</b><small>${n}</small></div>`; c.classList.remove('show'); void c.offsetWidth; c.classList.add('show');
}
function dialog(title, text, opts) {
  if (typeof Biblioteca !== 'undefined') opts = Biblioteca.vigia(title, opts);
  if (typeof VozNpc !== 'undefined') text = VozNpc.conversa(title, text);   /* 🗣️ quem tem voz fala ao abrir a conversa (voz_npc.js) */
  const d = $('dialog'); delete d.dataset.ped; d.classList.remove('madeira', 'perg', 'porta');   /* madeira: as perguntas do grupo (grupo.js, janelinha) */
  d.innerHTML = `<div class="wt">${title}<button class="x" aria-label="Fechar">✕</button></div><div class="dtext">${text}</div><div class="dopts"></div>`;
  const o = d.querySelector('.dopts');
  // ✕ no canto: fecha na hora, sem rolar até o "Fechar" (se a janela tem "Fechar"/"Sair", faz o mesmo que ele)
  d.querySelector('.wt .x').onclick = () => { Audio8.sfx('click'); const f = [...o.children].find(b => /^(Fechar|Sair)\b/.test(b.dataset.l || '')); if (f) f.click(); else closeDialog(); };
  (opts || [{ label: 'Fechar' }]).forEach(op => {
    const b = document.createElement('button'); b.dataset.l = String(op.label || '').trim(); if (op.html || /<img class="(ico-in|q-ic)/.test(op.label)) b.innerHTML = op.html || op.label; else b.textContent = op.label;   /* só vira HTML quando traz o ícone pintado de um item (icoTxt) */
    b.onclick = () => { Audio8.sfx('click'); const keep = op.fn && op.fn(); if (!keep) closeDialog(); };
    o.appendChild(b);
  });
  d.classList.remove('hidden'); dialogOpen = true; dialogoNaFrente(); if (typeof Retratos !== 'undefined') Retratos.fala(title);   /* 🗣️ quem fala aparece ao lado */ if (typeof pintaEmojis === 'function') { pintaEmojis(d); for (const b of o.children) { const i = b.firstChild; if (!i || i.tagName !== 'IMG' || b.querySelector('.ds-op')) continue; const s = document.createElement('span'); while (i.nextSibling) s.appendChild(i.nextSibling); b.appendChild(s); b.classList.add('com-ico'); } }   /* o ícone de um lado e o texto do outro, mesmo em duas linhas */
  for (const k in keys) keys[k] = false;
}
/* 🪟 a pergunta sempre por cima (27/12, o Rone: "deveria subir a janela em qual barra vai colocar e tá aparecendo por baixo"). O #dialog mora dentro do #hud (camada 2), e as telas
   cheias (mochila, atributos, leilão, livro...) ficam presas no body, na frente dele: com uma delas aberta o #hud sobe inteiro e só a pergunta aparece (body.dlg-cima, style3d.css) */
const TELAS_CHEIAS = ['coswin', 'lojawin', 'mvpwin', 'masmwin', 'tarefaswin', 'trajwin', 'relwin', 'ninhowin', 'diario', 'quadro', 'agendawin', 'grupowin'];
function dialogoNaFrente() {
  const d = $('dialog'), on = !d.classList.contains('hidden'), aberta = e => !e.classList.contains('hidden') && getComputedStyle(e).display !== 'none', poe = (e, c, v) => { if (e.classList.contains(c) !== v) e.classList.toggle(c, v); };   /* só mexe na classe se mudou: o vigia das janelas olha toda classe e entraria em laço */
  poe(document.body, 'dlg-cima', on && [...document.body.children].some(e => (e.classList.contains('win') || TELAS_CHEIAS.includes(e.id)) && aberta(e)));
  poe(d, 'sobre', on && (document.body.classList.contains('dlg-cima') || ['skillwin', 'guildwin', 'bauwin', 'somwin'].some(id => { const e = $(id); return e && aberta(e); })));
}
function closeDialog() { $('dialog').classList.add('hidden'); dialogOpen = false; if (typeof VozNpc !== 'undefined') VozNpc.fecha();   /* a voz da conversa para junto (voz_npc.js) */ dialogoNaFrente(); if (typeof Retratos !== 'undefined') Retratos.some(); }
function talk(n) {
  P.face = Math.atan2(n.x - P.x, n.z - P.z);
  if (typeof Quests !== 'undefined' && Quests.talk(n, () => talkBase(n))) return;
  talkBase(n); if (typeof Quests !== 'undefined' && Quests.lembra && !n.falar) Quests.lembra(n);   /* 🧭 missão em andamento com esta pessoa: o que falta e o botão que leva */
}
function talkBase(n) {
  if (n.falar) { n.falar(); return; }   /* NPCs que trazem a própria conversa (pregoeiros da Central) */
  const nm = `💬 ${n.name}`, eu = P.name, bv = P.gender === 'm' ? 'Bem-vindo' : 'Bem-vinda', heroi = P.gender === 'm' ? 'herói' : 'heroína';
  switch (n.id) {
    case 'healer':
      { const V = typeof VozNpc !== 'undefined' ? VozNpc : null, q = V && V.pessoa(n.name), v = V ? V.abre(q.v, ['oi1', 'oi2'], { tom: q.tom }) : '';   /* 🗣️ voz_npc.js */
      dialog(nm, v ? `${v}Fique um pouco, <b>${eu}</b>. A cura é de graça.` : `Que a luz guie seus passos, <b>${eu}</b>. Deixe-me cuidar de você.`, [
        { label: '✚ Curar (grátis)', fn: () => { P.hp = stats.maxHp(); P.sp = stats.maxSp(); Audio8.sfx('heal'); burst(new THREE.Vector3(P.x, P.y + 1, P.z), 0xcfe8ff, 25, 3, 1); log(`${n.name} restaurou seu HP e SP.`, 'item'); if (V) setTimeout(() => V.diz(q.v, V.roda(q.v, ['curou1', 'curou2']), { tom: q.tom, folga: 60 }), 350); } },
        { label: 'Até logo' }]); } break;
    case 'shop': {
      const shop = () => dialog(nm, `${bv}, <b>${eu}</b>! Poções fresquinhas.<br><small>Coroas: <b>${P.zeny} cr</b> · ${icoTxt('red')} ${P.inv.red} · ${icoTxt('blue')} ${P.inv.blue}</small>`, [
        { label: `${icoTxt('red')} Poção Vermelha — 25 cr cada · escolher quantidade (tem ${P.inv.red || 0})`, fn: () => { qty('red', shop); return true; } },
        { label: `${icoTxt('blue')} Poção Azul — 90 cr cada · escolher quantidade (tem ${P.inv.blue || 0})`, fn: () => { qty('blue', shop); return true; } },
        { label: `🪶 Pena da Fênix — ${ITEMS.pena_fenix ? ITEMS.pena_fenix.price.toLocaleString('pt-BR') : 2500} cr cada (levanta um amigo caído) · tem ${P.inv.pena_fenix || 0}`, fn: () => { qty('pena_fenix', shop); return true; } },
        { label: `🪰 Asa de Mosca — 300 cr cada (salto no mesmo mapa) · tem ${P.inv.asa_mosca || 0}`, fn: () => { qty('asa_mosca', shop); return true; } },
        { label: `🦋 Asa de Borboleta — 900 cr cada (volta à cidade) · tem ${P.inv.asa_borboleta || 0}`, fn: () => { qty('asa_borboleta', shop); return true; } },
        { label: `❤️‍🩹 Poções maiores (Nv 40, 60 e 80)…`, fn: () => { const big = () => dialog(nm, `Poções para quem já foi longe. Curam uma parte da vida ou do SP <b>máximo</b>.<br><small>Dica: na 🎒 mochila, <b>10 poções</b> de um tamanho se <b>fundem</b> em 1 do tamanho seguinte. Coroas: <b>${P.zeny.toLocaleString('pt-BR')} cr</b></small>`, [...['red_m', 'blue_m', 'red_g', 'blue_g', 'red_x', 'blue_x'].map(id => ({ label: `${icoTxt(id)} ${ITEMS[id].name} (${Math.round(ITEMS[id].pct * 100)}% ${ITEMS[id].rec === 'hp' ? 'HP' : 'SP'}, Nv ${ITEMS[id].lvMin}+) — ${ITEMS[id].price.toLocaleString('pt-BR')} cr · tem ${P.inv[id] || 0}`, fn: () => { qty(id, big); return true; } })), { label: '← Voltar', fn: () => { shop(); return true; } }]); big(); return true; } },
        { label: `♻️ Resets (habilidades e atributos) — ${ITEMS.reset_hab.price.toLocaleString('pt-BR')} cr`, fn: () => { const lj = () => dialog('♻️ Resets', `Todo mundo tem <b>${RESET_GRATIS} resets grátis</b> de habilidades e ${RESET_GRATIS} de atributos (botão ♻️ nas janelas). Depois disso, só com estes itens.<br><small>Grátis: 📜 ${resetGratisRestam('hab')} · 🔄 ${resetGratisRestam('atr')} · Coroas: <b>${P.zeny.toLocaleString('pt-BR')} cr</b></small>`, [
          { label: `📜 Pergaminho do Esquecimento (habilidades) — ${ITEMS.reset_hab.price.toLocaleString('pt-BR')} cr · tem ${P.inv.reset_hab || 0}`, fn: () => { buy('reset_hab', 1); lj(); return true; } },
          { label: `🔄 Pedra do Recomeço (atributos) — ${ITEMS.reset_atr.price.toLocaleString('pt-BR')} cr · tem ${P.inv.reset_atr || 0}`, fn: () => { buy('reset_atr', 1); lj(); return true; } },
          { label: '← Voltar', fn: () => { shop(); return true; } }]); lj(); return true; } },
        { label: '⚔️ Equipamentos', fn: () => { Vida.gearShop(); return true; } },
        { label: '💰 Vender materiais e colheita', fn: () => { Vida.sellAll(); shop(); return true; } },
        { label: 'Sair' }]);
      shop(); break;
    }
    case 'master': dialog(nm, `${bv}, <b>${eu}</b>. A Essência está vazando pelas rachaduras do Reino e as criaturas ficaram agitadas.<br>Cada cidade precisa de ajuda: fale com os moradores, leia os Quadros de Caça e explore. Dizem que há tesouros escondidos pelos mapas...<br><small>Dica: ${TOUCH ? 'toque 🧘' : 'aperte <b>X</b>'} para sentar e recuperar HP/SP mais rápido.</small>`); break;
    case 'nosferatur': {
      const falas = ['Eu sou o <b>Nosferatur</b>! O terror da Praia de Cômodo! ...Tá bom, eu só tenho um pouquinho de medo do escuro.',
        'Shhh! Tô escondido da minha mãe. Se ela perguntar, você não me viu, tá?',
        'Eu nasci aqui em Cômodo. O mar daqui é o mais bonito do mundo inteiro, pode perguntar pro Zé do Mar.',
        `Quando eu crescer vou subir os <b>noventa andares</b> da Torre do Cisma. Você já subiu, ${eu}? Conta como é lá em cima!`,
        'Você já viu o <b>Kravenox</b>? Eu não tenho medo dele. Quase nada. Só um pouco. De noite.',
        'Sabia que o farol daqui nunca apaga? Um dia eu vou pescar uma <b>Pérola de Cômodo</b> lá na ponta do píer.',
        'Eu treino com espada de madeira todo dia na areia. Olha: zás! zás! ...ai, entrou areia no meu olho.'];
      let txt = falas[Math.floor(Math.random() * falas.length)];
      if (!P.nosfe) { P.nosfe = 1; P.inv.maca = (P.inv.maca || 0) + 3; txt += '<br><br>Toma, pega essas <b>3 Maçãs Silvestres</b>. É pra você não ficar com fome na aventura!'; Audio8.sfx('pick'); }
      dialog(`💬 ${n.name}`, txt, [{ label: '🦇 A Grande Aventura do Nosferatur', fn: () => { if (typeof Desafios !== 'undefined') Desafios.talk(n); return true; } }, { label: 'Valeu, Nosferatur!' }]); break;
    }
    case 'pescador': case 'faroleira': if (typeof Praia !== 'undefined') Praia.talk(n); break;
    case 'ilene': dialog(nm, `Você também caiu da ponte, <b>${eu}</b>? Aqui não tem chão nem céu: é o lugar onde o Reino guarda aquilo que não consegue destruir.<br><small>Ande pelas pontes. Onde não houver ponte, confie nos seus pés.</small>`); break;
    case 'maren': dialog(nm, `Não responda às vozes, <b>${eu}</b>. O vale se alimenta de lembranças: ele usa a voz de quem você ama para te chamar para a névoa.<br><small>Ao norte fica a Ponte dos Mortos. Quem atravessa não volta.</small>`); break;
    case 'lira': dialog(nm, `— Essa pergunta é engraçada vindo de você, <b>${eu}</b>.<br>As árvores contam tudo. Algumas coisas continuam falando depois de morrer.<br><small>O Templo da Primeira Raiz fica ao norte, depois dos pilares da Ordem.</small>`); break;
    case 'refugee': dialog(nm, `Você... veio da Passagem? Ninguém vem <i>para</i> cá, ${eu}. Todo mundo foge.<br>Valdora caiu. As muralhas estão no chão, as torres queimam, e as <b>Sentinelas do Vazio</b> andam pelas ruas. No meio da praça desenharam com sangue um símbolo enorme: <b>três espinhos</b>.<br>A estrada até lá está tomada pelas <b>Raízes Negras</b>. Cuidado.`); break;
    case 'farm': P.farmSeen = 1; Vida.talkFarm(eu); break;
    case 'smith': Vida.smith(eu); break;
    case 'cartas': if (typeof Cartas !== 'undefined') Cartas.npc(eu); break;
    case 'leilao': if (typeof Leilao !== 'undefined') dialog('💬 Pregoeiro Anselmo', `Dou-lhe uma! Ah, <b>${eu}</b>, chegou na hora. Aqui cada peça tem o seu preço, e quem diz sou eu: quanto mais difícil de conseguir, mais ela vale.<br><br>Traga o que você não usa e leve o que está procurando. Não precisa ficar aqui esperando: vendeu, as coroas vão atrás de você.`, [{ label: 'Ver os lotes', fn: () => { Leilao.abre(); } }, { label: 'Pôr uma peça à venda', fn: () => { Leilao.abre({ aba: 'vender' }); } }, { label: 'Meus lotes', fn: () => { Leilao.abre({ aba: 'meus' }); } }, { label: 'Até mais' }]); break;
    case 'templo': if (typeof Templo !== 'undefined') Templo.npc(eu); break;
    case 'cata': if (typeof Catacumba !== 'undefined') Catacumba.npc(n); break;
    case 'cataLim': if (typeof Catacumba !== 'undefined') Catacumba.perguntaLim(); break;
    case 'arena': if (typeof Arena !== 'undefined') Arena.npc(eu); break;
    case 'guerra': if (typeof Guerra !== 'undefined') Guerra.npc(eu); break;
    case 'desafio': if (typeof Desafios !== 'undefined') Desafios.talk(n); break;
    case 'warp': if (typeof Quests !== 'undefined') Quests.warp(n.city); break;
    default: dialog(nm, n.id === 'ondina' ? `Devagar, <b>${eu}</b>. Aqui cada poça de luz guarda a lembrança de alguém.<br><small>Os potes nas minhas estantes são as que eu consegui salvar.</small>` /* criado para o jogo, não está no livro */ : 'Obrigado por ter vindo até aqui.'); break;
    case 'watch': if (typeof Evo !== 'undefined' && Evo.talk(eu)) break; dialog(nm, `${eu}, você chegou longe. Aquela é a <b>Torre do Cisma</b>. São <b>noventa andares</b> tomados pela Essência: <b>Larvas Alongadas</b>, <b>Larvas Encouraçadas</b>, <b>Fragmentos</b>, <b>Sentinelas</b>... Cada andar só libera a escada quando não sobra nenhum de pé.<br><br>Do 31º andar para cima, cada dez andares os monstros ficam com <b>quatro vezes mais vida</b>, depois cinco, seis... E no topo, todo <b>sábado às 20h</b>, desce <b>o Primeiro Silêncio</b>: aquilo que existia antes da ausência. Leve muitos amigos.<br><small>A entrada fica na base da torre, ao norte daqui.</small>`); break;
    case 'guard': dialog(nm, `Saudações, <b>${eu}</b>! Os Campos Dourados começam aqui, a leste. Cuidado com os <b>Ecos Famintos</b>: eles atacam quem chega perto!<br>Seguindo a estrada você chega às <b>Areias Rubras</b> e ao <b>Oásis de Kharum</b>.`); break;
    case 'elder': dialog(nm, `Sente-se, <b>${eu}</b>. Nas ruínas ao sudeste daqui vaga a <b>Sentinela sem Rosto</b>, uma armadura vazia tomada pelo Vazio.<br>Ela não sente medo nem dor e salta sobre quem foge. Volte quando estiver acima do nível 20, ou traga amigos.`); break;
  }
}
// escolher quanto comprar
function qty(id, back) {
  const pr = ITEMS[id].price, opts = [1, 5, 10, 25, 50, 100].map(n => ({ label: `${n}× — ${(pr * n).toLocaleString('pt-BR')} cr`, fn: () => { buy(id, n); qty(id, back); return true; } }));
  const max = Math.floor(P.zeny / pr); if (max > 100) opts.push({ label: `Máximo (${max}×) — ${(pr * max).toLocaleString('pt-BR')} cr`, fn: () => { buy(id, max); qty(id, back); return true; } });
  opts.push({ label: '← Voltar', fn: () => { back(); return true; } });
  dialog(`${ITEMS[id].ic} ${ITEMS[id].name}`, `Quantos? <small>Tem ${P.inv[id] || 0} · Coroas: <b>${P.zeny.toLocaleString('pt-BR')} cr</b></small>`, opts);
}
function buy(id, n) {
  const c = Math.round(ITEMS[id].price * n * (1 - gBon('desc')));
  if (P.zeny < c) { log('Coroas insuficientes!', 'bad'); Audio8.sfx('miss'); return; }
  P.zeny -= c; P.inv[id] = (P.inv[id] || 0) + n; Audio8.sfx('coin'); log(`Comprou ${n}x <b>${ITEMS[id].name}</b>.`, 'item');
  // asas: vão sozinhas para um espaço livre da barra de atalhos (o Ludi comprou e não achava)
  if ((id === 'asa_mosca' || id === 'asa_borboleta') && typeof ensureBar === 'function') { const b = ensureBar(); if (!b.includes('i:' + id)) { const k = b.indexOf(null); if (k >= 0) { b[k] = 'i:' + id; log(`${ITEMS[id].ic} <b>${ITEMS[id].name}</b> foi para o atalho ${k + 1}.`, 'sys'); } } }
  buildHotbar();
}

// ---------------------------------------------------------------- entrada
// nada de zoom da página: toque duplo, pinça do iPhone (gesture) e Ctrl+roda
document.addEventListener('dblclick', e => e.preventDefault(), { passive: false });
for (const ev of ['gesturestart', 'gesturechange', 'gestureend']) document.addEventListener(ev, e => e.preventDefault(), { passive: false });
document.addEventListener('touchmove', e => { if (e.touches && e.touches.length > 1 && !e.target.closest('#chat-hist, .dtext, #avisos')) e.preventDefault(); }, { passive: false });
let _ultToque = 0; document.addEventListener('touchend', e => { const t = Date.now(); if (t - _ultToque < 300 && (e.target.tagName === 'CANVAS' || e.target === document.body || e.target.id === 'hud' || e.target.id === 'labels')) e.preventDefault(); _ultToque = t; }, { passive: false });
const cvEl = renderer.domElement;
let drag = null;
/* 🤏 22/12: dois dedos na tela aproximam e afastam a câmera (no celular não tinha como; no computador é a roda do mouse) */
const dedos = new Map(); let pinca = null;
const vaoDedos = () => { const [a, b] = [...dedos.values()]; return Math.max(24, Math.hypot(a.x - b.x, a.y - b.y)); };
const soltaDedo = e => { if (dedos.delete(e.pointerId) && pinca && dedos.size < 2) { pinca = null; drag = null; } };
document.addEventListener('gesturestart', e => e.preventDefault());   /* o iPhone não pode dar zoom na página inteira */
cvEl.addEventListener('contextmenu', e => e.preventDefault());
cvEl.addEventListener('pointerdown', e => {
  if (!running) return;
  Audio8.init();
  if (e.pointerType === 'touch') { dedos.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (dedos.size === 2) { pinca = { d: vaoDedos(), z: camS.dist }; drag = null; return; } if (dedos.size > 2) return; }
  drag = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t0: performance.now(), b: e.button, id: e.pointerId, mouse: e.pointerType === 'mouse', alvo: dialogOpen ? null : soMouse(e.clientX, e.clientY, e.pointerType === 'mouse' ? 0 : 8) };
});
addEventListener('pointermove', e => {
  if (dedos.has(e.pointerId)) { const q = dedos.get(e.pointerId); q.x = e.clientX; q.y = e.clientY; if (pinca && dedos.size === 2) { camS.dist = pinca.z * pinca.d / vaoDedos(); return; } }
  if (!drag || e.pointerId !== drag.id) return;
  const ts = e.pointerType === 'touch' ? 1.4 : 1;
  camS.yaw -= (e.clientX - drag.x) * 0.006 * ts; camS.pitch += (e.clientY - drag.y) * 0.005;
  drag.x = e.clientX; drag.y = e.clientY;
});
addEventListener('pointerup', e => {
  soltaDedo(e);
  if (!drag || e.pointerId !== drag.id) return;
  const d = drag; drag = null;
  // PC: clique rápido (sem arrastar) = clicar no mundo, como no Ragnarok. Arrastar continua girando a câmera.
  if (d.mouse && d.b === 0 && Math.hypot(e.clientX - d.x0, e.clientY - d.y0) < (d.alvo ? 12 : 7) && performance.now() - d.t0 < (d.alvo ? 800 : 450)) cliqueMundo(e.clientX, e.clientY, d.alvo);
  // celular: toque rápido em cima de outro jogador (no boneco ou no nome) abre o menu dele (convidar para grupo/guilda, seguir...)
  else if (!d.mouse && Math.hypot(e.clientX - d.x0, e.clientY - d.y0) < 22 && performance.now() - d.t0 < 700) { const pr = jogadorNoToque(e.clientX, e.clientY), a = d.alvo || soMouse(e.clientX, e.clientY, 8), gente = a && a.tipo !== 'mob'; if (pr && typeof Jogadores !== 'undefined' && !(gente && (a.s < .3 || jogadorNoToque.dx > 26))) { Audio8.sfx('click'); Jogadores.menu(pr); } else if (a && a.tipo === 'mob') escolherAlvo(a.o); else if (gente && !P.dead && !dialogOpen && performance.now() - d.t0 < 450) { Audio8.sfx('click'); if (a.tipo === 'npc') vaiFalar(a.o); else vaiPovo(a.o); } }   /* 31/12: no celular, tocar na pessoa também vale */
});
// outro jogador debaixo do dedo/cursor (o corpo ou o nome em cima da cabeça)
function jogadorNoToque(cx, cy) {
  if (typeof Net === 'undefined' || !Net.peers || dialogOpen) return null;
  let best = null, bd = 60;
  for (const r of Net.peers()) {
    if (!r.n || typeof r.x !== 'number') continue; const y0 = (r.s && r.s.y) || groundY(r.x, r.z);
    for (const h of [0.9, 2.3]) { const sp = toScreen(r.x, y0 + h, r.z); if (!sp.vis) continue; const dd = Math.hypot(sp.x - cx, sp.y - cy); if (dd < bd) { bd = dd; best = r.peer; jogadorNoToque.dx = Math.abs(sp.x - cx); } }
  }
  return best;
}
// 🎯 ALVO (pedido do Rone, como no Ragnarok): toque/clique no monstro seleciona; o ataque, as habilidades e a isca de
// mascote vão nele (antes iam no mais perto, e no MVP cada golpe caía em quem estivesse do lado). Tocar de novo nele = ir bater.
function alvoOk() { const m = P.alvo; return !!(m && !m.dead && mobs.includes(m) && Math.hypot(m.x - P.x, m.z - P.z) < 60); }
const alvoMarca = (() => { const g = new THREE.Mesh(new THREE.RingGeometry(0.85, 1.12, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xff3a3a, transparent: true, opacity: 0.9, depthWrite: false, toneMapped: false })); g.visible = false; g.renderOrder = 5; scene.add(g); return g; })();
function escolherAlvo(m, ir) {
  if (!m) return; const mesmo = P.alvo === m; P.alvo = m; Audio8.sfx('click');
  if (mesmo || ir) { P.caca = m; if (AUTO.on) autoStop(''); }                 // tocou de novo: vai até ele e bate
  else log(`🎯 Alvo: <b>${m.d.name}</b> <small>Nv ${m.d.lv}</small>. Toque nele de novo (ou no ⚔️) para atacar.`, 'sys');
}
function tickAlvo() {
  if (P.alvo && !alvoOk()) P.alvo = null;
  const m = P.alvo, hud = $('alvo-hud');
  alvoMarca.visible = !!m;
  if (m) { const r = (m.d.rad || (m.d.boss ? 1.8 : 0.9)) * (m.d.boss ? 1.1 : 1); alvoMarca.position.set(m.x, groundY(m.x, m.z) + 0.06, m.z); alvoMarca.scale.setScalar(r); alvoMarca.rotation.y += 0.03; alvoMarca.material.opacity = 0.65 + Math.sin(time * 6) * 0.25; }
  if (!hud) return;
  if (!m) { if (!hud.classList.contains('hidden')) hud.classList.add('hidden'); return; }
  hud.classList.remove('hidden'); const pc = Math.max(0, m.hp / m.maxHp * 100);
  const h = `<b>🎯 ${m.d.name}</b> <small>Nv ${m.d.lv}</small><i><b style="width:${pc.toFixed(1)}%"></b></i><span>${pc < 1 && m.hp > 0 ? '<1' : Math.round(pc)}%</span><button data-x>✕</button>`;
  if (hud.dataset.h !== h) { hud.innerHTML = h; hud.dataset.h = h; }
}
{ const d = document.createElement('div'); d.id = 'alvo-hud'; d.className = 'hidden'; document.body.appendChild(d); d.addEventListener('pointerdown', e => { e.stopPropagation(); if (e.target.closest('[data-x]')) { P.alvo = null; P.caca = null; Audio8.sfx('click'); } else if (P.alvo) escolherAlvo(P.alvo, true); }); }
// o que está debaixo do mouse: monstro (o mais perto do cursor na tela) ou NPC
function soMouse(cx, cy, folga = 0) {
  let best = null, bd = 46;
  // vale o corpo todo do bicho, do pé até o nome em cima da cabeça (antes era só 46 px em volta do meio: nos MVPs grandes era quase impossível acertar)
  for (const m of mobs) { if (m.dead || m.isPeer) continue; const gy = groundY(m.x, m.z), h = m.model.h || 1.5, sp0 = toScreen(m.x, gy, m.z), sp1 = toScreen(m.x, gy + h, m.z); if (!sp0.vis && !sp1.vis) continue;
    // longe, a área do bicho encolhe junto com ele (antes tinha um mínimo fixo e, perto do horizonte, quase tudo virava "mira": o clique atacava em vez de andar)
    if (Math.hypot(m.x - P.x, m.z - P.z) > 45) continue;
    const alto0 = sp0.y - sp1.y, perto = Math.min(1, Math.max(0, (alto0 - 25) / 60)), alto = Math.max(18 + 12 * perto, alto0), larg = Math.max(26 + 30 * perto, alto * 0.75), mx = (sp0.x + sp1.x) / 2, fg = 4 + 10 * perto;
    if (Math.abs(cx - mx) > larg / 2 + fg || cy < sp1.y - (10 + 24 * perto) || cy > sp0.y + fg) continue;
    const d = Math.hypot(cx - mx, cy - (sp0.y + sp1.y) / 2) / Math.max(1, alto / 60); if (d < bd + 200) { if (!best || d < bd) { bd = d; best = { tipo: 'mob', o: m, s: Math.abs(cx - mx) / (larg / 2) * .6 + .2 }; } } }
  const sm = best ? best.s : 9, G = gentePerto(cx, cy, folga); return G && G.s < sm ? G : best;   /* bicho e gente no mesmo lugar: vale quem está mais no meio do cursor */
}
/* 🖱️ 31/12 (o Rone: "Deixa o clique do mouse nos npc mais perfeito vc clica no npc e ele sai andando"): só o corpo contava. Clicar na placa com o nome, no
   ícone, no ! ou na luz do chão era clicar no chão, e o herói andava até lá. Agora tudo isso é a pessoa. E o povo que passeia também responde. */
const _cg = new THREE.Vector3();
function gentePerto(cx, cy, folga) {
  let best = null; const vale = (tipo, o, s, d) => { const v = s + d * .003; if (!best || v < best.s) best = { tipo, o, s: v }; }; let chao = null;
  for (const n of NPCS) {
    if (n.hidden) continue; const d = Math.hypot(n.x - P.x, n.z - P.z); if (d > 70) continue; const gy = n.g ? n.g.position.y : groundY(n.x, n.z), H = n.bangY || 2.3, s0 = toScreen(n.x, gy, n.z), s1 = n.spr ? toScreen(n.x + NPC_UP.x * H, gy + NPC_UP.y * H, n.z + NPC_UP.z * H) : toScreen(n.x, gy + H, n.z); if (!s0.vis && !s1.vis) continue;
    const R = n.plR; if (R && cx > R[0] - 4 && cx < R[0] + R[2] + 4 && cy > R[1] - 4 && cy < R[1] + R[3] + 6) { vale('npc', n, .02, d); continue; }
    const alto = Math.max(26, s0.y - s1.y), px = Math.max(4, (s0.y - s1.y) / H), mx = (s0.x + s1.x) / 2, lar = Math.max(17, alto * .36) + 6 + folga;
    if (n.bang && n.bang.visible) { n.bang.getWorldPosition(_cg); const q = toScreen(_cg.x, _cg.y, _cg.z), r = Math.max(14, n.bang.scale.x * px * .5) + folga; if (Math.hypot(cx - q.x, cy - q.y) < r) { vale('npc', n, .1, d); continue; } }
    if (n.placaI && n.placaI.visible && n.placaI.scale.y > .1) { const h = n.placaI.scale.y * px, w = Math.max(16, n.placaI.scale.x * px * .5); if (Math.abs(cx - s1.x) < w + folga && cy < s1.y + 4 && cy > s1.y - h - 6 - folga) { vale('npc', n, .15, d); continue; } }
    if (Math.abs(cx - mx) < lar && cy > s1.y - 8 - folga && cy < s0.y + 10 + folga) { vale('npc', n, .2 + Math.abs(cx - mx) / lar * .6, d); continue; }
    if (d < 45) { if (chao === null) chao = noChao(cx, cy) ? { x: _pt.x, z: _pt.z } : false; if (chao && Math.hypot(chao.x - n.x, chao.z - n.z) < (n.farol || (n.ring && n.ring.visible) ? 1.9 : 1.2)) vale('npc', n, .85, d); }   /* a luz do chão e o pedaço que o corpo dele já ocupa */
  }
  for (const f of [typeof Solmira !== 'undefined' && Solmira.povo, typeof Cidades !== 'undefined' && Cidades.povo]) if (f) for (const o of f()) {
    const d = Math.hypot(o.x - P.x, o.z - P.z); if (d > 40) continue; const gy = o.g.position.y, s0 = toScreen(o.x, gy, o.z), s1 = toScreen(o.x, gy + 1.8, o.z); if (!s0.vis && !s1.vis) continue;
    const alto = Math.max(24, s0.y - s1.y), mx = (s0.x + s1.x) / 2, lar = Math.max(14, alto * .32) + 4 + folga; if (Math.abs(cx - mx) < lar && cy > s1.y - 6 - folga && cy < s0.y + 8 + folga) vale('povo', o, .35 + Math.abs(cx - mx) / lar * .6, d);
  }
  return best;
}
/* o ponto do chão debaixo do cursor, em _pt */
function noChao(cx, cy) { const r = cvEl.getBoundingClientRect(); _ndc.set((cx - r.left) / r.width * 2 - 1, -((cy - r.top) / r.height) * 2 + 1); _ray.setFromCamera(_ndc, camera); return pontoNoChao(_ray.ray, _pt); }
/* vai até a pessoa, para de frente e a conversa abre sozinha; se já está perto, abre na hora */
function vaiFalar(n) {
  P.caca = null; P.falarPovo = null; if (typeof AutoCaca !== 'undefined' && AutoCaca.on) AutoCaca.parar(''); if (AUTO.on) autoStop(''); const rn = n.raio || 3, dn = Math.hypot(n.x - P.x, n.z - P.z); ring(n.x, n.z, 1.1, 0xffcf40, 0.5);
  if (dn < rn + .2) { P.falarCom = P.qGo = null; talk(n); return; }
  const kn = n.raio ? (n.raio - .5) / dn : 0; P.qGo = { x: n.x + (P.x - n.x) * kn, z: n.z + (P.z - n.z) * kn, name: n.name, npcN: n.name, clique: inTower(n.z) || undefined }; P.falarCom = n; if (dn > 12) log(`💬 Indo falar com <b>${n.name}</b>.`, 'sys'); autoStart(true);
}
/* quem passeia pela cidade: para, olha para o herói e responde num balão (falas criadas para o jogo, não estão no livro) */
const OLA = ['Olá! Que bom ver você por aqui.', 'Oi! Veio da estrada? Descanse um pouco.', 'O Guia de Viagem fica onde tem a luz verde no chão.', 'Quer ir longe? Fale com o Guia de Viagem.', 'Leve poção de sobra se for subir a Torre!', 'Cuidado lá fora, hein!', 'Já viu o Quadro de Caça? Sempre tem serviço.', 'Machucou? A cura fica na placa do coração.', 'Se achar o caminho de casa, me conta!', 'Que os caminhos levem você de volta.'];
function vaiPovo(o) {
  P.caca = null; P.falarCom = null; if (typeof AutoCaca !== 'undefined' && AutoCaca.on) AutoCaca.parar(''); if (AUTO.on) autoStop(''); const d = Math.hypot(o.x - P.x, o.z - P.z); if (o.para !== undefined) o.para = Math.max(o.para, d / Math.max(2, stats.speed()) + 7); o.face = Math.atan2(P.x - o.x, P.z - o.z); ring(o.x, o.z, .9, 0xffcf40, 0.4);
  if (d < 4.4) { P.qGo = null; falaPovo(o); return; } P.falarPovo = o; P.qGo = { x: o.x, z: o.z, name: 'quem você chamou', clique: true }; autoStart(true);
}
function falaPovo(o) { P.falarPovo = null; P.face = Math.atan2(o.x - P.x, o.z - P.z); if (o.para !== undefined) o.para = Math.max(o.para, 6); const F = o.fala || OLA; o.dito = ((o.dito === undefined ? Math.random() * F.length | 0 : o.dito) + 1) % F.length; o.diz(F[o.dito]); }
const _ray = new THREE.Raycaster(), _ndc = new THREE.Vector2(), _plano = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), _pt = new THREE.Vector3();
function cliqueMundo(cx, cy, antes) {   /* antes: o que estava debaixo do cursor quando o botão desceu (andando, a pessoa sai do lugar na tela antes de o botão subir) */
  if (P.dead || dialogOpen) return; const alvo = antes || soMouse(cx, cy), gente = alvo && alvo.tipo !== 'mob';
  { const pr = jogadorNoToque(cx, cy); if (pr && typeof Jogadores !== 'undefined' && !(gente && (alvo.s < .3 || jogadorNoToque.dx > 26))) { Jogadores.menu(pr); return; } }   // clicou em outro jogador: menu dele (com um morador ali junto, vale quem está debaixo do cursor)
  if (alvo && alvo.tipo === 'mob') { if (AUTO.on) autoStop(''); P.alvo = alvo.o; P.caca = alvo.o; P.face = Math.atan2(alvo.o.x - P.x, alvo.o.z - P.z); return; }        // clicou no monstro: vai até ele e ataca até cair
  if (gente) { if (alvo.tipo === 'npc') vaiFalar(alvo.o); else vaiPovo(alvo.o); return; }
  // clicou no chão: anda até lá
  if (!noChao(cx, cy)) return;
  P.caca = P.falarCom = P.falarPovo = null; P.qGo = { x: _pt.x, z: _pt.z, name: 'o ponto marcado', clique: true }; ring(_pt.x, _pt.z, 0.8, 0xffcf40, 0.4);
  if (typeof autoStart === 'function') autoStart();
}
// o ponto do chão debaixo do mouse, seguindo o relevo (antes era um chão plano na altura do personagem: em morro ou
// perto do horizonte não achava nada, e acima de 80 m o clique era ignorado). Muito longe ou no céu: vai naquela direção, até 70 m.
function pontoNoChao(ray, out) {
  const o = ray.origin, d = ray.direction, piso = (x, z) => (inTower(z) ? P.y : groundY(x, z));
  let t0 = 0;
  for (let t = 0.5; t <= 160; t += t < 20 ? 0.5 : 1.5) {
    const x = o.x + d.x * t, y = o.y + d.y * t, z = o.z + d.z * t;
    if (y <= piso(x, z)) { for (let k = 0; k < 8; k++) { const tm = (t0 + t) / 2, ym = o.y + d.y * tm; if (ym <= piso(o.x + d.x * tm, o.z + d.z * tm)) t = tm; else t0 = tm; }
      out.set(o.x + d.x * t, 0, o.z + d.z * t); break; }
    t0 = t;
    if (t + 1.5 > 160) { const h = Math.hypot(d.x, d.z); if (h < 0.05) return false; out.set(P.x + d.x / h * 70, 0, P.z + d.z / h * 70); }
  }
  const dd = Math.hypot(out.x - P.x, out.z - P.z);
  if (dd > 70) { out.x = P.x + (out.x - P.x) / dd * 70; out.z = P.z + (out.z - P.z) / dd * 70; }
  return true;
}
// cursor muda em cima de monstro (mira) e de NPC (mão)
let mouseEm = null; cvEl.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') mouseEm = [e.clientX, e.clientY]; }); cvEl.addEventListener('pointerleave', () => { mouseEm = null; });
/* o cursor e o anel dourado no pé mostram, antes do clique, quem vai ser chamado; confere sozinho porque a pessoa e a câmera andam com o mouse parado */
const miraNpc = (() => { const g = new THREE.Mesh(new THREE.RingGeometry(0.8, 1, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffd45a, transparent: true, opacity: 0.95, depthWrite: false, toneMapped: false, fog: false })); g.visible = false; g.renderOrder = 7; scene.add(g); return g; })();
setInterval(() => { if (!running || !mouseEm || drag || dialogOpen) { if (miraNpc.visible) miraNpc.visible = false; return; } const a = soMouse(mouseEm[0], mouseEm[1]), g = a && a.tipo !== 'mob'; cvEl.style.cursor = !a ? 'default' : g ? 'pointer' : 'crosshair'; miraNpc.visible = !!g; if (g) miraNpc.position.set(a.o.x, (a.o.g ? a.o.g.position.y : groundY(a.o.x, a.o.z)) + .1, a.o.z); }, 90);
addEventListener('pointercancel', e => { soltaDedo(e); if (drag && e.pointerId === drag.id) drag = null; });
cvEl.addEventListener('wheel', e => { camS.dist += e.deltaY * 0.01; e.preventDefault(); }, { passive: false });
addEventListener('keydown', e => {
  if (!running || e.target.tagName === 'INPUT') return;
  const k = e.key.toLowerCase();
  if (k === ' ' || k.startsWith('arrow')) e.preventDefault();
  if (k === 'escape') { if (typeof fecharJanelas === 'function') fecharJanelas(null); else closeDialog(); $('statwin').classList.add('hidden'); $('skillwin').classList.add('hidden'); P.caca = null; if (AUTO.on) autoStop(''); return; }
  if (dialogOpen) return;
  keys[k] = true;
  if (e.repeat) return;
  { const bi = BAR_KEYS.indexOf(k.toUpperCase()); if (bi >= 0) barUse(ensureBar()[bi]); }
  if (k === '0' || e.code === 'Numpad0' || k === 'j') attack();   // 0 ataca (ideia do Balhuk: fica perto da mão dos atalhos); o J continua valendo
  if (k === ' ') doJump();
  if (k === 'shift') doDash();
  if (k === 'f' && nearNpc) talk(nearNpc); else if (k === 'f' && nearUse) nearUse.fn();
  if (k === 'c') toggleStats();
  if (k === 'enter') { e.preventDefault(); openChat(); return; }
  if (k === 'k') toggleSkills();
  if (k === 'b' && typeof Gestos !== 'undefined') Gestos.abre();
  if (k === 'x') { P.sit = !P.sit; log(P.sit ? 'Você se sentou para descansar.' : 'Você se levantou.', 'sys'); }
  if (k === 'm') { fecharJanelas('bigmap'); BigMap.show(); }
  if (k === 'u') toggleMusic();
  if (k === 'q' && typeof Quests !== 'undefined') { fecharJanelas('dialog'); Quests.journal(); }
  if (k === 'g' && typeof Grupo !== 'undefined') { fecharJanelas('dialog'); Grupo.painel(); }
  if (k === 'o' && typeof Desafios !== 'undefined') { if (typeof Amigos !== 'undefined' && Amigos.aberto()) Amigos.fecha(); else { fecharJanelas('dialog'); Desafios.amigos(); } }
  if (k === 'i') { fecharJanelas('invwin'); if (typeof Vida !== 'undefined') Vida.bag(); }
  if (k === 'l') { fecharJanelas('bestwin'); if (typeof Vida !== 'undefined') Vida.bestiary(); }
  if (k === 'p' && typeof Mascotes !== 'undefined') { if (Mascotes.aberto()) Mascotes.fecha(); else Mascotes.abre(); }
  if (k === 'tab') { e.preventDefault(); const m = nearestMob(18, false); if (m) { P.caca = m; P.alvo = m; if (AUTO.on) autoStop(''); log(`🎯 Alvo: <b>${m.d.name}</b>`, 'sys'); } }
  if (k === 'h') showHelp();
});
addEventListener('keyup', e => { keys[e.key.toLowerCase()] = false; });
addEventListener('blur', () => { for (const k in keys) keys[k] = false; });
function doJump() { if (typeof Nado !== 'undefined' && Nado.ativo) return; if (P.onGround && !P.dead && !dialogOpen) { P.vy = 7.5; P.sit = false; } }
function doDash() { if (typeof Nado !== 'undefined' && Nado.ativo) return; if (typeof Degraus !== 'undefined' && Degraus.esquiva()) return; if (P.dashCd <= 0 && !P.dead && !dialogOpen) { P.dashT = 0.2; P.dashCd = 0.9; P.sit = false; Som.toca('corre', { vol: 0.9 }); } }

// ---------------------------------------------------------------- controles por toque
const joy = { x: 0, y: 0, id: null };
{
  const base = $('joy'), knob = $('knob');
  const setJoy = e => {
    const r = rectReal(base), cx = r.left + r.width / 2, cy = r.top + r.height / 2, max = r.width / 2;
    let dx = e.clientX - cx, dy = e.clientY - cy; const l = Math.hypot(dx, dy);
    if (l > max) { dx *= max / l; dy *= max / l; }
    knob.style.transform = `translate(${dx}px,${dy}px)`;
    const k = Math.hypot(dx, dy) / max;
    joy.x = k > 0.2 ? dx / max : 0; joy.y = k > 0.2 ? dy / max : 0;
  };
  base.addEventListener('pointerdown', e => { Audio8.init(); joy.id = e.pointerId; base.setPointerCapture(e.pointerId); setJoy(e); e.preventDefault(); });
  base.addEventListener('pointermove', e => { if (e.pointerId === joy.id) setJoy(e); });
  const end = e => { if (e.pointerId !== joy.id) return; joy.id = null; joy.x = joy.y = 0; knob.style.transform = ''; };
  base.addEventListener('pointerup', end); base.addEventListener('pointercancel', end);
  const btn = (id, fn) => $(id).addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); Audio8.init(); fn(); });
  btn('t-atk', attack); btn('t-jump', doJump); btn('t-dash', doDash);
  btn('t-talk', () => { if (nearNpc) talk(nearNpc); else if (nearUse) nearUse.fn(); });
  $('touch').classList.remove('hidden');                              // botões de ataque, pulo e esquiva também no computador (dá para clicar)
}
function toggleMusic() { const on = Audio8.toggleMusic(); $('btn-music').textContent = on ? '🎵' : '🔇'; }
const HELP_OPTS = () => [{ label: 'Fechar' }, { label: typeof Desempenho !== 'undefined' && Desempenho.ligado ? '📈 Medidor de desempenho: LIGADO (toque para desligar)' : '📈 Medidor de desempenho: desligado (mostra onde o jogo trava)', fn: () => { if (typeof Desempenho !== 'undefined') Desempenho.alternar(); } }, { label: MODO_LEVE ? '🐢 Modo leve: LIGADO (toque para voltar ao normal)' : '🐢 Modo leve: desligado (ligue se travar ao espelhar na TV)', fn: () => { try { localStorage.setItem('modoLeve', MODO_LEVE ? '0' : '1'); } catch (e) { } save(); (window.recarregar || (() => location.reload()))(); } }, { label: (() => { let o = true; try { o = localStorage.getItem('monstros3d') !== '0'; } catch (e) { } return o ? '👾 Monstros: 3D (trocar para desenho)' : '👾 Monstros: desenho (trocar para 3D)'; })(), fn: () => { try { localStorage.setItem('monstros3d', localStorage.getItem('monstros3d') === '0' ? '1' : '0'); } catch (e) { } save(); (window.recarregar || (() => location.reload()))(); } }, { label: '🔄 Trocar de personagem', fn: () => { if (typeof Contas !== 'undefined') Contas.trocar(); } }, { label: '📢 Avisos, novidades e uso de internet', fn: () => { if (typeof Avisos !== 'undefined') Avisos.mostrar(true); } }, { label: '📜 Minha Jornada (tudo que você já fez)', fn: () => { if (typeof Jornada !== 'undefined') Jornada.abrir(); return true; } }, { label: '🐾 Mascotes (bolsa e álbum)', fn: () => { if (typeof Mascotes !== 'undefined') Mascotes.abre(); return true; } }, { label: '📅 Presença do mês (prêmio de login)', fn: () => { if (typeof Presenca !== 'undefined') Presenca.abrir(); return true; } }, { label: '🎮 Mais jogos do Kravenox (e mandar o link para um amigo)', fn: () => { if (typeof MaisJogos !== 'undefined') MaisJogos.mostrar(); } }, { label: '🚪 Sair da conta', fn: () => { save(); Nuvem.sair(); } }];
function showHelp() {
  const extra = `🎮 <b>Controle (Xbox, PlayStation…):</b> analógico esquerdo anda, direito gira a câmera · <b>A</b> fala com NPC/quadro/baú perto, senão ataca (segure) · <b>B</b> esquiva · <b>X</b> pula · <b>Y</b> anda sozinho até a missão (de novo para parar) · <b>LB RB LT RT</b> e <b>setas</b> = atalhos 1 a 8 · <b>⧉</b> mapa · <b>L3</b> senta · <b>R3</b> mira.<br>🎯 <b>☰ = modo cursor:</b> um quadrado amarelo anda pelos botões da tela (analógico ou setas), <b>A</b> aperta, <b>B</b> volta. Ele liga sozinho nas telas, janelas e conversas, e dá para usar tudo: botões de cima, painel de missões, quadros, lojas e a tela de entrar.<br>${!TOUCH ? `⌨️ <b>No PC:</b> <b>WASD</b> anda · <b>clique no chão</b> anda até lá · <b>clique no monstro</b> vai até ele e ataca até cair · <b>clique no NPC</b> conversa · <b>arraste</b> para girar a câmera · <b>roda do mouse</b> aproxima/afasta · <b>0</b> (ou J) ataca · <b>1 a 8</b> atalhos · <b>Espaço</b> pula · <b>Shift</b> esquiva · <b>F</b> fala/usa · <b>Tab</b> mira o monstro mais perto · <b>I</b> ou <b>B</b> mochila · <b>C</b> atributos · <b>K</b> habilidades · <b>Q</b> diário · <b>M</b> mapa · <b>L</b> bestiário · <b>G</b> grupo · <b>O</b> amigos · <b>P</b> mascotes · <b>Enter</b> chat · <b>X</b> senta · <b>U</b> música · <b>H</b> ajuda · <b>Esc</b> fecha tudo<br>` : ''}📜 <b>Missões:</b> 🟡 principal (a história), 🔵 secundárias (moradores), 🟢 caça (Quadros de Caça nas cidades, repetíveis: 2 por dia em cada quadro) e 🟣 ocultas (escondidas pelo mapa). <b>!</b> na cabeça do NPC = missão nova; <b>?</b> = entregar. As ativas aparecem no canto direito.<br>
  📜 <b>Missões:</b> toque numa missão do quadro (direita) e o personagem anda sozinho até ela. Mexa o joystick para parar.<br>
  🐉 <b>Evoluções:</b> dez formas, do nível 20 ao 300, cada uma com missão do <b>Vigia Morvan</b> (Cidadela do Cisma) e um poder novo. Toque no ícone do herói com asas, no menu de cima, e em <b>Como funciona</b>.<br>
  🎒 <b>Mochila:</b> abas por tipo; toque num item para ver de perto. Equipamentos em 8 espaços, troca e banca.<br>
  🃏 <b>Cartas:</b> caem raramente dos monstros; encaixe no tipo de peça indicado na carta.<br>
  ⚒️ <b>Ferreiro Doran</b> (praça de Solmira): refino até +15 (do +11 em diante a peça pode quebrar), forja e a ⛏️ Mina da Forja, onde caem os materiais do refino.<br>
  ⭐ <b>Monstros Alfa:</b> cada bicho dos mapas abertos tem um maior, só para você, que mora sempre no mesmo lugar e volta 10 minutos depois de cair. Dá para vencer sozinho e solta equipamento e carta com mais chance. O aviso ao lado do minimapa mostra o mais perto: toque e o herói vai até ele.<br>
  👹 <b>Chefes de campo:</b> de meia em meia hora um chefe aparece para todos os jogadores (ponto vermelho grande). Ele fica do seu nível, e com mais gente cai mais depressa. Agora: ${typeof Chefes !== 'undefined' ? Chefes.status() : '—'}.<br>
  🧭 <b>Viagem rápida:</b> nos Quadros de Caça, para cidades já visitadas (50 cr).<br>
  🌾 <b>Sítio:</b> a oeste da vila: plante, regue, crie animais e faça a encomenda do dia da Fazendeira.`;
  if (TOUCH) return dialog('📜 Como jogar', `
  🕹️ <b>Joystick</b> (esquerda) para andar · <b>arraste a tela</b> para girar a câmera<br>
  ⚔️ ataque · ⤴ pular · 💨 esquivar · 💬 falar / usar<br>
  Toque nos ícones de baixo para as habilidades e poções.<br><br>${extra}`, HELP_OPTS());
  dialog('📜 Como jogar', `
  <b>WASD</b> andar · <b>Arrastar o mouse</b> gira a câmera · <b>Roda</b> zoom<br>
  <b>Clique</b> ou <b>0</b> (ou J) — ataque básico · <b>Espaço</b> pular · <b>Shift</b> esquiva<br>
  <b>1–4</b> habilidades · <b>Q</b> Poção Vermelha · <b>E</b> Poção Azul · <b>B</b> mochila<br>
  <b>F</b> falar / usar · <b>C</b> atributos · <b>K</b> habilidades · <b>X</b> sentar · <b>M</b> música<br><br>${extra}<br><br>
  Caminho: Solmira → Campos Dourados → Areias Rubras → Cidadela do Cisma. O jogo salva sozinho.`, HELP_OPTS());
}
// ---------------- uma janela de cada vez: abrir uma fecha as outras (antes ficavam empilhadas: mochila + diário + guilda + loja...)
const JANELAS = ['formaswin', 'nivwin', 'statwin', 'skillwin', 'invwin', 'bestwin', 'coswin', 'guildwin', 'bauwin', 'chatbox', 'dialog', 'bigmap', 'avisos', 'kvx', 'grupowin', 'autowin', 'gaveta'];
function fecharJanelas(exceto) {
  for (const id of JANELAS) {
    if (id === exceto) continue; const el = $(id); if (!el) continue;
    if (id === 'dialog') { if (dialogOpen) closeDialog(); continue; }
    if (id === 'bigmap') { if (typeof BigMap !== 'undefined' && BigMap.open) BigMap.hide(); continue; }
    if (id === 'kvx') { if (P.ui) P.ui.kvx = false; continue; }
    if (id === 'chatbox') { if (!el.classList.contains('hidden')) { el.classList.add('hidden'); $('chat-in').blur(); } continue; }
    el.classList.add('hidden');
  }
}
// 🪟 regra geral (pedido do Rone: "fui clicando um monte de janela e nenhuma foi fechando"): quando qualquer janela
// abre, as outras fecham sozinhas, menos a janela onde você acabou de tocar (assim a confirmação de "resetar" continua
// por cima das habilidades, e a mochila aberta pelo baú continua ao lado dele)
let _toqueJanela = null;
document.addEventListener('pointerdown', e => { _toqueJanela = e.target.closest ? e.target.closest(JANELAS.map(i => '#' + i).join(',')) : null; }, true);
new MutationObserver(ms => {
  for (const m of ms) {
    const el = m.target; if (!JANELAS.includes(el.id) || el.classList.contains('hidden') || !(m.oldValue || '').split(' ').includes('hidden')) continue;
    for (const id of JANELAS) {
      if (id === el.id || id === 'chatbox' || id === 'kvx' || id === 'bigmap') continue;
      const o = $(id); if (!o || o.classList.contains('hidden') || o === _toqueJanela || (_toqueJanela && o.contains(_toqueJanela))) continue;
      if (id === 'dialog') closeDialog(); else o.classList.add('hidden');
    }
  }
  if (dialogOpen || document.body.classList.contains('dlg-cima')) dialogoNaFrente();   /* a janela de trás fechou ou abriu: confere quem fica na frente */
}).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['class'], attributeOldValue: true });
// qual janela cada botão abre (as outras fecham antes)
const JANELA_DO_BOTAO = { 'btn-evo': 'formaswin', 'btn-tarefas': 'dialog', 'btn-masmorras': 'dialog', 'btn-recordes': 'dialog', 'btn-stat': 'statwin', 'btn-skill': 'skillwin', 'btn-bag': 'invwin', 'btn-best': 'bestwin', 'btn-shop': 'coswin', 'btn-guild': 'guildwin', 'btn-chat': 'chatbox', 'btn-help': 'dialog', 'btn-grupo': 'grupowin' };
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('#menu button'); if (!b || !(b.id in JANELA_DO_BOTAO)) return;
  fecharJanelas(JANELA_DO_BOTAO[b.id]);
}, true);
document.addEventListener('pointerdown', e => {
  const b = e.target.closest && e.target.closest('#rail [data-p]'); if (!b) return;
  const k = b.dataset.p;
  fecharJanelas(k === 'kvx' ? 'kvx' : k === 'evo' ? 'formaswin' : 'dialog');
}, true);
// ---------------- chat: 🌍 mundo todo, 👥 grupo e 🛡️ guilda, com histórico só das conversas
const CHAT_HIST = []; let chatCanal = 'mundo', chatNovas = 0;
const semTokens = t => String(t || '').replace(/\[\[i:([a-z0-9_]{1,40})\]\]/g, (m, id) => ITEMS[id] ? `[${ITEMS[id].name}]` : '');   // balão em cima da cabeça
// item no chat: [[i:id]] vira o nome do item, colorido, que abre a ficha
function itemLinks(html, dono) {
  return html.replace(/\[\[i:([a-z0-9_]{1,40})\]\]/g, (m, id) => { const I = ITEMS[id]; if (!I) return ''; const c = typeof Vida !== 'undefined' && I.kind === 'equip' ? Vida.RARITY[I.rar || 0].c : I.kind === 'carta' ? '#ffb640' : '#ffe9a8';
    return `<a class="itemlink" data-item="${id}" data-dono="${dono || ''}" style="color:${c}">[${I.ic} ${I.name}]</a>`; });
}
function chatMsg(html, cls, eu = false) {
  const dono = (html.match(/<b>(?:\[[^\]]*\] )?([^<:]{1,24})<\/b>:/) || [])[1] || '';
  html = itemLinks(html, dono);
  log(html, cls);
  const hora = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  CHAT_HIST.push(`<div class="${cls}"><small>${hora}</small> ${html}</div>`); while (CHAT_HIST.length > 60) CHAT_HIST.shift();
  const h = $('chat-hist'); if (h) { h.innerHTML = CHAT_HIST.join(''); h.scrollTop = h.scrollHeight; }
  if ($('chatbox').classList.contains('hidden') && !eu) { chatNovas++; $('btn-chat').classList.add('badge'); $('btn-chat').dataset.n = chatNovas; }
}
function canalTxt() { return chatCanal === 'grupo' ? '👥 Grupo' : chatCanal === 'guilda' ? '🛡️ Guilda' : '🌍 Mundo'; }
function trocarCanal() {
  const ok = ['mundo', ...(P.grupo ? ['grupo'] : []), ...(typeof Guilda !== 'undefined' && Guilda.minha() ? ['guilda'] : [])];
  chatCanal = ok[(ok.indexOf(chatCanal) + 1) % ok.length] || 'mundo';
  $('chat-canal').textContent = canalTxt(); $('chat-in').placeholder = chatCanal === 'grupo' ? 'Mensagem só para o seu grupo…' : chatCanal === 'guilda' ? 'Mensagem só para a sua guilda…' : 'Mensagem para o mundo todo…';
  if (ok.length === 1) log('💬 Entre num grupo (👥) ou numa guilda (🛡️) para falar só com eles.', 'sys');
}
function openChat() {
  if ((chatCanal === 'grupo' && !P.grupo) || (chatCanal === 'guilda' && !(typeof Guilda !== 'undefined' && Guilda.minha()))) chatCanal = 'mundo';
  $('chat-canal').textContent = canalTxt();
  chatNovas = 0; $('btn-chat').classList.remove('badge');
  $('chatbox').classList.remove('hidden'); const h = $('chat-hist'); h.innerHTML = CHAT_HIST.join(''); h.scrollTop = h.scrollHeight;
  $('chat-in').focus(); for (const k in keys) keys[k] = false;
}
function sendChat() { const i = $('chat-in'); if (i.value.trim()) Net.say(i.value, chatCanal); i.value = ''; i.focus(); }
function fecharChat() { $('chatbox').classList.add('hidden'); $('chat-in').blur(); setTimeout(fitScreen, 400); }
$('chat-canal').onclick = trocarCanal; $('chat-x').onclick = fecharChat;
$('chat-item').onclick = () => { if (typeof Vida === 'undefined') return; Vida.escolherParaChat(id => { const i = $('chat-in'); if ((i.value.match(/\[\[i:/g) || []).length >= 2) { log('Até 2 itens por mensagem.', 'bad'); return; } i.value = (i.value.trim() + ' [[i:' + id + ']]').trim().slice(0, 80); setTimeout(() => i.focus(), 50); }); };
$('chat-hist').addEventListener('click', e => { const a = e.target.closest('.itemlink'); if (a && typeof Vida !== 'undefined') Vida.ficha(a.dataset.item, a.dataset.dono); });
$('btn-chat').onclick = openChat;
$('chat-send').onclick = sendChat;
$('chat-in').addEventListener('blur', () => setTimeout(fitScreen, 400));
// 💬 teclado aberto no celular (principalmente deitado): o teclado come quase a tela toda e o chat ficava cortado,
// sem dar para ver o que se escreve. Aí o chat ocupa só o pedaço que sobra, com a caixa de texto embaixo, logo acima do teclado.
function ajustarChat() {
  const cb = $('chatbox'), vv = window.visualViewport;
  const aberto = !cb.classList.contains('hidden') && document.activeElement === $('chat-in') && vv && vv.height < innerHeight * 0.8;
  cb.classList.toggle('teclado', !!aberto);
  if (aberto) { cb.style.top = (vv.offsetTop + 4) + 'px'; cb.style.height = Math.max(90, Math.min(vv.height - 8, 320)) + 'px'; const h = $('chat-hist'); h.scrollTop = h.scrollHeight; }
  else { cb.style.top = ''; cb.style.height = ''; }
}
if (window.visualViewport) { visualViewport.addEventListener('resize', ajustarChat); visualViewport.addEventListener('scroll', ajustarChat); }
$('chat-in').addEventListener('focus', () => { ajustarChat(); setTimeout(ajustarChat, 350); setTimeout(ajustarChat, 800); });
$('chat-in').addEventListener('blur', () => setTimeout(ajustarChat, 50));
$('chat-in').addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') sendChat(); if (e.key === 'Escape') fecharChat(); });
$('btn-stat').onclick = toggleStats; $('btn-skill').onclick = toggleSkills; $('btn-music').onclick = () => Som.painel(); $('btn-help').onclick = showHelp;
$('btn-sit').onclick = () => { P.sit = !P.sit; };
$('btn-gestos').onclick = () => { if (typeof Gestos !== 'undefined') Gestos.abre(); };

// ---------------------------------------------------------------- salvar
let SAVE_KEY = 'reino-slot-0';   // uma chave por vaga de personagem (contas.js)
function save() {
  if (!running || (typeof Nuvem !== 'undefined' && Nuvem.parado)) return;   /* 27/12: a conta entrou em outro lugar: esta aba não grava mais por cima */
  const keep = ['tmF', 'tmL', 'tmQ', 'degrau', 'prova', 'formaMin', 'fundador', 'encanto', 'loja', 'offline', 'ptsExtra', 'ptsRen', 'ciclo', 'renasceu', 'cataTroca', 'cataFundo', 'cataZerou', 'dgSemana', 'ecoOuro', 'forjaSemAnim', 'tarefas', 'festa', 'bars', 'barIdx', 'usouSkill', 'dicaSkill', 'dicaSkill2', 'grupoLider', 'dueloBars', 'tempo', 'resetUsos', 'mortes', 'bestCard', 'presenca', 'pets', 'petAtivo', 'grupo', 'botsGrupo', 'grRec', 'dsfFoco', 'kvxDmg', 'vermeDmg', 'vermeCiclo', 'vermeKills', 'abismoCp', 'abismoBest', 'casaSeen', 'cidadeSeen', 'florestaSeen', 'praiaSeen', 'valdoraSeen', 'valeSeen', 'nosfe', 'pesca', 'statV', 'dsf', 'bar', 'towerCp', 'towerBest', 'qs', 'qFocus', 'evoMini', 'ui', 'hot', 'qGo', 'grave', 'graves', 'casa', 'cos', 'flag', 'pvpOn', 'pkCount', 'alfaKills', 'alfas', 'fbL', 'fbDone', 'fieldKills', 'cards', 'refine', 'warps', 'secrets', 'tier', 'evo', 'bestiary', 'equip', 'qSeen', 'farmSeen', 'skillLv', 'skillPts', 'kvxWeek', 'kvxKills', 'title', 'name', 'race', 'cls', 'gender', 'hair', 'skin', 'dex', 'luk', 'lv', 'xp', 'zeny', 'statPts', 'str', 'agi', 'vit', 'int', 'hp', 'sp', 'inv', 'x', 'z', 'face', 'home', 'quest', 'qcount', 'best',
    /* 25/12: estas nunca tinham entrado na lista e se perdiam a cada entrada (as ★ do Despertar, desde 22/11; os trajes, os pontos da Oficina, o Livro das Regiões...) */
    'ave', 'desp', 'despDev', 'oficina', 'kills', 'trajes', 'colReg', 'jogos', 'festas', 'tutorial', 'devorou', 'facDmg', 'gEv', 'gwFeito', 'fendaRun', 'fendaBau', 'autoCfg', 'manual', 'leilao', 'chap', 'livro', 'cam', 'camV', 'camAv', 'camAnt', 'larAte', 'bonecoLv', 'voltaLim', 'memSeen', 'montouVez', 'leechAviso3', 'apoioAviso', 'rel', 'relEq', 'relNova', 'asc', 'carm', 'invas', 'orlo', 'boas', 'terras', 'paginas', 'amizade'];
  const src = P._duelo ? { ...P, ...P._duelo } : P;   // ⚖️ no Duelo da Guilda salva o personagem de verdade, não o igualado
  const o = Object.fromEntries(keep.map(k => [k, src[k]])); if (typeof Nuvem !== 'undefined' && Nuvem.base) o._b = Nuvem.base(+SAVE_KEY.slice(-1));   /* de qual salvamento do servidor este continua (nuvem.js) */
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(o)); } catch (e) { }
}
function loadSave() { try { return JSON.parse(localStorage.getItem(SAVE_KEY)); } catch (e) { return null; } }
setInterval(save, 8000); addEventListener('beforeunload', save);

function start(fromSave) {
  if (typeof Palco !== 'undefined') Palco.fecha();
  Audio8.init(); registrarEnfeites();
  for (const n of NPCS) if (n.g) n.g.position.y = groundY(n.x, n.z) + (n.alto || 0);          // os mapas de fora (Floresta, Praia) carregam depois dos NPCs
  $('title').classList.add('hidden'); $('hud').classList.remove('hidden'); camera.clearViewOffset();
  if (fromSave) {
    const s = loadSave();
    Object.assign(P, { race: 'humano', cls: 'dancarina', gender: 'f', hair: 0, skin: 0, dex: 3, luk: 3 }, s, { inv: { red: 0, blue: 0, ...s.inv } }); if (typeof Pecas !== 'undefined') Pecas.arruma();   /* 31/12: refino por peça (pecas.js) */
    if (!CLASSES[P.cls] || !CLASSES[P.cls].hero) { P.cls = OLD_TO_HERO[P.cls] || 'kravenox'; P.race = 'humano'; }
    P.gender = CLASSES[P.cls].gender;   /* o "Bem-vindo" ou "Bem-vinda" segue sempre o herói */
    if (inTower(P.z)) { if (zoneOf(P.x, P.z) === 'casa') { P.x = FARM.x - 11; P.z = FARM.z - 1; } else if (MASMORRAS[zoneOf(P.x, P.z)]) { const s = MASMORRAS[zoneOf(P.x, P.z)].saida; P.x = s.x; P.z = s.z; } else { P.x = CIT.x; P.z = CIT.z + 8; } }
    if (blocked(P.x, P.z)) { P.x = VIL.x; P.z = VIL.z + 10; }
    // 11/12: o máximo subiu de 200 para 300. No 200 o XP continuava somando sem subir; o que passou de um nível fica
    // com a barra quase cheia (sobe no próximo monstro), para ninguém pular dezenas de níveis de uma vez
    if (P.lv < LV_MAX && P.xp >= xpNeed(P.lv)) P.xp = xpNeed(P.lv) - 1;
  } else {
    Object.assign(P, CREATE, { name: $('name-in').value.trim().replace(/\s+/g, ' ').slice(0, 16) });
    const r = CLASSES[P.cls].hero ? {} : RACES[P.race].bonus, c = CLASSES[P.cls].bonus;
    for (const k of STAT_KEYS) P[k] = Math.max(1, 3 + (r[k] || 0) + (c[k] || 0));
    P.statPts = 3; P.statV = 2; P.despDev = 1;
  }
  // atributos no sistema novo (15/11): devolve todos os pontos uma vez, para redistribuir com o custo novo
  if (fromSave && P.statV !== 2) {
    const r = CLASSES[P.cls].hero ? {} : (RACES[P.race] || { bonus: {} }).bonus, c = CLASSES[P.cls].bonus || {};
    for (const k of STAT_KEYS) P[k] = Math.max(1, 3 + (r[k] || 0) + (c[k] || 0));
    P.statPts = ptsTotais(P.lv, P.tier) + (P.ptsExtra || 0) + (P.ptsRen || 0); P.statV = 2;
    setTimeout(() => { P.hp = Math.min(P.hp, stats.maxHp()); P.sp = Math.min(P.sp, stats.maxSp());
      dialog('📊 Atributos novos', `O jogo agora vai até o <b>nível 200</b>. Para isso, os atributos mudaram: menos pontos por nível, e <b>cada ponto custa mais</b> quanto mais alto o atributo (do 1 ao 10 custa 1, do 11 ao 20 custa 2…).<br>Seus pontos foram <b>devolvidos</b>: você tem <b>${P.statPts}</b> para distribuir de novo.`,
        [{ label: '📊 Distribuir agora', fn: () => { toggleStats(); } }, { label: 'Depois' }]); }, 3500);
  }
  refreshSkills(); rebuildAvatar();
  if (!fromSave) { P.skillLv = { [SKILLS[0].id]: 1 }; P.skillPts = 0; }
  else if (!P.skillLv || !Object.keys(P.skillLv).length || !SKILLS.some(s => P.skillLv[s.id])) {   // save antigo: converte
    P.skillLv = {}; SKILLS.forEach(s => { if (P.lv >= s.lv) P.skillLv[s.id] = 1; });
    P.skillPts = Math.max(0, P.lv - Object.keys(P.skillLv).length);
  }
  /* 25/12: as duas "A Escolha Final" da Erya tinham o mesmo id: dividiam nível e recarga, e a da 4ª classe não saía pela barra. Quem já tinha fica com o nível nas duas */
  if (fromSave && P.cls === 'erya' && P.renasceu && P.skillLv.escolhaFinal > 0 && P.skillLv.escolhaFinal4 === undefined) P.skillLv.escolhaFinal4 = P.skillLv.escolhaFinal;
  try { screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape').catch(() => {}); } catch (e) { }
  if (!fromSave) { P.hp = stats.maxHp(); P.sp = stats.maxSp(); }
  P.y = groundY(P.x, P.z);
  $('pname').textContent = P.name;
  SPAWNS.forEach((s, si) => { for (let i = 0; i < s.n; i++) { const m = spawnMob(s.type, s.area, s.at); m.nid = si + '-' + i; } });
  if (typeof Quests !== 'undefined') Quests.migrate();
  camS.x = P.x; camS.z = P.z; camS.y = (P.y || 0) + 1.3;   /* a câmera já começa no herói (antes vinha viajando do meio do mapa) */
  applyQuality(); running = true; if (typeof VFX !== 'undefined') setTimeout(() => { VFX.warm(); if (typeof Golpes !== 'undefined') Golpes.aquece(); }, 300); if (typeof Ranking !== 'undefined' && !Ranking.iniciado) { Ranking.iniciado = true; Ranking.init(); } if (typeof Tarefas !== 'undefined') Tarefas.init(); if (typeof Cos !== 'undefined') Cos.init(); if (typeof Grupo !== 'undefined') Grupo.init(); if (typeof PvP !== 'undefined') PvP.init(); buildGraves(); Kvx.init(); if (typeof Partilha !== 'undefined') Partilha.init(); Net.init(); if (typeof Guilda !== 'undefined') Guilda.init(); buildHotbar(); if (typeof Vida !== 'undefined') Vida.init();
  const who = CLASSES[P.cls].hero ? `no papel de ${className(P.cls, P.gender)}` : `${className(P.cls, P.gender)} ${RACES[P.race].name.toLowerCase()}`;
  if (fromSave) log(`${P.gender === 'm' ? 'Bem-vindo' : 'Bem-vinda'} de volta, <b>${P.name}</b>!`, 'gold');
  if (!TOUCH) log('🖱️ <b>No PC:</b> clique no chão para andar, clique no monstro para atacar até ele cair, arraste para girar a câmera. <b>H</b> mostra todas as teclas.', 'sys');
  else if (TOUCH) { log(`<b>${P.name}</b>, ${who}, chegou a Solmira! Fale com a <b>Mestra Odete</b> (toque 💬 perto dela).`, 'gold'); log('Toque ❓ para ver como jogar.', 'sys'); }
  else { log(`<b>${P.name}</b>, ${who}, chegou a Solmira! Fale com a <b>Mestra Odete</b> (aperte <b>F</b> perto dela).`, 'gold'); }
}

// ---------------------------------------------------------------- criação de personagem
const CREATE = { race: 'humano', gender: 'm', cls: 'kravenox', hair: 0, skin: 0 };
function renderCreate() {   /* 24/12: a tela é do palco.js (herói em 3D, evoluções, habilidades e o lado dele) */
  Object.assign(P, CREATE); refreshSkills(); if (typeof Palco !== 'undefined' && Palco.on) Palco.ficha(); else rebuildAvatar();
}
const rotuloNovo = () => typeof Palco !== 'undefined' ? Palco.rotulo() : '✨ Novo Jogo';
// confirmação dentro do jogo (confirm() não funciona em todo lugar, ex.: páginas do Claude)
let newArmed = false;
function armNew() {
  if (newArmed) return true;
  newArmed = true; $('btn-new').textContent = '⚠️ Toque de novo: apaga o progresso';
  setTimeout(() => { newArmed = false; $('btn-new').textContent = rotuloNovo(); }, 4000);
  return false;
}
function nameOk() {
  const v = $('name-in').value.trim();
  if (v.length < 2) { $('name-in').classList.add('err'); $('name-in').placeholder = 'Escreva o apelido'; $('name-in').focus(); Audio8.sfx('miss'); return false; }
  $('name-in').classList.remove('err'); return true;
}
// nome único no mundo inteiro: o servidor reserva o nome para esta conta e esta vaga
async function nameFree(v) {
  try { await Nuvem.nome(v, typeof Contas !== 'undefined' ? Contas.slot : 0); return true; }
  catch (e) { return e.message || false; }
}
let checking = false;
$('btn-new').onclick = async () => {
  if (checking || !nameOk()) return;
  const v = $('name-in').value.trim().replace(/\s+/g, ' ').slice(0, 16), btn = $('btn-new'), label = btn.textContent;
  checking = true; btn.textContent = '⏳ Conferindo o nome…';
  const ok = await nameFree(v);
  checking = false; btn.textContent = rotuloNovo();
  if (ok !== true) { $('name-in').classList.add('err'); $('name-in').value = ''; $('name-in').placeholder = typeof ok === 'string' ? ok : `"${v}" já existe`; Audio8.sfx('miss'); return; }
  start(false); setTimeout(() => { save(); Nuvem.enviar(typeof Contas !== 'undefined' ? Contas.slot : 0); }, 2500); };
$('btn-cont').onclick = () => start(true);
renderCreate();
(function loadModels() {
  const btn = $('btn-new'), cont = $('btn-cont'), label = btn.textContent;
  btn.disabled = true; cont.disabled = true; window.CARREGA3D = true;
  Promise.all([ModelKit.load(p => { btn.textContent = `⏳ Carregando personagens… ${Math.round(p * 100)}%`; }), SpriteKit.load(), Props.load()]).then(([ok]) => {
    window.CARREGA3D = false;
    Props.decorate();
    btn.disabled = false; cont.disabled = false; btn.textContent = rotuloNovo();
    if (SpriteKit.ready) spriteNPCs(); else if (ok) upgradeNPCs();
    renderCreate();
  });
})();
$('btn-cont').style.display = 'none';
$('name-in').addEventListener('keydown', e => { if (e.key === 'Enter') $('btn-new').click(); });

// ---------------------------------------------------------------- loop
let last = performance.now();
P.y = groundY(P.x, P.z);
// no celular, 30 quadros por segundo: metade do trabalho da placa de vídeo, bem menos calor e bateria
const FRAME_MS = TOUCH ? 1000 / 30 : 0; let lastFrame = 0;
// 🪟 o jogo continua com a janela em segundo plano (pedido do Rone: deixar caçando enquanto trabalha).
// O navegador para de desenhar quando a janela fica escondida; aí um relógio num Worker (que o navegador não congela)
// continua rodando a lógica: AUTO, caça, missões, rede. Só não desenha a tela.
let lastLogic = performance.now(), ultimoDesenho = performance.now();
const naoVisto = () => document.hidden || performance.now() - ultimoDesenho > 500;   // ninguém olhando: não cria números, efeitos nem sons (empilhavam e explodiam na volta)
let mudo = 0;   // > 0: o que acontece agora é longe de você (luta do grupo a 2 km): sem som
{ const s0 = Audio8.sfx; Audio8.sfx = function () { if (running && (naoVisto() || mudo > 0)) return; return s0.apply(this, arguments); }; }
function passoJogo(dt) {
  update(dt); if (typeof Chefes !== 'undefined') { Chefes.update(dt); Alfas.update(dt); } if (typeof Caminho !== 'undefined') Caminho.tick(); if (typeof Deserto !== 'undefined') Deserto.update(dt); if (typeof Ferraria !== 'undefined') Ferraria.update(dt); if (typeof Casa !== 'undefined') Casa.update(dt); if (typeof Comodos !== 'undefined') Comodos.update(dt); if (typeof Castelo !== 'undefined') Castelo.update(dt); for (const k in MASMORRAS) MASMORRAS[k].update(dt); if (typeof Eventos !== 'undefined') Eventos.update(dt); if (typeof Devorador !== 'undefined') Devorador.update(dt); if (typeof Vozes !== 'undefined' && Vozes) Vozes.update(dt); if (typeof Cos !== 'undefined') Cos.update(dt); if (typeof Loja !== 'undefined') Loja.update(dt); if (typeof Entradas !== 'undefined') Entradas.update(dt); if (typeof Gestos !== 'undefined') Gestos.update(dt); if (typeof ArmasRaras !== 'undefined') ArmasRaras.update(dt); if (typeof PvP !== 'undefined') PvP.update(dt); evoCard(dt); bossBar(dt); wingTick(dt); railTick(dt); if (typeof VFX !== 'undefined') VFX.update(dt); animateLyra(dt); updateCamera(dt); if (typeof Nado !== 'undefined') Nado.update(dt); SpriteKit.tick(dt); updateQuestArrow(); watchFps(dt);
}
function passoFundo(dt) {
  update(dt); if (typeof Chefes !== 'undefined') { Chefes.update(dt); Alfas.update(dt); } if (typeof Casa !== 'undefined') Casa.update(dt); if (typeof Comodos !== 'undefined') Comodos.update(dt); if (typeof Castelo !== 'undefined') Castelo.update(dt); for (const k in MASMORRAS) MASMORRAS[k].update(dt); if (typeof Eventos !== 'undefined') Eventos.update(dt); if (typeof Devorador !== 'undefined') Devorador.update(dt); if (typeof Vozes !== 'undefined' && Vozes) Vozes.update(dt); if (typeof Cos !== 'undefined') Cos.update(dt); if (typeof Loja !== 'undefined') Loja.update(dt); if (typeof Entradas !== 'undefined') Entradas.update(dt); if (typeof Gestos !== 'undefined') Gestos.update(dt); if (typeof ArmasRaras !== 'undefined') ArmasRaras.update(dt); if (typeof PvP !== 'undefined') PvP.update(dt); evoCard(dt); bossBar(dt); wingTick(dt); railTick(dt); 
}
(() => { try {
  const w = new Worker(URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),100)'], { type: 'text/javascript' })));
  w.onmessage = () => tickFundo();
} catch (e) { } })();
function tickFundo() {
  {
    if (!running || window.VR_ATIVO || (typeof Net !== 'undefined' && Net.pausa)) return;
    const agora = performance.now(), parado = agora - lastLogic; if (parado < 400) return;      // a tela está desenhando: nada a fazer
    let falta = Math.min(2, parado / 1000); lastLogic = agora; last = agora;
    while (falta > 0) { const dt = Math.min(0.05, falta); falta -= dt; try { passoFundo(dt); } catch (e) { console.warn(e); break; } }
    if (typeof AutoCaca !== 'undefined' && AutoCaca._tick) try { AutoCaca._tick(); } catch (e) { }
  }
}
/* 31/12: o iPhone às vezes volta de uma ligação sem chamar mais o desenho: volta.js confere e chama de novo (cancela o pedido antigo, então nunca ficam dois) */
let pedidoLoop = 0, ultimoLoop = 0;
window.religaDesenho = () => { if (document.hidden || window.VR_ATIVO || performance.now() - ultimoLoop < 700) return; cancelAnimationFrame(pedidoLoop); pedidoLoop = requestAnimationFrame(loop); };
function loop(now) {
  if (!window.VR_ATIVO) pedidoLoop = requestAnimationFrame(loop); ultimoLoop = performance.now();                  // no VR quem chama é o óculos (vr.js)
  if (document.hidden) return; if (window.ESCOLHA) { last = now; return; }   /* a tela de heróis cobre tudo (escolha/ponte.js): o mundo não é desenhado */
  if (FRAME_MS && now - lastFrame < FRAME_MS - 3) return;
  lastFrame = now;
  const dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = now;   /* 23/12: nunca negativo. Num quadro lento, tickFundo põe 'last' à frente e o tempo andava para trás: a câmera fugia do herói */
  if (typeof Controle !== 'undefined') try { Controle.update(dt); } catch (e) { console.warn(e); }   // controle: também na tela de entrar
  LUZES.update(dt);
  /* casas e barracas nascem quando se chega perto; na abertura, primeiro as de onde o herói está e depois as de Solmira (o cenário da abertura) */
  if (!running && typeof Palco !== 'undefined' && Palco.on) { if (window.CARREGA3D && now - (loop.vit || 0) < 120) return; loop.vit = now; time += dt; Palco.quadro(dt); draw(); return; }   /* escolha do herói: só o palco é desenhado */
  if (running) Pintura3D.obras(P.x, P.z); else if (window.INTRO) Pintura3D.obras(VIL.x, VIL.z);
  if (running) Casas3D.tick(P.x, P.z, scene.fog.far + 25, 5); else { Casas3D.tick(P.x, P.z, 120, 12); if (window.INTRO) Casas3D.tick(VIL.x, VIL.z, 95, 8); }
  if (running && typeof Net !== 'undefined' && Net.pausa) {      // sem conexão: o mundo para (o jogo é todo on-line)
    Net.update(dt); sky.position.copy(camera.position); draw();
  } else if (running) {
    passoJogo(dt); lastLogic = performance.now();
    if (BigMap.open && BigMap.folga()) { ultimoDesenho = performance.now(); BigMap.draw(); return; }
    sky.position.copy(camera.position); draw(); ultimoDesenho = performance.now();
    updateLabels(); if (typeof Placas !== 'undefined') Placas.segue(); updateHUD(); drawBeat(); drawMinimap(); if (BigMap.open) BigMap.draw();
  } else {
    // vitrine na tela de título
    /* 22/12: enquanto os modelos carregam, a paisagem fica parada e quase não é desenhada: o aparelho inteiro
       trabalha no carregamento e o "Toque para entrar" chega antes. O sobrevoo começa quando está tudo pronto. */
    if (window.CARREGA3D) { if (now - (loop.vit || 0) < (window.VITRINE_MS || 500)) return; loop.vit = now; } else time += dt;
    const ph = time % 4;
    if (CLS().rhythm) P.dance = ph < 1.2 ? 1 - ph / 1.2 : 0; else { P.dance = 0; P.cast = ph < 0.6 ? 1 - ph / 0.6 : 0; }
    P.moving = false; P.onGround = true;
    animateLyra(dt);
    if (window.INTRO) {                    // abertura: a câmera gira devagar em volta da praça de Solmira (23/12: antes sobrevoava o campo)
      const a = 2.5 + time * 0.045, r = 41 + Math.sin(time * 0.07) * 5, cx = VIL.x + Math.sin(a) * r, cz = VIL.z + Math.cos(a) * r;
      camera.position.set(cx, height(cx, cz) + 13.5 + Math.sin(time * 0.11) * 2.5, cz);
      camera.lookAt(VIL.x - Math.sin(a) * 14, 4.5, VIL.z - Math.cos(a) * 14);
      camera.clearViewOffset();
    } else {
      camera.position.set(P.x + Math.sin(time * 0.2) * 5, P.y + 1.8, P.z + Math.cos(time * 0.2) * 5);
      camera.lookAt(P.x, P.y + 1.1, P.z);
      camera.setViewOffset(VW, VH, VW * 0.2, 0, VW, VH);
    }
    sun.position.set(P.x + SUN_OFF.x, P.y + SUN_OFF.y, P.z + SUN_OFF.z); sun.target.position.set(P.x, P.y, P.z);
    sky.position.copy(camera.position); draw();
  }
}
/* o material que se desmancha é preparado já na abertura (uma peça invisível de tão pequena), para não travar na primeira parede */
{ const m = new THREE.Mesh(Casas3D.peca('banco', o => Casas3D.banco(o)).geometry, Pintura3D.LITC); m.scale.setScalar(0.001); m.frustumCulled = false; scene.add(m); setTimeout(() => scene.remove(m), 90000); }
requestAnimationFrame(loop);
