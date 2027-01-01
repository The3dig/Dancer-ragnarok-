# fotos das salas: cartão (240x300) e palco (600x760)
import sys,time,subprocess
from f import T
t=T(9102); D='/home/user/lote2/3d/arte/raros'
t.js("""window.CONG=0;dialogOpen=false;for(const i of ['hud','labels','hotbar','slots','tfade','quest','log','menu','touch'])if(document.getElementById(i))document.getElementById(i).style.display='none';if(!window.pf){window.pj=passoJogo;window.pf=passoFundo;passoJogo=dt=>{if(!window.CONG)pj(dt)};passoFundo=dt=>{if(!window.CONG)pf(dt)}} P.montado=false;P.loja.usa=null;for(const k in CasasRaras.LISTA)P.loja.raros['casa:'+k]=1;P.casa=P.casa||{mov:{},bau:{}};for(const k in Casa.MOVEIS)P.casa.mov[k]=1;Casa.entrar();return 1""")
for id in (sys.argv[1].split(',') if len(sys.argv)>1 else ['vulcao','estrelas','cisma','gelo','mar','jardim','trono']):
    t.js(f"window.CONG=0;P.loja.eq={{casa:'{id}'}};P.x=CASA.x+2.6;P.z=CASA.z+2.2;P.face=.2;return 1"); time.sleep(4)
    print(id,t.js("""window.CONG=1;for(let i=0;i<20;i++)pj(.05);L.root&&(L.root.visible=true);const c=camera,p=c.position.clone(),q=c.quaternion.clone(),f=c.fov;c.fov=74;c.position.set(CASA.x-4.6,CASA.y+2.9,CASA.z+6.5);c.lookAt(CASA.x+2.2,CASA.y+2.0,CASA.z-3);c.updateProjectionMatrix();c.updateMatrixWorld(true);document.querySelectorAll('.anuncio,#anuncio,[class*=faixa]').forEach(e=>e.style.display='none');renderer.render(scene,c);const u=renderer.domElement.toDataURL('image/jpeg',.94);c.fov=f;c.position.copy(p);c.quaternion.copy(q);c.updateProjectionMatrix();window.CONG=0;window.__u=u;return u.length""",40))
    import base64; open('csf.jpg','wb').write(base64.b64decode(t.js('return window.__u').split(',')[1]))
    subprocess.run(['convert','csf.jpg','-gravity','center','-resize','x760','-crop','600x760+0+0','+repage','-quality','80',f'{D}/sala_{id}.webp']); subprocess.run(['convert','csf.jpg','-gravity','center','-resize','x300','-crop','240x300+0+0','+repage','-quality','82',f'{D}/casa_{id}.webp'])
