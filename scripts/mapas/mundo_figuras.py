# ---- figuras prontas
def corta(n,x0,y0,x1,y1):
    A=Image.open(CAR+n+'.webp').convert('RGBA'); w,h=A.size; A=A.crop((int(x0*w),int(y0*h),int(x1*w),int(y1*h))); return A.crop(A.getbbox())
def maior(n,q=400,j=1): return max(separa(n,q,j),key=lambda p:p.width*p.height)
def lista(n,q=1500,j=1): return separa(n,q,j)
cast=corta('castelo',.215,0,.775,.67); cate=corta('catedral',.31,0,.69,.80)
CS=sorted([p for p in lista('solcasas',4000,1) if 100<p.width<340 and p.height>90],key=lambda p:-p.width*p.height); fonte=[p for p in CS if p.width>230][:1]; torrinha=[p for p in CS if p.height>p.width*1.6][:1]; CS=[p for p in CS if p not in fonte+torrinha and p.width<240]
arv=[car(f'av{i}') for i in (7,9,10)]; pin=[car(f'av{i}') for i in (3,4,5,6)]; ama=[car(f'av{i}') for i in (0,2)]; salg=car('av12')
morta=[tom(car(f'fl{i}'),(1.5,1.4,1.4),(66,50,46)) for i in range(12)]
cinza=[tom(p,(1.5,1.4,1.5),(30,22,28)) for p in lista('valarv',900,2)[1:]]; aranha=tom(lista('valarv',900,2)[0],(1.3,1.3,1.3),(20,16,16))
palma=lista('palmas',900,3); casasP=[p for p in lista('praia',3500,1) if p.width>100]
KH=lista('kharum',2500,2); mesa=[KH[0],KH[7],KH[8]]; oasis=KH[3]; casaK=[KH[1],KH[2],KH[4],KH[5],KH[6]]
cid=lista('cidadela',2500,2); casaC=[cid[i] for i in (1,2,5,6,7)]
moinho,casaS=lista('sitio',2500,2)[1:2],lista('sitio',2500,2)
torre=car('torre'); crat=corta('cratera',.02,.10,1,.86); farol=corta('farol2',.14,.10,.80,.80)
_A=np.asarray(farol).copy().astype(int); _y=np.mgrid[0:_A.shape[0],0:_A.shape[1]][0]/_A.shape[0]; _x=np.mgrid[0:_A.shape[0],0:_A.shape[1]][1]/_A.shape[1]; _o=(_A[...,0]-_A[...,2]>58)&(_y<.36)&~((_x>.42)&(_x<.66)); _o=nd.binary_closing(_o,iterations=9)&(_y<.33)&~((_x>.455)&(_x<.63)&(_y>.02)); _A[...,3][_o|((_y<.24)&~((_x>.45)&(_x<.64)))]=0; farol=Image.fromarray(_A.astype(np.uint8)); farol=farol.crop(farol.getbbox())
from pedras import PEDRA as pedra
ponte=maior('ponte2',2500,1); vig=maior('vigilia'); acamp=lista('acampamento',1500,2); tumu=corta('tumulos',.02,.12,.96,.84); TB=[p for p in lista('tumulos',300,1) if 24<p.width<100 and 24<p.height<130 and p.height<p.width*1.9]
pil=lista('pilares2',2500,2); ruin=maior('ruinas'); pier=car('pier2'); templo=corta('templo',.205,.495,.795,.755)
clar=[p for p in lista('clareira',2000,2)]
def aereo(n,area,x,z,r_,achata=.76):   # um pedaço redondo da foto de cima
    A=Image.open(MAP+n+'.webp').convert('RGBA'); k=A.width/area[2]; cx,cy=(x-area[0])*k,(z-area[1])*k; R=r_*k; q=A.crop((round(cx-R),round(cy-R),round(cx+R),round(cy+R))); w,h_=q.size; yy,xx=np.mgrid[0:h_,0:w]; d=np.hypot(xx-w/2,yy-h_/2)/(w/2); B=np.asarray(q).copy(); B[...,3]=(np.clip((1-d)/.05,0,1)*255).astype(np.uint8); q=Image.fromarray(B); return q.resize((w,round(w*achata)),Image.LANCZOS)
ruinaV=tom(aereo('valdora',AREA['valdora'],85,-795,38),(1.35,1.2,1.1)); clareira=tom(aereo('floresta',AREA['floresta'],362,-748,17),(.92,1.0,.9))
# ---- Reino
def guarda(xy,r_): OCUP.append((xy[0],xy[1],r_))
p=r(-105,-52); fig(cast,p,150); guarda((p[0],p[1]-60*E),85)
p=r(-105,82); fig(cate,p,112); guarda((p[0],p[1]-40*E),55)
rs=np.random.default_rng(4)
for i,(x,z) in enumerate([(-133,-34),(-79,-36),(-137,-14),(-74,-14),(-139,12),(-72,12),(-134,34),(-77,34),(-124,56),(-85,58)]): fig(CS[i%len(CS)],r(x,z),42 if i%2 else 46)
if torrinha: fig(torrinha[0],r(-88,-24),58)
guarda(r(-105,-10),75); guarda(r(-105,40),75)
fig(corta('sitio',.09,.10,.335,.61),r(-194,6),104); fig(corta('sitio',.385,.24,.72,.46),r(-168,14),64,larg=True); guarda(r(-184,0),62)
p=r(-20,-48); fig(crat,p,150,base=.0); guarda((p[0],p[1]-46*E),92)
p=r(120,72); fig(oasis,p,132,sombra=0); guarda((p[0],p[1]-40*E),72)
for (x,z),q in zip([(92,40),(146,38),(90,74),(150,72)],casaK): fig(q,r(x,z),44); guarda(r(x,z),24)
p=r(128,-36); fig(ruin,p,98,sombra=.2); guarda((p[0],p[1]-30*E),60)
for x,z,a,i in ((56,-58,54,0),(66,30,60,2),(60,78,52,2),(104,-14,40,1),(152,16,44,0),(48,-20,40,1)): fig(mesa[i],r(x,z),a); guarda(r(x,z),28)
for x,z in ((74,62),(70,-34),(140,90),(100,88),(100,-52)): fig(palma[int(rs.integers(len(palma)))],r(x,z),36)
p=r(196,-22); fig(torre,p,205); guarda((p[0],p[1]-60*E),44); 
for (x,z),q in zip([(180,-8),(212,0),(178,26),(204,30),(192,14)],casaC): fig(q,r(x,z),50)
guarda(r(192,8),62)
guarda(r(22,0),34)
# ---- Praia
p=b(-440,-742); 
for (x,z),q in zip([(-470,-790),(-428,-800),(-396,-780),(-474,-735),(-404,-730),(-440,-712)],casasP): fig(q,b(x,z),46); guarda(b(x,z),26)
p=b(-512,-842); fig(farol,p,120,sombra=.25); guarda((p[0],p[1]-30*E),60); fig(pier,b(-560,-786),86,larg=True,sombra=.2); guarda(b(-556,-792),40)
guarda(b(-440,-760),45)
# ---- Valdora
p=v(85,-768); fig(ruinaV,p,196,larg=True,sombra=.3); guarda((p[0],p[1]-70*E),108); 
A_=sorted(acamp,key=lambda q:-q.width)[:5]
for (x,z),q in zip([(-132,-688),(-84,-690),(-136,-660),(-84,-662),(-112,-694)],A_): fig(q,v(x,z),46); 
guarda(v(-110,-672),66)
# ---- Floresta
p=f(545,-800); fig(tom(templo,(1.25,1.2,1.25),(8,6,10)),p,150,larg=True); guarda((p[0],p[1]-30*E),82)
for a_,b_,h_ in ((-78,4,38),(78,2,40),(-70,-26,34),(72,-28,34),(-40,-44,30),(44,-46,32),(0,-50,34)): fig(tom(pedra[int(rs.integers(4))],(.72,.72,.86),(-6,-6,0)),(p[0]+a_*E,p[1]+b_*E),h_,cima=-60*E if b_<0 else 2); p=f(362,-736); fig(clareira,p,104,larg=True,sombra=0); guarda((p[0],p[1]-30*E),58)
for (x,z),q in zip([(454,-784),(486,-782),(448,-764),(492,-764)],[pil[0],pil[1],pil[0],pil[1]]): fig(tom(q,(1.2,1.2,1.2)),f(x,z),44)
guarda(f(470,-772),46)
# ---- Vale
p=l(900,-822); fig(ponte,p,190); guarda((p[0],p[1]-80*E),60); p=l(742,-722); fig(vig,p,122,larg=True); guarda((p[0],p[1]-36*E),70)
VIAS=[]
for t_,L_ in (('reino',[(-168,3),(-140,1),(-105,2),(-60,-1),(-20,2),(30,0),(80,-2),(130,2),(186,3)]),('reino',[(110,2),(114,28),(119,50)]),('reino',[(80,-2),(82,-40),(84,-82)]),('reino',[(-60,-1),(-44,-36),(-36,-76)]),('reino',[(22,-96),(18,-60),(26,-30),(24,0),(17,34),(20,62),(26,97)]),('reino',[(166,-92),(163,-50),(167,-14),(164,22),(168,60),(165,94)]),('valdora',[(-110,-646),(-108,-668),(-60,-706),(-12,-735),(40,-770),(85,-795)]),('valdora',[(40,-770),(90,-740),(136,-706)]),('floresta',[(320,-760),(362,-748),(420,-760),(470,-772),(520,-795),(545,-808)]),('floresta',[(470,-772),(530,-752),(584,-743)]),('vale',[(714,-742),(742,-742),(790,-756),(840,-782),(880,-812),(900,-834)]),('praia',[(-505,-850),(-496,-800),(-440,-762),(-380,-756),(-322,-760)]),('praia',[(-548,-792),(-496,-790),(-440,-762)])):
    Q_=[pt(t_,*c) for c in L_]
    for a_,b_ in zip(Q_,Q_[1:]):
        for t in np.linspace(0,1,8): VIAS.append((a_[0]+(b_[0]-a_[0])*t,a_[1]+(b_[1]-a_[1])*t))
VIAS=np.array(VIAS)
def longe_via(xy,d): return np.min(np.hypot(VIAS[:,0]-xy[0],VIAS[:,1]-xy[1]))>d*E
# ---- serras: as pedras do farol, na cor de cada terra, fazem a divisa das terras do norte (abertas nas passagens)
PASS=[pt('reino',84,-84),pt('valdora',138,-705),pt('floresta',318,-760),pt('floresta',586,-742),pt('vale',714,-742),pt('valdora',-110,-645),pt('reino',-36,-80),pt('praia',-318,-760)]
by,bx=np.nonzero(borda&terraM); SER=[]; ordem=np.random.default_rng(21).permutation(len(bx))
for i in ordem:
    xy=(float(bx[i]),float(by[i])); 
    if any(np.hypot(xy[0]-q[0],(xy[1]-q[1])*1.5)<25*E for q in SER) or any(np.hypot(xy[0]-q[0],xy[1]-q[1])<44*E for q in PASS) or dentro[by[i],bx[i]]<10 or not livre(xy,2) or not longe_via(xy,14): continue
    y0,y1=max(0,by[i]-3),by[i]+4; viz=set(np.unique(reg[y0:y1,max(0,bx[i]-3):bx[i]+4]))-{-1}
    if viz<={0,1}: continue
    SER.append(xy); k_=(1.02,.94,.92) if 2 in viz else (.86,.90,.86) if 3 in viz and 4 not in viz else (.98,.92,1.02); a_=rs.uniform(26,46); fig(tom(pedra[int(rs.integers(4))],k_,(-6,-8,-4)),(xy[0],xy[1]+8*E),a_,sombra=.35)
# ---- matas: moitas com respiro entre elas, longe de estrada, cidade e fronteira
ES=np.asarray(im)[...,:3].astype(int)
def estrada(xy):
    i,j=int(np.clip(xy[1],0,H-1)),int(np.clip(xy[0],0,W-1)); return False
def mata(t_,cent,n,raio,esp,alt_,var,cond=None,dv=16,dc=16,df=16):
    """n figuras de esp em volta do centro (coordenadas do mapa do jogo)"""
    c=pt(t_,*cent); k=0
    for _ in range(n*12):
        if k>=n: break
        a=rn.uniform(0,2*np.pi); d=raio*E*np.sqrt(rn.uniform(0,1)); xy=(c[0]+np.cos(a)*d*1.35,c[1]+np.sin(a)*d*.8); g_,de,fr=terreno(xy)
        if g_!=IDX[t_] or de<dc or fr<df or not longe_via(xy,dv) or not livre(xy,6) or (cond and not cond(xy)): continue
        if any(abs(xy[0]-q[0])<esp[2]*E and abs(xy[1]-q[1])<esp[2]*.55*E for q in MATA): continue
        MATA.append(xy); fig(esp[0][int(rn.integers(len(esp[0])))],xy,alt_*rn.uniform(1-var,1+var)); k+=1
MATA=[]
verde=(arv+[pin[0]],None,17); pinho=(pin,None,14); outono=(ama+arv[:1],None,17)
for c_,n_,ra_,e_,al in (((-198,-70),16,60,pinho,46),((-205,48),15,58,pinho,46),((-160,-62),9,44,verde,40),((-158,60),10,44,verde,40),((-50,30),11,52,verde,42),((-40,66),12,56,verde,42),((-62,-52),7,34,outono,40),((-8,-20),6,30,verde,38),((2,46),7,36,outono,40),((-6,84),9,46,pinho,44),((-190,92),10,60,verde,42),((-110,108),10,70,verde,40),((-10,108),9,70,verde,42),((-60,-96),8,60,pinho,44),((-180,-104),8,50,pinho,44),((36,40),4,22,outono,36),((36,-60),4,22,verde,36)): mata('reino',c_,n_,ra_,e_,al,.18,dv=15,df=20)
for c_,n_,ra_ in (((-376,-820),8,52),((-352,-792),6,40),((-360,-706),9,54),((-420,-690),8,50),((-470,-700),6,44),((-390,-850),6,46)): mata('praia',c_,n_,ra_,(arv[1:]+palma[:2],None,17),38,.18)
for c_,n_,ra_ in (((-498,-760),6,46),((-500,-700),6,44),((-506,-812),4,30)): mata('praia',c_,n_,ra_,(palma,None,15),44,.15,dc=8)
MO=(morta,None,23)
for c_,n_,ra_ in (((400,-700),9,60),((470,-712),9,62),((540,-710),7,50),((420,-790),6,50),((330,-706),5,44),((506,-740),3,34),((380,-660),6,60),((470,-664),6,60),((566,-762),5,30),((330,-800),7,46),((400,-770),5,30),((500,-690),3,40)): mata('floresta',c_,n_,ra_,MO,56,.2,dv=14,df=18)
CI=(cinza,None,24)
for c_,n_,ra_ in (((-90,-800),8,58),((-30,-800),7,50),((-120,-750),7,48),((-60,-760),5,36),((10,-700),7,46),((60,-712),6,40),((-30,-680),5,40),((130,-740),4,28),((-10,-850),7,60),((-128,-840),6,50),((130,-860),5,46)): mata('valdora',c_,n_,ra_,CI,34,.2,dv=16,df=22)
# túmulos: fileiras curtas, com o chão aparecendo entre elas
for (x,z),(n_,m_) in {(800,-790):(6,3),(846,-752):(7,3),(790,-716):(6,3),(880,-724):(7,3),(930,-770):(6,4),(860,-690):(6,2),(944,-720):(5,3),(800,-826):(5,2),(940,-824):(4,2),(760,-690):(4,2)}.items():
    for i in range(n_):
        for j in range(m_):
            c=l(x,z); xy=(c[0]+(i-n_/2+rn.uniform(-.14,.14))*17*E,c[1]+(j-m_/2+rn.uniform(-.14,.14))*17*E); g_,de,fr=terreno(xy)
            if g_!=IDX['vale'] or de<14 or fr<14 or not longe_via(xy,15) or not livre(xy,4): continue
            fig(tom(TB[int(rn.integers(len(TB)))],(.98,.96,1.04),(18,12,22)),xy,13,sombra=.3)
