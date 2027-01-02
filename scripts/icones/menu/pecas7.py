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
NOVOS7 = ['amizade']
PECAS.update({k: globals()[k] for k in NOVOS7})
if __name__ == '__main__':
    if arg('peca'): limpa(); PECAS[arg('peca')]()
    else: print(' '.join(NOVOS7))
