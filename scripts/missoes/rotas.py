from f import T
import json,time
t=T(9101)
ids=json.loads(t.js("return JSON.stringify(Encomendas.todas().filter(q=>!Encomendas.segredo(q)).map(q=>q.id))"))
print(t.js("""P.lv=300; const r=[]; const x=P.x,z=P.z; for(const q of Encomendas.todas()){ if(Encomendas.segredo(q)) continue; for(const f of ['pegar','fazer','entregar']){ P.x=x;P.z=z;P.qGo=null;P.qFocus=null;P.qs={oc:1,done:{},act:{}}; for(const k in Quests.byId) if(k!==q.id&&!/^eq_/.test(k)) P.qs.done[k]=1; if(f!=='pegar'){ P.qs.act[q.id]={k:{}}; if(f==='entregar') for(const s of q.steps){ if(s.kill) P.qs.act[q.id].k[s.kill]=s.n; if(s.item) P.inv[s.item]=99; if(s.reach) P.qs.act[q.id].r=1; } }
 let e=''; try{ Encomendas.ir(q.id); }catch(E){ e='ERRO '+E.message; } let g=null; try { g=Quests.target(); } catch(E) { e+=' ERRO2 '+E.message; } const d=g?(g.name||'')+' '+(g.x|0)+','+(g.z|0):'nada'; if(e||!g||/^eq_(cov|sin|cinz|cp|ess|grev|cb)/.test(q.id)) r.push(q.id+' '+f+': '+e+d); for(const s of q.steps) if(s.item) delete P.inv[s.item]; typeof autoStop==='function'&&autoStop(''); closeDialog(); P.dead=false; } } P.x=x;P.z=z; return r.join('\\n')"""))
print(t.js("return __err.join()||'sem erro'"))
