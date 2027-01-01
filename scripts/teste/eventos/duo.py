import sys
from PIL import Image
A=[Image.open(f'/tmp/wk/{n}.png').convert('RGB') for n in sys.argv[1:]]; A=[a.resize((700,int(700*a.height/a.width))) for a in A]
W=2 if len(A)>1 else 1; H=[max(a.height for a in A[i:i+W]) for i in range(0,len(A),W)]; im=Image.new('RGB',(700*W,sum(H)))
for i,a in enumerate(A): im.paste(a,(700*(i%W),sum(H[:i//W])))
im.save('/tmp/wk/gg.png')
