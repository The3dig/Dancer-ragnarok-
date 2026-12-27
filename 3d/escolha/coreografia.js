// =====================================================================
//  🥊 Coreografia: golpes de corpo inteiro para os seis heróis (teste da tela de escolha, 26/12).
//  O modelo de cada herói veio com um golpe só, curto, igual para tudo. Aqui cada golpe é uma sequência de poses calculada nos
//  mesmos ossos: prepara, acelera, bate, segura e volta. Nada muda nos modelos nem nos arquivos do jogo.
//   - pose: { osso: [x, y, z] } em graus, nos eixos do corpo (x: frente e trás, y: torção, z: de lado), por cima do "parado";
//   - py sobe o corpo, pz leva para a frente, av leva até o alvo (0 a 1), ry gira o corpo inteiro, rx inclina;
//   - cabelo, saia e asas vão atrás sozinhos, com mola; a arma e as garras deixam rastro de luz.
//  Eixos: a mão da arma é a "d" (+x). Braço para a frente = x negativo. Tronco inclinado para a frente = x positivo.
// =====================================================================
'use strict';
const Coreo = (() => {
  const G = Math.PI / 180, { sin, cos, min, max, abs, exp, PI } = Math, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), EX = V(1), EY = V(0, 1), EZ = V(0, 0, 1);
  const OSSO = { q: 'quadril', t: 'tronco', c: 'cabeca', bd: 'braco_d', be: 'braco_e', md: 'mao_d', me: 'mao_e', pd: 'perna_d', pe: 'perna_e', fd: 'pe_d', fe: 'pe_e', ad: 'asa_d', ae: 'asa_e', s: 'saia', c1: 'cauda1', c2: 'cauda2', c3: 'cauda3' };
  const FACIL = { i: k => k * k * k, o: k => 1 - (1 - k) ** 3, s: k => k * k * (3 - 2 * k), l: k => k, b: k => { const c = 1.9; return 1 + (c + 1) * (k - 1) ** 3 + c * (k - 1) ** 2; }, x: k => k < .5 ? 16 * k ** 5 : 1 - (-2 * k + 2) ** 5 / 2 };

  /* espelha uma pose: o que era da direita vai para a esquerda */
  const troca = k => k.length === 2 && /^[bmpfa]/.test(k) ? k[0] + (k[1] === 'd' ? 'e' : 'd') : k;
  const espelha = p => Object.fromEntries(Object.entries(p).map(([k, v]) => [troca(k), Array.isArray(v) ? [v[0], -v[1], -v[2]] : k === 'ry' || k === 'px' || k === 'rz' ? -v : v]));

  // ---------------- as sequências: [quando, como chega, pose]. O último quadro volta tudo a zero. bate: instantes do impacto. rastro: [mão, de, até]
  const AGACHA = { py: -.07, pd: [-34, 0, 6], pe: [-34, 0, -6], fd: [52, 0, 0], fe: [52, 0, 0] }, SOLTO = { py: 0, pd: [0, 0, 0], pe: [0, 0, 0], fd: [0, 0, 0], fe: [0, 0, 0] };
  const L = {
    // ---------- feras (Kravenox e Thornox)
    garras: { dur: 2.35, rastro: [['d', .16, .36], ['e', .42, .62], ['de', .96, 1.16]], bate: [.28, .52, 1.12], q: [
      [.16, 'o', { q: [4, 26, 0], t: [-6, 40, -8], bd: [20, 0, 74], md: [-46, 0, 0], be: [-30, 0, -14], c: [0, -34, 0], av: -.12, ...AGACHA }],
      [.28, 'i', { q: [10, -28, 0], t: [18, -46, 8], bd: [-98, -46, 14], md: [-8, 0, 0], be: [24, 0, -58], c: [-8, 36, 0], av: .55 }],
      [.40, 'o', { q: [8, -34, 0], t: [14, -54, 8], bd: [-84, -88, 0], be: [22, 0, -78], me: [-46, 0, 0] }],
      [.52, 'i', { q: [10, 28, 0], t: [18, 46, -8], be: [-98, 46, -14], me: [-8, 0, 0], bd: [24, 0, 58], c: [-8, -36, 0], av: .8 }],
      [.66, 'o', { q: [8, 32, 0], t: [16, 54, -8], be: [-86, 84, 0] }],
      [.90, 'o', { q: [-10, 0, 0], t: [-24, 0, 0], bd: [-168, 0, 16], be: [-168, 0, -16], md: [-26, 0, 0], me: [-26, 0, 0], c: [-14, 0, 0], av: .84, ...SOLTO, py: .66, pd: [-52, 0, 8], pe: [-24, 0, -8], fd: [70, 0, 0], fe: [58, 0, 0] }],
      [1.00, 's', { t: [-30, 0, 0], py: .72 }],
      [1.12, 'i', { q: [14, 0, 0], t: [46, 0, 0], bd: [-58, 0, 8], be: [-58, 0, -8], md: [6, 0, 0], me: [6, 0, 0], c: [-34, 0, 0], av: .98, ...AGACHA, py: -.10 }],
      [1.46, 's', { t: [42, 0, 0], py: -.09 }],
      [1.72, 'o', { q: [0, 0, 0], t: [-18, 0, 0], c: [-20, 0, 0], bd: [12, 0, 52], be: [12, 0, -52], md: [-30, 0, 0], me: [-30, 0, 0], av: .8, ...SOLTO }],
      [1.98, 's', { t: [-12, 0, 0], av: .4 }]] },
    rasga: { dur: 1.55, rastro: [['d', .20, .36], ['e', .34, .50], ['de', .52, .72]], bate: [.30, .43, .60], q: [
      [.18, 'o', { t: [-6, 38, 0], bd: [14, 0, 80], md: [-40, 0, 0], be: [16, 0, -60], c: [0, -30, 0], av: .1, ...AGACHA }], [.30, 'i', { t: [18, -44, 6], bd: [-100, -44, 10], md: [0, 0, 0], av: .8 }], [.43, 'x', { t: [18, 44, -6], be: [-100, 44, -10], bd: [20, 0, 56], av: .9 }],
      [.52, 'o', { t: [-20, 0, 0], bd: [-160, 0, 26], be: [-160, 0, -26], av: .92 }], [.62, 'i', { t: [36, 0, 0], bd: [-52, -30, 0], be: [-52, 30, 0], c: [-26, 0, 0], av: 1 }], [.92, 's', { t: [32, 0, 0] }], [1.2, 's', { t: [6, 0, 0], bd: [0, 0, 24], be: [0, 0, -24], av: .4, ...SOLTO }]] },
    socoChao: { dur: 1.5, rastro: [['d', .30, .44]], bate: [.42], q: [
      [.26, 'o', { q: [-4, 14, 0], t: [-16, 30, 0], bd: [-150, 0, 30], md: [-30, 0, 0], be: [-40, 0, -20], c: [-6, -26, 0], py: .10 }], [.42, 'i', { q: [16, -10, 0], t: [44, -22, 0], bd: [-52, -10, 0], md: [10, 0, 0], be: [30, 0, -40], c: [-32, 14, 0], pz: .16, ...AGACHA, py: -.12 }], [.80, 's', { t: [40, -20, 0] }], [1.1, 's', { t: [4, 0, 0], bd: [0, 0, 20], be: [0, 0, -20], ...SOLTO }]] },
    baque: { dur: 1.75, rastro: [['de', .40, .58]], bate: [.55], q: [
      [.14, 'o', { t: [16, 0, 0], bd: [20, 0, 20], be: [20, 0, -20], ...AGACHA }], [.36, 'o', { t: [-28, 0, 0], q: [-8, 0, 0], bd: [-170, 0, 14], be: [-170, 0, -14], c: [-10, 0, 0], ...SOLTO, py: .80, pd: [-46, 0, 8], pe: [-46, 0, -8], fd: [76, 0, 0], fe: [76, 0, 0] }], [.44, 's', { py: .84, t: [-32, 0, 0] }],
      [.55, 'i', { t: [48, 0, 0], q: [14, 0, 0], bd: [-54, 0, 8], be: [-54, 0, -8], c: [-36, 0, 0], ...AGACHA, py: -.12 }], [.98, 's', { t: [44, 0, 0] }], [1.35, 's', { t: [-8, 0, 0], bd: [0, 0, 26], be: [0, 0, -26], ...SOLTO }]] },
    rugido: { dur: 2.2, treme: [.42, 1.45], bate: [.44], q: [
      [.24, 'o', { t: [30, 0, 0], c: [20, 0, 0], bd: [-50, 30, 0], be: [-50, -30, 0], md: [-60, 0, 0], me: [-60, 0, 0], ...AGACHA }], [.44, 'b', { t: [-26, 0, 0], q: [-6, 0, 0], c: [-34, 0, 0], bd: [24, 0, 74], be: [24, 0, -74], md: [-34, 0, 0], me: [-34, 0, 0], ad: [0, 20, 14], ae: [0, -20, -14], ...SOLTO, py: .03, pd: [-10, 0, 12], pe: [-10, 0, -12] }], [1.45, 's', { t: [-22, 0, 0], c: [-30, 0, 0] }]] },
    disparo: { dur: 1.35, bate: [.36], q: [
      [.24, 'o', { q: [0, 24, 0], t: [-8, 36, 0], bd: [30, 0, 30], md: [-96, 0, 0], be: [-60, 0, -10], c: [0, -34, 0], ...AGACHA }], [.36, 'i', { q: [6, -18, 0], t: [14, -30, 0], bd: [-96, -10, 0], md: [0, 0, 0], be: [30, 0, -50], c: [-6, 24, 0], pz: .10 }], [.78, 's', { t: [8, -26, 0], bd: [-102, -8, 0] }], [1.05, 's', { t: [0, 0, 0], q: [0, 0, 0], bd: [-20, 0, 10], ...SOLTO }]] },
    agarra: { dur: 1.7, bate: [.34], q: [
      [.20, 'o', { t: [-8, 26, 0], bd: [10, 0, 50], md: [-60, 0, 0], ...AGACHA }], [.34, 'i', { t: [20, -26, 0], bd: [-98, -8, 0], md: [0, 0, 0], be: [-70, 20, 0], pz: .14 }], [.62, 's', { t: [22, -20, 0] }], [.92, 'o', { t: [-18, 10, 0], bd: [-40, 30, 20], md: [-90, 0, 0], be: [-40, -30, -20], me: [-90, 0, 0], c: [-20, 0, 0], pz: -.06 }], [1.35, 's', { t: [-20, 0, 0], ...SOLTO }]] },
    invoca: { dur: 2.0, bate: [.62], q: [
      [.24, 'o', { t: [22, 0, 0], c: [12, 0, 0], bd: [-20, 0, 10], be: [-20, 0, -10], ...AGACHA }], [.52, 'o', { t: [-18, 0, 0], c: [-26, 0, 0], bd: [-158, 0, 34], be: [-158, 0, -34], md: [-14, 0, 0], me: [-14, 0, 0], ...SOLTO, py: .06 }], [.64, 'i', { t: [16, 0, 0], c: [-14, 0, 0], bd: [-86, 0, 16], be: [-86, 0, -16], py: -.04 }], [1.35, 's', { t: [12, 0, 0], bd: [-78, 0, 20], be: [-78, 0, -20] }]] },
    // ---------- cajado (Thornox)
    cajado: { dur: 2.6, rastro: [['d', .18, .42], ['d', .60, .78], ['d', 1.20, 1.38]], bate: [.33, .74, 1.36], q: [
      [.18, 'o', { q: [0, 30, 0], t: [-4, 52, -6], bd: [10, 0, 50], md: [60, 0, 30], be: [-60, 0, -10], c: [0, -48, 0], ...AGACHA }], [.33, 'i', { q: [6, -34, 0], t: [14, -58, 6], bd: [-34, -50, 24], md: [70, 0, 0], be: [20, 0, -46], c: [-4, 50, 0], pz: .14 }], [.46, 'o', { t: [12, -66, 6], bd: [-30, -66, 24] }],
      [.60, 'o', { q: [0, 26, 0], t: [-10, 38, 0], bd: [34, 0, 40], md: [40, 0, 0], be: [-80, 0, 0], c: [0, -34, 0], pz: -.04 }], [.74, 'i', { q: [8, -20, 0], t: [18, -34, 0], bd: [-78, -10, 6], md: [84, 0, 0], be: [24, 0, -50], c: [-8, 28, 0], pz: .26 }], [.94, 's', { t: [16, -30, 0] }],
      [1.20, 'o', { q: [0, 0, 0], t: [-22, 0, 0], bd: [-162, 0, 22], md: [44, 0, 0], be: [-150, 0, -30], c: [-20, 0, 0], ...SOLTO, py: .34, pd: [-30, 0, 6], pe: [-16, 0, -6], fd: [46, 0, 0], fe: [34, 0, 0], pz: .16 }], [1.36, 'i', { t: [26, 0, 0], bd: [-66, 0, 10], md: [64, 0, 0], be: [-40, 0, -40], c: [-22, 0, 0], ...AGACHA, py: -.06 }], [1.85, 's', { t: [20, 0, 0] }], [2.2, 's', { t: [-6, 0, 0], bd: [-10, 0, 10], md: [10, 0, 0], be: [0, 0, -20], pz: 0, ...SOLTO }]] },
    arremessa: { dur: 1.45, rastro: [['d', .24, .42]], bate: [.38], q: [
      [.24, 'o', { q: [0, 28, 0], t: [-16, 40, 0], bd: [-130, 0, 50], md: [20, 0, 0], be: [-90, 0, 0], c: [0, -38, 0], pz: -.06, py: .04, pe: [-30, 0, 0], fe: [40, 0, 0] }], [.38, 'i', { q: [8, -24, 0], t: [26, -34, 0], bd: [-64, -20, 0], md: [70, 0, 0], be: [34, 0, -50], c: [-14, 28, 0], pz: .20, ...SOLTO }], [.80, 's', { t: [18, -26, 0] }], [1.12, 's', { t: [0, 0, 0], q: [0, 0, 0], bd: [-10, 0, 8], md: [10, 0, 0], be: [0, 0, -10], pz: 0 }]] },
    ergueLuz: { dur: 2.1, bate: [.46], q: [
      [.22, 'o', { t: [14, 0, 0], c: [12, 0, 0], bd: [-20, 0, 0], ...AGACHA }], [.48, 'o', { t: [-16, 0, 0], c: [-24, 0, 0], bd: [-128, 0, 16], md: [70, 0, 0], be: [-70, -20, -40], me: [-10, 0, 0], ...SOLTO, py: .05 }], [1.45, 's', { t: [-13, 6, 0], bd: [-134, 0, 18], py: .08 }]] },
    crava: { dur: 1.9, rastro: [['d', .30, .46]], bate: [.44], q: [
      [.28, 'o', { t: [-20, 0, 0], c: [-12, 0, 0], bd: [-124, 0, 12], md: [70, 0, 0], be: [-120, 30, 0], py: .16, pd: [-26, 0, 6], fd: [38, 0, 0] }], [.44, 'i', { t: [20, 0, 0], c: [-18, 0, 0], bd: [-48, 0, 4], md: [46, 0, 0], be: [-60, 30, 0], ...AGACHA, py: -.05 }], [1.25, 's', { t: [12, 0, 0], c: [-12, 0, 0] }]] },
    convoca: { dur: 2.0, rastro: [['d', .54, .70]], bate: [.56], q: [
      [.42, 'o', { t: [-20, 0, 0], c: [-26, 0, 0], bd: [-150, 0, 14], md: [66, 0, 0], be: [-110, 0, -40], py: .07 }], [.54, 's', { t: [-22, 0, 0], bd: [-154, 0, 14] }], [.68, 'i', { t: [22, -16, 0], c: [-14, 10, 0], bd: [-58, -14, 0], md: [80, 0, 0], be: [10, 0, -50], pz: .12, py: -.02 }], [1.35, 's', { t: [16, -12, 0] }]] },
    // ---------- meninas (Lyra e Erya): gestos leves, nada pesado
    danca: { dur: 2.6, fimGiro: 360, rastro: [['d', .10, .60], ['e', .10, .60], ['d', .98, 1.14], ['de', 1.62, 1.82]], bate: [.44, 1.10, 1.78], leve: 1, q: [
      [.12, 'o', { t: [6, -26, 0], bd: [-20, 0, 20], be: [-20, 0, -20], ry: -30, py: -.02 }], [.62, 's', { t: [-4, 0, 0], bd: [-70, 0, 74], be: [-70, 0, -74], md: [20, 0, 0], me: [20, 0, 0], ry: 360, py: .20 }], [.76, 'o', { bd: [-40, 0, 40], be: [-40, 0, -40], ry: 360, py: 0 }],
      [.98, 'o', { t: [-10, 24, 0], bd: [20, 0, 30], md: [-60, 0, 0], be: [-40, 0, -20], c: [0, -20, 0] }], [1.10, 'i', { t: [14, -20, 0], bd: [-100, -6, 0], md: [14, 0, 0], be: [-92, 10, 0], me: [14, 0, 0], c: [-8, 16, 0], pz: .14 }], [1.34, 's', { t: [10, -16, 0] }],
      [1.62, 'o', { t: [-16, 0, 0], bd: [-164, 0, 22], be: [-164, 0, -22], c: [-20, 0, 0], py: .34, pz: .06 }], [1.78, 'i', { t: [20, 0, 0], bd: [-60, 0, 40], be: [-60, 0, -40], c: [-14, 0, 0], py: 0 }], [2.15, 's', { t: [10, 0, 0], pz: 0 }]] },
    sopra: { dur: 1.3, bate: [.32], leve: 1, q: [
      [.20, 'o', { t: [-10, 18, 0], bd: [-10, 0, 20], md: [-70, 0, 0], be: [-10, 0, -20], me: [-70, 0, 0], c: [4, -14, 0], pz: -.06 }], [.32, 'i', { t: [14, -10, 0], bd: [-98, 8, 0], md: [8, 0, 0], be: [-98, -8, 0], me: [8, 0, 0], c: [-8, 8, 0], pz: .12, py: .04 }], [.80, 's', { t: [8, -6, 0], py: 0 }]] },
    abraca: { dur: 2.0, bate: [.50], leve: 1, q: [
      [.32, 'o', { t: [12, 0, 0], c: [18, 0, 0], bd: [-54, -34, 0], md: [-70, 0, 0], be: [-54, 34, 0], me: [-70, 0, 0], py: -.02 }], [.52, 's', { t: [12, 0, 0], c: [20, 0, 0] }], [.90, 'o', { t: [-14, 0, 0], c: [-18, 0, 0], bd: [-50, 0, 62], md: [-10, 0, 0], be: [-50, 0, -62], me: [-10, 0, 0], py: .16 }], [1.5, 's', { t: [-10, 0, 0], py: .10 }]] },
    canta: { dur: 2.4, bate: [.42], leve: 1, q: [
      [.42, 'o', { t: [-10, 0, 0], c: [-14, 0, 0], bd: [-60, 0, 56], be: [-60, 0, -56], md: [-10, 0, 0], me: [-10, 0, 0], py: .26 }], [.95, 's', { t: [-8, 12, 6], c: [-10, 0, -10], bd: [-80, 0, 66], be: [-44, 0, -50], py: .34 }], [1.5, 's', { t: [-8, -12, -6], c: [-10, 0, 10], bd: [-44, 0, 50], be: [-80, 0, -66], py: .30 }], [2.0, 's', { t: [-4, 0, 0], c: [0, 0, 0], py: .10 }]] },
    rodopia: { dur: 1.7, rastro: [['de', .12, .70]], bate: [.40], leve: 1, q: [
      [.14, 'o', { t: [10, -20, 0], bd: [-40, -30, 0], be: [-40, 30, 0], ry: -40, py: -.03 }], [.70, 's', { t: [-6, 0, 0], bd: [-74, 0, 80], be: [-74, 0, -80], ry: 720, py: .36 }], [.92, 'o', { t: [4, 0, 0], bd: [-50, 0, 60], be: [-50, 0, -60], ry: 720, py: 0 }], [1.25, 's', { ry: 720, t: [2, 0, 0] }]], fimGiro: 720 },
    chama: { dur: 1.8, rastro: [['d', .46, .64]], bate: [.44], leve: 1, q: [
      [.36, 'o', { t: [-14, 10, 0], c: [-22, 0, 0], bd: [-162, 0, 14], md: [10, 0, 0], be: [-20, 0, -40], py: .20 }], [.48, 's', { bd: [-166, 0, 14] }], [.62, 'i', { t: [14, -14, 0], c: [-10, 8, 0], bd: [-74, -10, 0], md: [10, 0, 0], be: [0, 0, -50], py: 0, pz: .08 }], [1.2, 's', { t: [10, -10, 0] }]] },
    pula: { dur: 2.7, rastro: [['d', .24, .42], ['d', 1.66, 1.86]], bate: [.36, 1.10, 1.82], leve: 1, q: [
      [.20, 'o', { t: [-12, 24, 0], bd: [-150, 0, 40], md: [-10, 0, 0], be: [-40, 0, -10], c: [-10, -16, 0], py: .16, pd: [-30, 0, 0], fd: [40, 0, 0] }], [.36, 'i', { t: [14, -20, 0], bd: [-92, -4, 0], md: [10, 0, 0], c: [-8, 14, 0], ...SOLTO, pz: .12 }], [.62, 's', { t: [10, -14, 0] }],
      [.80, 'o', { t: [4, 0, 0], bd: [-30, 0, 30], be: [-60, 0, -10], me: [-50, 0, 0], c: [16, 0, 0], ry: 0, pz: 0 }], [1.16, 's', { t: [-6, 0, 0], bd: [-80, 0, 70], be: [-70, 0, -60], me: [0, 0, 0], c: [-10, 0, 0], ry: 360, py: .24 }], [1.32, 'o', { ry: 360, py: 0, bd: [-40, 0, 40], be: [-40, 0, -30] }],
      [1.64, 'o', { t: [-20, 0, 0], bd: [-168, 0, 20], be: [-150, 0, -26], c: [-24, 0, 0], ry: 360, py: .44, pd: [-40, 0, 0], pe: [-20, 0, 0], fd: [54, 0, 0], fe: [40, 0, 0] }], [1.82, 'i', { t: [22, 0, 0], bd: [-70, 0, 14], be: [-60, 0, -20], c: [-16, 0, 0], ry: 360, ...SOLTO }], [2.25, 's', { t: [14, 0, 0], ry: 360 }]], fimGiro: 360 },
    // ---------- espada (Mãe)
    espada: { dur: 2.7, rastro: [['d', .18, .36], ['d', .52, .74], ['d', 1.20, 1.38]], bate: [.30, .66, 1.36], q: [
      [.18, 'o', { q: [0, 24, 0], t: [-10, 40, -8], bd: [-128, 0, 50], md: [-10, 0, 0], be: [-40, 0, -20], c: [0, -36, 0], av: -.06 }], [.30, 'i', { q: [6, -26, 0], t: [22, -42, 10], bd: [-22, -36, 0], md: [94, 0, 0], be: [20, 0, -40], c: [-6, 34, 0], av: .62 }], [.44, 'o', { t: [20, -52, 10], bd: [-6, -60, 0], md: [84, 0, 0] }],
      [.54, 's', { ry: -30, t: [8, -50, 0], bd: [-20, -70, 10], md: [80, 0, 0], av: .7 }], [.70, 'x', { ry: 360, q: [4, 20, 0], t: [10, 34, -6], bd: [-34, 40, 44], md: [84, 0, 0], be: [-30, 0, -60], c: [0, -20, 0], av: .82 }], [.88, 'o', { ry: 360, t: [8, 42, -6], bd: [-30, 58, 50] }],
      [1.18, 'o', { ry: 360, q: [-6, 0, 0], t: [-28, 0, 0], bd: [-166, 0, 12], md: [-14, 0, 0], be: [-150, 10, -10], c: [-14, 0, 0], py: .62, av: .84 }], [1.24, 's', { ry: 360, py: .64 }], [1.36, 'i', { ry: 360, q: [12, 0, 0], t: [38, 0, 0], bd: [-26, 0, 0], md: [96, 0, 0], be: [-30, 30, 0], c: [-28, 0, 0], py: -.05, av: .92 }], [1.80, 's', { ry: 360, t: [34, 0, 0] }], [2.15, 's', { ry: 360, t: [-6, 0, 0], q: [0, 0, 0], bd: [-20, 0, 10], md: [10, 0, 0], be: [0, 0, -10], py: 0, av: .5 }]], fimGiro: 360 },
    golpe: { dur: 1.5, rastro: [['d', .22, .42]], bate: [.36], q: [
      [.24, 'o', { q: [0, 22, 0], t: [-16, 36, -8], bd: [-150, 0, 40], md: [-14, 0, 0], be: [-90, 0, 0], c: [0, -30, 0], av: .05, py: .08 }], [.38, 'i', { q: [8, -22, 0], t: [30, -34, 10], bd: [-20, -24, 0], md: [96, 0, 0], be: [10, 0, -40], c: [-14, 26, 0], av: .9, py: -.03 }], [.86, 's', { t: [26, -32, 8] }], [1.15, 's', { t: [0, 0, 0], q: [0, 0, 0], bd: [-14, 0, 8], md: [20, 0, 0], av: .4 }]] },
    corte2: { dur: 1.75, rastro: [['d', .16, .34], ['d', .42, .60]], bate: [.28, .46], q: [
      [.18, 'o', { t: [-10, 40, -8], bd: [-130, 0, 50], md: [-10, 0, 0], be: [-50, 0, -10], c: [0, -34, 0], av: .1 }], [.30, 'i', { t: [22, -42, 10], bd: [-20, -36, 0], md: [94, 0, 0], c: [-6, 32, 0], av: .85 }], [.40, 'o', { t: [10, -54, 0], bd: [-60, -70, 0], md: [60, 0, 0] }], [.52, 'i', { t: [6, 44, -10], bd: [-60, 46, 50], md: [70, 0, 0], be: [-20, 0, -60], c: [-4, -30, 0], av: .95, py: .05 }], [1.0, 's', { t: [6, 40, -8], py: 0 }], [1.35, 's', { t: [0, 0, 0], bd: [-14, 0, 8], md: [20, 0, 0], av: .4 }]] },
    giroEspada: { dur: 1.75, rastro: [['d', .16, .92]], bate: [.34], q: [
      [.18, 'o', { t: [8, 34, 0], bd: [-20, 40, 30], md: [84, 0, 0], be: [-40, 0, -40], ry: 50, py: -.04 }], [.92, 's', { t: [6, 10, 0], bd: [-40, 20, 60], md: [80, 0, 0], be: [-40, 0, -70], ry: -1080, py: .06 }], [1.14, 'o', { ry: -1080, t: [14, -20, 0], bd: [-24, -20, 10], py: -.03 }], [1.4, 's', { ry: -1080 }]], fimGiro: -1080 },
    juramento: { dur: 2.0, bate: [.44], q: [
      [.24, 'o', { t: [12, 0, 0], c: [14, 0, 0], bd: [-40, -20, 0], md: [-10, 0, 0], be: [-40, 20, 0] }], [.46, 'o', { t: [-12, 0, 0], c: [-16, 0, 0], bd: [-112, -10, 6], md: [86, 0, 0], be: [-50, 30, 0], me: [-60, 0, 0], py: .05 }], [1.45, 's', { t: [-9, 0, 0], bd: [-116, -10, 6], py: .07 }]] },
    pisa: { dur: 1.9, bate: [.34, .52, .70], q: [
      [.20, 'o', { t: [-10, 0, 0], pd: [-70, 0, 0], fd: [60, 0, 0], bd: [-60, 0, 40], be: [-60, 0, -40], py: .10 }], [.34, 'i', { t: [16, 0, 0], pd: [-10, 0, 0], fd: [10, 0, 0], py: -.05, bd: [10, 0, 30], be: [10, 0, -30] }], [.43, 'o', { pe: [-60, 0, 0], fe: [50, 0, 0], py: .06 }], [.52, 'i', { pe: [-10, 0, 0], fe: [10, 0, 0], py: -.05 }], [.61, 'o', { t: [-10, 0, 0], py: .16, bd: [-140, 0, 20], md: [60, 0, 0] }], [.72, 'i', { t: [28, 0, 0], py: -.06, bd: [-40, 0, 0], md: [86, 0, 0] }], [1.3, 's', { t: [22, 0, 0] }]] },
    investida: { dur: 1.7, rastro: [['d', .30, .56]], bate: [.44], q: [
      [.24, 'o', { t: [20, 30, 0], bd: [20, 0, 30], md: [84, 0, 0], be: [-50, 0, 0], c: [-14, -20, 0], av: -.1, py: -.05 }], [.44, 'i', { t: [30, -20, 0], bd: [-74, -6, 0], md: [80, 0, 0], be: [40, 0, -30], c: [-24, 10, 0], av: 1.0 }], [.95, 's', { t: [24, -20, 0] }], [1.3, 's', { t: [0, 0, 0], bd: [-14, 0, 8], md: [20, 0, 0], av: .3 }]] },
    // ---------- Vazio (Seraphyne)
    vazio: { dur: 2.7, rastro: [['e', .16, .36], ['d', .52, .72]], bate: [.32, .66, 1.52], leve: 1, q: [
      [.18, 'o', { q: [0, -16, 0], t: [-8, -40, 4], be: [-70, -50, -40], me: [-20, 0, 0], bd: [-20, 0, 20], c: [0, 34, 0], pz: -.06, py: .06 }], [.32, 'i', { q: [4, 18, 0], t: [10, 40, -4], be: [-94, 60, -10], me: [6, 0, 0], c: [-4, -30, 0], pz: .10 }], [.48, 'o', { t: [4, 46, 0], be: [-80, 70, -20], bd: [-60, 50, 50], md: [-20, 0, 0] }],
      [.66, 'i', { q: [4, -18, 0], t: [10, -42, 4], bd: [-96, -56, 10], md: [8, 0, 0], be: [0, 0, -50], c: [-4, 32, 0], pz: .18 }], [.86, 's', { t: [6, -44, 2] }],
      [1.20, 'o', { q: [0, 0, 0], t: [-14, 0, 0], bd: [-116, 0, 44], md: [0, 0, 0], be: [-116, 0, -44], me: [0, 0, 0], c: [-16, 0, 0], py: .46, pz: .04 }], [1.42, 's', { py: .52, t: [-16, 0, 0] }], [1.52, 'i', { t: [14, 0, 0], bd: [-84, -40, 0], md: [-30, 0, 0], be: [-84, 40, 0], me: [-30, 0, 0], c: [-6, 0, 0], py: .44 }], [1.95, 's', { t: [8, 0, 0], py: .40 }], [2.35, 's', { t: [0, 0, 0], py: .05, bd: [-20, 0, 14], be: [-20, 0, -14], pz: 0 }]] },
    toque: { dur: 1.35, bate: [.32], leve: 1, q: [
      [.20, 'o', { t: [-6, 28, 0], bd: [10, 0, 30], md: [-90, 0, 0], be: [-30, 0, -30], c: [0, -24, 0], py: .05 }], [.32, 'i', { t: [10, -24, 0], bd: [-98, -6, 0], md: [6, 0, 0], be: [20, 0, -40], c: [-6, 20, 0], pz: .10 }], [.84, 's', { t: [6, -20, 0], py: .02 }]] },
    aperta: { dur: 1.9, bate: [.46], leve: 1, q: [
      [.34, 'o', { t: [-14, 10, 0], c: [-14, 0, 0], bd: [-130, 0, 30], md: [-6, 0, 0], be: [-20, 0, -40], py: .22 }], [.48, 'i', { t: [10, -8, 0], c: [-8, 4, 0], bd: [-96, -10, 0], md: [-40, 0, 0], be: [-10, 0, -50], py: .16 }], [1.3, 's', { t: [6, -6, 0], md: [-52, 0, 0], py: .12 }]] },
    implode: { dur: 2.2, bate: [.44], leve: 1, q: [
      [.40, 'o', { t: [16, 0, 0], c: [14, 0, 0], bd: [-60, -50, 0], md: [-60, 0, 0], be: [-60, 50, 0], me: [-60, 0, 0], py: .40 }], [.86, 's', { t: [18, 0, 0], py: .52 }], [1.02, 'b', { t: [-18, 0, 0], c: [-22, 0, 0], bd: [-60, 0, 78], md: [0, 0, 0], be: [-60, 0, -78], me: [0, 0, 0], py: .56 }], [1.6, 's', { t: [-12, 0, 0], py: .40 }]] },
    flutua: { dur: 2.3, bate: [.44], leve: 1, q: [
      [.24, 'o', { t: [16, 0, 0], c: [14, 0, 0], bd: [-40, -30, 0], be: [-40, 30, 0], py: -.03 }], [.48, 'b', { t: [-14, 0, 0], c: [-18, 0, 0], bd: [-40, 0, 72], be: [-40, 0, -72], ad: [0, 14, 10], ae: [0, -14, -10], py: .44 }], [1.6, 's', { t: [-10, 0, 0], py: .50 }]] },
    // ---------- atravessa e aparece nas costas do alvo (sombra, porta)
    some: { dur: 1.9, rastro: [['d', .50, .70]], bate: [.60], passa: [.24, 1.30], q: [
      [.22, 'o', { t: [24, 0, 0], c: [10, 0, 0], bd: [-30, -20, 0], be: [-30, 20, 0], py: -.05 }], [.42, 'o', { t: [-14, 34, 0], bd: [-120, 0, 50], md: [-14, 0, 0], be: [-40, 0, -20], c: [0, -28, 0], py: .20 }], [.60, 'i', { t: [24, -34, 6], bd: [-64, -36, 0], md: [30, 0, 0], be: [20, 0, -40], c: [-10, 26, 0], py: 0, pz: .1 }], [1.05, 's', { t: [20, -30, 4] }], [1.3, 's', { t: [6, 0, 0], bd: [-10, 0, 10], md: [0, 0, 0], be: [0, 0, -10], pz: 0 }]] },
    // ---------- o golpe do nível 300: sobe, junta tudo e solta
    soberano: { dur: 4.6, bate: [1.95], treme: [1.2, 1.9], q: [
      [.50, 'o', { t: [20, 0, 0], c: [6, 0, 0], bd: [-50, -36, 0], md: [-40, 0, 0], be: [-50, 36, 0], me: [-40, 0, 0], py: .10 }], [1.55, 's', { t: [14, 0, 0], c: [4, 0, 0], py: 1.05 }], [1.80, 's', { t: [24, 0, 0], py: 1.12 }], [1.98, 'b', { t: [-20, 0, 0], q: [-6, 0, 0], c: [-12, 0, 0], bd: [-58, 0, 84], md: [0, 0, 0], be: [-58, 0, -84], me: [0, 0, 0], ad: [0, 16, 10], ae: [0, -16, -10], py: 1.18 }], [3.1, 's', { t: [-13, 0, 0], c: [-8, 0, 0], py: 1.02 }], [3.9, 's', { t: [6, 0, 0], q: [0, 0, 0], c: [0, 0, 0], bd: [-20, 0, 20], be: [-20, 0, -20], ad: [0, 0, 0], ae: [0, 0, 0], py: 0 }]] },
    /* escolhido: pose de vitória */
    escolhido: { dur: 2.6, bate: [.5], q: [
      [.24, 'o', { t: [16, 0, 0], c: [14, 0, 0], bd: [-20, 0, 0], be: [-20, 0, 0], py: -.04 }], [.52, 'b', { t: [-14, -10, 0], c: [-16, 8, 0], bd: [-156, 0, 26], md: [20, 0, 0], be: [10, 0, -44], me: [-50, 0, 0], py: .10 }], [1.9, 's', { t: [-10, -8, 0], py: .03 }]] },
  };
  /* cada sequência vira uma trilha por osso */
  const zero3 = [0, 0, 0], trilhas = {};
  for (const [n, C] of Object.entries(L)) {   /* o que um quadro não cita fica como estava (não vai escorregando até a próxima vez que aparece) */
    const T = {}, ks = new Set(); for (const q of C.q) for (const k in q[2]) ks.add(k);
    for (const k of ks) { const vet = C.q.some(q => Array.isArray(q[2][k])); T[k] = [[0, 's', vet ? zero3 : 0]]; for (const [t, f, p] of C.q) T[k].push([t, f, p[k] === undefined ? T[k][T[k].length - 1][2] : p[k]]); T[k].push([C.dur, 's', k === 'ry' ? C.fimGiro || 0 : vet ? zero3 : 0]); }
    trilhas[n] = T;
  }
  function valor(T, t, out) { let i = 1; while (i < T.length - 1 && t > T[i][0]) i++; const a = T[i - 1], b = T[i], k = FACIL[b[1]](max(0, min(1, (t - a[0]) / max(.0001, b[0] - a[0])))); if (!Array.isArray(b[2])) return a[2] + (b[2] - a[2]) * k; for (let j = 0; j < 3; j++) out[j] = a[2][j] + (b[2][j] - a[2][j]) * k; return out; }

  // ---------------- prende num herói (Formas.ator): antes() antes do update dele e aplica(dt) logo depois
  const _q = new THREE.Quaternion(), _r = new THREE.Quaternion(), _v = V(), _m = new THREE.Matrix4(), o3 = [0, 0, 0];
  function prende(a) {
    const S = { a, nome: '', t: 0, w: 0, esp: false, pose: {}, olhaY: 0, olhaX: 0, alvoY: 0, alvoX: 0, gy: 0, vy: 0, giroAnt: 0, mola: { y: 0, vy: 0, x: 0, vx: 0 }, ryAnt: 0, pyAnt: 0, rastros: [], raiz: { px: 0, py: 0, pz: 0, av: 0, ry: 0, rx: 0, rz: 0 }, vivo: true };
    let D = null; function liga() { if (D || !a.B) return !!D; const m = a.B.malhas[0], sk = m.skeleton, inv = {}; sk.bones.forEach((b, i) => { inv[b.name] = sk.boneInverses[i]; }); D = { pai: {}, ponta: {} }; for (const n of Object.values(OSSO)) { const b = a.B.ossos[n]; if (!b) continue; const p = b.parent && inv[b.parent.name], q = new THREE.Quaternion(); if (p) { _m.copy(p).invert(); _m.decompose(V(), q, V()); } D.pai[n] = { q, i: q.clone().invert() }; }
      /* ponta da arma (ou da garra): o vértice mais longe da mão */
      for (const s of ['d', 'e']) { const n = 'mao_' + s, H = V().setFromMatrixPosition(_m.copy(inv[n]).invert()); let me = null, md = 0; for (const q of a.B.malhas) { const j = q.skeleton.bones.findIndex(b => b.name === n), P0 = q.geometry.attributes.position, J = q.geometry.attributes.skinIndex, W = q.geometry.attributes.skinWeight; if (j < 0) continue; for (let v = 0; v < P0.count; v += 2) { if (J.getX(v) !== j || W.getX(v) < .8) continue; _v.fromBufferAttribute(P0, v).applyMatrix4(q.bindMatrix); const d = _v.distanceTo(H); if (d > md) { md = d; me = _v.clone(); } } } D.ponta[s] = { inv: inv[n], osso: a.B.ossos[n], b: me ? H.clone().lerp(me, md > .5 ? .42 : .25) : H, p: me || H, longa: md > .5 }; }
      return true; }
    S.toca = (nome, op = {}) => { const C = L[nome]; if (!C) return null; S.nome = nome; S.C = C; S.T = trilhas[nome]; S.t = 0; S.esp = !!op.espelho; S.k = op.k || 1; S.raiz0 = { ...S.raiz }; S.raiz0.ry = ((S.raiz.ry % 360) + 540) % 360 - 180; S.entra = 0; return C; };
    S.para = () => { S.nome = ''; };
    S.ponta = (s, k = 1, out = V()) => { if (!D) return out.setFromMatrixPosition(a.root.matrixWorld); const q = D.ponta[s]; out.copy(q.b).lerp(q.p, k).applyMatrix4(q.inv).applyMatrix4(q.osso.matrixWorld); return out; };
    S.aplica = dt => {
      if (!liga()) return; const R = S.raiz, O = a.B.ossos; S.w += ((S.nome ? 1 : 0) - S.w) * min(1, dt * (S.nome ? 30 : 7)); S.entra = min(1, (S.entra || 0) + dt / .09);
      if (S.nome) { S.t += dt; const T = S.T, C = S.C; for (const k in S.pose) if (!T[k]) { const p = S.pose[k]; for (let j = 0; j < 3; j++) p[j] *= exp(-dt * 12); }
        for (const k in T) { const v = valor(T[k], S.t, o3), kk = S.esp ? troca(k) : k; if (Array.isArray(v)) { const p = S.pose[kk] || (S.pose[kk] = [0, 0, 0]), e = S.entra; p[0] += (v[0] - p[0]) * e; p[1] += ((S.esp ? -v[1] : v[1]) - p[1]) * e; p[2] += ((S.esp ? -v[2] : v[2]) - p[2]) * e; } }
        for (const k in R) { const v = T[k] ? valor(T[k], S.t, o3) * (S.esp && (k === 'ry' || k === 'px') ? -1 : 1) : 0; R[k] = S.entra < 1 ? S.raiz0[k] + (v - S.raiz0[k]) * S.entra : v; }
        if (C.treme && S.t > C.treme[0] && S.t < C.treme[1]) { const f = sin(S.t * 70) * 1.6; (S.pose.t = S.pose.t || [0, 0, 0])[2] += f; (S.pose.c = S.pose.c || [0, 0, 0])[1] += -f * 1.4; }
        if (S.t >= C.dur) { S.nome = ''; R.ry = 0; S.ryAnt = 0; } }
      else { for (const k in S.pose) { const p = S.pose[k]; for (let j = 0; j < 3; j++) p[j] *= exp(-dt * 10); } for (const k in R) R[k] *= exp(-dt * 9); }
      /* cabelo, cauda, saia e asas: mola presa no giro e no sobe e desce do corpo. Quem tem cabelo e pano soltos (pano.js) usa pouco disto; cauda de espinho balança mais */
      const so = S.solto ? .15 : 1.55;
      const M = S.mola, dy = (R.ry + (S.pose.t ? S.pose.t[1] * .7 : 0)) - S.ryAnt, dv = R.py - S.pyAnt; S.ryAnt += dy; S.pyAnt = R.py; if (dt > 0) { const e = min(dt, .033); M.vy += (-dy / max(dt, .008) * .55 - M.y * 90 - M.vy * 9) * e; M.y += M.vy * e; M.vx += (dv / max(dt, .008) * 420 - M.x * 80 - M.vx * 8) * e; M.x += M.vx * e; M.y = max(-46, min(46, M.y)); M.x = max(-34, min(50, M.x)); }
      S.olhaY += (S.alvoY - S.olhaY) * min(1, dt * 5); S.olhaX += (S.alvoX - S.olhaX) * min(1, dt * 5); const ol = 1 - S.w;
      for (const k in OSSO) { const n = OSSO[k], b = O[n], pai = D.pai[n]; if (!b || !pai) continue; const p = S.pose[k]; let x = p ? p[0] : 0, y = p ? p[1] : 0, z = p ? p[2] : 0;
        if (k === 'c') { y += S.olhaY * ol; x += S.olhaX * ol; } else if (k === 't') y += S.olhaY * .25 * ol; else if (k === 'c1') { y += M.y * .5 * so; x += M.x * .5 * so; } else if (k === 'c2') { y += M.y * .7 * so; x += M.x * .6 * so; } else if (k === 'c3') { y += M.y * .8 * so; x += M.x * .6 * so; } else if (k === 's') { y += M.y * .35 * so; x += M.x * .22 * so; } else if (k === 'ad') { y -= M.x * .8 - abs(M.y) * .35; } else if (k === 'ae') { y += M.x * .8 - abs(M.y) * .35; }
        if (abs(x) + abs(y) + abs(z) < .05) continue; _q.setFromAxisAngle(EY, y * G).multiply(_r.setFromAxisAngle(EX, x * G)).multiply(_r.setFromAxisAngle(EZ, z * G)); (pai.q0 = pai.q0 || new THREE.Quaternion()).copy(b.quaternion); pai.suja = true; b.quaternion.premultiply(_q.premultiply(pai.i).multiply(pai.q)); }
    };
    /* antes do update: devolve o osso como estava (o three.js não reescreve um osso cuja animação não mudou, e a pose somaria sozinha) */
    S.antes = () => { if (D) for (const n in D.pai) { const p = D.pai[n]; if (p.suja) { a.B.ossos[n].quaternion.copy(p.q0); p.suja = false; } } };
    return S;
  }

  // ---------------- rastro de luz da arma: fita que nasce entre a base e a ponta e some em 0,2 s
  const FITA_N = 26, FITA_S = 3, matFita = () => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, toneMapped: false, uniforms: { cor: { value: new THREE.Color() }, f: { value: 1 } }, vertexShader: 'attribute vec2 k; varying vec2 v; void main(){ v = k; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }', fragmentShader: 'uniform vec3 cor; uniform float f; varying vec2 v; void main(){ float a = pow(v.x, 1.6) * f, b = smoothstep(0., .75, v.y) * (1. - smoothstep(.93, 1., v.y)), fio = smoothstep(.72, .95, v.y) * (1. - smoothstep(.95, 1., v.y)); vec3 c = cor * b * .75 + mix(cor, vec3(1.), .75) * fio * 1.1; gl_FragColor = vec4(c * a, 1.); }' });
  function fita(cor) {
    const n = FITA_N * FITA_S + 1, g = new THREE.BufferGeometry(), pos = new Float32Array(n * 6), k = new Float32Array(n * 4), ix = []; g.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('k', new THREE.BufferAttribute(k, 2).setUsage(THREE.DynamicDrawUsage)); for (let i = 0; i < n - 1; i++) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); g.setIndex(ix);
    const m = new THREE.Mesh(g, matFita()); m.frustumCulled = false; m.renderOrder = 6; m.material.uniforms.cor.value.setHex(cor); m.visible = false; const pts = []; const F = { m, pts, ligada: false }; const p = V(), r = V();
    const cr = (a, b, c, d, t, o) => { const t2 = t * t, t3 = t2 * t; return o.set(0, 0, 0).addScaledVector(a, -.5 * t3 + t2 - .5 * t).addScaledVector(b, 1.5 * t3 - 2.5 * t2 + 1).addScaledVector(c, -1.5 * t3 + 2 * t2 + .5 * t).addScaledVector(d, .5 * t3 - .5 * t2); };
    F.anda = (dt, base, ponta) => { for (const q of pts) q.t += dt; while (pts.length && pts[0].t > .24) pts.shift(); if (F.ligada && base) { pts.push({ b: base.clone(), p: ponta.clone(), t: 0 }); while (pts.length > FITA_N) pts.shift(); } m.visible = pts.length > 2; if (!m.visible) return;
      let o = 0; const N = pts.length, w = (b, q, x) => { pos.set([b.x, b.y, b.z, q.x, q.y, q.z], o * 6); k.set([x, 0, x, 1], o * 4); o++; }; for (let i = 0; i < N - 1; i++) { const A = pts[max(0, i - 1)], B = pts[i], C = pts[i + 1], E = pts[min(N - 1, i + 2)]; for (let j = 0; j < FITA_S; j++) { const t = j / FITA_S, id = B.t + (C.t - B.t) * t; w(cr(A.b, B.b, C.b, E.b, t, p), cr(A.p, B.p, C.p, E.p, t, r), max(0, 1 - id / .24)); } } const U = pts[N - 1]; w(U.b, U.p, max(0, 1 - U.t / .24)); g.setDrawRange(0, (o - 1) * 6); g.attributes.position.needsUpdate = g.attributes.k.needsUpdate = true; };
    F.solta = () => { g.dispose(); m.material.dispose(); if (m.parent) m.parent.remove(m); }; return F;
  }
  return { L, prende, fita, FACIL, espelha };
})();
