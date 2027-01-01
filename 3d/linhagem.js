// =====================================================================
//  🩸 LINHAGENS: equipamento SÓ DE CADA HERÓI, do nível 20 em diante (26/12, o Rone: "itens que servem para todos somente até o
//  nível 20, daí para frente cada um vai ter o seu"; "equipamento não pode ser genérico senão perde a graça"; "o equipe só cai de um
//  mob e tenho que passar horas tentando"). Criado para o jogo, não está no livro.
//
//   · Quatro faixas (20, 40, 60 e 85), um conjunto de 7 peças por herói em cada uma. Do 110 em diante já existe o do Ossário.
//   · Cada peça cai de UM bicho só (a arma, do chefe da região). A peça de outro herói cai do mesmo jeito: vender, trocar ou quebrar.
//   · Quebrar uma peça de linhagem dá Retalhos; com eles o Ferreiro Doran faz uma peça do SEU herói que ainda falta.
//   · As missões da história que davam peça de região passam a dar a peça do seu herói.
//   · O que o jogador já tem continua dele e continua servindo para todos: só parou de cair.
//  Uma faixa só entra no jogo quando a arte dela chega (PRONTAS). O efeito de cada herói (breu, aurora, cantiga, pena, broto, colo) está no poderes.js.
// =====================================================================
'use strict';
const Linhagem = (() => {
  if (typeof Vida === 'undefined' || !Vida.SETS || typeof MOBDEF === 'undefined' || typeof Arsenal === 'undefined' || !Arsenal) return null;
  const PRONTAS = [20];   /* as faixas cujos ícones já estão em arte/icones (31/12: a do nível 20, as 42 peças); as outras são 40, 60 e 85 */
  { const t = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && /linhagem=([\d,]+)/.exec(location.hash); if (t) for (const f of t[1].split(',')) if (!PRONTAS.includes(+f)) PRONTAS.push(+f); }   /* só no teste daqui: #linhagem=20,40 */
  const SLOTS = ['arma', 'capacete', 'armadura', 'luvas', 'botas', 'anel', 'colar'], ICO = { arma: '⚔️', capacete: '⛑️', armadura: '🛡️', luvas: '🧤', botas: '👢', anel: '💍', colar: '📿' };
  /* faixa: nível que pede, nível de que tem a força, raridade, Retalhos que dá e que pede, coroas, venda ao mercador */
  const FAIXA = { 20: { forca: 32, rar: 2, da: 1, pede: 8, cr: 20000, sell: 900 }, 40: { forca: 52, rar: 3, da: 2, pede: 24, cr: 60000, sell: 2600 }, 60: { forca: 76, rar: 3, da: 4, pede: 48, cr: 140000, sell: 5200 }, 85: { forca: 102, rar: 4, da: 8, pede: 144, cr: 320000, sell: 11000 } };
  /* [nome do conjunto, frase, [arma, capacete, armadura, luvas, botas, anel, colar]] */
  const HEROI = {
    kravenox: { pre: 'krav', jeito: { pow: 1.02, crit: .85, def: .95 }, efeito: 'breu', p3: { roubo: .004 }, p7: { baixa: .12 }, S: {
      20: ['Casca de Breu', 'Ninguém deu a ele uma armadura. Ela cresceu.', ['Espinho Solto', 'Crista de Breu', 'Casca do Abismo Raso', 'Garras de Breu', 'Passos Fundos', 'Anel de Espinho', 'Dente de Sombra']],
      40: ['Fome Antiga', 'Quem tem fome há tanto tempo aprende a esperar.', ['Presa que Pergunta', 'Elmo da Boca Fechada', 'Casca Faminta', 'Dedos de Raiz Seca', 'Rastro de Cinza Quente', 'Anel do Osso Roído', 'Olho que Não Dorme']],
      60: ['Fenda Carmesim', 'A rachadura não é defeito. É por onde a luz vermelha sai.', ['Rasgo Carmesim', 'Coroa de Rachaduras', 'Peito Partido', 'Garras da Fenda', 'Passos no Vermelho', 'Anel da Veia Acesa', 'Coração de Brasa Preta']],
      85: ['Espinho Rei', 'Não é coroa. É aviso.', ['Último Espinho', 'Chifres da Meia-Noite', 'Casca que Já Foi Muro', 'Mãos de Rasgar Céu', 'Passos que Racham', 'Anel do Abismo Fundo', 'Nome Arranhado']] } },
    thornox: { pre: 'thor', jeito: { def: 1.08, hp: 1.08, sp: 1.3 }, efeito: 'aurora', p3: { hp: .03 }, p7: { escudo: .1 }, S: {
      20: ['Primeira Luz', 'A pedra guarda o calor do sol muito depois que ele se vai.', ['Cajado da Alvorada', 'Elmo do Amanhecer', 'Peitoral de Pedra Clara', 'Palmas de Luz', 'Grevas do Caminho Reto', 'Anel do Juramento', 'Medalha do Sol Baixo']],
      40: ['Meio-Dia de Pedra', 'Na hora mais clara do dia, ninguém tem onde se esconder.', ['Cajado do Sol a Pino', 'Elmo sem Sombra', 'Muralha de Vestir', 'Mãos do Canteiro', 'Grevas da Estrada Quente', 'Anel da Pedra Quente', 'Relógio de Sol']],
      60: ['Vigília Dourada', 'Alguém tinha que ficar acordado.', ['Lanterna de Haste', 'Elmo da Guarda Longa', 'Couraça das Mil Noites', 'Manoplas da Ronda', 'Botas da Última Volta', 'Anel da Chama Baixa', 'Chave do Farol']],
      85: ['Sol que Não Se Põe', 'O dia só acaba quando ele deixa.', ['Espinho de Sol', 'Coroa do Poente Parado', 'Peito de Ouro Velho', 'Palmas do Meio-Céu', 'Passos sem Sombra', 'Anel do Último Raio', 'Sol Guardado']] } },
    lyra: { pre: 'lyra', jeito: { pow: .95, hp: 1.12, sp: 1.5 }, efeito: 'cantiga', p3: { spregen: .004 }, p7: { recarga: .05 }, S: {
      20: ['Cantiga Pequena', 'Uma música curta, para caber no bolso.', ['Flauta de Junco', 'Laço da Memória', 'Vestido das Cantigas', 'Luvas de Lã Azul', 'Botinhas do Riacho', 'Anel de Fita', 'Pingente da Primeira Nota']],
      40: ['Fonte Serena', 'A água lembra de todo mundo que já bebeu dela.', ['Flauta d’Água', 'Véu da Fonte', 'Vestido da Maré Mansa', 'Luvas de Espuma', 'Passos na Beira', 'Anel da Gota', 'Concha que Lembra']],
      60: ['Baú de Lembranças', 'Cada remendo é um dia que alguém quis guardar.', ['Harpa de Três Cordas', 'Touca da Avó', 'Vestido de Retalhos', 'Luvas do Inverno Passado', 'Botinhas Remendadas', 'Anel do Dedo Mindinho', 'Caixinha de Música']],
      85: ['Coro Esquecido', 'Se uma voz lembrar a letra, as outras voltam.', ['Flauta das Vozes', 'Coroa de Fita e Prata', 'Vestido do Coro', 'Luvas de Reger o Vento', 'Sapatos do Ensaio', 'Anel da Nota Longa', 'Última Estrofe']] } },
    seraphyne: { pre: 'sera', jeito: { pow: 1.1, hp: .95 }, efeito: 'pena', p3: { execucao: .06 }, p7: { noite: .08 }, S: {
      20: ['Pena Fria', 'Cai devagar. Corta depressa.', ['Lâmina de Vidro Frio', 'Tiara de Pena Negra', 'Manto da Noite Calma', 'Luvas sem Som', 'Passos do Vazio', 'Anel da Lua Fina', 'Gota de Silêncio']],
      40: ['Vidro da Meia-Noite', 'Quem se olha nele vê o que ficou do outro lado.', ['Caco da Meia-Noite', 'Diadema de Vidro', 'Manto de Estilhaço', 'Luvas da Geada', 'Passos de Cristal Escuro', 'Anel do Reflexo', 'Espelho de Bolso']],
      60: ['Lua Partida', 'Metade ilumina. A outra metade escuta.', ['Foice da Lua Partida', 'Arco de Lua', 'Manto do Eclipse', 'Luvas da Maré Negra', 'Passos do Céu Vazio', 'Anel das Duas Metades', 'Pedaço de Lua']],
      85: ['Asas que Não Voltam', 'Ela não caiu. Ela desceu.', ['Pena Derradeira', 'Coroa de Sete Penas', 'Manto de Asa Fechada', 'Dedos de Penumbra', 'Passos sem Chão', 'Anel do Voo Cortado', 'Pluma Branca']] } },
    erya: { pre: 'erya', jeito: { pow: 1.03, def: 1.05, hp: 1.03, sp: 1.2 }, efeito: 'broto', p3: { recarga: .03 }, p7: { reescreve: .06 }, S: {
      20: ['Broto Livre', 'Nenhum galho pediu licença para crescer.', ['Ramo que Escolhe', 'Coroa de Folhas', 'Túnica da Escolha', 'Luvas de Musgo', 'Sandálias de Raiz Nova', 'Anel do Broto', 'Semente Guardada']],
      40: ['Trilha Verde', 'O caminho nasce atrás de quem anda, não na frente.', ['Cajado da Encruzilhada', 'Chapéu de Palha e Hera', 'Túnica do Caminho', 'Luvas de Colher', 'Botas de Mato Alto', 'Anel de Cipó', 'Bússola de Semente']],
      60: ['Pomar Teimoso', 'Podaram três vezes. Deu fruta quatro.', ['Galho Carregado', 'Grinalda de Flor e Fruto', 'Túnica do Pomar', 'Luvas de Terra', 'Sandálias de Casca', 'Anel da Primeira Flor', 'Caroço da Sorte']],
      85: ['Floresta que Anda', 'Um dia ela cansou de esperar a chuva e foi buscar.', ['Ramo do Mundo Novo', 'Coroa da Copa Alta', 'Túnica de Mil Folhas', 'Mãos de Raiz', 'Passos que Brotam', 'Anel da Seiva Clara', 'Semente do Talvez']] } },
    mae: { pre: 'mae', jeito: { def: 1.15, hp: 1.15, crit: .8 }, efeito: 'colo', p3: { reduz: .02 }, p7: { reflexo: .6 }, S: {
      20: ['Ferro de Casa', 'Gasto nas pontas. Firme onde importa.', ['Facão da Porta', 'Lenço de Ferro', 'Avental de Malha', 'Mãos que Seguram', 'Botas de Estrada', 'Aliança de Ferro', 'Chave de Casa']],
      40: ['Braseiro Aceso', 'O fogo é pequeno de propósito: é para durar a noite toda.', ['Espeto do Braseiro', 'Touca de Couro e Cinza', 'Avental de Forja', 'Luvas de Tirar do Fogo', 'Botas de Lenha', 'Anel de Carvão Manso', 'Candeia de Bolso']],
      60: ['Corrente Partida', 'Ela guardou os elos. Podiam servir para outra coisa.', ['Lâmina do Entre', 'Elmo do Elo Quebrado', 'Malha das Correntes Soltas', 'Punhos Livres', 'Passos de Quem Volta', 'Elo Guardado', 'Cadeado Aberto']],
      85: ['Ninguém Passa', 'Atrás dela tem gente dormindo.', ['Lâmina Antiga', 'Elmo da Soleira', 'Couraça da Porta Fechada', 'Manoplas do Abraço', 'Grevas da Linha de Frente', 'Aliança que Ficou', 'Retrato de Família']] } },
  };
  /* quem solta: um bicho por peça. Ordem: botas, luvas, capacete, armadura, anel, colar; e a arma, do chefe */
  const ORDEM = ['botas', 'luvas', 'capacete', 'armadura', 'anel', 'colar'], QUEM = {
    20: { kravenox: 'raizNegra larvaCinza sentinelaMuralha servoPrimeiro ecoCinza serpenteOnda carrasco', thornox: 'esferica tartaruga sentinelaMuralha larvaCinza servoPrimeiro medusa guardiao', lyra: 'medusa esferica ecoCinza serpenteOnda raizNegra sentinelaMuralha reiCaranguejo',
      seraphyne: 'ecoCinza medusa servoPrimeiro sentinelaMuralha tartaruga larvaCinza reiCaranguejo', erya: 'tartaruga raizNegra esferica serpenteOnda medusa servoPrimeiro guardiao', mae: 'raizNegra esferica larvaCinza tartaruga serpenteOnda ecoCinza carrasco' },
    40: { kravenox: 'larvaPernalta raizOssuda larvaAntiga larvaCristal maoPalida sussurro guardiaoBranco', thornox: 'raizOssuda larvaCristal memoria larvaAntiga larvaPernalta maoPalida guardiaoBranco', lyra: 'larvaCristal larvaPernalta sussurro memoria raizOssuda larvaAntiga guardiaoBranco',
      seraphyne: 'sussurro maoPalida larvaCristal larvaPernalta memoria raizOssuda guardiaoBranco', erya: 'larvaAntiga memoria raizOssuda maoPalida sussurro larvaCristal guardiaoBranco', mae: 'maoPalida larvaAntiga larvaPernalta sussurro larvaCristal memoria guardiaoBranco' },
    60: { kravenox: 'raizSuspensa larvaAbismo sentinelaSubmersa guardaOssos sombraVale cristalVivo primeiroGuardiao', thornox: 'guardaOssos cristalVivo ecoCidade sentinelaSubmersa damaSemOlhos raizSuspensa primeiroGuardiao', lyra: 'ecoCidade damaSemOlhos larvaAbismo sombraVale raizSuspensa sentinelaSubmersa sombraFonte',
      seraphyne: 'damaSemOlhos sombraVale cristalVivo larvaAbismo ecoCidade guardaOssos sombraFonte', erya: 'sombraVale raizSuspensa damaSemOlhos ecoCidade guardaOssos larvaAbismo primeiroGuardiao', mae: 'cristalVivo guardaOssos sentinelaSubmersa damaSemOlhos ecoCidade sombraVale sombraFonte' },
    85: { kravenox: 'raizRio memoriaAfogada guardaEspinhos soldadoMemoria lumeErrante guardaEspinhos guardiaoBrancoRio', thornox: 'soldadoMemoria guardaEspinhos lumeErrante raizRio memoriaAfogada lumeErrante guardiaoBrancoRio', lyra: 'memoriaAfogada raizRio memoriaAfogada lumeErrante soldadoMemoria guardaEspinhos guardiaoBrancoRio',
      seraphyne: 'lumeErrante soldadoMemoria raizRio guardaEspinhos raizRio memoriaAfogada guardiaoBrancoRio', erya: 'guardaEspinhos lumeErrante soldadoMemoria memoriaAfogada raizRio soldadoMemoria guardiaoBrancoRio', mae: 'raizRio soldadoMemoria lumeErrante guardaEspinhos memoriaAfogada raizRio guardiaoBrancoRio' },
  };
  /* a chance por abate de cada espaço (botas e luvas, capacete e armadura, anel e colar) e, na arma, o trabalho em "abates" (o chefe demora a voltar).
     Conta feita com 8 abates por minuto: do 40, 8 h; do 60, 13 h; do 85, 20 h (fora o que a história já dá).
     01/01, o Rone: "lvl 20 foi rapidão e aí já nem vai dar pra usar mas quem joga sozinho precisa". Do nível 20 ao 40 são 1,2 h de caça, e o conjunto do 20
     (que já empata com o do 40) pedia 4,5 h: só 15 em cada 100 o completavam a tempo. A chance dele subiu 5 vezes: indo atrás das peças ele fecha em menos
     de 1 h, perto do nível 33. Simulador: scripts/teste/balanco/sozinho.py. Ao ligar as faixas 40, 60 e 85, medir do mesmo jeito antes de publicar */
  const CHANCE = { 20: [.025, .015, .010, 300], 40: [.003, .002, .0012, 3500], 60: [.002, .0013, .0008, 6000], 85: [.0013, .0009, .00055, 10000] }, SEG = 7.5;
  /* a força do efeito, com 5 e com 7 peças. PESO: medido no simulador (scripts/teste/balanco) para os seis renderem parecido: uns 20% de dano a mais
     no conjunto cheio; o da Lyra e o da Mãe rendem menos dano e cuidam mais, e valem para o grupo */
  const EFEITO = { 20: [.55, .9], 40: [.62, 1], 60: [.7, 1.12], 85: [.78, 1.25] }, PESO = { breu: 1.4, aurora: .58, cantiga: 1.4, pena: .42, broto: 2.6, colo: 1 }, casa = v => Math.round(v * 100) / 100;

  const id = (cls, f, slot) => HEROI[cls] ? `${HEROI[cls].pre}${f}_${slot}` : null, SETS = Vida.SETS, mago = c => !!(CLASSES[c] && CLASSES[c].magic);
  const criado = [], DE = {};   /* DE: peça → bicho que solta */
  for (const f of PRONTAS) {
    const F = FAIXA[f], k = Arsenal.forca(F.forca), s = Math.min(1, .25 + F.forca / 130); if (!F) continue;
    for (const [cls, H] of Object.entries(HEROI)) {
      const [nome, frase, N] = H.S[f], st = H.pre + f, mg = mago(cls), L = QUEM[f][cls].split(' ');
      SLOTS.forEach((slot, i) => {
        const m = Arsenal.molda(slot, k, H.jeito); for (const q of ['crit', 'spd']) if (m[q]) m[q] = Math.round(m[q] * s * 100) / 100;
        /* mago não quer crítico (o Rone: "eu sou mago, pra que eu quero crítico"): na peça dele o crítico vira ataque e SP */
        if (mg && m.crit) { m.pow = Math.round((m.pow || 0) * (1 + m.crit * .7) + 60 * k * m.crit); m.sp = (m.sp || 0) + Math.round(900 * k * m.crit); delete m.crit; }
        const p = id(cls, f, slot); ITEMS[p] = { name: N[i], ic: ICO[slot], kind: 'equip', slot, rar: F.rar, set: st, cls, linha: f, frase, price: 0, sell: F.sell, lvReq: f, justo: true, mods: m }; criado.push(p);
        const mob = i === 0 ? L[6] : L[ORDEM.indexOf(slot)], D = MOBDEF[mob]; DE[p] = mob; if (!D || !D.drops) return;
        const ch = i === 0 ? Math.min(.2, D.respawn / SEG / CHANCE[f][3]) : CHANCE[f][Math.floor(ORDEM.indexOf(slot) / 2)]; D.drops.push([p, ch]); const A = MOBDEF['alfa_' + mob]; if (A && A.drops) A.drops.push([p, Math.min(1, ch * 5)]);
      });
      const B = (p, d, h, c, v, sp) => { const o = { pow: Math.round(p * k * (mg && c ? 1 + c * .7 : 1)), def: Math.round(d * k), hp: Math.round(h * k) }; if (c && !mg) o.crit = Math.round(c * s * 100) / 100; if (v) o.spd = Math.round(v * s * 100) / 100; if (sp || mg) o.sp = Math.round((sp || 260) * k); return o; };
      SETS[st] = { name: `Linhagem: ${nome}`, pecas: 7, cls, tiers: [[3, B(80, 62, 1050, .05)], [5, B(165, 130, 2400, .1, .06)], [7, B(270, 205, 3900, .17, .13, 450)]] };
      const [a, b] = EFEITO[f].map(v => casa(v * PESO[H.efeito])); Arsenal.PODER[st] = [[3, H.p3], [5, { ...H.p3, [H.efeito]: a }], [7, { ...H.p3, ...H.p7, [H.efeito]: b }]];
    }
  }
  /* as peças de região que serviam para todos param de cair (as que os jogadores têm continuam) */
  const APOSENTA = { 20: ['elmo_valdora', 'couraca_valdora', 'luvas_valdora', 'botas_valdora', 'arma_valdora'], 40: ['elmo_raiz', 'manto_floresta', 'luvas_cristal', 'botas_raiz', 'lanca_ordem', 'capuz_vale', 'manto_vale', 'luvas_vale', 'botas_vale'], 60: ['cajado_guardiao', 'elmo_cidade', 'couraca_cidade', 'luvas_cidade', 'botas_cidade', 'lamina_raiz'], 85: ['elmo_memorias', 'couraca_memorias', 'luvas_memorias', 'botas_memorias', 'lanca_guardiao'] };
  const fora = new Set(PRONTAS.flatMap(f => APOSENTA[f] || [])); for (const i of fora) Vida.nivelItem(i);   /* guarda o nível delas antes de tirar da tabela (o nível sai de quem solta) */
  if (fora.size) for (const D of Object.values(MOBDEF)) if (D.drops) D.drops = D.drops.filter(([i]) => !fora.has(i));
  /* a história dá a peça do seu herói */
  const MISSAO = { v5: [20, 'armadura'], v6: [20, 'arma'], s10: [20, 'botas'], f6: [40, 'arma'], f8: [40, 'armadura'], s12: [40, 'botas'], g6: [60, 'capacete'], g7: [60, 'arma'],
    /* 27/12: as missões de equipamento (encomendas.js) também passam a dar a peça do herói; as duas da Cidade Submersa que sobram dão Retalhos */
    eq_mare: [20, 'luvas'], eq_negras: [40, 'luvas'], eq_dedos: [60, 'luvas'], eq_passo: [60, 'botas'], eq_vivo: [60, 'anel'], eq_fundo: [60, null, 12], eq_invisivel: [60, null, 12], eq_margem: [85, 'botas'], eq_lembrar: [85, 'capacete'], eq_tres: [85, 'luvas'] };
  function missoes() { if (typeof Quests === 'undefined' || !Quests.byId) return; for (const [q, [f, slot, ret]] of Object.entries(MISSAO)) { const Q = Quests.byId[q]; if (!Q || !Q.rw || !PRONTAS.includes(f) || Q.rw.linha) continue; const base = Object.fromEntries(Object.entries(Q.rw.items || {}).filter(([i]) => !(ITEMS[i] && ITEMS[i].kind === 'equip'))); Q.rw.linha = [f, slot]; Object.defineProperty(Q.rw, 'items', { enumerable: true, configurable: true, get: () => { if (!slot) return { ...base, retalho: ret }; const i = id(P.cls, f, slot); return i && ITEMS[i] ? { ...base, [i]: 1 } : base; } }); } }
  addEventListener('load', missoes);
  /* 31/12: quem já tinha entregado estas missões antes de a faixa ligar recebe a peça do herói que elas passaram a dar. Uma vez só por personagem e por faixa
     (P.qs.lin = { 20: 1 }, gravado junto com a mochila); o que a pessoa já tinha continua com ela. Missão entregue depois disto já paga a peça sozinha */
  function jaFez() {
    if (typeof running === 'undefined' || !running || P._duelo || typeof Quests === 'undefined' || !P.qs || !P.qs.done || !HEROI[P.cls]) return; const s = P.qs; if (!s.lin) s.lin = {}; const novas = PRONTAS.filter(f => !s.lin[f]); if (!novas.length) return;
    const L = []; for (const f of novas) { s.lin[f] = 1; for (const [q, [qf, slot, ret]] of Object.entries(MISSAO)) if (qf === f && s.done[q]) { const i = slot ? id(P.cls, f, slot) : 'retalho'; P.inv[i] = (P.inv[i] || 0) + (slot ? 1 : ret); if (slot) L.push(i); } }
    try { save(); } catch (e) { } if (!L.length) return; const nome = HEROI[P.cls].S[ITEMS[L[0]].linha][0]; log(`🧵 As missões que você já entregou agora dão peças do <b>${nome}</b>, o equipamento só do seu herói. Já estão na sua mochila: <b>${L.map(i => ITEMS[i].name).join('</b>, <b>')}</b>.`, 'gold');
    if (typeof Anuncio !== 'undefined') Anuncio.mostrar({ cor: 'ouro', tag: 'EQUIPAMENTO SÓ DO SEU HERÓI', img: `${window.GAME_BASE || ''}arte/icones/${L[0]}.webp`, titulo: nome, sub: `${L.length} peça${L.length > 1 ? 's' : ''} na sua mochila, pelas missões que você já entregou.`, seg: 12, som: 'level', botao: 'Ver a mochila', acao: () => { if (typeof fecharJanelas === 'function') fecharJanelas('invwin'); Vida.bag(); } });
  }
  setInterval(() => { try { jaFez(); } catch (e) { } }, 2500);

  // ---------------- 🧵 Retalho de Linhagem: quebrar as peças dos outros vira a sua
  if (PRONTAS.length) ITEMS.retalho = { name: 'Retalho de Linhagem', ic: '🧵', kind: 'mat', sell: 120, price: 0, ajuda: 'Sai das peças de linhagem que você quebra. O Ferreiro Doran junta e faz uma peça do seu herói que ainda falta.' };
  const retalhos = i => ITEMS[i] && ITEMS[i].linha ? FAIXA[ITEMS[i].linha].da : 0, tem = i => Pecas.tem(i);
  function forja(volta) {
    const n = P.inv.retalho || 0, H = HEROI[P.cls]; if (!H) return volta && volta();
    const ops = PRONTAS.map(f => { const F = FAIXA[f], L = SLOTS.map(s => id(P.cls, f, s)), falta = L.filter(i => !tem(i)), cedo = P.lv < f, ok = !cedo && falta.length && n >= F.pede && P.zeny >= F.cr;
      return { label: H.S[f][0], html: `<span class="ar-h"><span class="ar-p r${F.rar}">${typeof Icones !== 'undefined' ? Icones.html(falta[0] || L[0]) : ''}</span><span class="ar-t"><b>${H.S[f][0]}</b><small>nível ${f} · ${falta.length ? `faltam ${falta.length} de 7` : 'você tem as 7'}</small><small>${F.pede} Retalhos e ${F.cr.toLocaleString('pt-BR')} coroas</small></span></span>`, fn: () => {
        if (!falta.length) { log('🧵 Você já tem o conjunto inteiro desta faixa.', 'sys'); forja(volta); return true; } if (cedo) { log(`🧵 Esta faixa é do <b>nível ${f}</b> em diante.`, 'bad'); Audio8.sfx('miss'); forja(volta); return true; }
        if (!ok) { log(n < F.pede ? `🧵 Faltam <b>${F.pede - n} Retalhos</b>. Quebre as peças de linhagem dos outros heróis.` : `🧵 Faltam <b>${(F.cr - P.zeny).toLocaleString('pt-BR')} coroas</b>.`, 'bad'); Audio8.sfx('miss'); forja(volta); return true; }
        P.inv.retalho -= F.pede; P.zeny -= F.cr; const i = falta[Math.floor(Math.random() * falta.length)]; P.inv[i] = (P.inv[i] || 0) + 1; Audio8.sfx('anvil'); setTimeout(() => Audio8.sfx('level'), 500); banner(ITEMS[i].name); log(`🧵 O Doran juntou os retalhos e fez <b style="color:${Vida.RARITY[F.rar].c}">${ITEMS[i].name}</b>, do <b>${H.S[f][0]}</b>!`, 'gold'); try { save(); } catch (e) { } forja(volta); return true; } }; });
    dialog('Ferreiro Doran', `“Cada um dos seis veste de um jeito. Me traga os retalhos dos outros que eu acerto a costura para você.”<br><br>Quebre na mochila as peças que são de outro herói. Eu faço uma peça <b>sua</b>, sorteada entre as que faltam.<br><small>Você tem <b>${n.toLocaleString('pt-BR')}</b> Retalho${n === 1 ? '' : 's'} de Linhagem.</small>`, [...ops, { label: '← Voltar', fn: () => { volta && volta(); return true; } }]);
  }
  return { PRONTAS, HEROI, FAIXA, QUEM, DE, id, criado, retalhos, forja, missoes, jaFez, MISSAO, fora, tem, doNivel: lv => [...PRONTAS].reverse().find(f => lv >= f) || 0 };
})();
