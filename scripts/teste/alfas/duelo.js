const B=require('./base'), C=require('./comum');
module.exports = async (K) => { const { T, vai, espera } = K; const cls=process.env.CLS||'kravenox'; await B.entra(K, {cls, lv:95, }); T(C.js); T('window.PULA=1');

 const [a,b]=(process.env.FAIXA||'0,36').split(',').map(Number);
 const L=JSON.parse(T(`JSON.stringify(Alfas.BASE.slice(${a},${b}))`));
 for (const t of L) { const lv=T(`MOBDEF['alfa_${t}'].lv`)-1;
  const q=T(`comum(${Math.max(1,lv)},'${cls}')`);
  T(`(()=>{const o=Alfas.toca('${t}'); delete P.alfas; P.alfas={}; let x=o.x,z=o.z+10; for(let k=0;k<24&&blocked(x,z,.6);k++){x=o.x+Math.cos(k)*9;z=o.z+Math.sin(k)*9} poe(x,z); dialogOpen=false; P.zeny=1000; P.autoCfg=null;})()`);
  await vai(.9);
  const p0=T(`P.inv.red+P.inv.red_m+P.inv.red_g`), t0=T('time'); T(`dialogOpen=false; Alfas.ir('${t}')`); let min=1, morreu=0, tf=0;
  for(let i=0;i<45;i++){ await vai(1.0,1/20); min=Math.min(min,T('P.hp/stats.maxHp()')); if(T('P.dead')){morreu=1;break} if(!T(`Alfas.vivo('${t}')`)){tf=T('time')-t0;break} T('dialogOpen=false'); }
  const o=JSON.parse(q); console.log(t, 'alfa nv', lv+1, '| herói nv', o.L, 'vida', o.hp, 'def', o.def, 'atk', o.atk, '|', morreu?'MORREU':tf?'venceu em '+tf.toFixed(0)+'s':'45s e não caiu ('+T(`Alfas.cur?Math.round(Alfas.cur.hp/Alfas.cur.maxHp*100):-1`)+'%)', '| vida mínima', Math.round(min*100)+'%', '| poções', p0-T(`P.inv.red+P.inv.red_m+P.inv.red_g`));
  T(`if(AutoCaca.on)AutoCaca.parar(''); P.dead=false; P.hp=stats.maxHp()`);
 }
};
