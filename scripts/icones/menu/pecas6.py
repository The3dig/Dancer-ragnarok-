# Sexta parte (01/01/2027): os ícones dos eventos. O Rone: "veja as recompensas elas podem estar ultrapassado ou com ícones ruins".
# O evento dos bonecos aparecia com o alfinete vermelho do mural no lugar do alvo (o emoji caía no desenho errado).
import pecas4
from pecas4 import *
def ic_boneco():
    """boneco de treino: saco de palha no poste, o alvo pintado no peito e uma espada fincada"""
    saco = lambda c0='#3c2410', c1='#a87640', q='#ffdca0': m_tecido(c0, c1, q, trama=34); pal = m_madeira('#7a4c12', '#e0a838', '#fff0a8', 2.4, 2); cor_ = m_couro('#0c0503', '#3a1a0a', '#8a5026', (.5, .8))
    objeto('poste', solta([tubo_([(0, .10, -1.02), (0, .10, .62)], [.085, .085], 14, 4), tubo_([(-.90, .08, .20), (.90, .08, .20)], [.075, .075], 14, 4)]), MADEIRA(2.0))
    V = Volume((-.75, -.55, -.85), (.75, .55, 1.05), .014); V.cone((0, 0, -.52), (0, 0, .22), .30, .40, .12); V.bola((0, 0, -.10), (.43, .36, .46), .12); V.bola((0, -.02, .66), (.27, .26, .29), .05); V.D += .020 * V.ruido(.16, 3, 5); objeto('corpo', V.malha(), saco())
    W = Volume((-1.0, -.35, -.10), (1.0, .35, .50), .014); [W.cone((l * .34, 0, .20), (l * .74, .02, .20), .17, .15, .05) for l in (-1, 1)]; W.D += .016 * W.ruido(.14, 3, 7); objeto('braco', W.malha(), saco('#34200e', '#986a38'))
    q = np.random.RandomState(8); P_ = []
    for l in (-1, 1):
        for k in range(26): a, r = q.uniform(0, 6.28), q.uniform(0, .13); P_.append(ponta((l * .74, math.cos(a) * r, .20 + math.sin(a) * r), (l * q.uniform(.92, 1.06), math.cos(a) * r * 2.1, .20 + math.sin(a) * r * 2.1), .022, .010))
    for k in range(34): a, r = q.uniform(0, 6.28), q.uniform(.02, .27); P_.append(ponta((math.cos(a) * r, math.sin(a) * r, -.50), (math.cos(a) * r * 1.5, math.sin(a) * r * 1.5, -.50 - q.uniform(.16, .34)), .024, .010))
    for k in range(20): a, r = q.uniform(0, 6.28), q.uniform(0, .12); P_.append(ponta((math.cos(a) * r, math.sin(a) * r, .88), (math.cos(a) * r * 2.6, math.sin(a) * r * 2.6, 1.0 + q.uniform(.0, .12)), .022, .010))
    objeto('palha', solta(P_), pal); objeto('corda', solta([poe(aro((0, 0, 0), .215, .040), (0, 0, .40)), poe(aro((0, 0, 0), .335, .038), (0, 0, -.46)), *[poe(aro((0, 0, 0), .165, .032, 'x'), (l * .72, 0, .20)) for l in (-1, 1)]]), cor_)
    for r, h, m in ((.33, .05, m_cera('#7a0408', '#f02420', '#2a0204')), (.225, .065, MARFIM()), (.13, .08, m_cera('#7a0408', '#f02420', '#2a0204')), (.05, .095, OURO_C())): objeto('alvo', frente(disco_(r, h, 60), .36, 0, -.06), m)
    objeto('costura', solta([tubo_([(x - .05, -.285, .70 - .05), (x + .05, -.285, .70 + .05)], [.018, .018], 7, 3) for x in (-.11, .11)] + [tubo_([(x - .05, -.285, .70 + .05), (x + .05, -.285, .70 - .05)], [.018, .018], 7, 3) for x in (-.11, .11)] + [tubo_([(x, -.268, .545), (x + .012, -.268, .475)], [.013, .013], 7, 3) for x in (-.10, -.05, 0, .05, .10)] + [tubo_([(-.13, -.264, .51), (0, -.274, .508), (.13, -.264, .51)], [.011, .011, .011], 7, 4)]), m_liso('#1a0c06', .8, 0, 0))
    antes = set(bpy.data.objects); espada(-40, .42, m_lamina('#8a94a8', '#e4ecf8', '#ffffff', sujo='#2a3040'), OURO_C(), m_couro('#200608', '#7a161a', '#e06058'), m_luz('#ff1c10', 1.0))
    fecha(1.5, lado=-16, cima=8)
def ic_coracao_forte():
    """Coração da Fortaleza (Guerra de Guildas): um coração de cristal azul preso em dois anéis de ouro, sobre as ameias da muralha"""
    gelo = m_liquido('#04384c', '#2ad0e8', 1.15, 2, .1, '#e8ffff'); pedra = m_cera('#4a4650', '#a49cac', '#1c1a22')
    objeto('cristal', coracao((0, 0, .22), (0, 0, 0), 1.02, .016), gelo)
    q = np.random.RandomState(5); objeto('lascas', solta([poe(gema(q.uniform(.07, .12), .9, 6, .5), (math.sin(a) * .80, -.10, .22 + math.cos(a) * .80), (90, 0, math.degrees(a))) for a in (.5, 1.25, -.5, -1.25)]), m_luz('#9af6ff', 1.3))
    objeto('anel', solta([poe(aro((0, 0, 0), .93, .055), (0, 0, .22), (72, 14, 0)), poe(aro((0, 0, 0), .84, .045), (0, 0, .22), (78, -32, 0))]), OURO_C())
    V = Volume((-1.1, -.5, -1.2), (1.1, .5, -.3), .016); V.caixa((0, 0, -.92), (.80, .30, .16), .04); [V.caixa((x, 0, -.68), (.13, .28, .14), .035) for x in (-.66, -.22, .22, .66)]; V.D += .012 * V.ruido(.10, 3, 4); objeto('muralha', V.malha(), pedra)
    objeto('friso', solta([poe(aro((0, 0, 0), .10, .03, 'y'), (x, -.33, -.92)) for x in (-.5, 0, .5)]), OURO_C())
    fecha(1.45, lado=-12, cima=7)
NOVOS6 = ['ic_boneco', 'ic_coracao_forte']
PECAS.update({k: globals()[k] for k in NOVOS6})
if __name__ == '__main__':
    if arg('peca'): limpa(); PECAS[arg('peca')]()
    else: print(' '.join(NOVOS6))
