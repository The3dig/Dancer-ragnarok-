// =====================================================================
//  🗓️ Agenda de eventos (28/12, pedido do Rone: "Vc precisa criar uma agenda de eventos", com "os eventos da guild q acontecem todos os dias").
//  Botão do relógio, na barra de cima. Três abas:
//    · Agora  : o que está acontecendo, o que vem a seguir e quanto falta, e o que acontece a toda hora
//    · Semana : os sete dias lado a lado, com a hora de cada evento; tocar num deles mostra onde é, como chegar e o que se faz
//    · Guilda : dia por dia, o que a guilda tem para fazer junto
//
//  NENHUM horário mora aqui. Cada evento diz os seus, na função ocasioes(de, até) do próprio arquivo, que devolve
//  { t0, t1 } no relógio do aparelho. Trocou a hora lá, a agenda muda sozinha. Evento novo: escrever a ocasioes() dele
//  e pôr uma linha em TIPOS. Eventos com a hora do servidor mandam também m0 (a hora marcada) e brasilia: true.
//  Teste: scripts/teste/agenda.js (confere, minuto a minuto, se a agenda bate com o que cada evento faz).
// =====================================================================
'use strict';
const Agenda = (() => {
  const DIA = 864e5, MIN = 60e3, BR = 3 * 3600e3, B = () => window.GAME_BASE || '';
  const SEM = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'], CURTO = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
  const dois = n => String(n).padStart(2, '0'), esc = t => String(t || '').replace(/[<>&"]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[c]));
  const semEmoji = t => String(t).replace(/^[^\p{L}\d]+/u, ''), maiuscula = t => t ? t[0].toUpperCase() + t.slice(1) : '';
  const img = n => `<img src="${B()}arte/${n.includes('/') ? n : 'ui/' + n}.webp" alt="">`;
  const zona = z => { try { return ZONES[z].name; } catch (e) { return ''; } };
  const temGuilda = () => typeof Guilda !== 'undefined' && !!Guilda.minha();

  // ---------------- como chegar em cada lugar
  const avisa = t => { fechar(); log(t, 'sys'); };
  const preso = nome => { if (!inTower(P.z) || (typeof Central !== 'undefined' && Central && Central.noLimiar())) return false; avisa(`🧭 Saia daqui primeiro. Depois toque de novo em <b>Ir para lá</b>, na agenda, para chegar até <b>${nome}</b>.`); return true; };
  function anda(x, z, nome) {
    if (P.dead) return; if (inTower(P.z)) return avisa(`🧭 Saia daqui primeiro. Depois toque de novo em <b>Ir para lá</b>, na agenda, para chegar até <b>${nome}</b>.`);
    fechar(); P.caca = null; P.qGo = { x, z, name: nome }; if (typeof autoStart === 'function') autoStart(); log(`🧭 Indo até <b>${nome}</b>.`, 'sys');
  }
  const npc = id => NPCS.find(n => n.id === id);

  // ---------------- os eventos. g: guilda, mundo (chefes e batalhas de todos), vila (o dia inteiro), hora (toda hora)
  const FAZ_CASTELO = { monstros: 'Invasores entram em ondas. Cada onda vencida vale 1 ponto, e a cada 5 vem o capitão deles, que vale 3.', chefe: 'O Campeão Sombrio invade o saguão, e a guilda inteira enfrenta o mesmo chefe, cada um no seu nível. A luta vale ponto, e a queda dele vale 12.', baus: 'Sempre há 6 baús escondidos pelas salas: abriu um, nasce outro. O baú vale 2 pontos, o nobre vale 4, e o mímico morde, mas vale 3.',
    pvp: 'Duelo entre os membros, todos com a mesma força. São 3 rodadas, e cada derrubada vale 2 pontos. Sozinho, você duela com as Armaduras Vivas.', bonecos: 'Um boneco do arsenal acende por vez. Corra até ele e bata até a luz quebrar: cada um vale 1 ponto, e o boneco MVP vale 3.' };
  const TIPOS = {
    castelo: { g: 'guilda', de: () => typeof Castelo !== 'undefined' && Castelo, monta: o => { const n = semEmoji(Castelo.NOME[o.tipo]); return { nome: n, curto: n.replace(/ \(PvP\)/, ''), img: Castelo.IMG[o.tipo] || 'btn_guild', onde: 'Castelo da Guilda', rep: `Toda ${SEM[new Date(o.t0).getDay()]}`,
      como: temGuilda() ? 'O botão abaixo leva direto para dentro do castelo.' : 'Só quem é de uma guilda entra no castelo.', faz: FAZ_CASTELO[o.tipo] || maiuscula(Castelo.DESC[o.tipo]) + '.', mais: 'A cada 5 pontos na noite, um prêmio, até 6. O último traz um Emblema do Campeão. Os pontos também viram XP para a guilda.', irTxt: temGuilda() ? 'Entrar no castelo' : 'Ver as guildas', ir: () => { fechar(); if (temGuilda()) Castelo.entrar(); else Guilda.abrir(true); } }; } },
    guerra: { g: 'guilda', de: () => typeof Guerra !== 'undefined' && Guerra, monta: () => ({ nome: 'Guerra de Guildas', img: Guerra.IMG, onde: 'Fortaleza das Bandeiras', rep: 'Toda semana', como: 'Fale com o Comandante Varek, ao sul da praça de Solmira. Só entra quem é de uma guilda.',
      faz: 'As guildas disputam o Coração da Fortaleza. Quanto mais gente entra, mais ele aguenta, e todo nível ajuda. A guilda que mais bater até ele cair ganha +10% de XP e de drop até a guerra seguinte.', mais: 'Quem luta ganha 5 prêmios pelo caminho e mais um no fim. Derrubar alguém de outra guilda vale 20 segundos no Coração, e cair não custa nada.', irTxt: 'Ir até o Varek', ir: () => { const n = npc('guerra'); if (n) anda(n.x, n.z + 2.5, 'o Comandante Varek'); } }) },
    devorador: { g: 'mundo', de: () => typeof Devorador !== 'undefined' && Devorador, monta: o => ({ nome: Devorador.NOME, curto: 'Devorador', img: 'ic_noite', onde: o.lugar[0], rep: 'Todo dia', como: 'O botão abaixo leva você até o lugar.',
      faz: 'O céu fica vermelho e ele pousa num mapa aberto. A vida dele é uma só para o Reino inteiro, e ele se ajusta ao seu nível: todo mundo pode bater. Toque nas três memórias azuis para abrir a carapaça.', ir: () => anda(o.lugar[1], o.lugar[2], o.lugar[0]) }) },
    silencio: { g: 'mundo', de: () => typeof Kvx !== 'undefined' && Kvx, monta: () => ({ nome: 'O Primeiro Silêncio', curto: 'Primeiro Silêncio', img: 'btn_silencio', onde: 'Topo da Torre do Cisma', rep: 'Toda semana', como: 'A Torre fica na Cidadela do Cisma. São 90 andares, com um ponto de retorno a cada 10: comece a subir antes.',
      faz: 'É o grande chefe da semana. Ele fica do seu nível, então todo mundo pode bater, e com mais gente cai bem mais depressa. É dele que vem a Lágrima do Soberano.', ir: () => anda(TOWER.x, TOWER.z + 14, 'a Torre do Cisma') }) },
    invasao: { g: 'mundo', de: () => typeof CarmesimInvasao !== 'undefined' && CarmesimInvasao, monta: () => ({ nome: 'Invasão da fortaleza', img: 'selo_dg_carmesim', onde: 'Abismo Carmesim', rep: 'Toda semana', como: 'Entre pelo portal vermelho, no Limiar. O botão abaixo leva até lá.',
      faz: 'O Reino inteiro junto contra os 200 guardas: primeiro a guarda, depois o portão e por último o Comandante. Vale para qualquer nível, e quem cai não perde nada.', ir: () => { if (P.dead || preso('o Abismo Carmesim')) return; fechar(); Central.porta('carmesim'); } }) },
    faccoes: { g: 'mundo', de: () => typeof Faccoes !== 'undefined' && Faccoes, monta: o => { const l = Faccoes.lado(); return { nome: 'Batalha das Facções', img: 'dg_guerra', onde: 'Arena das Facções', rep: 'A cada duas semanas', como: 'Fica no Limiar: da Central das Masmorras, siga a ponte ao sul.',
      faz: `Luz contra Escuridão, cada lado com o seu protetor gigante.${l ? ` Você luta pela <b>${Faccoes.NOME[l]}</b>.` : ''} Quem somou mais pontos no ciclo entra com o protetor mais forte.`, mais: `Os pontos deste ciclo param de contar às ${hora(o.t0 - (o.m0 - o.fimPontos), o)} do mesmo dia.`,
      ir: () => { if (P.dead || preso('a Arena das Facções')) return; const q = Central.portas().find(p => p.id === 'facc'); if (!q) return; fechar(); if (!Central.noLimiar()) Central.ir(); P.qGo = { x: q.px, z: q.pz, name: q.nome, clique: true }; if (typeof autoStart === 'function') autoStart(true); } }; } },
    verme: { g: 'mundo', de: () => typeof Verme !== 'undefined' && Verme, monta: () => ({ nome: 'Verme Colossal', img: 'ic_verme', onde: 'Fundo do Abismo do Cisma', rep: 'A cada duas semanas', como: 'Desça pela Cratera do Cisma, perto de Solmira. São 30 andares: comece antes.',
      faz: 'Ele sai de um dos 8 buracos, ataca e mergulha. Debaixo da terra nada o acerta: corra para o círculo vermelho, onde ele vai sair. Ele fica do seu nível, e com mais gente cai bem mais depressa.', ir: () => anda(LAIR.x, LAIR.z + 8, 'a Cratera do Cisma') }) },
    festa: { g: 'vila', dia: 1, de: () => typeof Festas !== 'undefined' && { ocasioes: porDia }, monta: o => { const d = new Date(o.t0).getDay(), f = Festas.lista[d], [n, N] = Festas.prog(); return { nome: f.nome, img: (typeof Presenca !== 'undefined' && Presenca.FEST_IMG[d]) || 'ic_presente', onde: zona(f.z), rep: `Toda ${SEM[d]}`, como: `${maiuscula(f.o)} ficam pela vila, com um anel de luz no chão.`,
      faz: `${f.txt} Cada um dá um presente, e achar os ${N} dá o prêmio do dia.`, mais: o.hoje ? `Você já achou ${n} de ${N} hoje.` : '', conta: o.hoje ? `${n} de ${N}` : '', ir: o.hoje ? () => { const c = f.c(); anda(c.x, c.z, zona(f.z)); } : null }; } },
    morbio: { g: 'vila', dia: 1, de: () => typeof Catacumba !== 'undefined' && Catacumba && { ocasioes: porDia }, monta: o => { const q = Catacumba.DIAS_MORBIO[new Date(o.t0).getDay()]; return { nome: 'Mórbio, o Coveiro', curto: 'Mórbio: ' + ({ vigilia: 'Vigília' }[q[0]] || maiuscula(q[0])), img: 'ic_lanterna', onde: q[1], rep: 'Todo dia, cada dia numa cidade', como: 'Fica perto do Guia de Viagem da cidade: procure a lanterna verde.',
      faz: 'Ele abre a passagem para as Catacumbas (nível 110 para cima) e troca os triângulos por peças, uma por semana.', ir: o.hoje ? () => { const c = Catacumba.hoje(); anda(c.x, c.z, 'o Mórbio'); } : null }; } },
    surpresa: { g: 'hora', de: () => typeof Eventos !== 'undefined' && Eventos, monta: o => { const on = o.t0 <= Date.now(), lug = on && (o.tipo === 'invasao' || o.tipo === 'mercador'); return { nome: on ? semEmoji(Eventos.NOMES[o.tipo]) : 'Evento surpresa', img: { dourada: 'ic_faisca', invasao: 'ic_espadas', estrelas: 'ic_galaxia', mercador: 'btn_shop' }[on ? o.tipo : 'dourada'], onde: lug ? o.cid.n : on ? 'Em todo o Reino' : 'Só se descobre na hora', rep: 'Toda hora',
      como: lug ? 'O botão abaixo leva você até a praça.' : 'Não precisa ir a lugar nenhum: basta estar jogando.', faz: on ? maiuscula(Eventos.DESC(o)) : 'Pode ser Hora Dourada, Invasão, Chuva de Estrelas ou o Mercador Raro. O sorteio é igual para todo mundo.', ir: lug ? () => anda(o.cid.c.x, o.cid.c.z + 4, o.cid.n) : null }; } },
    campo: { g: 'hora', de: () => typeof Chefes !== 'undefined' && Chefes, monta: o => ({ nome: o.B.name, img: 'btn_mvp', onde: maiuscula(o.B.where.replace(/^(na|no|nas|nos) /, '')), sub: 'Chefe de campo, ' + o.B.where, rep: 'A cada duas horas, em rodízio com outros três', como: 'O botão abaixo leva você até o lugar.', faz: 'Chefe de campo. Ele fica do seu nível, todo mundo pode bater, e com mais gente cai mais depressa. Quem lutar pelo menos 8 segundos ganha o prêmio.', ir: () => anda(o.spot[0], o.spot[1], o.B.name) }) },
  };
  function porDia(a, b) { const L = []; for (const d = new Date(a); d.setHours(0, 0, 0, 0), +d < b; d.setDate(d.getDate() + 1)) { const f = new Date(d); f.setDate(f.getDate() + 1); L.push({ t0: +d, t1: +f, hoje: d.toDateString() === new Date().toDateString() }); } return L; }

  /* tudo o que acontece entre dois instantes, em ordem. quais: só estes tipos */
  function lista(a, b, quais) {
    const L = [], n = Date.now();
    for (const [k, T] of Object.entries(TIPOS)) { if (quais && !quais.includes(k)) continue; const M = T.de(); if (!M || !M.ocasioes) continue;
      let R; try { R = M.ocasioes(a, b); } catch (e) { console.warn('agenda', k, e); continue; }
      for (const o of R) { const x = { ...o, k, g: T.g, dia: T.dia, id: k + '|' + o.t0, on: o.t0 <= n && n < o.t1 && !o.caiu, foi: o.t1 <= n || !!o.caiu }; try { L.push(Object.assign(x, T.monta(x))); } catch (e) { console.warn('agenda', k, e); } } }
    return L.sort((p, q) => p.t0 - q.t0 || p.t1 - q.t1);
  }
  const MARCADOS = Object.keys(TIPOS).filter(k => TIPOS[k].g === 'guilda' || TIPOS[k].g === 'mundo'), HORA = Object.keys(TIPOS).filter(k => TIPOS[k].g === 'hora'), VILA = Object.keys(TIPOS).filter(k => TIPOS[k].dia);

  // ---------------- datas e horas por escrito
  const hm = d => d.getHours() + 'h' + (d.getMinutes() ? dois(d.getMinutes()) : '');
  /* a hora marcada, no fuso do aparelho; com o relógio do aparelho uns minutos errado, continua escrita redonda (quem conta certo é o "falta") */
  const marco = (t, o) => new Date(o && o.m0 ? t - o.t0 + o.m0 : t), hora = (t, o) => hm(marco(t, o));
  const foraBR = () => new Date().getTimezoneOffset() !== 180, emBR = o => { if (!o.brasilia || !foraBR()) return ''; const d = new Date(o.m0 - BR); return ` <small>(${d.getUTCHours()}h${d.getUTCMinutes() ? dois(d.getUTCMinutes()) : ''} em Brasília)</small>`; };
  const meiaNoite = (n = 0) => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + n); return +d; };
  function quandoDia(t) { return t < meiaNoite(0) ? 'desde ontem' : t < meiaNoite(1) ? 'hoje' : t < meiaNoite(2) ? 'amanhã' : `${SEM[new Date(t).getDay()]}, ${new Date(t).getDate()}/${new Date(t).getMonth() + 1}`; }
  function falta(ms) { const m = Math.ceil(ms / MIN), h = Math.floor(m / 60), d = Math.floor(h / 24); return m <= 1 ? '1 min' : m < 60 ? `${m} min` : h < 24 ? `${h}h${m % 60 ? ' ' + m % 60 + 'min' : ''}` : `${d} dia${d > 1 ? 's' : ''}${h % 24 ? ` e ${h % 24}h` : ''}`; }
  function dura(o) { const m = Math.round((o.t1 - o.t0) / MIN); return m % 60 ? m > 60 ? `${Math.floor(m / 60)}h${dois(m % 60)}` : `${m} minutos` : m === 60 ? '1 hora' : `${m / 60} horas`; }
  const horario = o => o.dia ? 'O dia inteiro' : `das ${hora(o.t0, o)} às ${hora(o.t1, o)}`;

  // ---------------- a janela
  let aba = 'agora', det = null, rel = null;
  const ABAS = [['agora', 'btn_agenda', 'Agora'], ['semana', 'ic_relogio', 'Semana'], ['guilda', 'btn_guild', 'Guilda']];
  const selo = o => o.g === 'guilda' ? '<i class="ag-gd">da guilda</i>' : '';
  const cartao = (o, quando) => `<button class="ag-l g-${o.g}${o.on ? ' on' : ''}" data-ev="${o.id}">${img(o.img)}<span class="ag-tx"><b>${o.nome}</b><small>${o.sub || o.onde}</small>${selo(o)}</span><span class="ag-qd">${quando}</span></button>`;
  const acaba = o => `<b class="ag-vivo">AGORA</b><small>acaba em ${falta(o.t1 - Date.now())}</small>`, vem = o => `<b>${falta(o.t0 - Date.now())}</b><small>${quandoDia(marco(o.t0, o).getTime())}, ${hora(o.t0, o)}</small>`;

  function pagAgora() {
    const n = Date.now(), M = lista(n, n + 15 * DIA, MARCADOS), on = M.filter(o => o.on), caiu = M.filter(o => o.caiu && o.t0 <= n), prox = M.filter((o, i) => o.t0 > n && !M.some((q, j) => j < i && q.k === o.k && q.t0 > n)), H = lista(n, n + 2 * 3600e3, HORA), V = lista(n, n + 1, VILA);
    const hr = HORA.map(k => H.find(o => o.k === k)).filter(Boolean);
    return `<div class="ag-dois"><section class="pd-r">${Padrao.faixa('btn_agenda', 'Acontecendo agora')}${on.map(o => cartao(o, acaba(o))).join('')}${caiu.map(o => `<div class="ag-vz">✅ <b>${o.nome}</b> já caiu desta vez.</div>`).join('')}${on.length || caiu.length ? '' : prox[0] ? `<div class="ag-vz">Nenhum evento de hora marcada neste momento.<br>O próximo é <b>${prox[0].nome}</b>, em <b>${falta(prox[0].t0 - n)}</b>.</div>` : ''}
        ${Padrao.faixa('tj_sol', 'Hoje, o dia inteiro')}${V.map(o => cartao(o, o.conta ? `<b>${o.conta}</b><small>achados</small>` : '<small>até a meia-noite</small>')).join('')}
        ${Padrao.faixa('ic_ciclo', 'Toda hora')}${hr.map(o => cartao(o, o.on ? acaba(o) : `<b>${falta(o.t0 - n)}</b><small>às ${hora(o.t0, o)}</small>`)).join('')}</section>
      <section class="pd-r">${Padrao.faixa('ic_relogio', 'A seguir')}${prox.map(o => cartao(o, vem(o))).join('')}</section></div>`;
  }
  function pagSemana() {
    const L = lista(meiaNoite(0), meiaNoite(7), MARCADOS), V = lista(meiaNoite(0), meiaNoite(7), VILA); let h = '';
    for (let i = 0; i < 7; i++) { const a = meiaNoite(i), b = meiaNoite(i + 1), d = new Date(a), no = o => { const t = marco(o.t0, o).getTime(); return t >= a && t < b; };
      h += `<div class="ag-dia${i ? '' : ' hoje'}"><div class="ag-dt"><b>${i ? CURTO[d.getDay()] : 'hoje'}</b><small>${i ? '' : CURTO[d.getDay()] + ' '}${d.getDate()}/${d.getMonth() + 1}</small></div>
        ${L.filter(no).map(o => `<button class="ag-ev g-${o.g}${o.on ? ' on' : ''}${o.foi ? ' foi' : ''}" data-ev="${o.id}"><span>${img(o.img)}<b>${hora(o.t0, o)}</b></span><em>${o.curto || o.nome}</em></button>`).join('')}
        <div class="ag-pe">${V.filter(o => o.t0 === a).map(o => `<button class="ag-ev g-vila" data-ev="${o.id}"><em>${o.curto || o.nome}</em></button>`).join('')}</div></div>`; }
    return `<div class="ag-leg"><span class="g-guilda">da guilda</span><span class="g-mundo">de todo o Reino</span><span class="g-vila">o dia inteiro</span><em>Toque num evento para ver onde é e o que se faz.</em></div><div class="ag-sem pd-r">${h}</div>`;
  }
  function pagGuilda() {
    const n = Date.now(), G = Object.keys(TIPOS).filter(k => TIPOS[k].g === 'guilda'), L = lista(meiaNoite(0), meiaNoite(7), G), M = lista(meiaNoite(0), meiaNoite(7), ['silencio', 'invasao']), on = L.find(o => o.on), px = on || L.find(o => o.t0 > n), I = temGuilda() && Guilda.info ? Guilda.info() : null; let h = '';
    for (let i = 0; i < 7; i++) { const a = meiaNoite(i), b = meiaNoite(i + 1), d = new Date(a), E = L.filter(o => o.t0 >= a && o.t0 < b), J = E.length ? [] : M.filter(o => { const t = marco(o.t0, o).getTime(); return t >= a && t < b; });
      const cab = `<span class="ag-gdia"><b>${i ? maiuscula(SEM[d.getDay()]) : 'Hoje'}</b><small>${i ? '' : CURTO[d.getDay()] + ', '}${d.getDate()}/${d.getMonth() + 1}</small></span>`;
      h += E.map(o => `<button class="ag-g${o.on ? ' on' : ''}${o.foi ? ' foi' : ''}${i ? '' : ' hoje'}" data-ev="${o.id}">${cab}<span class="ag-gh">${hora(o.t0, o)}<small>às ${hora(o.t1, o)}</small></span>${img(o.img)}<span class="ag-tx"><b>${o.nome}</b><small>${o.faz}</small></span></button>`).join('')
        || `<div class="ag-g livre${i ? '' : ' hoje'}">${cab}<span class="ag-tx"><b>Sem evento só da guilda</b><small>${J.length ? `É noite de ir junto: ${J.map(o => `<u data-ev="${o.id}">${o.nome}, às ${hora(o.t0, o)}</u>`).join(' e ')}.` : 'Dia livre para caçar junto.'}</small></span></div>`; }
    const lado = temGuilda() ? `<div class="ag-gc">${img('btn_guild')}<b>${esc(I ? I.nome : 'Sua guilda')}</b>${I && I.sigla ? `<small>[${esc(I.sigla)}]</small>` : ''}</div>
        ${px ? `<div class="ag-gp${on ? ' on' : ''}"><small>${on ? 'Acontecendo agora' : 'O próximo da guilda'}</small><b>${px.nome}</b><span>${on ? `acaba em ${falta(px.t1 - n)}` : `em ${falta(px.t0 - n)}`}</span><button class="pd-b" data-ir="${px.id}">${px.irTxt}</button></div>` : ''}
        ${typeof Castelo !== 'undefined' && Castelo.pontos ? `<div class="ag-gp"><small>Seus pontos no castelo hoje</small><b class="ag-num">${Castelo.pontos()}</b><span>a cada 5, um prêmio</span></div>` : ''}`
      : `<div class="ag-gc">${img('btn_guild')}<b>Você ainda não tem guilda</b></div><div class="ag-gp"><span>Estes eventos são só para quem é de uma guilda. Entre numa, ou crie a sua, e participe já na próxima noite.</span><button class="pd-b" data-guilda>Entrar ou criar guilda</button></div>`;
    return `<div class="ag-gui"><aside class="pd-r">${lado}</aside><section class="pd-r">${h}</section></div>`;
  }
  function detalhe() {
    if (!det) return ''; const [k, t] = det.split('|'), o = TIPOS[k] && lista(+t - 5 * MIN, +t + 5 * MIN, [k]).sort((a, b) => Math.abs(a.t0 - t) - Math.abs(b.t0 - t))[0]; if (!o) { det = null; return ''; } const n = Date.now();
    const st = o.caiu ? 'já caiu desta vez' : o.on ? o.dia ? 'é hoje' : `acontecendo agora, acaba em ${falta(o.t1 - n)}` : o.t0 > n ? `falta${/^(1 |1h)/.test(falta(o.t0 - n)) ? '' : 'm'} ${falta(o.t0 - n)}` : 'já acabou';
    return `<div class="ag-fun" data-volta><div class="ag-det g-${o.g}"><div class="ag-dc">${img(o.img)}<div><b>${o.nome}</b><small class="${o.on ? 'on' : ''}">${st}</small></div><button class="pd-x" data-volta aria-label="Voltar">✕</button></div>
      <div class="ag-dl"><i>Quando</i><span><b>${maiuscula(quandoDia(marco(o.t0, o).getTime()))}</b>, ${horario(o).replace(/^O/, 'o')}${o.dia ? '' : ` (${dura(o)})`}${emBR(o)}<br><small>${o.rep}</small></span><i>Onde</i><span><b>${o.onde}</b><br><small>${o.como}</small></span><i>O que se faz</i><span>${o.faz}${o.mais ? `<br><small>${o.mais}</small>` : ''}</span></div>
      <div class="ag-db">${o.ir ? `<button class="pd-b" data-ir="${o.id}">${o.irTxt || 'Ir para lá'}</button>` : ''}<button class="pd-b s" data-volta>Voltar</button></div></div></div>`;
  }
  function desenhar() {
    const w = janela(); if (w.classList.contains('hidden')) return; const d = new Date(), torto = typeof Net !== 'undefined' && Math.abs(Net.dif || 0) > 5 * MIN;
    /* na moldura escura com dourado (padrao.js); cada parte só é refeita quando muda: abrir um evento não pisca o resto da tela nem perde o lugar da rolagem */
    Padrao.janela(w, { icone: 'btn_agenda', titulo: 'Agenda', classe: 'ag-m0', topo: `<nav class="pd-as">${ABAS.map(([k, ic, nm]) => `<button data-aba="${k}" class="pd-a${aba === k ? ' on' : ''}">${Padrao.ic(ic)}${nm}</button>`).join('')}</nav><span class="pd-k"></span><span class="ag-rel">${SEM[d.getDay()]}, ${d.getDate()}/${d.getMonth() + 1}<b>${hm(d)}</b></span>`, corpo: [
      ['ag-aviso', torto ? `<div class="ag-torto">O relógio do seu aparelho está ${falta(Math.abs(Net.dif))} ${Net.dif > 0 ? 'adiantado' : 'atrasado'}. Acerte a hora dele para não perder os eventos.</div>` : ''],
      ['ag-corpo ag-' + aba, aba === 'semana' ? pagSemana() : aba === 'guilda' ? pagGuilda() : pagAgora()], ['ag-frente', detalhe()]] });
  }
  function acha(id) { const [k, t] = id.split('|'); return lista(+t - 1, +t + 1, [k]).find(o => o.id === id) || lista(+t - 5 * MIN, +t + 5 * MIN, [k])[0]; }
  function janela() {
    let w = document.getElementById('agendawin'); if (w) return w;
    w = document.createElement('div'); w.id = 'agendawin'; w.className = 'hidden'; document.body.appendChild(w);
    w.addEventListener('click', e => {
      const q = s => e.target.closest(s), a = q('[data-aba]'), i = q('[data-ir]'), v = q('[data-ev]');
      if (e.target === w || q('[data-fechar]')) { Audio8.sfx('click'); return fechar(); }
      if (i) { Audio8.sfx('click'); const o = acha(i.dataset.ir); if (o && o.ir) o.ir(); return; }
      if (q('[data-guilda]')) { Audio8.sfx('click'); fechar(); if (typeof Guilda !== 'undefined') Guilda.abrir(true); return; }
      if (e.target.matches('[data-volta]')) { Audio8.sfx('click'); det = null; return desenhar(); }
      if (a) { Audio8.sfx('click'); aba = a.dataset.aba; det = null; Padrao.zera(w); return desenhar(); }
      if (v) { Audio8.sfx('click'); det = v.dataset.ev; desenhar(); }
    });
    if (typeof JANELAS !== 'undefined' && !JANELAS.includes('agendawin')) JANELAS.push('agendawin');
    return w;
  }
  function fechar() { const w = document.getElementById('agendawin'); if (w) w.classList.add('hidden'); clearInterval(rel); rel = null; det = null; }
  function abrir(qual) {
    const w = janela(); if (typeof fecharJanelas === 'function') fecharJanelas('agendawin'); aba = ['agora', 'semana', 'guilda'].includes(qual) ? qual : 'agora'; det = null; w.classList.remove('hidden');
    if (typeof Faccoes !== 'undefined') Faccoes.buscar().then(() => desenhar());   /* o ciclo das facções vem do servidor */
    for (const o of vivos()) vistos.add(o.id); marca(); desenhar(); clearInterval(rel);
    rel = setInterval(() => { if (w.classList.contains('hidden')) { clearInterval(rel); rel = null; det = null; } else desenhar(); }, 1000);
  }

  // ---------------- o botão da barra: fica com o "!" enquanto um evento de hora marcada acontece e a pessoa ainda não olhou
  const vistos = new Set(), vivos = () => { const n = Date.now(); return lista(n, n + 1, MARCADOS).filter(o => o.on && (o.g !== 'guilda' || temGuilda())); };
  function marca() { const b = document.getElementById('btn-agenda'); if (b) b.classList.toggle('badge', vivos().some(o => !vistos.has(o.id))); }
  function init() {
    const m = document.getElementById('menu'); if (!m || document.getElementById('btn-agenda')) return;
    const b = document.createElement('button'); b.id = 'btn-agenda'; b.title = 'Agenda de eventos'; b.textContent = '🗓️'; b.onclick = e => { e.stopPropagation(); Audio8.sfx('click'); abrir(); };
    m.insertBefore(b, document.getElementById('btn-loja') || document.getElementById('btn-mais') || null);
    setInterval(() => { if (typeof running !== 'undefined' && running) try { marca(); } catch (e) { } }, 5000);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(init, 600)); else setTimeout(init, 600);
  /* em poucas palavras, para quem só mostra o evento (grupo_fins.js) */
  const quando = o => o.on ? 'agora' : `${quandoDia(o.t0)}, ${hora(o.t0, o)}`;
  return { abrir, fechar, lista, TIPOS, falta, quando };
})();
