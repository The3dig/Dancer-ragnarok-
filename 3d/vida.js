// =====================================================================
//  Vida no mundo: materiais dos monstros, mochila, Sítio de Solmira
//  (plantação e criação), troca direta e banca entre jogadores.
//  Mecânicas inspiradas em Ragnarok (banca/vending, janela de troca),
//  Priston Tale (troca) e Lineage 2 (private store, manor de sementes).
// =====================================================================
'use strict';
const Vida = (() => {
  let SAVE = 'reino-vida-v1-0'; const MIN = 60000;

  // ---------------------------------------------------------------- itens
  Object.assign(ITEMS.red, { ic: '🧪', sell: 12, use: 'pot' });
  Object.assign(ITEMS.blue, { ic: '💧', sell: 45, use: 'pot' });
  // 🧪 poções maiores (pedido do Rone): Média a partir do Nv 40, Grande do 60 e Gigante do 80. Curam uma parte da
  // vida/SP máxima (a pequena cura só 60, que no nível alto não é nada). 10 de um tamanho se FUNDEM em 1 do próximo.
  const POTS = [
    ['red_m', 'Poção Vermelha Média', '❤️‍🩹', 40, 'hp', 0.20, 400, 'red'], ['red_g', 'Poção Vermelha Grande', '💖', 60, 'hp', 0.35, 1500, 'red_m'], ['red_x', 'Poção Vermelha Gigante', '❤️‍🔥', 80, 'hp', 0.60, 5000, 'red_g'],
    ['blue_m', 'Poção Azul Média', '💠', 40, 'sp', 0.20, 1200, 'blue'], ['blue_g', 'Poção Azul Grande', '🔷', 60, 'sp', 0.35, 4000, 'blue_m'], ['blue_x', 'Poção Azul Gigante', '🌀', 80, 'sp', 0.60, 12000, 'blue_g'],
  ];
  for (const [id, name, ic, lvMin, rec, pct, price, de] of POTS) { ITEMS[id] = { name, ic, price, sell: Math.round(price / 5), use: 'pot', lvMin, rec, pct }; ITEMS[de].funde = id; }
  // id: [nome, ícone, valor de venda ao NPC, preço de compra, tipo, extra]
  const NEW = {
    gosma: ['Gosma de Larva', '🟢', 8, 0, 'mat'], po_eco: ['Pó de Eco', '🌫️', 10, 0, 'mat'], raiz: ['Raiz Seca', '🪵', 12, 0, 'mat'],
    cristal: ['Cristal Opaco', '💎', 20, 0, 'mat'], fio: ['Fio de Sombra', '🧵', 28, 0, 'mat'], lasca: ['Lasca de Armadura', '🛡️', 45, 0, 'mat'],
    essencia: ['Essência Negra', '🖤', 120, 0, 'mat'],
    cinza: ['Cinza de Valdora', '🌫️', 55, 0, 'mat'], fibra: ['Fibra de Raiz Negra', '🪢', 50, 0, 'mat'],
    // ---- materiais novos (como no Ragnarok: cada monstro solta várias coisas, do comum ao raro)
    // Campos Dourados
    pele_larva: ['Pele de Larva', '🟫', 6, 0, 'mat'], nucleo_lumen: ['Núcleo Luminoso', '✨', 180, 0, 'mat'],
    asa_eco: ['Asa Translúcida', '🕊️', 14, 0, 'mat'], olho_eco: ['Olho de Eco', '👁️', 200, 0, 'mat'],
    casca: ['Casca Grossa', '🟤', 11, 0, 'mat'], muda: ['Muda Viva', '🌿', 220, 0, 'mat'],
    // Areias Rubras
    areia_rubra: ['Areia Rubra', '⏳', 16, 0, 'mat'], carapaca: ['Carapaça Partida', '🐚', 30, 0, 'mat'], cristal_puro: ['Cristal Puro', '💠', 400, 0, 'mat'],
    veu: ['Véu de Sombra', '🕸️', 34, 0, 'mat'], lagrima: ['Lágrima Sombria', '🖤', 420, 0, 'mat'],
    // Torre do Cisma
    presa: ['Presa Curva', '🦷', 38, 0, 'mat'], escama: ['Escama Encouraçada', '🪨', 44, 0, 'mat'], nucleo_ferro: ['Núcleo de Ferro', '⚙️', 600, 0, 'mat'],
    estilhaco: ['Estilhaço do Cisma', '🔮', 52, 0, 'mat'], po_estelar: ['Pó Estelar', '🌟', 650, 0, 'mat'],
    po_forja: ['Pó de Forja', '⚙️', 20, 0, 'mat'],
    // refino (caem só na Mina da Forja): minério para arma, anéis e colar; têmpera para capacete, armadura, luvas e botas
    minerio: ['Minério Rúnico', '🔶', 40, 0, 'mat'], tempera: ['Pedra de Têmpera', '🔷', 40, 0, 'mat'],
    selo_forja: ['Selo da Forja Eterna', '🔰', 2500, 0, 'mat'],
    frag_fenda: ['Fragmento do Vazio', '🌀', 2500, 0, 'mat'],   // 🌀 Fendas do Vazio (fendas.js): o pregoeiro troca por peças do Conjunto do Vazio
    // Despertar ★ (só caem na Torre, no Abismo e do Kravenox): mesmo quem já tem o melhor equipamento sempre tem o que buscar
    frag_cisma: ['Fragmento do Cisma', '🔺', 300, 0, 'mat'], nucleo_abismo: ['Núcleo do Abismo', '🌑', 1500, 0, 'mat'], lagrima_soberano: ['Lágrima do Soberano', '🩸', 6000, 0, 'mat'],
    presa_verme: ['Presa do Abismo', '🦷', 2500, 0, 'mat'], quitina_colossal: ['Quitina Colossal', '🪨', 9000, 0, 'mat'],
    placa_vazio: ['Placa do Vazio', '⬛', 70, 0, 'mat'], olho_vazio: ['Olho do Vazio', '🟣', 900, 0, 'mat'],
    // Valdora
    seiva: ['Seiva Negra', '🍶', 62, 0, 'mat'], espinho_negro: ['Espinho Negro', '🥀', 700, 0, 'mat'],
    brasa: ['Brasa Viva', '🔥', 66, 0, 'mat'], sino: ['Sino Rachado', '🔔', 800, 0, 'mat'],
    pele_cinza: ['Pele Chamuscada', '🧥', 60, 0, 'mat'], ovo_cinza: ['Ovo de Cinza', '🥚', 750, 0, 'mat'],
    brasao: ['Brasão de Valdora', '🎖️', 140, 0, 'mat'], aco_valdora: ['Aço de Valdora', '🔩', 900, 0, 'mat'],
    lamina_carrasco: ['Lâmina do Carrasco', '🪓', 2500, 0, 'mat'],
    // Floresta Morta e Templo da Primeira Raiz (níveis 40–55)
    membrana: ['Membrana Alongada', '🔵', 70, 0, 'mat'], osso_raiz: ['Raiz-Osso', '🦴', 75, 0, 'mat'], cristal_carne: ['Cristal de Carne', '🔷', 85, 0, 'mat'],
    placa_antiga: ['Placa Antiga', '🪙', 90, 0, 'mat'], lembranca: ['Lembrança Presa', '💭', 110, 0, 'mat'],
    coracao_floresta: ['Coração da Floresta', '🫀', 1500, 0, 'mat'], runa_ordem: ['Runa da Ordem', '🔹', 1800, 0, 'mat'], fragmento_dourado: ['Fragmento Dourado', '✴️', 2000, 0, 'mat'],
    seiva_branca: ['Seiva Branca', '🥛', 30, 0, 'comida', { heal: 0.25 }],
    // Cidade Submersa (Nv 70–86)
    lume_memoria: ['Lume de Memória', '🔵', 175, 0, 'mat'], agua_memoria: ['Água do Rio das Memórias', '💧', 180, 0, 'mat'], raiz_rio: ['Raiz do Rio', '🪢', 185, 0, 'mat'], placa_lembrada: ['Placa Lembrada', '🔩', 195, 0, 'mat'], espinho_porta: ['Espinho da Porta', '🌵', 210, 0, 'mat'],
    raiz_suspensa: ['Raiz Suspensa', '🪢', 140, 0, 'mat'], estilhaco_vivo: ['Estilhaço Vivo', '💠', 150, 0, 'mat'], eco_cidade: ['Eco da Cidade', '🏛️', 155, 0, 'mat'],
    placa_submersa: ['Placa Submersa', '🛡️', 165, 0, 'mat'], ovo_abismo: ['Ovo do Abismo', '🥚', 170, 0, 'mat'],
    cristal_tres: ['Cristal dos Três Irmãos', '🔱', 3500, 0, 'mat'], raiz_fonte: ['Raiz da Fonte', '🌑', 6000, 0, 'mat'],
    luz_suspensa: ['Luz Suspensa', '🕯️', 60, 0, 'comida', { heal: 0.35, spH: 0.15 }],
    // Vale dos Mortos e Ponte dos Mortos (Nv 55–72)
    unha_palida: ['Unha Pálida', '🤲', 95, 0, 'mat'], eco_voz: ['Eco de Voz', '🗣️', 100, 0, 'mat'], veu_branco: ['Véu Branco', '🤍', 120, 0, 'mat'],
    sombra_densa: ['Sombra Densa', '🌑', 125, 0, 'mat'], osso_ponte: ['Osso da Ponte', '🦴', 130, 0, 'mat'],
    cristal_memoria: ['Cristal de Memória', '🔮', 2200, 0, 'mat'], lasca_cajado: ['Lasca do Cajado Dourado', '✨', 4000, 0, 'mat'],
    flor_tumulo: ['Flor de Túmulo', '🥀', 40, 0, 'comida', { heal: 0.3, spH: 0.1 }],
    // Praia de Cômodo (Nv 18–34)
    garra: ['Garra Rubra', '🦀', 40, 0, 'mat'], tentaculo: ['Tentáculo Brilhante', '🎐', 48, 0, 'mat'], casco: ['Casco Espinhoso', '🐢', 60, 0, 'mat'],
    escama_mar: ['Escama do Mar', '🌊', 70, 0, 'mat'], coral: ['Coral Rubro', '🌺', 900, 0, 'mat'], coroa_caranguejo: ['Coroa do Rei Caranguejo', '👑', 2500, 0, 'mat'],
    agua_coco: ['Água de Coco', '🥥', 12, 30, 'comida', { heal: 0.12, spH: 0.08 }],
    // frutas e ervas (curam na hora, como as do Ragnarok)
    maca: ['Maçã Silvestre', '🍎', 4, 0, 'comida', { heal: 0.08 }], mel: ['Mel Escuro', '🍯', 12, 0, 'comida', { heal: 0.15 }],
    folha: ['Folha Verde', '🍃', 3, 0, 'comida', { heal: 0.05 }], erva_vermelha: ['Erva Vermelha', '🌺', 9, 0, 'comida', { heal: 0.2 }],
    erva_azul: ['Erva Azul', '🫐', 20, 0, 'comida', { spH: 0.25 }], figo: ['Figo do Deserto', '🟣', 10, 0, 'comida', { heal: 0.12 }],
    s_trigo: ['Semente de Trigo', '🌱', 2, 6, 'semente'], s_cenoura: ['Semente de Cenoura', '🌱', 4, 12, 'semente'],
    s_flor: ['Semente de Flor-da-Fonte', '🌱', 10, 30, 'semente'], racao: ['Ração', '🌾', 1, 4, 'racao'],
    trigo: ['Trigo', '🌾', 9, 0, 'colheita'], cenoura: ['Cenoura', '🥕', 15, 0, 'colheita'], flor: ['Flor-da-Fonte', '🌸', 40, 0, 'colheita'],
    ovo: ['Ovo', '🥚', 8, 0, 'colheita'], la: ['Lã', '🧶', 20, 0, 'colheita'], leite: ['Leite', '🥛', 14, 0, 'colheita'],
    pao: ['Pão de Trigo', '🍞', 10, 0, 'comida', { heal: 0.3 }],
    asa_mosca: ['Asa de Mosca', '🪰', 60, 300, 'tp', { use: 'tp' }],
    asa_borboleta: ['Asa de Borboleta', '🦋', 200, 900, 'tp', { use: 'tp' }],
    // reset (20/11): 3 de graça de cada; depois só comprando, e é caro de propósito
    reset_hab: ['Pergaminho do Esquecimento', '📜', 1, 80000, 'reset', { use: 'reset', alvo: 'hab' }],
    reset_atr: ['Pedra do Recomeço', '🔄', 1, 80000, 'reset', { use: 'reset', alvo: 'atr' }],
  };
  // ---------------- equipamentos (estilo Priston/Lineage): 8 espaços, raridade e conjuntos
  // mods: pow = dano (físico ou mágico, conforme o herói), def, hp, sp, crit, spd (velocidade)
  // [nome, ícone, espaço, preço na loja (0 = só cai de monstro), mods, raridade, conjunto]
  const GEAR = {
    arma_ferro: ['Arma de Ferro Velho', '⚔️', 'arma', 120, { pow: 6 }, 0],
    arma_cristal: ['Arma de Cristal', '🗡️', 'arma', 0, { pow: 14 }, 1],
    arma_essencia: ['Arma da Essência', '🔱', 'arma', 0, { pow: 26, crit: 0.03 }, 2],
    arma_cisma: ['Garra do Cisma', '🦴', 'arma', 0, { pow: 42, crit: 0.06 }, 3],
    capuz_couro: ['Capuz de Couro', '🪖', 'capacete', 0, { def: 2, hp: 15 }, 0, 'couro'],
    gibao_couro: ['Gibão de Couro', '🦺', 'armadura', 0, { def: 4, hp: 25 }, 0, 'couro'],
    luvas_couro: ['Luvas de Couro', '🧤', 'luvas', 0, { def: 1, pow: 2 }, 0, 'couro'],
    botas_couro: ['Botas de Couro', '🥾', 'botas', 0, { def: 1, spd: 0.04 }, 0, 'couro'],
    manto: ['Manto de Viajante', '🧥', 'armadura', 90, { def: 4, hp: 30 }, 0],
    turbante: ['Turbante das Areias', '👳', 'capacete', 0, { def: 4, hp: 30, crit: 0.01 }, 1, 'areias'],
    manto_areias: ['Manto das Areias', '🧥', 'armadura', 0, { def: 8, hp: 60 }, 1, 'areias'],
    luvas_areias: ['Braçadeiras das Areias', '🧤', 'luvas', 0, { def: 2, pow: 4, crit: 0.01 }, 1, 'areias'],
    sandalias: ['Sandálias das Dunas', '👡', 'botas', 0, { def: 2, spd: 0.07 }, 1, 'areias'],
    cota: ['Cota do Reino', '🦺', 'armadura', 420, { def: 10, hp: 90 }, 1],
    elmo_sentinela: ['Elmo da Sentinela', '⛑️', 'capacete', 0, { def: 8, hp: 60 }, 2, 'sentinela'],
    couraca_sentinela: ['Couraça da Sentinela', '🛡️', 'armadura', 0, { def: 16, hp: 140 }, 2, 'sentinela'],
    manoplas_sentinela: ['Manoplas da Sentinela', '🥊', 'luvas', 0, { def: 4, pow: 8 }, 2, 'sentinela'],
    grevas_sentinela: ['Grevas da Sentinela', '🥾', 'botas', 0, { def: 4, spd: 0.08, hp: 40 }, 2, 'sentinela'],
    arm_negra: ['Armadura Negra', '🥋', 'armadura', 0, { def: 18, hp: 180 }, 2],
    coroa_espinhos: ['Coroa de Espinhos', '👑', 'capacete', 0, { def: 14, hp: 120, pow: 8 }, 3, 'cisma'],
    manto_cisma: ['Manto do Cisma', '🧛', 'armadura', 0, { def: 26, hp: 260 }, 3, 'cisma'],
    garras_cisma: ['Garras do Cisma', '🧤', 'luvas', 0, { def: 6, pow: 14, crit: 0.03 }, 3, 'cisma'],
    passos_cisma: ['Passos do Cisma', '👢', 'botas', 0, { def: 6, spd: 0.12, hp: 80 }, 3, 'cisma'],
    anel_raiz: ['Anel de Raiz', '💍', 'anel', 150, { crit: 0.03, sp: 10 }, 0],
    anel_cristal: ['Anel de Cristal', '💍', 'anel', 0, { crit: 0.05, pow: 3 }, 1],
    anel_vazio: ['Anel do Vazio', '💍', 'anel', 0, { pow: 7, sp: 30 }, 2],
    anel_kravenox: ['Anel do Soberano', '💍', 'anel', 0, { pow: 12, crit: 0.06, hp: 100 }, 3],
    amuleto: ['Amuleto da Fonte', '📿', 'colar', 380, { sp: 40, hp: 40 }, 0],
    colar_sombra: ['Colar de Sombra', '📿', 'colar', 0, { crit: 0.04, hp: 50 }, 1],
    marca: ['Marca dos Quatro Espinhos', '✴️', 'colar', 0, { pow: 10, crit: 0.07, hp: 120 }, 3],
    // Valdora (Nv 24–36): o conjunto da guarda da cidade caída e a espada da estátua
    elmo_valdora: ['Elmo da Guarda de Valdora', '⛑️', 'capacete', 0, { def: 12, hp: 110 }, 2, 'valdora'],
    couraca_valdora: ['Couraça da Guarda de Valdora', '🛡️', 'armadura', 0, { def: 24, hp: 220 }, 2, 'valdora'],
    luvas_valdora: ['Manoplas de Valdora', '🧤', 'luvas', 0, { def: 6, pow: 12 }, 2, 'valdora'],
    botas_valdora: ['Botas de Valdora', '🥾', 'botas', 0, { def: 6, spd: 0.1, hp: 70 }, 2, 'valdora'],
    arma_valdora: ['Espada de Valdora', '⚔️', 'arma', 0, { pow: 34, crit: 0.04 }, 2],
    // Cidade Submersa (Nv 70–86): o conjunto do vazio e a lâmina de raiz negra (lendários)
    // Rio das Memórias (Nv 86–110): o conjunto e a lança do Guardião Branco
    elmo_memorias: ['Elmo das Lembranças', '🪖', 'capacete', 0, { def: 34, hp: 380, pow: 6 }, 3, 'memorias'],
    couraca_memorias: ['Couraça do Rio das Memórias', '🛡️', 'armadura', 0, { def: 66, hp: 660 }, 3, 'memorias'],
    luvas_memorias: ['Manoplas dos Três Espinhos', '🧤', 'luvas', 0, { def: 18, pow: 38, crit: 0.02 }, 3, 'memorias'],
    botas_memorias: ['Botas da Margem', '🥾', 'botas', 0, { def: 18, spd: 0.14, hp: 210 }, 3, 'memorias'],
    lanca_guardiao: ['Lança do Guardião Branco', '🔱', 'arma', 0, { pow: 96, crit: 0.07, hp: 150 }, 4],
    elmo_cidade: ['Elmo da Cidade Submersa', '🪖', 'capacete', 0, { def: 28, hp: 300 }, 3, 'cidade'],
    couraca_cidade: ['Couraça das Torres Rachadas', '🛡️', 'armadura', 0, { def: 56, hp: 560 }, 3, 'cidade'],
    luvas_cidade: ['Luvas de Cristal Vivo', '🧤', 'luvas', 0, { def: 15, pow: 30 }, 3, 'cidade'],
    botas_cidade: ['Botas do Caminho Invisível', '🥾', 'botas', 0, { def: 15, spd: 0.13, hp: 170 }, 3, 'cidade'],
    lamina_raiz: ['Lâmina de Raiz Negra', '🗡️', 'arma', 0, { pow: 78, crit: 0.09 }, 3],
    // Abismo do Cisma: dos Guardiões dos andares e do Verme Colossal
    // 🐉 Campeão Sombrio (Chefe da Guilda, castelo): só ele dá estas peças (pedido do Rone)
    lamina_campeao: ['Lâmina do Campeão Sombrio', '🗡️', 'arma', 0, { pow: 70, crit: 0.07, hp: 120 }, 4, 'campeao'],
    elmo_campeao: ['Elmo do Campeão Sombrio', '🪖', 'capacete', 0, { def: 20, hp: 200, pow: 8 }, 4, 'campeao'],
    couraca_campeao: ['Couraça do Campeão Sombrio', '🛡️', 'armadura', 0, { def: 36, hp: 380 }, 4, 'campeao'],
    manoplas_campeao: ['Manoplas do Campeão Sombrio', '🧤', 'luvas', 0, { def: 9, pow: 20, crit: 0.03 }, 4, 'campeao'],
    grevas_campeao: ['Grevas do Campeão Sombrio', '🥾', 'botas', 0, { def: 9, spd: 0.13, hp: 120 }, 4, 'campeao'],
    lamina_verme: ['Lâmina de Dente Colossal', '🦷', 'arma', 0, { pow: 125, crit: 0.1, spd: 0.06, hp: 250 }, 4],
    couraca_verme: ['Couraça de Quitina Abissal', '🪨', 'armadura', 0, { def: 100, hp: 1350, pow: 20 }, 4],
    anel_ninho: ['Anel do Ninho', '💍', 'anel', 0, { pow: 42, hp: 480, crit: 0.07, def: 24 }, 4],
    // PRIMORDIAL: só caem do Verme Colossal (o chefe mais impossível do jogo). As melhores peças que existem, de longe.
    presa_primordial: ['Presa Primordial do Verme', '🦷', 'arma', 0, { pow: 185, crit: 0.17, spd: 0.07, hp: 450 }, 5, 'primordial'],
    elmo_primordial: ['Bocarra Primordial', '🪖', 'capacete', 0, { def: 74, hp: 1000, pow: 52, crit: 0.08 }, 5, 'primordial'],
    carapaca_primordial: ['Carapaça Primordial', '🪨', 'armadura', 0, { def: 150, hp: 2000, pow: 44, crit: 0.06 }, 5, 'primordial'],
    anel_primordial: ['Anel do Ninho Primordial', '💍', 'anel', 0, { pow: 62, hp: 680, crit: 0.09, def: 34 }, 5, 'primordial'],
    coracao_verme: ['Coração do Verme Colossal', '❤️‍🔥', 'colar', 0, { pow: 58, crit: 0.15, hp: 850, sp: 360, spd: 0.06 }, 5, 'primordial'],
    // 💀 SEPULCRAL (10/12, pedido do Rone: "há 1 mês não vem equipamento melhor"): a faixa acima do Primordial, para qualquer classe, Nv 125.
    // Cai dos Guardiões do Ossuário do 5º ao 9º andar das Catacumbas (mais fundo, mais chance) e do Rei das Catacumbas no 10º.
    foice_sepulcral: ['Foice Sepulcral do Rei', '⚔️', 'arma', 0, { pow: 215, crit: 0.18, spd: 0.07, hp: 550 }, 5, 'sepulcro'],
    coroa_sepulcral: ['Coroa Sepulcral do Rei', '👑', 'capacete', 0, { def: 86, hp: 1200, pow: 60, crit: 0.08 }, 5, 'sepulcro'],
    couraca_sepulcral: ['Couraça Sepulcral do Trono', '🛡️', 'armadura', 0, { def: 175, hp: 2400, pow: 50, crit: 0.06 }, 5, 'sepulcro'],
    manoplas_sepulcrais: ['Manoplas Sepulcrais do Carrasco', '🧤', 'luvas', 0, { pow: 72, crit: 0.09, def: 36, hp: 520 }, 5, 'sepulcro'],
    grevas_sepulcrais: ['Grevas Sepulcrais', '👢', 'botas', 0, { spd: 0.15, def: 54, hp: 720, crit: 0.05 }, 5, 'sepulcro'],
    anel_sepulcral: ['Anel Sepulcral do Rei sem Nome', '💍', 'anel', 0, { pow: 72, hp: 800, crit: 0.1, def: 40 }, 5, 'sepulcro'],
    relicario_sepulcral: ['Relicário Sepulcral', '📿', 'colar', 0, { pow: 68, crit: 0.16, hp: 1000, sp: 420, spd: 0.06 }, 5, 'sepulcro'],
    // 🌀 Conjunto do Vazio (fendas.js, Rone 11/12): o passo depois do Sepulcral, do baú dos chefes das Fendas do Vazio (ou trocado por fragmentos)
    anel_setimo_sino: ['Anel do Sétimo Sino', '💍', 'anel', 0, { pow: 84, hp: 950, crit: 0.11, def: 46 }, 5, 'vazio'],
    badalo_silencio: ['Badalo do Silêncio', '📿', 'colar', 0, { pow: 78, crit: 0.18, hp: 1150, sp: 480, spd: 0.07 }, 5, 'vazio'],
    grevas_sentinela_vazio: ['Grevas da Sentinela do Vazio', '👢', 'botas', 0, { spd: 0.17, def: 64, hp: 840, crit: 0.06 }, 5, 'vazio'],
    elmo_gigante_cinzas: ['Elmo do Gigante das Cinzas', '⛑️', 'capacete', 0, { def: 118, hp: 1650, pow: 82, crit: 0.1 }, 5, 'vazio'],
    couraca_brasas: ['Couraça das Brasas Eternas', '🛡️', 'armadura', 0, { def: 238, hp: 3300, pow: 70, crit: 0.08 }, 5, 'vazio'],
    manoplas_cinzas_vivas: ['Manoplas das Cinzas Vivas', '🧤', 'luvas', 0, { pow: 98, crit: 0.12, def: 50, hp: 720 }, 5, 'vazio'],
    lamina_rei_vazio: ['Lâmina do Rei do Vazio', '⚔️', 'arma', 0, { pow: 300, crit: 0.22, spd: 0.09, hp: 800 }, 5, 'vazio'],
    // Vale dos Mortos (Nv 55–72): o conjunto da névoa e o cajado do Primeiro Guardião (lendários)
    capuz_vale: ['Capuz do Vale dos Mortos', '🧕', 'capacete', 0, { def: 22, hp: 240 }, 3, 'vale'],
    manto_vale: ['Manto da Névoa', '🌫️', 'armadura', 0, { def: 46, hp: 460 }, 3, 'vale'],
    luvas_vale: ['Luvas de Osso', '🧤', 'luvas', 0, { def: 12, pow: 24 }, 3, 'vale'],
    botas_vale: ['Botas da Ponte', '🥾', 'botas', 0, { def: 12, spd: 0.12, hp: 140 }, 3, 'vale'],
    cajado_guardiao: ['Cajado do Primeiro Guardião', '🪄', 'arma', 0, { pow: 64, crit: 0.08 }, 3],
    // Floresta Morta (Nv 40–55): o conjunto de raiz petrificada e a lança do Guardião Branco
    elmo_raiz: ['Elmo de Raiz Petrificada', '🪖', 'capacete', 0, { def: 16, hp: 150 }, 2, 'floresta'],
    manto_floresta: ['Manto da Floresta Morta', '🧥', 'armadura', 0, { def: 32, hp: 300 }, 2, 'floresta'],
    luvas_cristal: ['Luvas de Cristal Negro', '🧤', 'luvas', 0, { def: 8, pow: 16 }, 2, 'floresta'],
    botas_raiz: ['Botas de Raiz', '🥾', 'botas', 0, { def: 8, spd: 0.1, hp: 90 }, 2, 'floresta'],
    lanca_ordem: ['Lança da Ordem', '🔱', 'arma', 0, { pow: 46, crit: 0.06 }, 3],
    // Míticos: só o próprio Kravenox, no topo dos 30 andares, deixa cair (um garantido por vitória)
    arma_soberano: ['Espinho do Soberano', '🗡️', 'arma', 0, { pow: 130, crit: 0.14, hp: 300, spd: 0.05 }, 4, 'soberano'],
    coroa_soberano: ['Coroa do Soberano', '👑', 'capacete', 0, { def: 52, hp: 700, pow: 38, crit: 0.07 }, 4, 'soberano'],
    manto_soberano: ['Manto do Soberano Adormecido', '🦇', 'armadura', 0, { def: 105, hp: 1400, pow: 30, crit: 0.05 }, 4, 'soberano'],
    olho_kravenox: ['Olho de Kravenox', '🔴', 'colar', 0, { pow: 40, crit: 0.12, hp: 600, sp: 300, spd: 0.05 }, 4, 'soberano'],
  };
  const RARITY = [{ n: 'Comum', c: '#e8e4dc', hex: 0xe8e4dc }, { n: 'Raro', c: '#6ab0ff', hex: 0x4a90ff }, { n: 'Épico', c: '#c27aff', hex: 0xa050ff }, { n: 'Lendário', c: '#ffb640', hex: 0xffa020 }, { n: 'Mítico', c: '#ff4a4a', hex: 0xff2020 }, { n: 'Primordial', c: '#3dffd2', hex: 0x20ffc8 }];   // Primordial: só do Verme Colossal, acima de tudo
  const SETS = {
    couro: { name: 'Conjunto de Couro', bonus: { hp: 60, def: 3 } },
    areias: { name: 'Conjunto das Areias', bonus: { crit: 0.05, spd: 0.05, hp: 80 } },
    sentinela: { name: 'Conjunto da Sentinela', bonus: { def: 20, pow: 10, hp: 150 } },
    cisma: { name: 'Conjunto do Cisma', bonus: { pow: 25, def: 25, hp: 300, crit: 0.08 } },
    valdora: { name: 'Conjunto da Guarda de Valdora', bonus: { pow: 18, def: 22, hp: 220 } },
    memorias: { name: 'Conjunto do Rio das Memórias', bonus: { pow: 54, def: 58, hp: 660, crit: 0.06 } },
    cidade: { name: 'Conjunto da Cidade Submersa', bonus: { pow: 42, def: 46, hp: 520, crit: 0.05 } },
    vale: { name: 'Conjunto do Vale dos Mortos', bonus: { pow: 34, def: 38, hp: 420, crit: 0.04 } },
    floresta: { name: 'Conjunto da Floresta Morta', bonus: { pow: 24, def: 28, hp: 300 } },
    campeao: { name: 'Conjunto do Campeão Sombrio', bonus: { pow: 36, def: 34, hp: 420, crit: 0.06, spd: 0.04 } },
    // uma peça por amigo do Rone (desafios.js); bônus em níveis: 2, 4 e as 8 peças (o completo é muito mais forte)
    amigos: { name: 'Conjunto da Irmandade Eterna', pecas: 8, tiers: [[2, { pow: 15, def: 15, hp: 250 }], [4, { pow: 40, def: 35, hp: 600, crit: 0.05 }], [8, { pow: 120, def: 90, hp: 1800, crit: 0.15, spd: 0.15, sp: 300 }]] },
    soberano: { name: 'Conjunto do Soberano', bonus: { pow: 60, def: 50, hp: 800, crit: 0.12, spd: 0.1 } },
    sepulcro: { name: 'Conjunto Sepulcral do Rei', pecas: 7, tiers: [[3, { pow: 60, def: 50, hp: 800, crit: 0.05 }], [5, { pow: 120, def: 100, hp: 1800, crit: 0.1, spd: 0.06 }], [7, { pow: 190, def: 150, hp: 2900, crit: 0.17, spd: 0.13, sp: 350 }]] },
    vazio: { name: 'Conjunto do Vazio', pecas: 7, tiers: [[3, { pow: 70, def: 60, hp: 950, crit: 0.06 }], [5, { pow: 145, def: 120, hp: 2200, crit: 0.11, spd: 0.07 }], [7, { pow: 240, def: 185, hp: 3600, crit: 0.19, spd: 0.14, sp: 420 }]] },
    primordial: { name: 'Conjunto Primordial', pecas: 5, tiers: [[3, { pow: 55, def: 45, hp: 750, crit: 0.05 }], [5, { pow: 150, def: 120, hp: 2400, crit: 0.16, spd: 0.12, sp: 300 }]] },
  };
  for (const [id, [name, ic, slot, price, mods, rar, set]] of Object.entries(GEAR)) ITEMS[id] = { name, ic, kind: 'equip', slot, mods, rar, set, price: price || 0, sell: Math.round((price || [60, 220, 700, 2000, 15000, 60000][rar]) / 2) };
  // 🌀 as peças das Fendas mais fundas pedem o nível da fenda (se o nível máximo do jogo for menor, pedem o máximo)
  { const LM = typeof LV_MAX !== 'undefined' ? LV_MAX : 200; for (const id of ['elmo_gigante_cinzas', 'couraca_brasas', 'manoplas_cinzas_vivas']) ITEMS[id].lvReq = Math.min(200, LM); ITEMS.lamina_rei_vazio.lvReq = Math.min(300, LM); }
  const SLOTS = { arma: 'Arma', capacete: 'Capacete', armadura: 'Armadura', luvas: 'Luvas', botas: 'Botas', anel1: 'Anel', anel2: 'Anel', colar: 'Colar' };
  const MODN = { pow: 'Dano', def: 'Defesa', hp: 'HP', sp: 'SP', crit: 'Crítico', spd: 'Velocidade' };
  const modTxt = m => Object.entries(m || {}).map(([k, v]) => `${MODN[k]} +${['crit', 'spd'].includes(k) ? Math.round(v * 100) + '%' : v}`).join(' · ');
  for (const [id, [name, ic, sell, price, kind, extra]] of Object.entries(NEW)) ITEMS[id] = { name, ic, sell, price: price || sell * 2, kind, ...(extra || {}) };
  const it = id => ITEMS[id] || { name: id, ic: '❔', sell: 0, price: 0 };
  const has = (id, n = 1) => (P.inv[id] || 0) >= n;
  const add = (id, n) => { P.inv[id] = Math.max(0, (P.inv[id] || 0) + n); if (id === 'red' || id === 'blue') buildHotbar(); };

  // materiais que cada monstro solta
  const MOB_MAT = { memoriaAfogada: 'agua_memoria', lumeErrante: 'lume_memoria', raizRio: 'raiz_rio', soldadoMemoria: 'placa_lembrada', guardaEspinhos: 'espinho_porta', guardiaoBrancoRio: 'espinho_porta', pompom: 'gosma', zunzum: 'po_eco', fungolino: 'raiz', besouro: 'cristal', serpe: 'fio', guardiao: 'lasca', larva: 'gosma', verme: 'lasca', esfera: 'cristal', sentinela: 'lasca', kravenox: 'essencia', raizNegra: 'fibra', ecoCinza: 'cinza', larvaCinza: 'cinza', sentinelaMuralha: 'lasca', carrasco: 'essencia', larvaPernalta: 'membrana', raizOssuda: 'osso_raiz', larvaCristal: 'cristal_carne', larvaAntiga: 'placa_antiga', memoria: 'lembranca', guardiaoBranco: 'runa_ordem', raizSuspensa: 'raiz_suspensa', cristalVivo: 'estilhaco_vivo', ecoCidade: 'eco_cidade', sentinelaSubmersa: 'placa_submersa', larvaAbismo: 'ovo_abismo', sombraFonte: 'raiz_fonte', maoPalida: 'unha_palida', sussurro: 'eco_voz', damaSemOlhos: 'veu_branco', sombraVale: 'sombra_densa', guardaOssos: 'osso_ponte', primeiroGuardiao: 'lasca_cajado', caranguejo: 'garra', medusa: 'tentaculo', tartaruga: 'casco', serpenteOnda: 'escama_mar', reiCaranguejo: 'coroa_caranguejo' };
  for (const [t, m] of Object.entries(MOB_MAT)) if (MOBDEF[t]) MOBDEF[t].drops.push([m, MOBDEF[t].boss ? 1 : 0.55]);
  // tabela no jeito do Ragnarok: um comum (~20–30%), uma fruta/erva (~10%), um incomum e uma raridade (1–3%)
  const MOB_LOOT = {
    pompom: [['pele_larva', 0.3], ['maca', 0.12], ['nucleo_lumen', 0.01]],
    zunzum: [['asa_eco', 0.3], ['mel', 0.06], ['olho_eco', 0.01]],
    fungolino: [['casca', 0.3], ['folha', 0.2], ['muda', 0.012]],
    besouro: [['areia_rubra', 0.3], ['carapaca', 0.14], ['figo', 0.1], ['cristal_puro', 0.01]],
    serpe: [['veu', 0.18], ['areia_rubra', 0.2], ['erva_azul', 0.08], ['lagrima', 0.06]],
    larva: [['presa', 0.22], ['pele_larva', 0.3], ['erva_vermelha', 0.1]],
    verme: [['escama', 0.25], ['presa', 0.12], ['nucleo_ferro', 0.02]],
    esfera: [['estilhaco', 0.22], ['erva_azul', 0.1], ['po_estelar', 0.015]],
    sentinela: [['placa_vazio', 0.16], ['escama', 0.15], ['olho_vazio', 0.015]],
    guardiao: [['placa_vazio', 1], ['olho_vazio', 0.3], ['nucleo_ferro', 0.3]],
    raizNegra: [['seiva', 0.22], ['casca', 0.3], ['erva_vermelha', 0.12], ['espinho_negro', 0.012]],
    ecoCinza: [['brasa', 0.2], ['asa_eco', 0.25], ['sino', 0.012]],
    larvaCinza: [['pele_cinza', 0.24], ['brasa', 0.12], ['erva_vermelha', 0.1], ['ovo_cinza', 0.012]],
    sentinelaMuralha: [['brasao', 0.1], ['placa_vazio', 0.15], ['aco_valdora', 0.02]],
    carrasco: [['lamina_carrasco', 1], ['aco_valdora', 0.5], ['brasao', 1]],
    larvaPernalta: [['pele_larva', 0.3], ['seiva_branca', 0.08], ['erva_vermelha', 0.12], ['coracao_floresta', 0.006]],
    raizOssuda: [['casca', 0.35], ['membrana', 0.12], ['seiva_branca', 0.1], ['coracao_floresta', 0.012]],
    larvaCristal: [['cristal_puro', 0.03], ['erva_azul', 0.12], ['membrana', 0.15], ['fragmento_dourado', 0.006]],
    larvaAntiga: [['escama', 0.25], ['placa_vazio', 0.12], ['seiva_branca', 0.1], ['runa_ordem', 0.03]],
    memoria: [['po_estelar', 0.03], ['erva_azul', 0.15], ['fragmento_dourado', 0.012]],
    guardiaoBranco: [['runa_ordem', 1], ['coracao_floresta', 0.5], ['fragmento_dourado', 0.4]],
    raizSuspensa: [['luz_suspensa', 0.1], ['casca', 0.3], ['cristal_tres', 0.005]],
    cristalVivo: [['cristal_puro', 0.04], ['erva_azul', 0.12], ['cristal_tres', 0.008]],
    ecoCidade: [['luz_suspensa', 0.12], ['lembranca', 0.25], ['cristal_memoria', 0.01]],
    sentinelaSubmersa: [['placa_vazio', 0.2], ['luz_suspensa', 0.1], ['cristal_tres', 0.01]],
    larvaAbismo: [['essencia', 0.08], ['erva_azul', 0.12], ['cristal_tres', 0.01]],
    sombraFonte: [['cristal_tres', 0.8], ['cristal_memoria', 0.6], ['fragmento_dourado', 0.6]],
    memoriaAfogada: [['agua_memoria', 0.25], ['erva_azul', 0.1], ['cristal_memoria', 0.012]], lumeErrante: [['lume_memoria', 0.25], ['po_estelar', 0.05], ['cristal_memoria', 0.012]],
    raizRio: [['raiz_rio', 0.25], ['fibra', 0.12], ['nucleo_ferro', 0.02]], soldadoMemoria: [['placa_lembrada', 0.22], ['nucleo_ferro', 0.05], ['fragmento_dourado', 0.012]],
    guardaEspinhos: [['espinho_porta', 0.22], ['placa_lembrada', 0.12], ['fragmento_dourado', 0.015]], guardiaoBrancoRio: [['espinho_porta', 1], ['cristal_memoria', 0.7], ['fragmento_dourado', 0.7], ['selo_forja', 0.3]],
    maoPalida: [['flor_tumulo', 0.1], ['osso_raiz', 0.2], ['cristal_memoria', 0.006]],
    sussurro: [['erva_azul', 0.15], ['lembranca', 0.2], ['cristal_memoria', 0.01]],
    damaSemOlhos: [['flor_tumulo', 0.12], ['veu', 0.2], ['cristal_memoria', 0.012]],
    sombraVale: [['essencia', 0.06], ['erva_azul', 0.12], ['cristal_memoria', 0.012]],
    guardaOssos: [['placa_antiga', 0.2], ['flor_tumulo', 0.1], ['nucleo_ferro', 0.02]],
    primeiroGuardiao: [['cristal_memoria', 0.8], ['fragmento_dourado', 0.5], ['runa_ordem', 1]],
    caranguejo: [['agua_coco', 0.1]],                                              // os peixes e pérolas entram em praia.js
    medusa: [['erva_azul', 0.15], ['coral', 0.02]],
    tartaruga: [['agua_coco', 0.15], ['coral', 0.025]],
    serpenteOnda: [['escama', 0.15], ['coral', 0.035]],
    reiCaranguejo: [['coral', 0.8]],
  };
  for (const [t, l] of Object.entries(MOB_LOOT)) if (MOBDEF[t]) for (const d of l) if (ITEMS[d[0]]) MOBDEF[t].drops.push(d);
  // os Alfas (versões grandes) soltam o mesmo, com mais chance
  for (const t of Object.keys(MOB_LOOT)) { const A = MOBDEF['alfa_' + t]; if (A) for (const [id, ch] of MOB_LOOT[t]) A.drops.push([id, Math.min(1, ch * 2.5)]); }
  const GEAR_DROP = {
    pompom: [['capuz_couro', 0.04], ['botas_couro', 0.02]],
    zunzum: [['luvas_couro', 0.04], ['botas_couro', 0.03]],
    fungolino: [['gibao_couro', 0.03], ['anel_raiz', 0.03]],
    besouro: [['turbante', 0.025], ['luvas_areias', 0.025], ['arma_cristal', 0.02], ['anel_cristal', 0.015]],
    serpe: [['manto_areias', 0.02], ['sandalias', 0.012], ['colar_sombra', 0.015]],
    guardiao: [['couraca_sentinela', 0.12], ['arma_essencia', 0.15], ['arm_negra', 0.08]],
    larva: [['manoplas_sentinela', 0.012]],
    verme: [['grevas_sentinela', 0.015], ['arma_essencia', 0.01]],
    esfera: [['anel_vazio', 0.02], ['essencia', 0.02]],
    sentinela: [['elmo_sentinela', 0.02], ['manoplas_sentinela', 0.015], ['essencia', 0.03]],
    raizNegra: [['botas_valdora', 0.012], ['luvas_valdora', 0.01]],
    ecoCinza: [['elmo_valdora', 0.012], ['colar_sombra', 0.02]],
    larvaCinza: [['luvas_valdora', 0.012], ['couraca_valdora', 0.008]],
    raizSuspensa: [['luvas_cidade', 0.007]], cristalVivo: [['luvas_cidade', 0.007], ['elmo_cidade', 0.006]], ecoCidade: [['elmo_cidade', 0.007]],
    sentinelaSubmersa: [['couraca_cidade', 0.006], ['botas_cidade', 0.006]], larvaAbismo: [['botas_cidade', 0.007]],
    guardiaoBrancoRio: [['lanca_guardiao', 0.14], ['couraca_memorias', 0.15], ['elmo_memorias', 0.15], ['luvas_memorias', 0.15], ['botas_memorias', 0.15]],
    memoriaAfogada: [['elmo_memorias', 0.003]], raizRio: [['botas_memorias', 0.003]], soldadoMemoria: [['couraca_memorias', 0.003]], guardaEspinhos: [['luvas_memorias', 0.004]],
    sombraFonte: [['lamina_raiz', 0.12], ['couraca_cidade', 0.15], ['elmo_cidade', 0.15], ['luvas_cidade', 0.15], ['botas_cidade', 0.15]],
    maoPalida: [['luvas_vale', 0.008]], sussurro: [['capuz_vale', 0.008]], damaSemOlhos: [['manto_vale', 0.006], ['capuz_vale', 0.006]],
    sombraVale: [['botas_vale', 0.008]], guardaOssos: [['luvas_vale', 0.008], ['manto_vale', 0.006]],
    primeiroGuardiao: [['cajado_guardiao', 0.12], ['manto_vale', 0.15], ['capuz_vale', 0.15], ['luvas_vale', 0.15], ['botas_vale', 0.15]],
    larvaPernalta: [['botas_raiz', 0.01]], raizOssuda: [['elmo_raiz', 0.01], ['botas_raiz', 0.008]],
    larvaCristal: [['luvas_cristal', 0.01]], larvaAntiga: [['manto_floresta', 0.008], ['elmo_raiz', 0.008]], memoria: [['luvas_cristal', 0.01], ['manto_floresta', 0.006]],
    guardiaoBranco: [['lanca_ordem', 0.12], ['manto_floresta', 0.15], ['elmo_raiz', 0.15], ['luvas_cristal', 0.15], ['botas_raiz', 0.15]],
    sentinelaMuralha: [['couraca_valdora', 0.015], ['elmo_valdora', 0.015], ['arma_essencia', 0.02], ['essencia', 0.04]],
    carrasco: [['arma_valdora', 0.35], ['couraca_valdora', 0.25], ['elmo_valdora', 0.25], ['arm_negra', 0.2], ['anel_vazio', 0.15]],
    kravenox: [['marca', 0.5], ['arma_cisma', 0.3], ['coroa_espinhos', 0.25], ['manto_cisma', 0.2], ['garras_cisma', 0.2], ['passos_cisma', 0.2], ['anel_kravenox', 0.15]],
  };
  for (const [t, l] of Object.entries(GEAR_DROP)) if (MOBDEF[t]) MOBDEF[t].drops.push(...l);
  // ---------------- cartas de monstro (Ragnarok): caem muito raramente; encaixe num espaço de equipamento
  /* 22/12: "Carta da Guardião Branco" → "Carta do Guardião Branco" */
  const MASC = /^(Eco|Fragmento|Guardião|Carrasco|Caranguejo|Sussurro|Guarda|Cristal|Lume|Soldado|Rei|Verme|Esqueleto|Elo|Prisioneiro|Devoto|Espinho|Livro|Leitor|Portador|Vigia|Sem-Rosto|Besouro|Lamento|Cavaleiro|Sacerdote|Guerreiro|Escriba|Primeiro|Golem|Rato|Morcego|Javali|Lobo)\b/;
  const nomeCarta = n => /^O /.test(n) ? 'Carta do ' + n.slice(2) : /^A /.test(n) ? 'Carta da ' + n.slice(2) : /^Kravenox/.test(n) ? 'Carta de ' + n : (MASC.test(n) ? 'Carta do ' : 'Carta da ') + n;
  const LUGAR_NOVO = {};   /* tipo → nome do lugar, dos mapas que chegam em outro arquivo */
  const CARD_MOD = {
    pompom: { hp: 40 }, zunzum: { sp: 25 }, fungolino: { def: 3 }, besouro: { crit: 0.03 }, serpe: { spd: 0.05 },
    larva: { hp: 80, def: 2 }, verme: { def: 6 }, esfera: { sp: 50, pow: 3 }, sentinela: { pow: 8 }, guardiao: { pow: 12, def: 6 },
    kravenox: { pow: 20, crit: 0.05, hp: 200 },
    raizNegra: { def: 8, hp: 60 }, ecoCinza: { crit: 0.04, sp: 30 }, larvaCinza: { hp: 160 }, sentinelaMuralha: { pow: 10, def: 4 }, carrasco: { pow: 16, crit: 0.04 },
  };
  // cada carta só encaixa num tipo de peça (como no Ragnarok)
  const CARD_SLOT = { pompom: 'armadura', zunzum: 'capacete', fungolino: 'luvas', besouro: 'arma', serpe: 'botas', larva: 'armadura', verme: 'capacete', esfera: 'colar', sentinela: 'arma', guardiao: 'luvas', kravenox: 'anel', raizNegra: 'botas', ecoCinza: 'capacete', larvaCinza: 'armadura', sentinelaMuralha: 'arma', carrasco: 'luvas' };
  for (const [t, mods] of Object.entries(CARD_MOD)) {
    if (!MOBDEF[t]) continue;
    const id = 'carta_' + t, D = MOBDEF[t];
    ITEMS[id] = { name: nomeCarta(D.name), ic: '🃏', kind: 'carta', mods, mob: t, cslot: CARD_SLOT[t], sell: D.boss ? 900 : 300, price: 0 };
    D.drops.push([id, t === 'kravenox' ? 0.2 : D.boss || t === 'guardiao' ? 0.04 : 0.004]);
  }
  // os monstros que ainda não tinham carta ganham uma (atributo e peça sorteados pelo nome, sempre iguais)
  const KS_C = ['pow', 'def', 'hp', 'sp', 'crit', 'spd'], SL_C = ['arma', 'armadura', 'capacete', 'luvas', 'botas', 'colar'], hsC = t => { let h = 11; for (const c of t) h = (h * 33 + c.charCodeAt(0)) >>> 0; return h; };
  function cartaBase(t) {
    const D = MOBDEF[t], h = hsC(t), k = KS_C[h % 6], lv = D.lv || 1, f = D.boss || D.mini ? 1.6 : 1;
    const v = { pow: 2 + lv * 0.18, def: 1 + lv * 0.12, hp: 20 + lv * 5, sp: 10 + lv * 2.5, crit: 0.01 + lv * 0.0003, spd: 0.01 + lv * 0.0003 }[k] * f;
    ITEMS['carta_' + t] = { name: nomeCarta(D.name), ic: '🃏', kind: 'carta', mods: { [k]: ['crit', 'spd'].includes(k) ? Math.round(v * 1000) / 1000 : Math.round(v) }, mob: t, cslot: ['crit', 'sp', 'spd'].includes(k) && (h >>> 5) % 3 === 0 ? 'anel' : SL_C[(h >>> 3) % SL_C.length], sell: D.boss || D.mini ? 900 : 300, price: 0 };   // metade das cartas de crítico, SP e velocidade vai no anel (antes só existia 1 carta de anel)
    D.drops.push(['carta_' + t, D.boss || D.mini ? 0.04 : 0.004]);
  }
  for (const t of Object.keys(MOBDEF)) if (!t.startsWith('alfa_') && !ITEMS['carta_' + t] && t !== 'vermeColosso') cartaBase(t);
  // 🃏 carta nova e exclusiva do Campeão Sombrio (só ele dá): forte em tudo, encaixa na armadura
  ITEMS.carta_campeao = { name: 'Carta do Campeão Sombrio', ic: '🃏', kind: 'carta', mods: { pow: 14, def: 8, hp: 220, crit: 0.03 }, cslot: 'armadura', sell: 3000, price: 0, arte: '🐉' };
  /* 🐛 22/12: carta do Verme Colossal, com a pintura do Gemini (ele não tinha carta): 1 em 5 para quem ganhou o prêmio */
  ITEMS.carta_vermeColosso = { name: 'Carta do Verme Colossal', ic: '🃏', kind: 'carta', mods: { hp: 600, def: 14, pow: 10 }, mob: 'vermeColosso', cslot: 'armadura', sell: 3000, price: 0 }; if (MOBDEF.vermeColosso) MOBDEF.vermeColosso.drops.push(['carta_vermeColosso', 0.2]);
  ITEMS.emblema_campeao = { name: 'Emblema do Campeão', ic: '🎖️', kind: 'mat', sell: 0, price: 0 };   // 1 por vitória sobre o Campeão Sombrio; troca com o Guarda Odair
  // ---------------- cartas em 4 níveis (ideia do Rone): Simples, Forte, Invocada e Suprema; cada uma bem mais rara que a anterior
  const TIER_C = [[2, 'Forte', 1.6], [3, 'Invocada', 2.4], [4, 'Suprema', 3.5]];
  const niveisCarta = id => {
    const I = ITEMS[id];
    for (const [t, nome, f] of TIER_C) ITEMS[id + '_t' + t] = { ...I, name: `${I.name} ${nome}`, tier: t, mods: Object.fromEntries(Object.entries(I.mods).map(([k, v]) => [k, ['crit', 'spd'].includes(k) ? Math.round(v * f * 1000) / 1000 : Math.round(v * f)])), sell: I.sell * t * 2 };
  };
  for (const id of Object.keys(ITEMS).filter(k => ITEMS[k].kind === 'carta' && !/_t\d$/.test(k))) niveisCarta(id);
  /* mapas que chegam em outro arquivo (capitulos.js): cria a carta com os 4 níveis e diz ao Bestiário onde o bicho vive */
  window.cartaDeMonstro = (t, lugar) => { if (!MOBDEF[t]) return; if (!ITEMS['carta_' + t]) { cartaBase(t); niveisCarta('carta_' + t); } if (lugar) LUGAR_NOVO[t] = lugar; };
  // ✨ efeito único da Carta do Campeão Sombrio (nenhuma outra carta faz): + dano em tudo, cresce com o nível da carta
  const DANO_CAMPEAO = { carta_campeao: 0.10, carta_campeao_t2: 0.14, carta_campeao_t3: 0.18, carta_campeao_t4: 0.25 };
  for (const [id, v] of Object.entries(DANO_CAMPEAO)) if (ITEMS[id]) { ITEMS[id].danoX = v; ITEMS[id].efeito = `+${Math.round(v * 100)}% de todo o dano (efeito único)`; }
  function cartaBonus(k) { if (k !== 'dano') return 0; let v = 0; for (const sl in (P.cards || {})) { const c = P.cards[sl]; if (c && P.equip && P.equip[sl] && ITEMS[c] && ITEMS[c].danoX) v += ITEMS[c].danoX; } return v; }
  // quando uma carta cai, sorteia o nível: Simples 80% · Forte 15% · Invocada 4% · Suprema 1%
  function tierCarta(id) { const r = Math.random(); return r < 0.01 ? id + '_t4' : r < 0.05 ? id + '_t3' : r < 0.2 ? id + '_t2' : id; }
  // monstro sem desenho (os dos mapas novos são 3D): usa o ícone do material que ele solta
  const iconeMob = t => (ITEMS[MOB_MAT[t]] && ITEMS[MOB_MAT[t]].ic) || (MOBDEF[t] && MOBDEF[t].boss ? '👹' : '👾');
  // ---------------- caçadas do bestiário: 10 níveis por monstro; no nível 10 a carta dele é sua.
  // cada nível também deixa a carta dele um pouco mais fácil de cair (+10% da chance por nível). Nada de facilidade: chegar no 10 é longo.
  /* 05/12 (Rone: "aumenta muito, no Rag tinha que matar 100 mil"): o nível 10 agora pede 100 mil abatidos (chefe: 300) */
  const NIV_COMUM = [100, 500, 1500, 4000, 8000, 15000, 25000, 40000, 65000, 100000], NIV_CHEFE = [1, 3, 6, 12, 25, 45, 75, 120, 200, 300];
  const nivTab = t => { const D = MOBDEF[t] || {}; return D.boss || D.mini || D.field ? NIV_CHEFE : NIV_COMUM; };
  function nivelCaca(t) { const n = (P.bestiary || {})[t] || 0, T = nivTab(t); let lv = 0; while (lv < 10 && n >= T[lv]) lv++; return { lv, n, prox: lv < 10 ? T[lv] : null, ant: lv ? T[lv - 1] : 0 }; }
  const bonusCarta = t => 1 + nivelCaca(t).lv * 0.1;
  // refino (+1 a +15): cada nível soma 10% do dano/defesa/HP da peça. [coroas, chance, material]
  // material: 🔶 Minério Rúnico (arma, anéis, colar) ou 🔷 Pedra de Têmpera (capacete, armadura, luvas, botas), da Mina da Forja.
  // Até o +10, falhar só volta um nível (do +5 em diante). Do +11 ao +15, falhar QUEBRA a peça (ela some),
  // a não ser que use o 🔰 Selo da Forja Eterna (cai do Capataz da Mina): aí ela só volta um nível.
  const REF = [[100, 1, 1], [200, 1, 1], [400, 1, 2], [800, 1, 2], [1500, 0.8, 3], [2500, 0.7, 4], [4000, 0.6, 5], [6000, 0.5, 6], [9000, 0.4, 8], [13000, 0.35, 10],
    [20000, 0.3, 12], [30000, 0.25, 15], [45000, 0.2, 18], [65000, 0.15, 22], [90000, 0.1, 25]];
  const REF_MAX = REF.length, REF_QUEBRA = 10;
  const matRef = id => ['arma', 'anel', 'colar'].includes(ITEMS[id] && ITEMS[id].slot) ? 'minerio' : 'tempera';
  const refOf = id => (P.refine && P.refine[id]) || 0;
  const despOf = id => (P.desp && P.desp[id]) || 0;
  const nameOf = id => (refOf(id) ? '+' + refOf(id) + ' ' : '') + it(id).name + (despOf(id) ? ' ' + '★'.repeat(despOf(id)) : '');
  // ---------------- Despertar ★ (1 a 10): cada estrela soma 8% de TODOS os atributos da peça (no ★10, +80%).
  // Materiais só da Torre (🔺), do Abismo (🌑) e do Kravenox (🩸): a Torre, o Abismo e o chefe semanal sempre valem a pena.
  // [fragmentos, núcleos, lágrimas, coroas, chance]; se falhar, perde os materiais mas a peça fica como estava (não quebra).
  const DESP = [[5, 0, 0, 20000, 1], [10, 0, 0, 40000, 1], [15, 0, 0, 70000, 0.9], [20, 3, 0, 100000, 0.8], [25, 6, 0, 150000, 0.7],
    [30, 10, 0, 220000, 0.6], [35, 12, 1, 300000, 0.55], [40, 15, 2, 400000, 0.5], [50, 20, 3, 550000, 0.45], [60, 25, 5, 800000, 0.4]];
  const DESP_MAX = DESP.length;

  // ---------------------------------------------------------------- Sítio
  const CROPS = {
    trigo: { seed: 's_trigo', min: 3, n: [2, 3], color: 0xe8c050 },
    cenoura: { seed: 's_cenoura', min: 6, n: [2, 3], color: 0xff8a30 },
    flor: { seed: 's_flor', min: 15, n: [1, 2], color: 0xff7ec8 },
  };
  const ANIMALS = {
    galinha: { name: 'Galinha', price: 60, prod: 'ovo', min: 4, n: [1, 2], h: 0.78 },
    ovelha: { name: 'Ovelha', price: 220, prod: 'la', min: 8, n: [1, 2], h: 1.3 },
    vaca: { name: 'Vaca', price: 420, prod: 'leite', min: 10, n: [2, 3], h: 1.85 },
  };
  // 🌾 níveis da horta e do curral (pedido do Rone: "aumentar a qualidade da horta e do curral").
  // Cada nível: cresce/produz 12% mais rápido e rende +1 por colheita; o curral ainda ganha +2 vagas.
  const NIV_SITIO = [[0, {}], [20000, { gosma: 40, raiz: 40 }], [60000, { casca: 60, cristal: 40 }], [150000, { fibra: 80, seiva: 60 }], [350000, { membrana: 80, osso_raiz: 80 }], [800000, { placa_antiga: 100, estilhaco_vivo: 80 }]];
  const nivH = () => st.horta || 0, nivC = () => st.curral || 0;
  const MAX_ANIMALS_BASE = 8; let MAX_ANIMALS = 8;
  let st = { plots: Array(8).fill(null), animals: [], stall: null, pend: [] };
  function useSlot(n) {      // cada vaga de personagem tem o próprio Sítio
    SAVE = 'reino-vida-v1-' + n;
    st = { plots: Array(8).fill(null), animals: [], stall: null, pend: [] };
    try { const s = JSON.parse(localStorage.getItem(SAVE)); if (s) st = { ...st, ...s }; } catch (e) { }
    loaded = true;
  }
  let loaded = false;   // só salva depois de escolher a vaga (antes disso apagaria o Sítio da vaga 1)
  const save = () => { if (!loaded) return; try { localStorage.setItem(SAVE, JSON.stringify(st)); } catch (e) { } };
  setInterval(save, 8000); addEventListener('beforeunload', save);

  const F = FARM;
  const PLOTS = [];
  for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) PLOTS.push({ x: F.x - 8 + c * 4.4, z: F.z - 11 + r * 4.4 });
  const PEN = { x0: F.x - 12, x1: F.x + 2, z0: F.z + 4, z1: F.z + 13 };

  // construção do Sítio: canteiros de terra com borda de tábuas e plantas em cartões desenhados
  const woodM = PM('madeira.jpg', [1, 0.2], new THREE.Color(1.25, 1.1, 0.95));
  const soilM = PM('terra.jpg', [1, 1], new THREE.Color(1.75, 1.55, 1.4)), wetM = PM('terra.jpg', [1, 1], new THREE.Color(1.05, 0.9, 0.8));
  // textura de cada planta em cada fase (0 broto, 1 crescendo, 2 madura)
  function cropTex(crop, stage) {
    const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
    let sd = 11 + stage * 7 + crop.length * 13; const rn = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
    const leaf = (x, y, len, ang, w, col) => { g.save(); g.translate(x, y); g.rotate(ang); g.fillStyle = col; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(w, -len * 0.5, 0, -len); g.quadraticCurveTo(-w, -len * 0.5, 0, 0); g.fill(); g.restore(); };
    const greens = ['#4f7a2a', '#5e8a32', '#6b9a3a', '#3f6a22'];
    const H = stage === 0 ? 34 : stage === 1 ? 70 : 100;
    if (crop === 'trigo' && stage === 2) {
      for (let k = 0; k < 14; k++) {
        const x0 = 14 + rn() * 100, top = 128 - H + rn() * 20, lean = (rn() - 0.5) * 16, hue = 40 + rn() * 8;
        g.strokeStyle = `hsl(${hue},45%,42%)`; g.lineWidth = 2; g.beginPath(); g.moveTo(x0, 128); g.quadraticCurveTo(x0, 80, x0 + lean, top + 26); g.stroke();
        for (let j = 0; j < 7; j++) { g.fillStyle = `hsl(${hue},${62 + rn() * 12}%,${54 + rn() * 10}%)`; g.beginPath(); g.ellipse(x0 + lean + (j % 2 ? 2.5 : -2.5), top + 26 - j * 4.5, 2.2, 4.2, j % 2 ? 0.5 : -0.5, 0, 6.3); g.fill(); }
      }
    } else {
      const n = stage === 0 ? 5 : 9;
      for (let k = 0; k < n; k++) leaf(64 + (rn() - 0.5) * (stage ? 80 : 40), 128, H * (0.6 + rn() * 0.4), (rn() - 0.5) * 1.1, crop === 'cenoura' ? 4 : 7, greens[k % 4]);
      if (crop === 'cenoura' && stage >= 1) {                     // folhagem rendada da cenoura
        g.strokeStyle = '#5f9a34'; g.lineWidth = 1.2;
        for (let k = 0; k < 18; k++) { const x0 = 40 + rn() * 48, a = (rn() - 0.5) * 1.4, l = H * (0.5 + rn() * 0.5); g.beginPath(); g.moveTo(x0, 124); g.lineTo(x0 + Math.sin(a) * l, 124 - Math.cos(a) * l); g.stroke(); }
        if (stage === 2) for (let k = 0; k < 4; k++) { const x0 = 34 + k * 20 + rn() * 6; g.fillStyle = '#e07a24'; g.beginPath(); g.moveTo(x0 - 7, 116); g.lineTo(x0 + 7, 116); g.lineTo(x0, 128); g.fill(); g.fillStyle = '#f39a3c'; g.fillRect(x0 - 6, 115, 12, 3); }
      }
      if (crop === 'flor' && stage === 2) for (let k = 0; k < 6; k++) {   // flores rosadas abertas
        const x = 24 + rn() * 80, y = 128 - H + 10 + rn() * 36;
        g.strokeStyle = '#4f7a2a'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rn() - 0.5) * 10, 128); g.stroke();
        for (let pt = 0; pt < 5; pt++) { const a = pt / 5 * 6.28; g.fillStyle = pt % 2 ? '#f08ac8' : '#e46fb6'; g.beginPath(); g.ellipse(x + Math.cos(a) * 5, y + Math.sin(a) * 5, 5, 3.2, a, 0, 6.3); g.fill(); }
        g.fillStyle = '#ffe070'; g.beginPath(); g.arc(x, y, 2.6, 0, 6.3); g.fill();
      }
      if (crop === 'trigo' && stage === 1) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(190,170,60,.25)'; g.fillRect(0, 0, 128, 128); }
    }
    const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; return t;
  }
  const cropMats = {};
  const cropMat = (crop, stage) => {
    const k = crop + stage; if (cropMats[k]) return cropMats[k];
    const m = new THREE.MeshLambertMaterial({ map: cropTex(crop, stage), alphaTest: 0.4, side: THREE.DoubleSide });
    m.onBeforeCompile = sh => {
      sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', 'float faceDirection = 1.0; vec3 normal = normalize( vNormal ); vec3 geometryNormal = normal;');
      sh.uniforms.uTime = windU;
      sh.vertexShader = 'uniform float uTime;\n' + sh.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed = position; float h = max(position.y, 0.0); vec4 wp = modelMatrix * vec4(0.0, 0.0, 0.0, 1.0); transformed.x += sin(uTime * 2.0 + wp.x * 0.7 + wp.z * 0.5) * 0.12 * h * h;');
    };
    return (cropMats[k] = m);
  };
  const cropGeo = cardGeo([[0, 0.5, 0, 0, 0, 1.1, 1, -0.55, true], [0, 0.5, 0, Math.PI / 2, 0, 1.1, 1, -0.55, true]]);
  // canteiro: terra em montinho com sulcos (uma peça só), cercado por troncos roliços com estacas nos cantos
  const sitioG = new THREE.Group(); scene.add(sitioG);
  const leiraGeo = (() => {
    const g = new THREE.PlaneGeometry(3.5, 3.5, 14, 14).rotateX(-Math.PI / 2), ps = g.attributes.position;
    for (let i = 0; i < ps.count; i++) {
      const x = ps.getX(i), z = ps.getZ(i), borda = Math.min(1, (1.75 - Math.max(Math.abs(x), Math.abs(z))) / 0.45);
      ps.setY(i, Math.max(0, borda) * (0.16 + 0.07 * Math.cos(z / 1.05 * Math.PI * 2)) - 0.04);   // sulcos de 1,05 m
    }
    g.computeVertexNormals(); return g;
  })();
  const tora = new THREE.CylinderGeometry(0.13, 0.14, 3.75, 9).rotateZ(Math.PI / 2), estaca = new THREE.CylinderGeometry(0.07, 0.09, 0.62, 7);
  for (const p of PLOTS) {
    const y = groundY(p.x, p.z);
    p.soil = new THREE.Mesh(leiraGeo, soilM); p.soil.position.set(p.x, y + 0.05, p.z); p.soil.receiveShadow = true; scene.add(p.soil);
    p.ridges = [];
    for (const [dx, dz, ry] of [[0, -1.82, 0], [0, 1.82, 0], [-1.82, 0, Math.PI / 2], [1.82, 0, Math.PI / 2]]) { const b = new THREE.Mesh(tora, woodM); b.position.set(p.x + dx, y + 0.12, p.z + dz); b.rotation.y = ry; sitioG.add(b); }
    for (const [dx, dz] of [[-1.82, -1.82], [1.82, -1.82], [-1.82, 1.82], [1.82, 1.82]]) { const e = new THREE.Mesh(estaca, woodM); e.position.set(p.x + dx, y + 0.28, p.z + dz); sitioG.add(e); }
    p.g = new THREE.Group(); p.g.position.set(p.x, y + 0.2, p.z); scene.add(p.g);
    p.stalks = [];
    for (let i = 0; i < 9; i++) {
      const m = new THREE.Mesh(cropGeo, cropMat('trigo', 0));
      m.position.set((i % 3 - 1) * 1.0 + Math.sin(i * 7.1) * 0.12, 0, (Math.floor(i / 3) - 1) * 1.05); m.rotation.y = i * 1.3; p.g.add(m); p.stalks.push(m);
    }
    p.mark = null; p.markT = '';
  }
  // cerca do curral: postes roliços com ponta, travessas de galho (um pouco tortas)
  const postG = new THREE.CylinderGeometry(0.1, 0.12, 1.15, 8), pontaG = new THREE.ConeGeometry(0.1, 0.2, 8), railG = new THREE.CylinderGeometry(0.055, 0.06, 1, 7).rotateZ(Math.PI / 2);
  const fenceLine = (ax, az, bx, bz, gap) => {
    const len = Math.hypot(bx - ax, bz - az), n = Math.round(len / 1.6);
    // a cerca agora segura o personagem (antes dava para atravessar): obstáculos ao longo dela, menos no portão
    for (let d = 0; d <= len; d += 0.6) { const t = d / len; if (gap && Math.abs(t - 0.5) < 0.12) continue; addOb(ax + (bx - ax) * t, az + (bz - az) * t, 0.3); }
    for (let i = 0; i <= n; i++) {
      const t = i / n, x = ax + (bx - ax) * t, z = az + (bz - az) * t;
      if (gap && Math.abs(t - 0.5) < 0.14) continue;
      const m = new THREE.Mesh(postG, woodM); m.position.set(x, groundY(x, z) + 0.5, z); m.rotation.set(Math.sin(i * 3.1) * 0.05, i, Math.cos(i * 2.3) * 0.05); sitioG.add(m);
      const c = new THREE.Mesh(pontaG, woodM); c.position.set(x, groundY(x, z) + 1.17, z); sitioG.add(c);
      if (i < n && !(gap && Math.abs(t + 0.5 / n - 0.5) < 0.16)) for (const yy of [0.42, 0.82]) {
        const r = new THREE.Mesh(railG, woodM); const t2 = (i + 0.5) / n, rx = ax + (bx - ax) * t2, rz = az + (bz - az) * t2;
        r.position.set(rx, groundY(rx, rz) + yy + Math.sin(i * 5.7 + yy) * 0.03, rz); r.scale.x = len / n + 0.15; r.rotation.set(0, -Math.atan2(bz - az, bx - ax), Math.sin(i * 4.1 + yy * 9) * 0.04); sitioG.add(r);
      }
    }
  };
  fenceLine(PEN.x0, PEN.z0, PEN.x1, PEN.z0, true); fenceLine(PEN.x1, PEN.z0, PEN.x1, PEN.z1); fenceLine(PEN.x1, PEN.z1, PEN.x0, PEN.z1); fenceLine(PEN.x0, PEN.z1, PEN.x0, PEN.z0);
  house(F.x - 17, F.z - 1, Math.PI / 2, 6, 5, '#a0402a', 'wood');
  // fardos de feno, bebedouro, espantalho e caminho de terra
  {
    const hay = PM('palha.jpg', [2, 1], new THREE.Color(1.7, 1.5, 1.1)), hayEnd = PM('palha.jpg', [1, 1], new THREE.Color(1.5, 1.3, 0.95));
    const bale = (x, z, ry) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 1.3, 16), [hay, hayEnd, hayEnd]); m.rotation.z = Math.PI / 2; m.rotation.y = ry; m.position.set(x, groundY(x, z) + 0.72, z); m.castShadow = m.receiveShadow = true; scene.add(m); addOb(x, z, 0.9); };
    bale(F.x - 13.5, F.z + 1.8, 0.2); bale(F.x - 11.8, F.z + 2.2, -0.3); bale(F.x + 4.5, F.z + 15.2, 1.4);
    const tx = F.x - 5, tz = F.z + 12.2, ty = groundY(tx, tz);                                   // bebedouro no curral
    {                                                                                            // bebedouro: tronco escavado sobre dois cavaletes
      const cocho = new THREE.Group(); cocho.position.set(tx, ty, tz); sitioG.add(cocho);
      const casca = woodM.clone(); casca.side = THREE.DoubleSide;
      const meia = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 3, 14, 1, true, Math.PI / 2, Math.PI).rotateZ(Math.PI / 2), casca); meia.position.y = 0.72; cocho.add(meia);
      for (const sx2 of [-1.5, 1.5]) { const tampa = new THREE.Mesh(new THREE.CircleGeometry(0.45, 14, Math.PI, Math.PI).rotateY(Math.PI / 2), casca); tampa.position.set(sx2, 0.72, 0); cocho.add(tampa); }
      for (const sx2 of [-1.05, 1.05]) for (const k of [-1, 1]) { const pe = new THREE.Mesh(estaca, woodM); pe.scale.set(1, 1.1, 1); pe.position.set(sx2, 0.3, k * 0.22); pe.rotation.x = k * 0.35; cocho.add(pe); }
      const agua = new THREE.Mesh(new THREE.PlaneGeometry(2.96, 0.78).rotateX(-Math.PI / 2), new THREE.MeshPhongMaterial({ color: 0x3a6a7a, shininess: 90, specular: 0x6090a0 })); agua.position.y = 0.6; cocho.add(agua);
    }
    const sx = F.x - 3, sz = F.z - 6.6, sy = groundY(sx, sz), sg = new THREE.Group(); sg.position.set(sx, sy, sz); sg.rotation.y = 0.4; sitioG.add(sg);   // espantalho
    const pau = (r, h, x, y, z, rz = 0) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.85, r, h, 7), woodM); m.position.set(x, y, z); m.rotation.z = rz; sg.add(m); };
    pau(0.07, 2.5, 0, 1.2, 0); pau(0.05, 1.9, 0, 1.78, 0, Math.PI / 2 + 0.06);
    const panoM = new THREE.MeshLambertMaterial({ color: 0x7a5a42, side: THREE.DoubleSide }), remendoM = new THREE.MeshLambertMaterial({ color: 0x4a6a8a, side: THREE.DoubleSide });
    const camisa = new THREE.Mesh(new THREE.LatheGeometry([[0.2, 1.98], [0.3, 1.9], [0.32, 1.6], [0.36, 1.3], [0.44, 1.1]].map(([r, y]) => new THREE.Vector2(r, y - 1.55)), 12), panoM); camisa.scale.z = 0.7; camisa.position.y = 1.55; sg.add(camisa);
    for (const k of [-1, 1]) {
      const manga = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.17, 0.6, 9, 1, true).rotateZ(Math.PI / 2), panoM); manga.position.set(k * 0.55, 1.77, 0); sg.add(manga);
      const palha = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.3, 7).rotateZ(-k * Math.PI / 2), hay); palha.position.set(k * 0.95, 1.77, 0); sg.add(palha);
    }
    const remendo = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.18), remendoM); remendo.position.set(0.12, 1.45, 0.24); remendo.rotation.z = 0.2; sg.add(remendo);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.27, 12, 10), PM('palha.jpg', [1, 1], new THREE.Color(1.25, 1.05, 0.8))); head.scale.set(1, 1.12, 0.95); head.position.y = 2.25; sg.add(head);
    const hat = new THREE.Mesh(new THREE.LatheGeometry([[0.6, 0], [0.55, 0.03], [0.3, 0.06], [0.28, 0.3], [0.12, 0.45], [0.02, 0.48]].map(([r, y]) => new THREE.Vector2(r, y)), 14), hay); hat.position.y = 2.42; hat.rotation.z = 0.12; sg.add(hat);
    addOb(sx, sz, 0.4);
    const path = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 26), PM('terra.jpg', [1, 8], new THREE.Color(1.9, 1.7, 1.5))); path.rotation.x = -Math.PI / 2; path.position.set(F.x + 4.2, groundY(F.x + 4.2, F.z) + 0.04, F.z - 1); path.receiveShadow = true; scene.add(path);
    fundir(sitioG); decor(sitioG, 30);
  }
  // Fazendeira (NPC)
  {
    const n = { id: 'farm', name: 'Fazendeira Dália', x: F.x + 7, z: F.z - 4 };
    const g = new THREE.Group(); g.position.set(n.x, groundY(n.x, n.z), n.z); g.rotation.y = -Math.PI / 2; scene.add(g);
    const bang = bangSprite(); bang.position.y = 2.3; g.add(bang); n.bang = bang; n.g = g;
    addOb(n.x, n.z, 1.6); NPCS.push(n);
    if (typeof NPC_SPR !== 'undefined') NPC_SPR[n.name] = 'aldea';
  }

  // ---------------------------------------------------------------- animais em pixel art
  function pix(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; draw((x, y, ww, hh, col) => { g.fillStyle = col; g.fillRect(x, y, ww, hh); }); return c; }
  // pixel art dos animais: formas simples rasterizadas, com sombreado em faixas (luz de cima/esquerda) e contorno escuro
  function art(w, h, shapes, outline = '#1c1610') {
    const cell = new Array(w * h).fill(null);
    const hex = c => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
    for (const S of shapes) {
      const col = hex(S.c);
      let x0, y0, x1, y1, inside;
      if (S.e) { const [cx, cy, rx, ry] = S.e; x0 = cx - rx; x1 = cx + rx; y0 = cy - ry; y1 = cy + ry; inside = (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1; }
      else if (S.r) { const [rx, ry, rw, rh] = S.r; x0 = rx; y0 = ry; x1 = rx + rw; y1 = ry + rh; inside = (x, y) => x >= rx && x < rx + rw && y >= ry && y < ry + rh; }
      else { const P = S.p; x0 = Math.min(...P.map(q => q[0])); x1 = Math.max(...P.map(q => q[0])); y0 = Math.min(...P.map(q => q[1])); y1 = Math.max(...P.map(q => q[1]));
        inside = (x, y) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > y) !== (P[j][1] > y) && x < (P[j][0] - P[i][0]) * (y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; }; }
      for (let y = Math.max(0, Math.floor(y0)); y <= Math.min(h - 1, Math.ceil(y1)); y++) for (let x = Math.max(0, Math.floor(x0)); x <= Math.min(w - 1, Math.ceil(x1)); x++) {
        if (!inside(x + 0.5, y + 0.5)) continue;
        const i = y * w + x; if (S.clip && !cell[i]) continue;
        let k = 1;
        if (S.flat !== true) {                                  // faixas de luz: claro no alto/esquerda, escuro embaixo/direita
          const ny = (y + 0.5 - y0) / Math.max(1, y1 - y0), nx = (x + 0.5 - x0) / Math.max(1, x1 - x0), v = ny * 0.75 + nx * 0.25;
          k = v < 0.28 ? 1.14 : v < 0.62 ? 1.0 : v < 0.86 ? 0.84 : 0.72;
          if (S.dith && ((x + y) % 2 === 0) && v > 0.5) k *= 0.93;
        }
        cell[i] = col.map(c => Math.max(0, Math.min(255, Math.round(c * k))));
      }
    }
    const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), im = g.createImageData(w, h), o = hex(outline);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x; let v = cell[i];
      if (!v) { const n = (xx, yy) => xx >= 0 && yy >= 0 && xx < w && yy < h && cell[yy * w + xx]; if (n(x - 1, y) || n(x + 1, y) || n(x, y - 1) || n(x, y + 1)) v = o; else continue; }
      im.data.set([v[0], v[1], v[2], 255], i * 4);
    }
    g.putImageData(im, 0, 0); return c;
  }
  function drawAnimals() {
    // vaca malhada, de lado (olhando para a direita)
    SpriteKit.addCanvas('a_vaca', art(64, 46, [
      { r: [15, 30, 4, 12], c: '#a8a296' }, { r: [41, 30, 4, 12], c: '#a8a296' },                     // pernas do outro lado
      { r: [15, 41, 4, 2], c: '#2e241c', flat: true }, { r: [41, 41, 4, 2], c: '#2e241c', flat: true },
      { r: [8, 16, 2, 16], c: '#3a302a', flat: true }, { e: [8.5, 33, 2.2, 2.6], c: '#2a221c' },        // rabo
      { e: [28, 24, 20, 11], c: '#f2eee4', dith: true },                                                 // corpo
      { e: [21, 19, 7, 6], c: '#2c2622', clip: true }, { e: [35, 28, 6, 5], c: '#2c2622', clip: true }, { e: [13, 27, 4, 4], c: '#2c2622', clip: true }, { e: [33, 15, 4, 3], c: '#2c2622', clip: true },
      { e: [35, 34, 5, 3], c: '#eea2aa' },                                                               // úbere
      { r: [11, 30, 5, 13], c: '#ece6da' }, { r: [37, 30, 5, 13], c: '#ece6da' },                      // pernas da frente
      { r: [11, 41, 5, 3], c: '#2e241c', flat: true }, { r: [37, 41, 5, 3], c: '#2e241c', flat: true },
      { p: [[42, 14], [50, 10], [52, 22], [44, 26]], c: '#f2eee4' },                                    // pescoço
      { e: [53, 16, 7, 6.5], c: '#f2eee4' }, { e: [52, 13, 3.5, 3], c: '#2c2622', clip: true },        // cabeça
      { e: [58, 21, 4.5, 3.8], c: '#f0b2b2' }, { r: [60, 20, 1, 1], c: '#5a2a2a', flat: true },       // focinho
      { r: [54, 14, 2, 2], c: '#141010', flat: true }, { r: [54, 14, 1, 1], c: '#ffffff', flat: true }, // olho
      { e: [46, 11, 4, 2], c: '#e2dccf' }, { p: [[50, 9], [51, 4], [53, 9]], c: '#e8dcc0' }, { p: [[55, 9], [57, 4], [58, 9]], c: '#e8dcc0' },
    ]));
    // ovelha de lã fofa (cada tufo é sombreado à parte) e cara escura
    const wool = [];
    for (const [x, y, r] of [[12, 20, 6], [18, 15, 6.5], [26, 13, 6.5], [34, 14, 6.5], [40, 18, 6], [10, 27, 6], [17, 28, 6.5], [25, 29, 6.5], [33, 28, 6.5], [40, 25, 6], [21, 21, 7], [30, 21, 7]]) wool.push({ e: [x, y, r, r * 0.92], c: '#efe9dc', dith: true });
    SpriteKit.addCanvas('a_ovelha', art(56, 42, [
      { r: [14, 30, 3, 10], c: '#1e1a18' }, { r: [33, 30, 3, 10], c: '#1e1a18' },
      ...wool,
      { r: [11, 31, 4, 10], c: '#2e2824' }, { r: [30, 31, 4, 10], c: '#2e2824' },
      { e: [47, 20, 6, 5.5], c: '#2e2824' }, { e: [51, 23, 3.2, 2.6], c: '#3e3632' },                 // cabeça e focinho
      { e: [42, 16, 4, 2], c: '#2a2420' }, { e: [44, 13, 4.5, 3.5], c: '#f2ede2' },                   // orelha e topete
      { r: [48, 18, 2, 2], c: '#e8dcc0', flat: true }, { r: [49, 18, 1, 1], c: '#141010', flat: true },
    ]));
    // galinha
    SpriteKit.addCanvas('a_galinha', art(32, 30, [
      { r: [12, 21, 1, 6], c: '#d89a20', flat: true }, { r: [17, 21, 1, 6], c: '#e8a828', flat: true }, { r: [10, 27, 4, 1], c: '#d89a20', flat: true }, { r: [16, 27, 4, 1], c: '#e8a828', flat: true },
      { e: [6, 9, 3.5, 6], c: '#ece6da' }, { e: [9, 8, 3, 6], c: '#f4f0e6' },                          // rabo
      { e: [14, 16, 9.5, 7], c: '#f6f2ea', dith: true },                                               // corpo
      { e: [13, 16, 5.5, 3.6], c: '#e2dacb' },                                                         // asa
      { e: [22, 8, 4.5, 4.5], c: '#f6f2ea' },                                                          // cabeça
      { e: [21, 3, 1.8, 1.8], c: '#d63a2c' }, { e: [23.5, 2.8, 1.8, 2], c: '#d63a2c' }, { e: [25, 12, 1.3, 2], c: '#d63a2c' },
      { p: [[26, 7], [30, 8.5], [26, 10]], c: '#f0b020' }, { r: [23, 7, 1, 1], c: '#141010', flat: true },
    ]));
  }
  function iconSprite(txt) {
    const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
    x.font = '44px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, 32, 34);
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), depthTest: false, transparent: true })); s.scale.setScalar(0.7); s.renderOrder = 9; return s;
  }
  const ICONS = {};
  const icon = t => (ICONS[t] = ICONS[t] || iconSprite(t)).clone();
  const live = [];   // animais no mundo
  // jeito de andar: velocidade, passada, ritmo do passo e altura do pulinho, e como abaixa a cabeça para comer
  const ANDAR = { galinha: { vel: 1.5, passo: 3, freq: 16, amp: 0.16, bica: 9, cabeca: 0.5 }, ovelha: { vel: 0.75, passo: 4, freq: 8, amp: 0.09, bica: 2.2, cabeca: 0.25 }, vaca: { vel: 0.6, passo: 5, freq: 6, amp: 0.05, bica: 1.6, cabeca: 0.2 } };
  function spawnAnimal(a) {
    const A = ANIMALS[a.k], g = new THREE.Group(); scene.add(g);
    const act = SpriteKit.actor({ kind: 'one', img: 'a_' + a.k }, { h: A.h, faceRight: true });
    g.add(act.root);
    const x = rand(PEN.x0 + 1.5, PEN.x1 - 1.5), z = rand(PEN.z0 + 1.5, PEN.z1 - 1.5);
    const o = { a, A, g, act, x, z, tx: x, tz: z, face: rand(0, TAU), t: rand(0, 3), mark: null, markT: '' };
    live.push(o); return o;
  }

  // ---------------------------------------------------------------- estado
  const now = () => Date.now();
  const cropLeft = p => p ? Math.max(0, p.t + CROPS[p.c].min * MIN * (1 - 0.12 * nivH()) - now()) : 0;
  const prodLeft = a => a.fed ? Math.max(0, a.fed + ANIMALS[a.k].min * MIN * (1 - 0.12 * nivC()) - now()) : Infinity;
  const fmtT = ms => { const s = Math.ceil(ms / 1000); return s >= 60 ? `${Math.ceil(s / 60)} min` : `${s}s`; };

  function plant(i, crop) {
    const C = CROPS[crop];
    if (!has(C.seed)) { log(`Sem ${it(C.seed).name}. A <b>Fazendeira Dália</b> vende.`, 'bad'); return; }
    add(C.seed, -1); st.plots[i] = { c: crop, t: now() }; save();
    Audio8.sfx('pick'); burst(new THREE.Vector3(PLOTS[i].x, groundY(PLOTS[i].x, PLOTS[i].z) + 0.5, PLOTS[i].z), 0x8a6238, 12, 2, 0.6);
    log(`🌱 Plantou <b>${it(crop).name}</b>. Fica pronto em ${C.min} min (cresce mesmo com o jogo fechado).`, 'item');
  }
  function water(i) {
    const p = st.plots[i]; if (!p || p.w || cropLeft(p) <= 0) return;
    p.t -= cropLeft(p) * 0.35; p.w = 1; save();
    Audio8.sfx('pick'); burst(new THREE.Vector3(PLOTS[i].x, groundY(PLOTS[i].x, PLOTS[i].z) + 0.6, PLOTS[i].z), 0x6ab0ff, 16, 2, 0.6);
    log(`💧 Regou o canteiro. ${it(p.c).name} cresce mais rápido: falta ${fmtT(cropLeft(p))}.`, 'item');
  }
  function harvest(i) {
    const p = st.plots[i]; if (!p || cropLeft(p) > 0) return;
    const C = CROPS[p.c], n = irand(C.n[0], C.n[1]) + nivH(); add(p.c, n); st.plots[i] = null; save();
    Audio8.sfx('coin'); floater(PLOTS[i].x, groundY(PLOTS[i].x, PLOTS[i].z) + 1.5, PLOTS[i].z, `+${n} ${it(p.c).ic}`, 'zeny');
    log(`Colheu ${n}× <b>${it(p.c).name}</b>.`, 'item');
    if (Math.random() < 0.3) { add(C.seed, 1); log(`🌱 Sobrou uma <b>${it(C.seed).name}</b>.`, 'item'); }
    gainXp(4 + C.min);
  }
  function feed(o) {
    const food = has('racao') ? 'racao' : has('trigo') ? 'trigo' : null;
    if (!food) { log('Sem <b>Ração</b> nem <b>Trigo</b> para alimentar. A Fazendeira vende ração.', 'bad'); return; }
    add(food, -1); o.a.fed = now(); save(); Audio8.sfx('pick');
    log(`Alimentou a ${o.A.name.toLowerCase()} com ${it(food).name.toLowerCase()}. ${it(o.A.prod).ic} em ${o.A.min} min.`, 'item');
  }
  function collect(o) {
    if (prodLeft(o.a) > 0) return;
    const n = irand(o.A.n[0], o.A.n[1]) + nivC(); add(o.A.prod, n); o.a.fed = 0; save(); Audio8.sfx('coin');
    floater(o.x, groundY(o.x, o.z) + 1.6, o.z, `+${n} ${it(o.A.prod).ic}`, 'zeny');
    log(`Recolheu ${n}× <b>${it(o.A.prod).name}</b>.`, 'item');
  }
  function plantMenu(i) {
    const opts = Object.entries(CROPS).map(([c, C]) => ({ label: `${it(c).ic} ${it(c).name} — ${C.min} min (tem ${P.inv[C.seed] || 0} sementes)`, fn: () => { plant(i, c); } }));
    opts.push({ label: 'Cancelar' });
    dialog('🌱 Canteiro ' + (i + 1), 'O que plantar aqui? Cada semente rende 1 a 3 unidades.', opts);
  }

  // ---------------------------------------------------------------- Fazendeira
  const RECIPES = [
    { out: 'pao', n: 1, need: { trigo: 3 }, label: '🍞 Pão de Trigo (3 🌾)' },
    { out: 'red', n: 2, need: { cenoura: 2, ovo: 1 }, label: '🧪×2 Poção Vermelha (2 🥕 + 1 🥚)' },
    { out: 'blue', n: 1, need: { flor: 1, leite: 1 }, label: '💧 Poção Azul (1 🌸 + 1 🥛)' },
  ];
  function craft(r) {
    for (const [id, n] of Object.entries(r.need)) if (!has(id, n)) { log(`Falta ${it(id).name}.`, 'bad'); Audio8.sfx('miss'); return; }
    for (const [id, n] of Object.entries(r.need)) add(id, -n);
    add(r.out, r.n); Audio8.sfx('buff'); log(`Fez ${r.n}× <b>${it(r.out).name}</b>.`, 'gold');
  }
  function buyIt(id, n, price) {
    const c = Math.round(price * n * (1 - gBon('desc'))); if (P.zeny < c) { log('Coroas insuficientes!', 'bad'); Audio8.sfx('miss'); return false; }   // guilda nível 2+: 5% de desconto
    P.zeny -= c; add(id, n); Audio8.sfx('coin'); return true;
  }
  // encomenda do dia: a Fazendeira pede uma produção do Sítio e paga bem
  const ORDERS = [['trigo', 6], ['cenoura', 4], ['ovo', 4], ['leite', 3], ['la', 2], ['pao', 2], ['flor', 2]];
  function order() {
    const d = new Date().toDateString();
    if (!st.order || st.order.d !== d) { let h = 0; for (const ch of d) h = (h * 31 + ch.charCodeAt(0)) % 9973; const [id, n] = ORDERS[h % ORDERS.length]; st.order = { d, id, n, done: false }; }
    const o = st.order, pay = Math.round(it(o.id).sell * o.n * 2.5 + 40);
    return { ...o, pay, xp: 25 + o.n * 6 };
  }
  function talkFarm(eu) {
    const menu = () => dialog('Fazendeira Dália', `Olá, <b>${eu}</b>! Este é o Sítio de Solmira. Os canteiros e o curral são seus: plante, crie e venda o que quiser.<br><small>Coroas: <b>${P.zeny} cr</b> · Animais: ${st.animals.length}/${MAX_ANIMALS}</small>`, [
      { label: '🌱 Sementes e ração', fn: () => { seeds(); return true; } },
      { label: '🐔 Comprar animais', fn: () => { animals(); return true; } },
      { label: '🍳 Fazer receitas', fn: () => { recipes(); return true; } },
      { label: (o => o.done ? '📦 Encomenda do dia (entregue ✅)' : `📦 Encomenda do dia: ${o.n} ${it(o.id).ic} ${it(o.id).name}`)(order()), fn: () => { orderMenu(); return true; } },
      { label: '💰 Vender colheita', fn: () => { sellAll(['colheita']); menu(); return true; } },
      { label: `⬆️ Melhorar a horta (nível ${nivH()} de 5) e o curral (nível ${nivC()} de 5)`, fn: () => { melhorar(); return true; } },
      { label: 'Tchau' }]);
    const melhorar = () => {
      const op = (nome, ic, k, efeito) => { const n = (st[k] || 0) + 1; if (n > 5) return { label: `✅ ${nome} no nível máximo (5)`, fn: () => { melhorar(); return true; } };
        const [cr, mat] = NIV_SITIO[n], ok = P.zeny >= cr && Object.entries(mat).every(([id, q]) => (P.inv[id] || 0) >= q);
        const linhaMat = Object.entries(mat).map(([id, q]) => { const t = P.inv[id] || 0; return `<span class="sm-mat ${t >= q ? 'ok' : 'falta'}">${icoTxt(id)} ${it(id).name} <b>${Math.min(t, q)}/${q}</b></span>`; }).join('');
        return { label: `${nome} nível ${n}`, html: `<span class="sm-tit">${uiIc(ic, 'ico-in')} <b>${nome} → nível ${n}</b> · <span class="${P.zeny >= cr ? 'sm-okc' : 'sm-faltac'}">${cr.toLocaleString('pt-BR')} cr</span></span><span class="sm-mats">${linhaMat}</span>`, fn: () => {
          if (!ok) { faltaSitio(nome, n, cr, mat); return true; }
          P.zeny -= cr; for (const [id, q] of Object.entries(mat)) P.inv[id] -= q; st[k] = n; save(); Audio8.sfx('level'); burst(new THREE.Vector3(P.x, P.y + 1, P.z), 0x7dff6a, 24, 3, 0.8);
          log(`🌾 ${nome} no <b>nível ${n}</b>: ${efeito(n)}.`, 'gold'); melhorar(); return true; } }; };
      /* o que falta para melhorar, e onde caçar cada material (o jogador escolhe se quer ir) */
      const faltaSitio = (nome, n, cr, mat) => {
        const opts = [], linhas = [];
        if (P.zeny < cr) linhas.push(`🪙 Faltam <b>${(cr - P.zeny).toLocaleString('pt-BR')} cr</b>.`);
        for (const [id, q] of Object.entries(mat)) { const t = P.inv[id] || 0; if (t >= q) continue;
          const onde = typeof Mascotes !== 'undefined' && Mascotes.ondeAchar ? Mascotes.ondeAchar(id) : [];
          linhas.push(`${icoTxt(id)} <b>${it(id).name}</b>: faltam <b>${q - t}</b> (você tem ${t}).<br><small>Cai de: ${onde.length ? onde.slice(0, 4).map(o => `${o.nome} (Nv ${o.lv}, ${o.txt})`).join(' · ') : 'baús e eventos'}</small>`);
          const vai = onde.find(o => o.x != null);
          if (vai) opts.push({ label: `Caçar ${it(id).name}: ${vai.nome}`, html: `${uiIc('ic_mapa', 'ico-in')} Ir caçar <b>${it(id).name}</b> · ${vai.nome} (Nv ${vai.lv}, ${vai.txt})`, fn: () => { Mascotes.irPara(vai.x, vai.z, vai.nome); } }); }
        opts.push({ label: '← Voltar', fn: () => { melhorar(); return true; } });
        Audio8.sfx('miss');
        dialog(`${nome} → nível ${n}: o que falta`, linhas.join('<br>'), opts);
      };
      dialog('⬆️ Melhorar o Sítio', `Cada nível deixa tudo <b>12% mais rápido</b> e rende <b>+1</b> em cada colheita. O curral ainda ganha <b>+2 vagas</b> para animais.<br><small>Coroas: <b>${P.zeny.toLocaleString('pt-BR')} cr</b></small>`, [
        op('Horta', 'inv_sitio', 'horta', n => `plantas crescem ${n * 12}% mais rápido e cada colheita rende +${n}`),
        op('Curral', 'ic_pegada', 'curral', n => `animais produzem ${n * 12}% mais rápido, +${n} por produção e ${MAX_ANIMALS_BASE + 2 * n} vagas`),
        { label: '← Voltar', fn: () => { menu(); return true; } }]);
    };
    const seeds = () => dialog('Sementes e ração', `<small>Coroas: <b>${P.zeny} cr</b></small>`, [
      ...['s_trigo', 's_cenoura', 's_flor'].map(id => ({ label: `${it(id).name} ×5 — ${it(id).price * 5} cr (tem ${P.inv[id] || 0})`, fn: () => { buyIt(id, 5, it(id).price); seeds(); return true; } })),
      { label: `🌾 Ração ×10 — ${it('racao').price * 10} cr (tem ${P.inv.racao || 0})`, fn: () => { buyIt('racao', 10, it('racao').price); seeds(); return true; } },
      { label: '← Voltar', fn: () => { menu(); return true; } }]);
    const animals = () => dialog('Comprar animais', `Cada animal, alimentado, produz sozinho. <small>Coroas: <b>${P.zeny} cr</b></small>`, [
      ...Object.entries(ANIMALS).map(([k, A]) => ({ label: `${A.name} — ${A.price} cr (dá ${it(A.prod).ic} ${it(A.prod).name})`, fn: () => {
        MAX_ANIMALS = MAX_ANIMALS_BASE + 2 * nivC();
        if (st.animals.length >= MAX_ANIMALS) { log('O curral está cheio.', 'bad'); }
        else if (P.zeny >= A.price) { P.zeny -= A.price; const a = { k, fed: 0 }; st.animals.push(a); spawnAnimal(a); save(); Audio8.sfx('coin'); log(`Comprou uma <b>${A.name}</b>. Ela está no curral.`, 'gold'); }
        else { log('Coroas insuficientes!', 'bad'); }
        animals(); return true; } })),
      { label: '← Voltar', fn: () => { menu(); return true; } }]);
    const orderMenu = () => {
      const o = order();
      if (o.done) return dialog('Encomenda do dia', 'Já entregou a de hoje. Volte amanhã: cada dia é um pedido diferente.', [{ label: '← Voltar', fn: () => { menu(); return true; } }]);
      dialog('Encomenda do dia', `Preciso de <b>${o.n}× ${it(o.id).ic} ${it(o.id).name}</b> para a cidade. Pago <b>${o.pay} cr</b> e ensino um pouco do ofício (+${o.xp} XP).<br><small>Você tem ${P.inv[o.id] || 0}.</small>`, [
        { label: `Entregar ${o.n} ${it(o.id).ic}`, fn: () => {
          if (!has(o.id, o.n)) { log(`Falta ${it(o.id).name}.`, 'bad'); Audio8.sfx('miss'); orderMenu(); return true; }
          add(o.id, -o.n); P.zeny += o.pay; st.order.done = true; save(); gainXp(o.xp); Audio8.sfx('level'); banner('Encomenda entregue!'); log(`📦 Encomenda entregue: <b>+${o.pay} cr</b>, +${o.xp} XP.`, 'gold'); menu(); return true; } },
        { label: '← Voltar', fn: () => { menu(); return true; } }]);
    };
    const recipes = () => dialog('Receitas', 'A Fazendeira transforma a produção do Sítio.', [
      ...RECIPES.map(r => ({ label: r.label, fn: () => { craft(r); recipes(); return true; } })),
      { label: '← Voltar', fn: () => { menu(); return true; } }]);
    menu();
  }
  function gearShop() {
    const sh = () => dialog('⚔️ Equipamentos', `Equipe pela 🎒 mochila. Refino e forja: <b>Ferreiro Doran</b>, perto da praça. <small>Coroas: <b>${P.zeny} cr</b></small>`, [
      ...Object.keys(GEAR).filter(id => GEAR[id][3]).map(id => ({ label: `${it(id).ic} ${it(id).name} — ${it(id).price} cr (${modTxt(it(id).mods)})`, fn: () => { if (buyIt(id, 1, it(id).price)) log(`Comprou <b>${it(id).name}</b>. Equipe pela mochila 🎒.`, 'item'); sh(); return true; } })),
      { label: 'Sair' }]);
    sh();
  }
  // ---------------- Ferreiro: refino e forja (crafting estilo Lineage 2: materiais dos monstros viram equipamento)
  const FORGE = [
    { out: 'capuz_couro', need: { gosma: 5, po_eco: 3 }, z: 60 },
    { out: 'gibao_couro', need: { gosma: 6, raiz: 4 }, z: 80 },
    { out: 'luvas_couro', need: { gosma: 4, raiz: 3 }, z: 60 },
    { out: 'botas_couro', need: { po_eco: 5, raiz: 3 }, z: 60 },
    { out: 'arma_cristal', need: { cristal: 8, raiz: 4 }, z: 300 },
    { out: 'anel_cristal', need: { cristal: 6, fio: 2 }, z: 400 },
    { out: 'manto_areias', need: { fio: 8, cristal: 6 }, z: 600 },
    { out: 'couraca_sentinela', need: { lasca: 10, essencia: 2 }, z: 2000 },
    { out: 'arma_essencia', need: { lasca: 8, essencia: 3 }, z: 3000 },
    // com os materiais novos
    { out: 'anel_raiz', need: { casca: 6, muda: 1 }, z: 120 },
    { out: 'turbante', need: { areia_rubra: 8, veu: 2 }, z: 350 },
    { out: 'luvas_areias', need: { carapaca: 5, areia_rubra: 5 }, z: 350 },
    { out: 'sandalias', need: { areia_rubra: 6, pele_larva: 8 }, z: 350 },
    { out: 'colar_sombra', need: { veu: 6, lagrima: 1 }, z: 900 },
    { out: 'arm_negra', need: { escama: 10, presa: 6, nucleo_ferro: 1 }, z: 2500 },
    { out: 'elmo_valdora', need: { brasao: 3, pele_cinza: 6, aco_valdora: 1 }, z: 4000 },
    { out: 'luvas_valdora', need: { seiva: 6, brasa: 5, aco_valdora: 1 }, z: 4000 },
    { out: 'botas_valdora', need: { pele_cinza: 8, fibra: 8 }, z: 3500 },
    { out: 'couraca_valdora', need: { brasao: 5, placa_vazio: 6, aco_valdora: 2 }, z: 6000 },
    { out: 'arma_valdora', need: { lamina_carrasco: 1, aco_valdora: 2, brasa: 6 }, z: 8000 },
    { out: 'botas_raiz', need: { osso_raiz: 10, membrana: 8 }, z: 6000 },
    { out: 'elmo_raiz', need: { osso_raiz: 12, placa_antiga: 6, coracao_floresta: 1 }, z: 8000 },
    { out: 'luvas_cristal', need: { cristal_carne: 12, membrana: 6, fragmento_dourado: 1 }, z: 8000 },
    { out: 'manto_floresta', need: { placa_antiga: 12, lembranca: 8, coracao_floresta: 1 }, z: 10000 },
    { out: 'lanca_ordem', need: { runa_ordem: 3, placa_antiga: 15, fragmento_dourado: 2 }, z: 20000 },
    { out: 'botas_vale', need: { osso_ponte: 12, sombra_densa: 8 }, z: 14000 },
    { out: 'luvas_vale', need: { unha_palida: 14, osso_ponte: 8, cristal_memoria: 1 }, z: 16000 },
    { out: 'capuz_vale', need: { veu_branco: 14, eco_voz: 10, cristal_memoria: 1 }, z: 16000 },
    { out: 'manto_vale', need: { veu_branco: 16, sombra_densa: 12, cristal_memoria: 2 }, z: 22000 },
    { out: 'cajado_guardiao', need: { lasca_cajado: 2, cristal_memoria: 3, runa_ordem: 2 }, z: 40000 },
    { out: 'botas_cidade', need: { ovo_abismo: 12, raiz_suspensa: 10 }, z: 22000 },
    { out: 'luvas_cidade', need: { estilhaco_vivo: 14, raiz_suspensa: 8, cristal_tres: 1 }, z: 25000 },
    { out: 'elmo_cidade', need: { eco_cidade: 14, placa_submersa: 8, cristal_tres: 1 }, z: 25000 },
    { out: 'couraca_cidade', need: { placa_submersa: 16, estilhaco_vivo: 12, cristal_tres: 2 }, z: 32000 },
    { out: 'lamina_raiz', need: { raiz_fonte: 2, cristal_tres: 3, cristal_memoria: 2 }, z: 60000 },
  ].filter(r => ITEMS[r.out]);
  const needTxt = r => Object.entries(r.need).map(([id, n]) => `${n} ${it(id).ic}`).join(' + ') + ` + ${r.z} cr`;
  function forge() {
    const opts = FORGE.map(r => {
      const ok = P.zeny >= r.z && Object.entries(r.need).every(([id, n]) => has(id, n));
      return { label: `${ok ? '✅' : '▫️'} ${it(r.out).ic} ${it(r.out).name} — ${needTxt(r)}`, fn: () => {
        if (!ok) { const falta = Object.entries(r.need).filter(([id, n]) => !has(id, n)).map(([id, n]) => `${n - (P.inv[id] || 0)} ${it(id).ic} ${it(id).name}`); log(falta.length ? `Falta: ${falta.join(', ')}.` : 'Coroas insuficientes!', 'bad'); Audio8.sfx('miss'); forge(); return true; }
        for (const [id, n] of Object.entries(r.need)) add(id, -n);
        P.zeny -= r.z; add(r.out, 1); Audio8.sfx('anvil'); burst(new THREE.Vector3(P.x, P.y + 1.2, P.z), 0xff9040, 30, 4, 0.8);
        log(`⚒️ Doran forjou <b style="color:${RARITY[it(r.out).rar].c}">${it(r.out).ic} ${it(r.out).name}</b>! Equipe pela mochila.`, 'gold'); forge(); return true; } };
    });
    opts.push({ label: '← Voltar', fn: () => { smith(); return true; } });
    dialog('⚒️ Forjar', `Traga os materiais que os monstros soltam e eu faço a peça. <small>(✅ = você já tem tudo)</small><br><small>Coroas: <b>${P.zeny} cr</b></small>`, opts);
  }
  // desmontar: cada peça vira Pó de Forja (mais pela raridade e pelo refino); com o pó o Doran faz outra peça
  const poBase = id => [2, 5, 12, 30, 80, 200][ITEMS[id].rar || 0];                        // cópias sem refino (desmontar todos)
  const poDe = id => { const I = ITEMS[id]; return [2, 5, 12, 30, 80, 200][I.rar || 0] + refOf(id) * 5; };
  function refazer() {
    const pool = r => Object.keys(ITEMS).filter(k => { const I = ITEMS[k]; return I.kind === 'equip' && I.rar === r && !I.desafio && !I.preso && !['soberano', 'amigos', 'campeao'].includes(I.set) && !['lamina_verme', 'couraca_verme', 'anel_ninho'].includes(k); });
    const OP = [[1, 'rara', 40, 5000], [2, 'épica', 120, 20000], [3, 'lendária', 400, 60000]];
    const opts = OP.map(([r, nome, po, cr]) => ({ label: `🎲 Peça ${nome} sorteada — ${po} ⚙️ + ${cr.toLocaleString('pt-BR')} cr`, fn: () => {
      if ((P.inv.po_forja || 0) < po || P.zeny < cr) { log(`Falta material: precisa de ${po} ⚙️ Pó de Forja e ${cr.toLocaleString('pt-BR')} cr (você tem ${P.inv.po_forja || 0} ⚙️).`, 'bad'); return true; }
      const l = pool(r); if (!l.length) return; const id = l[Math.floor(Math.random() * l.length)];
      P.inv.po_forja -= po; P.zeny -= cr; add(id, 1); Audio8.sfx('level'); burst(new THREE.Vector3(P.x, P.y + 1, P.z), 0xffa040, 30, 3, 0.8);
      log(`⚒️ Doran fundiu o pó e fez <b style="color:${RARITY[r].c}">${it(id).ic} ${it(id).name}</b>!`, 'gold'); refazer(); return true; } }));
    opts.push({ label: '← Voltar', fn: () => { smith(); return true; } });
    dialog('♻️ Refazer com Pó de Forja', `Equipamento que você não quer mais vira <b>⚙️ Pó de Forja</b> (mochila → peça → <b>⚒️ Desmontar</b>). Com o pó eu faço uma peça nova, sorteada.<br>Você tem <b>${P.inv.po_forja || 0} ⚙️</b>.`, opts);
  }
  // 🔮 Encantamento temporário (ideia do Ludi e do Balhuk, como o gato que encanta no Ragnarok): o Doran sorteia um bônus
  // numa peça equipada e ele dura 3 horas (só enquanto a peça estiver vestida). Pagar de novo troca o sorteio.
  const ENC = [['pow', 'de força', 0.35, 8], ['def', 'de defesa', 0.35, 8], ['hp', 'de vida', 4, 80], ['crit', 'de crítico', 0.0006, 0.02], ['sp', 'de SP', 2, 40], ['spd', 'de velocidade', 0.0004, 0.02]];
  const encantoAtivo = () => P.encanto && P.encanto.ate > Date.now() && P.equip && P.equip[P.encanto.sl] === P.encanto.id;
  const encTxt = e => Object.entries(e.mods).map(([k, v]) => { const d = ENC.find(x => x[0] === k); return `+${k === 'crit' || k === 'spd' ? Math.round(v * 100) + '%' : Math.round(v)} ${d ? d[1] : k}`; }).join(', ');
  function encantar(volta) {
    const preco = Math.round(2000 * Math.max(10, P.lv)), sls = Object.keys(SLOTS).filter(sl => P.equip && P.equip[sl]);
    const at = encantoAtivo() ? `<br><br>✨ Ativo: <b>${encTxt(P.encanto)}</b> em <b>${it(P.encanto.id).name}</b> · faltam <b>${Math.ceil((P.encanto.ate - Date.now()) / 60000)} min</b>` : '';
    dialog('🔮 Encantamento temporário', `O Doran sopra a brasa sobre uma peça que você está usando e sorteia <b>dois bônus</b> que duram <b>3 horas</b> (só valem enquanto ela estiver vestida). Encantar de novo troca o sorteio.<br>Preço: <b>${preco.toLocaleString('pt-BR')} cr</b> · você tem ${P.zeny.toLocaleString('pt-BR')} cr.${at}`,
      [...sls.map(sl => ({ label: `🔮 ${SLOTS[sl]}: ${it(P.equip[sl]).name}`, fn: () => {
        if (P.zeny < preco) { log(`🔮 Faltam coroas: o encantamento custa ${preco.toLocaleString('pt-BR')} cr.`, 'bad'); Audio8.sfx('miss'); return true; }
        P.zeny -= preco; const mods = {}, pool = ENC.slice().sort(() => Math.random() - 0.5).slice(0, 2);
        for (const [k, , por, min] of pool) mods[k] = +(min + por * P.lv * (0.6 + Math.random() * 0.8)).toFixed(4);
        P.encanto = { sl, id: P.equip[sl], mods, ate: Date.now() + 3 * 3600e3 };
        Audio8.sfx('level'); banner('🔮 ENCANTADO'); log(`🔮 <b>${it(P.equip[sl]).name}</b> encantada por 3 horas: <b>${encTxt(P.encanto)}</b>.`, 'gold'); if (typeof save === 'function') save(); encantar(volta); return true; } })),
       { label: '← Voltar', fn: () => { volta(); return true; } }]);
  }
  function smith(eu) {
    dialog('💬 Ferreiro Doran', `${eu ? `Ah, <b>${eu}</b>. ` : ''}O fogo desta forja nunca apagou, nem no dia do Cisma. Trago o aço de volta à vida: refino suas peças e forjo novas com o que você trouxer das caçadas.`, [
      { label: '🔨 Refinar equipamento', fn: () => { refine(); return true; } },
      { label: '✨ Despertar equipamento (★1 a ★10)', fn: () => { despertar(); return true; } },
      { label: `🔮 Encantamento temporário (3 horas)${encantoAtivo() ? ' · ativo' : ''}`, fn: () => { encantar(() => smith(eu)); return true; } },
      { label: `⛏️ Mina da Forja: sozinho · restam ${typeof Minas !== 'undefined' ? Minas.restam() : 0} de 5 esta semana`, fn: () => { if (typeof Minas !== 'undefined') Minas.entrar(); } },
      { label: typeof Minas !== 'undefined' && Minas.corridaDoGrupo() ? `👥 Descer à Mina com o seu grupo (${Minas.corridaDoGrupo().nome} já começou)` : '👥 Mina da Forja em grupo (2 a 6: mais difícil, saque bem maior)', fn: () => { if (typeof Minas !== 'undefined') Minas.entrar('grupo'); } },
      { label: '🏆 Ranking da Mina da Forja', fn: () => { Ranking.mostrar('minas', () => smith(eu)); return true; } },
      { label: '⚒️ Forjar equipamento', fn: () => { forge(); return true; } },
      { label: '♻️ Refazer com Pó de Forja (peça nova sorteada)', fn: () => { refazer(); return true; } },
      { label: `⚗️ Oficina: trocar materiais de monstro · ${(P.oficina || 0).toLocaleString('pt-BR')} pontos`, fn: () => { oficina(() => smith(eu)); return true; } },
      { label: 'Até mais' }]);
  }
  // ---------------------------------------------------------------- ⚗️ Oficina do Doran (pedido do Rone: materiais não serviam para nada)
  // Materiais de monstro viram PONTOS DE OFÍCIO (o dobro do que o Mercador paga) e os pontos viram coisas úteis.
  // Não entram os materiais de forja, de evolução nem os de chefe (esses têm uso próprio).
  const NAO_OFICINA = new Set(['frag_fenda', 'po_forja', 'minerio', 'tempera', 'selo_forja', 'frag_cisma', 'nucleo_abismo', 'lagrima_soberano', 'presa_verme', 'quitina_colossal', 'frag_carta', 'fragmento_dourado', 'cristal_tres', 'raiz_fonte', 'coracao_floresta', 'runa_ordem', 'lamina_carrasco', 'essencia']);
  const LOJA_OF = [['po_forja', 10, 400], ['minerio', 1, 400], ['tempera', 1, 400], ['frag_carta', 1, 600], ['frag_cisma', 1, 900], ['red_m', 5, 1500], ['blue_m', 5, 3000], ['nucleo_abismo', 1, 4000], ['selo_forja', 1, 8000]];
  const matsOficina = () => Object.keys(P.inv).filter(id => P.inv[id] > 0 && ITEMS[id] && ITEMS[id].kind === 'mat' && !NAO_OFICINA.has(id) && (ITEMS[id].sell || 0) > 0 && Object.values(MOBDEF).some(d => (d.drops || []).some(([x]) => x === id)));
  function entregar(guarda) {
    let pts = 0, n = 0;
    for (const id of matsOficina()) { const q = Math.max(0, P.inv[id] - guarda); if (!q) continue; P.inv[id] -= q; n += q; pts += q * ITEMS[id].sell * 2; }
    if (!n) { log('⚗️ Não há materiais de monstro para entregar' + (guarda ? ' (além dos 10 de cada que ficam guardados).' : '.'), 'bad'); Audio8.sfx('miss'); return; }
    P.oficina = (P.oficina || 0) + pts; Audio8.sfx('anvil'); log(`⚗️ Você entregou <b>${n.toLocaleString('pt-BR')} materiais</b> na Oficina e ganhou <b>${pts.toLocaleString('pt-BR')} pontos de ofício</b> (total: ${P.oficina.toLocaleString('pt-BR')}).`, 'gold'); try { save(); } catch (e) { }
  }
  function oficina(voltar) {
    const lista = matsOficina(), valor = lista.reduce((a, id) => a + P.inv[id] * ITEMS[id].sell * 2, 0), pts = P.oficina || 0;
    dialog('⚗️ Oficina do Doran', `Esses pedaços de bicho que você junta têm valor, sim. Eu derreto, curto e transformo. Cada material vale <b>o dobro</b> do que o Mercador paga, em <b>pontos de ofício</b>.<br><small>Na mochila: <b>${lista.reduce((a, id) => a + P.inv[id], 0).toLocaleString('pt-BR')}</b> materiais de monstro (valem ${valor.toLocaleString('pt-BR')} pontos) · Seus pontos: <b>${pts.toLocaleString('pt-BR')}</b><br>Materiais de forja, de evolução e de chefe não entram: eles têm uso próprio.</small>`, [
      { label: '⚗️ Entregar todos os materiais de monstro', fn: () => { entregar(0); oficina(voltar); return true; } },
      { label: '⚗️ Entregar o excesso (guarda 10 de cada, para as receitas)', fn: () => { entregar(10); oficina(voltar); return true; } },
      ...LOJA_OF.map(([id, n, custo]) => ({ label: `${it(id).ic} ${n > 1 ? n + '× ' : ''}${it(id).name} — ${custo.toLocaleString('pt-BR')} pontos${pts < custo ? ' 🔒' : ''}`, fn: () => {
        if ((P.oficina || 0) < custo) { log('⚗️ Pontos de ofício insuficientes. Entregue mais materiais de monstro.', 'bad'); Audio8.sfx('miss'); return true; }
        P.oficina -= custo; P.inv[id] = (P.inv[id] || 0) + n; Audio8.sfx('coin'); if (typeof buildHotbar === 'function') buildHotbar();
        log(`⚗️ A Oficina fez <b>${n}× ${it(id).ic} ${it(id).name}</b> (−${custo.toLocaleString('pt-BR')} pontos).`, 'item'); try { save(); } catch (e) { } oficina(voltar); return true; } })),
      ...(voltar ? [{ label: '← Voltar', fn: () => { voltar(); return true; } }] : []), { label: 'Fechar' }]);
  }
  // forja e bigorna ao lado do Ferreiro
  {
    const fx = VIL.x - 14.6, fz = VIL.z - 9.6, fy = groundY(fx, fz), g = new THREE.Group(); g.position.set(fx, fy, fz); scene.add(g);
    const stone = PM('pedra.jpg', [1, 1], new THREE.Color(1.1, 1.05, 1)), metal = new THREE.MeshPhongMaterial({ color: 0x2a2a2e, shininess: 50, specular: 0x555560 });
    const box = (w, h, d, m, x, y, z) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; g.add(b); return b; };
    box(2.2, 1.1, 1.6, stone, 0, 0.55, 0);                                   // fornalha
    box(0.9, 2.6, 0.9, stone, -0.5, 2.4, -0.25);                             // chaminé
    const ember = box(1.2, 0.35, 0.05, new THREE.MeshBasicMaterial({ color: 0xff6a20, toneMapped: false }), 0, 0.75, 0.81);   // boca acesa
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,170,80,.9)'); gr.addColorStop(1, 'rgba(255,90,20,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    glow.position.set(0, 0.8, 1.0); glow.scale.setScalar(2.4); g.add(glow);
    glow.onBeforeRender = () => { const k = 0.75 + 0.25 * Math.sin(time * 7) * Math.sin(time * 3.1); glow.material.opacity = k; ember.material.color.setRGB(1, 0.35 + 0.15 * k, 0.1); };
    box(0.5, 0.6, 0.5, PM('madeira.jpg', [0.4, 0.4], 0x8a6a50), 2.2, 0.3, 1.2);   // cepo
    box(0.9, 0.22, 0.35, metal, 2.2, 0.71, 1.2); box(0.35, 0.14, 0.22, metal, 2.75, 0.75, 1.2);   // bigorna
    addOb(fx, fz, 1.6); addOb(fx + 2.2, fz + 1.2, 0.6);
  }
  // ---------------- refino: o Doran martela a peça na bigorna (animação) e o resultado aparece no fim
  let usarSelo = false;
  function refine() {
    P.refine = P.refine || {};
    const eq = Object.keys(SLOTS).map(sl => P.equip && P.equip[sl]).filter(Boolean).filter((v, i, a) => a.indexOf(v) === i);
    const selos = P.inv.selo_forja || 0;
    const opts = [];
    opts.push({ label: P.forjaSemAnim ? '⏩ Animação do refino: DESLIGADA (mais rápido) — toque para ligar' : '🎬 Animação do refino: ligada — toque para desligar', fn: () => { P.forjaSemAnim = !P.forjaSemAnim; save(); refine(); return true; } });   // pedido do Rone: a animação deixava mais lento
    if (eq.some(id => refOf(id) >= REF_QUEBRA && refOf(id) < REF_MAX)) opts.push({ label: usarSelo ? `🔰 Selo da Forja: LIGADO (tem ${selos}) — a peça não quebra` : `▫️ Selo da Forja: desligado (tem ${selos}) — toque para usar`, fn: () => { if (!usarSelo && !selos) { log('Você não tem 🔰 <b>Selo da Forja Eterna</b>. Ele cai do <b>Capataz da Mina</b>, no fim da Mina da Forja.', 'bad'); Audio8.sfx('miss'); } else usarSelo = !usarSelo; refine(); return true; } });
    for (const id of eq) {
      const r = refOf(id);
      if (r >= REF_MAX) { opts.push({ label: `${it(id).ic} +${r} ${it(id).name} — refino máximo`, fn: () => { refine(); return true; } }); continue; }
      const [z, ch, n] = REF[r], mat = matRef(id), arrisca = r >= REF_QUEBRA;
      const risco = arrisca ? (usarSelo ? ' · 🔰 protegida' : ' · ⚠️ se falhar, QUEBRA') : r >= 4 ? ' · se falhar, volta 1' : '';
      opts.push({ label: `${it(id).ic} ${nameOf(id)} → +${r + 1} — ${n} ${it(mat).ic} + ${z.toLocaleString('pt-BR')} cr · ${Math.round(ch * 100)}%${risco}`, fn: () => {
        if (P.zeny < z) { log('Coroas insuficientes!', 'bad'); Audio8.sfx('miss'); refine(); return true; }
        if ((P.inv[mat] || 0) < n) { log(`Falta material: precisa de <b>${n} ${it(mat).ic} ${it(mat).name}</b> (você tem ${P.inv[mat] || 0}). Ele cai na <b>⛏️ Mina da Forja</b> (fale com o Doran para descer).`, 'bad'); Audio8.sfx('miss'); refine(); return true; }
        const selo = arrisca && usarSelo && (P.inv.selo_forja || 0) > 0;
        if (arrisca && !selo) {
          dialog('⚠️ A peça pode QUEBRAR', `Do <b>+${REF_QUEBRA}</b> para cima, se o refino falhar a peça <b>QUEBRA e some para sempre</b>.<br>Chance de dar certo: <b>${Math.round(ch * 100)}%</b>.<br><small>Para não correr esse risco, use o 🔰 <b>Selo da Forja Eterna</b> (cai do Capataz da Mina): com ele, se falhar, a peça só volta um nível.</small>`, [
            { label: `🔨 Arriscar mesmo assim (${it(id).name})`, fn: () => { martelar(id, r, z, ch, n, mat, false); return true; } },
            { label: '← Voltar', fn: () => { refine(); return true; } }]);
          return true;
        }
        martelar(id, r, z, ch, n, mat, selo); return true; } });
    }
    if (!eq.length) opts.push({ label: 'Equipe uma peça para refinar.', fn: () => { refine(); return true; } });
    opts.push({ label: '← Voltar', fn: () => { smith(); return true; } });
    dialog('🔨 Refinar (até +15)', `Até <b>+4</b> sempre dá certo. Do <b>+5 ao +10</b> pode falhar e a peça volta um nível. <b style="color:#ff7060">Do +11 ao +15, se falhar, a peça QUEBRA e some</b>, a não ser que você use o 🔰 <b>Selo da Forja Eterna</b>. Cada + soma 10% de dano, defesa e HP da peça.<br><small>Arma, anéis e colar usam 🔶 <b>Minério Rúnico</b>; capacete, armadura, luvas e botas usam 🔷 <b>Pedra de Têmpera</b>. Os dois caem na ⛏️ Mina da Forja.<br>Você tem: <b>${P.inv.minerio || 0} 🔶 · ${P.inv.tempera || 0} 🔷 · ${P.inv.selo_forja || 0} 🔰 · ${P.zeny.toLocaleString('pt-BR')} cr</b></small>`, opts);
  }
  // paga, sorteia e mostra o Doran martelando; o resultado só vale no fim da animação (mas já fica decidido aqui, para não dar para fugir)
  function martelar(id, r, z, ch, n, mat, selo) {
    P.zeny -= z; add(mat, -n); if (selo) add('selo_forja', -1);
    const ok = Math.random() < ch, quebra = !ok && r >= REF_QUEBRA && !selo;
    let res;
    if (ok) { P.refine[id] = r + 1; res = 'sucesso'; }
    else if (quebra) {
      for (const sl of Object.keys(P.equip || {})) if (P.equip[sl] === id) { P.equip[sl] = null; break; }
      delete P.refine[id]; res = 'quebrou';
    } else { P.refine[id] = r >= 4 ? Math.max(4, r - 1) : r; res = 'falhou'; }
    try { save(); } catch (e) { }
    closeDialog();
    const anima = P.forjaSemAnim ? (o, fim) => { Audio8.sfx(o.res === 'sucesso' ? 'level' : 'miss'); fim(); } : (o, fim) => Forja.animar(o, fim);   // sem animação: resultado na hora
    anima({ ic: it(id).ic, nome: it(id).name, de: r, para: res === 'sucesso' ? r + 1 : res === 'falhou' ? P.refine[id] : 0, res, selo }, () => {
      if (res === 'sucesso') { log(`🔨 <b>SUCESSO!</b> <b>+${r + 1} ${it(id).name}</b>.`, 'gold'); if (r + 1 >= 7) banner(`Refino +${r + 1}!`); burst(new THREE.Vector3(P.x, P.y + 1.4, P.z), 0xffd060, 30, 4, 0.9); }
      else if (res === 'quebrou') log(`💥 <b>QUEBROU!</b> A <b>+${r} ${it(id).name}</b> se partiu na bigorna e sumiu.`, 'bad');
      else log(`🔨 O refino falhou${selo ? ' (o 🔰 Selo protegeu a peça)' : ''}: <b>${it(id).name}</b> ficou <b>+${P.refine[id]}</b>.`, 'bad');
      refine();
    });
  }
  // ---------------- Despertar ★
  function despertar() {
    P.desp = P.desp || {};
    const eq = Object.keys(SLOTS).map(sl => P.equip && P.equip[sl]).filter(Boolean).filter((v, i, a) => a.indexOf(v) === i);
    const tem = id => P.inv[id] || 0, opts = [];
    for (const id of eq) {
      const s = despOf(id);
      if (s >= DESP_MAX) { opts.push({ label: `${it(id).ic} ${nameOf(id)} — despertar máximo`, fn: () => { despertar(); return true; } }); continue; }
      const [fr, nu, la, z, ch] = DESP[s];
      const custo = [fr && `${fr} 🔺`, nu && `${nu} 🌑`, la && `${la} 🩸`].filter(Boolean).join(' + ');
      opts.push({ label: `${it(id).ic} ${nameOf(id)} → ★${s + 1} — ${custo} + ${z.toLocaleString('pt-BR')} cr · ${Math.round(ch * 100)}%`, fn: () => {
        if (P.zeny < z) { log('Coroas insuficientes!', 'bad'); Audio8.sfx('miss'); despertar(); return true; }
        const falta = [[fr, 'frag_cisma', 'na Torre do Cisma (guardiões e andares altos)'], [nu, 'nucleo_abismo', 'no Abismo do Cisma'], [la, 'lagrima_soberano', 'só do Primeiro Silêncio, no topo da Torre (sábado, 20h)']].find(([n, m]) => tem(m) < n);
        if (falta) { log(`Falta <b>${falta[0]} ${it(falta[1]).ic} ${it(falta[1]).name}</b> (você tem ${tem(falta[1])}). Cai ${falta[2]}.`, 'bad'); Audio8.sfx('miss'); despertar(); return true; }
        P.zeny -= z; add('frag_cisma', -fr); if (nu) add('nucleo_abismo', -nu); if (la) add('lagrima_soberano', -la);
        const ok = Math.random() < ch; if (ok) P.desp[id] = s + 1;
        try { save(); } catch (e) { }
        closeDialog();
        Forja.animar({ ic: it(id).ic, nome: it(id).name + (s ? ' ' + '★'.repeat(s) : ''), de: refOf(id), para: refOf(id), res: ok ? 'sucesso' : 'falhou', selo: false, desp: ok ? s + 1 : s }, () => {
          if (ok) { log(`✨ <b>DESPERTOU!</b> <b>${nameOf(id)}</b>: todos os atributos da peça +${(s + 1) * 8}%.`, 'gold'); if (s + 1 >= 5) banner(`★${s + 1} ${it(id).name}!`); burst(new THREE.Vector3(P.x, P.y + 1.4, P.z), 0xff6ad0, 40, 4, 1); }
          else log(`✨ O despertar falhou: os materiais se perderam, mas a <b>${nameOf(id)}</b> continua inteira.`, 'bad');
          despertar();
        });
        return true; } });
    }
    if (!eq.length) opts.push({ label: 'Equipe uma peça para despertar.', fn: () => { despertar(); return true; } });
    opts.push({ label: '← Voltar', fn: () => { smith(); return true; } });
    dialog('✨ Despertar (★1 a ★10)', `Cada <b>★</b> soma <b>8% de todos os atributos</b> da peça (no ★10, +80%), e vale junto com o refino. Se falhar, perde os materiais, mas a peça <b>não quebra</b>.<br>Materiais: <b>🔺 Fragmento do Cisma</b> (Torre do Cisma) <b>${tem('frag_cisma')}</b> · <b>🌑 Núcleo do Abismo</b> (Abismo) <b>${tem('nucleo_abismo')}</b> · <b>🩸 Lágrima do Soberano</b> (só do Kravenox) <b>${tem('lagrima_soberano')}</b>`, opts);
  }
  // vende ao NPC (materiais e colheita)
  function sellAll(kinds = ['mat', 'colheita']) {
    let z = 0, parts = [];
    for (const id in P.inv) { const I = ITEMS[id]; if (!I || !kinds.includes(I.kind) || !P.inv[id]) continue; z += I.sell * P.inv[id]; parts.push(`${P.inv[id]} ${I.ic}`); P.inv[id] = 0; }
    if (!z) { log('Nada para vender.', 'sys'); return; }
    P.zeny += z; Audio8.sfx('coin'); log(`Vendeu ${parts.join(', ')} por <b>${z} cr</b>.`, 'gold');
  }

  // ---------------------------------------------------------------- mochila (inventário com o personagem)
  // bônus que vale agora: conjuntos normais com 4 peças; os de níveis (Irmandade Eterna) pelo maior nível alcançado
  function setBonus(st, n) { const S_ = SETS[st]; if (!S_) return null; if (!S_.tiers) return n >= 4 ? S_.bonus : null; let b = null; for (const [q, bb] of S_.tiers) if (n >= q) b = bb; return b; }
  const setTxt = st => SETS[st].tiers ? SETS[st].tiers.map(([q, b]) => `${q === SETS[st].pecas ? 'completo' : q} peças: ${modTxt(b)}`).join(' · ') : `4 peças: ${modTxt(SETS[st].bonus)}`;
  // 🎚️ nível dos equipamentos (ideia do Ludi): renascido no nível 7 com o conjunto do Soberano matava bicho nível 30.
  // Cada peça tem um nível mínimo; abaixo dele não dá para vestir, e a que já está vestida fica "adormecida" (sem bônus).
  const NV_SET = { couro: 1, areias: 10, sentinela: 16, cisma: 20, valdora: 28, floresta: 40, vale: 55, campeao: 60, cidade: 70, memorias: 86, amigos: 90, soberano: 90, primordial: 100, sepulcro: 125, vazio: 140 };
  const NV_RAR = [1, 10, 25, 45, 70, 95], NVC = {};
  function nivelItem(id) {
    if (id in NVC) return NVC[id];
    const I = ITEMS[id]; let n = 0;
    if (!I || I.kind !== 'equip') n = 0;
    else if (I.lvReq) n = I.lvReq;
    else if (I.tierMin >= 3) n = 110;                                    // peças do Ossário (4ª classe)
    else if (I.set && NV_SET[I.set]) n = NV_SET[I.set];
    else { let m = 999; for (const t in MOBDEF) { const d = MOBDEF[t]; if (d.drops && d.drops.some(([x]) => x === id)) m = Math.min(m, d.lv || 999); }
      n = m < 999 ? Math.max(1, m - 3) : NV_RAR[Math.min(5, I.rar || 0)]; }
    return (NVC[id] = n);
  }
  const acordado = id => nivelItem(id) <= (P.lv || 1);
  function setCount() { const c = {}; for (const sl in (P.equip || {})) { const I = ITEMS[P.equip[sl]]; if (I && I.set && acordado(P.equip[sl])) c[I.set] = (c[I.set] || 0) + 1; } return c; }
  const gear = k => {
    let v = 0; for (const sl in (P.equip || {})) { const id = P.equip[sl]; if (id && ITEMS[id] && ITEMS[id].mods && acordado(id)) v += (ITEMS[id].mods[k] || 0) * (['pow', 'def', 'hp'].includes(k) ? 1 + 0.1 * refOf(id) : 1) * (1 + 0.08 * despOf(id)); }   // refino + despertar ★
    for (const sl in (P.cards || {})) { const c = P.cards[sl]; if (c && P.equip && P.equip[sl] && acordado(P.equip[sl]) && ITEMS[c]) v += ITEMS[c].mods[k] || 0; }   // carta só vale com peça no espaço
    if (encantoAtivo()) v += P.encanto.mods[k] || 0;   // 🔮 encantamento temporário
    if (k === 'pow' || k === 'def' || k === 'hp' || k === 'sp') v = Math.round(v);
    const sc = setCount(); for (const st in sc) { const B = setBonus(st, sc[st]); if (B) v += B[k] || 0; }
    return v;
  };
  let sel = null, tab = 'tudo', trashArm = null, cardPick = null;
  // cartas da mochila que cabem neste espaço (o anel vale para os dois anéis), as mais fortes primeiro
  const forcaCarta = c => { const m = it(c).mods || {}; return (m.pow || 0) + (m.def || 0) + (m.hp || 0) / 10 + (m.sp || 0) / 12 + (m.crit || 0) * 300 + (m.spd || 0) * 300; };
  const cartasPara = sl => Object.keys(P.inv).filter(c => P.inv[c] > 0 && ITEMS[c] && ITEMS[c].kind === 'carta' && (ITEMS[c].cslot === sl || (ITEMS[c].cslot === 'anel' && sl.startsWith('anel')))).sort((a, b) => forcaCarta(b) - forcaCarta(a));
  // abas da mochila (do lado direito)
  const TABS = [
    ['tudo', '🎒', 'Tudo', () => true],
    ['equip', '⚔️', 'Equip.', I => I.kind === 'equip'],
    ['mat', '🪨', 'Material', I => I.kind === 'mat'],
    ['carta', '🃏', 'Cartas', I => I.kind === 'carta'],
    ['uso', '🧪', 'Usáveis', I => !!(I.use || I.heal || I.spH)],
    ['sitio', '🌾', 'Sítio', I => ['semente', 'colheita', 'racao', 'comida'].includes(I.kind)],
    ['missao', '📜', 'Missão', (I, id) => typeof Quests !== 'undefined' && Quests.needItems && !!Quests.needItems()[id]],
  ];
  function invWin() {
    let w = $('invwin');
    if (!w) {
      w = document.createElement('div'); w.id = 'invwin'; w.className = 'win hidden'; $('hud').appendChild(w);
      w.addEventListener('click', e => { const t = e.target.closest('[data-a]'); if (!t) return; Audio8.sfx('click'); act(t.dataset.a, t.dataset.v); });
    }
    return w;
  }
  function migrateEquip() { P.equip = P.equip || {}; if (P.equip.acessorio) { const id = P.equip.acessorio; delete P.equip.acessorio; (ITEMS[id] && ITEMS[id].slot === 'anel' ? (P.equip.anel1 = id) : (P.equip.colar = id)); } }
  function bag() { migrateEquip(); $('statwin').classList.add('hidden'); $('skillwin').classList.add('hidden'); if (dialogOpen) closeDialog(); sel = null; renderInv(); invWin().classList.remove('hidden'); }
  function closeInv() { invWin().classList.add('hidden'); }
  // ---------------- comparar equipamento com o que está em uso
  const W = { pow: 1, def: 1.3, hp: 0.12, sp: 0.08, crit: 250, spd: 180 };
  const effMods = id => { const I = it(id), r = refOf(id), o = {}; for (const k in I.mods || {}) o[k] = (I.mods[k] || 0) * (['pow', 'def', 'hp'].includes(k) ? 1 + 0.1 * r : 1); return o; };
  const score = id => { if (!id) return 0; const m = effMods(id); let v = 0; for (const k in m) v += m[k] * (W[k] || 0); return v; };
  // peça em uso que seria trocada (anel: o pior dos dois, ou um espaço vazio)
  function rival(id) {
    const I = it(id); P.equip = P.equip || {};
    if (I.slot === 'anel') { const a = P.equip.anel1, b = P.equip.anel2; if (!a || !b) return null; return score(a) <= score(b) ? a : b; }
    return P.equip[I.slot] || null;
  }
  function ganho(id) { const cur = rival(id), sd = setDelta(id, cur), sv = o => { let v = 0; for (const k in o) v += o[k] * (W[k] || 0); return v; }; return score(id) + sv(sd.depois) - score(cur) - sv(sd.antes); }
  const better = id => ITEMS[id] && ITEMS[id].kind === 'equip' && podeUsar(id) && ganho(id) > 0.01;
  // 💀 peças das Catacumbas (catacumbas.js): cada uma é de UMA classe e só serve com a 4ª classe
  function podeUsar(id, avisar) {
    const I = ITEMS[id]; if (!I) return false;
    if (I.cls && I.cls !== P.cls) { if (avisar) { log(`🚫 <b>${I.name}</b> é só para ${typeof className === 'function' ? className(I.cls, P.gender) : I.cls}.`, 'bad'); Audio8.sfx('miss'); } return false; }
    if (I.kind === 'equip' && !acordado(id)) { if (avisar) { log(`🚫 <b>${I.name}</b> é para o <b>nível ${nivelItem(id)}</b> em diante.`, 'bad'); Audio8.sfx('miss'); } return false; }
    if (I.tierMin && (P.tier || 0) < I.tierMin) { if (avisar) { log(`🚫 <b>${I.name}</b> só pode ser usada por quem tem a <b>${I.tierMin + 1}ª classe</b>.`, 'bad'); Audio8.sfx('miss'); } return false; }
    return true;
  }   // já conta o bônus de conjunto
  // bônus de conjunto antes e depois da troca (pedido do Rone: tirar uma peça da Irmandade Eterna perde o bônus de 8 peças,
  // e a comparação de peça com peça não mostrava isso)
  function setTot(sc) { const o = {}; for (const st in sc) { const B = setBonus(st, sc[st]); if (B) for (const k in B) o[k] = (o[k] || 0) + B[k]; } return o; }
  function setDelta(id, cur) {
    const antes = setCount(), depois = { ...antes }, In = it(id), Ic = cur ? it(cur) : null;
    if (Ic && Ic.set) depois[Ic.set] = (depois[Ic.set] || 0) - 1;
    if (In.set) depois[In.set] = (depois[In.set] || 0) + 1;
    return { antes: setTot(antes), depois: setTot(depois) };
  }
  function compareHtml(id) {
    const cur = rival(id), a0 = effMods(id), b0 = cur ? effMods(cur) : {}, sd = setDelta(id, cur);
    const a = { ...a0 }, b = { ...b0 }; for (const k in sd.depois) a[k] = (a[k] || 0) + sd.depois[k]; for (const k in sd.antes) b[k] = (b[k] || 0) + sd.antes[k];
    const comSet = Object.keys(sd.antes).length || Object.keys(sd.depois).length;
    const keys = [...new Set([...Object.keys(a), ...Object.keys(b)])];
    const fmt = (k, v) => ['crit', 'spd'].includes(k) ? Math.round(v * 100) + '%' : Math.round(v);
    const rows = keys.map(k => { const d = (a[k] || 0) - (b[k] || 0), dv = ['crit', 'spd'].includes(k) ? Math.round(d * 100) : Math.round(d);
      return `<tr><td>${MODN[k]}</td><td>${b[k] ? fmt(k, b[k]) : '—'}</td><td>${a[k] ? fmt(k, a[k]) : '—'}</td><td class="${dv > 0 ? 'up' : dv < 0 ? 'down' : ''}">${dv > 0 ? '▲ +' + dv : dv < 0 ? '▼ ' + dv : '='}${dv && ['crit', 'spd'].includes(k) ? '%' : ''}</td></tr>`; }).join('');
    const sc2 = o => { let v = 0; for (const k in o) v += o[k] * (W[k] || 0); return v; }, sa = sc2(a), sb = sc2(b), verdict = !cur ? '<b class="up">Espaço vazio: equipe!</b>' : sa > sb + 0.01 ? '<b class="up">▲ Melhor que a sua</b>' : sa < sb - 0.01 ? '<b class="down">▼ Pior que a sua</b>' : '<b>= Igual à sua</b>';
    return `<div class="cmp">${verdict}<table><tr><th></th><th>${cur ? it(cur).ic + ' Em uso' : 'Em uso'}</th><th>${it(id).ic} Esta</th><th></th></tr>${rows}</table>${cur ? `<small>Comparando com: ${nameOf(cur)}</small>` : ''}${comSet ? '<br><small>🔗 Já conta o <b>bônus de conjunto</b> que você ganha ou perde com a troca.</small>' : ''}</div>`;
  }
  function renderInv() {
    P.equip = P.equip || {};
    const C = CLASSES[P.cls], spr = C.sprite ? (C.sprite.kind === 'dir' ? C.sprite.base + '_down_0' : C.sprite.base + '_down_0') : null;
    const img = spr && window.SPR && SPR[spr] ? `<img class="doll-img" src="data:image/png;base64,${SPR[spr]}">` : '';
    const slots = Object.entries(SLOTS).map(([sl, nm]) => { const id = P.equip[sl]; return `<div class="eslot${id ? ' on r' + (it(id).rar || 0) + (acordado(id) ? '' : ' alto') : ''}${sel === 'eq:' + sl ? ' sel' : ''}" data-a="eq" data-v="${sl}"><span class="ei">${id ? (typeof Icones !== 'undefined' ? Icones.html(id) : it(id).ic) : uiIc('slot_' + ({ anel1: 'joia', anel2: 'joia', colar: 'joia' }[sl] || sl), 'ui-ic slot-vazio')}</span><span><small>${nm}${P.cards && P.cards[sl] ? ' 🃏' : ''}</small><br>${id ? nameOf(id) : '<i>vazio</i>'}</span></div>`; }).join('');
    const allIds = Object.keys(P.inv).filter(id => P.inv[id] > 0 && ITEMS[id]);
    const tabF = (TABS.find(t => t[0] === tab) || TABS[0])[3], ids = allIds.filter(id => tabF(ITEMS[id], id));
    const tabsHtml = `<div class="itabs">${TABS.map(([k, ic, nm, f]) => { const n = allIds.filter(id => f(ITEMS[id], id)).length; return `<div class="itab${tab === k ? ' on' : ''}" data-a="tab" data-v="${k}"><span>${UI_TAB[k] ? uiIc(UI_TAB[k]) : ic}</span><small>${nm}</small>${k !== 'tudo' && n ? `<b>${n}</b>` : ''}</div>`; }).join('')}</div>`;
    const cells = ids.map(id => `<div class="icell${sel === id ? ' sel' : ''}${ITEMS[id].kind === 'equip' ? ' eq r' + ITEMS[id].rar + (acordado(id) ? '' : ' alto') : ''}" data-a="sel" data-v="${id}" title="${it(id).name}">${typeof Icones !== 'undefined' ? Icones.html(id) : `<span>${it(id).ic}</span>`}<b>${P.inv[id]}</b>${better(id) ? '<em class="better">▲</em>' : ''}</div>`).join('') || `<i class="empty">${tab === 'tudo' ? 'Vazia. Derrote monstros para juntar materiais.' : tab === 'missao' ? 'Nenhum item pedido pelas suas missões.' : 'Nada nesta aba.'}</i>`;
    let det = '<small>Toque num item para ver de perto.</small>', view = '';
    const slotName = sl => sl === 'anel' ? 'Anel' : SLOTS[sl] || 'Peça';
    const mobImg = t => { const k = typeof SPR_MOBS !== 'undefined' && SPR_MOBS[t] && SPR_MOBS[t].img; const b = k && SPR[k] ? SPR[k] : t === 'kravenox' && SPR.k_down_0 ? SPR.k_down_0 : null; return b ? `<img src="data:image/png;base64,${b}">` : `<span class="nopic">${iconeMob(t)}</span>`; };
    // carta desenhada: moldura dourada, retrato do monstro, bônus e onde encaixa
    /* 22/12: a carta grande usa a moldura e o retrato pintados; o nome fica na plaquinha */
    const cardArt = (I, id) => { const cid = id || Object.keys(ITEMS).find(k => ITEMS[k] === I), c = typeof Icones !== 'undefined' && cid ? Icones.carta(cid, 'grande') : null;
      return `<div class="carta-g">${c || ''}<b class="cg-t${I.name.length > 26 ? ' longo' : ''}">${I.name.replace(/^Carta (da |de |do |Arcana: )?/, '')}</b><span class="cg-b">${modTxt(I.mods)}</span></div>`; };
    const bigArt = (I, id) => I.kind === 'carta' ? cardArt(I, id) : `<div class="ibig r${I.kind === 'equip' ? I.rar : 'x'}">${typeof Icones !== 'undefined' && id ? Icones.html(id, 'big') : `<span>${I.ic}</span>`}</div>`;
    if (sel && sel.startsWith('eq:')) {
      const sl = sel.slice(3), id = P.equip[sl], cd = P.cards && P.cards[sl];
      if (id) {
        const I = it(id);
        view = `<div class="iview"><div class="iv-art">${bigArt(I, id)}${cd ? `<div class="iv-mini">${cardArt(it(cd), cd)}</div>` : ''}</div><div class="iv-txt">
          <b class="iv-n" style="color:${RARITY[I.rar || 0].c}">${nameOf(id)}</b><small>${RARITY[I.rar || 0].n} · ${slotName(sl.startsWith('anel') ? 'anel' : sl)} · ${acordado(id) ? `Nv ${nivelItem(id)} · equipado` : `<b style="color:#ff6a5a">Nv ${nivelItem(id)}: adormecido (sem bônus até o nível ${nivelItem(id)})</b>`}</small>
          <p>${modTxt(I.mods)}${refOf(id) ? `<br>🔨 Refino +${refOf(id)}: +${refOf(id) * 10}% de dano, defesa e HP` : ''}${I.set ? `<br>🔗 ${SETS[I.set].name} (${setTxt(I.set)})` : ''}${cd ? `<br>🃏 ${it(cd).name}: ${modTxt(it(cd).mods)}` : `<br><small>🃏 Espaço de carta vazio</small>`}</p>
          <div class="ibtn"><button data-a="unequip" data-v="${sl}">Tirar</button>${cartasPara(sl).length ? `<button data-a="cardlist" data-v="${sl}">🃏 ${cd ? 'Trocar' : 'Encaixar'} carta (${cartasPara(sl).length})</button>` : ''}${cd ? `<button data-a="uncard" data-v="${sl}">Tirar carta</button>` : ''}<button data-a="unsel">Fechar</button></div>
          ${cardPick === sl ? `<div class="clist"><b>🃏 Cartas que cabem em ${slotName(sl.startsWith('anel') ? 'anel' : sl)}</b>${cartasPara(sl).map(c => `<button data-a="cardpick" data-v="${c}">${it(c).name} <small>×${P.inv[c]}</small><br><em>${modTxt(it(c).mods)}</em></button>`).join('')}<button data-a="cardlist" data-v="">← Voltar</button></div>` : ''}</div></div>`;
      } else det = `<small>${SLOTS[sl]} vazio. Equipe algo da mochila.</small>`;
    } else if (sel && P.inv[sel] > 0) {
      const I = ITEMS[sel], btns = [];
      if (I.kind === 'equip') btns.push(`<button data-a="equip" data-v="${sel}">Equipar</button>`);
      if (I.kind === 'equip' && !I.preso && !I.desafio) btns.push(`<button data-a="desmontar" data-v="${sel}">⚒️ Desmontar (${poDe(sel)} ⚙️)</button>`);
      if (I.kind === 'equip' && !I.preso && !I.desafio && P.inv[sel] > 1) btns.push(`<button data-a="desmontartodos" data-v="${sel}">⚒️ Desmontar todos (${(poBase(sel) * P.inv[sel]).toLocaleString('pt-BR')} ⚙️)</button>`);
      if (I.sell > 0 && I.use !== 'pot') btns.push(`<button data-a="sell1" data-v="${sel}">💰 Vender 1 (${I.sell} cr)</button>`);
      if (I.sell > 0 && P.inv[sel] > 1 && I.use !== 'pot') btns.push(`<button data-a="sellall" data-v="${sel}">💰 Vender todos (${(I.sell * P.inv[sel]).toLocaleString('pt-BR')} cr)</button>`);
      if (I.kind !== 'montaria') btns.push(`<button data-a="trash" data-v="${sel}" class="${trashArm === sel ? 'danger' : ''}">${trashArm === sel ? '⚠️ Toque de novo para destruir' : '🗑️ Destruir'}</button>`);
      if (I.funde && P.inv[sel] >= 10) { const N = it(I.funde); btns.push(`<button data-a="fundir" data-v="${sel}">⚗️ Fundir 10 → 1 ${N.ic} ${N.name}</button>`); if (P.inv[sel] >= 20) btns.push(`<button data-a="fundirtodas" data-v="${sel}">⚗️ Fundir todas (${Math.floor(P.inv[sel] / 10) * 10} → ${Math.floor(P.inv[sel] / 10)})</button>`); }
      if (I.kind !== 'equip' && I.kind !== 'carta') btns.push(`<button data-a="ondecai" data-v="${sel}">${uiIc('ic_lanterna')} Onde cai?</button>`);
      if (I.use || I.heal) { btns.push(`<button data-a="use" data-v="${sel}">Usar</button>`); const on = naBarra('i:' + sel); btns.push(`<button data-a="hot" data-v="${sel}">${on ? '✖ Tirar do atalho' : '📌 Pôr no atalho'}</button>`); }
      let extra = '';
      if (I.kind === 'carta') {
        const ok = Object.keys(SLOTS).filter(sl => P.equip[sl] && (sl === I.cslot || (I.cslot === 'anel' && sl.startsWith('anel'))));
        ok.forEach(sl => btns.push(`<button data-a="card" data-v="${sl}">🃏 Encaixar em ${it(P.equip[sl]).name}</button>`));
        if (!ok.length) extra = `<br><small>Equipe ${I.cslot === 'arma' ? 'uma arma' : I.cslot === 'anel' ? 'um anel' : I.cslot === 'botas' ? 'botas' : I.cslot === 'luvas' ? 'luvas' : 'um ' + slotName(I.cslot).toLowerCase()} para encaixar esta carta.</small>`;
      }
      const txt = I.kind === 'equip' ? `${acordado(sel) ? `Nv ${nivelItem(sel)}` : `<b style="color:#ff6a5a">Nv ${nivelItem(sel)}</b>`} · ${RARITY[I.rar].n} · ${slotName(I.slot)}${I.set ? ` · 🔗 ${SETS[I.set].name}` : ''} · vende por ${I.sell} cr${compareHtml(sel)}`
        : I.kind === 'carta' ? `Carta de monstro · rara<p>${modTxt(I.mods)}${I.efeito ? `<br>✨ <b style="color:#ffb640">${I.efeito}</b>` : ''}<br>Encaixa em: <b>${slotName(I.cslot)}</b>${extra}<br><small>A carta vale enquanto houver uma peça no espaço.</small></p>`
        : I.kind === 'montaria' ? `Montaria lendária<p>Montado: <b>+25% de velocidade</b>. Montado não luta: ao atacar ou usar habilidade, você desce sozinho. Toque em <b>Usar</b> (ou ponha no atalho) para montar e descer. Não entra nas masmorras, na Arena nem na Guerra.</p>` : I.heal ? `Comida<p>Cura ${Math.round(I.heal * 100)}% do HP</p>` : I.use ? `Poção<p>${I.rec ? `Recupera <b>${Math.round(I.pct * 100)}%</b> do ${I.rec === 'hp' ? 'HP' : 'SP'} máximo${I.lvMin ? ` · a partir do <b>Nv ${I.lvMin}</b>${P.lv < I.lvMin ? ' 🔒' : ''}` : ''}` : `Recupera ${sel === 'blue' ? 'SP' : 'HP'}`}${I.funde ? `<br><small>⚗️ 10 desta se fundem em 1 ${it(I.funde).name} (Nv ${it(I.funde).lvMin}+).</small>` : ''}</p>` : `${I.kind === 'semente' ? 'Semente: plante no Sítio' : I.kind === 'colheita' ? 'Produção do Sítio' : 'Material de monstro: o Ferreiro Doran usa para forjar'}<p><small>Vende por ${I.sell} cr</small></p>`;
      view = `<div class="iview"><div class="iv-art">${bigArt(I, sel)}</div><div class="iv-txt"><b class="iv-n" style="color:${I.kind === 'equip' ? RARITY[I.rar].c : I.kind === 'carta' ? '#ffb640' : '#f0e6d0'}">${I.name}</b> <small>×${P.inv[sel]}</small><small>${txt}</small>
        <div class="ibtn">${btns.join('')}<button data-a="unsel">Fechar</button></div></div></div>`;
    }
    const mag = CLASSES[P.cls].magic;
    invWin().innerHTML = `<div class="wt">🎒 Mochila <small>· ${P.zeny} cr</small><span class="x" data-a="close">×</span></div>
      <div class="invb">
        <div class="doll"><div class="doll-fig">${img}<div class="doll-n">${P.name}<br><small>${typeof tierName === 'function' ? tierName() : className(P.cls, P.gender)} · Nv ${P.lv}</small><div class="dstat">${mag ? 'MATQ ' + stats.matk() : 'ATQ ' + stats.atk()} · DEF ${stats.def()} · HP ${stats.maxHp()}</div></div></div><div class="eslots">${slots}</div>
          ${Object.entries(setCount()).map(([st, n]) => { const B = setBonus(st, n); return `<div class="dset ${B ? 'on' : ''}">${SETS[st].name}: ${n}/${SETS[st].pecas || 4}${B ? ' ✅ ' + modTxt(B) : ''}</div>`; }).join('')}</div>
        <div class="invr"><div class="invc"><div class="igrid">${cells}</div><div class="idet">${det}</div>
          <div class="ibtn foot"><button data-a="ondecai">${uiIc('ic_lanterna')} Onde cai?</button><button data-a="trade">${uiIc('btn_trocar')} Trocar</button><button data-a="stall">${uiIc('btn_banca')} ${st.stall ? 'Fechar banca' : 'Abrir banca'}</button></div></div>${tabsHtml}</div>${view}
      </div>`;
  }
  function act(a, v) {
    if (a === 'close') return closeInv();
    if (a === 'sel') sel = sel === v ? null : v;
    if (a === 'unsel') sel = null;
    if (a !== 'trash') trashArm = null;
    if (a === 'desmontar' && P.inv[v] > 0) { const n = poDe(v); P.inv[v]--; P.inv.po_forja = (P.inv.po_forja || 0) + n; if (!P.inv[v] && P.refine) delete P.refine[v]; Audio8.sfx('hit'); log(`⚒️ Você desmontou <b>${it(v).name}</b> e ganhou <b>${n} ⚙️ Pó de Forja</b>. Com ele o Ferreiro Doran faz uma peça nova.`, 'item'); if (!P.inv[v]) sel = null; }
    if ((a === 'fundir' || a === 'fundirtodas') && it(v).funde && P.inv[v] >= 10) {
      const k = a === 'fundir' ? 1 : Math.floor(P.inv[v] / 10), N = it(it(v).funde);
      P.inv[v] -= k * 10; P.inv[it(v).funde] = (P.inv[it(v).funde] || 0) + k; Audio8.sfx('buff'); buildHotbar();
      log(`⚗️ <b>${k * 10}× ${it(v).ic} ${it(v).name}</b> se fundiram em <b>${k}× ${N.ic} ${N.name}</b>${P.lv < N.lvMin ? ` <small>(usa a partir do Nv ${N.lvMin})</small>` : ''}.`, 'item');
      if (!(P.inv[v] > 0)) sel = null; try { save(); } catch (e) { }
    }
    if (a === 'desmontartodos' && P.inv[v] > 0) { const q = P.inv[v], n = poBase(v) * q; P.inv[v] = 0; P.inv.po_forja = (P.inv.po_forja || 0) + n; Audio8.sfx('anvil'); log(`⚒️ Você desmontou <b>${q}× ${it(v).name}</b> de uma vez e ganhou <b>${n} ⚙️ Pó de Forja</b>.`, 'item'); sel = null; }
    if (a === 'sell1' || a === 'sellall') { const n = a === 'sell1' ? 1 : P.inv[v], z = ITEMS[v].sell * n; P.inv[v] -= n; P.zeny += z; Audio8.sfx('coin'); log(`💰 Vendeu ${n}× <b>${it(v).name}</b> por <b>${z.toLocaleString('pt-BR')} cr</b>.`, 'gold'); if (!P.inv[v]) sel = null; buildHotbar(); }
    if (a === 'trash') { if (trashArm !== v) trashArm = v; else { const n = P.inv[v]; P.inv[v] = 0; trashArm = null; sel = null; Audio8.sfx('miss'); log(`🗑️ Destruiu ${n}× <b>${it(v).name}</b>.`, 'sys'); buildHotbar(); } }
    if (a === 'hot') {                                   // põe/tira o item da barra de atalhos
      const r = barToggle('i:' + v, () => renderInv());
      if (r === true) log(`📌 <b>${it(v).name}</b> foi para a barra de atalhos.`, 'item'); else if (r === false) log(`✖ <b>${it(v).name}</b> saiu da barra de atalhos.`, 'sys'); else { renderInv(); return; }
      buildHotbar();
    }
    if (a === 'tab') { tab = v; sel = null; }
    if (a === 'eq') sel = 'eq:' + v;
    if (a === 'equip' && !podeUsar(v, true)) { renderInv(); return; }
    if (a === 'equip') { let sl = ITEMS[v].slot; P.equip = P.equip || {}; if (sl === 'anel') sl = !P.equip.anel1 ? 'anel1' : !P.equip.anel2 ? 'anel2' : (score(P.equip.anel1) <= score(P.equip.anel2) ? 'anel1' : 'anel2');   /* troca o anel mais fraco, o mesmo da comparação (pedido do Balhuk) */ if (P.equip[sl]) add(P.equip[sl], 1); add(v, -1); P.equip[sl] = v; Audio8.sfx('buff'); log(`Equipou <b>${it(v).name}</b>.`, 'item'); sel = 'eq:' + sl; }
    if (a === 'unequip') { const id = P.equip[v]; if (id) { add(id, 1); P.equip[v] = null; log(`Tirou <b>${it(id).name}</b>.`, 'sys'); } }
    if (a === 'use') { use(v); if (!P.inv[v]) sel = null; }
    if (a === 'card' && sel && ITEMS[sel] && ITEMS[sel].kind === 'carta') {
      Audio8.sfx('anvil'); P.cards = P.cards || {}; if (P.cards[v]) add(P.cards[v], 1); P.cards[v] = sel; log(`🃏 Encaixou <b>${it(sel).name}</b> em ${SLOTS[v]}.`, 'gold'); Audio8.sfx('buff'); add(sel, -1); sel = 'eq:' + v; }
    if (a === 'cardlist') cardPick = v || null;
    else if (a !== 'cardpick') cardPick = null;
    if (a === 'cardpick' && cardPick && P.inv[v] > 0 && P.equip[cardPick]) {
      const sl = cardPick; P.cards = P.cards || {}; if (P.cards[sl]) add(P.cards[sl], 1); P.cards[sl] = v; add(v, -1);
      Audio8.sfx('anvil'); Audio8.sfx('buff'); log(`🃏 Encaixou <b>${it(v).name}</b> em <b>${it(P.equip[sl]).name}</b>.`, 'gold'); cardPick = null; sel = 'eq:' + sl;
    }
    if (a === 'uncard') { const c = P.cards && P.cards[v]; if (c) { add(c, 1); P.cards[v] = null; log(`Tirou <b>${it(c).name}</b>.`, 'sys'); } }
    if (a === 'trade') { closeInv(); return tradePick(); }
    if (a === 'ondecai') { closeInv(); return v ? Mascotes.ondeCai(v) : Mascotes.busca(); }
    if (a === 'stall') { closeInv(); return st.stall ? closeStall() : stallSetup(); }
    P.hp = Math.min(P.hp, stats.maxHp()); P.sp = Math.min(P.sp, stats.maxSp());
    renderInv();
  }
  function use(id) {
    if (ITEMS[id].use === 'pot') return usePotion(id);
    if (ITEMS[id].use === 'montaria' && typeof Montaria !== 'undefined') { Montaria.alternar(); if (typeof buildHotbar === 'function') buildHotbar(); return; }
    if (ITEMS[id].use === 'tp') { closeInv(); return useWing(id); }
    if (ITEMS[id].use === 'res') { if (typeof Res !== 'undefined' && Res.usar(0.25, ITEMS[id].name)) { P.inv[id]--; closeInv(); if (typeof buildHotbar === 'function') buildHotbar(); } return; }   // 🪶 Pena da Fênix
    if (ITEMS[id].use === 'isca') { closeInv(); if (typeof Mascotes !== 'undefined') Mascotes.capturar(id); return; }
    if (ITEMS[id].use === 'reset') { closeInv(); return pedirReset(ITEMS[id].alvo, true); }
    if (ITEMS[id].use === 'garrafa') { closeInv(); if (typeof Praia !== 'undefined') Praia.abrirGarrafa(); return; }
    if (ITEMS[id].use === 'sorte') { P.inv[id]--; addBuff('sorte', 900, { drop: 1.3 }, '🍀'); Audio8.sfx('heal'); floater(P.x, P.y + 2.4, P.z, '🍀 SORTE', 'heal'); log('🍀 Você bebeu a <b>Poção da Sorte</b>: <b>+30% de chance de drop</b> por 15 minutos.', 'gold'); buildHotbar(); if (typeof renderInv === 'function') try { renderInv(); } catch (e) { } return; }
    if (!has(id)) return;
    add(id, -1); Audio8.sfx('heal');
    if (ITEMS[id].heal) healP(stats.maxHp() * ITEMS[id].heal);
    if (ITEMS[id].spH) { const v = Math.round(stats.maxSp() * ITEMS[id].spH); P.sp = Math.min(stats.maxSp(), P.sp + v); floater(P.x, P.y + 2.4, P.z, '+' + v + ' SP', 'sp'); }
  }

  // ---------------------------------------------------------------- multiplayer: troca e banca
  let peers = [], tr = null, stallSold = [], stallRej = [], buyReq = [], declined = new Set(), doneTr = new Set(), stallMode = 1;
  const online = () => typeof Net !== 'undefined' && Net.connected && Net.me;
  const soloMsg = () => log('Troca e banca funcionam com os amigos online no mesmo mundo (precisa de internet).', 'sys');
  const near = (r, d) => Math.hypot(r.x - P.x, r.z - P.z) < d;
  const keyOf = (a, b) => JSON.stringify([a || {}, b || {}]);
  const offerTxt = g => { const e = Object.entries(g || {}).filter(([k, n]) => n > 0); return e.length ? e.map(([k, n]) => k === 'z' ? `<b>${n} cr</b>` : `${it(k).ic} ${it(k).name} ×${n}`).join('<br>') : '<i>nada ainda</i>'; };

  function tradePick() {
    if (!online()) return soloMsg();
    const list = peers.filter(r => r.n && near(r, 10));
    if (!list.length) { dialog('🤝 Trocar', 'Chegue perto de outro jogador (até 10 m) para trocar.'); return; }
    dialog('🤝 Trocar com…', 'Escolha o jogador:', [...list.map(r => ({ label: r.n, fn: () => { tr = { to: r.peer, id: Math.random().toString(36).slice(2, 8), give: {}, ok: false }; tradeWin(); return true; } })), { label: 'Cancelar' }]);
  }
  function trocarCom(peer) { if (!online()) return soloMsg(); const r = peers.find(x => x.peer === peer); if (!r) return; if (!near(r, 10)) { log('🤝 Chegue mais perto (até 10 m) para trocar.', 'bad'); return; } tr = { to: r.peer, id: Math.random().toString(36).slice(2, 8), give: {}, ok: false }; tradeWin(); }
  function partnerOf() { return tr && peers.find(r => r.peer === tr.to); }
  function tradeWin() {
    const pr = partnerOf();
    if (!tr || !pr) { tr = null; dialog('🤝 Troca', 'A troca foi encerrada.'); return; }
    const their = (pr.s.tr && pr.s.tr.to === Net.me && pr.s.tr.id === tr.id) ? pr.s.tr : null;
    const opts = [];
    for (const id of Object.keys(P.inv).filter(id => P.inv[id] > (tr.give[id] || 0) && ITEMS[id] && !ITEMS[id].preso)) opts.push({ label: `+1 ${it(id).ic} ${it(id).name}`, fn: () => { tr.give[id] = (tr.give[id] || 0) + 1; tr.ok = false; tradeWin(); return true; } });
    if (P.zeny >= (tr.give.z || 0) + 50) opts.push({ label: '+50 cr', fn: () => { tr.give.z = (tr.give.z || 0) + 50; tr.ok = false; tradeWin(); return true; } });
    opts.push({ label: 'Limpar minha oferta', fn: () => { tr.give = {}; tr.ok = false; tradeWin(); return true; } });
    opts.push({ label: tr.ok ? '⏳ Esperando o outro confirmar…' : '✅ Confirmar troca', fn: () => { if (their) tr.ok = keyOf(tr.give, their.give); tradeWin(); return true; } });
    opts.push({ label: '✖ Cancelar troca', fn: () => { tr = null; log('Troca cancelada.', 'sys'); } });
    const rolT = ($('dialog').querySelector('.dopts') || {}).scrollTop || 0, rolD = $('dialog').scrollTop || 0;   // não volta para o topo quando o outro mexe (pedido do Balhulk)
    dialog(`🤝 Troca com ${pr.n}`, `<div class="trade"><div><b>Você dá</b><br>${offerTxt(tr.give)}</div><div><b>Você recebe</b><br>${their ? offerTxt(their.give) : '<i>esperando aceitar…</i>'}${their && their.ok ? '<br><em>✅ confirmou</em>' : ''}</div></div>`, opts);
    { const o = $('dialog').querySelector('.dopts'); if (o) o.scrollTop = rolT; $('dialog').scrollTop = rolD; }
  }
  function checkTrade() {
    // convites recebidos
    for (const r of peers) {
      const t = r.s.tr;
      if (!t || t.to !== Net.me || declined.has(t.id) || doneTr.has(t.id) || (tr && tr.id === t.id) || t.done) continue;
      if (tr) continue;
      declined.add(t.id);
      log(`🤝 <b>${r.n}</b> quer trocar com você.`, 'gold');
      dialog('🤝 Pedido de troca', `<b>${r.n}</b> quer trocar com você.`, [
        { label: 'Aceitar', fn: () => { tr = { to: r.peer, id: t.id, give: {}, ok: false }; tradeWin(); return true; } }, { label: 'Recusar' }]);
    }
    if (!tr) return;
    const pr = partnerOf();
    if (!pr) { if (!tr.done) log('O outro jogador saiu. Troca cancelada.', 'bad'); tr = null; return; }
    const their = pr.s.tr && pr.s.tr.to === Net.me && pr.s.tr.id === tr.id ? pr.s.tr : null;
    if (tr.done) { if (now() > tr.done) tr = null; return; }
    if (!their) return;
    const mine = keyOf(tr.give, their.give), theirs = keyOf(their.give, tr.give);
    if (tr.ok && tr.ok !== mine) tr.ok = false;                       // a oferta mudou: confirma de novo
    if (tr.ok === mine && (their.ok === theirs || their.done)) {
      for (const [k, n] of Object.entries(tr.give)) if (k === 'z' ? P.zeny < n : !has(k, n)) { tr.ok = false; log('Você não tem mais o que ofereceu.', 'bad'); return; }
      for (const [k, n] of Object.entries(tr.give)) k === 'z' ? P.zeny -= n : add(k, -n);
      for (const [k, n] of Object.entries(their.give || {})) k === 'z' ? P.zeny += n : add(k, n);
      doneTr.add(tr.id); tr.done = now() + 30000; Audio8.sfx('level');   // fica 30 s à mostra (com 6 s, o outro às vezes não via a troca terminar e não recebia nada)
      log(`🤝 Troca com <b>${pr.n}</b> concluída!`, 'gold');
      if (dialogOpen && $('dialog').textContent.includes('Troca com')) closeDialog();
    } else if (dialogOpen && $('dialog').textContent.includes('Troca com')) {
      const sig = JSON.stringify(their) + JSON.stringify(tr);
      if (sig !== checkTrade.sig) { checkTrade.sig = sig; tradeWin(); }
    }
  }

  // banca: os itens saem da mochila e ficam expostos; quem passa compra
  function stallSetup(sel = {}) {
    if (!online()) return soloMsg();
    const mult = [0.8, 1, 1.5][stallMode], price = id => Math.max(1, Math.round(it(id).price * mult));
    const opts = Object.keys(P.inv).filter(id => P.inv[id] > (sel[id] || 0) && ITEMS[id] && !ITEMS[id].preso).map(id => ({ label: `+1 ${it(id).ic} ${it(id).name} (${price(id)} cr)`, fn: () => { sel[id] = (sel[id] || 0) + 1; stallSetup(sel); return true; } }));
    opts.push({ label: `Preço: ${['barato (80%)', 'normal', 'caro (150%)'][stallMode]} — mudar`, fn: () => { stallMode = (stallMode + 1) % 3; stallSetup(sel); return true; } });
    opts.push({ label: '🏪 Abrir banca', fn: () => {
      const items = Object.entries(sel).filter(([, n]) => n > 0).map(([id, n]) => [id, n, price(id)]);
      if (!items.length) { log('Escolha pelo menos um item.', 'bad'); stallSetup(sel); return true; }
      for (const [id, n] of items) add(id, -n);
      st.stall = { t: `Banca de ${P.name}`, it: items }; P.sit = true; save();
      log('🏪 Banca aberta! Fique parado: se andar, a banca fecha e os itens voltam para a mochila.', 'gold');
    } });
    opts.push({ label: 'Cancelar' });
    dialog('🏪 Montar banca', `<div class="bag">${Object.entries(sel).map(([id, n]) => `<span class="bagi">${it(id).ic} ${it(id).name} ×${n}</span>`).join('') || '<i>Toque nos itens para pôr à venda.</i>'}</div>`, opts);
  }
  function closeStall(msg) {
    if (!st.stall) return;
    for (const [id, n] of st.stall.it) if (n > 0) add(id, n);
    st.stall = null; save(); log(msg || 'Banca fechada. Os itens voltaram para a mochila.', 'sys');
  }
  function viewStall(r) {
    const bk = r.s.bk; if (!bk) return;
    dialog(`🏪 ${bk.t}`, `<small>Suas coroas: <b>${P.zeny} cr</b></small>`, [
      ...bk.it.filter(([, n]) => n > 0).map(([id, n, p], i) => ({ label: `${it(id).ic} ${it(id).name} (${n}) — ${p} cr`, fn: () => {
        if (P.zeny < p) { log('Coroas insuficientes!', 'bad'); return true; }
        P.zeny -= p; const q = { to: r.peer, id: Math.random().toString(36).slice(2, 9), it: id, p, at: now() };
        st.pend.push(q); buyReq.push(q); buyReq = buyReq.slice(-6); save();
        log(`Pedido de compra enviado a <b>${r.n}</b>…`, 'sys'); return false; } })),
      { label: 'Fechar' }]);
  }
  function checkStalls() {
    // vendedor: atende pedidos
    if (st.stall) {
      if (P.moving) { closeStall(); }
      else for (const r of peers) for (const q of (r.s.by || [])) {
        if (q.to !== Net.me || stallSold.includes(q.id) || stallRej.includes(q.id)) continue;
        const e = st.stall.it.find(([id, n, p]) => id === q.it && n > 0 && p === q.p);
        if (e) { e[1]--; P.zeny += q.p; stallSold.push(q.id); Audio8.sfx('coin'); log(`🏪 <b>${r.n}</b> comprou ${it(q.it).ic} ${it(q.it).name} por ${q.p} cr.`, 'gold'); save(); }
        else stallRej.push(q.id);
        stallSold = stallSold.slice(-20); stallRej = stallRej.slice(-20);
      }
    }
    // comprador: recebe ou é reembolsado
    for (const q of [...st.pend]) {
      const r = peers.find(p => p.peer === q.to);
      const ok = r && (r.s.sd || []).includes(q.id), no = !r || (r.s.rj || []).includes(q.id) || now() - q.at > 60000;
      if (ok) { add(q.it, 1); log(`Recebeu ${it(q.it).ic} <b>${it(q.it).name}</b>.`, 'item'); Audio8.sfx('pick'); }
      else if (no) { P.zeny += q.p; log(`Compra de ${it(q.it).name} não concluída: ${q.p} cr devolvidos.`, 'sys'); }
      if (ok || no) { st.pend = st.pend.filter(o => o !== q); buyReq = buyReq.filter(o => o.id !== q.id); save(); }
    }
  }

  // ---------------------------------------------------------------- drops no chão: ícone do item, brilho e feixe de luz pela raridade
  const shadowGeo = new THREE.CircleGeometry(0.35, 16), shadowMat = new THREE.MeshBasicMaterial({ color: 0, transparent: true, opacity: 0.35, depthWrite: false });
  const iconTex = {}, beamGeo = new THREE.CylinderGeometry(0.1, 0.22, 6, 12, 1, true), coreGeo = new THREE.CylinderGeometry(0.04, 0.08, 6, 8, 1, true);
  function itemIcon(ic) {
    if (iconTex[ic]) return iconTex[ic];
    // o próprio item (poção, bota, espada...) desenhado grande, com contorno escuro para ler no chão
    const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
    g.font = '96px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    // emoji que o aparelho não tem (aparecia um quadrado no chão, pedido da Lady Ingrid): troca por uma pedrinha brilhante
    const semEmoji = (() => { try { const k = document.createElement('canvas'); k.width = k.height = 32; const q = k.getContext('2d'); q.font = '28px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; q.textBaseline = 'middle';
      const px = ch => { q.clearRect(0, 0, 32, 32); q.fillText(ch, 2, 16); return q.getImageData(0, 0, 32, 32).data.join(','); }; return px(ic) === px('\uFFFF'); } catch (e) { return false; } })();
    const ic2 = semEmoji ? '💠' : ic;
    g.shadowColor = 'rgba(0,0,0,.95)'; g.shadowBlur = 10; g.fillText(ic2, 64, 70); g.shadowBlur = 3; g.fillText(ic2, 64, 70);
    const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; return (iconTex[ic] = t);
  }
  // moedas e poções em 3D; o resto mostra o próprio item
  const goldM = new THREE.MeshPhongMaterial({ color: 0xe8b828, emissive: 0x5a3800, specular: 0xfff0b0, shininess: 120 });
  const coinG = new THREE.CylinderGeometry(0.17, 0.17, 0.045, 18);
  const glintTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.15, 'rgba(255,240,180,.8)'); r.addColorStop(1, 'rgba(255,220,120,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); g.fillStyle = 'rgba(255,255,255,.9)'; g.fillRect(31, 4, 2, 56); g.fillRect(4, 31, 56, 2); return new THREE.CanvasTexture(c); })();
  const glassG = new THREE.SphereGeometry(0.2, 16, 12), neckG = new THREE.CylinderGeometry(0.07, 0.09, 0.16, 12), corkG = new THREE.CylinderGeometry(0.075, 0.065, 0.08, 10), liqG = new THREE.SphereGeometry(0.17, 14, 10, 0, TAU, Math.PI * 0.35, Math.PI * 0.65);
  const corkM = new THREE.MeshLambertMaterial({ color: 0x8a6238 });
  function potion(col) {
    const g = new THREE.Group();
    const glass = new THREE.Mesh(glassG, new THREE.MeshPhongMaterial({ color: 0xffffff, transparent: true, opacity: 0.32, shininess: 140, specular: 0xffffff, depthWrite: false }));
    const liq = new THREE.Mesh(liqG, new THREE.MeshPhongMaterial({ color: col, emissive: new THREE.Color(col).multiplyScalar(0.45), shininess: 60 }));
    const neck = new THREE.Mesh(neckG, glass.material); neck.position.y = 0.24; const cork = new THREE.Mesh(corkG, corkM); cork.position.y = 0.35;
    g.add(liq, glass, neck, cork); g.scale.setScalar(1.25); g.position.y = 0.05; return g;
  }
  const TEX_ARTE = {};                                                 // texturas dos ícones pintados (uma por item)
  function dropMesh(id, n = 1) {
    const I = id === 'zeny' ? { ic: '🪙' } : it(id), grp = new THREE.Group();
    if (id === 'zeny') {
      const k = Math.min(9, 3 + Math.floor(Math.log2(Math.max(1, n))));
      for (let i = 0; i < k; i++) {
        const c = new THREE.Mesh(coinG, goldM), a = i * 2.4, r = i < 3 ? 0.06 : 0.18 + (i % 2) * 0.06;
        c.position.set(Math.cos(a) * r, -0.3 + (i < 3 ? i * 0.05 : 0.02), Math.sin(a) * r); c.rotation.set(i < 3 ? 0 : rand(0.2, 0.7), 0, i < 3 ? 0 : rand(-0.5, 0.5)); c.castShadow = true; grp.add(c);
      }
      const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: glintTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); gl.scale.setScalar(0.5); gl.position.y = -0.1; grp.add(gl);
      gl.onBeforeRender = () => { const k = Math.max(0, Math.sin(time * 2.5 + grp.id)); gl.material.opacity = k * k; gl.material.rotation = time; };
      grp.userData.flat = true;
    } else if (I.img && !String(I.img).startsWith('data:')) {
      // 🎨 ícone pintado (arte do Rone): o item flutua no chão com um brilho embaixo
      const src = I.tri && n >= 5 ? I.img.replace('.webp', '_pilha.webp') : I.img, tx = TEX_ARTE[src] || (TEX_ARTE[src] = new THREE.TextureLoader().load(src, t => { t.encoding = THREE.sRGBEncoding; }));   // 🔺 muitos triângulos juntos: o montinho
      const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: glintTex, color: I.tri || 0x9fc8ff, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); gl.scale.setScalar(1.25); gl.position.y = 0.12; grp.add(gl);
      const spr = new THREE.Sprite(new THREE.SpriteMaterial({ map: tx, transparent: true, depthWrite: false, toneMapped: false, alphaTest: 0.12 }));   /* sem o quadradinho em volta no zoom */ const sc = I.kind === 'equip' ? 1.2 : 0.95, y0 = sc / 2 - 0.12; spr.scale.setScalar(sc); spr.position.y = y0; spr.renderOrder = 20;   /* y0: a base do desenho fica acima do chão */ grp.add(spr);   // desenhado depois da coluna de luz: o desenho fica por cima dela
      if (I.set === 'amigos') {   // ✨ itens dos amigos: aura dourada girando e pulsando atrás do desenho
        gl.material.color.set(0xffc840); gl.scale.setScalar(2.1);
        const au = new THREE.Sprite(new THREE.SpriteMaterial({ map: glintTex, color: 0xffe080, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); au.scale.setScalar(1.7); au.position.y = y0; grp.add(au);
        au.onBeforeRender = () => { au.material.rotation = -time * 1.4; au.material.opacity = 0.55 + Math.sin(time * 4 + grp.id) * 0.3; au.scale.setScalar(1.6 + Math.sin(time * 3) * 0.2); };
      }
      spr.onBeforeRender = () => { spr.position.y = y0 + Math.sin(time * 2.2 + grp.id) * 0.06; gl.material.opacity = 0.4 + Math.sin(time * 3 + grp.id) * 0.15; };
    } else if (id === 'red' || id === 'blue' || (I.use === 'pot' && I.rec)) {
      const pp = potion(I.rec ? (I.rec === 'hp' ? 0xe02a2a : 0x2a6ae8) : id === 'red' ? 0xe02a2a : 0x2a6ae8); if (I.lvMin) pp.scale.multiplyScalar(1 + (I.lvMin - 20) / 80); grp.add(pp);
    } else if (I.tri) {
      // 🔺 triângulo das Catacumbas: peça de cristal triangular lapidada, girando, com brilho da cor dele
      const c = new THREE.Color(I.tri), m = new THREE.MeshStandardMaterial({ color: c, emissive: c.clone().multiplyScalar(0.45), metalness: 0.35, roughness: 0.18, flatShading: true });
      const pr = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.16, 3, 1), m); pr.rotation.x = Math.PI / 2; pr.position.y = 0.05; grp.add(pr);
      const borda = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.08, 3, 1), new THREE.MeshStandardMaterial({ color: 0xe8d8a0, metalness: 0.9, roughness: 0.25 })); borda.rotation.x = Math.PI / 2; borda.position.y = 0.05; grp.add(borda);
      const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: glintTex, color: c, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); gl.scale.setScalar(1.3); gl.position.y = 0.05; grp.add(gl);
    } else {
      const spr = new THREE.Sprite(new THREE.SpriteMaterial({ map: itemIcon(I.ic), transparent: true, depthWrite: false, toneMapped: false }));
      spr.scale.setScalar(1.05); spr.position.y = 0.15; grp.add(spr);
    }
    const sh = new THREE.Mesh(shadowGeo, shadowMat); sh.rotation.x = -Math.PI / 2; sh.position.y = -0.37; grp.add(sh);   // sombrinha no chão
    const rar = I.kind === 'equip' ? I.rar : I.kind === 'carta' ? 3 : -1;
    if (rar >= 0 || id === 'essencia') {          // todo equipamento ganha feixe; a cor e a força dizem a raridade
      const col = rar >= 0 ? RARITY[rar].hex : 0xa050ff, base = [0.3, 0.5, 0.6, 0.7, 0.85, 1][Math.max(0, rar)] * (I.img ? 0.6 : 1);   // com arte pintada, a coluna fica mais suave para o desenho aparecer
      const mk = (o, fog) => new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, fog });
      const beam = new THREE.Mesh(beamGeo, mk(base, false)); beam.position.y = 2.6; grp.add(beam);
      const core = new THREE.Mesh(coreGeo, mk(Math.min(1, base + 0.3), false)); core.position.y = 2.6; grp.add(core);
      beam.onBeforeRender = () => { const k = 0.7 + 0.3 * Math.sin(time * 4 + grp.id); beam.material.opacity = base * k; core.material.opacity = Math.min(1, base + 0.3) * k; };
      const ring = new THREE.Mesh(new THREE.RingGeometry(0.25, 0.55, 28), mk(0.7, true)); ring.rotation.x = -Math.PI / 2; ring.position.y = -0.36; grp.add(ring);
    }
    return grp;
  }
  function pickMsg(id, n) {
    const I = it(id);
    if (I.kind === 'carta') { log(`🎉🃏 Você pegou a <b style="color:#ffb640">${I.name}</b>! (${modTxt(I.mods)}) Encaixe pela mochila.`, 'item'); banner('🃏 ' + I.name); Audio8.sfx('level'); return true; }
    if (I.kind === 'equip') {
      log(`${I.rar >= 2 ? '🎉 ' : ''}Você pegou <b style="color:${RARITY[I.rar].c}">[${RARITY[I.rar].n}] ${I.ic} ${I.name}</b>!`, 'item');
      if (I.rar >= 2) { banner(`${RARITY[I.rar].n}: ${I.name}`); Audio8.sfx('level'); }
      return true;
    }
    return false;
  }

  // ---------------------------------------------------------------- bestiário: onde fica cada monstro e o que ele solta
  const REGION = { pompom: 'Campos Dourados', zunzum: 'Campos Dourados', fungolino: 'Campos Dourados', besouro: 'Areias Rubras', serpe: 'Areias Rubras',
    guardiao: 'Ruínas das Areias (chefe)', larva: 'Torre do Cisma', verme: 'Torre do Cisma', esfera: 'Torre do Cisma', sentinela: 'Torre do Cisma', kravenox: 'Topo da Torre · sábado 20h (chefe mundial)',
    larvaMae: 'Campos Dourados (chefe de campo)', raizPetra: 'Floresta a oeste (chefe de campo)', cristalizado: 'Areias Rubras (chefe de campo)', larvaFogo: 'Perto das ruínas (chefe de campo)' };
  const tiposBest = () => Object.keys(MOBDEF).filter(t => !t.startsWith('alfa_') && !t.startsWith('fb_') && t !== 'vermeColosso' && (REGION[t] || LUGAR_NOVO[t] || SPAWNS.some(q => q.type === t) || MOBDEF[t].boss)).sort((a, b) => MOBDEF[a].lv - MOBDEF[b].lv);
  const regiaoCache = {};
  const regiao = t => { if (regiaoCache[t]) return regiaoCache[t]; let r = MOBDEF[t].boss ? 'Chefe' : '—'; if (LUGAR_NOVO[t]) r = LUGAR_NOVO[t]; else if (REGION[t]) r = REGION[t]; else { const sp = SPAWNS.find(q => q.type === t); if (sp) { try { r = ZONES[zoneOf(sp.at ? sp.at.x : (sp.area[0] + sp.area[1]) / 2, sp.at ? sp.at.z : (sp.area[2] + sp.area[3]) / 2)].name; } catch (e) { } } } return (regiaoCache[t] = r); };

  // ---------------------------------------------------------------- 📚 livro das regiões (pedido do Rone, como no Ragnarok)
  // Cada região tem 5 níveis: 1 = matou todos os tipos de bicho da região; 2 = 100 de cada; 3 = 500; 4 = 1.500; 5 = 5.000.
  // Cada nível dá prêmio, maior nas regiões mais fortes; no 4 e no 5, uma carta de um bicho da região.
  const REG_META = [1, 100, 500, 1500, 5000];
  function regioes() {
    const R = {};
    for (const t of tiposBest()) { const d = MOBDEF[t]; if (d.boss || d.mini || d.world || d.field) continue; const r = regiao(t); if (r === '—' || r === 'Chefe') continue; (R[r] = R[r] || []).push(t); }
    return R;
  }
  const minKills = l => Math.min(...l.map(t => (P.bestiary || {})[t] || 0));
  const nivelReg = l => { const m = minKills(l); let lv = 0; while (lv < 5 && m >= REG_META[lv]) lv++; return lv; };
  const forcaReg = l => Math.max(1, Math.min(5, Math.round(l.reduce((a, t) => a + MOBDEF[t].lv, 0) / l.length / 20)));
  function premioReg(l, k) {
    const T = forcaReg(l), cartas = l.map(t => 'carta_' + t).filter(id => ITEMS[id]), p = {};
    if (k === 1) p.frag_carta = 2 * T;
    if (k === 2) { p.frag_carta = 5 * T; p.frag_cisma = 2 * T; }
    if (k === 3) { p.frag_carta = 10 * T; p.nucleo_abismo = T; }
    if (k >= 4) { if (cartas.length) p[cartas[Math.floor(Math.random() * cartas.length)]] = 1; else p.frag_carta = 40 * T; }
    if (k === 5) { p.frag_carta = (p.frag_carta || 0) + 30 * T; p.lagrima_soberano = T >= 4 ? 1 : 0; }
    return p;
  }
  const premioTxt = p => Object.entries(p).filter(([, n]) => n > 0).map(([id, n]) => `${n}× ${it(id).ic} ${it(id).name}`).join(', ');
  function checarRegiao(tipo) {
    const r = regiao(tipo), l = regioes()[r]; if (!l) return;
    P.colReg = P.colReg || {}; const ja = P.colReg[r] || 0, lv = nivelReg(l);
    for (let k = ja + 1; k <= lv; k++) {
      const p = premioReg(l, k); for (const [id, n] of Object.entries(p)) if (n > 0) P.inv[id] = (P.inv[id] || 0) + n;
      P.colReg[r] = k; banner(`📚 ${r} · nível ${k}`); Audio8.sfx('level');
      log(`📚 <b>Livro das Regiões: ${r} nível ${k}</b>${k === 1 ? ' (você conheceu todos os bichos da região)' : ` (${REG_META[k - 1].toLocaleString('pt-BR')} de cada bicho)`}! Prêmio: ${premioTxt(p)}.`, 'gold');
    }
    if (lv > ja) try { save(); } catch (e) { }
  }
  // 📖 Bestiário em tela cheia (pedido do Rone 04/12: "página inteira e muita informação")
  let bestFiltro = 'todos';
  const fmtN = n => Math.round(n || 0).toLocaleString('pt-BR');
  function topoBest(aba) {
    const types = tiposBest(), seen = P.bestiary || {}, con = types.filter(t => seen[t]).length, ab = types.reduce((a, t) => a + (seen[t] || 0), 0);
    const cartas = types.filter(t => (P.bestCard || {})[t]).length, totC = types.filter(t => ITEMS['carta_' + t]).length;
    const R = regioes(), regOk = Object.keys(R).filter(r => nivelReg(R[r]) >= 5).length, regTot = Object.keys(R).length;
    return `<div class="mv-topo"><b>${uiIc('ic_bestiario', 'bs-tic')} Bestiário</b>
      <span class="bs-chips"><span>${uiIc('ic_bestiario', 'bs-ic')} <b>${con}/${types.length}</b> conhecidos</span><span>${uiIc('st_atk', 'bs-ic')} <b>${fmtN(ab)}</b> abatidos</span><span>${typeof Icones !== 'undefined' ? `<img class="bs-ic bs-cartinha" src="${Icones.retrato('kravenox')}" alt="">` : ''} <b>${cartas}/${totC}</b> cartas do bestiário</span><span>${uiIc('ic_globo', 'bs-ic')} <b>${regOk}/${regTot}</b> regiões completas</span></span>
      <button class="x" data-b="x">✕</button></div>
      <div class="bs-abas"><button class="${aba === 'best' ? 'on' : ''}" data-b="${tiposBest()[0]}">${uiIc('ic_lobo', 'bs-ic')} Monstros</button><button class="${aba === 'reg' ? 'on' : ''}" data-b="regioes">${uiIc('ic_globo', 'bs-ic')} Livro das Regiões</button></div>`;
  }
  /* desenho do bicho (foto do modelo 3D ou o sprite) e ícones pintados dos prêmios (05/12, Rone: "revisa os ícones") */
  const fotoB = t => { const pt = typeof Icones !== 'undefined' && Icones.retrato(t); if (pt) return `<img class="bl-pt" src="${pt}" alt="" loading="lazy" decoding="async">`; let u = ''; try { if (typeof MVP !== 'undefined' && MVP.foto) u = MVP.foto(t); } catch (e) { } if (!u && typeof Icones !== 'undefined') u = Icones.mobPng(t); return u ? `<img src="${u}" alt="">` : '<b class="bs-q">?</b>'; };
  const premioHtml = p => Object.entries(p).filter(([, n]) => n > 0).map(([id, n]) => it(id).kind === 'carta' ? '1 carta de um bicho da região' : `${n}× ${typeof Icones !== 'undefined' ? Icones.html(id, 'bs-pi') : it(id).ic} ${it(id).name}`).join(', ');
  function livroRegioes(w) {
    const R = regioes();
    const nomes = Object.keys(R).sort((a, b) => forcaReg(R[a]) - forcaReg(R[b]) || a.localeCompare(b));
    const linhas = nomes.map(r => {
      const l = R[r], lv = nivelReg(l), m = minKills(l), meta = REG_META[lv], falta = l.filter(t => !((P.bestiary || {})[t] >= (meta || 0)));
      const pc = lv >= 5 ? 100 : Math.floor(Math.min(1, m / meta) * 100);
      const bichos = l.map(t => `<span class="lr-b${(P.bestiary || {})[t] >= (meta || 0) ? ' ok' : ''}" data-b="${t}" title="${(P.bestiary || {})[t] ? MOBDEF[t].name : '???'}">${(P.bestiary || {})[t] ? fotoB(t) : '<b class="bs-q">?</b>'}<small>${fmtN((P.bestiary || {})[t])}</small></span>`).join('');
      return `<div class="lr${lv >= 5 ? ' completa' : ''}"><div class="lr-t"><b>${r}</b> <span class="lr-s">${'★'.repeat(lv)}${'☆'.repeat(5 - lv)}</span> <small>${l.length} bichos · força ${forcaReg(l)}</small></div>
        <div class="lr-bar"><i style="width:${pc}%"></i></div><div class="lr-bs">${bichos}</div>
        <small>${lv >= 5 ? `${uiIc('ic_trofeu', 'bs-ic')} Região completa!` : `Próximo (★${lv + 1}): ${lv === 0 ? 'derrotar <b>todos os tipos</b> da região' : `<b>${meta.toLocaleString('pt-BR')} de cada</b> (o que você menos caçou: ${m.toLocaleString('pt-BR')})`}${falta.length && falta.length <= 4 ? ` · faltam: ${falta.map(t => (P.bestiary || {})[t] ? MOBDEF[t].name : '???').join(', ')}` : ''}<br>${uiIc('ic_presente', 'bs-ic')} Prêmio: ${premioHtml(premioReg(l, lv + 1))}`}</small></div>`;
    }).join('');
    w.innerHTML = `${topoBest('reg')}<div class="bs-reg"><p class="bs-exp">Complete cada região: <b>★1</b> derrote todos os tipos de bicho · <b>★2</b> 100 de cada · <b>★3</b> 500 · <b>★4</b> 1.500 · <b>★5</b> 5.000. Cada estrela dá um prêmio, maior nas regiões fortes; na ★4 e ★5, uma <b>carta</b> de um bicho da região. Toque num bicho para ver a ficha dele.</p><div class="lr-lista">${linhas}</div></div>`;
    w.classList.remove('hidden');
  }
  function bestiary(sel) {
    let w = $('bestwin');
    if (!w) {
      w = document.createElement('div'); w.id = 'bestwin'; w.className = 'win hidden'; document.body.appendChild(w);
      w.addEventListener('click', e => { const f = e.target.closest('[data-bf]'); if (f) { Audio8.sfx('click'); bestFiltro = f.dataset.bf; return bestiary(); }
        const ir = e.target.closest('[data-bir]'); if (ir) { Audio8.sfx('click'); return irCacar(ir.dataset.bir); }
        const t = e.target.closest('[data-b]'); if (!t) return; Audio8.sfx('click'); if (t.dataset.b === 'x') w.classList.add('hidden'); else bestiary(t.dataset.b); });
    }
    if (w.parentNode !== document.body) document.body.appendChild(w);
    if (dialogOpen) closeDialog(); $('invwin') && $('invwin').classList.add('hidden');
    const types = tiposBest();
    if (sel === 'regioes' || (!sel && w.dataset.sel === 'regioes')) { w.dataset.sel = 'regioes'; return livroRegioes(w); }
    sel = sel || w.dataset.sel; if (!MOBDEF[sel] || !types.includes(sel)) sel = types.find(t => (P.bestiary||{})[t] > 0) || types[0]; w.dataset.sel = sel;
    const seen = P.bestiary || {}, d = MOBDEF[sel];
    const img = t => { const pt = typeof Icones !== 'undefined' && Icones.retrato(t); if (pt) return `<img class="bl-pt" src="${pt}" alt="" loading="lazy" decoding="async">`; const s = typeof SPR_MOBS !== 'undefined' && SPR_MOBS[t] && SPR_MOBS[t].img; return s && SPR[s] ? `<img src="data:image/png;base64,${SPR[s]}">` : (t === 'kravenox' && SPR.k_down_0 ? `<img src="data:image/png;base64,${SPR.k_down_0}">` : fotoB(t)); };
    const foto = t => { const pt = typeof Icones !== 'undefined' && Icones.retrato(t); if (pt) return `<img class="bs-pt" src="${pt}" alt="">`; let u = ''; try { if (typeof MVP !== 'undefined' && MVP.foto) u = MVP.foto(t); } catch (e) { } return u ? `<img src="${u}">` : img(t); };
    const tag = t => { const D = MOBDEF[t]; return D.world ? uiIc('ic_globo', 'bs-ic') + ' Chefe do mundo' : D.boss ? uiIc('ic_coroa', 'bs-ic') + ' Chefe' : D.field ? uiIc('ic_coroa', 'bs-ic') + ' MVP' : D.mini ? uiIc('ic_caveira', 'bs-ic') + ' Mini' : ''; };
    const passa = t => bestFiltro === 'todos' || (bestFiltro === 'conh' && seen[t]) || (bestFiltro === 'falta' && !seen[t]) || (bestFiltro === 'chefe' && (MOBDEF[t].boss || MOBDEF[t].mini || MOBDEF[t].field)) || (bestFiltro === 'carta' && seen[t] && !(P.bestCard || {})[t] && ITEMS['carta_' + t]);
    const list = types.filter(passa).map(t => { const c = seen[t] ? nivelCaca(t) : null;
      return `<div class="bl${t === sel ? ' on' : ''}${seen[t] ? '' : ' nao'}" data-b="${t}" data-nome="${seen[t] ? MOBDEF[t].name.toLowerCase() : ''}" data-lv="${MOBDEF[t].lv}">${seen[t] ? img(t) : '<b class="bs-q">?</b>'}<span class="bl-t"><b>${seen[t] ? MOBDEF[t].name : '???'}</b><small>Nv ${MOBDEF[t].lv}${seen[t] ? ` · ${uiIc('st_atk', 'bs-ic')} ${fmtN(seen[t])}` : ''}${tag(t) ? ' · ' + tag(t) : ''}</small>${c ? `<i class="bl-bar"><i style="width:${c.lv * 10}%"></i></i>` : ''}</span>${c ? `<span class="bl-lv${c.lv >= 10 ? ' max' : ''}">★${c.lv}</span>` : ''}</div>`; }).join('') || '<i class="bs-vazio">Nenhum bicho neste filtro.</i>';
    const filtros = [['todos', 'Todos'], ['conh', 'Conhecidos'], ['falta', 'Faltam'], ['chefe', 'Chefes'], ['carta', 'Sem carta']].map(([k, n]) => `<button class="${bestFiltro === k ? 'on' : ''}" data-bf="${k}">${n}</button>`).join('');
    const pct = ch => ch >= 1 ? '100%' : (ch * 100).toFixed(ch < 0.01 ? 2 : ch < 0.1 ? 1 : 0).replace('.', ',') + '%';
    const icI = id => typeof Icones !== 'undefined' ? Icones.html(id) : it(id).ic;
    let det;
    if (seen[sel]) {
      const c = nivelCaca(sel), pc = c.prox ? Math.floor((c.n - c.ant) / (c.prox - c.ant) * 100) : 100, cd = ITEMS['carta_' + sel], z = d.zeny || [0, 0];
      const dropsJ = []; for (const [id, ch] of d.drops) { const q = dropsJ.find(e => e[0] === id && e[1] === ch); if (q) q[2]++; else dropsJ.push([id, ch, 1]); }   /* o mesmo item várias vezes vira uma linha só com ×N */
      const drops = dropsJ.map(([id, ch, qt]) => { const I = it(id); const cor = I.kind === 'equip' ? RARITY[I.rar].c : I.kind === 'carta' ? '#ffb640' : '#cfc8b8';
        return `<div class="bd2" style="--c:${cor}"><span class="bd2-i">${icI(id)}</span><span class="bd2-t"><b>${I.name}${qt > 1 ? ` <i class="bd2-x">×${qt}</i>` : ''}</b><small>${I.kind === 'equip' ? 'Equipamento' + (I.slot ? ' · ' + (SLOTS[I.slot] || I.slot) : '') : I.kind === 'carta' ? 'Carta' : I.kind === 'pot' ? 'Poção' : 'Material'}</small></span><em>${pct(ch)}</em></div>`; }).join('');
      const pips = Array.from({ length: 10 }, (_, i) => `<i class="${i < c.lv ? 'on' : ''}"></i>`).join('');
      const vivo3d = typeof Icones !== 'undefined' && Icones.retrato(sel) && typeof MVP !== 'undefined' && MVP.foto3d ? MVP.foto3d(sel) : '';
      det = `<div class="bs-palco${vivo3d ? ' duplo' : ''}">${foto(sel)}${vivo3d ? `<img class="bs-vivo" src="${vivo3d}" alt="">` : ''}${tag(sel) ? `<span class="bs-tag">${tag(sel)}</span>` : ''}</div>
        <div class="bs-nome"><b>${d.name}</b> <span class="mvp-nv">Nv ${d.lv}</span></div>
        <div class="bs-onde">${uiIc('ic_mapa', 'bs-ic')} ${regiao(sel)}</div>
        <div class="bs-st"><div><small>${uiIc('st_hp', 'bs-ic')} Vida</small><b>${fmtN(d.hp)}</b></div><div><small>${uiIc('st_atk', 'bs-ic')} Ataque</small><b>${fmtN(d.atk)}</b></div><div><small>${uiIc('st_def', 'bs-ic')} Defesa</small><b>${fmtN(d.def)}</b></div>
          <div><small>${uiIc('ic_trofeu', 'bs-ic')} XP</small><b>${fmtN(d.xp)}</b></div><div><small>${uiIc('ic_coroa', 'bs-ic')} Coroas</small><b>${fmtN(z[0])}–${fmtN(z[1])}</b></div><div><small>${uiIc('st_speed', 'bs-ic')} Velocidade</small><b>${d.speed ? d.speed.toFixed(1).replace('.', ',') : '—'}</b></div></div>
        <div class="bs-caca"><div class="bs-caca-t"><b>Nível de caça ${c.lv}/10</b><small>${uiIc('st_atk', 'bs-ic')} ${fmtN(c.n)} abatidos${c.prox ? ` · próximo nível com ${fmtN(c.prox)}` : ` · ${uiIc('ic_trofeu', 'bs-ic')} máximo`}</small></div>
          <div class="bs-pips">${pips}</div><div class="lr-bar"><i style="width:${pc}%"></i></div>
          ${cd ? `<small>${cd ? `<img class="bs-ic bs-cartinha" src="${(typeof Icones !== 'undefined' && (Icones.retrato(sel) || Icones.mobPng(sel))) || ''}" alt="">` : ''} No nível 10 você ganha a <b>${cd.name}</b>${(P.bestCard || {})[sel] ? ' <b style="color:#6ad08a">(já recebida)</b>' : ''}. Cada nível deixa a carta <b>+10%</b> mais fácil de cair (agora: <b>+${c.lv * 10}%</b>).</small>` : ''}</div>
        <div class="bs-bts">${podeIr(sel) ? `<button class="mv-ir" data-bir="${sel}">${uiIc('ic_pegada', 'bs-ic')} Ir caçar</button>` : ''}<button class="ms-b" data-b="regioes">${uiIc('ic_livro', 'bs-ic')} Ver a região</button></div>`;
      det = `<div class="bs-esq">${det}</div><div class="bs-dir"><b class="bs-h">${uiIc('ic_presente', 'bs-ic')} O que ele solta</b><div class="bs-drops">${drops}</div></div>`;
    } else det = `<div class="bs-esq"><div class="bs-palco desconhecido"><b class="bs-q">?</b></div><div class="bs-nome"><b>???</b> <span class="mvp-nv">Nv ${d.lv}</span></div><div class="bs-onde">${uiIc('ic_mapa', 'bs-ic')} ${regiao(sel)}</div><p class="bq">Derrote um para registrar a ficha completa: vida, ataque, XP e tudo o que ele solta.</p>${podeIr(sel) ? `<div class="bs-bts"><button class="mv-ir" data-bir="${sel}">${uiIc('ic_pegada', 'bs-ic')} Ir caçar</button></div>` : ''}</div>`;
    const lsOld = w.querySelector('.blist'), sc = lsOld ? lsOld.scrollTop : null;
    w.innerHTML = `${topoBest('best')}<div class="bb"><div class="bcol"><input class="b-busca" placeholder="nome ou nível (ex.: 40 ou 30-50)" value="${(bestBusca || '').replace(/"/g, '')}" autocomplete="off"><div class="bs-filt">${filtros}</div><div class="blist">${list}</div></div>
      <div class="bdet">${det}</div></div>`;
    w.classList.remove('hidden'); filtrarBest(w);
    const ls = w.querySelector('.blist'); if (ls) { if (sc != null) ls.scrollTop = sc; else { const on = ls.querySelector('.bl.on'); if (on) ls.scrollTop = on.offsetTop - 80; } }
  }
  const podeIr = t => SPAWNS.some(q => q.type === t && q.area) || (LUGAR_NOVO[t] && typeof Central !== 'undefined' && !!Central);
  function irCacar(t) {
    if (LUGAR_NOVO[t] && typeof Central !== 'undefined' && Central) { if (P.dead) return; $('bestwin').classList.add('hidden'); Central.ir(); log(`🧭 <b>${MOBDEF[t].name}</b> vive em <b>${LUGAR_NOVO[t]}</b>. O portal dos Capítulos do Livro fica aqui na Central.`, 'sys'); return; }
    const sp = SPAWNS.find(q => q.type === t && q.area); if (!sp) return; const x = (sp.area[0] + sp.area[1]) / 2, z = (sp.area[2] + sp.area[3]) / 2;
    $('bestwin').classList.add('hidden'); if (P.dead) return; P.caca = null; P.qGo = { x, z, name: MOBDEF[t].name };
    if (typeof autoStart === 'function') autoStart(); log(`🧭 Indo caçar <b>${MOBDEF[t].name}</b> (${regiao(t)}).`, 'sys');
  }
  // 🔎 busca no bestiário por nome ou por nível (pedido do Rone): "larva", "40" (39 a 41) ou "30-50"
  let bestBusca = '';
  function filtrarBest(w) {
    const q = bestBusca.trim().toLowerCase(), fx = q.match(/^(\d+)\s*-\s*(\d+)$/), n1 = q.match(/^\d+$/);
    for (const el of w.querySelectorAll('.bl')) {
      const lv = +el.dataset.lv, nome = el.dataset.nome || '';
      const ok = !q || (fx ? lv >= +fx[1] && lv <= +fx[2] : n1 ? Math.abs(lv - +q) <= 2 : nome.includes(q));
      el.style.display = ok ? '' : 'none';
    }
  }
  document.addEventListener('input', e => { if (!e.target.classList || !e.target.classList.contains('b-busca')) return; bestBusca = e.target.value; const w = $('bestwin'); if (w) filtrarBest(w); });
  function onKill(m) {
    P.bestiary = P.bestiary || {}; const antes = nivelCaca(m.type).lv; P.bestiary[m.type] = (P.bestiary[m.type] || 0) + 1;
    try { checarRegiao(m.type); } catch (e) { }
    const c = nivelCaca(m.type); if (c.lv <= antes) return;
    const D = MOBDEF[m.type], cd = ITEMS['carta_' + m.type];
    if (c.lv < 10) { log(`📖 Bestiário: <b>${D.name}</b> chegou ao <b>nível ${c.lv}</b> de caça (${c.n.toLocaleString('pt-BR')} abatidos). Próximo: ${c.prox.toLocaleString('pt-BR')}.`, 'sys'); return; }
    P.bestCard = P.bestCard || {};
    if (cd && !P.bestCard[m.type]) { P.bestCard[m.type] = 1; P.inv[cd.id || 'carta_' + m.type] = (P.inv['carta_' + m.type] || 0) + 1; banner(`🃏 ${cd.name}`); Audio8.sfx('level');
      log(`📖 Bestiário: <b>${D.name}</b> no <b>nível 10</b> de caça (${c.n.toLocaleString('pt-BR')} abatidos)! Você ganhou a <b>🃏 ${cd.name}</b>.`, 'gold'); }
  }

  // ---------------------------------------------------------------- interface com o jogo
  function nearest() {
    let best = null, bd = 1e9;
    const consider = (d, label, fn) => { if (d < bd) { bd = d; best = { label, fn }; } };
    if (Math.hypot(P.x - F.x, P.z - F.z) < 26) {
      PLOTS.forEach((p, i) => {
        const d = Math.hypot(p.x - P.x, p.z - P.z); if (d > 2.4) return;
        const s = st.plots[i];
        if (!s) consider(d, `Plantar no canteiro ${i + 1}`, () => plantMenu(i));
        else if (cropLeft(s) > 0 && !s.w) consider(d, `💧 Regar ${it(s.c).name} (${fmtT(cropLeft(s))})`, () => water(i));
        else if (cropLeft(s) > 0) consider(d, `${it(s.c).name} crescendo (${fmtT(cropLeft(s))})`, () => log(`${it(s.c).ic} ${it(s.c).name}: falta ${fmtT(cropLeft(s))}.`, 'sys'));
        else consider(d, `Colher ${it(s.c).name}`, () => harvest(i));
      });
      for (const o of live) {
        const d = Math.hypot(o.x - P.x, o.z - P.z); if (d > 2.6) continue;
        if (!o.a.fed) consider(d, `Alimentar ${o.A.name}`, () => feed(o));
        else if (prodLeft(o.a) <= 0) consider(d, `Recolher ${it(o.A.prod).name}`, () => collect(o));
        else consider(d, `${o.A.name} produzindo (${fmtT(prodLeft(o.a))})`, () => log(`${o.A.name}: ${it(o.A.prod).ic} em ${fmtT(prodLeft(o.a))}.`, 'sys'));
      }
    }
    for (const r of peers) if (r.s.bk && near(r, 3)) consider(Math.hypot(r.x - P.x, r.z - P.z), `Ver ${r.s.bk.t}`, () => viewStall(r));
    return best;
  }
  let tAcc = 0;
  // 🔨 refino e estrelas são da PEÇA: quando você não tem mais nenhuma (trocou, vendeu, destruiu), somem junto
  // (antes ficavam guardados pelo nome e a próxima peça igual que você pegava já vinha refinada)
  let limpaT = 0;
  function limparRefino() {
    const banca = (typeof st !== 'undefined' && st.stall && st.stall.it) || {}, bau = (P.casa && P.casa.bau) || {};
    // 🎒 a sacola que caiu na morte (P.graves) também conta: antes o refino das peças da sacola era apagado
    // (Rone e amigos perderam todos os refinos ao morrer). Sem mochila carregada ou morto, não limpa nada.
    if (P.dead || !P.inv || !Object.keys(P.inv).length) return;
    const sacola = JSON.stringify(P.graves || []) + JSON.stringify(P.grave || '') + JSON.stringify((P.casa && P.casa.bau) || {});
    const usado = id => Object.values(P.equip || {}).includes(id) || (bau[id] > 0) || sacola.includes('"' + id + '"') || JSON.stringify(banca).includes('"' + id + '"');
    for (const o of [P.refine, P.desp]) if (o) for (const id of Object.keys(o)) if (!(P.inv[id] > 0) && !usado(id)) delete o[id];
  }
  function update(dt) {
    if ((limpaT -= dt) <= 0) { limpaT = 2; try { limparRefino(); } catch (e) { } }
    tAcc += dt;
    const nearFarm = Math.hypot(P.x - F.x, P.z - F.z) < 70;
    for (const p of PLOTS) p.g.visible = nearFarm;
    if (nearFarm && tAcc > 0.25) {
      tAcc = 0;
      PLOTS.forEach((p, i) => {
        const s = st.plots[i];
        const wet = !!(s && s.w && cropLeft(s) > 0), sm = wet ? wetM : soilM;
        if (p.soil.material !== sm) { p.soil.material = sm; p.ridges.forEach(r => r.material = sm); }
        const ready = !!s && cropLeft(s) <= 0, want = ready ? it(s.c).ic : '';
        if (want !== p.markT) { if (p.mark) p.g.remove(p.mark); p.mark = want ? icon(want) : null; if (p.mark) p.g.add(p.mark); p.markT = want; }
        if (p.mark) p.mark.position.y = 1.9 + Math.sin(time * 3 + i) * 0.1;
        if (!s) { p.stalks.forEach(m => m.visible = false); return; }
        const C = CROPS[s.c], k = Math.min(1, 1 - cropLeft(s) / (C.min * MIN)), stage = ready ? 2 : k < 0.4 ? 0 : 1, mat = cropMat(s.c, stage);
        p.stalks.forEach((m, j) => {
          m.visible = true; m.material = mat; m.scale.setScalar((stage === 0 ? 0.55 : 0.7) + k * 0.45 + Math.sin(j * 3.7) * 0.06);
        });
      });
    }
    for (const o of live) {
      o.g.visible = nearFarm; if (!nearFarm) continue;
      // jeito de cada bicho (pedido do Rone: andavam "duros"): anda, pasta/cisca ou fica parado;
      // acelera, freia perto do destino, vira devagar e não encosta nos outros
      const J = ANDAR[o.a.k] || ANDAR.ovelha;
      o.t -= dt; o.v = o.v || 0;
      if (o.t <= 0) {
        const r = Math.random();
        if (r < 0.5) { o.est = 'anda'; const a2 = rand(0, TAU), dd = rand(1.5, J.passo); o.tx = Math.max(PEN.x0 + 1.2, Math.min(PEN.x1 - 1.2, o.x + Math.sin(a2) * dd)); o.tz = Math.max(PEN.z0 + 1.2, Math.min(PEN.z1 - 1.2, o.z + Math.cos(a2) * dd)); o.t = 8; }
        else if (r < 0.85) { o.est = 'pasta'; o.tx = o.x; o.tz = o.z; o.t = rand(2.5, 6); }
        else { o.est = 'parado'; o.tx = o.x; o.tz = o.z; o.t = rand(1.5, 3.5); }
      }
      const dx = o.tx - o.x, dz = o.tz - o.z, d = Math.hypot(dx, dz);
      const alvoV = o.est === 'anda' && d > 0.15 ? J.vel * Math.min(1, d / 0.8) : 0;
      o.v += (alvoV - o.v) * Math.min(1, dt * 3);
      if (o.est === 'anda' && d <= 0.15) { o.est = 'pasta'; o.t = rand(1.5, 4); }
      if (d > 0.05 && o.v > 0.02) { const fa = Math.atan2(dx, dz); let df = ((fa - o.face + Math.PI) % TAU + TAU) % TAU - Math.PI; o.face += df * Math.min(1, dt * 4);
        o.x += Math.sin(o.face) * o.v * dt; o.z += Math.cos(o.face) * o.v * dt; }
      for (const q of live) if (q !== o) { const sx = o.x - q.x, sz = o.z - q.z, sd = Math.hypot(sx, sz), min = (o.A.h + q.A.h) * 0.45; if (sd > 0.01 && sd < min) { o.x += sx / sd * (min - sd) * dt * 2; o.z += sz / sd * (min - sd) * dt * 2; } }
      o.x = Math.max(PEN.x0 + 0.8, Math.min(PEN.x1 - 0.8, o.x)); o.z = Math.max(PEN.z0 + 0.8, Math.min(PEN.z1 - 0.8, o.z));
      o.g.position.set(o.x, groundY(o.x, o.z), o.z);
      const bica = o.est === 'pasta' ? Math.max(0, Math.sin(time * J.bica + o.x)) * J.cabeca : 0;          // abaixa a cabeça para comer / ciscar
      o.act.update(dt, { face: o.face, moving: o.v > 0.12, freq: J.freq, amp: J.amp * Math.min(1, o.v / J.vel + 0.2), atk: bica });
      const want = !o.a.fed ? '🍽️' : prodLeft(o.a) <= 0 ? it(o.A.prod).ic : '';
      if (want !== o.markT) { if (o.mark) o.g.remove(o.mark); o.mark = want ? icon(want) : null; if (o.mark) { o.mark.position.y = o.A.h + 0.5; o.g.add(o.mark); } o.markT = want; }
      if (o.mark) o.mark.position.y = o.A.h + 0.5 + Math.sin(time * 3) * 0.08;
    }
  }
  function onPeers(list) { peers = list; if (online()) { checkTrade(); checkStalls(); } }
  function pres() {
    const o = {};
    if (tr) o.tr = { to: tr.to, id: tr.id, give: tr.give, ok: tr.ok || false, done: !!tr.done };
    if (st.stall) o.bk = st.stall;
    if (buyReq.length) o.by = buyReq;
    if (stallSold.length) o.sd = stallSold;
    if (stallRej.length) o.rj = stallRej;
    return o;
  }
  let inited = false;
  function init() {
    if (inited) return; inited = true;
    drawAnimals();
    for (const a of st.animals) spawnAnimal(a);
    // banca e compras pendentes de uma sessão anterior voltam para a mochila
    if (st.stall) closeStall('Sua banca anterior foi fechada; os itens voltaram para a mochila.');
    for (const q of st.pend) P.zeny += q.p; st.pend = [];
    // botão da mochila no menu
    if (!$('btn-bag')) { const b = document.createElement('button'); b.id = 'btn-bag'; b.title = 'Mochila (B)'; b.textContent = '🎒'; b.onclick = bag; $('menu').insertBefore(b, $('btn-chat')); }
    if (!$('btn-best')) { const b = document.createElement('button'); b.id = 'btn-best'; b.title = 'Bestiário (L)'; b.textContent = '📖'; b.onclick = () => bestiary(); $('menu').insertBefore(b, $('btn-chat')); }
    migrateEquip();
    addEventListener('keydown', e => { if (e.key.toLowerCase() === 'b' && running && !dialogOpen && document.activeElement.tagName !== 'INPUT') bag(); });
    save();
  }
  // ficha de um item mostrado no chat (o amigo toca no nome e vê tudo)
  function ficha(id, dono) {
    const I = ITEMS[id]; if (!I) return;
    const cor = I.kind === 'equip' ? RARITY[I.rar || 0].c : I.kind === 'carta' ? '#ffb640' : '#e8e4dc';
    const de = Object.entries(MOBDEF).filter(([t, D]) => (D.drops || []).some(([i]) => i === id) && !t.startsWith('alfa_')).slice(0, 4).map(([, D]) => `${D.name} (Nv ${D.lv})`);
    const linhas = [];
    if (I.kind === 'equip') {
      linhas.push(`Nv ${nivelItem(id)} · ${RARITY[I.rar || 0].n} · ${I.slot === 'anel' ? 'Anel' : SLOTS[I.slot] || I.slot}`);
      if (I.mods) linhas.push(`<b>${modTxt(I.mods)}</b>`);
      if (I.set && SETS[I.set]) linhas.push(`🔗 ${SETS[I.set].name} (${SETS[I.set].pecas || '?'} peças)`);
    } else if (I.desc) linhas.push(I.desc);
    if (I.desafio) linhas.push(I.preso ? '🔒 Só de quem fez a aventura do amigo: não troca nem vende.' : '🏆 Só se ganha num desafio.');
    else if (de.length) linhas.push(`📍 Cai de: ${de.join(', ')}`);
    else if (I.price) linhas.push(`🛒 Vende nas lojas por ${I.price.toLocaleString('pt-BR')} cr`);
    if (I.sell) linhas.push(`💰 Vende por ${I.sell.toLocaleString('pt-BR')} cr`);
    dialog(`${I.ic} <span style="color:${cor}">${I.name}</span>`, `${dono ? `<small>Mostrado por <b>${dono}</b> no chat</small><br>` : ''}${linhas.join('<br>')}`, [{ label: 'Fechar' }]);
  }
  // escolher um item da mochila (ou equipado) para mostrar no chat
  function escolherParaChat(fn) {
    const eq = [...new Set(Object.values(P.equip || {}).filter(Boolean))];
    const inv = Object.keys(P.inv).filter(id => P.inv[id] > 0 && ITEMS[id] && !eq.includes(id));
    const ord = id => { const I = ITEMS[id]; return (I.kind === 'equip' ? 0 : I.kind === 'carta' ? 1 : 2) * 10 - (I.rar || 0); };
    const lista = [...eq.map(id => [id, true]), ...inv.sort((a, b) => ord(a) - ord(b)).map(id => [id, false])].slice(0, 40);
    const opts = lista.map(([id, usando]) => { const I = ITEMS[id]; return { label: `${I.ic} ${I.name}${usando ? ' (equipado)' : P.inv[id] > 1 ? ' ×' + P.inv[id] : ''}`, fn: () => { fn(id); } }; });
    opts.push({ label: 'Cancelar' });
    dialog('🎒 Mostrar um item no chat', 'Escolha o item: ele aparece na mensagem e quem tocar no nome vê a ficha completa.', opts);
  }
  return { SETS, nivelItem, podeUsar, cartaBonus, trocarCom, tierCarta, bonusCarta, nivelCaca, ficha, escolherParaChat, use, smith, useSlot, init, update, nearest, onPeers, pres, sellAll, bag, talkFarm, gear, gearShop, dropMesh, pickMsg, bestiary, onKill, migrateEquip, SLOTS, RARITY, get stall() { return st.stall; } };
})();
