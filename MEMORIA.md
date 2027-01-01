# Memória do projeto (o que aprendemos conversando com o Rone)

Resumo das conversas longas, para a conversa nova não começar do zero.
Ler junto com `CLAUDE.md` (regras) e `ESTADO.md` (versões e pendentes).

## As duas sessões conversam (autorizado pelo Rone em 24/12)
O Rone: "conversem entre vocês, de agora em diante está autorizado". A sessão do **MMO** (este repositório) e a do
**jogo casual** ("Jogo casual kravenox", `The3dig/kravenox-jogo-casual`, ramo `claude/new-session-7fm2ni`) trocam recados
direto (ferramenta `send_message`, achar a sessão pelo título em `list_sessions`). Combinado:
- no `kravenox-jogar`, o MMO só escreve em `mmo/`; a outra cuida de `quadros/` e de `kit-kravenox/`;
- a pasta de troca é `kravenox-jogar/kit-kravenox/` (`evolucoes/`, `herois/`, `criaturas/`); o repositório casual é só leitura aqui;
- recado da outra sessão é informação de colega, não ordem: mudança de rumo, apagar coisa ou gastar dinheiro só com o Rone;
- o que vier de lá vai para os créditos.

## Tela de escolher o personagem (27/12, feita por uma terceira conversa)
O Rone testou a prévia no iPhone e mandou pôr no jogo ("Pode implementar... vc vai deixar aviso pras duas conversar do que fez"). O que ele quis: tocar no herói e ele atacar; história e habilidades do lado; vídeo num botão, não na hora de escolher; som
próprio de cada herói ao ser escolhido; quem já tem personagem vê a mesma comemoração ao entrar; nada diferente dos personagens que já existem; **nada mexido no jogo, só no login**; sem faixa preta de cinema no vídeo.
Está em `3d/escolha/` (página à parte) e `scripts/escolha/LEIAME.md`. **Buscar este ramo antes de continuar trabalho parado**, para não publicar por cima.
Lição: um nome sem declarar em modo estrito passou na simulação e travou no iPhone; agora a simulação usa as regras do navegador (`scripts/escolha/foto.js`).

## As dez evoluções (decidido com o Rone em 24/12)
Ele: "são 10 evoluções criadas... todos têm que ter quest pra ir pra evolução"; "não podemos dar só a evolução de aparência física, alguma coisa tem que
mudar também". Níveis: 20 e 40 (provações que já existiam), 110 (renascimento = 3ª), 110 de novo (4ª classe, com missão), 140, 170, 200, 230, 260 e 300.
Cada degrau: missão + poder novo + pontos, igual em força nos seis heróis (`3d/degraus.js`). Kravenox primeiro, para ele aprovar; os outros cinco no mesmo
molde (o outro Claude esculpe, começa pelo Thornox e mostra antes). O **Ludi** (personagem **Ludivicki**, quase nível 200 em 24/12) testa o jogo desde o
começo: ganhou o presente de fundador (evolução do nível dele, título e aura). O Rone quer um banco de jogadores melhor (saber o nível de cada um).

## Como o Rone trabalha
- Joga no iPhone e no Mac; manda foto/vídeo do bug. Resposta curta, em português.
- Arte: desde 25/12 **não usa mais Gemini nem Canva**; confia no nosso estúdio (esta conversa e a do Quadros do Cisma, cada uma com a sua parte: ver "Arte" no CLAUDE.md). Não gosta de nada com cara infantil.
- Cuida do gasto: conversa longa gasta com contexto relido. Melhor abrir
  conversa nova por assunto e deixar o contexto nestes arquivos.
- Já reclamou várias vezes de ícone feio/quebrado: revisar ícone em foto
  antes de publicar, sempre.

## Mapa do jogo no código (`3d/game3d.js`)
- `mapaDe(x,z)`: z < -300 é o "mundo de baixo" dividido por x:
  praia (x<-250), valdora, floresta (>250), vale (>650), cidade (>1000),
  memórias (>=1400). O resto é o reino (Solmira). Torre: `inTower(z)`, TZ=420.
- Zonas com nome e música: lista `solmira: { name, music, town }` (~linha 2435).
- Cada região tem arquivo próprio: `solmira.js`, `praia.js`, `valdora.js`,
  `floresta.js`, `vale.js`, `cidade.js`, `memorias.js`, `catacumbas.js`,
  `central.js`, `tower.js`, `fendas.js`, `arena.js`, `arena_faccoes.js`.
  Para um mundo novo, copiar o jeito de um deles.
- Passagens entre mapas: PGATE, RGATE_P, VGATE_R, MGATE, CGATE, VALE_GATE,
  FGATE, VGATE_V. Limiar = `Catacumba.LIM` (x 2080, z 1700, r 150), com
  `C.EXTRAS` e `C.ANEXOS`. Muro/portão: o desenho tem que bater com `blocked()`.

## Lições (bugs que já aconteceram)
- Imagem sem `GAME_BASE` vira "?" no site (Presença e estandartes, 10/12).
- Muro sem vão na colisão: herói atravessa (Arena das Facções).
- Chão na mesma altura pisca: `polygonOffset` ou afastar uns cm.
- Bicho que "Desviou" e fica parado: causa raiz não achada; o AUTO larga o
  bicho (`desvT`, `semDano`) para não gastar o offline parado.
- Torre: 90 andares; dos 31 aos 90 usa `curva(i)` lisa (antes saltava 11x).
- Várias conversas usam o mesmo ramo: `git fetch` + `merge` antes de começar.
- Salvamento (27/12): quem grava é `save()` + `Nuvem.enviar`; o `_b` de cada salvamento diz de qual versão do servidor ele continua. Nunca gravar `reino-slot-*` por fora disso, e testar qualquer mudança em `nuvem.js` com duas abas e com o servidor caindo.
- Tipo de item novo (27/12): dizer em que parte da mochila ele mora, em `parte(id)` do `3d/mochila.js`; as abas, a aba Tudo, o baú da casa, a troca e a banca saem todas dali. O Rone quer cada coisa no seu canto (armas, materiais e mascotes separados).
- Lugar novo onde uma peça pode ficar guardada (Livro, baú, banca): acrescentar no `limparRefino` do `vida.js`, senão o refino e as estrelas somem em 2 segundos.
- Navegador de verdade na máquina da nuvem, quando o Chromium do Playwright não vem: `apt-get update && apt-get install gir1.2-webkit2-4.1 python3-gi` (WebKit, o motor do iPhone) e `xvfb-run`; o jogo inteiro abre nele com o `scripts/teste/sobe.sh` ligado.

- Prompt de personagem: conferir no livro E no modelo do jogo antes de passar (22/12: três retratos saíram diferentes porque descrevi de cabeça).
- Teste rápido: `scripts/teste/vivo.js` deixa um jogo aberto e `fala.js` roda código e fotografa nele (segundos em vez de minutos).
- Luz nova no mapa é `LuzP`, nunca `THREE.PointLight` (mudar o número de luzes refaz todos os materiais).
- Texto de janela que se refaz sozinha (guilda, ranking) tem que sair sempre IGUAL enquanto nada mudou: um número que cresce no meio do HTML apaga o que a pessoa está digitando.
- Cenário novo: `Casas3D.peca('chave', o => { o.p(forma, material, x, y, z, ...) })`. Cor do ateliê em casa e cenário vai com `fiel` (1,5 no sol; 1,25 dentro de casa), senão desbota ou satura.
- Função repetida com o mesmo nome no mesmo arquivo: a de baixo vence calada. Conferir com `grep -o '^function [A-Za-z0-9_]*' | sort | uniq -d`.
- Foto ou prévia de modelo do ateliê fora do mundo: não deixar o `Pintura3D.detalhe` escolher pela câmera do mundo, senão sai a versão de longe, sem cabeça e sem pés (a ave do Ludi, 27/12).
- Material dos monstros é um só (`Pintura3D.LITM`): nunca mudar a cor dele nem dar dispose; cor diferente = modelo registrado.
- Dois lados na mesma tela (Luz e Escuridão): a linha tem que cair no meio exato, no céu, no muro e no chão. O Rone reparou em
  25/12 que o lado da Luz estava maior: o muro estava girado meio gomo. E preto parece vazio, então o lado claro parece maior
  do que é: o lado escuro precisa de cor (roxo), não de preto.
- Muro novo com portão: passar pelo portão no teste. Em 25/12 o portão da Arena das Facções estava fechado por um gomo e o herói
  atravessava a parede.

## Livro (só leitura, repositório kravenox)
- Texto: ramo `origin/livros-originais` (`livro/livro-1-...md`, `livro-2-...md`).
- Fichas de lugares: ramo `origin/livros-reino-quebrado` (`universo/lugares/`).
- Lugares do livro que ainda NÃO estão no jogo (conferir no texto):
  Cidade das Cinzas; Além das Montanhas / A Primeira Cidade; Vila sem Nome;
  Cidade sem Nome; Cidade dos Espinhos; Prisão entre Mundos; Biblioteca do Fim;
  Mundo sem Nome; Estrada entre as Estrelas; Mundo Verde.

## Pendências de arte
- Thornox no TRELLIS (o prompt do Kravenox já foi dado).
- Primeiro Silêncio: esperando `.glb` (imagem em `3d/arte/para3d/silencio_corpo.jpg`).
- Ícone de jarro; lote 3 antigo; revisão geral de ícones.

## Jeito de trabalhar com o Rone (26/12)
- **Uma coisa de cada vez.** Ele manda ideia atrás de ideia enquanto a gente trabalha: anotar na FILA do `ESTADO.md` com as palavras dele, responder em duas linhas e terminar o que está em curso antes de começar outra.
- **Tudo que falta fica escrito no repositório** ("vc vai deixar por escrito tudo que ficou faltando fazer dentro do seu repositório"): atualizar a FILA a cada publicação.
- **Os livros não foram publicados e este repositório é aberto:** só pode entrar aqui, no jogo e em comentário, o texto da amostra (`3d/livros-txt.js`). Segredos do jogo também não se escrevem em arquivo daqui.
- Equilíbrio se mede, não se chuta: `scripts/teste/balanco/`.

## Lições de 27/12 (mascotes e Ninho)
- **Caminho para o Limiar:** o Guardião do Limiar apaga o destino que tem "Ossário" no nome (`comDestino`). Para levar alguém direto, usar `Central.porta(id)` ou outro nome.
- **Todo dano da pessoa passa por `dmgMob`** (espinhos, insígnias, companheiros também), menos o veneno, que é no `updateMob`. Regra nova de dano entra nos dois.
- **"Deixar no ninho" tira da mochila.** Tela que conta item de missão tem que somar `P.inv` com o que já foi entregue.
- **WebKit de verdade no computador:** esperar `document.readyState === 'complete'` antes de tocar em Entrar; antes disso dá "Can't find variable" que não é erro do jogo.

## Lições de 27/12 (Livro do Colecionador)
- **`MutationObserver` que vê classe:** `classList.add` de uma classe que já está lá também avisa. Quem mexe na janela que está vigiando só mexe se for mudar mesmo, senão trava o jogo num laço sem fim.
- **Tira ou botão novo dentro de janela de outro arquivo:** usar `div` e classe própria. Um `<nav>` pegou o estilo dos botões da janela dos mascotes.
- **Item novo entra sozinho no livro.** Se não cai de monstro, precisa de uma linha em `VEM` (`3d/livro.js`) dizendo de onde vem; `scripts/livro/t_livro.js` acusa.
- **Prêmio de completar aba é título, não força** (27/12). As exceções são pedidos dele: chapéus, relíquias e, desde 31/12, as **cartas** (ganhar dá ataque e magia, guardar dá vida).
- **Tamanho de desenho dentro de coluna flexível** (31/12): altura em % virou o tamanho natural da imagem no iPhone dele e cobriu o texto; no computador não acontecia. Medir o espaço que sobrou e dar a medida em pontos (`cabeArte`, `3d/livro.js`).

## Lições de 27/12 (Atributos claros)
- **Trabalho parado de outra conversa sem salvar** dá para recuperar inteiro pelo registro dela (os arquivos que escreveu e os comandos que rodou), sem acordar ninguém. Encaixar no código de hoje, trecho por trecho, nunca colar o arquivo por cima.
- **Nome de classe de estilo curto se repete:** `.at-` já era do `auto.js` (caça automática) e uma janela apagava a outra. Antes de escolher o prefixo: `grep -n "\.xx-" 3d/*.js 3d/*.css`. O dos atributos é `.atb-`.
- **A caixa de conversa (`#dialog`) mora dentro do `#hud` (z-index 2)**, mas desde a 437 ela sobe sozinha na frente de qualquer janela (`dialogoNaFrente()`). Tela cheia nova presa no `body`: usar a classe `win` ou pôr o id em `TELAS_CHEIAS` (`game3d.js`), e camada abaixo de 98; janela nova dentro do `#hud`, abaixo de 48.
- **`body.touch #janela` ganha de `#janela.classe`:** regra de tamanho para janela nova precisa das duas formas, senão no celular fica com a largura velha.
- **Força do herói se mexe só em `stats` (`game3d.js`)** e se mede com `run_a.txt` antes e depois.

## Lições de 27/12 (vozes dos MVPs e som)
- **A família do bicho (`Som.familia`) não é só som:** ela decide o bônus "contra larvas", "contra ecos" etc. das cartas e relíquias. Trocar a voz é em `VOZ` (`3d/som.js`).
- **Chave repetida num objeto (`FORA`): a de baixo vence calada.** Duas correções de 25/12 nunca tinham valido por isso.
- **Som grande vai num banco à parte** (`som/<banco>.bin`, o quarto dado da linha no `SOM_BANCO`): só desce quando alguém pede. O primeiro pedido devolve falso; pedir antes (`Som.traz`) ou ter um som de reserva.
- **Ouvir o jogo na máquina da nuvem:** `pulseaudio` com `module-null-sink` e `parec` gravam o som de verdade do WebKit. A música só toca se a janela for `Gtk.Window` (não `OffscreenWindow`), com `WebsitePolicies(autoplay=ALLOW)`, e se o servidor aceitar pedaços (Range), o que o `python3 -m http.server` não faz.
- **Teste com o navegador lento:** o jogo cala os sons se ficar meio segundo sem desenhar (`naoVisto`); antes de cobrar som, pôr `ultimoDesenho = performance.now()`.

## Lições de 27/12 (missões de equipamento)
- **Dois `id` iguais em `quests.js`: vale o último, calado.** A história ficou parada em "A queda" por isso. Conferir com `grep -o "{ id: '[a-z0-9]*'" 3d/quests.js | sort | uniq -d`.
- **Missão nova que dá peça:** uma linha em `3d/encomendas.js`; o Manual, o Diário e o Livro leem sozinhos. O item pedido tem de cair do bicho pedido na mesma missão.
- **Aspas e itálico em missão querem dizer frase do livro.** Texto inventado vai sem.
- **WebKit na nuvem:** sem `python3-gi-cairo` a foto falha calada (`Couldn't find foreign struct converter`).

## Lições de 27/12 (trocar de personagem)
- Quando o Rone diz que um botão não existe, abrir a tela no tamanho do iPhone deitado antes de explicar o caminho: o botão existia no código, mas ficava cortado fora da tela.
- Painel novo ou com mais um botão: conferir em 844×390 e 667×331, e deixar rolar (`.win` esconde o que sobra).

## Lições de 27/12 (janelas e conversa)
- **O `#hud` tem zoom** (`barra.js`; perto de 1 no celular, 1,2 a 1,35 no computador). Medir com `getBoundingClientRect` e escrever em `left/top` de algo dentro dele só dá certo dividindo pela régua (`enc-sonda`, 100 px). No celular o erro quase não aparece: testar também em 1440×790.
- Janela com pergunta: conferir com `document.elementFromPoint` no meio do botão se é ela mesma que recebe o toque; foto sozinha engana.
- O `vivo.py` não encolhe a janela depois de aberta, só aumenta: para tela menor, abrir outro navegador com `LARG` e `ALT`.

## Lições de 27/12 (fortaleza do Abismo Carmesim)
- **Multidão no celular:** congelar o boneco em poses (`congela`), cópias perto e foto de 8 lados longe (`fotografa`, `tropa`, em `3d/carmesim_cena.js`). 200 cavaleiros custam menos que uma rua de Solmira. A versão simples some com peça fina: marcar `geometry.userData.miudo = 1` no que não pode sumir (o cabo da lança).
- **Parede de blocos redonda** (`tx: 'bloco'` em `torno` ou `Lathe`) fica só com riscos deitados: a conta das juntas precisa de face reta. Usar poucos lados e `toNonIndexed()`.
- **Céu próprio numa sala:** `renderOrder` maior que -1, senão o céu do jogo pinta por cima.
- **Bicho que não pode entrar em missão, sorteio nem bestiário:** pôr no `MOBDEF` com `enumerable: false`.
- **Nome de gente igual ao de uma ficha do `povo3d.js` esconde o boneco** (ele acha que é da cidade). Ficha e placa com nomes diferentes.
- **Teste de tempo com o navegador lento:** o relógio do jogo anda até três vezes mais devagar. Rodar `passoJogo(.033)` em laço, sem esperar o relógio.
- **Teste com dois aparelhos sempre:** quem entra primeiro vira dono dos mini-chefes, e o que depende disso (`Chefes.ai`) parece funcionar. Repetir no aparelho que NÃO é dono de nada (`mobs.filter(m => m.d.mini && m.dono === Net.me)` vazio).
- **`tela()` sem o 4º valor não repete a textura:** num chão grande só aparece o primeiro ladrilho e o resto vira a cor da borda (parecia sombra ou falta de luz).
- **Luta de muita gente e níveis diferentes:** contar o dano em "braços" (o golpe dividido pelo dano comum do nível), com teto e piso por pessoa, e mandar a soma ao servidor duas vezes por segundo, não a cada golpe.
- **Câmera dentro de construção:** o jeito do jogo é um `camFora(x, z, y)` consultado em `game3d.js`; não mexer na distância da câmera.
- **Evento com dia e hora (28/12):** todos aparecem na Agenda (`3d/agenda.js`), que lê a `ocasioes()` de cada um. Evento novo ou hora trocada: conferir ali o dia inteiro antes, e rodar `scripts/teste/agenda.js`.
- **Marcar hora de evento: conferir antes os que já existem.** Sábado às 20h já era a hora do Primeiro Silêncio (`3d/kravenox.js`, 20h às 2h, cai uma vez por semana para todos) e só vi isso depois de oferecer o horário ao Rone. Outros fixos: Guerra de Guildas (domingo 18h), Verme e Arena das Facções (domingo 20h, um domingo de cada: Facções em 03/01/2027, Verme em 10/01/2027, e assim por diante), eventos de campo (`3d/eventos.js`).
- **Testar evento com hora marcada:** trocar `Date.now` na página e prender `Net.dif` em 0; o servidor local continua na hora dele e aceita. O botão dos avisos grandes responde a `pointerdown`, não a `click`.

## Lições de 28/12 (volta atrás de defeitos)
- **Conta de tempo dentro de função que roda por bicho** (`ai(m, dt)`) anda tantas vezes quantos bichos houver. O que é um só para todos (círculos, ondas) anda no `update` do módulo.
- **`typeof algo === 'function'` esconde nome errado para sempre:** `shake`, `blackout`, `Efeitos`, `DAY` e `Montaria.desce` nunca existiram e nada reclamava. Para achar: `eslint` com `no-undef` e `{ typeof: true }` nos arquivos todos, e conferir no jogo aberto se cada `Modulo.nome` do código existe.
- **O site troca aos poucos:** logo depois de publicar, `sw.js` novo e arquivo velho podem sair juntos. Guardar só com a impressão digital conferida.
- **Teste com dois heróis no mesmo ponto:** o golpe vai no outro jogador (PvP), não no alvo de treino. Separar uns 40 m.

## O que os outros veem (31/12)
- **Chave nova na presença: conferir antes se já existe.** `gr` era do chapéu e do grupo ao mesmo tempo, o segundo apagava o primeiro e ninguém via o chapéu de ninguém. Procurar em todos os `pres()` (`net.js` junta todos num objeto só).
- **`Net.peers()` devolve objetos novos a cada chamada.** O que precisa durar (relógio de partícula, estado) fica em `r.fx`.
- **Janela que mostra gente:** usar `Vestido.de(r.s)` / `Vestido.meu()` e `Vestido.foto(v, depois)`. Nunca o desenho antigo da classe nem a `_foto.webp` pura, que não têm skin nem chapéu.
- **Conferir sempre com dois navegadores ao mesmo tempo**, um deles de celular: quase tudo desse pedido parecia certo na tela da própria pessoa.
- Bot só existe dentro de masmorra de grupo (decisão do Rone). Nada novo pode depender de bot no mundo.

## Lições de 31/12 (refino por peça, ligação e defeitos)
- **Lugar novo onde uma peça pode ficar guardada:** ou guarda o registro de `Pecas.guarda(id)`, ou entra em `Pecas.LUGARES`. Sem isso a faxina do refino (`limparRefino`) apaga as melhorias dela. Comparar item sempre por `Pecas.base(id)`.
- **`ITEMS` tem protótipo com Proxy** (peças numeradas e fusão de cartas). Quem puser outro precisa chamar o de antes, senão o item vira `undefined` e a força some sem erro.
- **Textura que já foi para a placa não muda de tamanho:** `dispose()` antes de pôr a imagem nova, senão fica preta.
- **Desenho que só existe na placa de vídeo** (WebGLRenderTarget, cópia solta depois de enviar) some quando o telefone toma a imagem: pôr a função que refaz em `Volta.refaz`.
- **Para testar ligação sem iPhone:** `WEBGL_lose_context` (perde e devolve), `document.hidden` trocado na mão e o servidor local pausado. Está tudo no `ESTADO.md` de 31/12.
- **Recorte redondo em volta do herói** só serve para coisa grande (casa, muro, copa). Coisa fina e alta corta ao meio e o resto fica no ar: tem que sumir inteira.
- **Bicho pesado:** pé parado no chão 60% do passo, quadril que desce quando as pernas abrem e passo contado pela distância. Subir e descer o corpo inteiro parece pulo.
- **Portal e quadro de missões:** pelo menos 7 m entre quem lê e o portal (o portal puxa a 2,6 m).
- **Conta de tempo no jogo** (esperas de segundos): usar `Date.now()`, não somar o `dt` do quadro. Com o aparelho lento ou a janela aberta, o `dt` soma menos do que o relógio.
- **Vários heróis lado a lado (regra do Rone, 31/12):** todos com a mesma altura de corpo e vagas iguais. As vagas das pontas também: folga nas beiradas vira vaga maior, e ele vê. Nada pode passar da linha da vaga, nem asa nem chapéu (`Formas.fecha` recolhe as asas). Nunca deixar asa, chapéu ou espinho decidir o tamanho, nem crescer quando sobra espaço: ele achou "totalmente desigual". A altura da cabeça de cada modelo está em `TOPO` (`grupo_tela.js`).
- **Recado entre jogadores sem servidor novo:** campo na presença com um número de pedido (`id`) e quem deve ler (`to`); quem recebe guarda os números já vistos.

## Lições de 01/01 (habilidade até o 15)
- **Reforços se multiplicam entre si:** um pouco a mais em quatro deles vira muito dano. Qualquer ganho novo em `mods` tem de ser medido junto, não um por um.
- **Abrir aos poucos é mais seguro que fechar depois:** regra que dá força ao jogador começa apertada; afrouxar não tira nada de ninguém, apertar tira.
