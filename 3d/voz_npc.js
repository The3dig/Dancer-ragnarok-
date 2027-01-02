// =====================================================================
//  🗣️ A voz dos NPCs (31/12). O Rone: "dar voz aos npc que nem o marvin das quest de classe", "uma fala pra cada evolução, uma frase de
//  sabedoria pra começar e quando termina ele dá uns parabéns do seu jeito" e "coloca voz no ferreiro".
//   - As falas estão em som/npc/<npc>_<fala>.mp3 e a lista, com o texto de cada uma, em som/npcs.js. As duas saem de scripts/som/voz_npc.py.
//   - A legenda da janela É o texto da lista: o que se lê é o que ele diz. Tocar na legenda faz ele repetir.
//   - Nada desce na entrada do jogo: cada fala só é buscada na hora. Sem internet, sem som ou com o volume em zero, fica só a legenda.
//   - Não cansa: a mesma fala não volta sozinha antes de FOLGA, fechar a janela cala, e o ferreiro só comenta um refino de vez em quando.
//   - Curandeiras e guias dividem uma voz (guias: uma de homem, uma de mulher), com o tom de cada pessoa em pessoa().
//  Terceira leva (o Rone: "Pode colocar as vozes de todos que acha"): quem está em GENTE fala sozinho, sem mexer na janela dele. O dialog() passa por
//  conversa(), que acha a pessoa pelo título, põe a fala no começo e tira do texto a frase que a voz já disse. Só na primeira janela de cada conversa.
//  NPC novo: gravar no voz_npc.py (falas oi1, oi2...) e pôr uma linha em GENTE. Fala num momento certo: VozNpc.abre('<npc>', '<fala>') no texto do dialog().
//  Os Amigos do Reino não têm voz de propósito: são gente de verdade.
// =====================================================================
'use strict';
const VozNpc = (() => {
  const LISTA = typeof VOZES_NPC !== 'undefined' ? VOZES_NPC : {}, FOLGA = 240, ATRASO = 2500;   /* s sem repetir sozinha; ms: a fala que demora mais que isso para descer não toca atrasada */
  const bufs = {}, dita = {}, vez = {}; let atual = null, forjaEm = -1e9;
  const seg = () => performance.now() / 1000, vol = () => typeof Som !== 'undefined' ? Som.cfg.e : .85, janela = () => { const d = document.getElementById('dialog'); return !!d && !d.classList.contains('hidden'); };
  const tem = (n, f) => !!(LISTA[n] && LISTA[n][f]), texto = (n, f) => tem(n, f) ? LISTA[n][f][1] : '';
  /* 'falta' → falta1, falta2...: cada vez a seguinte, só entre as que foram pedidas */
  function roda(n, L) { const k = n + L[0]; vez[k] = (vez[k] === undefined ? Math.floor(Math.random() * L.length) : vez[k] + 1) % L.length; return L[vez[k]]; }
  /* quem é a pessoa: a voz dela e o tom (sai do nome, sempre o mesmo) */
  const MULHER = /Nadira|Tessa|Ione|Tália|Sabel|Lúcia|Inês|Nara|Lume|Clara|Íris/, TOM = { 'Irmã Celina': 1, 'Eremita Odila': .95 };
  function pessoa(nome) { let h = 0; for (const c of nome) h = (h * 31 + c.charCodeAt(0)) % 997; return { v: /^Guia de Viagem/.test(nome) ? MULHER.test(nome) ? 'guia_m' : 'guia_h' : 'curandeira', tom: TOM[nome] || .97 + (h % 6) * .012 }; }
  function traz(k) { return bufs[k] || (bufs[k] = fetch((window.GAME_BASE || '') + 'som/npc/' + k + '.mp3').then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(b => new Promise((ok, no) => Audio8.ctx.decodeAudioData(b, ok, no))).catch(() => { delete bufs[k]; return null; })); }
  const pinta = () => document.querySelectorAll('[data-vz]').forEach(e => e.classList.toggle('falando', !!(atual && atual.s && atual.k === e.dataset.vz)));
  function solta(e) { if (atual !== e) return; atual = null; if (e.s && Audio8.volume && typeof Som !== 'undefined') Audio8.volume(Som.cfg.m); pinta(); }
  function cala() { const e = atual; if (!e) return; if (e.g) try { e.g.gain.setTargetAtTime(0, Audio8.ctx.currentTime, .07); e.s.stop(Audio8.ctx.currentTime + .4); } catch (x) { } solta(e); }
  /* o: janela = a fala é da conversa aberta (fechou, calou) · ja = o jogador tocou na legenda: toca mesmo que tenha acabado de ouvir */
  function diz(n, f, o = {}) {
    const k = n + '_' + f; if (!tem(n, f) || typeof Audio8 === 'undefined' || !Audio8.ctx || Audio8.ctx.state !== 'running' || vol() <= 0) return false;
    if (!o.ja && seg() - (dita[k] === undefined ? -1e9 : dita[k]) < (o.folga === undefined ? FOLGA : o.folga)) return false;
    cala(); const e = atual = { k, npc: n, janela: !!o.janela, s: null, g: null }, t0 = performance.now(); dita[k] = seg();
    traz(k).then(b => {
      if (atual !== e) return; if (!b || performance.now() - t0 > ATRASO || (e.janela && !janela())) { delete dita[k]; return solta(e); }
      const x = Audio8.ctx, s = x.createBufferSource(), g = x.createGain(); s.buffer = b; if (o.tom) s.playbackRate.value = o.tom; g.gain.value = 1.25 * vol(); s.connect(g); g.connect(Audio8.master); s.onended = () => solta(e); s.start(); e.s = s; e.g = g;
      if (Audio8.volume && typeof Som !== 'undefined') Audio8.volume(Som.cfg.m * .4); pinta();
    }); return true;
  }
  /* a legenda para o começo do texto do dialog(); a voz entra logo depois que a janela abre */
  function abre(n, f, o = {}) {
    if (Array.isArray(f)) f = roda(n, f); if (!tem(n, f)) return ''; setTimeout(() => { if (janela() && document.querySelector(`#dialog [data-vz="${n}_${f}"]`)) diz(n, f, { janela: true, ...o }); }, 60);
    return `<span class="vz" data-vz="${n}_${f}"${o.tom ? ` data-tom="${o.tom}"` : ''} role="button" aria-label="Ouvir de novo"><i>“${texto(n, f)}”</i><span class="vz-o"><b></b><b></b><b></b></span></span>`;
  }
  /* o Doran na forja: o que quebrou e o que ficou muito forte ele sempre comenta; o resto, no máximo a cada 25 s. Devolve o que ele disse */
  function forja(o) {
    const forte = o.res === 'quebrou' || (o.res === 'sucesso' && (o.desp !== undefined ? o.desp >= 5 : o.para >= 7)); if (!forte && seg() - forjaEm < 25) return '';
    const f = o.res === 'quebrou' ? 'quebrou1' : o.res === 'sucesso' ? roda('doran', ['certo1', 'certo2', 'certo3']) : roda('doran', ['falhou1', 'falhou2']); if (!tem('doran', f)) return '';
    forjaEm = seg(); setTimeout(() => diz('doran', f, { folga: 0 }), 420); return texto('doran', f);
  }
  /* 🗣️ quem fala sozinho. nome da janela: [voz, { fala: [o que sai do texto porque a voz já disse, o que entra no lugar, só quando o texto tem isto] }] */
  const N = '<b>[^<]*<\/b>', r = (a, b = '', so) => [new RegExp(a.replace(/@/g, N)), b, so], POC = r(' Poções fresquinhas\\.'), PEDE = /Tenho um pedido|Você voltou/;
  const GENTE = {
    'Vigia Morvan': ['morvan2', { oi1: r('Aquela é a <b>Torre do Cisma</b>\\. São <b>noventa andares</b> tomados pela Essência: ', 'Lá dentro: ', /Aquela é a <b>Torre/), oi2: [null, '', PEDE] }],
    'Mestra Odete': ['odete', { oi1: r(' A Essência está vazando[^<]*<br>', '<br>'), oi2: r('Cada cidade precisa de ajuda: fale com os moradores, leia', 'Leia') }],
    'Guarda Tobias': ['tobias', { oi1: r(' Os Campos Dourados começam aqui, a leste\\.'), oi2: r(' Cuidado com os <b>Ecos Famintos</b>: eles atacam quem chega perto!') }],
    'Anciã Zahra': ['zahra', { oi1: r('Nas ruínas ao sudeste daqui vaga a <b>Sentinela sem Rosto</b>, uma armadura vazia tomada pelo Vazio\\.<br>Ela', 'Ela vaga ao sudeste,') }],
    'Arlen, o Refugiado': ['arlen', { oi1: r(' Ninguém vem <i>para</i> cá, [^.]*\\. Todo mundo foge\\.'), oi2: r('Valdora caiu\\. As muralhas estão no chão, as torres queimam, e as', 'As') }],
    'Lira': ['lira', { oi1: r('<br>As árvores contam tudo\\. Algumas coisas continuam falando depois de morrer\\.'), oi2: r('— Essa pergunta é engraçada vindo de você, @\\.<br>') }],
    'Coveira Maren': ['maren', { oi1: r('Não responda às vozes, @\\. O vale se alimenta de lembranças: ele', 'Ele'), oi2: r('<br><small>Ao norte fica a Ponte dos Mortos[^<]*</small>') }],
    'Náufraga Ilene': ['ilene', { oi1: r('Você também caiu da ponte, @\\? '), oi2: r(' Onde não houver ponte, confie nos seus pés\\.') }],
    'Guardiã Ondina': ['ondina', { oi1: r('Devagar, @\\. Aqui cada poça de luz guarda a lembrança de alguém\\.<br>'), oi2: r('<br><small>Os potes nas minhas estantes[^<]*</small>') }],
    'Mercador Bento': ['bento', { oi1: POC }], 'Mercador Farid': ['farid'], 'Mercador Dravo': ['dravo'], 'Mascate Iara': ['iara'], 'Mascate Corvo': ['corvo'], 'Mascate Osvaldo': ['osvaldo'],
    'Mascate Teodoro': ['teodoro', { oi1: POC }], 'Mascate Tobias do Rio': ['tobias_rio', { oi1: POC }], 'Peixeiro Bené': ['bene'],
    'Fazendeira Dália': ['dalia', { oi1: r(' Os canteiros e o curral são seus: plante, crie e venda o que quiser\\.'), oi2: r(' Este é o Sítio de Solmira\\.') }],
    'Pregoeiro Anselmo': ['anselmo', { oi1: r('Dou-lhe uma! Ah, @, chegou na hora\\. '), oi2: r(': quanto mais difícil de conseguir, mais ela vale\\.', '.') }],
    'Comandante Varek': ['varek', { oi1: r(' Quem fizer mais estrago no Coração da Fortaleza manda nela a semana inteira\\.'), oi2: r('Só membros de guilda entram\\.') }],
    'Mestre Brakus': ['brakus', { oi1: r('A minha arena agora fica na <b>Central das Masmorras</b>, no Limiar\\.([^]*<small>)Quer ir\\? ', 'Ela está na <b>Central das Masmorras</b>.$1') }],
    'Estudiosa Ilka': ['ilka', { oi1: r('Debaixo de Solmira há um templo que ninguém conseguiu atravessar inteiro: o', 'É o'), oi2: r('<br><small>Quer ir\\? Eu abro a passagem\\.</small>') }],
    'Caçadora Ivanna': ['ivanna', { oi1: r('Eu caço nestes campos desde antes do Cisma\\. '), oi2: r('Mostre que aguenta o serviço e eu', 'Eu') }],
    'Arauto Vex': ['vex', { oi1: r('A Torre não perdoa\\. '), oi2: r(' Quem sobe e desce noventa andares[^<]*lembrado\\.') }],
    'Andarilho Teodor': ['teodor', { oi1: r('Eu me perdi nesta floresta há tantos anos que ela parou de tentar me matar\\. '), oi2: r(' Você ainda é interessante para ela\\.') }],
    'Vigia Severo': ['severo', { oi1: r('Faz trinta anos que eu vigio esse vale\\. Ninguém atravessa\\. '), oi2: r(' Ninguém atravessa\\.') }],
    'Vidente Oren': ['oren', { oi1: r('Eu caí da ponte há tanto tempo que esqueci de que lado fica o céu\\. Mas vejo', 'Mas eu vejo'), oi2: r(' Mas vejo o que ninguém vê\\.') }],
    'Velha Brígida': ['brigida', { oi1: r('Eu vi Valdora inteira, antes de virar cinza\\. '), oi2: r(' Traga o que restou dela e eu te conto como ela era\\.') }],
    'Pescador Zé do Mar': ['ze', { oi1: r(' Aqui em Cômodo ninguém tem pressa\\.'), oi2: r('Vai lá na ponta do píer e joga a linha: sardinha', 'Aqui dá sardinha') }],
    'Faroleira Rosa': ['rosa', { oi1: r('Esse farol nunca apagou, @\\. Nem no dia do Cisma\\. '), oi2: r(' Daqui de cima dá para ver o mar inteiro… e às vezes', ' Às vezes aparecem') }],
    'Mórbio, o Coveiro': ['morbio', { oi1: r('Shhh… ouviu\\? São eles, @\\. ') }],
    'Pregoeiro Tácio': ['tacio', { oi1: r('<b>Respeitável público!</b> Chegue mais, [^!]*, chegue mais! '), oi2: r(' Aqui não basta braço forte: é @!') }],
    'Pregoeira Belmira': ['belmira', { oi1: r('<b>Senhoras e senhores!</b> Venha ver, [^!]*, venha ver! '), oi2: r(': quanto mais difícil, maior o saque!', '.') }],
    'Pregoeiro Gaspar': ['gaspar', { oi1: r('<b>Atenção, atenção!</b> O maior espetáculo do Limiar, [^!]*! '), oi2: r(' Aqui <b>ninguém perde nada</b> além do orgulho: caiu, volta', ' Caiu, volta') }],
    'Pregoeiro Bertoldo': ['bertoldo', { oi1: r('<b>Venha, venha, [^<]*</b> ') }],
    'Sineira Odália': ['odalia', { oi1: r(' O sétimo nunca parou de tocar: quem', ' Quem'), oi2: r(' O sétimo nunca parou de tocar: quem ouve a badalada fora do silêncio cai\\.', ' O sétimo nunca parou de tocar.') }],
    'Cinzeiro Brás': ['bras', { oi1: r('A cidade que o Vazio queimou ainda arde\\. '), oi2: r(' A cinza dela gruda na pele e sufoca: só', ' Só') }],
    'Arauto Severino': ['severino', { oi1: r('No fundo da última fenda está o trono vazio onde', 'Foi nele que'), oi2: r(' O que restou dele ainda governa ali, e a', ' A') }],
    'Cronista Ilda': ['ilda', { oi1: r(' Eu guardo os capítulos do segundo livro, <i>O Reino da Escolha</i>\\.', ' Ele se chama <i>O Reino da Escolha</i>.') }],
    'Fliperamista Dona Fifi': ['fifi', { oi1: r('<b>Ficha na mão, [^<]*</b> Vou ser sincera: isto aqui é <b>só uma brincadeira</b>\\. '), oi2: r(', para você se gabar\\.', '.') }],
    'Guarda do Portal': ['guarda', { oi1: r('<b>Pode olhar, [^<]*\\. Passar, não\\.</b><br><br>', '', /Pode olhar/), oi2: r(' Já vieram muitos\\. Sozinho, ninguém chegou nem no portão\\.', '', /Já vieram muitos/) }],
    'Mercador Orlo': ['orlo', { oi1: r('Eu só passo por aqui de vez em quando, e não fico muito\\.\\.\\. '), oi2: r(' Tenho coisas que não se acham por aí\\.') }],
    'Governanta Clara': ['clara', { oi1: r('Bem-vindo de volta! Eu cuido de tudo por aqui\\. ', '', /Eu cuido de tudo/), oi2: r(' Mais móveis, mais conforto\\.', '', /Mais móveis, mais conforto/) }],
    'Mestre de Obras Tibério': ['tiberio', { oi1: r('Quer uma casa maior\\? Eu construo, cômodo por cômodo, do', 'Ela cresce do', /Quer uma casa maior/), oi2: r(', e móvel é conforto: quem sai de uma casa confortável caça melhor\\.', ', e móvel é conforto.') }],
    'Bobo da Corte Pipo': ['pipo', { oi1: r('Hihi! Pedra, papel ou tesoura\\? ', 'Hihi! ', /Pedra, papel/), oi2: r(' Ganhou, leva coroas; <b>3', ' <b>3', /Ganhou, leva/), fim1: r('Chega por hoje, v([^!]*)! Hihi\\. Volte amanhã\\.', 'V$1. Hihi!', /Chega por hoje/) }],
    'Guarda Bertoldo': ['ronda', { oi1: r('^.*$') }], 'Capitão da Guarda de Auren': ['capitao', { oi1: r('Servi na guarda de Auren no dia em que o céu rachou\\. ') }], 'Criada Matilde': ['matilde', { oi1: r('Ai, essa poeira não acaba! ') }],
    'Cozinheiro Godofredo': ['godofredo', { oi1: r('Hoje tem javali assado! ') }], 'Bibliotecário Anselmo': ['biblio_castelo', { oi1: r('Silêncio, por favor\\. ') }],
    'Viajante Perdido': ['viajante', { oi1: [null, '', /Tenho um pedido/] }], 'Eco Sussurrante': ['eco', { oi1: [null, '', /Tenho um pedido/] }],
    'Aster': ['aster', { oi1: r('"O lugar onde sua mãe está é chamado de Entre\\."<br>', '', /chamado de Entre/), oi2: r('"Depois que você tocou nos Devoradores, todos os mundos perceberam sua presença\\. ', '"', /Devoradores/) }],
    'A Velha do Templo': ['velha', { oi1: r('"Finalmente\\."<br>Finalmente o quê\\? "Você voltou\\." ', '', /Finalmente o quê/), oi2: r('"Demorou mais do que esperávamos\\." ', '', /Demorou mais/) }],
    'O Bibliotecário': ['biblio', { oi1: r(' E seu nome\\? "Eu já tive muitos\\."', ' E seu nome?', /Eu já tive muitos/), oi2: r('"Toda história precisa de alguém que a escreva\\."(<br><br>)?', '', /Toda história precisa/) }, 'fim'],
    'A Mulher sem Rosto': ['semrosto', { oi1: r('"Visitantes\\."<br>', '', /"Visitantes/), oi2: r('"Aqui vocês descobrem quem podem ser\\."(<br><br>)?', '', /descobrem quem podem/) }],
    'Liora': ['liora', { oi1: r('"Eu precisava encontrar vocês\\." ', '', /precisava encontrar/), oi2: r('"Alguém precisava lembrar\\."(<br><br>)?', '', /"Alguém precisava lembrar/) }],
  };
  /* ⏸️ 31/12, 20:50: o Rone reprovou o sotaque e a entonação (ouviu a curandeira). Quem saiu na 469 fica calado até ele aprovar a gravação nova: aprovou, SEGURA = false */
  const SEGURA = true, ANTIGOS = ['curandeira', 'guia_h', 'guia_m', 'zaira', 'morvan', 'doran'], calada = v => SEGURA && !ANTIGOS.includes(v);
  const nomeDe = t => String(t || '').replace(/<[^>]*>/g, '').replace(/^[^A-Za-zÀ-ÿ]+/, '').trim();
  const cura = n => /^(Curandeira |Irmã Celina$|Eremita Odila$)/.test(n);
  let com = '', fimEm = 0, grata = '';   /* com quem é a conversa aberta, quando ela fechou e quem acabou de receber uma missão pronta */
  /* o dialog() passa por aqui: devolve o texto com a fala na frente. Janela seguinte da mesma conversa não repete, nem a que já traz a fala dela */
  function conversa(titulo, texto) {
    const nome = nomeDe(titulo), G = GENTE[nome] && !calada(GENTE[nome][0]) ? GENTE[nome] : null, q = !G && cura(nome) ? pessoa(nome) : null; if (!G && !q) return texto;
    const mesma = com === nome && (fimEm ? seg() - fimEm < .5 : janela()), obrigado = grata === nome; com = nome; fimEm = 0; if (/data-vz=/.test(texto)) return texto; if (mesma && !obrigado) return texto;
    if (q) return PEDE.test(texto) ? abre(q.v, ['oi1', 'oi2'], { tom: q.tom }) + texto : texto;
    const [v, C = {}, fim] = G; if (obrigado) { grata = ''; if (tem(v, 'grato1')) return abre(v, 'grato1', { folga: 60 }) + texto; if (mesma) return texto; }
    const L = Object.keys(LISTA[v] || {}).filter(f => f !== 'grato1' && !(C[f] && C[f][2] && !C[f][2].test(texto))); if (!L.length) return texto;
    const f = roda(v, L), c = C[f]; if (c && c[0]) texto = texto.replace(c[0], c[1]); const h = abre(v, f); return fim && f === 'oi1' ? texto.replace(/(E seu nome\?)|$/, (a, b) => (b || '') + (b ? h : '')) : h + texto;
  }
  /* missão entregue: quem recebeu agradece na janela que abrir logo depois ou, se nenhuma abrir, só com a voz */
  function grato(nome) { const G = GENTE[nome]; if (!G || calada(G[0]) || !tem(G[0], 'grato1')) return; grata = nome; setTimeout(() => { if (grata !== nome) return; grata = ''; diz(G[0], 'grato1', { folga: 60 }); }, 220); }
  const fecha = () => { fimEm = seg(); if (atual && atual.janela) cala(); };
  document.addEventListener('click', e => { const q = e.target.closest && e.target.closest('[data-vz]'); if (!q) return; const i = q.dataset.vz.lastIndexOf('_'); diz(q.dataset.vz.slice(0, i), q.dataset.vz.slice(i + 1), { janela: true, ja: true, tom: +q.dataset.tom || 0 }); });

  const css = document.createElement('style'); css.textContent = `.vz { display: flex; align-items: center; gap: 10px; margin: 0 0 9px; padding: 8px 12px; border-left: 3px solid #d9a441; border-radius: 0 10px 10px 0; background: linear-gradient(90deg, rgba(217,164,65,.16), rgba(217,164,65,.04)); cursor: pointer; line-height: 1.35; } .vz i { flex: 1; min-width: 0; }
    .vz-o { flex: none; display: flex; align-items: center; gap: 3px; height: 18px; opacity: .75; } .vz-o b { width: 3px; height: 7px; border-radius: 2px; background: #d9a441; } .vz-o b:nth-child(2) { height: 14px; }
    .vz.falando .vz-o { opacity: 1; } .vz.falando .vz-o b { animation: vzOnda .55s ease-in-out infinite alternate; } .vz.falando .vz-o b:nth-child(2) { animation-delay: -.2s; } .vz.falando .vz-o b:nth-child(3) { animation-delay: -.38s; } @keyframes vzOnda { from { height: 5px; } to { height: 18px; } }
    .fj-voz { margin-top: 5px; font-style: italic; font-size: .86em; color: #ffdc9a; }`;
  document.head.appendChild(css);
  return { abre, conversa, grato, GENTE, nomeDe, pessoa, diz, cala, fecha, forja, roda, tem, texto, get atual() { return atual; } };
})();
