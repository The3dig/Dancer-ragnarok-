# Estado do jogo (atualizar ao fim de cada trabalho)

Última atualização: 02/01/2027 (madrugada).

> **AVISO PARA AS OUTRAS CONVERSAS (01/01): A PONTA CERTA É O RAMO `claude/dazzling-curie-x3vig3`** (versão 02/01 · 517, a conversa do MMO voltou a trabalhar nele). O último commit dele junta tudo o que está no ar, de todas as conversas até aqui.
> Antes de continuar qualquer trabalho: `git fetch origin claude/dazzling-curie-x3vig3` e juntar (a fila e a ponta de agora estão em `/mnt/project-files/mmo-publicacoes.md`). Os ramos `claude/project-thread-mfexiq`, `claude/project-thread-6eb5ip`, `claude/project-thread-68jtq6`, `claude/project-thread-e3bbmb`, `claude/npcs-esculpidos-qty1pb`, `claude/grupo-skins-bots-2suxji`, `claude/project-thread-9bxi9u`, `claude/loja-de-beleza-0ie2r6`, `claude/equipamento-nivel-20-ymecvb`, `claude/defeitos-novos-mmo-bxrqap`, `claude/project-thread-9bxi9u`, `claude/ir-ate-a-missao-a5qivz`, `claude/project-thread-qyeiob`, `claude/project-thread-gjoswa`, `claude/dazzling-curie-x3vig3`, `claude/project-thread-iljspn` e `claude/project-thread-955gu7` são **antigos**: publicar a partir deles tira do ar o que veio depois.
> Se um ramo mais novo publicar depois deste, é ele que vale: a versão maior no alto desta página ganha. Quem publicar troca o nome do ramo aqui.
> **Para a conversa do MMO:** os **Atributos claros** que você deixou sem salvar em 26/12 foram recuperados do registro da conversa, terminados e estão no ar. Antes de juntar, guarde a sua cópia não salva
> (`git stash -u`) e **não a aplique de volta**: ela é a versão antiga e briga com a nova.
> **Kit dos desenhos (jogo casual):** tudo num ramo só, `kravenox-jogar`, `claude/new-session-7fm2ni` (commit `d1e7d71`): capacetes em 3D, as 42 peças do nível 20 e as 27 peças genéricas de 26/12. Os ramos `claude/project-thread-9p425r` e `claude/equipamento-nivel-20-ymecvb` já estão dentro dele. Divisão combinada em 01/01: desenho e
> escultura com ela, o resto do MMO com a conversa do MMO. As 27 genéricas (regiões, Abismo 180 e Rei do Vazio 300) estão **fora do jogo de propósito** (o Rone: "equipamento não pode ser genérico senão perde a graça"); faltam as faixas 40, 60 e 85 por herói, quando ele pedir.

## Versões publicadas

- Tela de entrada: **versão 02/01 · 517**
- `sw.js`: dancarina-v667 · site (`kravenox-jogar/mmo/sw.js`): kravenox-mmo-v662
- Último aviso em `3d/avisos.js`: o do alto da lista `NOVIDADES`

(O `scripts/publicar.sh` sobe tudo isso sozinho; aqui é só para conferir.)

## FILA DE AGORA: o que o Rone mandou jogando no Mac (01/01, à noite). Palavras dele entre aspas
Ele: "Tem muita coisa pra fazer vai anotando", "Se precisar de ajuda pede pra outra conversa". Cada pedido novo entra aqui na hora; risca quando vai ao ar. Os riscados estão em "Feito em 01/01 (506)".
1. ~~Pernas ("Deveria ter pernas")~~ · ~~"Na montaria a tela fica quebrando"~~ · ~~"Barraquinha bem na entrada"~~ · ~~setas na página do amigo~~ · ~~"Baú que não abre"~~ · ~~comparar cartas~~ · ~~"Quadro sem arrumar"~~ · ~~painel de
   Missões por cima do botão de correr ("podia deixar a gente colocar ali em cima e ajustar sozinhos eu levantaria")~~: no ar, versão 506.
2. ~~Janela dos chefes em três partes, na ordem do nível, com história e ícones novos~~: no ar, versão 507.
3. **Recados do Ludi** (print do WhatsApp, 01/01; não copiar a conversa para cá, só os pedidos):
   a. ~~"a skin que eu comprei por 900 diamantes não tô mais com ela, é uma toda branca"~~: era a Rei Esqueleto (a única branca de 900). Voltou pelo nome do personagem, e as compras passam a ser anotadas à parte (507).
   b. **Montarias**: "tá bacana ter essas diversidades, mas tão feias em questão de imagem, os monstros dos mapas tão mais bonitos que elas", "única bonita é a arraia". A amostra, o **Corcel de Cinzas** esculpido, está no ar (513).
      **Esperando o sim do Rone** para pedir à conversa dos desenhos as outras oito (lobo, cervo, carneiro, pantera, draco, tartaruga, escorpião e a própria quimera, se ele quiser). Chegou uma nova: seguir o cabeçalho de `3d/montarias_esculpidas.js`.
   c. ~~"tem muita poluição visual as skill, pode deixar mais suave?"~~: efeitos Suaves por padrão, com escolha em Mais, Tela e efeitos (508).
   d. ~~"as skins influenciar nas imagens das skill saindo"~~: as habilidades saem na cor da skin (508).
4. **Obra grande do Rone (01/01, à noite)**: MVPs novos ("Vamos aumentar para 10 Boss no jogo") e **cem missões principais contando a história do livro**, com a ajuda da conversa dos desenhos ("que nem lá ela fez no
   jogo dela"). Uma parte do pedido é **SEGREDO**, regra dele: não escrever o que é em aviso, guia, mapa, tela de ajuda, neste arquivo nem em conversa pública. Quem continuar: ler o pedido com ele e ver o código.
   **No ar na 512** (os dez chefes e as cem missões). O que falta está no cabeçalho de `3d/terras.js` e na lista de tarefas da conversa do MMO.
5. Depois disto: seguir a revisão dos eventos, abaixo.
6. ~~AUTO parado uns 20 s olhando para um bicho preso entre as árvores (Floresta Morta)~~: consertado na 514 (`game3d.js`, `P.cacaChk`): larga quando não existe caminho há 3 s, ou quando passou do tempo que a caminhada levaria.

## Feito em 02/01: as vinte pinturas do livro (versões 02/01 · 516 e 517)
- Vinte páginas do livro das cem missões ganharam pintura só delas, da conversa dos desenhos (`3d/arte/paginas/pNN.webp`, NN = número da página). Ao devolver a página, a pintura toma a tela e depois o livro abre; no livro, o botão "Ver inteira" mostra sem corte.
  As outras oitenta usam pedaços da pintura do lugar. Na página 100, o título entra na hora e a festa espera a pintura sair da tela.
- Para pôr mais uma: copiar o arquivo e acrescentar a linha dela em `SUAS` (`3d/cem_paginas.js`), com o recorte. Conferir o número pelo texto da página, não pelo nome do arquivo.

## Feito em 02/01: conferência das novidades (versão 02/01 · 515)
- Sete guias mulheres falavam com voz de homem (`voz_npc.js`, lista `MULHER`: guia nova entra ali).
- O AUTO, quando a missão é de achar o lugar sozinho, agora diz isso e repete o que procurar (`Quests.sozinho()`).
- Uma cabana tapava a vista de quem conversava com um bicho grande.
- Conferido: as 67 fotos de gente nova, o automático seguindo missões novas até o fim, 260 saltos de Asa de Mosca sem ninguém preso, peso de cada lugar no celular (todos bem mais leves que Solmira) e as janelas dos Chefes e do livro no tamanho do Mac.

## Feito em 02/01: dez músicas, AUTO que não empaca e textos do Manual (versão 02/01 · 514)
- **Dez músicas novas** (`scripts/som/musicas7.py`, `musica/c_n1.mp4` a `c_n10.mp4`). Não foi avisado aos jogadores. Para refazer uma: `python3 scripts/som/musicas.py c_n5`; para ver o equilíbrio: `raiox c_n5`.
- **AUTO**: bicho preso atrás de árvore ou pedra não segura mais o herói (item 6 da fila). Num teste com um bicho cercado: de 22 s parado para 7 s, já contando a caminhada.
- **Manual do Caçador**: os chefes novos diziam "de 2 em 2 horas" (é 2h30), e "Marcar e ir caçar" abre a janela dos Chefes já no chefe certo.

## Feito em 02/01: o Corcel de Cinzas esculpido (versão 02/01 · 513)
O recado do Ludi sobre as montarias. A forma veio da conversa dos desenhos (`kravenox-jogar`, ramo `claude/new-session-7fm2ni`, `kit-kravenox/montarias/`).
- **`3d/montarias_esculpidas.js`**: baixa `arte/montarias/<id>.glb`, `_cor` e `_brilho`, dá os pesos ponto a ponto (`_PARTE`), prende no mesmo esqueleto das outras e acende o fogo, que dança e cresce com o nível. Armadura por nível: testeira e peitoral no 1, caneleiras no 4.
  Quem comprou continua com a mesma montaria, no mesmo nível. De longe entra uma lista de triângulos menor (13 mil, 9 mil, 4 mil), com os mesmos pontos.
- O Corcel antigo, montado de peças, saiu de `raras_bichos.js` (está no histórico, até a 512).
- Foto do cartão da loja: `node scripts/teste/loja/carta_esculpida.js corcel "5,.72"`. Capa da novidade: `scripts/retratos/montaria_foto.js` e `capa_corcel.py`.

## Feito em 02/01: dez chefes novos (versão 02/01 · 512)
Rone: "Vamos aumentar para 10 Boss no jogo", "Coloca os Mvp na lista". Os lugares são segredo (regra dele): na janela dos chefes aparece "Lugar desconhecido" para quem ainda não achou, e é assim que fica.
- **`3d/terras_mvp.js`** (nome, nível, hora, prêmio) e **`3d/terras/mvps.js`** (corpo e golpes). Um chefe a cada 15 minutos, sempre na mesma ordem: cada um volta de 2h30 em 2h30 e fica 14 min. Os quatro de campo antigos não mudaram.
  A vida é uma só para todos e conta em segundos de luta (`Forca.coletivo`), no nível de quem luta. **Não precisou publicar o servidor**: ele já guarda quem derrubou `fb:<nome>`.
- Cada um tem golpes só dele, que saem do **relógio**: todos os aparelhos veem o mesmo passo e o mesmo golpe, sem gastar internet. Formas do chão vermelho, "Não se mexa", puxão e círculo que salva: ver o cabeçalho do arquivo. O automático desvia.
- As esculturas são da conversa dos desenhos (`kravenox-jogar`, ramo `claude/new-session-7fm2ni`, `kit-kravenox/mvps/`). Entram pelo `scripts/criaturas.py`; `scripts/partes_criaturas.py` diz de quem é cada ponto do corpo, para um braço não esticar no outro.
- **Só eles soltam:** dez chapéus esculpidos aqui (`3d/terras_chapeus.js`), cada um com um DOM próprio (`I.dom`) e que crescem com quem usa, e dez Cartas de Mestre. Chapéu 5% e carta 0,5% por vitória.
- Cartas novas com retrato: `3d/terras_cartas.js` e `scripts/retratos` (o fundo de cada uma é a pintura do lugar).
- Testado: cada luta vista de perto, derrotar e receber o prêmio, o automático, **dois jogos lutando juntos** (mesma posição, mesmo golpe, vida somada), memória estável indo e voltando. **Não testado** em iPhone, Android nem Mac de verdade.
- `caminhos.js`: o presente de boas-vindas abria no meio do trajeto e parava o herói de teste; agora o teste começa sem ele e diz quem mandou parar.

## Feito em 01/01 à noite: voz ao vivo no grupo (versão 01/01 · 511)
Rone: "Perguntaram agora se dá pra virar canal de voz", "entram no chat do grupo, libera o microfone e ali todo mundo conversa em tempo real sem precisar de um Discord".
- **`3d/voz_grupo.js`**: a voz vai direto de um aparelho para o outro (WebRTC, até 8 pessoas). O servidor só entrega o "aperto de mão", pela mensagem `voz` que ele já repassava desde novembro (uma a cada 2 s por jogador): **não precisou publicar o servidor**.
  Microfone na fila de botões da esquerda e no chat, só para quem está em grupo. Começa desligado. Na janela: mudo, calar uma pessoa, quem está falando, sair. A música baixa enquanto alguém fala. Sair do grupo sai da conversa.
- A ligação é guardada pelo **nome** (o código do jogador muda quando a internet cai e volta; testado: a voz continua). Quem oferece é o de código menor. Telefone tocou ou o aplicativo foi para trás: pega o microfone de novo ao voltar (`renova`).
- **Limite conhecido:** sem servidor de retransmissão, em algumas redes de celular a ligação direta não passa; depois de três tentativas (uns 28 s) aparece "Sem ligação direta". Se acontecer com a turma, o caminho é o serviço de retransmissão da Cloudflare (mexe na conta dele: perguntar antes).
- Testado com dois e três jogos abertos neste computador, com microfone de mentira (`VOZ=1` no `vivo.js`). **Não testado** em iPhone, Android nem Mac de verdade.

## Feito em 01/01 à noite: boas-vindas, caderninho de amigos e a caça da missão (versão 01/01 · 510)
- **Presente de boas-vindas** (o Rone: "Prepara prêmio de boas vindas vai entrar uma galera pra jogar"): `3d/boasvindas.js`. Personagem novo (ou até o nível 10) recebe a caixa do céu na praça (a do `gorro.js`, com `coisa`), já vestido, e mais seis
  presentes nos níveis 6, 10, 15, 20 (a arma do herói), 30 (anel e colar do herói) e 40. XP em dobro até o 30 (`BoasVindas.xp()` no `gainXp`). Tudo em `P.boas`. Diamante não entra. A Presença do dia espera (`chegando()`). Os outros veem "Fulano chegou ao Reino".
- **Caderninho de amigos** (o Rone, com a foto do cartão da Skyzera: "dava pra mandar amigo e ter um. Caderninho de amigos nas opções"): `3d/amizade.js`. "Adicionar amigo" no cartão de qualquer jogador e em ☰ Mais › Caderninho de amigos, que mostra
  quem está no Reino, onde está, e leva até lá. Pedido, aceite e saída vão na presença (campo `am`), sem nada novo no servidor; a lista fica em `P.amizade`. Não é o `amigos.js` (os amigos homenageados). Testado com dois jogos abertos.
- **A caça da missão** (o Rone: "eu clicava pra ir atacar o guarda dos ossos ela já chega atacando", "ela tá parando"): desde a 492 o toque na missão do quadro só andava até o bicho. Agora `segue` (quests.js, `cacaDe`) já vai caçando; completou um bicho, passa para o próximo
  que a mesma missão pede (`IrAtras.seguinte`); completou tudo, continua caçando e oferece "Ir entregar" (`pronta`, auto.js). No caminho bebe poção antes de a vida chegar aos 30%.
- Ícone `btn_amizade` esculpido no nosso estúdio (`scripts/icones/menu/pecas7.py`; `KIT` = `kit-kravenox` do ramo `claude/project-thread-9p425r`, `pip install bpy scikit-image`).

## PASSAGEM: revisão dos eventos, para quem continuar (01/01/2027)
Pedido do Rone (01/01): "Isso é uma coisa que não atacamos", "Sim e veja as recompensas elas podem estar ultrapassado ou com ícones ruins". Um por um: rodar de verdade, consertar, comparar o prêmio com o
que o nível usa hoje, trocar emoji e ícone ruim. Em 01/01 ele pediu para as outras duas conversas seguirem daqui.

**Regras dele:** nunca medir a dificuldade pelo Ludi ("o ludi tem muito equip bom e a gente que tá começando não tem"). Perguntar antes de mudar dia ou hora de evento. Nada de pagar para ganhar, bots só no grupo
das masmorras, arte só da nossa oficina, não tirar o que alguém já ganhou, não mandar foto: só uma linha quando entrar no ar, juntando os eventos num aviso só.

**Prontos e no ar:** Desafio dos Bonecos (494); Caçada, Baús, Chefe da Guilda, Duelo e Guerra de Guildas (496); as três Fendas, com o Rei do Vazio (502); Batalha das Facções, Primeiro Silêncio, Verme e o prêmio da Fortaleza (506); Devorador, chefes de campo, Invasão, Chuva de Estrelas, Mercador Raro e festa do dia (509). O servidor não precisou mudar.

**Como medir:** `scripts/teste/eventos/LEIAME.md` (roteiros prontos). Três perfis: comum, forte e os dois juntos. Chefe: 3 a 6 minutos para o comum sozinho, mais de um minuto para o forte, comum sem cair no automático.
Ferramentas: `3d/forca.js` (vida em segundos de luta e golpe em parte da vida), `3d/premios.js` (entrega, ícones e placar), `3d/desvio.js` (o automático sai do círculo: quem cria aviso no chão põe a zona em
`Desvio.fontes`), `m.evento` + `brinca()` no `evento()` do `3d/auto.js` (o automático luta no evento). Força medida no nível 300: comum 26 milhões por segundo, forte 155 milhões.

**A revisão dos eventos terminou na 509.** Hora Dourada e Mórbio foram conferidos e não precisaram mudar. Aviso de 15 e de 5 minutos da Batalha das Facções: ainda não visto acontecer.

Nada disto foi visto num iPhone ou Mac de verdade: só no WebKit daqui, nos dois tamanhos de tela.

## Feito em 01/01: os eventos no nível de cada um (versão 01/01 · 509)
- **Devorador** (`devorador.js`): vida por tempo de luta (`TEMPO`, a régua do `forca.js`), golpe em parte da vida (`m.fere`), freio pela força de quem bate e por quanta gente está ali (`regula`). Ganha quem lutou 12 segundos. Prêmio por `Premios`.
  Medido no automático: nível 40 uns 6 minutos sozinho, nível 300 uns 3, ninguém caiu.
- **Chefes de campo** (`chefes.js`): `Forca.coletivo` (campo `fbL`, rede `fb`): cada um no seu nível, a vida é uma só, 2 minutos para um comum sozinho. Ganha quem lutou 8 segundos. Três jogadores (40, 120 e 300) no mesmo chefe: mesma vida, três prêmios.
- **Invasão** (`eventos.js`): do nível de cada um, três metas com prêmio (15, 40 e 75), Capitão a cada 15, placar, e o automático luta na praça. Bicho largo ou alto demais ficou de fora (`LARGOS`): tapava a tela.
- **Chuva de Estrelas**: prêmio por nível. **Mercador Raro**: janela própria, o limite de compra fica no personagem (`P.orlo`; antes zerava ao sair e entrar), tenda nova feita com as peças das barracas, com colisão e fora do caminho dos moradores (`lugarOrlo`).
- **Festa do dia** (`festas.js`): os sete objetos refeitos no ateliê, uma malha cada um, e prêmio por nível.
- `auto.js`: `m.chama(distância)` num bicho de evento diz se o automático pode ir nele (Devorador e chefe de campo só depois que a pessoa começou a luta). `premios.js`: o placar desce quando há barra de chefe. `tiraOb` (`game3d.js`) desfaz o `addOb`.

## Feito em 01/01: habilidades mais suaves e na cor da skin (versão 01/01 · 508)
- **`calma.js`** (novo, carregado antes do `golpes.js`): o que sai da mão de quem joga corre dentro de `Calma.meu(...)` (`useSkill`, `attack`, poderes de evolução, carta e equipamento). O golpe fica nítido; o enfeite (`ENFEITE`: onda, círculo, símbolo,
  asas, clarão, coluna) baixa, encolhe e dura menos; e quanto mais coisa já está acesa (`carga`), mais baixo entra o próximo. Aviso de chefe e golpe de bicho **não** passam por aqui: a pessoa precisa ver.
- **Escolha da pessoa**: Mais, Tela e efeitos: Suaves (padrão), Mínimos, Cheios. Guardado no aparelho (`reino-efeitos`).
- **Cor da skin**: `Calma.cor` troca a cor da família do herói (`PRINCIPAL`) pela do brilho da skin, e o segundo tom pela aura ou pelo rastro. Branco, cinza e pedra ficam. Skin nova já entra sozinha: basta ter `brilho` e `aura`.
- **Números**: os danos do mesmo instante no mesmo bicho viram um só, somado, e número grande sai curto (693 mil, 6,1 mi, 1,2 bi).
- **Defeito antigo**: espinho, cristal e pedra que brotam do chão são peças reaproveitadas, e o modelo de longe (`detalhe`, `pintura3d.js`) punha de volta o formato de antes: o espinho virava pedra, o cristal trocava de cor. Agora zera `userData.g0`.
- `setTimeout` dentro de `cenas.js`, `efeitos.js` e `golpes.js` é o `Calma.espera`: lembra de quem era o golpe. Testado: 260 habilidades dos seis heróis, com skin e sem, sem erro. Teste de foto: várias habilidades seguidas num bicho que não cai.

## Feito em 01/01: a janela dos chefes em três partes, e compra que não some (versão 01/01 · 507)
- **`mvp.js`**: janela maior; lista sempre na ordem do nível; três partes: o bicho com a **história** e as informações embaixo · a lista · as **missões** (quem pede este chefe, com o rosto de quem pediu; o que só ele dá; e as outras missões de chefe,
  que levam até ele). A etiqueta "46/50" continua na lista. O "!" dourado na aba diz que uma missão aberta precisa de um chefe dali. Abre no chefe que uma missão pede, vivo e perto do nível de quem joga.
- **`chefes_historia.js`** (novo): 52 histórias curtas. Criado para o jogo, não está no livro; sem contar o que as missões revelam.
- **Ícones**: dez, esculpidos pela conversa dos desenhos (`kit-kravenox/icones-chefes`, commit `279ed4b`); originais em `3d/arte/originais/icones-chefes`, os do jogo em `3d/arte/ui/chefes_*.webp`.
- **Compra que não some**: `loja.js` anota no aparelho tudo o que foi comprado (`anotaCompras`, chave `reino-posses-<conta>-<personagem>`) e `devolveCompras()` repõe o que faltar na entrada. Prova de 20 segundos não conta; o gorro de festa também não.
  A mesma anotação **no servidor** (tabela `posses`, `servidor/src/index.js`, devolvida em `GET /conta/eu`) está escrita e testada no servidor local, mas **AINDA NÃO FOI PUBLICADA**: falta o OK do Rone. Publicar como no `servidor/LEIAME.md`. Até lá vale
  só a do aparelho. Testado aqui: comprou, o salvamento velho voltou por cima, a compra voltou sozinha.

## Feito em 01/01: pernas, comparar cartas, quadros arrumados e três eventos no nível de cada um (versão 01/01 · 506)
**Pernas e montaria**
- `formas.js`: Lyra, Erya e Mãe eram só vestido, com a pontinha do sapato. `calca()` sobe a barra, esculpe perna e bota e dá ossos novos ao corpo (`pano`, `tor_e`, `tor_d`). Medidas de cada uma em `PERNAS`. Elas são crianças: vestido longo e largo,
  nada justo; em toda pose a saia cobre e só aparecem a bota e a meia grossa. Os pontos das pernas começam em `userData.pernas` (a tela de escolha, `escolha/pano.js`, não trata perna como pano).
- Montar: `naSela()` mede o bicho (`Montaria.assento`) e põe uma perna de cada lado, nos seis heróis. Mudou o corpo ou o andar: `scripts/folhas_outros.js` e subir `FOLHAS_V` (está em 2).
- `vitrine.js`: a cor do fundo troca na hora e o pedestal não pula entre uma montaria e outra. Coroas abertas menores e mais baixas (`ENCAIXE.aro` em `chapeus.js`).
**Telas**
- `mochila.js`: carta ou peça tocada aparece embaixo da que está em uso, com a diferença de cada número; os botões ficam no rodapé. Nos anéis mostra as duas cartas.
- `encolher.js`: o quadro de Missões é arrastado pela barra do título (guardado no aparelho, `quadro-missoes`), a segunda setinha devolve ao lugar, e ele nunca cobre os botões redondos nem a barra de atalhos: o que não cabe, rola. `toque()` trocou o
  "vale ao encostar" por "vale ao soltar". Uma linha por alvo (`linhaQ` em `quests.js`), sem "(entregar)" nem "faltam".
- `amigos.js`: setas, teclado e dedo passam para o próximo amigo.
**Mundo**
- `mural3d.js`: letreiro e contratos nos dois lados do Quadro de Caça (quem vinha da praça via as costas).
- `cidades.js`: barraca nunca cai em estrada nem em portão (`estrada()`, `noPortao()`), nas oito cidades. `vale.js`: o chão sobe com os montes de terra.
- `quests.js`: o "baú que não abre" era um baú antigo já aberto, desenhado fechado (nascia antes de o personagem carregar). `s.acerta()` confere sempre.
**Eventos** (a vida é tempo de luta, do nível de cada um: `Forca.coletivo`; cada um publica na presença os segundos que lutou)
- Batalha das Facções: 3,5 a 5 minutos, três prêmios no caminho e um no fim para os dois lados; cair não custa nada. Primeiro Silêncio: uns 12 minutos sozinho. Verme: uns 8. Com mais gente, menos. Só ganha quem lutou 45 s (20 s nas Facções); a linha
  embaixo da barra diz quanto falta. Os escudos "com 8 na arena" saíram. Fortaleza: mesmo prêmio, entregue por `premios.js`.
- Medido aqui com três jogos ligados, heróis comuns dos níveis 40 a 300 no automático: ninguém caiu, prêmios entregues uma vez só.

## Feito em 01/01: a loja com as cores certas e a Lâmina da Aurora nova (versão 01/01 · 504)
- **Skins de cor** (16: as 12 das Cores do Reino e as quatro do Passe): a skin girava a cor do herói, e cada um caía numa cor (a "Jade" deixava o Thornox vermelho e a Erya roxa; o "Vazio" pintava o rosto das meninas de vermelho). Agora é tinta (`q: 20` na `MATERIA` do `formas.js`): a cor do nome no corpo, a segunda no dourado e no brilho,
  rosto e mãos naturais (`GENTE` e `ROSTO` no material); nos dois irmãos, mancha de pele, barriga e costas em outro tom (`CORPO`). `gira: 1` passa por todas as cores, `gira: 2` balança em volta da própria. Vale também para a foto dos outros jogadores. Preço e quem já comprou: iguais.
- **Lâmina da Aurora** (o Rone: "está errada"): era um recorte com textura de mármore e o cabo ficava dentro do braço. Refeita em `armas_raras.js` (`aurora`, `AU`, `amanhece`): aço da cor da noite ao amanhecer, sol na guarda, lua no pomo; descanso próprio (`desc`). Cartão novo.
- **Palco das armas:** herói e arma juntos no meio (a foice e o machado saíam cortados) e o golpe de mostra a cada 4,4 s, depois de mostrar a arma parada. **Celular:** os dois botões lado a lado em toda skin, e sem etiquetas quando há texto.
- **Não testado:** iPhone e Mac de verdade. **Desfazer:** `formas.js`, `loja.js`, `armas_raras.js` e `vitrine.js` no commit `7783edf`.

## Feito em 01/01: as montarias ganharam corpo de herói (versão 01/01 · 503)
O Rone: "Todas as montarias estão com problema" (sem dizer qual; antes: "as criaturas estão magrelas"). O que se via: bicho realista e fino ao lado de herói de cabeça grande; quem comprava recebia a do nível 1, pelada, e o cartão mostrava a crescida; de frente, a cabeça do bicho tapava o herói.
- **Corpo** (`montarias_raras.js`, `estica` e `encorpa`): o `forte` de cada bicho ganhou `cab` (cabeça maior), `curto` e `grosso` (pescoço), `pata` (pé), além de `perna`, `baixa` e `corpo`. Mexe na malha pronta e nos ossos, uma vez por nível. Usam: corcel, lobo, cervo, carneiro, pantera, draco e tartaruga.
- **Já nasce vestida** (`vestida(n)`): o nível 1 tem arreio, armadura, torres e enfeite (era do 4 para o 5); cada nível soma até o 10, que não mudou. Vale para quem já comprou.
- **Cada uma:** draco com as asas à vista (`asa0`), corcel de cinza rachada com brasa por dentro e chama subindo do casco, arraia com ponta fina e beira em foice, escorpião de perna grossa, pinça grande e cara (era um buraco preto), galhada do cervo menor e para a frente.
- **Palco da loja** (`vitrine.js`): montaria de três quartos (`vista` na `LISTA`: giro, altura da câmera, pedestal) e o quadro medido na pose de agora, duas vezes por segundo (`caixaViva`, no lugar de `contorno` e `largura`), centralizado no bicho. Cartões das dez refeitos no nível 1.
- **Testado** no Chromium (1366×700 no palco, 932×430 no mapa; Kravenox e Erya, parado e correndo). **Não testado:** iPhone e Mac de verdade; as dez com os seis heróis na forma 10.
- **Desfazer:** voltar `3d/montarias_raras.js`, `3d/raras_bichos.js`, `3d/vitrine.js` e `3d/arte/raros/` ao commit `04b901c`.

## Feito em 01/01: as três Fendas no ritmo de cada um, e o automático que sai do círculo (versão 01/01 · 502)
O Ludi achou o chefe da masmorra do nível 300 fraco, e o Rone lembrou que quem começa não tem o equipamento dele.
- **Chefe e tenente (`fendas.js`)**: a vida era fixa (o Rei, 190 milhões: uns 7 segundos para o comum do 300, 1 para o forte). Agora `dura` é em segundos de luta (`Forca.medidor`, `nivel` da Fenda), +60% por pessoa a mais,
  contando quem entra depois e os bots. Medido no automático, sozinho: o Rei dura uns 3 minutos e meio para o comum e 2 para o forte (comum conferido até os 22% finais), o Gigante 1 minuto e 20 para o forte do 200, o Guardião do Sino 2 minutos e 20 para o comum do 140, e em grupo com três bots quase o mesmo. Ninguém caiu.
- **Golpes**: partem da vida de quem apanha (`FERE`): 3% na onda, 7% o tenente, 9% o chefe para o comum; menos da metade para o forte. Antes o chefe tirava uns 60% do comum. As mecânicas de cada chefe ficaram iguais.
- **Bicho preso**: na primeira onda do Trono um nascia dentro do pilar e a corrida parava. Todos nascem em lugar livre (`livre()`).
- **Automático (`desvio.js`, novo)**: sai das poças, faixas e círculos, entra no círculo de silêncio, e luta em tudo da Fenda entre uma onda e outra. Vale também para os chefes de campo e mini-chefes.
- **Automático desistindo (`auto.js`)**: quem luta corpo a corpo e vinha de longe (mais de 8 s andando) largava o bicho na hora em que chegava e ficava 30 s parado. Acontecia no Desafio dos Bonecos e na caça comum. O tempo agora só conta depois de chegar perto.
- **Baú**: coroas de 60/100/160 mil para cerca de 420/600/900 mil, Núcleos do Abismo (2, 3 e 4) e poções grandes. Peças, chances e fragmentos iguais. Mensagens e janela de troca com os ícones desenhados.

## Passagem da loja de diamantes (versão 01/01 · 501, 01/01), para quem continuar
O Rone pediu em 01/01 que as outras duas conversas sigam daqui. Regras dele para a loja: só beleza, nada de vantagem; não mudar preço nem tirar o que alguém comprou; "não precisa me mostrar, eu vou vendo no jogo".

**No ar:** dez montarias raras, 12 skins extraordinárias e as de cor, duas que mudam a forma (Imperador Dragão, do Kravenox; Mariposa da Lua, da Lyra), armas, gestos, entradas, nomes, balões, casas e Passe Premium (500, devolve 250).

**Acertado agora, das três fotos do Mac que ele mandou às 13:55** (ele disse também "Todas as montarias estão com problema", sem dizer qual; as fotos são da 498):
- O quadro do palco é medido na malha com a pose, de todos os lados (`contorno` e `largura`, `vitrine.js`): asa, cauda e galhada cabem, também girando, e o chapéu alto também.
- Quimera: asas erguidas atrás de quem monta (baixam ao correr), cabra baixa ao lado da juba, serpente à vista.
- Tartaruga: o "buraco" na cabeça era o bico quase preto visto de frente (não faltava malha); agora é cor de chifre. Castelo com três torres desde o nível 1.
- Corcel: chama da testa menor e crina curta perto de quem monta.
- Cartões das dez refeitos no **nível 1**, que é o que aparece no palco de quem ainda não tem a ave.

**O que falta em cada montaria** (conferi no navegador, com Lyra e Erya, coroa alta, parado, em 4 lados; correndo só com chapéu baixo; nada num Mac ou iPhone de verdade):
- As dez: conferir com Kravenox, Thornox, Seraphyne e Mãe, com chapéu alto e correndo; e perguntar ao Rone qual é o problema que ele vê, com foto.
- Quimera: de costas, a asa erguida passa perto do cabelo e das asas do herói na forma 10; ver correndo e no pulo.
- Draco: de frente, o pescoço tampa o peito de quem monta. Cervo: de três quartos, um galho passa perto do rosto. Carneiro: o chifre fica na altura do peito.
- Corcel e pantera: de frente, a cabeça tampa o corpo do herói. Lobo: a lua fica atrás da cabeça dele, conferir do nível 6 em diante.
- Tartaruga: as torres novas com a saia da Lyra e da Erya, e no nível 8 a 10 (ganha mais duas). Arraia e escorpião: nada achado.

**O que falta revisar na loja:**
- Skins de só cor (Carmesim, Jade, Celeste, Brasa, Gelo, Abismo, Ouro, Fênix): giram a cor do herói, e na Erya e na Lyra o nome não bate (a "Jade" da Erya fica roxa, a "Carmesim" dela verde; a "Jade" da Lyra rosada). Ideia, não feita: trocar o giro (`h`) por mais mistura da cor do nome (`c`, `m`) em `loja.js`. A "Vazio Primordial" deixa o rosto da Erya e da Lyra vermelho.
- Celular: nas skins com texto comprido (Mercúrio, Tempestade) os dois botões ficam um sobre o outro e o herói encolhe. Nas montarias já foi resolvido com a classe `uma` no `.vt-ac` e `so-pc` na lista.
- Entradas e casas: vistas só por cima. Passe, Diamantes, Offline e Código: não revistos.
- As skins que mudam a forma dos outros quatro heróis **esperam o Rone** dizer se gostou das duas primeiras: não começar.

**`grupo_tela.js`: não estica.** A câmera usa a forma da janela (`mira(r.width, r.height)`), então largura e altura cortadas separadas só tiram um pouco de nitidez. Não mexi. Se quiser mais nítido, usar `Vitrine.medida`, lembrando que lá cada herói é recortado na sua vaga.

**Testar como no Mac com a resolução reduzida:** na página, antes de abrir a loja: `Object.defineProperty(window,'devicePixelRatio',{get:()=>2,configurable:true}); renderer.setPixelRatio(.85); lastFit=''; fitScreen();`. A tela do jogo tem que ficar menor que a janela vezes 2. Conferir que `canvas.width/canvas.height` do `.vt-cv` é igual à forma da janela. Os roteiros estão em `scripts/teste/loja/laboratorio/` (esperam a pasta `/tmp/wk`): `liga.sh` abre os navegadores, `mac.py` imita o Mac, `pal3.py` fotografa as montarias no palco em vários giros com chapéu alto, `pal.py` as outras peças, `mt.py` o herói montado, `cartas.py` refaz os cartões e `o2.py quimera 64 <ângulos> 2,1 grava` refaz a escultura.
## Feito em 01/01: alfas fáceis de achar (versão 01/01 · 500)
Rone: "é difícil achar os alfas pra matar eles", "Tudo morto né". Antes nascia um alfa por vez, de 10 em 10 minutos, só de oito bichos (até o nível 31). Uma missão de 60 levava umas 10 horas.
- **Um alfa em cada lugar de caça** (`3d/alfas.js`, novo; saiu do `chefes.js`): 36, do nível 4 ao 109, sempre no mesmo lugar (tabela `TOCA`). Torre, masmorras, castelo, cidades e eventos ficam de fora.
- **Cada um com o seu relógio:** volta 10 minutos depois de cair (pedido do Rone, não mudar) e espera vivo até você chegar. É só da pessoa: `P.alfas = { tipo: quando volta }`, salvo com o personagem. O corpo só existe perto do herói.
- **Achar:** aba Alfas com o cartão dos chefes (o que serve ao seu nível primeiro), aviso ao lado do minimapa com seta, distância e um toque que leva, lobo dourado no mapa e no minimapa. Vermelho é forte demais.
- **Missão que pede alfas:** o botão Caçar vai de alfa em alfa (`Alfas.ronda`) e, se todos caíram, espera o próximo. A caça automática ataca os alfas que a pessoa aguenta (botão "Alfas também", ligado) e não mexe em bicho colado num alfa forte demais.
- **Medido:** herói de roupa comum um nível abaixo vence os 36, em 5 a 32 s (o Servo do Primeiro e a Sentinela da Muralha batem menos, `GOLPE`). Nível 95: 17 alfas em 464 s, cerca de meia hora para 60 (conta). Nível 14: cerca de 2 horas para 60 (conta), porque só aguenta cinco por vez.
- **Escolha nossa:** a chance de repetir a relíquia Presa do Alfa caiu de 0,5 para 0,1 do normal (`reliquias.js`), porque agora caem muito mais alfas. A primeira continua certa.
- **Testar:** `scripts/teste/alfas/LEIAME.md`.
- **Falta:** ver num iPhone e num Mac de verdade (só foi testado no laboratório sem navegador): se o aviso não tampa nada, o desenho da aba Alfas e o peso no celular. As rotas a pé da Cidade Submersa e do Rio das Memórias foram feitas só em parte.
- **Desfazer:** voltar ao commit `5e7687c` só os arquivos deste trabalho; `P.alfas` sobrando no personagem não atrapalha.

## Feito em 01/01: a janela dos chefes revista (versão 01/01 · 499)
Rone: "Reveja essa aba inteira dos Mvp inclusive com os ícones e as fotos e históricos", "Os Minis a gente não usa pra nada né". A lista com VIVO e "renasce em" ele aprovou ("Aqui está certo"): ficou igual. Dia, hora, prêmio, vida e dano de chefe: nada mudou.
- **Fotos:** os 16 chefes fotografados no corpo que o jogo usa hoje, mesma luz e mesma folga, em `3d/arte/chefes/` (`<tipo>.webp` inteiro, `<tipo>_r.webp` o rosto). Oficina: `scripts/retratos/chefes.js` (roda dentro do jogo aberto) e `chefes.py`. A lista é o `FOTOS` do `mvp.js`. O Bestiário usa a mesma foto ao lado da pintura. O Guerreiro Cristalizado só ganha o corpo de verdade quando nasce no mapa (`modelos-ia.js`): a oficina já cuida disso.
- **Para que serve** (`3d/chefes_uso.js`, novo): missões abertas que pedem aquele chefe, com a barra e quanto falta (história, evolução, desafios dos amigos, Grande Ciclo, tarefa do dia e da semana); a arma do herói (toque abre o conjunto no Livro); a relíquia (toque abre o Relicário); a carta; o nível de caça; e quem ainda vai pedir. Nenhuma regra mora ali: tudo é lido do arquivo de cada um. A janela abre no chefe que uma missão pede.
- **Histórico:** quantas vezes a pessoa já derrotou e os 5 últimos que derrubaram. O servidor só guarda o último de cada chefe; os outros este aparelho anota (pergunta de 2 em 2 minutos e meio, `localStorage kvx_chefes_hist`). Para todos verem a mesma lista, o servidor teria que guardar mais linhas em `mvp_hist`: não mexi.
- **Prêmio:** item repetido virou quantidade, e a peça do próprio herói vem na frente. As Catacumbas não mostravam nada, e o Silêncio, o Verme e o Devorador escondiam o melhor. Agora `Catacumba.quedas(k, chefe, rei)` é a mesma conta da luta; `Kvx.premios()`, `Verme.premios()` e `Devorador.premios()` são cópia do prêmio **só para mostrar: quem mudar o prêmio muda ali também**.
- **Os dois Guardiões Brancos são o mesmo personagem** (livro I, a Ordem da Essência): o nome ficou, e cada cartão mostra o lugar (Floresta Morta, Porta dos Três Espinhos).
- **Ir até lá** usa o caminho das missões (`IrAtras.anda`): troca de mapa sozinho e pergunta antes de sair da Torre ou do Limiar. **Próximas vezes** do Silêncio, da Noite Vermelha e do Verme saem da `ocasioes()` de cada um.
- **Cartão reutilizável:** `cartao(o)` no `mvp.js`, o mesmo em todas as abas. Conta regressiva: `ate(chave, ms)`, que anda sem refazer o cartão (antes o cartão era refeito a cada segundo).
- **Testado** no WebKit deste computador (844×390 e 1366×700 com 2 pontos por ponto), herói novo e do 95: as sete abas, os botões de ir até lá, sair do Limiar, dois chefes derrubados com dois jogadores ligados. **Não testado:** iPhone e Mac de verdade.
- **Ficou de fora:** a aba Alfas (é da conversa dos alfas; já usa o cartão novo e a contagem dela ainda é a antiga, sem o `ate()`); a Noite Vermelha não diz quem derrubou, porque o jogo não guarda.
- **Depende do servidor** (`servidor/src/index.js`, não mexido): uma lista dos últimos a derrotar igual para todos (`mvp_hist` tem uma linha por chefe) e o nome de quem derrubou o Devorador.
- **Desfazer:** `git revert 683faaa` e publicar.

## Feito em 01/01: a Quimera refeita, montarias encorpadas e o rosto claro (versão 01/01 · 498)
Fotos do Rone do Mac: "Essa quimera tá muito feia", "as criaturas estão magrelas". Preço, nome e quem já comprou: iguais.
- **Quimera do Cisma do zero**: o corpo é esculpido na oficina (`scripts/skins/quimera.js`, `oficina.html?h=quimera`) e vai para `3d/arte/skins/quimera.bin`; quem desenha é o `SkinsVivas.bicho`. Ossos (a tabela `QO` tem que ser igual nos dois arquivos), sela, caneleiras e jeito de andar ficam em `raras_bichos.js`. Mudou o `.bin`: subir o número em `BICHO` (`skins_vivas.js`).
- **`forte`** em cada bicho (`raras_bichos.js`): engrossa a perna, encurta e alarga o corpo na malha pronta (`encorpa`, `montarias_raras.js`). Usam: corcel, lobo, cervo, carneiro, pantera e draco. A lua do lobo foi para trás da cabeça dele e a galhada do cervo foi para a frente: cruzavam o rosto de quem monta. A cinta solta da tartaruga saiu.
- **Rosto escuro** (Lyra, Erya, Seraphyne e Mãe; também no jogo, não só na loja): a parte de baixo do rosto redondo olhava para o chão e ficava cinza, e preta no Mercúrio Vivo. O `formas.js` (`rosto` no `JEITO`) ilumina ali como se viesse de frente.
- Celular: a ficha da montaria perdeu as etiquetas e os dois botões ficaram lado a lado, e o bicho aparece bem maior. Cartões de sete montarias refeitos (`atelie.html`, `carta`).
- A janela do grupo (`grupo_tela.js`) **não estica**: a câmera usa a forma da janela, e não a da tela do jogo.

## Feito em 01/01: aba Conjuntos no Livro, e o conjunto do nível 20 ao alcance de quem joga sozinho (versão 01/01 · 497)
Rone: "deveria ter um lugar que mostrasse os combos dos equips no próprio livro", "lvl 20 foi rapidão e aí já nem vai dar pra usar mas quem joga sozinho precisa", "o dos irmãos foi o primeiro combo".
- **`3d/conjuntos.js` (novo):** a aba fica logo depois do Início. Abre com a **Irmandade Eterna** no lugar de honra (as 8 peças, o amigo de cada uma e o herói dourado), depois "Para o seu nível" e "O próximo", e todos os conjuntos
  que existem para o herói, do nível mais baixo ao mais alto (23). Na página de cada um: o herói com o capacete dele (foto do `vestido.js`, tirada uma vez), as peças em volta, o que se ganha com cada número de peças, e peça por peça se já
  tem, quem solta, onde, a dificuldade, a missão que também dá e o botão de ir atrás. Na Irmandade, o botão abre a aventura do amigo.
- **As contas são do `manual.js`** (`Manual.todos/situacao/degraus/agora/proximo`): o Manual e a aba não podem discordar. Conjunto novo entra sozinho. A aba não conta no rank, nem nos achados, nem dá título.
- **Chega-se a ela** pelo marcador, pelo Início do Livro, pelo conjunto na ficha da peça (Livro e mochila) e por "Ver no Livro" no conjunto embaixo do herói, na mochila. De código: `Livro.abre({ conj: 'krav20', peca: 'krav20_arma' })`.
- **Aviso:** 2 níveis antes do conjunto SÓ do herói (nível 20 e Ossário), uma vez (`P.livro.cj`), com o botão que abre a página.
- **Queda do nível 20:** do 20 ao 40 são 1,2 h de caça, e o conjunto (que já empata com o do 40) pedia 4,5 h e fechava no nível 44; só 15 em 100 o completavam antes do 40. Agora a chance é 5 vezes maior (botas e luvas 2,5%, capacete e
  armadura 1,5%, anel e colar 1%, arma de 8 a 13% no chefe) e o Doran pede 8 Retalhos em vez de 12: fecha no nível 33, em 0,8 h, e 95 em 100 antes do 40. Com as quatro missões que dão peça, no 32. Com XP uma vez e meia maior, 78 em 100.
  Conta do `scripts/teste/balanco/sozinho.py` (8 abates por minuto; no jogo de verdade, nível 24 no automático, deu de 5 a 7: muda as horas, não o nível em que fecha). **Ao ligar as faixas 40, 60 e 85, medir do mesmo jeito.**
- **Junto:** peça guardada no Livro conta como sua no Manual (antes ele mandava caçar de novo); o bônus do conjunto no Manual está em palavras; o Retalho ganhou desenho (era o emoji do carretel); o Campeão Sombrio ganhou o botão que abre a guilda.
- **Testado** no WebKit deste computador (844×390 e 1366×700): `scripts/livro/t_conjuntos.js`, 62 conferências nos seis heróis e sete níveis, e a caça que começa no botão. **Não testado:** iPhone e Mac de verdade.
- **Desfazer só a queda:** `CHANCE[20]` e `pede` no `linhagem.js`. Desfazer tudo: `git revert bce18e7` e publicar.

## Feito em 01/01: castelo e Guerra de Guildas no nível de cada um (versão 01/01 · 496)
Continuação da revisão dos eventos. Um jogador (nível máximo) contou que o chefe da guilda tinha pouca vida, e o Rone: "O problema é que o ludi tem muito equip bom e a gente que tá começando não tem". **Nunca medir pelo mais forte.**
- **`3d/forca.js` (novo), a régua dos eventos:** `regua(L)` (dano por segundo de um herói fraco), `medidor()` (o dano vira "segundos de luta", pela raiz: quem bate dez vezes mais rende três), `veste(m, L, {seg, fere})` (bicho no nível
  de quem joga) e `m.fere = .05` (o golpe tira 5% da vida de quem está começando; com equipamento bom, até menos da metade; a conta é na hora, tirar a armadura só piora). O `hurtPlayer` lê `m.fere`; `m.inv` + `m.leva(v)` é quem conta o golpe.
- **Chefe da Guilda:** a vida era 30000 x (nível/20)^1,7 do primeiro que chegava, até o 150. Agora é uma só no servidor, em segundos de luta (10 minutos de um herói fraco; cada pessoa a mais aumenta 60%), e cada jogo mostra no seu nível.
  Medido, um sozinho no automático: nível 15 passou de 2 min para 6; nível 30, de 52 s para 9 min; 300 comum, de um golpe para 6 min; 300 forte, de um golpe para 3,5 min. Os três juntos: uns 4 min, e todos ganham os mesmos pontos.
  Golpes que avisam no chão, reforços em 65% e 30%, 1 ponto a cada 5% e 12 na queda. Quem ajuda leva 3 emblemas e o saque do nível.
- **Caçada:** em ondas (1 ponto por onda, capitão a cada 5 vale 3); antes os 30 pontos saíam em um minuto no nível alto. **Baús:** antes dava no máximo 22 pontos dos 30; agora ficam 6 escondidos e abrir um faz nascer outro; baú nobre e mímico
  com dentes (`corpoBau`, peças do `props.js`). **Duelo:** derrubada vale 2, rodada inteira vale 2, e sozinho aparece a Armadura Viva (monstro com nome de monstro, criada para o jogo). O prêmio do Duelo era calculado no nível 100 de mentira: agora é o de verdade.
- **Guerra de Guildas (`guerra.js`, refeita):** um nível 200 sozinho derrubava o Coração em 12 s. Agora dura uns 15 min com qualquer número de pessoas (a parte de cada um é dividida por quem está dentro), racha aos 20 min ou nos últimos 15 da hora, 5 prêmios
  no caminho e um no fim para quem lutou, derrubada vale 20 segundos de Coração, e quem cai volta em 8 s. Placar das guildas (`gw` na presença). Fortaleza com muralha, torres, panos e barricadas. Ícone `ui/ic_coracao_forte`.
- **Cair no castelo ou na Fortaleza não custa nada** (antes perdia XP e itens na Caçada e no Chefe).
- **AUTO nos eventos:** `m.evento` e `Castelo.brinca()` / `Guerra.brinca()`: o automático luta no que é do evento sem escolher bicho.
- **Defeitos achados no caminho:** no Duelo dava para acertar gente de outra guilda, que nem aparece na tela (`outroCastelo`, pvp.js); dois jogos que criavam o mesmo chefe ao mesmo tempo ficavam com um chefe cada (`Partilha.confere`);
  o número do prêmio saía cortado no anúncio do celular ("3…").
- **Testado** no WebKit deste computador, com até três jogadores ao mesmo tempo (30, 300 comum e 300 forte na mesma guilda; duas guildas na guerra até o fim). **Não testado:** iPhone e Mac de verdade. O servidor não mudou.

## Feito em 01/01: o palco das lojas não estica mais no Mac (versão 01/01 · 495)
O Rone, com fotos do Mac: "as criaturas estão magrelas", "skin também fica alongada". **Causa, medida:** com a tela do jogo em resolução menor que a da janela (qualidade leve, 0,85, numa tela de 2 pontos por ponto), só a altura da imagem era cortada, e o desenho saía 2 vezes mais alto. **Agora** `Vitrine.medida` e `Vitrine.copia` (3d/vitrine.js) pintam o palco em até 4 pedaços e a janela tem sempre a própria forma, com a nitidez cheia. Usam: as duas lojas, o Livro de Chapéus e os mascotes. Palco novo: usar essas duas. A janela do grupo já media pela janela e não esticava.

## Feito em 01/01: Desafio dos Bonecos refeito e prêmios do castelo por nível (versão 01/01 · 494)
Rone, sobre os eventos: "Isso é uma coisa que não atacamos", "Sim e veja as recompensas elas podem estar ultrapassado ou com ícones ruins". Revisão dos eventos, um por um; este é o primeiro.
- **O defeito:** um ponto valia nível x 120 de dano. Do nível 110 para cima o herói faz de 600 mil a 160 milhões por segundo: o primeiro golpe dava os 12 pontos e o evento acabava, com 2 dos 6 prêmios.
- **Agora (`castelo.js`):** um boneco acende por vez (coluna de luz, seta, "Bata neste!"). Correr até ele e bater até a luz quebrar: 4 s para quem bate forte, até 15 s para quem está começando (`REGUA`,
  dano de um herói fraco por nível, medido em `scripts/teste/balanco`). De cada 5, um é o boneco MVP, que vale 3. A caça automática só mira o aceso (`m.apagado`). Durante o desafio os bonecos ficam no nível de quem joga.
- **Prêmios das cinco brincadeiras:** `premiosDe(L)`, um a cada 5 pontos, 6 por noite, com o que a faixa usa (100+: Brasa, Fragmento do Vazio, Dourado) e a poção certa do nível. O 6º traz 1 Emblema do Campeão. Coroas 500 x nível em cada.
  Nenhuma faixa recebe menos do que recebia. Escolha nossa.
- **`3d/premios.js` (novo):** `Premios.da/html/curto/aviso/pot/xp` e `Placar.mostra/some`. A mensagem de prêmio escrevia o emoji do item; agora sai o desenho. O placar mostra pontos, o próximo prêmio, o tempo e a colocação dos membros (`cg` na presença).
- **Painel da guilda e quadro do castelo:** o evento de hoje, os 6 prêmios do nível de quem olha e a semana, com ícone certo. Ícone novo `ui/ic_boneco` (`scripts/icones/menu/pecas6.py`).
- **Junto:** boneco MVP de treino do nível 200 tinha menos defesa que o comum (`defDe` usa a conta do Devorador); treino vai até o nível 300; o aviso "passou por um portal e não entrou" saía a cada 20 s em qualquer lugar com a caça ligada (`tower.js`, ordem da conta).
- **Testado** no WebKit deste computador (844×390 e 1366×700), com o relógio em 20:59 e 21:30: começa, conta, paga, fecha; níveis 10, 30, 45, 120, 200 e 300; à mão e no automático. **Não testado:** iPhone e Mac de verdade, e duas pessoas da mesma guilda juntas.
- **Desfazer:** `git revert c27f67e` e publicar.

## Feito em 01/01: habilidade do 11 ao 15 com os pontos que sobram (versão 01/01 · 493)
Print de um jogador que o Rone mandou: as quatro classes no 10/10 e 34 pontos parados ("maximizar alguma skill até o 15").
- **Regra:** o 11 ao 15 só abre quando **todas as habilidades que a pessoa já pode aprender** estão no 10 (`skFaltam10`, `skAbre`, `skTeto`, 3d/game3d.js). Assim a força de quem está no caminho não muda e ninguém
  gasta cedo num ganho menor. Se depois abrir uma habilidade nova (a do nível 300), ela vai ao 10 antes; o que já passou do 10 fica. O Ressuscitar continua no máximo dele (4).
- **Quanto vale** (`SK_ALEM`, junto das passivas): até o 10 nada mudou (conferido habilidade por habilidade). Do 11 ao 15, dano, cura e passivas rendem 40% do que cada nível rendia, e os reforços (fúria, bênção) 20%,
  porque se multiplicam entre si. Na prática, no 15 contra o 10: golpe +14%, cura pura +10%, passiva +20%, bônus do reforço +8%, SP gasto +11% (com o mesmo teto de 20% do SP). **Duração, atordoar e tempo de
  invocação param no 10**: no 10 muitos reforços já ficam ligados direto com DES alta.
- **Medido** no simulador (`scripts/teste/balanco`, nível 300, mesma roupa, todos os pontos que sobram no que mais rende): Kravenox +29%, Lyra +36%, Erya +36%, Thornox +25%, Seraphyne +29%, Mãe +22% de dano. Com o ganho
  inteiro seria de +135% a +190%. Para comparar, os últimos 34 pontos até o 10 valem de +34% a +79%. Entre jogadores, o limite de um terço da vida por segundo (`segura`, pvp.js) continua valendo.
- **Sobram no nível 300** (com renascimento, as dez evoluções e tudo no 10): 34 no Kravenox e no Thornox, 30 nos outros quatro (o Ressuscitar usa 4). Dá seis habilidades no 15 e mais quatro pontos em outra, ou seis certinhas.
- **Janela:** mostra 10/15 quando abre, cinco barrinhas de outra cor, e diz quantas faltam quando ainda não abriu. A ficha dos reforços agora diz o que eles dão (+165% de ataque...); antes só dizia quanto tempo duram. No celular os
  nomes não quebram mais no meio da palavra quando há botão de somar.
- **Conferido** em WebKit no computador, 844x390 e 1366x700: pôr, desfazer, confirmar, resetar (os 324 voltam todos), barra, salvar e voltar só do servidor, Duelo da Guilda (segue com tudo no 10 e devolve o 15 na saída),
  golpe em outro jogador. O servidor não olha o nível das habilidades. Não testado em iPhone, Mac ou Android de verdade.
- **Visto e deixado:** a Marca Livre da Erya promete +15% de esquiva e não dá (`mods.flee` não é lido em lugar nenhum); golpe em área (`blast`, `nova`) não acerta outro jogador, só bicho. Os dois já eram assim.
- **Para voltar atrás:** não baixar `SK_TOPO` depois que alguém usou (os pontos ficariam presos até o reset); para mudar a força, só os dois números do `SK_ALEM`.

## Feito em 01/01: a caça de missão obedece (versão 01/01 · 492)
Rone, 31/12: "do nada vira auto arranque e sai matando tudo", "Travada tentando achar bichinho", "Ela vem pra cá e do nada some".
- **Caçava sozinha** (`auto.js`): a caça pedida (`missao`) ficava esperando mesmo depois de escolher outro destino e disparava ao passar a 16 m do bicho antigo. Agora
  outro destino, conversa, seguir alguém, clicar em outro bicho ou parar no meio do caminho cancela. A viagem da Torre (`ir_atras.js`) tem a mesma regra.
- **Travava:** a caça ligava com o bicho a 45 m, mas só procurava a 30 m de onde o herói estava. Agora o centro é o bicho e, acabando os de perto, `outros()` vai até os vivos do
  mapa (de longe, andando). Sem nenhum vivo, avisa e espera no lugar certo. Bicho atrás de cerca ou água fora do alcance do golpe não prende mais.
- **Para quando completa:** `IrAtras.pede(t)` junta o que as missões ativas (`Quests.pedidos`), a evolução (`Evo.diario`) e o desafio seguido (`Desafios.seguido`) pedem daquele bicho.
  A caça ligada à mão no AUTO não tem `tarefa` e continua como era. Teleporte com a caça de missão ligada: ela para.
- **Junto:** escolher destino com a caça ligada desliga a caça (`autoStart`; com ela ligada, nenhum portal deixa passar); pegar a sacola não troca o destino nem deixa o AUTO andando
  para a missão da vez; `volta.js` não religa a caça se a pessoa já foi fazer outra coisa.
- **Diário:** a figura do NPC (`.dj-ret`) faz parte do texto e as linhas desviam dela. Medido nas 84 missões nos dois tamanhos: nenhuma linha por baixo.
- **O sumiço na Cidade Submersa NÃO foi repetido:** da Ponte dos Mortos até a Iara a heroína chega e aparece o caminho todo (Lyra e Kravenox). Se voltar, pedir foto da tela inteira.
- Testado no WebKit deste computador, nos dois tamanhos, com a 491 ao lado para comparar: 20 caças em sete mapas, a Torre até completar, os 61 NPCs, clique e sacola. **Não testado** em Mac nem iPhone.
- Bancada: se o navegador de teste cair ao abrir, ligar com `GALLIUM_OVERRIDE_CPU_CAPS=avx WEBKIT_DISABLE_DMABUF_RENDERER=1`.
- Desfazer: `git revert 19d23e2` e publicar.

## Feito em 31/12: Cartomante Zaíra esculpida (versão 31/12 · 491)
- A mesma Zaíra (cabelo preto comprido, tiara com a pedra violeta, argolas, colar de contas, vestido violeta, sobressaia vermelha de pontas com moedas e o orbe na mão), no nível do Guardião do Limiar: `scripts/npcs/zaira.py`, arquivos `3d/arte/npcs/zaira.*`, figura da conversa `arte/falas/cartomante-zaira*.webp` (de `busto.py`, não refazer com o `retratos_npc.js`). Lugar, placa e toque são os da 487.
- Ficha de rosto nova no `cara.py`: `tempora` (rosto jovem), `arrebita` (nariz), `poro` (pele lisa), `rasgo` (largura da fenda da boca). `busto.py --monta=1` só junta as fotos já feitas.
- Medido no laboratório (844x390 e 1366x700): mais leve que a boneca antiga de perto e de longe, placa e toque iguais, boca acompanha a voz gravada. Não testada em navegador, iPhone nem Mac.
## Feito em 31/12: as cartas dentro do quadro da peça, na mochila (versão 31/12 · 490)
O Rone, com foto do Mac: "As cartas saíram do menu". A carta encaixada ficava com metade para fora do quadro da peça, no desenho do herói.
- **`3d/mochila.js`:** a carta (`.mo-mc`) fica inteira dentro do quadro, no canto de baixo, um pouco maior; a peça que tem carta (`.comc`) encolhe e se afasta para não ser tampada. Não cobre o refino, as estrelas nem a seta verde. Só a mochila mostra a carta pequena em cima da peça: na ficha ela tem quadro próprio, e a janela de ver outro jogador diz o nome por escrito.
- **Barra de rolagem:** na mesma foto havia uma barra branca e larga (Mac com mouse, sempre à vista). Agora `html { scrollbar-color }` no `style3d.css` põe a cor do jogo em todas as janelas; na mochila e no baú ela também é fina.
- **Celular:** nome comprido ("Encouraçada") quebrava no meio da palavra; conferidos os das 329 cartas.
- **Conferido** num WebKit de verdade, no computador, em 1366×700 e 844×390, com medida: a carta fica a 5 px das bordas nos oito espaços. A barra de rolagem **não aparece** nas fotos do laboratório: só dá para ver no Mac. Não testado em iPhone, Mac ou Chrome de verdade.
- **Para voltar atrás:** `git checkout 44c51ae -- 3d/mochila.js 3d/style3d.css` e publicar.

## Feito em 31/12: skins que mudam a forma do herói, as duas primeiras (versão 31/12 · 489)
O Rone, das skins da loja: "Elas parecem que só muda a cor, não é uma coisa assim diferente, sabe?" (gostou da Mundo das Estrelas, que fica). Agora a skin traz peças de verdade, presas nos ossos do herói.
- **No ar:** Imperador Dragão (só do Kravenox: armadura de escamas, chifres, capa, asas de dragão, machado na cauda) e Mariposa da Lua (só da Lyra: vestido comprido de pétalas, gola de pelo, antenas, lua, asas de mariposa). Míticas, **4.000 diamantes** cada (preço nosso). Nada dá força (conferido). Nomes e peças criados para o jogo, não estão no livro.
- **No jogo:** `3d/skins_vivas.js`. A entrada em `SKINS` (`3d/loja.js`) tem `her` (o herói dono, a skin só aparece na loja dele) e `fx: { viva: id }`. O arquivo `3d/arte/skins/<id>.bin` (uns 400 KB na rede) só baixa quando alguém por perto veste. Mudou o arquivo: subir o `v` dele em `SkinsVivas.LISTA`.
- As peças tomam o lugar das asas da evolução e as asas da skin crescem com a forma (0 a 2, 3 a 6, 7 a 10). Chapéu esconde a parte da cabeça (chifres, tiara, antenas); sentado, montado, nadando ou caído, a capa some. A arma rara vai para o lado, na frente das asas. Na janela do grupo, asas, chifres e antenas se recolhem para caber na vaga (`a.fecha`, quarto valor).
- **Quem é visto de longe por foto** aparece sem as peças; quem usa uma skin dessas vira o modelo 3D antes dos outros.
- **Fazer outra:** `scripts/skins/` (`barro.js` = ferramentas, `<herói>.js` = a escultura, `oficina.html?h=<herói>` = ver). Abrir a oficina, `await faz(72)`, e gravar `window.BIN` (base64) em `3d/arte/skins/<id>.bin`. Regra da Lyra e da Erya: são crianças, roupa comprida e nada justa.
- **Conferido** em navegador, no tamanho do iPhone e do Mac: compra, dois toques, falta de diamante, vestir e tirar, golpe, corrida, sentar, montar, chapéu, arma, dança, grupo e outro jogador vendo; no tamanho do iPhone o quadro custa o mesmo com e sem a skin. Não testado em iPhone, Mac ou Android de verdade.
- **Falta:** o Rone dizer se é isso. Só então fazer Thornox, Seraphyne, Erya e Mãe. As skins de cor seguem à venda pelo mesmo preço, esperando ele decidir.

## Feito em 31/12: câmera do refino sem tremer e Doran arrumado (versão 31/12 · 488)
- O Rone: "Está meio instável a tela aí ela dá umas tremidas" (foto na forja, no Mac). **Causa, medida:** na cena do refino o `updateCamera` (3d/game3d.js) saía antes da única linha que baixa o `TREMOR`; depois da primeira martelada a câmera era sorteada a cada quadro até a cena acabar (375 de 441 quadros). O defeito já existia antes da escultura (347 de 441 na 480). Parado na forja, andando ou ao lado do Morvan a câmera não treme (0,00 mm).
- **Conserto:** o `TREMOR` baixa também durante a cena e em VR; na `ferraria.js` cada golpe virou um baque macio, sem sorteio. Depois: 8 de 439 quadros, só no instante da batida.
- **Doran de cabeça baixa:** a barba comprida ganhou um osso próprio (`barba`, filho da cabeça, no queixo; `ossos.py` e a conta no `esculpidos.js`) e fica deitada no avental. `FOLGA` no arquivo do NPC = peça que se mexe por cima das outras: não corta nem suja de sombra o que está embaixo. `SEM_SOMBRA`, sobrancelha mais deitada (`sobe`), sem o vinco entre elas (`vinco=0`), pele mais quente, luva fechada no pulso e pele cortada dentro dela.
- Troca do corpo de perto e de longe com folga (`F.pertinho`), para não ficar pulando de um para o outro.
- No laboratório sem navegador: `jsdom` diz que tem toque; para testar como Mac é preciso apagar o `ontouchstart` da janela. Os testes de Mac do Morvan e do Doran de antes rodaram como celular; os do Doran e da Odete foram refeitos.

## Feito em 31/12: Mestra Odete esculpida (versão 31/12 · 488)
A terceira da fila. É a MESMA Odete: coque grisalho com a flor rosa, óculos redondos dourados, argolas, vestido roxo de mangas largas, xale lilás de pontas e o cajado da estrela.
- **No jogo:** `3d/esculpidos.js`, sem `ajusta`: gesto, lugar, placa e toque seguem do `povo3d.js`. Boca com a voz `odete*` (`voz_npc.js`), pisca e acompanha o herói.
- **Na conversa:** `arte/falas/mestra-odete.webp` e `mestra-odete_boca.webp`. Não refazer com o `retratos_npc.js`.
- **Oficina:** `scripts/npcs/odete.py` e o novo `damas.py`, com as peças das mulheres (corpete, manga de sino, xale de pontas, penteado por linhas na cabeça, argolas). No `cara.py`: cílios e feições suaves (`sobrolho`, `maxilar`, `pescoco`, `fofa`, `canto`).
- **Peso:** igual (celular: perto 152 para 151 desenhos; longe 401 para 396 mil triângulos na cena). Arquivos: 0,9 MB, só perto.
- **Testado** na bancada sem navegador, 844×390 e 1366×700: conversa, toque, placa e a boca com a gravação `odete_oi1` (acompanha 0,85). **Não testado** em iPhone, Mac nem navegador.
## Feito em 31/12: Quadro de Caça esculpido, janela nova e a Zaíra longe dele (versão 31/12 · 487)
O Rone, por voz: "afasta ela um pouco do quadro, e arruma o quadro pro modelo novo. Tá no modelo velho ainda".
- **`3d/mural3d.js` (novo):** o quadro das 9 cidades, feito no ateliê 3D (pedra, madeira, ferro e ouro, telhado roxo, caveira, letreiro, lanternas). Os cartazes da frente são os contratos de verdade da cidade, com o retrato do bicho; atrás, avisos do povo. Os cartazes são pregados quando o herói chega a 70 m. `Mural3D.ALTO` é a altura do "!" e `Mural3D.PE` a colisão. A função `quadro` saiu do `casas3d.js`.
- **`3d/quadro.js`:** a janela usa a moldura única (`Padrao.janela`). Contratos, prêmios, limite de 2 por dia e viagem não mudaram. A folha do pedido do morador ficou com fundo roxo escuro.
- **Praia de Cômodo** nunca teve contrato: o quadro dela agora avisa isso e deixa de ser indicado como "ainda tem contratos".
- **Cartomante Zaíra** foi de (VIL.x-10.9, VIL.z+9.4) para **(VIL.x-14.6, VIL.z+12.2)**: de 2 m para 6,4 m do quadro. Nos outros 8 quadros ninguém fica a menos de 4 m. A saída da Cripta das Cartas mudou junto (`cartas.js`), porque caía dentro do quadro.
- **Testado** no motor do iPhone, no computador (844×390 e 1366×768): 17 conferências (pegar, entregar, limite, viajar, fechar, Zaíra), as 9 cidades e o caminho automático até o quadro e até a Zaíra, de dois lados. **Não testado** em aparelho de verdade.

## Feito em 31/12: "Equipada" na peça do Livro (versão 31/12 · 486)
O Rone, por voz, com o Espinho do Soberano: "tem uma arma aqui que já não dá pra guardar" e "vai estar escrito na peça que ela está equipada".
- **`3d/livro.js`, `emUso`:** a arma, armadura ou joia que está no corpo mostra **Equipada**, e a carta em uso mostra **Encaixada**, na lista (embaixo do nome) e na ficha. No Duelo da Guilda não aparece, porque as peças são emprestadas.
- **O Espinho do Soberano guarda normalmente** quando está na mochila, comum ou melhorado. No corpo não guarda, e a ficha diz para tirar antes.
- **Consertado junto:** peça no baú da casa aparecia como "Já foi sua". Agora diz que está no baú e que precisa ir para a mochila.
- **Testado** no motor do iPhone, no computador (844×390 e 1366×700): `scripts/livro/t_guarda.js`, 62 conferências. **Não testado** em aparelho de verdade.

## Feito em 31/12: seis vagas iguais de verdade, e cada um dentro da sua (versão 31/12 · 484)
O Rone, com a foto da 472: "É maior o primeiro e o último do que os outros do meio. Eles têm que ser mais regular. Pode diminuir um pouco o boneco, não tem problema, mas tem que caber certinho dentro da aba."
- **As seis vagas têm a mesma largura, pontas incluídas** (na 472 a sobra das beiradas somava na primeira e na última). Medido na tela: seis valores iguais no Mac e no celular.
- **Nada passa da linha da vaga.** Com as asas abertas inteiras lá dentro, todo mundo ficaria com metade do tamanho da primeira versão; por isso: o boneco diminuiu um pouco (continua maior que na primeira), os irmãos fecham os braços, **as asas e os adornos se recolhem** (`a.fecha` em `3d/formas.js`, só nesta janela: no mundo nada muda), o gorro vira a ponta para a frente, e cada um é desenhado recortado na sua vaga.
- Tudo em `3d/grupo_tela.js`: `mira` (tamanho), `cabe` (braço, asa e chapéu), `largura` (mede a malha na pose de agora), `quadro` (um desenho por vaga). `MEIO` é o que decide o tamanho. Saiu o `PASSA` da 472.
- **Conferido:** 1, 2, 3 e 6 pessoas, os seis heróis na maior forma, com e sem gorro, e com bots, em 1440×790 (Mac) e 844 e 667 de largura (iPhone). **Não testado:** iPhone e Mac de verdade.

## Feito em 31/12: casas temáticas, molduras de nome e balões na Loja do Reino (versão 31/12 · 483)
Lote 4, o último do pedido do Rone ("coisas extraordinárias", caras, só com diamante, "só vai ser beleza"). Nada dá conforto, força nem bônus.
- **Casas (`3d/casas_raras.js`, categoria `casa`, 1.800 e 3.500):** sete temas para a sala da casa do Sítio. Usam o mesmo `Moveis3D.sala`, com portas e janelas no lugar: móveis, baú, bancada e colisão não mudam.
  `Casa.partes` diz o que o tema troca (sala, forro, lustre, luz, paisagem das janelas). Nos outros cômodos entram só as partículas. Tema novo: uma linha em `LISTA` (`sala`, `forro`, `luz`, `ceu`, `decor`, `vivo`, `po`).
- **Dois cuidados:** peça copiada do Casas3D religa o próprio `visible`, então para esconder é preciso tirar do grupo; e a sala não pode fazer sombra (`castShadow`), porque custava metade do quadro.
- **Molduras do nome (`nome`, 300, 700 e 1.500) e balões (`balao`, 300 e 700):** `3d/nomes_raros.js`. São classes de CSS na plaquinha e no balão de sempre, com um enfeite esculpido (`arte/raros/enfeite_*`).
  A cor de PK continua mandando na cor do nome. Presença `nm` e `bl`.
- Oficina: `scripts/teste/loja/` (`enfeites.js` e `enfeites.py`; `fotos_das_salas.py`).
- Testado em dois navegadores (celular e computador): compra, toque duplo, recusa, força e conforto iguais, outro jogador vendo, sala voltando ao normal, peso da sala igual. Não testado em iPhone, Mac ou Android de verdade.

## Feito em 31/12: Torre, Templo, seis chefes das cartas e as nove arcanas (versão 31/12 · 482)
Rone: "Pode tirar tudo que era do Gemini". Último lote dessa troca; só o desenho mudou.
- **Pedras** do Templo do Eco e da Torre (`tex/*_templo.jpg`, `torre_parede`, `torre_piso`): `scripts/icones/menu/pedras.py` (relevo calculado, repete sem emenda). **Portão, estandarte, vitral e selo** da Torre: `torre_pecas_art.py`.
- **Retratos de chefe** `cartas/{reiCaranguejo,guardiaoBranco,sombraFonte,vermeColosso,cap_cespinhos_chefe,cap_csemnome_chefe}` (480x720): `retratos_chefes.py`, com a mesma cara do chefe no jogo.
- **Arcanas e Campeão Sombrio** `icones/c_arcana_*`, `c_carta_campeao` (agora 256x346, em pé): `arcanas.py`.
- Arte antiga em `3d/arte/originais/molduras_e_cenas_ate_3112` (`tex`, `torre`, `cartas`).
- **O que continua de antes, de propósito:** o retrato do Primeiro Silêncio e a arte que o próprio Rone mandou (compra, diamantes, passe e caça offline). Em `arte/cenario` e `arte/torre` sobraram arquivos antigos que o jogo não usa mais.

## Feito em 31/12: Ferreiro Doran esculpido (versão 31/12 · 481)
O segundo da fila do Rone ("vamos fazer mais coisas daquela"). É o MESMO Doran: careca com testeira de couro e cravos, barba ruiva comprida com o anel de latão, avental vermelho, mangas arregaçadas, martelo e tenaz.
- **No jogo:** o corpo dele é da `ferraria.js`, com ossos e rotina próprios. `3d/esculpidos.js` só troca a pele (embrulha o `Ferraria.update`): martelar, temperar, olhar a lâmina, a cena do refino, a placa e o toque não mudaram.
  Os ossos saem de dentro da pele antiga, senão a lâmina em brasa (que pende da mão) some junto com ela. `luz`, `ganho`, `abre`, `alcance` e `depois`, na `LISTA`, são os ajustes de cada um.
- **Na conversa:** `arte/falas/ferreiro-doran.webp` e `ferreiro-doran_boca.webp` (5 bocas e o piscar). Não refazer com o `retratos_npc.js`.
- **Oficina:** `scripts/npcs/doran.py`. Novo no `ossos.py`: `Corpo`, que leva peças feitas no corpo padrão para outro esqueleto (gordo, baixo), osso por osso. Novo no `exporta.py`: `conserta()`, que endireita a ilha de textura que abriu torta (era a mancha na bochecha).
- **Peso:** igual ao de antes (celular perto 228 para 232 desenhos e 668 para 676 mil triângulos na cena inteira; longe diminuiu). Arquivos: 1 MB, só perto.
- **Testado** na bancada sem navegador, 844×390 e 1366×700: rotina inteira, cena do refino, conversa, toque, e a boca com a gravação `doran_oi1` (acompanha 0,88). **Não testado** em iPhone, Mac nem navegador.
## Feito em 31/12: molduras das cartas, cenas dos avisos, estandartes e barracas (versão 31/12 · 480)
Rone: "Pode tirar tudo que era do Gemini". Só o desenho mudou.
- **Molduras das cartas** `ui/carta_*` (prata, bronze, ouro, arcana), **estandartes** da Arena e das facções, **rosácea** da Catedral e **tábua** do Templo: `scripts/icones/menu/molduras.py`. A moldura tem o mesmo recorte da antiga; se mudar o vão, mexer também no `padding` do `.ico-carta`.
- **Cenas dos avisos** `faixa_{ouro,azul,sangue,verde}` e **placar das facções** `painel_faccoes`: `faixas3.py` (aviso_* e placar). O lado do texto ficou mais escuro no CSS.
- **Fundos das 15 barracas** `cenario/fundo_*`, `banca_frutas`, `banca_tenda`: `barracas.py monta` põe as nossas peças na estante.
- Arte antiga em `3d/arte/originais/molduras_e_cenas_ate_3112`. Compra, diamantes, passe e caça offline ficaram: são arte que o próprio Rone mandou.

## Feito em 31/12: dez armas raras e dez gestos na Loja do Reino (versão 31/12 · 479)
Lote 3 do pedido do Rone ("coisas extraordinárias", caras, só com diamante, "só vai ser beleza"). Nada dá força, velocidade nem proteção.
- **Armas (`3d/armas_raras.js`, categoria `arma`, 1.200 e 2.500):** os heróis lutam de mãos nuas, então a arma flutua atrás do ombro e golpeia junto (`jeito`: corte, estoca, tiro). Forma em `ESCULPE`,
  uma malha por arma. Some quando monta, nada, cai ou faz gesto. Presença `ar`. No celular aparecem as das quatro pessoas mais próximas; no computador, nove.
- **Gestos (`3d/gestos.js`, categoria `gesto`, 400, 900 e 2.000):** dez à venda e dois de graça (Acenar, Comemorar). Botão Gestos no MAIS, tecla B. A pose mexe nos ossos depois do clipe (`Gestos.pose`, chamado no formas.js);
  andar, atacar, levar golpe, sentar ou montar termina. Presença `ge` = [qual, hora do servidor], por isso todos veem no mesmo compasso.
- **Cuidado que custou caro:** o mixer do three não regrava osso que não mudou no clipe. Quem gira osso depois dele tem que devolver o osso antes do próximo quadro (`a.antes` no formas.js), senão a pose soma.
- Gesto novo: uma linha em `LISTA` (`ft` e `z` são o instante e a distância da foto do cartão). A foto do cartão é o próprio herói da pessoa (`Vitrine.foto({ gesto })`).
- Oficina: `scripts/teste/loja/` (`arsenal`, `cartaArma` e `capaArmas` no atelie.html; `carta_arma.py`, `capa_gestos.py`) e `scripts/icone_gestos.py`.
- Testado em dois navegadores (celular e computador): compra, toque duplo, recusa, força igual, outro jogador vendo, peso igual ao de antes. Não testado em iPhone, Mac ou Android de verdade.

## Feito em 31/12: os 270 ícones de item que ainda eram do Gemini (versão 31/12 · 478)
Rone: "Pode tirar tudo que era do Gemini". Só o desenho mudou: nome, preço, força e regra de cada item ficaram iguais.
- **134 de material, poção, comida, moeda e triângulo** (`scripts/icones/menu/itens.py`, uma peça por id no dicionário `I`).
- **136 peças de equipamento antigas** (`armas_velhas.py`, dicionário `E`; temas de cor em `T`). Os vinte capacetes são as esculturas da conversa dos desenhos (`c_antigos.py` do kit), fotografadas de novo.
- Acabamento em `solto.py`: 128x128, fundo transparente, peça em 90% da casa, contorno fino e brilho leve. Ícone novo de item: escrever a peça, rodar com `--peca=<id>` e passar no `solto.py`.
- A arte antiga está em `3d/arte/originais/itens_ate_3112`. Conferidos na mochila nos dois tamanhos (Armas, Roupas, Material e Usáveis).

## Feito em 31/12: dez montarias raras e doze skins de matéria na Loja do Reino (versão 31/12 · 477)
Rone, por voz: "criar outros tipos de montarias mas elas teriam a mesma evolução", "uns 10 tipos de montaria. Uma quimera", "Não coloca só montaria. Se você tiver mais skins que você imagina, pode fazer", "só vai ser beleza".
- **Montarias** (`3d/montarias_raras.js` = esqueleto, pele, arreio, animação, rastro e a `LISTA`; `3d/raras_bichos.js` = a escultura de cada uma): Quimera do Cisma, Draco Rubro, Arraia das Profundezas, Tartaruga-Fortaleza (míticas, 4.000 diamantes); Corcel de Cinzas, Lobo da Lua Negra, Cervo da Floresta Morta, Carneiro de Cristal, Pantera do Vazio, Escorpião de Kharum (lendárias, 2.000). Criadas para o jogo, não estão no livro.
- **São só a aparência da jornada da Valtrion:** nível, velocidade e bônus saem sempre de `P.ave` (ninho.js) e nada se soma. Cada uma muda de armadura, chifre e luz do nível 1 ao 10. `Montaria.tem()` continua sendo só a Valtrion de verdade.
- **Quem não tem a Valtrion** pode montar na que comprou, mas anda na velocidade normal e sem bônus: recebe na bolsa a **Sela Rara** (`sela_rara`), que some quando a Valtrion chega. A loja não conta o segredo da Valtrion para quem não tem.
- **Presença:** `mt` leva o nome da montaria (`valtrion` ou a rara) e `ml` o nível. Aparelho com versão antiga vê a ave.
- **Skins de matéria** (`loja.js`, `SKINS` com `fx.mat`; desenho em `MATERIA`, no `formas.js`): doze, sem textura nova (estrelas, porcelana com ouro, eclipse, mercúrio, lava, gelo, mar, raio, espectro, cerejeira, runas, madrugada). Míticas 2.500, lendárias 1.500. Os outros jogadores veem também na foto do herói.
- **Loja:** `RAROS.montaria` com `preco` próprio; o palco mostra o herói montado, correndo (botão) e "Ver crescida" (nível 9; o 10 é surpresa, nunca mostrar). Cartões em `3d/arte/raros/montaria_<id>.webp`, tirados por `scripts/teste/loja/carta_montaria.py` no `atelie.html`.
- **Cor:** o jogo usa `ColorManagement.legacyMode = false`; cor em hexadecimal já vira linear sozinha. Converter de novo deixa tudo preto.
- **Testado** no WebKit do computador, dois jogadores, 844×390 e 1366×700: compra, toque duplo, sem saldo, recarregar, mesma força e mesma velocidade da ave nos níveis 1, 5 e 10, o outro vendo. Peso igual ao da ave. **Não testado** em iPhone, Mac e Android de verdade.

## Feito em 31/12: NPCs esculpidos, o primeiro é o Vigia Morvan (versão 31/12 · 476)
Rone, sobre o Guardião do Limiar: "ficou sensacional vamos fazer mais pra frente mais coisas daquela". É o MESMO Morvan (nome, rosto, capuz, barba, cores, alabarda e lampião), só que esculpido.
- **No jogo:** `3d/esculpidos.js` põe a escultura nos mesmos ossos do boneco do `povo3d.js`: lugar, tamanho, placa, toque e pose não mudam. Os ossos a mais são só do rosto
  (queixo, olhos, pálpebras, sobrancelhas). A boca abre com o som da voz dele (`voz_npc.js`), ele pisca, os olhos acompanham o herói e, falando, ergue o lampião (`ajusta`).
- **Peso:** só desce da internet a uns 40 m (celular 34 m), 0,9 MB uma vez. Perto 16,8 mil triângulos (o boneco antigo tinha 16,7 mil), longe 3,4 mil, um desenho só. Muito longe, ou se o arquivo não vier, fica o boneco antigo.
- **Na conversa:** a figura `arte/falas/vigia-morvan.webp` é a mesma escultura, e a folha `vigia-morvan_boca.webp` tem 5 aberturas de boca e o piscar, trocadas pela voz. O lugar da figura (`retratos.js`) não mudou.
- **Oficina:** `scripts/npcs/` (Blender pelo Python, `pip install bpy scipy scikit-image`; `KIT` = a pasta `kit-kravenox` do kravenox-jogar, ramo `claude/project-thread-9p425r`). `cara.py` faz qualquer rosto por uma ficha,
  `barba.py`, `roupa.py` (armadura, mangas, luvas, saia, capa, capuz, botas), `coisas.py` (alabarda, lampião), `ossos.py` (pesos e pose). `python3 exporta.py morvan` (1 min) grava `3d/arte/npcs/`; `python3 busto.py morvan` (5 min) grava a figura da conversa
  e escreve as medidas da folha, que vão no `busto` da LISTA.
- **NPC novo:** copiar `morvan.py`, trocar ficha, peças, `COTA` e `BUSTO`, exportar e pôr uma linha em `LISTA` (`3d/esculpidos.js`). **Desligar um:** tirar a linha dele e voltar a figura antiga da conversa (`git show 97d9e0d:3d/arte/falas/vigia-morvan.webp`).
- **Testado** só com o desenho 3D fora do navegador (844×390 e 1366×700): peso, toque e placa iguais à 475, perto, longe, costas, fala simulada. **Não testado** em navegador, iPhone nem Mac: a boca da figura da conversa e a voz de verdade juntas.

## Feito em 31/12: portas do Limiar, faixas das masmorras e brasões dos anúncios (versão 31/12 · 475)
Rone: "Pode tirar tudo que era do Gemini e sabe o que lembrei no menu dos npc do limiar devem estar iguais".
- **Janela de cada porta** (`central.js`, `veste(id)`): a cena da masmorra no alto e o selo redondo dela, na conversa do pregoeiro, no ranking, na troca de fragmentos, na dica do chefe, no Poço das Catacumbas e nas máquinas do Fliperama. Regras, preços e prêmios não mudaram.
- **Faixas** `ui/bn_*` (1200x400), catorze cenas montadas em 3D: as oito antigas refeitas (`scripts/icones/menu/faixas.py`) e seis novas (`faixas2.py`: fsinos, fcinzas, ftrono, capitulos, carmesim, fliper). As Fendas usavam a faixa do Abismo emprestada; agora cada uma tem a sua, também em Masmorras e no Grupo.
- **Selos** `ui/selo_dg_*` refeitos das mesmas cenas (`selos.py`), com dois novos: `cata` e `facc`.
- **Brasões** `icones/an_*` (16) esculpidos, com fundo de cor própria (`pecas5.py`). O Primeiro Silêncio ficou como está. Cadeado, manche e o botão NOVA também deixaram de ser emoji.
- A arte antiga está em `3d/arte/originais/` (`faixas_masmorras_ate_3112`, `brasoes_ate_3112`, `selos_portas_ate_3112`).

## Feito em 31/12: entradas especiais e a aba Raros da Loja do Reino (versão 31/12 · 473)
Rone, por voz: "aquela aba do diamante, você pode melhorar muito ela com coisas extraordinárias ali, mas que vão ser caras e compradas somente com diamante", "só vai ser beleza", "Pode fazer tudo. Fica à vontade".
- **O que é:** um espetáculo de uns 4 s quando a pessoa **se teleporta ou chega à cidade** (e ao entrar no jogo dentro da cidade). Todos em volta veem e ouvem. São dez, em `3d/entradas.js` (`CENAS` e `LISTA`).
- **Regras de quando toca** (`vigia`): salto de mais de 14 m ao ar livre ou no Limiar, no máximo uma a cada 12 s; a pé, na porta da cidade, uma a cada 3 min. Não toca em luta (golpe há menos de 4 s, PvP), masmorra, casa, nem ao levantar de uma queda.
- **Só beleza:** não protege, não prende e não muda nenhum número do herói.
- **Passe Premium (pedido do Rone por voz, 31/12)**: custava 400 e devolvia 500, pagava-se sozinho. Da temporada de janeiro de 2027 em diante custa **500** e devolve **250** (20 nos níveis 20, 40, 60, 80 e 100, e 150 no 120): `passeDiam()` e `devolve(n)` em `3d/loja.js`. A trilha grátis ainda dá 120. O código AMIGOSFH dá 500. O preço em reais não mudou.
- **Loja** (`3d/loja.js`): aba **Raros**. `RAROS` tem as categorias (hoje só `entrada`); preço por raridade em `PRECO_RARO` (épica 600, lendária 1.200, mítica 2.500 diamantes). Fica salvo em `P.loja.raros['entrada:<id>']` e `P.loja.eq.entrada`. A compra agora pergunta antes (`pede`): o Sim só vale depois de meio segundo. Vale também para as skins. Passe, caça offline e preços em reais não mudaram.
- **Os outros veem** pela presença `et: [qual, hora do servidor]`, por 8 s. No celular, no máximo duas cenas de outros ao mesmo tempo.
- **Peças reaproveitáveis:** `CeuVivo.visita(nome, { trilho, k, fogo, urra })` faz o dragão ou a águia passar fora das cenas do relógio; `Vitrine.mostra({ entrada, longe })` mostra a cena no palco da loja.
- **Testado** no WebKit do computador (844×390 e 1366×700) com dois jogadores: compra, toque duplo, sem saldo, recarregar, teleporte, a pé, Limiar, luta, queda, e o outro vendo. **Não testado** em iPhone, Mac e Android de verdade.
- **Testar:** `Entradas.chego('dragao')` no jogo; `scripts/teste/loja/`. O `scripts/teste/servidor_sem_wrangler.mjs` liga o servidor local só com o Node.
- **Fotos dos cartões:** `3d/arte/raros/entrada_<id>.webp`, tiradas do próprio jogo por `scripts/teste/loja/carta.py`.
- **Faltam, em lotes:** skins e montarias novas, gestos e visual de arma, casas temáticas, moldura do nome e balão.

## Feito em 31/12: botões refeitos depois de ele jogar (versão 31/12 · 471)
Rone: "Olha os botões alguns ficaram simples demais aquele da agenda parece o Google", "o do relógio não dá pra saber o que é", "o ícone de opções também está estranho".
- **Régua:** quem nunca jogou entende o que o botão abre? Objeto só, liso e sem história não passa.
- Tarefas = lista no pergaminho com espada e lacre (fundo verde); Agenda = tenda de festa com espadas, fogos e relógio pequeno (fundo roxo); Mais = MAIS escrito (fundo azul-petróleo).
- Também refeitos: Conversa, Evoluir, Ajuda, Automático, Troca, Tela, Habilidades, Loja, Livro e Atributos (`scripts/icones/menu/pecas4.py`; `FUNDOS` em `acaba.py`).
- O relógio solto virou `ui/ic_relogio` (tempo, "Semana", "A seguir"); `btn_agenda` é só a Agenda.

## Feito em 31/12: o equipamento de nível 20 só de cada herói (versão 31/12 · 468)
Era o item 1 da FILA. O Rone, em 31/12, na lista do que faltava: "Menos as fotos dos amigos que não temos" (fazer o resto todo). Publicado com o sim dele ("já vai fazendo e colocando no ar").
- **42 peças, 7 para cada um dos 6 heróis**, no estilo dos seis capacetes da amostra: `PRONTAS = [20]` em `3d/linhagem.js`. Cada peça cai de um bicho só (a arma, do chefe); o capacete aparece na cabeça do herói. As outras peças aparecem na mochila, não no corpo (o jogo não veste armadura, luva nem bota em ninguém).
- **As esculturas são da conversa dos desenhos**, recuperadas do registro dela: `kravenox-jogar`, ramo `claude/equipamento-nivel-20-ymecvb`, `kit-kravenox/equipamentos/fonte/c_k20.py` a `c_m20.py`. Originais em `3d/arte/originais/equipamentos_nivel20/`.
- **Quem já tinha entregado as missões que davam peça de Valdora** (`v5`, `v6`, `s10`, `eq_mare`) recebe a peça do herói uma vez só, na primeira entrada, com um aviso (`Linhagem.jaFez`, marca em `P.qs.lin`). Ao ligar outra faixa, o mesmo acontece sozinho para as missões dela.
- **As cinco peças de Valdora pararam de cair e continuam valendo** para quem tem, com refino e tudo. No Livro, elas só contam para quem já as achou (`velha` em `3d/livro.js`): ninguém perde ponto do rank, e a aba não fica presa numa peça que não cai mais. As peças novas somam pontos.
- **Medido** (`scripts/teste/balanco`, os seis heróis, contra a melhor roupa que dava para ter antes): conjunto cheio no nível 30 dá de 1,4 a 1,8 vez o dano e aguenta de 1,6 a 2 vezes mais; no 40 empata com o da Floresta (0,9 a 1,2); no 55 o do Vale já é melhor. Só com as quatro peças de missão, no 30, de 1 a 1,4.
  O do Kravenox dava 2 vezes e foi abaixado (`jeito` dele). **Se ficar forte ou fraco demais, mexer em** `FAIXA` (a força da faixa), `jeito` (o de cada herói) e `EFEITO`/`PESO` (o efeito), no `linhagem.js`.
- **Testado** no motor do iPhone, no computador (844×390 e 1366×700): `scripts/teste/linhagem.js`, 39 conferências; personagem salvo na versão anterior e aberto na nova duas vezes; mochila, Livro, Manual, Doran e aviso. **Não testado:** iPhone, Mac e Android de verdade, nem as horas de caça de uma peça.
- **Para voltar atrás:** `PRONTAS = []` e publicar **esconde as peças que os jogadores já ganharam**; melhor consertar para a frente.

## Feito em 31/12: a aba Montaria do Livro virou A Jornada da Valtrion (versão 31/12 · 467)
O Rone, por voz: "Por que que tem vários espaços nas montarias?" (os nove itens do ninho pareciam lugares de outras montarias), "caminho de evolução dela [...] que nem no dos personagens" e "Quando a pessoa clicar no caminho, vai mostrar o que ele precisa fazer, né?".
- **`3d/jornada_ave.js` (novo; não confundir com `jornada.js`, que é a tela Minha Jornada):** dez paradas num caminho, uma por nível, com o retrato dela em cada um (`Ninho.foto`). O traço dourado anda conforme os itens vão sendo juntados.
- **Tocar numa parada** mostra os itens com a conta (mochila mais ninho), a prova, onde fica e o botão que leva (`IrAtras.linhas`, `Ninho.caminho`). O item da irmã e a prova só têm botão no passo da vez; os dois materiais dá para juntar antes. Dá para deixar no ninho e ir até o Balhulk dali.
- **Nada mudou nas regras:** quantidades, provas, coroas e bônus continuam no `ninho.js`. A aba ainda conta os mesmos 10 achados, com o mesmo título e o mesmo peso no rank.
- **Última parada em mistério** até a pessoa chegar: sem retrato e sem dizer o que dá. **Quem não tem a ave** vê dez "?" e o caminho dos Amigos do Reino.
- **Consertado junto:** uma vez, no teste, o retrato saiu só com a sombra no chão e ficaria guardado assim. O `Ninho.foto` agora confere e tenta de novo.
- **Testado** no motor do iPhone, no computador (844×390 e 1440×860): `scripts/livro/t_jornada.js`, 23 conferências, e os botões apertados de verdade. **Não testado** em iPhone, Mac e Android de verdade. O nome da aba foi criado para o jogo.

## Feito em 31/12: os ícones pequenos das janelas (versão 31/12 · 466)
- **83 ícones** de dentro das janelas (mochila, ficha, vagas vazias, masmorras, trajes, agenda, chefes, Livro, textos) refeitos aqui: `ui/ic_*`, `inv_*`, `st_*`, `slot_*`, `dg_*`, `tj_*`.
  Sem moldura e com a peça maior, porque aparecem com 18 a 40 px. Esculturas em `scripts/icones/menu/pecas3.py`; 16 reaproveitam a do botão ou da placa (lista `USA` em `acaba.py`).
- Os antigos estão em `3d/arte/originais/icones_janelas_ate_3112/`.
- **Ainda do Gemini:** as faixas pintadas das masmorras (`ui/bn_*`), os brasões dos anúncios (`icones/an_*`) e parte dos ícones de item em `icones/`.

## Feito em 31/12: PVP escrito e o aviso ao ligar (versão 31/12 · 465)
Rone, por voz: "Sabe o ícone das duas espadinhas? É melhor escrever PVP nele" e "E assim, avisa, você está entrando em modo PVP".
- `btn_pvp` virou a palavra PVP em ouro sobre fundo vermelho (o MVP é azul com coroa). As espadas soltas moram em `ui/ic_espadas` e seguem na Agenda, nas Tarefas e nos textos (⚔️).
- Ligar e desligar o modo mostra a faixa grande (`Anuncio.mostrar({ agora: true, ... })`, em pvp.js). `agora` = resposta a um toque: passa na frente da fila e o evento que estava na tela volta depois.

## Feito em 31/12: ícones do menu e dos NPCs no nosso padrão (versão 31/12 · 463)
Rone: "Muda o ícone do grupo", "esses foram feitos no Gemini pode revisar todos e deixar no seu padrão", "Mvp pode ser escrito".
- **54 ícones esculpidos aqui:** 37 botões (`3d/arte/ui/btn_*.webp`, todos menos o `btn_kvx`) e 17 de NPC (`3d/arte/npc/`, redondos). O do MVP é a palavra em ouro.
- **Oficina:** `scripts/icones/menu/` (`pecas.py`, `pecas2.py`, `formas2d.py` fazem a peça em Blender; `acaba.py` põe fundo, moldura e tamanho). Precisa do
  `kit-kravenox` do kravenox-jogar (ramo `claude/project-thread-9p425r`) na variável `KIT`.
- Os antigos estão em `3d/arte/originais/botoes_do_menu_ate_3112/` e `icones_npc_ate_3112/`.
- **NPC com ícone quebrado:** sete eram quadrados e saíam cortados na placa redonda; Zaíra, Curandeiras e Nosferatur mostravam emoji no lugar do ícone.
  Imagem que falha ao baixar agora some e tenta de novo sozinha (`placas.js`, `arte-icones.js`, `mapas.js`).

## Feito em 31/12: clique certeiro nos NPCs (versão 31/12 · 459)
Rone: "Deixa o clique do mouse nos npc mais perfeito vc clica no npc e ele sai andando".
- **Causa principal:** a menos de 4 m do NPC, `Quests.target()` apagava o destino ("já chegou") antes de o AUTO ligar, e o AUTO, sem destino,
  ia para a missão da vez. Agora `autoStart` (game3d.js) não liga se o destino acabou de ser alcançado, e com `P.falarCom` o alcance é o do NPC.
- **O que conta como clicar na pessoa** (`gentePerto`, usada por `soMouse`): corpo, placa (`n.plR`, medida em placas.js), ícone, `!` e a luz do chão.
  Bicho, NPC e jogador juntos: ganha quem está mais no meio do cursor. O alvo é escolhido quando o botão desce (`drag.alvo`).
- `vaiFalar(n)`: perto abre na hora; longe vai, para de frente e abre sozinho (em `chegouAlvo`). O aviso "Falar com" também virou botão.
- **Quem passeia** (moradores, vendedores, guardas): `Solmira.povo()` e `Cidades.povo()`; `vaiPovo` para a pessoa, vira para o herói e ela responde
  num balão. Falas `OLA` (game3d.js), `VIGIA` (solmira.js) e a da Guardiã Ondina: criadas para o jogo, não estão no livro.
- Celular: tocar no NPC ou no morador faz o mesmo. Mac: cursor de mão e anel dourado no pé (`miraNpc`) antes do clique.
- Testado neste computador (1366×700 com mouse, 844×390 com toque): 61 de 61 NPCs a 3,7 e 5,5 m, Cidadela com Vex, Dravo e Imperio, jogador colado,
  bicho ao lado, clique no chão e ataque. **Não testado** em Mac nem iPhone de verdade.
- Desfazer: `git revert` do commit "Clique no NPC: placa, ícone e luz do chão valem como a pessoa".

## Feito em 31/12: achar os NPCs das cidades (versão 31/12 · 455)

- Tela de entrada: **versão 31/12 · 456**
- `sw.js`: dancarina-v606 · site (`kravenox-jogar/mmo/sw.js`): kravenox-mmo-v601
- Último aviso em `3d/avisos.js`: **n447**

(O `scripts/publicar.sh` sobe tudo isso sozinho; aqui é só para conferir.)

- Tela de entrada: **versão 31/12 · 457**
- `sw.js`: dancarina-v607 · site (`kravenox-jogar/mmo/sw.js`): kravenox-mmo-v602
- Último aviso em `3d/avisos.js`: **n448**

(O `scripts/publicar.sh` sobe tudo isso sozinho; aqui é só para conferir.)

## Feito em 31/12: botão Teleportar nas cidades do mapa (versão 31/12 · 464)
O Rone, sobre andar pelo mapa: "Quero fazer caminhadas por ele é lento"; perguntado se queria o botão nas cidades já visitadas, por 50 coroas: "Pode".
- **Onde:** no Mapa do Mundo, tocar no brasão da cidade abre o cartão (`cartao`, no `BigMap` de `game3d.js`), que ganhou **Teleportar, 50 coroas**. O primeiro toque só pergunta; o Sim nasce em outro lugar e só vale depois de meio segundo, então toque duplo não gasta. Cidade do sul abre o cartão em cima, para não cobrir a cidade.
- **Regras** (`barraViagem`, em `quests.js`): as do Guia de Viagem. Só cidade em que a pessoa já falou com o Guia de lá, mesmo preço (`VIAGEM`). Não vale de dentro da Torre, masmorra, castelo, casa ou Limiar (o Guia não existe lá), nem em luta (bicho atrás, golpe levado há menos de 4 s ou combate PvP), nem caído. Quando não dá, o cartão diz o porquê. O Sítio não tem Guia, então não tem botão.
- Teleportar desliga o AUTO e a caça e apaga o destino antigo, senão o herói voltava andando.
- **Consertado junto:** a viagem para o Refúgio Suspenso (também pelo Guia) deixava o herói dentro de uma pedra; `viaja` agora procura um ponto livre.
- **Testado** no WebKit do computador nos dois tamanhos: não visitada, sem coroas, toque duplo, Agora não, Sim, em luta, caído, Limiar, Torre, chegada nas 9 cidades. **Não testado** em Mac, iPhone e Android de verdade.
- **Para voltar atrás:** `git revert` do commit desta versão e publicar; nada mudou no servidor nem no personagem salvo.

## Feito em 31/12: Reino, Praia, Valdora e Floresta de desenho novo no mapa grande (versão 31/12 · 462)
Segunda parte do mapa: os outros mapas de perto ganharam a mesma cara do mundo e do Vale.
- `scripts/mapas/regioes.py floresta|valdora|praia|reino` desenha com as miniaturas do jogo e as posições em metros da foto de cima. Saem em `arte/mapas/<terra>_g.webp`; entram pela lista `PINTADO` (`3d/mapas.js`). Tirar o nome da lista volta para a foto antiga, que continua guardada e segue no minimapa.
- A Cidade Submersa, o Rio das Memórias e o Limiar ficaram como estavam (já eram limpos).
- Só imagem: nenhum lugar, passagem, bicho ou nível mudou. **Testado** no WebKit do computador nos dois tamanhos (abrir, tocar, arrastar, pinça); **não testado** em Mac, iPhone e Android de verdade.

## Feito em 31/12: o mapa grande ficou leve, com nomes inteiros, o Sítio redondo e desenho novo (versão 31/12 · 460)
O Rone, com fotos do Mac: "Quero fazer caminhadas por ele é lento", "Olha o desenho do sítio que horrror", "Cortados", "Muito confuso".
- **A causa da lentidão:** a cada passo do arrasto o jogo desenhava o mundo 3D inteiro atrás do mapa e, por cima, o mapa inteiro de novo. Agora (`BigMap`, em `game3d.js`) o desenho do lugar é uma folha pronta (`.bm-fundo`) que só desliza e cresce, os nomes ficam em outra folha do tamanho da janela (`.bm-nomes`), o VOCÊ é uma peça à parte que pulsa sozinha, e o 3D atrás é pulado enquanto a pessoa mexe no mapa (`BigMap.folga`, usado no `loop`). O jogo em si não para.
- **Medido no laboratório** (sem placa de vídeo, só para comparar): arrastando, o tamanho do Mac foi de 0,8 para 5,5 quadros por segundo e o do iPhone de 2,2 para 6,2.
- **No Mac:** dois dedos no trackpad agora passeiam pelo mapa ampliado (antes só ampliavam); a pinça e a roda do mouse ampliam; soltar com impulso faz o mapa deslizar.
- **Nomes:** `nomesMundo` e `poe` procuram um lugar livre para cada nome, sempre inteiro dentro da janela; brasão, VOCÊ e nomes não se cobrem. O nível de cada terra e de cada bicho tem cor: amarelo na faixa da pessoa, verde mais fácil, vermelho perigoso (`nivel`, `COR_NV`). As linhas das passagens ficaram discretas; só o caminho da missão acende (`trajeto`).
- **Cidade:** tocar no brasão abre um cartão com "Ir até lá" e "Ver o mapa" (`cartao`). Tocar numa terra continua abrindo o mapa dela.
- **Sítio:** `arte/ui/selo_sitio.webp`, a foto da casa e do moinho na moldura redonda das outras cidades (`scripts/selos_cidades.js`).
- **Desenho novo do mundo e do Vale dos Mortos:** feito com miniaturas do próprio jogo (`scripts/mapas`, ver o LEIA-ME de lá). Entram como `arte/mapas/mundo2.webp` e `vale_g.webp`, só no mapa grande; o minimapa segue com as fotos de cima. Posições, níveis e passagens iguais. **A arte antiga continua guardada** (`mundo.webp`, `vale.webp`): para voltar só o desenho, tirar o nome da lista `PINTADO` em `3d/mapas.js`.
- **Testado** no WebKit do computador, nos dois tamanhos: abrir as sete terras, ir até as dez cidades, tocar num ponto com o mapa ampliado, arrastar sem clicar, pinça, trackpad. **Não testado** em Mac, iPhone e Android de verdade.
- **Para voltar atrás em tudo:** `git revert` dos commits desta versão e publicar; nada mudou no servidor nem no personagem salvo.

## Feito em 31/12: Tarefas e as telas antigas numa moldura só (versão 31/12 · 458)
O Rone, vendo a janela das Tarefas ainda rosa e roxa: "Nem sabia disso, isso já tá do nosso jeito ??" e "Então temos os ícones e as telas antigas pra arrumar".
- **`3d/padrao.js` (novo) é a moldura única**, a cara da mochila: fundo escuro, topo roxo, borda dourada, ícone pintado. `Padrao.janela(w, { icone, titulo, topo, corpo, classe })`; as peças estão no topo do arquivo (`pd-f` faixa, `pd-c` cartão, `pd-b` botão, `pd-a` aba, `pd-br` barra). Emoji que sobra num texto vira ícone sozinho (`Padrao.pinta`). **Janela nova: usar esta, não inventar outra.**
- **Refeitas com ela:** Tarefas, Masmorras da semana, Chefes, Agenda, Habilidades, Bestiário, Trajes, Guilda, Maiores níveis, Som e Mais jogos. **Só a moldura e as cores:** conversas e perguntas (`#dialog`, menos as do grupo), gaveta Mais, As dez formas e baú da casa. Prêmios, contagens, regras e o que cada um já pegou não mudaram.
- **Consertado junto:** a Guilda às vezes precisava de dois toques para abrir (contava como aberta depois que outra janela a fechava), e o texto que a pessoa escrevia no mural se perdia quando um membro entrava ou saía.
- **Cuidado:** o começo dos nomes de CSS das janelas é compartilhado (`gd-` é do grupo, `gl-` é do Guardião do Limiar, `gui-` é da guilda): conferir com grep antes de criar um.
- **Testado** no motor do iPhone (WebKit do computador), em 844x390 e 1366x768, com o servidor local: pegar cada prêmio uma vez, bônus e semana; aprender, desfazer e confirmar habilidade; filtros do bestiário; guilda com dois jogadores (criar, convidar, aceitar, promover, mural, chamado); abrir e fechar tudo. **Não testado** em iPhone, Mac e Android de verdade.
- **Para voltar atrás:** `git revert` dos commits desta versão; nada mudou no servidor nem no personagem salvo.

## Feito em 31/12: os NPCs falam (versões 31/12 · 457, 461 e 469)
O Rone: "dar voz aos npc que nem o marvin das quest de classe", "uma fala pra cada evolução, uma frase de sabedoria pra começar e quando termina ele meio que dá uns parabéns do seu jeito" e "coloca voz no ferreiro".
- **No jogo:** `3d/voz_npc.js`. `VozNpc.abre('<npc>', '<fala>')` devolve a legenda para o começo do texto do `dialog()` e toca a fala; `VozNpc.forja(o)` é o comentário do Doran no refino. O texto da legenda vem de `3d/som/npcs.js`, então o que se lê é sempre o que ele diz.
- **Morvan:** `sab1` a `sab10` ao oferecer a provação da evolução N, `par1` a `par10` ao terminar, `falta1` a `falta3` quando ainda falta (1 e 2 em `evolucao.js`, 3 em `renascer.js`, 4 a 10 em `degraus.js`). As frases servem para os seis heróis e foram criadas para o jogo, não estão no livro. A frase própria de cada herói (`E.fala`) continua escrita logo abaixo.
- **Doran:** cumprimento, Herança e Ascensão (o texto que já existia) e o refino que deu certo, falhou ou quebrou. No refino ele comenta no máximo a cada 25 s; peça quebrada e +7 para cima, sempre.
- **Curandeiras, guias e Zaíra (461; o Rone: "Amigo já vai fazendo e colocando no ar"):** as nove que curam falam ao receber e depois de curar; o guia de cada cidade pergunta para onde, recebe quem chega pela primeira vez e deseja boa viagem; a Zaíra fala ao receber, na mesa de fusão e quando a fusão sai. Curandeiras dividem uma voz e guias duas (homem e mulher), com o tom de cada pessoa em `pessoa()` (`voz_npc.js`).
- **Quase todo mundo (469; o Rone: "Pode colocar as vozes de todos que acha"):** mais 57 pessoas, cada uma com voz própria: quem dá as missões da história, os nove mercadores, os mestres de desafio, o pessoal de serviço das cidades, da praia e do Sítio, os pregoeiros do Limiar, o Mórbio, o Orlo, a casa, o castelo e os cinco dos Capítulos (só frases do livro II). O Vigia Morvan também ganhou cumprimento.
  - **Sem mexer na janela de ninguém:** o `dialog()` passa o texto por `VozNpc.conversa(título, texto)`, que acha a pessoa pelo título na tabela `GENTE` (`3d/voz_npc.js`), põe a fala no começo e tira do texto a frase que a voz já disse (se a frase da janela mudar, a troca não acontece e nada quebra). Só na primeira janela da conversa: ir em "quantidade" e voltar não repete.
  - **Missão entregue:** `finish()` (`quests.js`) chama `VozNpc.grato(quem)`, e os oito que dão as missões da história agradecem (`grato1`).
  - **De fora de propósito:** os nove Amigos do Reino, porque são gente de verdade. Se o Rone quiser, dá para usar áudio dos próprios amigos.
  - **NPC novo:** uma linha em `NPCS` (`scripts/som/voz_npc.py`), outra em `GENTE`, e gravar com `fala <npc>` e `pronta <npc>` (os dois aceitam vários de uma vez).
- **Reprovado e refeito (31/12, 20:44):** o Rone ouviu a curandeira: "tudo o que tem acento eles não sabem falar direito", "a entonação ta horrível". Causa medida na gravação: um terço da voz era de uma americana, o Kokoro recebia ditongo e t/d chiado partidos em dois sons, e a sílaba forte do fim ("vo-CÊ") saía fraca, rouca e com a vogal errada. A **curandeira** foi regravada com outro programa livre, o **Supertonic 3** (o jeito está no topo do `voz_npc.py`), com acabamento leve.
  - **As 57 vozes da 469 estão caladas** (`SEGURA = true` em `3d/voz_npc.js`) até ele aprovar a curandeira. Aprovou: gravar todo mundo pelo Supertonic, publicar e pôr `SEGURA = false`.
  - **Lição:** o reconhecedor de fala entende a palavra mesmo mal dita, então não prova sotaque. Olhar a força, a voz limpa e a vogal (formantes) da sílaba com acento, e a melodia da frase. Não misturar voz estrangeira. As vozes dii e miro do Piper não podem em jogo vendido.
- **Regras:** a mesma fala não volta sozinha antes de 4 minutos; tocar na legenda repete; fechar a janela cala; usa o volume dos efeitos e abaixa a música enquanto fala. Cada mp3 (12 a 75 KB) só desce na hora. Sem som ou sem internet fica a legenda.
- **Gravar ou trocar uma fala:** `scripts/som/voz_npc.py` (o jeito está no topo dele): programa livre Kokoro, grátis. As falas cruas estão em `scripts/som/vozes/`. NPC novo é uma entrada em `NPCS`, com outra voz.
- **Lição:** o Kokoro engole palavra curta solta ("soltar.", "Eu vi.", "Cinza é"): conferir por transcrição e reescrever a frase, em vez de insistir na velocidade.
- **Testado** em WebKit no computador (844x390 e 1366x700), sem o servidor: as falas tocam na hora certa e o texto de cada janela foi conferido um por um; todas passaram por transcrição automática, também com som de celular. **Não testado** em iPhone, Android ou Mac de verdade, e ninguém ouviu dentro do jogo.

## Feito em 31/12: todos do mesmo tamanho na janela do grupo, e onde cada um está (versão 31/12 · 472)
O Rone, com a foto do Mac: "Ficou muito ruim olha o tamanho dos personagens, tem que ser uniforme igual ao primeiro só estavam muito pequenos agora ficou totalmente desigual". E: "ali fala onde ele está isso acontece pra todos pq é muito bom isso".
- **Seis vagas iguais, sempre**, cheias ou vazias, e **todos com a mesma altura de corpo** (pés ao alto da cabeça), em qualquer herói e forma. Asa, espinho, chapéu e arma não entram na conta: passam por trás do vizinho. A escala não muda quando alguém entra. No Mac ficam uns 40% maiores que na 452.
- `mira()` em `3d/grupo_tela.js` decide tudo. `TOPO` é a altura da cabeça de cada modelo; **herói novo precisa de uma linha ali**. `PASSA` é quanto o corpo mais largo pode sair da vaga. O arranjo da 456 (`mede`, vagas estreitas) saiu.
- **Onde está:** embaixo da barra de vida, o nome do lugar de todos, você também (`Grupo.mapa(x, z)`): verde no mesmo mapa que você, dourado em outro. Letra maior, quebra em duas linhas sem cortar, e as barras continuam na mesma altura. "perto" e a distância seguem só no painel do lado.
- O líder se destaca só pela coroa e a luz dourada no chão.
- **Conferido:** 1, 2, 3 e 6 pessoas com os seis heróis na maior forma, com e sem chapéu, em 1440×790 (Mac), 844 e 667 de largura (iPhone), e com dois jogadores de verdade em mapas diferentes. **Não testado:** iPhone e Mac de verdade.

## Feito em 31/12: grupos abertos, personagens maiores e a liderança que passa (versão 31/12 · 456)
O Rone: "Pode deixar eles maiores um pouco pra pegar mais a tela", "cria um botão pra tipo a pessoa ver se tem outros grupos solicitando pra outras masmorras", "Party para matar Boss, party pra eventos party pra matar o chefe da torre essas coisas".
- **Personagens maiores** (`3d/grupo_tela.js`): `mede()` desenha cada um pequeno, sozinho, e olha até onde vai de verdade (chapéu, asa, espinho); `mira()` faz o mais alto encher do nome até a barra de vida, todos na mesma escala, sem cortar. As vagas ficam estreitas. As listas viraram uma gaveta em cima da barra de baixo: fechada, o palco fica maior.
- **Grupos abertos:** na janela do grupo, botão "Grupos abertos". O líder toca em "Abrir" e escolhe para que é (Masmorras, Chefes, Torre e Abismo, Eventos, Caça e missões). Quem está on-line, em qualquer mapa, vê na lista com a figura do objetivo, o líder, o nível e as vagas, filtra por tipo e pede para entrar. O líder responde numa janela. Só gente de verdade.
  - `3d/grupo_fins.js` (novo) é o catálogo: lê chefes, guardiões e eventos de onde o jogo já os tem. **Chefe ou evento novo entra sozinho; masmorra nova precisa de uma linha em `DG`.**
  - Vai pela presença, sem mexer no servidor: `gb` = anúncio do líder, `gq` = pedido, `gy` = respostas (`3d/grupo.js`).
  - Sai da lista quando enche (6), quando o líder fecha ou sai do jogo, quando a masmorra começa ou depois de 40 minutos. Castelo e Guerra ficam de fora (são da guilda); na Batalha das Facções só entra quem é do mesmo lado; nível baixo demais aparece escrito e não deixa pedir.
  - Os pregoeiros da Central mostram "Ver 1 grupo aberto para cá" quando há um para aquela masmorra.
- **Liderança:** se o líder sai do jogo, depois de 1 minuto passa para o de maior nível (25 s se a pessoa ficou sozinha). Se ele voltar, volta como membro. `herdar()` em `grupo.js`.
- **Conferido com dois jogadores ao mesmo tempo:** abrir, ver, pedir, recusar, aceitar, grupo cheio, lado contrário, mapas diferentes (cidade e Torre), líder que sai. Janela com 1 e com 6, no tamanho do celular (844 e 667 de largura) e do computador. **Não testado:** iPhone, Mac e Android de verdade.
- **Clarão no teste:** com a janela aberta dentro da Torre, o navegador de teste às vezes pinta um quadro errado (fundo claro em oval). A lista de comandos mandada à placa é idêntica à do quadro certo: é defeito da placa simulada, não do jogo.
- **Para voltar atrás:** `git revert` do commit desta versão; nada mudou no servidor nem no personagem salvo.

## Feito em 31/12: achar os NPCs das cidades (parte 2 de "ir atrás")
O Rone: "Os npc de coisas nas cidades estão difíceis de achar, pra achar npc de telefporte das cidades ou pro limiar está difícil acho q a gente podia identificar mais".
- **Na tela:** dentro da cidade, uma placa "Viagem e Limiar", com a distância, fica no alto da tela enquanto o Guia de Viagem está à frente; um toque e o herói vai até ele. O Mórbio ganha a dele ("Limiar"), roxa, no dia em que está na cidade. No chão, em volta dos dois, um facho e um anel de luz (`guias` e `farol`, em `placas.js`). Loja, cura, forja, leilão e evolução têm o nome embaixo do ícone de longe.
- **No minimapa:** os dois aparecem maiores e, fora do círculo, ficam na beirada com uma seta para o lado certo; loja, cura e forja também cresceram.
- **No mapa grande:** ao abrir o mapa do mundo, uma lista ao lado mostra a cidade em que a pessoa está (ou a mais perto) com quem teleporta em primeiro lugar, depois loja, cura e forja; um toque e o herói vai. O mapa da cidade escreve o que cada um faz, e a lista é separada por função (`Placas.lista`).
- **Consertado junto:** no computador o mapa grande saía cortado em cima e dos lados, porque a conta não contava o zoom da tela (`zHud`, em `game3d.js`).
- **Imperio** (a foto "1. Limpar a Cidadela, pronto para receber!"): as sete etapas foram recebidas em teste, cada prêmio caiu na mochila uma vez, e cada coisa pedida leva ao lugar. Nada a consertar.
- **Testado** no WebKit do computador, nos dois tamanhos: a placa e o toque nas nove cidades (o herói para a uns 2,3 m do guia). **Não testado** em aparelho de verdade.
- **Para voltar atrás:** `git revert` dos commits desta parte e publicar.

## Feito em 31/12: parar ao lado do NPC, a provação no quadro Missões e o segundo botão da esquerda (versão 31/12 · 455)
O Rone, jogando a 450: "Faz o jogador parar perto dele também quando chega", "Tá indo pra perto da torre", "La na frente evolução coloquei na 2 e mandei seguir", "a quest dele não aparece aqui" (o quadro Missões) e "não sei é pra que serve esse segundo botão".
- **A causa da Torre:** na janela das dez formas o texto dizia "Fale com o Vigia Morvan", mas o botão "Ir agora" levava para a caçada. Agora ela mostra o que falta, cada coisa com o seu Caçar, e o botão "Ir até o Vigia Morvan" leva mesmo até ele (`provacao` e `ateMorvan`, em `degraus.js`).
- **Chegar:** o AUTO largava a 3 ou 4 m, de lado (a conversa só abre a menos de 3), e quem vinha de outro mapa nem parava: seguia para a missão da vez. Agora para a uns 2,4 m, de frente (`npcDoAlvo`, `alcanceNpc` e `chegouAlvo`, em `game3d.js`). E os dois moradores da Margem das Memórias que ficam ao lado da passagem mandavam o herói para outro mapa: consertado (`portaPerto` não vale quando o destino é uma pessoa).
- **Quadro Missões:** a provação em andamento, em qualquer evolução, fica no alto do quadro, com a contagem subindo; o toque vai atrás, e pronta leva de volta ao Morvan (`evo` e `evoVai`, em `quests.js`). No celular, uma linha só. Tocar numa missão de dentro da Torre ou do Limiar agora pergunta "Sair e ir".
- **Segundo botão da esquerda (Evolução):** abre direto a janela da evolução da vez. O desenho sumia com o botão ligado porque `#rail button.on` usava `background` e apagava o tamanho da imagem: ali só `background-color`.
- **Testado** no WebKit do computador: 61 de 61 NPCs dos mapas (ao lado, de frente e parado); o Morvan vindo da Cidadela, de Kharum, de Valdora, do Limiar, da Torre e montado; o quadro com a 3ª classe, o Grande Ciclo e a 5ª evolução, e a contagem subindo na caçada. **Não testado** em aparelho de verdade.

## Feito em 31/12: refino por peça, volta depois de ligação e cinco defeitos (versão 31/12 · 453)
O Rone: "Essas minhas armas estão com o mesmo refino e despertar", "Nenhuma notificação ou ligação deve fazer o jogo desligar", "ela fica por um tempo com aquela skill da evolução", "Robô anda pulando igual aos antigos", "O portal tá muito perto da tábua", "Ficou top o aviso da bolsa só deixa ele fora do mapa", e uma foto com pedaços cinza no ar em Campos Dourados.
- **Refino, estrelas e ascensão são de cada peça (`3d/pecas.js`, novo; LER O CABEÇALHO antes de mexer em equipamento).** Peça melhorada ganha um número no nome (`espinho_soberano__pk3f9a`) e fica sozinha; as comuns continuam empilhadas. Os saves antigos passam sozinhos na entrada: a que está no corpo fica com tudo (dois anéis iguais no corpo ficam os dois), sem nenhuma no corpo fica a da mochila, depois baú, Livro e sacola. As outras iguais viram comuns, que é o que elas eram.
  Quem mexer em equipamento usa: `Pecas.base(id)` (nome do tipo), `Pecas.tem(id)`, `Pecas.naBolsa(id)`, `Pecas.tira(id)` (a comum primeiro), `Pecas.separa(espaço)` ou `Pecas.propria(id)` antes de melhorar, `Pecas.guarda(id)` e `Pecas.devolve(registro)` para guardar uma peça inteira em outro lugar (Livro), `Pecas.LUGARES` para lugar novo. Troca, banca e leilão continuam levando a peça sem o refino, e agora avisam isso no botão. O servidor não mudou: recebe sempre o nome do tipo.
- **Ligação e notificação (`3d/volta.js`, novo).** O iPhone congela a página que vai para trás, e nenhum jogo de navegador consegue impedir. O que mudou: (1) a imagem 3D que o telefone toma volta sem recarregar e sem ligar o Modo leve (`Volta.refaz`: folhas dos heróis e fotos das árvores são refeitas; quem guardar desenho só na placa de vídeo põe a função dele ali); (2) se o iPhone fechar a página, ao abrir de novo entra sozinho no mesmo herói e lugar, com a caça automática ou a caminhada ligada, e na Torre e no Abismo no mesmo andar (marca `reino-volta`, vale 2 h; "Escolher outro herói" sai dela; três voltas seguidas sem firmar 25 s e ela desiste); (3) a conexão que morreu calada é trocada em 2,5 s; (4) música e som religam; (5) o dedo que estava no joystick é solto. Trocar de herói, sair da conta e a caça offline apagam a marca.
  **O que o iPhone não deixa:** jogar enquanto a tela está na ligação (o mundo espera), e tocar som antes do primeiro toque se ele tiver fechado a página. Nas masmorras (não na Torre), se ele fechar a página a volta é na porta, como sempre foi.
- **Cena de evolução:** "Ver a cena" termina e o herói volta ao corpo dele; luzes e cristais acabam com ela (`formas_cena.js`, `degraus.js`). "Ver no meu herói" continua 1 minuto e sai com outro toque.
- **Andar de pedra** (`criaturas.js`, `perna` e `queda`): Guardião do Eco, Sentinela sem Rosto, guardas da Torre e o Capataz da Mina têm coxa e canela, pé que fica no chão, quadril que desce no passo e pisada com som, poeira e tremor (só o Guardião e quem tiver `peso`). O passo anda junto com a distância.
- **Refúgio Suspenso:** `CGATE` foi para a beira da ilha e a tábua para o norte (de 3 m para 9 m; 7 m de quem lê). Os outros quadros foram medidos: nenhum tem portal a menos de 16 m.
- **Sacola caída:** o botão mora dentro da caixa do mapa, sempre do lado de fora dele.
- **Pedaços cinza:** era o tronco da bétula entre a câmera e o herói; o recorte redondo tirava só o meio. Tronco fino agora some inteiro (`LITT`, em `pintura3d.js`); a sombra e a copa ficam.
- **Testado** num WebKit de verdade, celular (844x390, 932x430, 667x331) e computador, com dois jogadores: migração de um save difícil (ataque e vida iguais antes e depois), refinar, despertar, herança, ascensão, quebrar, baú, Livro, leilão, banca, troca, sacola e desmontar; imagem 3D perdida e devolvida; página fechada caçando e na Torre; servidor mudo; a pé e no AUTO pelo portal novo. **Não testado:** ligação de verdade num iPhone, Mac e Android de verdade.
- **Para voltar atrás:** NÃO desfazer o commit do refino (os saves já têm os números). `LIGADO = false` em `pecas.js` e publicar: tudo volta a ser por tipo, com o melhor de cada um. O resto: `git checkout 4f4e019 -- <arquivo>`.

## Feito em 31/12: o grupo, as skins vistas por todos e os bots fora do mundo (versão 31/12 · 452)
O Rone: "As skin só os próprios usuários estão vendo e não os outos", "o tamanho do kravenox do lud tá bem maior", "Arruma os grupos no nossos padrões" ("toda área do grupo"), "o grupo tem que ser exatamente cmko estão vestidos", "Na torre [...] automaticamente todos do grupo são puxados pro novo andar", "Tira os bots do jogo só deixa bot assim no grup", "Do chat também".
- **Os outros veem a pessoa como ela está** (`3d/vestido.js`, novo): forma, skin, chapéu, traje, brilho da Irmandade, aura e rastro. O chapéu não chegava porque a chave `gr` da presença era usada duas vezes (chapéu e resposta do grupo): agora o chapéu vai em `go`. Aura, rastro e força do traje nem iam na presença: `au`, `rs`, `tk`. De perto os outros são o modelo 3D de verdade (5 no celular, 2 no modo leve, 12 no computador, o grupo primeiro); de longe, a foto, agora com a cor da skin.
- **Tamanho** (`tam` em `formas.js`): o Kravenox do nível 281 tinha 2,4 m ao lado de gente de 1,5 m. Agora ele e o Thornox vão de 1,55 a 1,75 m, a Seraphyne e a Mãe de 1,6 a 1,85 m, a Lyra e a Erya (crianças) de 1,5 a 1,8 m.
- **Janela do grupo nova** (`3d/grupo_tela.js`): a moldura de madeira e ouro, com o grupo de pé, lado a lado, ao vivo, cada um vestido como está. No mesmo visual: convite, pedido de masmorra, quem aceitou, sair, menu e perfil do jogador (`Grupo.janelinha`, `#dialog.madeira`), avisos de seguir e da Torre (`.seg-pedido`) e o painel do grupo durante o jogo (`Grupo.html`, no quadro de Missões).
- **Torre e Abismo:** quem é do grupo e está no andar de onde alguém avançou vai junto, 3 s depois, com o botão "Ficar aqui" (`ta` na presença, `tower.js` e `jogadores.js`). Vale lutando, no AUTO e com janela aberta. Voltar de andar não puxa; quem está em outro andar ou fora não é arrastado. Quem caiu e foi para a cidade acha "Ir até <amigo>" na porta (até um andar acima do mais alto em que já esteve).
- **Bots** (`3d/bots.js` refeito): saíram do mapa, do chat, do contador de on-line, dos recordes e do PvP. **O contador e os recordes caem mesmo: agora só tem gente.** Só dá para chamar bot na janela do grupo, para Mina, Cripta, Templo e Fendas; eles entram, lutam, apanham, resolvem a parte deles nos enigmas do Templo e saem. Contam na força dos monstros e na divisão do XP; o saque extra é só das pessoas (`run.grupo.g` = gente, `n` = gente + bots). Batem perto do que a pessoa bate (`Bots.mede`). Nenhuma missão, evento ou leilão dependia deles.
- **Masmorra em grupo:** "Montar o grupo e entrar" abre a mesma janela (`Grupo.montar`), para chamar gente ou completar com bots. Com gente, todos aceitam antes.
- **Servidor e contas não mudaram.** No personagem só segue `P.botsGrupo` (números dos bots chamados), que já existia.
- **Testado** num WebKit de verdade, com dois jogadores ao mesmo tempo (celular 844x390 e computador): skin e chapéu na tela do outro, convite, aceite, Mina com 1 e 5 bots até o chefe, Templo (Quatro Alavancas e Guardião), Fenda com duas pessoas e 3 bots, XP dividido, Torre do 81 ao 85 com recusa, volta, janela aberta e queda. **Não testado:** iPhone, Mac e Android de verdade.
- **Para voltar atrás:** `git checkout f663caf -- 3d` (é a 451, a de antes) e publicar.

## Feito em 31/12: o Livro guarda cartas, dá bônus por elas e tem o Rank de aventureiro (versão 31/12 · 451)
O Rone: "deixa guardar 1 de cada que nem no hat e aí inventa o nível de aventureiro igual no Rag rank a, b, c, d em diante pelo livro preenchido, e os móveis da casa sabe", "Cartas tem que dar bônus igual aos hat se guardar" (e "Exatamente" para os dois bônus) e "A carta quando a gente clica nela [...] hat, armadura, botas, luvas". No ar com o sim dele ("Pode ir fazendo tudo e já colocando no ar está autorizado tudo").
- **Guardar uma de cada carta (`3d/livro.js`, `guarda` e `tira`):** a carta sai da mochila e vai para o Livro; dá para tirar quando quiser, e volta a mesma (`P.livro.g = { carta: qual versão }`). Vai sempre a mais simples; Forte, Invocada ou Suprema só se for a única. Carta encaixada não sai da peça. Botões na ficha, em cima da lista (guardar de uma vez as que estão sobrando) e na mochila ("Pôr no Livro").
- **Os dois bônus das cartas, como nos chapéus:** ganhar dá **ataque e magia**, guardar dá **vida**, até **12% cada** com as 98. Peso: bicho comum 1, chefe e arcana 2, de Mestre 4 (somam 162); a curva (`curva`) faz as primeiras renderem mais: 10 cartas dão 2,5%, 30 dão 5,2%. Entra no `gBon` (`Livro.bonus`). Quem já tinha cartas ganha na hora.
  **Medido** do nível 40 ao 300 contra os bichos e chefes de cada nível: com 10 cartas, 2% menos golpes para derrubar; com as 98, 11% menos, e aguenta 12% mais. Nenhum monstro mudou.
- **Rank de aventureiro, de F a S+ (`RANKS`):** cada achado do Livro vale 1 ponto e cada peça guardada mais 1 (o Livro cheio dá uns 830). E 40, D 100, C 180, B 290, A 420, S 570, S+ 730. Cada rank soma +2% de XP, +2% de coroas e +1% de chance de achar item, e dá um título. A medalha aparece do lado do nome (a pessoa e os outros veem, `rk` na presença), no menu e no perfil do jogador, e na página Início, com os oito degraus.
  **Nomes criados para o jogo, não estão no livro:** Recruta, Viajante, Guia, Caça-tesouros, Elite do Reino, Líder de Expedição, Lenda Viva, Lenda Eterna. Medalhas feitas aqui: `scripts/medalhas_rank.py` (`3d/arte/ui/rank_*.webp`).
- **Móveis da casa no Livro:** aba nova com os 48, a foto de cada um, o que pede e o botão de fazer; contam para o rank. Título novo, também criado para o jogo: Casa Cheia. O Livro dos Móveis da Governanta e do menu abre esta aba. Os pontos de atributo por cômodo completo continuam como eram. O título Dono do Livro passou a pedir os móveis também (quem já tem fica com ele).
- **O lugar de cada carta:** etiqueta dourada com o desenho e o nome (Chapéu, Armadura, Luvas, Botas, Arma, Anel, Colar) na mochila, no Livro, no Manual, no leilão, na Zaíra e nos avisos (`Vida.chipLugar`, `lugarCarta`, `noLugar`). O botão continua dizendo o nome da peça; com dois anéis, diz Anel 1 e Anel 2.
- **Consertado no iPhone:** o desenho da carta passava por cima do nome e das etiquetas. A medida do desenho agora é tirada do espaço que sobrou (`cabeArte`). Na lista, o desenho também ficou preso na moldura (antes a altura dependia da ordem em que a imagem carregava), e os botões da ficha ficam sempre à vista, com o texto rolando por trás.
- **Testado** num WebKit de verdade (motor do iPhone, no computador), 844×390, 932×430 e 1366×700: `scripts/livro/t_guarda.js`, 26 conferências (livro antigo, guardar e tirar as 98, duelo, sair e voltar, teto, ranks, móveis, todas as fichas), o nome no mapa com outro jogador e o perfil. **Não testado:** iPhone, Mac e Android de verdade; o defeito da carta não apareceu no computador nem antes do conserto.
- **Parte 2, armas, armaduras e joias (versão 31/12 · 454):** cada uma pode ser guardada e tirada, como as cartas. Guardar armas dá até +4% de ataque e magia, armaduras até +4% de vida, joias até +4% de SP (`DA` e `curvaP`). Toda peça vale igual, do bicho pequeno ao chefe, para valer a pena caçar todos.
  A comum vai primeiro. A melhorada só vai se for a única e só pelo botão dela (o "guardar as N" pula), e volta com o mesmo refino, estrelas e ascensão: `P.livro.g[id]` guarda o registro inteiro do `Pecas.guarda` e devolve com `Pecas.devolve` (`3d/pecas.js`). A que está no corpo não sai. Teste: `t_guarda.js`, 57 conferências no celular e no computador.
- **Para voltar atrás:** `git revert` deste commit e publicar. As cartas guardadas ficam em `P.livro.g`: **antes de voltar, devolver para a mochila** (sem isso elas somem da vista, mas continuam salvas).

## Feito em 31/12: ir atrás da missão, do bicho e do item (versão 31/12 · 450)
O Rone, na conversa do Vigia Morvan: "To fazendo a quest podia clicar ali no traga 5 lascas e ir atrás né", "Tá vendo não tem um c seguir"; no Bestiário: "Não sei onde ir achar ele"; e "Não sei se é o Morvan que faz lra todo mundo se for já ajeita pra todos". O exemplo dele de como tem que ser é a janela do Rivas ("Tá vendo aqui vai").
- **Tudo mora em `3d/ir_atras.js`.** `IrAtras.de(pedido)` responde onde fica e como chegar; `IrAtras.linhas(L)` desenha as tarefas: a feita com o ✓, a que falta é o próprio botão (retrato, lugar, contagem e "Caçar", "Ir" ou "Ver"). **Lista nova de tarefas em qualquer conversa: usar `IrAtras.linhas`.**
- **Onde vale:** Morvan (2ª e 3ª classe em `evolucao.js`, da 4ª à 10ª evolução em `degraus.js`, Grande Ciclo em `renascer.js`), todos os desafios (`desafios.js`) e a janela Amigos do Reino (`Desafios.caminho(d, linha)`), a conversa de quem deu a missão (`Quests.lembra` põe o que falta no fim da conversa), o Diário (cada tarefa), o Quadro de Caça e o Bestiário (botão ao lado do lugar, para todo bicho que tem lugar).
- **A provação do Morvan entrou no Diário de Missões** (ele procurou lá e não estava). Não é missão do `quests.js`: `Diario` cola ela por cima da lista (`cola`), com os dados de `Evo.diario()`.
- **Torre:** o caminho parava a quatro passos da porta. Agora anda até lá, entra no andar liberado que tem mais daquele bicho (e que combina com o nível) e liga a caça. Quem ainda não abriu o caminho escolhe entre subir sozinho, andar por andar, ou por conta própria. A janela da porta mostra primeiro o andar do que a missão pede. O lugar diz os andares ("do 11º ao 50º").
- **Quem está no Limiar, numa masmorra ou em casa** recebe a pergunta "Sair e ir".
- **Consertado junto:** o cartão do Grande Ciclo, quando só faltavam os chefes, dava erro ao tocar (`MVP` ali dentro é o número 10); mandar caçar um bicho que estava logo ali fora, com o herói na cidade, não fazia nada.
- **Testado** num WebKit de verdade, no computador: a mesma janela que ele mandou (25/40), com mouse, até a contagem subir; as dez evoluções com os seis heróis; 211 linhas dos desafios; os 175 passos das 117 missões; os 81 bichos do Bestiário; a subida do 1º ao 5º andar sozinho. **Não testado:** iPhone, Mac e Android de verdade.
- **Para voltar atrás:** `git revert` deste commit e publicar. Servidor e contas não mudaram.

## Feito em 31/12: a janela Amigos do Reino (versões 31/12 · 448 e 449)
O Rone, com a foto da janela no iPhone: "Lugar bom pra vc dar aquele trato é deixar lindo". No ar com o sim dele ("Pode ir fazendo tudo e já colocando no ar está autorizado tudo").
- **Onde:** `3d/amigos.js` (só o desenho). Missões, prêmios e progresso continuam em `3d/desafios.js`, e nada deles mudou.
- **A lista:** no alto, as 8 peças da Irmandade Eterna (acesas as que a pessoa tem) e o que ganha vestindo mais; embaixo, um cartão para cada um dos nove amigos: retrato (o mesmo da conversa) na cidade dele, onde mora, a etapa e a porcentagem, e a peça que dá. Quem tem prêmio pronto brilha.
- **A página do amigo:** a figura dele grande, a fala, o botão de ir até lá, a peça com os números e as sete etapas; a etapa aberta mostra cada bicho e item com o botão Caçar, e o prêmio. Falar com o amigo de perto abre a mesma página. O prêmio do Balhulk continua segredo.
- **O caso do Rivas:** a lista só contava etapas **terminadas**, e dizia "ainda não começou" com a caçada andando. O quadro Missões mostrava um dos três desafios dele ("Senhor das Dunas", lista `zahir`), que não aparecia nos Amigos. Agora a lista mostra a etapa andando, com "Caçando agora", e os três desafios estão na página dele.
- **Se a janela nova der erro**, o jogo abre a antiga sozinho (`nova()`, em `desafios.js`). Os outros mestres (Ivanna, Vex, Teodor, Severo, Oren, Brígida) continuam na conversa de antes.
- **Amigo novo:** a linha dele em `AMIGOS` (`desafios.js`) e a dele em `CASA` (`amigos.js`).
- **Testado:** `scripts/amigos/simula.js` (as 63 etapas, do começo ao prêmio, com os dados do jogo) e as telas num Chrome de verdade, nos tamanhos de iPhone (932×430, 844×340, 667×331) e de computador (1366×768, 1440×820), por uma página parada que o próprio `simula.js` faz (`node scripts/amigos/simula.js <pasta>`): o navegador daqui não mostra 3D. Num navegador com 3D, `#amigos` no fim do endereço do jogo abre a janela sem entrar, com progresso de mentira que não é guardado. **Não testado:** dentro do jogo, com uma conta de verdade, e em iPhone, Mac e Android.
- **Para voltar atrás:** `LIGADA = false` em `3d/amigos.js` e publicar: volta a janela antiga.

## Feito em 31/12: o Verme Colossal em domingo separado das Facções (versão 31/12 · 447, v592)
Os dois caíam sempre no mesmo domingo, às 20h. O Rone disse "Sim" a separar.
- **Agora:** Batalha das Facções em 03/01, 17/01, 31/01..., das 20h às 22h (não mudou; é o ciclo do servidor). **Verme Colossal em 10/01, 24/01, 07/02..., das 20h às 22h.** Um domingo de cada.
- **`3d/verme.js`:** a conta sai de `REF` (10/01/2027). O nome do ciclo (`cicloId`, gravado em `P.vermeCiclo` e `P.vermeDmg.w`) passou de número para data (`2027-1-10`): assim ninguém que ainda estivesse na versão velha em 03/01 fica sem o prêmio de 10/01. Prêmio é dado na hora, então nada do que já foi ganho mudou.
- A agenda, o aviso de 5 minutos, o painel 👑 e a fala do Fundo leem a data do próprio `verme.js`: mudaram sozinhos. **Para mudar de novo:** só o `REF`, conferindo `Faccoes` e o servidor (`FAC_INICIO`).
- **Testado** num WebKit de verdade, no computador, com o relógio simulado: em 03/01 ele não acorda nem avisa; em 10/01 avisa 5 minutos antes, acorda, cai, paga o prêmio uma vez (também para quem tinha o ciclo velho gravado) e não volta na mesma noite; em 24/01 acorda de novo; dez semanas sem os dois baterem. **Não testado:** iPhone, Mac e Android de verdade.

## Feito em 28/12: a Agenda de eventos (versão 28/12 · 446, v591)
O Rone: "Vc precisa criar uma agenda de eventos" e "Nessa agenda te os eventos da guild q acontecem. Todos os dias". No ar com o sim dele ("Pode ir fazendo tudo e já colocando no ar está autorizado tudo").
- **Onde:** botão do relógio dourado na barra de cima, entre a coroa e o diamante (`btn-agenda`, ícone por `scripts/icone_agenda.py`). Também abre pelo painel da Guilda (aba Castelo) e pela Presença. Fica com o "!" enquanto um evento de hora marcada acontece e a pessoa ainda não olhou.
- **Três abas (`3d/agenda.js`):** *Agora* (o que está acontecendo, o próximo de cada evento e quanto falta, o que dura o dia inteiro e o que é de toda hora), *Semana* (sete dias lado a lado; tocar num evento mostra quando, onde, como chegar, o que se faz e o botão Ir para lá) e *Guilda* (dia por dia; quem não tem guilda vê os eventos e o botão para entrar ou criar uma).
- **Nenhum horário mora na agenda.** Cada evento diz os seus em `ocasioes(de, até)`, no próprio arquivo, com as mesmas constantes que ele usa para abrir. Mudou a hora lá, a agenda muda sozinha. **Evento novo:** escrever a `ocasioes()` dele e pôr uma linha em `TIPOS`.
- **A hora mostrada é a do relógio do jogador.** Primeiro Silêncio, Invasão e Facções vêm da hora do servidor (Brasília) e são convertidos; os outros abrem pelo relógio do aparelho. Relógio mais de 5 minutos errado: a agenda avisa.
- **Textos corrigidos:** o sábado da Torre é do **Primeiro Silêncio** (o castelo, os trajes, a jornada, o Despertar e as falas ainda diziam Kravenox); o aviso da brincadeira dizia "até 20h30" (é 21h30); a Chuva de Estrelas dizia 20 minutos (são 5). Nenhum horário mudou.
- **Para o Rone decidir:** (1) ~~Verme e Facções no mesmo domingo~~ resolvido na 447, acima; (2) sábado não tem evento só da guilda, de propósito: era a noite de subir a Torre; (3) Devorador, Guerra, Verme e castelo abrem pelo relógio do aparelho: quem joga em outro fuso entra em outra hora; (4) as entradas da semana das masmorras e as tarefas da semana voltam no domingo às 21h (meia-noite de Londres), e o jogo escreve "segunda-feira".
- **Testado** num WebKit de verdade, no computador, com o servidor local: três semanas minuto a minuto, em Brasília e em Lisboa, a agenda igual ao que cada evento faz, sem nenhuma diferença (`scripts/teste/agenda.js`); os dez botões de ir; com e sem guilda; 667×331, 844×390 e 1366×700. **Não testado:** iPhone, Mac e Android de verdade.
- **Para voltar atrás:** tirar a linha de `agenda.js` do `3d/index.html` e publicar. Servidor e contas não mudaram.

## Feito em 28/12: os defeitos que restavam (versões 28/12 · 444 e 445, v589 e v590)
O Rone: "Titans todos os bugs ne". No ar com o sim dele ("Pode ir fazendo tudo e já colocando no ar está autorizado tudo").
- **Círculo vermelho dos chefes (`3d/chefes.js`):** ele andava dentro do `ai()`, que roda uma vez para **cada** mini-chefe que o aparelho controla. Quem jogava sozinho controla os 8 do mapa: um círculo de 1,2 s estourava em **0,17 s**, sem tempo de sair. Quem não controlava nenhum via o círculo sumir **sem acertar**.
  Agora anda uma vez por passo do jogo, em qualquer aparelho (`corre`, chamado no `update`). Vale para os mini-chefes, os quatro MVPs, o **Devorador** (Tempestade, Onda, Mergulho), o **Caos** dos Capítulos e a fortaleza. Medido com dois jogadores: 1,2 s para os dois, um golpe só por círculo.
  O último dado do `Chefes.aviso(x, z, raio, tempo, golpe, bicho)` agora é o bicho que bate: se ele cai, o círculo sai do chão. O `true` da 440 não existe mais.
  **Muda a dificuldade:** o Devorador ficou mais difícil para quem escapava; os mini-chefes e MVPs, mais justos para quem joga sozinho.
- **Atualização que misturava versões (`scripts/site/sw_modelo.js`):** a suspeita anotada em 27/12 era real. Repetida num WebKit de verdade: o site ainda entregava um arquivo velho, o aparelho guardava com o nome do novo e ficava misturado até aquele arquivo mudar outra vez.
  Agora nada é guardado sem conferir a impressão digital (também a `lista.json`). Veio o errado: tenta mais duas vezes, com outro endereço (1,5 s e 4 s); não veio o certo, a versão nova não entra, o jogo abre inteiro na antiga e procura de novo em 2 min.
  Na chegada de cada versão confere também o que já está guardado, então aparelho que já estava misturado se conserta sozinho. A tela "Atualizando" não espera mais os 45 s quando a versão não entra.
  E, se a versão nova chega **enquanto a página carrega**, ela abre de novo no fim (`__trocouSW`, `3d/index.html`).
- **Achados na volta pelo jogo, consertados:** quem entrava na água montado nadava em cima da ave (`nado.js` chamava `Montaria.desce`, que não existe); à noite, o céu nunca trocava para a lista da noite nem a sombra dos bichos clareava, e a borda do Ninho não escurecia (`DAY` não existe fora do laço: é `LASTDAY`);
  a tela não tremia na badalada do Sétimo Sino e no Grito do Vazio (`shake` não existe: é `TREMOR`); todo evento surpresa aparecia verde, também a invasão (`cor` repetida em `eventos.js`); o brilho ao pegar o objeto da festa nunca saía (`festas.js`). Na 445: "os conchas da sorte escondidos" virou "as conchas da sorte escondidas" na Presença e no aviso da festa (`fem`, em `festas.js`).
- **Conferido sem achar defeito:** conversas dos 80 NPCs, janelas da barra botão por botão (nível 60 e 200, mochila com todos os itens), as 126 habilidades dos seis heróis, 142 lugares do mapa, Minas, Cripta, Templo, as três Fendas, os cinco Capítulos, Torre (1, 45, 90, topo, Abismo) lutando lá dentro (no Templo, no Fliperama e na fortaleza, só entrar e sair), caça automática em quatro mapas, sair e entrar de novo, 78 missões e as quedas de todos os bichos.
- **Visto e deixado:** cair de andar nas Catacumbas devia escurecer a tela (`blackout` nunca foi escrito); só falta o efeito, a queda funciona.
- **Não testado:** iPhone, Mac e Android de verdade. **"Minha conta tá dando errados":** nada novo que explique (usuário com espaço no fim ou maiúscula entra normal).
- **Para voltar atrás:** `git revert` deste commit e publicar. Servidor e contas não mudaram.

## ABERTA em 27/12: a invasão da fortaleza, todo sábado às 21h (pronta na 441; aberta na 442 às 20h; passou para as 21h na 443, v588)
O Rone: "Pra que no final todos possam invadir" e, sobre a hora, "Todo sábado às 20h" e depois "Passa para 21h" (28/12). **A primeira é em 02/01/2027.** Está em `CONF` (`modo: 'dia'`, `dias: [{ dia: 6, h: 21 }]`), em `3d/carmesim_invasao.js`.
- **A hora** é a de Brasília e vem do servidor (`Net.dif`), não do aparelho: quem está em outro fuso, ou com o relógio errado, entra junto. Quem está em outro fuso lê também a hora do relógio dele. Dura 30 minutos; vencida ou não, só volta no sábado seguinte.
- **Onde está escrito:** a placa do portal (`DG[0].placa`, novo em `central.js`), o Guarda do Portal, a chegada ao Abismo (`S.recado`), o quadro no alto da tela lá dentro e os avisos de 15, 5 e 1 minuto. Trocando a hora no `CONF`, todos esses mudam sozinhos.
- **Por que 21h:** às 20h de sábado já desce o Primeiro Silêncio na Torre (até as 2h, cai uma vez por semana para todos), e quem estivesse na invasão podia perder a queda dele. O Primeiro Silêncio continua às 20h. As brincadeiras do castelo, também às 21h, são só de segunda a sexta; o Devorador é às 22h.
- **Conferido com o relógio simulado:** três semanas de segundo em segundo, em 5 fusos e com o relógio do aparelho errado em 3 h e em 1h30; e no jogo: avisos de 15, 5 e 1 minuto, começo, fim, outro dia, vitória antes da hora e o sábado seguinte. Na 443, refeito para a hora nova: às 20h fica fechada e sem aviso, às 21h abre.
- **Para trancar de novo ou mudar o jeito**, mexer só no `CONF` e publicar com aviso novo:
  - trancar: `modo: null` (nada aparece no jogo).
  - dia marcado: `modo: 'dia'` e `dias: [{ dia: 6, h: 21 }]` (toda semana; 0 = domingo) ou `[{ data: '2027-01-02', h: 20, m: 0 }]` (uma vez). Hora de Brasília. Avisa a todos 15, 5 e 1 minuto antes.
  - juntar gente: `modo: 'gente'` e `minimo: 5`. Com esse tanto de pessoas no Abismo Carmesim, chama o Reino inteiro e começa em 1 minuto.
- **Como é:** 30 minutos, a mesma vida para todos (mora no servidor, sem mudar o servidor: `dg:cata:*C<hora>:g|p|b:0:chefe`). 1) 160 guardas do chão: a parede da ponte e depois a meia-lua; 2) o portão, com flechas e essência fervendo; 3) o Comandante da Corporação. Caiu, a passagem até o cristal abre por 4 minutos. O cristal pulsa e não quebra (no livro só racha quando Kravenox acorda).
- **Quanto cada um vale:** a conta é em "braços" (`FORCA`, medida no simulador de `scripts/teste/balanco`): no máximo 1 por segundo por pessoa, no mínimo 0,35 para quem está batendo. A vida acompanha quanta gente está lá, nunca menos que `minimo`. Um sozinho, no máximo dele, levaria 34 minutos: não dá.
- **Prêmio** (um grande por dia, `P.carm`): coroas e XP como os do Devorador, fragmentos e título « Invasor do Carmesim »; encostar no cristal dá mais 3 Fragmentos do Cisma. Cair não custa nada. O AUTO luta, anda de uma parte para a outra e volta sozinho depois de cair.
- **Também na 441:** o chão de dentro da fortaleza aparecia preto (a laje não se repetia); agora aparece inteiro.
- **Testado** com o servidor local: do começo ao fim com 12 jogadores (10 de mentira, por programa), a guarda com 42, os dois jeitos de abrir, chegar atrasado, sair e voltar, cair no AUTO, vencer, perder pelo tempo, a fortaleza fechando com gente dentro; níveis 10, 20, 40, 150 e 200. Com 42 pessoas pesa o mesmo que a Vila de Solmira no mesmo navegador. **Não testado:** 42 pessoas de verdade, iPhone, Mac e Android.

## Feito em 27/12: a fortaleza do Abismo Carmesim, com 200 guardas (versão 27/12 · 439, v584)
O Rone: "onde fica o cristal carmesim deveria ser fechado por uns 200 guardas", "É uma grande corporação", "Pra que no final todos possam invadir", "deixa de um jeito meio que intransponível". No ar com o sim dele ("está autorizado tudo"). **Fechada durante a semana; todo sábado às 21h tem a invasão (seção acima).**
- **Onde:** portal novo no Limiar, na rua do meio, lado leste (96, 4), para todos os níveis. Quem cuida dele é um guarda da própria Corporação. Zona `carmesim`, fora do mapa (x 3800, z 800). **Não é o Abismo par da Torre** (`abismo`, `abfundo`).
- **O lugar:** o cristal negro do livro I, remontado dos pedaços e preso por garras, no meio de uma muralha; em volta, um abismo aceso; uma ponte só, ao sul. O lado de fora é livre, e ninguém ataca lá.
- **Os 200 (`POSTOS`, em `3d/carmesim.js`):** 64 na parede de escudos, 12 na ponte, 70 na beira do abismo, 40 arqueiros na muralha, 14 no portão (dois são capitães). Quem pisa na ponte dispara o alarme: a tropa baixa as lanças, os arqueiros atiram onde o chão acende e, depois de 11 s, a chuva cobre a ponte inteira. O dano é uma parte da vida de quem leva: nível 5 e nível 300 caem igual, em menos de 10 s.
- **Os 8 da frente são de verdade:** dá para bater e derrubar, mas outro toma o lugar em 2,6 s. Não dão XP nem item, e o AUTO não mira neles. Passar não dá: `bloq` fecha tudo, também para pulo e habilidade.
- **Cair não custa nada:** `morreu` e `volta` devolvem para o lado de fora com a vida cheia, sem perder XP nem sacola.
- **Peso:** os de perto são cópias da pose (um desenho por pose); os de longe são fotos do próprio guarda, tiradas de 8 lados na entrada, num desenho só. No mesmo navegador de teste: chegada 53 desenhos e 138 mil triângulos, parede de escudos com alarme 51 e 304 mil; Limiar 127 e 296 mil; Solmira 318 e 752 mil.
- **Arquivos:** `3d/carmesim_cena.js` (cenário, tropa, fachada do portal), `3d/carmesim.js` (regras). Ganchos: `blocked` (`f.bloq`), `onDeath` (`morreu`), `updatePlayer` (`Carmesim.volta`), `auto.js` (`d.guarda`), `central.js`, `guardiao_limiar.js`, `povo3d.js`, `limiar_ilha.js` (a rua do meio só vai até o fim do lado que tem porta).
- **Acerto na 440 (v585): as flechas.** Os círculos do chão (`Chefes.aviso`) só andavam em quem controla um mini-chefe do mapa (o servidor escolhe quem); para os outros o círculo sumia sem acertar. Agora `aviso(..., true)` põe o círculo numa lista solta, que anda sempre, e a fortaleza usa essa. **(Refeito na 444, ver acima.)** **O mesmo defeito valia para os golpes de círculo do Devorador e para um dos Capítulos** (chamam `Chefes.aviso` sem o `true`): não mexi, porque muda a dificuldade deles; o Rone decide.
- **Falta o Rone decidir:** o nome da corporação (está "a Corporação").
- **Testado** num WebKit de verdade, no computador, com o servidor local: 844×390 e 1366×700; níveis 5, 150 e 300; avanço e as 29 habilidades contra os escudos; dois jogadores ao mesmo tempo; sair pelo arco e pelo botão; fechar o jogo lá dentro e voltar (acorda na frente do portal); e o chão inteiro conferido ponto a ponto. **Não testado:** iPhone, Mac e Android de verdade.
- **Para voltar atrás:** tirar as linhas de `carmesim_cena.js` e `carmesim.js` de `3d/index.html` e publicar. O portal some junto. Servidor e contas não mudaram.

## Feito em 27/12: o nome em cada item da mochila e do baú (versão 27/12 · 438, v583)
O Rone, com foto da mochila no Mac (ainda a versão de antes da 436): "Olha como t ruim antes eh sabia o que quer cada coisa agora é tudo bagunça". No ar com o sim dele ("está autorizado tudo").
- **O que tinha se perdido:** até 26/12 cada espaço do herói dizia o que era ("Arma", o nome da peça ou "vazio"); na mochila em tela cheia ficou só o desenho, e a grade de itens nunca teve nome (só ao parar o mouse em cima).
- **`3d/mochila.js`:** todo item tem o nome escrito, inteiro, sem reticências: embaixo do desenho no computador, ao lado no celular (dois por fila, cabe mais). A peça mostra o refino (+7), e a carta não repete a palavra "Carta" (função `nome(id)`). Os oito espaços do herói voltaram a dizer o que são.
- **Baú da casa:** igual (`3d/casa.js`, `3d/style3d.css`).
- **Por que ele não viu a 436:** a foto é de quatro minutos depois da publicação, e o jogo aberto só procurava versão nova a cada 5 minutos. Além disso, o anúncio "Saiu uma atualização" passava **escondido atrás** da mochila e das outras janelas de tela cheia, em 3 segundos. Agora procura a cada 2 minutos (`3d/index.html`) e o anúncio espera a janela fechar (`cobre()`, `3d/anuncio.js`; vale para todos os anúncios). Quem abriu o jogo sem o guardador (1ª visita ou recarga forçada) também passa a ser avisado na hora. Recarregar normal já trazia a versão nova: conferido.
- **Testado** num WebKit de verdade, no computador, com o servidor local: 1366×700, 844×390 e 667×331; as 202 peças e as 329 cartas, todas com o nome inteiro; e uma cópia do site trocando de versão com o jogo aberto. **Não testado:** iPhone, Mac e Chrome de verdade.
- **Para voltar atrás:** `git checkout 47818fd -- 3d/mochila.js 3d/casa.js 3d/anuncio.js` e publicar.

## Feito em 27/12: a pergunta na frente das janelas, e o personagem da conversa sem tampar as letras (versão 27/12 · 437, v582)
O Rone, jogando: "Quando a gente vai exolihe uma skill deveria subirá a janela em qual barra vai colocar e tá aparecendo por baixo" e, com foto do Mac da conversa com a Mestra Odete, "Tá támpando as letras".
- **Pergunta por baixo:** o `#dialog` estava na camada 35 e a janela de habilidades na 40, desde 04/12. Na mochila era pior: ela fica presa no `body` (95) e o `#dialog` mora dentro do `#hud` (2), então "Pôr no atalho", "Trocar", "Abrir banca" e o pergaminho de reset abriam escondidos, com o herói travado.
- **Conserto para todas as janelas** (`dialogoNaFrente()`, `game3d.js`, e `style3d.css`): o `#dialog` passou para 48; com uma tela cheia aberta, o `#hud` sobe (`body.dlg-cima`, 98) e só a pergunta aparece. Com janela atrás, a pergunta ganha fundo cheio e o resto escurece (`#dialog.sobre`).
- **Figura da conversa** (`retratos.js`): era medida em pixel da tela dentro do `#hud`, que tem zoom (120% ou 135% no computador), e ia parar em cima do texto. Agora mede na régua do próprio `#hud`, acha onde o desenho começa e acaba, e põe a figura ao lado da janela, as duas juntas no meio da tela. Ela fica atrás da janela (camada 47): não tem como cobrir letra. Em tela muito estreita ela encolhe, e some se não couber.
- **"Bem-vinda, Oreuido":** o gênero vem do herói (Kravenox e Thornox, "Bem-vindo"; Lyra, Seraphyne, Erya e Mãe, "Bem-vinda"). Não achei erro; ao entrar, o jogo agora confere de novo pelo herói, para personagem antigo.
- **Testado** num WebKit de verdade, no computador, com o servidor local: habilidade e poção postas na barra pelos botões, cancelar, resetar, trocar, banca, e um convite com 11 janelas abertas, uma por uma; a figura em 667×331, 844×390, 932×430, 960×620 e 1440×790, nas escalas de tela do jogo, com texto curto e comprido. **Não testado:** iPhone, Mac e Chrome de verdade.
- **Para voltar atrás:** `git checkout 57c1db5 -- 3d/game3d.js 3d/retratos.js 3d/style3d.css` e publicar. Servidor e contas não mudaram.

## Feito em 27/12: a mochila em partes, com aba só de armas (versão 27/12 · 436, v581)
O Rone, com a foto da mochila no Mac: "Deveria ter separada o de materiais e aromas e pers" (lido como armas e pets; ele ainda não confirmou essa leitura). No ar com o sim dele ("Pode ir fazendo tudo e já colocando no ar está autorizado tudo").
- **`3d/mochila.js`, lista `PARTES` e função `parte(id)`:** cada item mora em **uma parte só**: Armas, Roupas (e joias), Cartas, Usáveis, Mascotes (iscas e a Valtrion), Material, Sítio e Missão. Os 726 itens do jogo foram conferidos: nenhum de fora, nenhum em duas. Item novo de tipo desconhecido cai em Material.
- **Abas:** são as mesmas partes (a antiga Equip. virou Armas e Roupas). A aba Missão continua mostrando também o que as missões pedem agora, sem tirar da parte de cada um. A comida saiu do Sítio e ficou só em Usáveis; a Valtrion saiu de Usáveis e foi para Mascotes.
- **Aba Tudo:** uma parte embaixo da outra, com ícone, nome e quantos são; o nome fica preso no alto enquanto se rola. Quem toca num espaço do herói vê peças e cartas separadas do mesmo jeito.
- **Tela estreita (celular e janela pequena):** cinco abas em cima e quatro embaixo, todas à vista.
- **Baú da casa (`3d/casa.js`):** mesmas abas e partes; "Guardar tudo de…" passou a valer para Mascotes e Missão também. **Trocar e Abrir banca:** a lista vem na mesma ordem. O Leilão já era separado e não mudou.
- **Ícones** `inv_armas` e `inv_roupas`: `scripts/icones_mochila.py`, com peças que o jogo já tem.
- **Nada do que as pessoas têm mudou:** é só o jeito de mostrar. Servidor e salvamento não mudaram.
- **Testado** num WebKit de verdade, no computador, com o servidor local: 1366×700, 844×390, 667×331 e em pé (aparece "Vire o celular"); mochila cheia, quase vazia e vazia; vestir e tirar; guardar e pegar cada parte no baú, com a soma igual no fim. **Não testado:** iPhone e Android de verdade.
- **Para voltar atrás:** `git checkout f544747 -- 3d/mochila.js 3d/vida.js 3d/casa.js 3d/game3d.js 3d/style3d.css` e publicar (se outro trabalho tiver mexido nesses arquivos depois, desfazer só este commit com `git revert`).

## Feito em 27/12: trocar de personagem à vista, e o painel ☰ inteiro no celular (versão 27/12 · 435, v580)
O Rone, jogando no iPhone: "Onde eu saio pra abrir outro jogador" e, quando indiquei a Ajuda, "Sabe que não tem esse botão né". Ele tinha razão.
- **O motivo:** no celular deitado, o painel ☰ era mais alto que a tela e não rolava. A última fila (Ajuda e Livro dos Móveis) ficava cortada, e "Trocar de personagem" só existia dentro da Ajuda.
- **`3d/barra.js`:** "Trocar de personagem" é a primeira coisa do painel, numa faixa só dela (`btn-heroi`, ícone `arte/ui/btn_heroi.webp`, feito aqui por `scripts/icone_trocar.py` com as fotos dos heróis). Continua também na Ajuda. Dentro de masmorra pergunta antes, porque na volta a pessoa aparece do lado de fora.
- **Painel:** no celular deitado, seis por fila e mais largo: cabe tudo até 331 px de altura, e rola se um dia não couber. Só é refeito quando muda (antes, a cada 1,5 s, piscava os ícones e podia engolir o toque).
- **`3d/contas.js`, `trocar()`:** mostra "Salvando…" e não espera mais de 8 s pelo servidor (antes ficava até 30 s parado, sem dizer nada). Se o envio não chegar, a cópia do aparelho sobe na volta (`_b`, `nuvem.js`).
- **O "Minha conta tá dando errados" dele, ao criar personagem:** caminho feito inteiro na tela nova, com conta de nenhuma, uma e duas vagas usadas (cria e entra) e com as três cheias (avisa que é preciso apagar um): **nenhum defeito achado**. A única mensagem do jogo com essa palavra é a da senha: "Usuário ou senha errados." Falta ele dizer se era essa.
- **Testado** num WebKit de verdade, no computador, com o servidor local: 844×390, 932×371, 667×331 e 1366×700; servidor que não responde (voltou em 8 s, nada se perdeu). **Não testado:** iPhone e Android de verdade.
- **Para voltar atrás:** `git checkout fbc19a7 -- 3d/barra.js 3d/contas.js 3d/style3d.css` e publicar. Servidor e contas não mudaram.

## Feito em 27/12: missões que dão equipamento, e a história que parava em "A queda" (versão 27/12 · 434, v579)
Era o item 3 da FILA. O Rone, em 26/12, no pedido do Manual: "tem que ser aventura o jogo, dropei a bota vou atrás da capa, quem derruba a carta opa marca e aí vai atrás [...] cria quest secundárias que dão equipes mas lembre se tem que o manual com tudo isso pra ela caçar e ler". Em 27/12: "Termina e faz tudo". No ar com o sim dele.
- **`3d/encomendas.js` (novo), explicado em `scripts/missoes/LEIAME.md`:** 26 missões secundárias, do nível 2 ao 280, uma vez cada. Cada uma dá uma peça que já existe, com a história daquela peça. Praia, Vale (secundárias), Cidade Submersa, Rio, Catacumbas, Fendas e Capítulos não tinham nenhuma que desse equipamento.
  Aster, a Velha, o Bibliotecário, a Mulher sem Rosto e Liora ganharam uma quinta missão. Os pedidos e as falas foram **criados para o jogo, não estão no livro**, e não usam aspas para não parecer frase dele.
- **Não dão o conjunto inteiro** (só o de Couro, do começo do jogo, fecha com missões): na entrega, a janela mostra a peça, quantas do conjunto a pessoa tem, qual outra vem de missão e qual tem de ser caçada, com o botão que marca e leva.
- **Manual do Caçador, aba nova Missões:** por faixa de nível, com quem pede, onde, o que fazer, o que dá e o botão que leva. Entram também as secundárias antigas e as da história e escondidas que dão peça (50 ao todo). A ficha da peça, no Manual e no Livro do Colecionador, também diz a missão.
- **Achado e consertado: a história parava em "A queda".** Duas missões escondidas tinham os mesmos nomes por dentro (h1 e h2) de "A queda" e "Raízes que pendem do nada". Quem terminava o Vale via no lugar delas "O anel engolido", e a Ilene não recebia ninguém. As escondidas agora são `oc1` e `oc2`; o `migrate()` do `quests.js` separa as duas uma vez só, sem tirar nada de ninguém.
- **Consertado junto:** quem chega a um portal da Central andando agora também vê a missão de quem cuida dele (antes só falando com a pessoa); e seguir uma missão de Capítulo leva até o portal, em vez de parar na entrada do Limiar.
- **Linhagens (desligadas):** a tabela `MISSAO` já tem as nossas. Quando a faixa ligar, a mesma missão dá a peça do herói.
- **Peças, chances de queda, servidor e contas não mudaram.** Salvo em `P.qs`, como as outras missões.
- **Testado** num WebKit de verdade (motor do iPhone, no computador), com o servidor local: as 26 do começo ao fim pelos botões de verdade; duas andando, caçando e entregando no automático; personagem antigo salvo, saído e entrado sem perder nada; a história de "A queda" em diante; Capítulo I, portal do Campanário, Linhagens ligadas só no teste; telas em 844×390 e 1366×700. As mortes nas Catacumbas e nas Fendas foram contadas na mão. **Não testado:** iPhone e Android de verdade.
- **Para voltar atrás:** tirar a linha do `encomendas.js` do `3d/index.html` e publicar (as missões e a aba somem, quem já ganhou a peça fica com ela). Não voltar o `quests.js`: ele tem o conserto da história.

## Feito em 27/12: som em todos os lugares (versão 27/12 · 433, v578)
Era o item 6 da FILA; o Rone: "Termina e faz tudo". No ar com o sim dele ("Pode ir fazendo tudo e já colocando no ar está autorizado tudo").
- **Os 47 lugares, medidos um por um** num WebKit de verdade, com o site publicado servido no computador: em todos a música certa toca, com som saindo, e todas têm volume parecido (de -14,6 a -18,7 LUFS). Só o Topo da Torre repetia a da Torre: ganhou a dele, **"Acima, só o Silêncio"** (`scripts/som/musicas6.py` → `musica/m_topo.mp4`), no tom da Torre, com o Tema dos Irmãos cantado sem a quarta nota, que só aparece quando todos tocam juntos. A Biblioteca já tinha a dela.
- **Os 113 monstros e chefes** (fora os objetos de bloco): todos têm ataque, dor e morte, e os 29 chefes têm urro de chegada e de morte. Nenhum estava mudo.
- **16 estavam com a voz de outro bicho**, consertados em `VOZ` (`3d/som.js`): Larva da Essência (rosnava) e Eco Faminto (zumbia), com os Alfas deles; Larva do Abismo, Brasa Errante, Sineiro de Ossos, Guarda dos Espinhos Negros, Leitor de Tinta, Guarda do Corredor, Portador de Espelho, Guardião do Livro Vazio, Sombra de Seis Asas, Estátua do Rei do Último Mundo, e os dois protetores da Arena das Facções, Thornox · Luz e Kravenox · Escuridão (os dois rugiam como o Gigante do Vazio).
  **Cuidado:** `familia` (`FORA` e `FAM`) também decide bônus de carta, relíquia e equipamento (`Poderes.povoDe`). Voz errada se conserta em `VOZ`, nunca na `FORA`. Nenhum bônus mudou.
- **Limiar:** a ilha soava como as Catacumbas (gotas, correntes, ossos). Agora tem vento, sussurros, pedrinhas e um sino de longe (`limiar` em `L`). O Fliperama também ganhou a linha dele.
- **Urro de cada quarto de vida:** se o chefe tinha acabado de gritar, o urro se perdia; agora espera. O golpe que mata não toca mais dor e morte juntos.
- **Não testado:** iPhone e Android de verdade, e ninguém ouviu a música nova e as vozes com ouvido de gente antes de publicar.
- **Para voltar atrás:** `git checkout` do commit da versão 432 em `3d/som.js`, `3d/game3d.js` e `3d/som/musicas.js`, e publicar.

## Feito em 27/12: cada MVP com a sua voz (versão 27/12 · 432, v577)
O Rone: "agora os Mvp tem barulhos??", "Tipo o q foi feito no limiar"; oferecida uma voz para cada um dos quatro, "Termina e faz tudo". No ar com o sim dele ("Pode ir fazendo tudo e já colocando no ar está autorizado tudo").
- **Antes** os quatro usavam o urro da família, e a Larva-Mãe e a Larva Incendiária tinham o mesmo. **Agora** cada um tem os seus: urro, golpe especial, mordida, dor, chamado e morte (15 sons cada).
  Larva-Mãe: gemido molhado de quem chama, e os filhotes respondem. Raiz Petrificada: madeira de pedra torcendo em três puxões, com lascas. Guerreiro Cristalizado: um homem preso no cristal, que soluça e grita, com sussurros e o coração batendo. Larva Incendiária: a pressão chia, a chama sai de uma vez e as brasas caem.
- **Nenhum fala palavra**, de propósito: nem o livro nem o jogo dão fala a eles. A voz de cada um sai do que já existia (as lendas do `reliquias.js` e a Câmara dos Cristais do RPG). Quem fala continua sendo só o Guardião do Limiar.
- **Quando toca:** ao aparecer, de longe, para quem está na região (até uns 200 m, abafado); parado, chama de vez em quando; no começo da luta, a cada quarto de vida, junto com o círculo vermelho do golpe, na mordida, na dor e na morte.
- **Arquivos:** `scripts/som/mvps.py` (gera tudo, sem nada baixado) → `3d/som/mvps.js` e um banco por chefe, `3d/som/mvp_*.bin` (320 a 390 KB), que só desce quando a pessoa chega perto dele. Sem internet, vale o urro da família. No `3d/som.js`: `MVP`, `propria`, `longe`. No `3d/chefes.js`: `grita`.
- **Chefe novo com voz:** uma família de sons no `mvps.py` (`<nome>_urro`, `_golpe`, `_ataca`, `_dor`, `_chama`, `_morre`) e uma linha em `MVP`.
- **Testado** num WebKit de verdade (motor do iPhone, no computador), com o som gravado: os quatro, de longe até a morte, sem erro e sem estalo medido. **Não testado:** iPhone e Android de verdade, e ninguém ouviu com ouvido de gente antes de publicar.
- **Para voltar atrás:** `git checkout 38e99b3 -- 3d/som.js 3d/chefes.js 3d/index.html sw.js` e publicar.

## Feito em 27/12: Atributos claros, os caminhos prontos de cada herói (versão 27/12 · 431, v576)
O Rone: "vc vai deixar pré pronto os melhores atributos pros personagens [...] aqui não tá bem claro quais atributos são bons para cada classe e ainda tem que ter variação, algum suporte". Começado pela conversa do MMO em 26/12, parado sem salvar; em 27/12 ele mandou terminar ("Termina"). No ar com o sim dele ("Pode ir fazendo tudo e já colocando no ar está autorizado tudo").
- **`3d/atributos.js` (novo) é a janela inteira do botão Atributos** (antes era o `renderStats` do `game3d.js`, que só chama `Atributos.desenha()`). Duas abas: Atributos e Números (os números e a jornada da ficha de antes, com as dez evoluções e a Jornada completa).
- **Três caminhos por herói:** Ataque, Equilibrado e Resistência (na Lyra e na Mãe, Suporte). Tocar mostra como cada atributo e cada número ficaria, em verde e vermelho; "Usar" refaz tudo; dali em diante cada nível entra sozinho (`update`, a cada 0,8 s). Pesos em `PADRAO` e `SUPORTE`.
- **Cada atributo diz o que faz para aquele herói** e quanto serve: principal, muito boa, boa, um pouco, quase não serve.
- **Ninguém muda sem tocar.** A primeira troca é de graça; "Voltar como estava" devolve a distribuição à mão de antes (`P.camAnt`). Depois, trocar tudo usa os 3 resets grátis e a Pedra do Recomeço, como já era; sem eles dá para seguir o caminho só com os pontos novos.
  À mão continua igual. No Duelo da Guilda os botões não fazem nada. Um aviso convida, uma vez só, quem tem ponto parado; o tutorial fala dos caminhos.
- **A FORÇA MUDOU, para mais, em todo mundo** (contas em `stats`, `game3d.js`; `casca` também em `pvp.js`): o simulador mostrou que VIT quase não ajudava e que, do nível 110 em diante, o atributo principal valia menos que a DES. Agora cada ponto do principal dá +0,15% de dano;
  cada ponto de VIT dá +0,5% de vida, -0,2% do dano que leva (até 25%) e +0,3% nas curas, por cima do que já davam. Exemplo: 126 de FOR = +19% de dano; 100 de VIT = +50% de vida e -20% do dano. Monstros e chefes não mudaram: **se ficarem fáceis demais, é aqui que se mexe**.
  Cura de grupo (`grupo.js`): leva a VIT de quem cura e o teto passou de 60% para 80% da vida.
- **Medido** (`scripts/teste/balanco/run_a.txt`, níveis 40, 110, 200 e 300): Equilibrado bate de 90 a 100% do Ataque e aguenta uns 45% mais; Resistência e Suporte batem de 76 a 89% e aguentam quase o dobro. Repetido em 27/12 no jogo de hoje, nos níveis 110 e 200, em quatro heróis: igual.
- **Salvo em** `P.cam`, `P.camV`, `P.camAv` e `P.camAnt` (lista `keep` do `save()`). Servidor e contas não mudaram.
- **Consertado junto:** fechar a ficha por outra janela deixava a classe `ficha-aberta` presa e o menu de cima sumia; a janela nova não usa essa classe.
- **Testado** num WebKit de verdade (motor do iPhone, no computador), com o servidor local, 844×390, 740×350 e 1280×760: 15 conferências (escolher, desfazer, resets, pedra, sem reset, à mão, subir de nível, salvar, duelo, os seis heróis do nível 1 ao 300), sair e entrar de novo, dano e cura com monstro de verdade. **Não testado:** iPhone e Android de verdade.
- **Para voltar atrás:** `git checkout 8cdbcb8 -- 3d/game3d.js 3d/pvp.js 3d/grupo.js 3d/cosmeticos.js 3d/index.html 3d/tutorial.js`, apagar `3d/atributos.js` e publicar. Os pontos de cada um continuam onde estiverem.

## Feito em 27/12: um livro só, com abas: o Livro do Colecionador (versões 27/12 · 429 e 430, v575)
O Rone: "os livros deveriam ser reunidos somente em um só"; "não precisa só ser as 6 abas [...] tô dando uma ideia e vc melhora a ideia"; sobre o prêmio, "Vc decide", "Pelo bem do jogo". No ar com o sim dele ("Pode ir fazendo tudo e já colocando no ar está autorizado tudo").
- **`3d/livro.js` (novo), explicado em `scripts/livro/LEIAME.md`.** Dez abas: Chapéus, Pets, Armas, Armaduras (com luvas e botas), Joias, Cartas, Relíquias, Montaria, Materiais e Outros. A página Início mostra quanto falta em cada uma e os últimos achados. São 521 peças.
- **Abre no botão do livro da barra de cima** (antes abria o Manual). O Manual, o Bestiário e as Regiões ficam na página Início (os Móveis viraram aba em 31/12); o Manual ganhou o botão "‹ Livro".
- **Chapéus e Pets são as janelas de antes**, com a tira das abas do lado. `chapeus.js` e `mascotes.js` não foram mexidos, e ninguém perdeu nada.
- **A peça entra sozinha** quando a pessoa acha, e fica mesmo se for vendida. Quem já jogava começa com o que tem. A ficha diz onde cai o que falta, com Caçar e Quem solta. A montaria do ninho aparece como "???" até a pessoa ter a ave.
- **Prêmio: só título, um por aba e um pelo livro inteiro, sem bônus** (decidido em 27/12; a proposta de bônus do Álbum dos pets foi descartada). **Criados para o jogo, não estão no livro:** Chapeleiro do Reino, Guardião do Quintal, Mestre das Armas, Muralha Viva, Olho de Ourives, Baralho Completo, Herdeiro das Relíquias, Senhor dos Ventos, Bolso sem Fundo, Curioso do Reino e Dono do Livro.
  Quem já tem uma aba completa ganha na hora. O que não dá mais para conseguir não conta. Por isso Chapéus pede 25, e a página deles mostra 30: cinco são só de outros heróis.
- **Salvo em `P.livro`** (até 2 mil letras). Chapéus, pets, relíquias e montaria continuam onde estavam.
- **Outros arquivos:** `game3d.js` (`keep` e uma chamada no `draw`), `manual.js` (botão), `index.html` (`<script>`), `cosmeticos.js` (11 linhas em `SIMB`). Servidor e contas não mudaram.
- **Achado no caminho (430):** a Página do Fim (`vozes.js`) tinha o endereço do ícone errado e aparecia quebrada na mochila e no livro do site. Consertado, e o teste agora confere se o arquivo de cada desenho existe.
- **Testado:** 53 conferências no jogo inteiro em simulação (personagem antigo, achado novo, sair e voltar, as 444 fichas, títulos, livro estragado, duelo), o teste da bolsa dos mascotes, e as telas num WebKit de verdade (motor do iPhone, no computador), 844×390 e 1280×760. **Não testado:** iPhone e Android de verdade.
- **Para voltar atrás:** `git checkout eb319d1 -- 3d/game3d.js 3d/manual.js 3d/index.html 3d/cosmeticos.js`, apagar `3d/livro.js` e publicar. O `P.livro` que sobrar não atrapalha; quem estiver usando um título do livro volta ao da história.

## Feito em 27/12: o Livro de Chapéus dá dois atributos (versão 27/12 · 428, v573)
O Rone: "quando vc cria um hat ganha algum atributo e quando guarda ganha outro". No ar com o sim dele ("Pode ir fazendo tudo e já colocando no ar está autorizado tudo"). Ele ainda pode corrigir a escolha dos atributos.
- **Ganhar um chapéu dá ATAQUE E MAGIA. Guardar no Livro dá VIDA.** Cada um tem a sua conta, vai até +12% (o teto de antes) e cada chapéu já mostra quanto dá, com uma casa depois da vírgula. Antes os pontos juntos davam os três.
- **Regra em `3d/chapeus.js`:** pontos por raridade iguais aos de antes (`DES`, `ARQ`) e a mesma escada (`NIV`), lida com o pedaço do nível (`degrau`). Ataque = degrau(3 × pontos de ganhar); vida = degrau(1,5 × pontos de guardar). Com tudo ganho e guardado dá o mesmo de antes.
- **Ninguém perdeu bônus:** o ataque novo nunca fica abaixo do antigo; na vida, quem já jogava recebeu um crédito gravado uma vez em `P.chap.b`. Conferido em 4.000 livros sorteados: nenhum com menos. Em média, o ataque subiu 1,8 ponto e a vida 0,4.
- **O nível do Livro continua** (pontos somados), agora só para os quatro títulos (3, 6, 9 e 12). A janela não foi redesenhada: ela vai virar a aba Chapéus do livro único. Para a aba: `Chapeus.ataque()`, `vida()`, `deGanhar(id)`, `deGuardar(id)` e `pc(x)` (o número já em texto).
- Servidor, contas, chapéus de cada um e títulos ganhos não mudaram. NÃO testado em iPhone e Android de verdade.
- **Para voltar atrás:** `git checkout 638e64d -- 3d/chapeus.js 3d/manual.js` e publicar (o `P.chap.b` que sobrar não atrapalha).

## Feito em 27/12: elmos inteiros, iguais à foto, e "ficar sem chapéu" (versão 27/12 · 427, v572)
O Rone: "o chapéu que está na foto não fica tão parecido na cabeça deles tipo elmo do prisioneiro tinha que fechar a cabeça dele todo elmo do céu rubro também aí a pessoa pode escolher ficar sem". No ar com o sim dele ("Pode ir fazendo tudo e já colocando no ar está autorizado tudo").
- **REGRA NOVA para as duas conversas: "rosto sempre livre" não vale mais.** Elmo fechado no ícone fecha a cabeça toda no herói. Coroa, turbante e capuz de couro, abertos no ícone, continuam abertos.
- **Os 30 foram refeitos** a partir do ícone. Cada um é a escultura inteira (`3d/arte/chapeus/<id>.glb`, altura -1 a 1, 3,2 a 4,8 mil faces, 200 a 410 KB; só desce quando alguém usa). As peças simples do `chapeus_formas.js` ficaram só de reserva.
- **`INTEIRO`** (`3d/chapeus.js`): `m` = elmo (normal), capuz, turbante ou aro; `olho` = [separação, altura, frente, tamanho, cor] dos olhos que aparecem na fresta. **`ENCAIXE`**: tamanho e lugar por tipo de cabeça (gente ou fera). Chapéu novo: pôr o `.glb` e uma linha em `INTEIRO`.
- **A cabeça de dentro some** (`a.esconde`, `3d/formas.js`): o shader não desenha o que é preso na cabeça e está dentro do elmo (cabelo, espinho, chifre, tiara). Só depois que o arquivo chega: sem internet, a cabeça continua à vista e o elmo tenta de novo.
- **Ficar sem chapéu:** botão "Ficar sem chapéu" / "Mostrar chapéu" em cima do herói na mochila, e "Não mostrar" na ficha do capacete (`Chapeus.alterna`). A peça continua vestida e o bônus não muda; a escolha anterior volta no segundo toque (`P.chap.va`).
- Outros jogadores: o elmo cobre a cabeça da foto. Tela do login: também.
- **Teste** (jogo inteiro em simulação): 30 itens em 150 combinações de item e herói; vestir, guardar, usar como aparência, tirar, gravar e voltar; ficar sem com os atributos iguais; formas 1, 2, 3, 7, 9 e 10 em foto, frente e costas; sem internet. NÃO testado em iPhone e Android de verdade.
- Oficina: `kravenox-jogar`, ramo `claude/project-thread-9p425r`, commit `fadc47c`, `kit-kravenox/equipamentos/fonte/inteiro_glb.py` e `c_antigos.py`; explicação no `LEIA-ME.md` de lá.
- **Para voltar atrás:** `git checkout 55f67a0 -- 3d/chapeus.js 3d/formas.js 3d/gorro.js 3d/mochila.js 3d/vida.js 3d/arte/chapeus` e publicar.

## Feito em 27/12: as duas lojas de cara nova (versão 27/12 · 426, v571)
O Ludi, por print da loja de skins com emoji: "Não quer mudar essa aparência?"; depois, com vídeo: "ta bem feinho tudo". O Rone: "Quero Que va arrumando tudo Que to mandando" e "já colocando no ar está autorizado tudo". Era o item 7 da FILA.
- **`3d/vitrine.js` (novo):** a moldura de madeira e ouro (a do Livro de Chapéus), o palco com o herói ao vivo e as fotos dos cartões. Usam: a **Loja do Reino** (`loja.js`, botão do diamante) e a **Loja de Visuais** (`cosmeticos.js`).
- **Skins, auras e rastros aparecem no herói de quem está jogando**, com a forma e o chapéu dele. O cartão é uma foto tirada uma vez (240×300, guardada enquanto herói, forma e chapéu forem os mesmos); ao vivo só o palco. A bota faz ele correr no lugar, para ver o rastro; arrastar gira; tocar, ele ataca.
- **As partículas são as do jogo:** `Loja.particulas` e `Cos.pinga` recebem quem solta (o mundo, `VFX.particle`, ou o palco). Mudou a aura no jogo, muda na loja sozinha.
- **Títulos:** placas com símbolo pintado (`SIMB` em `cosmeticos.js`; título novo sem linha usa o brasão) e, no palco, o título embaixo do nome como no jogo. O título da história aparece como uma opção.
- **Início, Passe, Diamantes, Offline e Código** no mesmo estilo; os prêmios do Passe usam os ícones pintados. A skin do mês agora aparece na lista (antes a comparação nunca dava certo e ela sumia para quem não tinha).
- **Não mudou:** preços, diamantes, coroas, compras, o que cada um tem, passe, códigos, servidor e contas.
- No celular, com a loja aberta o mundo atrás não é desenhado. Um erro no palco não para o jogo: a loja segue sem ele (`falhou`).
- A Loja de Visuais saiu de dentro do `#hud`: antes ela ficava invisível se a ficha do personagem tivesse sido fechada por outra janela.
- **Ganchos:** `draw()` do `game3d.js` (uma chamada, ao lado do Livro e dos Mascotes), `<script>` no `3d/index.html`, lista do `sw.js`, e as regras `.lj-*` do `style3d.css` (as `.cs-*` saíram).
- **Testado** num WebKit de verdade (motor do iPhone, no computador), 844×390 e 1366×700: 32 conferências com cliques em cada tela (comprar, vestir, tirar, provar, saldo que falta, desafio, título da história, festa, passe, código, offline), sem erro; os seis heróis, com e sem chapéu, em formas entre a 4 e a 10; abrir e fechar várias vezes não aumenta a memória. **Não testado:** iPhone e Android de verdade.
- **Para voltar atrás:** publicar de novo `3d/loja.js`, `cosmeticos.js`, `style3d.css`, `index.html`, `game3d.js` e `sw.js` de `424ad31` e tirar o `vitrine.js`.

## Feito em 27/12: a aba Títulos abre e o título escolhido aparece (versão 27/12 · 425, v570)
O Rone, com vídeo do Ludi: "Os títulos não tão aparecendo". No ar com o sim dele ("Pode ir fazendo tudo e já colocando no ar está autorizado tudo"). Eram dois defeitos, repetidos num WebKit de verdade e consertados:
- **A aba não abria:** três títulos entram por `Cos.exclusivo` sem o último dado (`festa50` e `aniv50`, `aniversario.js`; `fundador`, `degraus.js`) e a tela quebrava antes de desenhar. Fechar e abrir a loja também falhava. Agora falta de dado vira `{}`. Peça sem preço e sem desafio só aparece para quem já tem.
- **O título escolhido nunca aparecia embaixo do próprio nome:** a placa do nome (`game3d.js`) só lia o título da história (`P.title`), e os outros jogadores também viam o da história por cima. Agora vale o escolhido na loja; sem nenhum escolhido, o da história. Uma função só: `Cos.titulo()`, usada na placa, na ficha (que chamava `Cosmeticos`, um nome que não existe) e nos outros jogadores (`net.js`).
- Preços, moedas, títulos ganhos, servidor e contas não mudaram. A reforma visual das duas lojas veio em seguida (acima).
- **Para voltar atrás:** publicar de novo `3d/cosmeticos.js`, `3d/game3d.js` e `3d/net.js` de `c6b3958`.

## Feito em 27/12: mascotes de cara nova, Osso Oco e aba Missão (versão 27/12 · 424, v569)
No ar com o sim do Rone ("Pôr no ar"). O código está no ramo `claude/project-thread-99ca38`; servidor, banco e contas não mudaram.
O `claude/dazzling-curie-x3vig3` já tem os mascotes (avançado na versão 425).
Pedido dele, por print do Ludi: "Pode ter repetidos, pode fazer o álbum de Pet também, muda o símbolo dos Pet pra cada Pet melhora esse sistema todo pq hoje tá muito bagunçado".
- **Janela Mascotes** (`3d/mascotes.js`, tecla P, mochila, placa do quintal): **Bolsa** (quem anda com você, quem está no quintal, até 14, e quem descansa; troca de qualquer lugar) e **Álbum** (os 52 que dá para capturar, por região, com lugar, bônus, chance de verdade e o botão que leva até lá). O bicho aparece vivo num palco, como no Livro de Chapéus.
  O livro antigo contava mais de 100 porque incluía blocos, Catacumbas e Capítulos, que não deixam isca. O texto antigo também dava as chances erradas; **as chances do jogo não mudaram**.
- **Repetidos:** `P.pets[bicho] = { at, n, q }` (n = quantos, q = quantos no quintal). O save antigo vira n: 1 sozinho. Só quem anda com a pessoa dá bônus. A versão antiga lê o save novo sem perder ninguém.
- **Símbolo próprio** para cada mascote e para cada isca: 104 desenhos em `3d/arte/mascotes/`, tirados dos modelos do jogo (`scripts/mascotes/LEIAME.md`).
- **Capturar sem matar:** usar a isca liga a captura daquele bicho (`Mascotes.cap`). Todo dano seu passa por `Mascotes.segura` (uma linha no `dmgMob` e uma no veneno, `game3d.js`) e para em 5% da vida: golpe, espinhos, insígnias, companheiros. A tira embaixo mostra vida, chance e o botão. A caça automática para sozinha quando ele fica fraco.
  Não vira vantagem na luta: o golpe segurado não conta dano, não cura e não dá prêmio. Se o bicho morre antes, as iscas voltam. **Limite:** o golpe de OUTRO jogador ainda pode matar.
- **Iscas no leilão**, de 5 em 5 (uma captura cheia): item `isca_<bicho>_x5`, que só existe dentro do leilão e na mochila vira 5 iscas. O servidor não precisou mudar. A casa de leilões não vende isca.
- **Mochila:** aba Mascotes (as iscas saíram de Usáveis) com a faixa que abre a Bolsa. No celular as oito abas ficam em duas fileiras.
- **Ninho de Valtrion:** "Onde cai?", a mochila e o Manual dizem o lugar certo dos nove itens e que só caem para quem está naquele passo (`Ninho.info`). "Como chegar" leva até a porta (`Ninho.caminho`): Catacumbas, o herói anda, mergulha e entra; Capítulos e Fendas, a janela do portal abre na chegada.
  A **aba Missão** mostra o passo inteiro com o que já foi entregue (`Ninho.pedido`): os 36 do Ludi estavam no ninho, por isso a aba dizia "nenhum item". Quantidades, chances e o que já foi entregue não mudaram.
- **Achado no caminho:** `Capitulos.painel` não existia, e o "Ir caçar" dos bichos dos Capítulos (Manual, caça automática e evoluções) não fazia nada. Agora leva até o portal.
- **Citação a outro jogo:** saiu do texto da isca e da janela "Atributos novos". Avisos antigos que ainda citam (`avisos_antigos.js`, não mexidos): n345, n301, n245, n181, n165, n68, n60, n25 e n23.
- **Prêmio do Álbum: DECIDIDO em 27/12, só o título, no Livro do Colecionador (acima).** A proposta antiga, descartada: 13 bichos: título "Amigo dos Bichos". 26: +1% de vida. 39: +1% de ataque e magia. 52: +1% de cada e o título "Guardião do Quintal". É do tamanho de dois níveis do Livro de Chapéus.
- **Testado:** o jogo inteiro na simulação (`scripts/mascotes/laboratorio`, celular e computador), o leilão com o servidor local, e as telas num WebKit de verdade (motor do iPhone, no computador) em 844×390 e 1280×760. **Não testado:** iPhone e Android de verdade, e dois jogadores batendo no mesmo bicho.
- **Para voltar atrás:** publicar de novo os arquivos de `9503784` (`3d/mascotes.js`, `mochila.js`, `vida.js`, `leilao.js`, `manual.js`, `ninho.js`, `central.js`, `capitulos.js`, `catacumbas.js`, `game3d.js`). Se já houver lote `_x5` no leilão, manter o `leilao.js` e o `mascotes.js` novos: a versão antiga não sabe abrir o pacote.

## FILA (pedidos do Rone de 26/12, nesta ordem; ele pediu "uma requisição por vez pra não se perder")
Ao terminar um item, tirar daqui e anotar em "Feito". As frases entre aspas são dele.
1. **Equipamento só de cada herói, faixas 40, 60 e 85** ("não pode ser genérico senão perde a graça"; "o equipe só cai de um mob e tenho que passar horas tentando"). **A do nível 20 está no ar (31/12, versão 468)**, ver "Feito em 31/12: o equipamento de nível 20". As outras três têm o código, os nomes
   e os efeitos prontos no `3d/linhagem.js`, só falta a arte: 42 peças cada.
   **Para ligar uma faixa:** pôr os ícones (`<pre><faixa>_<espaço>`, ex. `krav40_arma`) em `3d/arte/icones` com o `scripts/icones/recebe.py`, juntar os nomes na lista do `3d/arte-icones.js` e escrever a faixa em `PRONTAS`. O capacete que aparece na cabeça precisa também do modelo (`GLB` em `3d/chapeus.js`).
   Testar sem arte: abrir com `#linhagem=20,40,60,85` (só em localhost). Medir de novo antes de publicar: a de 40 não pode deixar a de 60 sem graça.
2. ~~Chapéus que não apareciam~~: feito e no ar (27/12, v568), ver "Feito em 27/12: todo item de cabeça aparece". Os cinco de herói do nível 20 já estão na pasta e na lista `GLB` e entraram no jogo com a faixa 20 da `linhagem.js` (31/12).
   A dúvida dos dois atributos ("quando vc cria um hat ganha algum atributo e quando guarda ganha outro") foi feita na versão 428: ganhar dá ataque e magia, guardar dá vida.
3. ~~Missões secundárias que dão equipamento~~: feito e no ar (27/12, versão 434), ver "Feito em 27/12: missões que dão equipamento". Quem já tinha entregado recebeu a peça do herói quando a faixa 20 ligou (31/12).
4. ~~Atributos claros~~: feito e no ar (27/12, versão 431), ver "Feito em 27/12: Atributos claros".
5. ~~Tela de escolher o personagem~~: feita (27/12), ver abaixo. Falta o Rone conferir no iPhone, dentro do jogo.
6. ~~Som em todos os lugares~~: feito e no ar (27/12, versão 433), ver "Feito em 27/12: som em todos os lugares".
7. ~~Loja de Visuais no estilo novo~~: feita (27/12), junto com a Loja do Reino. Ver "as duas lojas de cara nova".
9. Esperando o Rone testar no aparelho dele: a entrada do jogo leve no iPhone; a faixa preta no iPhone; os cliques no som para o Lud.

## Feito em 27/12: o gorro que sumia e o Livro de Chapéus que não ficava salvo (v568)
Pedido do Rone por prints do Ludi: "meu gorro de natal sumiu depois que equipei outra skin, não tá no inventário, nem no livro" e "os hat não fica guardado no livro totalmente, toda vez que sai do jogo e volta tem que colocar eles no livro de novo".
No ar com o sim dele ("Põe os dois no ar"), junto com os chapéus novos. Servidor, banco e desenhos não mudaram.
- **Gorro:** usar outro chapéu do Livro só tirava o gorro da cabeça; ele continuava da pessoa, mas só voltava pela Loja de Visuais, aba Festa. Agora a peça de festa mora no Livro ("De festa", `FESTA` em `3d/chapeus.js`), com Usar e Tirar, e um aviso diz para onde foi.
- **Livro que esvaziava:** o jogo voltava para um salvamento antigo (o chapéu saía do Livro e reaparecia na mochila). Repetido num navegador de verdade com o servidor local: outra aba (ou o atalho da Tela de Início) ainda aberta gravava o estado velho por cima, no aparelho, enquanto a pessoa escolhia o herói.
  Também repetidos em simulação: aparelho que dormiu enquanto a pessoa jogava em outro; sair com um envio no meio; um envio que nunca responde prendia todos os seguintes; sair sem o último envio chegar. Qual deles foi o do Ludi não dá para saber daqui. Tudo em `3d/nuvem.js`:
  - cada salvamento leva `_b`, a marca do salvamento do servidor de onde ele continua. Ao entrar, a cópia do aparelho só vale se continuar exatamente a do servidor; aí ela sobe. Senão, vale a do servidor;
  - `Nuvem.repoe(i)` (chamado em `Contas.jogar`) devolve a vaga como veio do servidor na hora de entrar; quem foi derrubado (`Nuvem.parado`) não grava mais nem no aparelho (`save()` do `game3d.js` e do `vida.js`);
  - antes do primeiro envio e depois de 90 s sem falar com o servidor, confere se a vaga ainda é a dele; se a pessoa jogou em outro lugar, para e mostra "Continuar jogando aqui";
  - envio tem prazo de 30 s; saindo, o envio velho é largado e vai o de agora; se ficar 40 s sem conseguir salvar, avisa na conversa.
- **Refino e estrelas** do chapéu guardado no Livro sumiam em 2 segundos (`limparRefino`, `3d/vida.js`): agora o Livro conta como lugar da peça. O que já se perdeu não volta sozinho.
- **Suspeita anotada (confirmada e consertada na 444):** em `scripts/site/sw_modelo.js`, o `garante()` guarda o arquivo baixado sem conferir a impressão digital. Se o site entregar um arquivo velho logo depois de publicar, o aparelho fica com versões misturadas. Mexer só com teste num navegador.
- **Testado:** WebKit de verdade (o motor do iPhone, no computador) com o servidor do jogo rodando local, e o jogo inteiro em simulação: conta e personagem novos, segunda vaga, apagar, internet caindo 5 minutos, resposta perdida, sessão vencida, dois aparelhos, duas abas. **Não testado:** iPhone e Android de verdade.

## Feito em 27/12: a ave de guerra inteira (v567)
O Rone, vendo o antes e depois: "pode por no ar tudo que arrumou". Feito pela mesma terceira conversa que fez a tela dos heróis; o ramo `claude/dazzling-curie-x3vig3` já tem tudo (buscar antes de continuar trabalho parado).
Print do Ludi no Ninho de Valtrion: a sombra da Ossira sem cabeça e sem pés ("Até na sombra tá bugada"). Três causas, todas repetidas e consertadas:
- **A foto do ninho** (`Ninho.foto`) chama `Montaria.animar`, que escolhe o nível de detalhe pela câmera do MUNDO. Longe do ponto 0,0 do mapa a foto saía na versão de longe, sem as peças miúdas. Agora a ave da foto leva `o.inteira = true` e não simplifica.
- **A ave dos outros, de longe** (uns 55 m no celular, 80 m no computador), perdia cabeça e pés: o corte padrão do ateliê é 10% da altura. Em `valtrion.js` ela agora usa `corte: [.16, .16]` (7 mil faces de longe, 18 mil de perto).
- **Montado embaixo de árvore**, a copa tapava a cabeça da ave: o recorte em volta do herói (`verPorTras`, `game3d.js`) era do tamanho de quem está a pé. Montado, abre 1,7 vez.
- Desenho, cores, bônus, materiais e progresso não mudaram. Conferido no jogo inteiro em simulação, sem navegador: os seis heróis, os dez níveis, parada e correndo, de lado, de frente e de trás. **Não testado** em iPhone ou Android de verdade.

## Feito em 27/12: tela nova de escolher o personagem (v566, só no login)
O Rone, depois de testar a prévia no iPhone: "está divino", "Pode implementar". Limite dele: **"Não mexer nada no jogo, isso é tudo no login."** Tudo explicado em `scripts/escolha/LEIAME.md`.
- **Criar novo:** barra com os seis heróis; tocar no herói e ele ataca; história e 20 habilidades do lado (passar o mouse ou tocar diz o que faz e solta, com o golpe completo); as onze formas (‹ ›); botão **Vídeo** (apresentação de cada herói, ao vivo);
  ao escolher, ele comemora e faz o som dele, e aí pede o nome.
- **Seus personagens:** as três vagas da conta, com forma e chapéu de verdade; tocar em um: a mesma comemoração, e entra. Apagar (dois toques), sair da conta, voltar e Mais jogos continuam.
- **Como é feita:** uma página à parte (`3d/escolha/index.html`) num quadro por cima do login. `3d/escolha/ponte.js` liga as duas. Os ajustes nos golpes, a câmera e a cena valem só lá dentro: luta, sons, modelos, servidor e contas não mudaram.
- **A tela antiga ficou inteira** (`3d/palco.js` + `contas.js`) e abre sozinha se o celular for fraco (`leveAuto = fraco`), se um arquivo não vier, se faltar memória ou se o jogo fechar nela. De propósito: `#telaantiga`. Os testes de `scripts/teste` entram por ela.
- **Arquivos do jogo tocados (pouca coisa):** `3d/contas.js` (abre a tela nova e mostra `mostrar`, `jogar`, `usar`, `apagar`, `voltar`), `3d/game3d.js` (uma linha no `loop`: `window.ESCOLHA`), `3d/index.html` (um `<script>`), `scripts/publicar.sh` (chama o `scripts/escolha/gera.js`).
  **Não sobrescrever com cópia antiga:** esses quatro, a pasta `3d/escolha/`, `3d/som/heroi.bin` e `scripts/escolha/`.
- **Mudou habilidade, forma ou ícone?** Nada a fazer: o `publicar.sh` refaz os dados da tela. Mudou o nome de `start`, `nameFree`, `CREATE`, `OLD_TO_HERO`, `Degraus.fase` ou `Chapeus.de`: ajustar a `ponte.js`.
- **Desligar num passo:** tirar `<script src="escolha/ponte.js"></script>` do `3d/index.html` e publicar.
- **Testado:** o jogo inteiro na simulação sem navegador (conta nova, 1, 2 e 3 personagens, criar, nome repetido, entrar, voltar, apagar, sair, internet caindo, arquivo que não vem) e a parte de texto e botões num Chrome de verdade (celular deitado, em pé e computador). **Não testado:** 3D da
  versão final num iPhone ou Android de verdade. As histórias dos heróis não foram conferidas com o livro.

## Feito em 27/12: todo item de cabeça aparece (v568)
O Rone: "todo item de cabeça aparecesse e que a gente tivesse um livro pra guardar"; "consegue continuar de onde pararam lembrando que tudo passa pelas duas conversas". Feito pela terceira conversa, com as regras das duas.
- **São 30 capacetes no jogo e os 30 aparecem.** Faltavam nove: `elmo_guardiao`, `elmo_sem_boca`, `elmo_gigante_cinzas`, `elmo_eclipse`, `elmo_entre`, `coroa_templo`, `capuz_leitor`, `elmo_semrosto`, `elmo_escolha`. Cada um é a mesma escultura do ícone (oficina da conversa dos
  desenhos), com a janela do rosto aberta: 2 mil a 2,4 mil faces, 100 a 210 KB, só desce quando alguém usa.
- (Os modelos desta versão eram com o rosto aberto e foram trocados pelos inteiros na 427, acima.)
- `chapeus.js` agora respeita o "dois lados" do `.glb` (folhas da Erya, penas da Seraphyne, dentro do capuz).
- `coroa_sepulcral` continua a feita aqui (`chapeus_formas.js`). `elmo_abismo180` e `elmo_rei300` ainda não existem no jogo: não foram feitos.
- **Junto nesta versão:** o conserto do gorro de festa e do Livro que voltava (acima). **Para voltar atrás:** `git checkout d5fb4dc -- 3d/chapeus.js 3d/nuvem.js 3d/game3d.js 3d/vida.js 3d/contas.js` e publicar.
- **Teste** (jogo inteiro em simulação, celular e computador): achar na mochila, vestir, aparecer na cabeça, guardar no Livro, usar como aparência, tirar, gravar e voltar; os nove nos seis heróis, sem erro. Formas 1, 2, 3, 6 e 10, foto da mochila, outro jogador e tela do login conferidos em foto.
  NÃO testado em iPhone e Android de verdade.
- Oficina: `kravenox-jogar`, ramo `claude/project-thread-9p425r`, commit `b67af5b`, `kit-kravenox/equipamentos/3d` e `fonte/capacete_glb.py`. Ainda não está no ramo da conversa dos desenhos: ela junta quando voltar.

## Feito em 26/12: chapéus que mudam a aparência e o Livro de Chapéus (v562)
O Rone, vendo a amostra dos seis capacetes: "alguma chance desses hat lindos quando equipados mudar a aparência [...] pontos por ter desbloqueado no livro, pontos por ter arquivado no livro e deixar como aparência".
- **Vestiu, aparece** na cabeça do herói, nas dez formas, para ele, para os outros jogadores, na mochila e na tela de escolher o personagem. O encaixe é o do gorro de Natal (`3d/gorro.js`, tabela `CABECA`). A coroa que flutua no Thornox sai enquanto ele usa chapéu.
- **Livro de Chapéus** (`3d/chapeus.js`; abre pela mochila, pela ficha do capacete e pelo Manual): o herói ao vivo experimenta qualquer chapéu, até o que ainda não tem. Desbloquear dá 5 a 50 pontos pela raridade; guardar a peça no Livro dá o dobro, e o guardado vira aparência por cima do capacete vestido.
  Dá para tirar do Livro quando quiser (o refino fica). Pontos sobem o nível, com quatro títulos (níveis 3, 6, 9 e 12); os bônus mudaram na 428 (acima). Guardado em `P.chap = { d, a, v, va, n, b }`.
- **Esculturas:** 22 feitas aqui (`3d/chapeus_formas.js`, medida: raio 1 = volta da cabeça; dois tipos de cabeça, gente e fera; rosto sempre livre) e os `.glb` da outra conversa em `3d/arte/chapeus/`. Chapéu de herói só aparece no dono.
- Os bots do grupo (`bots.js`) usam chapéu conforme o nível. No celular, com o Livro aberto o mundo atrás não é desenhado.
- Teste: 14 casos de uso com cliques, sem erro. Não testado em iPhone e Android de verdade.

## Feito em 26/12: heróis parelhos (v561)
- Medido no simulador (`scripts/teste/balanco/run_h.txt`, dano por segundo contra um alvo, equipamento igual). No nível 200, antes: Kravenox 17,8 mi, Seraphyne 4,5 mi, Lyra 3 mi, Mãe 1,4 mi, Erya 1,1 mi, Thornox 400 mil (44 vezes). Depois: 17,5 · 9,2 · 5,7 · 7,1 · 10,7 · 7,4. Em todos os
  níveis a distância ficou entre 1,8 e 3,2 vezes. **O Kravenox não mudou** (o Lud não perde nada): os outros cinco subiram, nos reforços da 3ª e 4ª classe e em alguns golpes; os textos foram corrigidos junto.
- **Causa:** os reforços de ataque se multiplicam entre si (os quatro do Kravenox dão 43 vezes, os do Thornox davam 3).
- **Defeito achado:** cinco golpes da Erya e o golpe supremo do Thornox usavam o ataque físico (num mago, quase zero), e a Marca Livre dela aumentava o ataque errado. O `refreshSkills` agora marca todo golpe de mago como magia.
- **Suporte:** Lyra (Luz) e Mãe (Escuridão) passam 30% do reforço de ataque para o amigo do grupo, os outros 15%, no ataque que o amigo usa (`noAmigo`, `grupo.js`). Antes passava inteiro e se multiplicava.
- **PvP:** em um segundo o jogador perde no máximo um terço da vida (`segura`, `pvp.js`).
- **O simulador estava errado:** não contava habilidade instantânea (corte, nova, explosão). Consertado no `sim3`/`sim4`; as medições de cartas e conjuntos feitas antes valem como comparação, não como número absoluto.
- Ideia para depois: do 85 em diante o bicho comum cai em menos de 1 s para todos; talvez dar mais vida a eles.

## Feito em 26/12: Leilão do Pregoeiro (v560)
- O Rone: "vai fortalecer o leilão, com o valor já estipulado; tô com itens da Mãe, coloco para vender no pregoeiro para outra pessoa comprar".
- **`3d/leilao.js`** (tela) + **rota `/conta/leilao`** no servidor (`servidor/src/index.js`, tabela `leilao`, já publicada). Abre pelo **Pregoeiro Anselmo** (palco em Solmira, `3d/pregoeiro.js`), pela mochila (botão no topo e em cada peça ou carta) e pelo Manual ("No leilão agora").
- **Preço:** metade do tempo de caça que a peça pede, em coroas do nível dela (`preco()`: `Manual.base` × `zenyNv` × 0,5; carta Forte ×3, Invocada ×8, Suprema ×25). 5% ficam com o pregoeiro. Lote dura 7 dias e volta. No máximo 10 por personagem. Prêmio de desafio e peça presa não entram.
- **Lotes da casa:** seis por dia, iguais para todos (sorteio pela data), 25% mais caros, um por pessoa.
- **Nada some nem duplica:** o que saiu da mochila fica em `P.leilao.env` até o servidor confirmar, a compra em `P.leilao.pag`, e cada entrega é marcada em `P.leilao.rec`. Testado com a internet caindo na ida e na volta (18 casos no jogo, 23 no servidor).

## Feito em 26/12: Manual do Caçador (v559)
- **`3d/manual.js`** (botão do livro na barra de cima, e "Quem solta" / "Onde cai?" da mochila): faixas de nível à esquerda, até 4 conjuntos (ou armas e joias, ou cartas) no meio, a página do escolhido à direita. O conjunto que é **só do herói** aparece sempre.
- **Selo de dificuldade** (`SELOS`): Normal, Semirrara, Rara, Difícil, Extradifícil, Quase impossível, Impossível, Mais que impossível. Sai da chance de verdade (com os bônus de queda da pessoa) em "abates"; chefe conta o tempo que leva para voltar (`pausa`, `ESPERA`).
  O que cai em lugar fechado (Fendas, Catacumbas, cartas de Mestre) está em `EXTRA`/`LVF`; se mexer na chance lá, mexer aqui. O que não cai de bicho: `ESP` (selo e explicação) e `Mochila.origem`.
- **Marcar (até 3):** `P.manual.L` = {id, t (bicho), n0 (abatidos ao marcar), tinha}. Fica na tela embaixo dos ícones da esquerda, e o bicho marcado ganha uma mira no nome. Quando cai, avisa e oferece a próxima peça do conjunto.
- **Ir caçar:** `AutoCaca.cacar(tipo)`: anda até onde o bicho mora e liga a caça automática nele ao chegar; mexer cancela.
- Peça nova (as de cada herói, próxima da fila) entra sozinha no Manual: basta estar em `ITEMS`, com `set`/`cls`, e na tabela de quedas.

## Feito em 26/12: Quadro de Caça, pedidos de missão e AUTO novos (v558)
- O Rone, com vídeo: "os table de missão ainda estão no estilo antigo e dá uma revisada no auto também".
- **`3d/quadro.js`:** `Quadro.abre(api, cidade)` = mural com um cartaz por contrato (retrato do bicho, prêmio, Pegar, Ir caçar, Receber) e viagem para o quadro das outras cidades; `Quadro.pedido(...)` = a folha do morador. As contas continuam no `quests.js`
  (`API()` serve o Diário e o Quadro).
- **AUTO (`3d/auto.js`):** janela em tela cheia. As habilidades vêm **todas ligadas** (`autoCfg.fora` guarda só as desligadas; antes começava vazio e a pessoa caçava no soco sem saber, e habilidade nova nunca entrava). Lembra os bichos da última caçada (`ult`),
  já escolhe os do seu nível, e na cidade (ou entre bichos fracos) sugere onde caçar no seu nível, com botão Ir (`sugere`).

## Feito em 26/12: mochila em tela cheia, fim dos pontinhos e tarefas das evoluções (v557)
- **`3d/mochila.js`** (`Mochila.desenha`): o herói com os oito espaços, a grade em ordem e a ficha do que está escolhido. Tocar num espaço mostra só o que cabe nele; tocar num conjunto mostra o que falta e quem solta (`ORIGEM` = conjuntos que não caem de monstro
  comum; vai servir para o Manual). Quebrar ou vender coisa valiosa pede dois toques (`valioso`/`pedeDois` em `vida.js`). O `act()` do `vida.js` continua fazendo tudo; `SERVE` diz para que serve cada material especial.
- **Pontinhos** ("olha os brilhinhos chatos", com vídeo): a janela de ver o herói atrás das coisas e o que encosta na câmera se desmanchavam em ruído. Agora o recorte é limpo com a beirada escura (`F_VER` em `pintura3d.js`, folhas em `bosque.js`).
  `userData.inteiro` = peça que nunca se recorta (os livros da Biblioteca).
- **Evoluções:** cada tarefa diz onde é, de que nível, e tem o seu botão Ir (o Lud achou que o Gigante do Vazio só estava na masmorra do 300; ele é da Cidade das Cinzas, nível 200). O `txt` da tarefa é a chave do progresso: nunca mudar o texto.

## Feito em 26/12: equipamentos e cartas medidos e equilibrados (v556)
- O Rone: "já revisou todos os equipes e viu o que estava errado ou menor?" e "equips e cartas têm que ser bem revisadas pra equilibrar bem as coisas". **Tudo só soma: ninguém perdeu número.**
- **Como medir de novo:** `scripts/teste/balanco/` (LEIAME lá): o herói luta no AUTO de verdade contra um alvo parado, com os mesmos sorteios, e compara com e sem a carta, o conjunto ou a relíquia.
  Medir sempre com a base ao lado (o jogo muda no meio do teste) e com o relógio de mentira ligado (os golpes à distância dos magos usam `setTimeout`).
- **Equipamentos (202 peças):** 111 subiram até a força do nível delas (`Arsenal.geral`, guarda os números antigos em `ANTES`; a Ascensão conta pelos antigos, senão a peça ascendida e as irmãs perdiam). Garra do Cisma,
  Anel do Soberano e Marca dos Quatro Espinhos pediam nível 157 com força de 37: valem do 37 em diante e crescem com o jogador (`cresce`).
- **Defeitos de regra achados e corrigidos:** (1) AUTO travava em "Ressuscitar" e nenhuma outra habilidade saía (Lyra, Seraphyne, Mãe); (2) AUTO usava as habilidades na ordem da lista, e recarga rápida TIRAVA dano: agora vai do mais
  forte para o mais fraco (`naOrdem` em `auto.js`), e levanta amigo caído sozinho; (3) crítico acima de 75% era jogado fora: 1% que sobra vira 0,3% no golpe crítico (`stats.critSobra`); (4) `poison()` zerava o relógio a cada golpe e queimadura
  e veneno nunca machucavam; (5) "ignora a defesa" não mudava nada: também dá dano (`PERFURA`).
- **Poderes que crescem com o nível** (`CRESCE` em `poderes.js`): queimadura, estrelas, espinhos, explosão, devolver golpe. Calar também aumenta o dano no alvo calado. O texto das cartas é feito na hora de mostrar.
- **Cartas:** 25 fracas ganharam um número a mais (`MAIS`); as 13 de Mestre voltaram a ser as melhores do espaço delas. A do Caos é a mais forte de propósito (teto de soma 1,5).
- **Conjuntos:** o de cada região é forte contra os bichos dela; Sepulcral voltou a valer mais que o Ossário; do 125 em diante, +40% no bônus de completar.
- **Achado, fica para a tarefa dos heróis:** com o mesmo equipamento, no nível 200, o Kravenox causa ~40 vezes o dano do Thornox. E do 75 ao 105 o bicho comum cai em menos de 1 s.

## Feito em 26/12: a casa do Sítio inteira, e a Biblioteca (v555)
- O Rone: "já revisou a casa do nosso sítio? vou lá provocar", "dê um destaque à biblioteca, lá está a peça mais rara do jogo" (**os dois livros dele, 76 capítulos**), "só o vigia sabe quantos cômodos são".
- **Área de andar:** `casaFora()` em `game3d.js` (sala quadrada + corredores; antes era um círculo, com "vidro" nos cantos). `f.portas = [[lado, posição]]`, `f.meia`, `f.alt`. A câmera usa a mesma conta.
- **Passagens:** corredor de verdade no `Moveis3D.sala` (porta com 4º valor), porta em arco fechada quando o cômodo não existe, véu escuro e madeira rangendo ao atravessar. Com a câmera no corredor,
  o recorte em volta do herói abre (`uHeroi.w` até 3,4).
- **`3d/casa_decor.js`:** peças de apoio de cada cômodo (na mesma malha das paredes), relógio dos astros (hora de verdade), medalhão, canto do Mestre de Obras, caminho de pedras.
- **`3d/biblioteca.js`:** estantes até o teto, altar, livros que se viram para quem chega, vitral, claraboia. Em volta do altar, a primeira frase do Prefácio.
- Há um segredo na casa (não divulgar nem escrever aqui: este repositório é aberto). Ver `CASA_SEG` e `Biblioteca.puxa`.
- **Os livros não foram publicados e este repositório é aberto:** no jogo só entra texto da amostra (`livros-txt.js`). Nada de citar outros capítulos, nem em comentário.
- Baú, Reformas e listas de móveis com a foto de cada um (`Comodos.cartao`). O "Descansado" vale só ao sair de casa (antes sair da Torre também dava).
- Servidor: apagadas as 281 contas dos testes automáticos (e as 2 guildas delas), com o sim do Rone. Ficaram as 10 contas de gente.
- Testar: pôr `P.casa.salas`/`P.casa.mob` e ir a `CASA_SALAS[k]`.

## Feito em 25/12: equipamentos novos LIGADOS (v547)
- As 69 peças vieram esculpidas da outra conversa (`kit-kravenox/equipamentos/512`; originais em `3d/arte/originais/equipamentos/`; `scripts/icones/recebe.py` corta e
  põe em `3d/arte/icones/`). `poderes.js` e `arsenal.js` ligados: 7 conjuntos (5 dos Capítulos, Primeiro Silêncio nível 160, Noite Vermelha que cresce com
  o jogador), anéis do Eclipse, poder em todo conjunto antigo, Herança e Ascensão no Doran, troca de Páginas com a Cronista Ilda.
- **Relíquias LIGADAS (v551)**: 68, uma de cada chefe, esculpidas pela outra conversa (`scripts/icones/recebe_reliquias.py` traz do kit; originais em `3d/arte/originais/reliquias/`).
  Relicário na mochila (`3d/reliquias.js`): a primeira vitória dá com certeza, repetida acende estrela, até 4 em uso (níveis 1, 60, 150, 250), coleção soma 0,4% de dano e vida cada.
- **Regra do Rone (25/12): não usar Gemini nem Canva.** Ver "Arte" no CLAUDE.md.

## Fila (pedidos do Rone em 25/12, nesta ordem)
1. Guardião do Limiar: PRONTO (v552), com a escultura própria (`F.guardiao` em `3d/criaturas.js`: queixo na fala, braço que aponta). A voz: `scripts/som/voz_guardiao.py`.
2. Cartas refeitas: NO AR desde a v549 (ver a seção abaixo).
3. **Céu vivo: NO AR (v552)** (`3d/ceu_vivo.js`, sons em `scripts/som/ceu.py` → `som/ceu.bin`, que só desce na primeira cena). Cenas: rasante (dragão passa por cima e cospe
   fogo; sem lugar vazio, o jato sai no ar), cacada (dragão contra horda de gárgulas), briga (grifo e águia), bando, ronda (noite). A primeira vem uns 70 s depois de chegar a um mapa
   aberto; depois, pelo relógio (`CADA` = 150 s, chance 62%). `olha()` levanta a câmera e larga se a pessoa mexer. Testar: `CeuVivo.cena('cacada')`.
   Evolução da ave: ver a seção abaixo.
4. Ícones das habilidades: PRONTOS nos seis heróis (v550). Habilidade nova: cena em `scripts/icones/hab_<heroi>.js`, `roda_cinema.js` (384, 6 passadas) e `fecha_heroi.py`.
5. Relíquias: NO AR desde a v551.

## Feito em 25/12 (noite): cartas refeitas e o Limiar mais limpo (v549)
- `3d/cartas_poder.js`: **toda carta tem um poder que combina com o bicho** (tabela `PODER`; os níveis multiplicam por 1,4 / 1,9 / 2,6) e várias são fortes contra
  um povo (chaves `c_<povo>` e `r_<povo>` em `poderes.js`: larvas, vermes, Vazio, espíritos, guerreiros, pedra, raízes, mortos-vivos, água). O número da carta cresce com o
  nível do bicho. Carta nova de bicho novo sem linha na tabela ganha força contra o povo dela sozinha.
- **13 Cartas de Mestre** (`MESTRES`): Fendas 1 em 333 por baú, Rei das Catacumbas 1 em 500, Capítulos 1 em 2.000, Caos 1 em 250, semanais 1 em 50. Quem tira aparece para o
  jogo todo. Não se fundem nem se quebram.
- **Fusão na Zaíra**: três iguais viram o nível de cima; duas diferentes viram `cf_<a>__<b>`, criada sozinha quando alguém lê `ITEMS[id]` (Proxy no protótipo), com os dois a 80%.
- O ícone da carta mostra o nível por losangos (Forte 1, Invocada 2, Suprema 3). O chefe aleatório soltava carta de qualquer nível (1 em 4 Suprema): corrigido.
- **Limiar**: saíram o Cofre dos Blocos e a Trilha dos Ventos (`LIGADAS = false` em `jogos.js`; nem são montados). O **Fliperama é segredo** (`segredo: true`): fora do menu, do
  mapa, das linhas de luz e dos avisos, sem prêmio e sem faixa na tela; a Dona Fifi explica que é só homenagem. **Não falar dele em aviso nem guia.** O menu do Guardião cabe
  inteiro na tela (até 12 portas) e abre junto do "Escolham o seu caminho". Vagas livres para masmorra nova: (-96, 4) e (96, 4).

## Feito em 25/12 (tarde): o som da luta (vídeo do Ludi contra o Gigante do Vazio)
- O Rone: "fica tendo uns cliques, não tá um som legal de skill, e podia ter rugido do gigante"; "começar a ter som nos bichos também".
- **Os cliques eram falhas do som** (65 em 43 s, medidas no vídeo): no celular o `AudioContext` agora usa bloco de 90 ms, eco leve (três voltas com
  filtro, no lugar da convolução), camada muda do ambiente sai da mesa e a música perde o grave que o alto-falante não toca.
- **O "pum" era o golpe crítico** (seno descendo). `scripts/som/luta.py`: golpes, Kravenox, um urro por família de chefe (`r_*`), o do Gigante e o
  chamado de cada família de bicho (`b_*_chama`). Nada mais começa com estalo nem com nota descendo. Em `3d/som.js`: `Som.urra(m, 've'|'fase'|'golpe'|'morre')`,
  `vozes()` (bicho parado perto chama; chefe urra a cada quarto de vida), a cauda do golpe anterior abaixa quando entra o próximo. `Som.diario = []` anota tudo o que toca.
- **Gigante do Vazio**: o corpo cresce junto com o desenho (o herói lutava dentro da perna), a câmera recua para chefe colossal, a dor pisca (ele
  passava a luta rosa e branco). No celular, sem vidro borrado nos painéis. **Barra**: o desenho da habilidade não some mais na recarga nem sem SP.

## Feito em 26/12: a evolução da ave (v553)
- `3d/ninho.js`, tela "O Ninho de Valtrion" (Valtrion na mochila, ou o Balhulk em Valdora). Do nível 1 ao 10, a partir do nível 200 do herói. História: as aves de guerra
  eram dez, nove caíram no Cisma; cada nível recupera o que restou de uma irmã, no lugar onde ela caiu (Ossário, Capítulos I a V, Fendas, Abismo, Rio das Memórias). Cada passo:
  1000 do material da irmã (só cai lá e só para quem está no passo), 1000 de dois materiais de um mapa antigo, uma prova e coroas. Entrega aos poucos; crescer é com o Balhulk.
- Cada nível muda cor, crista e cauda (`Ninho.PAL` e `valtrion.js`), dá bônus permanente (`T[n].p`) e +2% de velocidade montado. Nível 5: Carga (ao descer para lutar, ela atropela).
- **Nível 10: SURPRESA do Rone.** Nunca escrever o que é em aviso, guia, tela, missão, conversa pública nem aqui (este repositório é aberto). O código e o jeito de testar estão em `3d/ninho.js` e `3d/montaria.js`.
  teclado). `ar()` no `ninho.js`, chamado no `updatePlayer`; `P.noAr` desliga portal, bicho, NPC e golpe; não pousa em casa, árvore nem água; o AUTO decola sozinho em
  viagem de mais de 90 m, vai reto, pousa no alvo ou na passagem e segue a pé. Os outros jogadores veem (campo `ml` e altura). Não entra em masmorra.
- Testar: `P.inv.valtrion = 1; P.ave = { n: 10, d: {} }`, montar e segurar o pulo.

## Feito em 25/12: o que o jogo salva (`save()` em `3d/game3d.js`)
- **Defeito antigo achado e corrigido:** as ★ do Despertar (desde 22/11), os trajes conquistados, os pontos da Oficina, o Livro das Regiões, o tutorial, os recordes e prêmios do dia dos jogos, a configuração do AUTO e mais alguns nunca entravam na lista `keep` do `save()` e sumiam a cada entrada. **Toda chave nova que for gravada em `P` e precisar durar tem que entrar nessa lista** (conferir com um grep de `P.nome =`).
- O Doran devolve uma vez por personagem (`devolveEstrelas` em `vida.js`, marca `P.despDev`): ★2 a ★5 nas peças vestidas, conforme o nível.
- Desmontar uma cópia não apaga mais o refino da peça igual que está vestida; a comparação de peças conta as ★.

## Feito em 20/12: masmorras de jogo (`3d/jogos.js`)
- 21/12 (reforma visual, crítica do Ludi): fliperama escuro anos 90 (carpete luz negra, neon nas paredes, poeira, gabinetes com lateral recortada, filetes de neon, telas em demonstração, efeito CRT nos jogos); Trilha dos Ventos com nebulosa e cristais; Cofre com plástico brilhante e porta dourada.
- 21/12 (celular fechando): as salas de jogo só entram na cena quando o herói está dentro e devolvem a memória ao sair; a parede do Cofre virou 2 peças instanciadas (eram 13 mil); a cena pula o que está escondido no cálculo de cada quadro; bots escondidos saem da cena e no celular aparecem no máximo 9.
- 22/12 (memória do celular): `photo()` baixa cada textura uma vez e as repetições dividem a imagem (pedra.jpg estava 39 vezes na placa de vídeo, madeira 25); grupo grande escondido há mais de 1 min libera as formas da placa de vídeo.
- 22/12 (revisão de telas): com painel aberto, tutorial e avisos grandes somem da frente; em tela cheia (Ficha, Bestiário) o analógico, AUTO, botões e barra não ficam por cima; nomes dos chefes no MVP não cortam mais. Névoa e cálculo de posição pulam as salas escondidas. `base.js` tenta abrir a página 3 vezes.
- 22/12: cartas com molduras pintadas (Gemini): prata, bronze, ouro, arcana (`arte/ui/carta_*.webp`); o desenho do monstro fica na janela. Próximo: pintar os monstros das cartas.
- 22/12: **Capítulos do Livro** (`3d/capitulos.js`): 5 mapas de caça do Nv 200 ao 300, portal na Central (vaga 100,-40) com a Cronista Ilda. I Prisão entre Mundos (Nv 200), II Cidade dos Espinhos (220), III Biblioteca do Fim (240), IV Estrada entre as Estrelas (260), V Mundo sem Nome (280), do livro II. 34 monstros locais que voltam em 10 s e um chefe por capítulo (volta em 8 min). Vida ≈ 1/3 de um monstro das Fendas. Teste: `scripts/teste/capitulos.js`.
- 24/12 (revitalizar, 7ª parada): **Campos Dourados e as árvores**. `3d/bosque.js` (`Bosque`, antes do game3d): cinco espécies (carvalho, bétula dourada, choupo, salgueiro, pinheiro) com tronco modelado e raminhos pintados em canvas, vento e luz por trás da folha; de longe cada uma vira dois cartões com a própria foto (`foto`); `Bosque.mata(lista)` planta e cuida das cópias em qualquer mapa; também capim alto, flores, junco e nenúfar. `3d/campos.js` (`Campos`): água do rio em shader (correnteza, espuma, céu refletido), margens, ponte de pedra e pontes de madeira, moinho que gira, cercas, fardos, espantalhos. No game3d: três serras azuladas em camadas, céu de dia mais azul, chão verde com manchas douradas. Folha ou galho colado na câmera some em pontinhos (`verHeroi`). `Casas3D.soldaGrupo(G)` junta peças pequenas paradas em blocos (usado no deserto) e o corte por distância é mais forte dentro da névoa.
- 24/12: **as dez evoluções** (pedido do Rone: dez formas até o 300, sempre com missão e mudando o jeito de jogar). `3d/degraus.js` manda em tudo: fase (`Degraus.fase()`), missões com o Vigia Morvan, poderes, painel (Ficha → a forma; ou Vigia Morvan) e o **presente de fundador** (lista `FUNDADORES`, por nome do personagem: o Ludivicki entra direto na evolução do nível dele, com título e aura). `3d/formas.js` é o corpo 3D (Kravenox, Thornox e Lyra prontos; Seraphyne, Erya e Mãe usam o desenho antigo até a escultura chegar do outro Claude em `kravenox-jogar/kit-kravenox/herois/`: rodar `scripts/formas_heroi.py <heroi> <pasta>`, somar em `FORMAS` e `JEITO` (`cai: 'joelhos'` para quem não tomba de costas); a Lyra é uma criança (livro I, cap. 10): vestido longo e nada justo em qualquer traje ou efeito; só pôr o que o Rone aprovou na folha). `3d/formas_cena.js` é a cena. Níveis: 20, 40, 110 (renascer), 110 (4ª classe, agora com missão), 140, 170, 200, 230, 260, 300. Poderes não valem no PvP. Os outros jogadores aparecem por uma folha de fotos do modelo (8 direções). Golpe do último degrau: `soberano_<heroi>` (cena em cenas.js). Nomes das formas dos outros cinco heróis são provisórios até o Rone aprovar.
- 25/12 **Floresta Morta com as árvores de antes** (o Rone: "era a única coisa que eu gostava de verdade do jogo antigo [...] mas pode melhorar elas ainda"). Voltou o desenho anterior a 24/12 (tronco alto e reto de casca marrom), com relevo, galhos que se dividem, raízes que descem do tronco e seis jeitos: espécie `antiga` do `bosque.js`, montada em `floresta_morta.js` (`antiga(v)`, `raizSolta`, `tombadaCasca`). A `colossal` clara saiu daqui. De longe viram foto, com raiz e tudo: ~200 mil triângulos a menos. `caminhos.js floresta`: 28 de 28.
- 25/12 **Diário de Missões novo** (`3d/diario.js`): abas, cena do lugar (`arte/novas`), retrato de quem pede, alvo desenhado, prêmios com ícone. `quests.js` só passa as contas. As bolinhas de emoji viraram ícones (`marca(q)`).
- 25/12 **Faixa branca no Android** (vídeos do Ludi): a barra do sistema voltava ao puxar a cortina; o toque seguinte pede a tela inteira (`game3d.js`, perto do `Tela`). Falta o Ludi confirmar.
- 25/12 **Primeiro Devorador paga melhor** (o Ludi: "achei fraco o drop"): dobro de coroas e de 3 a 5 vezes mais material, com Núcleo, Selo e chance de Lágrima.
- 25/12 **Luz e Escuridão divididas exatamente ao meio** (o Rone: "tanto no vídeo quanto na escolha dos personagens não estão bem divididas, estão maiores o lado da luz do que da escuridão"). Eram três defeitos: o muro da arena estava girado meio gomo (9°, uns 6 m de dourado no lado roxo), o meio sol do centro do emblema virava para os dois lados e quem escolhia um herói da Escuridão via o chão dourado na frente. Agora:
  - `Arena3D.coliseu` com `meio: true`: a linha passa na beira de dois gomos (`aberta: true` põe o portão em cima dela); `plateia` e tochas acompanham. Emblema novo por `scripts/emblema_meio.py` (o original continua em `originais/`).
  - `3d/palco.js`: a linha fica sempre no meio da tela, com um gigante de cada lado, o eclipse atrás do Kravenox, o sol atrás do Thornox e o céu rachado no meio (`LimiarIlha.outroCeu(true)`); o lado do herói escolhido acende. Para os vídeos: `Palco._.gigantes/astros/arena`.
  - **Arena das Facções**: o muro estava torto do mesmo jeito, o portão estava FECHADO por um gomo dourado (atravessava-se a parede) e as torres de fora estavam com as cores trocadas. Consertado.
  - Trailer (deitado e em pé), abertura, cartão do link e capas das novidades refeitos com as 12 cenas novas.
- 25/12 **Erya, 4ª classe**: "A Escolha Final" da 3ª e da 4ª classe tinham o mesmo id e dividiam nível e recarga (a segunda não saía pela barra). A da 4ª agora é **A Última Escolha** (`escolhaFinal4`); quem já tinha fica com o nível nas duas.
- 25/12 **Saída das masmorras**: quem entra na Arena de Duelos, no Templo, na Cripta ou na Mina pelo portal do Limiar sai na frente dele (`central.js`, fim do arquivo). Pelo Doran, em Solmira, continua saindo em Solmira.
- 25/12 **Faixa preta embaixo no iPhone** (cinco prints do Rone; faltam 59 pontos, a barra do relógio, quando o app da Tela de Início recarrega): objeto `Tela` em `game3d.js`. Cutuca o iOS de cinco jeitos para medir de novo; se nenhum resolver, põe o botão "Toque aqui para usar a tela inteira" na própria faixa e, se a pessoa consegue tocar ali, estica tudo (`html.tela-cheia`) e lembra. `Tela.nota` conta o que foi tentado. Recarregar agora é `recarregar()`, não `location.reload()`. Simular: `TELA=1` no `vivo.js`. **Falta o Rone confirmar no aparelho dele.**
- 25/12 **Visita às Catacumbas** (o Rone, com a Lady no nível 51: "Não consegui nadar pra baixo na catacumba pra poder entrar"): quem está abaixo do 110 desce e anda no 1º andar sem ser visto, sem lutar e sem ganhar nada (`visita()` em `catacumbas.js`, `P.visita` em `game3d.js`); os monstros da visita são só daquele jogador. A caçada continua a partir do 110.
- 25/12 **Emoji vira ícone pintado nas conversas** (`EMOJI_ARTE` e `pintaEmojis()` em `arte-icones.js`, chamado por `dialog()`); item em opção de conversa usa `icoTxt(id)`. Emoji novo com desenho: pôr no mapa. A placa do NPC de perto virou texto da página (`.npc-pl`), nítido no celular.
- 25/12 **Sítio esculpido** (`3d/sitio3d.js`): vaca, ovelha e galinha com ossos (eram desenhos de pixel), plantação em 3D nas três fases, cerca, cocho, espantalho, galinheiro, poço, carrinho, moinho girando e o Quintal dos Mascotes. As peças paradas só são montadas quando alguém chega perto.
- 25/12 **Minimapa e mapas novos** (`3d/mapas.js`; o Rone: "a outra coisa pra revisar é o mapa e mini mapa também"): cada mapa foi **fotografado de cima dentro do jogo** e o minimapa mostra o lugar de verdade com você no meio (monstros, passagens, NPCs com ícone, caminho do AUTO, grupo); em lugar fechado, a planta do andar sai da grade do `caminho.js`. O mapa grande usa as mesmas fotos (região, cidade com a lista de moradores e o que cada um faz, Limiar com as portas das masmorras) e o Mapa do Mundo é uma imagem pronta (`arte/mapas/mundo.webp` + `3d/mundo_dados.js`). **Mudou um mapa de verdade? Refazer a foto:** estúdio aberto (`PORTA=9341 node scripts/video/estudio.js 640 640 mundo`), `PORTA=9341 DENOVO=1 node scripts/mapas_de_cima.js <mapa>` (uns 2 min; `SO=i0,j0,i1,j1` faz só um pedaço), `python3 scripts/mapas_de_cima.py <mapa>` e `python3 scripts/mapa_mundo.py`.
- 25/12 **Placa em cima de cada NPC** (`3d/placas.js`): de longe o ícone pintado, de perto o nome e a função; a função também sai embaixo do nome na conversa. NPC novo: pôr o tipo em `POR_ID` ou `POR_NOME`.
- 25/12 **Janela de novidades refeita** (`3d/avisos.js`): capa grande com cena do jogo (`3d/arte/novas/`), lista ao lado e o uso de internet sempre no topo. Capa: `IMAGEM=nome` no `publicar.sh`, ou ele escolhe pelo assunto. Capas novas: tomadas `capa_*` em `scripts/video/tomadas.js`.
- 25/12 **Modo leve sozinho no celular fraco** (`MODO_LEVE` em `game3d.js`): liga quando o jogo fechou no meio da entrada, com pouca memória ou placa de vídeo antiga; névoa mais perto, sem sombra, menos peça miúda. Testar com `LEVE=1` no `vivo.js`/`base.js`. O chão dos mapas virou pedaços (`fatias()`), para não desenhar o que está atrás da câmera.
- 25/12 **A entrada do jogo ficou leve no celular** (o Rone: "o iPhone 12 Pro Max sofreu pra começar a jogar"). Causas e consertos: (1) `VFX.warm` compilava a cena INTEIRA no primeiro segundo (198 programas de placa de vídeo; agora uns 90, uma peça de cada vez: usar sempre `VFX.compila([objeto])`, nunca `renderer.compile(scene, ...)`); (2) as fotos das árvores voltavam da placa de vídeo para o processador (1 s; agora ficam nela); (3) a abertura em vídeo baixava 9 MB no meio da entrada (agora versão `_leve` no celular, começa a tocar enquanto baixa, e quem já viu não vê de novo sozinho); (4) o mapa do mundo era desenhado 12 s depois de entrar (0,7 s travado); (5) o Guerreiro Cristalizado (550 KB) baixava para todo mundo. **Medir sempre com `node scripts/teste/partida.js`** (tempo, memória, programas, o que baixou). No mesmo dia: `juntar()` do ateliê (`pintura3d.js`) reescrito, 7 vezes mais rápido com o mesmo resultado, e os avisos antigos saíram para `3d/avisos_antigos.js` (só baixa em "Mais antigas"; `scripts/avisos_velhos.py`). JavaScript da entrada: 11,7 s → 5,4 s na máquina de teste.
- 25/12 **O site só baixa o que mudou** (`scripts/site/sw_modelo.js` + `scripts/site/lista.py`, chamados pelo `publicar.sh`): cada arquivo tem impressão digital em `mmo/lista.json`; abrir o jogo não vai à internet (só confere o `sw.js`), e versão nova mostra a telinha "Atualizando", baixa os arquivos que mudaram e abre. Não editar `mmo/sw.js` à mão. Teste: `node scripts/teste/site.js` (e `ANTIGO=<commit>` para a passagem de versão).
- 25/12 **Conversa com retrato**: quem fala aparece grande ao lado da janela (`3d/retratos.js`, chamado por `dialog()`), 76 retratos em `3d/arte/falas/` fotografados dos modelos por `scripts/retratos_npc.js`. Os personagens do livro usam a figura do kit do Quadros do Cisma, para serem iguais nos três jogos (pedido do Rone).
- 25/12 **Personagens do livro nos cinco Capítulos** (`3d/vozes.js`): Aster, a Velha do Templo, o Bibliotecário, a Mulher sem Rosto e Liora, com quatro missões cada um (tipo novo 🟠 `capitulo` em `quests.js`), pistas pelo mapa e uma Página do Fim por Capítulo; as cinco, com a Cronista Ilda, dão título e aura. As 100 frases entre aspas foram conferidas no livro (`scripts/teste/vozes_livro.py`); o caminho inteiro, em `scripts/teste/vozes.js`.
- 25/12 **Trailer e abertura refeitos com a legenda mais lenta** (o Ludi: "passou rápido demais"): cada frase fica na tela pelo menos letras/12 + 0,6 s, com letra maior e fundo mais escuro; `python3 scripts/video/roteiros.py` avisa se alguma ficar curta. O trailer passou de 58 para 84 s e a abertura de 33 para 46 s, com a trilha recomposta nos cortes novos e as cenas refilmadas com o andar novo e sem boneco antigo na praça. `VERSAO` da abertura = 2 (todo mundo vê de novo uma vez).
- 25/12 **Os outros jogadores em fotos prontas**: antes cada aparelho fotografava o modelo dos outros na hora (demorava, pesava no celular e, até ficar pronto, aparecia o boneco antigo chapado; dava para ver no trailer). Agora as folhas já vêm prontas: `3d/arte/formas/<herói>/NN_anda.webp` (8 direções x 11 poses: parado, 8 passos, 2 de ataque; 66 folhas). **Mudou o corpo, as peças ou o `andar.js`? Refazer com `scripts/folhas_outros.js` e subir `FOLHAS_V` em `formas.js`.** Se uma folha faltar, o jogo fotografa como antes.
- 25/12 **Castelo da guilda refeito por dentro** (`3d/castelo_pecas.js`): cada sala com a sua arquitetura. Saguão gótico com vitrais, rosácea e dossel de veludo atrás do trono; arsenal de pedra com a relíquia do Campeão Sombrio; banquete com lambri, troféus e chaminé; biblioteca com livros até em cima; vestíbulo com os guardiões de pedra e o portão. O estandarte da guilda está nas paredes e nas colunas. O que vai em cada parede fica na tabela `VAOS`. A câmera agora pode baixar (antes era presa olhando para o chão): a parede inteira que estiver na frente some (`LINHAS`, `paredesNaFrente`).
- 25/12 **🌑 A Noite Vermelha: O Primeiro Devorador** (livro I, "A Queda da Primeira Cidade"; o evento foi criado para o jogo): todo dia às 12h, 17h e 22h o céu fica vermelho e ele pousa num mapa aberto por 20 minutos (`3d/devorador.js`). É o mesmo para todos: a vida mora no servidor em unidades (`m.fracao` em `partilha.js`) e cada jogo ajusta ao nível de quem luta. Carapaça corta metade do dano; tocar nas três memórias azuis abre a carapaça por 20 s (dano em dobro). Prêmio sorteado para cada um que ajudou, com carta própria. Aba "Noite Vermelha" no painel de Chefes. Teste com dois jogadores: `scripts/teste/devorador.js`.
- 25/12 **Andar e correr de verdade** (o Rone: "eles tão andando igual João bobo, não tá um andar normal"): o movimento que veio com os modelos balançava o corpo 8,5 graus de lado e quase não abria as pernas, e os heróis andam a 6 m/s. `3d/andar.js` (`Andar.troca`) calcula os clipes `andando` e `correndo` para cada esqueleto quando o modelo chega: o pé manda (preso no chão no apoio, joelho dobra na volta, calcanhar levanta na saída), quadril não tomba, peito gira ao contrário, cabeça firme, braço contrário à perna, arma e livro não viram, cabelo, cauda e vestido vão atrás. `formas.js` mistura os dois pela velocidade (corre acima de uns 3 m/s) e a folha dos outros jogadores tem 6 passos (eram 4). Ajuste fino: `MODO` e `JEITO` no topo do arquivo. Para ver passo a passo: `scripts/teste/passarela.js` (herói ou morador, de lado, de frente ou de quina). Moradores de vestido comprido dão passo mais curto (`povo3d.js`).
- 24/12 **Brinde de Natal do Ludi** (o Rone: "um código pra ele abrir que dá um gorro de natal que dura até o dia 31"): código **NATALDOLUDI** (💎 Loja → Código, ou o link `.../mmo/?presente=NATALDOLUDI`), só vale no personagem Ludivicki. Cai uma caixa de presente, abre e o gorro 3D voa para a cabeça dele (`3d/gorro.js`; todo mundo vê; some sozinho na virada de 31/12). Outra peça de festa: pôr em `CAT.gorro` (`cosmeticos.js`, com `ate`) e o código em `CODIGOS` (`loja.js`, campo `gorro`). Ícone: `scripts/icone_gorro.js`.
- 24/12 **Vídeos do jogo** (o Rone: "um vídeo pra entrada tipo um trailer que vai ser a divulgação do jogo e pra abertura um outro vídeo"; "tem que mostrar quem é lado negro e quem é do lado da luz"): tudo filmado dentro do próprio jogo, em `scripts/video/`. `estudio.js` abre o jogo, `camera.js` controla o relógio dele quadro a quadro, `tomadas.js` tem as cenas (câmera, herói, golpes), `filma.js` faz prévia ou grava, `grava_tudo.sh` grava em grupos, `trilha.py` compõe a música com os cortes marcados, `letreiros.js` desenha as letras, `roteiros.py` diz o que entra e quando, `monta.py` junta (`d` deitado 1920×1080, `p` em pé 1080×1920; com `.jpg` no fim faz só uma folha para conferir) e `capa.py` faz a imagem do link. **Abertura** (33 s, prólogo do livro I e os dois lados) em `3d/video/abertura.mp4`: toca na primeira entrada de cada aparelho, com Pular (`3d/abertura.js`, chave `kvx_abertura`; mudou o vídeo? subir `VERSAO` para todo mundo ver de novo); depois fica em "Ver a abertura" e "Ver o trailer" na tela inicial. Os vídeos ficam fora do cache do `sw.js` (o iPhone não toca vídeo guardado por ele). O link do jogo agora mostra capa no WhatsApp (marcas `og:` em `3d/index.html`, `arte/ui/capa_redes.jpg`).
- 24/12 **Valtrion esculpida** (`3d/valtrion.js`): a montaria era de bolas e cones; agora é uma malha só com 29 ossos, penas em degradê, asas que abrem em leque na corrida, armadura, sela e cauda com olhos de cristal. `montaria.js` cuida de montar, descer, som e rastro.
- 24/12 **Chefes do livro II** (esculturas novas do outro Claude): a **Sombra de Seis Asas** (Capítulo I) usa a escultura do Primeiro Irmão (cap. 11: quatro braços, seis asas, rosto sem boca, coração negro); **Caos** (caps. 7 e 8) sai de uma rachadura em qualquer Capítulo depois de uns 45 a 85 monstros (depois, 110 a 170), fica 5 min, troca de lugar com o jogador e solta três golpes juntos (`abreCaos` em `capitulos.js`; teste: `Capitulos._caos(i)`); **A Coisa que Dormia** (livro I, cap. 7) guarda o 30º andar do Abismo. As criaturas e os retratos antigos foram trocados pelas versões corrigidas (braços e lâminas saíam quase pretos). Falta usar: `devorador` (O Primeiro Devorador, livro I, cap. 30).
- 24/12 **Missões dos irmãos** (o Rone: "não dá mais pra fazer elas, o Kravenox não está mais na Torre"): testado, as nove etapas finais contam o dano no Primeiro Silêncio, que ficou no lugar do Kravenox no topo (`node scripts/teste/irmaos.js`). A dificuldade continua igual de propósito: "ficar difícil e fazer todo mundo andar nos mapas". O texto agora diz quem é, onde e quando, e tem o botão de ir até a Torre.
- 24/12 **O povo do Reino em 3D** (`3d/povo3d.js`; o Rone: "depois pensar em todos NPC do jogo"): 61 NPCs com rosto, cabelo, roupa, objeto e gesto próprios, mais 11 do castelo, da casa e das lojas (o Bobo da Corte!) e 22 moradores que andam de verdade (feirantes, guardas e quem passa na rua). Guarda-roupa: `CAB`, `BAR`, `CHA`, `ROU`, `IT`; a ficha de cada pessoa é uma linha (`ficha('Nome', {...})`). Uniformes: Guia de Viagem (casaco azul, pena da cor da cidade, placa de setas), Curandeira (gota de ouro), Mascate (mochilão). `SpriteKit.actor({ kind: 'dir', base: 's_...', nome })` já devolve gente em 3D. Peso: cinco níveis de detalhe (`Gente3D`), só existe quem está perto, e a forma sai da memória 40 s depois; na praça, 26 pessoas na tela custam uns 60 mil triângulos. A **Lira** segue o livro (I, cap. 4).
- 24/12 **Palco dos heróis** (`3d/palco.js`; o Rone: "na hora que escolher o personagem tem que ter uma animação de como são e como ficam, usando as skills, e explicar de que lado da facção eles são" e "trocar o char do login pro modelo"): arena partida ao meio (Escuridão com o Kravenox gigante, Luz com o Thornox gigante). **Criar**: o herói mostra sozinho como começa, seis fases e uma habilidade de cada (as cenas e os sons do jogo, num boneco de treino); dá para tocar numa forma (11 pontos) ou numa habilidade; ficha com jeito de jogar e o lado dele. **Vagas**: os personagens da conta de corpo inteiro na forma em que estão. Conta nova vai direto para a escolha. Tudo sai da memória ao entrar no jogo. Teste: `PORTA=9335 node scripts/teste/escolha.js` e `fala.js`.
- 24/12 **Os seis heróis em 3D**: chegaram do outro Claude (`kit-kravenox/herois`) a **Seraphyne** (aprovada), a **Erya** e a **Mãe** (o Rone liberou seguir sem aprovar cada uma), dez formas cada; preparo com `scripts/formas_heroi.py`, cores e tamanhos em `Formas.FORMAS`, nomes das folhas em `Degraus.H`. A **Erya também é uma criança** (uns oito anos, livro II, cap. 1): vestido longo e largo, nada justo, em qualquer forma, traje ou efeito, como a Lyra.
- 24/12 **Sons das habilidades refeitos** (o Rone: "não tô gostando do som das skills", com vídeo). Medido no vídeo: 8 sons por segundo empilhados, quase tudo grave, no teto. Agora cada habilidade tem **uma assinatura só** (`HAB` em `3d/som.js`; sons em `scripts/som/habilidades.py`, uma família por herói), a luta tem mesa própria (corta o tremor de baixo, não empurra a música), som repetido vai ficando mais baixo (`cansaco`) e nascem no máximo três juntos. Peça de luz (`Golpes.luz`) só toca sozinha quando não há assinatura. Comparação no mesmo teste: antes 59% da força abaixo de 120 Hz e pico no teto; agora 11% e folga. **Montaria** (reclamação do Ludi): o anelzinho de cada passo tocava "vento" de magia 5 vezes por segundo; agora pata macia, pena e um pio raro (`mt_*`).
- 24/12 **Uma música para cada lugar** (o Rone: "vamos criar identidade"): `scripts/som/musicas5.py`, 12 novas: Limiar "Onze Portas" (11 pulsos), Campos, Sítio, Sua Casa, Ponte dos Mortos, Cidade Submersa, O Fundo, castelo da guilda, Cofre dos Blocos (marchinha), Trilha dos Ventos (corrida), Fliperama (som de máquina antiga) e a tela de entrada "O Reino que se Partiu" (`t_reino`, o tema do jogo). Não sobra lugar com trilha antiga; ela continua no painel de som ("Clássica").
- 24/12 **Portas da Torre e do Abismo** (o Rone: "está feio ainda"): `Torre3D.escada` com portal de pedra, corrimão, passadeira, folhas pintadas com cadeado e selo que abrem quando o andar é limpo, setas de luz e placas. Teste novo: `caminhos.js escadas` (24 de 24) e `masmorras` com Torre e Abismo (todos chegaram, parado 0 s).
- 24/12 **Fendas do Vazio por dentro** (`3d/fendas_pecas.js`, `Fenda3D`): Campanário (torre aberta para o Vazio, seis sinos, relógio parado e o Sétimo Sino, que balança de verdade e solta uma onda de luz na badalada), Cidade das Cinzas (doze casas queimadas, gigantes na fumaça, braseiros) e Trono do Rei do Vazio (colunas, espadas gigantes, tapete rasgado e o trono de lâminas sob o eclipse). Montadas na primeira visita. Teste: `SO="fenda sinos"` (cinzas, trono) em `caminhos.js masmorras`, uma por vez.
- 24/12 **Limiar refeito** (pedido do Rone: "desde os bonecos de entrada que são zuados até os portais, as placas e as arenas"):
  - `3d/limiar_ilha.js` (`LimiarIlha`): céu do Vazio (eclipse, nebulosa, rachadura), praça da rosa dos ventos, ruas de laje, canteiros com árvores e capim, lampiões, beirada, ilhotas, minimapa próprio e **uma linha de luz da praça até cada porta**. O **Marco** no meio da praça lista as masmorras e leva o herói andando sozinho.
  - `3d/limiar_pecas.js` (`Limiar3D`): **uma fachada própria para cada masmorra** (templo, cripta, coliseu, mina, campanário com sete sinos, cidade queimada com a mão do Gigante, trono, blocos, velas, fliperama, livros), o véu com a foto de dentro, a placa com selo e o tablado do pregoeiro. Masmorra nova na Central: acrescentar em `FACH`, `OBS`, `FOGO`, `TOPO`, `POSTE` e tirar a foto com `scripts/janelas_masmorras.js <id>`.
  - `3d/gente3d.js` (`Gente3D`): **onze pregoeiros e o Guardião do Poço em 3D com ossos**, cada um com corpo, roupa, objeto e gesto (a mão vai aonde a pose manda: `alcanca`). Serve para trocar os outros moradores depois.
  - `3d/arena_pecas.js` (`Arena3D`): coliseu de gomos, plateia e chão das duas arenas. **Arena das Facções** com Kravenox e Thornox na décima forma (25 m; na batalha, o protetor é o mesmo corpo, com 15 m) e **Arena de Duelos**. Só são montadas quando alguém chega perto.
  - Placar das facções com moldura e uma balança que pende para o lado que tem mais pontos. Portais de fora mudaram de lugar (x ±96, z 4 e 64) para aparecerem entre os da frente.
  - Desenhos por quadro na praça: 323 → 84; olhando para o sul, 560 → uns 140. Teste: `node scripts/teste/caminhos.js limiar` (40 de 40).
- 24/12 **Torre e Abismo por dentro** (`3d/torre_pecas.js`, `Torre3D`): **doze alas**, uma a cada dez andares, com o nome e o cenário tirados dos guardiões que já existiam (O Cárcere, As Brasas, O Gelo do Vazio, Os Ecos Partidos, O Arsenal das Cinzas, O Tear das Sombras, Os Olhos, A Capela do Silêncio, O Limiar do Silêncio; Abismo: As Minas Rubras, As Fossas de Ácido, O Ninho). Uma malha por ala, a mesma nos dez andares, e um desenho para todos os fogos (uns 50 desenhos por quadro; eram 65 a 89). Os **24 guardiões** têm corpo próprio (`GUARDA`). As paredes, o piso, as escadarias e as regras continuam no `tower.js`. Teste: `SO=torre` e `SO=abismo` em `caminhos.js masmorras`.
- 24/12 **Templo do Eco Selado** refeito (`3d/templo_pecas.js`, `TemploEco3D`): as regras são as mesmas (`templo.js`); as pinturas do Rone no piso, parede, friso, teto e porta continuam. Entraram colunas com volutas, os Guardiões da Escuta, braseiros, lâminas em meia-lua, altares, espelhos de ouro, o abismo com fundo de verdade e lajes com a espiral do eco (`runas`). Cada sala é montada na primeira visita. O Guardião do Eco, o Capataz da Mina e o Guardião das Cartas têm corpo próprio (`Criaturas3D.vestir`). Teste que joga o templo inteiro sozinho: `node scripts/teste/templo.js`.
- 24/12 (revitalizar, por dentro) **Mina da Forja** e **Cripta das Cartas** refeitas (`3d/masmorras_pecas.js`, `Masmorra3D`): caverna com galerias, trilhos, fornalha gigante e rios de lava; salão gótico de doze lados com abóbada de estrelas, as oito arcanas vivas nos nichos e cartas voando. Montadas só na primeira visita (uns 100 ms). O molde (`criarMasmorra` em `minas.js`) agora recebe `sala: R => ({ G, obs, ar, update })`. Teste: `SO=mina node scripts/teste/caminhos.js masmorras` (e `SO=cripta`).
- 24/12 **Monstros esculpidos** (versão leve do outro Claude, 2.500 triângulos, uns 150 KB cada, em `3d/arte/criaturas`): Larva da Essência, Eco Faminto, Raiz Rastejante, Fragmento Errante, Sentinela do Vazio, Larva Alongada, Larva Encouraçada, Raiz Negra e Eco das Cinzas usam as esculturas (`DE` em `3d/criaturas.js`, com cor própria: `tom`, `bri`, `sat`, `borda`). O movimento é por região do corpo, na placa de vídeo (`mexe`).
- 24/12 **Três monstros novos**, do universo do Rone (`NOVOS`): **Verme de Dentes** (Nv 16, areias; nome provisório), **Sentinela Esférica** (Nv 20, Cratera do Cisma) e **Servo do Primeiro** (Nv 36, leste de Valdora; livro I, cap. 21). Com carta, retrato, saque, voz e caçada no quadro. Entraram no fim de `SPAWNS` (o número da linha é usado para dividir os bichos entre aparelhos: nunca pôr no meio). O **Soldado de Pedra** (livro II, "A Guerra dos Mundos") está escrito em `F`, falta lugar para ele.
- 24/12 (revitalizar, 10ª parada): **Solmira por fora**. `3d/solmira_pecas.js` (`Solmira3D`): **Catedral** gótica (arcobotantes, galeria, sino, flecha, a torre quebrada agora com andaime de obra) e **Castelo** (palácio, torre de menagem com guaritas, torres de alturas diferentes, passadiço), cada um uma malha só (antes, centenas de peças). Continuam a rosácea, o brasão e os estandartes pintados do Rone. Ruelas de pedra na frente das casas (`RUAS_PEDRA`) e quintais (hortas, varais, lenha, roseiras, cercas, bancos, estátua do sol) soldados em blocos.
- 24/12 **Fonte da praça** refeita (`Solmira3D.fonte` e `.agua`): bacia de oito lados, golfinhos, duas taças em concha, sol de latão, mosaico do sol no fundo da água, véus, jatos e gotas na placa de vídeo. **Miudezas** (`3d/props.js` novo): pedras, tocos, troncos, barris, caixas, pipas, baldes, postes com cesto de flores, baús (três tipos) e o túmulo do cavaleiro. Saíram os 11 objetos escaneados de fora (menos 4,5 MB para baixar). A praça foi de 549 para 323 desenhos por quadro.
- 24/12 **Portais entre mapas** refeitos (`3d/portais.js`): cinco arcos com a cara do destino e o véu é uma janela com a foto do lugar (`scripts/janelas_portais.js` → `arte/ui/janela_<tema>.webp`). Quatro desenhos cada (eram 40). O Limiar vai usar as mesmas peças. Quadros de caça e baús também: um punhado de desenhos em vez de 20 e 14.
- Ajudante novo: `Pintura3D.emBlocos(peças, forma)` junta peças paradas em blocos soldados, montados aos poucos quando alguém chega perto (`Pintura3D.obras` no laço do jogo).
- 24/12 (revitalizar, 9ª parada): **Praia de Cômodo** refeita (criada para o jogo). `3d/praia_pecas.js` (`Praia3D`: mar com ondas que quebram e lambem a areia, falésia, Pedra Furada, cais, saveiro, barcos, farol, sombreiros, redes, gaivotas, golfinhos) e `3d/praia.js` (o lugar: trilhas, dunas, rampa do cais, dá para molhar os pés). Espécies novas no `bosque.js`: `coqueiro`, `bananeira`, `hibisco`; famílias 9 a 11 do `casas3d.js` são as casas de tábua pintada (`house(..., 'praia0'/'praia1'/'praia2')`). Céu próprio (azul de dia, laranja no pôr do sol) em `game3d.js` (`PRAIA_H_`...). `caminhos praia`: 27 de 27, parado 0s; 46 a 116 desenhos por quadro.
- 24/12: **chefes esculpidos** do outro Claude (`3d/criaturas.js`, `arte/criaturas/`, preparo em `scripts/criaturas.py`): Rei do Vazio, Gigante do Vazio (com o punho que cai do céu no lugar do pisão), Sentinela sem Rosto e Larva-Mãe. Uma peça só, movimento por região na placa de vídeo (função `mexe` de cada um). Prontos para usar depois, já com movimento escrito: `coisa` (A Coisa que Dormia) e `devorador` (O Primeiro Devorador), que ainda não são chefes no MMO. Monstros comuns: esperando a versão leve (~2.500 triângulos) em `kit-kravenox/criaturas/leves/`.
- 24/12: **ícone Evoluções** no menu de cima (ideia do Rone), com a página "Como funciona" (regras e tabela de nível, missão e poder das dez formas). Ícone por herói: `scripts/icone_evolucoes.py`.
- 24/12, **falha encontrada:** desde 18/12 os testes automáticos entravam no servidor DE VERDADE (o endereço local ia codificado e o jogo não reconhecia), criando contas `teste123456` com personagens `Pr123456`. Corrigido em `3d/nuvem.js` (localhost nunca vai para o servidor real, só com `?servidor=real`) e com trava em `scripts/teste/base.js`. As contas antigas ainda existem no servidor, escondidas das listas; apagar só com o OK do Rone.
- 24/12: **banco de jogadores** (o Rone: "a gente tinha que saber que level o jogador está"). No servidor (`servidor/src/index.js`): tabela `jogadores` (uma ficha por personagem, atualizada quando ele salva), `historico` (uma linha por dia jogado) e as rotas `GET /conta/niveis` (pública, 100 maiores níveis), `/conta/jogadores` (só o dono) e `/conta/souodono`. O dono é a conta que tem o personagem de `DONO_PERSONAGEM` no `wrangler.toml` (Lady Ingrid). No jogo: `3d/niveis.js`, abre por Recordes. Os botões só aparecem se o servidor novo estiver no ar.
- 24/12 (prints do Rone): **cartão-postal de cada cidade** ao entrar nela e no Guia de Viagem (`arte/ui/selo_<zona>.webp`, foto do lugar de verdade; refazer com `scripts/selos_cidades.js` quando a cidade mudar; frase em `ARTE_CIDADE`). **Passos** sem nota e bem mais baixos (era o "ploc ploc": `scripts/som/banco.py`, passos). A barraca de pães do TRELLIS (textura quase preta) deu lugar à padaria do ateliê.
- **Cidades:** as nove já passaram pela revitalização. Faltam por dentro: Sítio, Torre e Abismo, Mina, Cripta, Templo do Eco, castelo da guilda; e o Limiar por último.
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
