# Peças cortadas de um desenho de frente (contorno em x e z) e engrossadas com quina redonda: seta, estrela, balão, engrenagem, letras.
from rbase import *
def sd_poly(X, Z, P):
    """distância com sinal a um polígono (negativa dentro)"""
    d = np.full(np.broadcast(X, Z).shape, 1e9); s = np.ones_like(d)
    for i in range(len(P)):
        a, b = P[i], P[i - 1]; ex, ez = b[0] - a[0], b[1] - a[1]; wx, wz = X - a[0], Z - a[1]; t = np.clip((wx * ex + wz * ez) / (ex * ex + ez * ez), 0, 1); d = np.minimum(d, (wx - ex * t) ** 2 + (wz - ez * t) ** 2); c = np.stack([np.broadcast_to(Z >= a[1], d.shape), np.broadcast_to(Z < b[1], d.shape), ex * wz > ez * wx]); s = np.where(c.all(0) | (~c).all(0), -s, s)
    return s * np.sqrt(d)
def sd_caixa(X, Z, x, z, a, b, r=.05): qx, qz = np.abs(X - x) - a + r, np.abs(Z - z) - b + r; return np.hypot(np.maximum(qx, 0), np.maximum(qz, 0)) + np.minimum(np.maximum(qx, qz), 0) - r
def extruda(f, meia=.12, q=.05, lx=1.0, lz=1.0, passo=.012, treme=0.0, y=0.0):
    """f(X, Z) = distância do desenho; meia = metade da grossura; q = quina redonda"""
    V = Volume((-lx - .06, -meia - .06, -lz - .06), (lx + .06, meia + .06, lz + .06), passo); X, Z = np.meshgrid(V.eixos[0], V.eixos[2], indexing='ij'); d = f(X, Z)[:, None, :]; e = np.abs(V.eixos[1])[None, :, None] - meia; a, b = d + q, e + q; V.D = (np.hypot(np.maximum(a, 0), np.maximum(b, 0)) + np.minimum(np.maximum(a, b), 0) - q).astype(F)
    if treme: V.D += treme * V.ruido(.10, 3, 3)
    v, f_, at = V.malha(); v = np.asarray(v).copy(); v[:, 1] += y; return v, f_, at
def seta(x0, x1, z, h=.17, cab=.36, comp=.42): s = 1 if x1 > x0 else -1; return [(x0, z - h), (x1 - s * comp, z - h), (x1 - s * comp, z - cab), (x1, z), (x1 - s * comp, z + cab), (x1 - s * comp, z + h), (x0, z + h)]
def estrela(n=5, R=1.0, r=.46, alto=.34):
    """estrela lapidada: cada ponta com duas faces, a crista no meio"""
    a = np.pi / 2 + np.arange(2 * n) * np.pi / n; k = np.where(np.arange(2 * n) % 2 == 0, R, r); v = np.concatenate([np.stack([np.cos(a) * k, 0 * a, np.sin(a) * k], 1), [(0, -alto, 0), (0, alto, 0)]]); f = []
    for i in range(2 * n): j = (i + 1) % (2 * n); f += [(2 * n, i, j), (2 * n + 1, j, i)]
    return v.astype(F), np.array(f), {'comp': np.zeros(len(v), F)}
def coracao(p=(0, 0, 0), giro=(0, 0, 0), esc=1.0, passo=.016, gordo=1.2):
    V = Volume((-1.0, -.62, -1.05), (1.0, .62, .95), passo); X, Y, Z = eixos_(V); x, y, z = X / .74, Y / .74 * gordo, Z / .74 + .06; k = x * x + 2.25 * y * y + z * z - 1; f = k ** 3 - x * x * z ** 3 - .1125 * y * y * z ** 3; g = np.stack(np.gradient(f, passo)); V.D = (f / (np.sqrt((g ** 2).sum(0)) + .35)).astype(F); return poe(V.malha(), p, giro, esc)
def com_uv(m, u=.5, v=.5): n = len(m[0]); return m[0], m[1], {**(m[2] if len(m) > 2 else {}), 'u': np.full(n, u, F), 'v': np.full(n, v, F)}
def letras(txt, fonte, tam=1.0, fundo=.12, quina=.022, mat=None, lugar=(0, 0, 0), esp=1.0):
    c = bpy.data.curves.new('letras', 'FONT'); c.body = txt; c.font = bpy.data.fonts.load(fonte); c.size = tam; c.extrude = fundo; c.bevel_depth = quina; c.bevel_resolution = 4; c.resolution_u = 24; c.align_x, c.align_y = 'CENTER', 'CENTER'; c.space_character = esp; o = bpy.data.objects.new('letras', c); bpy.context.scene.collection.objects.link(o); o.rotation_euler = (math.radians(90), 0, 0); o.location = lugar; bpy.context.view_layer.update(); me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); q = bpy.data.objects.new('letras_m', me); q.matrix_world = o.matrix_world; bpy.context.scene.collection.objects.link(q); bpy.data.objects.remove(o); me.materials.clear(); me.materials.append(mat); return q
