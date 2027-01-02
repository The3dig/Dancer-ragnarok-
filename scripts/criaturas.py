#!/usr/bin/env python3
"""Prepara as criaturas esculpidas no Quadros do Cisma para o MMO (24/12).
   python3 scripts/criaturas.py /caminho/kit-kravenox/criaturas reivazio gigante semrosto larvamae [--cor=1024]
Sai em 3d/arte/criaturas: <nome>.glb (só a forma, com os números comprimidos), <nome>_cor.webp e <nome>_brilho.webp. O movimento é por código (3d/criaturas.js)."""
import io, json, os, struct, sys
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from partes_criaturas import partes
kit = sys.argv[1]; nomes = [a for a in sys.argv[2:] if not a.startswith('--')]; COR = int(next((a[6:] for a in sys.argv if a.startswith('--cor=')), 1024))
saida = os.path.join(os.path.dirname(__file__), '..', '3d', 'arte', 'criaturas'); os.makedirs(saida, exist_ok=True)
for n in nomes:
    b = open(os.path.join(kit, n + '.glb'), 'rb').read(); t = struct.unpack('<I', b[12:16])[0]; j, B = json.loads(b[20:20 + t]), b[20 + t + 8:]
    def le(i):
        a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; T = {5121: 'u1', 5123: '<u2', 5125: '<u4', 5126: '<f4'}[a['componentType']]; c = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}[a['type']]; o = v.get('byteOffset', 0) + a.get('byteOffset', 0)
        assert v.get('byteStride') in (None, np.dtype(T).itemsize * c); return np.frombuffer(B[o:o + a['count'] * c * np.dtype(T).itemsize], T).reshape(-1, c)
    p = j['meshes'][0]['primitives'][0]; P, N, U, I = le(p['attributes']['POSITION']), le(p['attributes']['NORMAL']), le(p['attributes']['TEXCOORD_0']), le(p['indices']).reshape(-1)
    nk = next(k for k in j['nodes'] if 'mesh' in k); assert not any(k in nk for k in ('rotation', 'scale', 'matrix')), 'nó com giro'
    pt = partes(n, P, I.reshape(-1, 3).astype(int)); fora = 0
    if pt: I, fora = pt[1].reshape(-1), pt[2]
    bin_ = bytearray(); vis, acs = [], []
    def poe(d, comp, tipo, alvo, norm=False, passo=None, mm=False):
        while len(bin_) % 4: bin_.append(0)
        v = {'buffer': 0, 'byteOffset': len(bin_), 'byteLength': d.nbytes, 'target': alvo}
        if passo: v['byteStride'] = passo
        a = {'bufferView': len(vis), 'componentType': comp, 'count': len(d), 'type': tipo}
        if norm: a['normalized'] = True
        if mm: a['min'], a['max'] = d.min(0).tolist(), d.max(0).tolist()
        bin_.extend(d.tobytes()); vis.append(v); acs.append(a); return len(acs) - 1
    n8 = np.concatenate([np.round(np.clip(N, -1, 1) * 127).astype('i1'), np.zeros((len(N), 1), 'i1')], 1)
    at = {'POSITION': poe(P.astype('<f4'), 5126, 'VEC3', 34962, mm=True), 'NORMAL': poe(n8, 5120, 'VEC3', 34962, True, 4), 'TEXCOORD_0': poe(np.round(np.clip(U, 0, 1) * 65535).astype('<u2'), 5123, 'VEC2', 34962, True)}
    if pt: at['_PARTE'] = poe(pt[0], 5121, 'VEC4', 34962, True, 4); print('   partes:', [int((pt[0][:, k] > 127).sum()) for k in range(4)], 'pontos; triângulos tirados', fora)
    ix = poe(I.astype('<u2') if I.max() < 65535 else I.astype('<u4'), 5123 if I.max() < 65535 else 5125, 'SCALAR', 34963)
    J = {'asset': {'version': '2.0', 'generator': 'scripts/criaturas.py'}, 'scene': 0, 'scenes': [{'nodes': [0]}], 'nodes': [{'mesh': 0, 'name': n}], 'meshes': [{'name': 'corpo', 'primitives': [{'attributes': at, 'indices': ix}]}], 'accessors': acs, 'bufferViews': vis, 'buffers': [{'byteLength': len(bin_)}]}
    while len(bin_) % 4: bin_.append(0)
    J['buffers'][0]['byteLength'] = len(bin_); tx = json.dumps(J, separators=(',', ':')).encode(); tx += b' ' * (-len(tx) % 4)
    open(os.path.join(saida, n + '.glb'), 'wb').write(struct.pack('<4sII', b'glTF', 2, 12 + 8 + len(tx) + 8 + len(bin_)) + struct.pack('<I4s', len(tx), b'JSON') + tx + struct.pack('<I4s', len(bin_), b'BIN\0') + bytes(bin_))
    m = (j.get('materials') or [{}])[0]; im = lambda t: j['images'][j['textures'][t['index']]['source']]
    if not j.get('images'):   # kit mvps (02/01/2027): a cor e o brilho vêm ao lado do .glb
        for e, tam in (('cor', COR), ('brilho', COR // 2)):
            f = os.path.join(kit, f'{n}_{e}.webp'); i = Image.open(f).convert('RGB'); d = os.path.join(saida, f'{n}_{e}.webp')
            if i.width == tam: open(d, 'wb').write(open(f, 'rb').read())
            else: i.resize((tam, tam), Image.LANCZOS).save(d, quality=84, method=6)
    for nome, t, tam in (('cor', m.get('pbrMetallicRoughness', {}).get('baseColorTexture'), COR), ('brilho', m.get('emissiveTexture'), COR // 2)):
        if not t: continue
        v = j['bufferViews'][im(t)['bufferView']]; o = v.get('byteOffset', 0); Image.open(io.BytesIO(B[o:o + v['byteLength']])).convert('RGB').resize((tam, tam), Image.LANCZOS).save(os.path.join(saida, f'{n}_{nome}.webp'), quality=84, method=6)
    print(n, 'triângulos', len(I) // 3, 'vértices', len(P), 'caixa', np.round(P.min(0), 2).tolist(), np.round(P.max(0), 2).tolist(), 'fator', m.get('emissiveFactor'), [f'{e} {os.path.getsize(os.path.join(saida, n + e)) // 1024} KB' for e in ('.glb', '_cor.webp', '_brilho.webp') if os.path.exists(os.path.join(saida, n + e))])
