// =====================================================================
//  👣 As dez evoluções de cada herói (24/12). Pedidos do Rone: "temos a quest da primeira classe no nível 20, aí evolui pra
//  fase 1; a segunda quest, fase 2; no 110 ele renasce e viria a terceira; quarta classe... até chegar no nível máximo, que é
//  o 300"; "não podemos dar só a aparência, alguma coisa tem que mudar também"; "tem que ter sempre quest pra poder evoluir".
//   1 e 2: provações do evolucao.js (níveis 20 e 40) · 3: O Grande Ciclo, no 110 (renascer.js)
//   4: 4ª classe, no 110 de novo, agora com missão · 5 a 10: níveis 140, 170, 200, 230, 260 e 300 (daqui)
//  Cada degrau dá um PODER novo (os de baixo continuam valendo) e pontos. Os poderes fazem a mesma coisa nos seis heróis, com
//  nome e cor de cada um: ninguém fica para trás. O corpo em 3D está no formas.js (o Kravenox primeiro; os outros cinco
//  chegam quando a escultura ficar pronta, sem perder nada do que já foi conquistado).
//  Nomes das formas do Kravenox: da folha do Rone ("Evolução visual por níveis"). O resto dos nomes, as falas e os poderes
//  foram criados para o jogo, não estão no livro.
// =====================================================================
'use strict';
const Degraus = (() => {
  const NV = [0, 20, 40, 110, 110, 140, 170, 200, 230, 260, 300], QUANDO = ['', 'Nível 20', 'Nível 40', 'Renascimento (110)', '4ª classe (110)', 'Nível 140', 'Nível 170', 'Nível 200', 'Nível 230', 'Nível 260', 'Nível 300'];
  const base = (o = P) => (o.tier || 0) >= 3 ? 4 + Math.min(6, o.degrau || 0) : o.renasceu ? 3 : Math.min(2, o.tier || 0), fase = (o = P) => Math.max(base(o), o.formaMin || 0);   /* formaMin: presente de fundador (vale mesmo sem ter renascido) */
  const tem = n => typeof P !== 'undefined' && fase() >= n;

  // ---------------- os poderes (o que cada degrau muda no jeito de jogar)
  const PODER = ['',
    'Seus golpes <b>marcam</b> o alvo por 6 s: você causa <b>+6%</b> de dano nele.',
    'Cada inimigo abatido devolve <b>3% da vida</b> e <b>2% do SP</b>.',
    'Quem te acerta leva de volta <b>12% do golpe</b> mais uma ponta do seu ataque.',
    'Golpes seguidos no <b>mesmo alvo</b> ficam mais fortes: +2% cada, até <b>+12%</b>.',
    'Golpes <b>críticos</b> abrem uma ferida. Se o alvo cair, ela passa para até 3 vizinhos.',
    'Um golpe fatal te deixa <b>de pé</b>, com um fio de vida e 3 s de proteção. Volta em 2 min.',
    'A cada 5 golpes, <b>três lascas</b> voam sozinhas nos inimigos em volta (60% do dano).',
    '<b>Esquiva em dobro</b>, planando mais longe, e +5% de velocidade.',
    'Com menos de 35% da vida: <b>+25% de dano</b> e golpes 15% mais rápidos.',
    'Um <b>golpe só seu</b>, o mais forte da sua história (fica na árvore de habilidades).'];
  const H = {
    kravenox: { cor: 0xff3a22, golpe: ['Decreto do Soberano', '👑', 0xffb03c, 'O chão obedece: espinhos de ouro e brasa sobem em volta de você.'],
      forma: ['Adormecido', 'Despertar Frágil', 'Essência Retornando', 'Espinhos Aflorados', 'Sede de Poder', 'Corrupção Crescente', 'Vontade do Abismo', 'Forma Corrompida', 'Asas do Cisma', 'Poder Terrível', 'Soberano do Reino Quebrado'],
      poder: ['', 'Olhar Aceso', 'Brasa no Peito', 'Espinhos Vivos', 'Sede', 'Corrupção', 'Vontade do Abismo', 'Lascas Soltas', 'Voo do Cisma', 'Chama Terrível', 'Decreto do Soberano'],
      fala: { 4: 'A Fonte te devolveu, mas o que acordou com você tem fome. Aprenda a mandar nela antes que ela mande em você.', 5: 'As rachaduras chegaram aos seus ombros. Não é doença: é o Vazio lembrando o seu nome. Vá aonde os sinos tocam sozinhos e mostre quem escolhe.', 6: 'O vermelho em você virou outra cor. No fundo do Ossário há um rei que nunca soube parar. Olhe bem para ele e decida quem você não vai ser.', 7: 'Pedaços seus já se soltam e continuam lutando. A cidade queimada está cheia de quem se partiu antes de você.', 8: 'As lâminas das suas costas querem ser asas. Só voa quem já esteve preso: atravesse a Cidade dos Espinhos.', 9: 'Agora até eu recuo um passo quando você chega. Leia o que a Biblioteca do Fim escreveu sobre você, e volte inteiro.', 10: 'Só existe um trono que ainda teme você. Vá até ele. Não para sentar: para que ninguém mais precise se ajoelhar.' } },
    thornox: { cor: 0xffd24a, golpe: ['Primeira Manhã', '🌅', 0xffe08a, 'A luz que você guardou a vida inteira sai de uma vez só.'],
      forma: ['Luz Adormecida', 'Guardião da Luz', 'Thornox Coroado', 'Luz Renascida', 'Thornox Eterno', 'Coroa do Sol', 'Aurora', 'Guarda das Pedras', 'Asas da Aurora', 'Muralha de Luz', 'Sol da Primeira Cidade'],
      poder: ['', 'Marca de Luz', 'Calor que Volta', 'Escudo que Devolve', 'Juramento', 'Queimadura de Sol', 'De Pé pelos Outros', 'Pedras Guardiãs', 'Voo da Aurora', 'Último Raio', 'Primeira Manhã'],
      fala: { 4: 'Você renasceu e a luz voltou pequena. Guardar os outros começa por descer aonde ninguém quer descer.', 5: 'A sua luz já queima quem chega perto. No Campanário há quem só conheça o escuro: leve o sol até lá.', 6: 'Um rei que nunca soube parar ainda dá ordens no fundo do Ossário. Quem protege precisa aguentar de pé o que derruba os outros.', 7: 'As pedras ouviram você e querem ir junto. A Cidade das Cinzas foi feita de gente que ninguém guardou.', 8: 'Um escudo também pode voar. Suba a montanha dos Espinhos sem deixar ninguém para trás.', 9: 'Uma muralha não escolhe quem protege. A Biblioteca do Fim sabe o preço disso: leia antes de erguer a sua.', 10: 'No trono do Vazio nunca amanheceu. Vá, e seja a primeira manhã.' } },
    lyra: { cor: 0x7ac8ff, golpe: ['Todas as Vozes', '🎼', 0x9ad8ff, 'Todas as vozes que você guardou cantam juntas.'],
      forma: ['Voz Baixa', 'Guardiã da Memória', 'Voz da Fonte', 'Barreira de Memórias', 'Memória Viva', 'Eco da Vida', 'Memória Coletiva', 'Mil Memórias', 'Asas da Fonte', 'Coro da Fonte', 'A Primeira Memória'],
      poder: ['', 'Nome Lembrado', 'Lembrança Doce', 'Eco que Devolve', 'Refrão', 'Saudade', 'Ainda Me Lembro', 'Fragmentos que Voltam', 'Voo de Folhas', 'Dor Antiga', 'Todas as Vozes'],
      fala: { 4: 'Você voltou do começo e ainda se lembra de todos. Os mortos do Ossário não têm quem lembre deles. Comece por ali.', 5: 'Cada badalada apaga um nome. Vá ao Campanário e traga os que ainda der para trazer.', 6: 'O Rei das Catacumbas esqueceu por que reinava. Lembre a ele.', 7: 'As memórias já giram à sua volta. Na Cidade das Cinzas há muitas sem dono.', 8: 'Lembrança boa é leve: ela levanta quem carrega. As raízes que te prendiam querem virar galhos. Suba a Cidade dos Espinhos.', 9: 'A Biblioteca do Fim guarda a dor que ninguém quis ler. Alguém precisa ler.', 10: 'Quem se senta no trono do Vazio foi alguém antes de perder o nome. Você é a única que pode perguntar qual era.' } },
    seraphyne: { cor: 0xa060ff, golpe: ['Mil Espelhos', '🪞', 0xc090ff, 'Cada reflexo seu golpeia ao mesmo tempo.'],
      forma: ['Sombra Fina', 'Mãos do Vazio', 'Espelho do Vazio', 'Fronteira', 'Seraphyne do Ciclo', 'Correntes do Vazio', 'Silêncio', 'Mil Reflexos', 'Asas de Cristal', 'Fome do Vazio', 'A Última Filha'],
      poder: ['', 'Reflexo Preso', 'Frio que Alimenta', 'Espelho', 'Passos Repetidos', 'Rachadura', 'Passagem de Fuga', 'Cacos', 'Asas da Fenda', 'Noite Inteira', 'Mil Espelhos'],
      fala: { 4: 'O Vazio te deixou passar duas vezes. Ele vai querer saber por quê. Desça e responda.', 5: 'Sino rachado também reflete. Olhe para o sétimo e diga quem está do outro lado.', 6: 'Há portas que só abrem por dentro da morte. O Rei das Catacumbas guarda uma.', 7: 'O seu espelho partiu e cada caco virou você. Leve todos à Cidade das Cinzas.', 8: 'Quem anda entre mundos não precisa de chão. Atravesse a Cidade dos Espinhos por cima.', 9: 'A noite inteira cabe em você agora. Cuidado com o que a Biblioteca do Fim mostrar no escuro.', 10: 'O trono do Vazio é um espelho. Quando você chegar, ele vai mostrar uma rainha. Decida se é você.' } },
    erya: { cor: 0xfff0b0, golpe: ['Todas ao Mesmo Tempo', '✳️', 0xfff6d0, 'Todas as Eryas possíveis escolhem o mesmo instante.'],
      forma: ['Indecisa', 'Quinta Marca', 'Escolha Livre', 'E se Fosse Você?', 'Erya Renascida', 'Consequência', 'Outro Caminho', 'Mil Possibilidades', 'Asas do Talvez', 'Página em Branco', 'A Escolha que Faltava'],
      poder: ['', 'Escolha Marcada', 'Segunda Chance', 'E se Fosse Você?', 'Mesma Estrada', 'Consequência', 'Outro Caminho', 'Outras Eryas', 'Asas do Talvez', 'Última Hora', 'Todas ao Mesmo Tempo'],
      fala: { 4: 'Você escolheu recomeçar. Toda escolha deixa um caminho morto para trás: ande um pouco entre eles.', 5: 'Sete sinos, uma só badalada. Escolha qual deles vai se calar.', 6: 'O Rei das Catacumbas nunca escolheu nada; por isso ainda está lá. Mostre a ele como se faz.', 7: 'As outras Eryas já lutam do seu lado. A Cidade das Cinzas é o lugar que todas evitaram.', 8: 'Quem vê todos os caminhos pode pular de um para o outro. Treine na montanha dos Espinhos.', 9: 'A Biblioteca do Fim tem o livro da sua última hora. Não pule para o fim.', 10: 'No trono do Vazio só existe uma saída. Prove que existem duas.' } },
    mae: { cor: 0x5ad890, golpe: ['A Casa Inteira', '🛡️', 0x9af0c0, 'Tudo o que você protege fica de pé atrás de você, e você avança.'],
      forma: ['Mãos Cansadas', 'Lâmina de Auren', 'Guardiã do Entre', 'Correntes Brancas', 'Mãe do Recomeço', 'Promessa', 'De Pé', 'Estilhaços de Auren', 'Asas de Mãe', 'Por Meus Filhos', 'A Primeira Mãe'],
      poder: ['', 'Olho de Mãe', 'Força de Casa', 'Revide', 'Não Largo', 'Corte Fundo', 'De Pé', 'Estilhaços', 'Passo de Aço', 'Por Meus Filhos', 'A Casa Inteira'],
      fala: { 4: 'Você já enterrou gente demais e voltou mesmo assim. Vá dizer aos mortos que ainda não é a sua vez.', 5: 'Aqueles sinos tocaram no dia em que Auren caiu. Faça o sétimo parar.', 6: 'Rei que esquece o povo é só um morto com coroa. Tire a coroa dele.', 7: 'Auren queimou, mas a lâmina dela está na sua mão. Volte lá.', 8: 'Passo de mãe chega antes do perigo. Suba a montanha e chegue antes.', 9: 'Há livros que contam como os filhos dos outros terminam. Leia, e não deixe terminar assim.', 10: 'O Rei do Vazio acha que o mundo é dele. Mostre quem cuida desta casa.' } },
  };
  const eu = () => H[P.cls] || H.kravenox;

  // ---------------- as missões (id = fase que ela abre). onde: como chegar lá
  const LUGAR = { cata: 'as Catacumbas do Ossário', fsinos: 'o Campanário do Vazio', fcinzas: 'a Cidade das Cinzas', ftrono: 'o Trono do Rei do Vazio', cap: 'os Capítulos' };
  const Q = {
    4: { t: 'Provação dos Renascidos', need: [{ onde: 'cata', cata: 1, n: 80, txt: 'Derrote 80 mortos das Catacumbas do Ossário' }, { onde: 'cata', kill: 'cataGuardiao', n: 2, txt: 'Derrote 2 Guardiões do Ossuário (guardam as escadas)' }, { onde: 'cata', item: 'tri_amarelo', n: 12, txt: 'Traga 12 Triângulos Amarelos' }] },
    5: { t: 'O Sétimo Sino', need: [{ onde: 'fsinos', kill: 'fd_guardiao_sino', n: 2, txt: 'Derrote 2 vezes o Guardião do Sétimo Sino (Campanário do Vazio)' }, { onde: 'cata', kill: 'cataGuardiao', n: 5, txt: 'Derrote 5 Guardiões do Ossuário (Catacumbas)' }, { onde: 'cata', cata: 1, n: 120, txt: 'Derrote 120 mortos das Catacumbas' }] },
    6: { t: 'O Rei que Não Parou', need: [{ onde: 'cata', kill: 'cataRei', n: 1, txt: 'Derrote o Rei das Catacumbas (10º andar)' }, { onde: 'fsinos', kill: 'fd_guardiao_sino', n: 3, txt: 'Derrote 3 vezes o Guardião do Sétimo Sino' }, { onde: 'cata', item: 'tri_verde', n: 20, txt: 'Traga 20 Triângulos Verdes' }] },
    7: { t: 'Entre as Cinzas', need: [{ onde: 'fcinzas', kill: 'fd_gigante', n: 2, txt: 'Derrote 2 vezes o Gigante do Vazio (Cidade das Cinzas)' }, { onde: 'cap', cap: 0, bicho: 'cprisao', n: 150, txt: 'Derrote 150 criaturas de A Prisão entre Mundos (Capítulo I)' }, { onde: 'cap', cap: 0, kill: 'cap_cprisao_chefe', n: 3, txt: 'Derrote 3 vezes a Sombra de Seis Asas (Capítulo I)' }] },
    8: { t: 'A Montanha dos Espinhos', need: [{ onde: 'cap', cap: 1, bicho: 'cespinhos', n: 200, txt: 'Derrote 200 criaturas de A Cidade dos Espinhos (Capítulo II)' }, { onde: 'cap', cap: 1, kill: 'cap_cespinhos_chefe', n: 3, txt: 'Derrote 3 vezes o Guardião do Livro Vazio (Capítulo II)' }, { onde: 'fcinzas', kill: 'fd_gigante', n: 3, txt: 'Derrote 3 vezes o Gigante do Vazio' }] },
    9: { t: 'O Livro Fechado', need: [{ onde: 'cap', cap: 2, bicho: 'cbiblio', n: 200, txt: 'Derrote 200 criaturas de A Biblioteca do Fim (Capítulo III)' }, { onde: 'cap', cap: 2, kill: 'cap_cbiblio_chefe', n: 3, txt: 'Derrote 3 vezes O Escriba de Tinta (Capítulo III)' }, { onde: 'cap', cap: 3, bicho: 'cestrada', n: 150, txt: 'Derrote 150 criaturas de A Estrada entre as Estrelas (Capítulo IV)' }] },
    10: { t: 'O Último Trono', need: [{ onde: 'ftrono', kill: 'fd_rei', n: 1, txt: 'Derrote O Rei do Vazio (Trono do Rei do Vazio)' }, { onde: 'cap', cap: 4, bicho: 'csemnome', n: 250, txt: 'Derrote 250 criaturas de Um Mundo sem Nome (Capítulo V)' }, { onde: 'cap', cap: 4, kill: 'cap_csemnome_chefe', n: 3, txt: 'Derrote 3 vezes O Que Não Foi Escrito (Capítulo V)' }] },
  };
  const prox = () => { const f = fase(); return f >= 3 && f < 10 ? f + 1 : 0; };   /* 1 e 2 são do evolucao.js; a 3 é O Grande Ciclo */
  const prog = r => r.item ? Math.min(r.n, P.inv[r.item] || 0) : Math.min(r.n, (P.prova && P.prova.k[r.txt]) || 0);
  const pronta = () => { const f = prox(); return !!(f && P.prova && P.prova.f === f && Q[f].need.every(r => prog(r) >= r.n)); };
  const conta = (r, m) => r.kill ? m.type === r.kill : r.cata ? !!m.cata : r.bicho ? !!(m.d && m.d.capitulo === r.bicho) : false;
  function onKill(m) {
    if (tem(2) && !P.dead) { P.hp = Math.min(stats.maxHp(), P.hp + stats.maxHp() * .03); P.sp = Math.min(stats.maxSp(), P.sp + stats.maxSp() * .02); }
    const f = prox(); if (!f || !P.prova || P.prova.f !== f) return; let mudou = false; for (const r of Q[f].need) if (!r.item && conta(r, m) && prog(r) < r.n) { P.prova.k[r.txt] = (P.prova.k[r.txt] || 0) + 1; mudou = true; if (prog(r) === r.n) log(`👣 ${r.txt}: <b>completo</b>!`, 'gold'); }
    if (mudou && pronta() && !P.prova.avisou) { P.prova.avisou = 1; banner('👣 PROVAÇÃO CONCLUÍDA'); log(`👣 <b>${Q[f].t}</b> concluída! Volte ao <b>Vigia Morvan</b>, na Cidadela do Cisma, para evoluir.`, 'gold'); Audio8.sfx('level'); }
  }
  /* 26/12 (o Lud achou que o Gigante do Vazio só estava na masmorra do 300): cada tarefa diz onde é e de que nível. O txt é a chave do progresso: não mudar o texto dele */
  const CAPNV = [200, 220, 240, 260, 280], onde = r => { if (r.onde === 'cata') return 'Catacumbas do Ossário, no Limiar · nível 110'; if (r.onde === 'cap') return `Capítulo ${['I', 'II', 'III', 'IV', 'V'][r.cap]} · nível ${CAPNV[r.cap]}`; const F = typeof Fendas !== 'undefined' && Fendas ? Fendas.FENDAS.find(q => q.zona === r.onde) : null; return F ? `${F.nome}, a Fenda do <b>nível ${F.lv}</b>, no Limiar` : LUGAR[r.onde] || ''; };
  const linhas = f => { const aceita = !!(P.prova && P.prova.f === f); return Q[f].need.map((r, i) => { const a = aceita || r.item ? prog(r) : 0, ok = a >= r.n; return `<div class="fw-r${ok ? ' ok' : ''}"><span><b>${r.txt.replace(/ \((Capítulo|Cidade|Campanário|Trono|Catacumbas)[^)]*\)/, '')}</b><small>${onde(r)}</small></span><i>${ok ? '✔' : `${a}/${r.n}`}</i>${aceita && !ok ? `<button data-ir="${i}">Ir</button>` : ''}</div>`; }).join('') + (aceita ? '' : '<p class="fw-n">Aceite a missão com o <b>Vigia Morvan</b>, na Cidadela do Cisma: só conta depois de aceitar.</p>'); };
  const lista = f => Q[f].need.map(r => { const a = P.prova && P.prova.f === f ? prog(r) : r.item ? prog(r) : 0; return `${a >= r.n ? '✅' : '▫️'} ${r.txt} <b>${a}/${r.n}</b>`; }).join('<br>');

  /* 🧭 31/12: na conversa, cada tarefa que falta é um botão que leva até o lugar dela */
  const tarefas = f => { const aceita = !!(P.prova && P.prova.f === f); return Q[f].need.map(r => ({ txt: r.txt.replace(/ \((Capítulo|Cidade|Campanário|Trono|Catacumbas)[^)]*\)/, ''), tem: aceita || r.item ? prog(r) : 0, n: r.n, de: r.kill ? { kill: r.kill } : r.item ? { item: r.item } : { g: 'x' }, trava: !aceita, onde: onde(r).replace(/<[^>]+>/g, ''), bt: 'Ir', ir: aceita ? () => { ir(r); } : null })); };
  // ---------------- conversa com o Vigia Morvan
  const ver = { label: '👣 Ver as dez formas e os poderes', fn: () => { painel(); return false; } }, classe = n => (P.tier || 0) < 3 && fase() >= 4 ? [{ label: '🔥 Falar das provações de classe', fn: () => { talkClasse(n); return true; } }] : [];
  let talkClasse = () => { };
  /* 🗣️ 31/12: o Morvan fala (voz_npc.js): a sabedoria ao oferecer, o parabéns ao terminar. A legenda é o que ele diz */
  const voz = (f, reserva = '') => (typeof VozNpc !== 'undefined' && VozNpc.abre('morvan', f)) || reserva;
  function talk(nome) {
    const f = prox(); if (!f) return false; const E = eu(), nv = NV[f];
    if (P.lv < nv) { if (f === 4) return false; dialog('💬 Vigia Morvan', `${nome}, o próximo degrau só se abre no <b>nível ${nv}</b>: <b>${E.forma[f]}</b>.<br><br><i>“${E.fala[f]}”</i><br><br>Volte quando chegar lá.`, [ver, ...classe(nome), { label: 'Até mais' }]); return true; }
    if (!P.prova || P.prova.f !== f) {
      dialog('💬 Vigia Morvan', `${voz('sab' + f)}${E.fala[f]}<br><br>👣 <b>${Q[f].t}</b> <small>(${f}ª evolução: ${E.forma[f]}${f === 4 ? `, 4ª classe` : ''})</small>${IrAtras.linhas(tarefas(f))}<br>Ao terminar: <b>${E.poder[f]}</b>. ${PODER[f]}`,
        [{ label: 'Aceito a provação', fn: () => { P.prova = { f, k: {} }; log(`👣 <b>${Q[f].t}</b> começou. O progresso aparece no ⭐, à esquerda (toque para ir).`, 'gold'); banner('👣 ' + Q[f].t.toUpperCase()); Audio8.sfx('level'); try { save(); } catch (e) { } } }, ver, ...classe(nome), { label: 'Agora não' }]); return true;
    }
    if (!pronta()) { dialog('💬 Vigia Morvan', `${voz(['falta1', 'falta2'], 'Ainda não.<br>')}${nome}, toque no que falta e eu mostro o caminho.<br><br>👣 <b>${Q[f].t}</b>${IrAtras.linhas(tarefas(f))}`, [ver, { label: 'Continuar a provação' }]); return true; }
    dialog('💬 Vigia Morvan', `${voz('par' + f, 'Eu vi daqui. Poucos chegam a este degrau.<br><br>')}Feche os olhos, ${nome}… e levante como <b>${E.forma[f]}</b>.`, [{ label: `✨ Evoluir: ${E.forma[f]}`, fn: () => sobe(f) }, { label: 'Ainda não' }]); return true;
  }
  /* o golpe da última forma já entra num espaço livre da barra */
  function golpeNaBarra() { const id = 'soberano_' + P.cls; P.skillLv[id] = Math.max(1, P.skillLv[id] || 0); refreshSkills(); try { const b = ensureBar(), k = b.indexOf(null); if (!b.includes('s:' + id) && k >= 0) b[k] = 's:' + id; } catch (e) { } }
  const ganhos = n => { P.ptsRen = (P.ptsRen || 0) + 10 * n; P.statPts += 10 * n; P.skillPts += 3 * n; };
  /* sobe o degrau: gasta os itens, dá o poder e os pontos, e troca de corpo na cena */
  function sobe(f) {
    if (!pronta()) return; for (const r of Q[f].need) if (r.item) P.inv[r.item] -= r.n; P.prova = null;
    const troca = () => {
      if (f === 4) { Renascer.desperta4(); } else { P.degrau = f - 4; if ((P.tier || 0) < 3) P.formaMin = f; ganhos(1); }
      if (f === 10) golpeNaBarra();
      refreshSkills(); buildHotbar(); P.hp = stats.maxHp(); P.sp = stats.maxSp(); rebuildAvatar(); try { save(); } catch (e) { }
    };
    const E = eu(); Formas.cena(P.cls, f, troca, E.forma[f], E.poder[f]);
    setTimeout(() => { log(`🐉 <b>${P.name}</b> evoluiu: <b>${E.forma[f]}</b>! Poder novo: <b>${E.poder[f]}</b>. ${PODER[f]} ${f === 4 ? '+10 pontos de atributo, +5 de habilidade e as 5 habilidades da 4ª classe.' : '+10 pontos de atributo e +3 de habilidade.'}`, 'gold'); if (typeof Anuncio !== 'undefined' && Anuncio.global) Anuncio.global({ ic: '🐉', cor: 'ouro', tag: `${f}ª EVOLUÇÃO`, titulo: `${P.name} agora é ${E.forma[f]}!`, sub: f === 10 ? 'Chegou ao último degrau da própria história.' : `Venceu a provação “${Q[f].t}”.`, seg: 9 }); }, 5200);
  }

  // ---------------- aviso ⭐ e o caminho até lá
  function card() {
    const f = prox(); if (!f || P.lv < NV[f]) return null; const E = eu();
    if (!P.prova || P.prova.f !== f) return { txt: `👣 Você pode evoluir para <b>${E.forma[f]}</b>! Toque para ir até o Vigia Morvan`, mini: `Evoluir: <b>${E.forma[f]}</b>`, k: 'go' };
    if (pronta()) return { txt: `✨ Provação completa! Toque para voltar ao Vigia Morvan e virar <b>${E.forma[f]}</b>`, mini: 'Provação pronta!', k: 'done' };
    const r = Q[f].need.find(r => prog(r) < r.n); return { txt: `👣 ${Q[f].t}: ${r.txt} <b>${prog(r)}/${r.n}</b><br><small>${onde(r)} · toque para ir</small>`, mini: `${r.txt} <b>${prog(r)}/${r.n}</b>`, k: 'hunt', degrau: r };
  }
  /* leva até o lugar da missão (Central das Masmorras, poço das Catacumbas ou painel dos Capítulos) */
  function ir(qual) {
    const f = prox(), r = qual || (f && P.prova && Q[f].need.find(r => prog(r) < r.n)); if (!r) return null; closeDialog();
    if (r.onde === 'cap') { if (typeof Capitulos !== 'undefined' && Capitulos.painel) Capitulos.painel(r.cap); return null; }
    if (typeof Central === 'undefined' || !Central) return null; if (!Central.noLimiar()) Central.ir(); const L = Catacumba.LIM;
    if (r.onde === 'cata') { log('🌊 A entrada das Catacumbas é o <b>Poço do Ossário</b>, ao norte da ilha. Fale com o <b>Guardião do Limiar</b> ou toque em <b>AUTO</b>.', 'sys'); P.qGo = { x: L.x, z: L.z - 80, name: 'a entrada do Ossário', clique: true }; }
    else { const d = Central.DG.find(q => q.id === r.onde); if (d) { P.qGo = { x: L.x + d.x + Math.sin(d.ry || 0) * 9, z: L.z + d.z + Math.cos(d.ry || 0) * 9, name: d.nome, clique: true }; log(`🌀 O portal de <b>${d.nome}</b> fica aqui na Central: siga a seta ou toque em <b>AUTO</b>.`, 'sys'); } }
    return null;
  }

  // ---------------- o painel das dez formas
  let win = null; const url = (cls, f) => `${Formas.URL0}${cls}/${Formas.n2(f)}_foto.webp`;
  /* 24/12 (o Rone: "isso tudo tem que estar explicado em algum lugar, então sugiro um ícone sobre as evoluções"): botão no menu de cima e a página "Como funciona" */
  const MISSAO = f => f === 1 ? 'Provação da 2ª classe' : f === 2 ? 'Provação da 3ª classe' : f === 3 ? 'O Grande Ciclo' : Q[f].t;
  const PEDE = f => f === 1 ? '15 Sentinelas do Vazio (Torre), a Sentinela sem Rosto e 5 Lascas de Armadura' : f === 2 ? '40 Sentinelas do Vazio e 25 Fragmentos Errantes (Torre), 3 vezes a Sentinela sem Rosto e 3 Essências Negras' : f === 3 ? '400 de cada um dos 10 bichos da lista, 20 mini-chefes e 10 MVPs' : Q[f].need.map(r => r.txt.replace(/^(Derrote|Traga) /, '')).join('; ');
  function ajuda() {
    const E = eu(), f0 = fase();
    return `<div class="fw-aj"><div class="fw-reg">
      <p><strong>São dez formas</strong>, do nível 20 ao 300, para os seis heróis. Cada uma muda o corpo <b>e</b> o jeito de jogar.</p>
      <p><strong>Só subir de nível não basta.</strong> Ao chegar no nível, fale com o <b>Vigia Morvan</b>, na <b>Cidadela do Cisma</b>, aceite a missão dele, cumpra e volte para evoluir.</p>
      <p><strong>Os poderes somam.</strong> Cada forma dá um poder novo e você continua com os de antes. Da 5ª em diante vêm também <b>+10 pontos de atributo</b> e <b>+3 de habilidade</b> por forma.</p>
      <p><strong>3ª e 4ª.</strong> A 3ª é o <b>renascimento</b>: você volta ao nível 1, mais forte para sempre. A 4ª é a <b>4ª classe</b>, quando chegar no 110 de novo.</p>
      <p><strong>Contra outros jogadores (PvP)</strong> os poderes de golpe não valem: lá é habilidade contra habilidade. A sua forma, todo mundo vê.</p></div>
      <table><thead><tr><th>Nº</th><th>Quando</th><th>Forma</th><th>Missão</th><th>Poder</th></tr></thead><tbody>${E.forma.slice(1).map((n, i) => { const f = i + 1; return `<tr class="${f <= f0 ? 'ok' : f === f0 + 1 ? 'prox' : ''}" data-f="${f}"><td>${f}ª</td><td>${QUANDO[f]}</td><td><b>${n}</b></td><td><b>${MISSAO(f)}</b><small>${PEDE(f)}</small></td><td><b>${E.poder[f]}</b><small>${PODER[f]}</small></td></tr>`; }).join('')}</tbody></table>
      <p class="fw-n">Verde: já é sua. Dourado: a próxima. Toque numa linha para ver a forma.</p></div>`;
  }
  function painel(vez) {   /* vez: abre na evolução da vez (o que falta), e não na forma de agora */
    if (!win) { win = document.createElement('div'); win.id = 'formaswin'; win.className = 'win hidden'; document.body.appendChild(win); win.addEventListener('click', e => { if (e.target.closest('.x')) win.classList.add('hidden'); const c = e.target.closest('button[data-f], tr[data-f]'); if (c) { win.dataset.f = c.dataset.f; win.dataset.modo = ''; desenha(); } const aj = e.target.closest('[data-ajuda]'); if (aj) { win.dataset.modo = win.dataset.modo ? '' : 'ajuda'; desenha(); return; } const pv = e.target.closest('[data-prev]'); if (pv) { previa(+win.dataset.f, pv.dataset.prev === '2'); return; } const vai = e.target.closest('[data-ir]'); if (vai) { win.classList.add('hidden'); P.qGo = null; ir(Q[prox()].need[+vai.dataset.ir]); if (P.qGo && typeof autoStart === 'function' && !(inTower(P.z) && !Central.noLimiar())) autoStart(); return; } if (e.target.closest('[data-morvan]')) { win.classList.add('hidden'); ateMorvan(); } }); }
    if (typeof fecharJanelas === 'function') fecharJanelas('formaswin'); closeDialog(); win.dataset.f = Math.max(1, Math.min(10, (fase() || 0) + (vez === true || !fase() || (Evo.card && Evo.card()) ? 1 : 0))); { let viu = 1; try { viu = localStorage.getItem('evo-ajuda'); localStorage.setItem('evo-ajuda', '1'); } catch (e) { } win.dataset.modo = viu || vez === true ? '' : 'ajuda'; }   /* na primeira vez já abre explicando */ win.classList.remove('hidden'); desenha(); { const a = win.querySelector('.fw-c.on'); if (a) a.scrollIntoView({ inline: 'center', block: 'nearest' }); }
  }
  /* 31/12 (o Rone: "La na frente evolução coloquei na 2 e mandei seguir" e o herói foi para a Torre): o texto dizia "Fale com o Vigia Morvan" e o
     botão "Ir agora" levava para a caçada. Agora cada coisa que falta tem o seu botão e o de baixo leva mesmo até o Morvan. */
  function provacao(s, c) {
    const D = c && c.k !== 'go' && Evo.diario ? Evo.diario() : null; if (D && c.k === 'done') return `Tudo pronto! Volte ao <b>Vigia Morvan</b>, na Cidadela do Cisma, para evoluir.`;
    if (D && D.L.length) return IrAtras.linhas(D.L); return `${c ? `Fale com o <b>Vigia Morvan</b>, na Cidadela do Cisma, para começar. Ele vai pedir: ${PEDE(s)}.` : `O <b>Vigia Morvan</b>, na Cidadela do Cisma, entrega esta provação ${QUANDO[s]}.`}`;
  }
  const ateMorvan = () => { const n = NPCS.find(n => n.id === 'watch'); if (n) IrAtras.livre('O Vigia Morvan', () => IrAtras.anda(n.x, n.z, n.name)); };
  function desenha() {
    const E = eu(), f0 = fase(), s = +win.dataset.f, tem3d = Formas.tem(P.cls), hex = c => '#' + new THREE.Color(c).getHexString(), cor = f => hex(tem3d ? Formas.info(P.cls, f).luz : E.cor), foto = f => tem3d ? url(P.cls, f) : (window.SPR && SPR[CLASSES[P.cls].portrait] ? 'data:image/png;base64,' + SPR[CLASSES[P.cls].portrait] : '');
    const est = s <= f0 ? 'Conquistada' : s === f0 + 1 ? 'Próxima' : 'Trancada', c = typeof Evo !== 'undefined' && Evo.card ? Evo.card() : null, rol = win.querySelector('.fw-l') ? win.querySelector('.fw-l').scrollLeft : 0;
    win.style.setProperty('--c', cor(s)); win.innerHTML = `<div class="fw-topo">${Padrao.ic('btn_evo')}<b>As dez formas de ${esc2(className(P.cls, P.gender))}</b><button class="fw-ab" data-ajuda>${win.dataset.modo ? 'Ver as formas' : 'Como funciona'}</button><button class="x" aria-label="Fechar">×</button></div>${win.dataset.modo ? ajuda() : ''}
      <div class="fw-g"${win.dataset.modo ? ' style="display:none"' : ''}><div class="fw-foto${s > f0 ? ' off' : ''}${tem3d ? '' : ' px'}"><img src="${foto(s)}" alt=""></div>
        <div class="fw-t"><small>${s}ª evolução · ${QUANDO[s]} <em class="e${s <= f0 ? 1 : s === f0 + 1 ? 2 : 3}">${est}</em></small><b>${E.forma[s]}</b>
          <p><strong>${E.poder[s]}</strong><br>${PODER[s]}</p>
          ${s === f0 + 1 ? `<div class="fw-q"><div class="fw-cab"><b>${MISSAO(s)}</b>${c ? '<button class="fw-ir" data-morvan>Ir até o Vigia Morvan</button>' : ''}</div>${s <= 3 ? provacao(s, c) : linhas(s)}</div>` : s > f0 ? `<div class="fw-q">Missão: <b>${s <= 2 ? 'Provação do Vigia Morvan' : s === 3 ? 'O Grande Ciclo' : Q[s].t}</b></div>` : ''}
          ${tem3d ? `<div class="fw-bt"><button class="fw-ir" data-prev="1">Ver no meu herói</button><button class="fw-ir b2" data-prev="2">Ver a cena</button></div>` : '<p class="fw-n">O corpo em 3D deste herói está sendo esculpido. Os poderes já valem, e a forma nova aparece sozinha quando ficar pronta.</p>'}</div></div>
      <div class="fw-l"${win.dataset.modo ? ' style="display:none"' : ''}>${E.forma.slice(1).map((n, i) => { const f = i + 1; return `<button data-f="${f}" class="fw-c${f === s ? ' on' : ''}${f > f0 ? ' off' : ''}" style="--c:${cor(f)}"><img src="${foto(f)}" alt="" loading="lazy"><i>${f}</i></button>`; }).join('')}</div>`;
    win.querySelector('.fw-l').scrollLeft = rol;
  }
  /* botão da Ficha: a forma de agora, com foto */
  function botao() { const f = fase(), E = eu(), im = Formas.tem(P.cls) ? url(P.cls, Math.max(1, f)) : (window.SPR && SPR[CLASSES[P.cls].portrait] ? 'data:image/png;base64,' + SPR[CLASSES[P.cls].portrait] : ''); const c = '#' + new THREE.Color(Formas.tem(P.cls) ? Formas.info(P.cls, f).luz : E.cor).getHexString(); return `<button class="fc-formas" data-formas style="--c:${c}">${im ? `<img src="${im}" alt=""${Formas.tem(P.cls) ? '' : ' class="px"'}>` : ''}<span><b>${E.forma[f]}</b><small>${f ? `${f}ª de 10 evoluções` : 'Nenhuma evolução ainda'} · ver todas</small></span></button>`; }
  const esc2 = s => String(s).replace(/[<>&"]/g, '');
  const css = document.createElement('style'); css.textContent = `
    #formaswin { position: fixed; inset: calc(8px + env(safe-area-inset-top)) calc(8px + env(safe-area-inset-right)) calc(8px + env(safe-area-inset-bottom)) calc(8px + env(safe-area-inset-left)); max-width: 1060px; max-height: 720px; margin: auto; z-index: 62; display: flex; flex-direction: column; border-radius: 16px; overflow: hidden; color: #ece6f6; font: 14px/1.4 Nunito, sans-serif; background: radial-gradient(ellipse at 24% 50%, color-mix(in srgb, var(--c, #a33) 30%, transparent), transparent 58%), radial-gradient(120% 90% at 18% 0%, #2c2036, #130d1a 70%); border: 2px solid #b98a3a; box-shadow: 0 24px 70px rgba(0,0,0,.7), 0 0 0 200vmax rgba(6,3,12,.72), inset 0 0 0 1px rgba(255,220,140,.12); } #formaswin.hidden { display: none; }
    #formaswin .fw-topo { flex: none; display: flex; align-items: center; gap: 12px; padding: 8px 10px 8px 13px; background: linear-gradient(180deg, #41264e, #251631); border-bottom: 1.5px solid #b98a3a; } #formaswin .fw-topo > img { width: 32px; height: 32px; border-radius: 8px; } #formaswin .fw-topo b { flex: 1; font: 800 20px/1.1 Cinzel, Georgia, serif; color: #ffe0a0; text-shadow: 0 2px 6px #000; } #formaswin .fw-topo .x { width: 34px; height: 34px; padding: 0; border-radius: 17px; font-size: 18px; font-weight: 800; line-height: 1; background: rgba(0,0,0,.3); border: 1px solid #b98a3a; color: #ffd77a; cursor: pointer; }
    #formaswin .fw-g { flex: 1; min-height: 0; display: grid; grid-template-columns: 42% 1fr; gap: 8px; } #formaswin .fw-foto { min-height: 0; display: flex; align-items: center; justify-content: center; padding: 8px; } #formaswin .fw-foto img { max-width: 100%; max-height: 100%; height: 100%; object-fit: contain; filter: drop-shadow(0 0 22px color-mix(in srgb, var(--c) 55%, transparent)) drop-shadow(0 10px 12px rgba(0,0,0,.6)); } #formaswin .fw-foto.px img { height: 74%; image-rendering: pixelated; } #formaswin .fw-foto.off img { filter: brightness(.04) drop-shadow(0 0 9px var(--c)); }
    #formaswin .fw-t { min-height: 0; overflow-y: auto; padding: 12px 18px 8px 4px; } #formaswin .fw-t small { color: #cdbb8c; font-weight: 700; } #formaswin .fw-t > b { display: block; font: 800 25px/1.15 Cinzel, Georgia, serif; color: #fbe9bd; margin: 1px 0 6px; text-shadow: 0 0 16px color-mix(in srgb, var(--c) 70%, transparent); }
    #formaswin em { font-style: normal; font-weight: 800; font-size: 11.5px; padding: 2px 10px; border-radius: 10px; } #formaswin em.e1 { background: #22512e; color: #c4ffd0; } #formaswin em.e2 { background: #6a4a10; color: #ffe9a8; } #formaswin em.e3 { background: #3a3340; color: #cfc4d6; }
    #formaswin p { margin: 9px 0; font-size: 15px; } #formaswin strong { font-size: 16.5px; color: color-mix(in srgb, var(--c) 45%, #fff); } #formaswin .fw-q { font-size: 13px; line-height: 1.5; background: rgba(0,0,0,.32); border: 1px solid rgba(255,255,255,.08); border-radius: 10px; padding: 8px 11px; } #formaswin .fw-r { display: flex; align-items: center; gap: 9px; padding: 5px 0; border-top: 1px solid rgba(255,255,255,.08); } #formaswin .fw-q > b + .fw-r { border: 0; margin-top: 3px; } #formaswin .fw-r span { flex: 1; min-width: 0; line-height: 1.25; } #formaswin .fw-r span b { display: block; font: 700 13px Nunito, sans-serif; color: #f4ead2; margin: 0; text-shadow: none; } #formaswin .fw-r small { color: #c9b98f; font-weight: 600; font-size: 11.5px; } #formaswin .fw-r small b { display: inline; color: #ffd98a; font-size: inherit; } #formaswin .fw-r i { font-style: normal; font-weight: 800; color: #ffe0a0; white-space: nowrap; } #formaswin .fw-r.ok { opacity: .62; } #formaswin .fw-r.ok i { color: #8dffa0; } #formaswin .fw-r button { padding: 6px 17px; border-radius: 14px; border: 1.5px solid #ffe6a8; background: linear-gradient(180deg, #f6cf74, #c98a2c); color: #2b1604; font: 800 13px Nunito, sans-serif; cursor: pointer; }
    #formaswin .fw-n { font-size: 12px; color: #cbbfa0; } #formaswin .fw-ir { margin-top: 9px; padding: 8px 24px; border-radius: 12px; border: 1.5px solid #ffe6a8; background: linear-gradient(180deg, #f6cf74, #c98a2c); color: #2b1604; font: 800 14px Nunito, sans-serif; cursor: pointer; } #formaswin .fw-bt { display: flex; gap: 8px; flex-wrap: wrap; } #formaswin .fw-ir[data-prev] { border-color: rgba(255,255,255,.28); background: rgba(255,255,255,.07); color: #f0e6ff; padding: 7px 16px; font-size: 13px; }
    #formaswin .fw-l { flex: none; display: flex; justify-content: safe center; gap: 7px; overflow-x: auto; padding: 8px 12px 10px; background: rgba(0,0,0,.25); border-top: 1px solid rgba(242,200,106,.22); } #formaswin .fw-c { flex: 0 0 auto; position: relative; width: 74px; height: 74px; padding: 0; border-radius: 12px; border: 1.5px solid rgba(214,170,84,.32); background: radial-gradient(circle at 50% 55%, color-mix(in srgb, var(--c) 46%, #000), #140c1a 78%); overflow: hidden; cursor: pointer; } #formaswin .fw-c.on { border-color: #ffd98a; box-shadow: 0 0 0 1.5px #ffd98a; } #formaswin .fw-c img { width: 100%; height: 100%; object-fit: contain; } #formaswin .fw-c.off img { filter: brightness(.05) drop-shadow(0 0 4px var(--c)); } #formaswin .fw-c i { position: absolute; right: 6px; bottom: 1px; font: 800 12px Nunito, sans-serif; color: #ffe9b0; text-shadow: 0 1px 2px #000; }
    #formaswin .fw-cab { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; margin-bottom: 4px; } #formaswin .fw-cab b { flex: 1; min-width: 120px; font-size: 14px; color: #ffe6a8; } #formaswin .fw-cab .fw-ir { margin: 0; padding: 6px 15px; font-size: 13px; }
    #formaswin .fw-ab { padding: 6px 16px; border-radius: 17px; border: 1px solid rgba(217,170,72,.55); background: rgba(0,0,0,.3); color: #f4ead2; font: 800 13px Nunito, sans-serif; cursor: pointer; white-space: nowrap; }
    #formaswin .fw-aj { flex: 1; min-height: 0; overflow-y: auto; padding: 10px 16px 14px; } #formaswin .fw-reg { display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 8px; margin-bottom: 10px; } #formaswin .fw-reg p { margin: 0; padding: 9px 12px; font-size: 13.5px; background: rgba(0,0,0,.28); border: 1px solid rgba(255,255,255,.08); border-radius: 11px; } #formaswin .fw-reg strong { font-size: 13.5px; color: #ffd98a; }
    #formaswin table { width: 100%; border-collapse: separate; border-spacing: 0 4px; font-size: 13px; } #formaswin th { text-align: left; padding: 2px 9px; color: #cdbb8c; font-size: 11.5px; } #formaswin td { padding: 6px 9px; vertical-align: top; background: rgba(255,255,255,.04); } #formaswin td:first-child { border-radius: 9px 0 0 9px; font: 800 15px Cinzel, Georgia, serif; color: #d9c79a; } #formaswin td:last-child { border-radius: 0 9px 9px 0; } #formaswin td small { display: block; color: #c3b7cf; font-size: 11.5px; line-height: 1.32; } #formaswin tr[data-f] { cursor: pointer; } #formaswin tr.ok td { background: rgba(60,150,80,.17); } #formaswin tr.prox td { background: rgba(214,170,84,.22); }
    body.touch #formaswin .fw-ab { padding: 4px 12px; font-size: 11.5px; } body.touch #formaswin .fw-aj { padding: 7px 10px 10px; } body.touch #formaswin .fw-reg { grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 6px; } body.touch #formaswin .fw-reg p, body.touch #formaswin .fw-reg strong { font-size: 12px; } body.touch #formaswin table { font-size: 11.5px; } body.touch #formaswin td { padding: 4px 7px; } body.touch #formaswin td small { font-size: 10.5px; }
    #menu #btn-evo { font-size: 0 !important; background: url(${(window.GAME_BASE || '')}arte/ui/btn_evolucoes_kravenox.webp) center / cover no-repeat !important; padding: 0; } #menu #btn-evo.h-thornox { background-image: url(${(window.GAME_BASE || '')}arte/ui/btn_evolucoes_thornox.webp) !important; } #menu #btn-evo.h-lyra { background-image: url(${(window.GAME_BASE || '')}arte/ui/btn_evolucoes_lyra.webp) !important; } #menu #btn-evo.h-seraphyne { background-image: url(${(window.GAME_BASE || '')}arte/ui/btn_evolucoes_seraphyne.webp) !important; } #menu #btn-evo.h-erya { background-image: url(${(window.GAME_BASE || '')}arte/ui/btn_evolucoes_erya.webp) !important; } #menu #btn-evo.h-mae { background-image: url(${(window.GAME_BASE || '')}arte/ui/btn_evolucoes_mae.webp) !important; }
    .fc-formas { display: flex; align-items: center; gap: 10px; width: 100%; margin: 2px 0 9px; padding: 4px 12px 4px 6px; border-radius: 12px; border: 1.5px solid rgba(214,170,84,.5); background: linear-gradient(90deg, color-mix(in srgb, var(--c) 30%, #1a1020), rgba(30,16,34,.55)); color: #f6e6c0; text-align: left; cursor: pointer; } .fc-formas img { width: 58px; height: 58px; object-fit: contain; border-radius: 10px; background: radial-gradient(circle, color-mix(in srgb, var(--c) 60%, #fff) 0%, color-mix(in srgb, var(--c) 40%, #000) 70%); } .fc-formas img.px { image-rendering: pixelated; } .fc-formas b { display: block; font: 800 16px Cinzel, Georgia, serif; } .fc-formas small { color: #d9c79a; font-size: 12px; }
    body.touch #formaswin .fw-topo { padding: 4px 6px 4px 9px; gap: 8px; } body.touch #formaswin .fw-topo > img { width: 25px; height: 25px; } body.touch #formaswin .fw-topo b { font-size: 16px; } body.touch #formaswin .fw-topo .x { width: 32px; height: 32px; } body.touch #formaswin .fw-t { padding: 8px 14px 6px 2px; } body.touch #formaswin .fw-t > b { font-size: 20px; margin-bottom: 4px; } body.touch #formaswin p { font-size: 13px; margin: 6px 0; } body.touch #formaswin strong { font-size: 14px; } body.touch #formaswin .fw-q { font-size: 11.5px; line-height: 1.3; padding: 5px 9px; } body.touch #formaswin .fw-r { padding: 3px 0; } body.touch #formaswin .fw-r span b { font-size: 12px; } body.touch #formaswin .fw-r small { font-size: 10.5px; } body.touch #formaswin .fw-r button { padding: 4px 14px; font-size: 12px; } body.touch #formaswin .fw-t p { margin: 4px 0; font-size: 12px; line-height: 1.3; } body.touch #formaswin .fw-t { padding-top: 6px; } body.touch #formaswin .fw-l { padding: 5px 10px 6px; gap: 6px; } body.touch #formaswin .fw-c { width: 58px; height: 56px; }`; document.head.appendChild(css);

  // ---------------- prévia: qualquer forma no seu herói por 1 minuto (só a aparência, e só na sua tela)
  let prev = null; const corpo = () => prev && time < prev.ate ? prev.f : fase();
  function previa(f, comCena) {
    win.classList.add('hidden'); const E = eu(), vai = () => { prev = { f, ate: time + 60 }; rebuildAvatar(); };
    /* 31/12 (o Rone: "quando eu vejo a cena de evolução dela, ela fica por um tempo com aquela skill da evolução"): a cena é uma amostra e acaba nela.
       Terminou, o herói volta na hora ao corpo dele. O minuto inteiro é só do "Ver no meu herói", que agora também sai com um toque no mesmo botão */
    if (comCena) { Formas.cena(P.cls, f, vai, E.forma[f], E.poder[f], PODER[f], () => { prev = null; rebuildAvatar(); log(`👁️ Esta foi a cena de <b>${E.forma[f]}</b>. Você continua como estava: a forma chega com a missão.`, 'sys'); }); return; }
    if (prev && prev.f === f && time < prev.ate) { prev = null; rebuildAvatar(); return log('👁️ Seu herói voltou ao corpo dele.', 'sys'); }
    vai(); log(`👁️ Vendo <b>${E.forma[f]}</b> no seu herói por 1 minuto. É só a aparência, e só você vê.`, 'sys');
  }

  // ---------------- 🎖️ presente de fundador (o Rone, 24/12: o Ludi "já está em um nível muito alto, deixar ele na evolução certa ou um
  //  brinde pra ele ganhar, ele que testou e gosta do nosso jogo desde o começo"). O jogo olha o nível quando ele entra e dá, de uma vez,
  //  todas as formas até ali (com os pontos), o título e a aura. Uma vez por personagem.
  const FUNDADORES = { ludivicki: 'Você testou este Reino desde o primeiro dia, achou os defeitos, deu as ideias e ficou. Cada pedaço daqui tem um pouco de você.' };
  const fundando = () => FUNDADORES[String(P.name || '').trim().toLowerCase()];
  const alvoDe = lv => Math.max(fase(), NV.filter(n => n <= lv).length - 1);   /* nível 110 já conta a 4ª (os degraus 3 e 4 são os dois do 110) */
  function visuais() { if (typeof Cos === 'undefined' || !Cos.exclusivo) return; Cos.exclusivo('titulo', 'fundador', '« Fundador do Reino »', '🎖️'); Cos.exclusivo('aura', 'fundador', 'Brasas do Fundador', '🎖️', { c: [0xffb03c, 0xff3a22] }); }
  function presente() {
    const txt = fundando(); if (!txt || P.fundador) return; const E = eu(), f = alvoDe(P.lv), sobeu = f > fase();
    dialog('🎖️ Presente de fundador', `<i>“${P.name}. Eu estava na porta da Torre quando você chegou, antes de quase todo mundo.”</i><br><small>Vigia Morvan</small><br><br>${txt}<br><br>${sobeu ? `O Reino reconhece o seu <b>nível ${P.lv}</b>: você vai direto para a <b>${f}ª evolução, ${E.forma[f]}</b>, com todos os poderes até aqui.<br>` : ''}🎖️ Título <b>« Fundador do Reino »</b><br>🔥 Aura <b>Brasas do Fundador</b> (só os fundadores têm)`,
      [{ label: sobeu ? `✨ Receber e virar ${E.forma[f]}` : '✨ Receber o presente', fn: () => recebe(f) }, { label: 'Daqui a pouco', fn: () => { adia = time + 180; } }]);
  }
  let adia = 0;
  function recebe(f) {
    if (P.fundador) return; const de = fase(), E = eu();
    const troca = () => {
      P.fundador = 1; if (P.renasceu && (P.tier || 0) < 3 && P.lv >= 110) Renascer.desperta4();
      const d = Math.max(0, f - 4), n = d - Math.min(d, P.degrau || 0); if (n > 0) { P.degrau = d; ganhos(n); } if ((P.tier || 0) < 3 && f > base()) P.formaMin = f; P.prova = null;
      if (fase() >= 10) golpeNaBarra();
      visuais(); if (typeof Cos !== 'undefined') { Cos.ganhar('titulo', 'fundador'); Cos.ganhar('aura', 'fundador'); }
      refreshSkills(); buildHotbar(); P.hp = stats.maxHp(); P.sp = stats.maxSp(); rebuildAvatar(); try { save(); } catch (e) { }
    };
    if (f > de) Formas.cena(P.cls, f, troca, E.forma[f], E.poder[f], PODER[f]); else troca();
    setTimeout(() => { log(`🎖️ <b>${P.name}</b> é <b>Fundador do Reino</b>!${f > de ? ` Evoluiu direto para <b>${E.forma[f]}</b> (${f}ª evolução).` : ''} Obrigado por jogar desde o começo.`, 'gold');
      if (typeof Anuncio !== 'undefined' && Anuncio.global) Anuncio.global({ ic: '🎖️', cor: 'ouro', tag: 'FUNDADOR DO REINO', titulo: `${P.name} agora é ${E.forma[f]}!`, sub: 'Testou este mundo desde o primeiro dia.', seg: 12 }); }, f > de ? 5200 : 300);
    if (f > de) setTimeout(() => { if (!dialogOpen && !P.dead) painel(); }, 11500);   /* mostra tudo o que ele ganhou */
  }
  setInterval(() => { if (typeof running === 'undefined' || !running || window.CARREGA3D) return; if (P.fundador) { if (!visuais.ok) { visuais.ok = 1; visuais(); } return; }
    if (!fundando() || time < Math.max(adia, 12) || dialogOpen || P.dead || inTower(P.z) || Formas.emCena() || document.querySelector('.win:not(.hidden):not(#status):not(#quest):not(#chat)')) return; adia = time + 60; presente(); }, 2500);

  // ---------------- 🐉 botão Evoluções no menu de cima (com bolinha quando dá para evoluir)
  { const m = $('menu'), ref = $('btn-skill'); if (m && !$('btn-evo')) { const b = document.createElement('button'); b.id = 'btn-evo'; b.title = 'Evoluções'; b.textContent = '🐉'; b.onclick = e => { e.stopPropagation(); Audio8.sfx('click'); if (win && !win.classList.contains('hidden')) win.classList.add('hidden'); else painel(); }; m.insertBefore(b, ref ? ref.nextSibling : m.firstChild);
      setInterval(() => { if (typeof running === 'undefined' || !running) return; const c = Evo.card(); b.classList.toggle('badge', !!c && c.k !== 'hunt'); for (const h of ['thornox', 'lyra', 'seraphyne', 'erya', 'mae']) b.classList.toggle('h-' + h, P.cls === h); }, 2000); } }

  // ---------------- os poderes no combate (o game3d.js chama)
  const S = { alvo: null, n: 0, t: 0, golpes: 0, trava: false, volta: 0, devT: 0, cargas: 2 };
  /* multiplica o dano que você causa (marca, sede, terrível) */
  function dano(m, base) {
    if (S.trava) return base; let k = 1; const f = fase(); if (f >= 1) { if ((m.marcaT || 0) > time) k *= 1.06; m.marcaT = time + 6; } if (f >= 4) { if (S.alvo === m && time - S.t < 5) S.n = Math.min(6, S.n + 1); else { S.alvo = m; S.n = 0; } S.t = time; k *= 1 + S.n * .02; } if (f >= 9 && P.hp < stats.maxHp() * .35) k *= 1.25; return base * k;
  }
  /* depois do golpe: ferida nos críticos e lascas a cada 5 */
  function golpeou(m, base, crit) {
    if (S.trava) return; const f = fase(); if (f >= 5 && crit && !m.dead) poison(m, stats.atk() * .35, 3);
    if (f >= 7 && ++S.golpes >= 5) { S.golpes = 0; const L = mobs.filter(q => !q.dead && !q.invul && Math.hypot(q.x - m.x, q.z - m.z) < 8).sort((a, b) => (a === m ? 1 : 0) - (b === m ? 1 : 0) || Math.hypot(a.x - m.x, a.z - m.z) - Math.hypot(b.x - m.x, b.z - m.z)).slice(0, 3); L.forEach((q, i) => setTimeout(() => { if (q.dead || P.dead) return; const de = new THREE.Vector3(P.x + Math.sin(P.face + 2 + i * 1.1) * .7, P.y + 1.7, P.z + Math.cos(P.face + 2 + i * 1.1) * .7); shoot(de, q, cor(), true, t => { S.trava = true; try { dmgMob(t, base * .6, false, true, cor()); } finally { S.trava = false; } }); }, i * 90)); }
  }
  const cor = () => Formas.tem(P.cls) ? Formas.info(P.cls, fase()).asa : eu().cor;
  /* te acertaram: devolve um pouco */
  function levou(m, dmg) { if (!tem(3) || !m || m.dead || m.isPeer || m.invul || time < S.devT) return; S.devT = time + .3; S.trava = true; try { dmgMob(m, dmg * .12 + Math.max(stats.atk(), CLS().magic ? stats.matk() : 0) * .55, false, true, cor()); } finally { S.trava = false; } }
  /* a ferida passa para os vizinhos quando o alvo cai */
  function caiu(m) { if (!tem(5) || !m.dot || !(m.dot.t > 0)) return; for (const q of mobs.filter(q => !q.dead && q !== m && Math.hypot(q.x - m.x, q.z - m.z) < 7).slice(0, 3)) { poison(q, m.dot.dps, 3); burst(new THREE.Vector3(q.x, groundY(q.x, q.z) + 1, q.z), cor(), 8, 3, .5); } }
  /* golpe fatal: segura uma vez a cada 2 minutos */
  function segura() { if (!tem(6) || time < S.volta) return false; S.volta = time + 120; P.hp = Math.max(1, Math.round(stats.maxHp() * .03)); P.dead = false; P.protT = time + 3; banner('✊ ' + eu().poder[6].toUpperCase()); log(`✊ <b>${eu().poder[6]}</b>: você não caiu. <small>(de novo em 2 min)</small>`, 'gold'); Audio8.sfx('boom'); if (typeof VFX !== 'undefined') { VFX.pillar(P.x, P.z, 1.6, 9, cor(), 1.2, true, 1); VFX.wave(P.x, P.z, 5, cor(), .7); } return true; }
  const aspd = () => tem(9) && P.hp < stats.maxHp() * .35 ? 1 / 1.15 : 1, vel = () => tem(8) ? 1.05 : 1;
  /* esquiva planando: duas seguidas, mais longas */
  function esquiva() { if (!tem(8)) return false; if (P.dead || dialogOpen) return true; if (S.cargas <= 0) return true; S.cargas--; if (S.cargas === 0) S.recarga = time + 1.5; else if (!S.recarga || S.recarga < time) S.recarga = time + 1.5; P.dashT = .36; P.planaT = .5; P.dashCd = .12; P.sit = false; Som.toca('corre', { vol: .9, tom: .8 }); return true; }
  function update(dt) { if (prev && time > prev.ate) { prev = null; rebuildAvatar(); } if (S.cargas < 2 && time > (S.recarga || 0)) { S.cargas++; S.recarga = time + 1.5; } P.planaT = Math.max(0, (P.planaT || 0) - dt); }

  // ---------------- o golpe do último degrau entra na árvore de habilidades de cada herói
  for (const [cls, h] of Object.entries(H)) if (typeof EXTRA_SKILLS !== 'undefined') (EXTRA_SKILLS[cls] = EXTRA_SKILLS[cls] || []).push({ id: 'soberano_' + cls, name: h.golpe[0], icon: h.golpe[1], tier: 3, fase: 10, lv: 300, sp: 120, cd: 60, type: 'nova', r: 13, mult: 16, stun: 2.5, magic: !!CLASSES[cls].magic, color: h.golpe[2], soberano: true, desc: h.golpe[3] + ' Só na última forma.' });

  // ---------------- encaixe no Vigia Morvan, no aviso ⭐ e na contagem de abates (evolucao.js e renascer.js)
  { const t0 = Evo.talk, c0 = Evo.card, g0 = Evo.target, k0 = Evo.onKill; talkClasse = t0; const d0 = Evo.diario; Evo.diario = () => { const f = prox(); return f && P.prova && P.prova.f === f ? { title: Q[f].t, txt: `Cumpra a provação do Vigia Morvan e evolua para ${eu().forma[f]}. ${PODER[f].replace(/<[^>]+>/g, '')}`, L: tarefas(f) } : d0(); }; Evo.talk = n => talk(n) || t0(n); Evo.card = () => card() || c0(); const m0 = Evo.mark; Evo.mark = () => { const c = card(); return c ? c.k === 'done' ? '?:#c27aff' : c.k === 'go' ? '!:#c27aff' : '!:#8a7aa8' : m0(); }; Evo.onKill = m => { k0(m); onKill(m); };
    Evo.target = () => { const c = card(); if (!c) return g0(); if (c.k === 'go' || c.k === 'done') { const n = NPCS.find(n => n.id === 'watch'); return { x: n.x, z: n.z, name: 'Vigia Morvan' }; } return ir(); }; }
  return { corpo, previa, presente, botao, fase, tem, H, PODER, NV, Q, QUANDO, prox, prog, talk, card, ir, painel, ateMorvan, sobe, dano, golpeou, levou, caiu, segura, aspd, vel, esquiva, update, cor, S, forma: (f = fase()) => eu().forma[f], poder: f => eu().poder[f] };
})();
