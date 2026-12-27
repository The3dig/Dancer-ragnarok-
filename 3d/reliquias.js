// =====================================================================
//  🏺 RELÍQUIAS (25/12, o Rone: "acho que cada catacumba, evento, Boss tem que ter coisas melhores
//  ou pelo menos distintas"). Cada chefe do Reino guarda UMA coisa que só ele tem, com um poder próprio.
//
//   · A primeira vitória sobre cada chefe dá a relíquia dele com certeza; depois ela cai às vezes.
//   · Repetida acende estrela (★1 a ★5) e o poder cresce.
//   · Você usa até 4 ao mesmo tempo (1 desde o começo, a 2ª no nível 60, a 3ª no 150, a 4ª no 250).
//   · Cada relíquia diferente na coleção soma um pouco de dano e de vida para sempre.
//   · Não ocupa a mochila, não quebra, não se perde na morte e não tira nada do que o jogador já tem.
//
//  P.rel = { id: quantas achou }, P.relEq = [em uso], P.relNova = [ainda não vistas].
//  O que o poder faz está em poderes.js. Os ícones ficam em 3d/arte/reliquias/ (scripts/icones/).
//  Criado para o jogo, não está no livro.
// =====================================================================
'use strict';
const Reliquias = (() => {
  const VEZES = [1, 3, 7, 14, 25], FORCA = [1, 1.35, 1.7, 2.1, 2.6], NV_VAGA = [1, 60, 150, 250], COL = .004;
  /* grupo: [nome, ícone, chance depois da primeira, quantas por vez] */
  const GRUPO = {
    campo: ['Chefes de campo', 'ic_coroa', .35, 1], mundo: ['Mini-chefes do Reino', 'ic_lobo', .2, 1], torre: ['Torre do Cisma', 'ic_mapa', .25, 1], abismo: ['Abismo do Cisma', 'ic_lanterna', .3, 1],
    cata: ['Catacumbas do Ossário', 'ic_lanterna', .35, 1], cap: ['Capítulos do Livro', 'ic_livro', .35, 1], fenda: ['Fendas do Vazio', 'ic_olho_eco', .5, 1], grande: ['Os grandes encontros', 'ic_coroa', 1, 2], masm: ['Masmorras da semana', 'ic_selo', .5, 1], ceu: ['Eventos do Reino', 'ic_presente', .4, 1],
  };
  /* id: [nome, grupo, de quem, poderes no ★1, a lenda] */
  const R = {
    casulo_larvamae: ['Casulo da Larva-Mãe', 'campo', 'Larva-Mãe', { pocao: .15 }, 'Ainda está morno. O que dorme lá dentro sonha com a mãe.'],
    no_petrificado: ['Nó de Raiz Petrificada', 'campo', 'Raiz Petrificada', { reduz: .03 }, 'A raiz apertou tanto que virou pedra, e nem assim soltou.'],
    coracao_cristalizado: ['Coração Cristalizado', 'campo', 'Guerreiro Cristalizado', { critDano: .1 }, 'O guerreiro parou no meio do golpe. O coração, não.'],
    glandula_brasa: ['Glândula Incendiária', 'campo', 'Larva Incendiária', { fogo: .18 }, 'Guarde longe de papel, de palha e de gente distraída.'],

    mascara_sentinela: ['Máscara da Sentinela', 'mundo', 'Sentinela sem Rosto', { cheio: .1 }, 'Por dentro não há marca de rosto nenhum.'],
    pinca_rei: ['Pinça do Rei Caranguejo', 'mundo', 'Rei Caranguejo', { escudo: .07 }, 'Mesmo arrancada, ela ainda fecha quando sente perigo.'],
    fio_carrasco: ['Fio do Carrasco', 'mundo', 'Carrasco de Valdora', { execucao: .1 }, 'O que sobrou da lâmina que Valdora aprendeu a não olhar.'],
    selo_branco: ['Selo do Templo Branco', 'mundo', 'Guardião Branco', { reduzChefe: .05 }, 'Quem o carrega lembra aos grandes que eles também caem.'],
    lanterna_guardiao: ['Lanterna do Primeiro Guardião', 'mundo', 'O Primeiro Guardião', { spregen: .006 }, 'A chama não esquenta. Ela só se recusa a apagar.'],
    gota_fonte: ['Gota da Fonte', 'mundo', 'A Sombra da Fonte', { roubo: .006 }, 'Uma gota que nunca seca e nunca cai.'],
    espelho_rio: ['Espelho do Rio', 'mundo', 'O Guardião Branco do Rio', { reflexo: .5 }, 'Mostra a água, não quem olha.'],
    presa_alfa: ['Presa do Alfa', 'mundo', 'Qualquer monstro Alfa', { furia: .06 }, 'O bando reconhece quem anda com ela.'],

    chave_portao: ['Chave do Portão', 'torre', 'Guardião do Portão, andar 5', { vel: .025 }, 'Não abre mais nada. Mas o caminho parece mais curto com ela.'],
    cadeado_carcereiro: ['Cadeado do Carcereiro', 'torre', 'Carcereiro do Cisma, andar 10', { prende: .03 }, 'Fechado por dentro.'],
    brasa_guardada: ['Brasa Guardada', 'torre', 'Guardião das Brasas, andar 15', { fogo: .26 }, 'Alguém a soprou durante anos para que não morresse sozinha.'],
    trombeta_arauto: ['Trombeta do Arauto', 'torre', 'Arauto do Soberano, andar 20', { furia: .09 }, 'O último som que ela fez foi uma despedida.'],
    lasca_gelo_vazio: ['Lasca do Gelo Vazio', 'torre', 'Guardião do Gelo Vazio, andar 25', { gelo: .05 }, 'Fria do jeito que só o nada consegue ser.'],
    capuz_carrasco: ['Capuz do Carrasco do Cisma', 'torre', 'Carrasco do Cisma, andar 30', { execucao: .14 }, 'Os furos dos olhos foram costurados. Ele preferia assim.'],
    garganta_vigia: ['Garganta do Vigia', 'torre', 'Vigia Sem Voz, andar 35', { recarga: .03 }, 'Tudo o que ele nunca disse ainda cabe aqui.'],
    eco_partido: ['Eco Partido', 'torre', 'Senhor dos Ecos Partidos, andar 40', { eco: .04 }, 'Repete o que ouve, sempre um pouco mais baixo.'],
    urna_cinza_fria: ['Urna da Cinza Fria', 'torre', 'Guardião da Cinza Fria, andar 45', { segura: .1 }, 'Quem já virou cinza uma vez não tem pressa de virar de novo.'],
    coracao_sentinela: ['Coração de Sentinela', 'torre', 'Coração de Sentinela, andar 50', { hp: .04 }, 'Engrenagens que bateram só para saber como era.'],
    fuso_tecela: ['Fuso da Tecelã', 'torre', 'Tecelã de Sombras, andar 55', { fase: .025 }, 'O fio é feito da sombra de quem passou por ela.'],
    coroa_ossos_calados: ['Coroa dos Ossos Calados', 'torre', 'Rei dos Ossos Calados, andar 60', { sede: .015 }, 'Reinou sobre quem não podia discordar.'],
    olho_nao_pisca: ['Olho que Não Pisca', 'torre', 'Olho que Não Pisca, andar 65', { critDano: .16 }, 'Ele viu tudo e não contou para ninguém.'],
    sino_silencio: ['Sino do Arauto do Silêncio', 'torre', 'Arauto do Silêncio, andar 70', { recarga: .045 }, 'Quando toca, todo o resto para.'],
    diapasao_som: ['Diapasão do Último Som', 'torre', 'Guardião do Último Som, andar 75', { explode: .5 }, 'A nota que ele guarda quebra vidro, osso e promessa.'],
    linha_boca: ['Linha da Boca Costurada', 'torre', 'Boca Costurada, andar 80', { chefe: .06 }, 'Três pontos. O quarto ela arrancou para gritar.'],
    vela_sombra: ['Vela da Sombra Antes da Luz', 'torre', 'Sombra Antes da Luz, andar 85', { multidao: .012 }, 'Acesa, ela escurece o quarto.'],
    dedo_silencio: ['Dedo do Primeiro Silêncio', 'torre', 'Mão do Primeiro Silêncio, andar 90', { dano: .04 }, 'Sempre apontado para cima, pedindo que ninguém fale.'],

    broca_escavador: ['Broca do Escavador', 'abismo', 'Escavador de Pedra, 5º andar', { perfura: .06 }, 'Gasta de tanto procurar a saída para baixo.'],
    ovo_rubro: ['Ovo Rubro', 'abismo', 'Mãe das Larvas Rubras, 10º andar', { xp: .03 }, 'Alguma coisa aprende lá dentro.'],
    bolsa_acido: ['Bolsa de Ácido', 'abismo', 'Devorador Ácido, 15º andar', { fogo: .38 }, 'Já comeu três frascos. Este aqui também não vai durar.'],
    presa_serpente: ['Presa da Serpente Funda', 'abismo', 'Serpente das Profundezas, 20º andar', { roubo: .01 }, 'Oca por dentro. O veneno acabou, a fome não.'],
    dente_boca_vazio: ['Dente da Boca do Vazio', 'abismo', 'Boca do Vazio, 25º andar', { drop: .05 }, 'Tudo o que ela engoliu ainda está em algum lugar.'],
    sonho_coisa: ['Sonho da Coisa que Dormia', 'abismo', 'A Coisa que Dormia, 30º andar', { segura: .16, hp: .03 }, 'Encoste no ouvido. Dá para ouvir alguém respirando.'],

    osso_esquecido: ['Osso do Esquecido', 'cata', 'Guardião do Ossuário, 1º andar', { reduz: .04 }, 'Ninguém lembrou de enterrar. Alguém lembrou de guardar.'],
    lagrima_lamento: ['Lágrima da Lamentação', 'cata', 'Guardião do Ossuário, 2º andar', { spregen: .009 }, 'As paredes choram baixinho. Esta caiu na sua mão.'],
    selo_sarcofago: ['Selo de Sarcófago', 'cata', 'Guardião do Ossuário, 3º andar', { escudo: .1 }, 'O rei lá dentro mandou dizer que não quer visita.'],
    machado_cepo: ['Machado do Cepo', 'cata', 'Guardião do Ossuário, 4º andar', { execucao: .17 }, 'O cabo guarda a marca de uma mão só.'],
    frasco_alagado: ['Frasco do Ossário Alagado', 'cata', 'Guardião do Ossuário, 5º andar', { pocao: .28 }, 'Água de baixo da terra. Os mortos não se afogam nela.'],
    rosa_cristal: ['Rosa de Cristal', 'cata', 'Guardião do Ossuário, 6º andar', { critDano: .19 }, 'Cresceu entre duas costelas, procurando luz.'],
    raiz_esquecimento: ['Raiz do Esquecimento', 'cata', 'Guardião do Ossuário, 7º andar', { prende: .045 }, 'Amarre no pulso e tente lembrar por quê.'],
    flor_gelo: ['Flor de Gelo', 'cata', 'Guardião do Ossuário, 8º andar', { gelo: .08 }, 'Desabrochou uma vez, em cima de um túmulo, e nunca mais murchou.'],
    elo_condenado: ['Elo dos Condenados', 'cata', 'Guardião do Ossuário, 9º andar', { fogo: .5 }, 'Da corrente que prende o Reino. Ainda está em brasa.'],
    coroa_sem_nome: ['Coroa do Rei sem Nome', 'cata', 'Rei das Catacumbas, 10º andar', { chefe: .06, sede: .02 }, 'O nome estava gravado por dentro. Ele mesmo raspou.'],

    pena_sexta_asa: ['Pena da Sexta Asa', 'cap', 'Sombra de Seis Asas, Capítulo I', { fase: .045, vel: .02 }, 'As outras cinco voltaram para a escuridão.'],
    pagina_em_branco: ['Página em Branco', 'cap', 'Guardião do Livro Vazio, Capítulo II', { carta: .25 }, 'Espera uma história boa o bastante.'],
    tinteiro_escriba: ['Tinteiro do Escriba', 'cap', 'O Escriba de Tinta, Capítulo III', { recarga: .06 }, 'A tinta sobe sozinha pela pena quando ninguém olha.'],
    lasca_ultimo_mundo: ['Lasca do Último Mundo', 'cap', 'Estátua do Rei do Último Mundo, Capítulo IV', { chefe: .09 }, 'Um pedaço do ombro de quem carregou um mundo inteiro.'],
    ultima_linha: ['A Última Linha', 'cap', 'O Que Não Foi Escrito, Capítulo V', { dano: .07 }, 'Dá para ler, mas cada um lê uma coisa.'],
    dado_caos: ['Dado de Caos', 'cap', 'Caos, em qualquer Capítulo', { caos: .3 }, 'Tem seis lados, e nenhum deles é o que caiu.'],

    badalo_rachado: ['Badalo Rachado', 'fenda', 'O Sétimo Sino, Fenda I', { eco: .07 }, 'O sétimo toque ninguém ouve: sente.'],
    cinza_gigante: ['Cinza do Gigante', 'fenda', 'Gigante das Cinzas, Fenda II', { explode: .9 }, 'Um punhado basta para lembrar do incêndio inteiro.'],
    semente_trono: ['Semente do Trono Vazio', 'fenda', 'Rei do Vazio, Fenda III', { perfura: .16 }, 'Plante no escuro. Não regue. Não sente.'],

    fragmento_silencio: ['Fragmento do Primeiro Silêncio', 'grande', 'O Primeiro Silêncio, todo sábado', { cala: 1 }, 'Antes da primeira palavra já existia isto.'],
    fossil_verme: ['Coração Fóssil do Verme', 'grande', 'Verme Colossal, de 15 em 15 dias', { hp: .08, escudo: .08 }, 'Pesa como uma montanha pequena e bate uma vez por dia.'],
    olho_noite: ['Olho da Noite Vermelha', 'grande', 'O Primeiro Devorador', { noite: .12 }, '"Eu não sou o Primeiro. Sou apenas o primeiro a chegar."'],
    estandarte_campeao: ['Estandarte do Campeão', 'grande', 'Campeão Sombrio, no castelo da guilda', { grupo: .025, reduz: .03 }, 'Só pesa para quem o carrega sozinho.'],
    medalhao_meiodia: ['Medalhão do Meio-Dia', 'grande', 'Thornox, na Arena das Facções', { regen: .003, hp: .04 }, 'O sol dele não desce.'],
    medalhao_meianoite: ['Medalhão da Meia-Noite', 'grande', 'Kravenox, na Arena das Facções', { baixa: .16 }, 'Quanto mais escuro, melhor ele enxerga.'],
    estilhaco_fortaleza: ['Estilhaço da Fortaleza', 'grande', 'Coração da Fortaleza, na Guerra de Guildas', { reduz: .05 }, 'A muralha caiu. Este pedaço não ficou sabendo.'],

    prisma_eco: ['Prisma do Eco', 'masm', 'Guardião do Eco, Templo do Eco Selado', { eco: .055 }, 'Uma luz entra, quatro saem, e todas dizem a mesma coisa.'],
    vela_cripta: ['Vela da Cripta', 'masm', 'Guardião das Cartas, Cripta das Cartas', { carta: .16 }, 'As cartas viradas para baixo se viram para olhar.'],
    picareta_capataz: ['Picareta do Capataz', 'masm', 'Capataz da Mina, Mina da Forja', { cr: .1 }, 'Ele batia o ponto com ela. Na parede e nos outros.'],

    estrela_cadente: ['Estrela Cadente', 'ceu', 'Estrela rara da Chuva de Estrelas', { drop: .04, noite: .04 }, 'Ainda está decidindo se caiu ou se desceu.'],
    bandeira_invasor: ['Bandeira do Invasor', 'ceu', 'Quem defende uma cidade na Invasão', { multidao: .009 }, 'Rasgada no portão. Eles entraram; ela, não.'],
    bussola_orlo: ['Bússola do Orlo', 'ceu', 'Mercador Orlo, no Mercador Raro', { vel: .03, cr: .04 }, 'Aponta sempre para o próximo negócio.'],
  };
  const TOTAL = Object.keys(R).length;

  // ---------------- contas
  const tem = id => (P.rel && P.rel[id]) || 0, estrelas = id => { const n = tem(id); let s = 0; while (s < 5 && n >= VEZES[s]) s++; return s; };
  const falta = id => { const s = estrelas(id); return s >= 5 ? 0 : VEZES[s] - tem(id); };
  const vagas = () => NV_VAGA.filter(n => P.lv >= n).length, emUso = () => (P.relEq || []).filter(id => R[id] && tem(id)).slice(0, vagas()), quantas = () => Object.keys(P.rel || {}).filter(id => R[id] && P.rel[id] > 0).length;
  const redondo = v => Math.round(v * 10000) / 10000, poder = (id, s) => { const o = {}, k = FORCA[Math.max(1, s || estrelas(id) || 1) - 1]; for (const [p, v] of Object.entries(R[id][3])) o[p] = redondo(v * k); return o; };
  const nome = id => R[id] ? R[id][0] : id, url = id => `${window.GAME_BASE || ''}arte/reliquias/${id}.webp`;
  function fonte() { const o = {}; for (const id of emUso()) { const p = poder(id); for (const k in p) o[k] = (o[k] || 0) + p[k]; } const n = quantas(); if (n) { o.dano = (o.dano || 0) + n * COL; o.hp = (o.hp || 0) + n * COL; } return o; }
  if (typeof Poderes !== 'undefined') Poderes.FONTES.push(fonte);

  // ---------------- achar
  function ganha(id, n = 1) {
    if (!R[id] || !running) return; P.rel = P.rel || {}; const antes = tem(id), s0 = estrelas(id); P.rel[id] = antes + n; const s1 = estrelas(id); if (typeof Poderes !== 'undefined') Poderes.muda();
    if (!antes) {
      P.relNova = [...new Set([...(P.relNova || []), id])]; P.relEq = (P.relEq || []).filter(q => R[q] && tem(q)); const livre = P.relEq.length < vagas(); if (livre) P.relEq.push(id);
      const t = typeof Poderes !== 'undefined' ? Poderes.txt(poder(id)) : '';
      log(`🏺 <b>RELÍQUIA!</b> Você achou <b>${nome(id)}</b>: ${t} <small>${livre ? 'Já está em uso.' : 'Escolha quais usar no <b>Relicário</b>, dentro da mochila.'} Coleção: ${quantas()} de ${TOTAL}.</small>`, 'gold');
      if (typeof Anuncio !== 'undefined') Anuncio.mostrar({ img: url(id), cor: 'ouro', tag: `RELÍQUIA · ${quantas()} DE ${TOTAL}`, titulo: nome(id), sub: t, som: 'raro', seg: 9, botao: 'Ver', acao: () => abrir(id) });
    } else if (s1 > s0) { banner(`★${s1} ${nome(id)}`); log(`🏺 <b>${nome(id)}</b> acendeu a <b>★${s1}</b>! ${typeof Poderes !== 'undefined' ? Poderes.txt(poder(id)) : ''}`, 'gold'); Audio8.sfx('level'); }
    else log(`🏺 Mais uma <b>${nome(id)}</b>${s1 < 5 ? ` <small>(faltam ${falta(id)} para a ★${s1 + 1})</small>` : ' <small>(já está na ★5)</small>'}.`, 'item');
    bolinha(); try { save(); } catch (e) { }
  }
  /* sorteio: a primeira é certa */
  function tenta(id, mult = 1) { if (!R[id]) return; const G = GRUPO[R[id][1]]; if (!tem(id) || Math.random() < G[2] * mult) ganha(id, G[3]); }

  // ---------------- de qual chefe é este corpo
  const MUNDO = { guardiao: 'mascara_sentinela', reiCaranguejo: 'pinca_rei', carrasco: 'fio_carrasco', guardiaoBranco: 'selo_branco', primeiroGuardiao: 'lanterna_guardiao', sombraFonte: 'gota_fonte', guardiaoBrancoRio: 'espelho_rio' };
  const CAMPO = { larvaMae: 'casulo_larvamae', raizPetra: 'no_petrificado', cristalizado: 'coracao_cristalizado', larvaFogo: 'glandula_brasa' };
  const ordem = g => Object.keys(R).filter(id => R[id][1] === g), TORRE = ordem('torre'), ABISMO = ordem('abismo'), CATA = ordem('cata');
  const CAP = { cap_cprisao_chefe: 'pena_sexta_asa', cap_cespinhos_chefe: 'pagina_em_branco', cap_cbiblio_chefe: 'tinteiro_escriba', cap_cestrada_chefe: 'lasca_ultimo_mundo', cap_csemnome_chefe: 'ultima_linha', cap_caos: 'dado_caos' };
  const MASM = { cripta: 'vela_cripta', minas: 'picareta_capataz' };
  function de(m) {
    if (m.towerGuard) { const i = m.towerFloor; return i >= 100 ? ABISMO[Math.floor((i - 100) / 5)] : TORRE[Math.floor(i / 5)]; }
    if (m.type === 'cataGuardiao') return CATA[Math.max(0, Math.min(8, (m.cata || 1) - 1))]; if (m.type === 'cataRei') return CATA[9];
    if (m.masm) return m.d.mini ? MASM[m.masm] : null; if (m.type === 'kravenox') return 'fragmento_silencio'; if (m.type === 'vermeColosso') return 'fossil_verme'; if (m.devora) return 'olho_noite';
    if (m.d.facLado) return m.d.facLado === 'luz' ? 'medalhao_meiodia' : 'medalhao_meianoite'; if (m.coracao) return 'estilhaco_fortaleza';
    if (CAP[m.type]) return CAP[m.type]; if (CAMPO[m.type]) return CAMPO[m.type]; if (m.towerFloor !== undefined || m.guardiaoEco || m.servoKvx || m.servoVerme || m.invasor) return null;
    if (m.d.alfa) return 'presa_alfa'; return MUNDO[m.type] || null;
  }
  function caiu(m, o = {}) {
    const id = de(m); if (!id) return; if (o.ajuda !== undefined && o.ajuda < .1 && !o.grupo) return;
    if (m.type === 'kravenox' || m.type === 'vermeColosso' || m.d.facLado) return;   /* estes três pagam no prêmio deles, só para quem lutou de verdade */
    setTimeout(() => tenta(id, id === 'presa_alfa' ? .5 : id === 'olho_noite' ? .5 : 1), 900);
  }

  // ---------------- o Relicário
  let el = null, sel = null; const novas = () => (P.relNova || []).length;
  function bolinha() { const b = document.querySelector('#invwin [data-a="relicario"]'); if (b) b.classList.toggle('badge', novas() > 0); const m = $('btn-bag'); if (m) m.classList.toggle('temrel', novas() > 0); }
  const estr = s => `<i class="rl-es">${[1, 2, 3, 4, 5].map(k => `<u class="${k <= s ? 'on' : ''}">★</u>`).join('')}</i>`;
  const imgR = (id, c = '') => `<img class="${c}" src="${url(id)}" alt="" loading="lazy" draggable="false">`;
  function usa(id) { P.relEq = emUso(); const i = P.relEq.indexOf(id); if (i >= 0) P.relEq.splice(i, 1); else { if (P.relEq.length >= vagas()) { Audio8.sfx('miss'); log(`🏺 Você já usa ${vagas()} relíquia${vagas() > 1 ? 's' : ''}. Tire uma para pôr outra${vagas() < 4 ? ` (a próxima vaga abre no nível ${NV_VAGA[vagas()]})` : ''}.`, 'bad'); return; } P.relEq.push(id); } Audio8.sfx('equipa'); if (typeof Poderes !== 'undefined') Poderes.muda(); P.hp = Math.min(P.hp, stats.maxHp()); try { save(); } catch (e) { } desenha(); }
  function abrir(id) {
    if (typeof fecharJanelas === 'function') fecharJanelas('relwin'); if (dialogOpen) closeDialog(); const iw = $('invwin'); if (iw) iw.classList.add('hidden');
    if (!el) { el = document.createElement('div'); el.id = 'relwin'; document.body.appendChild(el); el.addEventListener('click', e => { if (e.target === el || e.target.closest('.rl-x')) return fechar(); const u = e.target.closest('[data-usa]'); if (u) return usa(u.dataset.usa); const c = e.target.closest('[data-r]'); if (c) { Audio8.sfx('click'); sel = c.dataset.r; P.relNova = (P.relNova || []).filter(q => q !== sel); desenha(); bolinha(); } }); el.addEventListener('pointerdown', e => e.stopPropagation()); }
    sel = id && R[id] ? id : emUso()[0] || Object.keys(R).find(q => tem(q)) || 'casulo_larvamae'; P.relNova = (P.relNova || []).filter(q => q !== sel); el.classList.add('on'); desenha(true); bolinha();
  }
  function fechar() { if (el) el.classList.remove('on'); Audio8.sfx('click'); try { save(); } catch (e) { } }
  const aberto = () => !!el && el.classList.contains('on');
  function desenha(rola) {
    const n = quantas(), us = emUso(), v = vagas(), s = estrelas(sel), D = R[sel], tenho = tem(sel) > 0, lista = el.querySelector('.rl-g'), y = lista ? lista.scrollTop : 0;
    const vaga = i => { const id = us[i], ok = i < v; return ok && id ? `<button class="rl-v on" data-r="${id}">${imgR(id)}<b>★${estrelas(id)}</b></button>` : `<span class="rl-v${ok ? '' : ' fechada'}">${ok ? '<em>livre</em>' : `<em>Nv ${NV_VAGA[i]}</em>`}</span>`; };
    const grupos = Object.entries(GRUPO).map(([g, [nm]]) => { const L = ordem(g), t = L.filter(id => tem(id)).length; return `<section><h4>${nm}<small>${t} de ${L.length}</small></h4><div class="rl-gr">${L.map(id => `<button class="rl-c${tem(id) ? ' on' : ''}${us.includes(id) ? ' uso' : ''}${id === sel ? ' sel' : ''}${(P.relNova || []).includes(id) ? ' nova' : ''}" data-r="${id}">${imgR(id)}${tem(id) ? `<b>★${estrelas(id)}</b>` : ''}</button>`).join('')}</div></section>`; }).join('');
    const uso = us.includes(sel), px = s < 5 && tenho ? `<p class="rl-px">Na ★${s + 1}: ${Poderes.txt(poder(sel, s + 1))}<br><small>${falta(sel) === 1 ? 'Falta <b>1</b> igual' : `Faltam <b>${falta(sel)}</b> iguais`}.</small></p>` : tenho ? '<p class="rl-px"><small>Todas as estrelas acesas.</small></p>' : '';
    el.innerHTML = `<div class="rl-b"><header><h2>Relicário</h2><span class="rl-n"><b>${n}</b> de ${TOTAL}</span><span class="rl-k">Coleção: <b>+${(n * COL * 100).toFixed(1).replace('.', ',')}%</b> de dano e de vida</span><button class="rl-x" aria-label="Fechar">✕</button></header>
      <div class="rl-m"><div class="rl-g">${grupos}</div><aside><div class="rl-us"><small>Em uso</small>${[0, 1, 2, 3].map(vaga).join('')}</div>
        <div class="rl-d${tenho ? '' : ' off'}"><div class="rl-f">${imgR(sel)}</div><h3>${tenho ? D[0] : 'Ainda não achada'}</h3>${tenho ? estr(s) : ''}<p class="rl-po">${tenho ? Poderes.txt(poder(sel)) : 'Poder: ' + Poderes.txt(poder(sel, 1))}</p>${tenho ? `<p class="rl-le">“${D[4].replace(/^"|"$/g, '')}”</p>` : ''}<p class="rl-on"><small>Quem guarda:</small> <b>${D[2]}</b></p>${px}</div>
        ${tenho ? `<button class="rl-bt${uso ? ' tira' : ''}" data-usa="${sel}">${uso ? 'Tirar' : 'Usar esta relíquia'}</button>` : '<p class="rl-dica">A primeira vitória sobre ele dá a relíquia com certeza.</p>'}</aside></div></div>`;
    const g = el.querySelector('.rl-g'); g.scrollTop = y; if (rola) { const c = g.querySelector('.sel'); if (c) c.scrollIntoView({ block: 'center' }); }
  }
  addEventListener('keydown', e => { if (e.key === 'Escape' && aberto()) fechar(); });
  /* faixa que aparece dentro da mochila (vida.js) */
  function faixa() { const us = emUso(), v = vagas(); return `<div class="rl-fx${novas() ? ' badge' : ''}" data-a="relicario"><small>Relíquias <b>${quantas()}/${TOTAL}</b></small><span>${[0, 1, 2, 3].map(i => us[i] ? `<i class="on">${imgR(us[i])}<b>★${estrelas(us[i])}</b></i>` : `<i class="${i < v ? '' : 'fechada'}">${i < v ? '+' : NV_VAGA[i]}</i>`).join('')}</span></div>`; }

  const css = document.createElement('style'); css.textContent = `
    #relwin { position: fixed; inset: 0; z-index: 95; display: none; align-items: center; justify-content: center; background: rgba(6,3,12,.66); padding: max(8px, env(safe-area-inset-top)) max(10px, env(safe-area-inset-right)) max(8px, env(safe-area-inset-bottom)) max(10px, env(safe-area-inset-left)); font-family: 'Nunito', sans-serif; color: #f4ead2; } #relwin.on { display: flex; }
    #relwin * { box-sizing: border-box; } #relwin button { font-family: inherit; color: inherit; cursor: pointer; } #relwin .rl-b { width: min(1060px, 100%); height: min(660px, 100%); display: flex; flex-direction: column; border: 2px solid #b98a3a; border-radius: 16px; overflow: hidden; background: radial-gradient(120% 90% at 20% 0%, #2c2036, #130d1a 70%); box-shadow: 0 24px 70px rgba(0,0,0,.7), inset 0 0 0 1px rgba(255,220,140,.12); }
    #relwin header { flex: none; display: flex; align-items: center; gap: 14px; padding: 9px 12px 9px 18px; background: linear-gradient(180deg, #41264e, #251631); border-bottom: 1.5px solid #b98a3a; } #relwin h2 { margin: 0; font: 800 21px Cinzel, Georgia, serif; color: #ffe0a0; text-shadow: 0 2px 6px #000; } #relwin .rl-n { padding: 3px 12px; border-radius: 12px; background: rgba(0,0,0,.35); font-size: 13.5px; font-weight: 700; } #relwin .rl-n b { color: #ffd35a; font-size: 16px; } #relwin .rl-k { flex: 1; font-size: 13px; color: #d8c8e8; } #relwin .rl-k b { color: #9af0b0; }
    #relwin .rl-x { width: 34px; height: 34px; border-radius: 50%; border: 1px solid #b98a3a; background: rgba(0,0,0,.35); color: #ffd77a; font-size: 15px; font-weight: 800; padding: 0; }
    #relwin .rl-m { flex: 1; min-height: 0; display: flex; } #relwin .rl-g { flex: 1; min-width: 0; overflow-y: auto; -webkit-overflow-scrolling: touch; padding: 6px 14px 14px; } #relwin h4 { display: flex; align-items: baseline; gap: 10px; margin: 12px 2px 7px; font: 700 14.5px Cinzel, Georgia, serif; color: #ffd98a; } #relwin h4 small { font: 700 11.5px 'Nunito', sans-serif; color: #b8a8c8; }
    #relwin .rl-gr { display: grid; grid-template-columns: repeat(auto-fill, minmax(66px, 1fr)); gap: 8px; } #relwin .rl-c { position: relative; aspect-ratio: 1; padding: 3px; border-radius: 13px; border: 1.5px solid rgba(255,255,255,.1); background: radial-gradient(circle at 50% 40%, rgba(255,255,255,.05), rgba(0,0,0,.35)); } #relwin .rl-c img { width: 100%; height: 100%; object-fit: contain; filter: brightness(0) invert(.42) sepia(.25) opacity(.55); }
    #relwin .rl-c.on { border-color: rgba(226,178,92,.65); background: radial-gradient(circle at 50% 40%, rgba(255,214,130,.2), rgba(40,24,54,.75)); } #relwin .rl-c.on img { filter: drop-shadow(0 3px 5px rgba(0,0,0,.6)); } #relwin .rl-c.uso { border-color: #7dffb0; box-shadow: 0 0 12px rgba(110,255,170,.35); } #relwin .rl-c.sel { outline: 2.5px solid #ffe08a; outline-offset: 1px; } #relwin .rl-c b, #relwin .rl-v b { position: absolute; right: 3px; bottom: 2px; padding: 0 5px; border-radius: 8px; background: rgba(10,6,16,.82); color: #ffd35a; font-size: 11px; line-height: 16px; }
    #relwin .rl-c.nova::after { content: 'nova'; position: absolute; left: -4px; top: -6px; padding: 0 7px; border-radius: 9px; background: #e0483a; color: #fff; font-size: 10px; font-weight: 800; line-height: 16px; }
    #relwin aside { flex: none; width: 340px; display: flex; flex-direction: column; gap: 9px; padding: 11px 14px 13px; background: rgba(0,0,0,.3); border-left: 1px solid rgba(217,170,72,.35); overflow-y: auto; } #relwin .rl-us { display: flex; align-items: center; gap: 8px; } #relwin .rl-us small { font-size: 12px; font-weight: 800; color: #cdbfe0; width: 40px; line-height: 1.1; }
    #relwin .rl-v { position: relative; flex: 1; aspect-ratio: 1; max-width: 62px; display: flex; align-items: center; justify-content: center; border-radius: 50%; border: 1.5px dashed rgba(226,178,92,.5); background: rgba(0,0,0,.3); padding: 5px; } #relwin .rl-v img { width: 100%; height: 100%; object-fit: contain; } #relwin .rl-v.on { border: 2px solid #7dffb0; background: radial-gradient(circle, rgba(125,255,176,.2), rgba(0,0,0,.4)); } #relwin .rl-v em { font-style: normal; font-size: 11px; font-weight: 800; color: #bfae8a; } #relwin .rl-v.fechada { opacity: .55; border-style: solid; border-color: rgba(255,255,255,.18); } #relwin .rl-v b { right: -4px; bottom: -3px; }
    #relwin .rl-d { flex: 1; text-align: center; } #relwin .rl-f { height: 128px; display: flex; align-items: center; justify-content: center; background: radial-gradient(circle at 50% 50%, rgba(255,214,130,.28), transparent 66%); } #relwin .rl-f img { height: 128px; width: 128px; object-fit: contain; filter: drop-shadow(0 8px 14px rgba(0,0,0,.65)); } #relwin .rl-d.off .rl-f img { filter: brightness(0) invert(.5) sepia(.25) opacity(.6); } #relwin h3 { margin: 2px 0 2px; font: 800 18px/1.15 Cinzel, Georgia, serif; color: #ffe6b0; }
    #relwin .rl-es { font-style: normal; display: block; font-size: 17px; letter-spacing: 2px; line-height: 1.1; } #relwin .rl-es u { text-decoration: none; color: rgba(255,255,255,.18); } #relwin .rl-es u.on { color: #ffd35a; text-shadow: 0 0 8px rgba(255,200,80,.8); }
    #relwin p { margin: 7px 0 0; font-size: 13.5px; line-height: 1.38; } #relwin .rl-po { font-size: 14.5px; color: #dffbe6; } #relwin .rl-po b { color: #8df0a8; } #relwin .rl-le { font-style: italic; color: #cbbcd8; font-size: 13px; } #relwin .rl-on small { color: #a898b8; } #relwin .rl-px { padding: 6px 9px; border-radius: 10px; background: rgba(255,211,90,.08); border: 1px solid rgba(255,211,90,.22); font-size: 12.5px; color: #e8dcc0; } #relwin .rl-dica { text-align: center; color: #ffd98a; font-size: 12.5px; }
    #relwin .rl-bt { flex: none; padding: 10px 16px; border-radius: 13px; border: 1.5px solid #ffdf90; background: linear-gradient(180deg, #e0a83c, #a8701c); color: #2a1604; font-size: 15.5px; font-weight: 800; box-shadow: 0 4px 14px rgba(0,0,0,.45); } #relwin .rl-bt.tira { background: linear-gradient(180deg, #4a3a58, #2c2038); color: #e8dcf4; border-color: rgba(220,200,240,.4); }
    @media (max-height: 470px) { #relwin header { padding: 4px 9px 4px 14px; gap: 10px; } #relwin h2 { font-size: 16px; } #relwin .rl-n { font-size: 12px; padding: 1px 9px; } #relwin .rl-n b { font-size: 13.5px; } #relwin .rl-k { font-size: 11.5px; } #relwin .rl-x { width: 28px; height: 28px; } #relwin .rl-g { padding: 2px 10px 10px; } #relwin h4 { margin: 8px 2px 5px; font-size: 13px; } #relwin .rl-gr { grid-template-columns: repeat(auto-fill, minmax(54px, 1fr)); gap: 6px; }
      #relwin aside { width: 41%; max-width: 330px; padding: 6px 10px 8px; gap: 5px; } #relwin .rl-v { max-width: 42px; padding: 3px; } #relwin .rl-us small { width: 32px; font-size: 10.5px; } #relwin .rl-f { height: 74px; } #relwin .rl-f img { height: 78px; width: 78px; } #relwin h3 { font-size: 15px; margin: 0; } #relwin .rl-es { font-size: 13px; } #relwin p { margin-top: 4px; font-size: 12px; line-height: 1.3; } #relwin .rl-po { font-size: 12.8px; } #relwin .rl-le { font-size: 11.6px; } #relwin .rl-px { font-size: 11.4px; padding: 4px 7px; } #relwin .rl-bt { padding: 6px 12px; font-size: 13.5px; } }
    .rl-fx { position: relative; display: flex; align-items: center; justify-content: space-between; gap: 6px; padding: 5px 7px; border-radius: 9px; border: 1px solid rgba(226,178,92,.55); background: linear-gradient(90deg, rgba(110,70,140,.35), rgba(40,24,54,.5)); cursor: pointer; } .rl-fx small { font-weight: 800; color: #ffd98a; line-height: 1.15; } .rl-fx small b { display: block; color: #fff; font-size: 1.05em; } .rl-fx span { display: flex; gap: 5px; } .rl-fx i { position: relative; width: 31px; height: 31px; display: flex; align-items: center; justify-content: center; border-radius: 50%; border: 1px dashed rgba(226,178,92,.6); background: rgba(0,0,0,.35); font-style: normal; font-weight: 800; font-size: 12px; color: #cdb67e; } .rl-fx i.on { border: 1.5px solid #7dffb0; } .rl-fx i.fechada { opacity: .5; font-size: 9.5px; } .rl-fx i img { width: 26px; height: 26px; object-fit: contain; } .rl-fx i b { position: absolute; right: -4px; bottom: -4px; font-size: 8.5px; padding: 0 3px; border-radius: 6px; background: #1a1020; color: #ffd35a; line-height: 12px; }
    .rl-fx.badge::after { content: ''; position: absolute; right: -3px; top: -3px; width: 11px; height: 11px; border-radius: 50%; background: #e0483a; border: 1.5px solid #fff; }`;
  document.head.appendChild(css);
  return { R, GRUPO, TOTAL, tem, estrelas, poder, nome, url, ganha, tenta, caiu, de, abrir, fechar, aberto, faixa, emUso, quantas, vagas };
})();
