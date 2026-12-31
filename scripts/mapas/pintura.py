"""O que os mapas de perto têm em comum: chão pintado, estrada, serra, figuras com sombra. Quem usa: regioes.py"""
import os,sys,numpy as np
from PIL import Image,ImageFilter,ImageDraw
from scipy import ndimage as nd
AQUI=os.path.dirname(os.path.abspath(__file__))+'/'; sys.path.insert(0,AQUI); from pecas import separa; from pedras import PEDRA
CAR=AQUI+'figuras/'; MAPA=AQUI+'../../3d/arte/mapas/'; PM=6
def hsh(x,y): s=np.sin(x*127.1+y*311.7)*43758.5453; return s-np.floor(s)
def vn(x,y):
    ix,iy=np.floor(x),np.floor(y); fx,fy=x-ix,y-iy; u,v=fx*fx*(3-2*fx),fy*fy*(3-2*fy); a,b,c,d=hsh(ix,iy),hsh(ix+1,iy),hsh(ix,iy+1),hsh(ix+1,iy+1); return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v
def fbm(x,y): return vn(x,y)*.55+vn(x*2.1+3,y*2.1)*.3+vn(x*4.3,y*4.3+7)*.15
def mist(A,B,k): return A+(np.asarray(B,float)-A)*(k[...,None] if np.ndim(k) else k)
def liso(a,b,v): t=np.clip((v-a)/(b-a),0,1); return t*t*(3-2*t)
def tom(p,k=(1,1,1),so=(0,0,0),sat=1.0): A=np.asarray(p).astype(float).copy(); c=A[...,:3]; l=c.mean(-1,keepdims=True); A[...,:3]=np.clip((l+(c-l)*sat)*np.array(k)+np.array(so),0,255); return Image.fromarray(A.astype(np.uint8))
def abre(n): return Image.open(CAR+n+'.webp').convert('RGBA')
def car(n): A=abre(n); return A.crop(A.getbbox())
def corta(n,x0,y0,x1,y1): A=abre(n); w,h=A.size; A=A.crop((int(x0*w),int(y0*h),int(x1*w),int(y1*h))); return A.crop(A.getbbox())
def maior(n,q=400,j=1): return max(separa(n,q,j),key=lambda p:p.width*p.height)
class Terra:
    def __init__(s,nome,area,semente=1):
        s.nome,s.A=nome,area; s.W,s.H=round(area[2]*PM),round(area[3]*PM); W,H=s.W,s.H; s.X,s.Y=np.meshgrid(np.arange(W,dtype=float),np.arange(H,dtype=float)); s.fx,s.fy=s.X/1800,s.Y/1440; s.se=semente
        s.n1,s.n2,s.n3=fbm(s.fx*7,s.fy*6),fbm(s.fx*24+5,s.fy*19),fbm(s.fx*60,s.fy*48+3); s.grande,s.medio,s.fino=s.g1(120,1+semente),s.g1(34,2+semente),s.g1(5,3+semente); s.wx,s.wz=s.X/PM+area[0],s.Y/PM+area[1]; s.wob=(s.n1-.5)*26+(s.n2-.5)*11; s.FIG=[]; s.VIA=[]; s.rn=np.random.default_rng(5+semente); s.OC=[]; s.MATA=[]; s.pode=np.ones((H,W),bool)
    def g1(s,q,se): z=nd.gaussian_filter(np.random.default_rng(se).normal(size=(s.H,s.W)),q); return z/z.std()
    def pt(s,x,z): return ((x-s.A[0])*PM,(z-s.A[1])*PM)
    def chao(s,c0,c1,c2,a=.5): return mist(mist(np.zeros((s.H,s.W,3))+c0,c1,np.clip(.5+s.grande*.38,0,1)),c2,np.clip(.1+s.medio*.42,0,1)*a)
    def pinta(s,G):
        """luz de relevo e pincelada"""
        alt=s.grande*1.3+s.medio*.5+s.fino*.06; gy,gx=np.gradient(alt); G=G*np.clip(1+(-gx-gy)*5.2,.80,1.2)[...,None]; A=G+(s.fino*4.2)[...,None]; r,o=5,3; m=[nd.uniform_filter(A[...,c],r,mode='nearest') for c in range(3)]; l=A.mean(-1); m1=nd.uniform_filter(l,r,mode='nearest'); va=nd.uniform_filter(l*l,r,mode='nearest')-m1*m1; S=[(nd.shift(va,q,order=0,mode='nearest'),[nd.shift(c,q,order=0,mode='nearest') for c in m]) for q in ((-o,-o),(-o,o),(o,-o),(o,o))]; k=np.argmin(np.stack([q[0] for q in S]),0); K=np.stack([np.choose(k,[q[1][c] for q in S]) for c in range(3)],-1); G=np.stack([nd.gaussian_filter(K[...,c]*.62+G[...,c]*.38,1.5) for c in range(3)],-1); return G*(1+s.g1(1.6,9)*.022+s.g1(7,10)*.03)[...,None]
    def comeca(s,C): s.im=Image.fromarray(np.clip(C,0,255).astype(np.uint8)).convert('RGBA')
    def linha(s,pts,larg,cor,borda=None,via=True,n=80,mapa=True):
        P=[]; pts=[np.array(s.pt(*p) if mapa else p,float) for p in pts]
        if via: s.VIA+=list(zip(pts,pts[1:]))
        for i in range(len(pts)-1):
            a,b,c,d=pts[max(0,i-1)],pts[i],pts[i+1],pts[min(len(pts)-1,i+2)]
            for t in np.linspace(0,1,n,endpoint=False): P.append(.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t**3))
        o=Image.new('RGBA',(s.W,s.H)); d=ImageDraw.Draw(o); var=nd.gaussian_filter1d(np.random.default_rng(3).normal(size=len(P)),9)*2.4
        for f_,c_ in ((.68,borda),(.5,cor)):
            if not c_: continue
            for q,v in zip(P,var): R=larg*f_*(1+v*.10); d.ellipse([q[0]-R,q[1]-R,q[0]+R,q[1]+R],fill=c_)
            o=o.filter(ImageFilter.GaussianBlur(3 if f_>.6 else 1.6)); d=ImageDraw.Draw(o)
        s.im.alpha_composite(o)
    def estrada(s,pts,larg=28,cor=(206,178,128,225),borda=(74,54,40,130)): s.linha(pts,larg,cor,borda); s.linha(pts,larg*.5,tuple(min(255,c+20) for c in cor[:3])+(110,),via=False)
    def fig(s,p,xy,t,sombra=.42,larg=False,cima=0): s.FIG.append((xy[1]+cima,p,xy,t/(p.width if larg else p.height),sombra))
    def cena(s,n,x,z,metros,guarda=0,k=1.0,sombra=.36,t=None,cima=0):
        """a foto inteira de um lugar, no tamanho e no ponto certos (metros: a largura da foto)"""
        A=abre(n) if isinstance(n,str) else n; 
        if t: A=t(A)
        w=metros*PM*k; cx,cy=s.pt(x,z); esc=w/A.width; b=A.getbbox(); B=A.crop(b); s.FIG.append((cy+(b[3]/A.height-.5)*w+cima,B,(cx+((b[0]+b[2])/2/A.width-.5)*w,cy+(b[3]/A.height-.5)*w),esc,sombra))
        if guarda: s.guarda(x,z,guarda)
    def guarda(s,x,z,r): p=s.pt(x,z); s.OC.append((p[0],p[1],r*PM))
    def livre(s,xy,dv,folga=0):
        i,j=int(np.clip(xy[1],0,s.H-1)),int(np.clip(xy[0],0,s.W-1))
        if not s.pode[i,j]: return False
        for a,b in s.VIA:
            q=np.array(xy); v=b-a
            if np.hypot(*(q-(a+v*np.clip(np.dot(q-a,v)/max(1e-6,np.dot(v,v)),0,1))))<dv: return False
        return all(np.hypot(xy[0]-o[0],(xy[1]-o[1])*1.2)>o[2]+folga for o in s.OC)
    def mata(s,x,z,n,raio,esp,alt,passo=34,var=.16,dv=34):
        c=s.pt(x,z); k=0
        for _ in range(n*14):
            if k>=n: break
            a=s.rn.uniform(0,6.283); d=raio*PM*np.sqrt(s.rn.uniform(0,1)); xy=(c[0]+np.cos(a)*d*1.2,c[1]+np.sin(a)*d*.9)
            if not (30<xy[0]<s.W-30 and 50<xy[1]<s.H-24) or not s.livre(xy,dv,8) or any(abs(xy[0]-q[0])<passo and abs(xy[1]-q[1])<passo*.55 for q in s.MATA): continue
            s.MATA.append(xy); s.fig(esp[int(s.rn.integers(len(esp)))],xy,alt*s.rn.uniform(1-var,1+var)); k+=1
    def serra(s,L,cor,a0=44,a1=84,passo=40,abre_=(),jit=6,mapa=False):
        """montes de pedra ao longo da linha; abre_: [(x, z, vão em metros)]"""
        for (xa,ya),(xb,yb) in zip(L,L[1:]):
            n=int(np.hypot(xb-xa,yb-ya)/passo)+1
            for i in range(n):
                t=i/n; x,y=xa+(xb-xa)*t+s.rn.uniform(-jit,jit),ya+(yb-ya)*t+s.rn.uniform(-jit,jit)
                if any(np.hypot(x-s.pt(a,b)[0],y-s.pt(a,b)[1])<v*PM for a,b,v in abre_): continue
                s.fig(tom(PEDRA[int(s.rn.integers(4))],cor,(-8,-10,-4)),(x,y),s.rn.uniform(a0,a1),sombra=.35)
    def termina(s,saida,nevoa=None,q=84):
        im=s.im; s.FIG.sort(key=lambda q:q[0])
        for _,p,xy,k,so in s.FIG:
            w,h=max(2,round(p.width*k)),max(2,round(p.height*k)); r=p.resize((w,h),Image.LANCZOS); x,y=round(xy[0]-w/2),round(xy[1]-h); pad=16
            if x-pad>=s.W or y-pad>=s.H or x+w+pad*2<=0 or y+h+pad<=0: continue
            A=np.asarray(r)[...,3].astype(float); S=np.zeros((h+pad*2,w+pad*3)); S[pad:pad+h,pad:pad+w]=A/255; sh=nd.gaussian_filter(np.maximum(nd.shift(S,(4,8),order=1)*so,nd.binary_dilation(S>.5,iterations=1)*.42),1.5); Z=np.zeros(S.shape+(4,),np.uint8); Z[...,:3]=(26,18,26); Z[...,3]=np.clip(sh*255,0,190); im.alpha_composite(Image.fromarray(Z),(max(0,x-pad),max(0,y-pad)),(max(0,pad-x),max(0,pad-y))); im.alpha_composite(r,(max(0,x),max(0,y)),(max(0,-x),max(0,-y)))
        C=np.asarray(im.convert('RGB')).astype(float)
        if nevoa: C=mist(C,nevoa[0],np.clip(fbm(s.fx*6+4,s.fy*9+1)*2.0-.86,0,1)*nevoa[1])
        v=np.hypot((s.X/s.W-.5)*1.05,s.Y/s.H-.5); C*=np.clip(1.1-v*v*.55,.7,1.1)[...,None]; o=Image.fromarray(np.clip(C,0,255).astype(np.uint8)); o.save(saida,quality=q,method=6); print(s.nome,o.size,len(s.FIG),'figuras',os.path.getsize(saida)//1024,'KB',flush=True)
def aereo(mapa,area,x,z,rx,rz=None,redondo=True,borda=.05):
    """um pedaço da foto de cima (já no tamanho do mapa pintado)"""
    rz=rz or rx; A=Image.open(MAPA+mapa+'.webp').convert('RGBA'); k=A.width/area[2]; q=A.crop((round((x-rx-area[0])*k),round((z-rz-area[1])*k),round((x+rx-area[0])*k),round((z+rz-area[1])*k))).resize((round(rx*2*PM),round(rz*2*PM)),Image.LANCZOS); w,h=q.size; yy,xx=np.mgrid[0:h,0:w]; d=np.hypot((xx-w/2)/(w/2),(yy-h/2)/(h/2)) if redondo else np.maximum(np.abs(xx-w/2)/(w/2),np.abs(yy-h/2)/(h/2)); B=np.asarray(q).copy(); B[...,3]=(np.clip((1-d)/borda,0,1)*255).astype(np.uint8); return Image.fromarray(B)
