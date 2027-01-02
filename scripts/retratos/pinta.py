# Pinta os retratos das cartas em cima das fotos do modelo (cor + relevo): cenário do lugar, contorno a nanquim, pinceladas.
#   1) python3 scripts/retratos/ret_conf.py
#   2) PORTA=9333 node scripts/teste/vivo.js &   e depois   node scripts/retratos/retratos.js /tmp/fotos scripts/retratos/ret_conf.json   (SO="larva guardiao" faz só alguns)
#   3) PYTHONHASHSEED=0 python3 scripts/retratos/pinta.py /tmp/fotos 3d/arte/cartas larva guardiao      (precisa de numpy, pillow e opencv-python-headless)
#   4) o nome novo entra na lista RETRATOS de 3d/icones.js
# NÃO passar por cima dos pintados no Gemini: kravenox reiCaranguejo guardiaoBranco sombraFonte vermeColosso cap_cespinhos_chefe cap_csemnome_chefe
import numpy as np, cv2, sys, os, json
from PIL import Image
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from ret_conf import L
W,H=720,1080
def rng(s): return np.random.default_rng(abs(hash(s))%(2**32) if not isinstance(s,int) else s)
def hx(c): return np.array([(c>>16)&255,(c>>8)&255,c&255],np.float32)/255
def ruido(w,h,cel,r):
    g=r.random((int(h/cel)+3,int(w/cel)+3)).astype(np.float32); m=cv2.resize(g,None,fx=cel,fy=cel,interpolation=cv2.INTER_CUBIC); return m[:h,:w]
def fbm(w,h,cel,r,n=5,ganho=.55):
    s=np.zeros((h,w),np.float32);a=1;t=0
    for _ in range(n): s+=ruido(w,h,max(2,int(cel)),r)*a;t+=a;a*=ganho;cel/=2
    return np.clip(s/t,0,1)
def suave(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def grad(cores):
    ys=np.linspace(0,1,H)[:,None]; ps=[c[0] for c in cores]; cs=np.array([hx(c[1]) for c in cores]); out=np.stack([np.interp(ys[:,0],ps,cs[:,k]) for k in range(3)],-1)[:,None,:]; return np.repeat(out,W,1).astype(np.float32)
def poe(im,masc,cor,k=1): m=np.clip(masc,0,1)[...,None]*k; return im*(1-m)+(cor if isinstance(cor,np.ndarray) and cor.ndim==3 else np.asarray(cor,np.float32))*m
def tela(): return np.zeros((H,W),np.float32)
def borra(m,s): return cv2.GaussianBlur(m,(0,0),s) if s>0 else m
def poli(m,p,v=1): cv2.fillPoly(m,[np.array(p,np.int32)],v,cv2.LINE_AA)
def traco(m,p,esp,v=1): cv2.polylines(m,[np.array(p,np.int32)],False,v,max(1,int(esp)),cv2.LINE_AA)
def serra(y0,amp,cel,r,exp=1):
    x=np.arange(W); y=np.zeros(W);a=1
    for c in (cel,cel/2,cel/4,cel/9): n=int(W/c)+3; g=r.random(n); y+=np.interp(x/c,np.arange(n),g)*a; a*=.5
    y=y0-(y/1.9)**exp*amp; m=tela(); poli(m,[(0,H)]+[(int(i),int(v)) for i,v in zip(x,y)]+[(W,H)]); return m
def galho(m,x,y,ang,L,esp,r,n=0):
    if L<9 or n>8: return
    x1=x+np.cos(ang)*L; y1=y-np.sin(ang)*L; cv2.line(m,(int(x),int(y)),(int(x1),int(y1)),1,max(1,int(esp)),cv2.LINE_AA)
    k=2 if r.random()<.8 else 3
    for i in range(k): galho(m,x1,y1,ang+(r.random()-.5)*1.25,L*(.66+r.random()*.2),esp*.66,r,n+1)
def arvore(m,x,y,h,r,ang=np.pi/2): galho(m,x,y,ang+(r.random()-.5)*.2,h*.26,h*.055,r)
def coluna(m,x,y,w,h,r,quebra=True):
    t=[(x-w/2,y),(x-w/2,y-h+(r.random()*w*.8 if quebra else 0)),(x-w*.1,y-h-(r.random()*w*.6 if quebra else 0)),(x+w*.2,y-h+(r.random()*w if quebra else 0)),(x+w/2,y-h+(r.random()*w*.5 if quebra else 0)),(x+w/2,y)]; poli(m,t); poli(m,[(x-w*.75,y),(x-w*.75,y-w*.35),(x+w*.75,y-w*.35),(x+w*.75,y)])
def arco(m,x,y,w,h,esp):
    poli(m,[(x-w/2-esp,y),(x-w/2-esp,y-h),(x+w/2+esp,y-h),(x+w/2+esp,y)]); b=tela(); poli(b,[(x-w/2,y+4),(x-w/2,y-h*.55)]+[(int(x-w/2*np.cos(a)),int(y-h*.55-np.sin(a)*h*.36)) for a in np.linspace(0,np.pi,24)]+[(x+w/2,y-h*.55),(x+w/2,y+4)]); m[b>.5]=0
def torre(m,x,y,w,h,ponta=True): poli(m,[(x-w/2,y),(x-w*.44,y-h),(x+w*.44,y-h),(x+w/2,y)]); poli(m,[(x-w*.62,y-h),(x,y-h-(w*1.7 if ponta else w*.2)),(x+w*.62,y-h)])
def neblina(im,cor,r,y0,y1,k=.6,cel=190): n=fbm(W,H,cel,r); ys=np.linspace(0,1,H)[:,None]; return poe(im,suave(y0,y1,ys)*(.35+n*.9),hx(cor),k)
def kuw(im,R):
    im=im.astype(np.float32); g=im.mean(-1); g2=g*g; k=R+1; best=None;bv=None
    for ax,ay in ((0,0),(k-1,0),(0,k-1),(k-1,k-1)):
        f=lambda a: cv2.blur(a,(k,k),anchor=(ax,ay),borderType=cv2.BORDER_REFLECT); m=f(im); v=f(g2)-f(g)**2
        if best is None: best,bv=m,v
        else: q=(v<bv)[...,None]; best=np.where(q,m,best); bv=np.minimum(v,bv)
    return best
def ceu_nuvens(im,r,cor,k=.5,cel=230,y0=0,y1=.7): n=fbm(W,H,cel,r,6); n2=cv2.resize(n[:H//2],(W,H)); ys=np.linspace(0,1,H)[:,None]; return poe(im,suave(.45,.72,n2)*(1-suave(y0+.2,y1,ys)*.8),hx(cor),k)
def luar(im,x,y,raio,cor,k=1): yy,xx=np.mgrid[0:H,0:W]; d=np.hypot(xx-x,yy-y); im=poe(im,np.exp(-(d/(raio*4))**1.2),hx(cor),.45*k); return poe(im,1-suave(raio-3,raio+3,d),hx(cor)*.6+.4,k)
def chao(im,r,y,cor,cor2): m=serra(y,H*.03,160,r); n=fbm(W,H,60,r); c=hx(cor)*(1-n[...,None])+hx(cor2)*n[...,None]; return poe(im,m,c)
def corrente(m,x0,y0,x1,y1,elo,r):
    n=max(3,int(np.hypot(x1-x0,y1-y0)/(elo*1.25))); a=np.degrees(np.arctan2(y1-y0,x1-x0))
    for i in range(n+1): t=i/n; s=np.sin(t*np.pi)*0; cv2.ellipse(m,(int(x0+(x1-x0)*t),int(y0+(y1-y0)*t+s)),(int(elo*.8),int(elo*(.46 if i%2 else .16))),a,0,360,1,max(2,int(elo*.24)),cv2.LINE_AA)

def fundo(b,sem):
    r=rng(sem)
    if b[0]=='t' and b[1:].isdigit():   # as Terras: um pedaço da pintura do lugar, sempre outro
        q=Image.open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../3d/arte/paginas',f'a{int(b[1:]):02d}.webp')).convert('RGB'); k=1.0+r.random()*.35; h=int(540/k); w=int(h*W/H); x=int((960-w)*r.random()); y=int((540-h)*(.25+.75*r.random())); return borra(np.asarray(q.crop((x,y,x+w,y+h)).resize((W,H),Image.BICUBIC)).astype(np.float32)/255,2.2)*.92
    if b=='campo':
        im=grad([(0,0x4a3a58),(.3,0xa8644a),(.52,0xe8a860),(1,0x3a2a1c)]); im=ceu_nuvens(im,r,0x382a40,.75); im=ceu_nuvens(im,r,0xf0b070,.4,150)
        for y,c,a in ((.52,0x7a5468,.16),(.58,0x5a4048,.12)): im=poe(im,borra(serra(H*y,H*a,260,r),2),hx(c))
        m=tela(); torre(m,W*.8,H*.6,46,120); torre(m,W*.88,H*.6,30,80); im=poe(im,borra(m,1.5),hx(0x3e2e3a)); im=chao(im,r,H*.66,0x6a5228,0x9a7a34); m=tela()
        for _ in range(420): x=r.random()*W; y=H*(.72+r.random()*.3); h=30+r.random()*70; traco(m,[(x,y),(x+(r.random()-.5)*24,y-h)],1+r.random()*2,.3+r.random()*.5)
        return poe(im,m,hx(0xb89040),.8)
    if b=='areia':
        im=grad([(0,0x3a3450),(.3,0x9a5a4a),(.5,0xe89a5a),(1,0x4a2c1c)]); im=ceu_nuvens(im,r,0x6a3a3a,.6); im=luar(im,W*(.2+r.random()*.6),H*.3,46,0xffd8a0,.9)
        for y,c,a,s in ((.5,0xa8604a,.1,3),(.58,0x8a4a34,.1,2)): im=poe(im,borra(serra(H*y,H*a,300,r),s),hx(c))
        m=tela(); [coluna(m,W*x,H*.68,w,h,r) for x,w,h in ((.1,44,230),(.27,32,150),(.86,50,280))]; im=poe(im,borra(m,1.2),hx(0x5a3228)); im=chao(im,r,H*.68,0x9a5c34,0xd89858); n=fbm(W,H,34,r); ys=np.linspace(0,1,H)[:,None]; return poe(im,suave(.7,1,ys)*suave(.5,.62,np.sin(ys*170+n*9)*.5+.5),hx(0x7a4428),.5)
    if b=='torre':
        im=grad([(0,0x0e0a1c),(.45,0x2a2048),(1,0x0a0814)]); yy,xx=np.mgrid[0:H,0:W]; im=poe(im,np.exp(-(((xx-W*.5)/(W*.3))**2+((yy-H*.34)/(H*.3))**2)),hx(0x7a5ad0),.75); m=np.ones((H,W),np.float32); b2=tela(); arco(b2,W*.5,H*.8,W*.5,H*.75,10); b3=tela(); poli(b3,[(int(W*.25),int(H*.82)),(int(W*.25),int(H*.4))]+[(int(W*.5-W*.25*np.cos(a)),int(H*.4-np.sin(a)*H*.27)) for a in np.linspace(0,np.pi,24)]+[(int(W*.75),int(H*.4)),(int(W*.75),int(H*.82))]); m-=b3; pd=fbm(W,H,50,r); tj=np.maximum((np.abs(((yy/58)%1)-.5)>.46),(np.abs((((xx+(yy//58%2)*52)/104)%1)-.5)>.475)).astype(np.float32); cor=hx(0x2c2640)*(.6+pd[...,None]*.9)*(1-borra(tj,1)[...,None]*.5); im=poe(im,m,cor)
        for x in (.12,.88): im=poe(im,np.exp(-(((xx-W*x)/90)**2+((yy-H*.36)/130)**2)),hx(0xff9a40),.55); f=tela(); poli(f,[(W*x-14,H*.38),(W*x,H*.31),(W*x+14,H*.38)]); im=poe(im,borra(f,3),hx(0xffe0a0))
        return chao(im,r,H*.84,0x1a1628,0x352c50)
    if b in('valdora','cinzas'):
        im=grad([(0,0x140c10),(.35,0x5a1c14),(.6,0xd85a20),(1,0x1a0c08)]); im=ceu_nuvens(im,r,0x1a1014,.85,240); im=ceu_nuvens(im,r,0xff7a30,.35,120)
        for y,c,s,q in ((.6,0x7a2c1a,3,9),(.68,0x3a1610,1.4,7)):
            m=tela()
            for i in range(q): torre(m,W*r.random(),H*(y+.02),40+r.random()*70,90+r.random()*230,r.random()<.6)
            m=np.maximum(m,serra(H*y,H*.05,90,r)); im=poe(im,borra(m,s),hx(c)); f=fbm(W,H,46,r); ys=np.linspace(0,1,H)[:,None]; im=poe(im,suave(.5,.74,f)*np.exp(-((ys-y)/.07)**2),hx(0xffa030),.85)
        im=chao(im,r,H*.8,0x1c100c,0x4a2414); m=tela(); [cv2.circle(m,(int(r.random()*W),int(r.random()*H)),int(1+r.random()*3),.4+r.random()*.6,-1,cv2.LINE_AA) for _ in range(170)]; return poe(im,m,hx(0xffb050))
    if b=='floresta':
        im=grad([(0,0x141c24),(.4,0x4a5c68),(.62,0x8a9a9c),(1,0x10140f)]); im=luar(im,W*(.3+r.random()*.4),H*.24,40,0xd0dce4,.7)
        for y,c,s,q,h in ((.66,0x5e6e74,4,9,520),(.74,0x34424a,2,7,680),(.86,0x141c20,.8,3,1000)):
            m=tela(); xs=[r.random()*W for _ in range(q)] if q>3 else [W*.02,W*.98,W*.12]
            for x in xs: arvore(m,x,H*y,h*(.7+r.random()*.5),r)
            im=poe(im,borra(m,s),hx(c)); im=neblina(im,0x9aaab0,r,.45,.8,.3)
        im=chao(im,r,H*.86,0x141a14,0x323c2e); m=tela()
        for _ in range(7): x=r.random()*W; h=30+r.random()*70; poli(m,[(x-9,H*.9),(x+r.random()*20-10,H*.9-h),(x+9,H*.9)])
        return poe(im,m,hx(0x7a5ac0),.7)
    if b=='praia':
        im=grad([(0,0x4a3a5a),(.28,0xc8604a),(.45,0xf0a060),(.47,0x3a6a78),(.72,0x1c4450),(1,0x6a5238)]); im=ceu_nuvens(im,r,0x4a3448,.75,220,0,.5); im=ceu_nuvens(im,r,0xffb070,.4,130,0,.5); im=luar(im,W*(.25+r.random()*.5),H*.42,40,0xffd090,.8); im[int(H*.47):]=im[int(H*.47):]
        im=poe(im,borra(serra(H*.47,H*.1,340,r,2.2),1.5)*(np.arange(H)[:,None]<H*.475),hx(0x4a3448)); yy,xx=np.mgrid[0:H,0:W]; n=fbm(W,H,90,r); on=np.sin(np.maximum(0,yy-H*.47)**.82*.62+n*7+xx*.006); im=poe(im,suave(.72,.96,on)*((yy>H*.48)&(yy<H*.8)),hx(0xe8f0e8),.65); a=serra(H*.8,H*.03,200,r); im=poe(im,a,hx(0x9a7a50)*(.7+.6*fbm(W,H,40,r)[...,None])); im=poe(im,np.clip(borra(serra(H*.79,H*.03,200,rng(sem)),3)-a,0,1),hx(0xf0f4ee),.6)
        m=tela(); [cv2.ellipse(m,(int(W*x),int(H*y)),(int(w),int(w*.45)),0,0,360,1,-1,cv2.LINE_AA) for x,y,w in ((.06,.9,90),(.95,.86,80),(.86,.95,120))]; return poe(im,m,hx(0x3a3230)*(.6+fbm(W,H,30,r)[...,None]))
    if b=='vale':
        im=grad([(0,0x12161f),(.4,0x3a4456),(.65,0x7c889a),(1,0x141820)]); im=ceu_nuvens(im,r,0x1a202c,.8); im=luar(im,W*(.25+r.random()*.5),H*.2,50,0xc8d4e8,.85)
        for y,c,a,s in ((.56,0x566274,.16,4),(.64,0x3a4454,.12,2)): im=poe(im,borra(serra(H*y,H*a,220,r),s),hx(c))
        m=tela(); poli(m,[(0,H*.62),(W,H*.57),(W,H*.6),(0,H*.655)]); [poli(m,[(W*x-13,H*.6),(W*x-17,H*.86),(W*x+17,H*.86),(W*x+13,H*.6)]) for x in np.linspace(.04,.96,7)]; im=poe(im,borra(m,1.6),hx(0x2a313e)); im=neblina(im,0xa8b4c8,r,.5,.75,.6); m=tela()
        for _ in range(9): x=r.random()*W; y=H*(.84+r.random()*.12); w=20+r.random()*16; h=50+r.random()*46; poli(m,[(x-w,y),(x-w,y-h*.7)]+[(int(x-w*np.cos(a)),int(y-h*.7-np.sin(a)*w*.9)) for a in np.linspace(0,np.pi,12)]+[(x+w,y-h*.7),(x+w,y)])
        im=poe(im,borra(m,.8),hx(0x1a2028)); im=chao(im,r,H*.93,0x12161c,0x2a323c); return neblina(im,0xb8c4d6,r,.72,1.05,.5)
    if b=='submersa':
        im=grad([(0,0x2a7a98),(.35,0x145a78),(.7,0x0a3048),(1,0x04121e)]); yy,xx=np.mgrid[0:H,0:W]; ra=np.sin((xx-W*.5)/(yy+220)*15+fbm(W,H,260,r)*3); im=poe(im,suave(.4,1,ra)*(1-suave(0,.75,yy/H)),hx(0xb0f0ff),.4)
        for y,c,s,q in ((.66,0x1c5a74,4,8),(.78,0x0e3a50,1.8,6)):
            m=tela(); [torre(m,W*r.random(),H*y,46+r.random()*70,140+r.random()*330,r.random()<.5) for _ in range(q)]; arco(m,W*(.2+r.random()*.6),H*y,120,210,26); m=np.maximum(m,serra(H*y,H*.04,120,r)); im=poe(im,borra(m,s),hx(c))
        m=tela()
        for _ in range(16): x=r.random()*W; traco(m,[(x+np.sin(i*.8+x)*13,H-i*30) for i in range(int(5+r.random()*13))],5+r.random()*7,.8)
        im=poe(im,m,hx(0x0c4a44)); m=tela(); [cv2.circle(m,(int(r.random()*W),int(r.random()*H)),int(2+r.random()*7),.7,1,cv2.LINE_AA) for _ in range(46)]; return poe(im,m,hx(0xc8f8ff),.7)
    if b=='rio':
        im=grad([(0,0x0a1024),(.4,0x1e3458),(.56,0x4a7090),(.58,0x16304c),(1,0x060c18)]); m=tela(); [cv2.circle(m,(int(r.random()*W),int(r.random()*H*.5)),1 if r.random()<.8 else 2,.3+r.random()*.7,-1,cv2.LINE_AA) for _ in range(210)]; im=poe(im,m,hx(0xe0ecff)); im=luar(im,W*(.25+r.random()*.5),H*.2,44,0xd8e8ff,.8); im=poe(im,borra(serra(H*.58,H*.14,200,r),2)*(np.arange(H)[:,None]<H*.58),hx(0x14243c)); m=tela(); [arvore(m,W*x,H*.6,300,r) for x in (.05,.93)]; im=poe(im,borra(m,1),hx(0x0c1828)); yy,xx=np.mgrid[0:H,0:W]; on=np.sin(np.maximum(0,yy-H*.58)**.85*.55+fbm(W,H,110,r)*8); im=poe(im,suave(.8,1,on)*(yy>H*.59),hx(0x7ab0d8),.4)
        for _ in range(26): x,y,q=r.random()*W,H*(.35+r.random()*.6),3+r.random()*7; im=poe(im,np.exp(-(np.hypot(xx-x,yy-y)/(q*3.2))**1.3),hx(0xffe8a8 if r.random()<.6 else 0xa8f0ff),.9)
        return im
    if b=='cata':
        im=grad([(0,0x0a0e0a),(.5,0x24301f),(1,0x060806)]); yy,xx=np.mgrid[0:H,0:W]; im=poe(im,np.exp(-(((xx-W*.5)/(W*.36))**2+((yy-H*.4)/(H*.32))**2)),hx(0x5aa860),.6); m=np.ones((H,W),np.float32); b3=tela(); poli(b3,[(int(W*.2),int(H*.9)),(int(W*.2),int(H*.42))]+[(int(W*.5-W*.3*np.cos(a)),int(H*.42-np.sin(a)*H*.3)) for a in np.linspace(0,np.pi,24)]+[(int(W*.8),int(H*.42)),(int(W*.8),int(H*.9))]); m-=b3; im=poe(im,m,hx(0x2a281e)*(.5+fbm(W,H,46,r)[...,None])); c=tela(); d=tela()
        for y in np.arange(20,H*.92,46):
            for x in np.arange((int(y)//46%2)*23,W+30,46):
                xx0=x+r.random()*6; 
                if b3[int(min(H-1,y)),int(np.clip(xx0,0,W-1))]>.5 : continue
                cv2.ellipse(c,(int(xx0),int(y)),(17,19),0,0,360,.75+r.random()*.25,-1,cv2.LINE_AA); cv2.ellipse(c,(int(xx0),int(y+17)),(10,8),0,0,360,.7,-1,cv2.LINE_AA)
                for s in (-7,7): cv2.circle(d,(int(xx0+s),int(y+2)),5,1,-1,cv2.LINE_AA)
                cv2.circle(d,(int(xx0),int(y+10)),2,1,-1)
        im=poe(im,borra(c,.8),hx(0x6a6248),.85); im=poe(im,borra(d,.8),hx(0x0c0c08),.95); return neblina(im,0x5ab068,r,.62,1.05,.5)
    if b=='vazio':
        im=grad([(0,0x08040f),(.5,0x241040),(1,0x06030c)]); n=fbm(W,H,260,r,6); im=poe(im,suave(.48,.75,n),hx(0x7a38d0),.7); im=poe(im,suave(.6,.8,fbm(W,H,140,r,5)),hx(0xe070ff),.35); m=tela(); [cv2.circle(m,(int(r.random()*W),int(r.random()*H)),1,.3+r.random()*.7,-1) for _ in range(230)]; im=poe(im,m,hx(0xf0e0ff)); m=tela()
        for _ in range(4):
            x,y=r.random()*W,r.random()*H*.5; p=[(x,y)]
            for _ in range(13): x+=(r.random()-.5)*110; y+=r.random()*80; p.append((x,y))
            traco(m,p,3)
        im=poe(im,borra(m,9),hx(0xa050ff),1); im=poe(im,m,hx(0xf0d0ff)); m=tela(); [torre(m,W*x,H*.9,w,h) for x,w,h in ((.08,70,420),(.22,46,260),(.92,80,480),(.78,44,240))]; im=poe(im,borra(m,1.5),hx(0x120a20)); return chao(im,r,H*.9,0x0e0818,0x2a1844)
    if b=='cap1':
        im=grad([(0,0x050816),(.5,0x16264e),(1,0x04060f)]); im=poe(im,suave(.45,.8,fbm(W,H,260,r,6)),hx(0x3a62b0),.55)
        for e,s,c,q in ((16,5,0x3a5488,7),(28,2.2,0x24386a,5),(52,.8,0x101c3a,3)):
            m=tela(); [corrente(m,r.random()*W*1.2-60,-40,r.random()*W*1.2-60,H+40,e,r) for _ in range(q)]; im=poe(im,borra(m,s),hx(c))
        m=tela()
        for _ in range(5): x,y,w=r.random()*W,H*(.3+r.random()*.65),50+r.random()*90; poli(m,[(x-w,y),(x-w*.5,y-w*.2),(x+w*.6,y-w*.16),(x+w,y),(x+w*.3,y+w*.8),(x-w*.1,y+w*.5),(x-w*.5,y+w*.6)])
        return poe(im,borra(m,1.2),hx(0x18244a)*(.6+fbm(W,H,40,r)[...,None]))
    if b=='cap2':
        im=grad([(0,0x2a0c10),(.35,0x8a2c24),(.55,0xd8744a),(1,0x1c0a0a)]); im=ceu_nuvens(im,r,0x3a1014,.8); im=poe(im,borra(serra(H*.62,H*.34,420,r),3),hx(0x6a2a28)); m=tela()
        for i in range(12): torre(m,W*r.random(),H*(.5+r.random()*.2),34+r.random()*40,70+r.random()*150)
        im=poe(im,borra(m,1.6),hx(0x48201f)); m=tela()
        for _ in range(16):
            x=r.random()*W; w=16+r.random()*24; h=170+r.random()*330; k=(r.random()-.5)*150; poli(m,[(x-w,H),(x+k*.45-w*.5,H-h*.55),(x+k,H-h),(x+k*.45+w*.5,H-h*.55),(x+w,H)])
        im=poe(im,borra(m,.8),hx(0x18090c)); return chao(im,r,H*.93,0x1c0c0c,0x40201a)
    if b=='cap3':
        im=grad([(0,0x140c06),(.5,0x4a2e16),(1,0x100804)]); yy,xx=np.mgrid[0:H,0:W]; im=poe(im,np.exp(-(((xx-W*.5)/(W*.22))**2+((yy-H*.42)/(H*.35))**2)),hx(0xffc870),.75)
        for lado in (-1,1):
            for f in range(3):
                esc=1-f*.28; x0=W*.5+lado*W*(.1+.0)*(1 if f==2 else 0); xa=W*.5+lado*W*(.5-f*.13); xb=W*.5+lado*W*(.5-(f+1)*.13); mm=tela(); poli(mm,[(xa,-20+f*60),(xb,-20+(f+1)*66),(xb,H*.93-(f+1)*38),(xa,H*1.02-f*42)]); im=poe(im,mm,hx(0x2a180c))
                n=15
                for p in range(n):
                    ya0=(-20+f*60)+(H*1.02-f*42-(-20+f*60))*p/n; ya1=(-20+f*60)+(H*1.02-f*42-(-20+f*60))*(p+1)/n; yb0=(-20+(f+1)*66)+(H*.93-(f+1)*38-(-20+(f+1)*66))*p/n; yb1=(-20+(f+1)*66)+(H*.93-(f+1)*38-(-20+(f+1)*66))*(p+1)/n; q=9
                    for j in range(q):
                        a,b_=j/q,(j+.84)/q; al=.12+r.random()*.22; c=[0x7a2a1a,0x2a4a5a,0x4a5a2a,0x8a6a2a,0x5a2a4a,0x9a7a4a,0x3a2a1a][int(r.random()*7)]; bb=tela() if False else None
                        L=lambda t,u:(xa+(xb-xa)*t,(ya0+(yb0-ya0)*t)*(1-u)+(ya1+(yb1-ya1)*t)*u); pts=np.array([L(a,al),L(b_,al),L(b_,.9),L(a,.9)],np.int32); cv2.fillPoly(im,[pts],[float(v) for v in hx(c)*(.5+f*.16+r.random()*.25)],cv2.LINE_AA)
        m=tela()
        for _ in range(9): x,y,w=r.random()*W,H*r.random()*.7,18+r.random()*22; poli(m,[(x-w,y-w*.5),(x,y),(x+w,y-w*.6),(x+w*.9,y-w*.1),(x,y+w*.42),(x-w*.9,y)])
        im=poe(im,borra(m,1),hx(0xe8d8b0),.85); return chao(im,r,H*.94,0x1c1008,0x4a3018)
    if b=='cap4':
        im=grad([(0,0x04030f),(.5,0x1e1450),(1,0x05030e)]); im=poe(im,suave(.45,.78,fbm(W,H,240,r,6)),hx(0x6a4ad0),.55); im=poe(im,suave(.6,.85,fbm(W,H,170,r,5)),hx(0xe0a8ff),.3); yy,xx=np.mgrid[0:H,0:W]; m=tela(); [cv2.circle(m,(int(r.random()*W),int(r.random()*H)),1 if r.random()<.85 else 2,.3+r.random()*.7,-1,cv2.LINE_AA) for _ in range(420)]; im=poe(im,m,hx(0xfff8e8))
        m=tela(); poli(m,[(W*.47,H*.5),(W*.53,H*.5),(W*.95,H),(W*.05,H)]); im=poe(im,borra(m,20)*(.4+fbm(W,H,30,r)*.9),hx(0xd8ccff),.6)
        for y,c,s in ((.52,0x3a2e78,2.4),(.62,0x1c1444,1)):
            m=tela()
            for i in range(7): x=W*r.random(); y1=H*(y+(r.random()-.3)*.14); w=34+r.random()*40; torre(m,x,y1,w,90+r.random()*200); poli(m,[(x-w*.7,y1),(x+w*.7,y1),(x,y1+w*1.3)])
            im=poe(im,borra(m,s),hx(c)); ja=tela(); [cv2.rectangle(ja,(int(r.random()*W),int(H*(y-.16+r.random()*.16))),(0,0),0) for _ in range(1)]; pts=np.argwhere(m>.9); 
            if len(pts): [cv2.circle(im,(int(pts[i][1]),int(pts[i][0])),2,(1.0,.85,.5),-1) for i in r.integers(0,len(pts),70)]
        return im
    if b=='cap5':
        im=grad([(0,0xb8c2d4),(.5,0xe6eaf2),(1,0xc4cad8)]); im=poe(im,suave(.45,.8,fbm(W,H,260,r,6)),hx(0xffffff),.7)
        for y,e,c,s,q in ((.62,.5,0xaab4c8,3,6),(.8,.85,0x8490a8,1.2,4)):
            for _ in range(q):
                x=W*r.random(); w=62*e*1.6; h=250*e; Y=H*(y+(r.random()-.5)*.06); m=tela(); poli(m,[(x-w,Y),(x-w,Y-h),(x+w,Y-h),(x+w,Y)]); im=poe(im,borra(m,s),hx(c)); m=tela(); poli(m,[(x-w*.78,Y),(x-w*.78,Y-h*.93),(x+w*.78,Y-h*.93),(x+w*.78,Y)]); im=poe(im,borra(m,s),hx(0x5a6a88 if r.random()<.6 else 0xfff0c8)); m=tela(); poli(m,[(x-w*.78,Y),(x-w*.78,Y-h*.93),(x+w*.12,Y-h*.86),(x+w*.12,Y+h*.05)]); im=poe(im,borra(m,s),hx(0xe8e0d0))
        m=tela()
        for _ in range(12): x,y,w=r.random()*W,H*r.random(),14+r.random()*20; a=r.random()*3; poli(m,[(x+w*np.cos(a+t)*k,y+w*np.sin(a+t)*k) for t,k in ((.7,1.2),(2.4,1.2),(3.9,1.2),(5.5,1.2))])
        return poe(im,borra(m,1),hx(0xffffff),.95)
    return grad([(0,0x202028),(1,0x101014)])
def pinta(tipo,bioma,pasta,saida):
    cor=np.asarray(Image.open(f'{pasta}/{tipo}_cor.png').convert('RGBA')).astype(np.float32)/255; nor=np.asarray(Image.open(f'{pasta}/{tipo}_nor.png').convert('RGBA')).astype(np.float32)/255; a=cor[...,3]; r=rng(tipo)
    bg=np.clip(fundo(bioma,tipo+bioma),0,1).astype(np.float32); bg=kuw(kuw(bg,9),6); claro=bioma in ('cap5','t5')
    # luz atrás do bicho, para ele saltar do fundo
    yy,xx=np.mgrid[0:H,0:W]; ys,xs=np.where(a>.5); cx,cy=(xs.mean(),ys.mean()) if len(xs) else (W/2,H/2); halo=np.exp(-(((xx-cx)/(W*.46))**2+((yy-cy)/(H*.36))**2)); bg=bg*(.72+.5*halo[...,None]) if not claro else bg*(.9+.1*halo[...,None])
    c=cor[...,:3].copy(); fora=a<.5; f=c.copy(); 
    m8=(a>.5).astype(np.uint8); soma=cv2.GaussianBlur(c*m8[...,None],(0,0),7); ps=cv2.GaussianBlur(m8.astype(np.float32),(0,0),7)[...,None]+1e-4; f[fora]=(soma/ps)[fora]     # estende a cor para fora (o filtro não suja a borda)
    p=kuw(f,5)*.62+kuw(f,3)*.38; lum=p.max(-1,keepdims=True)
    # exposição: bicho escuro sobe até dar para ler as formas; claro quase não muda
    val=lum[...,0][a>.5]; q50,q92=(np.percentile(val,50),np.percentile(val,92)) if len(val) else (.4,.8); ganho=np.clip(.80/max(q92,.05),.9,2.2); p=p*ganho; gm=np.clip(np.log(.36)/np.log(np.clip(q50*ganho,.04,.9)),.52,1.05); lu=np.clip(p.max(-1,keepdims=True),1e-3,None); p=p*(np.minimum(lu,1)**gm/lu)
    p=np.clip(p,0,1); lum=p.mean(-1,keepdims=True); p=lum+(p-lum)*np.clip(.92-(ganho-1)*.28-(1-gm)*.3,.5,.92); p=np.clip((p-.45)*1.12+.45,0,1)
    # pinceladas: ruído esticado na direção da luz
    pn=cv2.GaussianBlur(ruido(W,H,3,r),(0,0),.8); k=np.zeros((15,15),np.float32); cv2.line(k,(1,13),(13,1),1,1); pn=cv2.filter2D(pn,-1,k/k.sum()); p*=(1+(pn-pn.mean())[...,None]*.55)
    # nanquim: dobras do relevo e silhueta
    n=nor[...,:3]*2-1; n[fora]=0; g=np.zeros((H,W),np.float32)
    for q in range(3): gx=cv2.Sobel(n[...,q],cv2.CV_32F,1,0,ksize=3); gy=cv2.Sobel(n[...,q],cv2.CV_32F,0,1,ksize=3); g+=gx*gx+gy*gy
    # luz de contorno pintada, do lado de trás
    rc=hx(L[bioma][3]); cn=suave(.62,.93,n[...,0]*.86+n[...,1]*.42); cn=borra(cn,1.2)*(a>.5)*(.55+.7*fbm(W,H,50,r,3)); p=poe(p,cn,np.clip(rc*1.1+.12,0,1),.62)
    g=np.sqrt(g); li=suave(1.15,2.9,g)*(a>.4); li=cv2.dilate(li,np.ones((2,2),np.uint8)); li=borra(li,.8); irr=.6+.65*fbm(W,H,40,r,3); li=np.clip(li*irr,0,1)
    # sombra riscada nas partes escuras (hachura)
    som=1-suave(.05,.3,p.mean(-1)); ha=(np.sin((xx+yy)*.62+fbm(W,H,30,r,2)*5)>.35).astype(np.float32); ha=borra(ha,.7)*som*.16*(a>.5)
    tinta=hx(0x0c0810 if not claro else 0x1a1c2a); p=poe(p,li,tinta,.84); p=poe(p,ha,tinta,1)
    b=borra(a,.7); d=cv2.dilate(a,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(9,9))); d=borra(d,1); cont=np.clip(d*(.75+.4*fbm(W,H,60,r,3)),0,1)
    im=poe(bg,borra(cv2.dilate(a,np.ones((27,27),np.uint8)),15),tinta if not claro else hx(0x5a6480),.42); im=poe(im,cont,tinta,.95); im=poe(im,b,p)
    # poeira na frente, embaixo, e canto escuro
    fr=fbm(W,H,210,r,5); base={'campo':0x5a3a20,'areia':0xa8643a,'torre':0x3a2a60,'valdora':0xc84a18,'cinzas':0xc84a18,'floresta':0x7a8a90,'praia':0x5a7a80,'vale':0xa0acc0,'submersa':0x1a6a80,'rio':0x3a6a90,'cata':0x3a7a44,'vazio':0x5a28a0,'cap1':0x2a4a90,'cap2':0x8a2a1c,'cap3':0x8a5a20,'cap4':0x5a3ab8,'cap5':0xffffff}.get(bioma,L[bioma][3]//2&0x7f7f7f)
    im=poe(im,suave(.8,1.08,yy/H)*(.25+fr),hx(base),.62); v=1-suave(.62,1.25,np.hypot((xx-W/2)/(W/2),(yy-H/2)/(H/2)))*(.55 if not claro else .22); im=im*v[...,None]; im*=1+(ruido(W,H,2,r)[...,None]-.5)*.05
    im=(np.clip(im,0,1)*255).astype(np.uint8); os.makedirs(saida,exist_ok=True); q=Image.fromarray(im).resize((400,600),Image.LANCZOS); q.save(f'{saida}/{tipo}.webp',quality=80,method=6); return q
if __name__=='__main__':
    from ret_conf import T; from concurrent.futures import ProcessPoolExecutor
    pasta,saida,*so=sys.argv[1:]; LT=[t for t in (so or T) if os.path.exists(f'{pasta}/{t}_cor.png')]
    with ProcessPoolExecutor(4) as ex: list(ex.map(pinta,LT,[T[t][0] for t in LT],[pasta]*len(LT),[saida]*len(LT)))
    print(len(LT),'pintados')
