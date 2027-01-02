# Trilha sonora do Reino Quebrado Online

## As músicas novas (24/12): uma para cada cidade, uma para cada masmorra e batalhas especiais

Pedido do Rone: "Cada música sua cidade, cada masmorra sua cidade, batalhas especiais novas músicas".
Compostas para o jogo e tocadas por uma orquestra feita no código (`scripts/som/orquestra.py`: arcos, coro, metais,
harpa, alaúde, oud, piano, sinos, tambores...). Nada foi baixado. As partituras estão em `scripts/som/musicas.py`
(cidades), `musicas2.py` e `musicas4.py` (masmorras) e `musicas3.py` (batalhas). Para refazer uma:
`python3 scripts/som/musicas.py c_solmira`. O fio em comum é o **tema dos irmãos** (três notas que sobem juntas e uma
que falta): valsa em Solmira, marcha na Cidadela, canção de ninar no Refúgio e fúria contra o Kravenox.

| Arquivo | Música | Onde toca |
|---|---|---|
| c_solmira.mp4 | Manhã em Solmira | Vila de Solmira |
| c_kharum.mp4 | As Tendas de Kharum | Oásis de Kharum |
| c_cidadela.mp4 | A Marcha da Cidadela | Cidadela do Cisma |
| c_acampamento.mp4 | Os que Ficaram | Acampamento de Valdora |
| c_clareira.mp4 | A Fita na Árvore | Clareira de Lira |
| c_praia.mp4 | Rede na Areia | Praia de Cômodo |
| c_vigilia.mp4 | Enquanto o Sino Tocar | Vigília do Vale |
| c_refugio.mp4 | Canção de Ninar da Lyra | Refúgio Suspenso |
| c_margem.mp4 | O que a Água Guarda | Margem das Memórias |
| m_catacumbas.mp4 | Ossuário | Catacumbas do Ossário |
| m_prisao.mp4 | Entre um Mundo e Outro | A Prisão entre Mundos |
| m_espinhos.mp4 | A Coroa que Fere | A Cidade dos Espinhos |
| m_biblioteca.mp4 | O Último Leitor | A Biblioteca do Fim |
| m_estrada.mp4 | Passos no Céu | A Estrada entre as Estrelas |
| m_semnome.mp4 | Antes da Primeira Palavra | Um Mundo sem Nome |
| m_sinos.mp4 | Os Sete Toques | Campanário do Vazio |
| m_cinzas.mp4 | O que Sobrou da Cidade | Cidade das Cinzas |
| m_trono.mp4 | O Rei que Restou | Trono do Rei do Vazio |
| m_mina.mp4 | Martelo e Pedra | Mina da Forja |
| m_cripta.mp4 | Cartas no Escuro | Cripta das Cartas |
| m_torre.mp4 | Cada Andar, um Juramento | Torre do Cisma |
| m_abismo.mp4 | Queda sem Fundo | Abismo do Cisma |
| m_raiz.mp4 | A Primeira Raiz | Templo da Primeira Raiz |
| m_eco.mp4 | Eco Selado | Templo do Eco Selado |
| b_kravenox.mp4 | Sangue do Meu Sangue | Kravenox, no topo da Torre |
| b_guardioes.mp4 | Juramento de Ferro | Guardiões e cavaleiros |
| b_feras.mp4 | A Terra Treme | Feras gigantes |
| b_sombra.mp4 | Sem Rosto | Sombras e reis do vazio |
| b_alfa.mp4 | A Caçada | MVPs de campo e alfas |
| b_capitulo.mp4 | Página Arrancada | Chefes dos Capítulos |
| b_bandeiras.mp4 | Duas Bandeiras | Guerra e Arena das Facções |
| b_arena.mp4 | Sangue na Areia | Arena de Solmira |
| b_vitoria.mp4 | O Chão se Cala | Vinheta de vitória (toca uma vez) |
## Mais dez (02/01)

`c_n1.mp4` a `c_n10.mp4`, compostas e tocadas do mesmo jeito (`scripts/som/musicas7.py`, que conta a ideia de cada uma). Onde tocam é surpresa.

## As regravadas do Quadros do Cisma (24/12)

As composições do RPG do Kravenox tocadas de novo, com orquestra e mais sombrias, pela sessão do **jogo casual**
(`The3dig/kravenox-jogo-casual`, `godot/ferramentas/musica/`: FluidSynth com o banco MuseScore General, licença MIT).
Trazidas por `scripts/som/trazer_casual.py`.

| Arquivo | Música | Onde toca |
|---|---|---|
| q_alem.mp4 | Além das Areias | Areias Rubras |
| q_origem.mp4 | A Origem | Cratera do Cisma |
| q_floresta.mp4 | Folhas que não Caem | Floresta Morta |
| q_vale.mp4 | O Vale Lembra | Vale dos Mortos |
| q_guerra.mp4 | A Estrada em Chamas | Estrada de Valdora |
| q_valdora.mp4 | Valdora Ainda Queima | Ruínas de Valdora |
| q_entre.mp4 | O Entre | Rio das Memórias |
| q_aster.mp4 | A Canção de Aster | Galerias |
| q_espinhos.mp4 | Três Espinhos, uma Porta | Porta dos Três Espinhos |
| q_reiVazio.mp4 | O que Dorme no Fundo | Ninho do Verme Colossal |

## As trilhas de antes (ficam para a opção "Clássica" do painel de som)

As músicas do jogo são as **trilhas do RPG Kravenox** (`kravenox-jogar/rpg/music`),
do próprio Rone, com os pontos de laço de `index.json` de lá.

| Arquivo | Onde toca |
|---|---|
| title.mp4 | tela inicial |
| vila.mp4 | Vila de Solmira |
| escolha.mp4 | Sítio de Solmira |
| semNome.mp4 | Sua Casa |
| reino.mp4 | Campos Dourados |
| alem.mp4 | Areias Rubras |
| cidade.mp4 | Oásis de Kharum |
| abismo.mp4 | Cratera do Cisma |
| fortaleza.mp4 | Cidadela do Cisma |
| torre_epica.mp4 | Torre do Cisma desde 27/11: épica sombria de `scripts/compor_novas.py` (FluidR3 GM, MIT); o Rone não gostou mais do doom |
| torre_doom.mp4 | a Torre de 16/11 a 27/11: doom gótico (versão B de `scripts/compor_torre2.py`); guardada |
| mina.mp4 | Mina da Forja: canção de trabalho com bigorna (`scripts/compor_novas.py`) |
| cripta.mp4 | Cripta das Cartas: misteriosa, celesta e harpa (`scripts/compor_novas.py`) |
| arena.mp4 | Arena de Solmira: batalha com taikos e metais (`scripts/compor_novas.py`) |
| torre_opera.mp4 | a Torre antes (metal ópera de `scripts/compor_torre.py`); guardada |
| chefe.mp4 | Topo da Torre (Kravenox) |
| guerra.mp4 | Estrada de Valdora |
| valdora.mp4 | Ruínas de Valdora |
| despedida.mp4 | Acampamento de Valdora |
| floresta.mp4 | Floresta Morta |
| aveline.mp4 | Clareira de Lira |
| masmorra.mp4 | Templo da Primeira Raiz |
| mar.mp4 | Praia de Cômodo |
| vale.mp4 | Vale dos Mortos |
| antigo.mp4 | Vigília do Vale |
| ceus.mp4 | Ponte dos Mortos |
| estrelas.mp4 | Refúgio Suspenso |
| submersa.mp4 | Cidade Submersa |
| devorador.mp4 | O Fundo (A Sombra da Fonte) |

Cada lugar tem a sua música (antes vários repetiam a da vila e a do abismo).
`scripts/compor_torre2.py` compõe três versões novas para a Torre (sinfônico, doom e coral), para escolher.

`composicoes-geradas/`: as 5 trilhas orquestrais compostas antes por
`scripts/compor.py` (MuseScore General, MIT). Guardadas, fora de uso.

## Cada lugar com a sua música (27/11, pedido do Rone: "não deixa músicas repetidas")

Antes a Fortaleza, o castelo da guilda e a Cidadela tocavam a mesma; os dois Templos também; e a Cidade Submersa
dividia a sua com o Rio, as Galerias e a Porta. Agora cada um tem uma trilha do RPG Kravenox que ainda não era usada:

| Arquivo | Onde toca |
|---|---|
| batalha.mp4 | Fortaleza das Bandeiras (guerra de guildas) |
| auren.mp4 | Castelo da guilda |
| primeiro.mp4 | Templo da Primeira Raiz |
| silencio.mp4 | Templo do Eco Selado |
| memoria.mp4 | Margem das Memórias |
| entre.mp4 | Rio das Memórias |
| aster.mp4 | Galerias Afogadas |
| espinhos.mp4 | Porta dos Três Espinhos |
