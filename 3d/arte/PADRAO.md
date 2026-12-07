# Padrão de arte do Reino Quebrado Online

Combinado com o Rone em 04/12. Toda arte nova segue isto, para nada ficar
"cada coisa de um jeito".

## 1. O que vem do Gemini e o que é feito no jogo

| Tipo | Quem faz | Exemplo |
|---|---|---|
| Ícone (item, botão, habilidade) | Gemini | barra de cima, painel ☰ Mais, itens |
| Pintura em superfície plana | Gemini | vitral, rosácea, fundo de barraca, cartaz de cidade |
| Objeto em pé no mundo | 3D (código ou modelo .glb) | árvore, poste, barraca, braseiro, cristal |

Desenho do Gemini **nunca** fica em pé solto no mundo (parece "desenho jogado").

## 2. Ícones

- Quadrado, objeto grande e centralizado, **sem texto**.
- Fundo azul-escuro liso dentro de uma moldura dourada fina (o jogo recorta só
  o miolo, então a moldura do Gemini pode variar sem problema).
- Pintado à mão, luz vindo de cima à esquerda.
- Folha em grade, um ícone por quadro, fundo branco entre eles.

Prompt base (troque só a lista):

> Folha de N ícones de interface para jogo de fantasia medieval, estilo pintado
> à mão, cada ícone num quadrado com cantos arredondados, moldura dourada fina e
> fundo azul-escuro liso, objeto grande e centralizado, SEM NENHUM TEXTO nem
> letra, grade de C colunas por L linhas, fundo branco entre os quadros. Na
> ordem: 1) ..., 2) ...

O jogo recorta e salva em `3d/arte/ui/` (128×128, webp).

## 3. Pinturas em superfície

- Vista de frente, reta, sem perspectiva.
- Fundo branco liso em volta (o jogo recorta).
- Mesma paleta: pedra cinza-quente, madeira escura, vidro vermelho/azul/âmbar.

## 4. Modelos 3D (.glb)

- Gerados a partir de um desenho do Gemini com fundo branco (TRELLIS no
  Hugging Face, grátis).
- O jogo reduz para no máximo ~20 mil triângulos e textura 1024 webp.
- Originais guardados em `3d/arte/originais/`.

## 5. Revisão dos ícones antes de publicar (regra do Rone, 05/12)

Toda mudança visível passa por uma foto de teste no Mac e no celular, e os
ícones são conferidos um por um antes de publicar: nada de emoji grande nas
páginas, ícone gigante, cortado ou quebrado. Bicho aparece com o desenho dele
(foto do modelo 3D ou sprite), nunca com o ícone do material que ele solta.
