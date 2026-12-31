// =====================================================================
//  🎁 MISSÕES DE EQUIPAMENTO (27/12). O Rone, em 26/12, quando pediu o Manual: "dropei a bota vou atrás da capa, quem derruba a carta? opa,
//  marca e aí vai atrás [...] cria quest secundárias que dão equipes, mas lembre-se que tem que ter o manual com tudo isso pra ela caçar e ler".
//
//   · 26 missões secundárias, do nível 2 ao 280, uma vez cada. Cada uma dá UMA peça que já existe no jogo, e a história dela é a daquela peça.
//   · Elas não dão o conjunto inteiro: na entrega, a pessoa vê o que falta, quem solta e pode já marcar e ir caçar.
//   · Todas estão no Manual do Caçador, na aba Missões (aqui embaixo), com as secundárias que já existiam e as da história que dão peça.
//   · Quando uma faixa das Linhagens (linhagem.js) for ligada, a mesma missão passa a dar a peça do herói de quem entrega (tabela MISSAO de lá).
//  Criado para o jogo, não está no livro: os pedidos, as falas e quem pede (menos Aster, a Velha, o Bibliotecário, a Mulher sem Rosto e Liora,
//  que são do livro II). Nenhuma fala daqui está entre aspas nem em itálico, para não parecer frase do livro.
//  Missão nova: uma linha em L. O Manual, o Diário e o Livro do Colecionador leem daqui sozinhos.
// =====================================================================
'use strict';
const Encomendas = (() => {
  if (typeof Quests === 'undefined' || !Quests.junta || typeof Vida === 'undefined') return null;
  const M = (kill, n) => ({ kill, n }), I = (item, n) => ({ item, n });
  /* [id, quem pede, nível, título, pedido, passos, peça, o que a pessoa ouve na entrega, extra] */
  const L = [
    // ---------------- Reino: couro, areias e sentinela
    ['luvas', 'Fazendeira Dália', 2, 'O espantalho sem luvas', 'O meu espantalho usava as melhores luvas do sítio. Aí os Ecos Famintos vieram gritar no milharal e ele perdeu o emprego. Espante os Ecos para mim, que as luvas ficam com quem sabe usar.', [M('zunzum', 8)], 'luvas_couro', 'Dália bate a palha das luvas na cerca e as entrega. O espantalho não reclamou.'],
    ['capuz', 'Irmã Celina', 3, 'Um capuz para a estrada', 'Cuido de muita cabeça quebrada, e quase todas estavam descobertas. Traga pele das Larvas da Essência, que eu costuro um capuz antes que a próxima cabeça seja a sua.', [M('pompom', 10), I('gosma', 4)], 'capuz_couro', 'A gosma serviu de cola e o fio é o mesmo dos curativos. Celina aperta o capuz e confere duas vezes.'],
    ['gibao', 'Ferreiro Doran', 5, 'Couro que não rasga', 'Couro comum a raiz atravessa. Mas a casca delas, batida e curtida, vira forro. Traga a casca que eu faço um gibão que aguenta a primeira pancada.', [M('fungolino', 8), I('casca', 4)], 'gibao_couro', 'Doran bate no gibão com o próprio martelo. O martelo volta. Ele parece satisfeito.'],
    ['cristal', 'Mestre Brakus', 7, 'A primeira arma de verdade', 'Ferro velho serve para abrir caixote. Quem quer lutar precisa de fio, e o melhor fio daqui cresce no lombo das Larvas Cristalinas. Quebre algumas e me traga os cristais inteiros.', [M('besouro', 10), I('cristal', 5)], 'arma_cristal', 'Brakus passa a arma no ar e escuta. O cristal canta baixinho. Agora sim, diz ele.'],
    ['bracadeiras', 'Anciã Zahra', 10, 'As mãos de quem atravessa', 'Quem cruza as Areias Rubras segura a corda do camelo da frente. Se soltar, some. As braçadeiras dos caravaneiros são para isso. Limpe a rota e traga areia da boa, para eu benzer o couro.', [M('besouro', 12), I('areia_rubra', 4)], 'luvas_areias', 'Zahra esfrega a areia vermelha no couro até a cor pegar. Dentro da braçadeira há marcas de corda, de muitas travessias.'],
    ['sandalias', 'Curandeira Samira', 12, 'Pés que não queimam', 'De dia a duna queima, de noite a sombra morde. Com o véu das Sombras Errantes eu forro uma sandália que não sente nem uma coisa nem outra.', [M('serpe', 10), I('veu', 2)], 'sandalias', 'O véu some dentro da sola. Você pisa na areia do meio-dia e só sente o vento.'],
    ['essencia', 'Estudiosa Ilka', 15, 'Um pedaço do Cisma', 'Os Fragmentos Errantes da Torre são lascas do dia em que o Reino se partiu. Quero estudar alguns. O que sobrar da pesquisa corta melhor que qualquer aço que eu já vi.', [M('esfera', 12), I('estilhaco', 3)], 'arma_essencia', 'Ilka anota tudo, fecha o caderno e empurra a arma pela mesa. Ela não quis segurar aquilo por muito tempo.', { onde: 'torre' }],
    ['grevas', 'Mercador Dravo', 17, 'Aço que alguém já usou', 'As Larvas da Torre se vestem com o que sobrou da guarda. Traga as escamas e eu separo o que ainda é armadura do que já é larva. As grevas ficam com você.', [M('verme', 14), I('escama', 4)], 'grevas_sentinela', 'Por dentro da greva há um nome riscado, que não dá mais para ler. Dravo não cobra nada por ela.', { onde: 'torre' }],
    // ---------------- Valdora e Floresta Morta
    ['mare', 'Peixeiro Bené', 28, 'O que a maré trouxe', 'Faz tempo que o mar devolve coisas de Valdora: um elmo, uma bota, uma carta. Ontem foi um par de manoplas, e uma tartaruga se deitou em cima. Eu não discuto com tartaruga. Você discute?', [M('tartaruga', 12), I('casco', 4)], 'luvas_valdora', 'As manoplas estão cheias de areia e de sal. Um guarda as tirou antes de entrar na água, para conseguir nadar. Bené gosta de pensar que ele chegou.'],
    ['negras', 'Mascate Corvo', 43, 'Mercadoria que cresce', 'Vendi luvas de cristal negro a um caçador. Ele voltou no dia seguinte: tinham crescido. Eu troquei por um par que já parou de crescer. Para fazer outro, preciso de cristal de carne, e bastante.', [M('larvaCristal', 20), I('cristal_carne', 8)], 'luvas_cristal', 'Corvo segura as luvas contra a luz por um minuto inteiro. Não se mexeram. Negócio fechado.'],
    // ---------------- Vale dos Mortos e Cidade Submersa
    ['dedos', 'Curandeira Brisa', 56, 'Mão contra mão', 'As mãos da névoa só largam quem parece com elas. Os vigias antigos usavam luvas de osso por isso. Traga as unhas e eu termino o par que ficou na mesa do último que saiu.', [M('maoPalida', 24), I('unha_palida', 8)], 'luvas_vale', 'Brisa ajusta a última junta. Lá fora, uma mão pálida sai da terra, toca a luva e volta para baixo.'],
    ['passo', 'Mascate Osvaldo', 62, 'Botas para uma ponte só', 'Botas comuns escorregam na Ponte dos Mortos, porque osso é liso e a ponte se mexe. A sola boa é feita do mesmo osso. Traga o que os Guardas deixarem cair e tome cuidado com a beira.', [M('guardaOssos', 22), I('osso_ponte', 8)], 'botas_vale', 'Com estas botas a ponte não reconhece você como visita. Osvaldo diz isso como se fosse coisa boa.'],
    ['vivo', 'Curandeira Nádia', 72, 'O cristal que cicatriza', 'Tenho um doente que segurou um Cristal Vivo com a mão nua. O cristal fechou a ferida e ficou lá. Dá para fazer luvas disso, se a gente souber quando parar. Eu sei. Traga os estilhaços.', [M('cristalVivo', 26), I('estilhaco_vivo', 10)], 'luvas_cidade', 'As luvas fecham sozinhas na sua mão e param no lugar certo. Nádia solta o ar. Desta vez ela acertou na primeira.'],
    ['fundo', 'Náufraga Ilene', 76, 'Ouvir debaixo da água', 'A cidade repete vozes, e quem escuta demais esquece a própria. O elmo daqui deixa passar só o som de quem está perto. Cale os Ecos e traga o que sobrar deles.', [M('ecoCidade', 26), I('eco_cidade', 10)], 'elmo_cidade', 'Você põe o elmo e a cidade inteira fica quieta. Pela primeira vez dá para ouvir a respiração de Ilene, bem ao lado.'],
    ['invisivel', 'Mascate Teodoro', 80, 'O caminho que não aparece', 'Perdi três carregamentos no mesmo lugar: a ponte que não se vê. Hoje só vendo para quem volta. Traga ovos do Abismo, que são o que as larvas guardam no caminho, e eu lhe dou as botas que sabem onde pisar.', [M('larvaAbismo', 26), I('ovo_abismo', 8)], 'botas_cidade', 'Teodoro joga uma moeda no vazio. Ela para no ar e brilha. As botas fazem o mesmo com você.'],
    // ---------------- Rio das Memórias
    ['margem', 'Curandeira Iara', 88, 'A água não pode subir', 'Quem molha os pés no Rio fica com uma lembrança que não é sua. Os mais velhos calçavam botas trançadas com raiz do próprio Rio. Traga raiz, que a trança eu faço.', [M('raizRio', 45), I('raiz_rio', 14)], 'botas_memorias', 'A trança fica pronta e a água recua um palmo quando você chega na margem. Iara sorri: o Rio reconheceu a raiz.'],
    ['lembrar', 'Guardiã Ondina', 92, 'O elmo das vozes certas', 'Cada lume que se perde é o dia de alguém. Eu guardo os que consigo num elmo antigo, para que não fiquem sós. Traga os que os Errantes carregam. Depois disso, quero que você o leve.', [M('lumeErrante', 45), I('lume_memoria', 14)], 'elmo_memorias', 'O elmo está cheio de luz, e nenhuma dela pesa. Ondina pede uma coisa só: que você não tire o elmo para dormir perto da água.'],
    ['tres', 'Mascate Tobias do Rio', 104, 'Mãos para abrir a porta', 'Os Guardas dos Três Espinhos nunca largam a lança, porque as manoplas não deixam. Quem usa uma sente a porta chamar. Consiga os espinhos que eu desmonto um par para você, sem a parte que prende.', [M('guardaEspinhos', 45), I('espinho_porta', 14)], 'luvas_memorias', 'Tobias corta a última fivela com cuidado. A manopla abre e fecha quando você quer. A porta, lá longe, continua chamando.'],
    // ---------------- Catacumbas e Fendas do Vazio
    ['coveiro', 'Mórbio, o Coveiro', 125, 'As medidas do Rei', 'Eu enterrei o Rei sem Nome. Tirei as medidas, fechei a tampa e joguei a terra. Ele levantou mesmo assim, e levou as minhas grevas. Desça, faça ele cair mais três vezes, e elas são suas.', [M('cataCavaleiro', 60), M('cataOssudo', 60), M('cataRei', 3)], 'grevas_sepulcrais', 'Mórbio olha as grevas de um lado e do outro. Ainda servem. Coveiro bom, diz ele, nunca erra a medida.'],
    ['sineira', 'Sineira Odália', 140, 'O sétimo não pode tocar', 'Toquei seis sinos na vida. O sétimo toca sozinho, e quem o guarda não dorme. Cale o Guardião quatro vezes. A sentinela que caiu ao lado dele não vai mais precisar das grevas.', [M('fd_guardiao_sino', 4)], 'grevas_sentinela_vazio', 'Odália encosta a mão no portal. Silêncio. Ela conta até sete e só então entrega as grevas.', { portal: 'fsinos' }],
    ['cinzeiro', 'Cinzeiro Brás', 200, 'Cinza que ainda pulsa', 'Varro esta porta todo dia e a cinza volta para dentro sozinha. Ela está viva, e obedece ao Gigante. Derrube o Gigante cinco vezes. A cinza que sobrar vai precisar de outras mãos.', [M('fd_gigante', 5)], 'manoplas_cinzas_vivas', 'A cinza sobe pelos seus braços, para nos cotovelos e endurece. Está morna. Brás encosta a vassoura: hoje não vai precisar dela.', { portal: 'fcinzas' }],
  ].map(([k, quem, lv, t, txt, steps, peca, lore, o]) => ({ id: 'eq_' + k, giver: quem, lv, title: t, txt, steps, peca, lore, ...(o || {}) }));
  // ---------------- os Capítulos do livro II: quem já ajudou uma vez ganha a confiança deles
  const CAP = [
    ['cprisao', ['elo', 'prisioneiro'], 'A chave que não abre', 'Aster carrega uma chave que nunca abriu nada. Ela não é de porta: é de corrente, e a corrente certa ainda está por aqui, solta, batendo nas outras. Quebre os elos e a sombra que puxa por eles.', 'chave_entre', 'A chave gira no ar, sem fechadura nenhuma, e uma corrente cai em algum lugar longe dali. Aster põe a chave na sua mão. Continua não abrindo nada. Mas agora prende menos.'],
    ['cespinhos', ['guardatemplo', 'estatua'], 'A cabeça de quem espera', 'A velha guardou uma coroa por mais tempo do que uma pessoa vive. Quem devia usá-la não voltou, e os guardas querem pôr uma estátua no lugar. Tire os guardas e as estátuas do caminho dela.', 'coroa_templo', 'Ela não coloca a coroa em você. Apenas a segura na altura da sua cabeça e espera. Você é que precisa se abaixar um pouco. Era só isso que ela queria ver.'],
    ['cbiblio', ['corredor', 'livro'], 'Onde você parou', 'O Bibliotecário marca todas as leituras do mundo com um anel, para que nenhuma se perca. Ele perdeu a sua. Ande pelos corredores, vença quem fecha as páginas e ache o ponto em que você parou.', 'anel_marcador', 'Ele abre um livro com o seu nome, põe o anel entre duas páginas e o tira de novo. Pronto, diz ele. Agora, onde quer que a história pare, você sabe voltar.'],
    ['cestrada', ['semrosto', 'vigia'], 'Um rosto emprestado', 'Na Cidade dos Nomes, quem não sabe quem é pode pedir um rosto emprestado. Alguns nunca devolveram e viraram vigias da estrada. A mulher sem rosto quer os elmos de volta, menos um.', 'elmo_semrosto', 'O elmo é liso, sem olhos e sem boca. Você o põe e enxerga melhor do que antes. A mulher sem rosto inclina a cabeça, como quem se vê num espelho.'],
    ['csemnome', ['porta', 'sombrasem'], 'A porta que Liora desenhou', 'Liora desenhou uma porta no caderno, e a porta foi embora andando. Ela não está brava. Só quer que alguém abra caminho até lá e veja para onde a porta queria ir.', 'pingente_porta', 'A porta era pequena, do tamanho de uma mão. Quando você a alcança, ela encolhe mais um pouco e vira um pingente. Liora ri: era para o seu pescoço que ela queria ir.'],
  ];
  if (typeof Vozes !== 'undefined' && Vozes && typeof Capitulos !== 'undefined') for (const [k, [a, b], t, txt, peca, lore] of CAP) { const V = Vozes.VOZ[k], C = Capitulos.CAP.find(c => c.k === k); if (V && C) L.push({ id: 'eq_' + k, giver: V.nome, cap: k, lv: C.lv, req: `cap_${k}_1`, title: t, txt, steps: [M(`cap_${k}_${a}`, 150), M(`cap_${k}_${b}`, 150), M(C.tipoChefe, 3)], peca, lore }); }

  /* coroas e XP: na mesma escada das secundárias que já existiam (o XP ainda tem o teto de 15% de um nível, no quests.js) */
  const CR = [[1, 90], [10, 350], [17, 900], [28, 2200], [43, 6000], [56, 13000], [72, 24000], [90, 44000], [104, 56000], [125, 80000], [140, 110000], [200, 240000], [280, 340000]];
  const cr = lv => { for (let i = 1; i < CR.length; i++) if (lv <= CR[i][0]) { const [a, x] = CR[i - 1], [b, y] = CR[i], v = x + (y - x) * (lv - a) / (b - a), p = v < 1000 ? 10 : v < 10000 ? 100 : 1000; return Math.round(v / p) * p; } return CR[CR.length - 1][1]; };
  for (const q of L) { q.type = 'secundaria'; q.rw = { xp: Math.round(xpNeed(Math.min(q.lv, 298)) * .13), zeny: cr(q.lv), items: { [q.peca]: 1 } }; }
  Quests.junta(L.filter(q => ITEMS[q.peca] && q.steps.every(s => s.kill ? MOBDEF[s.kill] || q.cap : ITEMS[s.item])));

  // ---------------- 🧭 onde fica e como chegar (a seta normal não alcança a Torre, as Catacumbas, as Fendas nem os Capítulos)
  const byId = Quests.byId, eq = id => ITEMS[id] && ITEMS[id].kind === 'equip', tenta = (f, d) => { try { const v = f(); return v == null ? d : v; } catch (e) { return d; } };
  const pecas = q => Object.keys((q.rw || {}).items || {}).filter(eq), dentro = () => inTower(P.z), limiar = () => tenta(() => Central.noLimiar(), false), portal = id => { if (typeof Central !== 'undefined' && Central && Central.porta) Central.porta(id); };
  /* o Diário e o quadro de missões chamam: devolve true quando já resolveu o caminho */
  function leva(q) {
    if (!q || !q.steps || q.cap) return false; const pronta = tenta(() => Quests.pronta(q.id), false); if (pronta && !q.portal) return false;
    const i = q.steps.findIndex((s, k) => Quests.prog(q.id, k) < (s.n || 1)), st = q.steps[i < 0 ? 0 : i];
    if (q.portal) { if (dentro() && !limiar()) return false; portal(q.portal); return true; }
    /* 31/12: bicho da Torre (ou item que só ele solta): entra no andar certo e começa a caçar. Antes parava a quatro passos da porta */
    if (!pronta && st.kill && IrAtras.TORRE.includes(st.kill)) { IrAtras.torre(st.kill); return true; }
    if (!pronta && st.item) { const a = IrAtras.item(st.item); if (a && IrAtras.TORRE.includes(a.t)) { a.ir(); return true; } }
    if (st.kill && /^cata/.test(st.kill) && (!dentro() || limiar())) { const l = Manual.lugar(st.kill); if (l.ir) { l.ir(); return true; } }
    return false;
  }

  // ---------------- 🎁 a entrega: a peça, o que ela fecha e o que falta do conjunto
  const G0 = () => window.GAME_BASE || '', num = n => Math.round(n).toLocaleString('pt-BR');
  function entregue(q) {
    const id = pecas(q)[0]; if (!id) return false; const It = ITEMS[id], st = It.set, S = st && Vida.SETS[st], R = Vida.RARITY[It.rar || 0], lv = Vida.nivelItem(id), T = S ? Object.keys(ITEMS).filter(k => eq(k) && ITEMS[k].set === st && (!ITEMS[k].cls || ITEMS[k].cls === P.cls)) : [];
    const tem = k => Manual.temPeca(k), falta = T.filter(k => !tem(k)), aberta = k => daPeca(k).find(m => !segredo(m) && !Quests.feita(m.id)), px = [];
    /* o que falta: primeiro a missão que já dá para fazer (ou quase), depois a peça que só cai de bicho */
    const mis = falta.map(aberta).filter(Boolean).sort((a, b) => nivel(a) - nivel(b))[0], caca = falta.filter(k => !aberta(k)).map(k => [k, Manual.fontes(k)[0]]).filter(x => x[1]).sort((a, b) => a[1].n - b[1].n)[0];
    if (mis) px.push({ txt: `<b>${ITEMS[pecas(mis)[0]].name}</b>: missão de <b>${mis.giver}</b>, nível ${nivel(mis)}.`, bt: `Missão de ${mis.giver.split(',')[0]}`, fn: () => Manual.abre({ missao: mis.id }) });
    if (caca) px.push({ txt: `<b>${ITEMS[caca[0]].name}</b>: cai de <b>${caca[1].D.name}</b>, ${Manual.lugar(caca[1].t).n}.`, bt: 'Marcar e ir caçar', fn: () => { if (Manual.marca(caca[0])) { const l = Manual.lugar(caca[1].t); if (l.ir) l.ir(); } } });
    const cj = !S ? '' : falta.length ? `<br><br>${uiB('ic_trofeu')} <b>${S.name}</b>: você tem ${T.length - falta.length} de ${T.length}.${px.map(x => '<br>' + x.txt).join('')}` : `<br><br>${uiB('ic_trofeu')} Você completou o <b>${S.name}</b>!`;
    if (typeof Audio8 !== 'undefined') Audio8.sfx('raro');
    dialog(`🎁 ${q.title}`, `<span class="enc-pc r${It.rar || 0}">${Icones.html(id)}<span><b style="color:${R.c}">${It.name}</b><small>${R.n} · nível ${lv}${P.lv < lv ? ', guarde até lá' : ''}</small><small>${Vida.modTxt(It.mods)}</small></span></span>${q.lore || ''}${cj}`,
      [...px.map(x => ({ label: x.bt, fn: () => { setTimeout(x.fn, 30); } })), ...(P.lv >= lv ? [{ label: 'Abrir a mochila', fn: () => { setTimeout(() => { const b = $('btn-bag'); if (b) b.click(); }, 30); } }] : []), { label: 'Fechar' }]);
    return true;
  }
  const uiB = n => `<img class="ico-in" src="${G0()}arte/ui/${n}.webp" alt="">`;

  // ---------------- 📖 a aba Missões do Manual
  /* o nível de uma missão antiga que não diz o dela: o do bicho mais forte que ela pede, ou o da peça */
  const nv = {}, doItem = i => Math.min(999, ...Object.keys(MOBDEF).filter(t => !MOBDEF[t].alfa && !MOBDEF[t].field && (MOBDEF[t].drops || []).some(d => d[0] === i)).map(t => MOBDEF[t].lv)) % 999;
  const nivel = q => nv[q.id] || (nv[q.id] = q.lv || Math.max(1, ...q.steps.map(s => s.kill ? (MOBDEF[s.kill] || {}).lv || 1 : s.item ? doItem(s.item) : 1), ...pecas(q).map(id => q.type === 'oculta' ? 1 : tenta(() => Vida.nivelItem(id), 1)), ...(q.steps.some(s => s.kill || s.item) ? [] : [].concat(q.req || []).map(r => byId[r] ? nivel(byId[r]) : 1))));
  const todas = () => Object.values(byId).filter(q => q.type === 'secundaria' || (q.type !== 'caca' && pecas(q).length)).sort((a, b) => nivel(a) - nivel(b));
  const daPeca = id => Object.values(byId).filter(q => q.type !== 'caca' && ((q.rw || {}).items || {})[id]);
  const reqs = q => [].concat(q.req || []).filter(r => !Quests.feita(r) && byId[r]), segredo = q => q.type === 'oculta' && !Quests.feita(q.id) && !Quests.ativa(q.id);
  /* feita, pronta, ativa, livre, nivel (falta nível) ou antes (falta outra missão) */
  const estado = q => Quests.feita(q.id) ? 'feita' : Quests.ativa(q.id) ? (Quests.pronta(q.id) ? 'pronta' : 'ativa') : q.lv && P.lv < q.lv ? 'nivel' : reqs(q).length ? 'antes' : 'livre';
  const lugar = q => { if (q.cap) { const C = typeof Capitulos !== 'undefined' && Capitulos.CAP.find(c => c.k === q.cap); return C ? `Capítulo ${C.rom} · ${C.nome}` : 'Capítulos do Livro'; } if (q.portal) return 'Central das Masmorras, no Limiar'; const n = NPCS.find(o => o.name === q.giver); if (/^Mórbio/.test(q.giver)) return `cada dia numa cidade${n ? ', hoje ' + tenta(() => ZONES[zoneOf(n.x, n.z)].name, '') : ''}`; return n ? tenta(() => ZONES[zoneOf(n.x, n.z)].name, '') : ''; };
  /* vai até quem pede, ou segue a missão que já está em andamento */
  function ir(id) { const q = byId[id]; if (!q) return; const s = estado(q); if (s === 'ativa' || s === 'pronta') return Quests.segue(id); if (q.portal) return portal(q.portal); Quests.busca(id); }

  const css = document.createElement('style'); css.textContent = `.enc-pc { display: flex; align-items: center; gap: 11px; margin: 0 0 9px; padding: 7px 11px; border-radius: 12px; border: 1.5px solid rgba(255,214,140,.45); background: rgba(0,0,0,.28); } .enc-pc > img, .enc-pc > canvas { width: 54px !important; height: 54px !important; object-fit: contain; flex: none; } .enc-pc > span { min-width: 0; } .enc-pc b { font-size: 1.08em; } .enc-pc small { display: block; opacity: .9; } .enc-pc.r3 { border-color: #e8921c; } .enc-pc.r4 { border-color: #e04242; } .enc-pc.r5 { border-color: #1fc8a0; } .enc-pc.r6 { border-color: #d8b850; }`;
  document.head.appendChild(css);
  return { L, leva, entregue, todas, daPeca, pecas, nivel, estado, reqs, segredo, lugar, ir, num };
})();
