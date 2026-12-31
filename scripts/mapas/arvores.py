import sys,json
from carimba import tira,t
x,z,r,pre=float(sys.argv[1]),float(sys.argv[2]),float(sys.argv[3]),sys.argv[4]
L=json.loads(t.js(f"""P.x={x};P.z={z};P.y=groundY(P.x,P.z);camS.x=P.x;camS.z=P.z;window.PULA=0;await new Promise(s=>setTimeout(s,1800));window.PULA=1;scene.updateMatrixWorld(true);const o=[],v=new THREE.Vector3(),M=new THREE.Matrix4(); scene.traverse(q=>{{ if(!q.isInstancedMesh||!q.visible) return; q.geometry.computeBoundingBox(); const b=q.geometry.boundingBox,h=b.max.y-b.min.y; if(h<2.4) return; let m=null; for(let i=0;i<q.count;i++){{ q.getMatrixAt(i,M); M.premultiply(q.matrixWorld); v.setFromMatrixPosition(M); const d=Math.hypot(v.x-({x}),v.z-({z})); if(d<{r}&&(!m||d<m[3])) m=[Math.round(v.x*10)/10,Math.round(v.z*10)/10,Math.round(h*10)/10,d,q.count,Math.round((b.max.x-b.min.x)*10)/10]; }} if(m&&!o.some(e=>e[0]===m[0]&&e[1]===m[1])) o.push(m); }}); return JSON.stringify(o)"""))
print(L)
for i,m in enumerate(L[:14]): tira(f'{pre}{i}',x=m[0],z=m[1],px=m[0],pz=m[1]+6,r=.6,ri=1,N=420,larg=max(m[2],m[5])*2.3,cy=m[2]*.4,espera=350,max=20)
