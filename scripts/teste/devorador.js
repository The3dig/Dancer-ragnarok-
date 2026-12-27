// 🌑 Noite Vermelha: dois jogadores de níveis bem diferentes no mesmo Devorador (servidor local).
//   bash scripts/teste/sobe.sh ; node scripts/teste/devorador.js [lugar 0-4]
// Confere: ele nasce uma vez só, a vida é a mesma em porcentagem para os dois, a carapaça corta e depois dobra o dano, a queda chega para
// os dois com prêmio para cada um, e ele não volta na mesma noite.
const { abrir } = require('./base');
(async () => {
  const lugar = +(process.argv[2] || 0), [A, B] = await Promise.all([abrir(), abrir()]), id = 'T' + Date.now().toString(36);
  const prepara = (p, lv) => p.evaluate(async ([lv, lugar, id]) => {
    const w = ms => new Promise(f => setTimeout(f, ms)); P.lv = lv; P.hp = 1e9; stats.maxHp = () => 1e9; stats.hit = () => 9999; const L = Devorador.LUGARES[lugar]; P.x = L[1] + 7; P.z = L[2] + 7; P.y = groundY(P.x, P.z); camS.x = P.x; camS.z = P.z; for (let i = 0; i < 60 && !Net.connected; i++) await w(250);
    window.__id = id; const f0 = Devorador._forca; f0(lugar); return { lig: Net.connected }; }, [lv, lugar, id]);
  /* a mesma noite para os dois: o id é dito aqui */
  for (const T of [A, B]) await T.p.evaluate(id => { const o = Devorador._forca; Devorador._forca = i => { o(i, id); }; }, id);
  const l = await Promise.all([prepara(A.p, 30), prepara(B.p, 230)]); await new Promise(r => setTimeout(r, 7000));
  const ve = p => p.evaluate(() => { const L = mobs.filter(m => m.devora && !m.dead), m = L[0]; return m ? { n: L.length, vida: +(m.hp / m.maxHp * 100).toFixed(1), max: m.maxHp, nid: m.nid, meu: Partilha.meu(m), h: +(m.model.h || 0).toFixed(1), lv: m.d.lv } : { n: 0, info: Devorador.info() }; });
  const r = { ligados: l, nasceu: [await ve(A.p), await ve(B.p)] };
  const bate = (p, frac) => p.evaluate(frac => { const m = mobs.find(q => q.devora && !q.dead), h0 = m.hp; dmgMob(m, m.maxHp * frac + m.d.def, false, false); return +((h0 - m.hp) / m.maxHp * 100).toFixed(1); }, frac);
  r.bateA = await bate(A.p, .2); await new Promise(q => setTimeout(q, 900)); r.depoisA = [await ve(A.p), await ve(B.p)].map(q => q.vida);
  r.mem = await B.p.evaluate(async () => { Devorador._mem(); await new Promise(f => setTimeout(f, 300)); const L = []; scene.traverse(o => { if (o.geometry && o.geometry.type === 'OctahedronGeometry' && o.material.color.getHexString().startsWith('a8f4')) L.push(o.parent.position.clone()); }); const e0 = Devorador.escudo(); for (const q of L) { P.x = q.x; P.z = q.z; await new Promise(f => setTimeout(f, 500)); } return { colunas: L.length, antes: e0, depois: Devorador.escudo() }; });
  r.bateB = await bate(B.p, .2); await new Promise(q => setTimeout(q, 900)); r.depoisB = [await ve(A.p), await ve(B.p)].map(q => q.vida);
  await A.p.evaluate(() => { window.__c0 = P.zeny; }); await B.p.evaluate(() => { window.__c0 = P.zeny; }); for (let k = 0; k < 6; k++) { const v = await ve(B.p); if (!v.n) break; await bate(B.p, .3); await new Promise(q => setTimeout(q, 500)); }
  await new Promise(q => setTimeout(q, 3500)); const fim = p => p.evaluate(() => ({ coroas: P.zeny - window.__c0, caiu: Devorador.info().caiu, sobrou: mobs.filter(m => m.devora && !m.dead).length, frag: P.inv.frag_cisma || 0 })); r.fim = [await fim(A.p), await fim(B.p)];
  console.log('RES', JSON.stringify(r), 'ERROS', JSON.stringify([...A.errs, ...B.errs].filter(e => !/404/.test(e)).slice(0, 5))); await A.fim(); await B.fim();
})().catch(e => { console.log('FALHOU', e.message.slice(0, 500)); process.exit(1); });
