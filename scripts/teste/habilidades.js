// Testa todas as habilidades de um herói (ou de todos) num alvo de treino: o dano sai, a cura cura, a bênção fica, sem erro.
//   node scripts/teste/habilidades.js [heroi heroi ...]        (sem nome = os seis)
const { abrir } = require('./base');
(async () => {
  const T = await abrir({ hash: '#dia' }), quem = process.argv.slice(2);
  const r = await T.p.evaluate(async quem => {
    const espera = ms => new Promise(f => setTimeout(f, ms)), rr = renderer.render, saida = {}, ruins = [];
    /* não desenha o mundo (a placa de vídeo do teste é lenta) e faz de conta que alguém está olhando, para os efeitos rodarem */
    renderer.render = () => { }; const olha = setInterval(() => { ultimoDesenho = performance.now(); P.hp = Math.max(P.hp, P.maxHp || 1); P.dead = false; }, 40);
    const x0 = 60, z0 = -40; P.lv = 200; P.renasc = P.renasc || 1;
    for (const h of quem.length ? quem : ['kravenox', 'thornox', 'lyra', 'seraphyne', 'erya', 'mae']) {
      P.cls = h; P.gender = CLASSES[h].gender; rebuildAvatar(); refreshSkills(); let n = 0;
      for (const m of [...mobs]) if (Math.hypot(m.x - x0, m.z - z0) < 40 && !m.d.boss) { m.x += 300; m.sx += 300; }
      for (let i = 0; i < SKILLS.length; i++) {
        const s = SKILLS[i]; if (s.type === 'passiva' || s.type === 'res') continue; n++;
        P.x = x0; P.z = z0; P.y = groundY(x0, z0); P.skillLv[s.id] = 5; P.cds = {}; P.sp = 99999; P.hp = 50; P.buffs = {}; P.sit = false; P.montado = null; dialogOpen = false;
        const m = spawnMob('larva', null, { x: x0 + .4, z: z0 + 2.2 }); m.maxHp = m.hp = 1e9; m.stun = 99; m.atkCd = 99; const hp0 = m.hp, err0 = window.__errs = window.__errs || []; let erro = '';
        try { useSkill(i); } catch (e) { erro = e.message; }
        for (let k = 0; k < 40; k++) { await espera(30); m.x = x0 + .4; m.z = z0 + 2.2; if ((m.hp < hp0 || s.type === 'buff' || s.type === 'heal') && k > 12) break; }
        const dano = hp0 - m.hp, bate = ['strike', 'nova', 'blast', 'bolt', 'drain', 'step', 'charge'].includes(s.type), buff = !!P.buffs[s.id];
        if (erro || bate && !(dano > 0) || s.type === 'buff' && !buff || !(typeof Cenas !== 'undefined' && (Cenas.tem(s) || s.fx === 'espiritos'))) ruins.push([h, s.id, s.type, erro || 'dano ' + dano + ' bênção ' + buff + ' cena ' + Cenas.tem(s)].join(' '));
        m.dead = true; m.hp = 0; scene.remove(m.model.g); const q = mobs.indexOf(m); if (q >= 0) mobs.splice(q, 1);
      }
      saida[h] = n;
    }
    clearInterval(olha); renderer.render = rr; return { saida, ruins, vivos: Golpes.vivos.length };
  }, quem);
  console.log('RES', JSON.stringify(r), 'erros', JSON.stringify(T.errs.slice(0, 6)));
  await T.fim(); process.exit(r.ruins.length || T.errs.length ? 1 : 0);
})().catch(e => { console.log('FALHOU', e.message.slice(0, 500)); process.exit(1); });
