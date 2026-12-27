// =====================================================================
//  A apresentação de cada herói (26/12): abre pelo botão Vídeo.
//  É filmada na hora, no próprio palco, com o mesmo modelo, as mesmas evoluções e os mesmos golpes do jogo: não baixa vídeo nenhum.
//  Cada herói tem o seu roteiro em FILME: corpo (qual evolução), fala (legenda), cam (tomada), clip (movimento), hab (habilidade) e fim.
//  Tomada: az (graus em volta do herói, 0 = de frente), el (altura da câmera), d (distância), y (altura do que ela olha), x (para o lado), fov,
//  larg (meia largura que tem de caber na tela em pé). Dois valores = começa em um e vai para o outro. Medidas em alturas do herói.
// =====================================================================
'use strict';
const Filme = (() => {
  const K = PalcoVivo._, { sin, cos, tan, PI, min, max, exp, sqrt } = Math, li = (a, b, k) => a + (b - a) * k, par = (v, p) => v === undefined ? [p, p] : Array.isArray(v) ? v : [v, v], V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
  /* da música de cada um vai só o começo (monta.js): volta ao início antes de acabar */ const curta = () => { for (const h in FILME) { const m = typeof MUSICAS_NOVAS !== 'undefined' && MUSICAS_NOVAS[FILME[h].musica]; if (m) m.b = Math.min(m.b, 44.5); } };
  let T = null, vez = 0, on = false, pe = [0, 0, 0], tt = 0;

  /* ------------------------------------------------ câmera */
  function corta(o, liga) { const n = { t: 0, dur: o.dur || 3, az: par(o.az, 0), el: par(o.el, 6), d: par(o.d, 2), y: par(o.y, .55), x: par(o.x, 0), fov: par(o.fov, 38), inc: par(o.inc, 0), larg: o.larg || .45, segue: o.segue === undefined ? .8 : o.segue, tremor: o.tremor === undefined ? 1 : o.tremor, fim: o.fim }; if (liga && T) { const a = agora(); for (const k of ['az', 'el', 'd', 'y', 'x', 'fov', 'inc']) n[k] = [a[k], n[k][1]]; } else { const q = PalcoVivo.eu; if (q) pe = [q.x * n.segue, q.y * n.segue, q.z * n.segue]; } T = n; }
  const suave = k => k < 1 ? k + .35 * k * (1 - k) : 1 + (k - 1) * .4, agora = () => { const k = T.fim ? 1 - (1 - min(1, T.t / T.dur)) ** 2 : suave(T.t / T.dur), r = {}; for (const n of ['az', 'el', 'd', 'y', 'x', 'fov', 'inc']) r[n] = li(T[n][0], T[n][1], k); return r; };
  function olha(dt) {
    if (!T) return; T.t += dt; tt += dt; const C = agora(), h = K.alto(), q = PalcoVivo.eu, e = 1 - exp(-dt * 5); if (q) { pe[0] += (q.x * T.segue - pe[0]) * e; pe[1] += (q.y * T.segue - pe[1]) * e; pe[2] += (q.z * T.segue - pe[2]) * e; }
    const asp = VW / VH, tg = tan(C.fov * PI / 360), xis = C.x + (T.fim && asp > 1.25 ? -.52 : 0) /* deitado, o nome fica à esquerda e o herói à direita */, az = (C.az + sin(tt * .7) * .5) * PI / 180, el = (C.el + sin(tt * .53) * .35) * PI / 180, d = max(C.d, T.larg / (tg * asp)) * h, ax = pe[0] + cos(az) * xis * h, ay = pe[1] + C.y * h, azz = pe[2] - sin(az) * xis * h;
    camera.fov = C.fov; camera.aspect = asp; camera.position.set(ax + sin(az) * cos(el) * d, max(.16, ay + sin(el) * d), azz + cos(az) * cos(el) * d);
    if (TREMOR > 0) { TREMOR = max(0, TREMOR - dt * 1.9); const k = min(1.3, TREMOR) * .07 * sqrt(d / 6) * T.tremor; camera.position.x += sin(tt * 91) * k; camera.position.y += cos(tt * 77) * k; }
    const inc = C.inc * PI / 180; camera.up.set(sin(inc) * cos(az), cos(inc), -sin(inc) * sin(az)); camera.lookAt(ax, ay, azz); camera.setViewOffset(VW, VH, 0, 0, VW, VH); camera.updateProjectionMatrix(); camera.updateMatrixWorld(); camS.x = camera.position.x; camS.z = camera.position.z; camS.yaw = az; const P1 = PalcoVivo.cam; P1.az = P1.azA = az; P1.giro = P1.giroV = 0; abre();
  }

  /* pedra, coluna ou espinho do cenário que ficar entre a câmera e o herói some enquanto estiver ali */
  const _p = V(); function abre() { const g = K.cenario; if (!g) return; const cx = camera.position.x, cz = camera.position.z, dx = pe[0] - cx, dz = pe[2] - cz, D = Math.hypot(dx, dz) || 1, ve = m => { m.getWorldPosition(_p); const f = ((_p.x - cx) * dx + (_p.z - cz) * dz) / D, l = Math.abs((_p.x - cx) * dz - (_p.z - cz) * dx) / D; m.visible = !(f < D * .92 && f > -1.5 && l < 1.0 + D * .16) && Math.hypot(_p.x - cx, _p.z - cz) > 1.6; }; for (const m of g.children) if (m === g.userData.beira) m.children.forEach(ve); else ve(m); for (const e of PalcoVivo.inim) if (e.saiu && e.on && !e.dead) { const x = e.g.position.x, z = e.g.position.z, f = ((x - cx) * dx + (z - cz) * dz) / D, l = Math.abs((x - cx) * dz - (z - cz) * dx) / D; e.g.visible = !(f < D * .8 && (l < .9 || Math.hypot(x - cx, z - cz) < 2.4)); } }

  /* ------------------------------------------------ roteiros. As duas legendas de Kravenox e a última do Thornox vêm da abertura do jogo */
  const FILME = {
    kravenox: { musica: 'b_kravenox', passos: [
      ['corpo', 0], ['vira', -20], ['fala', 'Séculos depois, um cristal negro começou a pulsar.'], ['clip', 'pisa'], ['cam', { az: [28, 14], el: [-2, -1], d: [1.25, 1.5], y: [.34, .58], fov: 40, dur: 1.8, larg: .42 }], ['pausa', 2.0],
      ['cam', { az: [-26, -14], el: [4, 2], d: [1.15, .86], y: [.66, .70], fov: 34, dur: 2.4, larg: .36 }], ['clip', 'rugido'], ['pausa', 1.9],
      ['corpo', 3], ['fala', 'Acordou com fome e a memória em pedaços.'], ['vira', 40], ['cam', { az: [242, 222], el: [7, 4], d: [1.9, 1.6], y: .58, x: -.35, fov: 42, dur: 2.2, larg: .7 }], ['combo', [[1.05, { az: [-34, -20], el: [2, 8], d: [2.2, 2.6], y: .5, x: .4, fov: 44, dur: 1.9, larg: .8 }]]],
      ['fala', 'Todos o temem.'], ['vira', 14], ['hab', 'espinhos', [[0, { az: [-12, -34], el: [20, 10], d: [2.0, 2.3], y: .45, x: .3, fov: 46, dur: 2.6, larg: .9 }]]],
      ['corpo', 10], ['fala', 'Ele aprendeu a questionar.'], ['sober', [[0, { az: [-30, -8], el: [-8, -12], d: [1.5, 1.35], y: [.55, .72], fov: 44, dur: 1.7, larg: .6 }], [1.55, { az: [10, 25.6], el: [6, 15], d: [2.4, 3.1], y: [.6, .55], fov: 48, dur: 2.2, larg: .9 }], [3.0, { az: [-22, -6], el: [-9, -3], d: [1.9, 1.6], y: [.62, .58], fov: 40, dur: 2.6, larg: .7 }]]],
      ['fim', { az: [-16, 10], el: [-3, 2], d: [2.3, 1.98], y: [.54, .56], x: 0, fov: 36, dur: 9, larg: .74 }]] },
    thornox: { musica: 'b_guardioes', passos: [
      ['corpo', 0], ['vira', 16], ['fala', 'Quando o reino se partiu, ele ficou.'], ['cam', { az: [150, 118], el: [3, 5], d: [1.75, 1.6], y: [.50, .54], fov: 40, dur: 2.4, larg: .42 }], ['pausa', 2.1],
      ['cam', { az: [22, 8], el: [-4, -1], d: [1.2, .92], y: [.62, .68], fov: 34, dur: 2.2, larg: .36 }], ['clip', 'juramento'], ['pausa', 1.7],
      ['corpo', 3], ['fala', 'Entre o perigo e quem não podia correr.'], ['vira', 30], ['cam', { az: [-60, -38], el: [10, 5], d: [2.5, 2.1], y: .5, x: .35, fov: 42, dur: 2.2, larg: .85 }], ['combo', [[1.05, { az: [24, 8], el: [1, 12], d: [2.0, 2.9], y: .5, x: .2, fov: 46, dur: 2.0, larg: .85 }]]],
      ['vira', 10], ['hab', 'juizoFinal', [[0, { az: [-26, -10], el: [30, 16], d: [2.6, 2.2], y: .5, x: .15, fov: 46, dur: 3.2, larg: .9 }]]],
      ['corpo', 10], ['fala', 'Thornox aprendeu a proteger.'], ['sober', [[0, { az: [26, 6], el: [-10, -12], d: [1.5, 1.4], y: [.5, .74], fov: 44, dur: 1.7, larg: .6 }], [1.55, { az: [-12, -27.2], el: [6, 15], d: [2.4, 3.1], y: [.6, .55], fov: 48, dur: 2.2, larg: .9 }], [3.0, { az: [22, 6], el: [-9, -3], d: [1.9, 1.6], y: [.62, .58], fov: 40, dur: 2.6, larg: .7 }]]],
      ['fim', { az: [14, -10], el: [-4, 2], d: [2.3, 1.98], y: [.54, .57], fov: 36, dur: 9, larg: .76 }]] },
    lyra: { musica: 'c_refugio', passos: [
      ['corpo', 0], ['vira', 0], ['fala', 'Lyra é a irmã que todos esqueceram.'], ['clip', 'canta'], ['cam', { az: [160, 200], el: [8, 6], d: [1.7, 1.5], y: .55, fov: 40, dur: 2.6, larg: .42 }], ['pausa', 2.1],
      ['cabeca', 34, 8], ['cam', { az: [-22, -6], el: [3, 0], d: [.86, .70], y: [.71, .72], fov: 32, dur: 2.4, larg: .27 }], ['pausa', .6], ['cabeca', -4, 0], ['pausa', 1.3],
      ['corpo', 3], ['fala', 'Ela lembra por quem já não consegue.'], ['vira', 34], ['cam', { az: [-10, -52], el: [6, 4], d: [2.0, 2.2], y: .48, x: .3, fov: 42, dur: 2.4, larg: .8 }], ['combo', [[1.0, { az: [16, -4], el: [2, 9], d: [2.0, 2.5], y: .5, x: .5, fov: 44, dur: 2.0, larg: .9 }]]],
      ['vira', 8], ['hab', 'milMemorias', [[0, { az: [18, -8], el: [12, 24], d: [2.1, 2.7], y: .5, x: .1, fov: 46, dur: 3.0, larg: .9 }]]],
      ['corpo', 10], ['fala', 'O canto dela fecha feridas.'], ['sober', [[0, { az: [-28, -6], el: [-9, -12], d: [1.5, 1.4], y: [.5, .70], fov: 44, dur: 1.7, larg: .6 }], [1.55, { az: [12, 28.8], el: [6, 15], d: [2.4, 3.1], y: [.6, .55], fov: 48, dur: 2.2, larg: .9 }], [3.0, { az: [-22, -6], el: [-9, -3], d: [1.9, 1.6], y: [.62, .58], fov: 40, dur: 2.6, larg: .7 }]]],
      ['fim', { az: [-14, 12], el: [-3, 3], d: [2.3, 1.95], y: [.52, .55], fov: 36, dur: 9, larg: .74 }]] },
    mae: { musica: 'q_entre', passos: [
      ['corpo', 0], ['vira', -10], ['fala', 'Milênios presa no Entre, longe dos filhos.'], ['cam', { az: [40, 22], el: [18, 8], d: [2.0, 1.6], y: .5, fov: 38, dur: 2.6, larg: .44 }], ['pausa', 2.2],
      ['cabeca', 30, 12], ['cam', { az: [-20, -8], el: [2, 0], d: [.82, .66], y: [.74, .75], fov: 32, dur: 2.4, larg: .26 }], ['pausa', .7], ['cabeca', -5, -2], ['pausa', 1.3],
      ['corpo', 3], ['fala', 'Voltou com a velha lâmina de Auren na mão.'], ['vira', 44], ['cam', { az: [226, 246], el: [4, 7], d: [1.9, 1.6], y: .58, x: -.35, fov: 42, dur: 2.2, larg: .7 }], ['combo', [[1.05, { az: [-30, -12], el: [1, 10], d: [2.1, 2.7], y: .5, x: .35, fov: 44, dur: 2.0, larg: .9 }]]],
      ['vira', 10], ['hab', 'correntesBrancas', [[0, { az: [22, -10], el: [20, 14], d: [2.0, 2.4], y: .5, x: .1, fov: 46, dur: 2.8, larg: .9 }]]],
      ['corpo', 10], ['fala', 'Ninguém toca no que é dela.'], ['sober', [[0, { az: [28, 8], el: [-9, -12], d: [1.5, 1.4], y: [.5, .74], fov: 44, dur: 1.7, larg: .6 }], [1.55, { az: [-14, -28.8], el: [6, 15], d: [2.4, 3.1], y: [.6, .55], fov: 48, dur: 2.2, larg: .9 }], [3.0, { az: [22, 6], el: [-9, -3], d: [1.9, 1.6], y: [.62, .58], fov: 40, dur: 2.6, larg: .7 }]]],
      ['fim', { az: [14, -12], el: [-3, 3], d: [2.35, 2.0], y: [.54, .57], fov: 36, dur: 9, larg: .76 }]] },
    seraphyne: { musica: 'b_sombra', passos: [
      ['corpo', 0], ['vira', 24], ['fala', 'A Filha da Essência.'], ['clip', 'flutua'], ['cam', { az: [-70, -40], el: [-3, 0], d: [1.75, 1.55], y: [.56, .62], fov: 40, dur: 2.4, larg: .42 }], ['pausa', 2.0],
      ['cabeca', -34, 4], ['cam', { az: [32, 20], el: [2, 1], d: [.84, .66], y: [.76, .77], fov: 32, dur: 2.2, larg: .26 }], ['pausa', .5], ['cabeca', 0, 0], ['pausa', 1.3],
      ['corpo', 3], ['fala', 'O Vazio cabe na palma da mão dela.'], ['vira', 38], ['cam', { az: [-32, -56], el: [4, 6], d: [2.1, 2.2], y: .5, x: .35, fov: 42, dur: 2.2, larg: .85 }], ['combo', [[1.05, { az: [-66, -36], el: [0, 8], d: [2.1, 2.6], y: .5, x: .4, fov: 44, dur: 2.0, larg: .9 }]]],
      ['fala', 'O mundo quebra como um espelho.'], ['vira', 10], ['hab', 'espelhoInfinito', [[0, { az: [-24, 6], el: [16, 10], d: [2.0, 2.5], y: .5, x: .05, fov: 46, dur: 3.0, larg: .9 }]]],
      ['corpo', 10], ['fala', 'E ela ainda procura o que é só dela.'], ['sober', [[0, { az: [-28, -6], el: [-9, -12], d: [1.5, 1.4], y: [.5, .74], fov: 44, dur: 1.7, larg: .6 }], [1.55, { az: [12, 30.4], el: [6, 15], d: [2.4, 3.1], y: [.6, .55], fov: 48, dur: 2.2, larg: .9 }], [3.0, { az: [-22, -6], el: [-9, -3], d: [1.9, 1.6], y: [.62, .58], fov: 40, dur: 2.6, larg: .7 }]]],
      ['fim', { az: [-16, 12], el: [-3, 2], d: [2.35, 2.0], y: [.54, .57], fov: 36, dur: 9, larg: .76 }]] },
    erya: { musica: 'q_origem', passos: [
      ['corpo', 0], ['vira', -14], ['fala', 'Ela se lembra de antes de tudo existir.'], ['cam', { az: [34, 10], el: [-3, 0], d: [1.7, 1.45], y: [.34, .5], fov: 38, dur: 2.6, larg: .42 }], ['pausa', 2.2],
      ['cabeca', 32, 10], ['cam', { az: [-24, -14], el: [4, 2], d: [.90, .72], y: [.69, .70], fov: 32, dur: 2.2, larg: .28 }], ['pausa', .6], ['cabeca', 2, -3], ['pausa', 1.3],
      ['corpo', 3], ['fala', 'Os espíritos vêm quando ela chama.'], ['vira', 34], ['cam', { az: [250, 226], el: [9, 5], d: [2.0, 1.7], y: .56, x: -.35, fov: 42, dur: 2.2, larg: .7 }], ['combo', [[1.0, { az: [-26, -10], el: [3, 11], d: [2.2, 2.8], y: .5, x: .35, fov: 44, dur: 2.0, larg: .9 }]]],
      ['vira', 10], ['hab', 'tormenta', [[0, { az: [-20, 8], el: [22, 14], d: [2.1, 2.5], y: .5, x: .1, fov: 46, dur: 3.0, larg: .9 }]]],
      ['corpo', 10], ['fala', 'Traz a quinta marca, a da escolha.'], ['sober', [[0, { az: [26, 6], el: [-9, -12], d: [1.5, 1.4], y: [.46, .70], fov: 44, dur: 1.7, larg: .6 }], [1.55, { az: [-12, -28.8], el: [6, 15], d: [2.4, 3.1], y: [.6, .55], fov: 48, dur: 2.2, larg: .9 }], [3.0, { az: [22, 6], el: [-9, -3], d: [1.9, 1.6], y: [.62, .58], fov: 40, dur: 2.6, larg: .7 }]]],
      ['fim', { az: [14, -12], el: [-3, 3], d: [2.35, 2.0], y: [.52, .55], fov: 36, dur: 9, larg: .76 }]] },
  };

  /* ------------------------------------------------ andamento */
  const cortes = (l, n) => K.junto(function* () { let t = 0; for (const [q, c] of l) { if (q > t) yield q - t; t = q; if (n !== vez) return; corta(c); } });
  function* roteiro(h, n, passos = FILME[h].passos) {
    let fala = '';
    for (const [op, a, b] of passos) {
      if (n !== vez) return;
      if (op === 'corpo') { K.limpa(); if (K.coreo) K.coreo.alvoY = K.coreo.alvoX = K.coreo.olhou = 0; K.diz('filme', { espera: !K.tem(a) }); yield* K.corpo(a, a ? 1 : 0); K.ocupado = true; K.diz('filme', { espera: false, forma: a, preto: false }); }
      else if (op === 'fala') { if (a !== fala) K.diz('filme', { fala: fala = a }); }
      else if (op === 'vira') K.vira(a * PI / 180);
      else if (op === 'cabeca') { K.coreo.alvoY = a; K.coreo.alvoX = b; if (!K.coreo.olhou) { K.coreo.olhou = 1; K.coreo.olhaY = a; K.coreo.olhaX = b; } } else if (op === 'cam') corta(a); else if (op === 'clip') K.coreo.toca(a); else if (op === 'pausa') yield a;
      else if (op === 'combo') { yield .30; cortes(a, n); yield* K.combo(); K.ocupado = true; }
      else if (op === 'hab') { cortes(b, n); yield* K.habilidade(HABS[h].find(s => s.id === a)); K.ocupado = true; }
      else if (op === 'sober') { cortes(a, n); K.vira(0); yield* K.soberano(HABS[h].find(s => s.soberano)); K.ocupado = true; }
      else if (op === 'fim') { K.diz('filme', { fala: '' }); K.vira(0); corta({ ...a, fim: 1 }); K.coreo.toca('escolhido'); yield .5; const c = Formas.info(h, 10).luz; K.fx('coluna', { x: 0, y: 0, z: 0, w: 3, h: 9, cor: c, life: 1.1, frente: -.5, forca: .7 }); K.fx('onda', { x: 0, y: .12, z: 0, h: 9, cor: c, life: .9 }); K.flash(0, 1.6, 1.4, c, 1.2); K.pulsa(1.4); Som.toca('asas', { vol: .5, folga: 0 }); K.diz('filme', { nome: true }); yield 1.2; K.ocupado = false; }
    }
  }
  curta();
  const api = {
    FILME, get on() { return on; }, prepara(h) { for (const f of [0, 3, 10]) PalcoVivo.adianta(h, f); },
    comeca(h) { on = true; const n = ++vez; api.prepara(h); K.filma = olha; corta({ az: 30, el: 0, d: 1, y: .3 }); K.diz('filme', { preto: true }); K.roda(function* () { yield .35; yield* roteiro(h, n); }); },
    /* volta para a escolha */ sai(f) { vez++; on = false; K.limpa(); K.filma = null; if (K.cenario) K.cenario.children.forEach(m => { m.visible = true; }); T = null; camera.fov = 34; camera.up.set(0, 1, 0); K.plano({ rap: 3 }); K.roda(function* () { if (PalcoVivo.fase !== f) yield* K.corpo(f, 1); K.vira(.3); K.ocupado = false; K.diz('fim'); }); },
  };
  return api;
})();
