/* herói comum: roupa comum do nível (raridade até 1), atributos meio a meio, habilidades pela ordem */
exports.js = `
 const D0_=Date.now(); Date.now=()=>D0_+performance.now(); new Date(); 
 window.LOG=[]; {const l0=log; log=function(h,c){LOG.push([Math.round(time),String(h).replace(/<[^>]+>/g,'')]); return l0(h,c)}}
 window.comum=(L,cls)=>{ P.lv=L; P.cls=cls||P.cls; P.equip={}; P.refine={}; P.cards={}; P.buffs={}; P.inv={red:300,blue:300,red_m:L>=40?300:0,blue_m:L>=40?200:0,red_g:L>=60?300:0}; const por={};
  for(const [id,I] of Object.entries(ITEMS)) if(I.kind==='equip'&&!I.set&&!I.linha&&(I.rar||0)<=1&&(I.lv||I.lvMin||0)<=L&&(!I.cls||I.cls===P.cls||(Array.isArray(I.cls)&&I.cls.includes(P.cls)))){ const M=I.mods||{},v=(M.pow||0)*2+(M.def||0)*2+(M.hp||0)/8; const s=I.slot; if(!por[s]||v>por[s][1]) por[s]=[id,v]; }
  for(const [s,[id]] of Object.entries(por)){ if(s==='anel'){P.equip.anel1=id;P.equip.anel2=id}else P.equip[s]=id; }
  const pts=Math.round((L-1)*3); const mago=['erya','seraphyne','mae','lyra'].includes(P.cls); P.str=5+(mago?0:Math.round(pts*.45)); P.vit=5+Math.round(pts*.3); P.agi=5+Math.round(pts*.15); P.dex=5+Math.round(pts*.1); P.int=5+(mago?Math.round(pts*.45):0); P.luk=5; P.tier=L>=100?3:L>=60?2:L>=25?1:0; P.evo=null; P.skillLv={}; let n=L-1; for(const s of SKILLS){ if(typeof tierOk==='function'&&!tierOk(s)) continue; const k=Math.min(10,n); if(k>0){P.skillLv[s.id]=k;n-=k;} } P.hp=stats.maxHp(); P.sp=stats.maxSp(); P.dead=false; try{buildHotbar()}catch(e){} return JSON.stringify({L,eq:P.equip,hp:stats.maxHp(),def:stats.def(),atk:Math.round(stats.atk())}); };
 window.poe=(x,z)=>{P.x=x;P.z=z;P.y=groundY(x,z);P.vy=0;camS.x=x;camS.z=z;camS.y=P.y;P.caca=null;P.qGo=null;};`;
