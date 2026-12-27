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
    { id: 'n404', data: '25/12', im: 'cartas_poder', t: 'Cartas com poder', d: 'Toda carta agora tem um <b>poder próprio</b>, que combina com o bicho dela. Várias são fortes contra um tipo de inimigo: vale a pena trocar conforme o lugar.<br><br><b>Cartas de Mestre:</b> treze, uma para cada grande chefe. São quase impossíveis: quem tirar uma aparece para o jogo inteiro.<br><br><b>Fusão:</b> na Cartomante Zaíra, três cartas iguais viram uma mais forte, e duas diferentes viram uma só, com os dois poderes. Nada do que você já tinha perdeu força.' },
    { id: 'n403', data: '25/12', im: 'guardiao', t: 'O Guardião do Limiar acordou', d: 'Quem chega ao Limiar agora é recebido por ele: o Guardião sobe da praça, pergunta o que você quer e mostra todas as portas, com o nível de cada uma e quantas entradas ainda restam na semana. Escolha uma, e ele leva você até lá. Para chamar de novo, toque no Marco, no meio da praça. As cartas de monstro também ficaram mais raras: cada uma vai valer mais, e quem já tem continua com todas. Ligue o som!' },
    { id: 'n402', data: '25/12', im: 'equipamentos', t: 'Chegaram os equipamentos novos', d: 'São 7 conjuntos: um em cada Capítulo do Livro (níveis 200 a 280), o do Primeiro Silêncio (nível 160) e o da Noite Vermelha, que cresce junto com você. A peça que faltar, a Cronista Ilda troca por Páginas Arrancadas. Todo conjunto antigo ganhou um poder próprio. No Ferreiro Doran há duas novidades: a Herança passa o refino e as estrelas para a peça nova sem estragar a antiga, e a Ascensão dá à sua peça favorita a força de um nível maior. O que você já tem não perde nada.' },
    { id: 'n401', data: '25/12', im: 'som_luta', t: 'A luta ganhou som novo, e os bichos ganharam voz', d: 'Os estalos no meio da luta acabaram: o som ficou mais leve no celular. Os golpes foram refeitos, os chefes agora urram quando entram na luta e a cada quarto de vida (o Gigante do Vazio tem um só dele) e os bichos chamam quando você passa perto. Kravenox, Thornox e Lyra ganharam desenhos novos nas habilidades, e o desenho não some mais da barra durante a recarga.' },
    { id: 'n400', data: '25/12', im: 'icones_erya', t: 'Agora dá para saber o que cada habilidade faz', d: 'As 30 habilidades da Erya ganharam desenho novo, feito para mostrar o que cada uma faz. A cor da borda e o selo do canto dizem o tipo: seta é projétil, estrela é área, cruz é cura, setas para cima é reforço, alvo é em volta de você. As redondas são passivas. A barra também ficou maior no celular. Os outros heróis são os próximos.' },
    { id: 'n399', data: '25/12', im: 'floresta', t: 'A Floresta Morta voltou a ser sombria', d: 'O sol não chega mais lá embaixo. A <b>névoa fechou</b>, os troncos ficaram pretos, o chão virou cinza e <b>almas azuis</b> vagam entre as árvores antigas. Só a <b>Clareira de Lira</b> ainda guarda um pouco de luz. Níveis 40 a 55.' },
    { id: 'n398', data: '25/12', im: 'solmira', t: 'O Doran devolveu as suas ★', d: 'As <b>estrelas do Despertar</b> se apagavam quando você saía do jogo. Era um defeito antigo, e está consertado: agora elas ficam. O <b>Ferreiro Doran</b> vai falar com você e pôr <b>de ★2 a ★5</b> nas peças que você estiver vestindo, sem gastar nada. Também passaram a ficar salvos os <b>trajes conquistados</b>, os <b>pontos da Oficina</b> e a configuração do <b>AUTO</b>.' },
    { id: 'n397', data: '25/12', im: 'floresta', t: '🌲 As árvores antigas voltaram', d: 'A <b>Floresta Morta</b> voltou a ter as árvores altas de casca escura, agora com relevo, galhos que se dividem e raízes que descem pelo tronco. O <b>Diário de Missões</b> virou um livro: a cena do lugar, quem pede ajuda, o alvo e o prêmio, tudo desenhado. E <b>O Primeiro Devorador</b> passou a pagar como um chefe do dia: mais coroas, mais fragmentos e chance de Lágrima do Soberano.' },
    { id: 'n396', data: '25/12', im: 'irmaos', t: '🌗 Luz e Escuridão, meio a meio', d: 'Na tela de escolha, os dois lados agora aparecem divididos exatamente ao meio: o <b>Kravenox gigante</b> e o eclipse de um lado, o <b>Thornox gigante</b> e o sol do outro, com o seu herói no centro. A <b>Arena das Facções</b>, no Limiar, também foi arrumada: portão aberto e cada torre na cor do lado dela. A <b>abertura</b> e o <b>trailer</b> foram refilmados, e dá para rever os dois na tela inicial.' },
    { id: 'n395', data: '25/12', im: 'sitio', t: '🌾 O Sítio ganhou vida', d: 'A <b>vaca</b>, a <b>ovelha</b> e a <b>galinha</b> agora são esculpidas: andam, pastam e ciscam. A plantação cresce de verdade em três fases, e o Sítio ganhou <b>moinho</b>, poço, galinheiro e um espantalho com um corvo sem medo. Quem ainda não chegou ao nível 110 já pode fazer uma <b>visita às Catacumbas</b>: mergulhe no Poço do Limiar e ande pelo 1º andar sem ser visto pelos mortos. E as conversas ficaram com os <b>ícones pintados</b> do jogo.' },
    { id: 'n394', data: '25/12', im: 'mapa', t: '🗺️ Mapas de verdade e NPCs com placa', d: 'Todos os mapas foram <b>fotografados de cima</b>: o <b>minimapa</b> agora mostra o lugar de verdade, com você no meio, e o <b>Mapa do Mundo</b> ganhou casas, rios, ilhas e o Limiar inteiro. Toque numa cidade para ver os moradores e ir até eles. Cada <b>NPC tem uma placa</b> com o que ele faz: loja, cura, forja, viagem, missões. E quem tem <b>celular mais simples</b> ganhou um modo leve que liga sozinho.' },
    { id: 'n393', data: '25/12', t: '⚡ O jogo ficou muito mais leve para abrir', d: 'No celular o jogo preparava o mundo inteiro de uma vez e travava na entrada: <b>agora prepara só o que está na sua frente</b>. E quando sair versão nova, ele mostra <b>Atualizando</b> e baixa só o que mudou; nas outras vezes abre direto do aparelho, sem gastar internet. Nas conversas, <b>quem fala aparece ao lado da janela</b>. E do nível 200 para cima, os <b>Capítulos do Livro</b> ganharam cinco personagens com missões: Aster, a Velha do Templo, o Bibliotecário, a Mulher sem Rosto e Liora. Cada um guarda uma <b>Página do Fim</b>; junte as cinco.' },
    { id: 'n392', data: '24/12', t: '🌑 A Noite Vermelha: o Primeiro Devorador chegou', d: 'Todo dia às <b>12h, 17h e 22h</b> o céu do Reino fica vermelho e <b>O Primeiro Devorador</b> pousa num dos mapas, por 20 minutos. Ele é o <b>mesmo para todo mundo</b> e se ajusta ao seu nível: do iniciante ao nível 300, todos podem bater juntos e cada um ganha o seu prêmio. Toque nas <b>três memórias azuis</b> para abrir a carapaça e dobrar o dano (veja a hora e o lugar no painel de Chefes). E tem mais: o <b>castelo da guilda</b> ficou de cara nova por dentro, com vitrais, arsenal, banquete e biblioteca até o teto; os <b>outros jogadores</b> aparecem em 3D na hora, correndo de verdade; e a abertura e o trailer ganharam legendas mais calmas de ler.' },
    { id: 'n391', data: '24/12', t: '🏃 Os heróis aprenderam a correr', d: 'O jeito de andar foi refeito do zero nos seis heróis e nos outros jogadores: agora o pé pisa firme, o joelho dobra, o braço vai ao contrário da perna, o corpo inclina para a frente e ninguém mais sai balançando de um lado para o outro. Vestidos, cabelos e caudas acompanham a corrida.' },
    { id: 'n390', data: '24/12', t: '🎬 A abertura do Reino, a ave nova e o Caos', d: 'O jogo ganhou uma <b>abertura em vídeo</b>, com a lenda dos Irmãos Espinhos e quem é da <b>Escuridão</b> e da <b>Luz</b> (dá para rever na tela inicial, junto com o <b>trailer</b>). A <b>Valtrion</b> foi esculpida de novo e abre as asas quando corre. Nos <b>Capítulos do Livro</b>, cuidado: o <b>Caos</b> pode sair de uma rachadura a qualquer momento, e a Sombra de Seis Asas está com o corpo que o livro descreve. No 30º andar do Abismo, <b>a Coisa que Dormia</b> acordou.' },
    { id: 'n389', data: '24/12', t: 'Todo mundo do Reino em 3D', d: 'Os <b>NPCs</b> de todas as cidades, o pessoal do castelo e os <b>moradores que andam pela rua</b> ganharam corpo de verdade: cada um com o seu rosto, a sua roupa, o que carrega na mão e o seu jeito. O <b>Guia de Viagem</b> é sempre o de casaco azul e placa de setas; a <b>Curandeira</b> usa a gota de ouro.' },
    { id: 'n388', data: '24/12', t: 'Escolha o seu herói no palco', d: 'A tela de escolha é uma arena partida entre a <b>Luz</b> e a <b>Escuridão</b>. O herói mostra como começa, como fica até o nível 300 e usa as habilidades para você ver. E chegaram em 3D, nas dez evoluções, a <b>Seraphyne</b>, a <b>Erya</b> e a <b>Mãe</b>: agora os seis heróis têm corpo inteiro.' },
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
