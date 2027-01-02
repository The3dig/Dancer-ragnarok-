# Oitava parte (02/01/2027): o livro das cem páginas, aberto, com duas folhas voltando para o lugar.
#   KIT=/tmp/kit/kit-kravenox python3 pecas8.py --peca=paginas --saida=/tmp/e/paginas.png --px=640 --am=28   e depois   python3 acaba.py /tmp/e paginas
import pecas7
from pecas7 import *
CB_ = poe(bolota_(1, 4, 2), (0, 0, 0)) if False else None
def caixa_(p, t): return extruda(lambda X, Z: np.maximum(np.abs(X) - t[0] / 2, np.abs(Z) - t[2] / 2), t[1] / 2, .02, 1.3, 1.3, .016) if False else placa(np.array([[(p[0] + x * t[0] / 2, p[1] + y * t[1] / 2, p[2]) for x in np.linspace(-1, 1, 12)] for y in np.linspace(-1, 1, 10)]), t[2])
def paginas():
    """livro aberto de capa roxa e canto dourado: linhas escritas de um lado, o outro ainda em branco, e duas folhas voando de volta"""
    g = (52, 0, 0); q = lambda m: poe(m, (0, .02, -.34), g); x = np.linspace(-1, 1, 64); z = lambda t: .24 * np.abs(np.sin(np.clip(np.abs(t), 0, 1) * np.pi * .62)) ** .8; ou = OURO_C()
    objeto('capa', q(caixa_((0, 0, -.13), (2.22, 1.50, .07))), m_couro('#0c0418', '#34105c', '#9a68dc', (.36, .60))); objeto('pagina', q(placa(np.array([[(t, y, float(z(t))) for t in x] for y in np.linspace(-.68, .68, 20)]), .13)), m_cera('#8a6a34', '#ecd49a', '#5a4020'))
    objeto('letra', q(solta([tubo_([(-a, y, float(z(a)) + .078), (-b, y, float(z(b)) + .078)], [.015, .015], 5, 2) for y in np.linspace(-.50, .34, 8) for a, b in ((.18, .40), (.42, .64), (.66, .86 if y > -.45 else .74))])), m_liso('#3a2410', .8, 0, 0)); objeto('titulo', q(solta([tubo_([(-.30, .52, float(z(.30)) + .08), (-.76, .52, float(z(.76)) + .08)], [.030, .030], 7, 2)])), m_liso('#8a1a20', .6, 0, 0))
    cant = lambda sx, sy: q(solta([tubo_([(sx * 1.12, sy * (.76 - .30), -.06), (sx * 1.12, sy * .76, -.06), (sx * (1.12 - .30), sy * .76, -.06)], [.045, .055, .045], 9, 6)])); objeto('cantos', solta([cant(a, b) for a in (-1, 1) for b in (-1, 1)]), ou); objeto('fita', q(solta([tubo_([(.02, .74, .06), (.02, 0, .03), (.03, -.70, .05), (.10, -.98, -.16)], [.040, .040, .040, .036], 8, 8)])), m_tecido('#5a0610', '#d02030', '#ff9080', trama=30))
    folha = lambda p, gi, k: poe(placa(np.array([[(u, v, .10 * math.sin(u * 3.4) + .05 * v) for u in np.linspace(-.34, .34, 18)] for v in np.linspace(-.44, .44, 16)]), .022), p, gi, k); objeto('folhas', solta([folha((.34, -.10, .36), (66, 18, -24), .88), folha((.70, .05, .86), (58, -26, 20), .66)]), m_cera('#9a7a42', '#f4deaa', '#6a4e28'))
    objeto('luz', solta([poe(gema(r, 1.5, 4, .5), p, (90, 0, 0)) for r, p in ((.085, (-.10, -.20, .62)), (.055, (.16, -.20, .92)), (.045, (-.42, -.20, .44)), (.040, (1.02, -.1, .52)))]), m_luz('#ffc840', 2.2), False); brilha(1.05); SAI(lado=-10, cima=6)
PECAS.update({'paginas': paginas})
if __name__ == '__main__':
    if arg('peca'): limpa(); PECAS[arg('peca')]()
