const B=require('./base');
/* escolhe a toca de cada alfa: chão alcançável desde a cidade do mapa, longe de estrada, NPC, portal, chefe e das outras tocas */
module.exports = async (K) => { const { T, vai, espera } = K; await B.entra(K, {cls:'kravenox', lv:120, evo:1});
 const r = T(`(()=>{
  const INI={reino:[-105,14],praia:[-440,-750],valdora:[-110,-658],floresta:[366,-738],vale:[742,-738],cidade:[1084,-752],memorias:[1452,-752]};
  const TIPOS=[...new Set(SPAWNS.filter(s=>{const D=MOBDEF[s.type];return D&&!D.boss&&!D.mini}).map(s=>s.type))];
  const k=(a,c)=>a*100000+c, VIS={};
  for(const [n,i] of Object.entries(INI)){ const vis=new Set(),f0=[Math.floor(i[0]),Math.floor(i[1])],q=[f0]; vis.add(k(...f0)); const lim=n==='reino'?420:330;
   for(let j=0;j<q.length;j++){const [a,c]=q[j]; for(const [d,e] of [[1,0],[-1,0],[0,1],[0,-1]]){const x=a+d,z=c+e; if(vis.has(k(x,z))||Math.abs(x-f0[0])>lim||Math.abs(z-f0[1])>260||blocked(x+.5,z+.5,.6))continue; vis.add(k(x,z)); q.push([x,z]);}} VIS[n]=vis; }
  const marcos=[...NPCS.filter(n=>!n.hidden).map(n=>[n.x,n.z,13]), ...SPAWNS.filter(s=>s.at&&MOBDEF[s.type]&&(MOBDEF[s.type].boss||MOBDEF[s.type].mini)).map(s=>[s.at.x,s.at.z,26])];
  for(const g of ['VGATE_R','RGATE_P','PGATE','VGATE_V','VGATE_VF','FGATE','FGATE_V','VALE_GATE','VGATE_C','CGATE','MGATE_C','MGATE']){ try{const q=eval(g); marcos.push([q.x,q.z,16]);}catch(e){} }
  marcos.push([Tower.door.x,Tower.door.z,20],[LAIR.x,LAIR.z,30]);
  const estr=(x,z)=>{let d=dRoad(x,z); return d;};
  let s=5; const rd=()=>(s=(s*16807)%2147483647)/2147483647;
  const C={}; for(const t of TIPOS){ const A=SPAWNS.filter(q=>q.type===t); const L=[]; 
    const reg=mapaDe(A[0].at?A[0].at.x:(A[0].area[0]+A[0].area[1])/2, A[0].at?A[0].at.z:(A[0].area[2]+A[0].area[3])/2), vis=VIS[reg];
    for(let i=0;i<5000&&L.length<420;i++){ const q=A[Math.floor(rd()*A.length)]; let x,z; if(q.at){x=q.at.x+(rd()-.5)*24;z=q.at.z+(rd()-.5)*24;} else {x=q.area[0]+1.5+rd()*(q.area[1]-q.area[0]-3);z=q.area[2]+1.5+rd()*(q.area[3]-q.area[2]-3);}
      if(blocked(x,z,1.6)||isWater(x,z)||naCidadeXZ(x,z)||!vis||!vis.has(k(Math.floor(x),Math.floor(z))))continue; let m=1e9; for(const [a,b,rr] of marcos) m=Math.min(m,Math.hypot(a-x,b-z)-rr); L.push([x,z,m,estr(x,z)]); }
    C[t]={reg,L}; }
  /* espalha: melhora a escolha várias vezes, a menor distância manda */
  const E={}; for(const t of TIPOS) E[t]=C[t].L.slice().sort((a,b)=>Math.min(b[2],b[3]*1.5)-Math.min(a[2],a[3]*1.5))[0];
  const nota=(t,c)=>{let d=60; for(const u of TIPOS) if(u!==t&&E[u]&&C[u].reg===C[t].reg) d=Math.min(d,Math.hypot(E[u][0]-c[0],E[u][1]-c[1])); return d+Math.min(0,c[2])*3+Math.min(0,c[3]-12)*1.6;};
  for(let v=0;v<12;v++) for(const t of TIPOS){ let b=null,bn=-1e9; for(const c of C[t].L){const n=nota(t,c); if(n>bn){bn=n;b=c;}} E[t]=b; }
  return JSON.stringify(TIPOS.map(t=>{const c=E[t]; if(!c) return [t,C[t].reg,'NADA',C[t].L.length]; let d=1e9,u0=''; for(const u of TIPOS) if(u!==t&&E[u]){const q=Math.hypot(E[u][0]-c[0],E[u][1]-c[1]); if(q<d){d=q;u0=u;}} return [t,MOBDEF[t].lv,C[t].reg,Math.round(c[0]),Math.round(c[1]),'viz '+Math.round(d)+' '+u0,'marco '+Math.round(c[2]),'estrada '+Math.round(c[3]),zoneOf(c[0],c[1])]; }));
 })()`);
 for (const l of JSON.parse(r)) console.log(l.join(' | '));
 /* alturas */
 console.log(T(`(()=>{const R=[];for(const t of ['pompom','zunzum','besouro','sentinelaMuralha','raizRio','vermeDentes','esferica','caranguejo','guardaOssos','servoPrimeiro','medusa','soldadoMemoria']){MOBDEF['alfa_'+t]=MOBDEF['alfa_'+t]||{...MOBDEF[t],base:t,alfa:true};const a=mobModel(t),b=mobModel('alfa_'+t);R.push(t+' '+(a.h||0).toFixed(2)+' -> '+(b.h||0).toFixed(2)+(a.g.scale.x!==b.g.scale.x?' esc':''));}return R.join('; ')})()`));
};
