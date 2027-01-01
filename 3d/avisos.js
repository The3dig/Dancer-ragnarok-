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
    { id: 'n461', data: '31/12', im: 'entradas', t: 'Chegue à cidade em grande estilo', d: 'A Loja do Reino ganhou a aba <b>Raros</b>, com dez <b>entradas especiais</b>: quando você se teleporta ou chega à cidade, todos em volta veem um dragão passar, um meteoro cair ou o eclipse se abrir. <b>É só beleza:</b> não dá força, velocidade nem proteção. E agora a loja pergunta antes de gastar os seus Diamantes.' },
    { id: 'n460', data: '31/12', im: 'icones', t: 'Botões mais fáceis de entender', d: 'Tarefas agora é o pergaminho com a espada, Agenda é a tenda dos eventos e Mais está escrito no botão. Outros dez botões do menu também ganharam desenho novo.' },
    { id: 'n459', data: '31/12', im: 'equipamento20', t: 'Equipamento só do seu herói', d: 'Do <b>nível 20</b> em diante, cada herói tem o <b>conjunto só dele</b>: são 7 peças, com um poder próprio quando junta 5 ou 7. Cada peça cai de <b>um bicho só</b>, e a arma cai de um chefe: o <b>Manual do Caçador</b> mostra qual. Já entregou missões que davam peça de Valdora? As suas peças novas estão na mochila. Achou a de outro herói? Venda, troque ou quebre: com os <b>Retalhos</b>, o Ferreiro Doran faz uma sua.' },
    { id: 'n458', data: '31/12', im: 'ninho', t: 'A Jornada da Valtrion', d: 'A aba <b>Montaria</b> do Livro virou um <b>caminho</b>: são os dez níveis da mesma ave, com a cara dela em cada um. Toque num nível para ver os <b>itens que faltam</b>, a prova e onde fica cada coisa, com o botão que leva até lá.' },
    { id: 'n457', data: '31/12', im: 'icones', t: 'Ícones novos em todas as janelas', d: 'Depois do menu, foi a vez dos ícones de dentro: <b>Mochila</b>, <b>Atributos</b>, <b>Masmorras</b>, <b>Chefes</b>, <b>Agenda</b>, <b>Livro</b> e o resto agora usam desenhos do nosso estúdio, mais fáceis de ver na tela pequena.' },
    { id: 'n456', data: '31/12', t: 'O botão agora diz PVP', d: 'As duas espadas do menu viraram a palavra <b>PVP</b>. Ao tocar, aparece o aviso <b>Você está entrando em modo PVP</b>: fora das cidades, os seus ataques passam a acertar outros jogadores. Toque de novo para sair.' },
    { id: 'n455', data: '31/12', im: 'mapa', t: 'Teleporte pelo mapa', d: 'Abra o <b>Mapa do Mundo</b> e toque numa <b>cidade que você já visitou</b>: o botão <b>Teleportar</b> leva você na hora, pelas mesmas <b>50 coroas</b> do Guia de Viagem. Ele pergunta antes de gastar. Cidade nova: fale uma vez com o Guia de lá. Em luta ou dentro de masmorra e da Torre, não funciona.' },
    { id: 'n454', data: '31/12', im: 'icones', t: 'Ícones novos no menu', d: 'Todos os botões do menu e as placas dos NPCs ganharam ícones feitos à mão pelo nosso estúdio: a <b>Mochila</b>, as <b>Masmorras</b>, o <b>Grupo</b> com Kravenox, Thornox e Lyra, e o <b>MVP</b> agora escrito. Os NPCs que apareciam com o ícone cortado também foram arrumados.' },
    { id: 'n453', data: '31/12', im: 'mapa', t: 'Os mapas das terras também mudaram', d: 'O <b>Reino</b>, a <b>Praia de Cômodo</b>, <b>Valdora</b> e a <b>Floresta Morta</b> ganharam o mesmo desenho novo do Mapa do Mundo: estradas, casas e matas fáceis de ver, sem aquele monte de pontinhos. Toque num ponto e o seu herói vai sozinho até lá.' },
    { id: 'n452', data: '31/12', im: 'mapa', t: 'Mais NPCs com voz', d: 'As <b>curandeiras</b>, os <b>Guias de Viagem</b> de todas as cidades e a <b>Cartomante Zaíra</b> agora falam, cada pessoa com o seu tom. Toque na frase para ouvir de novo. O volume é o dos efeitos, no botão de som.' },
    { id: 'n451', data: '31/12', im: 'mapa', t: 'O mapa ficou leve e bonito', d: 'O <b>Mapa do Mundo</b> foi redesenhado e agora <b>desliza sem travar</b>: arraste com o dedo ou o mouse, amplie com a pinça ou a roda, e no Mac passeie com dois dedos no trackpad. Todos os <b>nomes</b> aparecem inteiros, e a cor do nível mostra o que é bom para você, o que é fácil e o que é perigoso. Toque numa <b>cidade</b> e escolha: <b>ir até lá</b> ou ver o mapa dela. O <b>Vale dos Mortos</b> também ganhou mapa novo.' },
    { id: 'n450', data: '31/12', im: 'mapa', t: 'Clicou, conversou', d: 'Clique ou toque em qualquer parte do NPC: o corpo, a placa, o ícone ou a luz do chão. O herói vai até ele, para de frente e a conversa abre sozinha. E quem passeia pela cidade agora para e responde.' },
    { id: 'n449', data: '31/12', im: 'mochila', t: 'Tarefas e outras janelas de cara nova', d: 'As <b>Tarefas</b>, as <b>Masmorras da semana</b>, os <b>Chefes</b>, a <b>Agenda</b>, as <b>Habilidades</b>, o <b>Bestiário</b>, os <b>Trajes</b> e a <b>Guilda</b> agora têm a mesma cara da mochila: fundo escuro, borda dourada e ícones pintados. Os prêmios, as regras e o que você já ganhou continuam iguais.' },
    { id: 'n448', data: '31/12', im: 'evolucoes', t: 'O Vigia Morvan e o Ferreiro Doran agora falam', d: 'O <b>Vigia Morvan</b> ganhou voz: uma frase de sabedoria em cada uma das <b>dez evoluções</b> e um parabéns quando você termina a provação. O <b>Ferreiro Doran</b> também fala, e comenta o seu refino. Toque na frase para ouvir de novo. O volume é o dos efeitos, no botão de som.' },
    { id: 'n447', data: '31/12', im: 'grupo', t: 'Procure ou abra um grupo', d: 'Na janela do <b>Grupo</b> tem o botão novo <b>Grupos abertos</b>: veja quem está juntando gente para masmorra, chefe, Torre, evento, caça ou missões e peça para entrar. Quer companhia? Toque em <b>Abrir</b>, diga para que é, e quem está on-line vê. Os heróis ficaram maiores na janela e, se o líder sair do jogo, a liderança passa para quem ficou.' },
    { id: 'n446', data: '31/12', im: 'npcs', t: 'Ficou fácil achar quem teleporta', d: 'Dentro da cidade, uma placa <b>Viagem e Limiar</b> mostra a que distância está o Guia de Viagem: toque nela e o seu herói vai. No <b>mapa</b>, quem teleporta, a loja, a cura e a forja aparecem primeiro na lista. O herói agora <b>para ao lado e de frente</b> de quem você foi procurar. E a <b>provação do Vigia Morvan</b> aparece no quadro Missões, com a contagem subindo: toque para ir atrás. O botão de <b>Evolução</b>, à esquerda, abre direto o que falta para a sua próxima forma.' },
    { id: 'n445', data: '31/12', im: 'livro', t: 'Guarde suas peças no Livro', d: 'Agora o <b>Livro do Colecionador</b> guarda também <b>uma de cada arma, armadura e joia</b>. Armas dão ataque e magia, armaduras dão vida e joias dão SP. Toda peça vale igual, até a do bicho pequeno, e conta para o seu <b>rank de aventureiro</b>. Pode tirar quando quiser: a peça melhorada volta com o mesmo refino e as mesmas estrelas.' },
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
    const box = document.getElementById('mapbox'), b = document.createElement('button'); b.id = 'versao-ic'; b.type = 'button'; b.title = 'Versão nova: toque para atualizar'; b.innerHTML = `<img src="${window.GAME_BASE || ''}arte/ui/ic_ciclo.webp" alt=""><i>NOVA</i>`;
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
