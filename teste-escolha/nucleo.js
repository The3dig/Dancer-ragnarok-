// =====================================================================
//  Núcleo mínimo do teste da tela de escolha (26/12).
//  O jogo inteiro abre pelo game3d.js, que monta o mundo todo. Aqui só existe o que os heróis, os golpes e os sons pedem
//  (mesmos nomes e mesmas medidas do game3d.js), para a tela abrir em segundos e SEM TOCAR EM NADA DO JOGO.
//  Os arquivos do jogo entram como estão: andar, formas, pintura3d, modelos3d, golpes, efeitos, cenas, som.
// =====================================================================
'use strict';
const $ = id => document.getElementById(id);
const rand = (a, b) => a + Math.random() * (b - a), irand = (a, b) => Math.floor(rand(a, b + 1)), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t, smooth = (e0, e1, x) => { const t = clamp((x - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t); };
const TAU = Math.PI * 2, TOUCH = matchMedia('(pointer: coarse)').matches, MODO_LEVE = false; let mudo = 0;
document.body.classList.add(TOUCH ? 'toque' : 'mouse');

THREE.ColorManagement.legacyMode = false;
{ const setHSL0 = THREE.Color.prototype.setHSL; THREE.Color.prototype.setHSL = function (h, s, l) { setHSL0.call(this, h, s, l); return this.convertSRGBToLinear(); }; }
const renderer = new THREE.WebGLRenderer({ canvas: $('tela'), antialias: true, powerPreference: 'high-performance' });
renderer.debug.checkShaderErrors = !!window.CONFERE_SHADER;
{ const MAXA = Math.min(8, renderer.capabilities.getMaxAnisotropy() || 1), CT = THREE.CanvasTexture; try { THREE.CanvasTexture = class extends CT { constructor(...a) { super(...a); this.anisotropy = MAXA; } }; } catch (e) { } }
renderer.shadowMap.enabled = true; renderer.shadowMap.type = TOUCH ? THREE.PCFShadowMap : THREE.PCFSoftShadowMap;
renderer.outputEncoding = THREE.sRGBEncoding; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1;
let VW = innerWidth, VH = innerHeight, DPR = Math.min(devicePixelRatio || 1, TOUCH ? 2 : 2);

const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0x080510, 30, 120);
const camera = new THREE.PerspectiveCamera(34, VW / VH, .1, 400);
const hemi = new THREE.HemisphereLight(0xb9c6d2, 0x3a3326, .6); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffe0bc, 1.7); sun.castShadow = true; sun.shadow.mapSize.set(TOUCH ? 1024 : 2048, TOUCH ? 1024 : 2048); sun.shadow.bias = -.0006; sun.shadow.normalBias = .03; sun.shadow.radius = 3;
{ const c = sun.shadow.camera; c.left = c.bottom = -7; c.right = c.top = 7; c.near = 1; c.far = 40; } scene.add(sun, sun.target);

/* o que os arquivos do jogo procuram */
let TREMOR = 0, time = 0, running = true; const mobs = [], decor = [], NPCS = [], camS = { x: 0, y: 1.3, z: 0, yaw: 0, pitch: 0, dist: 6 };
const P = { cls: 'kravenox', name: '', x: 0, y: 0, z: 0, face: 0, hp: 1, lv: 1, moving: false, buffs: {}, dead: false, skillLv: {} };
const groundY = () => 0, groundMix = () => ({}), isWater = () => false, inTower = () => false, zoneOf = () => 'palco', zone = 'palco', ZONES = { palco: { name: 'Palco', music: 't_reino' } }, naoVisto = () => document.hidden, toggleMusic = () => { };
const MOBDEF = {}, SPR_MOBS = {}, MAR_Y = 0, inPraia = () => false;
class LuzP extends THREE.Object3D { constructor() { super(); this.color = new THREE.Color(); this.intensity = 0; } }
/* os quadros antigos do SpriteKit: só repassa para os golpes novos */
const SpriteKit = { ready: false, tick: dt => Golpes.tick(dt), fx: (n, o) => Golpes.tem(n) ? Golpes.fx(n, o) : null, actor: () => ({ root: new THREE.Group(), h: 1.8, update() { }, dispose() { } }) };
/* o banco de sons vem dentro de um .wav (ver monta.js); o som.js do jogo continua pedindo banco.bin */
{ const f0 = window.fetch.bind(window); window.fetch = (u, o) => /som\/banco\.bin$/.test(String(u && u.url || u)) ? f0('som/banco.wav').then(async r => { if (!r.ok) return r; const b = (await r.arrayBuffer()).slice(48); return { ok: true, status: 200, arrayBuffer: async () => b }; }) : f0(u, o); }
