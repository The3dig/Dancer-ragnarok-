"""O que aparece em cada vídeo, e quando. clipe: (tomada, começo no vídeo, duração, começo dentro da tomada).
letra: (id, começo, fim, jeito, linhas...). As frases entre aspas são do livro I (prefácio e prólogo)."""
SITE = 'the3dig.github.io/kravenox-jogar/mmo'
TRAILER = dict(dur=64.6, som='trailer.wav', clipes=[
    ('solmira', 1.0, 4.0, 0), ('irmaos', 5.0, 3.5, 0), ('cratera', 8.5, 3.0, 0), ('refugio', 11.5, 2.5, 0),
    ('k_olho', 14.0, 1.5, 0), ('seraphyne', 15.5, 1.5, 0), ('mae', 17.0, 1.5, 0), ('escuridao', 18.5, 2.5, 0),
    ('thornox', 21.0, 1.5, 0), ('lyra', 22.5, 1.5, 0), ('erya', 24.0, 1.5, 0), ('luz', 25.5, 2.5, 0),
    ('kharum', 28.0, 1.5, 0), ('farol', 29.5, 1.5, 0), ('valdora', 31.0, 1.5, 0), ('limiar', 32.5, 2.0, 0), ('catacumba', 34.5, 1.5, 0), ('cidadela', 36.0, 2.0, 0),
    ('luta_k', 38.0, 1.5, 0), ('luta_l', 39.5, 1.5, 0), ('b_sino', 41.0, 1.5, 0), ('luta_m', 42.5, 1.5, 0), ('evolui', 44.0, 2.0, 0), ('luta_t', 46.0, 1.5, 0), ('luta_e', 47.5, 1.0, 0), ('b_cata', 48.5, 1.5, 0), ('luta_s', 50.0, 1.0, 0), ('b_rei', 51.0, 2.5, 0),
    ('arena', 53.5, 4.0, 0), ('final', 57.5, 6.6, 0)],
  letras=[
    ('n1', 1.7, 4.8, 'fala', 'O Reino foi um dia um lugar', 'de vida, magia e equilíbrio.'), ('n2', 5.4, 8.3, 'fala', 'Então vieram os Irmãos Espinhos.'), ('n3', 9.0, 11.4, 'fala', 'O céu se abriu naquela noite…'), ('n4', 11.7, 13.9, 'fala', '…e o Reino nunca mais foi o mesmo.'),
    ('k', 14.05, 15.45, 'nome_e', 'Kravenox'), ('s', 15.55, 16.95, 'nome_e', 'Seraphyne'), ('m', 17.05, 18.45, 'nome_e', 'Mãe'), ('esc', 18.6, 20.95, 'lado_e', 'Escuridão', 'Kravenox  ·  Seraphyne  ·  Mãe'),
    ('t', 21.05, 22.45, 'nome_l', 'Thornox'), ('l', 22.55, 23.95, 'nome_l', 'Lyra'), ('e', 24.05, 25.45, 'nome_l', 'Erya'), ('luz', 25.6, 27.95, 'lado_l', 'Luz', 'Thornox  ·  Lyra  ·  Erya'),
    ('w', 28.4, 32.3, 'frase', 'Um mundo inteiro, partido'), ('w2', 32.8, 37.8, 'frase', 'Masmorras, cidades e segredos'), ('b1', 38.4, 43.8, 'frase', 'Chame os amigos e lute'), ('b2', 44.6, 47.9, 'frase', 'Dez evoluções, até o nível 300'),
    ('f1', 53.9, 55.7, 'fala', 'Talvez seja impossível dizer', 'quem era o herói.'), ('f2', 55.9, 57.4, 'fala', 'E quem era o monstro.'), ('logo', 57.7, 64.6, 'logo', 'Reino Quebrado', 'De que lado você vai ficar?', 'Jogue agora, no celular e no computador', SITE)],
  abre=57.5, clarao=[8.5, 14.0, 18.5, 21.0, 25.5, 38.0, 44.45, 51.0, 57.5])
