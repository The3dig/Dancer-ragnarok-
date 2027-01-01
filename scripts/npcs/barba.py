# Barbas e cabelos em mechas esculpidas, plantadas na pele do rosto (cara.py).
from cara import *


def barba_cheia(V, comp=.115, sem=3):
    """barba de velho: das costeletas ao peito, em camadas; devolve [barba, bigode]. comp = quanto cai do queixo"""
    rs = np.random.RandomState(sem); L = []; linha = lambda a: np.interp(abs(a), [0, 14, 26, 42, 60, 82], [1.5495, 1.5565, 1.5840, 1.6130, 1.6450, 1.6900])      # até onde ela sobe
    for k, (dz, q) in enumerate(((-.058, 1.00), (-.038, .97), (-.020, .92), (-.004, .84))):      # de baixo para cima: a de cima cobre a de baixo
        for a in np.arange(-84, 84.1, 9.6 if k < 3 else 8.4) + (4.2 if k % 2 else 0):
            if abs(a) > 52: continue      # o resto fica atrás do capuz ou do cabelo
            a += rs.uniform(-1.8, 1.8); z = linha(a) + dz * (1.0 - .35 * abs(a) / 84) + rs.uniform(-.003, .003)
            if z < 1.515 and abs(a) < 60: z = 1.515 + rs.uniform(0, .006)
            p = V.pele(a, z, (0, .015), .24); n = V.normal(p); fr = math.cos(math.radians(a)); c = comp * q * (.70 + .45 * max(0, fr) ** 1.6) * rs.uniform(.88, 1.12); ra = math.radians(a); fora = np.array((math.sin(ra), -math.cos(ra), 0)); d = np.array((-math.sin(ra) * .30, -.10 * fr, -1.0)); d /= np.linalg.norm(d); e = (.0105 + .0056 * k * (.55 + .45 * max(0, fr))) * (1 - .75 * float(liso((abs(a) - 34) / 18)))
            on = rs.uniform(-.010, .010); lad = np.array((math.cos(ra), math.sin(ra), 0)); alvo = p + d * c; pts = [p - n * .004, p + fora * e + d * c * .22, p + fora * e * .95 + d * c * .60 + lad * on, alvo + fora * e * .15 + lad * on * -.6]
            L.append(mecha(pts, .0146 * rs.uniform(.80, 1.20), .0092, fora + (0, 0, .15), sem * 1000 + len(L), 30, 20, 5, .26, .62, .38))
    M = Barro((-.15, -.22, 1.36), (.15, .10, 1.74), .0032); M.par(lambda l: M.tubo([(l * .094, .010, 1.670), (l * .088, -.018, 1.630), (l * .070, -.056, 1.572), (l * .042, -.088, 1.525), (l * .016, -.106, 1.490)], [.008, .012, .017, .020, .022], .02)); M.tubo([(0, -.098, 1.520), (0, -.106, 1.490), (0, -.112, 1.500 - comp * .55)], [.026, .030, .010], .02); q = M.grade(); M.D = np.maximum(M.D, -(((q[0] / .040) ** 2 + ((q[1] + .150) / .050) ** 2 + ((q[2] - BOCA['z'] - .002) / .0165) ** 2) ** .5 - 1) * .0165).astype(F); M.D = np.maximum(M.D, .004 - V.ler(np.stack(q, -1).reshape(-1, 3)).reshape(M.n) - .010).astype(F)      # o miolo da barba: enche os vãos entre as mechas
    m = M.malha(); L.append((m[0], m[1], {'fio': np.full(len(m[0]), .15, F), 'comp': np.full(len(m[0]), .5, F), 'tom': np.full(len(m[0]), .3, F)}))
    B = []      # o bigode: três mechas grandes de cada lado, saindo de baixo do nariz e caindo sobre a barba
    for l in LADOS:
        for k in range(7):
            u = k / 6; x = .0040 + .0225 * u; a = math.degrees(math.atan2(x * l, .155)); p = V.pele(a, 1.5935 - .003 * u, (0, .0), .24); n = V.normal(p); fim_ = np.array((l * (.036 + .034 * u), -.150 + .034 * u, 1.548 - .012 * (1 - u) + rs.uniform(-.004, .004))); me = (p + fim_) / 2 + np.array((l * .004, -.016 + .006 * u, .010 * u)); B.append(mecha([p - n * .003, me, fim_, fim_ + (l * .006, .010, -.016)], .0072, .0062, (l * .25, -1, .25), sem * 77 + k + 20 * l, 26, 18, 4, .24, .72, .45))
    return une(L), une(B)
