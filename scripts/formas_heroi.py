#!/usr/bin/env python3
"""Prepara as evoluções 3D de um herói para o MMO (24/12).
   python3 scripts/formas_heroi.py kravenox /caminho/kit-kravenox/evolucoes
   python3 scripts/formas_heroi.py thornox  /caminho/kit-kravenox/herois/thornox

Entrada: o kit do Quadros do Cisma (kravenox-jogar, ramo claude/new-session-7fm2ni): NN-nome/modelo.glb, frente.png.
Nas dez formas o corpo, o esqueleto e as animações são os mesmos; só mudam as texturas e as asas/lâminas. Então sai:
   corpo.glb            corpo + esqueleto + animações, sem textura (uma vez só)
   NN_cor.webp          pintura do corpo        NN_brilho.webp   o que acende (olhos e rachaduras)
   NN_asas.glb          o que aquela forma tem além do corpo (asas, lâminas, adornos, cajado), preso no mesmo esqueleto
   NN_foto.webp         figura de frente, para o painel das formas
"""
import glob, io, json, os, struct, sys
import numpy as np
from PIL import Image

heroi, kit = sys.argv[1], sys.argv[2]
saida = os.path.join(os.path.dirname(__file__), '..', '3d', 'arte', 'formas', heroi); os.makedirs(saida, exist_ok=True)

def foto(ent, fase, sai):
    """figura do painel: recortada no corpo; as primeiras formas ficam um pouco menores, para dar a ideia de crescer"""
    I = Image.open(ent).convert('RGBA'); x0, y0, x1, y1 = I.split()[3].point(lambda v: 255 if v > 14 else 0).getbbox()
    l = max(x1 - x0, y1 - y0) * (1.36 - .032 * fase); cx = (x0 + x1) / 2; base = y1 + l * .03
    q = Image.new('RGBA', (int(l), int(l)), (0, 0, 0, 0)); q.paste(I, (int(l / 2 - cx), int(l - base))); q.resize((440, 440), Image.LANCZOS).save(sai, quality=84, method=6)


def le(p):
    b = open(p, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]
    return json.loads(b[20:20 + n]), b[20 + n + 8:]

def escreve(j, B, malhas, anim, imagens, destino):
    """refaz o .glb só com as malhas pedidas (e as animações e imagens, se pedidas)"""
    J = json.loads(json.dumps(j)); bin_, vistas, mapaV, acs, mapaA = bytearray(), [], {}, [], {}
    def vista(i):
        if i in mapaV: return mapaV[i]
        v = J['bufferViews'][i]; o = v.get('byteOffset', 0); d = B[o:o + v['byteLength']]
        while len(bin_) % 4: bin_.append(0)
        w = {k: x for k, x in v.items() if k not in ('byteOffset', 'buffer')}; w['buffer'] = 0; w['byteOffset'] = len(bin_); bin_.extend(d); vistas.append(w); mapaV[i] = len(vistas) - 1; return mapaV[i]
    def ac(i):
        if i in mapaA: return mapaA[i]
        a = dict(J['accessors'][i]); a['bufferView'] = vista(a['bufferView']); acs.append(a); mapaA[i] = len(acs) - 1; return mapaA[i]
    def curto(i, tipo):
        """guarda o atributo com menos bytes: direção em 1 byte por eixo, imagem em 2, ossos e pesos em 1 (o olho não nota)"""
        if (i, tipo) in mapaA: return mapaA[(i, tipo)]
        a = J['accessors'][i]; v = J['bufferViews'][a['bufferView']]; T = {5120: 'i1', 5121: 'u1', 5122: '<i2', 5123: '<u2', 5125: '<u4', 5126: '<f4'}[a['componentType']]; c = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}[a['type']]
        tam = np.dtype(T).itemsize * c; passo = v.get('byteStride', tam) or tam; o = v.get('byteOffset', 0) + a.get('byteOffset', 0); n = a['count']
        d = np.frombuffer(b''.join(B[o + k * passo:o + k * passo + tam] for k in range(n)) if passo != tam else B[o:o + n * tam], T).reshape(n, c)
        novo = {'type': a['type'], 'count': n}
        if tipo == 'NORMAL': d = np.round(np.clip(d.astype('f4'), -1, 1) * 127).astype('i1'); d = np.concatenate([d, np.zeros((n, 1), 'i1')], 1); novo.update(componentType=5120, normalized=True)
        elif tipo == 'TEXCOORD_0' and d.min() >= 0 and d.max() <= 1: d = np.round(d * 65535).astype('<u2'); novo.update(componentType=5123, normalized=True)
        elif tipo == 'JOINTS_0': d = d.astype('u1'); novo.update(componentType=5121)
        elif tipo == 'WEIGHTS_0':
            w = np.round(d.astype('f8') / np.maximum(d.sum(1, keepdims=True), 1e-9) * 255); w[np.arange(n), w.argmax(1)] += 255 - w.sum(1); d = w.astype('u1'); novo.update(componentType=5121, normalized=True)
        elif tipo == 'indices' and d.max() < 65535: d = d.astype('<u2'); novo.update(componentType=5123)
        else: return ac(i)
        while len(bin_) % 4: bin_.append(0)
        w = {'buffer': 0, 'byteOffset': len(bin_), 'byteLength': d.nbytes}
        if tipo == 'NORMAL': w['byteStride'] = 4
        w['target'] = 34963 if tipo == 'indices' else 34962; bin_.extend(d.tobytes()); vistas.append(w); novo['bufferView'] = len(vistas) - 1; acs.append(novo); mapaA[(i, tipo)] = len(acs) - 1; return len(acs) - 1
    fica = [k for k, m in enumerate(J['meshes']) if m['name'] in malhas]; nm = {k: q for q, k in enumerate(fica)}; J['meshes'] = [J['meshes'][k] for k in fica]
    for m in J['meshes']:
        for p in m['primitives']: p['indices'] = curto(p['indices'], 'indices'); p['attributes'] = {k: curto(v, k) for k, v in p['attributes'].items() if k in ('POSITION', 'NORMAL', 'TEXCOORD_0', 'JOINTS_0', 'WEIGHTS_0')}
    for n in J['nodes']:
        if 'mesh' in n:
            if n['mesh'] in nm: n['mesh'] = nm[n['mesh']]
            else: n.pop('mesh'); n.pop('skin', None)
    for s in J['skins']: s['inverseBindMatrices'] = ac(s['inverseBindMatrices'])
    if anim:
        for a in J['animations']:
            for s in a['samplers']: s['input'] = ac(s['input']); s['output'] = ac(s['output'])
    else: J.pop('animations', None)
    usa = sorted({p['material'] for m in J['meshes'] for p in m['primitives']}); J['materials'] = [J['materials'][k] for k in usa]
    for m in J['meshes']:
        for p in m['primitives']: p['material'] = usa.index(p['material'])
    if imagens:
        tx = []; 
        def troca(t): 
            if t['index'] not in tx: tx.append(t['index'])
            t['index'] = tx.index(t['index'])
        for m in J['materials']:
            if 'emissiveTexture' in m: troca(m['emissiveTexture'])
            if 'baseColorTexture' in m.get('pbrMetallicRoughness', {}): troca(m['pbrMetallicRoughness']['baseColorTexture'])
        T = [dict(J['textures'][k]) for k in tx]; ims = []
        for t in T:
            im = dict(J['images'][t['source']]); im['bufferView'] = vista(im['bufferView']); ims.append(im); t['source'] = len(ims) - 1
        J['textures'], J['images'] = T, ims
    else:
        for m in J['materials']: m.pop('emissiveTexture', None); m.pop('normalTexture', None); m.get('pbrMetallicRoughness', {}).pop('baseColorTexture', None)
        for k in ('textures', 'images', 'samplers'): J.pop(k, None)
    while len(bin_) % 4: bin_.append(0)
    J['bufferViews'], J['accessors'], J['buffers'] = vistas, acs, [{'byteLength': len(bin_)}]
    t = json.dumps(J, separators=(',', ':')).encode(); t += b' ' * (-len(t) % 4)
    open(destino, 'wb').write(struct.pack('<4sII', b'glTF', 2, 12 + 8 + len(t) + 8 + len(bin_)) + struct.pack('<I4s', len(t), b'JSON') + t + struct.pack('<I4s', len(bin_), b'BIN\0') + bytes(bin_))

total = 0
for i, pasta in enumerate(sorted(d for d in glob.glob(os.path.join(kit, '[0-9][0-9]-*')) if os.path.isdir(d))):
    j, B = le(os.path.join(pasta, 'modelo.glb')); n = f'{i + 1:02d}'; f = lambda s: os.path.join(saida, s)
    if i == 0: escreve(j, B, {'corpo'}, True, False, f('corpo.glb'))
    if any(m['name'] != 'corpo' for m in j['meshes']): escreve(j, B, {'asas', 'laminas', 'adornos', 'cajado', 'cristal', 'esfera', 'barreira', 'marca', 'livro', 'lamina', 'filhos'}, False, True, f(n + '_asas.glb'))
    for im in j['images']:
        if im['name'] in ('corpo_cor', 'corpo_brilho'):   # o relevo é igual nas dez e no celular quase não aparece: fica de fora
            v = j['bufferViews'][im['bufferView']]; o = v.get('byteOffset', 0); I = Image.open(io.BytesIO(B[o:o + v['byteLength']])).convert('RGB'); I.save(f(n + '_' + im['name'][6:] + '.webp'), quality=84, method=6)
    foto(os.path.join(pasta, 'frente.png'), int(n), f(n + '_foto.webp'))
for a in sorted(os.listdir(saida)): s = os.path.getsize(os.path.join(saida, a)); total += s; print(f'{s // 1024:5d} KB  {a}')
print(f'{total // 1024} KB no total')
