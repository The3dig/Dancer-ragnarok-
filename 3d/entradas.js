// =====================================================================
//  🌠 Entradas especiais (31/12). O Rone: "coisas extraordinárias ali, mas que vão ser caras e compradas somente com diamante" e
//  "isso não vai fazer a pessoa ganhar nada de bônus, só vai ser beleza". Um espetáculo de uns 4 segundos quando a pessoa chega à
//  cidade ou se teleporta. Quem está em volta também vê e ouve.
//   - Só beleza: não protege, não prende, não empurra, não dá nada. O herói já pode andar enquanto a cena corre.
//   - Não toca na luta (golpe levado há pouco, PvP), nas masmorras, na casa, nem ao levantar de uma queda.
//   - Cada cena é uma lista de [segundo, ação(W)]. W é o lugar: o mundo ou o palco da loja (vitrine.js), com as mesmas peças
//     (Golpes.luz, Golpes.broto, partículas e as criaturas do céu, ceu_vivo.js). Entrada nova: uma linha em CENAS e uma em LISTA.
//   - Na presença: et = [qual, quando (hora do servidor)], por 8 s.
//   - Quem tem e o preço ficam na Loja do Reino (loja.js, aba Raros): P.loja.raros['entrada:<id>'] e P.loja.eq.entrada.
//  Criado para o jogo, não está no livro.
// =====================================================================
'use strict';
const Entradas = (() => {
  const V = (x, y, z) => new THREE.Vector3(x, y, z), T2 = Math.PI * 2, { sin, cos, max, min, hypot } = Math, sv = (a, b, x) => { const t = max(0, min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, ale = (a, b) => a + Math.random() * (b - a);
  const LEVE = typeof MODO_LEVE !== 'undefined' && MODO_LEVE, N = (cheio, cel) => LEVE ? Math.ceil(cel * .6) : TOUCH ? cel : cheio;

  // ---------------- o lugar da cena. dono: { x, y, z, face, ator(), alto(v) }; pai: o palco da loja (null = o mundo).
  //  W.v: para onde olha a câmera de quem vê. O que voa cruza a vista dele, então cada um vê a cena inteira do seu lado
  const cenas = [];
  function lugar(d, pai) {
    const muda = f => { if (pai && f && f.m) { pai.add(f.m); const z = f.fim; f.fim = q => { if (z) z(q); pai.remove(q.m); }; W.meus.push(f); } return f; }, soltas = [];
    const W = { x: d.x, y: d.y, z: d.z, f: d.face, v: pai ? Math.PI : camS.yaw + Math.PI, d, pai, t: 0, meus: [], soltas, chao: (x, z) => pai || d.dentro ? d.y : groundY(x, z),
      luz: (n, o) => muda(Golpes.luz(n, { x: W.x, y: W.y, z: W.z, ...o })),
      broto: (tipo, x, z, o) => muda(Golpes.broto(tipo, x, z, { y: W.chao(x, z), ...o })), solto: (tipo, o) => muda(Golpes.solto(tipo, o)),
      po: (p, cor, o) => d.solta ? d.solta(p, cor, o) : VFX.particle(p, cor, o),
      som: (n, o = {}) => { if (pai) { if (!W.mudo) Som.toca(n, { ...o, vol: (o.vol || 1) * .55 }); } else Som.toca(n, { x: W.x, z: W.z, alcance: 60, perto: 16, ...o }); },
      treme: k => { if (!pai && hypot(P.x - W.x, P.z - W.z) < 16) TREMOR = max(TREMOR, k * (d.eu ? 1 : .5)); },
      /* desenho solto (espírito, folha): anda(k, dt, s) move; morre em life */
      peca: (map, cor, h, life, anda, o = {}) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, color: cor, transparent: true, blending: o.solido ? THREE.NormalBlending : THREE.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false })); s.scale.set(h * (o.w || 1), h, 1); s.renderOrder = 6; (pai || scene).add(s); s.visible = false; soltas.push({ s, t: -(o.atraso || 0), life, anda, op: o.op || .9 }); return s; },
      /* o herói: branco de luz (0 a 1) e quanto está no ar, em metros */
      heroi: (branco, alto) => { const a = d.ator && d.ator(); if (a) a.branco = branco; if (d.alto) d.alto(alto || 0); },
      aqui: () => d.onde ? d.onde() : [W.x, W.y, W.z] }; return W;
  }
  /* pétala: dobrada, com a base escura e a beira clara (a pena de luz some em cima da grama de dia) */
  let TP = null; const petala = () => { if (TP) return TP; const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.beginPath(); g.moveTo(32, 62); g.bezierCurveTo(2, 40, 6, 6, 32, 10); g.bezierCurveTo(58, 6, 62, 40, 32, 62); const q = g.createLinearGradient(0, 62, 10, 4); q.addColorStop(0, '#8a8a8a'); q.addColorStop(.5, '#e2e2e2'); q.addColorStop(1, '#ffffff'); g.fillStyle = q; g.fill(); g.strokeStyle = 'rgba(90,0,20,.28)'; g.lineWidth = 2; g.beginPath(); g.moveTo(32, 60); g.quadraticCurveTo(28, 34, 33, 14); g.stroke(); TP = new THREE.CanvasTexture(c); TP.encoding = THREE.sRGBEncoding; return TP; };
  /* anel de n pontos em volta */
  const roda = (n, r, fn, f0 = 0) => { for (let i = 0; i < n; i++) { const a = f0 + i / n * T2; fn(sin(a) * r, cos(a) * r, a, i); } };
  /* chama em volta: as da frente (do lado da câmera) nascem baixas, para não esconder a pessoa */
  const baixa = (W, a) => 1 - .52 * max(0, -cos(a - W.v));
  /* quem segue o herói enquanto a cena corre (asas, luz do corpo) */
  const segue = (W, dy = 0, dz = 0) => (k, dt, f) => { const [x, y, z] = W.aqui(); f.m.position.set(x + sin(W.f + Math.PI) * dz, y + dy, z + cos(W.f + Math.PI) * dz); };

  // ---------------- as cenas: { dur, passos: [[segundo, ação]], sempre(W, t, dt) }
  const CENAS = {
    /* desce do céu dentro de um facho, com asas de luz, e pousa em silêncio */
    alvorada: { dur: 4.4, passos: [
      [0, W => { W.som('pilar', { vol: .8 }); W.som('bencao', { vol: .7, atraso: .2 }); W.luz('circulo', { y: W.y + .12, h: 7.6, cor: 0xffd070, life: 3.4, p: [1, 1, 1] }); W.luz('coluna', { w: 5, h: 17, cor: 0xffd880, life: 2.9, frente: -.8 }); W.luz('coluna', { w: 2, h: 15, cor: 0xfff4d0, life: 2.4, frente: -.4, atraso: .1 }); }],
      [.25, W => W.luz('asas', { h: 5.4, w: 5.8, cor: 0xffe2a0, life: 3.1, p: [1, 1, 1], frente: -1.1, upd: (k, dt, f) => { const [x, y, z] = W.aqui(); f.m.position.set(x, y + 1.75 + (W.alt || 0), z); } })],
      [1.55, W => { W.som('sino_santo', { vol: .8 }); W.treme(.18); for (let i = 0; i < 3; i++) W.luz('onda', { y: W.y + .14 + i * .02, h: 7 + i * 4.5, cor: i % 2 ? 0xffffff : 0xffd070, life: .95, atraso: i * .12 }); W.luz('estalo', { y: W.y + .9, h: 4.6, cor: 0xfff0c0, life: .5 }); roda(N(10, 6), 3.4, (x, z, a, i) => W.luz('coluna', { x: W.x + x, z: W.z + z, w: 1.1, h: 4.6, cor: 0xffd880, life: 1.1, atraso: .05 * i, forca: .7 })); }],
    ], sempre(W, t, dt) {
      W.alt = 3.2 * (1 - sv(0, 1.55, t)); W.heroi(.75 * (1 - sv(1.1, 2.4, t)), W.alt); if (t < 3.4 && Math.random() < dt * N(26, 13)) { const a = Math.random() * T2, r = ale(.6, 3.2); W.po(V(W.x + sin(a) * r, W.y + ale(2.5, 6), W.z + cos(a) * r), Math.random() < .5 ? 0xffe6b0 : 0xffffff, { map: VFX.T.feather, size: ale(.3, .55), v: V(ale(-.3, .3), -ale(.7, 1.5), ale(-.3, .3)), drag: .1, life: ale(1.4, 2.2), spin: true, op: .8 }); }
    } },
    /* o céu quebra: relâmpagos em volta e o último cai em cima */
    trovao: { dur: 3.6, passos: [
      ...[0, .16, .30, .43].map((s, i) => [s, W => { const a = W.f + .8 + i * 1.75, x = W.x + sin(a) * 3.1, z = W.z + cos(a) * 3.1, y = W.chao(x, z); W.luz('raio', { de: V(x + ale(-2, 2), y + 15, z + ale(-2, 2)), para: V(x, y + .1, z), h: 3.4, cor: i % 2 ? 0x9a6aff : 0x7ac0ff, life: .5, p: [.12, 1.2, 0], frente: .4 }); W.luz('estalo', { x, y: y + .3, z, h: 2.6, cor: 0x9ac8ff, life: .4 }); W.luz('onda', { x, y: y + .12, z, h: 3.2, cor: 0x8a8aff, life: .6 }); W.som('raio', { vol: .6, folga: .05, tom: 1.1 + i * .06 }); }]),
      [.66, W => { W.som('k_raio', { vol: 1 }); W.som('a_trovao', { vol: 1 }); W.treme(.7); for (let i = 0; i < 3; i++) W.luz('raio', { de: V(W.x + ale(-3, 3), W.y + 18, W.z + ale(-3, 3)), para: V(W.x, W.y + .2, W.z), h: 6.4 - i, cor: i ? 0xa070ff : 0xcfe6ff, life: .62 + i * .1, p: [.16, 1.1, 0], frente: .8, atraso: i * .07 }); W.luz('explosao', { y: W.y + 1, h: 6, w: 7.5, cor: 0x9ab8ff, life: .6 }); W.luz('fenda', { y: W.y + .11, h: 9.5, cor: 0x7a7aff, life: 2.8, p: [9, .10, 1] }); for (let i = 0; i < 3; i++) W.luz('onda', { y: W.y + .13 + i * .02, h: 8 + i * 5, cor: i % 2 ? 0xffffff : 0x8a7aff, life: .8, atraso: i * .08 }); }],
      [.95, W => W.luz('domo', { y: W.y + 1.1, h: 4, cor: 0x8ab0ff, life: 1.7, forca: .75, upd: segue(W, 1.1) })],
    ], sempre(W, t, dt) {
      W.heroi(t < .66 ? 0 : .95 * (1 - sv(.7, 1.9, t)), 0); if (t > .7 && t < 2.6 && Math.random() < dt * 9) { const a = Math.random() * T2, [x, y, z] = W.aqui(), r = ale(.8, 2.2); W.luz('raio', { de: V(x + sin(a) * .3, y + ale(.6, 1.8), z + cos(a) * .3), para: V(x + sin(a) * r, W.y + .1, z + cos(a) * r), h: 1.1, cor: 0xa8c8ff, life: .22, p: [.14, 1.3, 0] }); W.som('raio', { vol: .16, tom: 1.5, folga: .2 }); }
    } },
    /* um redemoinho de pétalas vermelhas que se abre como uma flor */
    vendaval: { dur: 4, passos: [
      [0, W => { W.som('vento', { vol: 1 }); W.luz('helice', { w: 6, h: 7.5, cor: 0xff2a4a, life: 2.5, p: [4, 0, 9], vira: -1 }); W.luz('helice', { w: 3.4, h: 6, cor: 0xffa0b4, life: 2.3, p: [3, 0, 12], atraso: .1 }); W.luz('circulo', { y: W.y + .12, h: 6, cor: 0xff4060, life: 3, p: [1.3, 1, 1] }); const C = [0xd01030, 0xff3a58, 0xff8aa0, 0xa00820]; for (let i = 0, n = N(96, 54); i < n; i++) { const f0 = i * 2.4, h0 = (i % 16) / 16 * 5, w = 4.6 + (i % 5) * .5, e = ale(2.6, 5), ds = ale(-1, 1), t0 = i / n * .7, L = 3.6 - t0; W.peca(petala(), C[i % 4], ale(.38, .66), L, (k, dt, s) => { const t = k * L, a = f0 + w * min(t, 1.9 - t0) + max(0, t - 1.9 + t0) * 1.1, ab = max(0, t - 1.9 + t0), h = min(5.4, h0 + t * .5), r = .9 + h * .3 + e * (1 - Math.exp(-ab * 1.9)); s.position.set(W.x + sin(a) * r, max(W.y + .12, W.y + .2 + h + ab * 1.2 - ab * ab * 2.1), W.z + cos(a) * r); s.material.rotation += dt * (3 + ds * 4); s.scale.x = s.scale.y * (.35 + .65 * Math.abs(cos(t * 5 + i))); }, { solido: 1, op: 1, atraso: t0 }); } }],
      [1.9, W => { W.som('e_folha', { vol: 1 }); W.som('luz', { vol: .6 }); W.luz('estalo', { y: W.y + 1.1, h: 5, cor: 0xff6a80, life: .5 }); for (let i = 0; i < 3; i++) W.luz('onda', { y: W.y + .14 + i * .02, h: 7 + i * 4, cor: i % 2 ? 0xffc0cc : 0xff2a4a, life: .9, atraso: i * .1 }); }],
    ], sempre(W, t, dt) {
      W.heroi(.5 * sv(0, .3, t) * (1 - sv(1.6, 2.5, t)), .9 * sv(.1, 1, t) * (1 - sv(1.7, 2.3, t)));
    } },
    /* os espíritos do Vale sobem em volta e abrem caminho */
    almas: { dur: 4.6, passos: [
      [0, W => { W.som('e_espirito', { vol: 1 }); W.som('a_sussurro', { vol: 1 }); W.luz('circulo', { y: W.y + .12, h: 7.4, cor: 0x50e0c0, life: 3.8, p: [1, 1, 1] }); W.luz('fenda', { y: W.y + .10, h: 6, cor: 0x40d8b0, life: 3.4, p: [7, .16, 1] }); roda(N(9, 6), 3, (x, z, a, i) => W.luz('fogo', { x: W.x + x, y: W.chao(W.x + x, W.z + z) - .1, z: W.z + z, w: 1.3, h: 2.1 * baixa(W, a), cor: 0x40f0c8, life: 3.3, p: [0, 1, 1], atraso: i * .07 }), W.v + .35); }],
      [.35, W => { const n = N(8, 6); for (let i = 0; i < n; i++) { const f0 = i / n * T2, R = ale(1.9, 2.7); W.peca(VFX.T.ghost, i % 2 ? 0x8affe0 : 0xb8f4ff, 1.35, 2.9, (k, dt, s) => { const a = f0 + k * 5.4, r = R * (1 - .45 * k) + .25; s.position.set(W.x + sin(a) * r, W.y + .5 + k * k * 6.4 + sin(k * 14 + i) * .15, W.z + cos(a) * r); s.material.rotation = .25 * sin(k * 9 + i); }, { w: .66, atraso: i * .09, op: .85 }); } }],
      [2.5, W => { W.som('sombra', { vol: .8 }); W.som('b_espirito_chama', { vol: .7 }); W.luz('coluna', { w: 3.6, h: 11, cor: 0x60ffd8, life: 1.3, frente: -.5 }); for (let i = 0; i < 2; i++) W.luz('onda', { y: W.y + .14, h: 8 + i * 5, cor: 0x60e8d0, life: 1, atraso: i * .12 }); }],
    ], sempre(W, t, dt) { W.heroi(.55 * sv(0, .4, t) * (1 - sv(2.4, 3.4, t)), 0); if (t < 3.6 && Math.random() < dt * N(16, 9)) { const a = Math.random() * T2, r = ale(.4, 3.2); W.po(V(W.x + sin(a) * r, W.y + .1, W.z + cos(a) * r), Math.random() < .5 ? 0x50ffd0 : 0xc8fff0, { map: VFX.T.spark, size: ale(.16, .3), v: V(0, ale(1, 2.6), 0), drag: .2, life: ale(.9, 1.5) }); } } },
    /* uma coroa de cristais rompe o chão, fecha em volta e se estilhaça */
    cristal: { dur: 4.2, passos: [
      [0, W => { W.som('gelo', { vol: .9 }); W.som('l_cristal', { vol: .9 }); W.treme(.25); W.luz('circulo', { y: W.y + .12, h: 6.6, cor: 0x7ac8ff, life: 3, p: [1.2, 1, 1] }); const cor = [0x6ab8ff, 0x9a8aff, 0x7ae8ff]; roda(N(16, 11), 2.5, (x, z, a, i) => W.broto('cristal', W.x + x, W.z + z, { h: (1.7 + (i % 3) * .55) * baixa(W, a), cor: cor[i % 3], v: i, inc: -.34, gira: a, atraso: .04 * i, life: 2.1 })); }],
      [.7, W => { W.luz('domo', { y: W.y + 1.3, h: 6, cor: 0x8ad0ff, life: 1.7, p: [1, 1, 1] }); W.luz('coluna', { w: 2.4, h: 9, cor: 0x9ad8ff, life: 1.8, frente: -.5 }); }],
      [2.05, W => { W.som('gelo_quebra', { vol: 1 }); W.som('explode_magico', { vol: .7, tom: 1.2 }); W.treme(.5); W.luz('explosao', { y: W.y + 1.2, h: 7, w: 8, cor: 0x9ad8ff, life: .65 }); for (let i = 0; i < 3; i++) W.luz('onda', { y: W.y + .14 + i * .02, h: 8 + i * 5, cor: i % 2 ? 0xffffff : 0x7ab8ff, life: .9, atraso: i * .08 }); for (let i = 0, n = N(18, 11); i < n; i++) { const a = i / n * T2 + ale(-.2, .2), v = V(sin(a) * ale(4, 8), ale(4, 8.5), cos(a) * ale(4, 8)), g = ale(3, 7); W.solto('cristal', { x: W.x + sin(a) * 1.6, y: W.y + ale(.6, 2), z: W.z + cos(a) * 1.6, h: ale(.5, 1.15), cor: i % 2 ? 0x7ac8ff : 0xa89aff, life: 1.5, upd: (k, dt, f) => { v.y -= 13 * dt; f.m.position.addScaledVector(v, dt); if (f.m.position.y < W.y + .1) { f.m.position.y = W.y + .1; v.y *= -.35; v.x *= .6; v.z *= .6; } f.m.rotation.x += g * dt; f.m.rotation.z += g * dt * .7; f.m.scale.setScalar(max(.001, f.m.scale.x * (k > .7 ? 1 - dt * 5 : 1))); } }); } for (let i = 0; i < N(20, 10); i++) W.po(V(W.x, W.y + 1.2, W.z), 0xcfeaff, { map: VFX.T.spark, size: ale(.2, .4), speed: 6, g: 4, life: ale(.7, 1.3) }); }],
    ], sempre(W, t) { W.heroi(t < 2.05 ? .5 * sv(.3, 1.2, t) : .9 * (1 - sv(2.1, 3.1, t)), 0); } },
    /* cai do céu dentro de uma pedra em brasa e abre uma cratera de fogo */
    meteoro: { dur: 4.6, olhar: [.16, 1.6, .6], passos: [
      [0, W => { W.som('vento', { vol: .9, tom: .7 }); W.som('fogo', { vol: .9 }); const D = 1.05, de = V(W.x + sin(W.v + .55) * 21, W.y + 17, W.z + cos(W.v + .55) * 21), c = V(W.x, W.y + .4, W.z), dir = c.clone().sub(de).normalize(); W.luz('circulo', { y: W.y + .12, h: 5, cor: 0xff6a20, life: D + .1, p: [2.2, 1, 1] });
        const cauda = W.luz('cometa', { de, para: de.clone().add(V(.01, .01, 0)), h: 5.2, cor: 0xff7a20, life: D, frente: -.6 }); W.solto('rocha', { x: de.x, y: de.y, z: de.z, h: 2.7, cor: 0x7a4030, life: D, upd: (k, dt, f) => { const q = k * k * .55 + k * .45; f.m.position.lerpVectors(de, c, q); f.m.rotation.x += dt * 6; f.m.rotation.y += dt * 4; cauda.pontos(V(0, 0, 0).copy(f.m.position).addScaledVector(dir, -min(13, 1 + k * 15)), V(0, 0, 0).copy(f.m.position).addScaledVector(dir, 1.8)); for (let i = 0; i < 2; i++) W.po(V(0, 0, 0).copy(f.m.position).addScaledVector(dir, -ale(0, 2)), i ? 0xffa030 : 0x5a3a30, { map: i ? VFX.T.spark : VFX.T.smoke, size: i ? .5 : 1.5, speed: 1.6, grow: i ? 0 : 1.4, op: i ? 1 : .5, life: ale(.5, .9), spin: true }); } }); }],
      [1.05, W => { W.som('fogo_explode', { vol: 1 }); W.som('mvp_fogo_golpe', { vol: .9 }); W.som('k_baque', { vol: .9 }); W.treme(1); W.luz('explosao', { y: W.y + 1.4, h: 10, w: 12, cor: 0xff7a20, life: .8 }); W.luz('estalo', { y: W.y + 1, h: 8, cor: 0xffd080, life: .45 }); W.luz('fenda', { y: W.y + .11, h: 11, cor: 0xff5a18, life: 3.4, p: [11, .16, 1] }); for (let i = 0; i < 3; i++) W.luz('onda', { y: W.y + .14 + i * .02, h: 9 + i * 6, cor: i % 2 ? 0xffe0a0 : 0xff6a20, life: .9, atraso: i * .08 });
        roda(N(11, 7), 3.3, (x, z, a, i) => W.luz('fogo', { x: W.x + x, y: W.chao(W.x + x, W.z + z) - .2, z: W.z + z, w: ale(1.8, 2.6), h: ale(2.4, 3.8) * baixa(W, a), cor: 0xff7a1c, life: ale(1.9, 2.8), p: [0, 1, 1], atraso: .05 + i * .025 }));
        for (let i = 0, n = N(12, 7); i < n; i++) { const a = i / n * T2, e = ale(4, 8), v = V(sin(a) * e, ale(5, 9.5), cos(a) * e), y0 = W.y; W.solto('rocha', { x: W.x, y: W.y + .6, z: W.z, h: ale(.3, .75), cor: 0x6a4438, life: 1.6, upd: (k, dt, f) => { v.y -= 16 * dt; f.m.position.addScaledVector(v, dt); if (f.m.position.y < y0) f.m.position.y = y0; else { f.m.rotation.x += dt * 9; f.m.rotation.z += dt * 6; } if (k > .8) f.m.scale.multiplyScalar(max(.01, 1 - dt * 7)); } }); }
        for (let i = 0; i < N(7, 4); i++) W.po(V(W.x + ale(-1.5, 1.5), W.y + .6, W.z + ale(-1.5, 1.5)), 0x4a3a34, { map: VFX.T.smoke, size: ale(1.6, 2.8), grow: 1.8, speed: 1.8, op: .5, life: ale(1.2, 2), spin: true }); }],
    ], sempre(W, t, dt) { W.heroi(t < 1.05 ? 0 : .95 * (1 - sv(1.2, 2.5, t)), 0); if (t > 1.1 && t < 3.6 && Math.random() < dt * N(20, 10)) { const a = Math.random() * T2, r = ale(.5, 3.6); W.po(V(W.x + sin(a) * r, W.y + .2, W.z + cos(a) * r), Math.random() < .5 ? 0xff8a30 : 0xffd070, { map: VFX.T.spark, size: ale(.16, .32), v: V(0, ale(1.4, 3.4), 0), drag: .2, life: ale(.8, 1.4) }); } } },
    /* um rasgo no ar, correntes que o seguram aberto, e a pessoa sai de dentro */
    vazio: { dur: 4.6, passos: [
      [0, W => { W.som('portal', { vol: 1 }); W.som('vazio', { vol: .9 }); const bx = W.x + sin(W.v) * .9, bz = W.z + cos(W.v) * .9; W.luz('portal', { x: bx, y: W.y + 2.1, z: bz, h: 5.4, w: 4.4, cor: 0xa040ff, life: 3.1, p: [0, 1, 1], frente: -1.3 }); W.luz('circulo', { y: W.y + .12, h: 6.4, cor: 0x9a40ff, life: 3.4, p: [1.2, 1, 1] }); W.luz('fenda', { y: W.y + .10, h: 8, cor: 0x8a30ff, life: 3.6, p: [8, .12, 1] }); }],
      [.45, W => { W.som('corrente', { vol: .9 }); roda(4, 3.4, (x, z, a, i) => { const y = W.chao(W.x + x, W.z + z); W.luz('corrente', { de: V(W.x + x, y, W.z + z), para: V(W.x + x * .16, W.y + 1.6 + (i % 2) * 1.5, W.z + z * .16), h: .62, cor: 0xb070ff, life: 2.3, atraso: i * .09 }); W.luz('estalo', { x: W.x + x, y: y + .2, z: W.z + z, h: 1.6, cor: 0xa060ff, life: .4, atraso: i * .09 }); }, W.f + .78); }],
      [2.6, W => { W.som('s_portal', { vol: .9 }); W.luz('vazio', { y: W.y + 2, h: 7.5, cor: 0xb060ff, life: 1.3, frente: -.9 }); W.treme(.3); }],
      [3.35, W => { W.som('explode_magico', { vol: .8, tom: .8 }); W.treme(.4); W.luz('explosao', { y: W.y + 1.8, h: 6, w: 7, cor: 0xa050ff, life: .6 }); for (let i = 0; i < 2; i++) W.luz('onda', { y: W.y + .14, h: 9 + i * 5, cor: i ? 0xe0c0ff : 0x9a40ff, life: .8, atraso: i * .09 }); }],
    ], sempre(W, t, dt) { W.heroi(.85 * (1 - sv(.5, 1.9, t)), .5 * (1 - sv(.4, 1.4, t))); if (t < 3.3 && Math.random() < dt * N(30, 15)) { const a = Math.random() * T2, r = ale(2.4, 4), h = ale(.1, 3.6), T = .7; W.po(V(W.x + sin(a) * r, W.y + h, W.z + cos(a) * r), Math.random() < .5 ? 0xb060ff : 0xffffff, { map: VFX.T.spark, size: ale(.18, .32), v: V(-sin(a) * r / T, (1.9 - h) / T, -cos(a) * r / T), drag: .05, life: T }); } } },
    /* a ave de fogo mergulha, some na chama e as asas ficam nas costas de quem chegou */
    fenix: { dur: 5.2, olhar: [.16, 2.6, .5], antes: 'aguia', passos: [
      [0, W => { W.som('fogo', { vol: .8 }); W.som('ceu_aguia', { vol: 1, perto: 40, alcance: 120 }); const E = W.pai ? .5 : 1, f = W.v + .5, de = V(W.x + sin(f) * 30 * E, W.y + 11 * E, W.z + cos(f) * 30 * E), c = V(W.x, W.y + 1.2, W.z), m = V(W.x + sin(f - 1.5) * 11 * E, W.y + 9 * E, W.z + cos(f - 1.5) * 11 * E); W.bicho('aguia', { k: W.pai ? .42 : .75, dur: 1.5, fogo: 1, trilho: (t, o) => { const k = min(1, t / 1.45), q = 1 - k; o.set(q * q * de.x + 2 * q * k * m.x + k * k * c.x, q * q * de.y + 2 * q * k * m.y + k * k * c.y, q * q * de.z + 2 * q * k * m.z + k * k * c.z); for (let i = 0; i < N(3, 2); i++) W.po(V(o.x + ale(-1.4, 1.4), o.y + ale(-.4, .4), o.z + ale(-1.4, 1.4)), Math.random() < .5 ? 0xff6a18 : 0xffc040, { map: VFX.T.glow, size: ale(.5, 1.1), v: V(0, ale(-.6, .8), 0), life: ale(.5, .9) }); } }); }],
      [1.45, W => { W.som('fogo_explode', { vol: 1 }); W.som('asas', { vol: 1, tom: .8 }); W.treme(.6); W.luz('explosao', { y: W.y + 1.4, h: 7.5, w: 9, cor: 0xff7a20, life: .7 }); W.luz('sol', { y: W.y + 1.9, h: 7.5, cor: 0xffa030, life: 2.4, frente: -1.6, forca: .8 }); W.luz('asas', { h: 7, w: 8, cor: 0xff7a18, life: 3.4, p: [2, 1, 1], frente: -1, upd: segue(W, 2) }); for (let i = 0; i < 3; i++) W.luz('onda', { y: W.y + .14 + i * .02, h: 8 + i * 5, cor: i % 2 ? 0xffe0a0 : 0xff6a20, life: .9, atraso: i * .1 }); roda(N(12, 7), 3, (x, z, a, i) => W.luz('fogo', { x: W.x + x, y: W.chao(W.x + x, W.z + z) - .15, z: W.z + z, w: 1.6, h: ale(2, 3) * baixa(W, a), cor: 0xff8a20, life: 2.3, p: [0, 1, 1], atraso: i * .04 })); }],
    ], sempre(W, t, dt) { W.heroi(t < 1.45 ? 0 : .95 * (1 - sv(1.6, 2.9, t)), t < 1.45 ? 0 : 1.1 * (1 - sv(1.5, 3, t))); if (t > 1.45 && t < 4.4 && Math.random() < dt * N(26, 13)) { const [x, y, z] = W.aqui(), a = Math.random() * T2, r = ale(.4, 2.4); W.po(V(x + sin(a) * r, y + ale(.4, 3), z + cos(a) * r), Math.random() < .5 ? 0xff7a20 : 0xffd860, { map: Math.random() < .3 ? VFX.T.feather : VFX.T.spark, size: ale(.2, .4), v: V(ale(-.4, .4), ale(.4, 1.8), ale(-.4, .4)), drag: .3, life: ale(.8, 1.5), spin: true }); } } },
    /* um dragão de verdade passa rente, ruge e deixa um círculo de fogo com a pessoa no meio */
    dragao: { dur: 7, olhar: [.12, 3.4, .9], antes: 'dragao', passos: [
      [0, W => { W.som('ceu_asa', { vol: 1, perto: 40, alcance: 140 }); const lado = W.v + Math.PI / 2 + .3, s = sin(lado), c = cos(lado), nx = sin(W.v), nz = cos(W.v), E = W.pai ? .55 : 1; W.bicho('dragao', { k: W.pai ? .30 : .52, dur: 6.4, urra: 1.15, trilho: (t, o) => { const u = (t - 2.05) * 21 * E, v = u / (30 * E); const l = (W.pai ? 4.6 : 6) + v * v * 6 * E; o.set(W.x + s * u + nx * l, W.y + (W.pai ? 3.2 : 5.6) + (v * v * 6.5 + max(0, v) * 4) * E, W.z + c * u + nz * l); } }); W.luz('circulo', { y: W.y + .12, h: 8, cor: 0xff5a20, life: 5, p: [.8, 1, 1] }); }],
      [1.75, W => { W.som('ceu_fogo', { vol: 1, perto: 30, alcance: 120 }); W.som('fogo_explode', { vol: .8 }); W.treme(.8); W.luz('fenda', { y: W.y + .11, h: 9.5, cor: 0xff5a18, life: 4, p: [10, .06, 1] }); const n = N(20, 12), f0 = W.v - Math.PI / 2; roda(n, 3.7, (x, z, a, i) => { const at = min(i, n - i) * .05; W.luz('fogo', { x: W.x + x, y: W.chao(W.x + x, W.z + z) - .2, z: W.z + z, w: ale(2, 2.8), h: ale(3, 4.6) * baixa(W, a), cor: 0xff6a18, life: ale(3, 3.8), p: [0, 1, 1], atraso: at }); }, f0); for (let i = 0; i < 3; i++) W.luz('onda', { y: W.y + .14 + i * .02, h: 9 + i * 6, cor: i % 2 ? 0xffd890 : 0xff5a18, life: 1, atraso: i * .12 }); }],
      [2.5, W => { W.luz('explosao', { y: W.y + 1.4, h: 6.5, w: 8, cor: 0xff7a20, life: .7 }); W.som('k_baque', { vol: .8 }); W.treme(.5); for (let i = 0; i < N(26, 14); i++) W.po(V(W.x, W.y + 1, W.z), i % 2 ? 0xff8a30 : 0xffd070, { map: VFX.T.spark, size: ale(.25, .5), speed: ale(4, 8), g: 3, life: ale(.8, 1.6) }); }],
    ], sempre(W, t, dt) { W.heroi(t < 2.4 ? .35 * sv(1.6, 2.4, t) : .9 * (1 - sv(2.6, 3.9, t)), 0); if (t > 1.8 && t < 5.2 && Math.random() < dt * N(24, 12)) { const a = Math.random() * T2, r = ale(1, 4.4); W.po(V(W.x + sin(a) * r, W.y + ale(.2, 1.4), W.z + cos(a) * r), Math.random() < .5 ? 0xff7a20 : 0xffc860, { map: VFX.T.spark, size: ale(.18, .36), v: V(ale(-.5, .5), ale(1.6, 3.8), ale(-.5, .5)), drag: .2, life: ale(.9, 1.7) }); } } },
    /* o sol nasce em cima da pessoa, a lua negra o cobre e o anel de fogo desce em raios */
    eclipse: { dur: 7, olhar: [.10, 5, 1.1], passos: [
      [0, W => { W.som('t_sol', { vol: 1 }); W.som('trombeta', { vol: .5 }); const y = W.y + 5.9, h = W.pai ? 5.4 : 7; W.ys = y; W.luz('sol', { y, h, cor: 0xffb040, life: 6.4, frente: -2 }); W.luz('circulo', { y: W.y + .12, h: 10, cor: 0xffb850, life: 6.2, p: [.7, 1, 1] }); W.luz('circulo', { y: W.y + .16, h: 5, cor: 0xff7040, life: 5.8, p: [1, 1, 1], atraso: .3 }); }],
      [1.5, W => { W.som('vazio', { vol: 1 }); W.som('sombra', { vol: .8 }); W.luz('vazio', { y: W.ys, h: W.pai ? 6 : 7.8, cor: 0xff6a28, life: 4.6, frente: -.8 }); }],
      [2.5, W => { W.som('t_juizo', { vol: 1 }); W.treme(.6); W.luz('coluna', { w: 4.6, h: W.ys - W.y + 1, cor: 0xffc060, life: 2.6, frente: -.5 }); W.luz('estalo', { y: W.y + 1, h: 6, cor: 0xffe0a0, life: .5 }); for (let i = 0; i < 4; i++) W.luz('onda', { y: W.y + .14 + i * .02, h: 8 + i * 5, cor: i % 2 ? 0xffe8c0 : 0xff8030, life: 1, atraso: i * .12 }); }],
      ...Array.from({ length: 8 }, (_, i) => [2.7 + i * .2, W => { const a = W.f + i * 2.36, r = 3.4 + (i % 3) * .7, x = W.x + sin(a) * r, z = W.z + cos(a) * r, y = W.chao(x, z); W.luz('cometa', { de: V(x + ale(-1, 1), y + 13, z + ale(-1, 1)), para: V(x + .01, y + 13, z), h: 1.7, cor: i % 2 ? 0xffd070 : 0xff8038, life: .42, upd: (k, dt, f) => f.pontos(V(x, y + 13 * (1 - k * k) + 4 * (1 - k * .8), z), V(x, max(y + .1, y + 13 * (1 - k * k)), z)) }); W.luz('estalo', { x, y: y + .3, z, h: 3, cor: 0xffd070, life: .45, atraso: .4 }); W.luz('coluna', { x, y, z, w: 1.4, h: 5.6, cor: i % 2 ? 0xffc860 : 0xff8038, life: 1.2, atraso: .4 }); W.luz('onda', { x, y: y + .13, z, h: 3.6, cor: 0xffa040, life: .7, atraso: .4 }); W.som('t_lanca', { vol: .5, atraso: .35, folga: .05, tom: 1 + i * .04 }); }]),
    ], sempre(W, t, dt) { W.heroi(.7 * sv(1.8, 2.6, t) * (1 - sv(3.6, 5, t)), 1.3 * sv(.6, 2.4, t) * (1 - sv(3.6, 5, t))); if (t < 5.6 && Math.random() < dt * N(22, 11)) { const a = Math.random() * T2, r = ale(1, 5); W.po(V(W.x + sin(a) * r, W.y + .1, W.z + cos(a) * r), Math.random() < .5 ? 0xffc860 : 0xff7a38, { map: VFX.T.spark, size: ale(.18, .34), v: V(0, ale(1.6, 3.6), 0), drag: .1, life: ale(1, 1.8) }); } } },
  };
  const LISTA = {
    alvorada: { n: 'Descida da Alvorada', r: 2, cor: 0xffd070, d: 'Você desce do céu num facho de luz, com asas nas costas.' },
    trovao: { n: 'Filho do Trovão', r: 2, cor: 0x8a9aff, d: 'Quatro raios em volta, e o maior cai em cima de você.' },
    vendaval: { n: 'Vendaval Rubro', r: 2, cor: 0xff3a58, d: 'Um redemoinho de pétalas vermelhas que se abre.' },
    almas: { n: 'Cortejo das Almas', r: 2, cor: 0x50e0c0, d: 'Espíritos do Vale sobem à sua volta e abrem caminho.' },
    cristal: { n: 'Coroa de Cristal', r: 3, cor: 0x7ac0ff, d: 'Cristais rompem o chão, fecham em volta e se estilhaçam.' },
    meteoro: { n: 'Queda do Meteoro', r: 3, longe: 3.1, cor: 0xff6a20, d: 'Você chega dentro de uma pedra em brasa.' },
    vazio: { n: 'Rasgo do Vazio', r: 3, cor: 0xa040ff, d: 'O ar se rasga, correntes seguram a fenda, e você sai de dentro.' },
    fenix: { n: 'Mergulho da Ave de Fogo', r: 3, longe: 3.1, cor: 0xff8020, d: 'Uma ave em chamas mergulha, e as asas ficam em você.' },
    dragao: { n: 'Passagem do Dragão', r: 5, longe: 3.5, cor: 0xff4a18, d: 'Um dragão passa rente, ruge e deixa você num círculo de fogo.' },
    eclipse: { n: 'Coroa do Eclipse', r: 5, longe: 4, cor: 0xffa038, d: 'O sol nasce sobre você, a lua negra o cobre e o céu cai em raios.' },
  };

  // ---------------- correr uma cena
  function comeca(id, d, pai) {
    const C = CENAS[id]; if (!C || typeof Golpes === 'undefined' || typeof VFX === 'undefined') return null; const W = lugar(d, pai); W.id = id; W.C = C; W.i = 0;
    W.bicho = (nome, o) => { if (typeof CeuVivo !== 'undefined' && CeuVivo && CeuVivo.visita) CeuVivo.visita(nome, { ...o, pai, mudo: W.mudo, vivo: () => !W.fim }); };
    if (C.antes && typeof CeuVivo !== 'undefined' && CeuVivo) { try { Som.traz && Som.traz('ceu'); } catch (e) { } W.espera = 2.5; CeuVivo.traz(C.antes).then(() => { W.espera = 0; }, () => { W.espera = 0; }); }   /* a escultura desce uma vez; sem ela em 2,5 s, a cena segue sozinha */
    cenas.push(W); return W;
  }
  function larga(W, ja) { if (!W || W.fim) return; W.fim = true; try { W.heroi(0, 0); } catch (e) { } for (const q of W.soltas) { (q.s.parent || scene).remove(q.s); q.s.material.dispose(); } W.soltas.length = 0; if (ja) for (const f of W.meus) f.t = f.max; const i = cenas.indexOf(W); if (i >= 0) cenas.splice(i, 1); }
  function anda(dt) {
    for (const W of cenas.slice()) {
      if (W.espera > 0) { W.espera -= dt; continue; } if (!W.t && W.d.eu && W.C.olhar && typeof CeuVivo !== 'undefined' && CeuVivo) CeuVivo.olha(...W.C.olhar); W.t += dt;   /* a câmera de quem comprou levanta de leve; larga se a pessoa mexer nela */ try { while (W.i < W.C.passos.length && W.t >= W.C.passos[W.i][0]) W.C.passos[W.i++][1](W); if (W.C.sempre) W.C.sempre(W, W.t, dt); } catch (e) { console.warn('entrada', W.id, e); W.t = 99; }
      for (let i = W.soltas.length - 1; i >= 0; i--) { const q = W.soltas[i]; q.t += dt; const k = q.t / q.life; if (k >= 1) { (q.s.parent || scene).remove(q.s); q.s.material.dispose(); W.soltas.splice(i, 1); continue; } if (k < 0) continue; q.s.visible = true; q.s.material.opacity = q.op * min(1, k * 6) * min(1, (1 - k) * 3); q.anda(k, dt, q.s); }
      if (W.t > W.C.dur) larga(W);
    }
  }

  // ---------------- quando toca: a minha
  const minhaE = () => { const l = P.loja, k = l && l.eq && l.eq.entrada; return k && LISTA[k] && l.raros && l.raros['entrada:' + k] ? k : null; };
  const noLimiar = () => { const f = typeof floorAt === 'function' && inTower(P.z) ? floorAt(P.x, P.z) : null; return !!(f && f.lim); }, aoAr = () => !inTower(P.z) || noLimiar();
  const naCidade = () => noLimiar() || !inTower(P.z) && naCidadeXZ(P.x, P.z);
  let ux = null, uz = 0, cid = false, ult = -99, caiu = -99, envio = null, espera = 0;
  const agora = () => Date.now() - ((typeof Net !== 'undefined' && Net.dif) || 0);
  const euDono = () => ({ eu: true, x: P.x, y: inTower(P.z) ? P.y : groundY(P.x, P.z), z: P.z, face: P.face, dentro: inTower(P.z), ator: () => L && L.sprite, alto: v => { if (!(typeof Formas !== 'undefined' && Formas.emCena && Formas.emCena())) P.flutua = v; }, onde: () => [P.x, P.y, P.z] });
  let minha = null; function chego(id = minhaE()) { if (!id) return false; larga(minha); ult = time; minha = comeca(id, euDono()); envio = { id, at: agora(), ate: Date.now() + 8000 }; return !!minha; }
  /* o botão da loja: a mesma cena, onde a pessoa está, com um descanso entre uma e outra */
  const faz = () => { if (P.dead || !aoAr()) return log('🌠 A entrada só aparece ao ar livre e no Limiar.', 'sys'); if (time - ult < 12) return log('🌠 Espere uns segundos para repetir a entrada.', 'sys'); if (typeof PvP !== 'undefined' && PvP.state() === 'p') return log('🌠 No meio da luta, não.', 'sys'); chego(); };
  function vigia(dt) {
    if (P.dead) { caiu = time; ux = null; return; } const salto = ux === null ? 0 : hypot(P.x - ux, P.z - uz), novo = ux === null; ux = P.x; uz = P.z; const c = naCidade(), entrou = c && !cid; cid = c; if (time - caiu < 4) return;
    /* salto = teleporte. A pé, só na porta da cidade, e no máximo uma vez a cada 3 minutos: quem entra e sai para vender não cansa ninguém */
    if (minhaE()) { if (salto > 14 && aoAr() && time - ult > 12) espera = .12; else if (novo && c && time - ult > 60) espera = 1.6; else if (entrou && salto < 14 && time - ult > 180) espera = .05; }
    if (espera > 0 && (espera -= dt) <= 0) { espera = 0; if (aoAr() && !(typeof levouEm !== 'undefined' && time - levouEm < 4) && !(typeof PvP !== 'undefined' && PvP.state() === 'p') && !(typeof Formas !== 'undefined' && Formas.emCena && Formas.emCena())) chego(); }
  }
  // ---------------- a dos outros
  const vistas = new Map(); function vizinhos() {
    if (typeof Net === 'undefined' || !Net.peers) return; for (const r of Net.peers()) { const s = r.s, e = s && s.et; if (!Array.isArray(e) || !CENAS[e[0]] || !r.fx) continue; const f = r.fx; if (f._et === e[1]) continue; if (Math.abs(agora() - e[1]) > 9000) { f._et = e[1]; continue; } if (!r.g || !r.g.visible || hypot(s.x - P.x, s.z - P.z) > (TOUCH ? 45 : 70)) continue; f._et = e[1];
      if (s.st === 'd' || time - (f._etT || -99) < 8 || cenas.filter(w => !w.pai && !w.d.eu).length >= (LEVE ? 1 : TOUCH ? 2 : 4)) continue; f._etT = time; const y = r.g.position.y, g = r.g; if (f._etW) larga(f._etW); f._etW = comeca(e[0], { x: s.x, y: inTower(s.z) ? s.y || 0 : groundY(s.x, s.z), z: s.z, face: s.f || 0, dentro: inTower(s.z), ator: () => r.a, alto: v => { f.flut = v; }, onde: () => [g.position.x, g.position.y, g.position.z] }); }
  }
  const pres = () => envio && Date.now() < envio.ate ? { et: [envio.id, envio.at] } : {};
  function update(dt) { if (typeof running === 'undefined' || !running) return; vigia(dt); if ((vizT -= dt) <= 0) { vizT = .15; vizinhos(); } anda(min(.06, dt)); } let vizT = 0;

  // ---------------- o palco da loja: a cena em volta do seu herói, de novo a cada poucos segundos
  let pl = null; function palco(v, id, dt) {
    if (!id || !CENAS[id]) { if (pl) { larga(pl.W, true); pl = null; } return; }
    if (!pl || pl.id !== id || pl.v !== v) { if (pl) larga(pl.W, true); pl = { v, id, W: null, pausa: .35, n: 0 }; }
    if (pl.W && !pl.W.fim) return; if (pl.W) { pl.W = null; pl.pausa = 1.3; } if ((pl.pausa -= dt) > 0) return;
    const A = v.at; pl.W = comeca(id, { x: 0, y: 0, z: 0, face: 0, solta: v.b.solta, ator: () => A, alto: h => { v.alto = h; }, onde: () => [0, 0, 0] }, v.cena); if (pl.W) pl.W.mudo = pl.n++ > 0;   /* o som só na primeira vez: a cena repete enquanto a pessoa olha */
  }
  const largaPalco = () => { if (pl) { larga(pl.W, true); pl = null; } };
  return { LISTA, CENAS, chego, faz, comeca, larga, update, pres, palco, largaPalco, minha: minhaE, get cenas() { return cenas; } };
})();
