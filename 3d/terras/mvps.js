// =====================================================================
//  ⚔️ Os dez chefes das Terras: o corpo (quem anda, quem flutua, quem mergulha) e os golpes. Quem são, a hora e o prêmio: ../terras_mvp.js.
//   - Tudo sai do RELÓGIO: a luta é cortada em voltas de 9,2 s. Em cada volta ele vai a um ponto do lugar (sorteado pelo número da volta) e dá um golpe da lista dele. Como o
//     número é o mesmo em todos os aparelhos, todo mundo vê o mesmo chefe no mesmo lugar, fazendo a mesma coisa, sem passar pela internet.
//   - O chão vermelho (sinal) é desenhado por cima do relevo. Formas: roda, anel, cone, faixa; e a onda, que anda e tem vãos por onde se passa.
//     Mais quatro coisas: PARE (quem se mexe apanha), PUXA (arrasta para perto), SALVO (só o círculo aceso escapa) e MERGULHO (some e sai em outro ponto).
//   - Enquanto fala, a guarda dele fica aberta: os golpes valem quase o dobro.
//   - Golpe novo: uma linha em G. B.em(segundos, função) marca quando o sinal nasce; B.mira() vira para o alvo da volta.
// =====================================================================
'use strict';
const TerrasMvps = (() => {
  const { sin, cos, PI, min, max, abs, hypot, atan2, floor, ceil } = Math, T2 = PI * 2, lerp = (a, b, t) => a + (b - a) * t, suave = t => t * t * (3 - 2 * t), dAng = (a, b) => atan2(sin(a - b), cos(a - b)), C = 9.2, ANDA = 1.9;
  const sorte = n => { let h = (n * 2654435761) >>> 0; h ^= h >>> 15; h = Math.imul(h, 2246822519) >>> 0; h ^= h >>> 13; h = Math.imul(h, 3266489917) >>> 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

  // ================================================================ os corpos (mesmo motor do ../criaturas.js; medidas da escultura, em metros)
  /* uFala aqui é o preparo: 0 a 1 enquanto o chão está vermelho. uGolpe é a batida */
  Object.assign(Criaturas3D.F, {
    mvp_sentinela: { h: 3.4, volta: 1.85, borda: [.46, .26, .86], ac: 1.05, mexe: `
      float ld = sign(p.x), pa = abs(p.x), pr = uFala * (1. - uGolpe);
      float fita = step(.33, p.z) * step(.45, p.y) * step(pa, .17) * step(p.y, 1.75), pn = smoothstep(1.62, 1.34, p.y) * smoothstep(-.30, -.20, p.z) * smoothstep(.56, .46, pa) * max(smoothstep(.04, .12, pa), step(p.y, .5)) * (1. - fita);
      perna(p, n, ld, vec3(ld * .28, 1.5, 0.), .84, .2, .55, pn); p.z += fita * (uMv * .10 + .03 * sin(uT * 1.9 + p.y * 3.)) * smoothstep(1.7, .6, p.y);
      float cp = smoothstep(-.16, -.34, p.z) * smoothstep(2.55, .3, p.y); p.x += sin(uT * 2.0 + p.y * 2.3) * .09 * cp; p.z += (sin(uT * 1.6 + p.y * 2.6 + p.x * 2.) * .09 - uMv * .48 * smoothstep(2.3, 0., p.y)) * cp;
      float bd = smoothstep(-.48, -.64, p.x) * smoothstep(2.95, 2.6, p.y) * step(-.3, p.z), bl = smoothstep(.50, .66, p.x) * smoothstep(2.85, 2.5, p.y) * step(-.3, p.z);
      rx(p, n, vec3(-.62, 2.62, 0.), bd * (-2.0 * pr - .22 * uMv - .04 * uGolpe)); rz(p, n, vec3(-.62, 2.62, 0.), bd * .28 * pr); rx(p, n, vec3(.62, 2.6, 0.), bl * (uMv * -cos(uPasso) * .20 + .04 * sin(uT * 1.2) - .42 * pr));
      float cr = smoothstep(2.72, 2.88, p.y) * smoothstep(.42, .32, pa); ry(p, n, vec3(0., 0., -.05), cr * sin(uT * .6) * .35); p += n * cr * .03 * sin(uT * 3.2);
      float al = max(smoothstep(1.5, 2.1, p.y), bd); rx(p, n, vec3(0., 1.6, 0.), al * (.24 * uGolpe - .10 * pr + .05 * uMv)); ry(p, n, vec3(0.), al * uMv * cos(uPasso) * .09);
      p.x += uMv * sin(uPasso) * .05 * smoothstep(0., 1.5, p.y); p.y -= uMv * queda(1.3, .55) * smoothstep(-.06, .2, p.y + (1. - cp));` },
    mvp_futuro: { h: 3.6, parte: 1, volta: 1.55, borda: [.62, .58, .74], ac: 1.1, mexe: `
      float ld = sign(p.x), pa = abs(p.x), pr = uFala * (1. - uGolpe), ca = smoothstep(-.30, -.55, p.z) * smoothstep(1.75, 1.25, p.y) * smoothstep(.62, .48, pa);
      float pn = smoothstep(1.30, 1.08, p.y) * smoothstep(-.46, -.34, p.z) * smoothstep(.05, .14, pa) * (1. - ca) * (1. - _parte.x); float tg = step(.38, p.z) * step(pa, .24) * step(.4, p.y) * step(p.y, 1.36); perna(p, n, ld, vec3(ld * .45, 1.2, 0.), .70, .2, .46, pn * (1. - tg));
      p.z += tg * (.05 * uMv + .03 * sin(uT * 2. + p.y * 3.)) * smoothstep(1.35, .6, p.y);
      float d = max(0., -p.z - .3); p.x += ca * (sin(uT * 1.3 - d * 1.9) * .20 + sin(uPasso) * .14 * uMv + .9 * pr * sin(uT * 7. - d * 2.) * .25) * d; p.y += ca * d * .22 * (pr + uGolpe);
      float br = _parte.x; rx(p, n, vec3(ld * .95, 2.35, 0.), br * (-1.55 * pr - .30 * uGolpe + uMv * (ld > 0. ? 1. : -1.) * cos(uPasso) * .28 + .05 * sin(uT * 1.2 + ld)));
      float cb = smoothstep(2.2, 2.45, p.y) * smoothstep(.74, .6, pa) * smoothstep(-.25, .05, p.z); rx(p, n, vec3(0., 2.5, -.1), cb * (.26 * uGolpe - .16 * pr)); ry(p, n, vec3(0., 0., -.1), cb * sin(uT * .5) * .16);
      float al = max(smoothstep(1.2, 1.8, p.y), br); rx(p, n, vec3(0., 1.3, 0.), al * (.26 * uGolpe - .08 * pr + .06 * uMv)); ry(p, n, vec3(0.), al * uMv * cos(uPasso) * .11); p.x += uMv * sin(uPasso) * .06 * smoothstep(0., 1.2, p.y); p.y -= uMv * queda(1.0, .46) * smoothstep(-.05, .2, p.y + ca); p += n * sin(uT * 1.7) * .012 * al;` },
    mvp_arauto: { h: 4.0, volta: 1.95, borda: [.44, .26, .95], ac: 1.15, mexe: `
      float ld = sign(p.x), pa = abs(p.x), pr = uFala * (1. - uGolpe);
      float pn = smoothstep(1.78, 1.50, p.y) * smoothstep(.78, .70, pa) * max(smoothstep(.04, .12, pa), step(p.y, .5)); perna(p, n, ld, vec3(ld * .45, 1.62, 0.), .95, .22, .58, pn);
      float bu = smoothstep(.96, 1.12, pa) * smoothstep(2.02, 2.3, p.y), bb = smoothstep(.72, .86, pa) * smoothstep(2.25, 2.05, p.y) * smoothstep(1.0, 1.2, p.y);
      rx(p, n, vec3(ld * .92, 2.75, 0.), bu * (-.62 * pr + 1.35 * uGolpe + .06 * sin(uT * 1.3 + ld))); rz(p, n, vec3(ld * .92, 2.75, 0.), bu * ld * (.16 * pr + .05 * sin(uT * 1.1)));
      rx(p, n, vec3(ld * .74, 2.05, -.05), bb * (-.85 * uGolpe + .30 * pr + .09 * sin(uT * 1.5 + ld * 2.) + uMv * ld * cos(uPasso) * .16)); 
      float al = max(smoothstep(1.6, 2.2, p.y), bb); rx(p, n, vec3(0., 1.7, 0.), al * (.24 * uGolpe - .08 * pr + .05 * uMv)); ry(p, n, vec3(0.), al * uMv * cos(uPasso) * .10); float cr = smoothstep(3.05, 3.4, p.y) * smoothstep(.7, .5, pa); rx(p, n, vec3(0., 3., 0.), cr * (.20 * uGolpe + .04 * sin(uT)));
      p += n * (.5 + .5 * sin(uT * 2.3 + p.y * 3. + pa * 5.)) * .018 * (1. + 2. * pr); p.x += uMv * sin(uPasso) * .06 * smoothstep(0., 1.6, p.y); p.y -= uMv * queda(1.4, .58) * smoothstep(-.06, .2, p.y);` },
    mvp_ceifador: { h: 4.2, voa: .05, borda: [.74, .22, .46], ac: 1.15, mexe: `
      float ld = sign(p.x), pa = abs(p.x), pr = uFala * (1. - uGolpe);
      float lam = smoothstep(-.14, .02, p.z - (.25 + (3.55 - p.y) * .50)) * smoothstep(1.05, 1.2, pa) * step(p.y, 3.75) * step(1.7, p.y), som = max(smoothstep(3.25, 3.5, p.y) * smoothstep(.5, .75, pa) * max(smoothstep(-.10, -.22, p.z), smoothstep(1.22, 1.36, pa)), lam);
      rx(p, n, vec3(ld * .55, 3.35, -.6), som * (-.55 * pr + .95 * uGolpe + .05 * sin(uT * 1.2 + ld))); rz(p, n, vec3(ld * .55, 3.35, -.6), som * ld * (.16 * pr - .22 * uGolpe + .04 * sin(uT * .9)));
      float lm = .72 + .30 * smoothstep(2.0, 1.4, p.y), br = smoothstep(lm, lm + .16, pa) * smoothstep(3.0, 2.6, p.y) * (1. - lam) * (1. - som); rx(p, n, vec3(ld * .72, 2.9, 0.), br * (-.34 * pr + .18 * uGolpe + .05 * sin(uT * 1.1 + ld))); p.x += br * smoothstep(1.9, .4, p.y) * sin(uT * 1.9 + p.y * 3.) * .07;
      float sa = smoothstep(1.95, .25, p.y) * (1. - br) * smoothstep(1.15, 1.0, pa), pe = smoothstep(.45, .1, p.y) * smoothstep(.46, .40, pa); p.x += sin(uT * 1.7 + p.y * 2.6 + p.z * 2.) * .07 * sa * (1. - pe); p.z += (cos(uT * 1.4 + p.y * 2.4 + p.x * 2.) * .06 - uMv * .34 * sa) * sa * (1. - pe) + pe * uMv * ld * sin(uPasso) * .22; p.y += pe * uMv * max(0., cos(uPasso) * ld) * .12;
      float cb = smoothstep(3.25, 3.4, p.y) * smoothstep(.62, .5, pa) * smoothstep(-.3, -.1, p.z); ry(p, n, vec3(0.), cb * sin(uT * .5) * .20); float al = max(smoothstep(1.9, 2.5, p.y), br); rx(p, n, vec3(0., 2., 0.), al * (.16 * uGolpe - .07 * pr + .05 * uMv));
      float pt = exp(-dot(p - vec3(0., 2.65, .3), p - vec3(0., 2.65, .3)) * 7.); p += n * pt * .04 * sin(uT * 2.6);` },
    mvp_reipedra: { h: 4.4, parte: 1, volta: 1.30, borda: [.60, .56, .36], ac: 1.2, mexe: `
      float ld = sign(p.x), pa = abs(p.x), pr = uFala * (1. - uGolpe), f = uPasso + (ld > 0. ? 0. : 3.14159), pe = smoothstep(1.02, .92, p.y) * smoothstep(1.02, .97, pa); p.y += pe * uMv * max(0., sin(f)) * .24; p.z += pe * uMv * cos(f) * .30;
      float bg = _parte.x, bp = _parte.y;
      rx(p, n, vec3(ld * 1.25, 2.9, -.05), bg * (-2.15 * pr - .35 * uGolpe + uMv * ld * cos(uPasso) * .16 + .03 * sin(uT + ld))); rx(p, n, vec3(ld * .95, 2.2, 0.), bp * (-.55 * pr + .25 * uGolpe + .05 * sin(uT * 1.3 + ld)));
      float al = max(smoothstep(1.2, 1.9, p.y), max(bg, bp)); rx(p, n, vec3(0., 1.3, 0.), al * (.30 * uGolpe - .12 * pr + .05 * uMv)); rz(p, n, vec3(0., 1., 0.), al * uMv * sin(uPasso) * .05); float cb = smoothstep(3.15, 3.3, p.y) * smoothstep(.55, .45, pa); ry(p, n, vec3(0.), cb * sin(uT * .4) * .18);
      p.y -= uMv * abs(cos(uPasso)) * .05 * smoothstep(.9, 1.3, p.y) + .10 * uGolpe * al;` },
    mvp_mao: { h: 6.0, volta: 2.6, borda: [.36, .32, .95], ac: 1.25, mexe: `
      float pr = uFala * (1. - uGolpe), y0 = p.y, i = p.x < -.95 ? 0. : p.x < -.05 ? 1. : p.x < .75 ? 2. : 3., xk = i < .5 ? -1.1 : i < 1.5 ? -.45 : i < 2.5 ? .42 : 1.1, solto = step(p.x, -1.62) * step(1.1, p.y) * step(p.y, 2.95), dd = smoothstep(3.0, 2.5, p.y) * (1. - solto), f = sin(uPasso * 1.0 + i * 1.57);
      rx(p, n, vec3(xk, 2.75, .45), dd * (-.34 * max(0., f) * uMv - .40 * pr + .05 * sin(uT * 1.4 + i * 1.3))); p.y += dd * max(0., f) * .30 * uMv + solto * .14 * sin(uT * 1.2);
      float k = smoothstep(4.9, 3.4, y0); p.y += k * (1.15 * pr - .10 * uGolpe + .06 * sin(uT * .9)); p.z += k * (.45 * uGolpe - .55 * pr); p.x += k * sin(uT * .6) * .10; p.xz *= 1. + .12 * uGolpe * dd; float fr = smoothstep(4.5, 5.0, y0) * smoothstep(.55, 1.0, abs(p.x)); p.y += fr * .05 * sin(uT * 1.5 + p.x * 2.5); p += n * .02 * sin(uT * 2.1 + y0 * 2.);` },
    /* a serpente sai da água: o pescoço balança, o dorso sobe e desce, a boca abre no preparo e fecha no bote. Entre um golpe e outro ela mergulha */
    mvp_ondas: { h: 6.0, mergulha: 1, borda: [.20, .74, .78], ac: 1.25, mexe: `
      float pr = uFala * (1. - uGolpe), nk = smoothstep(.2, 4.6, p.y) * smoothstep(-2.1, -1.6, p.z), dor = smoothstep(-1.7, -2.3, p.z), jw = smoothstep(.06, -.06, p.y - (4.25 - .38 * (p.z - .3))) * smoothstep(.15, .45, p.z) * step(3.2, p.y);
      rx(p, n, vec3(0., 4.3, .2), jw * (.26 * pr - .30 * uGolpe + .05 * sin(uT * 1.3))); float cb = smoothstep(3.5, 4.2, p.y) * smoothstep(-.7, -.2, p.z); rx(p, n, vec3(0., 4.2, -.2), cb * (-.18 * pr + .10 * uGolpe + .05 * sin(uT * .9))); ry(p, n, vec3(0., 0., -.2), cb * sin(uT * .6) * .22);
      rx(p, n, vec3(0., .5, -1.1), nk * (.62 * uGolpe - .20 * pr + .05 * sin(uT * .8))); p.x += nk * (sin(uT * 1.0 - p.y * .55) * .38 + sin(uT * 2.1 - p.y) * .10); p.y += dor * (sin(uT * 1.2) * .16 + .25 * pr); p.x += dor * sin(uT * 1.1 - p.z * .8) * .12; p += n * .02 * sin(uT * 1.7 - p.y * 2.);` },
    mvp_primeirorei: { h: 3.8, parte: 1, voa: .03, borda: [.95, .72, .30], ac: 1.1, mexe: `
      float ld = sign(p.x), pa = abs(p.x), pr = uFala * (1. - uGolpe), cp = smoothstep(-.28, -.42, p.z) * smoothstep(2.8, .3, p.y) * (1. - step(1.75, p.y) * step(pa, .16)), br = _parte.x;
      float pe = smoothstep(.55, .18, p.y) * smoothstep(.56, .48, pa) * smoothstep(-.34, -.24, p.z), sa = smoothstep(1.25, .3, p.y) * (1. - pe) * (1. - br) * (1. - cp);
      rx(p, n, vec3(ld * .72, 2.65, -.1), br * (-1.75 * pr - .15 * uGolpe + .04 * sin(uT * 1.1 + ld) + uMv * ld * cos(uPasso) * .12)); rz(p, n, vec3(ld * .72, 2.65, -.1), br * ld * .30 * pr);
      p.x += sin(uT * 1.5 + p.y * 2.4) * .06 * (sa + cp); p.z += (cos(uT * 1.2 + p.y * 2.4 + p.x * 2.) * .05 - uMv * .20) * sa + (sin(uT * 1.3 + p.y * 2.2 + p.x) * .09 - uMv * .34) * cp * smoothstep(2.7, .4, p.y) + pe * uMv * ld * sin(uPasso) * .24; p.y += pe * uMv * max(0., cos(uPasso) * ld) * .12;
      float al = max(smoothstep(1.5, 2.1, p.y), br); rx(p, n, vec3(0., 1.6, 0.), al * (.24 * uGolpe - .10 * pr + .05 * uMv)); float cb = smoothstep(2.95, 3.1, p.y) * smoothstep(.46, .38, pa); ry(p, n, vec3(0.), cb * sin(uT * .42) * .28); rx(p, n, vec3(0., 3., 0.), cb * .18 * uGolpe);` },
    mvp_ossos: { h: 3.57, parte: 1, voa: .03, borda: [.80, .72, .52], ac: 1.05, mexe: `
      float ld = sign(p.x), pa = abs(p.x), pr = uFala * (1. - uGolpe), cp = smoothstep(-.24, -.36, p.z) * smoothstep(2.5, .3, p.y), br = _parte.x;
      float pe = smoothstep(.50, .18, p.y) * smoothstep(.50, .42, pa) * smoothstep(-.34, -.22, p.z), sa = smoothstep(1.55, .4, p.y) * (1. - pe) * (1. - br) * (1. - cp);
      rx(p, n, vec3(ld * .62, 2.6, -.05), br * (-1.65 * pr - .10 * uGolpe + .05 * sin(uT * 1.1 + ld) + uMv * ld * cos(uPasso) * .14)); rz(p, n, vec3(ld * .62, 2.6, -.05), br * ld * .42 * pr);
      p.x += sin(uT * 1.4 + p.y * 2.6) * .06 * (sa + cp); p.z += (cos(uT * 1.2 + p.y * 2.4 + p.x * 2.) * .05 - uMv * .20) * sa + (sin(uT * 1.25 + p.y * 2.3 + p.x) * .10 - uMv * .34) * cp * smoothstep(2.5, .4, p.y) + pe * uMv * ld * sin(uPasso) * .24; p.y += pe * uMv * max(0., cos(uPasso) * ld) * .12;
      float al = max(smoothstep(1.5, 2.1, p.y), br); rx(p, n, vec3(0., 1.6, 0.), al * (.22 * uGolpe - .10 * pr + .05 * uMv)); float cb = smoothstep(2.75, 2.9, p.y) * smoothstep(.30, .22, pa) * smoothstep(-.22, -.1, p.z); ry(p, n, vec3(0.), cb * sin(uT * .5) * .22); p += n * .010 * sin(uT * 1.5) * al;` },
    mvp_ausencia: { h: 3.5, parte: 1, voa: .16, borda: [.66, .74, .98], ac: 1.25, mexe: `
      float ld = sign(p.x), pa = abs(p.x), pr = uFala * (1. - uGolpe), ca = smoothstep(-.55, -.80, p.z) * smoothstep(1.35, 1.0, p.y), br = _parte.x;
      rx(p, n, vec3(ld * .85, 2.2, 0.), br * (-1.25 * pr - .20 * uGolpe + .06 * sin(uT * 1.2 + ld))); rz(p, n, vec3(ld * .85, 2.2, 0.), br * ld * .34 * pr); float d = max(0., -p.z - .55); p.x += ca * d * sin(uT * 1.4 - d * 2.) * .30; p.y += ca * d * .16 * sin(uT * 1.1);
      float sa = smoothstep(1.25, .05, p.y) * (1. - br) * (1. - ca); p.x += sin(uT * 1.3 + p.y * 2.6 + p.z * 2.) * .06 * sa; p.z += (cos(uT * 1.1 + p.y * 2.2) * .05 - uMv * .34 * sa) * sa; float cb = smoothstep(2.3, 2.5, p.y) * smoothstep(.85, .72, pa); ry(p, n, vec3(0.), cb * sin(uT * .45) * .20); rx(p, n, vec3(0., 2.4, -.1), cb * (.20 * uGolpe - .08 * pr));
      float al = max(smoothstep(1.4, 2.1, p.y), br); rx(p, n, vec3(0., 1.4, 0.), al * (.22 * uGolpe - .08 * pr)); float so = smoothstep(.62, .60, fract(uT * .21 + .3)) * step(.92, fract(sin(floor(uT * 9.) * 12.9898) * 43758.5)), fx = fract(sin(floor(p.y * 6.) * 78.233 + floor(uT * 9.)) * 43758.5) - .5; p.x += so * fx * .34;` },
  });

  // ================================================================ o chão vermelho
  const mat0 = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6, uniforms: { uCor: { value: new THREE.Color(1, .10, .05) }, uFio: { value: new THREE.Color(1, .62, .30) }, uK: { value: 0 }, uT: { value: 0 }, uA: { value: 1 } },
    vertexShader: 'attribute vec2 aQ; varying vec2 vQ; void main(){ vQ = aQ; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'uniform vec3 uCor, uFio; uniform float uK, uT, uA; varying vec2 vQ; void main(){ float bor = smoothstep(.34, .10, vQ.y), ch = 1. - smoothstep(uK - .015, uK + .015, vQ.x), fr = exp(-abs(vQ.x - uK) * 24.), p = .78 + .22 * sin(uT * 10.); gl_FragColor = vec4(mix(uCor, uFio, max(bor, fr * .7)), uA * max(max(.22 + .30 * ch, bor * .95 * p), fr * .75)); }' });
  const chao = (x, z) => groundY(x, z) + .11, geo = (pos, q, ind) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aQ', new THREE.Float32BufferAttribute(q, 2)); g.setIndex(ind); g.computeBoundingSphere(); return g; };
  function gPolar(x, z, r0, r1, a, ab) {
    const nr = max(2, ceil((r1 - r0) / 1.7)), volta = ab >= PI - .001, na = max(6, min(64, ceil(2 * ab * r1 / 1.5))), pos = [], q = [], ind = [], h = na + 1;
    for (let i = 0; i <= nr; i++) { const r = lerp(r0, r1, i / nr); for (let j = 0; j <= na; j++) { const an = a - ab + 2 * ab * j / na, X = x + sin(an) * r, Z = z + cos(an) * r; pos.push(X, chao(X, Z), Z); q.push(i / nr, min(r1 - r, r0 > .01 ? r - r0 : 9, volta ? 9 : r * min(j, na - j) * 2 * ab / na)); } }
    for (let i = 0; i < nr; i++) for (let j = 0; j < na; j++) { const A = i * h + j, b = A + h; ind.push(A, b, A + 1, b, b + 1, A + 1); } return geo(pos, q, ind);
  }
  function gFaixa(x, z, a, comp, larg) {
    const nl = max(2, ceil(comp / 1.6)), fx = sin(a), fz = cos(a), sx = cos(a), sz = -sin(a), pos = [], q = [], ind = []; for (let i = 0; i <= nl; i++) for (let j = 0; j < 5; j++) { const u = comp * i / nl, w = (j / 2 - 1) * larg / 2, X = x + fx * u + sx * w, Z = z + fz * u + sz * w; pos.push(X, chao(X, Z), Z); q.push(i / nl, min(larg / 2 - abs(w), u, comp - u)); }
    for (let i = 0; i < nl; i++) for (let j = 0; j < 4; j++) { const A = i * 5 + j, b = A + 5; ind.push(A, b, A + 1, b, b + 1, A + 1); } return geo(pos, q, ind);
  }
  const S = [], ONDAS = []; let B = null;
  function sinal(g, tem, dur, f, pts, o = {}) {
    const m = new THREE.Mesh(g, mat0.clone()); m.renderOrder = 4; m.userData._nc = true; scene.add(m); if (o.verde) { m.material.uniforms.uCor.value.set(.10, .75, .85); m.material.uniforms.uFio.value.set(.75, 1, 1); }
    const s = { m, tem, t: dur, max: dur, f, pts, ...o }; if (B.atraso > 0) s.t = max(.05, dur - B.atraso); S.push(s); return s;
  }
  const larga = s => { scene.remove(s.m); s.m.geometry.dispose(); s.m.material.dispose(); };
  const perto = (x, z, r = 60) => hypot(P.x - x, P.z - z) < r;

  // ================================================================ o que o golpe faz na hora em que bate
  const TEMA = { tmSentinela: ['cristal', 0x8a5aff, 1.5], tmFuturo: ['espinho', 0xcfc8d8, 1.9], tmArauto: ['cristal', 0x6a3aff, 2.1], tmOndas: [null, 0x5ad8e8, 0], tmCeifador: ['espinho', 0x9a3a8a, 1.3], tmReipedra: ['rocha', 0x8c8262, 1.7], tmPrimeirorei: ['espinho', 0xffcf60, 1.7], tmOssos: ['espinho', 0xe6dabc, 2.3], tmMao: ['cristal', 0x3a30b0, 1.6], tmAusencia: ['cristal', 0xdfe6ff, 1.2] };
  function bate(s) {
    if (s.verde) return; const [bro, cor, h] = TEMA[B.m.type], L = s.pts, leve = TOUCH; Audio8.sfx('boom'); const q = L[0], d = hypot(P.x - q[0], P.z - q[1]); TREMOR = max(TREMOR, .55 * max(0, 1 - d / 42));
    for (let i = 0; i < L.length; i += leve && L.length > 8 ? 2 : 1) { const [x, z, r] = L[i]; if (!perto(x, z)) continue; if (r > 2.4) { ring(x, z, r, cor, .5); VFX.wave(x, z, r, cor, .45); } else if (i % (bro ? 6 : 3) === 0) VFX.wave(x, z, 2.4, cor, .4);   /* poucas ondas: muitas juntas embaralham a tela */
      if (bro) { const nb = r > 2.4 ? min(leve ? 5 : 9, 3 + floor(r)) : 1; for (let k = 0; k < nb; k++) { const a = k / nb * T2 + x, rr = r > 2.4 ? r * (.35 + .5 * ((k * 7 % 5) / 5)) : 0; Golpes.broto(bro, x + sin(a) * rr, z + cos(a) * rr, { h: h * (.7 + .5 * ((k * 3 % 4) / 4)), cor, life: .8, gira: a, inc: .22 }); } }
      else for (let k = 0; k < (leve ? 3 : 6); k++) { const a = k / 6 * T2; VFX.particle(new THREE.Vector3(x + sin(a) * r * .5, chao(x, z) + .3, z + cos(a) * r * .5), 0xbfeff4, { vy: 5 + k * .5, size: .9, grow: 1.4, op: .6, life: .7 }); } }
    if (s.tem(P.x, P.z) && !P.dead) { hurtPlayer(B.m, s.f); if (s.prende) { B.trava = { x: P.x, z: P.z, t: 1.1 }; falaMagia(P.x, P.y + 2.2, P.z, 'Preso nas correntes!'); } if (s.cala) silencia(3.2); }
  }
  let caladoAte = 0; function silencia(t) { caladoAte = time + t; try { Som.abafa(true); } catch (e) { } document.body.classList.add('tm-calado'); }

  // ================================================================ o chefe de agora
  const posto = (MT, v, c) => { const A = MT.L.mvp, X = MT.L.X(A.u), Z = MT.L.Z(A.v), a0 = sorte(v * 977 + c * 31 + 5) * T2, r = A.R * .46 * Math.sqrt(sorte(v * 571 + c * 17 + 2)); for (let i = 0; i < 10; i++) { const a = a0 + i * .7, q = r * (1 - i * .08), x = X + sin(a) * q, z = Z + cos(a) * q; if (!blocked(x, z, 1.5)) return { x, z }; } return { x: X, z: Z }; };
  function comeca(m, MT, A, v, t0) {
    limpa(); const X = MT.L.X(A.u), Z = MT.L.Z(A.v); B = { m, MT, A, v, t0, cx: X, cz: Z, R: A.R, c: -1, fila: [], alvo: { x: P.x, z: P.z }, alvoT: 0, prep: 0, baT: 2, trava: null, pare: null, puxa: null, atraso: 0, meioV: false };
    Object.defineProperty(B, 'x', { get: () => m.x }); Object.defineProperty(B, 'z', { get: () => m.z }); Object.defineProperty(B, 'face', { get: () => m.face });
    let nr = 0; B.rd = () => sorte(v * 7919 + B.c * 104729 + (nr = B.nr = (B.nr || 0) + 1) * 15485863);
    B.em = (t, f) => B.fila.push([t, f]); B.mira = (k = 0) => { m.face = atan2(B.alvo.x - m.x, B.alvo.z - m.z) + k; return m.face; };
    B.roda = (x, z, r, dur, f, o) => sinal(gPolar(x, z, 0, r, 0, PI), (a, b) => hypot(a - x, b - z) < r + .2, dur, f, [[x, z, r]], o);
    B.anel = (x, z, r0, r1, dur, f, o) => { const pts = []; for (let i = 0; i < 12; i++) { const a = i / 12 * T2, r = (r0 + min(r1, r0 + 9)) / 2; pts.push([x + sin(a) * r, z + cos(a) * r, 2]); } return sinal(gPolar(x, z, r0, r1, 0, PI), (a, b) => { const d = hypot(a - x, b - z); return d > r0 - .2 && d < r1 + .2; }, dur, f, pts, o); };
    B.cone = (ang, meia, r, dur, f, o) => { const x = m.x, z = m.z, a = m.face + ang, pts = []; for (let i = 0; i < 9; i++) { const q = a + meia * ((i % 3) - 1) * .7, e = r * (.35 + .28 * floor(i / 3)); pts.push([x + sin(q) * e, z + cos(q) * e, 2]); } return sinal(gPolar(x, z, 0, r, a, meia), (p, b) => hypot(p - x, b - z) < r + .2 && abs(dAng(atan2(p - x, b - z), a)) < meia + .04, dur, f, pts, o); };
    B.faixa = (x, z, a, comp, larg, dur, f, o) => { const fx = sin(a), fz = cos(a), pts = []; for (let u = 1.5; u < comp; u += 2.1) pts.push([x + fx * u, z + fz * u, 1.6]); return sinal(gFaixa(x, z, a, comp, larg), (p, b) => { const u = (p - x) * fx + (b - z) * fz, w = (p - x) * fz - (b - z) * fx; return u > -.2 && u < comp + .2 && abs(w) < larg / 2 + .15; }, dur, f, pts, o); };
    /* faixas lado a lado atravessando o lugar inteiro: desl = onde cada uma passa, em metros a partir do meio */
    B.fileiras = (a, desl, larg, dur, f, o) => { for (const q of desl) B.faixa(X + cos(a) * q - sin(a) * (B.R + 4), Z - sin(a) * q - cos(a) * (B.R + 4), a, 2 * B.R + 8, larg, dur, f, o); };
    B.onda = (x, z, vel, vaos, f) => { const na = 72, pos = new Float32Array((na + 1) * 6), q = [], ind = []; for (let i = 0; i <= na; i++) q.push(0, 0, 1, .2); for (let i = 0; i < na; i++) { const a = (i + .5) / na * T2; if (vaos.some(k => abs(dAng(a, k)) < .36)) continue; ind.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('aQ', new THREE.Float32BufferAttribute(q, 2)); g.setIndex(ind); const w = new THREE.Mesh(g, mat0.clone()); w.material.uniforms.uK.value = 1; w.frustumCulled = false; w.renderOrder = 4; scene.add(w); ONDAS.push({ m: w, x, z, r: 1.2, vel, vaos, f, na, ate: B.R + 9 }); Audio8.sfx('boom'); TREMOR = max(TREMOR, .4); };
    B.pare = (aviso, dur, f) => { B.pare_ = { a: aviso, t: dur, f, ac: 0, x: P.x, z: P.z }; }; B.puxar = (dur, vel) => { B.puxa = { t: dur, v: vel }; B.anelP = B.roda(m.x, m.z, B.R + 3, dur, 0, { verde: 1, so: 1 }); };
    /* só o círculo aceso escapa */
    B.salvo = (x, z, r, dur, f) => { const pts = []; for (let i = 0; i < 14; i++) { const a = i / 14 * T2, e = r + 3 + (i % 3) * 3.5; pts.push([x + sin(a) * e, z + cos(a) * e, 2]); } sinal(gPolar(x, z, r, r + B.R + 8, 0, PI), (a, b) => hypot(a - x, b - z) > r - .1 && hypot(a - X, b - Z) < B.R + 12, dur, f, pts, { seguro: { x, z } }); sinal(gPolar(x, z, 0, r - .3, 0, PI), () => false, dur, 0, [[x, z, r]], { verde: 1 }); };
    B.corre = (x, z, dur) => { const e = hypot(x - X, z - Z), q = B.R * .84; if (e > q) { x = X + (x - X) * q / e; z = Z + (z - Z) * q / e; } if (blocked(x, z, 1.2)) return; B.vai = { x0: m.x, z0: m.z, x, z, t: 0, d: dur }; };
  }
  function limpa() { for (const s of S) larga(s); S.length = 0; for (const o of ONDAS) larga(o); ONDAS.length = 0; if (B) { B.fila.length = 0; B.trava = B.puxa = B.pare_ = null; } B = null; aviso(''); if (caladoAte) { caladoAte = 0; try { Som.abafa(false); } catch (e) { } document.body.classList.remove('tm-calado'); } }

  // ================================================================ os golpes de cada um: [nome, função]
  const q60 = [0, 1, 2, 3, 4, 5].map(i => i * PI / 3), tres = B => [0, 1, 2].map(i => i * T2 / 3 + B.rd() * 1.4);
  const G = {
    tmSentinela: [[
      ['A lâmina do posto', B => { B.em(0, () => { B.mira(); B.cone(0, .85, 9.5, 1.6, 1.5); }); B.em(2.2, () => B.cone(PI, .85, 9.5, 1.3, 1.5)); B.em(4.2, () => { B.mira(); B.cone(0, 1.5, 7, 1.4, 1.5); }); }],
      ['Três estocadas', B => { for (let k = 0; k < 3; k++) B.em(k * 1.85, () => { B.mira(); B.faixa(B.x, B.z, B.face, 19, 3.2, 1.4, 1.5); }); }],
    ], [
      ['Juramento', B => { B.em(0, () => B.roda(B.x, B.z, 5.5, 1.5, 1.6)); B.em(1.6, () => B.onda(B.x, B.z, 6.5, tres(B), 1.5)); B.em(3.5, () => B.onda(B.x, B.z, 6.5, tres(B), 1.5)); }],
    ]],
    tmFuturo: [[
      ['Rabada', B => { B.em(0, () => { B.mira(); B.cone(PI, 1.5, 11, 1.6, 1.6); }); B.em(2.1, () => B.cone(0, 1.5, 11, 1.4, 1.6)); B.em(4.2, () => B.roda(B.x, B.z, 7, 1.3, 1.6)); }],
      ['Investida', B => { for (let k = 0; k < 3; k++) B.em(k * 2.2, () => { const a = B.mira(), L = min(18, hypot(B.alvo.x - B.x, B.alvo.z - B.z) + 6), x = B.x + sin(a) * (L - 1.5), z = B.z + cos(a) * (L - 1.5), s = B.faixa(B.x, B.z, a, L, 4.6, 1.4, 1.7); s.antes = () => B.corre(x, z, .32); }); }],
    ], [
      ['Espinhos de dentro', B => { for (let k = 0; k < 6; k++) B.em(k * .85, () => B.roda(B.alvo.x, B.alvo.z, 3.3, 1.25, 1.5)); }],
      ['Absorver', B => { B.em(0, () => { B.puxar(2.5, 3.1); falaMagia(B.x, B.m.y0 + 5.6, B.z, 'Vem.'); }); B.em(2.6, () => B.roda(B.x, B.z, 9.5, 1.9, 2.1)); B.em(4.9, () => B.anel(B.x, B.z, 6, 17, 1.4, 1.7)); }],
    ]],
    tmArauto: [[
      ['Quatro braços', B => { const c = (t, g, d) => B.em(t, () => { for (let k = 0; k < 4; k++) B.faixa(B.x, B.z, B.face + g + k * PI / 2, 18, 3.6, d, 1.5); }); B.em(0, () => B.mira()); c(.02, 0, 1.6); c(2.2, PI / 4, 1.4); c(4.2, 0, 1.3); }],
      ['Fora, dentro', B => { B.em(0, () => B.roda(B.x, B.z, 7.5, 1.6, 1.6)); B.em(2.0, () => B.anel(B.x, B.z, 5, 18, 1.7, 1.6)); B.em(4.2, () => B.roda(B.x, B.z, 7.5, 1.3, 1.6)); }],
    ], [
      ['Chuva de placas', B => { for (let w = 0; w < 3; w++) B.em(w * 1.7, () => { for (let i = 0; i < 7; i++) { const a = i * 2.4 + B.rd() * 2, r = B.R * (.2 + .75 * B.rd()); B.roda(B.cx + sin(a) * r, B.cz + cos(a) * r, 3.5, 1.7, 1.5); } B.roda(B.alvo.x, B.alvo.z, 3.5, 1.7, 1.5); }); }],
      ['A terceira notícia', B => { B.em(0, () => B.anel(B.x, B.z, 5, 18, 1.5, 1.6)); B.em(1.8, () => { B.mira(); for (let k = 0; k < 4; k++) B.faixa(B.x, B.z, B.face + k * PI / 2, 18, 3.4, 1.4, 1.6); }); B.em(3.7, () => B.anel(B.x, B.z, 5, 18, 1.5, 1.6)); }],
    ]],
    tmOndas: [[
      ['A maré sobe', B => { const a = B.rd() * T2; for (let i = 0; i < 8; i++) B.em(i * .68, () => B.fileiras(a, [(i - 3.5) * 4.6], 4.6, 1.35, 1.6)); }],
      ['Bote', B => { for (let k = 0; k < 3; k++) B.em(k * 1.85, () => { B.mira(); B.faixa(B.x, B.z, B.face, 17, 4, 1.35, 1.6); }); }],
    ], [
      ['Três luas', B => { const a0 = B.rd() * T2; for (let w = 0; w < 4; w++) B.em(w * 1.45, () => { for (let i = 0; i < 3; i++) { const a = a0 + w * .7 + i * T2 / 3; B.roda(B.cx + sin(a) * B.R * .55, B.cz + cos(a) * B.R * .55, 5.4, 1.5, 1.6); } }); }],
      ['Ressaca', B => { B.em(0, () => B.puxar(2.2, 3.1)); B.em(2.3, () => B.roda(B.x, B.z, 7.5, 1.5, 1.8)); B.em(3.9, () => B.onda(B.x, B.z, 7, tres(B), 1.6)); B.em(5.2, () => B.onda(B.x, B.z, 7, tres(B), 1.6)); }],
    ]],
    tmCeifador: [[
      ['Colheita', B => { B.em(0, () => { B.mira(); B.cone(0, 1.55, 13, 1.5, 1.7); }); B.em(1.8, () => B.cone(PI, 1.55, 13, 1.35, 1.7)); B.em(3.6, () => { B.mira(); B.cone(PI / 2, 1.55, 13, 1.35, 1.7); }); B.em(5.3, () => B.cone(-PI / 2, 1.55, 13, 1.3, 1.7)); }],
      ['As fileiras', B => { const a = B.rd() * T2, im = [-15, -9, -3, 3, 9, 15], pa = [-12, -6, 0, 6, 12]; B.em(0, () => B.fileiras(a, im, 3.1, 1.6, 1.6)); B.em(2.0, () => B.fileiras(a, pa, 3.1, 1.4, 1.6)); B.em(3.9, () => B.fileiras(a, im, 3.1, 1.3, 1.6)); }],
    ], [
      ['Correntes', B => { for (let k = 0; k < 3; k++) B.em(k * 2, () => { B.mira(); for (const q of gente().slice(0, 6)) B.faixa(B.x, B.z, atan2(q.x - B.x, q.z - B.z), 20, 2.4, 1.35, 1.4, { prende: 1 }); }); }],
      ['A última fileira', B => { const a = B.rd() * T2, im = [-13.5, -4.5, 4.5, 13.5], pa = [-9, 0, 9]; [[a, im], [a + PI / 2, im], [a, pa], [a + PI / 2, pa]].forEach(([g, d], i) => B.em(i * 1.5, () => B.fileiras(g, d, 4.5, 1.5, 1.7))); }],
    ]],
    tmReipedra: [[
      ['Dois punhos', B => { B.em(0, () => { const a = B.mira(); for (const s of [-1, 1]) B.roda(B.x + sin(a + s * .8) * 6, B.z + cos(a + s * .8) * 6, 5.3, 1.9, 1.9); }); B.em(2.6, () => { const a = B.mira(); B.roda(B.x + sin(a) * 6.5, B.z + cos(a) * 6.5, 7.4, 1.9, 2.1); }); }],
      ['O passo do reino', B => { B.em(0, () => B.roda(B.x, B.z, 5, 1.6, 1.8)); B.em(1.7, () => B.onda(B.x, B.z, 5.4, tres(B), 1.8)); B.em(4.2, () => B.onda(B.x, B.z, 5.4, tres(B), 1.8)); }],
    ], [
      ['Desabamento', B => { for (let w = 0; w < 3; w++) B.em(w * 1.75, () => { for (let i = 0; i < 5; i++) { const a = i * 1.26 + B.rd() * 1.2, r = B.R * (.15 + .7 * B.rd()); B.roda(B.cx + sin(a) * r, B.cz + cos(a) * r, 5, 2.0, 1.8); } }); }],
      ['As três muralhas', B => { const a = B.rd() * T2; B.em(0, () => B.fileiras(a, [-16, -8, 0, 8, 16], 4.1, 1.8, 1.9)); B.em(2.3, () => B.fileiras(a, [-12, -4, 4, 12], 4.1, 1.7, 1.9)); B.em(4.5, () => B.roda(B.x, B.z, 8, 1.6, 2)); }],
    ]],
    tmPrimeirorei: [[
      ['Ninguém se mexe', B => { B.em(0, () => B.pare(1.5, 1.6, 1.9)); B.em(3.8, () => B.pare(1.1, 1.5, 1.9)); }],
      ['A espada do trono', B => { const e = (t, g, d) => B.em(t, () => { for (const q of q60) B.faixa(B.x, B.z, B.face + g + q, 19, 3.1, d, 1.7); }); B.em(0, () => B.mira()); e(.02, 0, 1.6); e(2.2, PI / 6, 1.4); e(4.2, 0, 1.3); }],
    ], [
      ['A coroa', B => { [[0, 5], [5, 10], [10, 15], [15, 21]].forEach(([a, b], i) => B.em(i * 1.15, () => a ? B.anel(B.x, B.z, a, b, 1.3, 1.8) : B.roda(B.x, B.z, b, 1.3, 1.8))); B.em(5, () => B.roda(B.x, B.z, 9, 1.4, 1.8)); }],
      ['Ajoelhe', B => { const a = B.rd() * T2; B.em(0, () => B.fileiras(a, [-16, -8, 0, 8, 16], 4.2, 1.6, 1.8)); B.em(1.9, () => B.pare(.9, 1.5, 2)); B.em(4.5, () => B.fileiras(a + PI / 2, [-12, -4, 4, 12], 4.2, 1.5, 1.8)); }],
    ]],
    tmOssos: [[
      ['Costelas', B => { const a = B.rd() * T2, lado = (t, s, d0) => B.em(t, () => { for (let i = -3; i <= 3; i++) { const u = i * 5 + d0, x = B.cx + sin(a) * u, z = B.cz + cos(a) * u; B.faixa(x, z, a + s * PI / 2, B.R + 3, 2.6, 1.5, 1.7); } }); lado(0, 1, 0); lado(1.6, -1, 0); lado(3.2, 1, 2.5); lado(4.8, -1, 2.5); }],
      ['Mundos que acabaram', B => { for (let w = 0; w < 4; w++) B.em(w * 1.4, () => { B.roda(B.alvo.x, B.alvo.z, 6, 2.1, 1.9); const a = B.rd() * T2; B.roda(B.cx + sin(a) * B.R * .6, B.cz + cos(a) * B.R * .6, 5.2, 2.1, 1.9); }); }],
    ], [
      ['Cova', B => { B.em(0, () => B.anel(B.x, B.z, 12, 24, 1.5, 1.7)); B.em(1.5, () => B.anel(B.x, B.z, 7, 12, 1.4, 1.7)); B.em(3.0, () => B.roda(B.x, B.z, 7, 1.7, 2.1)); B.em(4.9, () => B.anel(B.x, B.z, 7, 22, 1.5, 1.8)); }],
      ['Fome', B => { B.em(0, () => B.puxar(2.4, 3.2)); B.em(2.5, () => B.roda(B.x, B.z, 9.5, 1.9, 2.2)); B.em(4.6, () => { for (let i = 0; i < 6; i++) { const a = i * T2 / 6 + B.rd(); B.roda(B.x + sin(a) * 9, B.z + cos(a) * 9, 3.8, 1.5, 1.7); } }); }],
    ]],
    tmMao: [[
      ['Dedos na mesa', B => { for (let w = 0; w < 3; w++) for (let i = 0; i < 4; i++) B.em(w * 1.9 + i * .28, () => { if (!i) B.mira(); const a = B.face + (i - 1.5) * .42, r = 5 + w * 4.2; B.roda(B.x + sin(a) * r, B.z + cos(a) * r, 3.3, 1.3, 1.6); }); }],
      ['Fecha a mão', B => { B.em(0, () => B.anel(B.x, B.z, 11, 22, 1.5, 1.7)); B.em(1.4, () => B.anel(B.x, B.z, 6, 11, 1.4, 1.7)); B.em(2.8, () => B.roda(B.x, B.z, 6, 1.5, 2.1)); B.em(4.6, () => { B.mira(); B.cone(0, 1.2, 15, 1.5, 1.8); }); }],
    ], [
      ['O silêncio passa', B => { for (let w = 0; w < 2; w++) B.em(w * 3.3, () => { const a = B.rd() * T2, r = B.R * (.35 + .4 * B.rd()); B.salvo(B.cx + sin(a) * r, B.cz + cos(a) * r, 4.2, 2.5, 1.7); for (const s of S) if (s.seguro) s.cala = 1; }); }],
      ['Procura', B => { for (let k = 0; k < 7; k++) B.em(k * .78, () => B.roda(B.alvo.x, B.alvo.z, 3.7, 1.15, 1.7, { cala: 1 })); }],
    ]],
    tmAusencia: [[
      ['Apagar', B => { const a0 = B.rd() * T2, f = (t, g, d) => B.em(t, () => { for (let i = 0; i < 3; i++) { const a = a0 + g + i * T2 / 3, x = B.cx, z = B.cz, pts = []; for (let e = 3; e < B.R; e += 3) pts.push([x + sin(a) * e, z + cos(a) * e, 2]); sinal(gPolar(x, z, 0, B.R + 6, a, PI / 6), (p, b) => hypot(p - x, b - z) < B.R + 6 && abs(dAng(atan2(p - x, b - z), a)) < PI / 6 + .02, d, 1.8, pts); } }); f(0, 0, 1.7); f(2.1, PI / 3, 1.5); f(4.1, PI / 6, 1.5); }],
      ['O nome', B => { for (let w = 0; w < 2; w++) B.em(w * 3.4, () => { const a = B.rd() * T2, r = B.R * (.3 + .5 * B.rd()); B.salvo(B.cx + sin(a) * r, B.cz + cos(a) * r, 4, 2.6, 2); }); }],
    ], [
      ['O outro lado', B => { for (let k = 0; k < 4; k++) B.em(k * 1.45, () => { const a = B.mira() + PI / 4 * (k % 2); for (let i = 0; i < 4; i++) B.faixa(B.alvo.x, B.alvo.z, a + i * PI / 2, 15, 3, 1.35, 1.8); }); }],
      ['Ninguém veio', B => { B.em(0, () => B.pare(1.2, 1.4, 2)); B.em(3, () => { const a = B.rd() * T2, r = B.R * .5; B.salvo(B.cx + sin(a) * r, B.cz + cos(a) * r, 4, 2.4, 2.1); }); }],
    ]],
  };

  // ================================================================ o roteiro: chamado a cada passo do jogo no lugar da cabeça comum do bicho (game3d.js, updateMob)
  const gente = () => { const L = [{ n: P.name, x: P.x, z: P.z, eu: 1 }]; if (typeof Net !== 'undefined' && Net.peers) for (const r of Net.peers()) if (r.x !== undefined && hypot(r.x - B.cx, r.z - B.cz) < B.R + 14) L.push({ n: r.n || r.peer, x: r.x, z: r.z }); return L.filter(q => hypot(q.x - B.cx, q.z - B.cz) < B.R + 14).sort((a, b) => a.n < b.n ? -1 : 1); };
  function roteiro(m, dt) {
    if (!B || B.m !== m) return; const t = (TerrasMvp.agora() - B.t0) / 1000, c = floor(t / C), u = t - c * C, dP = hypot(P.x - m.x, P.z - m.z); m.y0 = groundY(m.x, m.z); m.state = 'chase';
    if ((B.alvoT -= dt) < 0) { B.alvoT = .3; const L = gente(); B.alvo = L.length ? L[floor(sorte(B.v * 37 + c * 11) * L.length) % L.length] : { x: B.cx, z: B.cz }; }
    if (B.c !== c) {   /* volta nova */
      B.c = c; B.nr = 0; B.fila.length = 0; B.ax = m.x; B.az = m.z; const p = posto(B.MT, B.v, c); B.bx = p.x; B.bz = p.z; B.atraso = 0; B.nasceU = u;
      const d = TerrasMvp.luta.falta.x < .5 ? 1 : 0, L = d ? [...G[m.type][1], ...G[m.type][0]] : G[m.type][0], ant = L.length > 1 ? floor(sorte(B.v * 13 + (c - 1) * 7) * L.length) : 0; let i = floor(sorte(B.v * 13 + c * 7) * L.length); if (L.length > 1 && i === ant) i = (i + 1) % L.length; B.golpe = L[i]; B.nome = false;
    }
    /* anda até o ponto da volta */
    if (u < ANDA) {
      const D = Criaturas3D.F[TerrasMvp.M[m.type].f], e = hypot(B.bx - B.ax, B.bz - B.az), k = suave(min(1, max(0, u - min(B.nasceU, .3)) / (ANDA - .35)));
      if (e > .6) { m.x = lerp(B.ax, B.bx, k); m.z = lerp(B.az, B.bz, k); m.moving = k > .01 && k < .995; if (!D.mergulha) { const a = e > 1.5 ? atan2(B.bx - B.ax, B.bz - B.az) : atan2(B.alvo.x - m.x, B.alvo.z - m.z); m.face += dAng(a, m.face) * min(1, dt * 7); } } if (D.mergulha) { m.fundo = e > .6 ? sin(min(1, u / (ANDA - .1)) * PI) : 0; m.face += dAng(atan2(B.alvo.x - m.x, B.alvo.z - m.z), m.face) * min(1, dt * 5); }
    } else {
      m.fundo = 0; const w = u - ANDA; if (!B.nome) { B.nome = true; if (w < 1.5) { B.golpe[1](B); falaMagia(m.x, m.y0 + TerrasMvp.M[m.type].H + .7, m.z, B.golpe[0]); if (typeof Som !== 'undefined') Som.urra(m, 'golpe'); } }
      if (!S.length) m.face += dAng(atan2(B.alvo.x - m.x, B.alvo.z - m.z), m.face) * min(1, dt * 4);
      for (let i = 0; i < B.fila.length; i++) if (w >= B.fila[i][0]) { const [t0, f] = B.fila.splice(i--, 1)[0]; B.atraso = w - t0; if (B.atraso < .8) f(); B.atraso = 0; }
    }
    if (B.vai) { const v = B.vai; v.t += dt; const k = suave(min(1, v.t / v.d)); m.x = lerp(v.x0, v.x, k); m.z = lerp(v.z0, v.z, k); m.moving = true; if (v.t >= v.d) B.vai = null; }
    /* pancada comum em quem está colado nele, quando não há sinal no chão */
    if ((B.baT -= dt) < 0 && !S.length && !ONDAS.length && !B.pare_ && !P.dead && dP < 5 && u > ANDA * .5) { B.baT = 2.1; m.swing = 1; setTimeout(() => { if (B && B.m === m && !m.dead && !P.dead && hypot(P.x - m.x, P.z - m.z) < 5.4) hurtPlayer(m, 1); }, 260); }
  }
  /* os sinais, as ondas e o resto: uma vez por quadro (terras.js) */
  function vive(dt) {
    if (caladoAte && time > caladoAte) { caladoAte = 0; try { Som.abafa(false); } catch (e) { } document.body.classList.remove('tm-calado'); }
    if (!B) return; const m = B.m; if (m.dead) { limpa(); return; } let prep = 0;
    for (let i = S.length - 1; i >= 0; i--) {
      const s = S[i]; s.t -= dt; s.m.material.uniforms.uK.value = s.verde ? 1 : min(1, 1 - s.t / s.max); s.m.material.uniforms.uT.value = time % 100; if (!s.verde) { prep = 1; if (s.t < .26 && !s.foi) { s.foi = 1; m.swing = 1; if (s.antes) s.antes(); } } else s.m.material.uniforms.uA.value = .7;
      if (s.t <= 0) { S.splice(i, 1); larga(s); bate(s); if (!B) return; }
    }
    B.prep += (prep - B.prep) * min(1, dt * 5); const un = m.model && m.model.u; if (un) un.uFala.value = B.prep;
    for (let i = ONDAS.length - 1; i >= 0; i--) {
      const o = ONDAS[i], r0 = o.r; o.r += o.vel * dt; const p = o.m.geometry.attributes.position; for (let k = 0; k <= o.na; k++) { const a = k / o.na * T2, s = sin(a), c = cos(a), x = o.x + s * o.r, z = o.z + c * o.r, y = chao(x, z); p.setXYZ(k * 2, x - s * 1.3, y, z - c * 1.3); p.setXYZ(k * 2 + 1, x, y + .9, z); } p.needsUpdate = true; o.m.material.uniforms.uT.value = time % 100; o.m.material.uniforms.uA.value = min(1, (o.ate - o.r) / 3);
      const d = hypot(P.x - o.x, P.z - o.z); if (!o.foi && d > r0 - .7 && d < o.r + .5 && !P.dead) { const a = atan2(P.x - o.x, P.z - o.z); if (!o.vaos.some(k => abs(dAng(a, k)) < .38)) { o.foi = 1; hurtPlayer(m, o.f); } } if (o.r > o.ate) { ONDAS.splice(i, 1); larga(o); }
    }
    if (B.puxa) { const q = B.puxa; q.t -= dt; const d = hypot(m.x - P.x, m.z - P.z); if (d > 2.6 && d < B.R + 5 && !P.dead) { const x = P.x + (m.x - P.x) / d * q.v * dt, z = P.z + (m.z - P.z) / d * q.v * dt; if (!blocked(x, z, .4)) { P.x = x; P.z = z; } } if (q.t <= 0) B.puxa = null; }
    if (B.trava) { B.trava.t -= dt; P.x = B.trava.x; P.z = B.trava.z; if (B.trava.t <= 0) B.trava = null; }
    if (B.pare_) { const q = B.pare_; if (q.a > 0) { q.a -= dt; aviso('Pare!', 1); q.x = P.x; q.z = P.z; if (q.a <= 0) Audio8.sfx('warp'); } else { q.t -= dt; aviso('Não se mexa', 2); const v = hypot(P.x - q.x, P.z - q.z) / max(.001, dt); q.x = P.x; q.z = P.z; q.ac = v > 1 ? q.ac + dt : max(0, q.ac - dt * .5); if (q.ac > .14 && !P.dead && hypot(P.x - B.cx, P.z - B.cz) < B.R + 12) { q.ac = -.55; m.swing = 1; hurtPlayer(m, q.f); VFX.flash(new THREE.Vector3(P.x, P.y + 1, P.z), 0xffd060, 3); } if (q.t <= 0) { B.pare_ = null; aviso(''); } } }
  }
  /* as falas: a guarda dele abre por 4 segundos */
  function fala(m, tx) { m.fraco = time + 4; falaMagia(m.x, groundY(m.x, m.z) + TerrasMvp.M[m.type].H + 1.1, m.z, `“${tx}”`); if (typeof Som !== 'undefined') Som.urra(m); }
  /* o aviso grande do "não se mexa" */
  let el = null, elT = ''; function aviso(t, n = 0) { if (!el) { if (!t) return; el = document.createElement('div'); el.id = 'tm-pare'; document.body.appendChild(el); } const k = t + n; if (k === elT) return; elT = k; el.textContent = t; el.className = t ? 'on n' + n : ''; }
  const css = document.createElement('style'); css.textContent = `#tm-pare { position: fixed; left: 50%; top: 24%; transform: translate(-50%, -50%) scale(.9); z-index: 60; pointer-events: none; opacity: 0; transition: opacity .15s, transform .15s; font: 900 clamp(26px, 6vw, 58px)/1 Cinzel, Georgia, serif; letter-spacing: .04em; color: #ffe6a0; text-shadow: 0 0 18px rgba(255,170,40,.9), 0 2px 0 #3a2000, 0 0 3px #000; white-space: nowrap; } #tm-pare.on { opacity: 1; transform: translate(-50%, -50%) scale(1); } #tm-pare.n2 { color: #ff8a70; text-shadow: 0 0 22px rgba(255,40,20,.95), 0 2px 0 #3a0000, 0 0 3px #000; }
    body.tm-calado canvas { filter: saturate(.25) brightness(.82); transition: filter .25s; }`; document.head.appendChild(css);
  /* o automático sai do chão vermelho, corre para o círculo aceso e para quando é para parar */
  if (typeof Desvio !== 'undefined') Desvio.fontes.push(() => !B ? [] : [...S.filter(s => !s.verde).map(s => ({ falta: s.t, idade: s.max - s.t, tem: s.tem })), ...S.filter(s => s.seguro).map(s => ({ falta: s.t, idade: s.max - s.t, tem: (x, z) => hypot(x - s.seguro.x, z - s.seguro.z) < 3.4, seguro: s.seguro })), ...ONDAS.filter(o => !o.foi && hypot(P.x - o.x, P.z - o.z) > o.r).map(o => ({ falta: 1, idade: 9, tem: (x, z) => { const a = atan2(x - o.x, z - o.z); return !o.vaos.some(k => abs(dAng(a, k)) < .30); } }))]);
  return { G, S, ONDAS, posto, comeca, limpa, roteiro, vive, fala, parado: () => !!(B && B.pare_), get B() { return B; } };
})();
