# capa da novidade: as medalhas em leque sobre o papel do livro
import sys; from PIL import Image, ImageFilter, ImageDraw, ImageChops
R='/home/user/dancer-ragnarok-/3d/arte/'; b=Image.open(R+'novas/livro_chapeus.webp'); W,H=b.size
fundo=Image.new('RGB',(W,H),(40,22,12)); g=Image.radial_gradient('L').resize((int(W*1.5),int(H*2.0))); g=g.crop(((g.width-W)//2,(g.height-H)//2,(g.width+W)//2,(g.height+H)//2))
fundo=Image.composite(Image.new('RGB',(W,H),(22,10,18)),Image.new('RGB',(W,H),(138,82,36)),g.point(lambda v:min(255,int(v*1.35)))).convert('RGBA')
L=['f','e','d','c','b','a','s','ss']; esc=H/400
def poe(n,x,y,t,esq=0):
    m=Image.open(R+f'ui/rank_{n}.webp').convert('RGBA').resize((t,t),Image.LANCZOS).rotate(esq,Image.BICUBIC); s=Image.new('RGBA',(W,H),(0,0,0,0)); s.paste((0,0,0,190),(x-t//2+4,y-t//2+int(10*esc)),m.split()[3]); fundo.alpha_composite(s.filter(ImageFilter.GaussianBlur(7*esc)))
    if n=='sm': h=Image.new('RGBA',(W,H),(0,0,0,0)); ImageDraw.Draw(h).ellipse((x-t*.62,y-t*.62,x+t*.62,y+t*.62),fill=(255,190,90,120)); fundo.alpha_composite(h.filter(ImageFilter.GaussianBlur(40*esc)))
    fundo.alpha_composite(m,(x-t//2,y-t//2))
c=W/2; e=min(W/900,H/420)
for n,dx,dy,t in [('f',-.36,.33,.27),('e',-.18,.34,.27),('d',0,.35,.28),('c',.18,.34,.28),('b',.36,.33,.30),('a',-.29,-.10,.50),('s',.29,-.10,.50),('sm',0,-.13,.70)]: poe(n,int(c+dx*W),int(H*.5+dy*H),int(H*t))
fundo.convert('RGB').save(R+'novas/rank_aventureiro.webp',quality=86,method=6); fundo.convert('RGB').save('/tmp/lab/cv2.png')
