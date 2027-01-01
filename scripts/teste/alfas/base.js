const fs=require('fs');
exports.salva=(n,u)=>fs.writeFileSync((process.env.FOTOS||'/tmp/lab/fotos')+'/'+n+'.png',Buffer.from(u.split(',')[1],'base64'));
exports.entra = async (K, o={}) => { const {T,vai,espera}=K;
  const S={name:'Teste',cls:'kravenox',gender:'m',race:'humano',lv:215,xp:0,statV:2,despDev:1,tutorial:{fim:1},inv:{valtrion:1,osso_oco:36},ave:{n:1,d:{}},zeny:1000,hp:9999,sp:999,evo:1,tier:3,skillLv:{},str:60,agi:60,vit:60,int:10,dex:30,luk:10,...o};
  T(`localStorage.setItem('reino-slot-0', JSON.stringify(Object.assign({x:VIL.x+6,z:VIL.z+14}, ${JSON.stringify(S)})))`);
  T(`Audio8.init = () => {}; Audio8.sfx = () => {}; window.WebSocket = class { constructor(){ this.readyState=0; } send(){} close(){} addEventListener(){} }; Object.defineProperty(Net,'pausa',{get:()=>false});`);
  T(`Som.toca = () => {};`);
  T(`{ const r0 = renderer.render; renderer.render = function (s, c) { if (window.PULA && s === scene) return; return r0.call(this, s, c); }; }`); for (let i=0;i<120 && T('!SpriteKit.ready');i++) { T('window.PULA=1'); await vai(.034); await espera(60); if (i===119) console.log('nao carregou'); }
  T('window.PULA=0'); T(`start(true)`); await vai(1); await espera(300); await vai(.5);
};

exports.pula = async (K, s) => { K.T('window.PULA=1'); await K.vai(s); K.T('window.PULA=0'); await K.vai(.034); };
