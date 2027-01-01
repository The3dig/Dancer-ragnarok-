# cartas.py : refaz a foto dos cartões das montarias que mudaram
import time; from of import *
L={'quimera':(.5,{'z':1.02,'x':.04}),'corcel':(.75,{'z':.9}),'lobo':(.8,{'z':.88,'x':.06}),'cervo':(.75,{}),'carneiro':(.75,{'z':.86,'x':.07}),'pantera':(.8,{'z':.9,'x':.04}),'draco':(.8,{'z':.92,'x':.05}),'tartaruga':(.6,{'z':.95}),'arraia':(.5,{'z':.98}),'escorpiao':(.7,{'z':.95})}
t.abre('about:blank'); time.sleep(.3); t.abre('http://localhost:8765/scripts/teste/loja/atelie.html'); t.ate('typeof carta=="function"&&!!window.Raras3D||typeof Raras3D!="undefined"',30)
t.js("window.QQ=SkinsVivas.pega('quimera');return 1"); t.ate('!!window.QQ.x',30)
S=Image.new('RGB',(10*240,300))
for i,(k,(g,o)) in enumerate(L.items()):
    import json; t.js("carta('%s',%d,%s,%s);return 1"%(k,1,g,json.dumps(o))); t.foto('ct'); im=Image.open('/tmp/wk/ct.png').convert('RGB').crop((0,0,480,600)); im.save(f'/tmp/wk/c_{k}.png'); S.paste(im.resize((240,300)),(i*240,0))
S.save('/tmp/wk/ct.jpg',quality=88)
for k in L: Image.open(f'/tmp/wk/c_{k}.png').resize((240,300),Image.LANCZOS).save(f'/home/user/lote2/3d/arte/raros/montaria_{k}.webp',quality=84)
