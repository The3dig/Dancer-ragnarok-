/* relógio: morre, salva, recarrega, não zera; volta em 10 min; personagem trocado; relógio do aparelho mexido */
const B=require('./base'), C=require('./comum');
module.exports = async (K) => { const { T, vai } = K; await B.entra(K, {cls:'kravenox', lv:60}); T(C.js); T('window.PULA=1'); T(`comum(60,'kravenox')`); T('P.alfas={}; poe(69,-28)'); await vai(1.5,1/20);
 const J=c=>T(`JSON.stringify((()=>{${c}})())`);
 console.log('nasceu', J(`return [Alfas.cur&&Alfas.cur.type, mobs.filter(m=>m.d.alfa).length]`));
 T(`killMob(Alfas.cur)`); await vai(1,1/20);
 console.log('caiu', J(`return [Alfas.vivo('serpe'), Math.round(Alfas.falta('serpe')/1000), P.alfaKills, P.bestiary&&P.bestiary.alfa_serpe, P.dsf&&P.dsf.g.alfa]`));
 console.log('salvo', J(`const s=JSON.parse(localStorage.getItem(SAVE_KEY)); return [s.alfas, s.alfaKills]`));
 await vai(200,1/10); console.log('200 s depois', J(`return [Alfas.vivo('serpe'), Math.round(Alfas.falta('serpe')/1000), !!mobs.find(m=>m.type==='alfa_serpe')]`));
 T(`P.alfas.serpe=Date.now()+9e9`); console.log('relógio do aparelho atrasado', J(`return Math.round(Alfas.falta('serpe')/1000)`));
 await vai(602,1/10); console.log('602 s depois', J(`return [Alfas.vivo('serpe'), !!mobs.find(m=>m.type==='alfa_serpe'), LOG.filter(l=>/voltou, em/.test(l[1])).map(l=>l[1])]`));
 T('poe(-29,-10)'); await vai(1.5,1/20); console.log('longe', J(`return mobs.filter(m=>m.d.alfa).map(m=>m.type)`)); 
 T('Tower.enter(0)'); await vai(2,1/20); console.log('na Torre', J(`return [inTower(P.z), mobs.filter(m=>m.d.alfa).length]`)); };
