// =====================================================================
//  Monstros compartilhados (o jogo é todo on-line).
//  Todos veem e batem nos MESMOS monstros dos campos, das areias e de Valdora.
//  - O servidor guarda a vida de cada monstro, recebe o dano de todos e diz
//    quem matou. XP: cada um ganha pela parte do dano que deu; o item e as
//    coroas caem para quem deu o último golpe.
//  - Quem está mais perto "controla" o monstro: a IA roda no jogo dele e a
//    posição vai para o servidor. Nos outros jogos o monstro só anda até a
//    posição que chega. Se outro jogador ficar bem mais perto, o controle passa.
//  - Quando um monstro renasce, o servidor pede para quem o controla escolher
//    o lugar (o servidor não conhece o relevo do mapa).
//  Torre, Alfas, chefes de campo e Kravenox continuam como antes.
// =====================================================================
'use strict';
const Partilha = (() => {
  const porId = () => { const o = new Map(); for (const m of mobs) if (m.nid) o.set(m.nid, m); return o; };
  const mortos = new Map();          // id -> tipo (para renascer)
  const me = () => Net.me;
  const meu = m => !!m.dono && m.dono === me();
  let envT = 0;
  const dgMortos = new Set();                                        // chefes que o servidor diz que já caíram (castelo)

  /* 🌑 O Devorador conta a vida em unidades no servidor e cada jogo converte para o nível de quem luta (devorador.js) */
  const vidaDe = (m, v) => m.fracao ? v / m.fracao : v;
  /* ⚔️ a invasão da fortaleza do Abismo Carmesim cuida dos seus três (carmesim_invasao.js) */
  const inv = (t, o) => { if (typeof CarmesimInvasao === 'undefined' || !CarmesimInvasao || !String(o.id).startsWith('dg:cata:*C')) return false; CarmesimInvasao.rede(t, o); return true; };
  function tirar(m) { m.dead = true; mobs = mobs.filter(o => o !== m); scene.remove(m.model.g); m.lab.remove(); }
  function spawnDe(id) { const si = parseInt(id, 10), s = SPAWNS[si]; return s || null; }
  function criar(o) {
    if (String(o.id).startsWith('dg:')) return MOBDEF[o.type] && typeof dgCriar === 'function' ? dgCriar(o) : null;   // masmorra em grupo
    const s = spawnDe(o.id); if (!s || !MOBDEF[o.type]) return null;
    const dentro = s.area && !s.at && naCidadeXZ(o.x, o.z);                       // o servidor guardou ele dentro de uma cidade: nasce fora
    const m = dentro ? spawnMob(o.type, s.area) : spawnMob(o.type, s.area, { x: o.x, z: o.z }); if (dentro) { o.x = m.x; o.z = m.z; }
    m.nid = o.id; m.area = s.area; m.at = s.at; m.sx = o.x; m.sz = o.z;
    if (s.at) { m.sx = s.at.x; m.sz = s.at.z; }
    m.nx = o.x; m.nz = o.z; m.dono = o.dono; m.maxHp = Math.max(m.maxHp, o.max || 1); m.hp = o.hp ?? m.maxHp;
    return m;
  }
  // lista completa do servidor: acerta os monstros deste jogo com a do mundo
  function aplicar(lista) {
    const loc = porId(), vistos = new Set();
    for (const o of lista) {
      vistos.add(o.id);
      let m = loc.get(o.id);
      if (!o.vivo) { if (m) tirar(m); mortos.set(o.id, o.type); continue; }
      mortos.delete(o.id);
      if (!m) m = criar(o); if (!m) continue;
      m.x = m.nx = o.x; m.z = m.nz = o.z; m.dono = o.dono; m.hp = Math.min(m.maxHp, o.hp != null ? vidaDe(m, o.hp) : m.hp);
    }
    // monstros que o servidor ainda não conhece (lugar novo, versão nova): manda para ele em vez de apagar
    const novos = [];
    // acabei de mandar a semente em partes: a resposta chega depois da 1ª parte e não tem as outras ainda — não apaga nada
    // (antes, ao reconectar sozinho, ficavam só 150 monstros no mundo: sumiram as Sentinelas da Muralha)
    const semeando = Date.now() - semT < 8000;
    for (const [id, m] of loc) if (!vistos.has(id)) { if (m.dg || semeando) continue; if (m.dono === undefined || m.dono === null) { m.dono = me(); novos.push(m); } else tirar(m); }
    for (let i = 0; i < novos.length; i += 150) Net.send({ t: 'semente+', l: novos.slice(i, i + 150).map(m => ({ id: m.nid, type: m.type, max: m.maxHp, hp: m.hp, resp: m.d.respawn, x: +m.x.toFixed(2), z: +m.z.toFixed(2) })) });
  }
  let semT = 0;
  function semente() {
    if (!mobs.some(m => m.nid)) { setTimeout(semente, 800); return; }          // os monstros ainda não nasceram neste jogo: espera
    // só os monstros do mundo, vivos: Torre e masmorra (dg:) têm o caminho delas (antes os mortos da Torre voltavam quase sem vida)
    const l = mobs.filter(m => m.nid && !m.dead && m.hp > 0 && !m.dg && !String(m.nid).startsWith('dg:')).map(m => ({ id: m.nid, type: m.type, max: m.maxHp, hp: m.hp, resp: m.d.respawn, x: +m.x.toFixed(2), z: +m.z.toFixed(2), vivo: true }));
    // os do mundo que estavam mortos esperando renascer também vão (vivos de novo, vida cheia): senão o servidor
    // esquecia deles e não voltavam mais (sumiram as Sentinelas da Muralha de Valdora)
    const ja = new Set(l.map(o => o.id));
    SPAWNS.forEach((sp, si) => { if (!MOBDEF[sp.type]) return; for (let i = 0; i < sp.n; i++) { const id = si + '-' + i; if (ja.has(id)) continue;
      let x = sp.at ? sp.at.x : 0, z = sp.at ? sp.at.z : 0, d = MOBDEF[sp.type];
      if (!sp.at) for (let t = 0; t < 12; t++) { x = sp.area[0] + Math.random() * (sp.area[1] - sp.area[0]); z = sp.area[2] + Math.random() * (sp.area[3] - sp.area[2]); if (!blocked(x, z, 0.8) && !naCidadeXZ(x, z)) break; }
      l.push({ id, type: sp.type, max: d.hp, hp: d.hp, resp: d.respawn, x: +x.toFixed(2), z: +z.toFixed(2), vivo: true }); } });
    // em partes: a lista inteira passa do tamanho máximo de mensagem do servidor (24 KB) e era jogada fora
    semT = Date.now();
    for (let i = 0; i < l.length; i += 150) Net.send({ t: i ? 'semente+' : 'semente', l: l.slice(i, i + 150) });
  }
  // ---------------- mensagens do servidor
  function init() {
    Net.on('semente?', semente);
    Net.on('todos', m => { if (m.mobs) aplicar(m.mobs); });
    Net.on('mundo', m => aplicar(m.mobs || []));
    Net.on('mundo1', m => { const o = m.mob, loc = porId().get(o.id); mortos.delete(o.id); if (loc) { loc.dono = o.dono; loc.hp = loc.hpV = vidaDe(loc, o.hp); return; } criar(o); });
    Net.on('m', m => {
      const loc = porId();
      for (const [id, x, z, f, st] of m.l) {
        const mb = loc.get(id); if (!mb || meu(mb)) continue;
        mb.nx = x; mb.nz = z; mb.face = f; mb.netSt = st | 0;
        if (Math.hypot(mb.x - x, mb.z - z) > 25) { mb.x = x; mb.z = z; }          // longe demais: pula direto
      }
    });
    Net.on('hp', m => { if (inv('hp', m)) return; const mb = porId().get(m.id); if (mb) { mb.hp = mb.hpV = Math.max(vidaDe(mb, m.hp), 1); if (m.hp > 1) mb.morrendo = 0; if (m.by && m.by !== me()) { mb.flash = 0.08; mb.lastHit = time; if (mb.state !== 'chase') mb.state = 'chase'; } } });   // apanhou de outro jogador: o chefe sabe que está em luta
    Net.on('morre', m => {
      if (inv('morre', m)) return;
      if (String(m.id).startsWith('dg:forte:') && typeof Guerra !== 'undefined') Guerra.coracaoCaiu(m);   // 🏰 o Coração da Fortaleza caiu
      const mb = porId().get(m.id); mortos.set(m.id, mb ? mb.type : mortos.get(m.id));
      if (!mb) return;
      if (m.by === me() && mb.d && (mb.d.boss || mb.d.mini) && /^\d+-\d+$/.test(String(m.id))) Net.send({ t: 'mvpmorte', id: m.id, mvp: !!(mb.d.boss && !mb.d.mini), nome: mb.d.name, lugar: typeof MVP !== 'undefined' && MVP.lugar ? MVP.lugar(mb.x, mb.z) : '', x: Math.round(mb.x), z: Math.round(mb.z) });   // 👑 painel de MVP: eu dei o golpe final num chefe fixo
      mb.danoPor = m.dano || {};                                        // quem bateu (o castelo sorteia a carta do Campeão entre eles)
      const total = Object.values(m.dano || {}).reduce((a, b) => a + b, 0) || 1, parte = Math.min(1, ((m.dano || {})[me()] || 0) / total);
      const gq = m.by !== me() && typeof Grupo !== 'undefined' && Grupo.doGrupo(m.by) && !P.dead && (Grupo.juntos ? Grupo.juntos(mb.x, mb.z, P.x, P.z) : Math.hypot(mb.x - P.x, mb.z - P.z) < Grupo.PERTO) ? Grupo.parteDoMatador(mb, m.by) : null;
      const grupo = gq && gq.parte > 0;
      const longe = Math.hypot(mb.x - P.x, mb.z - P.z) > 35; if (longe && typeof mudo !== 'undefined') mudo++;   // luta longe de você: sem som
      try {
      if (m.by === me()) killMob(mb, { parte: Math.max(parte, 0.5) });       // último golpe: itens, coroas e pelo menos metade do XP
      else if (grupo) killMob(mb, { ajuda: gq.parte, grupo: true, n: gq.n, w: gq.w });   // companheiro de grupo perto: a parte dele do XP e conta nas missões
      else if (gq && gq.leech) killMob(mb, { leech: true, lvK: gq.lvK, de: (Net.peers().find(r => r.peer === m.by) || {}).n });   // 🍼 carona: companheiro bem mais forte matou perto
      else if (parte > 0.02) killMob(mb, { ajuda: parte });
      else killMob(mb, { semPremio: true });
      } finally { if (longe && typeof mudo !== 'undefined') mudo--; }
    });
    Net.on('dono', m => { const loc = porId(); for (const [id, peer] of m.l) { inv('dono', { id, dono: peer }); const mb = loc.get(id); if (mb) { mb.dono = peer; if (peer === me()) { mb.state = 'idle'; mb.tx = mb.x; mb.tz = mb.z; } } } });
    Net.on('nasce', m => {                                                            // eu controlo: escolho onde ele renasce
      const s = spawnDe(m.id), type = mortos.get(m.id) || (s && s.type); if (!type || !s || porId().get(m.id)) return;   // sem anotação de quem era: o tipo vem do lugar onde nasce
      const mb = spawnMob(type, s.area, s.at); mb.nid = m.id; mb.dono = me(); mb.nx = mb.x; mb.nz = mb.z;
      Net.send({ t: 'nasceu', id: m.id, x: +mb.x.toFixed(2), z: +mb.z.toFixed(2) });
    });
    Net.on('caiu', () => { });
    // resposta do "dgver": os monstros que já estavam na Torre/masmorra quando cheguei
    Net.on('dgl', m => { const loc = porId(); for (const o of m.l || []) if (inv('cria', o)) continue; else if (o.vivo === false) { dgMortos.add(o.id); const q = loc.get(o.id); if (q) tirar(q); } else if (loc.get(o.id)) { const mb = loc.get(o.id); mb.dono = o.dono; if (o.hp != null) mb.hp = mb.hpV = Math.max(1, Math.min(mb.maxHp, vidaDe(mb, o.hp))); } else { const mb = criar(o); if (mb) { mb.dono = o.dono; mb.hp = Math.min(mb.maxHp, o.hp != null ? vidaDe(mb, o.hp) : mb.maxHp); } } });
    Net.on('dgfim', m => { for (const mb of mobs.filter(x => x.nid && x.nid.startsWith(m.pref))) tirar(mb); });   // a corrida em grupo acabou
    Net.on('some', m => { if (inv('some', m)) return; const mb = porId().get(m.id); if (mb) { mortos.set(m.id, mb.type); tirar(mb); } });   // o servidor diz que ele já tinha morrido
  }
  // ---------------- o que eu mando
  function dano(m, v, bot) { if (m.inv) { if (m.leva) m.leva(v, bot); return; } /* a invasão e os chefes de guilda contam o golpe do jeito deles */ Net.send({ t: 'd', id: m.nid, v: m.fracao ? Math.max(1, Math.round(v * m.fracao)) : Math.round(v) }); }
  /* dois jogos podem criar o mesmo chefe ao mesmo tempo: o servidor fica com o primeiro e não avisa o segundo, que seguia mandando num chefe só dele. Quem cria pergunta de novo logo depois */
  function confere(pref) { for (const t of [1500, 5000]) setTimeout(() => { if (Net.connected) Net.send({ t: 'dgver', pref }); }, t); }
  function cura(m) { if (meu(m)) Net.send({ t: 'cura', id: m.nid, hp: Math.round(m.hp * (m.fracao || 1)) }); }
  function update(dt) {
    if (!Net.connected || !Net.me) return;
    if ((envT -= dt) > 0) return; envT = Net.economia() ? 0.4 : 0.2;                   // 5x por segundo (Economia de dados: 2,5x)
    const l = [];
    for (const m of mobs) {
      if (!m.nid || !meu(m)) continue;
      const st = (m.moving ? 1 : 0) | ((m.swing || 0) > 0.5 ? 2 : 0) | (m.stun > 0 ? 4 : 0);
      const k = m.x.toFixed(1) + ',' + m.z.toFixed(1) + ',' + st + ',' + m.face.toFixed(1);
      if (m.envK === k) continue; m.envK = k;
      l.push([m.nid, +m.x.toFixed(2), +m.z.toFixed(2), +m.face.toFixed(2), st]);
    }
    if (l.length) Net.send({ t: 'm', l });
  }
  // monstro de outro jogo: anda suave até a posição que chegou
  function mover(m, dt) {
    if (m.nx == null) return;
    const d = segueSuave(m, m.nx, m.nz, dt);
    m.moving = d > 0.05 || ((m.netSt || 0) & 1) === 1;
    if (((m.netSt || 0) & 2) && (m.swing || 0) < 0.2) m.swing = 1;
    m.stun = ((m.netSt || 0) & 4) ? 0.1 : 0;
  }
  return { dgMortos, init, update, confere, dano, cura, mover, meu };
})();
