import json,os,sys
import numpy as np
from PIL import Image, ImageFilter, ImageDraw
from scipy import ndimage as nd
AQUI=os.path.dirname(os.path.abspath(__file__))+'/'; sys.path.insert(0,AQUI); from pecas import separa
Q=float(os.environ.get('Q','1')); W,H=int(2560*Q),int(1440*Q); E=W/2560
MAP=AQUI+'../../3d/arte/mapas/'; CAR=AQUI+'figuras/'
TERR=[('praia',.125,.64,.7),('reino',.37,.67,1.3),('valdora',.235,.29,.98),('floresta',.43,.27,.92),('vale',.6,.3,.86)]
ARQ,INSET=(.84,.3),(.865,.75,.2)
AREA={'praia':(-600,-880,300,240),'reino':(-220,-90,440,180),'valdora':(-150,-860,300,220),'floresta':(300,-880,300,240),'vale':(700,-880,300,240)}
def hsh(x,y): s=np.sin(x*127.1+y*311.7)*43758.5453; return s-np.floor(s)
def vn(x,y):
    ix,iy=np.floor(x),np.floor(y); fx,fy=x-ix,y-iy; u,v=fx*fx*(3-2*fx),fy*fy*(3-2*fy); a,b,c,d=hsh(ix,iy),hsh(ix+1,iy),hsh(ix,iy+1),hsh(ix+1,iy+1); return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v
def fbm(x,y): return vn(x,y)*.55+vn(x*2.1+3,y*2.1)*.3+vn(x*4.3,y*4.3+7)*.15
def terra(fx,fy): dx,dy=(fx-.37)/.35,(fy-.52)/.43; return 1-dx*dx-dy*dy+(fbm(fx*5,fy*5)-.5)*.95-np.maximum(0,(fx-.64)*14)
def qual(fx,fy): wx,wy=fx+(fbm(fx*6+9,fy*6)-.5)*.08,fy+(fbm(fx*6,fy*6+5)-.5)*.08; return np.argmin(np.stack([np.hypot((wx-x)*1.78,wy-y)/w for _,x,y,w in TERR]),0)
def malha(w,h): return np.meshgrid(np.arange(w)/w,np.arange(h)/h)
fx,fy=malha(800,450); T0=terra(fx,fy); R0=np.where(T0>0,qual(fx,fy),-1); caixa=[[float(v) for v in (fx[R0==i].min(),fy[R0==i].min(),fx[R0==i].max(),fy[R0==i].max())] for i in range(5)]
IDX={n:i for i,(n,*_) in enumerate(TERR)}
def pt(t,x,z):   # a mesma conta do jogo (ptQ)
    c=caixa[IDX[t]]; a=AREA[t]; cx,cy,rx,ry=(c[0]+c[2])/2*W,(c[1]+c[3])/2*H,(c[2]-c[0])/2*W,(c[3]-c[1])/2*H; u,v=(x-a[0])/a[2]-.5,(z-a[1])/a[3]-.5; return cx+u*2*rx*.78,cy+v*2*ry*.78
def inv(t,X,Y):
    c=caixa[IDX[t]]; a=AREA[t]; cx,cy,rx,ry=(c[0]+c[2])/2*W,(c[1]+c[3])/2*H,(c[2]-c[0])/2*W,(c[3]-c[1])/2*H; return a[0]+a[2]*(((X-cx)/(2*rx*.78))+.5),a[1]+a[3]*(((Y-cy)/(2*ry*.78))+.5)
def mist(A,B,k): return A+(np.asarray(B,float)-A)*(k[...,None] if np.ndim(k) else k)
def liso(a,b,v): t=np.clip((v-a)/(b-a),0,1); return t*t*(3-2*t)
fx,fy=malha(W,H); X,Y=np.meshgrid(np.arange(W,dtype=float),np.arange(H,dtype=float)); T=terra(fx,fy); reg=np.where(T>0,qual(fx,fy),-1)
n1,n2,n3=fbm(fx*9,fy*6),fbm(fx*28+5,fy*18),fbm(fx*70,fy*44+3); g1=lambda s,q: (lambda z: z/z.std())(nd.gaussian_filter(np.random.default_rng(q).normal(size=(H,W)),s*E))
# ---------------- a praia: o oeste dela é mar de verdade
px_,pz_=inv('praia',X,Y); mar_praia=(reg==0)&(px_+ (n2-.5)*34 < -548); terraM=(T>0)&~mar_praia; terraM=nd.binary_opening(terraM,iterations=2)
fora=nd.distance_transform_edt(~terraM)/E; dentro=nd.distance_transform_edt(terraM)/E
# ---------------- mar e vazio
raso=np.exp(-fora/62); mar=mist(np.zeros((H,W,3))+(20,62,104),(84,178,190),raso*.95); mar*=(1+(n1-.5)*.24)[...,None]; mar=mist(mar,(150,216,214),np.exp(-fora/16)*.6)
for d,a in ((17,.55),(36,.34),(60,.2)): mar=mist(mar,(226,244,240),np.clip(1-np.abs(fora+(n2-.5)*15-d)/2.0,0,1)*a*(n3>.42))
vaz=liso(.665,.75,fx+(n1-.5)*.10); neb=np.clip((fbm(fx*7+2,fy*5)-.36)*2.2,0,1); ceu=np.zeros((H,W,3))+(15,9,32); ceu=mist(ceu,(74,40,128),neb*.75); ceu=mist(ceu,(150,84,190),np.clip((fbm(fx*12,fy*9+4)-.6)*3,0,1)*neb*.6)
rn=np.random.default_rng(7)
for _ in range(620):
    x,y,b=int(rn.uniform(.66,1)*W),int(rn.uniform(0,1)*H),rn.uniform(.35,1); s=max(1,round((3 if rn.random()<.1 else 1.4)*E)); ceu[y:y+s,x:x+s]=mist(ceu[y:y+s,x:x+s],(255,246,226),b)
C=mist(mar,ceu,vaz)
s=nd.gaussian_filter(nd.shift(terraM.astype(float),(22*E,9*E),order=0),12*E); C=mist(C,(6,10,24),np.clip(s,0,1)*.55)
for k in range(int(17*E),0,-1): m=nd.shift(terraM.astype(float),(k,0),order=0)>.5; m&=~terraM; C[m]=(np.array((104,78,58))*(1.16-k/E*.042)*(.84+.34*n3[m])[:,None])
# ---------------- o chão, pintado: cor de cada terra com manchas grandes
grande,medio,fino=g1(60,1),g1(20,2),g1(5,3)
def chao(c0,c1,c2,a=.5): return mist(mist(np.zeros((H,W,3))+c0,c1,np.clip(.5+grande*.38,0,1)),c2,np.clip(.1+medio*.42,0,1)*a)
G=np.zeros((H,W,3)); rx_,rz_=inv('reino',X,Y); wob=(n1-.5)*34+(n2-.5)*16
R=chao((116,150,62),(148,172,76),(92,132,58)); des=chao((226,166,96),(238,186,116),(206,140,78)); roxo=chao((78,56,122),(98,72,150),(58,40,100))
R=mist(R,des,liso(34,58,rx_+wob)); R=mist(R,roxo,liso(158,172,rx_+wob*.7)); cr=np.hypot(rx_+20,(rz_+64)*1.0)+wob*.35; R=mist(R,roxo,1-liso(13,25,cr))
V=chao((112,96,90),(132,114,104),(92,78,76)); vx,vz=inv('valdora',X,Y); V=mist(V,chao((140,98,72),(158,112,82),(116,80,62)),liso(20,95,vx+wob*1.6))
F=chao((112,114,88),(134,132,100),(92,96,78)); lx,lz=inv('floresta',X,Y); F=mist(F,chao((108,140,128),(132,162,146),(88,120,112)),1-liso(-832,-806,lz+wob*.8))
L=chao((142,126,138),(162,146,156),(122,106,122)); 
P=chao((132,164,74),(158,182,88),(106,146,64)); P=mist(P,(236,216,164),1-liso(-512,-486,px_+wob*.8))
for i,B in enumerate((P,R,V,F,L)): G[reg==i]=B[reg==i]
G=np.nan_to_num(G)
# relevo suave e serras nas fronteiras das terras do norte
borda=np.zeros((H,W),bool); borda[:,1:]|=(reg[:,1:]!=reg[:,:-1])&(T[:,1:]>0)&(T[:,:-1]>0); borda[1:]|=(reg[1:]!=reg[:-1])&(T[1:]>0)&(T[:-1]>0); db=nd.distance_transform_edt(~borda)/E
alt=grande*1.0+medio*.34+fino*.05+np.minimum(dentro,70)/70*1.8; gy,gx=np.gradient(alt); luz=np.clip(1+(-gx-gy)*4.4*E,.80,1.22); G*=luz[...,None]
G=mist(G,(238,218,166),np.clip(1-(dentro+(n3-.5)*14)/15,0,1)*.9*(vaz<.5))
# ---------------- pincelada (filtro de Kuwahara): tira o granulado e deixa cara de pintura
def kuwa(A,r):
    s=2*r+1; o=r//2+1; m=[nd.uniform_filter(A[...,c],r+1,mode='nearest') for c in range(3)]; l=A.mean(-1); m1=nd.uniform_filter(l,r+1,mode='nearest'); m2=nd.uniform_filter(l*l,r+1,mode='nearest'); va=m2-m1*m1; S=[]
    for dy,dx in ((-o,-o),(-o,o),(o,-o),(o,o)): S.append((nd.shift(va,(dy,dx),order=0,mode='nearest'),[nd.shift(q,(dy,dx),order=0,mode='nearest') for q in m]))
    k=np.argmin(np.stack([q[0] for q in S]),0); return np.stack([np.choose(k,[q[1][c] for q in S]) for c in range(3)],-1)
G0=G; G=kuwa(G+(fino*4.2)[...,None],max(2,round(4*E))); G=np.stack([nd.gaussian_filter(G[...,c]*.62+G0[...,c]*.38,1.5*E) for c in range(3)],-1); G*=(1+g1(1.6,9)*.022+g1(7,10)*.03)[...,None]
# fronteira: um sulco macio, sem linha dura
G=mist(G,(36,24,26),np.exp(-(db/7)**2)*.42); G=mist(G,(255,232,170),np.clip(1.5-db/1.1,0,1)*.34*((((X+Y)/E)//11)%2))
C=np.where(terraM[...,None],G,C); C=mist(C,(44,28,20),np.clip(1.6-dentro/1.5,0,1)*terraM*.8)
im=Image.fromarray(np.clip(C,0,255).astype(np.uint8)).convert('RGBA')
# ---------------- estradas e rio
def linha(pts,larg,cor,borda_=None,n=60):
    P=[]; pts=[np.array(p,float) for p in pts]
    for i in range(len(pts)-1):
        a,b,c,d=pts[max(0,i-1)],pts[i],pts[i+1],pts[min(len(pts)-1,i+2)]
        for t in np.linspace(0,1,n,endpoint=False): P.append(.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t**3))
    P.append(pts[-1]); o=Image.new('RGBA',(W,H)); d=ImageDraw.Draw(o)
    if borda_:
        for q in P: d.ellipse([q[0]-larg*.72*E,q[1]-larg*.72*E,q[0]+larg*.72*E,q[1]+larg*.72*E],fill=borda_)
        o=o.filter(ImageFilter.GaussianBlur(1.6*E)); d=ImageDraw.Draw(o)
    for q in P: d.ellipse([q[0]-larg*.5*E,q[1]-larg*.5*E,q[0]+larg*.5*E,q[1]+larg*.5*E],fill=cor)
    return o.filter(ImageFilter.GaussianBlur(.8*E))
r=lambda *a: pt('reino',*a)
def poe(o): im.alpha_composite(o)
RIO=[r(27,-86),r(16,-64),r(30,-38),r(22,-12),r(25,4),r(12,30),r(27,58),r(18,80),r(30,99)]; poe(linha(RIO,15,(58,140,160,255),(40,70,60,150)))
poe(linha(RIO,6,(116,196,204,150)))
EST=(206,176,120,235); BE=(70,48,30,110)
poe(linha([r(-168,3),r(-140,1),r(-105,2),r(-60,-1),r(-20,2),r(30,0),r(80,-2),r(130,2),r(186,3)],8,EST,BE)); poe(linha([r(110,2),r(114,28),r(119,50)],6,EST,BE)); poe(linha([r(80,-2),r(82,-40),r(84,-82)],6,EST,BE)); poe(linha([r(-60,-1),r(-44,-36),r(-36,-76)],6,EST,BE)); poe(linha([r(-105,-60),r(-104,0),r(-105,70)],7,(196,186,164,235),BE))
v=lambda *a: pt('valdora',*a); poe(linha([v(-110,-646),v(-108,-668),v(-60,-706),v(-12,-735),v(40,-770),v(85,-795)],7,(178,140,108,215),BE)); poe(linha([v(40,-770),v(90,-740),v(136,-706)],6,(178,140,108,190),BE))
f=lambda *a: pt('floresta',*a); poe(linha([f(320,-760),f(362,-748),f(420,-760),f(470,-772),f(520,-795),f(545,-808)],7,(168,150,116,215),BE)); poe(linha([f(470,-772),f(530,-752),f(584,-743)],6,(168,150,116,190),BE))
l=lambda *a: pt('vale',*a); poe(linha([l(714,-742),l(742,-742),l(790,-756),l(840,-782),l(880,-812),l(900,-834)],8,(206,180,146,230),(60,44,56,120)))
b=lambda *a: pt('praia',*a); poe(linha([b(-505,-850),b(-496,-800),b(-440,-762),b(-380,-756),b(-322,-760)],7,(232,212,160,235),BE)); poe(linha([b(-548,-792),b(-496,-790),b(-440,-762)],6,(232,212,160,215),BE))
# a fenda do Cisma
FEN=[r(168,-44),r(163,-32),r(168,-18),r(169,-4),r(161,14),r(172,34),r(163,52),r(170,70),r(162,92)]; poe(linha(FEN,10,(30,14,56,235),(20,8,40,160))); poe(linha(FEN,3,(186,120,255,220)))
# ---------------- as figuras: tiradas do próprio jogo
rn=np.random.default_rng(11); FIG=[]
def car(n):
    A=Image.open(CAR+n+'.webp').convert('RGBA'); return A.crop(A.getbbox())
def tom(p,k=(1,1,1),so=(0,0,0),sat=1.0):
    A=np.asarray(p).astype(float).copy(); c=A[...,:3]; l=c.mean(-1,keepdims=True); c=l+(c-l)*sat; A[...,:3]=np.clip(c*np.array(k)+np.array(so),0,255); return Image.fromarray(A.astype(np.uint8))
def fig(p,xy,alt_,sombra=.42,larg=False,base=0.0,cima=0):
    """põe a figura com a base em xy; alt_ é a altura (ou a largura) em pontos do mapa de 2560"""
    k=alt_*E/(p.width if larg else p.height); FIG.append((xy[1]+cima,p,xy,k,sombra,base))
def terreno(xy): i,j=int(np.clip(xy[1],0,H-1)),int(np.clip(xy[0],0,W-1)); return reg[i,j] if terraM[i,j] else -1, dentro[i,j], db[i,j]
OCUP=[]
def livre(xy,r_): return all(np.hypot(xy[0]-o[0],(xy[1]-o[1])*1.25)>(r_+o[2])*E for o in OCUP)
exec(open(''+AQUI+'mundo_figuras.py').read())
FIG.sort(key=lambda q:q[0])
for _,p,xy,k,so,base in FIG:
    w,h=max(2,round(p.width*k)),max(2,round(p.height*k)); q=p.resize((w,h),Image.LANCZOS); x,y=round(xy[0]-w/2),round(xy[1]-h*(1-base)); A=np.asarray(q)[...,3].astype(float)
    if so:
        pad=int(12*E)+2; S=np.zeros((h+pad*2,w+pad*3)); S[pad:pad+h,pad:pad+w]=A/255; sh=nd.shift(S,(3*E,6*E),order=1); sh=nd.gaussian_filter(np.maximum(sh*so,nd.binary_dilation(S>.5,iterations=max(1,round(1.4*E)))*.5),1.1*E); Z=np.zeros(S.shape+(4,),np.uint8); Z[...,:3]=(26,16,24); Z[...,3]=np.clip(sh*255,0,190); o=Image.fromarray(Z); im.alpha_composite(o,(max(0,x-pad),max(0,y-pad)),(max(0,pad-x),max(0,pad-y)))
    im.alpha_composite(q,(max(0,x),max(0,y)),(max(0,-x),max(0,-y)))
C=np.asarray(im.convert('RGB')).astype(float)
# névoa do Vale e da Floresta
nev=np.clip(fbm(fx*11+4,fy*8+1)*1.9-.72,0,1); C=mist(C,(206,196,214),nev*.42*np.clip((db-8)/40,0,1)*(reg==4)*terraM*np.clip(dentro/30,0,1)); C=mist(C,(150,160,148),nev*.20*(reg==3)*terraM)
# ---------------- Cidade Submersa e Rio das Memórias: a foto de cima de cada um
def foto(n,cx,cy,rx,ry):
    w,h=round(2*rx*.78),round(2*ry*.78); A=Image.open(MAP+n+'.webp').convert('RGB').resize((w,h),Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.2,60,1)); ix=np.clip((((X-cx)/w+.5)*w).astype(int),0,w-1); iy=np.clip((((Y-cy)/h+.5)*h).astype(int),0,h-1); B=np.asarray(A,float); u,v2=np.abs(X-cx)/(w/2),np.abs(Y-cy)/(h/2); fm=np.median(B[:max(2,h//14)].reshape(-1,3),0)*(1+(n2-.5)*.5+(n1-.5)*.5)[...,None]; return mist(B[iy,ix],fm,liso(.86,.985,np.maximum(u,v2)))
cx,cy=ARQ[0]*W,ARQ[1]*H; A=foto('cidade',cx,cy,.135*W,.225*H); q=(np.abs((X-cx)/(.1053*W))**2.6+np.abs((Y-cy)/(.1755*H))**2.6)**(1/2.6); C=mist(C,A*1.1,liso(1.02,.72,q+(n2-.5)*.22)*(~terraM))
cx,cy,ir=INSET[0]*W,INSET[1]*H,INSET[2]*H; q=np.hypot(X-cx,Y-cy); A=foto('memorias',cx,cy,ir,ir*.8)*1.28; m=np.clip(ir-q,0,1); C=mist(C,(4,6,16),np.clip(1-np.abs(q-ir-5*E)/(28*E),0,1)*.6); C=mist(C,A*np.clip(1.16-(q/ir)**3*.5,.4,1.2)[...,None],m)
for d,lw,cor in ((ir,9,(34,20,10)),(ir,5.4,(212,158,70)),(ir-2*E,1.4,(255,236,178))): C=mist(C,cor,np.clip(lw*E-np.abs(q-d),0,1))
v_=np.hypot((fx-.5)*1.15,fy-.5); C*=np.clip(1.12-v_*v_*.8,.6,1.1)[...,None]
out=Image.fromarray(np.clip(C,0,255).astype(np.uint8)); S=sys.argv[1] if len(sys.argv)>1 else AQUI+'amostra/mundo.webp'; out.save(S,quality=84,method=6); print(out.size,len(FIG),'figuras',os.path.getsize(S)//1024,'KB')
