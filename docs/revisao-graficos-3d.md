# Pedido de opinião: gráficos 3D do "Reino Quebrado Online"

> **Para a IA que vai ler:** você é um especialista em arte 3D e gráficos em tempo
> real para jogos web e celular. Leia tudo, olhe as fotos anexadas (se houver) e o
> jogo no link, e me dê uma avaliação **sincera e prática** dos gráficos. No fim
> deste arquivo está exatamente o que eu quero de resposta. Responda em português.

---

## 1. O jogo em poucas linhas

- **Nome:** Reino Quebrado Online (MMO do universo Kravenox, baseado num livro meu).
- **Gênero:** MMORPG de fantasia sombria, com câmera em terceira pessoa atrás do
  herói. A inspiração de jogabilidade são os MMOs coreanos clássicos (tipo
  Ragnarok: classes, níveis até 300, masmorras, chefes, grupo e PvP).
- **Onde roda:** no navegador, como site (PWA). Jogo principalmente no **iPhone**
  (em pé e deitado) e no **Mac**. Tem que rodar liso num celular médio.
- **Link:** https://the3dig.github.io/kravenox-jogar/mmo/
- **Quem faz:** sou só eu (não sou artista 3D) com ajuda de IAs: o Claude escreve o
  código, o Gemini pinta as imagens (ícones, texturas, pinturas planas) e o TRELLIS
  transforma imagem em modelo 3D (.glb). **Não tenho orçamento:** nada pago, nada
  de assinatura, e não uso pacotes de assets baixados da internet (exceto os
  poucos CC0 listados abaixo, que já estão no jogo).

## 2. A tecnologia

| Item | Como está hoje |
|---|---|
| Motor | **three.js r149** puro (sem Unity/Babylon), um arquivo JS por região/sistema |
| Renderizador | WebGL2, `antialias: true`, `ACESFilmicToneMapping`, exposição 1.0, saída sRGB |
| Resolução | `pixelRatio` até **1,25 no celular** e até 2 no Mac |
| Sombras | `PCFSoftShadowMap` no Mac; `PCFShadowMap` no celular, refeita a cada 2 quadros |
| Névoa | `THREE.Fog` linear (celular: 32 a 125 m; Mac: 38 a 165 m) |
| Pós-efeito | 1 passada própria: tira 20% da saturação, sombras puxadas para o frio, luzes para o quente, um pouco de contraste e **vinheta** forte. Sem bloom, sem SSAO, sem DOF |
| Qualidade | 3 níveis automáticos (0 leve, 1 celular, 2 computador) + "modo leve" manual; um medidor de FPS por lugar |
| Materiais | Quase tudo `MeshLambertMaterial` (alguns `Phong`, `Toon` e `Basic` com brilho próprio). Quase nada de PBR (`MeshStandardMaterial`) |
| Texturas | Fotos de pedra/madeira/chão repetidas (`pedra_templo.jpg`, `pedra.jpg`...), pinturas do Gemini em `.webp`, e muitas texturas desenhadas na hora em `<canvas>` (placas, letreiros, telas) |
| Luz | `HemisphereLight` + luz do sol direcional com sombra, ciclo de dia e noite; nas masmorras, `PointLight` coloridas |
| Vegetação | `InstancedMesh` (centenas de árvores e pedras numa chamada só) |

## 3. De onde vêm os modelos (é uma mistura, e acho que isso aparece)

1. **Feitos em código** (a maior parte): construções, muralhas, portais, NPCs,
   muitos monstros e enfeites montados com caixas, cilindros, esferas e cones do
   three.js, com textura de foto ou cor lisa. Ex.: os portais da Central das
   Masmorras, os pregoeiros de cartola, a cidade de Solmira.
2. **Modelos prontos CC0**, reduzidos: personagens e monstros do **Quaternius** e
   do **Kenney** (aventureiros, slime, abelha, cogumelo, caranguejo, raptor,
   esqueleto, brutamontes) e objetos do **Poly Haven** (troncos, pedras, barris,
   caixotes, lanterna), com texturas de 512 px.
3. **Modelos feitos por IA**: alguns chefes vieram do **Meshy**, cortados em 5
   peças (corpo, braços, pernas) e animados no código só balançando os membros.
   Outros estão vindo do **TRELLIS** (imagem do Gemini → .glb).
4. **Sprites** (desenhos 2D virados para a câmera): alguns monstros antigos ainda
   são desenho de pixel.

**Animação:** os modelos CC0 têm animação própria (andar, atacar, morrer). Os
feitos em código e por IA são animados "na mão" (balanço de braço e perna,
pulinho). Não há sistema de esqueleto próprio.

## 4. Direção de arte combinada (o que eu quero que o jogo pareça)

- Fantasia medieval **sombria mas bonita**: pedra velha cinza-quente, madeira
  escura, vitrais vermelhos/azuis/âmbar, brilhos do "Vazio" em roxo.
- Regra da casa: **pintura do Gemini nunca fica em pé solta no mundo** ("parece
  desenho jogado"). Tudo que fica em pé no mundo é 3D; o Gemini só pinta ícones e
  superfícies planas (vitral, cartaz, estandarte, fundo de barraca).
- Pedra "velha" padrão: blocos com tamanho real, cada bloco num tom, sujeira
  escorrida, base encardida e verde de umidade perto do chão.
- Ícones de interface pintados à mão (moldura dourada, fundo azul-escuro).

## 5. Os lugares do jogo (para você saber o que está vendo)

- **Solmira** (cidade inicial, praça, mercado), campos, deserto (Areias Rubras),
  **Praia de Cômodo**, **Floresta Morta**, **Vale dos Mortos**, **Cidade
  Submersa**, **Margem das Memórias**, **Ruínas de Valdora**.
- **Torre do Cisma**: 90 andares redondos + o topo com o chefe final.
- **O Limiar**: uma ilha flutuante escura (raio 150 m) que é o hub das masmorras,
  com portais grandes de pedra em fileira, cada um com um enfeite 3D em cima.
- **Masmorras**: Catacumbas, Templo do Eco, Cripta das Cartas, Mina da Forja,
  Fendas do Vazio (fim de jogo) e, desde 20/12, as salas de descanso: **Cofre dos
  Blocos** (tudo de blocos de montar, tudo quebra e solta moedas), **Trilha dos
  Ventos** (corrida em 3 pistas) e **Fliperama do Limiar** (salão de parque anos
  90 cheio de máquinas com joguinhos 2D).
- Arenas de PvP (Arena de Solmira, Arena das Facções) e o castelo da guilda.

## 6. Limites que não dá para mudar

- **Celular primeiro.** Um iPhone comum tem que segurar ~30–60 FPS. Já tive que
  baixar resolução, névoa e sombra por causa disso.
- **Tamanho:** o jogo é baixado pelo celular (há um aviso de uso de internet).
  Hoje as imagens somam ~75 MB e os modelos ~9 MB. Arquivo grande pesa.
- **Sem trocar de motor:** continua three.js, no navegador.
- **Sem artista:** toda arte nova tem que sair de código, do Gemini (imagem) ou do
  TRELLIS/Meshy (modelo). Diga o que pedir para essas ferramentas.
- **Sem comprar nem baixar pacotes de assets.**

## 7. O que eu já sei que incomoda (pode concordar ou discordar)

- Mistura de estilos: modelo CC0 "fofinho" ao lado de construção em código e
  chefe de IA realista.
- Os modelos de IA (Meshy/TRELLIS) às vezes ficam feios de perto e a animação por
  peças fica dura.
- Superfícies na mesma altura piscavam no celular (z-fighting); fomos corrigindo
  uma a uma.
- Ícones já ficaram gigantes, cortados ou quebrados várias vezes.
- O Kravenox e o Thornox (os protagonistas do livro) estão "horríveis" e vão ser
  refeitos no TRELLIS.

## 8. O que eu quero de você

Responda nesta ordem, curto e direto:

1. **Nota de 0 a 10** para: coerência visual, iluminação, materiais/texturas,
   personagens e monstros, cenário, interface (HUD e ícones) e desempenho
   aparente no celular. Uma frase de justificativa para cada nota.
2. **As 5 mudanças que mais melhorariam o visual** com menos esforço e sem pesar
   no celular, da mais importante para a menos. Para cada uma: o que fazer, por
   que melhora, e o custo (leve/médio/pesado) em FPS e em MB.
3. **Iluminação e cor:** vale trocar Lambert por `MeshStandardMaterial` com um
   mapa de ambiente? Vale um bloom barato? A vinheta e a dessaturação estão boas?
   Que ajustes de tone mapping, exposição, névoa e cor de céu você faria?
4. **Como unificar o estilo** entre os modelos CC0, os feitos em código e os de
   IA. Escolha uma direção (ex.: estilizado "low-poly pintado", ou outra) e diga
   o que fazer em cada tipo de modelo para chegar lá.
5. **Modelos de IA (TRELLIS/Meshy):** como preparar a imagem no Gemini para sair
   um modelo melhor (pose, fundo, ângulo, estilo), e o que fazer com o .glb antes
   de pôr no jogo (polígonos, tamanho de textura, compressão, pivô).
6. **Prompts prontos para o Gemini**, se você sugerir texturas ou pinturas novas
   (no máximo 3, um por vez, com tamanho e uso).
7. **O que NÃO fazer**: coisas que parecem boa ideia mas vão pesar no celular ou
   piorar o visual.

Se não conseguir abrir o link, avalie pelas fotos anexadas e diga o que mais
precisaria ver.
