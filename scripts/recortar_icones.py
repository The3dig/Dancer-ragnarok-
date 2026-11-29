#!/usr/bin/env python3
# =====================================================================
#  🎨 Recorta uma folha de ícones (4×4 feita no GPT) em ícones separados do jogo.
#  Uso:  python3 scripts/recortar_icones.py [--grade=4x3] <folha.png> <nome_da_folha> id1 id2 ... id16
#        (ids na ordem da folha: linha 1 da esquerda para a direita, depois linha 2…; "-" pula um quadro)
#  O que faz:
#   1. guarda a folha original em 3d/arte/originais/icones_<nome>.png (nunca apaga nada);
#   2. tira o fundo (transparente de verdade, xadrez cinza ou cor lisa);
#   3. divide em linhas × colunas, acha o desenho dentro de cada quadro e centraliza num quadrado;
#   4. salva 3d/arte/icones/<id>.webp (128×128) e uma prova 3d/arte/icones/_prova_<nome>.png;
#   5. acrescenta os ids na lista de 3d/arte-icones.js.
# =====================================================================
import sys, os, re, shutil
import numpy as np
from PIL import Image, ImageFilter

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ART = os.path.join(RAIZ, '3d', 'arte')
TAM = 128

def _alfa(im, m):
    al = Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.8)); im.putalpha(al); return im

def fundo_para_alfa(im):
    im = im.convert('RGBA'); A = np.array(im).astype(int)
    a = A[..., 3]
    rgb = A[..., :3]
    # cores do fundo: amostras das bordas (cobre fundo liso e xadrez de duas cores)
    borda = np.concatenate([rgb[:8].reshape(-1, 3), rgb[-8:].reshape(-1, 3), rgb[:, :8].reshape(-1, 3), rgb[:, -8:].reshape(-1, 3)])
    q = (borda // 12) * 12; cores, n = np.unique(q, axis=0, return_counts=True)
    fundo = cores[np.argsort(-n)[:3]] + 6
    d = np.min([np.abs(rgb - c).sum(-1) for c in fundo], axis=0)
    m = np.clip((d - 14) / 22, 0, 1)                # perto da cor do fundo: transparente; longe: desenho (corte fino: item escuro não fura)
    if os.environ.get('SEM_TAPAR'): return _alfa(im, m)   # ex.: colar com corrente (o vão de dentro é fundo de verdade)
    try:                                            # brilho branco dentro do desenho não é fundo: tapa os buracos de dentro
        from scipy import ndimage as nd
        cheio = nd.binary_fill_holes(nd.binary_closing(m > 0.5, iterations=2)); m = np.maximum(m, cheio.astype(float))
    except ImportError: pass
    al = Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.8))
    im.putalpha(al); return im

def recortar(folha, nome, ids, lin=4, col=4):
    os.makedirs(os.path.join(ART, 'icones'), exist_ok=True); os.makedirs(os.path.join(ART, 'originais'), exist_ok=True)
    orig = os.path.join(ART, 'originais', f'icones_{nome}' + os.path.splitext(folha)[1].lower())
    if not os.path.exists(orig): shutil.copy(folha, orig)
    bruto = Image.open(folha).convert('RGBA'); W, H = bruto.size
    ja_transp = (np.array(bruto.getchannel('A')) < 20).mean() > 0.15
    prova = Image.new('RGBA', (col * (TAM + 8), lin * (TAM + 8)), (34, 26, 50, 255)); feitos = []
    for k, id in enumerate(ids):
        if id == '-' or k >= lin * col: continue
        r, c = divmod(k, col)
        x0, x1, y0, y1 = int(c * W / col), int((c + 1) * W / col), int(r * H / lin), int((r + 1) * H / lin)
        # cada quadro limpa o próprio fundo (folhas com quadradinhos de outra cor atrás de cada item)
        ix, iy = int((x1 - x0) * 0.04), int((y1 - y0) * 0.04); x0, x1, y0, y1 = x0 + ix, x1 - ix, y0 + iy, y1 - iy
        cel = bruto.crop((x0, y0, x1, y1)); cel = cel if ja_transp else fundo_para_alfa(cel)
        im = Image.new('RGBA', (W, H), (0, 0, 0, 0)); im.alpha_composite(cel, (x0, y0))
        sub = np.array(cel.getchannel('A')); ys, xs = np.where(sub > 150)   # enquadra pela parte firme (manchinhas do fundo não contam)
        if not len(xs): print('⚠️ quadro vazio:', k + 1, id); continue
        bx0, bx1, by0, by1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
        lado = int(max(bx1 - bx0, by1 - by0) * 1.14); cx, cy = (bx0 + bx1) // 2 + x0, (by0 + by1) // 2 + y0
        q = Image.new('RGBA', (lado, lado), (0, 0, 0, 0))
        q.alpha_composite(im.crop((max(x0, cx - lado // 2), max(y0, cy - lado // 2), min(x1, cx + lado // 2), min(y1, cy + lado // 2))),
                          (max(0, x0 - (cx - lado // 2)), max(0, y0 - (cy - lado // 2))))
        q = q.resize((TAM, TAM), Image.LANCZOS)
        q.save(os.path.join(ART, 'icones', id + '.webp'), 'WEBP', quality=85, method=6)
        prova.alpha_composite(q, (c * (TAM + 8) + 4, r * (TAM + 8) + 4)); feitos.append(id)
    prova.save(os.path.join(ART, 'icones', f'_prova_{nome}.png'))
    # acrescenta na lista do jogo
    p = os.path.join(RAIZ, '3d', 'arte-icones.js'); s = open(p, encoding='utf-8').read()
    ja = set(re.findall(r"'([a-z0-9_]+)'", s.split('// <ids>')[1].split('// </ids>')[0]))
    novos = [i for i in feitos if i not in ja]
    if novos:
        s = s.replace('  // </ids>', f"  {', '.join(repr(i) for i in novos)},   // folha {nome}\n  // </ids>")
        open(p, 'w', encoding='utf-8').write(s)
    print(f'✅ {len(feitos)} ícones da folha "{nome}" ({len(novos)} novos na lista)')

if __name__ == '__main__':
    if len(sys.argv) < 4: print(__doc__ or 'uso: recortar_icones.py folha nome id1 id2 ...'); sys.exit(1)
    args = sys.argv[1:]; lin = col = 4
    if args[0].startswith('--grade='): col, lin = map(int, args.pop(0).split('=')[1].split('x'))   # ex.: --grade=4x3 (4 colunas, 3 linhas)
    recortar(args[0], args[1], args[2:], lin, col)
