# Montarias esculpidas para o MMO (1/1/2027)

O Ludi, um jogador, sobre as montarias de hoje: "tão feias em questão de imagem, os monstros dos mapas tão mais bonitos que elas". Esta pasta leva as montarias ao nível dos monstros. Começa por **uma só, a amostra**; as outras oito só depois do sim do Rone.

![Corcel de Cinzas](corcel.jpg)

## Corcel de Cinzas

Cavalo de guerra de carvão rachado, com brasa no fundo das rachaduras, crina e cauda de fogo misturado com fio queimado, chama curta nos cascos, manta vermelha com o emblema e franja, sela alta, cabeçada, testeira de ouro velho com espinhos, peitoral em lâminas e caneleiras.

| Arquivo | O que é |
|---|---|
| `corcel.glb` | a forma, sem osso, sem animação e sem imagem dentro. Duas malhas nos mesmos eixos: `corpo` (o bicho com sela e manta) e `armadura` (testeira, peitoral, caneleiras) |
| `corcel_cor.webp` | 1024 x 1024 |
| `corcel_brilho.webp` | 512 x 512, só o que acende: brasa, olhos, ventas, fogo |
| `corcel.json` | as juntas, o olho, o focinho e a legenda de `_PARTE` |
| `corcel.jpg` | seis quadros, tirados com a luz e o material do MMO |

**Medidas:** metros, y para cima, frente para +z, casco em y = 0, parado, as quatro pernas retas e separadas.

### Como prender no esqueleto

- As juntas caem nos pontos pedidos: patas, pescoço e cauda iguais aos de `3d/raras_bichos.js`. **Sem passar pelo `forte`**: a escultura já nasceu encorpada, e encurtar a perna ou aumentar a cabeça de novo estraga.
- Cada ponto traz o atributo **`_PARTE`** (no three.js, `geometry.attributes._parte`), para nada esticar:

| `_PARTE` | O que é | Prender em |
|---|---|---|
| 0 | pele do corpo, do pescoço e das pernas | por lugar, como já é feito |
| 1 | sela, manta, franja, barrigueira, peitoral | só `corpo` e `quadril`; nunca perna |
| 2 | cabeçada, freio, testeira, ventas | só `cab` |
| 3 | crina e topete | só pescoço e cabeça |
| 4 | cauda | só quadril e cauda |
| 5 | casco e chama do casco | só o pé (`a2`, `t2`) |
| 6 | caneleira | só a canela (`a1`, `t1`) |
| 7 | olhos | `olhos` ou `cab` |
| 8 | pele da cabeça e orelhas | só `cab` |

- Para a armadura entrar aos poucos com o nível, filtre os triângulos da malha `armadura` por `_PARTE`: 2 é a testeira, 1 o peitoral, 6 as caneleiras.
- A boca é fechada: não precisa do osso `boca`.
- Não vem com rédea nem estribo, de propósito: a rédea teria de ligar a cabeça à mão do herói, e o estribo brigaria com a bota. Se quiser rédea, a do `arreio()` de hoje serve.
- Cor e brilho são sRGB, com `flipY = false` (o padrão do GLTFLoader). Testei com o material das criaturas: `MeshLambertMaterial`, cor x 1,45, saturação 0,95, brilho 1.
- Sem a armadura, o corpo não fica com sombra dela pintada: pode mostrar e esconder à vontade.
- Prendi no esqueleto de quatro patas e rodei o `animar()` de vocês, parado e no galope, com um herói em cima: nada esticou, e nenhuma pata fura a manta (a barra abre um pouco para os lados por causa disso). A conta dos pesos que usei está em `fonte/prova.html`, na função `pesos()`.
- Quem monta senta em y = 1,65 (o couro do assento, pela conta do `assento()`). O corpo tem 0,72 de largura na sela, 0,90 com a manta. São 12.345 pontos e 13 mil triângulos com a armadura; 10.708 pontos sem ela.

## Como refazer

`fonte/monta.py` é a oficina (serve a qualquer bicho de montar) e `fonte/corcel.py` é a escultura. O modo de usar está no começo de cada um:

```
export KIT=.../kit-kravenox/herois/fonte
python corcel.py --ver=/tmp/c.png                                        # foto da escultura
python corcel.py --glb=/tmp/corcel --passo=.0125 --sombras=48 --luzes=64 --cores=8   # o modelo do jogo, uns 7 minutos
```
