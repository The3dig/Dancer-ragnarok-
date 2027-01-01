# A figura da conversa (3d/arte/falas/<apelido>.webp, 720 x 1040) e a folha da boca e dos olhos (<apelido>_boca.webp), da mesma escultura.
#   python3 busto.py morvan            tudo        --prova=1  pequeno e rápido, só para ver
# Cada quadro da folha é o pedaço do rosto que muda, no mesmo lugar e na mesma luz; quem troca é o 3d/esculpidos.js. As medidas vão para <apelido>_boca.json.
import importlib, json, subprocess, sys
from roupa import *
import ossos
from PIL import Image
nome = next(a for a in sys.argv[1:] if not a.startswith('--')); N = importlib.import_module(nome); B = N.BUSTO; AQUI = os.path.dirname(os.path.abspath(__file__)); SAI = arg('sai', os.path.join(AQUI, '..', '..', '3d', 'arte', 'falas')); TMP = f'{N.CACHE}/busto'; os.makedirs(TMP, exist_ok=True)
PROVA = arg('prova'); W, H = (360, 520) if PROVA else (720, 1040); AM = int(arg('am', '14' if PROVA else '44')); FALAS = [0, .25, .5, .75, 1]
def caixa(c): x0, y0, x1, y1 = c; return [round(x0 * W), round(y0 * H), round(x1 * W), round(y1 * H)]      # de 0 a 1, a partir do canto de cima


def cena(fala, pisca):
    limpa(); P = N.partes(); M = N.materiais(True); CO = getattr(N, 'CORPO', ossos.PADRAO); K = ossos.matrizes(N.pose(fala, pisca, **B['pose']), CO); [objeto(k, (ossos.posa(k, m[0], K, CO), m[1], m[2]), M[k]) for k, m in P.items() if k not in B.get('fora', ())]
    c = (B['x'], 0, B['z']); v = B['alt']; w = bpy.data.worlds.new('m'); bpy.context.scene.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = cor(B.get('mundo', '#5a5674')); w.node_tree.nodes['Background'].inputs[1].default_value = B.get('f_mundo', .8)
    for t, p, f, k, s in B['luzes']: luz(t, p, (0, -.05, 1.60) if t == 'AREA' else p, f, k, s)
    return c, v
def foto(saida, fala, pisca, borda=None):
    c, v = cena(fala, pisca); r = bpy.context.scene.render
    if borda: r.use_border = True; r.use_crop_to_border = True; r.border_min_x, r.border_max_x, r.border_min_y, r.border_max_y = borda[0] / W, borda[2] / W, 1 - borda[3] / H, 1 - borda[1] / H
    oficina.fotografa(saida, W, H, c, v, AM, B.get('lado', 0), B.get('cima', 2), B.get('exp', 0.0), 'AgX')
if arg('quadro'): q = json.loads(arg('quadro')); bpy.context.scene.render.threads_mode = 'AUTO'; foto(*q); sys.exit()


Q = [[f'{TMP}/base.png', 0, 0, None]]
if not PROVA: Q += [[f'{TMP}/boca{i}.png', f, 0, caixa(B['boca'])] for i, f in enumerate(FALAS)] + [[f'{TMP}/olho{i}.png', 0, p, caixa(B['olhos'])] for i, p in enumerate((.55, 1))]
elif arg('fala'): Q = [[f'{TMP}/base.png', float(arg('fala')), 0, None]]
pr = []
for q in [] if arg('monta') else Q:      # --monta=1: só junta as fotos que já existem
    while sum(p.poll() is None for p in pr) >= 2: __import__('time').sleep(.3)
    pr.append(subprocess.Popen([sys.executable, '-W', 'ignore', __file__, nome, f'--am={AM}', '--quadro=' + json.dumps(q)] + (['--prova=1'] if PROVA else []), stdout=subprocess.DEVNULL, stderr=open(f'{TMP}/erro.log', 'w')))
assert not any([p.wait() for p in pr]), open(f'{TMP}/erro.log').read()[-600:]
le = lambda p: np.asarray(Image.open(p).convert('RGBA')).astype(F) / 255
justo = lambda q, h, w: np.pad(q, ((0, max(0, h - q.shape[0])), (0, max(0, w - q.shape[1])), (0, 0)), 'edge')[:h, :w]      # o Blender às vezes corta um ponto a mais ou a menos
def some(y): return liso((H - y) / (H * B.get('some', .16)))      # o corpo desaparece embaixo, como nas outras figuras
b = le(f'{TMP}/base.png'); b[..., 3] *= some(np.arange(H))[:, None]; ap = B['apelido']; im = Image.fromarray((b * 255 + .5).astype(np.uint8)); im.save(f'{TMP}/{ap}.png')
if PROVA: sys.exit()
im.save(f'{SAI}/{ap}.webp', quality=88, method=6, alpha_quality=92); L = [(caixa(B['boca']), [f'{TMP}/boca{i}.png' for i in range(len(FALAS))]), (caixa(B['olhos']), [f'{TMP}/olho{i}.png' for i in range(2)])]; larg = max((c[2] - c[0]) * len(p) for c, p in L); alt = sum(c[3] - c[1] for c, _ in L); F_ = np.zeros((alt, larg, 4), F); y = 0; J = {'w': W, 'h': H, 'fw': larg, 'fh': alt}
for (c, ps), k in zip(L, ('boca', 'olhos')):
    w, h = c[2] - c[0], c[3] - c[1]; yy, xx = np.mgrid[:h, :w]; bd = liso(np.minimum(np.minimum(xx, w - 1 - xx) / (w * .09), np.minimum(yy, h - 1 - yy) / (h * .09)))      # a beirada do pedaço entra suave na figura
    for i, p in enumerate(ps): q = justo(le(p), h, w); q[..., 3] *= bd * some(c[1] + np.arange(h))[:, None]; F_[y:y + h, i * w:(i + 1) * w] = q
    J[k] = [c[0], c[1], w, h, y, len(ps)]; y += h
Image.fromarray((F_ * 255 + .5).astype(np.uint8)).save(f'{SAI}/{ap}_boca.webp', quality=86, method=6, alpha_quality=90); print(json.dumps(J), os.path.getsize(f'{SAI}/{ap}.webp'), os.path.getsize(f'{SAI}/{ap}_boca.webp'))
