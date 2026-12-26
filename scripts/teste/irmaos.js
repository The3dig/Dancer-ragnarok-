// As nove missões dos irmãos (desafios.js): a última etapa conta dano no chefe do topo da Torre (O Primeiro Silêncio, sábado às 20h).
//   node scripts/teste/irmaos.js      → liga o chefe à força (#kravenox), sobe ao topo, bate nele e confere etapa por etapa
const { abrir } = require('./base');
(async () => {
  const T = await abrir({ hash: '#kravenox' }), p = T.p;
  const r = await p.evaluate(async () => {
    const pausa = ms => new Promise(f => setTimeout(f, ms)), out = {}; setInterval(() => { P.hp = stats.maxHp(); P.dead = false; P.protT = time + 5; }, 100); P.lv = 200;
    const s = Desafios.S(), fins = Object.values(Desafios.MESTRES).flatMap(M => M.lista).filter(d => d.pede.p && d.pede.p.kvx); for (const M of Object.values(Desafios.MESTRES)) for (const d of M.lista) if (!(d.pede.p && d.pede.p.kvx)) s.feito[d.id] = 1;
    out.etapas = fins.length; Tower.enter(TOP); for (let i = 0; i < 80 && !mobs.some(m => m.type === 'kravenox'); i++) await pausa(250);
    const m = mobs.find(q => q.type === 'kravenox'); if (!m) return { ...out, erro: 'o chefe não acordou' }; out.chefe = m.d.name; out.vida = m.maxHp; P.x = m.x + 5; P.z = m.z + 5; const h0 = m.hp; let g = 0; for (; g < 400 && fins.some(d => (s.kvx || {})[d.id] === undefined || s.kvx[d.id] < d.pede.p.kvx); g++) { dmgMob(m, 6000, false); if (g % 20 === 19) await pausa(30); }
    out.golpes = g; out.conta = Object.fromEntries(fins.map(d => [d.id, Math.round((s.kvx || {})[d.id] || 0) + '/' + d.pede.p.kvx])); out.faltam = fins.filter(d => !((s.kvx || {})[d.id] >= d.pede.p.kvx)).map(d => d.id);
    const v0 = s.g.kravenox || 0; P.kvxDmg = { ...(P.kvxDmg || {}), d: m.maxHp + 1 }; for (let i = 0; i < 40 && !m.dead; i++) await pausa(250); out.caiu = !!m.dead; out.vitorias = (s.g.kravenox || 0) - v0; return out;
  });
  console.log('RES', JSON.stringify(r)); console.log('erros', JSON.stringify(T.errs || [])); await T.fim();
})().catch(e => { console.log('FALHOU', e.message.slice(0, 400)); process.exit(1); });
