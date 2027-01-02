# Sétima parte (02/01/2027): o caderninho de amigos. O Rone: "Gente nova jogando dava pra mandar amigo e ter um. Caderninho de amigos nas opções".
import pecas6
from pecas6 import *
def amizade():
    """caderninho de couro verde, de canto dourado, com um coração vermelho na capa, a fita do marcador e a pena de escrever o nome"""
    w, h, d = .98, 1.30, .34; ca, fo = livro(w, h, d, .011); objeto('capa', ca, m_couro('#04160e', '#14603c', '#6ad09a', (.36, .60))); objeto('folhas', com_uv(fo), PAPEL()); ou = OURO_C(); objeto('cantos', solta(cantoneiras(w, h, d, .26)), ou)
    objeto('coracao', coracao((.02, -.20, .06), (0, 0, 0), .46, .012), m_liquido('#7a0410', '#ff2040', .22, 2.2, .08, '#ff9a90')); objeto('aro', solta([poe(aro((0, 0, 0), .43, .034), (.02, -.185, .04), (90, 0, 0))]), ou)
    objeto('fita', solta([placa(np.array([[(x + .03 * math.sin(z * 7), -.02, z) for x in (.26, .38)] for z in np.linspace(-.60, -.96, 12)]), .03)]), m_tecido('#5a0610', '#d02030', '#ff9080', trama=30))
    pena = lambda X, Z: (lambda t, q: np.maximum(np.abs(X - .16 * np.sin(t * 2.4)) - q, np.abs(Z - .25) - .86))((Z + .6) / 1.7, .26 * np.clip(np.sin(np.clip((Z + .50) / 1.62, 0, 1) * np.pi) ** .6, 0, 1) + .002)
    objeto('pena', poe(infla(pena, .09, .15), (.58, -.34, -.10), (0, 30, 0), .86), m_marmore('#c8d8f0', '#ffffff', '#88a4d8', esc=.8, veios=.2)); objeto('haste', poe(tubo_malha_([(.16 * math.sin((z + .6) / 1.7 * 2.4), -.11, z) for z in np.linspace(-.86, 1.0, 20)], list(np.linspace(.050, .014, 20)), 8), (.58, -.34, -.10), (0, 30, 0), .86), ou)
    brilha(1.25); SAI(lado=-20, cima=8)
def voz():
    """microfone de ouro velho, de cabeça redonda com grade, e as ondas da voz saindo dele. O Rone: "libera o microfone e ali todo mundo conversa em tempo real" """
    g = (0, -32, 0); ou = OURO_C(); q = lambda m: poe(m, (-.16, 0, -.06), g)
    objeto('grade', q(torno([(0, .22), (.30, .24), (.42, .42), (.43, .62), (.34, .84), (.16, .96), (0, .98)], 64)), m_lamina('#3a4252', '#aab6cc', '#ffffff', sujo='#141a26'))
    objeto('fios', q(solta([poe(aro((0, 0, 0), r, .016), (0, 0, z)) for r, z in ((.385, .34), (.435, .46), (.440, .58), (.415, .70), (.345, .82), (.22, .92))] + [tubo_malha_([(math.cos(a) * r, math.sin(a) * r, z) for r, z in ((.30, .25), (.425, .42), (.435, .62), (.345, .84), (.16, .965), (.0, .99))], [.014] * 6, 7) for a in np.linspace(0, 2 * np.pi, 14, endpoint=False)])), ou)
    objeto('colar', q(torno([(.20, .05), (.33, .07), (.36, .14), (.34, .22), (.30, .26), (.20, .26)], 60)), ou); objeto('cabo', q(torno([(0, -1.02), (.13, -1.02), (.15, -.96), (.17, -.5), (.235, .02), (.235, .08), (0, .08)], 54)), m_couro('#0a0c18', '#2c3a78', '#8ca4f0', (.36, .60))); objeto('aneis', q(solta([poe(aro((0, 0, 0), r, .026), (0, 0, z)) for r, z in ((.155, -.93), (.175, -.44), (.24, .02))])), ou); objeto('gema', q(poe(gema(.10, .7, 8, .5), (0, -.20, -.18), (90, 0, 0))), m_luz('#ff4a5a', 1.5), False)
    objeto('ondas', solta([tubo_malha_([(.26 + math.cos(t) * r, -.05, .42 + math.sin(t) * r) for t in np.linspace(-.75, .95, 22)], [.02] + [.046] * 20 + [.02], 10) for r in (.40, .60)]), m_luz('#7af0b0', 1.5)); brilha(1.25); SAI(lado=-10, cima=6)
NOVOS7 = ['amizade', 'voz']
PECAS.update({k: globals()[k] for k in NOVOS7})
if __name__ == '__main__':
    if arg('peca'): limpa(); PECAS[arg('peca')]()
    else: print(' '.join(NOVOS7))
