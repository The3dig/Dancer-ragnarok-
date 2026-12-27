# Materiais da ave de guerra (MMO)

Nove materiais da missão da ave de guerra, ideia do Rone: a ave evolui do nível 1 ao 10. As lendas são da conversa do MMO. **Criado para o jogo, não está no
livro.** O nome do arquivo é o `id` do material.

| Pasta | O que tem |
|---|---|
| `512/` | o material com fundo transparente, 512 x 512 WebP, com um halo discreto da cor dele |
| `128/` | o mesmo, já reduzido e com a nitidez certa para a mochila |
| `fonte/` | o programa que esculpe (Blender por Python) |

| Arquivo | Nome | De onde | O que se vê |
|---|---|---|---|
| `osso_oco` | Osso Oco | Catacumbas | osso de ave partido em dois, oco, com as traves finas de dentro |
| `pluma_acorrentada` | Pluma Acorrentada | Prisão entre Mundos | pluma macia presa por corrente enferrujada e cadeado |
| `pena_espinho` | Pena de Espinho | Cidade dos Espinhos | metade pena, metade ramo de espinhos, com sangue de quem arrancou |
| `pena_tinta` | Pena Molhada de Tinta | Biblioteca do Fim | encharcada até o meio, em pé num pedaço de papel onde escreveu e riscou |
| `cinza_ninho` | Cinza de Ninho | Fendas do Vazio | ninho queimado, cinza, brasas miúdas e a casca de um ovo |
| `pena_breu` | Pena de Breu | Abismo | preta, com a ponta virando fumaça |
| `pena_estelar` | Pena Estelar | Estrada entre as Estrelas | o céu inteiro dentro dela |
| `lembranca_ninho` | Lembrança de Ninho | Rio das Memórias | um ninho morno, com três ovos, dentro de uma gota d'água |
| `pena_sem_nome` | Pena sem Nome | Mundo sem Nome | branca, lisa, sem sombra, se apagando na ponta |

Seis são penas: cada uma tem outra pose e outra silhueta, para não se confundirem com 26 a 44 pontos. O rabisco da Pena de Tinta não é letra de alfabeto nenhum.

```
cd fonte
$PY fazer.py --peca=osso_oco --saida=/tmp/m/osso_oco.png --px=720 --am=26
python3 acabamento.py /tmp/m ..
```
