// =====================================================================
//  🩸 Golpes: os efeitos do Kravenox e do Primeiro Silêncio, refeitos em 23/12.
//  Antes eram seis desenhos de 40 pixels esticados (ficavam quadriculados na tela). Agora:
//   - garra, raio e explosão são pintados no shader, com movimento (a lâmina varre, o raio corre, a explosão abre);
//   - os espinhos são 3D e brotam do chão.
//  Quem chama continua usando SpriteKit.fx('fx_garra1', {...}); 'cor' troca a cor do brilho.
// =====================================================================
'use strict';
const Golpes = (() => {
  const { M, B, afila, rocha, obra, LITM, sorteio } = Pintura3D;
  const NOMES = { fx_garra1: 'garra', fx_garra2: 'garra', fx_espinhos: 'espinhos', fx_espinhos2: 'espinhos', fx_raio: 'raio', fx_explosao: 'explosao' };
  const VERMELHO = 0xff1c2c, vivos = [], PLANO = new THREE.PlaneGeometry(1, 1);
  /* a cor da habilidade, sempre com o brilho no máximo (vermelho escuro não acende) */
  const acende = c => { const r = c >> 16 & 255, g = c >> 8 & 255, b = c & 255, k = 255 / Math.max(r, g, b, 1); return Math.min(255, r * k) << 16 | Math.min(255, g * k) << 8 | Math.min(255, b * k); };

  // ---------------- as peças de luz: cada uma é um quadro só, desenhado no shader (sem imagem, sem borda quadriculada)
  /* nome: [como o quadro fica no mundo, desenho]. 0: virado para a câmera; 1: esticado entre dois pontos; 2: em pé (gira só de lado); 3: deitado no chão.
     A cor já vem multiplicada pela opacidade: o preto cobre o fundo e o brilho soma, tudo num desenho só.
     São dois programas: o do dia a dia (golpes) e o das magias, para o celular não montar tudo de uma vez */
  const GRUPOS = [{
    /* garra: três riscos de garra, pretos com o fio em brasa */
    garra: [0, `vec4 garra(vec2 q) {
  q.x *= uVira; vec3 luz = vec3(0.); float preto = 0., some = smoothstep(.38, 1., uK);
  for (int i = 0; i < 3; i++) {
    float fi = float(i) - 1.; vec2 d = q - vec2(-.86, 0.); float r = length(d), a = atan(d.y, d.x), sp = .80 - abs(fi) * .14, u = a / sp;
    float env = max(0., 1. - u * u); if (env <= 0.) continue;
    float k = clamp((uK - .045 * (fi + 1.)) / .26, 0., 1.), ponta = 1. - 2.15 * k, vis = smoothstep(ponta - .03, ponta + .07, u);
    float w = (.135 - abs(fi) * .05) * pow(env, .85) * (1. - some * .9) + .0015, n = nuvem(vec2(a * 8. + uSem, r * 4.)) - .5;
    float dist = r - (1.23 + fi * .29) + n * .06;
    float corpo = smoothstep(w, w * .45, abs(dist)) * vis, fio = exp(-quad2((dist - w * .5) / (w * .24 + .004))) * vis * env, halo = exp(-abs(dist) / (w * 1.1 + .01)) * vis * env;
    float brasa = exp(-quad2((u - ponta) / .2)) * exp(-quad2(dist / (w + .02))) * step(k, .995);
    preto = max(preto, corpo * (1. - some)); halo *= 1. - corpo * .82 * smoothstep(-.6, .25, -dist / w + n); luz += (uCor * halo * 1.05 + alvo(.72) * fio * 1.15) * (1. - some) + vec3(1., .95, .9) * brasa * 1.3;
  }
  return vec4(luz, preto * .9);
}`],
    /* explosao: explosão de lascas */
    explosao: [0, `vec4 explosao(vec2 q) {
  float r = length(q), e = 1. - pow(1. - uK, 3.), some = smoothstep(.45, 1., uK), R = .2 + .62 * e; vec2 dir = q / max(r, .001);
  float raios = pow(nuvem(dir * 4.6 + uSem * 3.), 2.) * 2.2, borda = R * (.5 + raios * .75), corpo = smoothstep(borda, borda * .3, r);
  float anel = exp(-quad2((r - R * 1.08) / (.014 + .02 * e))) * (1. - uK) * smoothstep(.25, .75, nuvem(dir * 3.1 + uSem * 5.) + .1), miolo = exp(-r * r / (.008 + .055 * (1. - uK))) * (1. - smoothstep(.1, .7, uK));
  float escuro = smoothstep(.42, .62, nuvem(q * 4.6 / (R + .15) + uSem * 2.)) * corpo * smoothstep(.05, .3, r);
  vec3 luz = uCor * (corpo * (1. - escuro * .92) * 1.05 + anel * 1.1) + alvo(.85) * miolo * 1.7;
  float bb = smoothstep(1., .84, r) * (1. - some); return vec4(luz * bb, escuro * .9 * bb);
}`],
    /* raio: uP: grossura, balanço, capa (0 = relâmpago quebrado, que treme e tem um galho; 1 = capa preta; 2 = feixe limpo) */
    raio: [1, `vec4 raio(vec2 q) {
  float x = q.x * .5 + .5, some = smoothstep(.45, 1., uK), frente = smoothstep(0., .18, uK) * 1.12, vis = smoothstep(frente, frente - .07, x) * smoothstep(0., .05, x), pontas = 1. - abs(q.x) * .55;
  if (uP.z < .5) {
    float s = uSem + floor(uT * 17.), cx = 1. - quad2(q.x), y1 = (zig(x * uAsp * .55, s) + zig(x * uAsp * 1.5, s + 3.) * .42) * uP.y * cx, d = abs(q.y - y1), y2 = y1 + zig(x * uAsp * .9, s + 7.) * 1.1 * smoothstep(.25, .7, x) * cx, d2 = abs(q.y - y2), v = 1. - some;
    vec3 L = (uCor * (exp(-d / (uP.x * .9)) * .9 + exp(-d2 / (uP.x * .5)) * .35) + alvo(.92) * (exp(-quad2(d / (uP.x * .28))) * 1.6 + exp(-quad2(d2 / (uP.x * .16))) * .55)) * v; return vec4(L * smoothstep(1., .8, abs(q.y)), 0.);
  }
  if (uP.z > 1.5) { float d = abs(q.y - sin(x * 11. - uT * 9. + uSem) * uP.y * .5 * (1. - quad2(q.x))), w = uP.x * (1. - some * .85) * (.85 + .15 * sin(uT * 30.)); return vec4((uCor * (exp(-d / (w * 1.3)) * .85 + exp(-quad2(d / w)) * .5) + alvo(.92) * exp(-quad2(d / (w * .38))) * 1.5) * (.8 + .4 * nuvem(vec2(x * 16. - uT * 18., 1.))) * (1. - some) * smoothstep(frente, frente - .07, x) * smoothstep(1., .8, abs(q.y)), 0.); }
  float d = q.y - (nuvem(vec2(x * 7. - uT * 7., uSem)) - .5) * uP.y * pontas, w = uP.x * (1. - some) * (.8 + .2 * sin(uT * 42. + x * 9.)) * (.5 + .5 * smoothstep(0., .22, x)) + .002;
  float dente = nuvem(vec2(x * 24. - uT * 15., q.y * 3. + uSem)), capa = smoothstep(w * (1.05 + dente * 1.2), w * .7, abs(d)), nucleo = exp(-quad2(d / (w * .2 + .003))), halo = exp(-max(0., abs(d) - w * .9) / (w * .55 + .01)) * smoothstep(w * .35, w * .95, abs(d)) + exp(-abs(d) / (w * .3 + .002)) * .7;
  float volta = x * 24. - uT * 20., espiral = exp(-quad2((d - sin(volta) * w * 1.9) / .045)) * (.35 + .65 * step(0., cos(volta))) * (1. - some);
  vec3 luz = (uCor * (halo * .95 + espiral * .9) + alvo(.9) * nucleo * 1.5) * vis;
  float fim = smoothstep(1., .82, abs(q.y)) * smoothstep(1., .97, x); return vec4(luz * fim * (1. - some * .6), capa * (1. - nucleo) * .94 * vis * fim * (1. - some));
}`],
    /* cometa: projétil: cabeça brilhante e cauda que ondula */
    cometa: [1, `vec4 cometa(vec2 q) {
  float x = q.x * .5 + .5, w = .46 * pow(x, 1.3) + .004, n = nuvem(vec2(x * 4.5 - uT * 13., q.y * 2.4 + uSem)), d = abs(q.y + (n - .5) * .7 * (1. - x)); vec2 h = vec2((x - 1.) * uAsp + 1., q.y);
  float cauda = exp(-quad2(d / (w * .7))) * smoothstep(0., .55, x) * (.25 + n * 1.1) * step(h.x, .3), fio = exp(-quad2(d / (w * .22 + .01))) * smoothstep(.2, .95, x) * step(h.x, .2), c = dot(h, h);
  return vec4((uCor * (cauda * .85 + exp(-c / .12) * .95) + alvo(.92) * (fio * .55 + exp(-c / .022) * 1.5)) * smoothstep(1., .8, abs(q.y)) * uForca, 0.);
}`],
    /* estalo: impacto: estrela de pontas desiguais */
    estalo: [0, `vec4 estalo(vec2 q) {
  float r = length(q), e = 1. - pow(1. - uK, 3.); vec2 dir = q / max(r, .001); float comp = (.3 + .7 * e) * min(1., pow(nuvem(dir * 5.6 + uSem * 2.), 3.) * 3.6), raios = smoothstep(comp, comp * .1, r) * smoothstep(.04, .2, comp);
  float miolo = exp(-r * r / (.01 + .045 * (1. - uK))), anel = exp(-quad2((r - .14 - .66 * e) / .018)) * (1. - uK) * .4;
  return vec4((uCor * (raios * .95 + anel + exp(-r * r / .14) * .45) + alvo(.9) * (miolo * 1.4 + raios * smoothstep(.55, 0., r) * .7)) * pow(1. - uK, 1.15) * smoothstep(1., .85, r), 0.);
}`],
    /* onda: onda no chão: frente fina com rastro riscado */
    onda: [3, `vec4 onda(vec2 q) {
  float r = length(q), e = 1. - pow(1. - uK, 2.4), R = .06 + .88 * e; vec2 dir = q / max(r, .001); float n = nuvem(dir * 4.3 + uSem), d = r - R + (n - .5) * .045;
  float frente = exp(-quad2(d / (.01 + .02 * (1. - e)))), rastro = d < 0. ? exp(d / (.04 + .15 * e)) : 0., riscos = .25 + .75 * smoothstep(.38, .72, nuvem(dir * 11. + r * 1.5 + uSem));
  return vec4((uCor * (rastro * .6 * riscos + frente * .85) + alvo(.8) * frente * .6) * pow(1. - uK, 1.1) * smoothstep(1., .95, r), 0.);
}`],
    /* corte: corte de lâmina: um arco só, limpo */
    corte: [0, `vec4 corte(vec2 q) {
  q.x *= uVira; vec2 d = q - vec2(-.86, 0.); float r = length(d), a = atan(d.y, d.x), u = a / .64, env = max(0., 1. - u * u), some = smoothstep(.3, 1., uK), ponta = 1. - 2.15 * clamp(uK / .28, 0., 1.), vis = smoothstep(ponta - .02, ponta + .05, u);
  float dist = r - 1.52, w = .10 * env * (1. - some) + .002, fio = exp(-quad2(dist / (w * .24 + .003))), veu = dist < 0. ? exp(dist / (.36 * env + .01)) : 0., riscos = .35 + .65 * nuvem(vec2(r * 24., a * 2. + uSem)), brasa = exp(-quad2((u - ponta) / .16)) * exp(-quad2(dist / (w + .03))) * step(ponta, .98) * step(-1.1, ponta);
  return vec4(((uCor * (veu * riscos * .85 + exp(-abs(dist) / (w * .9 + .008)) * .8) + alvo(.92) * fio * 1.5) * vis * pow(env, .35) + vec3(1.) * brasa * 1.2) * (1. - some), 0.);
}`],
    /* coluna: coluna de luz: miolo fino, véu macio e fios que sobem */
    coluna: [2, `vec4 coluna(vec2 q) {
  float y = q.y * .5 + .5, abre = smoothstep(0., .16, uK), some = smoothstep(.3, 1., uK), L = (.2 + .42 * abre) * (1. - some * .7), x = q.x + (nuvem(vec2(y * 3. - uT * 2.2, uSem)) - .5) * .14 * y;
  float veu = exp(-quad2(x / (L * .85))), miolo = exp(-quad2(x / (L * .26))), fios = smoothstep(.4, .82, nuvem(vec2(x * 4.2 / L + uSem * 3., y * 2.4 - uT * 3.2))), alto = pow(max(0., 1. - y), .85), pe = exp(-y * 11.) * exp(-quad2(q.x / .5));
  vec3 luz = uCor * (veu * (.2 + fios * .8) * alto + pe * .8) + alvo(.75) * miolo * alto * (.35 + fios * .45);
  return vec4(luz * smoothstep(abre * 1.3, abre * 1.3 - .35, y) * (1. - some) * smoothstep(1., .75, abs(q.x)) * smoothstep(0., .025 + .09 * quad2(q.x / L), y), 0.);
}`],
  }, {
    /* circulo: círculo mágico: o desenho de fora se escreve em volta, o de dentro gira ao contrário */
    circulo: [3, `vec4 circulo(vec2 q) {
  float r = length(q); if (r > 1.) return vec4(0.); float a = atan(q.y, q.x) / 6.2832 + .5, abre = clamp(uK * uP.x / .32, 0., 1.), some = smoothstep(.62, 1., uK), c1 = cos(uT * .5), s1 = sin(uT * .5), c2 = cos(uT * -.9), s2 = sin(uT * -.9);
  vec4 f = texture2D(uMapa, vec2(q.x * c1 - q.y * s1, q.x * s1 + q.y * c1) * .5 + .5); vec2 q2 = vec2(q.x * c2 - q.y * s2, q.x * s2 + q.y * c2) / (.55 + .45 * abre); float d = r < .72 ? texture2D(uMapa, q2 * .5 + .5).g * abre : 0.;
  float vis = smoothstep(abre * 1.1, abre * 1.1 - .08, a), ponta = exp(-quad2((a - abre * 1.05) / .03)) * step(abre, .99) * f.r, l = f.r * vis + d * .85, pulso = .85 + .15 * sin(uT * 9. - r * 8.);
  return vec4((uCor * (l * 1.05 + f.b * vis * .42 + exp(-r * r / .35) * .10 * abre) + alvo(.85) * (l * l * .35 + ponta * 1.5)) * pulso * (1. - some), 0.);
}`],
    /* vazio: bola do Vazio: preta, com anel de luz e disco que gira */
    vazio: [0, `vec4 vazio(vec2 q) {
  float r = length(q), cr = uK < .75 ? sin(uK / .75 * 1.5708) : max(0., 1. - (uK - .75) / .25), R = .36 * cr + .002, a = atan(q.y, q.x) + 1.7 * R / max(r, .04) * 2. + uT * 4.5; vec2 dir = vec2(cos(a), sin(a));
  float fora = max(0., r - R), braco = smoothstep(.36, .7, nuvem(dir * 2.6 + r * 1.4 + uSem)), disco = exp(-fora / (.17 * cr + .008)) * step(R, r) * (.2 + braco), anel = exp(-quad2((r - R * 1.05) / (.018 * cr + .004))), bola = smoothstep(R + .006, R - .012, r);
  vec2 t = vec2(q.x * .94 + q.y * .34, (q.y * .94 - q.x * .34) * 4.6); float rt = length(t), faixa = exp(-quad2((rt - R * 1.9) / (.13 * cr + .01))) * (.35 + .65 * nuvem(vec2(atan(t.y, t.x) * 3. + uT * 9., rt * 5.))) * (q.y < q.x * .36 || r > R ? 1. : 0.);
  vec3 luz = uCor * (disco * 1.1 + anel * .9 + faixa * .85) + alvo(.85) * (anel * .75 + faixa * faixa * .5); return vec4(luz * smoothstep(1., .8, r) * cr, bola * .97);
}`],
    /* corrente: corrente de elos */
    corrente: [1, `vec4 corrente(vec2 q) {
  float x = q.x * .5 + .5, frente = smoothstep(0., .2, uK) * 1.05, some = smoothstep(.62, 1., uK); if (x > frente) return vec4(0.);
  float y = q.y - sin(x * 8. + uT * 13.) * .3 * (1. - uK) * sin(x * 3.1416), X = x * uAsp, i = floor(X), f = X - i - .5, d = mod(i, 2.) < .5 ? abs(length(vec2(f, y * 1.45)) - .46) - .1 : max(abs(f) - .62, abs(y) - .1);
  float corpo = smoothstep(.05, -.02, d), halo = exp(-max(d, 0.) / .15); vec3 metal = mix(uCor * .38, vec3(1.), smoothstep(-.35, .4, y + .06));
  return vec4((metal * corpo + uCor * halo * .5 * (1. - corpo)) * (1. - some) * smoothstep(1., .85, abs(q.y)), corpo * (1. - some));
}`],
    /* fogo: uP.x: 0 fogo claro, 1 fogo negro */
    fogo: [2, `vec4 fogo(vec2 q) {
  float y = q.y * .5 + .5, abre = smoothstep(0., .2, uK), some = smoothstep(.68, 1., uK), n = nuvem(vec2(q.x * 2.4 + uSem, y * 2.1 - uT * 2.3)), n2 = nuvem(vec2(q.x * 6. - uSem, y * 4.6 - uT * 4.2));
  float larg = .74 * (1. - pow(y, 1.5)) * (.55 + .45 * smoothstep(0., .22, y)) + .04, d = abs(q.x + (n - .5) * 1.0 * y) / larg, f = (1. - d) * 1.15 + (n2 - .5) * 1.25 * (.3 + y) + .16 - y * .6 - (1. - abre) * (.4 + y) - some * 1.5;
  float corpo = smoothstep(0., .2, f), dentro = smoothstep(.26, .7, f), pe = smoothstep(0., .07, y) * smoothstep(1., .8, abs(q.x));
  if (uP.x > .5) { dentro = smoothstep(.2, .46, f); return vec4((uCor * corpo * (1. - dentro * .97) * 1.2 + mix(uCor, vec3(1., .8, .5), .6) * exp(-quad2((f - .13) / .07)) * .6) * pe, dentro * .9 * pe); }
  return vec4(mix(uCor, vec3(1., .96, .78), dentro * .85) * corpo * pe, corpo * .3 * pe);
}`],
    /* sol: sol com coroa e raios */
    sol: [0, `vec4 sol(vec2 q) {
  float r = length(q), abre = smoothstep(0., .32, uK), some = smoothstep(.75, 1., uK), R = .36 * abre + .001; vec2 dir = q / max(r, .001);
  float sup = nuvem(q * 5.5 + vec2(uT * .5, -uT * .35)), disco = smoothstep(R, R - .025, r), alto = sqrt(max(0., 1. - quad2(r / R))), fora = max(0., r - R), coroa = exp(-fora / (.09 * abre + .01)), raios = pow(nuvem(dir * 4.7 + vec2(uT * .55, uSem)), 2.2) * exp(-fora / (.34 * abre + .01)) * 2.3, arcos = exp(-quad2((r - R * (1.16 + .22 * nuvem(dir * 3. + uT * .4))) / .02)) * .5;
  vec3 luz = disco * mix(uCor * 1.05, vec3(1., .98, .9), alto * .72) * (.72 + sup * .55) + uCor * (coroa + raios + arcos) * step(R - .02, r) + alvo(.7) * coroa * coroa * .5 * step(R - .02, r);
  return vec4(luz * (1. - some) * smoothstep(1., .72, r), disco * .92 * (1. - some));
}`],
    /* portal: uP.x: 0 redemoinho do Vazio, 1 espelho, 2 porta de luz */
    portal: [0, `vec4 portal(vec2 q) {
  float some = smoothstep(.74, 1., uK), k = max(.03, smoothstep(0., .24, uK) * (1. - some)), d; vec2 p = vec2(q.x / k, q.y);
  if (uP.x > 1.5) { vec2 z = vec2(abs(p.x), p.y); d = z.y > .2 ? length(vec2(z.x, z.y - .2)) - .68 : max(z.x - .68, -z.y - .93); } else d = (length(p) - .82);
  float borda = exp(-quad2(d / .042)), brilho = exp(-max(d, 0.) / .1) * step(0., d), dentro = smoothstep(.0, -.03, d), r = length(p), a = atan(p.y, p.x), al = dentro * .95; vec3 fundo;
  if (uP.x > 1.5) { fundo = alvo(.55) * (.35 + .75 * nuvem(vec2(p.x * 2.6, p.y * 1.8 - uT * 1.7))) + vec3(1.) * exp(-quad2(p.x / .3)) * .35; al = dentro * .8; }
  else if (uP.x > .5) {   /* espelho: reflexo que passa e, no fim, trinca */
    float faixa = exp(-quad2((p.x + p.y * .6 + 1.6 - uK * 4.2) / .16)) + .6 * exp(-quad2((p.x + p.y * .6 + 1.95 - uK * 4.2) / .06)), tr = smoothstep(.5, .6, uK), n = floor((a / 6.2832 + .5) * 9.), ang = abs(fract((a / 6.2832 + .5) * 9. + zig(r * 5., n + uSem) * .5) - .5) * r, anel = abs(r - .38 - zig((a / 6.2832 + .5) * 9., uSem) * .25);
    fundo = mix(uCor * .3, vec3(.72, .8, .96), .42 + .3 * p.y) * (.75 + .25 * nuvem(p * 2. + uSem)) + vec3(1.) * faixa * .8 + vec3(1.) * tr * (exp(-ang / .012) + exp(-anel / .012)) * .9; }
  else { float g = a + 3.4 * (1. - r) + uT * 3.2; fundo = uCor * pow(nuvem(vec2(cos(g), sin(g)) * (1.3 + r * 1.9) + uSem), 1.7) * 1.7 * smoothstep(.05, .85, r); }
  return vec4((fundo * dentro + uCor * (borda * 1.1 + brilho * .55) + alvo(.85) * borda * .75) * (1. - some * .5) * smoothstep(1., .94, max(abs(q.x), abs(q.y))), al * (1. - some));
}`],
    /* fenda: uP: quantas rachaduras, tamanho do buraco no meio */
    fenda: [3, `vec4 fenda(vec2 q) {
  float r = length(q), abre = smoothstep(0., .16, uK), some = smoothstep(.6, 1., uK), n = uP.x, s = (atan(q.y, q.x) / 6.2832 + .5) * n, d = 9., L = 0.; if (r > 1.) return vec4(0.);
  for (int j = -1; j <= 1; j++) { float i = mod(floor(s) + float(j), n), c = i + .5 + (ale(vec2(i, uSem)) - .5) * .7, comp = (.55 + .45 * ale(vec2(i, uSem + 5.))) * abre, z = zig(r * 6.5 + i * 3.7, uSem + i) * .55 + zig(r * 17., uSem + i * 2.) * .18, ds = abs(s - c - z * (.4 + r)); ds = min(ds, n - ds); float w = .034 * (1. - r / max(comp, .01)); if (r < comp) d = min(d, ds * 6.2832 / n * r - w);
    float g = c + (ale(vec2(i, uSem + 9.)) - .5) * 1.5 * smoothstep(comp * .4, comp, r), db = abs(s - g - z); if (r > comp * .4 && r < comp * .9) d = min(d, db * 6.2832 / n * r - w * .55); }
  float buraco = r - uP.y * abre - .05 * zig(s * 2.3, uSem + 2.); d = min(d, buraco); float corpo = smoothstep(.012, -.012, d), halo = exp(-max(d, 0.) / .045), quente = 1. - smoothstep(.1, .75, uK);
  vec3 luz = (uCor * halo * (.55 + .7 * quente) * (1. - corpo * .8) + alvo(.7) * exp(-quad2(d / .012)) * (.3 + .9 * quente)) * (1. - some); return vec4(luz * smoothstep(1., .85, r), corpo * .92 * (1. - some));
}`],
    /* simbolo: uP: coluna e linha na folha de símbolos, cheio (1) ou vazado (0) */
    simbolo: [0, `vec4 simbolo(vec2 q) {
  float s = texture2D(uMapa, (uP.xy + clamp(q * .5 + .5, .012, .988)) / 4.).r, fino = uVira - 1., d = (.5 - s) * 2. + fino, abre = smoothstep(0., .3, uK) * 1.12, some = smoothstep(.72, 1., uK), a = atan(q.x, -q.y) / 6.2832 + .5, vis = smoothstep(abre, abre - .1, abs(a - .5) * 2.);
  float dentro = smoothstep(.05, -.05, d), fio = exp(-quad2(d / (.2 - fino * .75))), halo = exp(-max(d, 0.) * (2.7 + fino * 14.)) - .067, pu = .88 + .12 * sin(uT * 8.);
  return vec4((uCor * (dentro * (.3 + .6 * uP.z) + max(0., halo) * .6) + alvo(.85) * fio * .95) * vis * pu * (1. - some), dentro * vis * .4 * (1. - some));
}`],
    /* domo: escudo redondo de placas de seis lados */
    domo: [0, `vec4 domo(vec2 q) {
  float r = length(q), abre = smoothstep(0., .24, uK), some = smoothstep(.72, 1., uK); if (r > 1.) return vec4(0.); float z = sqrt(1. - r * r), c = cos(uT * .6), s = sin(uT * .6); vec3 n = vec3(q.x * c - z * s, q.y, q.x * s + z * c);
  vec2 uv = vec2(atan(n.x, n.z), asin(clamp(n.y, -1., 1.))) * 3.1, h = vec2(1., 1.732), a = mod(uv, h) - h * .5, b = mod(uv - h * .5, h) - h * .5, g = dot(a, a) < dot(b, b) ? a : b, id = uv - g; g = abs(g); float hd = .5 - max(g.x, dot(g, vec2(.5, .866)));
  float linha = smoothstep(.06, .01, hd), borda = pow(1. - z, 2.2), acesa = smoothstep(.72, 1., ale(floor(id * 2.) + floor(uT * 3.))) * smoothstep(0., .12, hd), sobe = smoothstep(abre * 2.3 - 1.15, abre * 2.3 - 1.4, q.y), frente = exp(-quad2((q.y - abre * 2.3 + 1.25) / .06)) * step(abre, .99), lado = max(0., dot(vec3(q, z), normalize(vec3(-.4, .75, .5))));
  return vec4((uCor * (borda * 1.05 + linha * (.26 + borda * .8) + acesa * .28 + pow(lado, 18.) * .8) * sobe + alvo(.8) * (borda * borda * .6 * sobe + frente * .7)) * (1. - some) * smoothstep(1., .985, r), 0.);
}`],
    /* helice: fitas que sobem em volta. uP: quantas, tipo (0 luz, 1 pauta de música, 2 água), voltas */
    helice: [2, `vec4 helice(vec2 q) {
  float y = q.y * .5 + .5, abre = smoothstep(0., .34, uK) * 1.15, some = smoothstep(.66, 1., uK), vis = smoothstep(abre, abre - .14, y) * smoothstep(0., .05, y) * smoothstep(1., .8, y) * (1. - some); vec3 luz = vec3(0.); float al = 0.;
  for (int i = 0; i < 4; i++) { float fi = float(i); if (fi >= uP.x) break; float f = y * uP.z - uT * 4.4 + fi * 6.2832 / uP.x, R = uVira < 0. ? .2 + .6 * y : .66 * (1. - y * .3), fz = cos(f), inc = fz * R * uP.z * .5 / uAsp, L = (.075 + .06 * abs(fz)) * (uP.y > .5 && uP.y < 1.5 ? 1.7 : 1.), d = (q.x - sin(f) * R) / sqrt(1. + inc * inc) / L, b = .3 + .7 * (fz * .5 + .5), t;
    if (abs(d) > 1.6) continue;
    if (uP.y > 1.5) { float o = nuvem(vec2(f * 1.3, d * 1.6 + uSem)); t = smoothstep(1., .6, abs(d)); luz += (uCor * t * (.35 + o * .8) + vec3(1.) * (smoothstep(.55, .95, abs(d)) * t * .75 + smoothstep(.62, .75, o) * t * .6)) * b; al = max(al, t * .4 * b); }
    else if (uP.y > .5) { t = smoothstep(1., .96, abs(d)); float l = smoothstep(.2, .07, abs(fract((d * .5 + .5) * 5.) - .5)); luz += (alvo(.6) * l * 1.1 + uCor * .16) * t * b; }
    else { t = exp(-quad2(d / .55)); luz += (uCor * t * (.4 + .6 * nuvem(vec2(f * 2., d * 2. + uSem))) + alvo(.85) * exp(-quad2(d / .16)) * .8) * b; } }
  return vec4(luz * vis, al * vis);
}`],
    /* espada: de um ponto a outro. uP.x: 0 espada, 1 lança, 2 flecha */
    espada: [1, `vec4 espada(vec2 q) {
  float L = uAsp, X = (q.x * .5 + .5) * L, y = abs(q.y), some = smoothstep(.72, 1., uK), nasce = smoothstep(0., .08, uK), d, veio;
  if (uP.x < .5) { float g = L * .2, m = .27 * smoothstep(L, L * .84, X) * (1. - .22 * (X - g) / (L - g)); d = max(y - m, g - X); d = min(d, max(abs(X - g + .5 * y * y) - .10, y - .78)); d = min(d, max(y - .085, max(.2 - X, X - g))); d = min(d, length(vec2(X - .2, y)) - .15); veio = exp(-quad2(y / .06)) * step(g, X) * step(X, L * .8); }
  else if (uP.x < 1.5) { float c = 2.3; d = y - .07; d = min(d, max(y - .36 * min(1., (L - X) / c * 1.25) * smoothstep(L - c, L - c + .35, X), L - c - X)); d = min(d, max(abs(X - L + c) - .07, y - .42)); d = max(d, -X); veio = exp(-quad2(y / .05)) * step(L - c, X); }
  else { d = y - .055; d = min(d, max(y - .34 * (L - X) / 1.1, L - 1.1 - X)); d = min(d, max(abs(y - (.45 - .4 * abs(X - .55) / .55)) - .05, abs(X - .55) - .55)); veio = 0.; }
  float corpo = smoothstep(.04, -.04, d), halo = exp(-max(d, 0.) / .15), fio = exp(-quad2(d / .05)); vec3 metal = mix(uCor * .62, vec3(1.), .5 + .5 * smoothstep(.0, -.12, d)) * (1. - veio * .35);
  return vec4((metal * corpo + uCor * halo * .7 * (1. - corpo * .6) + alvo(.9) * fio * .55) * (1. - some) * nasce * smoothstep(1., .9, y), corpo * .92 * (1. - some) * nasce);
}`],
    /* asas: uP.x: 0 cristal, 1 penas, 2 fogo, 3 borboleta */
    asas: [0, `vec4 asas(vec2 q) {
  float abre = smoothstep(0., .26, uK), some = smoothstep(.76, 1., uK), bate = sin(uT * 4.6) * .1; vec2 p = vec2(abs(q.x), q.y); vec3 luz = vec3(0.); float al = 0.;
  if (uP.x > 2.5) {   /* borboleta: dois lobos de cada lado, com veios */
    p.x /= max(.05, abre) * (.86 + .14 * cos(uT * 6.)); vec2 v = p - vec2(.04, .0); float a = atan(v.y, v.x), r = length(v), R = a > -.12 ? .93 * pow(max(0., sin(clamp((a + .12) * 1.75, 0., 3.1416))), .42) : .66 * pow(max(0., sin(clamp((-a - .12) * 1.95, 0., 3.1416))), .5), d = r - R, dentro = smoothstep(.01, -.01, d), veio = exp(-abs(sin(a * 9.)) * r / .03) , mancha = smoothstep(.05, .02, abs(r - R * .74) - .04) * step(.55, fract(a * 2.9));
    luz = uCor * dentro * (.28 + .5 * r / max(R, .01)) + alvo(.8) * (exp(-quad2(d / .02)) * step(.02, R) + dentro * (veio * .4 + mancha * .5)); al = dentro * .5;
  } else for (int i = 0; i < 8; i++) {
    float f = float(i) / 7., ang = mix(1.12, -.72, f) * abre + bate * (1.2 - f) - (1. - abre) * 1.1, L = mix(.96, .4, pow(f, .8)) * (.4 + .6 * abre); vec2 dir = vec2(cos(ang), sin(ang)), v = p - vec2(.05, .06 - f * .2); float s = dot(v, dir), t = dot(v, vec2(-dir.y, dir.x)) + .2 * s * s, u = s / L; if (u < 0. || u > 1.) continue;
    float w = uP.x < .5 ? .072 * min(u * 3.4, (1. - u) * 1.7) * 1.25 : .082 * pow(sin(3.1416 * min(1., .12 + u * .86)), .6), d = abs(t) - w, corpo = smoothstep(.01, -.01, d), lado = uP.x < .5 ? (t > 0. ? 1. : .5) : .55 + .45 * u; float br = uP.x > 1.5 ? nuvem(vec2(u * 3.4 - uT * 3.2, t * 16. + float(i) * 3.)) : 0.; if (uP.x > 1.5) lado = .35 + br * 1.1 * (1. - u * .45);
    luz = mix(luz, (uP.x > 1.5 ? mix(uCor, vec3(1., .86, .42), smoothstep(.45, .8, br)) : mix(uCor, vec3(1.), lado * .5)) * lado, corpo * .9) + alvo(.75) * exp(-quad2(d / .011)) * .42; al = max(al, corpo * .8);
  }
  luz += uCor * exp(-dot(q, q) / .09) * .4; return vec4(luz * (1. - some) * abre * smoothstep(1., .93, max(abs(q.x), abs(q.y))), al * (1. - some) * abre);
}`],
    /* gaiola: gaiola de luz que desce */
    gaiola: [2, `vec4 gaiola(vec2 q) {
  float y = q.y * .5 + .5, abre = smoothstep(0., .2, uK), some = smoothstep(.8, 1., uK), R = .8 * (y > .7 ? sqrt(max(0., 1. - quad2((y - .7) / .28))) : 1.), vis = smoothstep(1. - abre * 1.12, 1.1 - abre * 1.12, y) * (1. - some); vec3 luz = vec3(0.);
  for (int i = 0; i < 11; i++) { float a = float(i) / 11. * 6.2832 + uT * .4, f = cos(a) * .5 + .5, d = abs(q.x - sin(a) * R), w = .010 + .014 * f; luz += (uCor * exp(-d / (w * 2.4)) * .5 + alvo(.72) * exp(-quad2(d / w)) * 1.1) * (.22 + .78 * f) * step(.02, y) * step(y, .985); }
  for (int j = 0; j < 3; j++) { float yj = .04 + float(j) * .33, d = abs(length(vec2(q.x / .8, (y - yj) / .042)) - 1.); luz += (uCor * exp(-d / .3) * .35 + alvo(.72) * exp(-quad2(d / .16)) * .9) * (y < yj ? 1. : .35); }
  return vec4(luz * vis * smoothstep(1., .92, abs(q.x)), 0.);
}`],
    /* mordida: mandíbula que fecha; uP.x 1 = abre (rugido) */
    mordida: [0, `vec4 mordida(vec2 q) {
  float inv = uP.x > .5 ? max(0., .44 - uK * 1.9) : uK, fecha = smoothstep(.08, .36, inv), some = uP.x > .5 ? smoothstep(.7, 1., uK) : smoothstep(.6, 1., uK), nasce = smoothstep(0., .1, uK), ab = mix(.62, .0, fecha * fecha), x = q.x, yy = abs(q.y), arco = ab * (1. - x * x * .7), comp = .30 * (1. - .45 * x * x), c = abs(fract(x * 3.2 + (q.y > 0. ? .0 : .5)) - .5), t = (yy - arco) / comp;
  float dente = c - t * .5, d = t < 0. ? 1. : t < 1. ? dente * .31 : -.08; d = max(d, abs(x) - .93); float gen = smoothstep(1.75, 1.1, t + (nuvem(vec2(x * 7. + uSem, uT * 3.)) - .5) * .9), corpo = smoothstep(.012, -.012, d) * gen, fio = exp(-quad2(d / .014)) * step(0., t) * step(t, 1.02), halo = exp(-max(d, 0.) / .05) * step(-.25, t) * gen, estouro = exp(-quad2((inv - .38) / .07)) * exp(-quad2(q.y / .08)) * (1. - x * x);
  return vec4((uCor * (halo * .8 * (1. - corpo) + corpo * .05 + exp(-quad2((t - 1.) / .16)) * corpo * .4) + alvo(.7) * fio * .9 + alvo(.8) * estouro * 1.4) * (1. - some) * nasce, corpo * .93 * (1. - some) * nasce);
}`],
  }];
  const TIPOS = {}; GRUPOS.forEach((g, i) => Object.entries(g).forEach(([n, [modo]], k) => { TIPOS[n] = [k, modo, i]; }));
  const COBRE = { coluna: .4, onda: .62, circulo: .62, cometa: .6, estalo: .5, domo: .42, helice: .6, gaiola: .62, raio: .8 };   /* quanto o brilho tapa o que está atrás (em cima da grama clara a cor não desbota) */
  const VERT = `uniform vec3 uDe, uPara; uniform vec2 uTam; uniform float uModo, uGira, uFrente; varying vec2 vQ;
void main() {
  vQ = position.xy * 2.; vec4 mv; float c = cos(uGira), s = sin(uGira);
  if (uModo < .5) { mv = modelViewMatrix * vec4(0., 0., 0., 1.); vec2 q = position.xy * uTam; mv.xy += vec2(q.x * c - q.y * s, q.x * s + q.y * c); }
  else if (uModo < 1.5) { vec3 a = (viewMatrix * vec4(uDe, 1.)).xyz, b = (viewMatrix * vec4(uPara, 1.)).xyz, l = cross(b - a, (a + b) * .5); l /= max(length(l), .0001); mv = vec4(mix(a, b, position.x + .5) + l * position.y * uTam.y, 1.); }
  else if (uModo < 2.5) { mv = modelViewMatrix * vec4(0., (position.y + .5) * uTam.y, 0., 1.); mv.x += position.x * uTam.x; }
  else { vec2 q = vec2(position.x * c - position.y * s, position.x * s + position.y * c) * uTam; mv = modelViewMatrix * vec4(q.x, 0., q.y, 1.); }
  gl_Position = projectionMatrix * mv;
  /* a profundidade vem um pouco para a frente: o golpe aparece por cima do bicho, sem entrar no corpo dele */
  vec4 f = mv; f.z = min(f.z + uFrente, -.25); f = projectionMatrix * f; gl_Position.z = f.z / f.w * gl_Position.w;
}`;
  const CAB = `uniform float uTipo, uK, uSem, uVira, uT, uAsp, uCobre, uForca; uniform vec3 uCor, uP; uniform sampler2D uMapa; varying vec2 vQ;
float ale(vec2 p) { p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
float rui(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(ale(i), ale(i + vec2(1., 0.)), f.x), mix(ale(i + vec2(0., 1.)), ale(i + vec2(1., 1.)), f.x), f.y); }
float nuvem(vec2 p) { return rui(p) * .6 + rui(p * 2.3 + 7.) * .28 + rui(p * 5.1 + 3.) * .12; }
float zig(float x, float s) { float i = floor(x), f = fract(x); return mix(ale(vec2(i, s)), ale(vec2(i + 1., s)), f) - .5; }
float quad2(float x) { return x * x; }
/* clareia a cor: vermelho esquenta para brasa (branco puro deixava rosa), as outras vão para o branco */
vec3 alvo(float k) { return mix(uCor, mix(vec3(1.), vec3(1., .82, .5), clamp(uCor.r - max(uCor.g, uCor.b), 0., 1.)), k); }
`;
  const frag = g => { const n = Object.keys(g); return CAB + n.map(k => g[k][1]).join('\n') + '\nvoid main() { vec4 c; ' + n.map((k, i) => (i ? 'else ' : '') + (i < n.length - 1 ? `if (uTipo < ${i}.5) ` : '') + `c = ${k}(vQ);`).join(' ') + ' c.rgb *= uForca; float l = max(c.r, max(c.g, c.b)); if (c.a + l < .012) discard; gl_FragColor = vec4(min(c.rgb, vec3(1.6)), clamp(max(c.a, l * uCobre), 0., 1.)); }'; };
  const FRAGS = GRUPOS.map(frag);
  /* desenho do círculo mágico, fino e em 512: vermelho = anéis e letras de fora, verde = estrela de dentro, azul = halo borrado */
  const MAPA = (() => {
    const N = 512, faz = f => { const c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'); x.translate(N / 2, N / 2); x.strokeStyle = x.fillStyle = '#fff'; f(x); return c; }, TAU = 6.2832;
    const fora = x => { const anel = (r, l) => { x.lineWidth = l; x.beginPath(); x.arc(0, 0, r, 0, TAU); x.stroke(); }; anel(246, 3.2); anel(238, 1.2); anel(202, 1.6); anel(196, .9);
      x.font = 'bold 25px serif'; x.textAlign = 'center'; const L = 'ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗᛚᛝ'; for (let i = 0; i < 22; i++) { x.save(); x.rotate(i / 22 * TAU); x.fillText(L[i], 0, -211); x.restore(); }
      for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; x.beginPath(); x.arc(Math.cos(a) * 196, Math.sin(a) * 196, 13, 0, TAU); x.save(); x.globalCompositeOperation = 'destination-out'; x.fill(); x.restore(); x.lineWidth = 2; x.stroke(); x.beginPath(); x.arc(Math.cos(a) * 196, Math.sin(a) * 196, 5, 0, TAU); x.fill(); }
      for (let i = 0; i < 72; i++) { const a = i / 72 * TAU, r = i % 3 ? 191 : 184; x.lineWidth = 1.2; x.beginPath(); x.moveTo(Math.cos(a) * 196, Math.sin(a) * 196); x.lineTo(Math.cos(a) * r, Math.sin(a) * r); x.stroke(); } };
    const dentro = x => { x.lineWidth = 2; for (let k = 0; k < 2; k++) { x.beginPath(); for (let i = 0; i <= 3; i++) { const a = i / 3 * TAU + k * Math.PI / 3; x.lineTo(Math.cos(a) * 172, Math.sin(a) * 172); } x.stroke(); } x.lineWidth = 1; for (let k = 0; k < 2; k++) { x.beginPath(); for (let i = 0; i <= 3; i++) { const a = i / 3 * TAU + k * Math.PI / 3; x.lineTo(Math.cos(a) * 156, Math.sin(a) * 156); } x.stroke(); }
      for (const [r, l] of [[86, 2], [80, 1], [40, 1.6]]) { x.lineWidth = l; x.beginPath(); x.arc(0, 0, r, 0, TAU); x.stroke(); } for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; x.lineWidth = 1.4; x.beginPath(); x.moveTo(Math.cos(a) * 40, Math.sin(a) * 40); x.quadraticCurveTo(Math.cos(a + .35) * 62, Math.sin(a + .35) * 62, Math.cos(a) * 80, Math.sin(a) * 80); x.stroke(); } };
    const A = faz(fora), D = faz(dentro), H = faz(x => { x.filter = 'blur(7px)'; for (let k = 0; k < 2; k++) x.drawImage(A, -N / 2, -N / 2); }), c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d', { willReadFrequently: true }), pega = k => k.getContext('2d').getImageData(0, 0, N, N).data, a = pega(A), d = pega(D), h = pega(H), im = x.createImageData(N, N);
    for (let i = 0; i < im.data.length; i += 4) { im.data[i] = a[i + 3]; im.data[i + 1] = d[i + 3]; im.data[i + 2] = h[i + 3]; im.data[i + 3] = 255; } x.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return t;
  })();
  /* folha de símbolos (4 x 4, um só canal de 512): guarda a distância até a borda, então fica nítido em qualquer tamanho */
  const SIMBOLOS = ['coracao', 'coroa', 'escudo', 'olho', 'folha', 'lua', 'infinito', 'marca', 'relogio', 'espiral', 'nota', 'irmaos', 'cruz', 'pena', 'gota', 'pata'];
  const SIMB = (() => {
    const N = 128, D = 16, out = new Uint8Array(N * N * 16), TAU = 6.2832, c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d', { willReadFrequently: true }), INF = 1e9;
    /* espinho curvo que afina: passa pelos pontos, de r0 a r1 (de t0 a t1 do caminho) */
    const espinho = (pts, r0, r1, t0 = 0, t1 = 1) => { const cv = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(p[0], p[1], 0))), v3 = new THREE.Vector3(); for (let i = 0; i <= 90; i++) { const k = t0 + (t1 - t0) * i / 90; cv.getPoint(k, v3); x.beginPath(); x.arc(v3.x, v3.y, r0 + (r1 - r0) * k, 0, TAU); x.fill(); } };
    const faz = {
      coracao() { x.beginPath(); x.moveTo(64, 108); x.bezierCurveTo(6, 66, 16, 20, 42, 20); x.bezierCurveTo(56, 20, 64, 32, 64, 38); x.bezierCurveTo(64, 32, 72, 20, 86, 20); x.bezierCurveTo(112, 20, 122, 66, 64, 108); x.fill(); },
      coroa() { x.beginPath(); x.moveTo(18, 96); x.lineTo(12, 40); x.lineTo(40, 66); x.lineTo(64, 22); x.lineTo(88, 66); x.lineTo(116, 40); x.lineTo(110, 96); x.closePath(); x.fill(); x.fillRect(18, 101, 92, 8); for (const [a, b] of [[12, 34], [64, 16], [116, 34]]) { x.beginPath(); x.arc(a, b, 6, 0, TAU); x.fill(); } },
      escudo() { x.beginPath(); x.moveTo(64, 12); x.quadraticCurveTo(86, 26, 110, 26); x.quadraticCurveTo(112, 84, 64, 116); x.quadraticCurveTo(16, 84, 18, 26); x.quadraticCurveTo(42, 26, 64, 12); x.fill(); x.globalCompositeOperation = 'destination-out'; x.lineWidth = 5; x.beginPath(); x.moveTo(64, 28); x.quadraticCurveTo(82, 38, 98, 38); x.quadraticCurveTo(98, 78, 64, 102); x.quadraticCurveTo(30, 78, 30, 38); x.quadraticCurveTo(46, 38, 64, 28); x.stroke(); x.globalCompositeOperation = 'source-over'; },
      olho() { x.lineWidth = 8; x.beginPath(); x.moveTo(8, 64); x.quadraticCurveTo(64, 8, 120, 64); x.quadraticCurveTo(64, 120, 8, 64); x.stroke(); x.beginPath(); x.arc(64, 64, 19, 0, TAU); x.fill(); x.globalCompositeOperation = 'destination-out'; x.beginPath(); x.ellipse(64, 64, 4.5, 13, 0, 0, TAU); x.fill(); x.globalCompositeOperation = 'source-over'; },
      folha() { for (const [a, k] of [[0, 1], [-.95, .72], [.95, .72]]) { x.save(); x.translate(64, 108); x.rotate(a); x.scale(k, k); x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(-34, -46, 0, -94); x.quadraticCurveTo(34, -46, 0, 0); x.fill(); x.globalCompositeOperation = 'destination-out'; x.lineWidth = 3.5; x.beginPath(); x.moveTo(0, -8); x.lineTo(0, -78); x.stroke(); x.restore(); x.globalCompositeOperation = 'source-over'; } },
      lua() { x.beginPath(); x.arc(60, 64, 48, 0, TAU); x.fill(); x.globalCompositeOperation = 'destination-out'; x.beginPath(); x.arc(82, 54, 42, 0, TAU); x.fill(); x.globalCompositeOperation = 'source-over'; for (const [a, b, r] of [[90, 44, 8], [102, 74, 5]]) { x.beginPath(); for (let i = 0; i < 8; i++) { const q = i / 8 * TAU, k = i % 2 ? r * .4 : r; x.lineTo(a + Math.cos(q) * k, b + Math.sin(q) * k); } x.fill(); } },
      infinito() { x.lineWidth = 11; x.beginPath(); for (let i = 0; i <= 80; i++) { const t = i / 80 * TAU, k = 52 / (1 + Math.sin(t) * Math.sin(t)); x.lineTo(64 + Math.cos(t) * k, 64 + Math.sin(t) * Math.cos(t) * k * 1.15); } x.stroke(); },
/* a Quinta Marca (Escolha): cinco espinhos em roda. No livro as marcas são de dois, três e quatro espinhos; o desenho da quinta foi criado para o jogo */
      marca() { for (let i = 0; i < 5; i++) { const a = -TAU / 4 + i * TAU / 5; espinho([[64 + Math.cos(a - .5) * 13, 66 + Math.sin(a - .5) * 13], [64 + Math.cos(a - .32) * 30, 66 + Math.sin(a - .32) * 30], [64 + Math.cos(a + .02) * 44, 66 + Math.sin(a + .02) * 44], [64 + Math.cos(a + .3) * 60, 66 + Math.sin(a + .3) * 60]], 8.5, 1); } x.lineWidth = 3.5; x.beginPath(); x.arc(64, 66, 38, 0, TAU); x.stroke(); x.beginPath(); x.arc(64, 66, 6, 0, TAU); x.fill(); },
      relogio() { x.lineWidth = 6; x.beginPath(); x.arc(64, 64, 54, 0, TAU); x.stroke(); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, r = i % 3 ? 44 : 38; x.lineWidth = i % 3 ? 3.5 : 6; x.beginPath(); x.moveTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); x.lineTo(64 + Math.cos(a) * 48, 64 + Math.sin(a) * 48); x.stroke(); } x.lineWidth = 6; x.beginPath(); x.moveTo(64, 28); x.lineTo(64, 64); x.lineTo(88, 78); x.stroke(); x.beginPath(); x.arc(64, 64, 6, 0, TAU); x.fill(); },
      espiral() { for (let b = 0; b < 3; b++) { x.beginPath(); for (let i = 0; i <= 40; i++) { const t = i / 40, a = b / 3 * TAU + t * 4.4, r = 6 + t * 50; x.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } for (let i = 40; i >= 0; i--) { const t = i / 40, a = b / 3 * TAU + t * 4.4 - .5 * (1 - t) - .12, r = 6 + t * 50; x.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } x.fill(); } x.beginPath(); x.arc(64, 64, 11, 0, TAU); x.fill(); },
      nota() { for (const [a, b] of [[34, 98], [88, 90]]) { x.beginPath(); x.ellipse(a, b, 16, 12, -.4, 0, TAU); x.fill(); } x.lineWidth = 7; x.beginPath(); x.moveTo(47, 96); x.lineTo(47, 30); x.moveTo(101, 88); x.lineTo(101, 22); x.stroke(); x.beginPath(); x.moveTo(43, 24); x.lineTo(105, 14); x.lineTo(105, 34); x.lineTo(43, 44); x.fill(); },
/* o símbolo dos irmãos: "dois espinhos entrelaçados" (livro I) */
      irmaos() { const A = [[34, 118], [92, 82], [40, 42], [84, 4]], B = A.map(([a, b]) => [128 - a, b]); espinho(A, 11, 1); x.globalCompositeOperation = 'destination-out'; espinho(B, 15.5, 4, .1, .95); x.globalCompositeOperation = 'source-over'; espinho(B, 11, 1); x.globalCompositeOperation = 'destination-out'; espinho(A, 15.5, 5, .4, .62); x.globalCompositeOperation = 'source-over'; espinho(A, 11, 1, .36, .66); },
      cruz() { x.beginPath(); x.roundRect(48, 14, 32, 100, 8); x.roundRect(14, 48, 100, 32, 8); x.fill(); },
      pena() { x.save(); x.translate(64, 64); x.rotate(.6); x.beginPath(); x.moveTo(0, 56); x.quadraticCurveTo(-30, 10, -4, -54); x.quadraticCurveTo(30, -20, 16, 18); x.quadraticCurveTo(10, 38, 0, 56); x.fill(); x.globalCompositeOperation = 'destination-out'; x.lineWidth = 3; x.beginPath(); x.moveTo(0, 48); x.quadraticCurveTo(2, 0, -2, -40); x.stroke(); x.lineWidth = 3; x.beginPath(); x.moveTo(1, 16); x.lineTo(20, 2); x.moveTo(1, 2); x.lineTo(-20, -12); x.stroke(); x.restore(); x.globalCompositeOperation = 'source-over'; },
      gota() { x.beginPath(); x.moveTo(64, 10); x.bezierCurveTo(74, 40, 102, 58, 102, 82); x.arc(64, 82, 38, 0, Math.PI); x.bezierCurveTo(26, 58, 54, 40, 64, 10); x.fill(); x.globalCompositeOperation = 'destination-out'; x.lineWidth = 6; x.beginPath(); x.arc(64, 82, 24, .5, 1.7); x.stroke(); x.globalCompositeOperation = 'source-over'; },
      pata() { x.beginPath(); x.ellipse(64, 86, 28, 22, 0, 0, TAU); x.fill(); for (const [a, b, r] of [[26, 58, -.5], [48, 38, -.15], [80, 38, .15], [102, 58, .5]]) { x.save(); x.translate(a, b); x.rotate(r); x.beginPath(); x.ellipse(0, 0, 10, 14, 0, 0, TAU); x.fill(); x.beginPath(); x.moveTo(-6, -16); x.lineTo(0, -34); x.lineTo(6, -16); x.fill(); x.restore(); } },
    };
    /* transformada de distância exata, linha por linha e coluna por coluna */
    const f = new Float64Array(N), v = new Int16Array(N), z = new Float64Array(N + 1), edt = (g, ini, passo) => { let k = 0; v[0] = 0; z[0] = -INF; z[1] = INF; for (let q = 0; q < N; q++) f[q] = g[ini + q * passo]; for (let q = 1; q < N; q++) { let s; do { const r = v[k]; s = (f[q] + q * q - f[r] - r * r) / (2 * q - 2 * r); } while (s <= z[k] && --k > -1); k++; v[k] = q; z[k] = s; z[k + 1] = INF; } for (let q = 0, k2 = 0; q < N; q++) { while (z[k2 + 1] < q) k2++; g[ini + q * passo] = f[v[k2]] + quad(q - v[k2]); } }, quad = a => a * a;
    SIMBOLOS.forEach((n, i) => {
      x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, N, N); x.fillStyle = x.strokeStyle = '#fff'; x.lineCap = x.lineJoin = 'round'; x.save(); x.translate(64, 64); x.scale(.86, .86); x.translate(-64, -64); faz[n](); x.restore(); const d = x.getImageData(0, 0, N, N).data, A = new Float64Array(N * N), B = new Float64Array(N * N);
      for (let k = 0; k < N * N; k++) { const a = d[k * 4 + 3] / 255; A[k] = a === 1 ? 0 : a === 0 ? INF : quad(Math.max(0, .5 - a)); B[k] = a === 1 ? INF : a === 0 ? 0 : quad(Math.max(0, a - .5)); }
      for (const g of [A, B]) { for (let k = 0; k < N; k++) edt(g, k, N); for (let k = 0; k < N; k++) edt(g, k * N, 1); }
      const cx = i % 4, cy = i >> 2; for (let py = 0; py < N; py++) for (let px = 0; px < N; px++) { const k = py * N + px, dist = Math.sqrt(A[k]) - Math.sqrt(B[k]); out[((cy + 1) * N - 1 - py) * N * 4 + cx * N + px] = Math.max(0, Math.min(255, Math.round(127.5 - dist / D * 127.5))); }
    });
    const t = new THREE.DataTexture(out, N * 4, N * 4, THREE.RedFormat); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
  })();
  const material = g => new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAGS[g], transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, fog: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendEquation: THREE.AddEquation,
    uniforms: { uTipo: { value: 0 }, uModo: { value: 0 }, uK: { value: 0 }, uSem: { value: 0 }, uVira: { value: 1 }, uT: { value: 0 }, uAsp: { value: 1 }, uCobre: { value: .72 }, uForca: { value: 1 }, uGira: { value: 0 }, uFrente: { value: 1 }, uTam: { value: new THREE.Vector2(1, 1) }, uDe: { value: new THREE.Vector3() }, uPara: { value: new THREE.Vector3() }, uP: { value: new THREE.Vector3() }, uCor: { value: new THREE.Color(VERMELHO) }, uMapa: { value: MAPA } } });
  const livres = [[], []];   /* os quadros são reaproveitados: numa luta longa não se cria nada novo */
  /* luz('coluna', { x, y, z, w, h, cor, life, p, ... }): devolve a peça viva; upd(k, dt, f) roda a cada quadro; f.acaba() termina antes.
     atraso: começa depois (s); modo: muda como o quadro fica (3 = deitado no chão); sim: nome do símbolo */
  const CALMA = typeof Calma !== 'undefined' ? Calma : null;   /* 🌫️ os efeitos de quem joga saem mais suaves e na cor da skin (calma.js) */
  function luz(tipo, o) { if (CALMA && CALMA.cx) o = CALMA.luz(tipo, o);
    const [n, modo0, g] = TIPOS[tipo], modo = o.modo === undefined ? modo0 : o.modo, m = livres[g].pop() || new THREE.Mesh(PLANO, material(g)), u = m.material.uniforms, h = o.h || 2, w = o.w || h; m.userData.g = g; m.frustumCulled = false; m.renderOrder = modo === 3 ? 4 : o.ordem || 6; m.visible = !o.atraso; m.position.set(o.x || 0, o.y || 0, o.z || 0);
    u.uTipo.value = n; u.uModo.value = modo; u.uK.value = 0; u.uT.value = 0; u.uSem.value = Math.random() * 40; u.uVira.value = o.vira || 1; u.uCor.value.setHex(o.cor === undefined ? VERMELHO : o.cor); u.uFrente.value = o.frente === undefined ? .3 : o.frente; u.uGira.value = o.gira || 0; u.uCobre.value = o.cobre || COBRE[tipo] || .92; u.uForca.value = o.forca === undefined ? 1 : o.forca;
    u.uTam.value.set(w, h); u.uAsp.value = h / w; if (o.sim) { const i = SIMBOLOS.indexOf(o.sim); u.uP.value.set(i % 4, i >> 2, o.cheio ? 1 : 0); u.uMapa.value = SIMB; } else { if (o.p) u.uP.value.set(...o.p); else u.uP.value.set(1, 1, 1); if (g) u.uMapa.value = MAPA; }
    const f = { m, u, cx: CALMA && CALMA.cx, peso: Math.min(70, w * h) * (modo === 3 ? .35 : 1), t: -(o.atraso || 0), max: o.life || .5, quadro: true, upd: o.upd, inicio: o.inicio, fim: o.fim, acaba() { f.t = f.max; }, pontos(a, b) { u.uDe.value.copy(a); u.uPara.value.copy(b); u.uAsp.value = a.distanceTo(b) / (h * .5); } }; if (modo === 1) f.pontos(o.de, o.para);
    scene.add(m); vivos.push(f); return f;
  }
  function quadro(tipo, o) {   /* os quatro golpes que chegam por SpriteKit.fx */
    const h = o.h || 2, L = o.life || .45, base = { cor: o.cor || VERMELHO, x: o.x, y: o.y, z: o.z, frente: 1.2 + h * .5 };
    if (tipo === 'raio') return luz('raio', { ...base, de: o.from, para: o.to, h: h * 1.5, life: L * 1.1, frente: .3, p: [.3, .42, 1] }).m;
    if (tipo === 'garra') return luz('garra', { ...base, h: h * 1.25, life: L * 1.25, vira: o.flip ? -1 : 1, gira: (Math.random() - .5) * 1.1 }).m;
    return luz('explosao', { ...base, w: h * 1.7, h: h * 1.5, life: L * 1.1 }).m;
  }

  // ---------------- espinhos 3D: um cacho grande (0) e um par (1), pretos com veias em brasa, saindo da pedra quebrada
  const formas = {};
  function forma(n, cor) {
    const ch = n + '|' + cor; if (formas[ch]) return formas[ch];
    const o = obra(), rd = sorteio(n * 17 + 5), c = new THREE.Color(cor), esc = M(0x17101a, { tx: 'metal', roughness: .5, metalness: .25 }), brasa = B(c), terra = M(0x5a4c4a, { tx: 'pedra' });
    const lista = n ? [[-.17, .02, .95, -.12], [.15, -.03, 1.05, .08], [-.36, .1, .42, -.45], [.36, .06, .5, .42], [.02, .2, .36, .1]] : [[0, 0, 1, .02], [-.2, .05, .7, -.16], [.21, -.04, .74, .15], [-.37, -.03, .44, -.34], [.38, .07, .48, .34], [.08, .24, .46, .1], [-.1, -.24, .5, -.08]];
    for (const [x, z, h, inc] of lista) {
      const r = .035 + h * .072, g = rd() * 6, cx = Math.cos(g) * .05 * h, cz = Math.sin(g) * .05 * h, pt = [[x, -.12, z], [x + inc * .18 * h + cx, h * .34, z + cz], [x + inc * .42 * h + cx * .6, h * .7, z + cz * .4], [x + inc * .7 * h, h, z]];
      o.p(afila(pt, r, .003, 7, 6, t => 1 + .13 * Math.sin(t * 19 + g)), esc);
      for (let k = 0; k < 3; k++) { const a = g + k * 2.1, d = r * .93; o.p(afila([[x + Math.cos(a) * d, -.02, z + Math.sin(a) * d], [x + inc * .18 * h + cx + Math.cos(a + .5) * d * .78, h * .32, z + cz + Math.sin(a + .5) * d * .78], [x + inc * .34 * h + cx * .7 + Math.cos(a + .9) * d * .5, h * (.5 + rd() * .16), z + cz * .5 + Math.sin(a + .9) * d * .5]], .009 + h * .005, .0015, 5, 3), brasa); }
    }
    for (let k = 0; k < 9; k++) { const a = k / 9 * 6.283 + rd() * .4, d = .36 + rd() * .16; o.p(rocha(k + n * 9, 0), terra, Math.cos(a) * d, .02, Math.sin(a) * d * .8, .045 + rd() * .035, .03 + rd() * .03, .04 + rd() * .035, rd(), rd() * 6, rd()); }
    for (let k = 0; k < 8; k++) { const a = k / 7 * 6.283 + .3, d = .3 + rd() * .3; o.p(afila([[Math.cos(a) * .1, .012, Math.sin(a) * .1], [Math.cos(a + .12) * d * .6, .016, Math.sin(a + .12) * d * .55], [Math.cos(a) * d, .01, Math.sin(a) * d * .9]], .022, .003, 4, 3), brasa); }
    const g = o.fim(.35).geometry, P3 = g.attributes.position, E = g.attributes.aEm, C3 = g.attributes.aCor;
    /* a base dos espinhos fica em brasa e vai escurecendo até a ponta */
    for (let i = 0; i < P3.count; i++) { const e = E.array, j = i * 4; if (e[j] + e[j + 1] + e[j + 2] > 30 || C3.array[j] > 110) continue; const k = Math.pow(Math.max(0, 1 - P3.getY(i) / .42), 1.7) * .95; e[j] = c.r * 255 * k; e[j + 1] = c.g * 255 * k; e[j + 2] = c.b * 255 * k; }
    E.needsUpdate = true; return (formas[ch] = g);
  }
  /* cristal ou lasca de pedra: prisma de faces planas com a ponta torta */
  function prisma(h, r, lados, sem) {
    const rd = sorteio(sem), an = Array.from({ length: lados }, (_, i) => (i + (rd() - .5) * .5) / lados * 6.283), rr = an.map(() => r * (.8 + rd() * .4)), hh = an.map(() => h * (.62 + rd() * .18)), topo = [(rd() - .5) * r * .9, h, (rd() - .5) * r * .9], P3 = [], a = (i, k, y) => [Math.cos(an[i % lados]) * rr[i % lados] * k, y, Math.sin(an[i % lados]) * rr[i % lados] * k];
    for (let i = 0; i < lados; i++) { const j = i + 1, b0 = a(i, .72, -.12 * h), b1 = a(j, .72, -.12 * h), m0 = a(i, 1, hh[i]), m1 = a(j, 1, hh[j % lados]); P3.push(...b0, ...m1, ...b1, ...b0, ...m0, ...m1, ...m0, ...topo, ...m1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P3, 3)); g.computeVertexNormals(); return g;
  }
  /* cacho de cristal ou de pedra para as magias das outras classes (4 feitios por cor) */
  function formaBroto(tipo, v, cor) {
    const ch = tipo + v + '|' + cor; if (formas[ch]) return formas[ch];
    const o = obra(), rd = sorteio(v * 31 + 3), c = new THREE.Color(cor), claro = c.clone().lerp(new THREE.Color(0xffffff), .45), pedra = tipo === 'rocha';
    const ma = pedra ? [M(c, { tx: 'pedra' }), M(c.clone().multiplyScalar(.72), { tx: 'pedra' })] : [M(claro, { tx: 'gelo', emissive: c, emissiveIntensity: .3 }), M(c, { tx: 'gelo', emissive: c, emissiveIntensity: .22 }), M(c.clone().multiplyScalar(.62), { tx: 'gelo', emissive: c, emissiveIntensity: .12 })], n = pedra ? 4 : 6;
    for (let k = 0; k < n; k++) { const a = k * 2.4 + v, d = k ? .13 + rd() * .16 : 0, h = k ? .38 + rd() * .38 : 1, inc = k ? .22 + rd() * .3 : .05; o.p(prisma(h, (pedra ? .15 : .085) * (.7 + h * .5), pedra ? 5 : 6, k * 7 + v * 13 + 2), ma[k % ma.length], Math.cos(a) * d, 0, Math.sin(a) * d, 1, 1, 1, Math.sin(a) * inc, 0, -Math.cos(a) * inc); }
    for (let k = 0; k < 7; k++) { const a = k / 7 * 6.283 + rd() * .5, d = .24 + rd() * .2; o.p(rocha(k + v * 5, 0), ma[k % ma.length], Math.cos(a) * d, .02, Math.sin(a) * d, .03 + rd() * .035, .025 + rd() * .03, .03 + rd() * .03, rd(), rd() * 6, rd()); }
    return (formas[ch] = o.fim(.35, pedra ? {} : { luz: .5 }).geometry);
  }
  /* espalha n brotos em volta de (x, z): tipo 'rocha', 'cristal' ou 'espinho' (h = altura do maior) */
  function brotos(x, z, n, r, cor, tipo, life = .9, h = 1.6) {
    if (CALMA && CALMA.cx) { n = CALMA.qtd(n); h *= CALMA.altura(); if (tipo !== 'rocha') cor = CALMA.corDe(cor); }
    const q = Math.max(1, Math.round(n / 1.7)); for (let i = 0; i < q; i++) { const a = i / q * 6.283 + Math.random() * .7, d = n === 1 ? 0 : r * (.28 + Math.random() * .62), px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d, H = h * (.75 + Math.random() * .6), g = tipo === 'espinho' ? forma(i % 2, cor) : formaBroto(tipo, i % 4, cor); brota(g, px, groundY(px, pz), pz, H, life, i === 0); }
  }
  const malhas = [];
  /* um broto só. tipo: 'espinho', 'cristal' ou 'rocha'. o: h, cor, life, atraso, v (feitio), gira (direção), inc (inclina para essa direção), po */
  function broto(tipo, x, z, o = {}) {
    if (CALMA && CALMA.cx) { o = { ...o, h: (o.h || 2) * CALMA.altura() }; if (tipo !== 'rocha') o.cor = CALMA.corDe(o.cor || VERMELHO); }
    const g = tipo === 'espinho' ? forma((o.v || 0) % 2, o.cor || VERMELHO) : formaBroto(tipo, (o.v || 0) % 4, o.cor || 0x8f8172), m = brota(g, x, o.y === undefined ? groundY(x, z) : o.y, z, o.h || 2, o.life || .8, o.po), f = vivos[vivos.length - 1];
    f.t = -(o.atraso || 0); if (o.inc !== undefined) { m.rotation.order = 'YXZ'; m.rotation.set(o.inc, Math.PI / 2 - (o.gira || 0), 0); } return f;
  }
  /* pedra ou cristal solto no ar: upd(k, dt, f) move f.m; fim(f) roda quando acaba */
  function solto(tipo, o) { if (CALMA && CALMA.cx && CALMA.cx.p && tipo !== 'rocha') o = { ...o, cor: CALMA.corDe(o.cor) };
    const ch = 's' + tipo + '|' + o.cor; if (!formas[ch]) { const b = obra(), c = new THREE.Color(o.cor); if (tipo === 'rocha') b.p(rocha(3, 1, .22), M(c, { tx: 'pedra' }), 0, 0, 0, .5, .42, .46); else { const cl = M(c.clone().lerp(new THREE.Color(0xffffff), .4), { tx: 'gelo', emissive: c, emissiveIntensity: .4 }); b.p(prisma(.62, .13, 6, 5), cl); b.p(prisma(.42, .13, 6, 5), cl, 0, 0, 0, 1, -1, 1); } formas[ch] = b.fim(.5, { luz: .5 }).geometry; }
    const m = malhas.pop() || new THREE.Mesh(PLANO, LITM); m.geometry = formas[ch]; m.userData.g0 = null; m.castShadow = m.receiveShadow = false; m.visible = !o.atraso; m.rotation.set(Math.random() * 3, Math.random() * 6, Math.random() * 3); m.scale.setScalar(o.h || 1); m.position.set(o.x || 0, o.y || 0, o.z || 0); scene.add(m);
    const f = { m, cx: CALMA && CALMA.cx, t: -(o.atraso || 0), max: o.life || .8, solto: true, upd: o.upd, fim: o.fim, acaba() { f.t = f.max; } }; vivos.push(f); return f;
  }
  function brota(geo, x, y, z, h, life, pó) {
    const m = malhas.pop() || new THREE.Mesh(PLANO, LITM); m.geometry = geo; m.userData.g0 = null;   /* 01/01: a peça é reaproveitada, e o modelo de longe (pintura3d.js) guardava o formato de antes e punha de volta: espinho virava pedra, cristal trocava de cor */
    m.castShadow = false; m.receiveShadow = false; m.visible = true;
    m.position.set(x, y - .03, z); m.rotation.order = 'XYZ'; m.rotation.set(0, Math.random() * 6.283, 0); m.scale.set(h, .001, h); scene.add(m); vivos.push({ m, t: -Math.random() * .07, max: life * 1.15, h, y: y - .03 });
    if (pó && typeof VFX !== 'undefined') VFX.particle(new THREE.Vector3(x, y + .3, z), 0x6a5a60, { map: VFX.T.smoke, size: h * .5, grow: 1.6, speed: 1.2, op: .45 });
    return m;
  }
  const espinhos = (n, o) => brota(forma(n, o.cor || VERMELHO), o.x, o.y, o.z, o.h || 2, o.life || .6, (o.h || 2) > 2.2);

  function fx(nome, o) { if (CALMA && CALMA.cx && CALMA.cx.p) o = { ...o, cor: CALMA.corDe(o.cor || VERMELHO) };
    if (typeof naoVisto === 'function' && typeof running !== 'undefined' && running && naoVisto()) return null;
    if (o.cor) o.cor = acende(o.cor);
    const t = NOMES[nome]; return t === 'espinhos' ? espinhos(nome === 'fx_espinhos' ? 0 : 1, o) : quadro(t, o);
  }
  function tick(dt) {
    if (CALMA) { let s = 0; for (const f of vivos) if (f.cx && f.peso && f.t > 0) s += f.peso * f.u.uForca.value * (1 - f.t / f.max); CALMA.carga = s; }
    for (let i = vivos.length - 1; i >= 0; i--) {
      const f = vivos[i]; f.t += dt; const k = f.t / f.max; if (CALMA) CALMA.cx = f.cx || null;
      if (k >= 1) { if (f.fim) f.fim(f); scene.remove(f.m); (f.quadro ? livres[f.m.userData.g] : malhas).push(f.m); vivos.splice(i, 1); continue; }
      if (f.t < 0) continue; if (f.quadro) { if (!f.m.visible) { f.m.visible = true; if (f.inicio) f.inicio(f); } f.u.uK.value = k; f.u.uT.value = f.t; if (f.upd) f.upd(k, dt, f); continue; }
      if (f.solto) { f.m.visible = true; if (f.upd) f.upd(k, dt, f); continue; }
      /* brota com um tranco, segura e volta para dentro da terra */
      const s = Math.max(0, f.t) / .15, sobe = s < 1 ? 1.14 * (1 - Math.pow(1 - s, 3)) : 1 + .14 * Math.max(0, 1 - (s - 1) * 1.6), desce = k > .68 ? (k - .68) / .32 : 0;
      f.m.scale.set(f.h * (.75 + .25 * Math.min(1, s)), Math.max(.001, f.h * sobe), f.h * (.75 + .25 * Math.min(1, s))); f.m.position.y = f.y - desce * desce * f.h * 1.12;
    }
    if (CALMA) CALMA.cx = null;
  }
  /* monta o shader e as formas antes da primeira luta (senão o celular engasga no primeiro golpe) */
  function aquece() { const c = new THREE.Scene(), ms = [0, 1].map(g => { const q = new THREE.Mesh(PLANO, material(g)); q.frustumCulled = false; q.userData.g = g; c.add(q); return q; }); VFX.compila(ms); for (const q of ms) { c.remove(q); livres[q.userData.g].push(q); } forma(0, VERMELHO); forma(1, VERMELHO); }
  return { tem: n => !!NOMES[n], SIMBOLOS, TIPOS, fx, luz, broto, solto, brotos, tick, aquece, forma, formaBroto, vivos };
})();
