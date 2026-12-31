// =====================================================================
//  ⚒️ ARSENAL (25/12, o Rone, sobre o Ludi: "ele tem os melhores equips [...] sugiro uma geral de equipamentos
//  dropáveis nos Boss Mvp, semanais, mensais, eventos e em tudo que é lugar [...] sem tirar os equipes que ele
//  já tem [...] cada catacumba, evento, Boss tem que ter coisas melhores ou pelo menos distintas").
//
//  O que entrou:
//   1. Sete conjuntos novos. Cinco são dos Capítulos do livro (nível 200, 220, 240, 260 e 280), um é do Primeiro
//      Silêncio (sábado, nível 160) e um é do Primeiro Devorador (Noite Vermelha: a força dele cresce com o jogador).
//      E dois anéis da Arena das Facções que, juntos, fazem o Eclipse.
//   2. Todo conjunto, antigo e novo, tem um PODER próprio (poderes.js), não só número.
//   3. HERANÇA, no Doran: a peça nova recebe o refino e as ★ da antiga, e a antiga continua como está.
//   4. ASCENSÃO, no Doran: a peça de que você gosta fica com a força do nível 140, 180, 220, 260 ou 300. Assim a
//      Irmandade Eterna, o Soberano, o Primordial e o Sepulcral nunca ficam para trás.
//   5. Dois materiais: Brasa Ancestral (chefes do nível 100 em diante) e Página Arrancada (Capítulos), que a
//      Cronista Ilda troca pela peça que faltar.
//  Nada do que o jogador já tinha perde número: tudo aqui só soma.
//  Nomes criados para o jogo, não estão no livro (os lugares e chefes de onde caem, sim).
// =====================================================================
'use strict';
const Arsenal = (() => {
  if (typeof Vida === 'undefined' || !Vida.SETS || typeof MOBDEF === 'undefined') return null;
  const SETS = Vida.SETS, num = n => Math.round(n).toLocaleString('pt-BR'), it = id => ITEMS[id] || { name: id, ic: '' }, TIPOS = ['arma', 'capacete', 'armadura', 'luvas', 'botas', 'anel', 'colar'];
  // ---------------- a régua: quanto vale uma peça de cada nível (1 = Sepulcral, nível 125)
  const REGUA = [[1, .015], [10, .04], [20, .09], [30, .14], [40, .19], [55, .28], [70, .37], [90, .56], [100, .78], [125, 1], [140, 1.15], [160, 1.28], [180, 1.4], [200, 1.55], [220, 1.72], [240, 1.9], [260, 2.1], [280, 2.3], [300, 2.55]];
  const forca = lv => { if (lv <= 1) return REGUA[0][1]; for (let i = 1; i < REGUA.length; i++) if (lv <= REGUA[i][0]) { const [a, va] = REGUA[i - 1], [b, vb] = REGUA[i]; return va + (vb - va) * (lv - a) / (b - a); } return REGUA[REGUA.length - 1][1]; };
  /* o molde de cada espaço (a peça Sepulcral) */
  const MOLDE = {
    arma: { pow: 215, crit: .18, spd: .07, hp: 550 }, capacete: { def: 86, hp: 1200, pow: 60, crit: .08 }, armadura: { def: 175, hp: 2400, pow: 50, crit: .06 }, luvas: { pow: 72, crit: .09, def: 36, hp: 520 },
    botas: { spd: .15, def: 54, hp: 720, crit: .05 }, anel: { pow: 72, hp: 800, crit: .1, def: 40 }, colar: { pow: 68, crit: .16, hp: 1000, sp: 420, spd: .06 },
  };
  const FIXO = { crit: 1, spd: 1 }, molda = (slot, k, jeito = {}) => { const o = {}; for (const [m, v] of Object.entries(MOLDE[slot])) o[m] = FIXO[m] ? Math.round(v * (jeito[m] || 1) * 100) / 100 : Math.round(v * k * (jeito[m] || 1)); return o; };

  // ---------------- os conjuntos novos: [id, nome] na ordem arma, capacete, armadura, luvas, botas, anel, colar
  const NOVOS = {
    correntes: { nome: 'Conjunto das Correntes do Entre', lv: 200, rar: 6, cap: 'cprisao', jeito: { hp: 1.18, pow: .97 }, pecas: [['lamina_elo', 'Lâmina do Elo Partido'], ['elmo_entre', 'Elmo do Prisioneiro'], ['couraca_elos', 'Couraça dos Mil Elos'], ['grilhoes_entre', 'Grilhões Quebrados'], ['passos_nada', 'Passos sobre o Nada'], ['anel_elo', 'Anel do Último Elo'], ['chave_entre', 'Chave que Não Abre']],
      poder: [[5, { reduz: .05 }], [7, { reduz: .08, corrente: 1.4 }]] },
    espinhos: { nome: 'Conjunto dos Espinhos Antigos', lv: 220, rar: 6, cap: 'cespinhos', jeito: { def: 1.2, hp: 1.08, pow: .97 }, pecas: [['lamina_montanha', 'Espinho da Montanha'], ['coroa_templo', 'Coroa do Templo Antigo'], ['couraca_estatua', 'Couraça da Estátua que Pisca'], ['garras_devoto', 'Garras do Devoto'], ['grevas_escadaria', 'Grevas da Escadaria'], ['anel_simbolo', 'Anel do Símbolo'], ['colar_livro_vazio', 'Colar do Livro Vazio']],
      poder: [[5, { reflexo: 1.2 }], [7, { reflexo: 2.4, espinhos: 1 }]] },
    biblioteca: { nome: 'Conjunto da Biblioteca do Fim', lv: 240, rar: 6, cap: 'cbiblio', jeito: { sp: 1.6, pow: 1.02 }, pecas: [['pena_fim', 'Pena que Escreve o Fim'], ['capuz_leitor', 'Capuz do Leitor'], ['manto_paginas', 'Manto das Páginas Soltas'], ['luvas_tinta', 'Luvas Manchadas de Tinta'], ['botas_corredor', 'Botas do Corredor sem Fim'], ['anel_marcador', 'Anel do Marcador'], ['relogio_estante', 'Relógio da Última Estante']],
      poder: [[5, { recarga: .08 }], [7, { recarga: .15, reescreve: .25, dano: .05 }]] },
    ultimo: { nome: 'Conjunto do Último Mundo', lv: 260, rar: 6, cap: 'cestrada', jeito: { pow: 1.07, def: .95 }, pecas: [['cetro_ultimo', 'Cetro do Último Mundo'], ['elmo_semrosto', 'Elmo dos Sem-Rosto'], ['manto_ceu', 'Manto do Céu Noturno'], ['maos_estrela', 'Mãos de Estrela Caída'], ['passos_estrada', 'Passos da Estrada Alta'], ['anel_orbita', 'Anel da Órbita'], ['espelho_portador', 'Espelho do Portador']],
      poder: [[5, { critDano: .15 }], [7, { critDano: .3, estrelas: 1.3 }]] },
    naoescrito: { nome: 'Conjunto Não Escrito', lv: 280, rar: 6, cap: 'csemnome', jeito: { pow: 1.04, hp: 1.04 }, pecas: [['lamina_sem_historia', 'Lâmina sem História'], ['elmo_escolha', 'Elmo da Primeira Escolha'], ['couraca_branco', 'Couraça em Branco'], ['maos_escolhem', 'Mãos que Escolhem'], ['botas_primeiro_passo', 'Botas do Primeiro Passo'], ['anel_sem_nome', 'Anel sem Nome'], ['pingente_porta', 'Pingente da Porta Errante']],
      poder: [[5, { dano: .06 }], [7, { dano: .12, segura: .5 }]] },
    silencio: { nome: 'Conjunto do Primeiro Silêncio', lv: 160, rar: 5, jeito: { pow: 1.05 }, pecas: [['lamina_muda', 'Lâmina Muda'], ['elmo_sem_boca', 'Elmo sem Boca'], ['couraca_primeira_noite', 'Couraça da Primeira Noite'], ['maos_calam', 'Mãos que Calam'], ['passos_sem_eco', 'Passos sem Eco'], ['anel_intervalo', 'Anel do Intervalo'], ['sino_sem_badalo', 'Sino sem Badalo']],
      poder: [[5, { chefe: .08 }], [7, { chefe: .14, cala: 1.6 }]] },
    noitev: { nome: 'Conjunto da Noite Vermelha', lv: 1, cresce: true, rar: 4, jeito: { pow: 1.03, def: .92 }, pecas: [['presa_noite', 'Presa da Noite Vermelha'], ['elmo_eclipse', 'Elmo do Céu Rubro'], ['carapaca_devorada', 'Carapaça Devorada'], ['garras_fome', 'Garras da Fome'], ['grevas_ceu_partido', 'Grevas do Céu Partido'], ['anel_lua_rubra', 'Anel da Lua Rubra'], ['memoria_engolida', 'Memória Engolida']],
      poder: [[5, { roubo: .008 }], [7, { roubo: .015, baixa: .2 }]] },
  };
  /* Cada conjunto entra no jogo quando a arte dele chega (é a outra conversa que esculpe, em kit-kravenox/equipamentos). Quem não está
     aqui não cai, não aparece na Ilda e não existe em lugar nenhum. 25/12: chegaram todos */
  const PRONTOS = new Set(['correntes', 'espinhos', 'biblioteca', 'ultimo', 'naoescrito', 'silencio', 'noitev', 'eclipse']); for (const st in NOVOS) if (!PRONTOS.has(st)) delete NOVOS[st];
  const ICO = { arma: '⚔️', capacete: '⛑️', armadura: '🛡️', luvas: '🧤', botas: '👢', anel: '💍', colar: '📿' }, DO_SET = {};
  for (const [st, C] of Object.entries(NOVOS)) {
    const k = forca(C.lv); DO_SET[st] = C.pecas.map(p => p[0]);
    C.pecas.forEach(([id, nome], i) => {
      const slot = TIPOS[i], I = ITEMS[id] = { name: nome, ic: ICO[slot], kind: 'equip', slot, rar: C.rar, set: st, price: 0, sell: C.rar >= 6 ? 90000 : C.rar === 5 ? 60000 : 15000, lvReq: C.lv, arsenal: true };
      if (C.cresce) { let lv = -1, m = null; Object.defineProperty(I, 'mods', { enumerable: true, get() { const L = Math.max(1, P.lv || 1); if (L !== lv) { lv = L; m = molda(slot, forca(L) * .94, C.jeito); for (const q in FIXO) if (m[q]) m[q] = Math.round(m[q] * Math.min(1, .25 + L / 130) * 100) / 100; } return m; } }); I.cresce = 300; }
      else I.mods = molda(slot, k, C.jeito);
    });
    const B = (p, d, h, c, s, sp) => ({ pow: Math.round(p * k), def: Math.round(d * k), hp: Math.round(h * k), ...(c ? { crit: c } : {}), ...(s ? { spd: s } : {}), ...(sp ? { sp: Math.round(sp * k) } : {}) });
    const T = [[3, B(80, 62, 1050, .05)], [5, B(165, 130, 2400, .1, .06)], [7, B(270, 205, 3900, .17, .13, 450)]];   /* 26/12: +40%: completar um conjunto do 125 em diante valia menos que completar o do Ossário (110) */
    SETS[st] = { name: C.nome, pecas: 7, tiers: T };
    if (C.cresce) SETS[st].tiers = T.map(([q, b]) => [q, new Proxy(b, { get: (o, x) => typeof o[x] !== 'number' ? o[x] : FIXO[x] ? Math.round(o[x] * Math.min(1, .25 + (P.lv || 1) / 130) * 100) / 100 : Math.round(o[x] / k * forca(P.lv || 1) * .94) })]);
  }
  /* os dois anéis da Arena das Facções */
  if (PRONTOS.has('eclipse')) {
  ITEMS.anel_meiodia = { name: 'Anel do Meio-Dia', ic: '💍', kind: 'equip', slot: 'anel', rar: 5, set: 'eclipse', price: 0, sell: 60000, lvReq: 90, arsenal: true, mods: molda('anel', 1.25, { hp: 1.3, pow: .95 }) };
  ITEMS.anel_meianoite = { name: 'Anel da Meia-Noite', ic: '💍', kind: 'equip', slot: 'anel', rar: 5, set: 'eclipse', price: 0, sell: 60000, lvReq: 90, arsenal: true, mods: molda('anel', 1.25, { pow: 1.15, hp: .9 }) };
  SETS.eclipse = { name: 'Eclipse', pecas: 2, tiers: [[2, { pow: 90, def: 70, hp: 1500, crit: .05 }]] };
  }

  // ---------------- o Conjunto do Vazio (Fendas) pede nível 200 e 300 em quatro peças: ficou fraco para o nível delas, então sobe
  const sobe = (id, m) => { if (ITEMS[id]) { const a = ITEMS[id].mods; for (const k in m) a[k] = Math.max(a[k] || 0, m[k]); } };
  sobe('elmo_gigante_cinzas', molda('capacete', 1.6)); sobe('couraca_brasas', molda('armadura', 1.6)); sobe('manoplas_cinzas_vivas', molda('luvas', 1.6)); sobe('lamina_rei_vazio', molda('arma', 2.65));
  if (SETS.sepulcro) SETS.sepulcro.tiers = [[3, { pow: 80, def: 62, hp: 1050, crit: .05 }], [5, { pow: 180, def: 140, hp: 2600, crit: .1, spd: .06 }], [7, { pow: 330, def: 235, hp: 4300, crit: .17, spd: .13, sp: 480 }]];   /* 26/12: era menos que o Ossário, que vem antes dele */
  if (SETS.vazio) SETS.vazio.tiers = [[3, { pow: 130, def: 100, hp: 1700, crit: .06 }], [5, { pow: 280, def: 220, hp: 4000, crit: .11, spd: .07 }], [7, { pow: 520, def: 390, hp: 7300, crit: .19, spd: .14, sp: 760 }]];

  // ---------------- o poder de cada conjunto que já existia (de graça para quem já usa)
  const PODER = {
    /* 26/12: o conjunto de cada região é forte contra os bichos dela */
    couro: [[4, { pocao: .1, c_inseto: .06 }]], areias: [[4, { vel: .02, c_inseto: .08 }]], sentinela: [[4, { reduz: .02, c_humano: .08 }]], cisma: [[4, { critDano: .06 }]], valdora: [[4, { reduz: .03, c_humano: .08, c_espirito: .08 }]], floresta: [[4, { regen: .004, c_inseto: .08, c_planta: .08 }]],
    vale: [[4, { spregen: .006, c_espirito: .10, c_osso: .10 }]], cidade: [[4, { escudo: .05, c_vazio: .10, c_agua: .10 }]], memorias: [[4, { xp: .04, c_humano: .10, c_espirito: .10 }]],
    campeao: [[4, { reduz: .05, chefe: .04 }]], soberano: [[4, { chefe: .08 }]], primordial: [[3, { critDano: .1 }], [5, { critDano: .22, hp: .05 }]], sepulcro: [[5, { sede: .015 }], [7, { sede: .03, chefe: .05, c_osso: .12, c_humano: .08 }]], vazio: [[5, { perfura: .12 }], [7, { perfura: .3, eco: .08 }]],
    amigos: [[4, { xp: .03, drop: .03 }], [8, { xp: .06, drop: .06, grupo: .04, reduz: .05 }]], eclipse: [[2, { dano: .06, critDano: .1 }]],
  };
  for (const [st, C] of Object.entries(NOVOS)) PODER[st] = C.poder;
  for (const st in SETS) if (/^ossario_/.test(st)) PODER[st] = [[6, { escudo: .07 }], [8, { escudo: .12, chefe: .05 }]];
  const poderDe = (st, n) => { let p = null; for (const [q, o] of PODER[st] || []) if (n >= q) p = o; return p; };
  const poderTxt = st => (PODER[st] || []).map(([q, o]) => `${q} peças: ${Poderes.txt(o)}`);
  const conta = () => { const c = {}; for (const id of Object.values(P.equip || {})) { const I = ITEMS[id]; if (I && I.set && Vida.nivelItem(id) <= P.lv) c[I.set] = (c[I.set] || 0) + 1; } return c; };
  if (typeof Poderes !== 'undefined') Poderes.FONTES.push(() => { const o = {}, c = conta(); for (const st in c) { const p = poderDe(st, c[st]); for (const k in p) o[k] = (o[k] || 0) + p[k]; } return o; });

  // ---------------- materiais
  ITEMS.brasa_ancestral = { name: 'Brasa Ancestral', ic: '🔥', kind: 'mat', sell: 4000, price: 8000, ajuda: 'O Doran usa na Herança (passar refino e estrelas) e na Ascensão. Cai dos chefes do nível 100 em diante.' };
  ITEMS.pagina_livro = { name: 'Página Arrancada', ic: '📜', kind: 'mat', sell: 1500, price: 3000, ajuda: 'A Cronista Ilda, no portal dos Capítulos, troca por peças dos conjuntos do livro. Cai dos monstros e chefes dos Capítulos.' };

  // ---------------- de onde cai
  for (const [st, C] of Object.entries(NOVOS)) if (C.cap) for (const t in MOBDEF) { const D = MOBDEF[t]; if (D.capitulo !== C.cap || !D.drops) continue; const chefe = !!D.mini; for (const id of DO_SET[st]) D.drops.push([id, chefe ? .035 : .0006]); D.drops.push(['pagina_livro', chefe ? 1 : .11]); if (chefe) { for (let i = 0; i < 7; i++) D.drops.push(['pagina_livro', 1]); D.drops.push(['brasa_ancestral', .7]); } }
  { const D = MOBDEF.cap_caos; if (D && D.drops) { for (const [st, C] of Object.entries(NOVOS)) if (C.cap) for (const id of DO_SET[st]) D.drops.push([id, .012]); for (let i = 0; i < 16; i++) D.drops.push(['pagina_livro', 1]); for (let i = 0; i < 3; i++) D.drops.push(['brasa_ancestral', 1]); } }
  const tem = id => Pecas.tem(id);
  // ---------------- 26/12: a geral dos equipamentos antigos (o Rone: "viu o que estava errado ou menor?")
  /* 1) Três peças do chefe do topo da Torre pediam nível 157 com força de nível 37 (o chefe subiu de nível e levou o pedido
        junto): voltam a valer do 37 em diante e crescem com o jogador até o 157.
     2) Peça antiga com menos que a força do nível dela sobe até a régua. Nenhuma perde nada; crítico e velocidade ficam iguais.
        A Ascensão continua contando pelos números de antes (ANTES): senão a peça ascendida e as irmãs dela perderiam força.
     Medir de novo: ver a seção "Equipamentos" do ESTADO.md */
  const JUSTO = .94, REGIDOS = ['pow', 'def', 'hp', 'sp'], ANTES = {}, VOLTA = { arma_cisma: [37, 157], anel_kravenox: [37, 157], marca: [37, 157] };
  function geral() {
    const mudou = []; for (const [id, I] of Object.entries(ITEMS)) {
      const M = MOLDE[I.slot]; if (I.kind !== 'equip' || !M || I.cresce || I.arsenal || I.justo) continue; I.justo = true;
      if (VOLTA[id]) { const [de, ate] = VOLTA[id], base = { ...I.mods }; let lv = -1, m = null; I.lvReq = de; I.cresce = ate; Object.defineProperty(I, 'mods', { enumerable: true, get() { const L = Math.max(de, Math.min(ate, P.lv || 1)); if (L !== lv) { lv = L; m = { ...base }; for (const q of REGIDOS) if (M[q]) m[q] = Math.max(base[q] || 0, Math.round(M[q] * forca(L) * JUSTO)); } return m; } }); mudou.push([id, base, 'cresce']); continue; }
      const k = forca(Vida.nivelItem(id)) * JUSTO, antes = { ...I.mods }; let sobe = false; for (const q of REGIDOS) if (M[q]) { const v = Math.round(M[q] * k); if (v > (I.mods[q] || 0)) { I.mods[q] = v; sobe = true; } } if (sobe) { ANTES[id] = antes; mudou.push([id, antes, Vida.nivelItem(id)]); }
    } geral.mudou = mudou; return mudou;
  }
  addEventListener('load', geral);   /* depois de todos os arquivos: o nível de cada peça depende de quem a solta */
  function da(id, n = 1) { P.inv[id] = (P.inv[id] || 0) + n; }
  /* uma peça do conjunto, de preferência uma que ainda falta */
  function peca(st, de) { if (!DO_SET[st]) return null; const L = DO_SET[st], f = L.filter(id => !tem(id)), id = (f.length ? f : L)[Math.floor(Math.random() * (f.length || L.length))], I = ITEMS[id], R = Vida.RARITY[I.rar]; da(id); banner(I.name); Audio8.sfx('raro'); log(`🎉 ${de}: <b style="color:${R.c}">[${R.n}] ${I.name}</b>! <small>${SETS[st].name}${f.length > 1 ? `, faltam ${f.length - 1}` : f.length ? ', completo!' : ''}.</small>`, 'gold'); return id; }
  function brasas(n, de) { if (n <= 0) return; da('brasa_ancestral', n); log(`🔥 ${de ? de + ': ' : ''}<b>${n} Brasa${n > 1 ? 's' : ''} Ancestra${n > 1 ? 'is' : 'l'}</b> <small>(Herança e Ascensão, com o Ferreiro Doran)</small>.`, 'item'); }
  /* chefes comuns: chamado pelo killMob (game3d.js) */
  function caiu(m, o = {}) {
    if (o.ajuda !== undefined && o.ajuda < .1 && !o.grupo) return; const lv = m.d.lv || 1;
    if (m.towerGuard) { const i = m.towerFloor, ch = i >= 100 ? (i >= 114 ? .35 : .15) : i >= 49 ? .1 + (i - 49) * .006 : 0; if (Math.random() < ch) brasas(1, m.d.name); return; }
    if (m.type === 'cataGuardiao') { const a = m.cata || 1; if (Math.random() < .2 + a * .05) brasas(1, m.d.name); return; }
    if (m.type === 'cataRei') { brasas(3, m.d.name); return; }
    if (lv >= 100 && (m.d.mini || m.d.field) && !m.d.capitulo && m.towerFloor === undefined && Math.random() < .4) brasas(1, m.d.name);
  }

  // ---------------- a força de cada peça na régua, para a Ascensão
  const PESO = { pow: 1, def: .8, hp: .08 }, nota = m => { let v = 0; for (const k in PESO) v += (m[k] || 0) * PESO[k]; return v; }, REL = {};
  function relacao(id) {   /* 1 = Sepulcral. Peça de conjunto usa a média do conjunto (as diferenças entre as peças dele ficam) */
    id = Pecas.base(id); const I = ITEMS[id], ch = I.set || id; if (REL[ch] !== undefined) return REL[ch]; const L = I.set ? Object.keys(ITEMS).filter(q => ITEMS[q].kind === 'equip' && ITEMS[q].set === I.set) : [id]; let a = 0, b = 0;
    for (const q of L) { a += nota(ANTES[q] || ITEMS[q].mods); b += nota(MOLDE[ITEMS[q].slot] || MOLDE.anel); } return (REL[ch] = Math.max(.01, a / b));
  }
  const ALVOS = [140, 180, 220, 260, 300], ASC = {
    amigos: ['fragmento_dourado', [2, 3, 5, 8, 12]], soberano: ['lagrima_soberano', [1, 1, 2, 3, 4]], primordial: ['quitina_colossal', [1, 2, 3, 4, 5]], campeao: ['nucleo_abismo', [6, 10, 16, 24, 34]], sepulcro: ['tri_vermelho', [20, 35, 55, 80, 120]], vazio: ['frag_fenda', [4, 7, 11, 16, 24]], silencio: ['lagrima_soberano', [1, 1, 2, 3, 4]], eclipse: ['lagrima_soberano', [1, 1, 2, 3, 4]],
  };
  const BR = [2, 3, 5, 8, 12], CR = [120000, 300000, 700000, 1500000, 3000000];
  const podeSubir = id => { const I = ITEMS[id]; return !!I && I.kind === 'equip' && (I.rar || 0) >= 4 && !I.cresce; };
  /* a Irmandade Eterna sobe um pouco acima da régua: foi feita com os amigos, tem que ser das melhores */
  const vezes = (id, a) => Math.max(1, forca(a) * (ITEMS[id].set === 'amigos' ? 1.04 : .97) / relacao(id));
  /* k = atributo: a peça reforçada em 26/12 vale o maior entre o número novo e o de antes já ascendido */
  const fator = (id, k) => { const a = P.asc && P.asc[id]; if (!a || !podeSubir(id)) return 1; const f = vezes(id, a), A = k && ANTES[Pecas.base(id)], m = A && ITEMS[id].mods[k]; return m ? Math.max(1, (A[k] || 0) * f / m) : f; };
  /* quanto a peça ganha de verdade indo para o nível t (para a lista do Doran) */
  const ganho = (id, t) => { const m = ITEMS[id].mods, A = ANTES[Pecas.base(id)] || m, a = P.asc && P.asc[id], v = q => { let s = 0; for (const k in PESO) s += Math.max(m[k] || 0, q ? (A[k] || 0) * vezes(id, q) : 0) * PESO[k]; return s; }; return v(t) / v(a) - 1; };
  const proximo = id => { const a = Math.max((P.asc && P.asc[id]) || 0, Vida.nivelItem(id)); return ALVOS.find(t => t > a && forca(t) * .97 / relacao(id) > 1.02) || 0; };
  const custoAsc = (id, t) => { const i = ALVOS.indexOf(t), I = ITEMS[id], [mat, q] = NOVOS[I.set] && NOVOS[I.set].cap ? ['pagina_livro', [20, 35, 55, 80, 120]] : /^ossario_/.test(I.set || '') ? ASC.sepulcro : ASC[I.set] || ['frag_cisma', [20, 35, 55, 80, 120]]; return { brasa_ancestral: BR[i], [mat]: q[i], cr: CR[i] }; };
  const custoTxt = c => Object.entries(c).map(([k, n]) => k === 'cr' ? `<span class="ar-q${P.zeny >= n ? '' : ' nao'}">${uiIc('ic_moedas', 'ico-in')} ${num(n)}</span>` : `<span class="ar-q${(P.inv[k] || 0) >= n ? '' : ' nao'}">${icoTxt(k)} ${it(k).name} <b>${P.inv[k] || 0}/${n}</b></span>`).join('');
  const paga = c => { const f = Object.entries(c).filter(([k, n]) => k === 'cr' ? P.zeny < n : (P.inv[k] || 0) < n); if (f.length) { Audio8.sfx('miss'); log(`⚒️ Falta: ${f.map(([k, n]) => k === 'cr' ? `<b>${num(n - P.zeny)} coroas</b>` : `<b>${n - (P.inv[k] || 0)} ${it(k).name}</b>`).join(', ')}.`, 'bad'); return false; } for (const [k, n] of Object.entries(c)) if (k === 'cr') P.zeny -= n; else P.inv[k] -= n; return true; };
  const minhas = () => [...new Set([...Object.values(P.equip || {}).filter(id => id && ITEMS[id]), ...Object.keys(P.inv).filter(id => P.inv[id] > 0 && ITEMS[id] && ITEMS[id].kind === 'equip')])].filter(id => ITEMS[id].kind === 'equip' && !(ITEMS[id].cls && ITEMS[id].cls !== P.cls));
  const ref = id => (P.refine && P.refine[id]) || 0, est = id => (P.desp && P.desp[id]) || 0, selo = id => `<b class="ar-l">${ref(id) ? '+' + ref(id) : '+0'}${est(id) ? ` ★${est(id)}` : ''}</b>`, veste = id => Object.values(P.equip || {}).includes(id);
  const cara = id => `<span class="ar-p r${ITEMS[id].rar || 0}">${typeof Icones !== 'undefined' ? Icones.html(id) : ''}</span>`;
  const faisca = () => { Audio8.sfx('anvil'); setTimeout(() => Audio8.sfx('level'), 350); burst(new THREE.Vector3(P.x, P.y + 1.4, P.z), 0xffb050, 46, 5, 1.1); };

  const voz = (f, t) => (typeof VozNpc !== 'undefined' && VozNpc.abre('doran', f)) || `<i>“${t}”</i><br><br>`;   /* 🗣️ o Doran fala (voz_npc.js) */
  // ---------------- 🔥 Herança
  function custoHer(n, o) { const r = Math.max(0, ref(o) - ref(n)), s = Math.max(0, est(o) - est(n)); return { brasa_ancestral: Math.max(1, Math.ceil((r + 1.5 * s) / 5)), cr: Math.round(20000 * (r + 2 * s) * Math.max(.3, Vida.nivelItem(n) / 100) / 1000) * 1000 }; }
  function heranca(volta) {
    const L = minhas(), pares = [];
    for (const n of L) { const slot = ITEMS[n].slot, o = L.filter(q => q !== n && ITEMS[q].slot === slot && (ref(q) > ref(n) || est(q) > est(n))).sort((a, b) => ref(b) + 1.5 * est(b) - ref(a) - 1.5 * est(a))[0]; if (o && (ITEMS[n].rar || 0) >= 2) pares.push([n, o]); }
    pares.sort((a, b) => veste(b[0]) - veste(a[0]) || Vida.nivelItem(b[0]) * (Vida.nivelItem(b[0]) <= P.lv ? 1 : .01) - Vida.nivelItem(a[0]) * (Vida.nivelItem(a[0]) <= P.lv ? 1 : .01));
    dialog('Ferreiro Doran', `${voz('heranca1', 'O golpe que você deu mil vezes não fica no aço. Fica na mão. Eu passo de uma peça para a outra.')}A peça de baixo <b>recebe o refino e as ★</b> da antiga, na hora e sem risco. <b>A antiga continua como está</b>, com tudo o que tem.<br><small>Você tem ${icoTxt('brasa_ancestral')} <b>${P.inv.brasa_ancestral || 0}</b> Brasas Ancestrais e ${num(P.zeny)} coroas.</small>`, [
      ...pares.slice(0, 14).map(([n, o]) => ({ label: `Herança: ${it(n).name}`, html: `<span class="ar-h">${cara(o)}<i>→</i>${cara(n)}<span class="ar-t"><b>${it(n).name}</b>${selo(n)} vira ${`<b class="ar-l up">+${Math.max(ref(n), ref(o))}${Math.max(est(n), est(o)) ? ` ★${Math.max(est(n), est(o))}` : ''}</b>`}<small>de: ${it(o).name}${veste(n) ? ' · vestida' : ''}</small><span class="ar-c">${custoTxt(custoHer(n, o))}</span></span></span>`,
        fn: () => { const c = custoHer(n, o); if (!paga(c)) { heranca(volta); return true; } P.refine = P.refine || {}; P.desp = P.desp || {}; const rf = Math.max(ref(n), ref(o)), es = Math.max(est(n), est(o)); n = Pecas.propria(n); if (rf) P.refine[n] = rf; if (es) P.desp[n] = es; faisca(); banner('HERANÇA'); log(`🔥 <b>${it(n).name}</b> recebeu a herança de <b>${it(o).name}</b>: agora é <b>+${ref(n)}${est(n) ? ' ★' + est(n) : ''}</b>. A antiga continua igual.`, 'gold'); P.hp = Math.min(P.hp, stats.maxHp()); try { save(); } catch (e) { } heranca(volta); return true; } })),
      ...(pares.length ? [] : [{ label: 'Nenhuma peça para receber herança agora. Ela precisa ser do mesmo espaço e ter menos refino ou estrelas que outra sua.', fn: () => { heranca(volta); return true; } }]),
      { label: '← Voltar', fn: () => { volta(); return true; } }]);
  }
  // ---------------- ✦ Ascensão
  function ascender(volta) {
    const L = minhas().filter(podeSubir).map(id => [id, proximo(id)]).filter(([, t]) => t).sort((a, b) => veste(b[0]) - veste(a[0]) || (ITEMS[b[0]].set === 'amigos') - (ITEMS[a[0]].set === 'amigos') || (ref(b[0]) + est(b[0])) - (ref(a[0]) + est(a[0])));
    dialog('Ferreiro Doran', `${voz('ascensao1', 'Aço bom não envelhece. Envelhece quem esquece dele.')}A <b>Ascensão</b> refaz uma peça sua com a força de um nível maior (<b>140, 180, 220, 260 e 300</b>). Ela guarda o nome, o refino, as ★ e a carta. O bônus do conjunto sobe junto.<br><small>Você tem ${icoTxt('brasa_ancestral')} <b>${P.inv.brasa_ancestral || 0}</b> Brasas Ancestrais. Elas caem dos chefes do nível 100 em diante.</small>`, [
      ...L.slice(0, 16).map(([id, t]) => { const a = (P.asc && P.asc[id]) || 0, g = Math.round(ganho(id, t) * 100), lv = P.lv < t; return { label: `Ascensão: ${it(id).name}`, html: `<span class="ar-h">${cara(id)}<span class="ar-t"><b>${it(id).name}</b>${selo(id)}<b class="ar-l up">+${g}%</b><small>${a ? `força do nível ${a}` : `nível ${Vida.nivelItem(id)}`} → <b>força do nível ${t}</b>${lv ? ` · <u>pede você no nível ${t}</u>` : ''}${veste(id) ? ' · vestida' : ''}</small><span class="ar-c">${custoTxt(custoAsc(id, t))}</span></span></span>`,
        fn: () => { if (lv) { Audio8.sfx('miss'); log(`✦ Para esta Ascensão você precisa estar no <b>nível ${t}</b>.`, 'bad'); ascender(volta); return true; } if (!paga(custoAsc(id, t))) { ascender(volta); return true; } P.asc = P.asc || {}; P.asc[Pecas.propria(id)] = t; faisca(); banner(`ASCENSÃO ${t}`); log(`✦ <b>${it(id).name}</b> ascendeu: agora tem a <b>força do nível ${t}</b> (+${g}% de dano, defesa e vida).`, 'gold'); if (typeof Poderes !== 'undefined') Poderes.muda(); try { save(); } catch (e) { } ascender(volta); return true; } }; }),
      ...(L.length ? [] : [{ label: 'Nenhuma peça para ascender. Servem as Míticas, Primordiais e Canônicas.', fn: () => { ascender(volta); return true; } }]),
      { label: '← Voltar', fn: () => { volta(); return true; } }]);
  }
  // ---------------- 📖 a Cronista Ilda troca páginas por peças
  const custoPag = id => ITEMS[id].slot === 'arma' ? 240 : 160;
  function troca(volta, st) {
    const caps = Object.entries(NOVOS).filter(([, C]) => C.cap); const saldo = `Você tem ${icoTxt('pagina_livro')} <b>${P.inv.pagina_livro || 0}</b> Páginas Arrancadas.`;
    if (!st) return dialog('Cronista Ilda', `“Quem rasga uma página fica devendo a história. Traga de volta e eu lhe conto o resto, em aço.”<br><br>Cada Capítulo guarda um conjunto de <b>7 peças</b>. Elas caem lá dentro, mas a que faltar você leva por páginas.<br><small>${saldo}</small>`, [...caps.map(([s, C]) => { const n = DO_SET[s].filter(tem).length; return { label: SETS[s].name, html: `<span class="ar-h">${cara(DO_SET[s][1])}<span class="ar-t"><b>${SETS[s].name}</b><b class="ar-l">Nv ${C.lv}</b><small>${n} de 7 peças · completo: ${Poderes.txt(C.poder[1][1])}</small></span></span>`, fn: () => { troca(volta, s); return true; } }; }), { label: '← Voltar', fn: () => { volta(); return true; } }]);
    const C = NOVOS[st];
    dialog('Cronista Ilda', `<b>${SETS[st].name}</b>, nível ${C.lv}.<br>${poderTxt(st).join('<br>')}<br><small>${saldo}</small>`, [...DO_SET[st].map(id => ({ label: it(id).name, html: `<span class="ar-h">${cara(id)}<span class="ar-t"><b>${it(id).name}</b>${tem(id) ? '<b class="ar-l up">você tem</b>' : ''}<small>${Vida.modTxt(it(id).mods)}</small><span class="ar-c">${custoTxt({ pagina_livro: custoPag(id) })}</span></span></span>`, fn: () => { if (paga({ pagina_livro: custoPag(id) })) { da(id); Audio8.sfx('raro'); banner(it(id).name); log(`📖 A Cronista Ilda entregou <b>${it(id).name}</b>. Veja na mochila.`, 'gold'); try { save(); } catch (e) { } } troca(volta, st); return true; } })), { label: '← Voltar', fn: () => { troca(volta); return true; } }]);
  }

  const css = document.createElement('style'); css.textContent = `.ar-h { display: flex; align-items: center; gap: 9px; width: 100%; text-align: left; } .ar-h > i { font-style: normal; font-size: 19px; color: #ffd35a; margin: 0 -3px; } .ar-p { flex: none; width: 44px; height: 44px; display: flex; align-items: center; justify-content: center; border-radius: 10px; border: 1.5px solid rgba(255,255,255,.2); background: rgba(0,0,0,.35); } .ar-p img, .ar-p canvas { width: 38px !important; height: 38px !important; object-fit: contain; } .ar-p.r4 { border-color: #ff5a4a; } .ar-p.r5 { border-color: #3dffd2; } .ar-p.r6 { border-color: #ffe9a0; box-shadow: 0 0 9px rgba(255,233,160,.4); }
    .ar-t { flex: 1; min-width: 0; line-height: 1.25; } .ar-t > b:first-child { margin-right: 7px; } .ar-t small { display: block; opacity: .86; } .ar-t u { text-decoration: none; color: #ff9a8a; } .ar-l { display: inline-block; padding: 0 7px; border-radius: 8px; background: rgba(0,0,0,.35); color: #ffd98a; font-size: .86em; } .ar-l.up { background: #22512e; color: #c4ffd0; margin-left: 5px; } .ar-c { display: flex; flex-wrap: wrap; gap: 4px 9px; margin-top: 3px; } .ar-q { display: inline-flex; align-items: center; gap: 4px; font-size: .86em; color: #bff0c8; } .ar-q.nao { color: #ffb0a0; } .ar-q img { width: 18px !important; height: 18px !important; object-fit: contain; }`;
  document.head.appendChild(css);
  return { geral, ANTES, MOLDE, REGUA, NOVOS, DO_SET, PODER, poderDe, poderTxt, fator, proximo, relacao, forca, molda, caiu, peca, brasas, da, heranca, ascender, troca, tem };
})();
