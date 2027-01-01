// =====================================================================
//  O Verme Colossal: o chefe do Fundo do Abismo do Cisma (o contrário da
//  Torre: lá em cima dorme o Kravenox; aqui embaixo, o Verme).
//  - Acorda de 15 em 15 dias, no domingo às 20h, e fica 2 horas acordado. São os domingos SEM a Batalha das
//    Facções (31/12, o Rone: "Sim" para separar os dois; antes caíam sempre no mesmo domingo, na mesma hora).
//  - O Fundo tem 8 buracos. Ele sai de um, ataca e mergulha; a terra treme
//    (círculo vermelho) no buraco por onde vai sair de novo. Debaixo da terra
//    ele é imune: corra até o próximo buraco.
//  - A vida é a mesma para todos, contada em segundos de luta (Forca.coletivo, igual ao Primeiro Silêncio): TEMPO segundos de um herói comum
//    sozinho, do nível que for. Só ganha o prêmio quem lutou pelo menos MINIMO segundos. (01/01/2027: eram 4 milhões de vida fixa, que um herói
//    comum do 300 tirava em 3 segundos mesmo com o escudo fechado)
// =====================================================================
'use strict';
const Verme = (() => {
  const REF = new Date(2027, 0, 10, 20, 0, 0).getTime();   // domingo, 10/01/2027, 20h, e daí de 14 em 14 dias (até 20/12 a conta saía de 22/11/2026)
  const CICLO = 14 * 864e5, JANELA = 2 * 3600e3, TEMPO = 450, MINIMO = 45, luta = Forca.coletivo({ campo: 'vermeDmg', rede: 'vd', cheia: () => TEMPO, gente: .6 }); let redeT = 0;
  const forced = () => /verme/i.test(location.hash);
  const ciclo = (t = Date.now()) => Math.floor((t - REF) / CICLO);
  const inicio = c => REF + c * CICLO;
  const acordado = (t = Date.now()) => forced() || (t >= REF && t - inicio(ciclo(t)) < JANELA);
  function proximo(t = Date.now()) { let c = ciclo(t); if (t >= inicio(c)) c++; return inicio(c < 0 ? 0 : c); }
  /* para a Agenda (agenda.js): os despertares entre dois instantes */
  function ocasioes(a, b) { const L = []; for (let c = Math.max(0, ciclo(a)); inicio(c) < b; c++) if (inicio(c) + JANELA > a) L.push({ t0: inicio(c), t1: inicio(c) + JANELA, caiu: c === ciclo() && acordado() && mortoNesteCiclo() }); return L; }
  /* o nome do ciclo é a data dele. Era o número (0, 1, 2, 3...): com a data nova, quem ainda estivesse na versão velha em 03/01 gravaria o 3 e
     ficaria sem o prêmio de 10/01. Data nunca repete, mesmo que o dia mude outra vez */
  const cicloId = () => { if (forced()) return 'teste'; const d = new Date(inicio(ciclo())); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
  const fmtData = ms => new Date(ms).toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: '2-digit' });
  const fundo = () => FL(AB_FUNDO);
  const naArena = () => inTower(P.z) && Tower.floor === AB_FUNDO;

  /* o Escudo do Abismo saiu em 01/01/2027, pelo mesmo motivo do Escudo do Cisma (kravenox.js). Embaixo da barra fica quanto falta lutar para ganhar o prêmio */
  let nArena = 1, nT = 0;
  const txtLuta = () => { const fl = Math.ceil(MINIMO - luta.lutou()), gt = nArena > 1 ? ` · ${nArena} lutando aqui` : ''; return fl > 0 ? `Lute mais <b>${fl} s</b> para ganhar o prêmio${gt}` : `Seu prêmio está garantido quando ele cair${gt}`; };
  // ---------------- os 8 buracos do Fundo
  const BUR = [{ x: 0, z: 0 }, ...Array.from({ length: 7 }, (_, k) => ({ x: Math.sin(k / 7 * TAU) * 17, z: Math.cos(k / 7 * TAU) * 17 }))];
  let buracos = null;
  function construirBuracos() {
    const F = fundo(), g = new THREE.Group(); g.position.set(F.x, F.y + 0.05, F.z); scene.add(g);
    const preto = new THREE.MeshBasicMaterial({ color: 0x050203 }), rocha = new THREE.MeshLambertMaterial({ color: 0x2a1a16, flatShading: true });
    for (const b of BUR) {
      const d = new THREE.Mesh(new THREE.CircleGeometry(3.3, 28).rotateX(-Math.PI / 2), preto); d.position.set(b.x, 0.02, b.z); g.add(d);
      const t = new THREE.Mesh(new THREE.TorusGeometry(3.5, 0.6, 6, 22).rotateX(Math.PI / 2), rocha); t.position.set(b.x, 0.1, b.z); t.scale.y = 0.6; g.add(t);
      for (let k = 0; k < 6; k++) { const a = k / 6 * TAU + b.x, p = new THREE.Mesh(new THREE.DodecahedronGeometry(rand(0.5, 1.1), 0), rocha); p.position.set(b.x + Math.sin(a) * 4.3, 0.3, b.z + Math.cos(a) * 4.3); p.rotation.set(rand(0, 3), rand(0, 3), 0); g.add(p); }
    }
    buracos = g;
  }

  // ---------------- o desenho: um verme enorme saindo da terra (anéis, placas, boca redonda cheia de dentes)
  function modelo(r) {   /* 22/12: refeito em cima da carta pintada (chefes3d.js): placas de rocha, espinhos e a bocarra que abre */
    const g = r.g, b = new THREE.Group(), { sk, O, N, Y } = Chefes3D.verme(); b.add(sk); g.add(b); r.b = b; sk.frustumCulled = false; g.addEventListener('removed', () => sk.skeleton.dispose());
    const gomos = Array.from({ length: N }, (_, i) => O['s' + i]);
    r.anim = (m, t) => {
      Pintura3D.pisca(sk, m); const sobe = m.sobe ?? 1, sw = m.swing || 0, bote = Math.sin(Math.min(1, sw) * Math.PI), furia = m.hp < m.maxHp * 0.4 ? 1.5 : 1; b.position.y = -(N * 1.25 + 5) * (1 - sobe);
      const cx = i => Math.sin(t * 1.6 * furia + i * 0.45) * i * 0.07, cz = i => Math.cos(t * 1.2 * furia + i * 0.4) * i * 0.05 + Math.pow(i / N, 2.4) * (1.4 + bote * 4.2);   /* o corpo ondula e a parte de cima se curva para a frente no bote */
      const cy = i => i * 1.25 - Math.pow(i / N, 3) * bote * 3.2;
      for (let i = 0; i < N; i++) { const q = gomos[i]; q.position.set(cx(i), cy(i), cz(i)); q.rotation.set(Math.atan2(cz(i + 1) - cz(Math.max(0, i - 1)), i ? 2.5 : 1.25) * 0.9, 0, -Math.atan2(cx(i + 1) - cx(Math.max(0, i - 1)), i ? 2.5 : 1.25) * 0.9); }
      O.cab.position.set(cx(N), cy(N) + 0.6, cz(N)); O.cab.rotation.set(0.28 + bote * 0.75 + Math.sin(t * 0.9) * 0.06, Math.sin(t * 0.7) * 0.16, 0);
      O.mand.rotation.x = 0.32 + Math.max(0, Math.sin(t * 1.5 * furia)) * 0.18 + bote * 0.5;
    };
    r.mats = []; r.m3 = true; r.h = Y + 2.4;
    return r;
  }

  // ---------------- círculos de aviso (a terra treme, o ácido cai)
  const circGeo = new THREE.CircleGeometry(1, 32).rotateX(-Math.PI / 2), anelGeo = new THREE.RingGeometry(0.94, 1, 40).rotateX(-Math.PI / 2);
  let avisos = [];
  function aviso(x, z, r, t, mult, cor = 0xff3010) {
    const y = groundY(x, z) + 0.12;
    const fill = new THREE.Mesh(circGeo, new THREE.MeshBasicMaterial({ color: cor, transparent: true, opacity: 0.12, depthWrite: false })); fill.position.set(x, y, z); fill.scale.set(0.01, 1, 0.01);
    const edge = new THREE.Mesh(anelGeo, new THREE.MeshBasicMaterial({ color: cor, transparent: true, opacity: 0.9, depthWrite: false })); edge.position.set(x, y + 0.01, z); edge.scale.set(r, 1, r);
    scene.add(fill, edge); avisos.push({ x, z, r, t, max: t, mult, fill, edge });
  }
  function tickAvisos(dt) {
    for (const a of avisos) {
      a.t -= dt; const k = 1 - a.t / a.max; a.fill.scale.set(a.r * k, 1, a.r * k); a.fill.material.opacity = 0.12 + k * 0.35;
      if (a.t <= 0) {
        a.fim = true; scene.remove(a.fill, a.edge);
        burst(new THREE.Vector3(a.x, groundY(a.x, a.z) + 0.5, a.z), 0xff6020, 24, a.r * 1.4, 0.8); ring(a.x, a.z, a.r, 0xff6020, 0.5);
        if (naArena()) Audio8.sfx('boom');
        if (boss && naArena() && Math.hypot(P.x - a.x, P.z - a.z) < a.r) hurtPlayer(boss, a.mult);
      }
    }
    avisos = avisos.filter(a => !a.fim);
  }
  function limparAvisos() { for (const a of avisos) scene.remove(a.fill, a.edge); avisos = []; }

  // ---------------- a IA: sai, ataca, mergulha, a terra treme, sai em outro buraco
  let boss = null, checkT = 0, ultimoAviso = '';
  function alvoPerto(m) { let best = null, bd = 1e9; const lista = [{ x: P.x, z: P.z, eu: true }, ...((typeof Net !== 'undefined' && Net.peers) ? Net.peers().filter(r => inTower(r.z) && Math.hypot(r.x - fundo().x, r.z - fundo().z) < 45) : [])]; for (const o of lista) { const d = Math.hypot(o.x - m.x, o.z - m.z); if (d < bd) { bd = d; best = o; } } return best; }
  function ai(m, dt) {
    const F = fundo(); m.atkCd = 9;                                      // nada do ataque comum: só os golpes daqui
    m.est = m.est || 'sobe'; m.estT = (m.estT ?? 1.4) - dt;
    const furioso = m.hp < m.maxHp * 0.4;
    if (!m.furiaDita && furioso) { m.furiaDita = true; if (naArena()) { banner('🐛 O VERME ENFURECEU 🐛'); log('🔥 <b>O Verme enfureceu!</b> Sai e mergulha mais rápido, cospe mais ácido e chama mais crias.', 'bad'); Audio8.sfx('boom'); if (typeof TREMOR !== 'undefined') TREMOR = 1.2; } }
    if (m.est === 'sobe') { m.invul = true; m.sobe = Math.min(1, (m.sobe || 0) + dt / 1.2); if (m.estT <= 0) { m.est = 'luta'; m.estT = furioso ? 7 : 9; m.golpeT = 1; m.invul = false; m.sobe = 1; crias(m, furioso ? 4 : 2); } }
    else if (m.est === 'luta') {
      const a = alvoPerto(m); if (a) m.face = Math.atan2(a.x - m.x, a.z - m.z);
      if ((m.golpeT -= dt) <= 0 && a) {
        m.golpeT = furioso ? 1.6 : 2.3; m.swing = 1;
        const tipo = Math.random();
        if (tipo < 0.45) { const d = Math.min(9, Math.hypot(a.x - m.x, a.z - m.z)); aviso(m.x + Math.sin(m.face) * d, m.z + Math.cos(m.face) * d, 6, 1.3, 2.4); }        // mordida
        else if (tipo < 0.8) { for (let k = 0; k < (furioso ? 5 : 3); k++) aviso(a.x + rand(-5, 5), a.z + rand(-5, 5), 3.6, 1.6 + k * 0.15, 1.4, 0x60ff30); }   // cuspe de ácido
        else aviso(m.x, m.z, 11, 1.8, 2.0);                                                                                                   // tremor em volta do buraco
      }
      if (m.estT <= 0) { m.est = 'desce'; m.estT = 1; m.invul = true; if (naArena()) log('🐛 O Verme mergulhou! Olhe a terra tremendo: ele vai sair <b>no círculo vermelho</b>.', 'sys'); }
    } else if (m.est === 'desce') { m.sobe = Math.max(0, (m.sobe || 1) - dt / 0.9); if (m.estT <= 0) {
        const a = alvoPerto(m), opc = BUR.map(b => ({ x: F.x + b.x, z: F.z + b.z })).filter(b => Math.hypot(b.x - m.x, b.z - m.z) > 4);
        const prox = a && Math.random() < 0.6 ? opc.sort((p, q) => Math.hypot(p.x - a.x, p.z - a.z) - Math.hypot(q.x - a.x, q.z - a.z))[0] : opc[irand(0, opc.length - 1)];
        m.prox = prox; m.est = 'viaja'; m.estT = furioso ? 1.4 : 1.9; aviso(prox.x, prox.z, 7, m.estT, 2.6);
      } }
    else if (m.est === 'viaja') { m.sobe = 0; if (m.estT <= 0) { m.x = m.tx = m.prox.x; m.z = m.tz = m.prox.z; m.est = 'sobe'; m.estT = 1.2; if (naArena()) { Audio8.sfx('boom'); burst(new THREE.Vector3(m.x, groundY(m.x, m.z) + 1, m.z), 0x8a5a3a, 40, 6, 1); } } }
    m.moving = false;
  }

  // ---------------- crias: cada vez que ele sai da terra, larvas saem junto (no máximo 10 vivas)
  function crias(m, n) {
    if (!naArena()) return;
    const vivas = mobs.filter(o => o.servoVerme && !o.dead).length; n = Math.min(n, 10 - vivas);
    for (let i = 0; i < n; i++) {
      const a = rand(0, TAU), x = m.x + Math.sin(a) * 5, z = m.z + Math.cos(a) * 5, t = ['larvaAbismo', 'larvaAntiga', 'larvaCristal'][i % 3], c = spawnMob(t, null, { x, z });
      Forca.veste(c, Math.max(3, P.lv), { nome: 'Cria do Verme', seg: 2.6, fere: .03, xp: .5 }); Object.assign(c.d, { aggro: 40, perfura: .5, drops: [['nucleo_abismo', .08], ['frag_cisma', .15]] });   /* 01/01: no nível de quem joga */
      c.state = 'chase'; c.noRespawn = true; c.towerFloor = AB_FUNDO; c.servoVerme = c.evento = true;
      burst(new THREE.Vector3(x, groundY(x, z) + 1, z), 0x8a5a3a, 16, 3, 0.7);
    }
  }
  function limparCrias() { for (const o of mobs.filter(o => o.servoVerme)) { o.dead = true; scene.remove(o.model.g); o.lab.remove(); } mobs = mobs.filter(o => !o.servoVerme); }
  // ---------------- vida compartilhada
  const addDmg = d => { if (boss) luta.bate(boss, d); };
  const pres = () => ({ vd: P.vermeDmg && P.vermeDmg.c === cicloId() ? P.vermeDmg : null });
  const mortoNesteCiclo = () => P.vermeCiclo === cicloId() || luta.falta.x <= 0;

  /* no nível de quem joga (e de novo se a pessoa sobe de nível com ele acordado) */
  function veste() { const m = boss, L = Math.max(10, P.lv); Forca.veste(m, L, { nome: MOBDEF.vermeColosso.name, seg: TEMPO, fere: .07, xp: 40, cr: 0 }); Object.assign(m.d, { boss: true, world: true, perfura: .6, zeny: [0, 0], drops: [], aggro: 0, speed: 0 }); m.vestL = L; m.evento = true; const sp = m.lab.querySelector('span'); if (sp) sp.textContent = m.d.name; }
  function acordar() {
    const F = fundo(), b0 = BUR[irand(1, BUR.length - 1)]; luta.abre(cicloId()); luta.junta(); redeT = .5; if (luta.falta.x <= 0) return;   /* já caiu no jogo dos outros */
    boss = spawnMob('vermeColosso', null, { x: F.x + b0.x, z: F.z + b0.z });
    veste();
    boss.noRespawn = true; boss.est = 'viaja'; boss.estT = 2.5; boss.prox = { x: boss.x, z: boss.z }; boss.sobe = 0; boss.invul = true;
    aviso(boss.x, boss.z, 7, 2.5, 2.6);
    banner('🐛 O VERME COLOSSAL ACORDOU 🐛'); if (!naArena()) typeof Anuncio !== 'undefined' && Anuncio.mostrar({ ic: '🐛', cor: 'sangue', tag: 'CHEFE DO MUNDO', titulo: 'O Verme Colossal acordou!', sub: 'No Fundo do Abismo do Cisma. Corra para lá!', som: 'boom', seg: 9 }); Audio8.sfx('boom'); setTimeout(() => Audio8.sfx('boom'), 350);
    log('🐛 <b style="color:#ff7a40">O VERME COLOSSAL ACORDOU</b> no Fundo do Abismo! Ele sai de um buraco, ataca e mergulha: corra até o <b>círculo vermelho</b>, onde a terra treme.', 'bad');
  }
  function sumir() { if (boss) { mobs = mobs.filter(o => o !== boss); scene.remove(boss.model.g); boss.lab.remove(); } boss = null; limparAvisos(); limparCrias(); }
  /* o prêmio, no nível de quem ganha. 01/01: eram 120 mil coroas para todo mundo */
  const doFim = L => { const d = L >= 200, [r, b] = Premios.pot(L); return { cr: 8000 * L, xp: Premios.xp(L, 15), brasa_ancestral: 12, lagrima_soberano: 1, selo_forja: 3, nucleo_abismo: 20, frag_cisma: 15, frag_fenda: d ? 10 : 6, quitina_colossal: 5, presa_verme: 15, essencia: 10, [r]: 15, [b]: 12 }; }, MITICOS = ['presa_primordial', 'elmo_primordial', 'carapaca_primordial', 'anel_primordial', 'coracao_verme'];
  /* para a janela dos chefes (mvp.js): [item, chance, quantos] */
  const premios = () => [...MITICOS.map(i => [i, .46, 1]), ['carta_vermeColosso', .1, 1], ...Object.entries(doFim(P.lv)).filter(([k]) => k !== 'cr' && k !== 'xp').map(([k, n]) => [k, 1, n])];
  function onKill(m) {
    boss = null; limparAvisos(); setTimeout(limparCrias, 1500); const f = luta.abre(cicloId());
    if (f.s < MINIMO && !forced()) { banner('O VERME COLOSSAL CAIU'); log(`O Verme Colossal caiu. Para ganhar o prêmio é preciso lutar pelo menos ${MINIMO} segundos contra ele.`, 'sys'); P.vermeCiclo = cicloId(); return; }
    if (f.pago) return; f.pago = 1; P.vermeCiclo = cicloId(); P.vermeKills = (P.vermeKills || 0) + 1;
    if (typeof Net !== 'undefined' && Net.send && !forced()) Net.send({ t: 'mvpmorte', id: 'vm:verme', nome: 'Verme Colossal' });   // 👑 painel: quem derrubou
    banner('O VERME COLOSSAL FOI DERROTADO!'); Audio8.sfx('level'); P.title = 'Matador do Verme'; $('pname').innerHTML = `${P.name}<small>« ${P.title} »</small>`;
    log(`🏆 <b>O VERME COLOSSAL FOI DERROTADO!</b> Você recebeu o título <b>« Matador do Verme »</b>. Vitórias: ${P.vermeKills}.`, 'gold');
    const o = doFim(P.lv); log(`Do <b>Verme Colossal</b>: ${Premios.da(o)}.`, 'gold'); Premios.aviso({ img: 'ic_coroa', tag: 'CHEFE DO MUNDO', titulo: 'O Verme Colossal caiu!', seg: 10 }, o);
    for (const id of MITICOS.slice().sort(() => Math.random() - .5).slice(0, Math.random() < .3 ? 3 : 2)) { Premios.da({ [id]: 1 }); log(`${Premios.ico(id)} Peça Primordial: <b style="color:#ff6a5a">${ITEMS[id].name}</b>!`, 'gold'); }   /* duas certas, às vezes três: completar as cinco leva várias vitórias */
    if (Math.random() < 0.1) { const c = Vida.tierCarta('carta_vermeColosso'); Premios.da({ [c]: 1 }); log(`${Premios.ico(c)} E uma raridade: <b>${ITEMS[c].name}</b>!`, 'gold'); }
    if (typeof CartasPoder !== 'undefined' && CartasPoder) setTimeout(() => CartasPoder.tenta('mestre_verme'), 6000);
    if (typeof Reliquias !== 'undefined') setTimeout(() => Reliquias.ganha('fossil_verme', 3), 4000);
    log(`🐛 Ele volta a acordar em 15 dias: <b>${fmtData(proximo())}, às 20h</b>.`, 'sys');
    for (let i = 0; i < 16; i++) drops.push(makeDrop('zeny', irand(8, 16) * P.lv, m.x + rand(-7, 7), m.z + rand(-7, 7)));
    for (let i = 0; i < 6; i++) setTimeout(() => ring(m.x, m.z, 4 + i * 3, [0xffcf40, 0xff6020][i % 2], 0.8), i * 200);
    save();
  }
  function msgFundo() {
    if (acordado() && !mortoNesteCiclo()) return '🐛 <b>O Verme Colossal está acordado!</b> Ele sai de um dos 8 buracos, ataca e mergulha. Debaixo da terra ele é imune: corra até o círculo vermelho.';
    return `💤 O Verme Colossal dorme sob o Fundo. Ele acorda <b>de 15 em 15 dias, no domingo às 20h</b> (fica 2 horas acordado). Próximo: <b>${fmtData(proximo())}, às 20h</b>.`;
  }
  function update(dt) {
    const aqui = naArena();
    if (aqui && !buracos) construirBuracos();
    if (buracos) buracos.visible = aqui;
    if ((checkT -= dt) <= 0) {
      checkT = 1;
      const deve = aqui && acordado() && !mortoNesteCiclo();
      if (deve && !boss) acordar();
      if (!deve && boss && !boss.dead) { const venceram = mortoNesteCiclo(); if (venceram && luta.lutou() >= MINIMO && P.vermeCiclo !== cicloId()) { killMob(boss); return; } sumir(); if (aqui && venceram) log('🏆 Outro grupo derrubou o Verme Colossal neste ciclo.', 'sys'); else if (aqui) log('🌑 O Verme Colossal voltou a dormir. Só daqui a 15 dias.', 'sys'); }
      const txt = acordado() && !mortoNesteCiclo() ? 'acordado' : '';
      if (txt !== ultimoAviso) { ultimoAviso = txt; if (txt && !aqui) log('🐛 <b>O Verme Colossal acordou</b> no Fundo do Abismo do Cisma (pela Cratera, perto de Solmira)! Fica acordado até as 22h.', 'gold'); }
    }
    if (boss && boss.dead) boss = null;
    if (boss) {
      if ((nT -= dt) <= 0) { nT = 1; const F = fundo(); nArena = (aqui ? 1 : 0) + (typeof Net !== 'undefined' && Net.perto ? Net.perto(F.x, F.z, 45) : 0); nArena = Math.max(1, nArena); if (!boss.dead && boss.vestL !== Math.max(10, P.lv)) veste(); }
      if (aqui) luta.passo(dt, 'x', nArena); if ((redeT -= dt) <= 0) { redeT = .5; luta.abre(cicloId()); luta.junta(); }
      boss.hp = Math.max(1, boss.maxHp * luta.falta.x);
      if (luta.falta.x <= 0 && !boss.dead) { boss.hp = 0; const b = boss, lutou = luta.lutou() >= MINIMO || forced(); killMob(b, lutou ? {} : { semPremio: true }); if (!lutou) onKill(b); }
    }
    tickAvisos(dt);
  }
  /* o automático luta aqui sem ter que escolher bicho (auto.js) e sai dos círculos (desvio.js) */
  const brinca = () => boss && !boss.dead && naArena() ? { nome: 'O Verme Colossal', img: 'ic_coroa' } : null;
  if (typeof Desvio !== 'undefined') Desvio.fontes.push(() => avisos.map(a => ({ x: a.x, z: a.z, falta: a.t, idade: a.max - a.t, tem: (x, z) => Math.hypot(x - a.x, z - a.z) < a.r + .4 })));
  return { brinca, luta, premios, doFim, modelo, ocasioes, ai, update, addDmg, onKill, pres, txtLuta, msgFundo, acordado, proximo, get ativo() { return !!boss; } };
})();
