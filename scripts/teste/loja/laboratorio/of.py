import sys,time; sys.path.insert(0,'/tmp/wk'); from f import T
from PIL import Image
t=T(9103)
def abre(h): t.abre('about:blank'); time.sleep(.3); t.abre('http://localhost:8765/scripts/skins/oficina.html?h='+h); t.ate('window.PRONTO',60)
def foto(n,q=82,w=1500): t.foto(n); im=Image.open(f'/tmp/wk/{n}.png').convert('RGB'); im.resize((w,int(im.height*w/im.width))).save(f'/tmp/wk/{n}.jpg',quality=q)
