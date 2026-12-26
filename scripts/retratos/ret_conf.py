# Enquadramento e lugar de cada retrato: python3 scripts/retratos/ret_conf.py gera o ret_conf.json que o retratos.js lê.
import json,sys,os
# luz de cada lugar: céu, chão, sol, contorno
L={'campo':(0xffe0b0,0x3a3020,0xffc880,0xffa050),'areia':(0xffe8c0,0x5a3a20,0xffd8a0,0xff8a50),'torre':(0xb8b0e8,0x201830,0xe8e0ff,0x9a6aff),'valdora':(0xffb890,0x301410,0xffc8a0,0xff5a28),'floresta':(0xa8b8c8,0x1c2420,0xd8e4f0,0x7ab0e8),
'praia':(0xffc8a8,0x3a4a50,0xffc890,0xff7a50),'vale':(0xc0c8dc,0x20242c,0xdce4f4,0x9ac0ff),'submersa':(0x90c8e0,0x0c2030,0xb8ecff,0x40c8e8),'rio':(0xa0b8e0,0x101c30,0xd0e4ff,0x60b0ff),'cata':(0xa8c8a0,0x141a14,0xd8f0c0,0x60ff80),
'vazio':(0xb0a0e8,0x140c24,0xd8c8ff,0xa050ff),'cinzas':(0xffb890,0x2a1410,0xffc090,0xff6a28),'cap1':(0xa8c0f8,0x101830,0xd0e0ff,0x6a9aff),'cap2':(0xffb8a0,0x301010,0xffd0a8,0xff4a30),'cap3':(0xffd8a0,0x2a180c,0xffe0b0,0xffa040),'cap4':(0xc8c0ff,0x100c28,0xe8e0ff,0x9a80ff),'cap5':(0xffffff,0x9aa0b0,0xffffff,0xb0c8ff)}
cav=dict(osso='cabeca',u=.6,dy=-.12,dx=-.03,ang=.42,el=.05); man=dict(osso='cabeca',u=.66,dy=-.06,ang=.4,el=.02,sw=.8); gom=dict(osso='cab',u=.68,dy=.0,dx=.0,ang=.62,el=.2,sw=.45); rai=dict(osso='tronco',u=.78,dy=.62,ang=.25,el=.05,sw=.2)
def P(b,m,**k): return (b,{**m,**k})
T={
'pompom':P('campo',gom),'zunzum':P('campo',dict(foco=.52,zoom=1.0,ang=.3,el=.02,sw=.12,lat=1)),'fungolino':P('campo',rai),'besouro':P('areia',gom),'serpe':P('areia',gom,u=.46,ang=.7,dy=.04,dx=.08),'larva':P('torre',gom),'verme':P('torre',gom),'esfera':P('torre',man),'sentinela':P('torre',cav),
'guardiao':P('areia',cav),'raizNegra':P('valdora',rai),'ecoCinza':P('valdora',dict(foco=.62,zoom=1.2,ang=.35,el=0,sw=.6)),'larvaCinza':P('valdora',gom),'sentinelaMuralha':P('valdora',cav),'carrasco':P('valdora',cav),
'larvaPernalta':P('floresta',gom),'raizOssuda':P('floresta',rai),'larvaCristal':P('floresta',gom),'larvaAntiga':P('floresta',gom),'memoria':P('floresta',dict(foco=.5,zoom=1.08,ang=.15,el=0,sw=.4)),
'caranguejo':P('praia',dict(foco=.5,zoom=1.25,ang=.4,el=.3,sw=.35,lat=1)),'medusa':P('praia',dict(foco=.6,zoom=1.12,ang=.3,el=-.05)),'tartaruga':P('praia',dict(foco=.5,zoom=1.35,ang=.55,el=.3,sw=.3,lat=1)),'serpenteOnda':P('praia',gom,u=.6,ang=.68,dy=.04,dx=.1),
'maoPalida':P('vale',dict(foco=.6,zoom=1.3,ang=.3,el=.05,sw=.2)),'sussurro':P('vale',man),'damaSemOlhos':P('vale',man),'sombraVale':P('vale',man),'guardaOssos':P('vale',cav),'primeiroGuardiao':P('vale',cav),
'raizSuspensa':P('submersa',rai),'cristalVivo':P('submersa',cav),'ecoCidade':P('submersa',dict(foco=.62,zoom=1.2,ang=.35,el=0,sw=.4)),'sentinelaSubmersa':P('submersa',cav),'larvaAbismo':P('submersa',gom),
'memoriaAfogada':P('rio',man),'lumeErrante':P('rio',dict(foco=.5,zoom=1.12,ang=.3,el=0)),'raizRio':P('rio',rai),'soldadoMemoria':P('rio',cav),'guardaEspinhos':P('rio',cav),'guardiaoBrancoRio':P('rio',cav,u=.5,dy=.0),
'larvaMae':P('campo',gom),'raizPetra':P('campo',rai),'cristalizado':P('areia',dict(foco=.72,zoom=1.75,ang=.35,el=.04)),'larvaFogo':P('areia',gom),
'cataOssudo':P('cata',cav),'cataEspectro':P('cata',man),'cataVerme':P('cata',gom),'cataCavaleiro':P('cata',cav),'cataCarrasco':P('cata',cav),'cataSacerdote':P('cata',cav),'cataGuardiao':P('cata',cav),'cataRei':P('cata',cav),
'fd_sentinela':P('vazio',cav),'fd_eco_sino':P('vazio',dict(foco=.62,zoom=1.2,ang=.35,el=0,sw=.6)),'fd_sineiro':P('vazio',cav),'fd_guardiao_sino':P('vazio',cav),'fd_brasa':P('cinzas',gom),'fd_eco_cinza':P('cinzas',dict(foco=.62,zoom=1.2,ang=-.35,el=0,sw=.6)),'fd_queimado':P('cinzas',cav),'fd_gigante':P('cinzas',cav,u=.78,dy=-.02,dx=0),'fd_sombra':P('vazio',man),'fd_espinho':P('vazio',cav),'fd_tenente':P('vazio',cav),'fd_rei':P('vazio',cav),
'cap_cprisao_elo':P('cap1',dict(foco=.5,zoom=1.08,ang=.0,el=0,t=6.9,lat=1)),'cap_cprisao_prisioneiro':P('cap1',man),'cap_cprisao_sentinela':P('cap1',cav),'cap_cprisao_sussurro':P('cap1',man),'cap_cprisao_chefe':P('cap1',dict(osso='cabeca',u=.92,dy=-.04,ang=.22,el=0)),
'cap_cespinhos_estatua':P('cap2',cav),'cap_cespinhos_devoto':P('cap2',man),'cap_cespinhos_guardatemplo':P('cap2',cav),'cap_cespinhos_espinho':P('cap2',rai),
'cap_cbiblio_livro':P('cap3',dict(foco=.5,zoom=1.15,ang=.35,el=.05,lat=.95)),'cap_cbiblio_tinta':P('cap3',man),'cap_cbiblio_pagina':P('cap3',dict(foco=.64,zoom=1.3,ang=.3,el=0,sw=.4)),'cap_cbiblio_corredor':P('cap3',cav),'cap_cbiblio_chefe':P('cap3',dict(osso='cabeca',u=.78,dy=.0,dx=-.12,ang=.3,el=.02)),
'cap_cestrada_semrosto':P('cap4',man),'cap_cestrada_espelho':P('cap4',man,sw=0,ang=.2),'cap_cestrada_estrela':P('cap4',dict(foco=.58,zoom=1.12,ang=.25,el=0,lat=.9)),'cap_cestrada_vigia':P('cap4',cav),'cap_cestrada_chefe':P('cap4',cav),
'cap_csemnome_porta':P('cap5',dict(foco=.5,zoom=1.05,ang=.4,el=.02,t=1.2)),'cap_csemnome_possib':P('cap5',cav),'cap_csemnome_ecosem':P('cap5',man),'cap_csemnome_sombrasem':P('cap5',man),
}
if __name__=='__main__':
    out=[]
    for t,(b,k) in T.items():
        c=L[b]; out.append({'t0':t,'ceu':c[0],'chao':c[1],'sol':c[2],'rim':c[3],'foco':.5,'zoom':1,'ang':.35,'el':.05,**k})
    json.dump(out,open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'ret_conf.json'),'w')); print(len(out))
