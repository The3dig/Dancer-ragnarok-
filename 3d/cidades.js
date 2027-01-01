// =====================================================================
//  🏘️ As outras cidades no estilo da capital, em menor tamanho (pedido do Rone: "se ficar bom o que
//  fez em Solmira, faça em todos os outros, mas em menor tamanho"). Em cada cidade, de forma automática
//  (sem cobrir NPC nem bloquear caminho): moradores andando, lampiões, varal de bandeirinhas e, nas
//  cidades de comércio, barracas com vendedor anunciando. Criado para o jogo.
// =====================================================================
'use strict';
const Cidades = (() => {
  const LISTA = [
    { z: 'kharum', c: OAS, R: 24, n: 7, rostos: ['s_mascate', 's_aldea', 's_refugiada', 's_menino'], feira: [['Tâmaras e figos!', 'Água fresca do oásis!', 'Tapete bordado, olha só!'], ['Especiarias de longe!', 'Lenço contra a areia!', 'Barato, barato!']], cores: ['#c8862a', '#e8d0a0', '#8a3a2a'] },
    { z: 'cidadela', c: { x: 186, z: 5 }, R: 18, n: 6, rostos: ['s_aldeao', 's_estranho', 's_senhora'], feira: [['Pedra de amolar!', 'Flechas bem retas!'], ['Ração para a viagem!', 'Pão de soldado, dura um mês!']], cores: ['#5a6a8a', '#d8d0c0', '#8a2a2a'] },
    { z: 'praia', c: PVILA, R: 20, n: 6, rostos: ['s_aldea', 's_aldeao', 's_menina', 's_menino'], feira: [['Peixe frito na hora!', 'Água de coco gelada!'], ['Conchas da sorte!', 'Chapéu de palha contra o sol!']], cores: ['#3a8ab0', '#f0f0e8', '#e8a040'] },
    { z: 'acampamento', c: { x: -112, z: -667 }, R: 14, n: 5, rostos: ['s_refugiada', 's_aldeao', 's_ancia'], feira: [['Sopa quente para quem chega!', 'Cobertor de lã!'], ['Lenha seca!', 'Remendo armadura!']], cores: ['#6a5a4a', '#c8b898', '#4a6a4a'] },
    { z: 'clareira', c: { x: 361, z: -749 }, R: 12, n: 4, rostos: ['s_menina', 's_ancia', 's_aldeao'], cores: ['#4a8a5a', '#e8f0c8', '#c8a040'] },
    { z: 'vigilia', c: { x: 742, z: -742 }, R: 12, n: 4, rostos: ['s_estranho', 's_ancia', 's_senhora'], cores: ['#4a4a5a', '#c8c8d0', '#6a5a8a'] },
    { z: 'refugio', c: { x: 1085, z: -761 }, R: 10, n: 4, rostos: ['s_refugiada', 's_aldea', 's_menina'], cores: ['#5a4a8a', '#d8d0f0', '#3a6a9a'] },
    { z: 'margem', c: { x: 1451, z: -759 }, R: 9, n: 3, rostos: ['s_estranho', 's_ancia'], cores: ['#2a6a7a', '#c8e8f0', '#d8c070'] },
  ];
  const ferro = new THREE.MeshLambertMaterial({ color: 0x2c2a2a }), luz = new THREE.MeshBasicMaterial({ color: 0xffc070, toneMapped: false });
  const longeNPC = (x, z, d) => !NPCS.some(n => Math.hypot(n.x - x, n.z - z) < d);
  const livre = (x, z, r = 0.5) => !blocked(x, z, r) && !isWater(x, z);
  /* 01/01 (o Rone, com foto da Vigília: "Barraquinha bem na entrada"): a barraca não pode cair na estrada nem no portão. A estrada vem do mapa de cada lugar; o portão é
     achado no chão: em volta de uma cidade cercada, o pedaço por onde dá para passar */
  const estrada = (x, z) => { const m = mapaDe(x, z), M = m === 'valdora' ? typeof Valdora !== 'undefined' && Valdora : m === 'floresta' ? typeof Floresta !== 'undefined' && Floresta : m === 'vale' ? typeof Vale !== 'undefined' && Vale : null; return M && M.dRoad ? M.dRoad(x, z) : m === 'reino' ? dRoad(x, z) : 99; };
  function portoes(C) {
    const N = 96, L = []; for (const d of [1, 2.5, 4, 5.5, 7]) { const f = Array.from({ length: N }, (_, i) => { const a = i / N * TAU; return livre(C.c.x + Math.cos(a) * (C.R + d), C.c.z + Math.sin(a) * (C.R + d), .4); }), n = f.filter(Boolean).length; if (n > N * .45 || !n) continue;   /* só cidade cercada */
      for (let i = 0; i < N; i++) if (f[i] && !f[(i + N - 1) % N]) { let k = 0; while (k < N && f[(i + k) % N]) k++; if (k >= 2) L.push((i + (k - 1) / 2) / N * TAU); } } return L;
  }
  const noPortao = (L, C, x, z) => { const r = Math.hypot(x - C.c.x, z - C.c.z), a = Math.atan2(z - C.c.z, x - C.c.x); return L.some(p => { const d = Math.atan2(Math.sin(a - p), Math.cos(a - p)); return Math.abs(d) < 1.2 && Math.abs(Math.sin(d)) * r < 4.6; }); };
  const caminhoLivre = (a, b) => { const d = Math.hypot(b.x - a.x, b.z - a.z), n = Math.ceil(d / 0.6); for (let i = 1; i <= n; i++) if (!livre(a.x + (b.x - a.x) * i / n, a.z + (b.z - a.z) * i / n)) return false; return true; };
  const flagT = cores => { const c = document.createElement('canvas'); c.width = 96; c.height = 32; const x = c.getContext('2d'); for (let i = 0; i < 6; i++) { x.fillStyle = cores[i % cores.length]; x.beginPath(); x.moveTo(i * 16, 0); x.lineTo(i * 16 + 16, 0); x.lineTo(i * 16 + 8, 26); x.fill(); } const t = new THREE.CanvasTexture(c); t.magFilter = THREE.NearestFilter; return t; };
  let pronto = false;
  const VENTO = { value: 0 };
  function montar() {
    for (const C of LISTA) {
      const g = new THREE.Group(), PT = portoes(C); scene.add(g); C.g = g; C.lamps = []; C.portoes = PT; C.barr = [];
      // lampiões em volta (só onde não atrapalha)
      for (let k = 0; k < 10 && C.lamps.length < 6; k++) {
        const a = k / 10 * TAU + 0.3, x = C.c.x + Math.cos(a) * (C.R + 1), z = C.c.z + Math.sin(a) * (C.R + 1);
        if (!livre(x, z, 0.8) || !longeNPC(x, z, 3)) continue;
        const y = groundY(x, z);
        if (C.z === 'cidadela' && typeof Cisma3D !== 'undefined') { const l3 = Cisma3D.peca('lampiao', 0, [1.8, 3.8, 0.9]); l3.position.set(x, y, z); l3.rotation.y = Math.PI - a; g.add(l3); }   /* 24/12: na Cidadela, o lampião de cristal */
        else { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 3.2, 7), ferro); p.position.set(x, y + 1.6, z); g.add(p);
          const l = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.36, 0.28), luz); l.position.set(x, y + 3.25, z); g.add(l); }
        addOb(x, z, 0.3); C.lamps.push({ x, z, y: y + 3.1 });
      }
      // varal de bandeirinhas entre lampiões vizinhos
      const fm = new THREE.MeshLambertMaterial({ map: flagT(C.cores), alphaTest: 0.3, side: THREE.DoubleSide }), BD = [];   /* 24/12: as bandeirinhas são cópias (um desenho por cidade; eram uns 40) e balançam na placa de vídeo */
      fm.onBeforeCompile = sh => { sh.uniforms.uV = VENTO; sh.vertexShader = 'uniform float uV;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n { float a = sin(uV * 2.0 + instanceMatrix[3].x * 3.1 + instanceMatrix[3].z * 2.3) * 0.25, c = cos(a), s = sin(a); transformed.yz = vec2(transformed.y * c, transformed.y * s); }'); };
      for (let i = 0; i < C.lamps.length; i++) { const a = C.lamps[i], b = C.lamps[(i + 1) % C.lamps.length], d = Math.hypot(b.x - a.x, b.z - a.z); if (d > 16 || d < 3) continue;
        const n = Math.floor(d / 1.1);
        for (let k = 1; k < n; k++) { const t = k / n, ry = Math.atan2(b.x - a.x, b.z - a.z) + Math.PI / 2; BD.push(new THREE.Matrix4().makeRotationY(ry).setPosition(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t - Math.sin(t * Math.PI) * 0.7, a.z + (b.z - a.z) * t)); } }
      if (BD.length) { const im = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.5, 0.45), fm, BD.length); BD.forEach((m, i) => im.setMatrixAt(i, m)); im.frustumCulled = false; g.add(im); }
      // barracas de feira com vendedor (cidades de comércio)
      // cada cidade com a cor de listra dela (pedido do Rone: "não quero uma cidade igual a outra")
      const LISTRA = { kharum: '#c8862a', cidadela: '#3e4e7a', praia: '#2a8aa0', acampamento: '#4a6a3a' };
      C.vend = [];
      if (C.feira) for (let k = 0, feitas = 0; k < 24 && feitas < C.feira.length; k++) {
        const a = k / 24 * TAU + 0.7, x = C.c.x + Math.cos(a) * (C.R - 2), z = C.c.z + Math.sin(a) * (C.R - 2);
        if (!livre(x, z, 2.3) || estrada(x, z) < 3.4 || noPortao(PT, C, x, z) || !longeNPC(x, z, 5) || C.vend.some(v => Math.hypot(v.bx - x, v.bz - z) < 9)) continue;
        const ry = Math.atan2(C.c.x - x, C.c.z - z), t = house(x, z, ry, 3.2, 2.4, LISTRA[C.z] || null, 'tent'); g.attach(t);
        const vx = x - Math.sin(ry) * 0.35, vz = z - Math.cos(ry) * 0.35;   /* vendedor dentro da barraca, entre o balcão e as prateleiras */
        C.vend.push({ bx: x, bz: z, x: vx, z: vz, ry, fala: C.feira[feitas], cd: 4 + Math.random() * 10 }); feitas++;
      }
      // barracas 3D de verdade com o fundo montado com as nossas peças (31/12, scripts/icones/menu/barracas.py): cada cidade com as suas, conforme o que se vende ali.
      // Antes eram os desenhos inteiros em pé na praça e o Rone achou que pareciam "desenhos jogados ali no meio": agora a
      // pintura fica só no fundo da barraca (prateleiras com a mercadoria) e o toldo listrado tem a cor de cada uma.
      const TIPO = { mista: '#a0453a', especiarias: '#8a2a3a', ferreiro: '#6a4a2a', peixe: '#3a5a8a', pao: '#c8702a', flores: '#d88a9a', pocoes: '#5a3a7a',
        tapetes: '#8a2040', joias: '#2a3460', livros: '#2e5a3a', ceramica: '#b8643a', armas: '#4a4a4a', cartomante: '#3a1a3a' };
      const BARR = { kharum: ['tapetes', 'especiarias', 'ceramica', 'mista'], cidadela: ['armas', 'ferreiro', 'pao'], praia: ['peixe', 'flores', 'pao'], acampamento: ['ferreiro', 'pao', 'ceramica'],
        clareira: ['flores', 'pocoes', 'livros'], vigilia: ['armas', 'livros', 'cartomante'], refugio: ['joias', 'pocoes', 'cartomante'], margem: ['livros', 'flores', 'joias'] }[C.z];
      const MODELO3D = {};   /* 24/12: a barraca de pães do TRELLIS vinha com a textura quase preta e, à noite, virava um vulto (print do Rone). Agora é a padaria do ateliê; o arquivo models/barraca_pao.js ficou guardado */
      if (BARR) {
        C.gb = new THREE.Group(); scene.add(C.gb);   /* grupo próprio, ligado/desligado pela distância (no grupo da cidade, nas cidades do norte ficava sempre escondido) */
        const giro = (C.c.x * 0.37 + C.c.z * 0.11) % TAU, feitasXZ = [], quadros = typeof Quests !== 'undefined' && Quests._boards ? Object.values(Quests._boards) : [];
        const AROS = [C.R * .62, C.R + 2.5, C.R * .74, C.R * .48, C.R * .86, C.R * .36];   /* primeiro na beira de dentro da praça; se não couber, do lado de fora; e, por último, onde sobrar lugar lá dentro */
        for (let k = 0, feitas = 0; k < 28 * AROS.length && feitas < BARR.length; k++) {
          const rr = AROS[Math.floor(k / 28)], folga = k < 56 ? 2.6 : 1.9, a = (k % 28) / 28 * TAU + giro, x = C.c.x + Math.cos(a) * rr, z = C.c.z + Math.sin(a) * rr;
          if (!livre(x, z, folga) || estrada(x, z) < (k < 56 ? 3.4 : 2.8) || noPortao(PT, C, x, z) || !longeNPC(x, z, 5) || (C.vend || []).some(v => Math.hypot(v.bx - x, v.bz - z) < 6) || feitasXZ.some(p => Math.hypot(p[0] - x, p[1] - z) < 6) || quadros.some(b => Math.hypot(b.x - x, b.z - z) < 7)) continue;   /* longe do Quadro de Caça (o Rone viu a barraca de pães atrás dele na Cidadela) */
          const n = BARR[feitas], ry = Math.atan2(C.c.x - x, C.c.z - z), t = house(x, z, ry, 3.2, 2.4, { cor: TIPO[n], fundo: n }, 'tent'); C.gb.attach(t);
          /* barraca com modelo 3D feito com IA (o Rone gerou a de pães a partir do desenho; as outras vêm depois): troca a feita no código */
          if (MODELO3D[n] && typeof ModelosIA !== 'undefined' && ModelosIA.cenario) ModelosIA.cenario(MODELO3D[n], M => {
            const o = M.scene.clone(true), k = 3.5 / M.w; o.scale.setScalar(k); o.rotation.y = ry;
            o.position.set(x, groundY(x, z) - M.minY * k, z); C.gb.add(o); t.visible = false;
          });
          feitasXZ.push([x, z]); C.barr.push([n, x, z]); feitas++; k += 2;
        }
      }
      decor(g, 25);
      // caminhos dos moradores
      const nos = [];
      for (const [rr, n] of [[0.45, 8], [0.8, 12]]) for (let k = 0; k < n; k++) { const a = k / n * TAU, x = C.c.x + Math.cos(a) * C.R * rr, z = C.c.z + Math.sin(a) * C.R * rr; if (livre(x, z)) nos.push({ x, z }); }
      for (const v of C.vend) nos.push({ x: v.bx + Math.sin(v.ry) * 2.2, z: v.bz + Math.cos(v.ry) * 2.2, loja: v });
      for (const n of nos) n.viz = nos.filter(o => o !== n && Math.hypot(o.x - n.x, o.z - n.z) < 12 && caminhoLivre(n, o));
      C.nos = nos.filter(n => n.viz.length);
      C.mor = [];
    }
    pronto = true;
  }
  const baloes = [];
  function falar(o, txt) {
    if (baloes.length >= 4 || baloes.some(b => b.o === o)) return;
    const el = document.createElement('div'); el.className = 'bubble fala-vila'; el.textContent = txt; document.getElementById('labels').appendChild(el); baloes.push({ el, o, t: 3.4 });
  }
  const COMPRA = ['Quanto custa?', 'Vou levar dois!', 'Está fresquinho?', 'Faz um desconto?'];
  function update(dt) {
    if (typeof running === 'undefined' || !running) return;
    if (!pronto) { if (typeof SpriteKit === 'undefined' || !SpriteKit.ready) return; montar(); }
    VENTO.value = performance.now() / 1000 % 3600;
    for (const C of LISTA) {
      const perto = !inTower(P.z) && Math.hypot(P.x - C.c.x, P.z - C.c.z) < C.R + 60;
      if (C.gb) C.gb.visible = perto; for (const m of C.mor) m.g.visible = perto; for (const v of C.vend) if (v.g) v.g.visible = perto;
      if (!perto) continue;
      if (!C.mor.length && C.nos.length) {                      // cria na primeira vez que alguém chega perto
        for (let i = 0; i < C.n; i++) { const no = C.nos[(i * 5) % C.nos.length], g = new THREE.Group(); scene.add(g); const act = SpriteKit.actor({ kind: 'dir', base: C.rostos[i % C.rostos.length] }); g.add(act.root);
          C.mor.push({ g, act, x: no.x, z: no.z, no, alvo: null, para: Math.random() * 4, face: Math.random() * TAU, vel: /menin/.test(C.rostos[i % C.rostos.length]) ? 2.2 : 1.1 + Math.random() * 0.4 }); }
        for (const v of C.vend) { v.g = new THREE.Group(); scene.add(v.g); v.act = SpriteKit.actor({ kind: 'dir', base: C.rostos[0] }); v.g.add(v.act.root); v.g.position.set(v.x, groundY(v.x, v.z), v.z); }
      }
      for (const m of C.mor) {
        let anda = false;
        if (m.para > 0) m.para -= dt;
        else { if (!m.alvo) { const v = m.no.viz; m.alvo = v[Math.floor(Math.random() * v.length)]; }
          const dx = m.alvo.x - m.x, dz = m.alvo.z - m.z, d = Math.hypot(dx, dz), passo = m.vel * dt;
          if (d <= passo) { m.x = m.alvo.x; m.z = m.alvo.z; m.no = m.alvo; m.alvo = null; m.para = m.no.loja ? 4 + Math.random() * 4 : Math.random() < 0.5 ? 1 + Math.random() * 3 : 0;
            if (m.no.loja) { m.face = m.no.loja.ry + Math.PI; if (Math.random() < 0.5) falar(m, COMPRA[Math.floor(Math.random() * COMPRA.length)]); } }
          else { m.x += dx / d * passo; m.z += dz / d * passo; m.face = Math.atan2(dx, dz); anda = true; } }
        const pd = Math.hypot(P.x - m.x, P.z - m.z);
        m.g.position.set(m.x, groundY(m.x, m.z), m.z);
        m.act.update(dt, { face: !anda && pd < 4 ? Math.atan2(P.x - m.x, P.z - m.z) : m.face, moving: anda });
      }
      for (const v of C.vend) if (v.act) { const pd = Math.hypot(P.x - v.x, P.z - v.z); v.act.update(dt, { face: pd < 5 ? Math.atan2(P.x - v.x, P.z - v.z) : v.ry, moving: false });
        if ((v.cd -= dt) <= 0) { v.cd = 10 + Math.random() * 12; if (pd < 25) falar(v, v.fala[Math.floor(Math.random() * v.fala.length)]); } }
    }
    for (let i = baloes.length - 1; i >= 0; i--) { const b = baloes[i]; b.t -= dt; if (b.t <= 0 || !b.o.g.visible) { b.el.remove(); baloes.splice(i, 1); continue; }
      const sp = toScreen(b.o.x, groundY(b.o.x, b.o.z) + 2.5, b.o.z); b.el.style.display = sp.vis && !(typeof dialogOpen !== 'undefined' && dialogOpen) ? '' : 'none'; b.el.style.opacity = Math.min(1, b.t * 2); b.el.style.transform = `translate(${sp.x | 0}px,${sp.y | 0}px) translate(-50%,-100%)`; }
  }
  // para as conversas (conversas.js): os moradores das outras cidades também batem papo
  const moradores = () => LISTA.flatMap(C => C.mor || []);
  /* quem dá para chamar com o clique (game3d.js) */
  function diz(o, txt) { const i = baloes.findIndex(b => b.o === o); if (i >= 0) { baloes[i].el.remove(); baloes.splice(i, 1); } while (baloes.length >= 4) baloes.shift().el.remove(); falar(o, txt); }
  const povo = () => { const L = []; for (const C of LISTA) for (const o of [...C.mor, ...C.vend]) if (o.g && o.g.visible) { if (!o.diz) o.diz = t => diz(o, t); L.push(o); } return L; };
  return { update, moradores, povo, _lista: LISTA };
})();
