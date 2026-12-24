// =====================================================================
//  🌀 FENDAS DO VAZIO: as 3 masmorras do fim do jogo, com a entrada na Central das
//  Masmorras do Limiar (pedido do Rone, 11/12: "quem está jogando já está no máximo...
//  uma pra player lvl 140, uma pra lvl 200 e uma pra lvl 300").
//
//  Do livro Reino Quebrado: depois que o céu rachou, o Vazio (o que o Rei sem Nome
//  despertou) abriu fendas no mundo. Cada fenda guarda um pedaço do que se perdeu:
//   - Nv 140 · Campanário do Vazio: os sinos de Auren que tocaram no dia em que o céu
//     rachou. Chefe: o Guardião do Sétimo Sino.
//   - Nv 200 · Cidade das Cinzas: a cidade que queimou quando o Vazio passou. Chefe: o
//     Gigante do Vazio.
//   - Nv 300 · Trono do Rei do Vazio: o lugar onde o Rei sem Nome se sentou. Tenente: a
//     Sombra do Rei dos Espinhos. Chefe: o Rei do Vazio.
//  As mecânicas vêm de ideias comuns dos MMOs (sem copiar nome nem arte de nenhum): áreas
//  seguras para fugir de um golpe que pega a sala toda, chefe que fica imune enquanto os
//  ajudantes dele estão vivos, acúmulo de um efeito ruim que só some num ponto da sala,
//  poças que ficam no chão e golpe em volta do chefe que se vê chegando.
//
//  Como as outras masmorras (minas.js): fora do mapa (z = TZ), sozinho ou em grupo, os
//  monstros ficam no servidor com o nome "dg:cata:*L<zona>~<quem>:<corrida>:<n>:<papel>:<i>:<k>"
//  (o servidor só aceita vida acima de 5 milhões nos "dg:cata:"). Diferenças, para não
//  dar dor de cabeça:
//   - quem começou pode cair ou sair: outro que está lá dentro passa a conduzir a corrida;
//   - morreu ou recarregou o jogo: volta pelo portal e continua a mesma corrida (não gasta
//     outra entrada);
//   - o baú do chefe é de cada um, uma vez por corrida.
//  Criado para o jogo.
// =====================================================================
'use strict';
const Fendas = (() => {
  if (typeof MASMORRAS === 'undefined' || typeof ZONAS_EXTRA === 'undefined') return null;
  const LIM = typeof Catacumba !== 'undefined' && Catacumba && Catacumba.LIM ? Catacumba.LIM : { x: 2080, z: 1700 };
  const lvMax = () => typeof LV_MAX !== 'undefined' ? LV_MAX : 200;
  const nivelMin = C => Math.min(C.lv, lvMax());                     // se o nível máximo do jogo for menor que o da fenda, ela abre no máximo
  const hash = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return (h >>> 0) / 4294967296; };
  const mmss = s => { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  const num = n => Math.round(n).toLocaleString('pt-BR');
  // 📈 XP das Fendas (11/12, nível máximo 300): a corrida inteira vale C.xpCorrida níveis de quem joga, contados no nível dele
  // (entre o nível da fenda e o C.topo). Assim ninguém pula 30 níveis numa corrida e a Cidade das Cinzas leva do 200 ao 300
  // em ~25 corridas, sem o desconto de nível. Quem passou do topo ganha pelo topo e com o desconto de sempre.
  const pesoCorrida = C => C.fases.reduce((t, f) => t + (f.o || 0) + (f.t ? 6 : 0) + (f.c ? 25 : 0), 0) + C.escudos.length * 4 * 0.5;
  const nivelXp = C => Math.max(nivelMin(C), Math.min(typeof P !== 'undefined' && P.lv || 1, C.topo, lvMax() - 1));
  const xpPorPeso = C => (typeof xpNeed === 'function' ? xpNeed(nivelXp(C)) : 1e7) * C.xpCorrida / pesoCorrida(C);
  const online = () => typeof Net !== 'undefined' && !!Net && !!Net.connected;

  // ---------------- os monstros das fendas (o nível, a vida e o ataque de verdade vêm em escalar)
  // lv 999 e sem XP no molde: as outras masmorras e eventos escolhem bicho "do nível mais perto" e nunca pegam estes
  const TIPOS = {
    fd_sentinela: { name: 'Sentinela do Vazio', base: 'sentinelaMuralha', v: 1, d: 1, speed: 2.6, aggro: 18 },
    fd_eco_sino: { name: 'Eco do Sino Rachado', base: 'ecoCinza', v: 0.75, d: 1.15, speed: 3.4, aggro: 20 },
    fd_sineiro: { name: 'Sineiro de Ossos', base: 'guardaOssos', v: 0.9, d: 1, speed: 2.8, aggro: 18 },
    fd_guardiao_sino: { name: 'Guardião do Sétimo Sino', base: 'cataGuardiao', v: 1, d: 1, speed: 2.4, aggro: 30, mini: true, esc: 1.9 },
    fd_brasa: { name: 'Brasa Errante', base: 'larvaCinza', v: 0.85, d: 1.1, speed: 3.2, aggro: 20 },
    fd_eco_cinza: { name: 'Eco das Cinzas', base: 'ecoCinza', v: 0.8, d: 1.15, speed: 3.4, aggro: 20 },
    fd_queimado: { name: 'Soldado Queimado de Auren', base: 'soldadoMemoria', v: 1.05, d: 1, speed: 2.7, aggro: 18 },
    fd_gigante: { name: 'Gigante do Vazio', base: 'primeiroGuardiao', v: 1, d: 1, speed: 2.2, aggro: 30, mini: true, esc: 2.4 },
    fd_sombra: { name: 'Sombra do Trono', base: 'sombraVale', v: 0.85, d: 1.15, speed: 3.3, aggro: 20 },
    fd_espinho: { name: 'Guarda dos Espinhos Negros', base: 'guardaEspinhos', v: 1.1, d: 1, speed: 2.6, aggro: 18 },
    fd_tenente: { name: 'Sombra do Rei dos Espinhos', base: 'guardiaoBrancoRio', v: 1, d: 1, speed: 2.8, aggro: 30, mini: true, esc: 1.7 },
    fd_rei: { name: 'O Rei do Vazio', base: 'cataRei', v: 1, d: 1, speed: 2.4, aggro: 34, mini: true, esc: 2.4 },
  };
  for (const [t, o] of Object.entries(TIPOS)) MOBDEF[t] = { name: o.name, base: o.base, lv: 999, hp: 1000, atk: 10, def: 0, speed: o.speed, aggro: o.aggro, xp: 0, zeny: [1, 1], respawn: 1e9, drops: [], ...(o.mini ? { mini: true } : {}) };

  // ---------------- as três fendas
  const FENDAS = [
    { zona: 'fsinos', x: 1800, nome: 'Campanário do Vazio', curto: 'Campanário', icone: '🔔', lv: 140, topo: 199, xpCorrida: 6, mob: 145, vida: 5.5e6, dano: 13000, def: 420, cor: 0x9a7aff, css: '#b89aff', musica: 'm_sinos',
      portal: { x: -46, z: 94 }, tipos: ['fd_sentinela', 'fd_eco_sino', 'fd_sineiro'], chefe: 'fd_guardiao_sino', chefeVida: 20, ajudante: 'fd_eco_sino',
      fases: [{ o: 8 }, { o: 10 }, { o: 12 }, { c: 1 }], escudos: [0.6, 0.3], mec: 'sinos', bau: { frag: 3, dourado: 1, zeny: 60000, pecas: [['anel_setimo_sino', 0.06], ['badalo_silencio', 0.06], ['grevas_sentinela_vazio', 0.06]] },
      troca: { custo: 30, pecas: ['anel_setimo_sino', 'badalo_silencio', 'grevas_sentinela_vazio'] },
      livro: 'Os sinos de Auren tocaram sozinhos no dia em que o céu rachou. O sétimo nunca parou de tocar: quem ouve a badalada fora do silêncio cai.',
      dicaChefe: 'Quando o <b>Sétimo Sino</b> for tocar, corra para um dos <b>círculos de silêncio</b> (claros no chão). Fora deles, a badalada tira mais da metade da vida. Aos 60% e aos 30% ele chama os Ecos: enquanto um Eco estiver vivo, ele fica <b>imune</b>.' },
    { zona: 'fcinzas', x: 1900, nome: 'Cidade das Cinzas', curto: 'Cidade das Cinzas', icone: '🔥', lv: 200, topo: 299, xpCorrida: 4, mob: 205, vida: 9e6, dano: 20000, def: 550, cor: 0xff7a3a, css: '#ff9a5a', musica: 'm_cinzas',
      portal: { x: -46, z: -86 }, tipos: ['fd_brasa', 'fd_eco_cinza', 'fd_queimado'], chefe: 'fd_gigante', chefeVida: 17.8, ajudante: 'fd_brasa',
      fases: [{ o: 9 }, { o: 11 }, { o: 13 }, { c: 1 }], escudos: [0.66, 0.33], mec: 'cinzas', bau: { frag: 5, dourado: 2, zeny: 100000, pecas: [['elmo_gigante_cinzas', 0.06], ['couraca_brasas', 0.06], ['manoplas_cinzas_vivas', 0.06]] },
      troca: { custo: 45, pecas: ['elmo_gigante_cinzas', 'couraca_brasas', 'manoplas_cinzas_vivas'] },
      livro: 'A cidade que o Vazio queimou ainda arde. A cinza dela gruda na pele e sufoca: só os braseiros que ainda resistem limpam quem chega perto.',
      dicaChefe: 'A <b>cinza</b> gruda em você aos poucos (veja o contador no painel): fique perto de um <b>braseiro aceso</b> para limpar. Os braseiros acesos mudam a cada 25 s. O Gigante marca o chão debaixo de você antes de pisar: <b>saia do círculo</b>. Aos 66% e aos 33% ele chama as Brasas e fica imune até todas caírem.' },
    { zona: 'ftrono', x: 2000, nome: 'Trono do Rei do Vazio', curto: 'Trono do Vazio', icone: '👑', lv: 300, topo: 399, xpCorrida: 3, mob: 305, vida: 14e6, dano: 30000, def: 700, cor: 0x7a3aff, css: '#a070ff', musica: 'm_trono',
      portal: { x: 46, z: -86 }, tipos: ['fd_sombra', 'fd_espinho', 'fd_sombra'], chefe: 'fd_rei', chefeVida: 13.6, tenente: 'fd_tenente', tenVida: 4.3, ajudante: 'fd_sombra',
      fases: [{ o: 9 }, { o: 11 }, { t: 1 }, { o: 13 }, { c: 1 }], escudos: [0.66, 0.33], mec: 'trono', bau: { frag: 8, dourado: 3, zeny: 160000, pecas: [['lamina_rei_vazio', 0.05], ['anel_setimo_sino', 0.02], ['badalo_silencio', 0.02], ['grevas_sentinela_vazio', 0.02], ['elmo_gigante_cinzas', 0.02], ['couraca_brasas', 0.02], ['manoplas_cinzas_vivas', 0.02]] },
      troca: { custo: 60, pecas: ['lamina_rei_vazio'] },
      livro: 'No fundo da última fenda está o trono vazio onde o Rei sem Nome se sentou. O que restou dele ainda governa ali, e a sombra do Rei dos Espinhos guarda a porta.',
      dicaChefe: 'A <b>Sombra do Rei dos Espinhos</b> risca uma linha de espinhos até você: saia da faixa. O <b>Rei do Vazio</b> deixa <b>poças</b> debaixo de você (não fique nelas) e dá o <b>Grito do Vazio</b> em volta dele: quando o círculo escuro aparecer, afaste-se. Aos 66% e aos 33% ele chama os Fragmentos do Vazio e fica imune.' },
  ];
  const TEMPO = 15 * 60, LIMITE = 7, R = 30;

  function criarFenda(C) {
    const M = { i: C.zona, mina: true, zona: C.zona, x: C.x, z: TZ, y: 0, r: R };
    ZONAS_EXTRA.push(M);
    if (typeof ZONES !== 'undefined') ZONES[C.zona] = { name: C.nome, music: C.musica };
    const ENTRADA = { x: M.x, z: M.z + R - 6.5 }, SAIDA_IN = { x: M.x, z: M.z + R - 1.4 };
    // saída: no Limiar, na frente do portal desta fenda (o portal da esquerda olha para +x, o da direita para -x)
    C.saida = { x: LIM.x + C.portal.x + (C.portal.x < 0 ? 18 : -18), z: LIM.z + C.portal.z };
    let run = null, leaveT = 0, saidaArmada = false;

    // ---------------- o lugar
    const g = new THREE.Group(); g.position.set(M.x, M.y, M.z); g.visible = false; scene.add(g);
    const box = (w, h, d, m, x, y, z, ry = 0) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.rotation.y = ry; o.castShadow = o.receiveShadow = true; g.add(o); return o; };
    const tema = CENARIO[C.mec](g, box, C) || {};
    const moldura = PM('pedra_templo.jpg', [1, 1], new THREE.Color(0.7, 0.66, 0.78));
    box(0.5, 3.6, 0.5, moldura, -1.5, 1.8, R - 0.8); box(0.5, 3.6, 0.5, moldura, 1.5, 1.8, R - 0.8); box(3.6, 0.5, 0.6, moldura, 0, 3.6, R - 0.8);
    const luzSaida = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 3.3), new THREE.MeshBasicMaterial({ color: 0xe8e0ff, transparent: true, opacity: 0.6, toneMapped: false, side: THREE.DoubleSide }));
    luzSaida.position.set(0, 1.65, R - 0.9); g.add(luzSaida);

    // ---------------- avisos no chão (círculos e faixas que enchem antes do golpe)
    const avisos = [];
    const DISCO = new THREE.CircleGeometry(1, 40).rotateX(-Math.PI / 2), ARO = new THREE.RingGeometry(0.93, 1, 48).rotateX(-Math.PI / 2), FAIXA = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
    function aviso(o) {   // o: { x, z, r | w,l,ang, dur, cor, fim(), manter, seguro }
      const grp = new THREE.Group(); grp.position.set(o.x, M.y + 0.07 + avisos.length * 0.002, o.z); scene.add(grp);
      const mb = new THREE.MeshBasicMaterial({ color: o.cor, transparent: true, opacity: o.seguro ? 0.28 : 0.22, depthWrite: false, toneMapped: false, side: THREE.DoubleSide });
      const mf = new THREE.MeshBasicMaterial({ color: o.cor, transparent: true, opacity: 0.45, depthWrite: false, toneMapped: false, side: THREE.DoubleSide });
      let fundo, cheio;
      if (o.w) { fundo = new THREE.Mesh(FAIXA, mb); fundo.scale.set(o.w, 1, o.l); fundo.position.z = -o.l / 2; cheio = new THREE.Mesh(FAIXA, mf); cheio.scale.set(o.w, 1, 0.01); grp.rotation.y = o.ang; }
      else { fundo = new THREE.Mesh(DISCO, mb); fundo.scale.setScalar(o.r); cheio = new THREE.Mesh(o.seguro ? ARO : DISCO, mf); cheio.scale.setScalar(o.seguro ? o.r : 0.01); }
      grp.add(fundo); grp.add(cheio);
      const a = { ...o, grp, fundo, cheio, mb, mf, t: 0 }; avisos.push(a); return a;
    }
    function tirarAviso(a) { scene.remove(a.grp); a.mb.dispose(); a.mf.dispose(); a.morto = true; }
    function avisosUpdate(dt) {
      for (const a of avisos) {
        a.t += dt; const p = Math.min(1, a.t / a.dur);
        if (a.w) { a.cheio.scale.z = Math.max(0.01, a.l * p); a.cheio.position.z = -a.l * p / 2; }
        else if (!a.seguro) a.cheio.scale.setScalar(Math.max(0.01, a.r * p));
        else a.mf.opacity = 0.5 + Math.sin(time * 10) * 0.25;
        if (a.t >= a.dur && !a.feito) { a.feito = true; if (a.fim) a.fim(a); if (!a.manter) tirarAviso(a); }
        if (a.manter && a.feito) { a.mb.opacity = 0.35 + Math.sin(time * 4 + a.x) * 0.08; if (a.t >= a.dur + a.manter) tirarAviso(a); }
      }
      for (let i = avisos.length - 1; i >= 0; i--) if (avisos[i].morto) avisos.splice(i, 1);
    }
    function limparAvisos() { for (const a of avisos) if (!a.morto) tirarAviso(a); avisos.length = 0; }
    const dentroDe = (a, x, z) => {
      if (!a.w) return Math.hypot(x - a.x, z - a.z) < a.r;
      const dx = x - a.x, dz = z - a.z, c = Math.cos(-a.ang), s = Math.sin(-a.ang), px = dx * c + dz * s, pz = -dx * s + dz * c;   // no espaço da faixa (ela vai para -z)
      return Math.abs(px) < a.w / 2 && pz <= 0 && pz >= -a.l;
    };
    // golpe da sala: tira uma parte da vida máxima (a defesa não ajuda; a esquiva do dash e a proteção de chegada, sim)
    function dor(frac, txt, leve) {
      if (P.dead || P.dashT > 0 || (P.protT && time < P.protT) || !dentroAgora()) return false;
      const mx = stats.maxHp(), dmg = Math.max(1, Math.round(mx * frac));
      P.hp -= dmg; P.hurtT = 0.2; P.sit = false;
      floater(P.x, P.y + 2, P.z, dmg, 'hurt'); if (!leve) { Audio8.sfx('ouch'); if (typeof hurtFlash === 'function') hurtFlash(frac); if (typeof breakCast === 'function') breakCast(); }
      if (txt) log(txt, 'bad');
      if (P.hp <= 0 && !(typeof Degraus !== 'undefined' && Degraus.segura())) { P.hp = 0; P.dead = true; P.deadT = typeof Res !== 'undefined' ? Res.espera() : 3; P.combo = 0; onDeath(); }
      return true;
    }
    const dentroAgora = () => inTower(P.z) && zoneOf(P.x, P.z) === C.zona;

    // ---------------- monstros
    const fatorVida = n => n > 1 ? (1 + 0.8 * (n - 1)) * 1.3 : 1;
    // papel: 'o' onda, 't' tenente, 'c' chefe, 'a' ajudante do chefe (o escudo)
    function dropsDe(papel) {
      if (papel === 'c' || papel === 't') return [];                    // o chefe paga no baú de cada um (o tenente dá só XP e coroas)
      return [['frag_fenda', papel === 'a' ? 0.12 : 0.05], ['red_g', 0.2], ['blue_m', 0.2], ['fragmento_dourado', 0.015]].filter(([id]) => ITEMS[id]);
    }
    function escalar(m, papel, n = 1) {
      const T = TIPOS[m.type] || {}, ch = papel === 'c', tn = papel === 't', ad = papel === 'a', L = C.mob + (ch ? 5 : tn ? 3 : 0);
      const hp = Math.min(1.95e8, C.vida * (T.v || 1) * (ch ? C.chefeVida : tn ? (C.tenVida || 4) : ad ? 0.6 : 1) * fatorVida(n));
      const peso = (ch ? 25 : tn ? 6 : ad ? 0.5 : 1) * (n > 1 ? 1.3 * n : 1);
      m.d = { ...m.d, lv: L, hp: Math.round(hp), atk: Math.round(C.dano * (T.d || 1) * (ch ? 1.5 : tn ? 1.3 : 1) * (n > 1 ? 1.35 : 1)), def: C.def,
        zeny: [Math.round(C.mob * 40), Math.round(C.mob * 70)], aggro: ch || tn ? 40 : 30, respawn: 1e9, drops: dropsDe(papel) };
      // XP e desconto lidos na hora da morte, pelo nível de quem está jogando (no grupo, cada um pelo seu)
      Object.defineProperty(m.d, 'xp', { get: () => Math.max(1, Math.round(xpPorPeso(C) * peso)), enumerable: true, configurable: true });
      Object.defineProperty(m.d, 'semPen', { get: () => (typeof P !== 'undefined' && P.lv || 1) <= C.topo, enumerable: true, configurable: true });
      if (ch || tn) { m.d.mini = true; if (T.esc) m.model.g.scale.multiplyScalar(T.esc); }
      m.hp = m.maxHp = m.d.hp; m.towerFloor = C.zona; m.noRespawn = true; m.masm = C.zona; m.fenda = C.zona; m.papel = papel;
      const sp = m.lab && m.lab.querySelector('span'); if (sp) sp.innerHTML = `${m.d.name} <small>Nv ${L}</small>`;
    }
    const novo = (tipo, x, z, papel, i, k) => {
      const G = run.grupo, m = spawnMob(tipo, null, { x, z }); escalar(m, papel, G.n); m.dg = G.id;   // dg: nunca chama ajudantes por conta própria (os do chefe são o escudo)
      if (!G.local) { m.nid = `${G.id}:${G.n}:${papel}:${i}:${k}`; m.dg = G.id; m.dono = Net.me; m.nx = m.x; m.nz = m.z; }
      return m;
    };
    const semear = l => { if (run.grupo.local || !l.length) return; for (let i = 0; i < l.length; i += 100) Net.send({ t: 'semente+', l: l.slice(i, i + 100).map(m => ({ id: m.nid, type: m.type, max: m.maxHp, hp: m.hp, resp: 3600, x: +m.x.toFixed(2), z: +m.z.toFixed(2) })) }); };
    const dosMeus = () => mobs.filter(m => m.fenda === C.zona);
    const vivos = () => dosMeus().filter(m => !m.dead);
    function limpar() { for (const m of dosMeus()) { m.dead = true; scene.remove(m.model.g); if (m.lab) m.lab.remove(); } mobs = mobs.filter(m => m.fenda !== C.zona); limparAvisos(); }
    function criarRemoto(o) {
      const p = String(o.id).split(':');
      if (!(run && run.grupo && !run.grupo.local && String(o.id).startsWith(run.grupo.id + ':')) || !TIPOS[o.type]) return null;   // só os da corrida em que estou
      const m = spawnMob(o.type, null, { x: o.x, z: o.z }); escalar(m, p[5], +p[4] || 1);
      m.nid = o.id; m.dg = run.grupo.id; m.dono = o.dono; m.nx = o.x; m.nz = o.z; m.hp = Math.min(m.maxHp, o.hp ?? m.maxHp);
      return m;
    }
    // as fases: ondas, o tenente e o chefe
    function iniciarFase(i) {
      const F = C.fases[i], G = run.grupo, novos = [];
      if (F.o) {
        const n = Math.round(F.o * (1 + 0.15 * (G.n - 1)));
        for (let k = 0; k < n; k++) { const a = k / n * TAU + i * 0.7, r = R * (0.3 + (k % 3) * 0.17), x = M.x + Math.sin(a) * r, z = M.z + Math.cos(a) * r * 0.85 - 3; novos.push(novo(C.tipos[k % C.tipos.length], x, z, 'o', i, k)); }
        const qual = C.fases.filter((f, j) => f.o && j <= i).length, total = C.fases.filter(f => f.o).length;
        banner(`ONDA ${qual} DE ${total}`); log(`${C.icone} <b>Onda ${qual} de ${total}:</b> ${n} criaturas saíram da fenda.`, 'bad');
      } else if (F.t) {
        novos.push(novo(C.tenente, M.x, M.z - 8, 't', i, 0));
        banner(TIPOS[C.tenente].name.toUpperCase()); Audio8.sfx('boom'); log(`☠ <b>${TIPOS[C.tenente].name}</b> guarda o caminho do trono.`, 'bad');
      } else if (F.c) {
        novos.push(novo(C.chefe, M.x, M.z - 9, 'c', i, 0));
        run.ch = Date.now(); run.e = 0;
        banner(TIPOS[C.chefe].name.toUpperCase()); Audio8.sfx('boom'); log(`☠ <b>${TIPOS[C.chefe].name}</b> acordou! ${C.dicaChefe}`, 'bad');
      }
      semear(novos);
    }
    function chamarEscudo(k, chefe) {
      const G = run.grupo, n = 4 + Math.floor((G.n - 1) / 2), novos = [];
      for (let j = 0; j < n; j++) { const a = j / n * TAU, x = chefe.x + Math.sin(a) * 5, z = chefe.z + Math.cos(a) * 5; novos.push(novo(C.ajudante, x, z, 'a', 100 + k, j)); }
      semear(novos); run.e = k + 1;
      banner('O CHEFE ESTÁ IMUNE'); Audio8.sfx('warp'); log(`🛡️ <b>${TIPOS[C.chefe].name}</b> chamou ${n} ajudantes e ficou <b>imune</b>. Derrube todos para ele voltar a sentir os golpes.`, 'bad');
    }
    const chefeVivo = () => vivos().find(m => m.papel === 'c');
    const tenenteVivo = () => vivos().find(m => m.papel === 't');

    // ---------------- entrar e sair
    // corrida aberta nesta fenda (de qualquer jogador: "o mundo é o mesmo"), lida da presença de quem conduz
    function corridaDoGrupo() {
      if (!online() || !Net.peers) return null;
      for (const r of Net.peers()) { const d = r.s && r.s.dg; if (!d || d.z !== C.zona || d.acabou || !(d.fim > Date.now() + 15000)) continue; return { ...d, nome: r.n }; }
      return null;
    }
    const outroDentro = () => online() && Net.peers().some(r => r.z != null && r.x != null && inTower(r.z) && zoneOf(r.x, r.z) === C.zona);
    const semana = () => Math.floor((Date.now() / 864e5 + 3) / 7);
    function usadas() { const s = P.dgSemana; return s && s.w === semana() ? (s[C.zona] || 0) : 0; }
    const restam = () => Math.max(0, LIMITE - usadas());
    function gastar() { if (!P.dgSemana || P.dgSemana.w !== semana()) P.dgSemana = { w: semana() }; P.dgSemana[C.zona] = (P.dgSemana[C.zona] || 0) + 1; }
    const salvo = () => { const s = P.fendaRun && P.fendaRun[C.zona]; return s && !s.acabou && s.fim > Date.now() + 15000 ? s : null; };
    function guardar() {
      if (!run || !run.grupo) return;
      P.fendaRun = P.fendaRun || {};
      P.fendaRun[C.zona] = { id: run.grupo.id, n: run.grupo.n, fim: Math.round(Date.now() + (run.fim - time) * 1000), f: run.f, ch: run.ch || 0, e: run.e || 0, acabou: !!run.acabou, local: !!run.grupo.local };
    }
    function entrar(modo, _dif, aceito) {
      const Lmin = nivelMin(C);
      if (P.lv < Lmin) { log(`${C.icone} O <b>${C.nome}</b> é para o nível ${Lmin} em diante.`, 'bad'); Audio8.sfx('miss'); return; }
      if (P.dead) return;
      const doGrupo = corridaDoGrupo(), meu = salvo();
      let grupo = null, f = -1, fimMs = Date.now() + TEMPO * 1000, ch = 0, e = 0, gasta = true;
      if (doGrupo) {                                                    // entra na corrida que já está lá dentro
        grupo = { id: doGrupo.id, n: doGrupo.n || 1, host: false, de: doGrupo.nome }; f = doGrupo.f ?? -1; fimMs = doGrupo.fim; ch = doGrupo.ch || 0; e = doGrupo.e || 0;
        if (meu && meu.id === doGrupo.id) gasta = false;                // já estava nela (morreu ou recarregou): não gasta outra entrada
      } else if (meu && (!meu.local || !online())) {                    // a sua corrida ainda está de pé: continua de onde parou
        grupo = { id: meu.id, n: meu.n || 1, host: true, local: meu.local && !online(), retomada: true }; f = meu.f; fimMs = meu.fim; ch = meu.ch; e = meu.e; gasta = false;
        if (grupo.local) { ch = 0; e = 0; }   // sem internet os monstros não ficam guardados: a fase em que parou começa de novo (refazer)
      }
      if (gasta && !restam()) { log(`${C.icone} Você já entrou <b>${LIMITE} vezes</b> no <b>${C.nome}</b> esta semana. Ele abre de novo na <b>segunda-feira</b>.`, 'bad'); Audio8.sfx('miss'); return; }
      if (!grupo) {
        const me8 = String((online() && Net.me) || 'x').slice(0, 8).replace(/[:~]/g, '');
        if (modo === 'grupo') {
          const M_ = typeof Grupo !== 'undefined' ? Grupo.membros() : [];
          if (!P.grupo || !M_.length || !online()) { log(`${C.icone} Para ir em grupo, monte um grupo no 👥 (2 a 6 pessoas, todos on-line).`, 'bad'); Audio8.sfx('miss'); return; }
          if (!aceito && Grupo.pedirMasmorra) { Grupo.pedirMasmorra({ z: C.zona, nome: C.nome, dif: C.lv, comecar: () => entrar(modo, _dif, true) }); return; }   // todos do grupo precisam aceitar
          grupo = { id: `dg:cata:*L${C.zona}~${me8}:${Date.now().toString(36)}`, n: Math.min(6, M_.length + 1), host: true };
        } else if (online()) grupo = { id: `dg:cata:*L${C.zona}~${me8}:${Date.now().toString(36)}`, n: 1, host: true, aberta: true };
        else grupo = { id: `local:${C.zona}:${Date.now().toString(36)}`, n: 1, host: true, local: true };
      }
      if (typeof autoStop === 'function') autoStop('');
      limpar();
      P.x = ENTRADA.x; P.z = ENTRADA.z; P.y = M.y; P.face = Math.PI; camS.yaw = 0; camS.x = P.x; camS.z = P.z; camS.y = P.y; camS.dist = Math.min(camS.dist || 9, 12);
      P.protT = time + 3; Audio8.sfx('warp'); leaveT = 1.5; saidaArmada = false;
      if (gasta) { gastar(); log(`${C.icone} Entradas no ${C.nome} esta semana: <b>${usadas()} de ${LIMITE}</b>.`, 'sys'); }
      run = { f, fim: time + (fimMs - Date.now()) / 1000, espera: grupo.host ? (grupo.retomada ? 5 : 3) : 0, acabou: false, grupo, ch, e, refazer: !!(grupo.local && grupo.retomada && f >= 0), cinza: 0, cinzaT: 0, mecT: {}, chegou: time };
      guardar(); try { save(); } catch (er) { }
      banner(`${C.icone} ${C.nome.toUpperCase()}${grupo.n > 1 ? ' · EM GRUPO' : ''}`);
      if (grupo.retomada) log(`${C.icone} Você voltou para a sua corrida no <b>${C.nome}</b>: o relógio continuou andando.`, 'gold');
      else if (!grupo.host) log(`🌍 Você entrou na corrida de <b>${grupo.de}</b> no ${C.nome}: todos aqui dentro veem e enfrentam os mesmos monstros.`, 'gold');
      else log(`${C.icone} <b>${C.nome}</b> (Nv ${C.lv}): <i>${C.livro}</i> Você tem <b>${TEMPO / 60} minutos</b>. No fim, o chefe guarda um <b>baú só seu</b>.`, 'gold');
      if (!grupo.local && (!grupo.host || grupo.retomada)) Net.send({ t: 'dgver', pref: grupo.id + ':' });   // pede os monstros que já estão lá dentro
      if (grupo.host && grupo.n > 1 && !grupo.retomada) log(`👥 <b>Corrida em grupo (${grupo.n} pessoas):</b> monstros mais fortes e em maior número. Seus companheiros entram pelo mesmo portal.`, 'gold');
      hud(true);
    }
    // o servidor apaga os monstros da corrida: só quando ela acabou (limpa ou o tempo passou) e não ficou mais ninguém
    function fimGrupo(forcar) { if (run && run.grupo && !run.grupo.local && run.grupo.host && online() && (forcar || !outroDentro())) Net.send({ t: 'dgfim', pref: run.grupo.id + ':' }); }
    function sair(msg, fimDeVez) {
      guardar(); if (fimDeVez) { fimGrupo(true); if (P.fendaRun) delete P.fendaRun[C.zona]; }
      limpar(); run = null; hud(false);
      { const q = pontoLivre(C.saida.x, C.saida.z) || C.saida; P.x = q.x; P.z = q.z; } P.y = groundY(P.x, P.z); P.face = C.portal.x < 0 ? -Math.PI / 2 : Math.PI / 2; camS.yaw = 0; Audio8.sfx('warp'); leaveT = 1.5;
      if (msg) log(msg, 'sys');
    }
    const hudEl = (() => { const d = document.createElement('div'); d.id = C.zona + '-hud'; d.className = 'masm-hud hidden'; document.body.appendChild(d); return d; })();
    function hud(on) { hudEl.classList.toggle('hidden', !on); }

    // ---------------- o baú do chefe (de cada um, uma vez por corrida)
    function premiar() {
      const id = run.grupo.id; P.fendaBau = P.fendaBau || {}; if (P.fendaBau[C.zona] === id) return; P.fendaBau[C.zona] = id;
      const B = C.bau, ganhou = [];
      const dar = (it, n) => { if (!ITEMS[it] || n <= 0) return; P.inv[it] = (P.inv[it] || 0) + n; ganhou.push(`${typeof icoTxt === 'function' ? icoTxt(it) : ITEMS[it].ic} ${ITEMS[it].name}${n > 1 ? ' ×' + n : ''}`); };
      dar('frag_fenda', B.frag); dar('fragmento_dourado', B.dourado); dar('red_g', 3); dar('blue_m', 3);
      const bonus = typeof Eventos !== 'undefined' && Eventos.mult ? Eventos.mult('drop') : 1;
      for (const [it, ch] of B.pecas) if (Math.random() < ch * bonus) dar(it, 1);
      const zeny = Math.round(B.zeny * (0.9 + Math.random() * 0.2)); P.zeny += zeny;
      if (typeof Tarefas !== 'undefined') Tarefas.evento('masmorra');
      Audio8.sfx('level'); burst(new THREE.Vector3(P.x, P.y + 1.2, P.z), C.cor, 50, 6, 1.2);
      banner(`🎁 BAÚ DO ${C.curto.toUpperCase()}`);
      log(`🎁 <b>Baú do ${C.nome}</b> (só seu): ${ganhou.join(', ')} e <b>${num(zeny)} cr</b>.`, 'gold');
      if (ganhou.some(t => /Anel do Sétimo|Badalo|Grevas da Sentinela|Elmo do Gigante|Couraça das Brasas|Manoplas das Cinzas|Lâmina do Rei/.test(t))) log('🌀 <b>Peça do Conjunto do Vazio!</b> Veja na 🎒 mochila.', 'gold');
      guardar(); try { save(); } catch (er) { }
    }

    // ---------------- as mecânicas de cada chefe (cada jogo cuida só do próprio herói; o relógio é o da corrida)
    const T0 = () => run.ch || Date.now();
    const ciclo = (per, desde) => Math.floor((Date.now() - desde) / per);
    function mecanicas(dt) {
      const ch = chefeVivo(), tn = tenenteVivo(), seed = run.grupo.id, Mt = run.mecT;
      if (C.mec === 'sinos' && ch && run.ch) {
        const baixo = ch.hp / ch.maxHp < 0.4, k = ciclo(14000, run.ch);
        if (k >= 1 && Mt.sino !== k) {
          Mt.sino = k; const n = baixo ? 2 : 3, r = baixo ? 2.6 : 3.2, seguros = [];
          for (let j = 0; j < n; j++) { const a = hash(seed + ':s' + k + ':' + j) * TAU, rr = 6 + hash(seed + ':r' + k + ':' + j) * (R - 12); seguros.push(aviso({ x: M.x + Math.sin(a) * rr, z: M.z + Math.cos(a) * rr, r, dur: 3.5, cor: 0xe8f4ff, seguro: true })); }
          aviso({ x: M.x, z: M.z, r: R - 0.5, dur: 3.5, cor: 0x9a6aff, fim: () => { if (!seguros.some(s => dentroDe(s, P.x, P.z))) dor(0.55, '🔔 <b>A badalada do Sétimo Sino</b> pegou você fora do silêncio.'); Audio8.sfx('boom'); if (typeof shake === 'function') shake(0.4); } });
          log('🔔 O <b>Sétimo Sino</b> vai tocar: entre num <b>círculo de silêncio</b>!', 'bad'); Audio8.sfx('warp');
        }
      }
      if (C.mec === 'cinzas') {
        // braseiros acesos: 2 de 6, trocam a cada 25 s (iguais para todos: vêm do nome da corrida)
        const kb = ciclo(25000, run.t0 || (run.t0 = parseInt(seed.split(':').pop(), 36) || Date.now()))   /* a hora em que a corrida começou está no nome dela: igual para todos */, a0 = Math.floor(hash(seed + ':b' + kb) * 6), a1 = (a0 + 2 + Math.floor(hash(seed + ':c' + kb) * 3)) % 6;
        if (tema.acender) tema.acender([a0, a1]);
        const perto = [a0, a1].some(i => { const b = tema.brasas[i]; return Math.hypot(P.x - (M.x + b.x), P.z - (M.z + b.z)) < 5; });
        if (run.f >= 0 && !run.acabou && !P.dead) {
          if (perto) { if (run.cinza > 0) { run.cinza = 0; floater(P.x, P.y + 2.2, P.z, 'Cinza limpa', 'heal'); } run.cinzaT = 0; }
          else if ((run.cinzaT += dt) >= 3) { run.cinzaT = 0; run.cinza = Math.min(10, run.cinza + 1); if (run.cinza >= 10) { dor(0.4, '🔥 <b>A cinza sufocou você.</b> Fique perto de um braseiro aceso para limpar.'); run.cinza = 4; } }
          if (run.cinza > 0 && (run.cinzaDot = (run.cinzaDot || 0) + dt) >= 1) { run.cinzaDot = 0; dor(run.cinza * 0.0025, '', true); }
        }
        if (ch && run.ch) { const k = ciclo(9000, run.ch); if (k >= 1 && Mt.pisao !== k) { Mt.pisao = k; const x = P.x, z = P.z; if (typeof Criaturas3D !== 'undefined') Criaturas3D.punho(x, z, 3, 2.2); aviso({ x, z, r: 3, dur: 2.2, cor: 0xff5a2a, fim: a => { if (dentroDe(a, P.x, P.z)) dor(0.45, '💥 O <b>punho do Gigante</b> caiu em cima de você.'); Audio8.sfx('boom'); } }); } }
      }
      if (C.mec === 'trono') {
        if (tn && Math.hypot(tn.x - P.x, tn.z - P.z) < 35) {
          const k = ciclo(8000, run.tT || (run.tT = Date.now()));
          if (k >= 1 && Mt.esp !== k) { Mt.esp = k; const ang = Math.atan2(-(P.x - tn.x), -(P.z - tn.z)); aviso({ x: tn.x, z: tn.z, w: 3, l: 26, ang, dur: 2, cor: 0xb040ff, fim: a => { if (dentroDe(a, P.x, P.z)) dor(0.5, '🌹 A <b>linha de espinhos</b> rasgou você.'); } }); }
        }
        if (ch && run.ch) {
          const rap = ch.hp / ch.maxHp < 0.15 ? 0.7 : 1;
          const kp = ciclo(6000 * rap, run.ch); if (kp >= 1 && Mt.poca !== kp && !P.dead) { Mt.poca = kp; aviso({ x: P.x, z: P.z, r: 2.4, dur: 1.5, cor: 0x5a1aa0, manter: 24, poca: true }); }
          const kg = ciclo(20000 * rap, run.ch); if (kg >= 1 && Mt.grito !== kg) { Mt.grito = kg; aviso({ x: ch.x, z: ch.z, r: 11, dur: 3, cor: 0x2a0050, fim: a => { if (dentroDe(a, P.x, P.z)) dor(0.7, '👑 O <b>Grito do Vazio</b> pegou você perto do Rei.'); Audio8.sfx('boom'); if (typeof shake === 'function') shake(0.5); } }); log('👑 O Rei do Vazio vai <b>gritar</b>: afaste-se dele!', 'bad'); }
        }
        // poças: 5% da vida a cada meio segundo em cima de uma
        if ((run.pocaT = (run.pocaT || 0) + dt) >= 0.5) { run.pocaT = 0; if (avisos.some(a => a.poca && a.feito && !a.morto && dentroDe(a, P.x, P.z))) dor(0.05, '', true); }
      }
    }

    // ---------------- o laço
    function update(dt) {
      leaveT -= dt;
      const dentro = dentroAgora();
      g.visible = dentro;                                                // fora dela tudo some (as luzes pesavam no mapa todo)
      if (!dentro) { if (run) { guardar(); if (run.acabou) fimGrupo(); limpar(); run = null; hud(false); } return; }
      if (tema.update) tema.update(dt);
      brilhoArco(luzSaida);
      if (!run) run = { f: C.fases.length, fim: time + 1, espera: 0, acabou: true, grupo: { id: 'fim', n: 1, host: false, local: true }, mecT: {} };   // voltou de outro jeito: só a saída
      const G = run.grupo;
      if (!G.host && !run.acabou && !G.local) {                          // companheiro: segue o relógio e as fases de quem conduz
        const h = corridaDoGrupo();
        if (h && h.id === G.id) { run.f = h.f; run.ch = h.ch || run.ch; run.e = h.e || 0; run.fim = time + (h.fim - Date.now()) / 1000; G.vistoT = time; if (h.acabou) run.acabou = true; }
        else {
          const sem = time - (G.vistoT || run.chegou);
          // quem conduzia saiu ou caiu: o de menor número entre os que estão aqui dentro passa a conduzir
          if (sem > 6) { const ids = [String(Net.me), ...Net.peers().filter(r => r.z != null && inTower(r.z) && zoneOf(r.x, r.z) === C.zona).map(r => String(r.peer))].sort();
            if (ids[0] === String(Net.me)) { G.host = true; run.espera = 2; log('👥 Quem conduzia a corrida saiu: o seu jogo continua daqui. Ninguém perde nada.', 'sys'); } }
          if (!G.host && sem > 25) { run.acabou = true; log('👥 A corrida acabou (ninguém mais conduz). Saia pelo arco de luz.', 'sys'); }
        }
      }
      // o chefe fica imune enquanto um ajudante dele estiver vivo
      const ch = chefeVivo(); if (ch) ch.invul = vivos().some(m => m.papel === 'a');
      const falta = run.fim - time, v = vivos().length;
      // o baú: o chefe caiu de verdade (golpe, não "sumiu")
      if (run.chefeM && run.chefeM.dead && (run.chefeM.danoPor !== undefined || !run.chefeM.nid) && !run.pago) { run.pago = true; premiar(); }   // caído na hora também ganha: o baú vai direto para a mochila
      if (ch && run.chefeM !== ch) { run.chefeM = ch; run.pago = false; }
      if (!run.acabou) mecanicas(dt);
      avisosUpdate(dt);
      // painel
      const bb = document.getElementById('bossbar'), bv = bb && !bb.classList.contains('hidden') ? bb.getBoundingClientRect() : null;
      hudEl.style.top = bv && bv.height ? (bv.bottom + 6) + 'px' : '';
      const F = C.fases[run.f], fase = run.acabou ? '' : !F ? 'preparando' : F.c ? TIPOS[C.chefe].name.replace(/^O /, '') : F.t ? 'Tenente' : `Onda ${C.fases.filter((f, j) => f.o && j <= run.f).length}/${C.fases.filter(f => f.o).length}`;
      const extra = C.mec === 'cinzas' && run.cinza ? ` · <b class="${run.cinza >= 7 ? 'pouco' : ''}">🔥 cinza ${run.cinza}/10</b>` : ch && ch.invul ? ' · 🛡️ chefe imune' : '';
      hudEl.innerHTML = run.acabou ? `${C.icone} ${C.nome}: limpo · saia pelo arco de luz` : `${C.icone} ${fase} · 👾 ${v} · <b class="${falta < 60 ? 'pouco' : ''}">⏳ ${mmss(falta)}</b>${extra}`;
      if (!run.acabou && falta <= 0 && !P.dead) { Audio8.sfx('boom'); sair(`💥 <b>A fenda se fechou!</b> Você foi jogado de volta ao Limiar com o que já tinha pegado.`, true); return; }
      if (G.host && !run.acabou && !P.dead && time - run.chegou > (G.retomada ? 4 : 0)) {
        // escudo do chefe (60/30% ou 66/33%)
        if (ch && !ch.invul && run.e < C.escudos.length && ch.hp / ch.maxHp <= C.escudos[run.e]) chamarEscudo(run.e, ch);
        else if (v === 0 && run.refazer && (run.espera -= dt) <= 0) { run.refazer = false; iniciarFase(run.f); run.espera = 2.5; }
        else if (v === 0 && (run.espera -= dt) <= 0) {
          const atual = C.fases[run.f];
          if (atual && atual.c) { run.acabou = true; fimGrupo(); Audio8.sfx('level'); banner(`${C.nome.toUpperCase()}: LIMPO!`); log(`✨ <b>${C.nome} limpo!</b> Saia pelo arco de luz.`, 'gold'); }
          else if (run.f + 1 < C.fases.length) { run.f++; iniciarFase(run.f); run.espera = 2.5; guardar(); }
        }
      }
      if ((run.guardT = (run.guardT || 0) - dt) <= 0) { run.guardT = 1; if (G.id !== 'fim') guardar(); }
      const dS = Math.hypot(P.x - SAIDA_IN.x, P.z - SAIDA_IN.z); if (dS > 4) saidaArmada = true;
      if (leaveT <= 0 && saidaArmada && !P.dead && dS < 1.6) sair(run.acabou ? `${C.icone} Você saiu do ${C.nome}.` : `${C.icone} Você saiu do ${C.nome}. A corrida continua: entre pelo portal de novo até o tempo acabar (não gasta outra entrada).`, run.acabou);
    }
    function minimap(mg) {
      const W = mg.canvas.width, H = mg.canvas.height; mg.fillStyle = '#120c1c'; mg.fillRect(0, 0, W, H);
      // a sala, você, os monstros e os círculos de aviso
      const s = Math.min(W, H) / (2 * R + 6), cx = W / 2, cz = H / 2;
      mg.strokeStyle = C.css; mg.lineWidth = 2; mg.beginPath(); mg.arc(cx, cz, R * s, 0, TAU); mg.stroke();
      for (const a of avisos) if (!a.morto && !a.w) { mg.fillStyle = a.seguro ? 'rgba(230,240,255,.5)' : 'rgba(160,80,255,.25)'; mg.beginPath(); mg.arc(cx + (a.x - M.x) * s, cz + (a.z - M.z) * s, Math.max(2, a.r * s), 0, TAU); mg.fill(); }
      if (tema.brasas && tema.acesos) for (const i of tema.acesos) { const b = tema.brasas[i]; mg.fillStyle = '#ffb040'; mg.beginPath(); mg.arc(cx + b.x * s, cz + b.z * s, 4, 0, TAU); mg.fill(); }
      for (const m of vivos()) { mg.fillStyle = m.papel === 'c' || m.papel === 't' ? '#ff4040' : '#ff9a9a'; mg.beginPath(); mg.arc(cx + (m.x - M.x) * s, cz + (m.z - M.z) * s, m.papel === 'c' ? 5 : 2.5, 0, TAU); mg.fill(); }
      mg.fillStyle = '#fff'; mg.beginPath(); mg.arc(cx + (P.x - M.x) * s, cz + (P.z - M.z) * s, 3.5, 0, TAU); mg.fill();
      mg.fillStyle = '#e8e0ff'; mg.fillRect(cx - 4, cz + (R - 1) * s - 2, 8, 4);
      mg.textAlign = 'center'; mg.fillStyle = C.css; mg.font = 'bold 12px Georgia'; mg.fillText(`${C.icone} ${C.curto}`, W / 2, 14);
      if (run && !run.acabou) { mg.fillStyle = '#e6d8f8'; mg.font = 'bold 11px sans-serif'; mg.fillText(`⏳ ${mmss(run.fim - time)}`, W / 2, H - 6); }
      mg.textAlign = 'left';
    }
    // o que vai na presença de quem conduz (os outros leem)
    function pres() { const G = run && run.grupo; return G && G.host && !G.local && G.id !== 'fim' ? { id: G.id, z: C.zona, n: G.n, dif: C.lv, fim: Math.round(Date.now() + (run.fim - time) * 1000), f: run.f, ch: run.ch || 0, e: run.e || 0, onda: run.f, chefe: !!(C.fases[run.f] && C.fases[run.f].c), acabou: !!run.acabou } : null; }
    const api = { C, update, minimap, entrar, sair, criarRemoto, pres, corridaDoGrupo, restam, limite: LIMITE, saida: C.saida, nivelMin: () => nivelMin(C), get correndo() { return !!(run && !run.acabou); }, get _run() { return run; } };
    MASMORRAS[C.zona] = api;
    return api;
  }

  // ---------------- cenários (feitos para o jogo)
  const fogoTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), r = x.createRadialGradient(32, 40, 2, 32, 36, 30); r.addColorStop(0, 'rgba(255,250,220,1)'); r.addColorStop(0.35, 'rgba(255,255,255,.85)'); r.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = r; x.fillRect(0, 0, 64, 64); const t = new THREE.CanvasTexture(c); return t; })();
  const fogo = (cor, w, h) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: fogoTex, color: cor, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); s.scale.set(w, h, 1); return s; };
  function base(g, o) {   // chão, parede, teto e luz
    const chao = new THREE.Mesh(new THREE.CircleGeometry(R + 1, 56).rotateX(-Math.PI / 2), PM(o.tex || 'pedra_templo.jpg', [10, 10], o.corChao)); chao.receiveShadow = true; g.add(chao);
    const parede = new THREE.Mesh(new THREE.CylinderGeometry(R + 0.6, R + 3, o.alt || 12, 40, 1, true), PM('pedra.jpg', [12, 2], o.corParede, { side: THREE.BackSide, emissive: new THREE.Color(o.corParede).multiplyScalar(0.25) })); parede.position.y = (o.alt || 12) / 2; g.add(parede);
    const teto = new THREE.Mesh(new THREE.CircleGeometry(R + 3, 40).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: o.corTeto })); teto.position.y = o.alt || 12; g.add(teto);
    g.add(new LuzC(o.luzCeu, o.luzChao, o.luzK || 1.0));
    const pl = new LuzP(o.luz, 1.4, R * 2.4, 1.2); pl.position.set(0, 9, -4); g.add(pl);
    // rachaduras do Vazio no chão (riscos que brilham)
    const rm = new THREE.MeshBasicMaterial({ color: o.racha, toneMapped: false });
    for (let k = 0; k < 14; k++) { const a = k * 2.399, r = 5 + (k * 7.3) % (R - 8), l = 2 + (k % 4); const b = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.03, l), rm); b.position.set(Math.sin(a) * r, 0.03, Math.cos(a) * r); b.rotation.y = a * 1.7; g.add(b); }
    return { pl, rm };
  }
  const CENARIO = {
    // 🔔 Campanário do Vazio: torres de sino quebradas em volta, sinos pendurados e o Sétimo Sino enorme no meio
    sinos(g, box) {
      const b0 = base(g, { corChao: 0x8a8098, corParede: 0x4a3e5a, corTeto: 0x0a0814, luzCeu: 0x9a8ac0, luzChao: 0x1a1024, luz: 0xa080ff, racha: 0xb090ff, alt: 14 });
      const pedra = PM('pedra_templo.jpg', [1, 3], new THREE.Color(0.62, 0.58, 0.7)), madeira = PM('madeira.jpg', [1, 1], new THREE.Color(0.5, 0.38, 0.3));
      const bronze = new THREE.MeshPhongMaterial({ color: 0x9a7a40, specular: 0xffe0a0, shininess: 70, emissive: 0x1a1208 });
      const sinoG = new THREE.LatheGeometry([[0, 1.25], [0.25, 1.22], [0.42, 1.0], [0.48, 0.6], [0.6, 0.2], [0.78, 0.02], [0.8, 0]].map(([r, y]) => new THREE.Vector2(r, y)), 24);
      const sinos = [];
      for (let k = 0; k < 6; k++) {
        const a = k / 6 * TAU + 0.3, r = R - 4.5, x = Math.sin(a) * r, z = Math.cos(a) * r;
        if (Math.abs(x) < 4 && z > 0) continue;                        // o lado da saída fica livre
        box(1.4, 10, 1.4, pedra, x + Math.cos(a) * 2, 5, z - Math.sin(a) * 2); box(1.4, 10, 1.4, pedra, x - Math.cos(a) * 2, 5, z + Math.sin(a) * 2);
        box(5.4, 0.6, 0.8, madeira, x, 10, z, a);
        const piv = new THREE.Group(); piv.position.set(x, 9.7, z); g.add(piv);
        const s = new THREE.Mesh(sinoG, bronze); s.scale.setScalar(1.6); s.position.y = -2.1; s.castShadow = true; piv.add(s); sinos.push(piv);
        addOb(M0(g).x + x + Math.cos(a) * 2, M0(g).z + z - Math.sin(a) * 2, 1.1); addOb(M0(g).x + x - Math.cos(a) * 2, M0(g).z + z + Math.sin(a) * 2, 1.1);
      }
      const grande = new THREE.Group(); grande.position.set(0, 12.6, -6); g.add(grande);
      const sg = new THREE.Mesh(sinoG, bronze); sg.scale.setScalar(4.2); sg.position.y = -5.4; grande.add(sg);
      const aro = new THREE.Mesh(new THREE.TorusGeometry(3.6, 0.08, 6, 48), new THREE.MeshBasicMaterial({ color: 0xb090ff, toneMapped: false })); aro.rotation.x = Math.PI / 2; aro.position.y = -5.3; grande.add(aro);
      return { update() { const t = time; sinos.forEach((s, i) => { s.rotation.z = Math.sin(t * 1.3 + i) * 0.18; }); grande.rotation.z = Math.sin(t * 0.6) * 0.05; b0.rm.color.setHSL(0.72, 0.9, 0.62 + Math.sin(t * 2) * 0.1); } };
    },
    // 🔥 Cidade das Cinzas: casas queimadas, seis braseiros (dois acesos por vez) e cinza caindo
    cinzas(g, box) {
      const b0 = base(g, { tex: 'terra.jpg', corChao: 0x6a605a, corParede: 0x3a2e2a, corTeto: 0x140806, luzCeu: 0xc08a6a, luzChao: 0x2a1008, luz: 0xff7a3a, racha: 0xff7a3a, alt: 13 });
      const carv = PM('pedra.jpg', [1, 1], new THREE.Color(0.32, 0.27, 0.25)), pedra = PM('pedra_templo.jpg', [1, 2], new THREE.Color(0.55, 0.48, 0.44));
      for (let k = 0; k < 6; k++) {   // ruínas entre os braseiros
        const a = (k + 0.5) / 6 * TAU, r = R - 5, x = Math.sin(a) * r, z = Math.cos(a) * r; if (Math.abs(x) < 5 && z > 0) continue;
        box(5, 3.5 + (k % 3), 0.7, carv, x, 1.8, z, a + Math.PI / 2); box(0.7, 2.4, 3, carv, x + Math.cos(a) * 2.2, 1.2, z - Math.sin(a) * 2.2, a + Math.PI / 2);
        addOb(M0(g).x + x, M0(g).z + z, 2.2);
      }
      const brasas = [], tigelaM = new THREE.MeshPhongMaterial({ color: 0x4a3a30, emissive: 0x000000 });
      for (let k = 0; k < 6; k++) {
        const a = k / 6 * TAU, x = Math.sin(a) * 17, z = Math.cos(a) * 17;
        box(0.7, 1.6, 0.7, pedra, x, 0.8, z);
        const tig = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 0.55, 0.6, 14), tigelaM.clone()); tig.position.set(x, 1.9, z); g.add(tig);
        const f = fogo(0xff8a3a, 2.4, 3.2); f.position.set(x, 3.1, z); f.visible = false; g.add(f);
        const chao = new THREE.Mesh(new THREE.RingGeometry(4.6, 5, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffa040, transparent: true, opacity: 0.0, depthWrite: false, toneMapped: false })); chao.position.set(x, 0.05, z); g.add(chao);
        brasas.push({ x, z, tig, f, chao }); addOb(M0(g).x + x, M0(g).z + z, 0.9);
      }
      const l1 = new LuzP(0xff8a3a, 1.6, 22, 1.5), l2 = l1.clone(); g.add(l1); g.add(l2);
      // cinza caindo
      const n = 260, pos = new Float32Array(n * 3); for (let i = 0; i < n; i++) { pos[i * 3] = (Math.random() - 0.5) * 2 * R; pos[i * 3 + 1] = Math.random() * 12; pos[i * 3 + 2] = (Math.random() - 0.5) * 2 * R; }
      const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      const cinza = new THREE.Points(pg, new THREE.PointsMaterial({ color: 0xb0a8a0, size: 0.12, transparent: true, opacity: 0.8, depthWrite: false })); g.add(cinza);
      const T = { brasas, acesos: [], acender(l) {
        if (T.acesos[0] === l[0] && T.acesos[1] === l[1]) return; T.acesos = l;
        brasas.forEach((b, i) => { const on = l.includes(i); b.f.visible = on; b.tig.material.emissive.setHex(on ? 0x6a2a08 : 0x000000); b.chao.material.opacity = on ? 0.55 : 0; });
        const A = brasas[l[0]], B = brasas[l[1]]; l1.position.set(A.x, 4, A.z); l2.position.set(B.x, 4, B.z);
      }, update(dt) { const p = pg.attributes.position; for (let i = 0; i < n; i++) { let y = p.getY(i) - dt * 0.6; if (y < 0) y = 12; p.setY(i, y); } p.needsUpdate = true; for (const b of brasas) if (b.f.visible) b.f.material.opacity = 0.75 + Math.sin(time * 12 + b.x) * 0.2; b0.rm.color.setHSL(0.06, 1, 0.5 + Math.sin(time * 3) * 0.1); } };
      T.acender([0, 3]);
      return T;
    },
    // 👑 Trono do Rei do Vazio: chão negro, espinhos na parede e o trono no fundo
    trono(g, box) {
      const b0 = base(g, { tex: 'pedra.jpg', corChao: 0x3a3442, corParede: 0x1e1826, corTeto: 0x06040a, luzCeu: 0x7a6a9a, luzChao: 0x10081a, luz: 0x8a4aff, racha: 0x9a5aff, alt: 15, luzK: 0.9 });
      const obs = new THREE.MeshPhongMaterial({ color: 0x1a1620, specular: 0x8a7aa8, shininess: 60 }), ouro = new THREE.MeshPhongMaterial({ color: 0xc8a050, specular: 0xfff0c0, shininess: 80 });
      // o trono
      box(9, 1, 6, obs, 0, 0.5, -R + 4); box(9.6, 0.15, 6.4, ouro, 0, 1.05, -R + 4);
      box(4, 1.4, 3, obs, 0, 1.8, -R + 3.4); box(4, 7, 0.8, obs, 0, 4.6, -R + 2.1); box(0.7, 2.6, 3, obs, -2.2, 2.7, -R + 3.4); box(0.7, 2.6, 3, obs, 2.2, 2.7, -R + 3.4);
      for (const sx of [-1, 0, 1]) { const c = new THREE.Mesh(new THREE.ConeGeometry(0.45, 2.4, 6), ouro); c.position.set(sx * 1.4, 9.2 - Math.abs(sx) * 0.6, -R + 2.1); g.add(c); }
      addOb(M0(g).x, M0(g).z - R + 4, 4.4);
      // espinhos negros na parede
      const espG = new THREE.ConeGeometry(0.6, 5, 5), esp = new THREE.InstancedMesh(espG, obs, 36), dm = new THREE.Object3D();
      for (let k = 0; k < 36; k++) { const a = k / 36 * TAU, r = R - 0.8; dm.position.set(Math.sin(a) * r, 1.6 + (k % 3), Math.cos(a) * r); dm.rotation.set(0.9 + (k % 2) * 0.3, a, 0); dm.rotation.x = -(0.8 + (k % 2) * 0.3); dm.lookAt(0, 2 + (k % 3), 0); dm.rotateX(Math.PI / 2); dm.updateMatrix(); esp.setMatrixAt(k, dm.matrix); }
      g.add(esp);
      const coroa = fogo(0x9a5aff, 4, 4); coroa.position.set(0, 10.5, -R + 2.6); g.add(coroa);
      return { update() { coroa.material.opacity = 0.6 + Math.sin(time * 3) * 0.25; b0.rm.color.setHSL(0.76, 0.9, 0.55 + Math.sin(time * 1.6) * 0.12); } };
    },
  };
  // posição do mundo do grupo da fenda (os cenários marcam obstáculos com addOb, que é no mundo)
  function M0(g) { return g.position; }

  const lista = FENDAS.map(criarFenda);
  // ---------------- troca de Fragmentos do Vazio (o pregoeiro troca: ninguém fica sem a peça por azar)
  function trocar(zona, voltar) {
    const F = MASMORRAS[zona]; if (!F) return; const C = F.C, tem = (P.inv.frag_fenda || 0);
    dialog(`🌀 Troca de Fragmentos do Vazio`, `Cada corrida no ${C.nome} dá <b>${C.bau.frag} 🌀 Fragmentos do Vazio</b> no baú do chefe (e às vezes os monstros soltam um). Junte <b>${C.troca.custo}</b> para trocar por uma peça daqui. Você tem <b>${tem}</b>.`, [
      ...C.troca.pecas.filter(id => ITEMS[id]).map(id => { const I = ITEMS[id]; return { label: `${tem >= C.troca.custo ? '🔁' : '🔒'} ${I.ic} ${I.name} — ${C.troca.custo} 🌀`, fn: () => {
        if ((P.inv.frag_fenda || 0) < C.troca.custo) { log(`🌀 Faltam <b>${C.troca.custo - (P.inv.frag_fenda || 0)}</b> Fragmentos do Vazio.`, 'bad'); Audio8.sfx('miss'); return true; }
        P.inv.frag_fenda -= C.troca.custo; P.inv[id] = (P.inv[id] || 0) + 1; try { save(); } catch (e) { } Audio8.sfx('level'); log(`🌀 Você trocou ${C.troca.custo} Fragmentos do Vazio por <b>${I.name}</b>.`, 'gold'); } }; }),
      { label: 'Voltar', fn: () => { if (voltar) voltar(); return true; } }]);
  }
  return { lista, FENDAS, TIPOS, trocar, criarRemoto: o => { const z = String(String(o.id).split(':')[2] || '').slice(2).split('~')[0]; return MASMORRAS[z] && MASMORRAS[z].C ? MASMORRAS[z].criarRemoto(o) : null; } };
})();
