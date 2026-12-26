"""O que aparece em cada vídeo, e quando. clipe: (tomada, começo no vídeo, duração, começo dentro da tomada[, opções]).
letra: (id, começo, fim, jeito, linhas...). As frases entre aspas são do livro I (prefácio e prólogo).
Os nomes do lado vão na ordem em que os heróis aparecem na tela, da esquerda para a direita.
LEGENDA NÃO PODE CORRER (o Ludi, 25/12: "passou rápido demais"): cada uma fica na tela pelo menos letras/12 + 0,6 s; quem confere é o confere() aqui embaixo."""
SITE = 'the3dig.github.io/kravenox-jogar/mmo'
TRAILER = dict(dur=84.6, som='trailer.wav', soco=18.5, abre=73.5, clipes=[
    ('solmira', 1.0, 6.0, 0), ('irmaos', 7.0, 4.0, 0), ('cratera', 11.0, 3.5, 0), ('refugio', 14.5, 4.0, 0),
    ('k_olho', 18.5, 2.0, 0), ('seraphyne', 20.5, 2.0, 0), ('mae', 22.5, 2.0, 0), ('escuridao', 24.5, 4.0, 0),
    ('thornox', 28.5, 2.0, 0), ('lyra', 30.5, 2.0, 0), ('erya', 32.5, 2.0, 0), ('luz', 34.5, 4.0, 0),
    ('kharum', 38.5, 2.0, 0), ('farol', 40.5, 2.0, 0), ('valdora', 42.5, 2.0, 0), ('limiar', 44.5, 2.0, 0), ('catacumba', 46.5, 2.0, 0), ('cidadela', 48.5, 2.0, 0),
    ('luta_k', 50.5, 1.5, .15), ('luta_l', 52.0, 1.5, .1), ('b_sino', 53.5, 1.5, 0), ('luta_m', 55.0, 1.5, .1), ('evolui', 56.5, 2.5, 0), ('luta_t', 59.0, 1.5, .2), ('luta_e', 60.5, 1.5, .1), ('luta_s', 62.0, 1.5, .4), ('b_rei', 63.5, 2.5, 0),
    ('duelo', 66.0, 7.5, 0), ('final', 73.5, 11.1, 0)],
  letras=[
    ('n1', 1.5, 6.8, 'fala', 'O Reino foi um dia um lugar', 'de vida, magia e equilíbrio.'), ('n2', 7.3, 10.8, 'fala', 'Então vieram os Irmãos Espinhos.'), ('n3', 11.3, 14.4, 'fala', 'O céu se abriu naquela noite…'), ('n4', 14.8, 18.3, 'fala', '…e o Reino nunca mais foi o mesmo.'),
    ('k', 18.6, 20.4, 'nome_e', 'Kravenox'), ('s', 20.6, 22.4, 'nome_e', 'Seraphyne'), ('m', 22.6, 24.4, 'nome_e', 'Mãe'), ('esc', 24.6, 28.4, 'lado_e', 'Escuridão', 'Seraphyne  ·  Kravenox  ·  Mãe'),
    ('t', 28.6, 30.4, 'nome_l', 'Thornox'), ('l', 30.6, 32.4, 'nome_l', 'Lyra'), ('e', 32.6, 34.4, 'nome_l', 'Erya'), ('luz', 34.6, 38.4, 'lado_l', 'Luz', 'Lyra  ·  Thornox  ·  Erya'),
    ('w', 38.9, 44.2, 'frase', 'Um mundo inteiro, partido'), ('w2', 44.9, 50.2, 'frase', 'Masmorras, cidades e segredos'), ('b1', 51.0, 55.9, 'frase', 'Chame os amigos e lute'), ('b2', 57.3, 62.6, 'frase', 'Dez evoluções, até o nível 300'),
    ('f1', 66.4, 70.8, 'fala', 'Talvez seja impossível dizer', 'quem era o herói.'), ('f2', 71.0, 73.3, 'fala', 'E quem era o monstro.'), ('logo', 73.8, 84.6, 'logo', 'Reino Quebrado', 'De que lado você vai ficar?', 'Jogue agora, no celular e no computador', SITE)],
  clarao=[11.0, 18.5, 24.5, 28.5, 34.5, 50.5, 57.0, 63.5, 73.5])

# Abertura do jogo (toca na primeira entrada; 3d/abertura.js). Frases do prólogo do livro I.
ABERTURA = dict(dur=46.0, tam=(1280, 720), barra=69, crf=24, kbps='128k', soco=99, abre=39.5, apaga=.7, clipes=[
    ('solmira', 0.0, 5.5, 0, dict(entra=.9)), ('irmaos', 5.5, 6.0, 0), ('thornox', 11.5, 3.0, 0), ('k_olho', 14.5, 3.0, 0), ('cratera', 17.5, 3.5, 0), ('valdora', 21.0, 2.0, 0), ('refugio', 23.0, 2.0, 0),
    ('cristal', 25.0, 6.5, 0, dict(entra=.4)), ('escuridao', 31.5, 4.0, 0), ('luz', 35.5, 4.0, 0), ('final', 39.5, 6.5, 0)],
  letras=[
    ('a1', .6, 5.4, 'fala', 'Antes de o Reino ser quebrado,', 'existia a Essência.'), ('a2', 5.7, 11.4, 'fala', 'Foi nesse mundo que nasceram dois irmãos:', 'Thornox e Kravenox.'), ('a3', 11.6, 14.5, 'fala', 'Thornox aprendeu a proteger.'), ('a4', 14.6, 17.8, 'fala', 'Kravenox aprendeu a questionar.'),
    ('a5', 17.9, 20.95, 'fala', 'O céu se abriu naquela noite…'), ('a6', 21.1, 24.85, 'fala', '…e o Reino nunca mais foi o mesmo.'), ('a7', 25.1, 31.4, 'fala', 'Séculos depois, no Abismo Carmesim,', 'um cristal negro começou a pulsar.'),
    ('esc', 31.6, 35.4, 'lado_e', 'Escuridão', 'Seraphyne  ·  Kravenox  ·  Mãe'), ('luz', 35.6, 39.4, 'lado_l', 'Luz', 'Lyra  ·  Thornox  ·  Erya'), ('logo', 39.8, 46.0, 'logo', 'Reino Quebrado', 'De que lado você vai ficar?')],
  clarao=[17.5, 31.5, 35.5, 39.5])


def confere():
    """legendas que ficam pouco tempo na tela"""
    ruim = []
    for nome, R in (('trailer', TRAILER), ('abertura', ABERTURA)):
        for id, a, b, jeito, *tx in R['letras']:
            n = sum(len(t) for t in tx); preciso = 1.6 if jeito.startswith('nome') else n / 12 + .6 if jeito != 'logo' else 5.5
            if b - a < preciso - .12: ruim.append((nome, id, round(b - a, 1), 'precisa de %.1f' % preciso))
    return ruim


if __name__ == '__main__':
    r = confere(); print('legendas:', 'todas com tempo de ler' if not r else r)
