// =====================================================================
//  Masmorras "escape" (criadas para o jogo, não estão no livro): uma caverna
//  fora do mapa, 3 ondas de monstros do seu nível e um chefe no fim, contra o
//  relógio. Dá para ir SOZINHO ou EM GRUPO (até 6): no grupo os monstros são
//  os mesmos para todos (o servidor divide a vida, como nos mapas abertos), são
//  mais fortes e mais numerosos, e o saque é bem maior. O mesmo molde serve para:
//  - Mina da Forja (Ferreiro Doran): 🔶 Minério Rúnico, 🔷 Pedra de Têmpera e o 🔰 Selo da Forja;
//  - Cripta das Cartas (Cartomante Zaíra, cartas.js): 🧩 Fragmentos Arcanos e, raramente, uma Carta Arcana.
// =====================================================================
'use strict';
// ---------------- níveis de dificuldade das masmorras (compartilhado: Mina, Cripta e Templo)
// lv = nível mínimo do personagem; mob = nível dos monstros; saque = multiplicador dos drops e do baú
const DIFS = [
  { n: 1, lv: 20, mob: 20, saque: 1, nome: 'Aprendiz' },
  { n: 2, lv: 50, mob: 50, saque: 1.6, nome: 'Veterano' },
  { n: 3, lv: 80, mob: 80, saque: 2.4, nome: 'Mestre' },
  { n: 4, lv: 110, mob: 110, saque: 3.4, nome: 'Lendário' },
  { n: 5, lv: 150, mob: 150, saque: 4.8, nome: 'Impossível' },
];
function escolherNivel(titulo, fn) {
  dialog(`${titulo} · escolha o nível`, 'Quanto mais alto o nível, mais fortes os monstros e <b>maior o saque</b>. O 🏆 recorde mostra em que nível você fez (nível mais alto fica na frente).', [
    ...DIFS.map(d => ({ label: `${P.lv >= d.lv ? '⚔️' : '🔒'} Nível ${d.n} · ${d.nome} — Nv ${d.lv}+ · saque ×${d.saque}`, fn: () => { if (P.lv < d.lv) { log(`🔒 O nível ${d.n} é para o nível ${d.lv} em diante.`, 'bad'); Audio8.sfx('miss'); return true; } fn(d.n); } })),
    { label: 'Cancelar' }]);
}
function criarMasmorra(C) {
  const M = C.lugar, R = M.r, ONDAS = C.ondas, TEMPO = C.tempo;
  const ENTRADA = { x: M.x, z: M.z + R - 6.5 };                        // chegada: bem longe do arco da saída (antes caía em cima dele e já saía)
  let run = null, leaveT = 0, saidaArmada = false;                   // o arco só leva para fora depois que você se afastou dele

  // ---------------- a caverna (paredes, chão, teto e o arco de luz da saída); o resto vem do tema
  const g = new THREE.Group(); g.position.set(M.x, M.y, M.z); scene.add(g);
  /* 24/12: a sala é do ateliê (masmorras_pecas.js) e só é montada na primeira visita; a saída é um portal como os dos mapas */
  let S = null, semCeu = false;
  function montaSala() {
    if (S) return; S = C.sala(R); g.add(S.G); for (const [x, z, r] of S.obs) addOb(M.x + x, M.z + z, r);
    const a = new THREE.Group(); a.position.set(0, 0, R - 0.9); a.rotation.y = Math.PI; a.scale.setScalar(0.52); g.add(a); a.add(Casas3D.peca('portal_reino', o => Portais.PECA.arco(o, 'reino'), {}, [12, 11, 5])); const v = Portais.veu(C.corSaida || 0xfff0c0, 'reino'); v.material.uniforms.tJ.value = Portais.janela('reino'); a.add(v, Portais.ares(C.corSaida || 0xfff0c0, false)); Casas3D.agora(a);
    if (typeof Caminho !== 'undefined' && Caminho.esquece) Caminho.esquece();
  }
  const SAIDA_IN = { x: M.x, z: M.z + R - 1.4 };

  // ---------------- monstros: do seu nível, das espécies dos mapas perto desse nível
  const BASE = () => Object.keys(MOBDEF).filter(t => { const d = MOBDEF[t]; return !d.boss && !d.mini && !d.world && !d.alfa && !d.field && !d.terra && d.drops && t !== 'fungolino'; });
  function escolher(L) { return BASE().map(t => [t, Math.abs(MOBDEF[t].lv - L)]).sort((a, b) => a[1] - b[1]).slice(0, 4).map(x => x[0]); }
  // ---------------- 5 níveis de dificuldade (pedido do Rone): o nível dos monstros é o do nível escolhido,
  // e o saque cresce junto. Vale para a Mina e a Cripta (e o Templo tem os mesmos níveis).
  const nivel = () => run && run.dif ? DIFS[run.dif - 1].mob : Math.max(10, Math.min(100, P.lv));
  // grupo de n pessoas: vida x(1 + 0,8 por pessoa a mais) e x1,3; ataque x1,35; chefe ainda x1,5; XP e saque multiplicados
  const fatorVida = n => n > 1 ? (1 + 0.8 * (n - 1)) * 1.3 : 1;
  function multNivel(l) { const k = run && run.dif ? DIFS[run.dif - 1].saque : 1; if (k <= 1) return l; const out = []; for (const [id, ch] of l) { let c = ch * k; while (c >= 1) { out.push([id, 1]); c -= 1; } if (c > 0.01) out.push([id, c]); } return out; }
  /* g = gente de verdade: bot não multiplica o saque (31/12, bots.js) */
  function multDrops(l, n, g = n) { if (n <= 1) return l; const k = 1.6 * g, out = []; for (const [id, ch] of l) { let c = ch * k; while (c >= 1) { out.push([id, 1]); c -= 1; } if (c > 0.01) out.push([id, c]); } return out; }
  function escalar(m, L, chefe, n = 1) {
    const gente = run && run.grupo && run.grupo.g || n;
    const d0 = m.d, kf = L / d0.lv, xp = typeof Tower !== 'undefined' && Tower.xpCampo ? Tower.xpCampo(L) : d0.xp;
    m.d = { ...d0, lv: L, hp: Math.round(d0.hp * Math.pow(kf, 1.6) * (chefe ? 14 : 1) * fatorVida(n) * (chefe && n > 1 ? 1.5 : 1)), atk: Math.round(d0.atk * kf * (chefe ? 1.4 : 1) * (n > 1 ? 1.35 : 1)), def: Math.round(d0.def * kf), xp: Math.round(xp * (chefe ? 6 : 0.7) * (n > 1 ? 1.3 * n : 1)),
      zeny: [Math.round(d0.zeny[0] * kf), Math.round(d0.zeny[1] * kf)], aggro: 30, respawn: 1e9, drops: multNivel(multDrops(C.drops(chefe), n, gente)) };
    if (chefe) { m.d.name = C.chefeNome; m.d.mini = true; if (C.corpo && typeof Criaturas3D !== 'undefined') Criaturas3D.vestir(m, ...C.corpo); m.model.g.scale.multiplyScalar(1.6); }
    m.hp = m.maxHp = m.d.hp; m.towerFloor = C.zona; m.noRespawn = true; m.masm = C.zona;
    const sp = m.lab.querySelector('span'); if (sp) sp.innerHTML = `${m.d.name} <small>Nv ${L}</small>`;
  }
  // grupo: os monstros nascem no jogo de quem começou e vão para o servidor com um nome que diz tudo:
  // dg:<zona>:<grupo>:<corrida>:<nível>:<tamanho do grupo>:<chefe 0/1>:<onda>:<número>
  const novoDg = (tipo, x, z, L, chefeF, i, k) => {
    const G = run.grupo, id = `${G.id}:${L}:${G.n}:${chefeF ? 1 : 0}:${i}:${k}`, m = spawnMob(tipo, null, { x, z });
    escalar(m, L, chefeF, G.n); m.nid = id; m.dg = G.id; m.dono = Net.me; m.nx = m.x; m.nz = m.z; return m;
  };
  const semear = l => { for (let i = 0; i < l.length; i += 100) Net.send({ t: 'semente+', l: l.slice(i, i + 100).map(m => ({ id: m.nid, type: m.type, max: m.maxHp, hp: m.hp, resp: 3600, x: +m.x.toFixed(2), z: +m.z.toFixed(2) })) }); };
  function onda(i) {
    const L = nivel(), tipos = escolher(L), G = run.grupo, n = G ? Math.round(ONDAS[i] * (1 + 0.15 * (G.n - 1))) : ONDAS[i], novos = [];
    for (let k = 0; k < n; k++) {
      const a = k / n * TAU + i, r = R * (0.35 + (k % 3) * 0.18), x0 = M.x + Math.sin(a) * r, z0 = M.z + Math.cos(a) * r * 0.85 - 2, { x, z } = blocked(x0, z0, 0.9) ? pontoLivre(x0, z0) : { x: x0, z: z0 };   /* nunca nasce dentro de um móvel */
      if (G) novos.push(novoDg(tipos[k % tipos.length], x, z, L, false, i, k)); else escalar(spawnMob(tipos[k % tipos.length], null, { x, z }), L, false);
    }
    if (G) semear(novos);
    banner(`ONDA ${i + 1} DE ${ONDAS.length}`);
    log(`${C.icone} <b>Onda ${i + 1} de ${ONDAS.length}:</b> ${n} criaturas ${C.txtOnda || 'saíram das rachaduras'}.`, 'bad');
  }
  function chefe() {
    const L = nivel() + 3;
    if (run.grupo) semear([novoDg(escolher(L)[0], M.x, M.z - 6, L, true, 9, 0)]);
    else escalar(spawnMob(escolher(L)[0], null, { x: M.x, z: M.z - 6 }), L, true);
    banner(C.chefeNome.toUpperCase()); Audio8.sfx('boom'); log(C.msgChefe, 'bad');
  }
  const vivos = () => mobs.filter(m => m.masm === C.zona && !m.dead);
  function limpar() { for (const m of mobs.filter(m => m.masm === C.zona)) { m.dead = true; scene.remove(m.model.g); m.lab.remove(); } mobs = mobs.filter(m => m.masm !== C.zona); }
  // monstro do grupo que nasceu no jogo de outro companheiro (chega pelo servidor)
  function criarRemoto(o) {
    const p = o.id.split(':'); if (p[1] !== C.zona || !(run && run.grupo && o.id.startsWith(run.grupo.id + ':'))) return null;   // só os da corrida em que estou
    const m = spawnMob(o.type, null, { x: o.x, z: o.z }); escalar(m, +p[4], p[6] === '1', +p[5]);
    m.nid = o.id; m.dg = p.slice(0, 4).join(':'); m.dono = o.dono; m.nx = o.x; m.nz = o.z; m.hp = Math.min(m.maxHp, o.hp ?? m.maxHp);
    return m;
  }

  // ---------------- entrar e sair
  // corrida do grupo que um companheiro começou (lida da presença dele)
  // 🌍 qualquer corrida aberta nesta masmorra (de qualquer jogador, com grupo ou sem: "o mundo é o mesmo", pedido do Rone)
  function corridaDoGrupo() {
    if (typeof Net === 'undefined' || !Net.connected || !Net.peers) return null;
    for (const r of Net.peers()) { const g = r.s && r.s.dg; if (!g || g.z !== C.zona || g.acabou || !(g.fim > Date.now() + 15000)) continue; const gp = String(g.id).split(':')[2] || '';
      if (gp.startsWith('*') || (P.grupo && gp === P.grupo)) return { ...g, nome: r.n }; }
    return null;
  }
  // limite por semana (a semana vira na segunda-feira): cada entrada conta, sozinho ou em grupo
  const semana = () => Math.floor((Date.now() / 864e5 + 3) / 7);
  function usadas() { const s = P.dgSemana; return s && s.w === semana() ? (s[C.zona] || 0) : 0; }
  const restam = () => C.limite ? Math.max(0, C.limite - usadas()) : 99;
  function gastar() { if (!P.dgSemana || P.dgSemana.w !== semana()) P.dgSemana = { w: semana() }; P.dgSemana[C.zona] = (P.dgSemana[C.zona] || 0) + 1; try { save(); } catch (e) { } }
  function entrar(modo, dif, aceito) {
    // escolhe o nível de dificuldade (quem entra na corrida do grupo usa o nível que o companheiro escolheu)
    const doGrupo = corridaDoGrupo();
    if (doGrupo) dif = doGrupo.dif || 1;
    if (!dif) { setTimeout(() => escolherNivel(C.icone + ' ' + C.nome, k => entrar(modo, k)), 40); return; }
    if (P.lv < DIFS[dif - 1].lv) { log(doGrupo ? `${C.icone} <b>${doGrupo.nome}</b> está lá dentro no <b>nível ${dif}</b>, que é para o nível ${DIFS[dif - 1].lv} em diante. Espere a corrida acabar (todos veem os mesmos monstros).` : `${C.icone} O <b>nível ${dif}</b> da ${C.nome} é para o nível ${DIFS[dif - 1].lv} em diante.`, 'bad'); Audio8.sfx('miss'); return; }
    if (C.minLv && P.lv < C.minLv) { log(`${C.icone} A <b>${C.nome}</b> é para o nível ${C.minLv} em diante.`, 'bad'); Audio8.sfx('miss'); return; }
    if (!restam()) { log(`${C.icone} Você já entrou <b>${C.limite} vezes</b> na <b>${C.nome}</b> esta semana. Ela abre de novo na <b>segunda-feira</b>.`, 'bad'); Audio8.sfx('miss'); return; }
    let grupo = null;
    const outra = doGrupo;
    if (outra) grupo = { id: outra.id, n: outra.n, g: outra.g, host: false, fimMs: outra.fim, de: outra.nome };   // entra na corrida que já está lá dentro
    else if (modo !== 'grupo' && typeof Net !== 'undefined' && Net.connected) grupo = { id: `dg:${C.zona}:*${String(Net.me || 'x').slice(0, 8)}:${Date.now().toString(36)}`, n: 1, host: true, fimMs: Date.now() + TEMPO * 1000, aberta: true };
    else if (modo === 'grupo') {
      {
        /* 31/12: abre a tela do grupo para chamar gente ou bots; dali a pessoa entra (grupo.js, montar) */
        if (!aceito) { Grupo.montar({ z: C.zona, nome: C.nome, dif, comecar: () => entrar(modo, dif, true) }); return; }
        const F = Grupo.forca(); if (F.n < 2 || !Net.connected) { log(`${C.icone} Para ir em grupo são precisos 2 ou mais: chame gente ou bots.`, 'bad'); Audio8.sfx('miss'); return; }
        grupo = { id: `dg:${C.zona}:*${P.grupo || 'b' + String(Net.me || 'x').slice(0, 8)}:${Date.now().toString(36)}`, n: F.n, g: F.g, host: true, fimMs: Date.now() + TEMPO * 1000 };
      }
    }
    if (typeof autoStop === 'function') autoStop('');
    limpar(); montaSala();
    P.x = ENTRADA.x; P.z = ENTRADA.z; P.y = M.y; P.face = Math.PI; camS.yaw = 0; camS.x = P.x; camS.z = P.z; camS.y = P.y; camS.dist = Math.min(camS.dist || 9, 11);
    P.protT = time + 3; Audio8.sfx('warp'); leaveT = 1.5; saidaArmada = false;
    if (typeof Ranking !== 'undefined') Ranking.comecar(C.zona, dif);
    gastar(); if (C.limite) log(`${C.icone} Entradas na ${C.nome} esta semana: <b>${usadas()} de ${C.limite}</b>.`, 'sys');
    run = { onda: -1, fim: time + (grupo ? (grupo.fimMs - Date.now()) / 1000 : TEMPO), espera: 3, chefe: false, acabou: false, grupo, dif };
    banner(`${C.icone} ${C.nome.toUpperCase()} · NÍVEL ${dif}${grupo ? ' · EM GRUPO' : ''}`); log(C.msgEntrar(TEMPO, ONDAS.length), 'gold');
    if (grupo && !grupo.host && typeof Net !== 'undefined') Net.send({ t: 'dgver', pref: grupo.id + ':' });   // pede os monstros que já estão lá dentro
    if (grupo && !grupo.aberta) log(grupo.host ? `👥 <b>Corrida em grupo (${grupo.n} no grupo):</b> monstros mais fortes e em maior número, saque maior para cada pessoa.${grupo.g > 1 ? ' Seus companheiros entram falando com o mesmo NPC.' : ''}` : `🌍 Você entrou na corrida de <b>${grupo.de}</b>: todos aqui dentro veem e enfrentam os mesmos monstros.`, 'gold');
    if (grupo && grupo.host && grupo.n > grupo.g && typeof Bots !== 'undefined') Bots.entra(C.zona, grupo.n - grupo.g);   /* 🤖 */
    hud(true);
  }
  function fimGrupo() { if (run && run.grupo && run.grupo.host && Net.connected) Net.send({ t: 'dgfim', pref: run.grupo.id + ':' }); }
  function sair(msg) {
    if (typeof Ranking !== 'undefined') Ranking.cancelar(C.zona);
    fimGrupo(); limpar(); run = null; hud(false);
    { const q = pontoLivre(C.saida.x, C.saida.z); P.x = q.x; P.z = q.z; } P.y = groundY(P.x, P.z); P.face = 0; camS.yaw = Math.PI; Audio8.sfx('warp'); leaveT = 1.5;
    if (msg) log(msg, 'sys');
  }
  const hudEl = (() => { const d = document.createElement('div'); d.id = C.zona + '-hud'; d.className = 'masm-hud hidden'; document.body.appendChild(d); return d; })();
  function hud(on) { hudEl.classList.toggle('hidden', !on); }
  const mmss = s => { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };

  function update(dt) {
    leaveT -= dt;
    const dentro = inTower(P.z) && zoneOf(P.x, P.z) === C.zona;
    if (dentro) { montaSala(); Cata3D.U.uT.value = time % 1000; if (S.update) S.update(dt); const A = S.ar; sun.intensity = A.sol; hemi.intensity = A.ceu; hemi.color.setHex(A.corCeu); hemi.groundColor.setHex(A.corChao); scene.fog.color.setHex(A.nevoa); scene.fog.near = A.perto; scene.fog.far = A.longe; renderer.setClearColor(scene.fog.color, 1); if (sky.visible) { sky.visible = false; semCeu = true; } } else if (semCeu) { sky.visible = true; semCeu = false; }   /* o ar de cada sala */
    g.visible = dentro;                                                 // fora dela a caverna some: as luzes dela pesavam no mapa todo (o jogo travava)
    if (!dentro) { if (run) { fimGrupo(); limpar(); run = null; hud(false); } return; }
    if (!run) run = { onda: ONDAS.length, fim: time + 1, espera: 0, chefe: true, acabou: true };   // voltou de outro jeito (asa, morte): só a saída
    const G = run.grupo;
    if (G && !G.host) {                                                // companheiro: segue o relógio e as ondas de quem começou
      const h = corridaDoGrupo();
      if (h && h.id === G.id) { run.onda = h.onda; run.chefe = h.chefe; run.fim = time + (h.fim - Date.now()) / 1000; G.vistoT = time; }
      else if (time - (G.vistoT || time) > 8 || (!h && !G.vistoT)) { if (run.chefe && vivos().length === 0 && typeof Ranking !== 'undefined') Ranking.terminar(C.zona); run.acabou = true; G.host = null; log('👥 A corrida do grupo acabou (quem começou saiu ou a masmorra foi limpa). Saia pelo arco de luz.', 'sys'); }
    }
    const falta = run.fim - time, v = vivos().length;
    // com a barra de vida de um chefe na tela, o painel desce para baixo dela (antes ficava por cima do HP do chefe)
    const bb = document.getElementById('bossbar'), bv = bb && !bb.classList.contains('hidden') ? bb.getBoundingClientRect() : null;
    hudEl.style.top = bv && bv.height ? (bv.bottom + 6) + 'px' : '';
    hudEl.innerHTML = run.acabou ? `${C.icone} ${C.nome}: limpa · saia pelo arco de luz` : `${C.icone} ${run.chefe ? C.chefeCurto : 'Onda ' + Math.max(1, run.onda + 1) + '/' + ONDAS.length} · 👾 ${v} · <b class="${falta < 60 ? 'pouco' : ''}">⏳ ${mmss(falta)}</b>`;
    if (!run.acabou && falta <= 0 && !P.dead) { Audio8.sfx('boom'); sair(C.msgDesabou); return; }
    if (G && !G.host) { /* as ondas vêm do jogo de quem começou */ }
    else if (!run.acabou && !P.dead && v === 0 && (run.espera -= dt) <= 0) {
      if (run.chefe) { run.acabou = true; fimGrupo(); if (typeof Ranking !== 'undefined') Ranking.terminar(C.zona); Audio8.sfx('level'); banner(`${C.nome.toUpperCase()}: LIMPA!`); log(C.msgLimpa, 'gold'); }
      else if (run.onda + 1 < ONDAS.length) { run.onda++; onda(run.onda); run.espera = 2.5; }
      else { run.chefe = true; chefe(); run.espera = 2.5; }
    }
    const dSaida = Math.hypot(P.x - SAIDA_IN.x, P.z - SAIDA_IN.z); if (dSaida > 4) saidaArmada = true;
    if (leaveT <= 0 && saidaArmada && !P.dead && dSaida < 1.6) sair(run.acabou ? `${C.icone} Você saiu da ${C.nome}.` : `${C.icone} Você saiu da ${C.nome} antes do fim (os monstros que sobraram ficaram lá).`);
  }
  function minimap(mg) {
    const W = mg.canvas.width, H = mg.canvas.height; mg.fillStyle = C.corMapa || '#1c1410'; mg.fillRect(0, 0, W, H);
    mg.textAlign = 'center'; mg.fillStyle = C.corTitulo || '#ffb060'; mg.font = 'bold 13px Georgia'; mg.fillText(`${C.icone} ${C.nome}`, W / 2, H / 2 - 18);
    mg.fillStyle = '#e6d8c8'; mg.font = 'bold 12px sans-serif';
    if (run && !run.acabou) mg.fillText(`⏳ ${mmss(run.fim - time)}`, W / 2, H / 2 + 4);
    mg.font = '11px sans-serif'; mg.fillStyle = '#c8b8a8'; mg.fillText(run && run.acabou ? 'limpa' : run && run.chefe ? C.chefeCurto : run ? `onda ${Math.max(1, run.onda + 1)} de ${ONDAS.length}` : '', W / 2, H / 2 + 22); mg.textAlign = 'left';
  }
  // o que vai na presença de quem começou a corrida em grupo (os companheiros leem)
  function pres() { const G = run && run.grupo; return G && G.host ? { id: G.id, z: C.zona, n: G.n, g: G.g, dif: run.dif, fim: Math.round(Date.now() + (run.fim - time) * 1000), onda: run.onda, chefe: run.chefe, acabou: run.acabou } : null; }
  const api = { update, minimap, entrar, sair, criarRemoto, pres, corridaDoGrupo, restam, limite: C.limite, saida: C.saida, get correndo() { return !!(run && !run.acabou); } };
  MASMORRAS[C.zona] = api;
  return api;
}

// presença: a corrida em grupo que eu comecei (uma de cada vez)
function dgPres() { for (const k in MASMORRAS) { const p = typeof MASMORRAS[k].pres === 'function' ? MASMORRAS[k].pres() : null; if (p) return { dg: p }; } return { dg: null }; }   // (se quebrar aqui, a presença inteira para de ir)
// monstro "dg:..." que chegou do servidor: só cria se for do meu grupo e da masmorra certa
function dgCriar(o) { const z = String(o.id).split(':')[1]; if (String(o.id).startsWith('dg:cata:*t')) return typeof Terras !== 'undefined' ? Terras.criarRemoto(o) : null;   /* 🗺️ as terras de longe (terras.js) */ if (String(o.id).startsWith('dg:cata:*C')) { if (typeof CarmesimInvasao !== 'undefined' && CarmesimInvasao) CarmesimInvasao.rede('cria', o); return null; }   /* ⚔️ invasão da fortaleza carmesim */ if (String(o.id).startsWith('dg:cata:*D')) return typeof Devorador !== 'undefined' ? Devorador.criarRemoto(o) : null;   /* 🌑 Noite Vermelha */ if (z === 'cata' && String(String(o.id).split(':')[2] || '').startsWith('*L')) return typeof Fendas !== 'undefined' && Fendas ? Fendas.criarRemoto(o) : null;   /* 🌀 Fendas do Vazio (fendas.js) */ if (z === 'torre') return typeof Tower !== 'undefined' ? Tower.criarRemoto(o) : null; return MASMORRAS[z] ? MASMORRAS[z].criarRemoto(o) : null; }

// ---------------- Mina da Forja (Ferreiro Doran): materiais do refino
const Minas = criarMasmorra({
  zona: 'minas', lugar: MINA, nome: 'Mina da Forja', icone: '⛏️', tempo: 8 * 60, ondas: [10, 12, 14], limite: 5,   // 5 por semana
  saida: { x: VIL.x - 15, z: VIL.z - 4 },                              // ao lado da forja do Doran, em Solmira
  chefeNome: 'Capataz da Mina', chefeCurto: 'Capataz',
  drops: chefe => chefe ? [['minerio', 1], ['minerio', 1], ['minerio', 1], ['minerio', 0.6], ['tempera', 1], ['tempera', 1], ['tempera', 1], ['tempera', 0.6], ['selo_forja', 0.3], ['red', 1]]
    : [['minerio', 0.45], ['tempera', 0.45], ['red', 0.15], ['blue', 0.1]],
  msgEntrar: (t, n) => `⛏️ <b>Mina da Forja:</b> você tem <b>${t / 60} minutos</b> para vencer ${n} ondas e o Capataz antes que a mina desabe. Os monstros soltam 🔶 <b>Minério Rúnico</b> e 🔷 <b>Pedra de Têmpera</b>. Pegue tudo do chão!`,
  msgChefe: '☠ O <b>Capataz da Mina</b> acordou! Ele carrega muito minério e, às vezes, o 🔰 <b>Selo da Forja Eterna</b>.',
  msgLimpa: '✨ <b>Mina limpa!</b> Pegue o que caiu e saia pelo arco de luz. Para descer de novo, fale com o Doran.',
  msgDesabou: '💥 <b>A mina desabou!</b> Você escapou a tempo, com o que já tinha pegado. Fale com o Doran para descer de novo.',
  corSaida: 0xffc070, sala: R => Masmorra3D.mina(R), corpo: ['soldado', 2.5, { sat: .8, tom: [1.15, .92, .78], bri: [1.8, 1.0, .5], borda: [.95, .38, .08] }],   /* o Capataz: pedra e brasa, quatro braços */
});
