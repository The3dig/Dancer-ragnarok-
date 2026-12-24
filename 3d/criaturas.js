// =====================================================================
//  👑 Chefes esculpidos (24/12). As criaturas do Quadros do Cisma, feitas pelo outro Claude, no lugar dos chefes que já eram os
//  mesmos personagens aqui: O Rei do Vazio, o Gigante do Vazio, a Sentinela sem Rosto e a Larva-Mãe. O Rone: "tenta aproveitar
//  coisas dele também porque tá divino".
//   - arte/criaturas/<nome>.glb (forma), _cor.webp e _brilho.webp: quem prepara é o scripts/criaturas.py.
//   - A escultura é uma peça só, sem esqueleto: o movimento é feito na placa de vídeo, por região do corpo (perna, capa, braço da
//     espada...). Cada criatura tem o seu "mexe" em GLSL, nas medidas do arquivo: Y para cima, frente para +Z, pés em 0.
//   - Enquanto o arquivo não chega aparece o modelo antigo.
// =====================================================================
'use strict';
const Criaturas3D = (() => {
  const BASE = (window.GAME_BASE || '') + 'arte/criaturas/', PI = Math.PI;
  /* gira p e n em volta de um ponto: eixo x (a), y (b) ou z (c) */
  const GLSL = `
    uniform float uT, uPasso, uMv, uGolpe, uCai;
    void rx(inout vec3 p, inout vec3 n, vec3 o, float a){ float s = sin(a), c = cos(a); p -= o; p = vec3(p.x, p.y * c - p.z * s, p.y * s + p.z * c) + o; n = vec3(n.x, n.y * c - n.z * s, n.y * s + n.z * c); }
    void ry(inout vec3 p, inout vec3 n, vec3 o, float a){ float s = sin(a), c = cos(a); p -= o; p = vec3(p.x * c + p.z * s, p.y, -p.x * s + p.z * c) + o; n = vec3(n.x * c + n.z * s, n.y, -n.x * s + n.z * c); }
    void rz(inout vec3 p, inout vec3 n, vec3 o, float a){ float s = sin(a), c = cos(a); p -= o; p = vec3(p.x * c - p.y * s, p.x * s + p.y * c, p.z) + o; n = vec3(n.x * c - n.y * s, n.x * s + n.y * c, n.z); }
  `;
  const F = {
    /* flutua; o manto ondula e arrasta para trás; os dois braços sobem no golpe; o planeta na mão gira */
    reivazio: { h: 4.55, voa: .35, borda: [.42, .22, .75], ac: .95, mexe: `
      float b = smoothstep(2.9, .1, p.y); p.x += sin(uT * 1.7 + p.y * 2.1 + p.z * 1.6) * .13 * b; p.z += cos(uT * 1.35 + p.y * 1.9 + p.x * 1.4) * .12 * b - uMv * .75 * b * b;
      float br = smoothstep(.62, .95, abs(p.x)) * smoothstep(1.3, 1.9, p.y) * smoothstep(4.15, 3.7, p.y), ld = sign(p.x);
      rx(p, n, vec3(ld * .7, 3.35, 0.), br * (-1.15 * uGolpe + sin(uT * 1.6 + ld) * .07)); rz(p, n, vec3(ld * .7, 3.35, 0.), br * ld * (.30 * uGolpe));
      float cb = smoothstep(3.55, 3.8, p.y) * smoothstep(.75, .45, abs(p.x)); rx(p, n, vec3(0., 3.5, 0.), cb * (.16 * uGolpe + sin(uT * 1.1) * .03));
      p += n * sin(uT * 2.) * .012;` },
    /* da cintura para cima, saindo do chão: balança, crava um braço de cada vez para andar e desce o braço no golpe */
    gigante: { h: 6.5, afunda: .10, borda: [.36, .18, .70], ac: 1.0, mexe: `
      float ld = sign(p.x), ab = abs(p.x), k = p.y / 6.5, br = mix(smoothstep(1.45, 1.62, ab), smoothstep(1.35, 2.5, ab), smoothstep(3.1, 3.9, p.y)) * smoothstep(5.7, 4.6, p.y);   /* embaixo o braço é solto do corpo; em cima, junta no ombro aos poucos */
      float an = sin(uPasso * .5 + (ld > 0. ? 0. : 3.1416)); rx(p, n, vec3(ld * 2.2, 5.0, 0.), br * (-.55 * uMv * max(0., an) + sin(uT * .9 + ld) * .035)); 
      float dr = ld > 0. ? 1. : .35; rx(p, n, vec3(ld * 2.2, 5.0, 0.), br * dr * (-.62 * uGolpe));
      float cb = smoothstep(4.55, 4.9, p.y) * smoothstep(1.5, 1.1, ab); ry(p, n, vec3(0.), cb * sin(uT * .55) * .16); rx(p, n, vec3(0., 4.7, 0.), cb * (.22 * uGolpe));
      p.x += sin(uT * .7) * .16 * k * k; p.z += (sin(uT * .5) * .10 + uGolpe * 1.25) * k * k; p.y -= uGolpe * .55 * k; p += n * sin(uT * 1.4) * .02 * smoothstep(1., 3., p.y);` },
    /* marcha pesada; a capa voa; o braço da espada (lado direito da figura) desce no golpe */
    semrosto: { h: 4.45, borda: [.40, .20, .72], ac: .95, mexe: `
      float ld = sign(p.x), fr = smoothstep(-.42, -.12, p.z), pn = smoothstep(2.15, 1.55, p.y) * fr * step(abs(p.x), 1.);
      rx(p, n, vec3(ld * .35, 2.05, 0.), pn * uMv * sin(uPasso + (ld > 0. ? 0. : 3.1416)) * .52);
      float cp = smoothstep(-.10, -.45, p.z) * smoothstep(3.3, .3, p.y); p.x += sin(uT * 2.1 + p.y * 1.9) * .12 * cp; p.z += (sin(uT * 1.7 + p.y * 2.2 + p.x) * .13 - uMv * .55 * smoothstep(3., 0., p.y)) * cp;
      float be = smoothstep(.72, .95, -p.x) * smoothstep(1.2, 1.6, p.y) * smoothstep(3.6, 3.2, p.y) * fr; rx(p, n, vec3(-.8, 3.1, 0.), be * uMv * sin(uPasso) * .34);
      float bd = smoothstep(.72, 1.0, p.x) * smoothstep(1.4, 1.8, p.y) * fr; rx(p, n, vec3(.8, 3.1, 0.), bd * (1.75 * uGolpe - .35 * uMv - .12 + sin(uT * 1.5) * .04)); rz(p, n, vec3(.8, 3.1, 0.), bd * (-.28 * uGolpe));
      float al = smoothstep(1.7, 2.6, p.y); rx(p, n, vec3(0., 2.1, 0.), al * .22 * uGolpe); p.y += abs(sin(uPasso)) * .06 * uMv; p += n * sin(uT * 1.9) * .010 * al;` },
    /* rasteja em onda, a ninhada pulsa e a cabeça dá o bote */
    larvamae: { h: 3.12, borda: [.46, .22, .72], ac: .95, mexe: `
      float s = p.z, on = sin(uPasso * .8 - s * 1.5), am = .35 + .65 * uMv; p.y += max(0., on) * .20 * am * smoothstep(3.2, 1.2, abs(s)); p.x += sin(uPasso * .4 - s * 1.05) * .17 * am;
      p.z += on * .07 * am; float ov = smoothstep(1.35, 1.75, p.y) * smoothstep(1.7, .9, s); p += n * (sin(uT * 3.1 + s * 3. + p.x * 4.) * .035 + .01) * ov;
      float cb = smoothstep(.7, 2.3, s); p.y += (sin(uT * 1.3) * .08 - .35 * uGolpe) * cb; p.z += uGolpe * 1.15 * cb; p.x += sin(uT * .9) * .10 * cb;` },
    /* A Coisa que Dormia: pedra e raízes, arrasta os braços; a fenda do rosto pulsa */
    coisa: { h: 3.86, borda: [.42, .20, .50], ac: 1.05, mexe: `
      float ld = sign(p.x), br = smoothstep(1.05, 1.5, abs(p.x)) * smoothstep(3.3, 2.7, p.y), pn = smoothstep(1.2, .7, p.y) * smoothstep(1.2, .9, abs(p.x)); float f = ld > 0. ? 0. : 3.1416;
      rx(p, n, vec3(ld * .5, 1.3, 0.), pn * uMv * sin(uPasso + f) * .40); rx(p, n, vec3(ld * 1.35, 2.8, 0.), br * (uMv * sin(uPasso + f + 3.1416) * .30 - 1.55 * uGolpe + sin(uT * 1.2 + ld) * .04));
      float k = p.y / 3.86; p.x += sin(uPasso) * .10 * uMv * k; p.z += uGolpe * .5 * k * k; p += n * sin(uT * 1.6) * .016;` },
    /* O Primeiro Devorador: asas batem, a cauda balança, a boca avança */
    devorador: { h: 3.97, voa: .9, borda: [.75, .18, .10], ac: 1.0, mexe: `
      float a = abs(p.x), as = smoothstep(.75, 1.05, a); float bt = sin(uT * (2.6 + 1.6 * uMv)); p.y += (a - .75) * as * bt * .55; p.z -= (a - .75) * as * (.12 * cos(uT * 2.6) + .25 * uMv); 
      float ca = smoothstep(1.7, .1, p.y) * step(a, 1.3); p.x += sin(uT * 2.3 + p.y * 2.6) * .28 * ca; p.z -= uMv * .7 * ca; float bc = smoothstep(1.7, 2.3, p.y) * smoothstep(1.1, .7, a); p.z += uGolpe * .95 * bc; p.y -= uGolpe * .25 * bc; p.y += bt * -.10;` },
  };

  /* o punho do Gigante, que cai do céu onde o círculo avisou */
  F['gigante-punho'] = { h: 3.2, borda: [.36, .18, .70], ac: 1.1, mexe: 'p += n * sin(uT * 3.) * .01;' };
  function punho(x, z, r, dur) {
    carrega('gigante-punho').then(X => {
      const u = novoU(F['gigante-punho']), k = r * 1.22, y0 = (typeof pisoY === 'function' ? pisoY(x, z) : groundY(x, z)), t0 = time, ALTO = 44, m = new THREE.Mesh(X.geo, material('gigante-punho', X, u)); let bateu = false, fim = false; m.scale.setScalar(k); m.position.set(x, y0 + ALTO, z); m.rotation.y = Math.random() * 6; m.castShadow = true; m.frustumCulled = false; scene.add(m);
      const some = () => { if (fim) return; fim = true; setTimeout(() => { scene.remove(m); m.material.dispose(); }, 0); }; setTimeout(some, (dur + 8) * 1000);
      m.onBeforeRender = () => { const t = time - t0, c = dur - .38; u.uT.value = t; u.uDor.value = 0; if (t < c) m.position.y = y0 + ALTO; else if (t < dur) { const q = (t - c) / .38; m.position.y = y0 + ALTO * (1 - q * q); } else if (t < dur + 1.1) { m.position.y = y0 - .12 * k; if (!bateu) { bateu = true; TREMOR = Math.max(TREMOR, 1.2); try { Golpes.luz('fenda', { x, y: y0 + .1, z, h: r * 3.4, cor: 0xff6a2a, life: 1.6, p: [10, .2, 1] }); Golpes.luz('onda', { x, y: y0 + .16, z, h: r * 4.4, cor: 0xffb080, life: .6 }); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; Golpes.broto('rocha', x + Math.sin(a) * r * 1.05, z + Math.cos(a) * r * 1.05, { h: .9 + Math.random() * .8, cor: 0x4a4250, v: i, inc: .5, gira: a, life: 1.3 }); VFX.particle(new THREE.Vector3(x + Math.sin(a) * r * .7, y0 + .5, z + Math.cos(a) * r * .7), 0x6a5a58, { map: VFX.T.smoke, size: 2, grow: 1.6, speed: 5, op: .5, life: .9 }); } } catch (e) { } } } else { const q = (t - dur - 1.1) / .8; m.position.y = y0 + ALTO * q * q; if (q >= 1) some(); } };
    }).catch(() => { });
  }

  // ---------------- carregar (uma vez; as texturas menores no celular)
  const pron = {};
  const textura = (url, max) => new Promise((ok, no) => { const im = new Image(); im.crossOrigin = 'anonymous'; im.onload = () => { const k = Math.min(1, max / im.width), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, c.width, c.height); const t = new THREE.CanvasTexture(c); t.flipY = false; t.encoding = THREE.sRGBEncoding; t.anisotropy = 4; ok(t); }; im.onerror = () => no(new Error('imagem ' + url)); im.src = url; });
  function carrega(nome) {
    if (pron[nome]) return pron[nome]; const cel = TOUCH, p = pron[nome] = Promise.all([new Promise((ok, no) => new THREE.GLTFLoader().load(BASE + nome + '.glb', ok, undefined, no)), textura(BASE + nome + '_cor.webp', cel ? 768 : 1024), textura(BASE + nome + '_brilho.webp', cel ? 384 : 512)])
      .then(([g, cor, brilho]) => { let geo = null; g.scene.traverse(o => { if (o.isMesh) geo = o.geometry; }); geo.computeBoundingSphere(); geo.boundingSphere.radius *= 1.5; p.x = { geo, cor, brilho }; return p.x; }).catch(e => { delete pron[nome]; console.warn('criatura ' + nome, e); throw e; }); return p;
  }
  /* o material: a mesma luz do jogo, contorno na cor da criatura, e o que brilha respirando */
  function material(nome, X, u) {
    const D = F[nome], m = new THREE.MeshLambertMaterial({ map: X.cor, emissiveMap: X.brilho, emissive: 0xffffff, side: THREE.DoubleSide });
    m.onBeforeCompile = sh => { Object.assign(sh.uniforms, u);
      sh.vertexShader = GLSL + `void mexe(inout vec3 p, inout vec3 n){ ${D.mexe} }\n` + sh.vertexShader.replace('#include <beginnormal_vertex>', 'vec3 pM = position, nM = normal; mexe(pM, nM); vec3 objectNormal = nM;').replace('#include <begin_vertex>', 'vec3 transformed = pM;');
      sh.fragmentShader = 'uniform float uPulso, uDor; uniform vec3 uBorda;\n' + sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n { float l0 = dot(diffuseColor.rgb, vec3(.3, .59, .11)); diffuseColor.rgb = mix(vec3(l0), diffuseColor.rgb, .82) * 1.45; }').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance *= uPulso;')
        .replace('#include <output_fragment>', '{ float fr = 1. - saturate(abs(dot(normalize(vViewPosition), normalize(normal)))); outgoingLight += uBorda * pow(fr, 3.6) * .24; outgoingLight += vec3(.85, .30, .22) * uDor * (.30 + fr); }\n#include <output_fragment>'); };
    m.customProgramCacheKey = () => 'criatura' + nome; return m;
  }
  const novoU = D => ({ uT: { value: 0 }, uPasso: { value: 0 }, uMv: { value: 0 }, uGolpe: { value: 0 }, uCai: { value: 0 }, uPulso: { value: 1 }, uDor: { value: 0 }, uBorda: { value: new THREE.Color(...D.borda) } });

  // ---------------- pendurar no bicho: r.g, r.h e r.anim, como os outros modelos (modelos3d.js)
  function pendura(nome, type, r, H, antigo) {
    const D = F[nome], k = H / D.h, u = novoU(D), corpo = new THREE.Group(), ph = Math.random() * 10; r.g.add(corpo); r.m3 = true; r.mats = []; r.body = corpo; r.h = H + (D.voa || 0) * k * .5; let malha = null, ult = null, passo = ph, mv = 0, fora = false, velho = null;
    r.g.addEventListener('removed', () => { fora = true; if (malha) malha.material.dispose(); });
    /* enquanto baixa, o modelo de antes */
    const espera = setTimeout(() => { if (malha || fora || !antigo) return; velho = { g: new THREE.Group() }; try { antigo(type, velho); r.g.add(velho.g); } catch (e) { velho = null; } }, 500);
    carrega(nome).then(X => { clearTimeout(espera); if (fora) return; if (velho) { r.g.remove(velho.g); velho = null; } malha = new THREE.Mesh(X.geo, material(nome, X, u)); malha.castShadow = true; malha.scale.setScalar(k); malha.userData._nc = false; corpo.add(malha); }).catch(() => { });
    r.anim = (m, time) => {
      const dt = ult === null ? 0 : Math.min(.1, time - ult); ult = time; if (velho && velho.anim) velho.anim(m, time); const sw = Math.min(1, m.swing || 0); mv += ((m.moving ? 1 : 0) - mv) * Math.min(1, dt * 6); passo += dt * (1.2 + (D.h > 5 ? 3.2 : 4.6) * mv);
      u.uT.value = (time + ph) % 1000; u.uPasso.value = passo; u.uMv.value = mv; u.uGolpe.value = Math.sin(sw * PI) * (sw > .5 ? 1 : .96); u.uDor.value = m.flash > 0 ? 1 : Math.max(0, u.uDor.value - dt * 6); u.uPulso.value = D.ac * (.82 + .22 * Math.sin(time * 2 + ph) + .8 * u.uGolpe.value);
      corpo.position.y = D.voa ? (D.voa + Math.sin(time * 1.6 + ph) * .14) * k : D.afunda ? -D.afunda * H * (1 - .25 * mv) : 0;
    };
    return r;
  }
  /* no lugar de quem já existia: { tipo do jogo: escultura } */
  const DE = { fd_rei: 'reivazio', fd_gigante: 'gigante', guardiao: 'semrosto', larvaMae: 'larvamae' };
  function troca(tipo, nome) {
    const alt = {}, antigo = (type, r) => Modelos3D.mob(type, r, '_antes_' + tipo);
    /* guarda o modelo de antes com outro nome, para servir de espera */
    for (const K of ['CAV', 'GOMOS']) if (Modelos3D[K][tipo]) Modelos3D[K]['_antes_' + tipo] = Modelos3D[K][tipo]; if (Modelos3D.R[tipo]) Modelos3D.R['_antes_' + tipo] = Modelos3D.R[tipo];
    Modelos3D.registra(tipo, { float: !!F[nome].voa, faz: (type, r) => { const H = alt[type] || (alt[type] = medida(type, tipo)); return pendura(nome, type, r, H, antigo); } });
  }
  /* a altura que o bicho já tinha no jogo (a vida, a etiqueta e o alcance continuam iguais) */
  function medida(type, t) { try { const q = { g: new THREE.Group() }; Modelos3D.mob(type, q, '_antes_' + t); const h = q.h; q.g.removeFromParent(); return Math.max(1.6, h * (ALT[t] || 1)); } catch (e) { return F[DE[t]].h; } }
  const ALT = { fd_gigante: 1.25, fd_rei: 1.08, guardiao: 1.1, larvaMae: 1.15 };
  for (const [t, n] of Object.entries(DE)) if (typeof Modelos3D !== 'undefined') troca(t, n);
  /* baixa com calma depois que o jogo abriu, para o chefe já aparecer pronto */
  setTimeout(function calma() { if (typeof running === 'undefined' || !running) return void setTimeout(calma, 4000); setTimeout(() => ['semrosto', 'larvamae'].forEach((n, i) => setTimeout(() => carrega(n).catch(() => { }), i * 3000)), 12000); }, 4000);
  return { F, DE, punho, carrega, pendura, material, novoU, troca, BASE };
})();
