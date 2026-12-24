# Estado do jogo (atualizar ao fim de cada trabalho)

Última atualização: 20/12/2026.

## Versões publicadas

- Tela de entrada: **versão 11/12 · 338**
- `sw.js`: dancarina-v488 · site (`kravenox-jogar/mmo/sw.js`): kravenox-mmo-v478
- Último aviso em `3d/avisos.js`: **n347**

(O `scripts/publicar.sh` sobe tudo isso sozinho; aqui é só para conferir.)

## Feito em 20/12: masmorras de jogo (`3d/jogos.js`)
- 21/12 (reforma visual, crítica do Ludi): fliperama escuro anos 90 (carpete luz negra, neon nas paredes, poeira, gabinetes com lateral recortada, filetes de neon, telas em demonstração, efeito CRT nos jogos); Trilha dos Ventos com nebulosa e cristais; Cofre com plástico brilhante e porta dourada.
- 21/12 (celular fechando): as salas de jogo só entram na cena quando o herói está dentro e devolvem a memória ao sair; a parede do Cofre virou 2 peças instanciadas (eram 13 mil); a cena pula o que está escondido no cálculo de cada quadro; bots escondidos saem da cena e no celular aparecem no máximo 9.
- 22/12 (memória do celular): `photo()` baixa cada textura uma vez e as repetições dividem a imagem (pedra.jpg estava 39 vezes na placa de vídeo, madeira 25); grupo grande escondido há mais de 1 min libera as formas da placa de vídeo.
- 22/12 (revisão de telas): com painel aberto, tutorial e avisos grandes somem da frente; em tela cheia (Ficha, Bestiário) o analógico, AUTO, botões e barra não ficam por cima; nomes dos chefes no MVP não cortam mais. Névoa e cálculo de posição pulam as salas escondidas. `base.js` tenta abrir a página 3 vezes.
- 22/12: cartas com molduras pintadas (Gemini): prata, bronze, ouro, arcana (`arte/ui/carta_*.webp`); o desenho do monstro fica na janela. Próximo: pintar os monstros das cartas.
- 22/12: **Capítulos do Livro** (`3d/capitulos.js`): 5 mapas de caça do Nv 200 ao 300, portal na Central (vaga 100,-40) com a Cronista Ilda. I Prisão entre Mundos (Nv 200), II Cidade dos Espinhos (220), III Biblioteca do Fim (240), IV Estrada entre as Estrelas (260), V Mundo sem Nome (280), do livro II. 34 monstros locais que voltam em 10 s e um chefe por capítulo (volta em 8 min). Vida ≈ 1/3 de um monstro das Fendas. Teste: `scripts/teste/capitulos.js`.
- 24/12 (revitalizar, 7ª parada): **Campos Dourados e as árvores**. `3d/bosque.js` (`Bosque`, antes do game3d): cinco espécies (carvalho, bétula dourada, choupo, salgueiro, pinheiro) com tronco modelado e raminhos pintados em canvas, vento e luz por trás da folha; de longe cada uma vira dois cartões com a própria foto (`foto`); `Bosque.mata(lista)` planta e cuida das cópias em qualquer mapa; também capim alto, flores, junco e nenúfar. `3d/campos.js` (`Campos`): água do rio em shader (correnteza, espuma, céu refletido), margens, ponte de pedra e pontes de madeira, moinho que gira, cercas, fardos, espantalhos. No game3d: três serras azuladas em camadas, céu de dia mais azul, chão verde com manchas douradas. Folha ou galho colado na câmera some em pontinhos (`verHeroi`). `Casas3D.soldaGrupo(G)` junta peças pequenas paradas em blocos (usado no deserto) e o corte por distância é mais forte dentro da névoa.
- 24/12: **as dez evoluções** (pedido do Rone: dez formas até o 300, sempre com missão e mudando o jeito de jogar). `3d/degraus.js` manda em tudo: fase (`Degraus.fase()`), missões com o Vigia Morvan, poderes, painel (Ficha → a forma; ou Vigia Morvan) e o **presente de fundador** (lista `FUNDADORES`, por nome do personagem: o Ludivicki entra direto na evolução do nível dele, com título e aura). `3d/formas.js` é o corpo 3D (Kravenox, Thornox e Lyra prontos; Seraphyne, Erya e Mãe usam o desenho antigo até a escultura chegar do outro Claude em `kravenox-jogar/kit-kravenox/herois/`: rodar `scripts/formas_heroi.py <heroi> <pasta>`, somar em `FORMAS` e `JEITO` (`cai: 'joelhos'` para quem não tomba de costas); a Lyra é uma criança (livro I, cap. 10): vestido longo e nada justo em qualquer traje ou efeito; só pôr o que o Rone aprovou na folha). `3d/formas_cena.js` é a cena. Níveis: 20, 40, 110 (renascer), 110 (4ª classe, agora com missão), 140, 170, 200, 230, 260, 300. Poderes não valem no PvP. Os outros jogadores aparecem por uma folha de fotos do modelo (8 direções). Golpe do último degrau: `soberano_<heroi>` (cena em cenas.js). Nomes das formas dos outros cinco heróis são provisórios até o Rone aprovar.
- 24/12 (revitalizar, 9ª parada): **Praia de Cômodo** refeita (criada para o jogo). `3d/praia_pecas.js` (`Praia3D`: mar com ondas que quebram e lambem a areia, falésia, Pedra Furada, cais, saveiro, barcos, farol, sombreiros, redes, gaivotas, golfinhos) e `3d/praia.js` (o lugar: trilhas, dunas, rampa do cais, dá para molhar os pés). Espécies novas no `bosque.js`: `coqueiro`, `bananeira`, `hibisco`; famílias 9 a 11 do `casas3d.js` são as casas de tábua pintada (`house(..., 'praia0'/'praia1'/'praia2')`). Céu próprio (azul de dia, laranja no pôr do sol) em `game3d.js` (`PRAIA_H_`...). `caminhos praia`: 27 de 27, parado 0s; 46 a 116 desenhos por quadro.
- 24/12: **chefes esculpidos** do outro Claude (`3d/criaturas.js`, `arte/criaturas/`, preparo em `scripts/criaturas.py`): Rei do Vazio, Gigante do Vazio (com o punho que cai do céu no lugar do pisão), Sentinela sem Rosto e Larva-Mãe. Uma peça só, movimento por região na placa de vídeo (função `mexe` de cada um). Prontos para usar depois, já com movimento escrito: `coisa` (A Coisa que Dormia) e `devorador` (O Primeiro Devorador), que ainda não são chefes no MMO. Monstros comuns: esperando a versão leve (~2.500 triângulos) em `kit-kravenox/criaturas/leves/`.
- 24/12: **ícone Evoluções** no menu de cima (ideia do Rone), com a página "Como funciona" (regras e tabela de nível, missão e poder das dez formas). Ícone por herói: `scripts/icone_evolucoes.py`.
- 24/12, **falha encontrada:** desde 18/12 os testes automáticos entravam no servidor DE VERDADE (o endereço local ia codificado e o jogo não reconhecia), criando contas `teste123456` com personagens `Pr123456`. Corrigido em `3d/nuvem.js` (localhost nunca vai para o servidor real, só com `?servidor=real`) e com trava em `scripts/teste/base.js`. As contas antigas ainda existem no servidor, escondidas das listas; apagar só com o OK do Rone.
- 24/12: **banco de jogadores** (o Rone: "a gente tinha que saber que level o jogador está"). No servidor (`servidor/src/index.js`): tabela `jogadores` (uma ficha por personagem, atualizada quando ele salva), `historico` (uma linha por dia jogado) e as rotas `GET /conta/niveis` (pública, 100 maiores níveis), `/conta/jogadores` (só o dono) e `/conta/souodono`. O dono é a conta que tem o personagem de `DONO_PERSONAGEM` no `wrangler.toml` (Lady Ingrid). No jogo: `3d/niveis.js`, abre por Recordes. Os botões só aparecem se o servidor novo estiver no ar.
- 24/12 (prints do Rone): **cartão-postal de cada cidade** ao entrar nela e no Guia de Viagem (`arte/ui/selo_<zona>.webp`, foto do lugar de verdade; refazer com `scripts/selos_cidades.js` quando a cidade mudar; frase em `ARTE_CIDADE`). **Passos** sem nota e bem mais baixos (era o "ploc ploc": `scripts/som/banco.py`, passos). A barraca de pães do TRELLIS (textura quase preta) deu lugar à padaria do ateliê.
- **Cidade que ainda falta na revitalização:** Solmira por fora (castelo, catedral, muralha).
- 24/12: **Catacumbas do Ossário refeitas por inteiro** (pedido do Rone; criadas para o jogo, não estão no livro). Nada mais é desenho em parede: cada pedra, osso e estátua é forma 3D, e a jogabilidade é a mesma.
  - **Entrada a nado** (`3d/cata_poco.js`, `Cata3D.poco`): o Poço do Ossário, ao norte da ilha do Limiar. A escada entra na água, quebra, e o resto são 42 m nadando para baixo, passando pelo buraco de dois pisos desabados até o portão afundado; sai na piscina do 1º andar. Colunas de bolhas enchem o fôlego, uma fila de almas mostra o caminho. Falar com o Guardião do Limiar ("Me leve até o fundo") ou tocar em "Descer sozinho" faz o AUTO nadar tudo (uns 25 s).
  - **Nado** (`3d/nado.js`): serve para qualquer água funda (`Nado.aguas.push({...})`, ver o topo do arquivo). Botão grande ou Shift mergulha, pulo ou Espaço sobe; fôlego em bolhas; acabou o ar, acorda na margem. Som abafado (`Som.abafa`) e vista ondulando (`POST.onda`).
  - **Andares**: 9 x 9 trechos de 28 m (eram 11 x 11 de 16): corredor de 23 m (era 13) e retas de até 252 m. `cata_pecas.js` (fábrica de pedra, luz das tochas ASSADA na malha, chão molhado que reflete), `cata_formas.js` (formas), `cata_celas.js` (`planta` decide tudo com sorteio de semente fixa; `cela` levanta um trecho aos poucos; `NICHO` = miolo de cada parede; `GOSTO` = o que cada tema usa), `cata_andar.js` (só levanta e só desenha o que se enxerga; fogo e água num desenho só). Média de 20 desenhos e 115 mil triângulos por quadro.
  - As escadas se sobem e descem de verdade (`ANDARES[k].ext`); a descida tem uma grade que só abre quando o Guardião cai.
  - Teste: `SO=catacumbas node scripts/teste/caminhos.js masmorras`; para comparar com um arquivo antigo, `TROCA="catacumbas.js=/caminho"` (base.js).
- 24/12 (revitalizar, 8ª parada): **Floresta Morta e Clareira de Lira** (livro I, cap. 4). `3d/floresta_morta.js` (`FlorMorta`: raízes-costela, árvore tombada, marcos com os dois espinhos, cogumelos, cristais fumê, folhas mortas) e a espécie `colossal` do `bosque.js` (árvores enormes sem folha, galharia pintada). Chão de cinza, névoa parada e serras da `Neblina`. A Clareira tem mudas vivas, flores e a árvore de Lira com a fita vermelha no vento. Dentro de `floresta.js`, durante a montagem, usar `ocupado()` e não `blocked()` (a `const Floresta` ainda não existe e o jogo não abre).
- 24/12: **primeiras coisas do jogo casual aqui**: 10 músicas regravadas com orquestra nos mapas de caça (`scripts/som/trazer_casual.py` → `musica/q_*.mp4`) e 12 retratos de carta com as esculturas e os fundos pintados de lá (`scripts/retratos_casual.py` → `3d/arte/cartas/*_esc.webp`, ligados em `RETRATO_ARQ`). Os fundos `godot/assets/fundos/mundo-NN.jpg` também servem para telas de masmorra e Capítulos (biblioteca, escadaria nas estrelas, campanário). O laço das músicas agora é trocado no relógio do áudio. Ainda com trilha antiga: Campos, Sítio, Casa, Ponte dos Mortos, Cidade Submersa, O Fundo, castelo da guilda e a tela de entrada.
- **Do jogo casual (Quadros do Cisma)**: o Rone pediu "tenta aproveitar coisas dele também pq tá divino". Repositório `The3dig/kravenox-jogo-casual` (público, **só leitura**), ramo `claude/new-session-7fm2ni`. Trazer: músicas regravadas (`site-musicas/`), retratos esculpidos (`godot/assets/arte/`), formas do Kravenox com asas (o outro Claude vai salvar em `kravenox-jogar/kit-kravenox/evolucoes/`), esculturas 3D (`godot/ferramentas/esculpir/`) e skins (`pintar_skins.py`).
- 24/12 (revitalizar, 6ª parada): **a região do Cisma**, em cima do desenho do Rone (`kravenox/arte/conceitos/cratera-do-cisma.jpg`). `3d/cisma_pecas.js` (`Cisma3D`: vem ANTES do game3d; as contas do chão da cratera e da fenda, rachaduras e formas) e `3d/cisma.js` (`Cisma`: lugar, colisão, luz, cristais que flutuam, raio). A **Cratera** é uma rampa em espiral de verdade até o olho (a boca do Abismo); a **Cidadela** ganhou a fenda acesa com três travessias, ponte, portão, muralha, praça calçada, o monumento dos dois irmãos e a serra de agulhas. O chão do Cisma é desenhado no próprio material do terreno (`buildTerrain`, só para `z > -300`). Peças paradas são soldadas por bloco (`constroi`), a Torre por fora virou uma malha por material e as bandeirinhas das cidades viraram cópias: de 380 para 241 desenhos no portão. O AUTO contorna portais e bocas (`Caminho.evita`).
- **Pedidos do Rone (24/12) para depois:** (1) **Catacumbas** refeitas: entrada sem desenho, tem que mergulhar e nadar para baixo (não basta pisar na água rasa), tudo 3D e sombrio, corredores bem mais largos e compridos, mesma jogabilidade; (2) por último, o **Limiar**: bonecos da entrada, portais, placas e arenas.
- 24/12 (o Rone: "cada música sua cidade, cada masmorra a sua, batalhas especiais novas músicas"): **33 músicas novas**, compostas e tocadas no código, sem baixar nada. `scripts/som/orquestra.py` são os instrumentos, a sala e a mixagem automática por grupos; as partituras são `musicas.py` (cidades, `c_`), `musicas2.py` e `musicas4.py` (masmorras, `m_`) e `musicas3.py` (batalhas, `b_`). `python3 scripts/som/musicas.py [nome]` grava em `musica/` e atualiza `3d/som/musicas.js` (pontos do laço e título); `confere nome` acha nota que briga com o acorde; `raiox nome` mostra o volume de cada instrumento por trecho. No jogo: `3d/musica.js` escolhe o tema do chefe (tabela `TEMA`), `Audio8.batalha(nome)` entra por cima, `b_vitoria` toca quando ele cai e a do lugar volta de onde parou. O laço agora é sem emenda (dois tocadores se alinham e se trocam). No painel de som dá para voltar para a trilha **Clássica** (tabela `ANTES`). Os mapas de caça continuam com as trilhas antigas: refazer se o Rone gostar das novas.
- 24/12 (o Rone: "melhora toda a produção sonora do jogo"): **som novo**. Efeitos esculpidos em `scripts/som/estudio.py` (ferramentas) e `scripts/som/banco.py` (118 sons, 341 variações; `python3 scripts/som/banco.py` gera `3d/som/banco.bin` e `banco.js`; `banco.py ver foto.png nomes...` desenha os espectrogramas). No jogo, `3d/som.js`: `Som.toca(nome, {x, z, vol, tom, atraso})`, lado e distância, eco por lugar, som automático para cada peça de luz das habilidades (`Golpes.luz`), voz por família de bicho, golpe pelo material, passos por chão, ambiente por zona (tabela `L`) e painel de volumes no botão 🎵. `Audio8.sfx('nome antigo')` continua valendo (tabela `VELHOS`). Para medir: gravar a saída com MediaRecorder e passar no ffmpeg (loudnorm).
- 24/12 (revitalizar, 4ª parada; o Rone: "não vai ficar essas árvores feias aí não, né"): **Valdora** refeita pelo livro I, caps. 14 a 17 (`3d/valdora_cinzas.js` tem as peças, `3d/valdora.js` o lugar, `3d/neblina.js` névoa, fumaça e serra para qualquer mapa): chão de cinza, casas queimadas por dentro, carroças, mortos cobertos, raízes em brasa, árvores retorcidas com copa de raminhos pintados no código (`copa`), muralha, portão arrombado, torre central com o círculo dividido em três, estátua do pai, cerco dos Sentinelas, colunas de fumaça, o Gigante do Vazio andando atrás da serra e o olho dourado que se abre no céu.
- 24/12 (o Rone: "os players andam no automático e tem o modo offline, os mapas têm que acertar esses caminhos"): **caminho novo do AUTO** (`3d/caminho.js`): grade de 1 m do mapa inteiro e A* de ponta a ponta (antes era um pedaço de 45 m em linha reta: na Cidade Submersa 10 de 29 trajetos travavam). A caça automática escolhe o bicho mais perto ANDANDO. Teste permanente `scripts/teste/caminhos.js` (todos os mapas, masmorras e a viagem Solmira ↔ Porta dos Três Espinhos): rodar sempre que mexer em mapa.
- 24/12 (revitalizar, 3ª parada): **Rio das Memórias** refeito pelo livro I, cap. 11 (`3d/rio_memorias.js` tem as peças, `3d/memorias.js` o lugar): água com luzes em profundidade e as pinturas do próprio jogo ondulando embaixo (rostos no norte, batalhas no sul, cidades nas galerias), cabeças colossais chorando, navio e espada das batalhas, arcadas afogadas, potes de memória da Ondina, caverna com pirilampos e cachoeiras, e a Porta dos Três Espinhos com a árvore de olhos.
- 24/12 (revitalizar, 2ª parada): **Cidade Submersa** refeita pelo livro I, caps. 9 e 10 (`3d/cidade_submersa.js` tem as peças, `3d/cidade.js` o lugar): ilhas com calçamento, porões acesos, rocha e raízes; torres góticas (uma com o alto solto no ar), ruínas, fonte das três crianças com a água parada, árvore de cristal no Jardim, raízes gigantes em O Fundo, pontes com o meio solto, caminho invisível em runas, redemoinho lá embaixo, o resto da cidade boiando ao longe e a sombra gigantesca que passa e volta mais perto.
- 23/12 (revitalizar o jogo todo, 1ª parada): **Vale dos Mortos e Ponte dos Mortos** refeitos pelo livro I, cap. 8 (`3d/vale_mortos.js` tem as peças, `3d/vale.js` o lugar): cicatriz do Cisma no céu (no shader do céu, `cisma`; aparece também na Floresta), serra com os sete sinos (seis tocam, o do norte está mudo), milhares de túmulos feitos do próprio terreno (juntos por quadra), coisas dos mortos em cima, névoa em lençóis, mãos que saem da terra e apontam o norte (todas saltam quando você usa habilidade), vultos, a ponte como espinha de um bicho colossal com o crânio de portão, sombras no abismo, Vigília com paliçada, campanário e a carroça da coveira. Som novo `sino` em `js/audio.js`.
- 23/12 (o Rone: "perto do Cavaleiro Branco tem um túnel e uns personagens, tudo mal feito"): **Templo da Primeira Raiz** refeito pelo livro I, cap. 5 (`3d/templo_raiz.js`): parede com os dois espinhos e a inscrição, túnel de raízes petrificadas com cristais, sacerdotes, guerreiros, crianças e reis presos nas paredes, sala com chão em espiral de luz e sombra e a **estátua dos irmãos** (função `irmao`: serve de base para um Kravenox/Thornox 3D). Pilares da Ordem e menires da Clareira novos; Memória Aprisionada em cristal cor de mel. O terreno tem um buraco ali e a câmera não atravessa a parede.
- 23/12 (o Rone: "deserto que não parece deserto"): **Areias Rubras refeitas** (`3d/deserto.js`).
  - No game3d.js: `duna()` (altura), areia vermelha com marolas no shader do terreno, trilha, praça de arenito em Kharum, céu e serra quentes, mata rareando até a areia.
  - Peças (`PECA`): arco de pedra na entrada, mesetas em camadas (`camada`), cactos, ossada gigante, camelos, caravana, colunas, colosso sem rosto, obeliscos com runas. Colisão ao abrir; formas 3D só quando chega perto. Vivo: areia soprada, bolas de mato, urubus, redemoinhos.
- 23/12 (o Rone: "arrumar essas barraquinhas de Solmira, principalmente o ferreiro"): **Ferraria do Doran** e **lojas com construção própria**.
  - `3d/ferraria.js`: a oficina (peça `ferraria` do casas3d.js), o Doran 3D com ossos e rotina (martela, aquece puxando o fole, tempera, confere, enxuga a testa; para e olha para quem chega) e o **refino filmado** (forja.js chama `refina`/`revela`; o desenho antigo só vale longe da oficina). O NPC fica em VIL.x-15.08, VIL.z-11.75.
  - `LOJA` em casas3d.js: padaria, livraria, peixaria, floricultura, alfaiate, quitanda, pavilhão das poções e carroção de tecidos. Loja nova: `LOJA.nome = (o, rd) => {...}` e `Casas3D.loja('nome')`. As barracas de rua ganharam vendedor (`BANCAS`, `FEIRANTE` em solmira.js).
- 23/12 (o Rone: "arruma o efeito visual das skills, são todas iguais e feias"): **120 habilidades, cada uma com a sua cena**.
  - `3d/golpes.js`: as peças (22 desenhos feitos no shader: garra, corte, raio, coluna, onda, círculo, cometa, buraco negro, corrente, fogo, sol, portal, espelho, porta, fenda, símbolo, domo, fitas, espada, asas, gaiola, mandíbula) e os brotos 3D (espinho, cristal, pedra). Tudo reaproveitado de uma lista, dois programas de vídeo, montados em `aquece()`.
  - `3d/cenas.js`: a montagem, por herói (`HEROI_CENA.kravenox.espinhos = c => {...}`). Habilidade nova: criar a cena ali com o mesmo `id`. Quem não tem cena cai no desenho antigo do `efeitos.js`.
  - Símbolos do livro: os **dois espinhos entrelaçados** dos irmãos (Modo Fúria, Despertar, Bênção do Guardião) e a **Quinta Marca** com cinco espinhos (desenho criado para o jogo).
  - Teste: `node scripts/teste/habilidades.js [herói ...]` usa todas num alvo e confere dano, bênção e cura.
- 23/12: **Primeiro Silêncio** refeito no ateliê olhando a arte dele (`vivo('silencio')` em chefes3d.js + contorno em kravenox.js); os golpes dele são verde-água.
- 23/12 (memória no iPhone): texturas de 141 para 91 MB no celular: objetos escaneados sem relevo e brilho (`leve` em props.js), placas da Central menores; no celular aparecem até 6 bots (4 no modo leve) e cada jogador real por perto tira um. A marca "!" e o ícone do NPC somem quando estão colados na câmera (`somePerto`).
- 23/12: **abertura** do jogo gira em volta da praça de Solmira (antes sobrevoava o campo), com frase e botão legíveis; **noite** com luar no mapa do Reino e janelas em âmbar; morador cumprimenta conforme a hora ("Boa noite!").
- 23/12 (madrugada, por conta, "pode fazer tudo e melhorar tudo"):
  - **Outras cidades**: Kharum com casas de adobe (cúpula azulejada, torre de vento, varanda) e palmeiras novas; Cidadela do Cisma com casas escuras (famílias 6 a 8); Praia com poço e bancas; acampamentos (Valdora, Vigília, Margem) com tendas de lona e fogueira.
  - **Castelo da guilda** por dentro: piso xadrez, colunas, trono, vitrais, mesa redonda, banquete, lareira, biblioteca cheia, arsenal. Tapeçarias e um estandarte estavam pendurados dentro das portas: foram para a parede do fundo.
  - **Brasões de guilda** desenhados (`3d/brasoes.js`, 16 escudos) no lugar dos emojis; o servidor continua guardando o emoji. Abas da guilda com ícones pintados.
  - **O herói não some mais atrás de nada**: folhagem, trigo, casa, muro e móvel se desmancham num círculo em volta dele (`verPorTras` no game3d; `verHeroi`, `HEROI`, `CIMA` e `LITC` no pintura3d). O chão não entra.
  - **Peso**: pedra, capim, trigo, flor e árvore só dentro da névoa (`CORTA`/`cortaLonge`; antes o mapa inteiro ia para a tela); casas e barracas são feitas só quando você chega perto (`Casas3D.tick`, parâmetro `lim`): 88 de 150 formas saíram da abertura. Kharum 324 → 247 mil triângulos, Cidadela 297 → 211 mil.
- 23/12 (o Rone: "não esquece da casa ali em Solmira"): **Solmira e a casa do Sítio refeitas no ateliê**.
  - `3d/casas3d.js`: casas de vila (6 famílias, `house()` do game3d chama `Casas3D.vila`), barracas com a mercadoria de cada tipo, lojinhas com placa de madeira, muralha, torres, portões, torre do sino, forja do Doran, quadro de caça, canteiros e bancos. Cada peça é um desenho por quadro e as iguais dividem a forma (`Casas3D.peca('nome', o => ...)`).
  - `3d/moveis3d.js`: a sala, os 8 cômodos (piso, lambri, vigas, janelas com cortina) e os 48 móveis. `casa.js` e `comodos.js` ficaram só com lugar, colisão e o que se mexe. Os cômodos agora são montados só quando você entra.
  - Móveis agora têm colisão (`COLIDE` em comodos.js). Estavam fora do lugar e foram arrumados: Galeria de Retratos (flutuava no meio do salão), Mapa do Céu e Tear (tapavam a porta de volta), Espadas, Estandartes, Prateleira e Forno de Vidro.
  - Texturas de construção feitas no próprio shader (`TX`: reboco, tábua, telha, bloco, vitral que acende à noite), sem imagem.
- 23/12: **detalhe por distância** (`Pintura3D.detalhe`, chamado no `nevoaCull`): de longe, monstro, casa e móvel usam menos faces (campo: de 804 para 518 mil triângulos). Enfeite além da névoa não é mais desenhado (era 190 m fixo).
- 23/12: consertos: **câmera fugindo do herói** em quadro muito lento (o tempo ficava negativo no `loop`); duas funções `pontoLivre` com o mesmo nome (sair da Arena, das Minas ou do Templo podia dar erro); quem passa colado na câmera some em vez de tapar a tela; móvel comprado em cima de você não prende mais.
- 22 e 23/12 (o Rone: as pinturas "não é isso que encontramos no jogo"; "pode fazer tudo por conta"): **todos os monstros refeitos**.
  - `3d/pintura3d.js` é o ateliê: um material só para todos (cor por vértice em 8 bits, textura de detalhe feita no código, brilho de metal, contorno de luz), sombra nas dobras calculada aos poucos, formas (tubo que afina, rocha, placa, pano) e boneco com ossos (um desenho por monstro).
  - `modelos3d.js` (cavaleiros, caranguejos, larvas e cobras de pele contínua), `monstros3d.js` (raízes, fantasmas, esqueletos, bichos do mar...) e `chefes3d.js` (golem, rei de gelo, Sombra da Fonte, Seis Asas, Escriba, estátua, Verme, Fendas e Capítulos). Modelo novo: `Modelos3D.registra('tipo', {...})`.
  - Um tipo pesa 100 a 600 KB na placa de vídeo e é dividido por todos os bichos iguais.
- 22/12: **retrato em todas as cartas** (`arte/cartas/`, 95): 7 do Gemini e 88 pintados em cima do modelo do jogo (`scripts/retratos/`). Carta grande com moldura na mochila; Bestiário mostra a pintura ao lado do bicho; painel de MVP usa os retratos.
- 22/12: **luzes fixas** (`LUZES`, `LuzP`, `LuzC` em game3d.js): sempre o mesmo número de luzes de verdade, que vão para as lâmpadas mais perto. Antes cada mapa ligava as suas e o aparelho refazia todos os materiais (programas: ~297 → ~155 no mesmo passeio). Lâmpada nova no mapa: `new LuzP(cor, força, alcance, queda)`; nunca `new THREE.PointLight`.
- 22/12: carregamento: objetos 3D baixam juntos, a abertura quase não desenha enquanto carrega e o shader não é mais conferido um a um.
- 22/12: **Capítulos**: cenário refeito (`capitulos_cena.js`), monstros com modelo próprio, 25 cartas novas, entram no Bestiário e no Livro das Regiões; o chefe do III virou o Escriba de Tinta (no livro, o Bibliotecário ajuda os irmãos). Conferido: renascem em 10 s, chefe em 8 min, AUTO, morte, memória estável em 476 abates.
- 22/12: consertos achados no caminho: código engolido por comentário `//` no meio da linha (prêmio do Verme em coroas e essências, portal de saída do castelo, quem morria no Duelo voltava sempre para o castelo, limite do zoom); tela rosa ao entrar no Fliperama (a câmera olhava através do arco); zoom com dois dedos no celular; item esquecido longe some em 5 min; "Carta da Guardião" → "Carta do Guardião".
- 22/12: viagem rápida com **brasão de cada cidade** desenhado no jogo (escudo, cor e símbolo) e o nome em destaque. Folha pintada pedida ao Gemini (`PEDIDOS_GEMINI.md`); quando chegar, os arquivos vão em `arte/cidades/<id>.webp` e entram em `BRASAO_PINT` (quests.js).
- 22/12: sombra no celular refeita a cada 3 quadros (era 2) e só o que está a até 42 m projeta sombra (média de desenhos por quadro de ~460 para ~350).

Salas de descanso, para quem quer uma pausa e brincar de outra coisa: entrada livre,
todos os níveis, sem servidor. Portais na fileira de fora da Central (x = ±100).
- **Cofre dos Blocos** (-100, 34): tudo é de blocos; bichos E cenário quebram e soltam
  moedas; completo só com TODAS (1325). Objeto que quebra = monstro com `d.objeto`.
- **Trilha dos Ventos** (100, 34): corrida em 3 pistas (setas/deslizar, pulo).
- **Fliperama do Limiar** (-100, -40): salão de parque dos anos 90 com 21 máquinas e
  3 jogos de tela (Selva dos Cipós, Invasores do Vazio, Tijolada) + prêmio surpresa.
- Prêmio cheio 5 vezes por dia em cada um (`PREMIOS_DIA`); depois, 1/4.
- Ganchos novos no `game3d.js`: `MOBDEF[t].modelo`, `d.objeto`, `m.aoMorrer`.
- Teste: `node scripts/teste/jogos.js` (`TELAS=1` fotografa os jogos de tela).
- 20/12 (2ª): teto de blocos no Cofre, piso inteiro no Fliperama, cipó da Selva solta
  certo, músicas e efeitos de máquina antiga (`Chip` em jogos.js; desliga a música
  normal nas salas e religa ao sair).
- 20/12 (3ª): teto do Cofre bem mais alto (14 m); Fliperama com 10 jogos (Selva,
  Invasores, Tijolada, Castelo das Chaves, Mineiro Voador, Estrada sem Fim, Iglu do
  Norte, Pinball do Limiar, Cobrinha, Sapo Saltador) em 20 máquinas + a Máquina
  Surpresa dourada, que sorteia. Pinball tem mesa própria.
- Ideias pendentes: placar entre jogadores, mais jogos de tela.

## Feito em outras conversas (até 11/12), juntado aqui em 18/12

- **Fendas do Vazio**: 3 masmorras novas no Limiar (`3d/fendas.js`).
- **Nível máximo 300**; XP das Fendas pelo nível de quem joga.
- **Bots** no grupo e no PvP.
- AUTO: botão "Atacar chefes" e chefes do mundo na lista.
- Catacumbas: escada para baixo mais fácil de achar; Conjunto Sepulcral do Rei
  (7 peças, Nv 125).

Atenção: mais de uma conversa mexe no mesmo ramo. Antes de começar, fazer
`git fetch` e juntar (`git merge`), e conferir aqui o que mudou.

## Feito recentemente (07 a 10/12)

- Torre do Cisma com 90 andares + topo; o chefe do topo agora é o **Primeiro
  Silêncio** (id interno continua `kravenox`). Curva lisa de vida, ataque e XP
  do 31º ao 90º (`curva()` em `tower.js`). Falas, missões e desafios falam
  dos 90 andares; desafios "topo da Torre" pedem o andar 90.
- Facções: Arena das Facções no Limiar (ponte, portão aberto no muro de fora,
  corredor), bônus de +10% XP e drop para o lado vencedor.
- Central das Masmorras no Limiar com portais (Mina da Forja incluída); portal
  amarelo antigo de volta à cidade removido (volta pelo botão Sair).
- Arena de Solmira (PvP) refeita, com estandartes pintados do Gemini.
- Presença do mês: tela nova com ícones pintados e festas da semana.
- Bicho voltando para casa não fica mais preso no vaivém; o AUTO larga bicho
  que desvia ou que passa 8 s sem perder vida.

## Pendente

- **Kravenox e Thornox em 3D**: o Rone vai gerar no Gemini e passar no TRELLIS.
  O prompt do Kravenox já foi dado; falta mandar o do Thornox (mesmo corpo,
  versão azul de luz: rosto claro, olhos pretos, sorriso aberto, espinhos azuis
  arredondados; ficha em `kravenox/universo/personagens/thornox.md`).
- **Primeiro Silêncio em 3D**: imagem em `3d/arte/para3d/silencio_corpo.jpg`,
  esperando o `.glb` do TRELLIS. Hoje usa `silencioModel` em `kravenox.js`.
- **Revisão de ícones no jogo todo**, tela por tela, com foto (o Rone pediu
  várias vezes). Começar pelas telas que abrem sozinhas ao entrar.
- Ícone de **jarro** para a Feira dos Jarros (hoje usa o alambique): próxima
  folha do Gemini.
- **Lote 3** (antigo): fumaça, pedras do Vale, porta da biblioteca, cartas de
  anel, tela por tamanho, painel MVP, res, magias com nome.
- O motivo de o bicho ainda ficar "Desviou" às vezes não foi achado; o AUTO só
  aprendeu a largar. Se o Rone reclamar de novo, investigar com vídeo.
