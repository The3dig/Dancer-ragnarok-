// =====================================================================
//  🏛️ Templo do Eco Selado (ideia do Rone; criado para o jogo, não está no livro).
//  Uma ruína sob Solmira com 6 salas em fila. O foco não é matar monstro:
//  é pensar, ter reflexo e prestar atenção. A Estudiosa Ilka manda você descer.
//   1. O Piso que Lembra   — as placas seguras brilham por um instante; pise errado e saem espinhos.
//   2. Corredor das Lâminas — lâminas gigantes balançam; passe no tempo certo ou use a esquiva.
//   3. As Quatro Alavancas — uma charada diz a ordem dos símbolos ☀️ 🌙 ⭐ 🌑.
//   4. A Luz dos Espelhos  — gire os espelhos para levar o raio até o cristal.
//   5. A Ponte que Desaba  — runas mostram as pedras firmes; as pedras caem pouco depois de pisar.
//   6. O Guardião do Eco   — imune até os 4 pilares estarem acesos ao mesmo tempo.
//  Sem relógio de desabar: conta o TEMPO e as QUEDAS. Baú de ouro, prata ou bronze. 🏆 Ranking.
//  Em grupo (até 6): nas alavancas são duas pessoas ao mesmo tempo; o Guardião é o mesmo para todos.
// =====================================================================
'use strict';
const Templo = (() => {
  const HW = 6, HL = 15, ENTRA = 12.5, PORTA = -13.4, LIMITE = 3;
  const SAIDA = { x: VIL.x + 8, z: VIL.z - 8 };                              // em Solmira, na frente da Ilka (canto nordeste da praça)
  const NOMES = ['O Piso que Lembra', 'O Corredor das Lâminas', 'As Quatro Alavancas', 'A Luz dos Espelhos', 'A Ponte que Desaba', 'O Guardião do Eco'];
  let run = null, salas = [], semCeu = false;
  // sorteio com semente (no grupo todos têm o mesmo templo)
  const sorteador = seed => { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; };
  const hashStr = t => { let h = 2166136261; for (const c of t) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; return h; };
  const loc = (S, x, z) => [x - S.x, z - S.z];
  const salaDe = (x, z) => { if (!inTower(z)) return null; const f = floorAt(x, z); return f && f.templo ? f.sala : null; };
  const dentro = () => salaDe(P.x, P.z) !== null;
  const membrosNaSala = s => (typeof Grupo !== 'undefined' && run && run.grupo ? [...Grupo.membros(), ...(typeof Bots !== 'undefined' ? Bots.pos() : [])].filter(r => r.s && r.s.st !== 'd' && salaDe(r.x, r.z) === s) : []);
  /* 🤖 31/12: onde cada bot do grupo fica em cada sala (bots.js). Armadilha é da pessoa: eles esperam na entrada e atravessam quando a porta abre. Nas
     Quatro Alavancas vão para o par de quem já está numa placa certa (não contam a resposta); no Guardião acendem os pilares e lutam quando o escudo cai */
  function postos(L) {
    if (!run || !L.length) return null; const i = run.sala, s = salas[i], S = s && s.S; if (!S) return null; const em = (x, z) => ({ x: S.x + x, z: S.z + z }), fila = n => (n - (L.length - 1) / 2) * 1.5;
    if (s.aberta) return L.map((r, n) => em(fila(n) * .8, PORTA + 1.9 + (n % 2) * .9)); if (i === 5) {
      if (time < s.vulnAte) return L.map(() => null); const falta = s.pil.filter(p => time > p.aceso - 1.5), livres = L.filter(r => !r.caiu); const vai = new Map();
      for (const p of falta) { if (Math.hypot(P.x - S.x - p.x, P.z - S.z - p.z) < 2.2) continue; let q = null, d0 = 1e9; for (const r of livres) if (!vai.has(r)) { const d = Math.hypot(r.x - S.x - p.x, r.z - S.z - p.z); if (d < d0) { d0 = d; q = r; } } if (q) vai.set(q, p); }
      return L.map((r, n) => vai.has(r) ? em(vai.get(r).x, vai.get(r).z) : em(fila(n), 1.5)); }
    if (i === 2) { const par = [s.ordem[s.prox], s.ordem[s.prox + 1]].map(k => s.pads[k]).filter(Boolean), gente = [{ x: P.x, z: P.z }, ...Grupo.membros()], tem = p => gente.some(r => Math.hypot(r.x - S.x - p.x, r.z - S.z - p.z) < 1.1), vazia = par.length === 2 && par.some(tem) ? par.find(p => !tem(p)) : null; return L.map((r, n) => n === 0 && vazia ? em(vazia.x, vazia.z) : em(fila(n), 9.5)); }
    return L.map((r, n) => em(fila(n), ENTRA + (n % 2) * .8)); }

  // ---------------- materiais e peças comuns
  const pedra = PM('piso_templo.jpg', [2.5, 6], new THREE.Color(0.92, 0.9, 0.88)),   /* chão nosso desde 31/12 (scripts/icones/menu/pedras.py): lajotas com runas e veios de cristal */ pedraP = PM('parede_templo.jpg', [1, 1], new THREE.Color(0.8, 0.78, 0.76));   /* parede nossa desde 31/12 (scripts/icones/menu/pedras.py) */
  const ouroM = new THREE.MeshLambertMaterial({ color: 0xd8a840 }), escuro = new THREE.MeshBasicMaterial({ color: 0x050304 });
  /* tábua de pedra, esculpida aqui em 31/12 (scripts/icones/menu/molduras.py): fundo de todas as placas e charadas do Templo; o texto vai no miolo liso */
  const TABUA = new Image(); let tabuaOk = false; const tabuaEsperando = [];
  TABUA.onload = () => { tabuaOk = true; for (const f of tabuaEsperando.splice(0)) f(); }; TABUA.src = (window.GAME_BASE || '') + 'arte/tabua_templo.webp';
  function texto(linhas, w = 512, h = 256, cor = '#2e2216') {
    w *= 2; h *= 2; const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), t = new THREE.CanvasTexture(c);
    const desenha = () => {
      if (tabuaOk) g.drawImage(TABUA, 0, 0, w, h); else { g.fillStyle = '#c8c0b0'; g.fillRect(0, 0, w, h); }
      g.fillStyle = cor; g.textAlign = 'center'; g.textBaseline = 'middle';
      const n = linhas.length, y0 = h * 0.24, y1 = h * 0.8;
      linhas.forEach((l, i) => { let fs = Math.round((i === 0 ? 0.3 : 0.2) * h / Math.max(1, n * 0.75)); do { g.font = `${i === 0 ? 'bold ' : ''}${fs}px Georgia`; fs -= 2; } while (g.measureText(l).width > w * 0.8 && fs > 10);
        g.fillText(l, w / 2, y0 + (y1 - y0) * (i + 0.5) / n); });
      t.needsUpdate = true; };
    desenha(); if (!tabuaOk) tabuaEsperando.push(desenha);
    t.encoding = THREE.sRGBEncoding; t.anisotropy = 8; return new THREE.MeshBasicMaterial({ map: t, side: THREE.DoubleSide, toneMapped: false });
  }
  function construirSala(S) {
    const g = new THREE.Group(); g.position.set(S.x, 0, S.z); g.visible = false; scene.add(g);
    const box = (w, h, d, m, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); g.add(o); return o; };
    const chao = new THREE.Mesh(new THREE.PlaneGeometry(HW * 2, HL * 2).rotateX(-Math.PI / 2), pedra); chao.receiveShadow = true; g.add(chao);
    // paredes só com o lado de dentro: de fora (onde a câmera fica, atrás de você) dá para ver através delas
    const frisoM = PM('friso_templo.jpg', [1, 1], new THREE.Color(0.85, 0.83, 0.8), { emissive: new THREE.Color(0.12, 0.12, 0.12), emissiveMap: photo('friso_templo.jpg') });
    const parede = (w, x, z, ry) => { const gp = new THREE.PlaneGeometry(w, 6), uv = gp.attributes.uv; for (let k = 0; k < uv.count; k++) uv.setXY(k, uv.getX(k) * w / 4, uv.getY(k) * 1.5); const p = new THREE.Mesh(gp, pedraP);   /* blocos de 4 m: não esticam em parede comprida */ p.position.set(x, 3, z); p.rotation.y = ry; g.add(p);
      /* friso do eco no alto da parede (pedras.py, 31/12): faixa de 0,9 m, um pouco à frente da pedra */
      const gf = new THREE.PlaneGeometry(w, 0.9), uf = gf.attributes.uv; for (let k = 0; k < uf.count; k++) uf.setX(k, uf.getX(k) * w / 3.6);
      const f = new THREE.Mesh(gf, frisoM); f.position.set(x + Math.sin(ry) * 0.03, 5.45, z + Math.cos(ry) * 0.03); f.rotation.y = ry; g.add(f); };
    parede(HL * 2, -HW, 0, Math.PI / 2); parede(HL * 2, HW, 0, -Math.PI / 2); parede(HW * 2, 0, HL, Math.PI); parede(HW * 2, 0, -HL, 0);
    const teto = new THREE.Mesh(new THREE.PlaneGeometry(HW * 2 + 1, HL * 2 + 1).rotateX(Math.PI / 2), PM('teto_templo.jpg', [1.3, 3.1], new THREE.Color(0.75, 0.73, 0.7), { emissive: new THREE.Color(0.22, 0.21, 0.2), emissiveMap: photo('teto_templo.jpg', [1.3, 3.1]) })); teto.position.y = 6;   /* teto em caixotões nosso desde 31/12 (scripts/icones/menu/pedras.py); brilho próprio para não sumir no escuro */ g.add(teto);
    // porta ao norte (sobe quando a sala é vencida) com o portal de luz atrás
    const portaM = PM('porta_templo.jpg', [1, 1], new THREE.Color(0.9, 0.88, 0.86), { emissive: new THREE.Color(0.1, 0.1, 0.1), emissiveMap: photo('porta_templo.jpg') });   /* porta do olho, nossa desde 31/12 (scripts/icones/menu/pedras.py) */
    const porta = box(3.6, 4, 0.4, [pedraP, pedraP, pedraP, pedraP, portaM, portaM], 0, 2, PORTA - 0.1);
    const portal = TemploEco3D.portal(); portal.position.set(0, 2.1, PORTA - 0.6); g.add(portal);
    // nome da sala na parede da entrada
    const placa = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 1.1), texto([NOMES[S.sala]], 512, 128)); placa.position.set(0, 5.55, PORTA + 0.62); placa.scale.set(0.80, 0.72, 1); g.add(placa);   // acima da porta, de frente para quem entra
    return { S, g, box, chao, porta, portal, aberta: false, obs: [] };
  }
  function abrir(sala, msg) {
    if (sala.aberta) return; sala.aberta = true;
    Audio8.sfx('level'); if (msg) log(msg, 'gold'); banner('🚪 A PORTA SE ABRIU');
  }
  // ---------------- espinhos e dano das armadilhas
  const espGeo = new THREE.ConeGeometry(0.22, 1.4, 6), espMat = new THREE.MeshLambertMaterial({ color: 0x8a8a90 });
  function espinhos(S, lx, lz) {
    for (let k = 0; k < 7; k++) { const e = new THREE.Mesh(espGeo, espMat); e.position.set(S.x + lx + rand(-0.8, 0.8), 0.7, S.z + lz + rand(-0.8, 0.8)); scene.add(e); fx.push({ m: e, life: 0.8, max: 0.8, kind: 'note', v: new THREE.Vector3(0, -0.6, 0) }); }
    Audio8.sfx('crit');
  }
  function cair(motivo, frac = 0.18) {
    if (!run || P.dead) return;
    run.quedas++; const d = Math.max(1, Math.round(stats.maxHp() * frac)); P.hp -= d; floater(P.x, P.y + 2, P.z, d, 'hurt'); hurtFlash(frac);
    if (P.hp <= 0) { P.hp = 0; P.dead = true; P.deadT = 3; onDeath(); return; }
    log(`💢 ${motivo} <small>(quedas: ${run.quedas})</small>`, 'bad');
    voltarAoComeco();
  }
  function voltarAoComeco() { const S = TEMPLO[run.sala]; P.x = S.x; P.z = S.z + ENTRA; P.y = 0; P.face = Math.PI; P.dashT = 0; P.protT = time + 1; camS.x = P.x; camS.z = P.z; reiniciarSala(run.sala); }

  // ================= SALA 1: O Piso que Lembra =================
  const P1 = { cols: [-4.4, -2.2, 0, 2.2, 4.4], rows: [8.8, 6.6, 4.4, 2.2, 0, -2.2] };
  function montar1(sala) {
    sala.placas = [];
    const lj = new THREE.InstancedMesh(TemploEco3D.forma('laje'), Pintura3D.LITM, 30), M4 = new THREE.Matrix4(); lj.receiveShadow = true; lj.frustumCulled = false; sala.g.add(lj); sala.rn = TemploEco3D.runas(30); sala.g.add(sala.rn.m);
    for (let r = 0; r < 6; r++) for (let c = 0; c < 5; c++) { const i = r * 5 + c; lj.setMatrixAt(i, M4.makeRotationY((i * 7 % 4) * Math.PI / 2).setPosition(P1.cols[c], 0.015, P1.rows[r])); sala.rn.lugar(i, P1.cols[c], 0.04, P1.rows[r], 1.96, 1.96); sala.placas.push({ r, c, i }); }   /* rente ao chão: em cima da placa o personagem afundava e tremia (pedido da Lady Ingrid) */
    const dica = new THREE.Mesh(new THREE.PlaneGeometry(4.8, 1.2), texto(['Volte aqui para ver de novo'], 512, 128)); dica.position.set(HW - 0.05, 2.6, 7); dica.rotation.y = -Math.PI / 2; sala.g.add(dica);
  }
  function preparar1(sala, rnd) {
    let c = Math.floor(rnd() * 5); sala.seguro = new Set();
    for (let r = 0; r < 6; r++) { sala.seguro.add(r + ',' + c); if (r < 5) { const nc = Math.max(0, Math.min(4, c + Math.floor(rnd() * 3) - 1)); if (nc !== c) sala.seguro.add((r) + ',' + nc); c = nc; } }
    sala.mostrarAte = 0; sala.viuT = -99;
  }
  function tick1(sala, lx, lz) {
    if (lz > 10.3 && time - sala.viuT > 6) { sala.viuT = time; sala.mostrarAte = time + 4.5; log('✨ As placas seguras brilham... decore o caminho!', 'sys'); Audio8.sfx('buff'); }
    const mostra = time < sala.mostrarAte;
    for (const p of sala.placas) sala.rn.cor(p.i, mostra && sala.seguro.has(p.r + ',' + p.c) ? 0x40c0ff : 0);
    if (lz < 9.9 && lz > -3.3) {
      const c = Math.round((lx + 4.4) / 2.2), r = Math.round((8.8 - lz) / 2.2);
      if (r >= 0 && r < 6 && c >= 0 && c < 5 && Math.abs(lx - P1.cols[c]) < 0.85 && Math.abs(lz - P1.rows[r]) < 0.85 && !sala.seguro.has(r + ',' + c)) { espinhos(sala.S, P1.cols[c], P1.rows[r]); cair('Placa errada! Espinhos saíram do chão.'); }
    }
    if (lz < -4) abrir(sala, '🚪 Você atravessou o <b>Piso que Lembra</b>!');
  }

  // ================= SALA 2: O Corredor das Lâminas =================
  function montar2(sala) {
    sala.laminas = [7, 2.5, -2, -6.5].map((z, k) => {
      const piv = new THREE.Group(); piv.position.set(0, 5.8, z); sala.g.add(piv);
      piv.add(TemploEco3D.peca('lamina'));   /* 2,7 m de corte: varre o corredor de parede a parede */
      return { z, piv, w: 1.5 + k * 0.25, ph: k * 1.7 };
    });
    const dica = new THREE.Mesh(new THREE.PlaneGeometry(4.8, 1.2), texto(['A esquiva atravessa a lâmina'], 512, 128)); dica.position.set(HW - 0.05, 2.6, 7); dica.rotation.y = -Math.PI / 2; sala.g.add(dica);
  }
  function tick2(sala, lx, lz) {
    for (const L of sala.laminas) {
      const a = Math.sin(time * L.w * (L.vel || 1) + L.ph) * 1.2; L.piv.rotation.z = a; const bx = Math.sin(a) * 5.1;   // chega até a parede dos dois lados (antes sobrava um canto seguro)
      if (Math.abs(lz - L.z) < 0.7 && Math.abs(lx - bx) < 1.35 && !(P.dashT > 0) && !(P.protT && time < P.protT)) { cair('A lâmina te acertou!', 0.2); return; }
    }
    if (lz < -9.5) abrir(sala, '🚪 Você passou pelo <b>Corredor das Lâminas</b>!');
  }

  // ================= SALA 3: As Quatro Alavancas =================
  const SIMB = ['☀️', '🌙', '⭐', '🌑'], PADS3 = [[-4, 4], [4, 4], [-4, -4], [4, -4]];
  const CHARADAS = [
    ['Primeiro o que nasce, depois o que segue,', 'então o que cai, e por fim o que fica.', [0, 1, 2, 3]],
    ['A noite chega primeiro; a estrela cai sobre ela;', 'o sol a expulsa; e a sombra fica no fim.', [1, 2, 0, 3]],
    ['Na sombra tudo começa; o sol rasga a sombra;', 'a lua o substitui; a estrela fecha o ciclo.', [3, 0, 1, 2]],
    ['A estrela guia a noite; a noite chama a sombra;', 'a sombra foge do sol, que vem por último.', [2, 1, 3, 0]],
  ];
  // símbolos de verdade em 3D (eram emojis desenhados: pedido do Rone de trocar o pixel art por objetos)
  function simbolo3D(k) {
    const g = new THREE.Group(); g.add(TemploEco3D.peca(['sol', 'lua', 'estrela', 'sombra'][k])); return g;
  }
  function montar3(sala) {
    sala.rn = TemploEco3D.runas(4); sala.g.add(sala.rn.m);
    sala.pads = PADS3.map(([x, z], k) => {
      const base = TemploEco3D.peca('altar', k); base.position.set(x, 0, z); sala.g.add(base); sala.rn.lugar(k, x, 0.17, z, 1.8, 1.8);
      const al = new THREE.Group(); al.add(TemploEco3D.peca('alavanca')); al.position.set(x + (x > 0 ? 1.35 : -1.35), 0.02, z); al.rotation.z = 0.5; sala.g.add(al);
      const sp = simbolo3D(k); sp.position.set(x, 2.2, z); sala.g.add(sp); (sala.simbs || (sala.simbs = [])).push(sp);
      return { x, z, k, base, al, t: 0 };
    });
  }
  // a ordem é sorteada a cada entrada (24 possibilidades) e a parede dá só DUAS pistas: o resto se descobre
  // tentando. Errar faz as alavancas voltarem e chama criaturas, mas a ORDEM NÃO MUDA (antes mudava a cada erro e
  // ninguém conseguia aprender com o erro); só muda quando se entra no Templo de novo.
  const NOMES_S = ['o Sol', 'a Lua', 'a Estrela', 'a Sombra'], POS = ['primeiro', 'segundo', 'terceiro', 'último'];
  function pistas(ordem, rnd) {
    const pos = k => ordem.indexOf(k), tipos = [];
    for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) if (a !== b && pos(a) < pos(b)) tipos.push(`${SIMB[a]} ${NOMES_S[a]} vem antes de ${NOMES_S[b]} ${SIMB[b]}`);
    for (let k = 0; k < 4; k++) if (pos(k) !== 0) tipos.push(`${SIMB[k]} ${NOMES_S[k]} não é o primeiro`);
    for (let k = 0; k < 4; k++) if (pos(k) !== 3) tipos.push(`${SIMB[k]} ${NOMES_S[k]} não é o ${POS[3]}`);
    const a = tipos.splice(Math.floor(rnd() * tipos.length), 1)[0], b = tipos[Math.floor(rnd() * tipos.length)];
    return [a + ';', b + '.'];
  }
  function preparar3(sala, rnd) {
    const o = [0, 1, 2, 3]; for (let i = 3; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; }
    sala.ordem = o; const ch = pistas(o, rnd);
    reiniciar3(sala);
    if (sala.quadro) sala.g.remove(sala.quadro);
    sala.quadro = new THREE.Mesh(new THREE.PlaneGeometry(7, 2.2), texto(['O que a parede lembra', ch[0], ch[1]], 1024, 320)); sala.quadro.position.set(-HW + 0.05, 3.2, 0); sala.quadro.rotation.y = Math.PI / 2; sala.g.add(sala.quadro);   // na parede da esquerda (a da frente tem a porta)
  }
  function reiniciar3(sala) { sala.prox = 0; sala.feitos = new Set(); for (const p of sala.pads) { sala.rn.cor(p.k, 0); p.al.rotation.z = p.x > 0 ? -0.5 : 0.5; p.t = 0; } }
  function tick3(sala, lx, lz, dt) {
    if (sala.simbs) sala.simbs.forEach((s, i) => { s.rotation.y += dt * 0.8; s.position.y = 2.2 + Math.sin(time * 1.6 + i) * 0.12; });   // os símbolos giram e flutuam
    const S = sala.S, grupo = !!(run.grupo), outros = membrosNaSala(S.sala).map(r => loc(S, r.x, r.z));
    const ocupado = p => [[lx, lz], ...outros].some(([x, z]) => Math.hypot(x - p.x, z - p.z) < 1.1);
    if (sala.aberta) return;
    if (!grupo) {                                                         // sozinho: um símbolo de cada vez, na ordem da charada
      for (const p of sala.pads) {
        if (sala.feitos.has(p.k)) continue;
        if (ocupado(p)) p.t += dt; else p.t = 0;
        if (p.t > 0.5) {
          p.t = 0;
          if (sala.ordem[sala.prox] === p.k) { sala.feitos.add(p.k); sala.prox++; sala.rn.cor(p.k, 0xffb040); p.al.rotation.z *= -1; Audio8.sfx('coin'); log(`🔓 ${SIMB[p.k]} certo! (${sala.prox} de 4)`, 'sys'); }
          else { Audio8.sfx('miss'); errar3(sala); return; }
        }
      }
      if (sala.prox >= 4) abrir(sala, '🚪 A charada estava certa: as <b>Quatro Alavancas</b> abriram a porta!');
    } else {                                                              // em grupo: os símbolos saem em PARES, duas pessoas ao mesmo tempo
      const par = [sala.ordem[sala.prox], sala.ordem[sala.prox + 1]], ps = par.map(k => sala.pads[k]);
      for (const p of sala.pads) if (!sala.feitos.has(p.k) && !par.includes(p.k) && ocupado(p)) { if ((p.t += dt) > 0.8) { p.t = 0; errar3(sala); return; } } else if (!par.includes(p.k)) p.t = 0;
      if (ps.every(ocupado)) { sala.parT = (sala.parT || 0) + dt; if (sala.parT > 0.6) { sala.parT = 0; ps.forEach(p => { sala.feitos.add(p.k); sala.rn.cor(p.k, 0xffb040); p.al.rotation.z *= -1; }); sala.prox += 2; Audio8.sfx('coin'); log(`🔓 ${SIMB[par[0]]} e ${SIMB[par[1]]} juntos! (${sala.prox} de 4)`, 'sys'); } }
      else { sala.parT = 0; if (ps.some(ocupado) && !sala.avisoPar) { sala.avisoPar = true; log('👥 Em grupo, os símbolos vão em <b>pares</b>: duas pessoas, cada uma numa placa, <b>ao mesmo tempo</b> (na ordem da charada).', 'sys'); } }
      if (sala.prox >= 4) abrir(sala, '🚪 Juntos vocês resolveram as <b>Quatro Alavancas</b>!');
    }
  }
  function errar3(sala) {
    log('💢 Ordem errada! As alavancas voltaram e criaturas saíram das paredes.', 'bad'); run.quedas++;
    const L = nivel(), tipos = Object.keys(MOBDEF).filter(t => { const d = MOBDEF[t]; return !d.boss && !d.mini && !d.alfa && !d.field && !d.world && !d.terra && d.drops; }).sort((a, b) => Math.abs(MOBDEF[a].lv - L) - Math.abs(MOBDEF[b].lv - L)).slice(0, 3);
    for (let k = 0; k < 3; k++) { const m = spawnMob(tipos[k % tipos.length], null, { x: sala.S.x + rand(-4, 4), z: sala.S.z + rand(-2, 2) }); m.templo = true; m.noRespawn = true; m.towerFloor = 'templo'; m.state = 'chase'; }
    reiniciar3(sala);                                                     // a ordem continua a mesma: quem errou aprendeu algo
  }

  // ================= SALA 4: A Luz dos Espelhos =================
  // espelho com 2 posições: 0 desvia (dx,dz)→(−dz,−dx); 1 desvia (dx,dz)→(dz,dx)
  const ESP = [{ x: 3, z: 8, certo: 0 }, { x: 3, z: -1, certo: 1 }, { x: -3, z: -1, certo: 1 }, { x: -1, z: 4, certo: null }];
  const FONTE = { x: -5.6, z: 8, dx: 1, dz: 0 }, ALVO = { x: -3, z: -11 };
  function montar4(sala) {
    sala.esp = ESP.map((e, k) => {
      const g = new THREE.Group(); g.position.set(e.x, 0, e.z); sala.g.add(g);
      g.add(TemploEco3D.peca('espelho')); const pad = TemploEco3D.peca('placaAzul'); pad.position.set(e.x, 0.05, e.z + 1.6); sala.g.add(pad);
      const ob = { x: e.x, z: e.z, r: 0.6 }; sala.obs.push(ob);
      return { ...e, k, g, pad, ob, est: 0, dentro: false };
    });
    const fonte = new THREE.Group(); fonte.add(TemploEco3D.peca('lente')); fonte.position.set(FONTE.x, 0, FONTE.z); sala.g.add(fonte); sala.fonte = fonte;
    sala.ped = TemploEco3D.peca('pedestal'); sala.ped.position.set(ALVO.x, 0, ALVO.z); sala.g.add(sala.ped);
    sala.cristal = new THREE.Mesh(new THREE.OctahedronGeometry(0.42), new THREE.MeshLambertMaterial({ color: 0x4080ff, emissive: 0x102040, transparent: true, opacity: 0.92 })); sala.cristal.position.set(ALVO.x, 1.45, ALVO.z); sala.cristal.scale.y = 1.75; sala.g.add(sala.cristal);
    sala.obAlvo = { x: ALVO.x, z: ALVO.z, r: 0.6 }; sala.obs.push(sala.obAlvo);
    sala.raioM = new THREE.MeshBasicMaterial({ color: 0xfff0b0, toneMapped: false, transparent: true, opacity: 0.95 }); sala.haloM = new THREE.MeshBasicMaterial({ color: 0xffb030, transparent: true, opacity: 0.10, blending: THREE.AdditiveBlending, depthWrite: false }); sala.raios = [];
    const dica = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 1.2), texto(['Pise na placa azul para girar o espelho'], 640, 128)); dica.position.set(HW - 0.05, 2.6, 7); dica.rotation.y = -Math.PI / 2; sala.g.add(dica);
  }
  // a cada entrada: o salão pode vir ESPELHADO (luz da direita para a esquerda) e o espelho falso muda de lugar,
  // então a solução decorada não serve
  const FALSO = [[-1, 4], [0, 3.5], [1, -6], [5, -6], [-1, -5.5]];
  function preparar4(sala, rnd) {
    const f = sala.f = rnd() < 0.5 ? -1 : 1, fz = FALSO[Math.floor(rnd() * FALSO.length)];
    for (const e of sala.esp) {
      if (e.certo === null) { e.x0 = fz[0]; e.z = fz[1]; } else e.x0 = e.x0 ?? e.x;
      e.x = e.x0 * f; e.g.position.set(e.x, 0, e.z); e.pad.position.set(e.x, 0.05, e.z + 1.6); e.ob.x = e.x; e.ob.z = e.z;
      const certo = e.certo === null ? null : (f < 0 ? 1 - e.certo : e.certo);
      e.est = certo === null ? Math.floor(rnd() * 2) : 1 - certo; if (rnd() < 0.3 && e.k === 0) e.est = certo;
    }
    sala.fonte.position.x = FONTE.x * f; sala.fonte.rotation.y = f < 0 ? Math.PI : 0; sala.ped.position.x = sala.cristal.position.x = ALVO.x * f; sala.obAlvo.x = ALVO.x * f; sala.raioK = '';
    desenharEsp(sala);
  }
  function desenharEsp(sala) { for (const e of sala.esp) e.g.rotation.y = (e.est ^ ((sala.f || 1) < 0 ? 1 : 0)) ? -Math.PI / 4 : Math.PI / 4; }
  function tracar(sala) {   // segue o raio de espelho em espelho; devolve os pontos e se chegou no cristal
    const f = sala.f || 1, AX = ALVO.x * f; let x = FONTE.x * f, z = FONTE.z, dx = FONTE.dx * f, dz = FONTE.dz; const pts = [[x, z]];
    for (let passo = 0; passo < 8; passo++) {
      let melhor = null, md = 1e9;
      for (const e of sala.esp) { const ex = e.x - x, ez = e.z - z, ao = ex * dx + ez * dz, lat = Math.abs(ex * dz - ez * dx); if (ao > 0.3 && lat < 0.3 && ao < md) { md = ao; melhor = e; } }
      const ax = AX - x, az = ALVO.z - z, aAo = ax * dx + az * dz, aLat = Math.abs(ax * dz - az * dx);
      if (aAo > 0.3 && aLat < 0.4 && aAo < md) { pts.push([AX, ALVO.z]); return { pts, ok: true }; }
      if (!melhor) { const t = Math.min(dx > 0 ? (HW - x) : dx < 0 ? (x + HW) : 99, dz > 0 ? (HL - z) : dz < 0 ? (z + HL) : 99); pts.push([x + dx * t, z + dz * t]); return { pts, ok: false }; }
      x = melhor.x; z = melhor.z; pts.push([x, z]);
      [dx, dz] = (melhor.est ^ (f < 0 ? 1 : 0)) === 0 ? [-dz, -dx] : [dz, dx];
    }
    return { pts, ok: false };
  }
  function tick4(sala, lx, lz) {
    for (const e of sala.esp) { const no = Math.hypot(lx - e.x, lz - (e.z + 1.6)) < 0.75; if (no && !e.dentro) { e.est = 1 - e.est; desenharEsp(sala); Audio8.sfx('click'); } e.dentro = no; }
    const { pts, ok } = tracar(sala);
    const k = pts.map(p => p.join()).join('|');
    if (k !== sala.raioK) {
      sala.raioK = k; for (const r of sala.raios) sala.g.remove(r); sala.raios = [];
      for (let i = 0; i < pts.length - 1; i++) { const [x0, z0] = pts[i], [x1, z1] = pts[i + 1], L = Math.hypot(x1 - x0, z1 - z0); const m = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, L, 7).rotateX(Math.PI / 2), sala.raioM); for (const q of [0.09, 0.17]) m.add(new THREE.Mesh(new THREE.CylinderGeometry(q, q, L, 9, 1, true).rotateX(Math.PI / 2), sala.haloM)); m.position.set((x0 + x1) / 2, 1.3, (z0 + z1) / 2); m.rotation.y = Math.atan2(x1 - x0, z1 - z0); sala.g.add(m); sala.raios.push(m); }
    }
    sala.cristal.material.emissive.setHex(ok ? 0x60c0ff : 0x102040); sala.cristal.rotation.y += 0.02;
    if (ok) abrir(sala, '🚪 A luz chegou ao cristal: <b>A Luz dos Espelhos</b> abriu a porta!');
  }

  // ================= SALA 5: A Ponte que Desaba =================
  const P5 = { cols: [-3, 0, 3], rows: [8, 5.9, 3.8, 1.7, -0.4, -2.5, -4.6, -6.7] };
  function montar5(sala) {
    /* 24/12: o abismo é de verdade (era um tapete preto): o chão só existe nas duas pontas */
    sala.chao.visible = false; for (const [z0, z1] of [[9.05, HL], [-HL, -7.75]]) { const gp = new THREE.PlaneGeometry(HW * 2, z1 - z0).rotateX(-Math.PI / 2), u = gp.attributes.uv; for (let k = 0; k < u.count; k++) u.setY(k, u.getY(k) * (z1 - z0) / (HL * 2)); const c = new THREE.Mesh(gp, pedra); c.position.set(0, 0, (z0 + z1) / 2); c.receiveShadow = true; sala.g.add(c); } sala.g.add(TemploEco3D.abismo());
    sala.pedras = [];
    const im = sala.im = new THREE.InstancedMesh(TemploEco3D.forma('pedraPonte'), Pintura3D.LITM, 24); im.castShadow = false; im.receiveShadow = true; im.frustumCulled = false; sala.g.add(im); sala.rn = TemploEco3D.runas(24); sala.g.add(sala.rn.m);
    for (let r = 0; r < 8; r++) for (let c = 0; c < 3; c++) sala.pedras.push({ r, c, i: r * 3 + c, m: { position: { y: 0.15 }, visible: true }, caiu: false, pisouT: 0 });
    const dica = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 1.2), texto(['As runas mostram as pedras firmes'], 640, 128)); dica.position.set(HW - 0.05, 2.6, 7); dica.rotation.y = -Math.PI / 2; sala.g.add(dica);
  }
  function preparar5(sala, rnd) {
    sala.firmes = new Set(); let c = Math.floor(rnd() * 3);
    for (let r = 0; r < 8; r++) { sala.firmes.add(r + ',' + c); if (rnd() < 0.35) { const c2 = Math.max(0, Math.min(2, c + (rnd() < 0.5 ? -1 : 1))); sala.firmes.add(r + ',' + c2); } c = Math.max(0, Math.min(2, c + Math.floor(rnd() * 3) - 1)); }
    // dois VÃOS (fileiras inteiras sem pedra) em lugares sorteados: só passa quem PULAR (⤴)
    const v1 = 1 + Math.floor(rnd() * 3), v2 = v1 + 3 + Math.floor(rnd() * (4 - v1)); sala.vaos = new Set([v1, Math.min(6, v2)]);   // 2 fileiras de pedra entre os vãos: o pulo não cai no próximo
    for (const r of sala.vaos) for (let c = 0; c < 3; c++) sala.firmes.delete(r + ',' + c);
    // do outro lado do vão sempre há pedra firme bem em frente de uma firme de antes: dá para pular reto
    for (const r of sala.vaos) { const c = [0, 1, 2].find(c => sala.firmes.has((r - 1) + ',' + c)); if (c !== undefined) sala.firmes.add((r + 1) + ',' + c); }
    sala.mostrarAte = 0; sala.viuT = -99; resetar5(sala);
  }
  /* leva cada pedra para o lugar dela (o topo fica rente ao chão das pontas); só escreve o que mudou */
  const _m5 = new THREE.Matrix4();
  function poe5(sala) { let mudou = false; for (const p of sala.pedras) { const y = p.m.visible ? p.m.position.y : -99; if (y === p.yv) continue; p.yv = y; mudou = true; sala.im.setMatrixAt(p.i, _m5.makeRotationY(p.i % 2 ? Math.PI : 0).setPosition(P5.cols[p.c], y - 0.31, P5.rows[p.r])); sala.rn.lugar(p.i, P5.cols[p.c], y - 0.10, P5.rows[p.r], 2.6, 1.86); } if (mudou) sala.im.instanceMatrix.needsUpdate = true; }
  function resetar5(sala) { for (const p of sala.pedras) { const vao = sala.vaos && sala.vaos.has(p.r); p.caiu = vao; p.pisouT = 0; p.ultT = 0; p.m.position.y = 0.15; p.m.visible = !vao; } poe5(sala); }
  function tick5(sala, lx, lz, dt) {
    if (lz > 9.6 && time - sala.viuT > 6) { sala.viuT = time; sala.mostrarAte = time + 4; resetar5(sala); log(`✨ As runas brilham nas pedras firmes... decore!${sala.avisoVao ? '' : ' E onde não há pedra, <b>pule</b> (⤴)!'}`, 'sys'); sala.avisoVao = true; Audio8.sfx('buff'); }
    const mostra = time < sala.mostrarAte;
    for (const p of sala.pedras) {
      sala.rn.cor(p.i, mostra && sala.firmes.has(p.r + ',' + p.c) ? 0x9060ff : 0);
      if (sala.vaos && sala.vaos.has(p.r)) continue;
      if (p.caiu && p.m.visible) { p.m.position.y -= dt * (4 - p.m.position.y * 2); if (p.m.position.y < -12) p.m.visible = false; }
      // a pedra firme desaba ATRÁS de você (pouco depois de sair dela) ou se ficar parado nela tempo demais.
      // Antes desabava 1,6 s depois de pisar, ainda com o jogador em cima (na diagonal não dava tempo e ninguém passava).
      if (p.pisouT && !p.caiu && (time - p.ultT > 1.0 || time - p.pisouT > 6)) { p.caiu = true; Audio8.sfx('hit'); }
      if (p.pisouT && !p.caiu && time - p.pisouT > 4.5) p.m.position.y = 0.15 + Math.sin(time * 40) * 0.04;   // tremendo: vai cair
    }
    poe5(sala);
    // as pedras ficam encostadas (sem vão entre elas nem entre a borda e a 1ª fileira: antes, andando, sempre se caía no vão)
    if (lz < 9.05 && lz > -7.75 && P.y < 0.25) {                       // no ar (pulando) não cai
      // de pé numa pedra firme (mesmo passando pela quina de outra): tudo bem; a falsa só derruba quem pisa de verdade nela (no meio)
      const cobre = sala.pedras.filter(p => !p.caiu && Math.abs(lx - P5.cols[p.c]) < 1.5 && Math.abs(lz - P5.rows[p.r]) < 1.06);
      const firme = cobre.find(p => sala.firmes.has(p.r + ',' + p.c)), falsa = cobre.find(p => !sala.firmes.has(p.r + ',' + p.c) && Math.abs(lx - P5.cols[p.c]) < 1.0 && Math.abs(lz - P5.rows[p.r]) < 0.7);
      const sob = firme && !falsa ? firme : falsa || firme || cobre[0];
      if (!sob) { cair('Você caiu no abismo!', 0.15); return; }
      if (!sala.firmes.has(sob.r + ',' + sob.c)) { if (sob !== falsa) return; sob.caiu = true; cair('Era uma pedra falsa! Ela desabou com você.', 0.15); return; }
      if (!sob.pisouT) sob.pisouT = time;
      for (const p of cobre) if (p.pisouT || p === sob) { if (!p.pisouT) p.pisouT = time; p.ultT = time; }
    }
    if (lz < -8.4) abrir(sala, '🚪 Você atravessou <b>A Ponte que Desaba</b>!');
  }

  // ================= SALA 6: O Guardião do Eco =================
  const PIL = [[-4.6, 6], [4.6, 6], [-4.6, -8], [4.6, -8]];
  function montar6(sala) {
    sala.rn = TemploEco3D.runas(4); sala.g.add(sala.rn.m); sala.acesos = '';
    sala.pil = PIL.map(([x, z]) => {
      const pad = TemploEco3D.peca('altar'); pad.scale.set(0.82, 1, 0.82); pad.position.set(x + (x > 0 ? -1.4 : 1.4), 0, z); sala.g.add(pad); const i = sala.rnN = (sala.rnN || 0) + 1; sala.rn.lugar(i - 1, pad.position.x, 0.17, z, 1.5, 1.5);
      sala.obs.push({ x, z, r: 0.6 });
      return { x: x + (x > 0 ? -1.4 : 1.4), z, xp: x, i: i - 1, pad, aceso: 0, t: 0 };
    });
    sala.avisos = [];
    sala.bau = new THREE.Group(); sala.bau.position.set(0, 0, -10); sala.bau.visible = false; sala.g.add(sala.bau);
    const bx = (n, v) => Casas3D.peca(n + v, o => Props.PECA[n](o, v)), tampa = bx('bauTampa', 2), ouroB = bx('bauOuro', 0); sala.bau.scale.setScalar(1.5); ouroB.position.y = 0.56; tampa.position.set(0, 0.58, -0.37); sala.bau.add(bx('bau', 2), ouroB, tampa); sala.tampa = tampa;
  }
  function preparar6(sala) { for (const p of sala.pil) { p.aceso = 0; p.t = 0; } sala.guardiao = null; sala.vulnAte = 0; sala.bauAberto = false; sala.bau.visible = false; sala.armT = 3; }
  const nivel = () => run && run.dif && typeof DIFS !== 'undefined' ? DIFS[run.dif - 1].mob : Math.max(10, Math.min(100, P.lv));   // nível de dificuldade escolhido (1 a 5)
  function escalarGuardiao(m, L, n) {
    const d0 = m.d, kf = L / d0.lv;
    m.d = { ...d0, name: 'Guardião do Eco', lv: L, hp: Math.round(d0.hp * Math.pow(kf, 1.6) * 30 * (n > 1 ? (1 + 0.8 * (n - 1)) * 1.3 : 1)), atk: Math.round(d0.atk * kf * 1.5), def: Math.round(d0.def * kf), xp: Math.round((typeof Tower !== 'undefined' && Tower.xpCampo ? Tower.xpCampo(L) : d0.xp) * 20), zeny: [Math.round(d0.zeny[0] * kf * 5), Math.round(d0.zeny[1] * kf * 5)], aggro: 40, respawn: 1e9, mini: true, speed: Math.max(1.9, Math.min(2.5, d0.speed || 2.4)), drops: [['red', 1], ['blue', 1]] };   /* speed: passo de pedra, pesado (31/12) */
    m.hp = m.maxHp = m.d.hp; m.noRespawn = true; m.towerFloor = 'templo'; m.templo = true; m.guardiaoEco = true; m.invul = true; if (typeof Criaturas3D !== 'undefined') Criaturas3D.vestir(m, 'soldado', 2.5, { peso: 1, sat: .55, tom: [1.75, 1.48, 1.08], bri: [.25, 1.9, 2.0], borda: [.15, .75, .80] });   /* quatro braços, quatro pilares */ m.model.g.scale.multiplyScalar(1.8);
    const sp = m.lab.querySelector('span'); if (sp) sp.innerHTML = `Guardião do Eco <small>Nv ${L}</small>`;
  }
  function tipoGuardiao(L) { return Object.keys(MOBDEF).filter(t => { const d = MOBDEF[t]; return !d.boss && !d.mini && !d.alfa && !d.field && !d.world && !d.terra && d.drops; }).sort((a, b) => Math.abs(MOBDEF[a].lv - L) - Math.abs(MOBDEF[b].lv - L))[0]; }
  function chamarGuardiao(sala) {
    const S = sala.S, L = nivel() + 4, G = run.grupo;
    if (G) {
      const ja = mobs.find(m => m.guardiaoEco && m.dg === G.id && !m.dead); if (ja) { sala.guardiao = ja; return; }
      if (!G.host) return;                                                // o Guardião do grupo nasce no jogo de quem começou
      const m = spawnMob(tipoGuardiao(L), null, { x: S.x, z: S.z - 2 }); escalarGuardiao(m, L, G.n);
      m.nid = `${G.id}:${L}:${G.n}:1:6:0`; m.dg = G.id; m.dono = Net.me; m.nx = m.x; m.nz = m.z;
      Net.send({ t: 'semente+', l: [{ id: m.nid, type: m.type, max: m.maxHp, hp: m.hp, resp: 3600, x: +m.x.toFixed(2), z: +m.z.toFixed(2) }] });
      sala.guardiao = m;
    } else { const m = spawnMob(tipoGuardiao(L), null, { x: S.x, z: S.z - 2 }); escalarGuardiao(m, L, 1); sala.guardiao = m; }
    banner('O GUARDIÃO DO ECO'); Audio8.sfx('boom');
    log(`☠ <b>O Guardião do Eco</b> despertou. Ele é <b>imune</b> enquanto os <b>4 pilares</b> não estiverem acesos <b>ao mesmo tempo</b>: fique 1 segundo na placa de cada pilar (cada um fica aceso por ${run.grupo ? 12 : 20} segundos; o nome dele mostra quantos estão acesos). Cuidado com os círculos no chão!`, 'bad');
  }
  function criarRemoto(o) {
    const p = String(o.id).split(':'); if (p[1] !== 'eco' || !(run && run.grupo && String(o.id).startsWith(run.grupo.id + ':'))) return null;
    const m = spawnMob(o.type, null, { x: o.x, z: o.z }); escalarGuardiao(m, +p[4], +p[5]);
    m.nid = o.id; m.dg = p.slice(0, 4).join(':'); m.dono = o.dono; m.nx = o.x; m.nz = o.z; m.hp = Math.min(m.maxHp, o.hp ?? m.maxHp);
    return m;
  }
  function tick6(sala, lx, lz, dt) {
    const S = sala.S;
    if (!sala.guardiao || (sala.guardiao.dead && !sala.bau.visible)) {
      if (sala.guardiao && sala.guardiao.dead) { sala.bau.visible = true; Audio8.sfx('level'); banner('O GUARDIÃO CAIU!'); log('🏆 O Guardião do Eco caiu! Abra o <b>baú</b> no fundo da sala.', 'gold'); }
      else if (!sala.guardiao) chamarGuardiao(sala);
    }
    const g = sala.guardiao;
    // pilares: 1 s na placa acende por 12 s (os companheiros também acendem)
    const outros = membrosNaSala(S.sala).map(r => loc(S, r.x, r.z));
    for (const p of sala.pil) {
      const no = [[lx, lz], ...outros].some(([x, z]) => Math.hypot(x - p.x, z - p.z) < 1.1);
      if (no && time > p.aceso) { p.t += dt; if (p.t > 1) { p.t = 0; p.aceso = time + (run.grupo ? 12 : 20); Audio8.sfx('buff'); } } else if (!no) p.t = 0;   // sozinho o pilar fica aceso 20 s (12 s era pouco para correr entre os 4)
      const on = time < p.aceso; sala.rn.cor(p.i, on ? 0xffa030 : no ? 0x7a5a20 : 0);
    }
    { const q = sala.pil.map(p => time < p.aceso ? 1 : 0).join(''); if (q !== sala.acesos) { sala.acesos = q; sala.fogo.poe([...sala.LF, ...sala.pil.filter(p => time < p.aceso).flatMap(p => [[p.xp, 4.0, p.z, 1.3, 1.8, 0xff9a30, 0], [p.xp, 4.6, p.z, 2.6, 2.6, 0xff8a20, 3]])]); } }   /* fogo no alto dos pilares acesos */
    if (g && !g.dead) {
      if (sala.pil.every(p => time < p.aceso) && time > sala.vulnAte) { sala.vulnAte = time + 12; for (const p of sala.pil) p.aceso = 0; banner('🔥 O ESCUDO CAIU!'); Audio8.sfx('boom'); log('🔥 Os 4 pilares estão acesos: o Guardião está <b>vulnerável por 12 segundos</b>!', 'gold'); }
      g.invul = time > sala.vulnAte;
      { const acesos = sala.pil.filter(p => time < p.aceso).length, txt = g.invul ? `🛡️ IMUNE · acenda os pilares: <b>${acesos}/4</b>` : `🔥 VULNERÁVEL · ${Math.ceil(sala.vulnAte - time)} s`, sp = g.lab && g.lab.querySelector('span');
        if (sp && sp.dataset.t !== txt) { sp.dataset.t = txt; sp.innerHTML = `Guardião do Eco <small>${txt}</small>`; } }   // antes só aparecia "Imune" no golpe e não dava para saber o que fazer
      // armadilhas: círculos no chão que explodem
      if ((sala.armT -= dt) <= 0) {
        sala.armT = 2.4;
        for (let k = 0; k < 2; k++) {
          const x = k ? lx + rand(-1.5, 1.5) : rand(-HW + 1.5, HW - 1.5), z = k ? lz + rand(-1.5, 1.5) : rand(-HL + 3, HL - 3);
          const fill = new THREE.Mesh(new THREE.CircleGeometry(2.2, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xff3020, transparent: true, opacity: 0.3, depthWrite: false })); fill.position.set(S.x + x, 0.08, S.z + z); scene.add(fill);
          sala.avisos.push({ x, z, t: 1.3, fill });
        }
      }
    }
    for (const a of sala.avisos) { a.t -= dt; a.fill.material.opacity = 0.25 + (1.3 - a.t) * 0.4; if (a.t <= 0) { scene.remove(a.fill); a.fim = true; espinhos(S, a.x, a.z); if (Math.hypot(lx - a.x, lz - a.z) < 2.2 && !P.dead) { const d = Math.round(stats.maxHp() * 0.2); P.hp -= d; floater(P.x, P.y + 2, P.z, d, 'hurt'); hurtFlash(0.2); run.quedas++; if (P.hp <= 0) { P.hp = 0; P.dead = true; P.deadT = 3; onDeath(); } } } }
    sala.avisos = sala.avisos.filter(a => !a.fim);
    if (sala.bau.visible && !sala.bauAberto && Math.hypot(lx, lz + 10) < 2.2) { sala.bauAberto = true; sala.tampa.rotation.x = -1.95; premiar(); abrir(sala, ''); }
  }
  function premiar() {
    const T = (Date.now() - run.t0) / 1000, Q = run.quedas, n = run.grupo ? run.grupo.n : 1;
    const nota = T < 600 && Q <= 3 ? 'ouro' : T < 1080 && Q <= 8 ? 'prata' : 'bronze';
    const R = { ouro: { frag_cisma: 14, frag_carta: 20, nucleo_abismo: 3, selo_forja: 1, cr: 70000 }, prata: { frag_cisma: 8, frag_carta: 12, nucleo_abismo: 1, cr: 40000 }, bronze: { frag_cisma: 4, frag_carta: 6, cr: 20000 } }[nota];
    const mult = (n > 1 ? 1.5 : 1) * (run.dif && typeof DIFS !== 'undefined' ? DIFS[run.dif - 1].saque : 1), partes = [];
    for (const [k, v] of Object.entries(R)) { const q = Math.round(v * mult); if (k === 'cr') { P.zeny += q; partes.push(`${q.toLocaleString('pt-BR')} cr`); } else { P.inv[k] = (P.inv[k] || 0) + q; partes.push(`${q} ${ITEMS[k].ic} ${ITEMS[k].name}`); } }
    const xp = Math.round((typeof Tower !== 'undefined' && Tower.xpCampo ? Tower.xpCampo(nivel()) : 1000) * 25 * mult); gainXp(xp);
    if (nota === 'ouro' && P.title !== 'Decifrador do Eco' && !P.ecoOuro) { P.ecoOuro = 1; P.title = 'Decifrador do Eco'; $('pname').innerHTML = `${P.name}<small>« ${P.title} »</small>`; log('🏅 Título novo: <b>« Decifrador do Eco »</b>!', 'gold'); }
    banner(`BAÚ DE ${nota.toUpperCase()}!`); Audio8.sfx('level');
    log(`🎁 <b>Baú de ${nota === 'ouro' ? '🥇 ouro' : nota === 'prata' ? '🥈 prata' : '🥉 bronze'}</b> (${Ranking.fmt(T)}, ${Q} queda${Q === 1 ? '' : 's'}): ${partes.join(', ')} e <b>${xp.toLocaleString('pt-BR')} XP</b>.${nota !== 'ouro' ? ' <small>Ouro: menos de 10 min e até 3 quedas.</small>' : ''}`, 'gold');
    if (typeof Reliquias !== 'undefined') setTimeout(() => Reliquias.tenta('prisma_eco'), 2500);
    if (typeof Ranking !== 'undefined') Ranking.terminar('templo');
    if (typeof Trajes !== 'undefined') Trajes.templo();
    run.acabou = true; try { save(); } catch (e) { }
  }

  // ---------------- as salas
  const MONTAR = [montar1, montar2, montar3, montar4, montar5, montar6], PREP = [preparar1, () => { }, preparar3, preparar4, preparar5, preparar6], TICK = [tick1, tick2, tick3, tick4, tick5, tick6];
  function garantir() { if (salas.length) return; salas = TEMPLO.map(S => { const s = construirSala(S); MONTAR[S.sala](s); return s; }); }
  function reiniciarSala(i) {
    const s = salas[i]; if (!s || s.aberta) return;
    if (i === 4) resetar5(s);
    if (i === 2 && !run.grupo) reiniciar3(s);
  }
  function prepararTudo(seed) {
    garantir(); const rnd = sorteador(seed);
    for (const s of salas) { s.aberta = false; s.porta.position.y = 2; s.portal.abre(0); PREP[s.S.sala](s, rnd); }
  }
  /* o cenário de cada sala é montado na primeira vez que alguém entra nela */
  function vestir(i) { const s = salas[i]; if (s && !s.vestida) { s.vestida = true; TemploEco3D.veste(s, i); } }

  // ---------------- semana, entrar, sair
  const semana = () => Math.floor((Date.now() / 864e5 + 3) / 7);
  const usadas = () => { const s = P.dgSemana; if (s && s.w === semana() && !s.dev && s.templo) { s.dev = 1; s.templo = 0; setTimeout(() => log('🏛️ As <b>entradas do Templo desta semana foram devolvidas</b>: as placas, as lâminas e o Guardião estavam com defeito. Boa sorte!', 'gold'), 500); } return s && s.w === semana() ? (s.templo || 0) : 0; };
  const restam = () => Math.max(0, LIMITE - usadas());
  function corridaDoGrupo() {
    if (!P.grupo || typeof Grupo === 'undefined') return null;
    for (const r of Grupo.membros()) { const g = r.s && r.s.dg; if (g && g.z === 'eco' && !g.acabou && g.fim > Date.now() && g.id.split(':')[2] === P.grupo) return { ...g, nome: r.n }; }
    return null;
  }
  function entrar(modo, dif, aceito) {
    const doGrupo = modo === 'grupo' && corridaDoGrupo();
    if (!dif && doGrupo) dif = doGrupo.dif || 1;
    if (!dif && typeof escolherNivel === 'function') { setTimeout(() => escolherNivel('🏛️ Templo do Eco Selado', k => entrar(modo, k)), 40); return; }
    dif = dif || 1;
    if (typeof DIFS !== 'undefined' && P.lv < DIFS[dif - 1].lv) { log(`🏛️ O <b>nível ${dif}</b> do Templo é para o nível ${DIFS[dif - 1].lv} em diante.`, 'bad'); Audio8.sfx('miss'); return; }
    if (P.lv < 20) { log('🏛️ O Templo do Eco Selado é para o nível 20 em diante.', 'bad'); Audio8.sfx('miss'); return; }
    if (!restam()) { log(`🏛️ Você já entrou <b>${LIMITE} vezes</b> no Templo esta semana. Ele abre de novo na <b>segunda-feira</b>.`, 'bad'); Audio8.sfx('miss'); return; }
    let grupo = null;
    if (modo === 'grupo') {
      const outra = corridaDoGrupo();
      if (outra) grupo = { id: outra.id, n: outra.n, g: outra.g, host: false, de: outra.nome };
      else {
        if (!aceito) { Grupo.montar({ z: 'eco', nome: 'Templo do Eco Selado', dif, comecar: () => entrar(modo, dif, true) }); return; }   /* 31/12: a tela do grupo, para chamar gente ou bots (grupo.js) */
        const F = Grupo.forca(); if (F.n < 2 || !Net.connected) { log('🏛️ Para ir em grupo são precisos 2 ou mais: chame gente ou bots.', 'bad'); Audio8.sfx('miss'); return; }
        grupo = { id: `dg:eco:${P.grupo || 'b' + String(Net.me || 'x').slice(0, 8)}:${Date.now().toString(36)}`, n: F.n, g: F.g, host: true };
      }
    }
    if (typeof autoStop === 'function') autoStop('');
    if (!P.dgSemana || P.dgSemana.w !== semana()) P.dgSemana = { w: semana() }; P.dgSemana.templo = (P.dgSemana.templo || 0) + 1;
    run = { sala: 0, t0: Date.now(), quedas: 0, grupo, acabou: false, dif };
    prepararTudo(grupo ? hashStr(grupo.id) : (Math.random() * 1e9) | 0);
    // as 5 primeiras salas vêm em ordem sorteada (o Guardião é sempre o último): não dá para decorar o templo
    const rnd = sorteador((grupo ? hashStr(grupo.id) : (Math.random() * 1e9) | 0) ^ 0x5bd1e995);
    run.ordem = [0, 1, 2, 3, 4].sort(() => rnd() - 0.5).concat(5); run.passo = 0;
    for (const L of salas[1].laminas) L.vel = 0.8 + rnd() * 0.5;   // e as lâminas mudam de velocidade
    irPara(0); if (grupo && grupo.host && grupo.n > grupo.g && typeof Bots !== 'undefined') Bots.entra('eco', grupo.n - grupo.g);   /* 🤖 */
    if (typeof Ranking !== 'undefined') Ranking.comecar('templo', dif);
    banner('🏛️ TEMPLO DO ECO SELADO'); Audio8.sfx('warp');
    log(`🏛️ <b>Templo do Eco Selado</b>${grupo ? ' (em grupo)' : ''}: 6 salas de armadilhas e enigmas. Não há pressa de desabar, mas o <b>tempo</b> e as <b>quedas</b> contam para o baú e para o 🏆 ranking. Entradas esta semana: <b>${usadas()} de ${LIMITE}</b>.`, 'gold');
    try { save(); } catch (e) { }
  }
  function irPara(passo) {
    const i = run.ordem ? run.ordem[passo] : passo, S = TEMPLO[i]; run.sala = i; run.passo = passo; vestir(i);
    P.x = S.x; P.z = S.z + ENTRA; P.y = 0; P.face = Math.PI; camS.yaw = 0; camS.x = P.x; camS.z = P.z; camS.y = 0; camS.dist = Math.min(camS.dist || 9, 11); P.protT = time + 1.5;
    log(`🏛️ Sala ${passo + 1} de 6: <b>${NOMES[i]}</b>.`, 'sys');
  }
  function sair(msg) {
    if (run && run.grupo && run.grupo.host && Net.connected) Net.send({ t: 'dgfim', pref: run.grupo.id + ':' });
    if (run && !run.acabou && typeof Ranking !== 'undefined') Ranking.cancelar('templo');
    for (const m of mobs.filter(m => m.templo)) { m.dead = true; scene.remove(m.model.g); m.lab.remove(); } mobs = mobs.filter(m => !m.templo);
    run = null; { const q = pontoLivre(SAIDA.x, SAIDA.z); P.x = q.x; P.z = q.z; } P.y = groundY(P.x, P.z); P.face = Math.PI; camS.yaw = 0; Audio8.sfx('warp');
    if (msg) log(msg, 'sys');
  }

  // ---------------- colisão (salas retangulares) e laço
  function bloqueia(f, x, z, r) {
    const lx = x - f.x, lz = z - f.z, s = salas[f.sala];
    if (Math.abs(lx) > HW - r || Math.abs(lz) > HL - r) return true;
    if (s && !s.aberta && lz < PORTA + 0.6 + r) return true;
    if (s) for (const o of s.obs) if (Math.hypot(lx - o.x, lz - o.z) < o.r + r) return true;
    return false;
  }
  function update(dt) {
    const sl = salaDe(P.x, P.z);
    for (const s of salas) s.g.visible = s.S.sala === sl;                // só a sala onde você está é desenhada
    if (sl === null) { if (semCeu) { sky.visible = true; semCeu = false; } if (run) sair(); return; } if (sky.visible) { sky.visible = false; semCeu = true; }
    if (!run) { sair(); return; }                                         // voltou de outro jeito (sem corrida): sai
    vestir(sl); Cata3D.U.uT.value = time % 1000; sun.intensity = 0.34; hemi.intensity = 0.98; hemi.color.setHex(0xe2e4dc); hemi.groundColor.setHex(0x4a4030); scene.fog.color.setHex(0x0e1a1c); scene.fog.near = 26; scene.fog.far = 84; renderer.setClearColor(scene.fog.color, 1);   /* o ar do Templo */
    const s = salas[sl], [lx, lz] = loc(s.S, P.x, P.z);
    if (s.aberta) { s.porta.position.y = Math.min(6.5, s.porta.position.y + dt * 3); s.portal.abre(Math.min(1, (s.porta.position.y - 2) / 3)); }
    if (!P.dead) TICK[sl](s, lx, lz, dt);
    // atravessou o portal: próxima sala (ou, na última, volta para Solmira)
    if (s.aberta && lz < PORTA + 0.2 && !P.dead) {
      if (sl !== 5) irPara(run.passo + 1);
      else sair(run.acabou ? '🏛️ Você saiu do Templo do Eco Selado. Até a próxima!' : '');
    }
  }
  function minimap(mg) {
    const W = mg.canvas.width, H = mg.canvas.height; mg.fillStyle = '#1a1612'; mg.fillRect(0, 0, W, H); mg.textAlign = 'center';
    mg.fillStyle = '#ffd860'; mg.font = 'bold 12px Georgia'; mg.fillText('🏛️ Templo do Eco', W / 2, H / 2 - 22);
    mg.fillStyle = '#f0e2c0'; mg.font = 'bold 11px sans-serif'; if (run) { mg.fillText(`Sala ${run.passo + 1}/6`, W / 2, H / 2 - 4); mg.fillText(`⏱️ ${Ranking.fmt((Date.now() - run.t0) / 1000)} · 💢 ${run.quedas}`, W / 2, H / 2 + 14); }
    mg.textAlign = 'left';
  }
  function pres() { return run && run.grupo && run.grupo.host ? { id: run.grupo.id, z: 'eco', n: run.grupo.n, g: run.grupo.g, fim: run.t0 + 30 * 60e3, onda: run.passo, chefe: run.sala === 5, acabou: run.acabou, dif: run.dif } : null; }

  // ---------------- a entrada do Templo saiu de Solmira (04/12): agora é um portal na Central das Masmorras, no Limiar
  // (central.js). A Estudiosa Ilka continua na praça e também deixa entrar por lá.
  function npc(eu) {
    const outra = corridaDoGrupo();
    dialog('💬 Estudiosa Ilka', `${eu ? `<b>${eu}</b>! ` : ''}Debaixo de Solmira há um templo que ninguém conseguiu atravessar inteiro: o <b>Templo do Eco Selado</b>. A entrada fica na <b>Central das Masmorras</b>, no Limiar. Lá o <b>Pregoeiro Tácio</b> explica tudo e diz quantas entradas você ainda tem nesta semana.<br><small>Quer ir? Eu abro a passagem.</small>`, [
      { label: '🌀 Me leve à Central das Masmorras (Limiar)', fn: () => { closeDialog(); if (typeof Central !== 'undefined' && Central) Central.ir(); } },
      { label: 'Até mais' }]);
  }
  const api = { update, minimap, saida: SAIDA, postos, pres, criarRemoto, entrar, sair, corridaDoGrupo, restam, npc, bloqueia, get run() { return run; }, _salas: () => salas, _t: { tracar, preparar3, preparar4, preparar5, simbolo3D } };
  MASMORRAS.eco = api;
  return api;
})();
