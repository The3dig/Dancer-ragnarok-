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
    uniform float uT, uPasso, uMv, uGolpe, uCai, uFala;
    void rx(inout vec3 p, inout vec3 n, vec3 o, float a){ float s = sin(a), c = cos(a); p -= o; p = vec3(p.x, p.y * c - p.z * s, p.y * s + p.z * c) + o; n = vec3(n.x, n.y * c - n.z * s, n.y * s + n.z * c); }
    void ry(inout vec3 p, inout vec3 n, vec3 o, float a){ float s = sin(a), c = cos(a); p -= o; p = vec3(p.x * c + p.z * s, p.y, -p.x * s + p.z * c) + o; n = vec3(n.x * c + n.z * s, n.y, -n.x * s + n.z * c); }
    void rz(inout vec3 p, inout vec3 n, vec3 o, float a){ float s = sin(a), c = cos(a); p -= o; p = vec3(p.x * c - p.y * s, p.x * s + p.y * c, p.z) + o; n = vec3(n.x * c - n.y * s, n.x * s + n.y * c, n.z); }
    /* 31/12 (o Rone: "anda pulando igual aos antigos"): passo de verdade. Antes a perna era um pau só que balançava, e o corpo SUBIA justo quando as duas estavam
       abertas: os dois pés saíam do chão. Agora: 60% da volta com o pé plantado, indo para trás na velocidade do corpo; joelho dobra; o quadril BAIXA com as pernas
       abertas e sobe quando a perna de apoio está em pé. q: quadril, j e t: altura do joelho e do tornozelo, a: meio passo, w: quanto o ponto é da perna */
    float queda(float L, float a){ return L - sqrt(L * L - a * a * (.52 + .48 * cos(2. * uPasso))) + .007 * L; }
    void perna(inout vec3 p, inout vec3 n, float ld, vec3 q, float j, float t, float a, float w){
      float L = q.y - t, l1 = q.y - j, l2 = j - t, f = fract(uPasso / 6.28318 + (ld > 0. ? 0. : .5)), u = clamp((f - .6) / .4, 0., 1.), z = f < .6 ? a * (1. - f / .3) : -a * cos(3.14159 * u), s = sin(3.14159 * u);
      float y = L - queda(L, a) - s * L * .125, d = min(sqrt(z * z + y * y), (l1 + l2) * .9985), ca = acos(clamp((l1 * l1 + d * d - l2 * l2) / (2. * l1 * d), -1., 1.)), co = 3.14159 - acos(clamp((l1 * l1 + l2 * l2 - d * d) / (2. * l1 * l2), -1., 1.)), cx = atan(z, y) + ca, m = uMv * w;
      float wj = smoothstep(j + .07, j - .05, p.y), wt = smoothstep(t + .05, t - .03, p.y);
      rx(p, n, vec3(q.x, t, q.z), m * wt * (cx - co + .95 * s * (1. - u))); rx(p, n, vec3(q.x, j, q.z), m * wj * co); rx(p, n, q, -m * cx);
    }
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
    /* o Guardião do Limiar (guardiao_limiar.js), um portal com corpo de gente: o queixo abre com a voz (uFala), a cabeça olha para baixo, as mãos
       ficam no chão e o braço direito se ergue e aponta (uGolpe). As regiões foram medidas por quem esculpiu (GUARDIAO-E-CEU.md) */
    guardiao: { h: 14, borda: [.40, .34, .86], ac: 1.15, luz: 1.75, mexe: `
      float ab = abs(p.x), ld = sign(p.x), lim = 3.95 + .2 * (6.8 - p.y);
      float capa = (p.z < -1.2 ? 1. : 0.) * (1. - smoothstep(lim, lim + .2, ab) * step(4.5, p.y));
      float br = smoothstep(2.95, 3.2, ab) * smoothstep(7.05, 6.5, p.y) * (1. - capa) * max(step(4.3, p.y), step(.6, p.z)) * step(2., p.y);
      float co = (p.z < -.85 && p.z > -2. && p.y > 9.6 && ab < 2.55) ? 1. : 0., cb = max(smoothstep(1.75, 1.45, ab) * smoothstep(9., 9.3, p.y) * step(-2.2, p.z), co), solta = step(12.9, p.y) * step(ab, 1.15) * co;
      float qx = step(ab, .70) * smoothstep(10.02, 9.96, p.y) * step(9.2, p.y) * step(-.78, p.z);
      rx(p, n, vec3(0., 9.95, -.6), qx * .36 * uFala); p.y += solta * (.10 + .09 * sin(uT * 1.1));
      rx(p, n, vec3(0., 9.3, -.9), cb * (.15 + .025 * sin(uT * .8) + .05 * uFala)); ry(p, n, vec3(0., 9.3, -.9), cb * (.10 * sin(uT * .43) + .16 * uGolpe));
      float dr = ld < 0. ? 1. : .10; rx(p, n, vec3(ld * 4., 7., -1.), br * (.50 + .025 * sin(uT * .9 + ld) - 1.22 * dr * uGolpe));
      float mt = capa * smoothstep(9.2, 1.2, p.y) * step(p.z, -1.3); p.z += (sin(uT * 1.15 + p.y * .7 + p.x * .5) * .16 - .10) * mt; p.x += sin(uT * .9 + p.y * .9) * .10 * mt;
      p += n * sin(uT * .95) * .022 * smoothstep(4.2, 7., p.y);` },
    /* marcha pesada; a capa voa; o braço da espada (lado direito da figura) desce no golpe */
    semrosto: { h: 4.45, volta: 2.35, borda: [.40, .20, .72], ac: .95, mexe: `
      float ld = sign(p.x), fr = smoothstep(-.42, -.12, p.z), pa = abs(p.x), pn = smoothstep(2.02, 1.72, p.y) * smoothstep(-.47, -.445, p.z) * smoothstep(.88, .79, pa) * max(smoothstep(.05, .16, pa), step(p.y, .55));
      perna(p, n, ld, vec3(ld * .4, 1.9, 0.), 1.02, .22, .705, pn);
      float cp = smoothstep(-.10, -.45, p.z) * smoothstep(3.3, .3, p.y); p.x += sin(uT * 2.1 + p.y * 1.9) * .12 * cp; p.z += (sin(uT * 1.7 + p.y * 2.2 + p.x) * .13 - uMv * .55 * smoothstep(3., 0., p.y)) * cp;
      float be = smoothstep(.72, .95, -p.x) * smoothstep(1.2, 1.6, p.y) * smoothstep(3.6, 3.2, p.y) * fr; rx(p, n, vec3(-.8, 3.1, 0.), be * uMv * -cos(uPasso) * .32);
      float bd = smoothstep(.72, 1.0, p.x) * smoothstep(1.4, 1.8, p.y) * fr; rx(p, n, vec3(.8, 3.1, 0.), bd * (1.75 * uGolpe - .35 * uMv - .12 + sin(uT * 1.5) * .04)); rz(p, n, vec3(.8, 3.1, 0.), bd * (-.28 * uGolpe));
      float al = smoothstep(1.7, 2.6, p.y); rx(p, n, vec3(0., 2.1, 0.), al * (.22 * uGolpe + .05 * uMv)); ry(p, n, vec3(0.), al * uMv * cos(uPasso) * .11); p.x += uMv * sin(uPasso) * .07 * smoothstep(0., 2., p.y); p.y -= uMv * queda(1.68, .705) * smoothstep(-.1, .25, p.y + (1. - cp)); p += n * sin(uT * 1.9) * .010 * al;` },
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
    devorador: { h: 3.97, voa: .22, borda: [.75, .18, .10], ac: 1.0, mexe: `
      float a = abs(p.x), as = smoothstep(.75, 1.05, a); float bt = sin(uT * (2.6 + 1.6 * uMv)); p.y += (a - .75) * as * bt * .55; p.z -= (a - .75) * as * (.12 * cos(uT * 2.6) + .25 * uMv); 
      float ca = smoothstep(1.7, .1, p.y) * step(a, 1.3); p.x += sin(uT * 2.3 + p.y * 2.6) * .28 * ca; p.z -= uMv * .7 * ca; float bc = smoothstep(1.7, 2.3, p.y) * smoothstep(1.1, .7, a); p.z += uGolpe * .95 * bc; p.y -= uGolpe * .25 * bc; p.y += bt * -.10;` },
    /* O Primeiro Irmão (livro II, cap. 11): "quatro braços, seis asas e um rosto sem boca. No centro do peito havia um coração negro". As
       asas batem em ondas (as de cima primeiro), os braços do alto descem com as correntes no golpe e o coração bate */
    primeiro: { h: 4.10, voa: .55, borda: [.62, .16, .24], ac: 1.05, luz: 1.5, mexe: `
      float a = abs(p.x), ld = sign(p.x), as = smoothstep(-.28, -.52, p.z) * smoothstep(.14, .55, a), fz = p.y * .55, bt = sin(uT * (1.9 + 1.2 * uMv) + fz);
      p.y += (a - .1) * as * bt * .30; p.z -= (a - .1) * as * (.16 * cos(uT * 1.9 + fz) + .22 * uMv - .30 * uGolpe);
      float cp = 1. - smoothstep(-.28, -.45, p.z), bu = cp * smoothstep(.48, .74, a) * smoothstep(2.30, 2.62, p.y), bi = cp * smoothstep(.44, .70, a) * smoothstep(2.42, 2.12, p.y);
      rx(p, n, vec3(ld * .56, 2.92, -.10), bu * (1.45 * uGolpe + sin(uT * 1.3 + ld) * .07)); rz(p, n, vec3(ld * .56, 2.92, -.10), bu * ld * -.24 * uGolpe);
      rx(p, n, vec3(ld * .48, 2.10, -.10), bi * (-.70 * uGolpe + sin(uT * 1.1 + ld * 2.) * .08));
      float sa = cp * smoothstep(1.55, .2, p.y) * smoothstep(.72, .5, a); p.x += sin(uT * 1.6 + p.y * 2.2) * .10 * sa; p.z += cos(uT * 1.3 + p.y * 2.) * .08 * sa - uMv * .55 * sa * sa;
      float cb = cp * smoothstep(3.05, 3.25, p.y) * smoothstep(.55, .35, a); ry(p, n, vec3(0., 0., -.1), cb * sin(uT * .6) * .22); rx(p, n, vec3(0., 3.05, -.1), cb * .22 * uGolpe);
      float co = exp(-dot(p - vec3(0., 2.55, .05), p - vec3(0., 2.55, .05)) * 9.); p += n * co * (.05 * pow(max(0., sin(uT * 3.6)), 6.)); p.z += uGolpe * .45 * smoothstep(1., 3.4, p.y);` },
    /* Caos (livro II, caps. 7 e 8): "um corpo de raízes e ossos, seis olhos no rosto". Flutua em raízes soltas; "não obedecia às regras":
       de vez em quando o corpo se parte em fatias por um instante e volta */
    caos: { h: 4.0, voa: .30, borda: [.55, .42, .26], ac: 1.1, luz: 1.35, mexe: `
      float a = abs(p.x), b = smoothstep(1.55, .1, p.y) * smoothstep(.95, .70, a); p.x += sin(uT * 1.5 + p.y * 2.6 + p.z * 1.5) * .17 * b; p.z += cos(uT * 1.25 + p.y * 2.2) * .13 * b - uMv * .75 * b * b;
      float bg = smoothstep(.62, .88, p.x) * smoothstep(3.0, 2.6, p.y); rx(p, n, vec3(.70, 2.45, -.25), bg * (-1.55 * uGolpe + sin(uT * 1.2) * .10)); rz(p, n, vec3(.70, 2.45, -.25), bg * (.30 * uGolpe + sin(uT * .9) * .05));
      float be = smoothstep(.62, .88, -p.x); p.y += be * sin(uT * 1.4) * .08; p.z += be * uGolpe * .30;
      float cb = max(smoothstep(.02, .22, p.z) * smoothstep(1.95, 2.15, p.y), smoothstep(2.95, 3.15, p.y)) * smoothstep(.95, .75, a); ry(p, n, vec3(0., 0., -.35), cb * sin(uT * .55) * .24); rx(p, n, vec3(0., 2.6, -.35), cb * (.26 * uGolpe + sin(uT * .8) * .05));
      float cs = smoothstep(.25, .0, abs(p.y - 1.95) - .45) * smoothstep(.8, .5, a); p += n * sin(uT * 1.7) * .022 * cs;
      float fa = step(.93, fract(sin(floor(uT * 7.) * 12.9898) * 43758.5)), fx = fract(sin(floor(p.y * 5.) * 78.233 + floor(uT * 7.)) * 43758.5) - .5; p.x += fa * fx * .55; p.z += fa * fx * .25;` },
  };

  /* ---- 24/12: os monstros comuns, na versão leve que o outro Claude fez (2.500 triângulos, texturas de 512). 'comum': sem sombra no celular */
  Object.assign(F, {
    /* cinza-arroxeada, boca cheia de dentes: anda em onda e dá o bote */
    larva: { comum: 1, h: 1.16, borda: [.46, .22, .72], ac: .95, mexe: `
      float s = p.z, on = sin(uPasso * 1.5 - s * 3.6), am = .30 + .70 * uMv; p.y += max(0., on) * .10 * am * smoothstep(1.2, .35, abs(s)); p.x += sin(uPasso * .75 - s * 2.6) * .07 * am; p.z += on * .035 * am;
      float cb = smoothstep(.15, .85, s); p.y += (sin(uT * 1.6) * .035 + .10 * uGolpe) * cb; p.z += uGolpe * .38 * cb; p.x += sin(uT * 1.05) * .045 * cb; p += n * sin(uT * 2.4 + s * 3.) * .010;` },
    /* as pontas das raízes dão passos em volta do olho; no golpe o corpo tomba para a frente */
    raiz: { comum: 1, h: 1.91, borda: [.55, .20, .12], ac: 1.1, mexe: `
      float r = length(p.xz), pe = smoothstep(.45, 1.1, r) * smoothstep(1.2, .2, p.y), f = sin(uPasso * 1.4 + atan(p.x, p.z) * 3.); p.y += max(0., f) * .17 * pe * (.10 + .90 * uMv); p.xz *= 1. + f * .06 * pe * (.2 + .8 * uMv);
      float al = smoothstep(.5, 1.6, p.y); p.x += sin(uT * 1.3 + p.y * 1.5) * .05 * al; p.z += (sin(uT * 1.1) * .04 + uGolpe * .46) * al; p.y -= uGolpe * .16 * al; p += n * sin(uT * 1.8) * .008;` },
    /* alma de manto roxo: flutua, o pano ondula e as mãos avançam */
    eco: { comum: 1, h: 1.96, voa: .28, borda: [.48, .28, .90], ac: 1.0, mexe: `
      float b = smoothstep(1.35, .1, p.y); p.x += sin(uT * 2.0 + p.y * 3.2 + p.z * 2.) * .075 * b; p.z += cos(uT * 1.6 + p.y * 3.) * .06 * b - uMv * .34 * b * b;
      float br = smoothstep(.12, .36, p.z) * smoothstep(.80, .95, p.y) * smoothstep(1.50, 1.38, p.y); p.z += br * uGolpe * .30; p.y += br * (uGolpe * .24 + sin(uT * 1.9 + sign(p.x)) * .035);
      float cb = smoothstep(1.35, 1.6, p.y); rx(p, n, vec3(0., 1.35, 0.), cb * (.22 * uGolpe + sin(uT * 1.3) * .05)); ry(p, n, vec3(0.), cb * sin(uT * .8) * .14); rx(p, n, vec3(0., 1., 0.), uMv * .10);` },
    /* cristal vivo: gira sem parar, as pontas respiram e se abrem no golpe */
    fragmento: { comum: 1, h: 1.64, voa: .42, borda: [.10, .75, .80], ac: 1.05, mexe: `
      vec3 c = vec3(0., .82, 0.), d = p - c; float l = length(d); p += d * (.06 * sin(uT * 2.2 + l * 4.) + .42 * uGolpe) * smoothstep(.22, .75, l); ry(p, n, c, uT * (.7 + .0 * uMv) + uGolpe * 1.6); rz(p, n, c, sin(uT * .9) * .14); rx(p, n, c, .22 * uMv);` },
    /* armadura rachada: marcha, a capa voa e o braço da espada (lado +x) desce no golpe */
    sentinela: { comum: 1, h: 2.46, volta: 1.30, borda: [.42, .22, .75], ac: 1.0, mexe: `
      float ld = sign(p.x), a = abs(p.x), f = ld > 0. ? 0. : 3.1416, fr = smoothstep(-.30, -.16, p.z), pn = smoothstep(1.14, .94, p.y) * smoothstep(-.262, -.244, p.z) * smoothstep(.56, .48, a) * max(smoothstep(.03, .10, a), step(p.y, .55));
      perna(p, n, ld, vec3(ld * .2, 1.06, 0.), .56, .13, .39, pn); float cp = smoothstep(-.16, -.32, p.z) * smoothstep(1.75, .2, p.y); p.x += sin(uT * 2.3 + p.y * 3.2) * .07 * cp; p.z += (sin(uT * 1.9 + p.y * 3.6 + p.x * 2.) * .07 - uMv * .34 * smoothstep(1.6, 0., p.y)) * cp;
      float be = smoothstep(.44, .60, -p.x) * smoothstep(.45, .65, p.y) * smoothstep(1.62, 1.42, p.y) * fr; rx(p, n, vec3(-.5, 1.5, -.1), be * uMv * -cos(uPasso) * .36);
      float bd = smoothstep(.48, .66, p.x) * smoothstep(.75, .95, p.y) * fr; rx(p, n, vec3(.5, 1.5, -.1), bd * (1.55 * uGolpe - .28 * uMv - .08 + sin(uT * 1.5) * .04)); rz(p, n, vec3(.5, 1.5, -.1), bd * -.25 * uGolpe);
      float al = smoothstep(.95, 1.4, p.y); rx(p, n, vec3(0., 1.1, -.1), al * (.24 * uGolpe + .05 * uMv)); ry(p, n, vec3(0.), al * uMv * cos(uPasso) * .12); p.x += uMv * sin(uPasso) * .035 * smoothstep(0., 1., p.y); p.y -= uMv * queda(.93, .39) * smoothstep(-.06, .12, p.y + (1. - cp)); p += n * sin(uT * 1.9) * .006 * al;` },
    /* pescoço que sai do chão e uma boca enorme: abre no golpe e morde */
    verme: { comum: 1, h: 1.43, borda: [.30, .42, .12], ac: 1.0, mexe: `
      float cb = smoothstep(-.45, .5, p.z); p.x += sin(uPasso * 1.2 - p.z * 2.4) * .10 * (.4 + .6 * uMv); p.y += (sin(uT * 1.7) * .045 + abs(sin(uPasso)) * .07 * uMv) * cb;
      float q = smoothstep(.36, .56, p.z), ci = smoothstep(.74, .86, p.y), ab = .06 + .06 * sin(uT * 2.1) + .40 * uGolpe; rx(p, n, vec3(0., .80, .36), q * (ci * -ab * .62 + (1. - ci) * ab * .75)); p.z += uGolpe * .46 * cb; p.y -= uGolpe * .08 * cb;` },
    /* autômato redondo de quatro patas: elas se alternam e o corpo balança */
    esfera: { comum: 1, h: 1.43, borda: [.50, .24, .85], ac: 1.05, mexe: `
      float pe = smoothstep(.80, .35, p.y) * smoothstep(.34, .46, length(p.xz)), f = uPasso * 1.7 + (p.x * p.z > 0. ? 0. : 3.1416); p.y += max(0., sin(f)) * .13 * pe * uMv; p.z += cos(f) * .11 * pe * uMv;
      float es = 1. - pe; ry(p, n, vec3(0.), es * sin(uT * .9) * .18 * (1. - uMv)); p.y += (sin(uT * 2.2) * .03 + abs(sin(uPasso * 1.7)) * .03 * uMv - uGolpe * .12) * es; p.z += uGolpe * .24 * es;` },
    /* pedra de quatro braços, uma arma em cada mão */
    soldado: { comum: 1, h: 2.57, volta: 1.30, borda: [.60, .34, .12], ac: 1.1, mexe: `
      float ld = sign(p.x), a = abs(p.x), f = ld > 0. ? 0. : 3.1416, pn = smoothstep(.96, .84, p.y) * smoothstep(.56, .48, a) * max(smoothstep(.30, .20, p.z), step(p.y, .24)) * max(smoothstep(.05, .11, a), step(p.y, .42));
      float ps = sin(uPasso + f), bq = exp(-7. * fract(uPasso / 3.14159)) * uMv; perna(p, n, ld, vec3(ld * .24, .92, -.1), .47, .15, .39, pn);
      float bc = smoothstep(.46, .62, a) * smoothstep(1.24, 1.38, p.y); rx(p, n, vec3(ld * .5, 1.35, -.1), bc * (1.30 * uGolpe * (ld > 0. ? 1. : .62) - .10 * uMv + sin(uT * 1.4 + ld) * .05));
      float bb = smoothstep(.40, .55, a) * smoothstep(1.30, 1.16, p.y) * smoothstep(.30, .50, p.y); rx(p, n, vec3(ld * .45, 1.15, -.1), bb * (uMv * cos(uPasso + f) * .34 - .60 * uGolpe));
      float al = smoothstep(.85, 1.2, p.y); rx(p, n, vec3(0., .95, -.1), al * (.18 * uGolpe + .07 * uMv + .05 * bq)); ry(p, n, vec3(0., 0., -.1), al * uMv * cos(uPasso) * .13); rz(p, n, vec3(0., .9, 0.), al * uMv * sin(uPasso) * .045);
      p.x += uMv * sin(uPasso) * .05 * smoothstep(0., .9, p.y); p.y -= uMv * queda(.77, .39) + bq * .035 * al;   /* o peso cai no pé que chega */` },
    /* serpente de asas de cristal: bate as asas e nada no ar */
    servo: { comum: 1, h: 1.89, voa: .55, borda: [.45, .70, .95], ac: 1.0, mexe: `
      float a = abs(p.x), as = smoothstep(.10, .45, a) * smoothstep(.62, .85, p.y), bt = sin(uT * 6.); rz(p, n, vec3(sign(p.x) * .06, .62, 0.), -sign(p.x) * as * (.34 + .36 * bt)); p.y += bt * -.05;
      p.x += sin(uT * 2.2 - p.z * 2.6) * .11 * (1. - as); p.y += sin(uT * 2.0 - p.z * 2.2) * .06 * (1. - as); float cb = smoothstep(.5, 1.1, p.z) * (1. - as); p.z += uGolpe * .30 * cb; p.y -= uGolpe * .16 * cb;` },
  });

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
      sh.vertexShader = (D.parte ? 'attribute vec4 _parte;\n' : '') + GLSL + `void mexe(inout vec3 p, inout vec3 n){ ${D.mexe} }\n` + sh.vertexShader.replace('#include <beginnormal_vertex>', 'vec3 pM = position, nM = normal; mexe(pM, nM); vec3 objectNormal = nM;').replace('#include <begin_vertex>', 'vec3 transformed = pM;');
      sh.fragmentShader = 'uniform float uPulso, uDor, uSat; uniform vec3 uBorda, uTom, uBri;\n' + sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>\n { float l0 = dot(diffuseColor.rgb, vec3(.3, .59, .11)); diffuseColor.rgb = mix(vec3(l0), diffuseColor.rgb, uSat) * uTom * ${(D.luz || (D.comum ? 2.1 : 1.45)).toFixed(2)}; }`).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance *= uPulso * uBri;')
        .replace('#include <output_fragment>', '{ float fr = 1. - saturate(abs(dot(normalize(vViewPosition), normalize(normal)))); outgoingLight += uBorda * pow(fr, 3.6) * .24; outgoingLight += vec3(.85, .30, .22) * uDor * (.30 + fr); }\n#include <output_fragment>'); };
    m.customProgramCacheKey = () => 'criatura' + nome; return m;
  }
  const novoU = (D, V = {}) => ({ uTom: { value: new THREE.Vector3(...(V.tom || [1, 1, 1])) }, uBri: { value: new THREE.Vector3(...(V.bri || [1, 1, 1])) }, uSat: { value: V.sat ?? (D.comum ? 1.05 : .82) }, uT: { value: 0 }, uPasso: { value: 0 }, uMv: { value: 0 }, uGolpe: { value: 0 }, uCai: { value: 0 }, uFala: { value: 0 }, uPulso: { value: 1 }, uDor: { value: 0 }, uBorda: { value: new THREE.Color(...(V.borda || D.borda)) } });

  // ---------------- pendurar no bicho: r.g, r.h e r.anim, como os outros modelos (modelos3d.js)
  function pendura(nome, type, r, H, antigo, V = {}) {
    const D = F[nome], k = H / D.h, u = novoU(D, V), corpo = new THREE.Group(), ph = Math.random() * 10; r.g.add(corpo); r.m3 = true; r.mats = []; r.body = corpo; r.u = u; r.h = H + (D.voa || 0) * k * .5; let malha = null, ult = null, passo = ph, mv = 0, fora = false, velho = null, ax = null, az = 0;
    r.g.addEventListener('removed', () => { fora = true; if (malha) malha.material.dispose(); });
    /* enquanto baixa, o modelo de antes */
    const espera = setTimeout(() => { if (malha || fora || !antigo) return; velho = { g: new THREE.Group() }; try { antigo(type, velho); r.g.add(velho.g); } catch (e) { velho = null; } }, 500);
    carrega(nome).then(X => { clearTimeout(espera); if (fora) return; if (velho) { r.g.remove(velho.g); velho = null; } malha = new THREE.Mesh(X.geo, material(nome, X, u)); malha.castShadow = !D.comum || !TOUCH; malha.scale.set(k, k, k * (V.z || 1)); if (!D.comum) malha.userData._nc = false; corpo.add(malha); }).catch(() => { });
    r.anim = (m, time) => {
      const dt = ult === null ? 0 : Math.min(.1, time - ult); ult = time; if (velho && velho.anim) velho.anim(m, time); const sw = Math.min(1, m.swing || 0); mv += ((m.moving ? 1 : 0) - mv) * Math.min(1, dt * 6);
      /* quem tem pernas (volta: quanto o corpo anda numa volta de dois passos) anda pelo chão que percorreu: o pé não escorrega, e quem é grande dá passos lentos */
      if (D.volta) { const an = ax === null ? 0 : Math.hypot(m.x - ax, m.z - az), p0 = passo; ax = m.x; az = m.z; if (an < 2) passo += 6.28318 * an / (D.volta * k * (r.g.scale.x || 1)); if (V.peso && mv > .5 && Math.floor(passo / PI) !== Math.floor(p0 / PI)) pisada(m, r, k, Math.floor(passo / PI) % 2 ? -1 : 1); }
      else passo += dt * (1.2 + (D.h > 5 ? 3.2 : 4.6) * mv);
      u.uT.value = (time + ph) % 1000; u.uPasso.value = passo; u.uMv.value = mv; u.uGolpe.value = Math.sin(sw * PI) * (sw > .5 ? 1 : .96); /* 25/12: a dor pisca, não fica acesa (no automático o Gigante passava a luta inteira rosa e branco) */ if (m.flash > 0 && !(r.dorT > time)) { const ch = m.d && (m.d.boss || m.d.mini); u.uDor.value = ch ? .3 : .8; r.dorT = time + (ch ? .6 : .26); } else u.uDor.value = Math.max(0, u.uDor.value - dt * 5); u.uPulso.value = D.ac * (.82 + .22 * Math.sin(time * 2 + ph) + .8 * u.uGolpe.value);
      corpo.position.y = D.voa ? (D.voa + Math.sin(time * 1.6 + ph) * .14) * k : D.afunda ? -D.afunda * H * (1 - .25 * mv) : D.mergulha ? -(m.fundo || 0) * H * 1.06 : 0;
    };
    return r;
  }
  /* no lugar de quem já existia: { tipo do jogo: escultura } */
  const DE = { fd_rei: 'reivazio', fd_gigante: 'gigante', guardiao: 'semrosto', larvaMae: 'larvamae', ch_seisasas: { f: 'primeiro', H: 8.9 },   /* a Sombra de Seis Asas (Capítulo I) é a criatura do cap. 11 do livro II */
    pompom: 'larva', zunzum: 'eco', fungolino: 'raiz', esfera: 'fragmento', sentinela: 'sentinela',   /* mesmos personagens, mesmos nomes */
    larva: { f: 'larva', tom: [.82, .92, 1.25], bri: [.8, 1.1, 1.6], z: 1.22 }, verme: 'verme', raizNegra: { f: 'raiz', sat: .30, tom: [.58, .54, .60], bri: [2.2, 1.0, .4], borda: [1., .32, .10] }, ecoCinza: { f: 'eco', sat: .10, tom: [1.55, 1.36, 1.22], bri: [2.2, .95, .25], borda: [1., .42, .12] } };   /* a carta deles já era esta escultura */
  /* espécies novas (24/12), do universo do Rone: { tipo: [escultura, altura] } */
  const NOVOS = { esferica: ['esfera', 1.9], vermeDentes: ['verme', 1.75], servoPrimeiro: ['servo', 2.5], ch_caos: ['caos', 6.4], ch_devorador: ['devorador', 8.8] };
  const escultura = t => { const d = DE[t] || (NOVOS[t] && NOVOS[t][0]); return d && (d.f || d); };
  function troca(tipo, V) {
    const nome = V.f || V;
    const alt = {}, antigo = (type, r) => Modelos3D.mob(type, r, '_antes_' + tipo);
    /* guarda o modelo de antes com outro nome, para servir de espera */
    for (const K of ['CAV', 'GOMOS']) if (Modelos3D[K][tipo]) Modelos3D[K]['_antes_' + tipo] = Modelos3D[K][tipo]; if (Modelos3D.R[tipo]) Modelos3D.R['_antes_' + tipo] = Modelos3D.R[tipo];
    Modelos3D.registra(tipo, { float: !!F[nome].voa, faz: (type, r) => { const H = V.H || alt[type] || (alt[type] = medida(type, tipo));   /* H: altura dita na lista (chefe dos Capítulos) */ return pendura(nome, type, r, H, antigo, V.f ? V : {}); } });
  }
  /* a altura que o bicho já tinha no jogo (a vida, a etiqueta e o alcance continuam iguais) */
  function medida(type, t) { try { const q = { g: new THREE.Group() }; Modelos3D.mob(type, q, '_antes_' + t); const h = q.h; q.g.removeFromParent(); return Math.max(F[escultura(t)].comum ? .9 : 1.6, h * (ALT[t] || 1)); } catch (e) { return F[escultura(t)].h; } }
  const ALT = { fd_gigante: 1.25, fd_rei: 1.08, guardiao: 1.1, larvaMae: 1.15 };
  for (const [t, n] of Object.entries(DE)) if (typeof Modelos3D !== 'undefined') troca(t, n);
  for (const [t, [n, h]] of Object.entries(NOVOS)) if (typeof Modelos3D !== 'undefined') Modelos3D.registra(t, { float: !!F[n].voa, h, faz: (type, r) => pendura(n, type, r, h * (type.startsWith('alfa_') ? 1.6 : 1), null) });
  /* baixa com calma depois que o jogo abriu, para o chefe já aparecer pronto */
  setTimeout(function calma() { if (typeof running === 'undefined' || !running) return void setTimeout(calma, 4000); setTimeout(() => ['semrosto', 'larvamae'].forEach((n, i) => setTimeout(() => carrega(n).catch(() => { }), i * 3000)), 12000); }, 4000);
  /* o pé de pedra que chega: baque, poeira e um tremor pequeno para quem está perto */
  function pisada(m, r, k, ld) {
    const d = Math.hypot(m.x - P.x, m.z - P.z); if (d > 26) return; const e = k * (r.g.scale.x || 1), f = r.g.rotation.y, x = m.x + Math.cos(f) * ld * .24 * e + Math.sin(f) * .38 * e, z = m.z - Math.sin(f) * ld * .24 * e + Math.cos(f) * .38 * e, y = r.g.position.y;
    TREMOR = Math.max(TREMOR, .16 * (1 - d / 26)); try { Som.toca('terra', { x: m.x, z: m.z, vol: .34, tom: .8, alcance: 28, perto: 6 }); } catch (er) { }
    for (let i = 0; i < (TOUCH ? 2 : 4); i++) try { VFX.particle(new THREE.Vector3(x + (Math.random() - .5) * .5 * e, y + .12, z + (Math.random() - .5) * .5 * e), 0xa89c88, { map: VFX.T.smoke, size: .5 * e, grow: 1.5, speed: .9, op: .34, life: .6 }); } catch (er) { }
  }
  /* troca o corpo de um bicho que já nasceu (chefes de masmorra: o tipo dele, a vida e a rede continuam iguais) */
  function vestir(m, nome, H, V) { const r = { g: new THREE.Group(), mats: [] }; pendura(nome, 'chefe', r, H, null, V); r.g.position.copy(m.model.g.position); r.g.rotation.copy(m.model.g.rotation); scene.remove(m.model.g); scene.add(r.g); m.model = r; return r; }
  return { F, DE, NOVOS, escultura, vestir, punho, carrega, pendura, material, novoU, troca, BASE };
})();
