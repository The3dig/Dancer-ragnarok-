// =====================================================================
//  📚 A Biblioteca Arcana da casa (26/12, o Rone: "dê um destaque à biblioteca, lá está a peça mais rara do jogo"):
//  paredes de livros até o teto e, no centro, os dois livros de verdade (livros.js), os 76 capítulos que deram a história ao
//  jogo, flutuando sob um facho de luz. Eles se viram para quem chega. Em volta do altar, a primeira frase do Prefácio.
//  E o cômodo que só o Vigia conta (o Rone: "só o vigia sabe quantos cômodos são"), inspirado no livro II.
//  O cômodo a mais e o livro com o nome do jogador foram criados para o jogo; não estão no livro.
//  REGRA: os livros ainda não foram publicados e este repositório é aberto. Aqui só entra texto que já está na amostra
//  (livros-txt.js); nada de citar os outros capítulos, nem em comentário.
//  O cômodo é SEGREDO: não pôr em aviso, guia, mapa nem conversa pública. A pista é a pergunta ao Vigia Morvan.
// =====================================================================
'use strict';
const Biblioteca = (() => {
  const { M, B, MAD, MADD, LISO, PANO, METAL, OURO, ACO, COBRE, CREME, MARMORE, PEDRAC, CERA, CAPAS, escuro, vidro, PE, caixa, cil, bola, cil6, bolinha, pilhaLivros } = Moveis3D.util;
  const { torno, placa, afila, sorteio, GEO } = Pintura3D, { viga, arco, prisma, mat: { CANTO, FERRO, LATAO, ESCURO, CHAMA } } = Casas3D, PI = Math.PI, T = PI * 2, H = 7.6, F = CASA_SALAS[1], G9 = CASA_SEG;
  const V3 = (x, y, z) => new THREE.Vector3(x, y, z), liso = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const tela = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 4; return t; };
  const TIT = 'Cinzel, Georgia, serif', TXT = 'Georgia, "Times New Roman", serif';
  /* os três espinhos, o símbolo da história (o mesmo da capa dos livros) */
  const espinhos = (x, cx, cy, k, cor) => { x.save(); x.translate(cx, cy); x.scale(k, k); x.fillStyle = cor; for (const a of [-.5, 0, .5]) { x.save(); x.rotate(a); x.beginPath(); x.moveTo(0, -46); x.lineTo(9, 10); x.lineTo(-9, 10); x.closePath(); x.fill(); x.restore(); } x.restore(); };

  // ---------------- livros em pé: lombo arredondado para a frente, só com as faces que aparecem (14 triângulos)
  const LOMBO = (() => {
    const X = [-.5, -.24, .24, .5], Z = [.4, .5, .5, .4], N = [[-.7, .71], [-.3, .95], [.3, .95], [.7, .71]], p = [], n = [], ix = [];
    for (let i = 0; i < 4; i++) for (const y of [-.5, .5]) { p.push(X[i], y, Z[i]); n.push(N[i][0], 0, N[i][1]); } for (let i = 0; i < 3; i++) { const a = i * 2; ix.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
    const t = p.length / 3; for (const [x, z] of [[-.5, -.5], [-.5, .4], [-.24, .5], [.24, .5], [.5, .4], [.5, -.5]]) { p.push(x, .5, z); n.push(0, 1, 0); } for (let i = 1; i < 5; i++) ix.push(t, t + i, t + i + 1);
    for (const s of [-1, 1]) { const q = p.length / 3; for (const [y, z] of [[-.5, -.5], [-.5, .4], [.5, .4], [.5, -.5]]) { p.push(s * .5, y, z); n.push(s, 0, 0); } if (s < 0) ix.push(q, q + 1, q + 2, q, q + 2, q + 3); else ix.push(q, q + 2, q + 1, q, q + 3, q + 2); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setIndex(ix); return g; })();
  const FITA = new THREE.PlaneGeometry(1, 1), COR = [0x7a2228, 0x24406e, 0x2f5a38, 0x7e5a26, 0x523468, 0x245c5c, 0x5e3420, 0x8a3a1e, 0x33304a, 0x6e6248].map(PANO), OURO2 = METAL(0xb88a34), CAVEIRA = M(0xe8dcc0, { tx: 'pedra' });
  /* uma prateleira cheia, de x0 a x1; de vez em quando um livro tombado, uma pilha deitada ou uma peça antiga */
  function prateleira(o, x0, x1, y, z, alt, rd, prof = .34, k = 1) {
    let x = x0; while (x < x1 - .06) {
      const sorte = rd(), sobra = x1 - x;
      if (sorte < .035 && sobra > .5) { const n = 3 + Math.floor(rd() * 3); for (let i = 0; i < n; i++) o.p(caixa, COR[Math.floor(rd() * 10)], x + .2, y + .035 + i * .07, z, .36 - i * .015, .062, prof * .8, 0, (rd() - .5) * .25); x += .44; continue; }
      if (sorte < .055 && sobra > .4) { const q = x + .17; if (rd() < .4) { o.p(bola, CAVEIRA, q, y + .15, z + .04, .11, .12, .13); for (const s of [-1, 1]) o.p(bolinha, ESCURO, q + s * .04, y + .16, z + .15, .028, .034, .02); o.p(caixa, CAVEIRA, q, y + .045, z + .09, .1, .06, .1); } else { const c = [0x4ab86a, 0xd8503a, 0x5a8ae8, 0xb86ae8][Math.floor(rd() * 4)]; o.p(torno([[0, 0], [.07, 0], [.09, .06], [.03, .16], [.03, .24], [0, .24]], 8), vidro(c), q, y, z + .03, 1.15, 1.3, 1.15); } x += .36; continue; }
      const w = (.062 + rd() * .062) * k, h = alt * (.68 + rd() * .3), t = rd() < .07 ? .2 : 0; if (x + w > x1) break; o.p(LOMBO, COR[Math.floor(rd() * 10)], x + w / 2 + t * h * .5, y + h / 2, z, w, h, prof * (.84 + rd() * .16), 0, 0, -t);
      if (!t && rd() < .42) { const m = rd() < .7 ? OURO2 : CREME; for (const q of rd() < .5 ? [.8, .2] : [.72]) o.p(FITA, m, x + w / 2, y + h * q, z + prof * .5 + .004, w * .5, .022, 1); } x += w + (t ? t * h + .03 : .004); if (rd() < .035) x += .09;
    }
  }
  const linhas = h => Math.max(1, Math.floor((h - 1.3) / .62));
  /* a estante de parede (marcenaria): armário embaixo, colunas torneadas, arcos no alto e cornija com dentes */
  function movel(o, c, w, h, simples) {
    const m = MAD(c), m2 = LISO(escuro(c, 1.45)), f = MADD(escuro(c, .62)), n = Math.max(1, Math.round(w / 1.6)), b = w / n, p = .5, nl = linhas(h), dy = (h - 1.3) / nl;
    o.p(caixa, f, 0, h / 2, -p / 2 + .03, w, h, .06); o.p(caixa, m, 0, .42, .02, w, .84, p + .06); o.p(caixa, m2, 0, .885, .05, w + .06, .09, p + .16); o.p(caixa, m2, 0, .08, .06, w + .04, .16, p + .12);
    for (let i = 0; i < n; i++) for (const s of [-1, 1]) { const x = -w / 2 + (i + .5) * b + s * b * .235; o.p(caixa, m2, x, .5, p / 2 + .055, b * .42, .56, .03); o.p(caixa, m, x, .5, p / 2 + .07, b * .42 - .12, .44, .03); o.p(bolinha, OURO, x - s * b * .15, .52, p / 2 + .1, .026, .026, .026); }
    for (let i = 0; i <= n; i++) { const x = Math.max(-w / 2 + .05, Math.min(w / 2 - .05, -w / 2 + i * b)); o.p(caixa, m, x, (h + .9) / 2, 0, .1, h - .9, p); o.p(PE, m2, x, .93, p / 2 + .03, .85, h - 1.35, .85); o.p(caixa, m2, x, h - .36, p / 2 + .03, .2, .1, .16); }
    for (let r = 0; r <= nl; r++) o.p(caixa, m2, 0, .93 + r * dy, .01, w - .1, .05, p - .02);
    if (!simples) for (let i = 0; i < n; i++) { const R = b / 2 - .07, q = [[-R, 0]]; for (let k = 0; k <= 8; k++) { const a = PI - k / 8 * PI; q.push([Math.cos(a) * R, Math.sin(a) * .2 - .02]); } q.push([R, .3], [-R, .3]); o.p(placa(q, .05, 0, 2), m, -w / 2 + (i + .5) * b, h - .34, p / 2 - .02); o.p(GEO.crystal, OURO, -w / 2 + (i + .5) * b, h - .08, p / 2 + .06, .34, .34, .2); }
    o.p(caixa, m, 0, h - .06, .03, w + .04, .2, p + .1); o.p(caixa, m2, 0, h + .08, .07, w + .14, .1, p + .22); o.p(caixa, m2, 0, h + .17, .12, w + .24, .07, p + .36); const d = Math.round(w / .26); for (let i = 0; i < d; i++) o.p(caixa, m2, -w / 2 + (i + .5) * w / d, h + .005, p / 2 + .12, .11, .09, .08);
  }
  function livros(o, w, h, sem) { const rd = sorteio(sem), n = Math.max(1, Math.round(w / 1.6)), b = w / n, nl = linhas(h), dy = (h - 1.3) / nl; for (let r = 0; r < nl; r++) for (let i = 0; i < n; i++) { const x = Math.max(-w / 2 + .05, -w / 2 + i * b), x1 = Math.min(w / 2 - .05, -w / 2 + (i + 1) * b); prateleira(o, x + .06, x1 - .06, .955 + r * dy, .02, Math.min(dy - .1, .52) - (r === nl - 1 ? .04 : 0), rd, .36, r > 5 ? 1.35 : 1); } }
  const peca = (k, f, op) => Casas3D.peca('bib' + k, f, { luz: .2, fiel: 1.3, ...op });
  function estante(par, c, w, h, sem, x, z, ry, simples) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; g.add(peca('m' + [c, w, h, +!!simples], o => movel(o, c, w, h, simples)), peca('l' + [w, h, sem], o => livros(o, w, h, sem), { luz: .23, semSombra: true })); par.add(g); return g; }
  /* escada de correr, encostada na estante */
  function escada(o, h) { const m = LISO(0x7e5230); for (const s of [-1, 1]) o.p(caixa, m, s * .24, h / 2, .32, .06, h * 1.02, .05, -.13); for (let i = 1; i < h / .34; i++) o.p(cil6, m, 0, i * .34, .32 + (h / 2 - i * .34) * .131, .02, .48, .02, 0, 0, PI / 2); for (const s of [-1, 1]) o.p(cil, LATAO, s * .24, .07, .32 + h * .066, .07, .04, .07, 0, 0, PI / 2); }

  // ---------------- o altar dos dois livros
  function altar(o) {
    const n = 12, a0 = T / 24; for (const [r0, r1, y, h, m] of [[1.72, 1.68, .08, .16, PEDRAC], [1.3, 1.26, .24, .16, MARMORE]]) { o.p(prisma(r0, r1, h, n), m, 0, y, 0, 1, 1, 1, 0, a0); o.p(new THREE.CylinderGeometry(r1, r1, .02, n), m, 0, y + h / 2, 0, 1, 1, 1, 0, a0); }
    o.p(new THREE.TorusGeometry(1.29, .025, 5, 36), OURO, 0, .33, 0, 1, 1, 1, PI / 2); o.p(torno([[0, 0], [.74, 0], [.72, .1], [.52, .2], [.44, .32], [.4, .54], [.5, .66], [.66, .74], [.66, .8], [0, .8]], 16), MARMORE, 0, .32, 0); for (const [r, y] of [[.525, .53], [.42, .7], [.48, .94]]) o.p(new THREE.TorusGeometry(r, .028, 6, 26), OURO, 0, y, 0, 1, 1, 1, PI / 2);
    for (let k = 0; k < 8; k++) { const a = k / 8 * T; o.p(afila([[Math.sin(a) * .5, .5, Math.cos(a) * .5], [Math.sin(a) * .47, .72, Math.cos(a) * .47], [Math.sin(a) * .62, .96, Math.cos(a) * .62]], .035, .02, 6, 5), OURO); }
    /* almofada de veludo com borlas */
    const vel = PANO(0x4a1a5e); Moveis3D.fofo(o, vel, 0, 1.19, 0, 1.15, .2, .8); o.p(caixa, OURO, 0, 1.17, 0, 1.18, .03, .83); for (const sx of [-1, 1]) for (const sz of [-1, 1]) { o.p(bolinha, OURO, sx * .6, 1.17, sz * .43, .05, .05, .05); o.p(cil6, OURO, sx * .63, 1.07, sz * .46, .03, .16, .03); }
    /* corda de veludo em volta: aqui se olha, não se pega */
    const cor = PANO(0x7a1626); for (let k = 0; k < 8; k++) { const a = (k + .5) / 8 * T, b = (k + 1.5) / 8 * T, R = 2.02, x = Math.sin(a) * R, z = Math.cos(a) * R, X = Math.sin(b) * R, Z = Math.cos(b) * R; o.p(torno([[0, 0], [.13, 0], [.13, .03], [.035, .07], [.028, .84], [.05, .88], [.03, .92], [.055, .98], [0, 1.02]], 9), LATAO, x, 0, z); o.p(afila([[x, .86, z], [(x * 3 + X) / 4, .68, (z * 3 + Z) / 4], [(x + X) / 2, .62, (z + Z) / 2], [(x + X * 3) / 4, .68, (z + Z * 3) / 4], [X, .86, Z]], .032, .032, 10, 6), cor); }
  }
  /* corpo do livro grande (a capa pintada vai por cima): lombo redondo com nervuras, folhas, cantoneiras e fecho */
  function corpo(o, c, metal) {
    const k = PANO(c), k2 = PANO(escuro(c, .7)), me = METAL(metal), w = .98, h = 1.42, e = .24; for (const s of [-1, 1]) o.p(caixa, k, .02, 0, s * (e / 2), w, h, .035); o.p(caixa, CREME, .01, 0, 0, w - .07, h - .07, e - .03); for (let i = 0; i < 7; i++) o.p(caixa, LISO(0xcdbb92), .035, 0, -e / 2 + .04 + i * .027, w - .065, h - .066, .004);
    o.p(new THREE.CylinderGeometry(e / 2 + .02, e / 2 + .02, h, 12, 1, false, PI, PI), k2, -w / 2 + .03, 0, 0); for (const y of [-.52, -.22, .22, .52]) o.p(new THREE.TorusGeometry(e / 2 + .024, .016, 5, 12, PI), me, -w / 2 + .03, y, 0, 1, 1, 1, PI / 2, 0, PI / 2);
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) o.p(placa([[0, 0], [.2, 0], [.06, .06, 0, .2]], .02, .006, 5), me, .02 + sx * (w / 2 + .004), sy * (h / 2 + .004), sz * (e / 2 + .016), -sx, -sy, 1); for (const y of [-.3, .3]) { o.p(caixa, me, .5, y, 0, .05, .13, e + .07); o.p(bolinha, me, .53, y, 0, .03, .05, .05); }
  }
  const CORES = [[0x5a121c, 0xd9a63a, 0xff8a5a], [0x122650, 0xc2cee8, 0x7aa8ff]];
  function livrao(k) {
    const g = new THREE.Group(); g.add(peca('livro' + k, o => corpo(o, CORES[k][0], CORES[k][1]), { luz: .3 }));
    const t = Livros.capaTex(k, 3), cp = new THREE.Mesh(new THREE.PlaneGeometry(.86, 1.3), new THREE.MeshLambertMaterial({ map: t, emissive: 0x9a9a9a, emissiveMap: t })); cp.position.set(.045, 0, .141); g.add(cp); return g;
  }
  // ---------------- texturas: claraboia, facho, vitral dos três espinhos, frase no chão
  const TX = {}; const tx = (k, f) => TX[k] || (TX[k] = f());
  const facho = () => tx('facho', () => tela(8, 128, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.5, 'rgba(255,255,255,.42)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); }));
  const bolaLuz = () => tx('luz', () => tela(64, 64, x => { const g = x.createRadialGradient(32, 32, 1, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.4, 'rgba(255,255,255,.4)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); }));
  const SOMA = (map, cor, op) => new THREE.MeshBasicMaterial({ map, color: cor, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false });
  function vitral() {
    return tx('vitral', () => tela(512, 1024, (x, w, h) => {
      const rd = sorteio(91), cor = (a, b) => { const c = new THREE.Color(a).lerp(new THREE.Color(b), rd() * .55); return `rgb(${c.r * 255 | 0},${c.g * 255 | 0},${c.b * 255 | 0})`; }; x.fillStyle = '#0a0812'; x.fillRect(0, 0, w, h); x.save(); x.beginPath(); x.moveTo(14, h - 14); x.lineTo(14, 256); x.arc(256, 256, 242, PI, 0); x.lineTo(w - 14, h - 14); x.closePath(); x.clip();
      /* raios de vidro saindo dos espinhos: vermelho do livro I à esquerda, azul do livro II à direita */
      const cx = 256, cy = 470, N = 22, R = [0, 118, 214, 330, 470, 760]; for (let i = 0; i < N; i++) for (let j = 1; j < R.length - 1; j++) { const a0 = i / N * T, a1 = (i + 1) / N * T, am = (a0 + a1) / 2, esq = Math.cos(am) < 0, r0 = R[j], r1 = R[j + 1]; x.beginPath(); x.moveTo(cx + Math.cos(a0) * r0, cy + Math.sin(a0) * r0); x.lineTo(cx + Math.cos(a0) * r1, cy + Math.sin(a0) * r1); x.lineTo(cx + Math.cos(a1) * r1, cy + Math.sin(a1) * r1); x.lineTo(cx + Math.cos(a1) * r0, cy + Math.sin(a1) * r0); x.closePath(); x.fillStyle = (i + j) % 5 === 0 ? cor('#e8b040', '#f6d888') : esq ? cor(j % 2 ? '#a01c2c' : '#5a0f22', '#e0503a') : cor(j % 2 ? '#1f4aa0' : '#142a62', '#5aa0e8'); x.fill(); x.lineWidth = 7; x.strokeStyle = '#07060c'; x.stroke(); }
      const g = x.createRadialGradient(cx, cy, 10, cx, cy, 122); g.addColorStop(0, '#fff4cc'); g.addColorStop(1, '#d89a34'); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, 116, 0, 7); x.fill(); x.lineWidth = 9; x.strokeStyle = '#07060c'; x.stroke(); espinhos(x, cx, cy + 34, 2.05, '#2a0c14');
      /* embaixo, um livro aberto */
      x.fillStyle = '#f4e6bc'; x.strokeStyle = '#07060c'; x.lineWidth = 7; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(cx, 850); x.quadraticCurveTo(cx + s * 70, 812, cx + s * 150, 836); x.lineTo(cx + s * 150, 932); x.quadraticCurveTo(cx + s * 70, 910, cx, 946); x.closePath(); x.fill(); x.stroke(); }
      /* sujeira leve e brilho do vidro */
      for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(${rd() < .5 ? '255,255,255' : '0,0,0'},${rd() * .07})`; x.fillRect(rd() * w, rd() * h, 3 + rd() * 5, 2 + rd() * 9); } x.restore();
    }));
  }
  const frase = () => tx('frase', () => tela(1024, 1024, x => {
    x.translate(512, 512); const anel = (r0, r1, c) => { x.beginPath(); x.arc(0, 0, r1, 0, T); x.closePath(); x.moveTo(r0, 0); x.arc(0, 0, r0, 0, T, true); x.closePath(); x.fillStyle = c; x.fill(); }; anel(404, 508, 'rgba(38,20,14,.92)'); anel(500, 508, '#c8963a'); anel(404, 412, '#c8963a'); anel(490, 493, 'rgba(216,166,70,.6)'); anel(420, 423, 'rgba(216,166,70,.6)');
    const t = 'HÁ HISTÓRIAS QUE SOBREVIVEM PORQUE SÃO LEMBRADAS  ✦  OUTRAS SOBREVIVEM PORQUE NINGUÉM OUSA ESQUECÊ-LAS  ✦  ';   /* a primeira frase do Prefácio do livro I */ x.fillStyle = '#e6bc62'; x.textAlign = 'center'; x.textBaseline = 'middle'; let f = 60, larg; do { x.font = `bold ${--f}px ${TIT}`; larg = x.measureText(t).width; } while (larg > T * 452 && f > 20); const esp = (T * 452 - larg) / t.length; let a = 0; for (const ch of t) { const w = x.measureText(ch).width + esp; a += w / 2 / 452; x.save(); x.rotate(a); x.fillText(ch, 0, -455); x.restore(); a += w / 2 / 452; }
  }));


  // ---------------- montagem da Biblioteca (chamada por comodos.js quando a pessoa entra)
  const NOZ = 0x5a3826, LAMP = [[-6.62, 4.72, -4.3], [-6.62, 4.72, -1.95], [-6.62, 4.72, 1.95], [-6.62, 4.72, 4.3], [6.62, 4.72, 4.3], [6.62, 4.72, 1.95], [6.62, 4.72, -1.95], [6.62, 4.72, -4.3], [-4.4, 4.72, 6.62], [4.4, 4.72, 6.62], [-1.62, 2.05, -6.45], [1.62, 2.05, -6.45]];
  let A = null;
  /* candelabro de chão, de cinco braços (sem as chamas: elas se apagam uma a uma) */
  function candelabro(o) { o.p(torno([[0, 0], [.3, 0], [.3, .05], [.1, .14], [.05, .3], [.07, .8], [.04, .9], [.04, 1.4], [.08, 1.5], [0, 1.55]], 12), LATAO, 0, 0, 0); for (let k = 0; k < 5; k++) { const x = (k - 2) * .21, y = 1.62 + (k % 2 ? .06 : k === 2 ? .2 : 0); if (k !== 2) o.p(afila([[0, 1.3, 0], [x * .6, 1.3, 0], [x, 1.42, 0], [x, y, 0]], .02, .018, 7, 5), LATAO); o.p(cil, LATAO, x, y, 0, .06, .02, .06); o.p(cil6, CERA, x, y + .11, 0, .028, .2, .028); } }
  function pontos(L, cor, tam) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(L.flat(), 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(L.flatMap(() => cor), 3)); return new THREE.Points(g, new THREE.PointsMaterial({ map: bolaLuz(), size: tam, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); }
  const deitado = (w, h, mat, x, y, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h).rotateX(-PI / 2), mat); m.position.set(x, y, z); return m; };
  function monta(R) {
    if (A) return; const g = R.g; A = { g, R, k: 1, alvo: 1, lamp: LAMP.length, seg: null }; if (R.lustre) R.lustre.visible = false; if (R.placaNome) R.placaNome.visible = false;
    for (const s of [-1, 1]) { estante(g, NOZ, 5, 5.15, 11 + s, -7.07, s * 4.25, PI / 2); estante(g, NOZ, 5, 5.15, 15 + s, 7.07, s * 4.25, -PI / 2); estante(g, NOZ, 5.6, 5.15, 19 + s, s * 4.4, 7.07, PI); }
    for (const [x, z, ry] of [[-6.62, -3.2, PI / 2], [3.1, 6.62, PI]]) { const e = peca('escada', o => escada(o, 4.6)); e.position.set(x, 0, z); e.rotation.y = ry; g.add(e); }
    /* luminárias de latão no alto das estantes */
    g.add(peca('lumin', o => { for (const [x, y, z] of LAMP.slice(0, 10)) { const a = Math.abs(x) > 6 ? (x < 0 ? PI / 2 : -PI / 2) : PI; o.em(x, y, z, a, 1, () => { o.p(afila([[0, .3, -.36], [0, .36, -.1], [0, .2, 0]], .02, .018, 7, 5), LATAO); o.p(torno([[.02, .2], [.05, .17], [.14, .02], [.15, 0], [.12, .02], [.03, .15]], 10), LATAO, 0, 0, 0); }); } }));
    A.luzes = pontos(LAMP, [1, .72, .36], 1.15); g.add(A.luzes); A.chamas = pontos(LAMP, [1, .95, .8], .3); g.add(A.chamas); for (const s of [-1, 1]) { const c = peca('candelabro', candelabro); c.position.set(s * 1.62, 0, -6.45); g.add(c); }
    /* o vitral dos três espinhos, a moldura de pedra e a luz colorida no chão */
    const vt = vitral(); A.vit = new THREE.Mesh(new THREE.PlaneGeometry(1.96, 3.92), new THREE.MeshBasicMaterial({ map: vt, toneMapped: false })); A.vit.position.set(0, 3.5, -7.26); g.add(A.vit);
    g.add(peca('moldvit', o => { const z = -7.2; for (const s of [-1, 1]) for (let i = 0; i < 7; i++) o.p(caixa, CANTO, s * 1.06, 1.72 + i * .425, z, i % 2 ? .3 : .22, .4, .26); for (let i = 0; i < 9; i++) { const a = (i + .5) / 9 * PI; o.p(caixa, i === 4 ? MARMORE : CANTO, Math.cos(a) * 1.08, 4.5 + Math.sin(a) * 1.08, z, i === 4 ? .34 : .26, .38, i === 4 ? .34 : .26, 0, 0, a - PI / 2); } o.p(caixa, CANTO, 0, 1.46, z + .06, 2.6, .18, .42); o.p(caixa, MARMORE, 0, 1.57, z + .08, 2.7, .06, .48); }));
    const chaoV = vt.clone(); chaoV.needsUpdate = true; A.poca = deitado(2.3, 3.4, SOMA(vt, 0xffffff, .34), 0, .05, -4.6); g.add(A.poca);
    A.raio = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 5.2), SOMA(facho(), 0xffdcae, .1)); A.raio.position.set(0, 2.2, -5.7); A.raio.rotation.x = -.62; g.add(A.raio);
    /* o altar no centro, com a frase do livro em volta */
    const al = peca('altar', altar); g.add(al); const fr = new THREE.Mesh(new THREE.PlaneGeometry(6.9, 6.9).rotateX(-PI / 2), new THREE.MeshLambertMaterial({ map: frase(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); fr.position.y = .035; g.add(fr); A.frase = fr;
    /* faixa de latão no degrau: os dois livros e os 76 capítulos */
    { const fx = tx('faixa', () => tela(2048, 80, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#f2d38a'); g.addColorStop(.5, '#c8963a'); g.addColorStop(1, '#8a5e1e'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.fillStyle = '#5a3a10'; x.fillRect(0, 5, w, 2); x.fillRect(0, h - 7, w, 2); x.fillStyle = '#3a2208'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `bold 42px ${TIT}`; x.fillText('REINO QUEBRADO', w * .125, h / 2 + 2); x.fillText('LIVRO I  ·  35 CAPÍTULOS', w * .375, h / 2 + 2); x.fillText('REINO QUEBRADO II', w * .625, h / 2 + 2); x.fillText('LIVRO II  ·  41 CAPÍTULOS', w * .875, h / 2 + 2); }));
      fx.wrapS = THREE.RepeatWrapping; fx.repeat.set(1, 1); const m = new THREE.Mesh(new THREE.CylinderGeometry(1.315, 1.315, .13, 48, 1, true), new THREE.MeshLambertMaterial({ map: fx, emissive: 0x4a3a1a, emissiveMap: fx })); m.position.y = .235; g.add(m); A.faixa = m; }
    A.livros = new THREE.Group(); A.livros.position.y = 2.08; for (const k of [0, 1]) { const s = k ? 1 : -1, l = livrao(k); l.position.x = s * .6; l.rotation.set(-.1, -s * .16, 0); A.livros.add(l); l.userData.k = k; const h = new THREE.Sprite(new THREE.SpriteMaterial({ map: bolaLuz(), color: CORES[k][2], transparent: true, opacity: .42, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); h.scale.set(2.5, 3, 1); h.position.set(s * .6, 0, -.35); A.livros.add(h); (A.halos = A.halos || []).push(h); } g.add(A.livros);
    A.livros.traverse(o => { o.userData.inteiro = true; });   /* os livros nunca são recortados pela janela de ver o herói */
    /* claraboia no teto e o facho que desce sobre eles */
    const cl = tx('claraboia', () => tela(256, 256, x => { const rd = sorteio(5), gr = x.createRadialGradient(128, 128, 6, 128, 128, 126); gr.addColorStop(0, '#fffbe8'); gr.addColorStop(.6, '#ffe6ae'); gr.addColorStop(1, '#d8a050'); x.fillStyle = gr; x.beginPath(); x.arc(128, 128, 126, 0, 7); x.fill(); x.strokeStyle = '#3a2614'; x.lineWidth = 5; for (let i = 0; i < 12; i++) { const a = i / 12 * T; x.beginPath(); x.moveTo(128 + Math.cos(a) * 34, 128 + Math.sin(a) * 34); x.lineTo(128 + Math.cos(a) * 126, 128 + Math.sin(a) * 126); x.stroke(); } for (const r of [34, 82, 122]) { x.beginPath(); x.arc(128, 128, r, 0, 7); x.stroke(); } }));
    A.clara = new THREE.Mesh(new THREE.CircleGeometry(1.5, 32).rotateX(PI / 2), new THREE.MeshBasicMaterial({ map: cl, toneMapped: false })); A.clara.position.y = 6.12; g.add(A.clara); g.add(peca('aroclara', o => { o.p(new THREE.TorusGeometry(1.55, .11, 6, 32), LISO(0x7e5230), 0, 6.08, 0, 1, 1, 1, PI / 2); o.p(new THREE.TorusGeometry(1.44, .035, 5, 32), OURO, 0, 6.03, 0, 1, 1, 1, PI / 2); }));
    A.fachos = [[1.35, 1.8, .13], [.72, 1.05, .16]].map(([a, b, op]) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(a, b, 5.7, 30, 1, true), SOMA(facho(), 0xffe2ae, op)); m.position.y = 3.25; m.userData.op = op; g.add(m); return m; });
    A.pe = deitado(5.2, 5.2, SOMA(bolaLuz(), 0xffd890, .4), 0, .37, 0); g.add(A.pe);
    /* poeira na luz e folhas soltas, bem devagar */
    const n = 70, ps = new Float32Array(n * 3), rd = sorteio(17); A.po = []; for (let i = 0; i < n; i++) A.po.push([rd() * T, .2 + rd() * 1.35, rd() * 5.3, .06 + rd() * .1, .1 + rd() * .25]); const gp = new THREE.BufferGeometry(); gp.setAttribute('position', new THREE.BufferAttribute(ps, 3)); A.poeira = new THREE.Points(gp, new THREE.PointsMaterial({ map: bolaLuz(), color: 0xffe8c0, size: .055, transparent: true, opacity: .75, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); A.poeira.frustumCulled = false; g.add(A.poeira);
    const folhaT = tx('folha', () => tela(64, 88, x => { x.fillStyle = '#efe2bd'; x.fillRect(0, 0, 64, 88); x.fillStyle = 'rgba(70,50,30,.55)'; for (let i = 0; i < 11; i++) x.fillRect(8, 9 + i * 7, i % 4 === 3 ? 28 : 48, 1.6); })), fm = new THREE.MeshLambertMaterial({ map: folhaT, side: THREE.DoubleSide, emissive: 0x4a4030 }); A.folhas = [0, 1, 2, 3, 4].map(i => { const m = new THREE.Mesh(new THREE.PlaneGeometry(.24, .33), fm); g.add(m); return m; });
    /* a estante do meio, na parede sul: são duas portas de livros */
    A.portas = [-1, 1].map(s => { const q = new THREE.Group(), d = new THREE.Group(); q.position.set(s * 1.54, 0, 7.07); d.position.x = -s * .77; d.rotation.y = PI; q.add(d); d.add(peca('ms', o => movel(o, NOZ, 1.52, 5.15)), peca('ls' + s, o => livros(o, 1.52, 5.15, 40 + s), { luz: .23, semSombra: true }), peca('costas', o => { const m = MADD(0x4a2e1c); o.p(caixa, m, 0, 2.5, -.27, 1.5, 5, .05); for (const y of [.8, 2.4, 4]) o.p(caixa, FERRO, 0, y, -.31, 1.4, .1, .03); })); g.add(q); q.userData = { s, d }; return q; });
    { const l = new THREE.Mesh(LOMBO, new THREE.MeshLambertMaterial({ color: 0x3a2018, emissive: 0x160a06 })); l.scale.set(.13, .56, .36); l.position.set(-.5, 1.955, .1); A.portas[0].userData.d.add(l); A.semNome = l; const br = new THREE.Sprite(new THREE.SpriteMaterial({ map: bolaLuz(), color: 0xffb060, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); br.scale.set(.5, .95, 1); br.position.set(-.5, 1.96, .36); A.portas[0].userData.d.add(br); A.brilho = br; }
    A.luzC = new LuzP(0xffc070, 0, 13); A.luzC.position.set(0, 2.2, 8.6); g.add(A.luzC); /* a claridade que o corredor joga no chão da biblioteca, abrindo em leque */
    const lq = new THREE.BufferGeometry(); lq.setAttribute('position', new THREE.Float32BufferAttribute([-.8, .06, 9.4, .8, .06, 9.4, -2.3, .06, 1.2, 2.3, .06, 1.2], 3)); lq.setAttribute('uv', new THREE.Float32BufferAttribute([0, 1, 1, 1, 0, 0, 1, 0], 2)); lq.setIndex([0, 2, 1, 1, 2, 3]); A.claro = new THREE.Mesh(lq, SOMA(tx('leque', () => tela(64, 128, (x, w, h) => { for (let i = 0; i < w; i++) { const b = Math.pow(Math.sin((i + .5) / w * PI), .7), g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, `rgba(255,255,255,${b})`); g.addColorStop(.45, `rgba(255,255,255,${b * .5})`); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(i, 0, 1, h); } })), 0xffac54, 0)); g.add(A.claro);
    A.halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: bolaLuz(), color: 0xffb060, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); A.halo.scale.set(4.2, 4.8, 1); A.halo.position.set(0, 1.9, 9.6); g.add(A.halo);
    Livros.ponto(F.x, F.z, () => g.visible && !ocupado(), 3.1); for (const [x, z, r] of [[0, 0, 1.95], [-1.62, -6.45, .3], [1.62, -6.45, .3]]) addOb(F.x + x, F.z + z, r);
    if (!S().vista) { S().vista = 1; log('📚 Aqui mora a <b>peça mais rara do Reino</b>: os dois livros do <b>Reino Quebrado</b>. Chegue perto para ler.', 'gold'); }
  }
  const S = () => { const c = P.casa = P.casa || { mov: {}, bau: {} }; return (c.bib = c.bib || {}); };

  // ---------------- 🤫 a estante que se move
  const ocupado = () => !!(A && A.seg && A.seg.t < 7.4), som = (n, o) => { if (typeof Som !== 'undefined' && Som.toca) Som.toca(n, { bus: 'amb', ...o }); };
  function obPor(x, z, r) { const o = { x, z, r }; for (let i = Math.floor((x - r) / CELL); i <= Math.floor((x + r) / CELL); i++) for (let j = Math.floor((z - r) / CELL); j <= Math.floor((z + r) / CELL); j++) { const k = i + ',' + j; if (!OB.has(k)) OB.set(k, []); OB.get(k).push(o); } return o; }
  const obTirar = o => { for (const l of OB.values()) { const i = l.indexOf(o); if (i >= 0) l.splice(i, 1); } };
  function puxa() { if (!A || A.seg) return; A.seg = { t: 0, n: 0, obs: [], feito: 0 }; montaNove(); som('madeira', { vol: .7 }); som('pedra', { vol: .5, atraso: .35, tom: .6 }); }
  function acendeCor(i, on) { for (const q of [A.luzes, A.chamas]) { const c = q.geometry.attributes.color, b = q === A.luzes ? [1, .72, .36] : [1, .95, .8]; c.setXYZ(i, on ? b[0] : 0, on ? b[1] : 0, on ? b[2] : 0); c.needsUpdate = true; } }
  function fechaSeg() { if (!A || !A.seg) return; for (const o of A.seg.obs) obTirar(o); F.extra = []; Comodos.portas(); A.seg = null; A.alvo = 1; for (let i = 0; i < LAMP.length; i++) acendeCor(i, true); A.lamp = LAMP.length; for (const q of A.portas) q.rotation.y = 0; A.semNome.rotation.x = 0; aceso(0); }
  const aceso = k => { A.luzC.intensity = 3.4 * k; A.claro.material.opacity = .85 * k; A.halo.material.opacity = .7 * k; };
  function cena(dt) {
    const Q = A.seg; Q.t += dt; const t = Q.t, N = LAMP.length; A.semNome.rotation.x = .5 * liso(0, .35, t);
    /* as luminárias se apagam em fila */
    const ap = Math.floor(Math.max(0, t - .7) / .2); while (Q.n < Math.min(N, ap)) { acendeCor(Q.n, false); if (Q.n % 3 === 0) som('sombra', { vol: .16, tom: 1.25 + Q.n * .02 }); Q.n++; } A.alvo = 1 - .93 * Math.min(1, ap / N);
    if (t > .7 && !(Q.feito & 1)) { Q.feito |= 1; som('vento', { vol: .4 }); } if (t > 3.6 && !(Q.feito & 2)) { Q.feito |= 2; som('a_range', { vol: .9, tom: .7 }); som('terra', { vol: .55, atraso: .1 }); }
    /* a estante se abre e a luz do corredor entra na sala */
    const ab = liso(3.6, 6.6, t); for (const q of A.portas) q.rotation.y = -q.userData.s * 1.78 * ab; aceso(ab);
    if (t > 3.6 && t < 6.8) { const dx = P.x - F.x, dz = P.z - F.z; if (Math.abs(dx) < 2 && dz > 4.7) P.z += Math.max(-dt * 2.4, 4.7 - dz); if (typeof TREMOR !== 'undefined') TREMOR = Math.max(TREMOR, .12); }
    if (t > 6.7 && !(Q.feito & 4)) { Q.feito |= 4; som('a_sino', { vol: .5 }); for (const s of [-1, 1]) for (const [x, z] of [[1.62, 6.75], [1.72, 6.1], [1.8, 5.65]]) Q.obs.push(obPor(F.x + s * x, F.z + z, .34)); F.extra = [[2, 0]]; Comodos.portas(); log('📕 Sobrou uma luz só. E ela mostra um caminho que não estava ali.', 'gold'); }
  }

  // ---------------- o cômodo a mais
  let N9 = null; const H9 = 5;
  const capaNome = nome => tela(384, 576, (x, w, h) => { const rd = sorteio(7), g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#4a2a1c'); g.addColorStop(1, '#170c08'); x.fillStyle = g; x.fillRect(0, 0, w, h); for (let i = 0; i < 1500; i++) { x.strokeStyle = `rgba(${rd() < .5 ? '0,0,0' : '190,130,90'},${rd() * .16})`; x.lineWidth = 1 + rd(); const a = rd() * w, b = rd() * h; x.beginPath(); x.moveTo(a, b); x.quadraticCurveTo(a + rd() * 14 - 7, b + rd() * 10, a + rd() * 26 - 13, b + rd() * 18); x.stroke(); }
    x.strokeStyle = '#b98a3c'; x.lineWidth = 7; x.strokeRect(22, 22, w - 44, h - 44); x.lineWidth = 2; x.strokeRect(36, 36, w - 72, h - 72); espinhos(x, w / 2, 250, 1.7, '#b98a3c'); x.fillStyle = '#e8c277'; x.textAlign = 'center'; let f = 58; do x.font = `bold ${--f}px ${TIT}`; while (x.measureText(nome).width > w - 96 && f > 14); x.fillText(nome, w / 2, 372); });
  function montaNove() {
    if (N9) { nomeia(); return; } const g = new THREE.Group(); g.position.set(G9.x, 0, G9.z); g.visible = false; scene.add(g); N9 = { g, passo: 0 }; G9.alt = 9.4; G9.portas = [[0, 0]];
    N9.fila = [() => g.add(peca('sala9', o => Moveis3D.sala(o, H9, { parede: 0x3a2e40, lambri: 0x3a2418, piso: 0x5a3c28, vigaC: 0x3a2416, alt: 10, limpa: true, vigas: [], passadeira: 0x4a1a2a, portas: [[0, 0, 1.62, 1]] }))),
      () => estante(g, 0x46291a, 8.6, 8.4, 61, 0, 4.47, PI, true), () => estante(g, 0x46291a, 8.4, 8.4, 62, -4.47, 0, PI / 2, true), () => estante(g, 0x46291a, 8.4, 8.4, 63, 4.47, 0, -PI / 2, true), () => { for (const s of [-1, 1]) estante(g, 0x46291a, 2.9, 8.4, 65 + s, s * 3.0, -4.47, 0, true); }, () => miolo(g)];
  }
  /* escrivaninha com a luminária, o livro do jogador, papel, pena e a caneca do Vigia */
  function mesa(o) {
    const m = MAD(0x4e2e1c), m2 = LISO(0x7a4a2c); for (const s of [-1, 1]) { o.p(caixa, m, s * .92, .5, 0, .6, .92, 1.06); for (let i = 0; i < 3; i++) { o.p(caixa, m2, s * .92, .24 + i * .28, -.54, .5, .22, .03); o.p(bolinha, OURO, s * .92, .24 + i * .28, -.57, .03, .03, .03); } o.p(caixa, m2, s * .92, .05, 0, .68, .1, 1.14); } o.p(caixa, m, 0, .72, .42, 1.3, .5, .06); o.p(caixa, m2, 0, 1.0, 0, 2.66, .09, 1.26); o.p(caixa, m, 0, .93, 0, 2.5, .07, 1.12); o.p(caixa, PANO(0x2c4436), 0, 1.05, 0, 2.2, .012, .9); o.p(caixa, OURO2, 0, 1.049, 0, 2.28, .01, .98);
    /* apoio inclinado do livro */ o.em(0, 1.05, -.02, 0, 1, () => { for (const s of [-1, 1]) o.p(caixa, m2, s * .34, .16, .16, .05, .34, .05, .5); o.p(caixa, m2, 0, .03, -.3, .92, .05, .06); });
    pilhaLivros(o, -1.02, 1.06, .22, 5, 3); for (let i = 0; i < 6; i++) o.p(caixa, CREME, .86 + (i % 2) * .012, 1.06 + i * .008, .24, .4, .006, .54, 0, .1 + i * .02); o.p(torno([[0, 0], [.07, 0], [.08, .05], [.04, .09], [0, .09]], 8), ESCURO, .62, 1.055, -.3); o.p(placa([[0, 0], [.05, .14, .03, .4], [0, .46], [-.05, .3, 0, 0]], .006, 0, 4), CREME, .64, 1.12, -.3, 1, 1, 1, 0, 0, -.35);
    o.p(torno([[0, 0], [.075, 0], [.08, .16], [.065, .16], [.06, .03], [0, .03]], 12), LISO(0xb8a890), 1.02, 1.055, -.22); o.p(new THREE.TorusGeometry(.05, .014, 5, 10), LISO(0xb8a890), 1.11, 1.14, -.22); o.p(cil, LISO(0x2a1408), 1.02, 1.19, -.22, .062, .01, .062);
    /* a lanterna da ronda, no canto */ o.em(-1.08, 1.05, -.3, .3, 1, () => { o.p(cil, FERRO, 0, .03, 0, .1, .05, .1); o.p(cil, FERRO, 0, .33, 0, .1, .05, .1); o.p(new THREE.ConeGeometry(.11, .1, 8), FERRO, 0, .4, 0); for (let k = 0; k < 4; k++) { const a = k / 4 * T + .78; o.p(cil6, FERRO, Math.cos(a) * .085, .18, Math.sin(a) * .085, .01, .28, .01); } o.p(new THREE.TorusGeometry(.07, .01, 4, 12, PI), FERRO, 0, .45, 0); o.p(bolinha, CHAMA, 0, .15, 0, .035, .06, .035); });
    Moveis3D.cadeira(o, 0, 1.12, PI, LISO(0x4a2c1a), PANO(0x7a1e2a));
  }
  const titulo = t => tela(256, 384, (x, w, h) => { const claro = t === 'THORNOX', g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, claro ? '#8a7440' : '#2a1014'); g.addColorStop(1, claro ? '#3a2c12' : '#0a0406'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.strokeStyle = claro ? '#f4e2a8' : '#a8323a'; x.lineWidth = 6; x.strokeRect(14, 14, w - 28, h - 28); espinhos(x, w / 2, 160, 1.2, x.strokeStyle); x.fillStyle = x.strokeStyle; x.textAlign = 'center'; x.font = `bold 32px ${TIT}`; x.fillText(t, w / 2, 270); });
  function miolo(g) {
    const ms = peca('mesa9', mesa); ms.position.set(0, 0, 1.3); g.add(ms); for (const [x, z, r] of [[-.95, 1.3, .62], [0, 1.4, .68], [.95, 1.3, .62], [0, 2.5, .4]]) addOb(G9.x + x, G9.z + z, r); const tp = Moveis3D.peca('tapete', 0x4a1a2a, 4.4, 3.4); tp.position.set(0, 0, -.7); g.add(tp);
    const l = new THREE.Group(); l.add(peca('livro9', o => corpo(o, 0x3a2016, 0xb98a3c), { luz: .3 })); const cp = N9.capa = new THREE.Mesh(new THREE.PlaneGeometry(.86, 1.3), new THREE.MeshLambertMaterial({ map: capaNome(P.name.toUpperCase()), emissive: 0x8a8a8a })); cp.material.emissiveMap = cp.material.map; cp.position.set(.045, 0, .141); l.add(cp); l.scale.setScalar(.62); l.position.set(0, 1.4, 1.2); l.rotation.set(-1.0, PI, 0, 'YXZ'); g.add(l); N9.livro = l; N9.nome = P.name;
    /* a única luz: uma luminária que desce do escuro */
    g.add(peca('lamp9', o => { o.p(cil6, FERRO, 0, 6.6, .5, .015, 6, .015); o.p(torno([[.03, .3], [.08, .26], [.34, .02], [.36, 0], [.3, .02], [.05, .22]], 16), LATAO, 0, 3.45, .5); o.p(bola, CHAMA, 0, 3.46, .5, .09, .11, .09); })); const lz = new LuzP(0xffc070, 2.3, 15); lz.position.set(0, 3.2, .2); g.add(lz); const br = new THREE.Sprite(new THREE.SpriteMaterial({ map: bolaLuz(), color: 0xffc070, transparent: true, opacity: .8, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); br.scale.set(1.5, 1.5, 1); br.position.set(0, 3.44, .5); g.add(br);
    const fc = new THREE.Mesh(new THREE.CylinderGeometry(.36, 2.1, 3.3, 28, 1, true), SOMA(facho(), 0xffc880, .16)); fc.position.set(0, 1.75, .5); g.add(fc); const pc = deitado(4.6, 4.6, SOMA(bolaLuz(), 0xffb860, .3), 0, .06, .3); g.add(pc);
    /* os dois irmãos, lado a lado, ligados por uma linha só */ const base = peca('nicho9', o => { const m2 = LISO(0x8a5a34); o.p(caixa, MADD(0x2a180f), 0, 2.72, 4.2, 1.7, 1.24, .1); for (const y of [2.06, 3.38]) o.p(caixa, m2, 0, y, 4.14, 1.86, .09, .24); for (const s of [-1, 1]) o.p(caixa, m2, s * .89, 2.72, 4.14, .09, 1.36, .24); }); g.add(base); for (const [t, x] of [['THORNOX', .38], ['KRAVENOX', -.38]]) { const tt = titulo(t), q = new THREE.Group(); q.add(peca('liv9' + t, o => corpo(o, t === 'THORNOX' ? 0x7a6230 : 0x1a0a0c, t === 'THORNOX' ? 0xf0dca0 : 0x9a2a32), { luz: .26 })); const c2 = new THREE.Mesh(new THREE.PlaneGeometry(.86, 1.3), new THREE.MeshLambertMaterial({ map: tt, emissive: 0x7a7a7a, emissiveMap: tt })); c2.position.set(.045, 0, .141); q.add(c2); q.scale.setScalar(.66); q.position.set(x, 2.62, 4.02); q.rotation.y = PI; g.add(q); }
    /* a linha que liga os dois livros, e um broto num vaso: cresce com a evolução de quem mora aqui */
    g.add(peca('linha9', o => { o.p(afila([[-.2, 2.94, 3.86], [-.08, 3.02, 3.84], [.08, 3.02, 3.84], [.2, 2.94, 3.86]], .01, .01, 10, 5), OURO); for (const s of [-1, 1]) o.p(bolinha, OURO, s * .2, 2.94, 3.86, .022, .022, .022); }));
    g.add(peca('vaso9', o => { const m = M(0xe8e0d0, { tx: 'pedra' }), m2 = M(0x2a2430, { tx: 'pedra' }); o.em(-.62, 1.055, .95, 0, 1, () => { for (const [q, a] of [[m, 0], [m2, PI]]) o.p(new THREE.CylinderGeometry(.105, .075, .16, 14, 1, false, a, PI), q, 0, .08, 0); o.p(cil, M(0x3a2618, { tx: 'pedra' }), 0, .155, 0, .092, .012, .092); }); }));
    const bt = N9.broto = new THREE.Group(), vd = new THREE.MeshLambertMaterial({ color: 0x6fce4e, emissive: 0x2a5a18, side: THREE.DoubleSide }); bt.position.set(-.62, 1.21, .95); g.add(bt); const hs = new THREE.Mesh(new THREE.CylinderGeometry(.006, .009, .12, 6), vd); hs.position.y = .06; bt.add(hs); const fl = new THREE.Shape(); fl.moveTo(0, 0); fl.quadraticCurveTo(.035, .035, 0, .095); fl.quadraticCurveTo(-.035, .035, 0, 0); const fg = new THREE.ShapeGeometry(fl, 6); for (const [a, y, k] of [[.4, .1, 1], [PI + .4, .1, .85], [PI / 2 + .3, .07, .6], [-PI / 2 + .2, .065, .55]]) { const f = new THREE.Mesh(fg, vd); f.position.y = y; f.rotation.set(-.75, a, 0, 'YXZ'); f.scale.setScalar(k); bt.add(f); }
    const fum = N9.fumaca = [0, 1, 2].map(i => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: bolaLuz(), color: 0xd8d0c8, transparent: true, opacity: 0, depthWrite: false })); g.add(s); return s; });
  }
  function nomeia() { if (!N9 || !N9.capa || N9.nome === P.name) return; N9.nome = P.name; const t = capaNome(P.name.toUpperCase()); N9.capa.material.map = N9.capa.material.emissiveMap = t; N9.capa.material.needsUpdate = true; }

  // ---------------- laço (chamado por comodos.js)
  function update(dt, aqui) {
    if (N9 && N9.fila && N9.fila.length && (N9.esp = (N9.esp || 0) + 1) % 5 === 0) N9.fila.shift()();   /* monta aos poucos, enquanto as luzes se apagam */
    const em9 = N9 && inTower(P.z) && Math.hypot(P.x - G9.x, P.z - G9.z) < 13; if (N9) N9.g.visible = !!em9;
    if (em9) { const f = N9.fumaca || []; f.forEach((s, i) => { const t = (time * .35 + i / 3) % 1; s.position.set(1.02 + Math.sin(time + i * 2) * .03, 1.24 + t * .42, 1.08); s.scale.setScalar(.1 + t * .16); s.material.opacity = .22 * Math.sin(t * PI); }); if (N9.livro) N9.livro.position.y = 1.4 + Math.sin(time * 1.2) * .008; if (N9.broto) { const k = .8 + .16 * (typeof Degraus !== 'undefined' ? Degraus.fase() : 0); N9.broto.scale.setScalar(k); N9.broto.rotation.z = Math.sin(time * .8) * .04; } }
    if (!A) return; if (aqui !== 1) { if (A.seg && !em9) fechaSeg(); return; }
    if (A.seg) { cena(dt); /* voltou do cômodo a mais e se afastou da passagem: a estante fecha e as luzes voltam */ if (A.seg.volta && Math.hypot(P.x - F.x, P.z - F.z - 7) > 4.2) { A.seg.volta = 0; som('a_range', { vol: .7, tom: .8 }); som('terra', { vol: .4 }); A.seg.fecha = 1; } if (A.seg && A.seg.fecha) { A.seg.fecha -= dt * .7; const k = Math.max(0, liso(0, 1, A.seg.fecha)); for (const q of A.portas) q.rotation.y = -q.userData.s * 1.78 * k; aceso(k); if (A.seg.fecha <= 0) fechaSeg(); } }
    const u = time, dx = P.x - F.x, dz = P.z - F.z, k = A.k += (A.alvo - A.k) * Math.min(1, dt * 3.2);
    /* os livros se viram para quem chega */
    let g = Math.atan2(dx, dz) - A.livros.rotation.y; g = Math.atan2(Math.sin(g), Math.cos(g)); A.livros.rotation.y += g * Math.min(1, dt * 2.6); A.faixa.rotation.y = u * .05; A.livros.position.y = 2.08 + Math.sin(u * .9) * .05; for (const l of A.livros.children) if (l.userData.k !== undefined) { l.position.y = Math.sin(u * 1.2 + l.userData.k * 2.1) * .045; l.rotation.z = Math.sin(u * .7 + l.userData.k * 1.7) * .025; }
    for (const h of A.halos) h.material.opacity = (.36 + Math.sin(u * 1.3) * .07) * (.25 + .75 * k); for (const m of A.fachos) m.material.opacity = m.userData.op * (1 + Math.sin(u * .8) * .12) * k; A.pe.material.opacity = .4 * k; A.poca.material.opacity = .34 * k; A.raio.material.opacity = .1 * k; A.vit.material.color.setScalar(.12 + .88 * k); A.clara.material.color.setScalar(.06 + .94 * k); A.poeira.material.opacity = .75 * k;
    /* com a câmera em cima do altar, os livros e as folhas saem da frente */
    { const dc = Math.hypot(camera.position.x - F.x, camera.position.z - F.z); A.livros.visible = dc > 2.4; for (const m of A.folhas) m.visible = dc > 2.9; }
    const ps = A.poeira.geometry.attributes.position; A.po.forEach((q, i) => { const a = q[0] + u * q[3], y = (q[2] + u * q[4] * .35) % 5.3; ps.setXYZ(i, Math.cos(a) * q[1], .5 + y, Math.sin(a) * q[1]); }); ps.needsUpdate = true;
    A.folhas.forEach((m, i) => { const a = u * .16 + i * 1.257, r = 1.15 + .22 * Math.sin(u * .3 + i), y = 3.7 + Math.sin(u * .23 + i * 1.9) * .75; m.position.set(Math.cos(a) * r, y, Math.sin(a) * r); m.rotation.set(Math.sin(u * .5 + i) * .7 - .5, -a, Math.cos(u * .4 + i * 2) * .5); });
    /* o livro sem nome só brilha de leve; mais forte para quem ouviu o Vigia */
    const pe = Math.hypot(dx + .27, dz - 6.4); A.brilho.material.opacity = A.seg ? 0 : (S().dica ? .3 : .1) * (.6 + .4 * Math.sin(u * 2.1)) * liso(6, 2, pe);
  }
  /* escurece a luz do mundo durante o segredo (game3d.js chama depois de acertar o dia e a noite) */
  function luz(hemi, sun) { if (!inTower(P.z) || P.z > 470) return; const em9 = N9 && N9.g.visible; if (em9) { hemi.intensity *= .42; sun.intensity *= .06; } else if (A && A.g.visible && A.k < .995) { const k = .1 + .9 * A.k; hemi.intensity *= k; sun.intensity *= k; } if (A && A.R.luz) A.R.luz.intensity = 1.8 * (.04 + .96 * A.k); }
  /* passagem entre a biblioteca e o cômodo a mais: devolve para onde ir, ou nada */
  function passa(aqui) {
    if (A && A.seg && A.seg.t > 6.8 && aqui === 1 && P.z - F.z > 8.5 && Math.abs(P.x - F.x) < 1.2) { while (N9.fila.length) N9.fila.shift()(); nomeia(); A.seg.volta = 0; N9.g.visible = true; if (!S().nono) { S().nono = 1; setTimeout(() => banner('O CÔMODO A MAIS'), 500); } return [G9.x, G9.z - 3.7, 0]; }
    if (N9 && N9.g.visible && G9.z - P.z > 6.1 && Math.abs(P.x - G9.x) < 1.2) { if (A && A.seg) A.seg.volta = 1; return [F.x, F.z + 6.2, PI]; } return null;
  }
  const aqui9 = () => !!(N9 && inTower(P.z) && Math.hypot(P.x - G9.x, P.z - G9.z) < 13);
  function nearest() {
    if (!inTower(P.z)) return null; if (aqui9()) { const d = Math.hypot(P.x - G9.x, P.z - G9.z - 1.2); if (Math.hypot(P.x - G9.x - 1.2, P.z - G9.z - 1.0) < 1.15) return { label: '☕ A caneca ainda está quente', fn: () => { log('☕ Alguém saiu daqui agora há pouco. A lanterna da ronda também ainda está acesa.', 'sys'); S().caneca = 1; } }; if (Math.hypot(P.x - G9.x + 1.15, P.z - G9.z - .7) < 1.05) return { label: '🌱 Um broto num vaso', fn: () => { log('🌱 Alguém plantou isto aqui. Metade do vaso é branca, metade é preta. Ainda não dá para saber o que vai ser.', 'sys'); } }; return d < 2.5 ? { label: '📖 Abrir o livro com o seu nome', fn: () => LivroVida.abrir() } : null; }
    if (A && A.g.visible && !A.seg && Math.hypot(P.x - F.x + .27, P.z - F.z - 6.6) < 1.5) return { label: '📕 Puxar o livro sem nome', fn: puxa }; return null;
  }
  // ---------------- a pergunta ao Vigia Morvan (dialog(), em game3d.js, passa as opções por aqui)
  function vigia(titulo, opts) {
    if (!/Vigia Morvan$/.test(titulo) || !opts || !opts.length || opts.vig || !(P.casa && P.casa.salas && P.casa.salas.biblio)) return opts;
    const L = [...opts]; L.vig = 1; L.splice(L.length - 1, 0, { label: '🏠 Quantos cômodos tem a minha casa?', fn: () => { responde(titulo); return true; } }); return L;
  }
  function responde(titulo) {
    const n = Comodos.SALAS.filter(q => P.casa.salas[q.id]).length + 1, por = ['', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove'], t = S().nono
      ? `<i>“Conta comigo: a sala, os cômodos que o Tibério levantou… e aquele.”</i><br><br>Ele baixa a voz.<br><br><i>“Agora somos dois que sabem. ${S().caneca ? 'E desculpe pela caneca.' : 'Se achar uma caneca por lá, é minha.'}”</i>`
      : `<i>“O Tibério construiu, e diz que são ${por[n]}. A Clara varre, e diz que são ${por[n]}. Eu faço a ronda de noite, com a lanterna.”</i><br><br>Ele olha para os lados antes de continuar.<br><br><i>“Eu conto mais um. Na biblioteca, livro sem nome no lombo não está na estante à toa.”</i>`;
    if (!S().nono) S().dica = 1; const L = [{ label: 'Até mais, Vigia' }]; L.vig = 1; dialog(titulo, t, L); try { save(); } catch (e) { }
  }
  /* os grimórios: meia dúzia de livros que brilham por dentro, na estante da direita */
  function grimorios() { const g = new THREE.Group(), L = []; for (const [x, y, c, h] of [[-1.7, 1.58, 0x9a5af0, .46], [-.45, 2.84, 0x4a8af0, .44], [.9, 1.58, 0x58c878, .47], [1.95, 3.46, 0xe05a4a, .42], [.3, 4.08, 0xd8a040, .42], [-2.1, 3.46, 0x4ac8c0, .44]]) { const m = new THREE.Mesh(LOMBO, new THREE.MeshLambertMaterial({ color: escuro(c, .5), emissive: c, emissiveIntensity: .7 })), s = new THREE.Sprite(new THREE.SpriteMaterial({ map: bolaLuz(), color: c, transparent: true, opacity: .4, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); m.scale.set(.12, h, .4); m.position.set(x, y + h / 2, .04); s.scale.set(.6, .9, 1); s.position.set(x, y + h / 2, .34); g.add(m, s); L.push([m, s]); } g.userData.pulsa = t => L.forEach(([m, s], i) => { const k = .55 + .45 * Math.sin(t * .9 + i * 1.7); m.material.emissiveIntensity = .25 + .65 * k; s.material.opacity = .1 + .32 * k; }); return g; }
  return { grimorios, monta, update, luz, passa, nearest, vigia, estante, espinhos, tela, COR, puxa, get estado() { return { A, N9 }; } };
})();
