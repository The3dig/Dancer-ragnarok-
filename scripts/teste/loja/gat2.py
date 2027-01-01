from f import T
a=T(9101)
a.js("""if(!window.pf){window.pj=passoJogo; window.pf=passoFundo; passoJogo=dt=>{if(!window.CONG)pj(dt)}; passoFundo=dt=>{if(!window.CONG)pf(dt)}; const rr=renderer.render; renderer.render=function(x,y){ if(window.PULA==2) return; return rr.call(this,x,y); };} document.querySelector("#lojawin .vt-x,#lojawin [data-ac=fecha]")?.click(); return 1""")
print(a.js("""window.CONG=1; const R={}; const lim=()=>{for(const w of Entradas.cenas.slice())Entradas.larga(w,true)}, n=()=>Entradas.cenas.filter(w=>w.d.eu).length, passo=()=>{P.dead=false;levouEm=-99;pj(.05)}, roda=s=>{for(let i=0;i<s/.05;i++)passo()}, poe=(x,z)=>{P.x=x;P.z=z;P.y=inTower(z)?0:groundY(x,z);P.vy=0};
 lim(); poe(VIL.x+140,VIL.z+60); roda(13); lim(); poe(VIL.x+2,VIL.z+16); roda(.3); R.teleporte=n(); lim(); poe(VIL.x+140,VIL.z+60); roda(.3); R.logoDepois=n(); lim(); roda(13);
 let d=0; const C=k=>[VIL.x+k,VIL.z+16]; while(naCidadeXZ(...C(d))&&d<300)d++; R.borda=d; const anda=(de,ate)=>{for(let i=0;i<=24;i++){poe(...C(de+(ate-de)*i/24));passo()} roda(.2)};
 poe(...C(d+5)); roda(1); lim(); roda(185); lim(); anda(d+5,d-5); R.aPe=n(); lim(); anda(d-5,d+5); anda(d+5,d-5); R.aPeDeNovo=n(); lim();
 roda(13); poe(2080,1700); roda(.4); R.limiar=n(); lim(); roda(13); poe(VIL.x+140,VIL.z+60); roda(.3); lim(); roda(13); for(let i=0;i<6;i++){P.dead=true;P.deadT=.2-i*.05;pj(.05)} poe(VIL.x,VIL.z+16); roda(.3); R.levantou=n(); window.CONG=0; return JSON.stringify(R)""",55))
