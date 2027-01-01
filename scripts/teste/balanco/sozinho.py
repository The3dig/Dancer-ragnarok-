# quanto tempo quem joga sozinho leva para juntar o conjunto do nível 20, e em que nível ele chega lá
import random, statistics as S, sys
MOB={'esferica':(20,420,22),'medusa':(22,520,18),'raizNegra':(24,900,20),'ecoCinza':(26,1050,20),'tartaruga':(26,900,20),'larvaCinza':(28,1300,22),'serpenteOnda':(30,1300,22),'sentinelaMuralha':(32,2000,25),'servoPrimeiro':(36,2300,24),
 'guardiao':(22,2600,180),'reiCaranguejo':(34,18000,300),'carrasco':(36,22000,300),'larvaPernalta':(40,2600,22),'raizOssuda':(43,3000,22),'larvaCristal':(46,3600,24),'larvaAntiga':(50,4400,25),'memoria':(53,5000,25),'maoPalida':(55,5600,25)}
BOSS={'guardiao','reiCaranguejo','carrasco'}; ORD=['botas','luvas','capacete','armadura','anel','colar','arma']
Q=dict(kravenox='raizNegra larvaCinza sentinelaMuralha servoPrimeiro ecoCinza serpenteOnda carrasco',thornox='esferica tartaruga sentinelaMuralha larvaCinza servoPrimeiro medusa guardiao',lyra='medusa esferica ecoCinza serpenteOnda raizNegra sentinelaMuralha reiCaranguejo',seraphyne='ecoCinza medusa servoPrimeiro sentinelaMuralha tartaruga larvaCinza reiCaranguejo',erya='tartaruga raizNegra esferica serpenteOnda medusa servoPrimeiro guardiao',mae='raizNegra esferica larvaCinza tartaruga serpenteOnda ecoCinza carrasco')
DE={c:dict(zip(ORD,v.split())) for c,v in Q.items()}; SEG=7.5
need=lambda l:int((40+25*l**2.2)*(1+max(0,l-30)/15))
def um(c,cfg,alvo,xpm,quest,folga=4,fim=55):
    ch,tr,bx=cfg['ch'],cfg['pede'],cfg.get('mis',{}); lv,xp,t,ret=20,0.,0.,0; tem=set(); fez=set(); boss={}; res={}; cr=40000; kills={}
    def queda(m,s): 
        i=ORD.index(s); return min(.2,MOB[m][2]/SEG/ch[3]) if s=='arma' else ch[i//2]
    def ganha(v):
        nonlocal lv,xp; xp+=v
        while xp>=need(lv): xp-=need(lv); lv+=1
    def peca(s):
        if s in tem: return
        tem.add(s)
        if len(tem) in (3,5,7): res[len(tem)]=(t/3600,lv)
    def mata(m):
        nonlocal t,ret,cr; L,x,r=MOB[m]; t+=35 if m in BOSS else SEG; d=lv-L; ganha(x*(.3 if d>8 else .6 if d>5 else 1)*xpm); cr+=L*6
        for h in DE:
            for s,mm in DE[h].items():
                if mm==m and random.random()<queda(m,s):
                    if h==c: 
                        if s in tem: ret+=1
                        else: peca(s)
                    else: ret+=1
        if ret>=tr and len(tem)<7 and cr>=20000: ret-=tr; cr-=20000; t+=60; peca(random.choice([s for s in ORD if s not in tem]))
    def faz(q,L,lst,s):
        nonlocal t
        if quest and q not in fez and lv>=L:
            fez.add(q); t+=120
            for m,n in lst:
                for _ in range(n): mata(m)
            if s: peca(s)
    while lv<fim and len(tem)<7 and t<3600*40:
        faz('s10',20,[('raizNegra',15)],'botas'); faz('v3',24,[('raizNegra',8),('ecoCinza',8)],None); faz('eq',bx.get('eq',28),[('tartaruga',13)],'luvas')
        faz('v5',28,[('sentinelaMuralha',10)],'armadura'); faz('v6',32,[('carrasco',1)],'arma')
        b=DE[c]['arma']
        if alvo and 'arma' not in tem and lv>=MOB[b][0]-folga and t>=boss.get(b,0): t+=20; mata(b); boss[b]=t+MOB[b][2]; continue
        op=[(1/queda(m,s),m) for s,m in DE[c].items() if s not in tem and s!='arma' and lv>=MOB[m][0]-folga] if alvo else []
        if op: m=min(op)[1]
        else: m=max((k for k in MOB if k not in BOSS and lv>=MOB[k][0]-folga),key=lambda k:MOB[k][1]*(.3 if lv-MOB[k][0]>8 else .6 if lv-MOB[k][0]>5 else 1))
        mata(m)
    while lv<40 and False: pass
    return res,lv,t/3600
def tab(nome,cfg,alvo,xpm,quest,N=250):
    A={3:[],5:[],7:[]}; n=0
    for c in DE:
        for _ in range(N//6):
            r,_,_=um(c,cfg,alvo,xpm,quest); n+=1
            for k in A: A[k].append(r.get(k,(99,99)))
    o=[]
    for k in A:
        L=sorted(x[1] for x in A[k]); H=sorted(x[0] for x in A[k]); o.append(f"{k}p: nv {L[len(L)//2]:>2} ({H[len(H)//2]:.1f} h), antes do 40: {100*sum(x<40 for x in L)//len(L)}%")
    print(f"{nome:34} {' | '.join(o)}")
def sobe(xpm):
    lv,xp,t,o=20,0,0,{}
    while lv<56:
        m=max((k for k in MOB if k not in BOSS and lv>=MOB[k][0]-4),key=lambda k:MOB[k][1]*(.3 if lv-MOB[k][0]>8 else .6 if lv-MOB[k][0]>5 else 1)); t+=SEG; d=lv-MOB[m][0]; xp+=MOB[m][1]*(.3 if d>8 else .6 if d>5 else 1)*xpm
        while xp>=need(lv): xp-=need(lv); lv+=1; o[lv]=t/3600
    return o
if __name__=='__main__':
    random.seed(7)
    for x in (1,1.5): o=sobe(x); print('so cacando, xp x',x,'do 20 ao 30: %.1f h, ao 40: %.1f h, ao 55: %.1f h'%(o[30],o[40],o[55]))
    C={'hoje':dict(ch=[.005,.003,.002,2000],pede=12),'A x3':dict(ch=[.015,.009,.006,600],pede=8),'B x5':dict(ch=[.025,.015,.010,300],pede=8),'C x6':dict(ch=[.03,.02,.0125,240],pede=10)}
    for x in (1,1.5):
        for q in (0,1):
            for a in (1,0):
                print(f"-- xp x{x}, {'com' if q else 'sem'} missoes, {'indo atras das pecas' if a else 'so subindo de nivel'}")
                for n,c in C.items(): tab(n,c,a,x,q)
