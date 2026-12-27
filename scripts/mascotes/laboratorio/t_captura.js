/* captura: golpe de um milhão, espinhos, veneno, companheiros, bicho do servidor com vida atrasada, falha, sucesso, isca devolvida, caça automática */
module.exports = async K => { const {T,vai,espera}=K; await require('./base').entra(K,{pets:{pompom:{at:1}},petAtivo:'pompom',inv:{isca_besouro:23,isca_guardiao:5,red:3},str:200,lv:290,evo:null});
 T('window.PULA=1'); T(`{const o=Mascotes.ondeVive('besouro'); P.x=o.x;P.z=o.z; mobs.slice().forEach(m=>{ if(Math.hypot(m.x-P.x,m.z-P.z)<60){m.dead=true; mobs=mobs.filter(q=>q!==m); m.lab.remove(); scene.remove(m.model.g);} }); updMob0=null}`);
 T(`window.NV=(t,dx)=>{ const m=spawnMob(t,null,{x:P.x+dx,z:P.z}); m.x=P.x+dx; m.z=P.z; return m; }`); await vai(.3);
 const ok=(n,c)=>console.log((T(c)?'OK   ':'FALHOU ')+n, ''); const v=n=>console.log(n);
 /* 1) sem captura: mata como sempre */
 T(`window.A=NV('besouro',3)`); T(`dmgMob(A,1e6,true)`); ok('sem captura, o golpe mata','A.dead');
 /* 2) com captura */
 T(`window.A=NV('besouro',3); window.B=NV('serpe',4)`); T(`Mascotes.capturar('isca_besouro')`); ok('modo ligado',`Mascotes.cap&&Mascotes.cap.t==='besouro'`); ok('tira aparece',`document.getElementById('petcap')&&!document.getElementById('petcap').classList.contains('hidden')`);
 T(`dmgMob(A,1e6,true)`); ok('1 milhao nao mata',`!A.dead && A.hp>0 && A.hp<=A.maxHp*.051+1`); T(`for(let i=0;i<50;i++) dmgMob(A,5e5,false,true)`); ok('50 golpes seguidos nao matam',`!A.dead && A.hp>=1`);
 T(`dmgMob(B,1e6,true)`); ok('outro bicho morre normal',`B.dead`);
 T(`poison(A,99999,5)`); await vai(6); ok('veneno nao mata',`!A.dead`); 
 T(`typeof Poderes!=='undefined'&&Poderes.levou&&(()=>{try{Poderes.levou(A,50000)}catch(e){console.log('levou',e.message)}})(); typeof Degraus!=='undefined'&&Degraus.levou&&(()=>{try{Degraus.levou(A,50000)}catch(e){console.log('levou2',e.message)}})()`); await vai(.5); ok('devolucao de dano nao mata',`!A.dead`);
 ok('larga o alvo',`P.caca!==A`); await vai(.4); v('tira: '+T(`document.getElementById('petcap').textContent`));
 /* 3) bicho do servidor, vida atrasada chega maior */
 T(`A.dead=true; mobs=mobs.filter(q=>q!==A); window.ENV=[]; const s0=Net.send; Net.send=function(o){ENV.push(o)}; window.C=NV('besouro',3); C.nid='teste1'; C.maxHp=1000; C.hp=1000;`); T(`Partilha.dano=(m,d)=>ENV.push({d,id:m.nid})`);
 T(`dmgMob(C,1e6,true); C.hp=1000; dmgMob(C,1e6,true); dmgMob(C,1e6,true); C.hp=900; dmgMob(C,1e6,false)`); v('enviados ao servidor: '+T(`JSON.stringify(ENV)`)); ok('soma enviada <= 95%',`ENV.reduce((a,e)=>a+(e.d||0),0)<=950`);
 T(`C.hp=50`); await vai(.4); v('tira: '+T(`document.getElementById('petcap').textContent`));
 /* 4) jogar: falha */
 T(`Math.random=()=>.999`); T(`Mascotes.capturar('isca_besouro')`); ok('gastou 5',`P.inv.isca_besouro===18`); T(`Mascotes.capturar('isca_besouro')`); ok('nao joga duas vezes',`P.inv.isca_besouro===18`); await vai(1.6); ok('escapou, segue no modo',`Mascotes.cap && !C.dead && !P.pets.besouro`);
 /* 5) morreu antes (outro jogador): devolve */
 T(`Mascotes.capturar('isca_besouro')`); T(`killMob(C,{semPremio:true})`); await vai(1.6); ok('devolveu as iscas',`P.inv.isca_besouro===18`);
 /* 6) sucesso */
 T(`window.D=NV('besouro',3); Math.random=()=>.5; dmgMob(D,1e6,true); D.nid='z'; const c0=Object.getOwnPropertyDescriptor(Net,'connected'); try{Object.defineProperty(Net,'connected',{get:()=>true,configurable:true})}catch(e){}`); T(`Mascotes.capturar('isca_besouro')`); await vai(1.6); ok('capturou',`P.pets.besouro&&P.pets.besouro.n===1&&D.dead&&!Mascotes.cap`); v('avisou o servidor: '+T(`JSON.stringify(ENV.slice(-2))`)); v('anuncio: '+T(`(document.getElementById('anuncio')||{}).textContent`));
 T(`window.D=NV('besouro',3); dmgMob(D,1e6,true); Mascotes.capturar('isca_besouro'); dmgMob(D,1e6,true); `); T(`mobs.includes(D)`)||0; await vai(.3); T(`if(!D.dead) Mascotes.capturar('isca_besouro')`); 
 /* o golpe antes do modo matou: normal. repete com o modo ligado antes */
 T(`window.D=NV('besouro',3); Mascotes.capturar('isca_besouro'); dmgMob(D,1e6,true); Mascotes.capturar('isca_besouro')`); await vai(1.8); ok('repetido conta',`P.pets.besouro.n===2`); v('iscas: '+T('P.inv.isca_besouro')+' pets '+T('JSON.stringify(P.pets)'));
 /* 7) forte e cheio: pede dois toques */
 T(`Math.random=()=>.999; window.D=NV('besouro',3); Mascotes.capturar('isca_besouro')`); const n0=T('P.inv.isca_besouro'); T(`Mascotes.capturar('isca_besouro')`); ok('bicho cheio pede confirmacao',`P.inv.isca_besouro===${n0}`); v('tira: '+T(`document.getElementById('petcap').textContent`)); T(`Mascotes.capturar('isca_besouro')`); ok('segundo toque joga',`P.inv.isca_besouro===${Math.max(0,n0-5)}`); await vai(1.6);
 v('modo '+T(`!!Mascotes.cap`)+' iscas '+T('P.inv.isca_besouro'));
 /* 8) caçada automática para no fraco; 9) cair cancela */
 T(`Math.random=()=>.4; mobs.slice().forEach(m=>{ if(Math.hypot(m.x-P.x,m.z-P.z)<60){m.dead=true; mobs=mobs.filter(q=>q!==m);} }); P.inv.isca_besouro=5; window.D=NV('besouro',5); Mascotes.capturar('isca_besouro'); AutoCaca.cacar('besouro'); window.LIG=AutoCaca.on`); for(let i=0;i<60;i++){ T('dialogOpen&&closeDialog()'); await vai(.3); await espera(40); if(T('window.LIG=window.LIG||AutoCaca.on')&&!T('AutoCaca.on')) break; } v('auto: '+T(`JSON.stringify([LIG,AutoCaca.on,D.dead,D.hp,D.maxHp,dialogOpen,naCidadeXZ(P.x,P.z)])`)); ok('caça automática para com ele vivo',`LIG && !AutoCaca.on && !D.dead && D.hp<=D.maxHp*.06+1`);
 T(`P.dead=true; P.deadT=3`); await vai(.5); ok('cair cancela a captura',`!Mascotes.cap`);
};
