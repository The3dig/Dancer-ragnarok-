import random
# personagem de teste: nível 60 com um pouco de tudo
def base(cls='kravenox',lv=60,**k):
    inv={'red':30,'blue':10,'carta_zunzum':2,'carta_pompom':1,'carta_fungolino':3,'carta_guardiao':1,'carta_zunzum_t2':1}
    s=dict(name='Rone',cls=cls,race='humano',gender='m',hair=0,skin=0,lv=lv,xp=0,zeny=500000,statPts=0,statV=2,despDev=1,str=60,agi=20,vit=30,int=5,dex=20,luk=5,hp=9999,sp=999,x=0,z=10,inv=inv,equip={},cards={},skillLv={},skillPts=0,quest=0,qcount=0,tier=1,home='solmira',tutorial={"fim":1},presenca={})
    s.update(k); return s
