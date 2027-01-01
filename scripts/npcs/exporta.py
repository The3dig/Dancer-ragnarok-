# Da escultura (centenas de milhares de faces) para o jogo: python3 exporta.py morvan  ->  3d/arte/npcs/morvan.bin, _cor.webp, _relevo.webp, _brilho.webp
#   - cada peça vira uma leve ('COTA' de triângulos no arquivo do NPC); cor, sombra dos cantos, brilho e relevo são assados da escultura.
#   - os ossos são os do jogo (ossos.py). Duas versões da forma no mesmo arquivo: de perto e de longe.
import importlib, json, pickle, struct, sys, time, zlib
from roupa import *
import ossos, bmesh
sys.path.append(os.path.join(KIT, 'criaturas', 'fonte'))
nome = next(a for a in sys.argv[1:] if not a.startswith('--')); N = importlib.import_module(nome); TEX = int(arg('textura', '1024')); LONGE = float(arg('longe', '.20')); T0 = time.time()
AQUI = os.path.dirname(os.path.abspath(__file__)); SAI = arg('sai', os.path.join(AQUI, '..', '..', '3d', 'arte', 'npcs')); os.makedirs(SAI, exist_ok=True)
def diz(*a): print(f'{time.time() - T0:5.0f}s', *a, flush=True)
def so(o): bpy.ops.object.select_all(action='DESELECT'); [q.select_set(True) for q in o]; bpy.context.view_layer.objects.active = o[0]
def pega(q, k, w=1, t=F): x = np.empty(len(q) * w, t); q.foreach_get(k, x); return x.reshape(-1, w) if w > 1 else x


def so_a_cor(m):
    """troca o material por emissão. modo 0: a cor já com a sombra dos cantos e, no metal, um reflexo pintado; modo 1: (polido, aceso, 0)"""
    t = m.node_tree; pr = [x for x in t.nodes if x.type == 'BSDF_PRINCIPLED']; sai = next(x for x in t.nodes if x.type == 'OUTPUT_MATERIAL'); no = lambda tp, **k: (lambda q: ([setattr(q, a, b) for a, b in k.items()], q)[1])(t.nodes.new(tp)); p = pr[-1]; li = t.links.new
    def ent(k): e = p.inputs[k]; return e.links[0].from_socket if e.is_linked else None
    def conta(op, *q):
        c = no('ShaderNodeMath', operation=op)
        for i, x in enumerate(q): (li(x, c.inputs[i]) if hasattr(x, 'links') else setattr(c.inputs[i], 'default_value', x))
        return c.outputs[0]
    def valor(k): return ent(k) or p.inputs[k].default_value
    n = ent('Normal'); ge = no('ShaderNodeNewGeometry'); sp = no('ShaderNodeSeparateXYZ'); li(n or ge.outputs['Normal'], sp.inputs[0]); nx, ny, nz = sp.outputs; ao = no('ShaderNodeAmbientOcclusion', samples=10); ao.inputs['Distance'].default_value = .11; a2 = no('ShaderNodeAmbientOcclusion', samples=6); a2.inputs['Distance'].default_value = .02; som = conta('MAXIMUM', .30, conta('MULTIPLY', conta('ADD', conta('MULTIPLY', conta('POWER', ao.outputs['AO'], 1.25), .80), .20), conta('ADD', conta('MULTIPLY', a2.outputs['AO'], .35), .65))); me = valor('Metallic')
    if n: li(n, ao.inputs['Normal'])
    liso_ = conta('ADD', .74, conta('MULTIPLY', nz, .26))      # pano e pele: um pouco mais claro em cima
    r = no('ShaderNodeValToRGB'); e = r.color_ramp.elements; pts = ((0, .16), (.30, .30), (.46, .42), (.54, 1.35), (.66, .80), (.80, 1.05), (.92, 2.3), (1, 2.6)); e[0].position, e[1].position = pts[0][0], pts[-1][0]; [e.new(a) for a, _ in pts[1:-1]]
    for q, (a, b) in zip(sorted(e, key=lambda q: q.position), pts): q.color = (b / 3, b / 3, b / 3, 1)
    li(conta('ADD', .5, conta('MULTIPLY', .5, conta('ADD', conta('MULTIPLY', nz, .92), conta('MULTIPLY', nx, -.18)))), r.inputs[0]); meta = conta('MULTIPLY', r.outputs[0], 1.9); k = conta('ADD', conta('MULTIPLY', liso_, conta('SUBTRACT', 1.0, me)), conta('MULTIPLY', meta, me)); mx = no('ShaderNodeVectorMath', operation='SCALE'); cb = ent('Base Color')
    if cb: li(cb, mx.inputs[0])
    else: mx.inputs[0].default_value = tuple(p.inputs['Base Color'].default_value)[:3]
    li(conta('MULTIPLY', som, k), mx.inputs['Scale']); fe = valor('Emission Strength'); forca = conta('MINIMUM', conta('MULTIPLY', fe, .35), 1.0); pol = conta('MULTIPLY', conta('SUBTRACT', 1.0, valor('Roughness')), conta('ADD', .28, conta('MULTIPLY', me, .72))); pol = conta('MULTIPLY', pol, som)
    if p.inputs['Coat Weight'].default_value > .5: pol = conta('ADD', pol, .6)
    ec = no('ShaderNodeCombineXYZ'); li(pol, ec.inputs[0]); li(forca, ec.inputs[1]); em = no('ShaderNodeEmission'); ce = ent('Emission Color'); mc = no('ShaderNodeMix', data_type='RGBA'); li(forca, mc.inputs[0]); A, B = [i for i in mc.inputs if i.type == 'RGBA'][:2]; li(mx.outputs[0], A)
    if ce: li(ce, B)
    else: B.default_value = p.inputs['Emission Color'].default_value
    cor_ = next(o for o in mc.outputs if o.type == 'RGBA'); li(em.outputs[0], sai.inputs['Surface']); return lambda modo: li(cor_ if modo == 0 else ec.outputs[0], em.inputs['Color'])


def leve(k, m, tri):
    """a peça com poucos triângulos. JUNTA = as que são feitas de muitas partes soltas viram uma pele só antes"""
    pr = getattr(N, 'PRONTA', {}).get(k)
    if pr: v, f = pr()[:2]; o = objeto('leve_' + k, (v, f, {}), None); o.data.materials.clear(); return o      # a leve já vem feita à mão
    ch = zlib.crc32(np.asarray(m[0], F).tobytes() + repr((tri, getattr(N, 'JUNTA', {}).get(k), k in getattr(N, 'CORTA', {}))).encode()); q0 = q = f'{N.CACHE}/leve-{k}-{ch:08x}.pkl'
    if os.path.exists(q): v, f = pickle.load(open(q, 'rb')); o = objeto('leve_' + k, (v, f, {}), None); o.data.materials.clear(); return o
    o = objeto('leve_' + k, m, None); o.data.materials.clear(); so([o]); v = getattr(N, 'JUNTA', {}).get(k)
    if v: q = o.modifiers.new('r', 'REMESH'); q.mode = 'VOXEL'; q.voxel_size = v; bpy.ops.object.modifier_apply(modifier='r')
    c = getattr(N, 'CORTA', {}).get(k)
    if c: bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.delete(bm, geom=[f for f in bm.faces if c(f.calc_center_median())], context='FACES'); bm.to_mesh(o.data); bm.free()
    n = sum(len(p.vertices) - 2 for p in o.data.polygons); q = o.modifiers.new('d', 'DECIMATE'); q.ratio = min(1, tri / n); q.use_collapse_triangulate = True; bpy.ops.object.modifier_apply(modifier='d'); me = o.data
    for a in [a.name for a in me.attributes if a.name in ('comp', 'fio', 'tom', 'volta', 'viva', 'olheira', 'labio', 'oco', 'grava', 'borda')]: me.attributes.remove(me.attributes[a])
    me.calc_loop_triangles(); pickle.dump((pega(me.vertices, 'co', 3), pega(me.loop_triangles, 'vertices', 3, np.int32)), open(q0, 'wb')); return o


from criatura_glb import reparte
def ilhas(b, dirs=14, alisa=.55, minimo=16, inteiras=()):
    """corta a pele em poucas ilhas grandes: cada face escolhe uma direção, as vizinhas se convencem, e a ilha miúda entra na do lado"""
    from scipy.sparse import coo_matrix
    from scipy.sparse.csgraph import connected_components
    me = b.data; nf = len(me.polygons); no = pega(me.polygons, 'normal', 3); ar = pega(me.polygons, 'area'); le = pega(me.loops, 'edge_index', 1, np.int32).reshape(nf, 3); o = np.argsort(le.ravel(), kind='stable'); e = le.ravel()[o]; f = np.repeat(np.arange(nf), 3)[o]; j = np.where(e[1:] == e[:-1])[0]; a, c, ed = f[j], f[j + 1], e[j]; D = np.array([(1, 0, 0), (-1, 0, 0), (0, 1, 0), (0, -1, 0), (0, 0, 1), (0, 0, -1)] + [(x * .577, y * .577, z * .577) for x in LADOS for y in LADOS for z in LADOS][:dirs - 6], F); A = coo_matrix((np.ones(len(a) * 2, F), (np.r_[a, c], np.r_[c, a])), (nf, nf)).tocsr(); u = no.copy()
    for _ in range(3): u = u + A @ (u * 1.0) * .5; u /= np.linalg.norm(u, axis=1, keepdims=True) + 1e-9
    base = no @ D.T * .6 + u @ D.T * .6; lab = base.argmax(1)
    for _ in range(14): H = np.zeros((nf, len(D)), F); H[np.arange(nf), lab] = 1; lab = (np.where(no @ D.T < .12, -3, base) + alisa * (A @ H)).argmax(1)
    comp = lambda: connected_components(coo_matrix((np.ones(int(k_.sum())), (a[k_], c[k_])), (nf, nf)), directed=False)[1]
    il = None
    for _ in range(6):
        k_ = lab[a] == lab[c] if il is None else il[a] == il[c]; il = comp(); n = np.bincount(il); mi = n[il] < minimo
        if not mi.any(): break
        G = coo_matrix((np.ones(len(a) * 2), (np.r_[il[a], il[c]], np.r_[c * 0 + il[c], il[a]])), (il.max() + 1,) * 2).tocsr(); G.setdiag(0); G.eliminate_zeros(); novo = np.arange(il.max() + 1)
        for q in np.unique(il[mi]):
            r_ = G[q]
            if r_.nnz: d = r_.indices[np.argmax(r_.data * 1000 + n[r_.indices] * .001)]; novo[q] = novo[d] if n[d] >= n[q] else novo[q]
        il = novo[il]
    pc = pega(me.attributes['peca'].data, 'value', 1, np.int32); [il.__setitem__(pc == q, il.max() + 1) for q in inteiras]; k_ = il[a] == il[c]; il = comp(); cost = np.zeros(len(me.edges), bool); cost[ed[il[a] != il[c]]] = True; me.edges.foreach_set('use_seam', cost); me.attributes.new('ilha', 'INT', 'FACE').data.foreach_set('value', il.astype(np.int32)); return il.max() + 1


def conserta(b):
    """ilha que se abriu torta (um triângulo gigante e os outros amassados num ponto) vira uma projeção reta: sem mancha e sem gastar a folha"""
    me = b.data; il = pega(me.attributes['ilha'].data, 'value', 1, np.int32); v, f = pega(me.vertices, 'co', 3), pega(me.loops, 'vertex_index', 1, np.int32).reshape(-1, 3); uv = pega(me.uv_layers.active.data, 'uv', 2).reshape(-1, 3, 2); t = v[f]; cr = np.cross(t[:, 1] - t[:, 0], t[:, 2] - t[:, 0]); A3 = np.linalg.norm(cr, axis=1) / 2 + 1e-12; a, c = uv[:, 1] - uv[:, 0], uv[:, 2] - uv[:, 0]; A2 = (a[:, 0] * c[:, 1] - a[:, 1] * c[:, 0]) / 2; r = np.abs(A2) / A3; ruins = 0
    for q in range(il.max() + 1):
        s = np.where(il == q)[0]
        if not len(s): continue
        m = np.abs(A2[s]).sum() / A3[s].sum(); w = A3[s] / A3[s].sum()
        if w[(r[s] < m * .12) | (r[s] > m * 7)].sum() < .10 and r[s].max() < m * 40 and m > 1e-9: continue
        n = cr[s].sum(0); n /= np.linalg.norm(n) + 1e-12; e = np.cross(n, (0, 0, 1) if abs(n[2]) < .9 else (1, 0, 0)); e /= np.linalg.norm(e) + 1e-12; p = t[s] - t[s].mean((0, 1)); uv[s] = np.stack([p @ e, p @ np.cross(n, e)], -1) + (q % 20, q // 20); ruins += 1
    me.uv_layers.active.data.foreach_set('uv', uv.ravel()); return ruins


SOLTO = lambda k: k.startswith(('solta', 'soltb', 'naD', 'naE')); BRACO = lambda k: k[:-1] in ('manga', 'mao', 'braca', 'costas', 'cotovelo', 'nu', 'barra'); vizinho = lambda k: 'solto' + k.split('_')[0] if SOLTO(k) else 'braco' if BRACO(k) else 'corpo'
def escondidas(b, ordem, livre=()):
    """faces que ninguém vê (avesso das chapas, corpo embaixo da roupa): saem. Uma face fica se algum raio dela escapa, sem contar os que vão para o chão"""
    from mathutils.bvhtree import BVHTree
    me = b.data; v, f = pega(me.vertices, 'co', 3), pega(me.loops, 'vertex_index', 1, np.int32).reshape(-1, 3); pc = pega(me.attributes['peca'].data, 'value', 1, np.int32); no = pega(me.polygons, 'normal', 3); c = v[f].mean(1); k = np.arange(40) + .5; z = 1 - k / 40; ph = k * 2.39996; r = np.sqrt(1 - z * z); D = np.stack([r * np.cos(ph), r * np.sin(ph), z], 1); fora = []; gr = np.array([vizinho(k_) for k_ in ordem])[pc]; mole = np.isin(pc, [i for i, k_ in enumerate(ordem) if k_ in ('capa', 'forro') + FOLGA]); vl = v.tolist()
    for g in np.unique(gr):      # braço, arma e corpo se mexem uns longe dos outros: cada um só é tampado por si mesmo (e a capa, que voa, não tampa ninguém)
        T_ = BVHTree.FromPolygons(vl, f[(gr == g) & ~mole].tolist())
        for i in np.where(gr == g)[0]:
            if ordem[pc[i]] in livre: continue
            n = no[i]; a = np.cross(n, (0, 0, 1) if abs(n[2]) < .9 else (1, 0, 0)); a /= np.linalg.norm(a) + 1e-9; d = D @ np.stack([a, np.cross(n, a), n]); ve = 0
            for p in [c[i]] + [c[i] * .2 + v[j] * .8 for j in f[i]]:      # o meio e perto dos três cantos: só sai a face tampada por inteiro
                o = Vector((p + n * .0015).tolist())
                for q in d:
                    if q[2] < -.45: continue
                    if T_.ray_cast(o, Vector(q.tolist()), .30)[0] is None: ve += 1
                    if ve > 1: break
                if ve > 1: break
            if ve < 2: fora.append(int(i))
    bm = bmesh.new(); bm.from_mesh(me); bm.faces.ensure_lookup_table(); bmesh.ops.delete(bm, geom=[bm.faces[i] for i in fora], context='FACES'); bm.to_mesh(me); bm.free(); return len(fora)
FOLGA = tuple(getattr(N, 'FOLGA', ()))      # peça que se mexe por cima das outras (a barba comprida no peito): não tampa nem suja o que está embaixo
ROSTO = ('pele', 'sobr', 'bigode', 'cabelo', 'testeira', 'cravo', 'dente', 'dente2', 'lingua') + tuple(a + b for a in ('olho', 'palp') for b in 'ED')
CORPO = getattr(N, 'CORPO', ossos.PADRAO); FATIA = arg('fatia'); PREP = f'{N.CACHE}/prep.pkl'; COTA = N.COTA
def prepara():
    """as peças leves juntas numa malha só, com a folha de textura arrumada; o rosto ganha mais espaço"""
    P = N.partes(); ordem = [k for k in P if COTA.get(k, 0) > 0]; leves = {k: leve(k, P[k], COTA[k]) for k in ordem}; diz('leves', sum(len(o.data.polygons) for o in leves.values()), {k: len(o.data.polygons) for k, o in leves.items()})
    for i, k in enumerate(ordem): me = leves[k].data; me.attributes.new('peca', 'INT', 'FACE').data.foreach_set('value', np.full(len(me.polygons), i, np.int32)); [me.uv_layers.remove(u) for u in list(me.uv_layers)]; me.uv_layers.new(name='uv')
    so([leves[k] for k in ordem]); bpy.ops.object.join(); b = bpy.context.view_layer.objects.active; b.name = 'corpo'; bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.quads_convert_to_tris(); bpy.ops.object.mode_set(mode='OBJECT'); diz('escondidas', escondidas(b, ordem, N.LIVRE)); diz('ilhas', ilhas(b, inteiras=[i for i, k in enumerate(ordem) if k.startswith('olho')])); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.unwrap(method='ANGLE_BASED', margin=.002); bpy.ops.object.mode_set(mode='OBJECT'); diz('ilhas tortas', conserta(b)); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.average_islands_scale(); bpy.ops.object.mode_set(mode='OBJECT'); bpy.ops.object.shade_smooth()
    reparte(b, [N.DETALHE.get(k, 1.0) for k in ordem], .75); me = b.data; pickle.dump(dict(ordem=ordem, v=pega(me.vertices, 'co', 3), f=pega(me.loops, 'vertex_index', 1, np.int32).reshape(-1, 3), uv=pega(me.uv_layers.active.data, 'uv', 2), pc=pega(me.attributes['peca'].data, 'value', 1, np.int32)), open(PREP, 'wb')); return b, ordem
def malha_leve(R, quais=None, nome_='pedaco'):
    s = np.ones(len(R['f']), bool) if quais is None else np.isin(R['pc'], quais); f = R['f'][s]; u, inv = np.unique(f, return_inverse=True); me = bpy.data.meshes.new(nome_); me.from_pydata(R['v'][u].tolist(), [], inv.reshape(-1, 3).tolist()); me.uv_layers.new(name='uv').data.foreach_set('uv', R['uv'].reshape(-1, 3, 2)[s].ravel()); me.shade_smooth(); o = bpy.data.objects.new(nome_, me); S.collection.objects.link(o); return o
def assa(fatia, de):
    """cada grupo de peças é assado só com a sua escultura; as outras peças (leves) só fazem sombra. Quem se mexe longe (braço, arma) não suja o corpo"""
    R = pickle.load(open(PREP, 'rb')); ordem = R['ordem']; grupos = {}; [grupos.setdefault(N.GRUPO.get(k, k), []).append(i) for i, k in enumerate(ordem)]; peso = {g: sum((R['pc'] == i).sum() for i in I) + 700 for g, I in grupos.items()}; cargas = [[] for _ in range(de)]
    for g in sorted(grupos, key=lambda g: -peso[g]): min(cargas, key=lambda c: sum(peso[q] for q in c)).append(g)
    P = N.partes(); M = N.materiais(); r = S.render; r.engine = 'CYCLES'; r.threads_mode = 'FIXED'; r.threads = 1; S.cycles.device = 'CPU'; S.cycles.use_denoising = False; r.bake.use_selected_to_active = True; r.bake.max_ray_distance = 0; r.bake.margin = 0; r.bake.use_clear = False; mat = bpy.data.materials.new('corpo'); mat.use_nodes = True; troca, im = {}, {}
    for qual in ('cor', 'brilho', 'relevo'): i = bpy.data.images.new(qual, TEX, TEX, alpha=True, float_buffer=True); i.colorspace_settings.name = 'Non-Color'; i.pixels.foreach_set(np.zeros(TEX * TEX * 4, F)); no = mat.node_tree.nodes.new('ShaderNodeTexImage'); no.image = i; im[qual] = (i, no)
    for g in cargas[fatia]:
        nomes = [ordem[i] for i in grupos[g]]; altas = [objeto(a, P[a], M[a]) for k in nomes for a in [k] + N.EXTRA.get(k, [])]; d = malha_leve(R, grupos[g]); d.data.materials.append(mat); viz = [i for i, k in enumerate(ordem) if vizinho(k) == vizinho(nomes[0]) and k not in nomes and k not in ('soltb_vidro', 'capa', 'forro') and k not in getattr(N, 'SEM_SOMBRA', {}).get(nomes[0], ()) and not (FOLGA and (k in FOLGA) != (nomes[0] in FOLGA) and not {k, nomes[0]} - set(FOLGA) <= set(ROSTO))]; z = malha_leve(R, viz, 'sombra') if viz else None
        for o in altas:
            m = o.data.materials[0]
            if m.name not in troca: troca[m.name] = so_a_cor(m)
        for qual, tipo, am in (('cor', 'EMIT', 12), ('brilho', 'EMIT', 3), ('relevo', 'NORMAL', 3)):
            mat.node_tree.nodes.active = im[qual][1]; S.cycles.samples = am; [troca[o.data.materials[0].name](0 if qual == 'cor' else 1) for o in altas]; bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in altas]; d.select_set(True); bpy.context.view_layer.objects.active = d; r.bake.cage_extrusion = N.RAIO.get(g, .010); bpy.ops.object.bake(type=tipo)
        for o in altas + [d] + ([z] if z else []): bpy.data.objects.remove(o)
        diz(fatia, g)
    for qual, (i, _) in im.items(): x = np.empty(TEX * TEX * 4, F); i.pixels.foreach_get(x); np.save(f'{N.CACHE}/assado-{qual}-{fatia}.npy', x.reshape(TEX, TEX, 4)[::-1].astype(np.float16))


limpa(); S = bpy.context.scene
if FATIA: assa(int(FATIA), int(arg('de', '4'))); sys.exit()
b, ordem = prepara(); import subprocess      # --forma=1: só refaz a forma (peso, tamanho), sem assar
de = 4; pr = [subprocess.Popen([sys.executable, '-W', 'ignore', __file__] + [a for a in sys.argv[1:]] + [f'--fatia={i}', f'--de={de}'], stdout=open(f'{N.CACHE}/assa-{i}.log', 'w'), stderr=subprocess.STDOUT) for i in range(0 if arg('forma') else de)]; ok = [p.wait() for p in pr]; diz('assado', ok); assert not any(ok), 'ver assa-*.log'
from PIL import Image
for qual, fundo in () if arg('forma') else (('cor', (.02, .02, .03)), ('brilho', (0, 0, 0)), ('relevo', (.5, .5, 1))):
    Y, A = np.zeros((TEX, TEX, 3), F), np.zeros((TEX, TEX), bool)
    for i in range(de): x = np.load(f'{N.CACHE}/assado-{qual}-{i}.npy').astype(F); k = x[..., 3] > .5; Y[k] = x[..., :3][k]; A |= k
    d, ix = ndimage.distance_transform_edt(~A, return_indices=True); Y = Y[ix[0], ix[1]]; Y[d > 70] = fundo; L_ = Y @ np.array((.3, .59, .11), F); me = np.stack([ndimage.median_filter(Y[..., k], 5) for k in range(3)], -1) if qual == 'cor' else Y; k = (L_ < .30 * (me @ np.array((.3, .59, .11), F))) if qual == 'cor' else np.zeros_like(A); Y[k] = me[k]      # a borda de cada ilha escorre para fora: sem risco na emenda. O pontinho preto perdido vira a cor em volta
    if qual == 'cor': Y = np.where(Y <= .0031308, Y * 12.92, 1.055 * np.clip(Y, 0, None) ** (1 / 2.4) - .055)
    q = Image.fromarray((np.clip(Y, 0, 1) * 255 + .5).astype(np.uint8)); q = q.resize((TEX // 2,) * 2, Image.LANCZOS) if qual == 'brilho' else q; q.save(f'{SAI}/{nome}_{qual}.webp', quality=dict(cor=88, brilho=80, relevo=86)[qual], method=6)
diz('texturas')
# ---- a forma: pontos com o peso de cada osso, em dois tamanhos
def forma(o):
    me = o.data; me.calc_loop_triangles(); v, lv, uv = pega(me.vertices, 'co', 3), pega(me.loops, 'vertex_index', 1, np.int32), pega(me.uv_layers.active.data, 'uv', 2); no = np.array([c.vector for c in me.corner_normals], F); T_ = pega(me.loop_triangles, 'loops', 3, np.int32); pf = pega(me.attributes['peca'].data, 'value', 1, np.int32)[pega(me.loop_triangles, 'polygon_index', 1, np.int32)]; pl = np.zeros(len(lv), np.int32); pl[T_] = pf[:, None]
    ch = np.c_[lv, np.round(uv * 8192).astype(int), np.round(no * 24).astype(int)]; _, pri, inv = np.unique(ch, axis=0, return_index=True, return_inverse=True); inv = inv.ravel(); W = np.zeros((len(pri), len(CORPO.nomes)), F)
    for i, k in enumerate(ordem):
        s = pl[pri] == i
        if s.any(): W[s] = CORPO.tabela(k, v[lv[pri]][s])
    q = np.argsort(-W, 1)[:, :4]; w = np.take_along_axis(W, q, 1); w /= w.sum(1, keepdims=True); w8 = np.floor(w * 255 + .5).astype(int); w8[:, 0] += 255 - w8.sum(1); q[w8 == 0] = 0; p = v[lv[pri]]; I = inv[T_]; I = I[(I[:, 0] != I[:, 1]) & (I[:, 1] != I[:, 2]) & (I[:, 0] != I[:, 2])]
    return dict(p=np.stack([p[:, 0], p[:, 2], -p[:, 1]], 1), n=np.stack([no[pri][:, 0], no[pri][:, 2], -no[pri][:, 1]], 1), u=np.clip(uv[pri] * (1, -1) + (0, 1), 0, 1), q=q.astype(np.uint8), w=w8.astype(np.uint8), i=I.astype(np.uint16))
L = [forma(b)]; q = b.modifiers.new('d', 'DECIMATE'); q.ratio = LONGE; q.use_collapse_triangulate = True; so([b]); bpy.ops.object.modifier_apply(modifier='d'); L.append(forma(b)); RA = float(max(np.abs(l['p']).max() for l in L)); cab = {'raio': RA, 'ossos': [[n, CORPO.pai[i]] + [round(float(x), 5) for x in (CORPO.pos[i][0], CORPO.pos[i][2], -CORPO.pos[i][1])] for i, n in enumerate(CORPO.nomes)], 'formas': []}; D = b''
for l in L:
    f = {'n': len(l['p']), 't': len(l['i'])}
    for k, x in (('p', np.round(l['p'] / RA * 32767).astype('<i2')), ('nn', np.c_[np.round(l['n'] * 127), np.zeros(len(l['n']))].astype('i1')), ('u', np.round(l['u'] * 65535).astype('<u2')), ('q', l['q']), ('w', l['w']), ('i', l['i'].astype('<u2'))): D += b'\0' * (-len(D) % 4); f['o_' + k] = len(D); D += x.tobytes()
    cab['formas'].append(f)
c = json.dumps(cab, separators=(',', ':')).encode(); c += b' ' * (-len(c) % 4); open(f'{SAI}/{nome}.bin', 'wb').write(struct.pack('<I', len(c)) + c + D); diz('pronto', [(f['n'], f['t']) for f in cab['formas']], {a: os.path.getsize(f'{SAI}/{a}') for a in sorted(os.listdir(SAI)) if a.startswith(nome)})
