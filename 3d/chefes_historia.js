// =====================================================================
//  📖 A história de cada chefe, mostrada embaixo dele na janela dos Chefes (mvp.js). Pedido do Rone (01/01): "fazer em baixo do bicho a
//  história dele e as informações".
//  Criado para o jogo, não está no livro. O Guardião Branco, o Primeiro Guardião e a Sombra da Fonte existem no livro: aqui fica só o que o
//  jogador já pode saber antes de enfrentar cada um, sem contar o que as missões revelam.
//  Chave: o tipo do bicho (o alfa usa o tipo do bicho comum, sem o "alfa_"). Duas ou três frases, para caber no celular.
// =====================================================================
'use strict';
const ChefesHistoria = (() => {
  const H = {
    // ---------------- chefes de campo (MVP)
    larvaMae: 'Tudo que rasteja nos Campos Dourados saiu dela. Ela não persegue ninguém por fome: persegue porque contou os filhos de manhã e, à tarde, a conta não fechou.',
    raizPetra: 'Era a árvore mais velha do oeste do rio. Quando o Reino rachou, virou pedra para não sentir. Funcionou com tudo, menos com a raiva.',
    cristalizado: 'Foi soldado de uma patrulha que parou para descansar perto dos cristais. Os outros levantaram. Ele ainda cumpre a última ordem que ouviu: não deixar ninguém passar.',
    larvaFogo: 'Engoliu uma brasa das ruínas e não morreu. Desde então procura o que mais queimar, e a areia por onde ela passa vira vidro.',
    // ---------------- chefes do mapa (Mini)
    guardiao: 'Uma armadura que ninguém veste. O Vazio entrou nela quando o dono saiu correndo, e agora ela anda pelas ruínas procurando um rosto que sirva.',
    reiCaranguejo: 'Os pescadores de Cômodo dizem que ele já coube na palma da mão, e que a culpa é de quem teve pena e o devolveu ao mar. A coroa, ninguém sabe de onde veio.',
    carrasco: 'Tomou a praça de Valdora depois que a cidade caiu e não deixa ninguém chegar perto da estátua. Nunca disse por quê. Quem perguntou não voltou para contar.',
    guardiaoBranco: 'Armadura branca rachada, máscara e uma lança que não é de Vazio nem de Essência. Guarda o que está enterrado embaixo da floresta. Ele avisa uma vez só.',
    primeiroGuardiao: 'Espera no fim da Ponte dos Mortos, com um cajado na mão e os olhos dourados abertos. Sabe o nome de quem vem vindo, e faz muito tempo que ninguém o surpreende.',
    sombraFonte: 'No fundo da cidade afogada, raízes negras seguram alguém com força. Há quem diga que elas atacam. Há quem diga que elas protegem. Só um dos dois tem razão.',
    guardiaoBrancoRio: 'Caiu na floresta, deixou a lança no chão e levantou de novo diante da Porta dos Três Espinhos. Não guarda mais um segredo: guarda a hora de ele ser aberto.',
    // ---------------- chefes do mundo e das Catacumbas
    kravenox: 'Antes do primeiro nome já havia um silêncio, e ele não gostou de ser interrompido. Uma vez por semana desce no alto da Torre do Cisma para calar o que sobrou do mundo.',
    devorador1: 'O céu fica vermelho porque ele passou a língua nele. Desce, morde um pedaço do Reino e vai embora, com três memórias presas no corpo que até hoje não conseguiu engolir.',
    vermeColosso: 'Dorme enrolado no fundo do Abismo e acorda de quinze em quinze dias. A fome é uma só, do tamanho do tempo que ele dormiu.',
    cataRei: 'Desceu para o túmulo com a coroa, o trono e a guarda inteira, porque não pretendia parar de reinar. Os súditos mudaram. A lei é a mesma: ninguém sai.',
    cataGuardiao: 'Há um em cada andar, e cada um acha que é o último. Guardam a escada que desce: a que sobe já não interessa a ninguém lá embaixo.',
    // ---------------- alfas: Campos Dourados e Areias Rubras
    pompom: 'A primeira da ninhada a sair do casulo comeu as folhas das outras. Ficou grande demais para se esconder e resolveu que não precisava mais.',
    zunzum: 'Um eco é só uma voz que sobrou. Este repetiu tantas vezes a palavra fome que acabou ganhando boca.',
    fungolino: 'As outras raízes procuram água. Esta descobriu que passo de gente faz o mesmo barulho, e nunca mais cavou para baixo.',
    besouro: 'Comeu um cristal do deserto e não digeriu. O brilho nas costas é o jantar dela, ainda inteiro.',
    serpe: 'Perdeu o dono numa tempestade de areia. Ao meio-dia, quando toda sombra encolhe, ela cresce.',
    vermeDentes: 'Dizem que ele tem um dente para cada caravana que sumiu. Ninguém conferiu a conta: falta quem chegue perto com calma.',
    esferica: 'Vigiava um portão que já caiu faz anos. Todo dia rola até lá, olha o vão vazio e volta mais irritada do que foi.',
    // ---------------- Praia de Cômodo
    caranguejo: 'Ficou vermelho de brigar com a maré. Toda noite ela leva a toca dele, e toda manhã ele cobra de quem passar.',
    medusa: 'Veio do fundo atrás da luz do farol. Quando apagam, ela sobe a areia para perguntar o motivo.',
    tartaruga: 'Carrega nas costas a casa, a trincheira e a paciência. As duas primeiras continuam inteiras.',
    serpenteOnda: 'Dá uma volta na ilha a cada lua. Quando a rede sai do mar leve demais, os pescadores já sabem quem passou antes.',
    // ---------------- Valdora
    raizNegra: 'Nasceu embaixo da estrada no dia em que Valdora queimou. A fumaça subiu. O que desceu foi ela.',
    ecoCinza: 'É o que ficou da última conversa de uma rua inteira. Repete o fim da frase e nunca o começo, porque o começo queimou.',
    larvaCinza: 'Nasceu no borralho das torres e achou que o mundo inteiro era morno. O frio da estrada a deixou de mau humor para sempre.',
    sentinelaMuralha: 'As muralhas caíram, mas ninguém deu baixa no turno dele. Continua de guarda, agora do lado errado.',
    servoPrimeiro: 'Serve a alguém que não vê há séculos e de quem já esqueceu o nome. Mesmo assim, toda noite, limpa a estrada para quando ele voltar. Você está na estrada.',
    // ---------------- Floresta Morta
    larvaPernalta: 'Na Floresta Morta só vive muito quem enxerga por cima da névoa. Ela esticou as pernas até conseguir. Agora vê todo mundo que entra.',
    raizOssuda: 'Não há terra boa ali. Esta raiz achou outra coisa para se firmar, e os ossos não reclamaram.',
    larvaCristal: 'Os cristais cresceram por dentro e a casca cedeu. Dói quando ela anda. Por isso prefere que você chegue perto sozinho.',
    larvaAntiga: 'Carrega presos no corpo pedaços de uma armadura muito velha. Ou comeu um cavaleiro, ou um dia foi um.',
    memoria: 'As paredes do Templo guardam vozes. Esta se soltou antes de terminar a frase e procura quem a escute até o fim.',
    // ---------------- Vale dos Mortos
    maoPalida: 'Todo coveiro do Vale sabe: mão que sai da terra pede ajuda ou companhia. Esta já desistiu da ajuda.',
    sussurro: 'A névoa fala baixo para que a pessoa chegue mais perto. O truque é velho. Ainda funciona.',
    damaSemOlhos: 'Esperou alguém na ponte até os olhos cansarem de olhar. Hoje reconhece os passos, e nenhum dos seus é o certo.',
    sombraVale: 'No Vale o sol não faz sombra. Quando você vir uma andando sozinha, não adianta procurar de quem é.',
    guardaOssos: 'Foi enterrado com a espada e com a ordem de não deixar ninguém sair. Ninguém explicou a ele que entrar podia.',
    // ---------------- Cidade Submersa
    raizSuspensa: 'Ali as raízes descem do teto, como se o chão fosse lá em cima. Esta já tocou o fundo e gostou do que pegou.',
    cristalVivo: 'Cristal guarda memória. Este guardou tantas que uma delas acordou e tomou conta da casa.',
    ecoCidade: 'Sino, feira, criança correndo: é o barulho de um dia comum, repetido por uma cidade que não teve outro.',
    sentinelaSubmersa: 'A água subiu e ele não largou o posto. As algas cresceram por cima, o sino parou, e o posto continua dele.',
    larvaAbismo: 'Subiu de um lugar tão fundo que não conhecia a luz. Não gostou dela, e apaga cada uma que encontra.',
    // ---------------- Rio das Memórias
    memoriaAfogada: 'O Rio guarda o que as pessoas esquecem. Esta não quis ser esquecida e aprendeu a segurar quem se debruça na margem.',
    lumeErrante: 'Era a vela de um barco que nunca chegou. Continua procurando a outra margem e leva junto quem a segue.',
    raizRio: 'Bebeu tanto das lembranças do Rio que sonha com cidades onde nunca nasceu. Quando acorda, defende todas.',
    soldadoMemoria: 'Não é um soldado: é a lembrança que o Rio tem de um. Por isso luta melhor do que ele lutou em vida.',
    guardaEspinhos: 'Ele faria três perguntas a quem quisesse passar. Como ninguém nunca acertou a primeira, parou de perguntar.'
  };
  return { de: t => H[String(t || '').replace(/^alfa_/, '')] || '', H };
})();
