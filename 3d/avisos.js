// =====================================================================
//  Avisos e novidades: tudo o que é novo e importante aparece num painel
//  depois do login (uma vez por novidade) e fica no ❓ Ajuda.
//  O primeiro aviso é sempre o do uso de internet: o jogo é todo on-line
//  e, no 4G/5G, gasta dados do plano (crédito).
// =====================================================================
'use strict';
const Avisos = (() => {
  // novidades importantes, a mais nova no topo. Para avisar algo novo: põe aqui com um id novo.
  const NOVIDADES = [
    { id: 'n444', data: '31/12', t: 'Ligação não tira mais você do jogo', d: '<b>Tocou o telefone ou chegou notificação?</b> O jogo volta sozinho ao mesmo herói, no mesmo lugar, com a caça automática ligada. <b>Cada peça tem o próprio refino</b>: duas armas iguais não ficam mais com o mesmo + e as mesmas estrelas, e ninguém perdeu nada. Também: o Guardião do Eco agora anda com o peso de pedra que tem, o portal do Refúgio Suspenso saiu de perto da tábua de missões e o aviso da sacola saiu de cima do mapa.' },
    { id: 'n443', data: '31/12', im: 'grupo', t: 'Grupo novo, e todos veem a sua skin', d: 'A sua <b>skin</b>, o <b>chapéu</b>, a <b>aura</b> e o <b>rastro</b> agora aparecem para <b>todo mundo</b>. A janela do <b>Grupo</b> foi refeita: todos de pé, lado a lado, do jeito que estão vestidos. Na <b>Torre</b> e no <b>Abismo</b>, quando alguém do grupo passa para o próximo andar, quem está junto <b>vai também</b>. E os <b>bots saíram do mundo</b>: agora só gente de verdade no mapa, no chat, no contador e nos recordes. Eles só entram para <b>completar o grupo</b> na Mina, na Cripta, no Templo e nas Fendas.' },
    { id: 'n442', data: '31/12', im: 'rank_aventureiro', t: 'Rank de aventureiro no Livro', d: 'O <b>Livro do Colecionador</b> agora dá o seu <b>rank de aventureiro</b>, de <b>F a S+</b>: cada achado e cada peça guardada contam, e a medalha aparece do lado do seu nome. Dá para <b>guardar uma de cada carta</b>: ganhar dá ataque e magia, guardar dá vida, e você tira quando quiser. Os <b>móveis da casa</b> entraram no Livro, e cada carta mostra em que lugar ela vai.' },
    { id: 'n441', data: '31/12', im: 'mapa', t: 'Toque no que falta e vá atrás', d: 'Na conversa do <b>Vigia Morvan</b>, nos <b>desafios</b>, nos <b>Amigos do Reino</b> e no <b>Diário de Missões</b>, cada coisa que falta agora é um botão: toque e o seu herói vai até o lugar e começa a caçar. Se for na <b>Torre do Cisma</b>, ele já entra no andar certo. A <b>evolução de classe</b> também aparece no Diário, e o <b>Bestiário</b> diz onde cada monstro vive e leva até ele.' },
    { id: 'n440', data: '31/12', im: 'amigos', t: 'Amigos do Reino de cara nova', d: 'A janela <b>Amigos do Reino</b> foi refeita. Cada amigo aparece com o <b>retrato</b> dele, onde mora, em que <b>etapa</b> da aventura você está e a peça da <b>Irmandade Eterna</b> que ele dá. Quem tem <b>prêmio pronto</b> brilha. Toque num amigo para ver as sete etapas, <b>Caçar</b> o que falta e receber o prêmio ali mesmo. Seu progresso e os prêmios continuam os mesmos.' },
    { id: 'n439', data: '31/12', im: 'cratera', t: 'Verme Colossal: mudou de domingo', d: 'Agora dá para ir nos dois! O Verme Colossal <b>não acorda mais em 3 de janeiro</b>: ele passa para <b>domingo, 10 de janeiro, às 20h</b>, e segue de 15 em 15 dias. A <b>Batalha das Facções</b> continua em 3 de janeiro, às 20h. É um domingo de cada, e as datas estão na Agenda de eventos.' },
    { id: 'n438', data: '28/12', im: 'agenda', t: 'Agenda de eventos: tudo o que acontece, com dia e hora', d: 'Toque no <b>relógio dourado</b>, na barra de cima, ao lado da coroa. A agenda mostra o que está acontecendo <b>agora</b>, quanto falta para o próximo evento, a <b>semana inteira</b> e uma aba só da <b>guilda</b>, com o que tem para fazer em cada noite. Toque num evento para ver onde é, como chegar e ir direto para lá.' },
    { id: 'n437', data: '28/12', im: 'chefes', t: 'Os golpes dos chefes ficaram justos', d: 'O <b>círculo vermelho</b> agora dá o tempo certo para sair e acerta todo mundo do mesmo jeito: antes ele estourava cedo demais para quem joga sozinho e não acertava outros. Por isso o <b>Devorador</b> está mais difícil para quem escapava. E <b>atualizar o jogo</b> ficou mais seguro: ele só troca de versão quando todos os arquivos chegam certos.' },
    { id: 'n436', data: '28/12', im: 'carmesim', t: 'A invasão da fortaleza passou para as 21h', d: 'A invasão do Abismo Carmesim agora é <b>todo sábado às 21h</b> (hora de Brasília), e a primeira continua em <b>2 de janeiro</b>. Assim ela não bate com o <b>Primeiro Silêncio</b>, que desce no topo da Torre às 20h, como sempre. Dá para ir nos dois!' },
    { id: 'n435', data: '27/12', im: 'carmesim', t: 'Invasão da fortaleza: todo sábado às 21h', d: 'Sozinho ninguém passa pelos <b>200 guardas</b> do Abismo Carmesim. Com o Reino inteiro junto, eles caem! <b>Todo sábado às 21h</b> (hora de Brasília), a partir de <b>2 de janeiro</b>: derrube a guarda, o portão e o Comandante em 30 minutos e chegue até o cristal. Vale para qualquer nível, e quem cai não perde nada. O portal vermelho fica no Limiar.' },
    { id: 'n434', data: '27/12', im: 'carmesim', t: '🔴 200 guardas fecharam o Cristal Carmesim', d: 'Há um portal novo no <b>Limiar</b>, na rua do meio: o <b>Abismo Carmesim</b>. O cristal negro voltou a pulsar, e uma grande corporação cercou tudo com um abismo, uma muralha, uma ponte só e <b>200 guardas</b>. O lado de fora é livre para andar e olhar. Na ponte, cuidado: <b>sozinho ninguém passa</b>. Quem cai volta para fora com a vida cheia, sem perder XP nem item.' },
    { id: 'n433', data: '27/12', im: 'mochila_nomes', t: 'Agora cada item diz o que é', d: 'Na <b>Mochila</b> e no <b>baú da casa</b>, todo item tem o <b>nome escrito</b>, sem precisar tocar nele. Os espaços do herói também dizem o que são: arma, capacete, luvas, botas, anel. E quando sair versão nova, o aviso espera você fechar a janela em vez de passar escondido.' },
    { id: 'n432', data: '27/12', im: 'habilidades', t: 'Perguntas na frente e conversa sem tampar', d: 'Ao escolher uma <b>habilidade</b> ou uma <b>poção</b>, a pergunta <b>em qual barra vai</b> agora aparece na frente da janela. E, nas conversas, o personagem fica <b>ao lado</b>, sem tampar as letras.' },
    { id: 'n431', data: '27/12', im: 'mochila_partes', t: 'Mochila arrumada: cada coisa no seu canto', d: 'As <b>armas</b> ganharam uma aba só delas, e as roupas e joias também. Na aba <b>Tudo</b>, cada tipo de item aparece separado e com nome: armas, roupas, cartas, poções, mascotes e materiais. O <b>baú da casa</b> ficou igual.' },
    { id: 'n430', data: '27/12', im: 'escolha_heroi', t: 'Trocar de personagem ficou fácil', d: 'Toque no botão das <b>três barras</b>, no fim da barra de cima: <b>Trocar de personagem</b> é o primeiro da lista. O jogo salva e abre os seus heróis. No celular, esse menu agora cabe inteiro na tela.' },
    { id: 'n429', data: '27/12', t: 'Missões que dão equipamento', d: 'São <b>26 missões novas</b>, do nível 2 ao 280, e cada uma dá uma peça de equipamento. Veja todas no <b>Manual do Caçador</b>, na aba nova <b>Missões</b>: quem pede, onde fica, o que fazer e o que você ganha. Na entrega, a janela já mostra o que falta do conjunto e quem solta. E a história voltou a andar para quem parou em <b>A queda</b>, depois do Vale dos Mortos.' },
    { id: 'n428', data: '27/12', im: 'som_luta', t: 'Cada bicho com a voz certa', d: 'O <b>Topo da Torre</b> ganhou música própria. A <b>Larva da Essência</b>, o <b>Eco Faminto</b> e mais 14 monstros e chefes agora têm a voz deles, e a ilha do <b>Limiar</b> tem o próprio som. Os bônus das suas cartas e peças não mudaram.' },
    { id: 'n427', data: '27/12', im: 'chefes', t: 'Cada MVP tem a sua voz', d: 'A <b>Larva-Mãe</b>, a <b>Raiz Petrificada</b>, o <b>Guerreiro Cristalizado</b> e a <b>Larva Incendiária</b> agora têm voz própria: você ouve de longe quando um deles aparece, e o grito avisa quando vem o golpe do círculo vermelho.' },
    { id: 'n426', data: '27/12', im: 'atributos', t: 'Escolha o caminho do seu herói', d: 'O botão <b>Atributos</b> tem janela nova. São três caminhos prontos: <b>Ataque</b>, <b>Equilibrado</b> e <b>Resistência</b> (na Lyra e na Mãe, <b>Suporte</b>). Toque para ver como fica, e cada nível novo entra sozinho. A primeira troca é de graça e dá para voltar como estava. Quem prefere distribuir à mão continua igual. E todos ficaram mais fortes: <b>VIT</b> agora dá mais vida, tira parte do dano e melhora as curas, e o atributo principal dá mais dano.' },
    { id: 'n425', data: '27/12', im: 'livro', t: 'Um livro só para toda a sua coleção', d: 'O <b>botão do livro</b>, na barra de cima, abre o <b>Livro do Colecionador</b>: chapéus, pets, armas, armaduras, joias, cartas, relíquias, montaria, materiais e outros itens. Ele mostra o que você já achou, o que falta e <b>onde cai</b>. A peça entra sozinha, e cada aba completa dá um <b>título</b>. Seus chapéus e pets continuam todos lá.' },
    { id: 'n424', data: '27/12', im: 'livro_chapeus', t: 'O Livro de Chapéus dá dois atributos', d: '<b>Ganhar</b> um chapéu dá <b>ataque e magia</b>. <b>Guardar</b> no Livro dá <b>vida</b>. Cada chapéu mostra quanto dá, e quem já tinha bônus não perdeu nada. O Livro fica na mochila.' },
    { id: 'n423', data: '27/12', im: 'elmos', t: 'Os elmos ficaram iguais à foto', d: 'Elmo fechado agora <b>fecha a cabeça toda</b>, com os olhos do herói na fresta. Os 30 elmos, capuzes e coroas foram refeitos. Prefere mostrar o rosto? Na mochila, toque em <b>Ficar sem chapéu</b>: o bônus da peça continua.' },
    { id: 'n422', data: '27/12', im: 'lojas', t: '🛍️ As lojas estão de cara nova', d: 'Na <b>Loja do Reino</b> e na <b>Loja de Visuais</b>, cada skin, aura e rastro agora aparece no <b>seu herói</b>, com a sua forma e o seu chapéu. Toque na <b>bota</b> para ver ele correndo e arraste para girar. Os <b>títulos</b> ganharam símbolo próprio. Os preços e tudo o que você já tem continuam iguais.' },
    { id: 'n421', data: '27/12', im: 'mapa', t: '🏷️ Os títulos voltaram a aparecer', d: 'A aba <b>Títulos</b> da Loja de Visuais abre de novo. E o título que você escolher agora aparece <b>embaixo do seu nome</b>, para você e para todo mundo. Sem escolher nenhum, continua o título da sua história.' },
    { id: 'n420', data: '27/12', im: 'mascotes', t: '🐾 Mascotes de cara nova', d: 'Agora dá para ter <b>repetidos</b>, trocar quem anda com você direto da <b>mochila</b> e completar o <b>Álbum</b> com 52 bichos. Para capturar, use a isca e bata à vontade: os <b>seus</b> golpes param antes de ele morrer. As iscas que sobram vão ao <b>leilão</b>. E a aba <b>Missão</b> mostra o que você já entregou no Ninho e leva até o lugar do que falta.' },
    { id: 'n419', data: '27/12', im: 'livro_chapeus', t: '🎩 Agora todo chapéu aparece no herói', d: 'Mais nove capacetes ganharam forma, do <b>Elmo do Guardião Eterno</b> ao <b>Elmo da Primeira Escolha</b>: agora <b>todo item de cabeça</b> aparece no herói. Consertamos também o <b>Livro de Chapéus</b>, que às vezes esvaziava ao sair e voltar e apagava o refino do chapéu guardado. E quem pegou o <b>Gorro de Natal</b> acha ele no Livro, em <b>De festa</b>: um toque e ele volta para a cabeça.' },
    { id: 'n418', data: '27/12', im: 'ninho', t: '🐦 A ave de guerra aparece inteira', d: 'No <b>Ninho de Valtrion</b>, a sombra e a foto das irmãs saíam sem a cabeça e sem os pés. Está consertado. A ave também aparece inteira quando você cavalga <b>embaixo das árvores</b> e quando outro jogador passa montado <b>lá longe</b>.' },
    { id: 'n417', data: '26/12', im: 'escolha_heroi', t: '✨ Escolha o herói vendo ele lutar', d: 'Ao criar um personagem, toque no herói e ele <b>ataca na hora</b>. Do lado ficam a <b>história</b> e as <b>20 habilidades</b>: toque numa para ver o golpe completo. Cada herói tem também o seu <b>vídeo</b>. E, quando você toca num personagem seu, ele comemora antes de entrar no Reino.' },
    { id: 'n416', data: '26/12', im: 'livro_chapeus', t: '🎩 Seu chapéu agora aparece no herói', d: 'Vista um capacete e ele aparece na sua cabeça, para você e para todo mundo. E nasceu o <b>Livro de Chapéus</b> (fica na mochila): cada chapéu conseguido dá pontos, e <b>guardar</b> a peça no Livro dá o dobro. O que está guardado você usa <b>só como aparência</b>, por cima de qualquer capacete. Os pontos sobem o nível do Livro: mais ataque, magia e vida, e quatro títulos.' },
    { id: 'n415', data: '26/12', im: 'herois_parelhos', t: '⚖️ Os seis heróis ficaram parelhos', d: '<b>Thornox, Erya, Mãe, Lyra e Seraphyne</b> ficaram bem mais fortes, principalmente da 3ª classe em diante, e o Kravenox continua igual. A <b>Erya</b> ganhou o que era dela: cinco golpes estavam batendo sem a força da magia. No grupo, a <b>Lyra</b> e a <b>Mãe</b> passam mais força para os amigos. E no <b>PvP</b> ninguém mais cai num golpe só.' },
    { id: 'n414', data: '26/12', im: 'leilao', t: '🔨 Leilão do Pregoeiro', d: 'O <b>Pregoeiro Anselmo</b> montou o palco na praça de Solmira. Ponha à venda as peças e cartas que você não usa: o <b>preço já é definido</b> pela dificuldade de conseguir cada uma. Você não precisa ficar no jogo: quando alguém comprar, as coroas chegam sozinhas. Dá para abrir também pela <b>mochila</b>, e todo dia há seis <b>lotes da casa</b>.' },
    { id: 'n413', data: '26/12', im: 'manual_cacador', t: '📖 Manual do Caçador', d: 'Toque no <b>livro</b>, na barra de cima. Por faixa de nível, ele mostra os <b>melhores conjuntos</b>, as armas, as joias e as <b>cartas</b>: quem solta cada peça, onde mora e o quanto é difícil, de <b>Normal</b> a <b>Mais que impossível</b>. Gostou de uma? <b>Marque</b>: ela fica na sua tela enquanto você caça, com os abatidos contados. E o botão <b>Ir caçar</b> leva você até o monstro e já começa. Quando cair, o Manual aponta a próxima peça.' },
    { id: 'n412', data: '26/12', im: 'quadro_caca', t: '📋 O Quadro de Caça virou um mural de cartazes', d: 'Cada contrato agora é um <b>cartaz</b> com o retrato do monstro, o prêmio e o botão para <b>pegar</b>, <b>ir caçar</b> e <b>receber</b>, e dali mesmo você viaja para o quadro das outras cidades. Os <b>pedidos de missão</b> dos moradores também mudaram. E a <b>caça automática</b> ganhou tela nova: já vem com <b>todas as suas habilidades ligadas</b>, lembra os bichos da última caçada e, se você estiver na cidade, mostra <b>onde caçar no seu nível</b>.' },
    { id: 'n411', data: '26/12', im: 'mochila', t: '🎒 A mochila agora ocupa a tela inteira', d: 'O seu herói no centro com os <b>oito espaços</b> em volta: toque num deles e veja só o que <b>cabe ali</b>. Toque num <b>conjunto</b> e o jogo mostra as peças que <b>faltam e qual monstro solta</b> cada uma. Botões novos para vestir, encaixar carta, quebrar e vender, e coisa valiosa pede <b>dois toques</b>. Também sumiram os <b>pontinhos piscando</b> perto do herói, e cada tarefa das <b>evoluções</b> diz onde fica, com um botão <b>Ir</b>.' },
    { id: 'n410', data: '26/12', im: 'cartas_mestre', t: '🃏 Equipamentos e cartas: tudo medido e equilibrado', d: 'Cada peça, carta, conjunto e relíquia foi testada em luta de verdade, e <b>ninguém perdeu nada</b>. <b>111 equipamentos</b> antigos ficaram mais fortes, <b>25 cartas</b> ganharam bônus novo e as <b>cartas de Mestre</b> voltaram a ser as melhores do jogo. <b>Magos:</b> o crítico das cartas agora vira <b>dano das magias</b>. O conjunto de cada região ficou <b>forte contra os bichos dela</b>. No <b>AUTO</b>, o herói usa primeiro os golpes mais fortes e levanta os amigos caídos. E a <b>queimadura</b> e o <b>veneno</b>, que não machucavam direito, voltaram a doer.' },
    { id: 'n409', data: '26/12', im: 'casa_biblioteca', t: '📚 A casa do Sítio refeita, com os dois livros no centro da Biblioteca', d: 'Cada cômodo da casa ganhou <b>corredor de verdade</b>, porta, peças novas e o seu próprio centro, e agora dá para andar <b>até os cantos</b>. Na <b>Biblioteca Arcana</b>, com estantes até o teto, os <b>dois livros do Reino Quebrado</b> flutuam sob a luz: são os <b>76 capítulos que deram a história a este mundo</b>. Chegue perto para ler os primeiros. O <b>baú</b> e as <b>Reformas</b> também mudaram, com a foto de cada móvel. E o bônus <b>Descansado</b> vale só para quem sai de casa.' },
    { id: 'n408', data: '25/12', im: 'ninho', t: 'O Ninho de Valtrion', d: 'As aves de guerra eram <b>dez</b>. Nove caíram no Cisma, e a Valtrion é a última. Agora ela pode <b>lembrar das irmãs e crescer</b>: do nível 1 ao 10, com outra plumagem, outra cor e um poder a cada nível.<br><br>É uma jornada <b>longa</b>, para quem já passou do <b>nível 200</b>: cada irmã deixou alguma coisa num canto diferente do Reino. Comece pelo <b>Balhulk</b>, em Valdora, ou toque na Valtrion dentro da mochila.<br><br>E no nível 10? Ninguém sabe. Nem o Balhulk.' },
    { id: 'n407', data: '25/12', im: 'dragoes', t: 'O céu acordou', d: 'Olhe para cima de vez em quando. Um <b>dragão</b> pode passar rugindo por cima de você e cuspir fogo, ou aparecer ao longe caçando uma horda de <b>gárgulas</b>. <b>Grifos</b> e <b>águias gigantes</b> também brigam lá no alto. Eles não atacam ninguém: são donos do céu, e só.<br><br>O <b>Guardião do Limiar</b> também chegou com o corpo de verdade: um portal que ganhou vida. Quando ele fala, a pedra se mexe.' },
    { id: 'n406', data: '25/12', im: 'reliquias', t: 'Relíquias dos chefes', d: 'Cada chefe do Reino guarda <b>uma relíquia que só ele tem</b>: são <b>68</b>, da Torre, do Abismo, das Catacumbas, das Fendas, dos Capítulos e dos grandes encontros.<br><br>A <b>primeira vitória</b> sobre um chefe dá a relíquia dele com certeza. As repetidas acendem estrelas e o poder cresce. Escolha até <b>quatro</b> para usar no <b>Relicário</b>, dentro da mochila. Cada uma diferente ainda soma dano e vida para sempre.' },
    { id: 'n405', data: '25/12', im: 'icones_mae', t: 'Habilidades da Mãe e da Seraphyne', d: 'Cada habilidade da <b>Mãe</b> e da <b>Seraphyne</b> ganhou um desenho que mostra o que ela faz. Com isso os <b>seis heróis</b> estão completos: a cor da borda e o selo no canto dizem se é ataque, cura, proteção ou área.' },
  ];
  const get = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const set = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { } };
  const vistos = () => (get('reino-avisos-vistos') || '').split(',');
  const novas = () => NOVIDADES.filter(n => !vistos().includes(n.id));
  const mb = b => (b / 1048576).toFixed(b < 10485760 ? 1 : 0).replace('.', ',');

  function usoTxt() {
    const u = typeof Net !== 'undefined' ? Net.uso : null;
    if (!u || !(u.in + u.out)) return '';
    const tot = u.in + u.out, min = Math.max(1, (Date.now() - u.t0) / 60000);
    return `<div class="av-uso">Nesta sessão: <b>${mb(tot)} MB</b> em ${Math.round(min)} min (≈ <b>${mb(tot / min * 60)} MB por hora</b> no seu ritmo de agora)</div>`;
  }
  // 📰 a janela (refeita em 25/12, o Rone: "quando loga tem uma janela de informação que está bem simples"): capa grande com uma cena do
  // próprio jogo, a lista das novidades ao lado e a faixa do uso de internet sempre no topo.
  // A capa vem do campo im da novidade (arte/novas/<im>.webp); sem ele, é escolhida pelo assunto.
  const ASSUNTO = [[/noite vermelha|devorador/i, 'noite'], [/correr|jeito de andar/i, 'correr'], [/cap[ií]tulo|p[aá]gina do fim/i, 'capitulos'], [/abertura|trailer|v[ií]deo/i, 'abertura'], [/lyra/i, 'lyra'], [/thornox/i, 'thornox'], [/evolu/i, 'evolucoes'], [/escolha o seu her/i, 'escuridao'], [/fenda|sino|trono/i, 'fendas'], [/limiar|central/i, 'limiar'], [/torre|abismo/i, 'torre'], [/templo/i, 'ui/bn_templo'], [/mina|forja|ferrei/i, 'ui/bn_mina'], [/cripta/i, 'ui/bn_cripta'], [/catacumba|oss[aá]rio/i, 'catacumbas'], [/chefe|mvp|guardi|monstro|bicho/i, 'chefes'],
    [/floresta morta|[áa]rvore/i, 'floresta'], [/rio das mem/i, 'memorias'], [/s[ií]tio|fazend|horta|curral/i, 'sitio'], [/praia|pesca|farol|mar /i, 'praia'], [/valdora/i, 'valdora'], [/vale dos mortos|vig[ií]lia/i, 'vale'], [/deserto|kharum|areia/i, 'kharum'], [/submersa|ref[uú]gio|rio das mem/i, 'submersa'], [/cratera|floresta/i, 'cratera'], [/arena|duelo|pvp|fac[cç]/i, 'arena'], [/habilidade|skill|som |golpe|carta/i, 'habilidades'], [/grupo|amigo|guilda|chat|online|on-line/i, 'grupo'], [/thorn|kravenox|irm[aã]os/i, 'irmaos']];
  const capa = n => { const q = n.im || (ASSUNTO.find(r => r[0].test(n.t)) || ASSUNTO.find(r => r[0].test(n.d)) || [0, 'solmira'])[1]; return (window.GAME_BASE || '') + 'arte/' + (q.includes('/') ? q : 'novas/' + q) + '.webp'; };
  const limpo = t => t.replace(/^[^\p{L}\p{N}]+/u, ''), MES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'], dia = d => { const [a, m] = d.split('/').map(Number); return `${a} de ${MES[m - 1] || ''}`; };
  const INTERNET = () => `<p>O Reino Quebrado é todo on-line. <b>No 4G/5G ele gasta dados do seu plano (crédito)</b>; no Wi-Fi, não.</p>
        <ul><li>Na primeira vez baixa uns <b>20 MB</b>. Depois fica guardado no aparelho e só baixa o que mudar.</li><li>Jogando sozinho: cerca de <b>10 a 15 MB por hora</b>.</li><li>Com amigos e monstros por perto: cerca de <b>30 a 70 MB por hora</b>.</li><li>Com a <b>Economia de dados</b> ligada: mais ou menos <b>a metade</b> (os outros jogadores e monstros andam um pouco menos suave).</li></ul>${usoTxt()}`;
  const chaveEco = () => { const eco = typeof Net !== 'undefined' && Net.economia(); return `<button class="av-eco${eco ? ' on' : ''}" aria-pressed="${eco}">Economia de dados<i></i></button>`; };
  // mostra o painel; feito() roda quando a pessoa fecha
  function mostrar(todas, feito) {
    const lista = todas ? NOVIDADES.concat(window.AVISOS_ANTIGOS || []) : novas(); let atual = lista.length ? 0 : -1, quantas = Math.min(lista.length, 12), el = document.getElementById('avisos'); if (el) el.remove(); const som = () => { if (typeof Audio8 !== 'undefined') Audio8.sfx('click'); }, base = window.GAME_BASE || '';
    el = document.createElement('div'); el.id = 'avisos';
    el.innerHTML = `<div class="av-box${lista.length > 1 ? '' : ' so'}"><header><img src="${base}arte/ui/ic_trombeta.webp" alt=""><h2>Novidades do Reino</h2><button class="av-x" aria-label="Fechar">✕</button></header>
      <div class="av-net"><button class="av-mais"><b>Este jogo usa internet</b><span>10 a 70 MB por hora; no 4G/5G sai do seu plano</span><u>ver mais</u></button>${chaveEco()}</div>
      <div class="av-meio"><nav class="av-lista"></nav><section class="av-capa"><img class="av-im" alt=""><div class="av-tx"></div></section></div>
      <footer><span class="av-n"></span><button class="av-ok">${todas ? 'Fechar' : 'Entrar no Reino'}</button></footer></div>`;
    document.body.appendChild(el); const $ = q => el.querySelector(q), nav = $('.av-lista'), im = $('.av-im'), tx = $('.av-tx');
    const itens = () => { nav.innerHTML = lista.slice(0, quantas).map((n, i) => `<button data-i="${i}"${i === atual ? ' class="on"' : ''}><img src="${capa(n)}" alt="" loading="lazy" decoding="async"><span><b>${limpo(n.t)}</b><small>${dia(n.data)}</small></span></button>`).join('') + (quantas < lista.length || (todas && !window.AVISOS_ANTIGOS) ? '<button class="av-velhas">Mais antigas</button>' : ''); };
    const ver = i => {
      atual = i; const n = lista[i]; for (const b of nav.children) b.classList.toggle('on', +b.dataset.i === i); const on = nav.children[i]; if (on && on.scrollIntoView) on.scrollIntoView({ block: 'nearest' });
      $('.av-n').textContent = n && lista.length > 1 ? `${i + 1} de ${lista.length}` : ''; $('.av-capa').classList.toggle('net', !n); tx.scrollTop = 0;
      if (!n) { im.src = base + 'arte/novas/solmira.webp'; tx.innerHTML = `<h3>Quanto de internet ele gasta?</h3>${INTERNET()}`; return; }
      im.classList.remove('vem'); void im.offsetWidth; im.classList.add('vem'); im.src = capa(n); tx.innerHTML = `<small>${dia(n.data)}</small><h3>${limpo(n.t)}</h3><p>${n.d}</p>`;
    };
    itens(); ver(atual);
    const fim = () => { som(); set('reino-avisos-vistos', NOVIDADES.map(n => n.id).join(',')); el.remove(); if (feito) feito(); };
    el.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.classList.contains('av-ok') || b.classList.contains('av-x')) return fim(); som();
      if (b.classList.contains('av-eco')) { set('reino-economia', typeof Net !== 'undefined' && Net.economia() ? '0' : '1'); b.outerHTML = chaveEco(); return; }
      if (b.classList.contains('av-mais')) return ver(atual === -1 && lista.length ? 0 : -1);
      if (b.classList.contains('av-velhas')) {
        const mais = () => { const y = nav.scrollTop; quantas = Math.min(lista.length, quantas + 20); itens(); nav.scrollTop = y; }; if (!todas || window.AVISOS_ANTIGOS || quantas + 20 <= lista.length) return mais();
        b.textContent = 'Buscando...'; const s = document.createElement('script'); s.src = base + 'avisos_antigos.js'; s.onload = () => { lista.push(...(window.AVISOS_ANTIGOS || [])); $('.av-n').textContent = atual >= 0 ? `${atual + 1} de ${lista.length}` : ''; mais(); }; s.onerror = () => { b.textContent = 'Mais antigas'; }; document.head.appendChild(s); return;   /* o arquivo dos antigos só é baixado aqui */
      }
      if (b.dataset.i) ver(+b.dataset.i);
    });
    /* arrastar a capa para o lado passa para a próxima */
    let x0 = null; const cp = $('.av-capa'); cp.addEventListener('touchstart', e => { x0 = [e.touches[0].clientX, e.touches[0].clientY]; }, { passive: true });
    cp.addEventListener('touchend', e => { if (!x0 || atual < 0) return; const t = e.changedTouches[0], dx = t.clientX - x0[0], dy = t.clientY - x0[1]; x0 = null; if (Math.abs(dx) < 50 || Math.abs(dy) > Math.abs(dx)) return; const i = atual + (dx < 0 ? 1 : -1); if (i < 0 || i >= lista.length) return; if (i >= quantas) { quantas = Math.min(lista.length, quantas + 20); itens(); } ver(i); }, { passive: true });
  }
  // depois do login: só aparece se tiver novidade que a pessoa ainda não viu
  function seTiverNovo(feito) { if (novas().length) mostrar(false, feito); else feito(); }
  return { mostrar, seTiverNovo };
})();

// 🔄 versão nova no ar (pedido do Rone: a aba aberta ficava na versão velha e ninguém sabia): a cada 3 minutos e
// sempre que a aba volta a aparecer, confere a versão da página no site; se mudou, mostra uma faixa no alto
// "Saiu uma versão nova! Toque para atualizar" (salva o jogo e recarrega).
(() => {
  const atual = () => { const el = document.querySelector('.ver'); return el ? el.textContent.trim() : ''; };
  let avisado = false, ultimo = 0;
  window.VersaoNova = () => { ultimo = 0; conferir(); };   /* chamado quando o celular já baixou a versão nova (index.html) */
  async function conferir() {
    if (avisado || Date.now() - ultimo < 60e3) return; ultimo = Date.now();
    const minha = atual(); if (!minha) return;
    try {
      const r = await fetch(location.pathname + '?v=' + Date.now(), { cache: 'no-store' }); if (!r.ok) return;
      const m = (await r.text()).match(/class="ver">([^<]+)</); if (!m || m[1].trim() === minha) return;
      avisado = true; mostrarFaixa(m[1].trim());
    } catch (e) { }
  }
  // 🔄 pedido do Rone: a faixa no alto fazia atualizar na hora (ele estava no 26º andar da Torre, atualizou e saiu da Torre).
  // Agora: aparece o anúncio grande (como o do Kravenox), ele sobe e vira um ícone 🔄 piscando ao lado do mapa;
  // a pessoa atualiza quando quiser, e o jogo avisa antes se ela está num lugar de onde vai sair.
  function atualizar(f) { if (f) f.textContent = '🔄 Salvando e atualizando...'; try { if (typeof save === 'function') save(); } catch (e) { } const ir = () => (window.recarregar || (() => location.reload()))(); try { if (typeof Nuvem !== 'undefined' && Nuvem.enviar && typeof Contas !== 'undefined' && typeof running !== 'undefined' && running) { Nuvem.enviar(Contas.slot, true).finally(ir); setTimeout(ir, 4000); return; } } catch (e) { } ir(); }
  function ondeSai() {
    try {
      if (typeof inTower === 'function' && inTower(P.z)) { const f = typeof floorAt === 'function' ? floorAt(P.x, P.z) : null;
        if (f && f.casa) return 'da sua <b>casa</b>'; if (f && f.mina) return 'da <b>masmorra</b>';
        if (f && typeof f.i === 'number') return f.i >= 100 ? 'do <b>Abismo</b>' : `do <b>${f.i + 1}º andar da Torre</b>`;
        return 'deste lugar fechado (Torre, masmorra, castelo ou casa)'; }
      if (typeof Templo !== 'undefined' && Templo.dentro && Templo.dentro()) return 'do <b>Templo do Eco Selado</b>';
    } catch (e) { }
    return '';
  }
  function pedir(v) {
    if (typeof dialog !== 'function' || typeof running === 'undefined' || !running) return atualizar();
    const sai = ondeSai(), luta = typeof P !== 'undefined' && P.caca && !P.caca.dead;
    dialog('🔄 Versão nova do jogo', `Saiu a versão <b>${v}</b>. Para pegar as novidades, o jogo salva e recarrega (leva alguns segundos).${sai ? `<br><br>⚠️ <b>Atenção:</b> ao atualizar agora você sai ${sai} e volta do lado de fora.` : ''}${luta ? '<br><br>⚔️ Você está no meio de uma luta.' : ''}<br><br><small>Se preferir, atualize depois: o ícone 🔄 continua piscando ao lado do mapa.</small>`,
      [{ label: '🔄 Atualizar agora', fn: () => { atualizar(); } }, { label: 'Depois' }]);
  }
  function icone(v) {
    if (document.getElementById('versao-ic')) return;
    const box = document.getElementById('mapbox'), b = document.createElement('button'); b.id = 'versao-ic'; b.type = 'button'; b.title = 'Versão nova: toque para atualizar'; b.innerHTML = '🔄<i>NOVA</i>';
    b.addEventListener('click', e => { e.stopPropagation(); pedir(v); });
    (box || document.body).appendChild(b); if (!box) b.classList.add('solto');
  }
  function mostrarFaixa(v) {
    v = v.replace('versão ', '');
    if (typeof Anuncio !== 'undefined' && typeof running !== 'undefined' && running) {
      Anuncio.mostrar({ ic: '✨', cor: 'ouro', tag: 'VERSÃO NOVA', titulo: 'Saiu uma atualização do jogo', sub: 'Atualize quando quiser: o ícone 🔄 fica piscando ao lado do mapa.', botao: '🔄 Atualizar', acao: () => pedir(v), seg: 3, som: 'level' });
      setTimeout(() => icone(v), 3500);   /* 3 s na tela (pedido do Rone: 8 s era muito) */ return;                         // o anúncio sobe e o ícone aparece ao lado do mapa
    }
    // ainda na tela de entrada: aí pode atualizar direto (não perde nada)
    const f = document.createElement('div'); f.id = 'versao-nova';
    f.innerHTML = `✨ Saiu uma <b>versão nova</b> do jogo (${v}). <u>Toque aqui para atualizar</u>`;
    f.style.cssText = 'position:fixed;left:50%;top:max(8px,env(safe-area-inset-top));transform:translateX(-50%);z-index:9999;background:linear-gradient(90deg,#8a5a10,#d9a63a);color:#fff;font:800 14px Nunito,sans-serif;padding:9px 16px;border-radius:12px;box-shadow:0 4px 18px rgba(0,0,0,.5);cursor:pointer;max-width:92vw;text-align:center';
    f.onclick = () => atualizar(f);
    document.body.appendChild(f);
    // se entrar no jogo com a faixa ainda aberta, ela vira o ícone
    const t = setInterval(() => { if (typeof running !== 'undefined' && running) { clearInterval(t); f.remove(); icone(v); } }, 2000);
  }
  setInterval(conferir, 3 * 60e3);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) conferir(); });
  addEventListener('focus', conferir);
})();
