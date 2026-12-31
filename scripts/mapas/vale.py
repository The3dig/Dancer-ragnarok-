import sys,os,numpy as np
from PIL import Image,ImageFilter,ImageDraw
from scipy import ndimage as nd
AQUI=os.path.dirname(os.path.abspath(__file__))+'/'; sys.path.insert(0,AQUI); from pecas import separa
CAR=AQUI+'figuras/'; A0=(700,-880,300,240); PM=6; W,H=A0[2]*PM,A0[3]*PM; E=1.0
def hsh(x,y): s=np.sin(x*127.1+y*311.7)*43758.5453; return s-np.floor(s)
def vn(x,y):
    ix,iy=np.floor(x),np.floor(y); fx,fy=x-ix,y-iy; u,v=fx*fx*(3-2*fx),fy*fy*(3-2*fy); a,b,c,d=hsh(ix,iy),hsh(ix+1,iy),hsh(ix,iy+1),hsh(ix+1,iy+1); return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v
def fbm(x,y): return vn(x,y)*.55+vn(x*2.1+3,y*2.1)*.3+vn(x*4.3,y*4.3+7)*.15
def mist(A,B,k): return A+(np.asarray(B,float)-A)*(k[...,None] if np.ndim(k) else k)
def liso(a,b,v): t=np.clip((v-a)/(b-a),0,1); return t*t*(3-2*t)
def g1(s,q): z=nd.gaussian_filter(np.random.default_rng(q).normal(size=(H,W)),s); return z/z.std()
def pt(x,z): return (x-A0[0])*PM,(z-A0[1])*PM
X,Y=np.meshgrid(np.arange(W,dtype=float),np.arange(H,dtype=float)); fx,fy=X/W,Y/H; n1,n2,n3=fbm(fx*7,fy*6),fbm(fx*24+5,fy*19),fbm(fx*60,fy*48+3); grande,medio,fino=g1(120,1),g1(34,2),g1(5,3)
wx,wz=X/PM+A0[0],Y/PM+A0[1]; BORDA=-835
def chao(c0,c1,c2,a=.5): return mist(mist(np.zeros((H,W,3))+c0,c1,np.clip(.5+grande*.38,0,1)),c2,np.clip(.1+medio*.42,0,1)*a)
G=chao((140,124,138),(164,148,160),(118,102,120)); d_=wz-(BORDA+(n1-.5)*16+(n2-.5)*7); terra=d_>0; dentro=nd.distance_transform_edt(terra)
alt=grande*1.3+medio*.5+fino*.06; gy,gx=np.gradient(alt); G*=np.clip(1+(-gx-gy)*5.2,.80,1.2)[...,None]
def kuwa(A,r):
    o=r//2+1; m=[nd.uniform_filter(A[...,c],r+1,mode='nearest') for c in range(3)]; l=A.mean(-1); m1=nd.uniform_filter(l,r+1,mode='nearest'); va=nd.uniform_filter(l*l,r+1,mode='nearest')-m1*m1; S=[(nd.shift(va,q,order=0,mode='nearest'),[nd.shift(c,q,order=0,mode='nearest') for c in m]) for q in ((-o,-o),(-o,o),(o,-o),(o,o))]; k=np.argmin(np.stack([q[0] for q in S]),0); return np.stack([np.choose(k,[q[1][c] for q in S]) for c in range(3)],-1)
G0=G; G=kuwa(G+(fino*4.2)[...,None],4); G=np.stack([nd.gaussian_filter(G[...,c]*.62+G0[...,c]*.38,1.5) for c in range(3)],-1); G*=(1+g1(1.6,9)*.022+g1(7,10)*.03)[...,None]
# o abismo: névoa funda, nuvens, a beirada de rocha
V=np.zeros((H,W,3))+(30,20,52); neb=np.clip((fbm(fx*9+2,fy*14)-.34)*2.1,0,1); V=mist(V,(92,70,132),neb*.8); V=mist(V,(168,146,196),np.clip((fbm(fx*15,fy*26+4)-.56)*3.2,0,1)*.55); V=mist(V,(18,10,34),liso(0,.05,.05-np.minimum(fx,1-fx))*.6)
G=mist(G,(196,178,170),np.clip(1-dentro/16,0,1)*.6); C=np.where(terra[...,None],G,V)
for k in range(46,0,-1): m=nd.shift(terra.astype(float),(-k,0),order=0,cval=1)>.5; m&=~terra; C[m]=(np.array((86,70,84))*(1.12-k*.016)*(.8+.4*n3[m])[:,None])
C=mist(C,(196,178,214),np.clip(fbm(fx*8+1,fy*22)*1.6-.55,0,1)*np.exp(-((d_+9)/7.)**2)*.75)
im=Image.fromarray(np.clip(C,0,255).astype(np.uint8)).convert('RGBA')
def linha(pts,larg,cor,borda_=None,n=90):
    P=[]; pts=[np.array(p,float) for p in pts]
    for i in range(len(pts)-1):
        a,b,c,d=pts[max(0,i-1)],pts[i],pts[i+1],pts[min(len(pts)-1,i+2)]
        for t in np.linspace(0,1,n,endpoint=False): P.append(.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t**3))
    o=Image.new('RGBA',(W,H)); d=ImageDraw.Draw(o); r_=np.random.default_rng(3); var=nd.gaussian_filter1d(r_.normal(size=len(P)),9)*2.4
    for f_,cor_ in ((.66,borda_),(.5,cor)):
        if not cor_: continue
        for q,v in zip(P,var): R=larg*f_*(1+v*.10); d.ellipse([q[0]-R,q[1]-R,q[0]+R,q[1]+R],fill=cor_)
        o=o.filter(ImageFilter.GaussianBlur(3 if f_>.6 else 1.6)); d=ImageDraw.Draw(o)
    return o
VIA=[pt(*q) for q in ((712,-742),(728,-742),(764,-744),(792,-757),(822,-771),(850,-787),(876,-806),(893,-820),(900,-831))]; im.alpha_composite(linha(VIA,34,(198,170,136,225),(74,56,66,130)))
im.alpha_composite(linha(VIA,17,(222,198,164,120)).filter(ImageFilter.GaussianBlur(5)))
def tom(p,k=(1,1,1),so=(0,0,0)): A=np.asarray(p).astype(float).copy(); A[...,:3]=np.clip(A[...,:3]*np.array(k)+np.array(so),0,255); return Image.fromarray(A.astype(np.uint8))
def corta(n,x0,y0,x1,y1): A=Image.open(CAR+n+'.webp').convert('RGBA'); w,h=A.size; A=A.crop((int(x0*w),int(y0*h),int(x1*w),int(y1*h))); return A.crop(A.getbbox())
def maior(n,q=400,j=1): return max(separa(n,q,j),key=lambda p:p.width*p.height)
FIG=[]; 
def fig(p,xy,t,sombra=.42,larg=False,cima=0): FIG.append((xy[1]+cima,p,xy,t/(p.width if larg else p.height),sombra))
from pedras import PEDRA as pedra; rn=np.random.default_rng(5); PC=(.92,.86,.96)
ponte=maior('ponte2',2500,1); p=pt(900,-823); fig(ponte,(p[0],p[1]),330,cima=40); vig=maior('vigilia'); p=pt(742,-722); fig(vig,p,46*PM,larg=True)
# a serra na beira do abismo e em volta do mapa, aberta na ponte e na passagem da Floresta
def serra(L,passo,a0,a1,jit=6):
    for (xa,ya),(xb,yb) in zip(L,L[1:]):
        n=int(np.hypot(xb-xa,yb-ya)/passo)+1
        for i in range(n):
            t=i/n; x,y=xa+(xb-xa)*t+rn.uniform(-jit,jit),ya+(yb-ya)*t+rn.uniform(-jit,jit)
            if abs(x-pt(900,0)[0])<62 and y<H*.3: continue
            if x<W*.09 and abs(y-pt(0,-742)[1])<46: continue
            fig(tom(pedra[int(rn.integers(4))],PC,(-8,-10,-4)),(x,y),rn.uniform(a0,a1),sombra=.35)
xs=np.arange(20,W,36); yb=[float(np.argmax(terra[:,min(W-1,int(x))])) for x in xs]; serra([(x,y+26) for x,y in zip(xs,yb)],40,46,84)
serra([(18,yb[0]+60),(24,H-20)],44,60,104); serra([(W-20,yb[-1]+60),(W-26,H-20)],44,60,104); serra([(30,H+4),(W-30,H+4)],46,54,90)
# os túmulos: quadras com respiro, longe da estrada, da vila e do lugar dos nomes
TB=[q for q in separa('tumulos',300,1) if 24<q.width<100 and 24<q.height<150]; Vv=np.array(VIA); seg=[(np.array(a),np.array(b)) for a,b in zip(VIA,VIA[1:])]
def via(xy): return min(np.hypot(*(np.array(xy)-(a+(b-a)*np.clip(np.dot(np.array(xy)-a,b-a)/np.dot(b-a,b-a),0,1)))) for a,b in seg)
Q=[]
for (x,z,n_,m_) in ((745,-800,7,4),(790,-812,7,3),(838,-818,6,3),(724,-776,3,3),(776,-782,6,3),(955,-812,7,3),(925,-790,6,3),(972,-782,5,4),(888,-770,7,3),(836,-742,8,3),(786,-724,6,4),(934,-752,8,4),(872,-722,8,3),(822,-696,8,3),(764,-684,7,3),(970,-722,5,4),(920,-700,8,3),(872,-672,8,2),(738,-662,5,2),(800,-660,7,2),(960,-672,6,3)):
    c=pt(x,z)
    for i in range(n_):
        for j in range(m_):
            xy=(c[0]+(i-(n_-1)/2+rn.uniform(-.13,.13))*29,c[1]+(j-(m_-1)/2+rn.uniform(-.13,.13))*27)
            if via(xy)<40 or np.hypot(xy[0]-pt(742,0)[0],(xy[1]-pt(0,-742)[1]))<155 or xy[0]<62 or xy[0]>W-62 or xy[1]>H-52 or xy[1]<yb[min(len(yb)-1,int(xy[0]//36))]+86 or rn.random()<.08: continue
            t=TB[int(rn.integers(len(TB)))]; A_=np.asarray(t).astype(float).copy(); l_=A_[...,:3].mean(-1,keepdims=True); marco=(np.abs(A_[...,:3]-l_).max(-1)>34)|(l_[...,0]>205); A_[...,:3]=np.where(marco[...,None],A_[...,:3],(l_+(A_[...,:3]-l_)*.35)*np.array((.90,.84,.95))+np.array((6,2,12))); t=Image.fromarray(np.clip(A_,0,255).astype(np.uint8)); t=t.resize((t.width,max(8,round(t.height*.72))),Image.LANCZOS); fig(t,xy,rn.uniform(20,26),larg=True,sombra=.30)
FIG.sort(key=lambda q:q[0])
for _,p,xy,k,so in FIG:
    w,h=max(2,round(p.width*k)),max(2,round(p.height*k)); q=p.resize((w,h),Image.LANCZOS); x,y=round(xy[0]-w/2),round(xy[1]-h); A=np.asarray(q)[...,3].astype(float); pad=16; S=np.zeros((h+pad*2,w+pad*3)); S[pad:pad+h,pad:pad+w]=A/255; sh=nd.gaussian_filter(np.maximum(nd.shift(S,(4,8),order=1)*so,nd.binary_dilation(S>.5,iterations=1)*.42),1.5); Z=np.zeros(S.shape+(4,),np.uint8); Z[...,:3]=(30,18,32); Z[...,3]=np.clip(sh*255,0,190); im.alpha_composite(Image.fromarray(Z),(max(0,x-pad),max(0,y-pad)),(max(0,pad-x),max(0,pad-y))) if x-pad<W and y-pad<H else None
    im.alpha_composite(q,(max(0,x),max(0,y)),(max(0,-x),max(0,-y)))
C=np.asarray(im.convert('RGB')).astype(float); nev=np.clip(fbm(fx*6+4,fy*9+1)*2.0-.86,0,1); C=mist(C,(212,200,222),nev*.40*terra); v=np.hypot((fx-.5)*1.05,fy-.5); C*=np.clip(1.1-v*v*.55,.7,1.1)[...,None]
out=Image.fromarray(np.clip(C,0,255).astype(np.uint8)); S=sys.argv[1] if len(sys.argv)>1 else AQUI+'amostra/vale.webp'; out.save(S,quality=84,method=6); print(out.size,len(FIG),os.path.getsize(S)//1024,'KB')
