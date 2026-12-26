// =====================================================================
//  Raças e classes — Crônicas de Solmira
//  Arquétipos clássicos de fantasia; nomes, habilidades e números originais.
// =====================================================================
'use strict';

const STAT_KEYS = ['str', 'agi', 'vit', 'int', 'dex', 'luk'];
const STAT_NAMES = { str: 'FOR', agi: 'AGI', vit: 'VIT', int: 'INT', dex: 'DES', luk: 'SOR' };
const STAT_INFO = {
  str: 'Dano corpo a corpo', agi: 'Vel. de ataque e esquiva', vit: 'HP e defesa',
  int: 'SP e dano mágico', dex: 'Dano à distância e velocidade', luk: 'Crítico, esquiva e um pouco de dano',
};

const RACES = {
  humano: {
    name: 'Humano', desc: 'Versáteis e adaptáveis. Bons em qualquer classe.',
    bonus: { str: 1, agi: 1, vit: 1, int: 1, dex: 1, luk: 1 }, scale: [1, 1, 1],
    classes: ['guerreiro', 'paladino', 'arqueira', 'assassino', 'arruaceiro', 'sacerdote', 'mago_luz', 'mago_negro', 'dancarina'],
    skins: [0xffd9be, 0xe8b48f, 0xb07a50],
  },
  anao: {
    name: 'Anão', desc: 'Baixos, largos e duros como pedra. Ótimos combatentes de linha de frente.',
    bonus: { vit: 3, str: 3, agi: -1, luk: 1 }, scale: [1.2, 0.78, 1.2], beard: true,
    classes: ['guerreiro', 'saqueador', 'ferreira'],
    skins: [0xf2c6a2, 0xd49a72, 0xa8724c],
  },
  elfo: {
    name: 'Elfo', desc: 'Altos e graciosos, com olhos aguçados. Mestres do arco e da magia de luz.',
    bonus: { dex: 3, agi: 2, int: 1, vit: -1 }, scale: [0.94, 1.08, 0.94], ears: true,
    classes: ['guerreiro', 'arqueira', 'dancarina', 'sacerdote', 'mago_luz'],
    skins: [0xfde6d4, 0xf0d2bc, 0xe4c0a0],
  },
  elfo_negro: {
    name: 'Elfo Negro', desc: 'Filhos das cavernas profundas. Letais nas sombras e nas artes proibidas.',
    bonus: { int: 3, agi: 2, luk: 1, vit: -1 }, scale: [0.94, 1.08, 0.94], ears: true,
    classes: ['guerreiro', 'assassino', 'arqueira', 'dancarina', 'mago_negro', 'necromante'],
    skins: [0x8a8fb8, 0x6c7099, 0x55597e],
  },
};

RACES.orc = {
  name: 'Orc', desc: 'Guerreiros das estepes queimadas. Força bruta, couro grosso e espíritos ancestrais.',
  bonus: { str: 4, vit: 3, int: -1, dex: -1 }, scale: [1.16, 1.07, 1.16], orc: true, tusks: true,
  classes: ['berserker', 'monge', 'xama'],
  skins: [0x6f9a4a, 0x8a7a4a, 0x5a6a5a],
};
const HAIR_COLORS = [0xff7b6b, 0xf4d58d, 0x6b3e26, 0x1e1e24, 0xf2f2f2, 0x7fb7ff, 0xb48cff, 0x5fd38d];

// Tipos de habilidade (motor genérico em game3d.js):
//  strike  golpe num alvo próximo         nova   área ao redor de si
//  blast   área em volta do alvo          bolt   projétil(eis)
//  buff    bônus temporário               heal   cura
//  step    teleporta atrás do alvo        drain  projétil que rouba vida
//  summon  invoca aliado                  charge avança até o alvo
const CLASSES = {
  dancarina: {
    name: { f: 'Dançarina', m: 'Dançarino' }, role: 'Suporte e dano em área. Golpes no ritmo da música causam muito mais dano.',
    weapon: 'ribbon', outfit: 'dress', hat: 'flower', colors: { cloth: 0x1fb5a8, trim: 0xffcf40, accent: 0xff4fa3 },
    range: 3.4, dmg: 'str', aspd: 0.7, hp: 1.0, sp: 1.1, crit: 0.04, bonus: { agi: 2, dex: 1 }, rhythm: true,
    skills: [
      { id: 'whirl', name: 'Chicote Giratório', icon: '🌀', lv: 1, sp: 8, cd: 1.2, type: 'nova', r: 4, mult: 1.5, color: 0xff4fa3, desc: 'Gira a fita causando 150% de dano ao redor.' },
      { id: 'charm', name: 'Passo Encantador', icon: '💫', lv: 4, sp: 14, cd: 6, type: 'nova', r: 6, mult: 0.8, magic: true, stun: 3, color: 0xb48cff, desc: 'Atordoa os inimigos próximos por 3s.' },
      { id: 'breeze', name: 'Dança da Brisa', icon: '🍃', lv: 8, sp: 20, cd: 25, type: 'buff', dur: 25, mods: { aspd: 1.5, speed: 1.3 }, color: 0x7dff9a, desc: '25s: +50% vel. de ataque e +30% de movimento.' },
      { id: 'finale', name: 'Grande Finale', icon: '✨', lv: 12, sp: 45, cd: 12, type: 'nova', r: 8, mult: 3.5, color: 0xffcf40, desc: 'Apresentação final: 350% de dano em grande área.' },
    ],
  },
  arqueira: {
    name: { f: 'Arqueira', m: 'Arqueiro' }, role: 'Dano à distância. Ataca de longe e mantém os inimigos afastados.',
    weapon: 'bow', outfit: 'leather', hat: 'feather', colors: { cloth: 0x3f7d3a, trim: 0xc8a060, accent: 0xe8e0c0 },
    range: 14, dmg: 'dex', ranged: true, proj: 0xe8e0c0, aspd: 0.8, hp: 0.9, sp: 1.0, crit: 0.06, bonus: { dex: 3, agi: 1 },
    skills: [
      { id: 'double', name: 'Tiro Duplo', icon: '🏹', lv: 1, sp: 7, cd: 1, type: 'bolt', mult: 1.2, shots: 2, color: 0xfff2a0, desc: 'Dispara duas flechas seguidas (120% cada).' },
      { id: 'rain', name: 'Chuva de Flechas', icon: '🌧️', lv: 4, sp: 16, cd: 5, type: 'blast', r: 4.5, mult: 1.7, color: 0xd0e8ff, desc: 'Flechas caem em volta do alvo (170%).' },
      { id: 'hawk', name: 'Olho de Falcão', icon: '🦅', lv: 8, sp: 18, cd: 30, type: 'buff', dur: 30, mods: { crit: 0.25, atk: 1.2 }, color: 0xffcf40, desc: '30s: +25% de crítico e +20% de dano.' },
      { id: 'pierce', name: 'Flecha Perfurante', icon: '➹', lv: 12, sp: 30, cd: 8, type: 'bolt', mult: 4, shots: 1, big: true, color: 0x7dff9a, desc: 'Uma flecha poderosa que causa 400% de dano.' },
    ],
  },
  guerreiro: {
    name: { f: 'Guerreira', m: 'Guerreiro' }, role: 'Linha de frente. Muito HP, golpes pesados e controle em área.',
    weapon: 'sword', outfit: 'armor', hat: 'helm', colors: { cloth: 0x8a2a2a, trim: 0xb8bcc8, accent: 0xd8a040 },
    range: 3.2, dmg: 'str', aspd: 0.8, hp: 1.35, sp: 0.8, crit: 0.04, bonus: { str: 3, vit: 2 },
    skills: [
      { id: 'heavy', name: 'Golpe Pesado', icon: '⚔️', lv: 1, sp: 6, cd: 1.5, type: 'strike', mult: 2.3, color: 0xffffff, desc: 'Um golpe brutal (230%).' },
      { id: 'steel', name: 'Redemoinho de Aço', icon: '🌪️', lv: 4, sp: 14, cd: 5, type: 'nova', r: 4.5, mult: 1.7, color: 0xd0d8e8, desc: 'Gira a espada atingindo todos ao redor (170%).' },
      { id: 'cry', name: 'Grito de Guerra', icon: '📣', lv: 8, sp: 18, cd: 30, type: 'buff', dur: 20, mods: { atk: 1.3, def: 12 }, color: 0xff6040, desc: '20s: +30% de dano e +12 de defesa.' },
      { id: 'charge', name: 'Investida', icon: '🐂', lv: 12, sp: 24, cd: 8, type: 'charge', mult: 3, stun: 2, color: 0xffaa40, desc: 'Avança até o alvo: 300% de dano e 2s de atordoamento.' },
    ],
  },
  paladino: {
    name: { f: 'Paladina', m: 'Paladino' }, role: 'Tanque sagrado. Resiste a tudo e cura a si mesmo enquanto luta.',
    weapon: 'mace', outfit: 'armor', hat: 'circlet', colors: { cloth: 0xf0f0f8, trim: 0xe0c050, accent: 0x4a7ad0 },
    range: 3.2, dmg: 'str', aspd: 0.9, hp: 1.4, sp: 1.0, crit: 0.02, bonus: { vit: 3, str: 1, int: 1 },
    skills: [
      { id: 'holyhammer', name: 'Martelo Sagrado', icon: '🔨', lv: 1, sp: 8, cd: 2, type: 'strike', mult: 1.9, magic: true, heal: 0.04, color: 0xfff2a0, desc: '190% de dano sagrado e cura 4% do HP.' },
      { id: 'faith', name: 'Escudo da Fé', icon: '🛡️', lv: 4, sp: 15, cd: 25, type: 'buff', dur: 20, mods: { def: 25 }, color: 0x9fd0ff, desc: '20s: +25 de defesa.' },
      { id: 'purify', name: 'Luz Purificadora', icon: '☀️', lv: 8, sp: 22, cd: 7, type: 'nova', r: 5, mult: 1.6, magic: true, heal: 0.1, color: 0xfff2a0, desc: 'Explosão de luz (160%) que cura 10% do HP.' },
      { id: 'judgment', name: 'Julgamento', icon: '⚖️', lv: 12, sp: 35, cd: 10, type: 'blast', r: 3.5, mult: 3.2, magic: true, color: 0xffe060, desc: 'Um pilar de luz cai sobre o alvo (320%).' },
    ],
  },
  sacerdote: {
    name: { f: 'Sacerdotisa', m: 'Sacerdote' }, role: 'Curandeiro. Cura forte, bênçãos e magia sagrada.',
    weapon: 'staff', staffColor: 0xfff6c0, outfit: 'robe', hat: 'mitre', colors: { cloth: 0xf4f0e6, trim: 0xd4a830, accent: 0x5a8ad0 },
    range: 10, dmg: 'int', ranged: true, magic: true, proj: 0xfff6c0, aspd: 1.0, hp: 1.0, sp: 1.4, crit: 0.02, bonus: { int: 3, vit: 1, dex: 1 },
    skills: [
      { id: 'cure', name: 'Cura Divina', icon: '💖', lv: 1, sp: 12, cd: 3, type: 'heal', pct: 0.4, color: 0xcfe8ff, desc: 'Cura 40% do HP.' },
      { id: 'bless', name: 'Bênção', icon: '🙏', lv: 4, sp: 18, cd: 60, type: 'buff', dur: 60, mods: { atk: 1.15, matk: 1.15, def: 6 }, color: 0xffe9a0, desc: '60s: +15% de dano, +15% de magia e +6 de defesa.' },
      { id: 'holybolt', name: 'Raio Sagrado', icon: '✝️', lv: 8, sp: 14, cd: 1.5, type: 'bolt', mult: 2.3, magic: true, shots: 1, color: 0xfff6c0, desc: 'Um raio de luz sagrada (230%).' },
      { id: 'sanctuary', name: 'Santuário', icon: '⛪', lv: 12, sp: 35, cd: 18, type: 'nova', r: 5, mult: 1.0, magic: true, regen: 8, color: 0xcfe8ff, desc: 'Solo sagrado: 100% de dano em área e regeneração por 8s.' },
    ],
  },
  assassino: {
    name: { f: 'Assassina', m: 'Assassino' }, role: 'Dano explosivo. Ataques muito rápidos, críticos e veneno.',
    weapon: 'daggers', outfit: 'leather', hat: 'hood', colors: { cloth: 0x2a2440, trim: 0x8a2a4a, accent: 0xc0c8d8 },
    range: 2.8, dmg: 'str', aspd: 0.5, hp: 0.95, sp: 0.9, crit: 0.12, bonus: { agi: 3, luk: 2 },
    skills: [
      { id: 'twin', name: 'Lâminas Gêmeas', icon: '🗡️', lv: 1, sp: 6, cd: 1, type: 'strike', mult: 1.2, hits: 2, color: 0xc0c8d8, desc: 'Dois cortes rápidos (120% cada).' },
      { id: 'shadowstep', name: 'Passo Sombrio', icon: '👤', lv: 4, sp: 15, cd: 6, type: 'step', mult: 2.8, color: 0x8a5ad0, desc: 'Surge atrás do alvo e golpeia com crítico garantido (280%).' },
      { id: 'venom', name: 'Lâmina Envenenada', icon: '☠️', lv: 8, sp: 16, cd: 30, type: 'buff', dur: 30, mods: { poison: 1 }, color: 0x7dff4a, desc: '30s: seus golpes envenenam os inimigos.' },
      { id: 'storm', name: 'Tempestade de Lâminas', icon: '🌑', lv: 12, sp: 32, cd: 9, type: 'nova', r: 4.5, mult: 2.6, critBonus: 0.3, color: 0x8a5ad0, desc: 'Gira entre os inimigos (260%, +30% de crítico).' },
    ],
  },
  arruaceiro: {
    name: { f: 'Arruaceira', m: 'Arruaceiro' }, role: 'Lutador de rua. Truques sujos, atordoamento e roubo de coroas.',
    weapon: 'club', outfit: 'leather', hat: 'bandana', colors: { cloth: 0x6a4a2a, trim: 0xc0392b, accent: 0x303030 },
    range: 3.0, dmg: 'str', aspd: 0.65, hp: 1.1, sp: 0.9, crit: 0.08, bonus: { str: 2, luk: 2, agi: 1 },
    skills: [
      { id: 'dirty', name: 'Soco Sujo', icon: '👊', lv: 1, sp: 6, cd: 2, type: 'strike', mult: 1.8, stun: 1, color: 0xffaa40, desc: '180% de dano e 1s de atordoamento.' },
      { id: 'pilfer', name: 'Afanar', icon: '💰', lv: 4, sp: 8, cd: 4, type: 'strike', mult: 1.0, steal: true, color: 0xffcf40, desc: 'Golpe que rouba coroas do alvo.' },
      { id: 'sand', name: 'Areia nos Olhos', icon: '🌫️', lv: 8, sp: 16, cd: 10, type: 'nova', r: 5, mult: 0.4, stun: 2.5, color: 0xe0c080, desc: 'Cega os inimigos próximos por 2,5s.' },
      { id: 'brawl', name: 'Pancadaria', icon: '💥', lv: 12, sp: 28, cd: 8, type: 'nova', r: 4, mult: 2.4, hits: 2, color: 0xff6040, desc: 'Uma briga generalizada: 2 golpes de 240% ao redor.' },
    ],
  },
  necromante: {
    name: { f: 'Necromante', m: 'Necromante' }, role: 'Invocador sombrio. Ergue mortos-vivos, envenena e drena vida.',
    weapon: 'staff', staffColor: 0x7dff4a, skull: true, outfit: 'robe', hat: 'hood', colors: { cloth: 0x1f2a1f, trim: 0x5a7a3a, accent: 0x7dff4a },
    range: 10, dmg: 'int', ranged: true, magic: true, proj: 0x7dff4a, aspd: 1.0, hp: 0.9, sp: 1.3, crit: 0.03, bonus: { int: 3, vit: 1, luk: 1 },
    skills: [
      { id: 'rot', name: 'Toque Pútrido', icon: '🦠', lv: 1, sp: 8, cd: 1.5, type: 'bolt', mult: 1.5, magic: true, shots: 1, poison: 1, color: 0x7dff4a, desc: 'Projétil que causa 150% e envenena.' },
      { id: 'skeleton', name: 'Erguer Esqueleto', icon: '💀', lv: 4, sp: 25, cd: 20, type: 'summon', minion: 'skeleton', life: 40, color: 0xe8e8d0, desc: 'Invoca um esqueleto que luta por 40s.' },
      { id: 'drain', name: 'Drenar Vida', icon: '🩸', lv: 8, sp: 16, cd: 4, type: 'drain', mult: 2.0, magic: true, steal: 0.5, color: 0xc0203a, desc: 'Causa 200% e recupera metade como HP.' },
      { id: 'plague', name: 'Praga', icon: '☣️', lv: 12, sp: 35, cd: 12, type: 'blast', r: 5, mult: 1.5, magic: true, poison: 3, color: 0x7dff4a, desc: 'Nuvem tóxica (150%) com veneno forte em área.' },
    ],
  },
  mago_luz: {
    name: { f: 'Maga da Luz', m: 'Mago da Luz' }, role: 'Mago de luz. Rajadas múltiplas, atordoamento e proteção radiante.',
    weapon: 'staff', staffColor: 0xffe060, outfit: 'robe', hat: 'wizard', colors: { cloth: 0xf8f4e8, trim: 0xe0b030, accent: 0x60b0ff },
    range: 12, dmg: 'int', ranged: true, magic: true, proj: 0xffe060, aspd: 1.05, hp: 0.85, sp: 1.4, crit: 0.03, bonus: { int: 4, dex: 1 },
    skills: [
      { id: 'lightarrow', name: 'Setas de Luz', icon: '🌟', lv: 1, sp: 10, cd: 1.5, type: 'bolt', mult: 1.1, magic: true, shots: 3, spread: true, color: 0xffe060, desc: 'Três setas que buscam alvos diferentes (110% cada).' },
      { id: 'prism', name: 'Prisma', icon: '🔷', lv: 4, sp: 18, cd: 6, type: 'blast', r: 4, mult: 1.8, magic: true, stun: 1.2, color: 0x9fd0ff, desc: 'Explosão de luz no alvo (180%) que atordoa.' },
      { id: 'barrier', name: 'Barreira Radiante', icon: '🔆', lv: 8, sp: 22, cd: 30, type: 'buff', dur: 30, mods: { def: 20 }, heal: 0.15, color: 0xffe9a0, desc: '30s: +20 de defesa e cura 15% do HP.' },
      { id: 'supernova', name: 'Supernova', icon: '💥', lv: 12, sp: 50, cd: 14, type: 'nova', r: 9, mult: 3.8, magic: true, color: 0xffffff, desc: 'Explode como uma estrela (380% em grande área).' },
    ],
  },
  mago_negro: {
    name: { f: 'Maga Negra', m: 'Mago Negro' }, role: 'Mago das trevas. O maior dano mágico, ao custo da própria vida.',
    weapon: 'staff', staffColor: 0xb048ff, outfit: 'robe', hat: 'wizard', colors: { cloth: 0x2a1640, trim: 0x8a3ad0, accent: 0xb048ff },
    range: 12, dmg: 'int', ranged: true, magic: true, proj: 0xb048ff, aspd: 1.05, hp: 0.85, sp: 1.4, crit: 0.04, bonus: { int: 4, luk: 1 },
    skills: [
      { id: 'darkorb', name: 'Esfera Sombria', icon: '🔮', lv: 1, sp: 9, cd: 1.2, type: 'bolt', mult: 2.0, magic: true, shots: 1, big: true, color: 0xb048ff, desc: 'Uma esfera de trevas (200%).' },
      { id: 'abyss', name: 'Correntes do Abismo', icon: '⛓️', lv: 4, sp: 18, cd: 7, type: 'blast', r: 4, mult: 1.5, magic: true, stun: 2, color: 0x6a2aa0, desc: 'Prende os inimigos em volta do alvo (150%, 2s).' },
      { id: 'pact', name: 'Pacto Sombrio', icon: '🩸', lv: 8, sp: 10, cd: 30, type: 'buff', dur: 25, mods: { matk: 1.45 }, hpCost: 0.12, color: 0xc0203a, desc: 'Sacrifica 12% do HP: +45% de dano mágico por 25s.' },
      { id: 'eclipse', name: 'Eclipse', icon: '🌘', lv: 12, sp: 48, cd: 14, type: 'blast', r: 6, mult: 4.2, magic: true, color: 0x2a0a40, desc: 'Apaga o sol sobre os inimigos (420% em área).' },
    ],
  },
  ferreira: {
    name: { f: 'Ferreira de Raios', m: 'Ferreiro de Raios' }, role: 'Artesã de batalha. Martelo elétrico e torres de raio.',
    weapon: 'hammer', outfit: 'armor', hat: 'goggles', colors: { cloth: 0x4a5a6a, trim: 0xd08a30, accent: 0x50dcff },
    range: 3.2, dmg: 'str', aspd: 0.85, hp: 1.25, sp: 1.0, crit: 0.04, bonus: { str: 2, dex: 2, vit: 1 },
    skills: [
      { id: 'zap', name: 'Martelada Elétrica', icon: '⚡', lv: 1, sp: 7, cd: 1.5, type: 'strike', mult: 2.0, stun: 0.8, color: 0x50dcff, desc: '200% de dano e choque de 0,8s.' },
      { id: 'tower', name: 'Torre de Raios', icon: '🗼', lv: 4, sp: 22, cd: 18, type: 'summon', minion: 'tower', life: 30, color: 0x50dcff, desc: 'Monta uma torre que dispara raios por 30s.' },
      { id: 'overload', name: 'Sobrecarga', icon: '🔋', lv: 8, sp: 18, cd: 25, type: 'buff', dur: 20, mods: { aspd: 1.3, atk: 1.2 }, color: 0x50dcff, desc: '20s: +30% de vel. de ataque e +20% de dano.' },
      { id: 'anvil', name: 'Tempestade de Bigornas', icon: '🌩️', lv: 12, sp: 38, cd: 11, type: 'nova', r: 5.5, mult: 3.0, magic: true, color: 0x50dcff, desc: 'Raios caem ao seu redor (300%).' },
    ],
  },
};

Object.assign(CLASSES, {
  saqueador: {
    name: { f: 'Saqueadora', m: 'Saqueador' }, role: 'Coletor de espólio. Bate pesado e arranca itens extras dos monstros.',
    weapon: 'axe', outfit: 'leather', hat: 'goggles', colors: { cloth: 0x6a4a2a, trim: 0xc8a050, accent: 0x6ad0ff },
    range: 3.0, dmg: 'str', aspd: 0.8, hp: 1.2, sp: 0.9, crit: 0.05, bonus: { str: 2, luk: 2, vit: 1 },
    skills: [
      { id: 'plunder', name: 'Pilhagem', icon: '💰', lv: 1, sp: 7, cd: 2, type: 'strike', mult: 1.6, plunder: true, color: 0xffcf40, desc: '160% de dano; se o alvo morrer logo, solta um item extra.' },
      { id: 'stunhit', name: 'Martelada Atordoante', icon: '🔨', lv: 4, sp: 12, cd: 6, type: 'strike', mult: 2.0, stun: 2, color: 0xffaa40, desc: '200% de dano e 2s de atordoamento.' },
      { id: 'treasure', name: 'Faro de Tesouro', icon: '🧭', lv: 8, sp: 18, cd: 40, type: 'buff', dur: 60, mods: { drop: 1.6, crit: 0.1 }, color: 0xffcf40, desc: '60s: +60% de chance de itens e +10% de crítico.' },
      { id: 'avalanche', name: 'Avalanche', icon: '🪨', lv: 12, sp: 32, cd: 10, type: 'nova', r: 5, mult: 2.8, stun: 1, color: 0xb08a5a, desc: 'Rochas caem ao redor (280%) e atordoam.' },
    ],
  },
  berserker: {
    name: { f: 'Berserker', m: 'Berserker' }, role: 'Fúria pura. Machado gigante, quanto mais apanha, mais bate.',
    weapon: 'greataxe', outfit: 'leather', hat: 'bandana', colors: { cloth: 0x5a2a1a, trim: 0x9a8a6a, accent: 0xd03a2a },
    range: 3.4, dmg: 'str', aspd: 0.85, hp: 1.35, sp: 0.8, crit: 0.07, bonus: { str: 3, vit: 2 },
    skills: [
      { id: 'brutal', name: 'Golpe Brutal', icon: '🪓', lv: 1, sp: 7, cd: 1.6, type: 'strike', mult: 2.4, color: 0xff5a3a, desc: 'Um golpe de machado de 240%.' },
      { id: 'warcry', name: 'Rugido de Guerra', icon: '📢', lv: 4, sp: 14, cd: 8, type: 'nova', r: 5, mult: 1.0, stun: 1.5, color: 0xff7a3a, desc: 'Um rugido que atordoa todos por perto.' },
      { id: 'bloodrage', name: 'Fúria Sangrenta', icon: '🩸', lv: 8, sp: 10, cd: 30, type: 'buff', dur: 25, mods: { atk: 1.4, aspd: 1.25 }, hpCost: 0.1, color: 0xc0203a, desc: 'Sacrifica 10% do HP: +40% de dano e +25% de vel. de ataque.' },
      { id: 'massacre', name: 'Massacre', icon: '💀', lv: 12, sp: 34, cd: 11, type: 'nova', r: 4.5, mult: 3.3, hits: 1, color: 0xff3a2a, desc: 'Gira o machado em fúria (330% ao redor).' },
    ],
  },
  monge: {
    name: { f: 'Monja de Punho', m: 'Monge de Punho' }, role: 'Lutador de mãos nuas. Combos rápidos e pele de pedra.',
    weapon: 'fists', outfit: 'leather', hat: 'bandana', colors: { cloth: 0xc87a2a, trim: 0x3a2a1a, accent: 0xffcf40 },
    range: 2.6, dmg: 'str', aspd: 0.5, hp: 1.2, sp: 1.0, crit: 0.08, bonus: { str: 2, agi: 2, vit: 1 },
    skills: [
      { id: 'flurry', name: 'Rajada de Punhos', icon: '👊', lv: 1, sp: 6, cd: 1.2, type: 'strike', mult: 0.9, hits: 3, color: 0xffcf40, desc: 'Três socos rápidos (90% cada).' },
      { id: 'thunderpalm', name: 'Palma Trovejante', icon: '🖐️', lv: 4, sp: 14, cd: 6, type: 'blast', r: 3, mult: 1.8, stun: 1, color: 0x9fd0ff, desc: 'Onda de choque no alvo (180%) que atordoa.' },
      { id: 'stoneskin', name: 'Pele de Pedra', icon: '🗿', lv: 8, sp: 16, cd: 30, type: 'buff', dur: 25, mods: { def: 25, aspd: 1.1 }, color: 0xb0a090, desc: '25s: +25 de defesa e +10% de vel. de ataque.' },
      { id: 'finalfist', name: 'Punho Final', icon: '💥', lv: 12, sp: 30, cd: 9, type: 'charge', mult: 3.6, stun: 1.5, color: 0xffcf40, desc: 'Avança e acerta um soco de 360%.' },
    ],
  },
  xama: {
    name: { f: 'Xamã', m: 'Xamã' }, role: 'Fala com os espíritos do clã. Maldições, bênçãos e tempestades.',
    weapon: 'staff', staffColor: 0x5fd38d, totem: true, outfit: 'robe', hat: 'feather', colors: { cloth: 0x4a3a2a, trim: 0xc8a050, accent: 0x5fd38d },
    range: 11, dmg: 'int', ranged: true, magic: true, proj: 0x5fd38d, aspd: 1.0, hp: 1.05, sp: 1.3, crit: 0.03, bonus: { int: 3, vit: 1, luk: 1 },
    skills: [
      { id: 'ancestral', name: 'Raio Ancestral', icon: '⚡', lv: 1, sp: 9, cd: 1.4, type: 'bolt', mult: 2.0, magic: true, shots: 1, color: 0x5fd38d, desc: 'Um raio dos ancestrais (200%).' },
      { id: 'clancurse', name: 'Maldição do Clã', icon: '🌀', lv: 4, sp: 16, cd: 7, type: 'blast', r: 4, mult: 1.2, magic: true, poison: 2, color: 0x7dff4a, desc: 'Maldição em área (120%) com veneno forte.' },
      { id: 'ancblessing', name: 'Bênção dos Ancestrais', icon: '🪶', lv: 8, sp: 20, cd: 40, type: 'buff', dur: 45, mods: { atk: 1.25, matk: 1.25 }, heal: 0.15, color: 0xffe9a0, desc: '45s: +25% de dano físico e mágico; cura 15%.' },
      { id: 'spiritstorm', name: 'Tempestade de Espíritos', icon: '🌪️', lv: 12, sp: 42, cd: 12, type: 'nova', r: 7, mult: 3.4, magic: true, color: 0x5fd38d, desc: 'Espíritos varrem a área (340%).' },
    ],
  },
});

function className(cls, gender) { return CLASSES[cls].name[gender] || CLASSES[cls].name.f; }

// =====================================================================
//  Heróis do livro (Reino Quebrado). O jogador escolhe um deles e um
//  apelido; a arte é o sprite do RPG Kravenox. Técnicas com os nomes
//  canônicos do RPG (data.js / l2data.js do kravenox-jogar).
// =====================================================================
const HEROES = ['kravenox', 'thornox', 'lyra', 'seraphyne', 'erya', 'mae'];
Object.assign(CLASSES, {
  kravenox: {
    hero: true, sprite: { kind: 'hero', base: 'k' }, portrait: 'k_portrait', gender: 'm',
    name: { f: 'Kravenox', m: 'Kravenox' }, role: 'Despertou no Abismo Carmesim. Espinhos negros, fome e perguntas. Combate corpo a corpo com garras e fúria.',
    weapon: 'claws', hitFx: 'garra', colors: { cloth: 0x1a1218, trim: 0x3a2030, accent: 0xd01a2a },
    range: 3.0, dmg: 'str', aspd: 0.7, hp: 1.3, sp: 0.9, crit: 0.07, bonus: { str: 3, vit: 2, agi: 1 },
    skills: [
      { id: 'espinhos', name: 'Espinhos', icon: '🖤', lv: 1, sp: 7, cd: 1.4, type: 'blast', r: 2.6, mult: 1.9, fx: 'espinhos', color: 0xd01a2a, desc: 'Espinhos negros explodem do chão sob o alvo (190%).' },
      { id: 'vorazes', name: 'Espinhos Vorazes', icon: '🩸', lv: 4, sp: 16, cd: 6, type: 'nova', r: 5.5, mult: 1.6, fx: 'espinhos2', color: 0xd01a2a, desc: 'Centenas de espinhos atingem todos ao redor (160%).' },
      { id: 'furia', name: 'Modo Fúria', icon: '😡', lv: 8, sp: 14, cd: 30, type: 'buff', dur: 20, mods: { atk: 1.5, aspd: 1.2, def: -8 }, fury: true, color: 0xff2030, desc: '20s: ataque +50% e golpes mais rápidos; a defesa cai.' },
      { id: 'lamina', name: 'Raio da Essência', icon: '🔴', lv: 12, sp: 32, cd: 9, type: 'bolt', mult: 4.2, shots: 1, big: true, fx: 'raio', color: 0xff2030, desc: 'Um raio concentrado de Essência escura (420%).' },
    ],
  },
  thornox: {
    hero: true, sprite: { kind: 'hero', base: 't' }, portrait: 't_portrait', gender: 'm',
    name: { f: 'Thornox', m: 'Thornox' }, role: 'O Guardião. Seus espinhos brilham com uma luz suave. Luz dourada à distância, cura e proteção.',
    weapon: 'staff', colors: { cloth: 0x1a3a6a, trim: 0xe0c050, accent: 0xffd860 },
    range: 10, dmg: 'int', ranged: true, magic: true, proj: 0xffd860, aspd: 1.0, hp: 1.25, sp: 1.25, crit: 0.03, bonus: { int: 3, vit: 2 },
    skills: [
      { id: 'rajada', name: 'Lança Dourada', icon: '✨', lv: 1, sp: 8, cd: 1.3, type: 'bolt', mult: 2.4, magic: true, shots: 1, big: true, fx: 'lanca', color: 0xffd860, desc: 'Uma lança de luz contra as trevas (240%).' },
      { id: 'luz', name: 'Luz Dourada', icon: '💛', lv: 4, sp: 14, cd: 4, type: 'heal', pct: 0.35, color: 0xfff2a0, desc: 'Cura 35% do HP.' },
      { id: 'barreira', name: 'Barreira de Luz', icon: '🛡️', lv: 8, sp: 18, cd: 30, type: 'buff', dur: 25, mods: { def: 25, matk: 1.1 }, color: 0xffe9a0, desc: '25s: +25 de defesa e +10% de magia.' },
      { id: 'pedras', name: 'Pedras Flutuantes', icon: '🪨', lv: 12, sp: 36, cd: 11, type: 'blast', r: 5, mult: 3.6, magic: true, stun: 1, color: 0xffd860, desc: 'A luz ergue escombros contra todos em volta do alvo (360%).' },
    ],
  },
  lyra: {
    hero: true, sprite: { kind: 'dir', base: 's_lyra' }, portrait: 'p_lyra', gender: 'f',
    name: { f: 'Lyra', m: 'Lyra' }, role: 'A irmã esquecida. Guardiã da última memória da Fonte. Cura, prende e protege.',
    weapon: 'staff', colors: { cloth: 0xf0f0f8, trim: 0xc8d8f0, accent: 0xb8d8ff },
    range: 10, dmg: 'int', ranged: true, magic: true, proj: 0xd8e8ff, aspd: 1.0, hp: 0.95, sp: 1.45, crit: 0.03, bonus: { int: 3, dex: 1, agi: 1 },
    skills: [
      { id: 'lembranca', name: 'Lembrança Dourada', icon: '🌟', lv: 1, sp: 8, cd: 1.3, type: 'bolt', mult: 2.6, magic: true, shots: 1, color: 0xffe9a0, desc: 'Uma memória da Fonte, afiada como luz (260%).' },
      { id: 'memoria', name: 'Memória', icon: '💙', lv: 4, sp: 14, cd: 4, type: 'heal', pct: 0.4, color: 0xb8d8ff, desc: 'Lembranças boas curam 40% do HP.' },
      { id: 'prisao', name: 'Barreira de Memórias', icon: '🌀', lv: 8, sp: 18, cd: 9, type: 'nova', r: 6, mult: 0.6, magic: true, stun: 3, color: 0xb8d8ff, desc: 'Prende os inimigos próximos em lembranças antigas (3s).' },
      { id: 'milMemorias', name: 'Mil Memórias', icon: '💫', lv: 12, sp: 40, cd: 12, type: 'blast', r: 6, mult: 3.6, magic: true, color: 0xe8f0ff, desc: '"Você não pode tirar o que é nosso!" (360% em área).' },
    ],
  },
  seraphyne: {
    hero: true, sprite: { kind: 'dir', base: 's_seraphyne' }, portrait: 'p_seraphyne', gender: 'f',
    name: { f: 'Seraphyne', m: 'Seraphyne' }, role: 'Filha da Essência. Armadura negra, cabelos prateados e o Vazio na palma da mão.',
    weapon: 'staff', colors: { cloth: 0x14101c, trim: 0xd8d8e8, accent: 0xb26bff },
    range: 9, dmg: 'int', ranged: true, magic: true, proj: 0xb26bff, aspd: 0.95, hp: 1.1, sp: 1.25, crit: 0.06, bonus: { int: 3, agi: 2 },
    skills: [
      { id: 'toque', name: 'Toque do Vazio', icon: '🟣', lv: 1, sp: 8, cd: 1.2, type: 'bolt', mult: 2.1, magic: true, shots: 1, big: true, color: 0xb26bff, desc: 'O Vazio não explode. Apenas apaga (210%).' },
      { id: 'portal', name: 'Portal', icon: '🌑', lv: 4, sp: 16, cd: 7, type: 'blast', r: 4, mult: 1.2, magic: true, stun: 2.5, color: 0x6a2aa0, desc: 'Portais de Vazio prendem os inimigos em volta do alvo (2,5s).' },
      { id: 'absorver', name: 'Absorver', icon: '🩸', lv: 8, sp: 16, cd: 4, type: 'drain', mult: 2.2, magic: true, steal: 0.5, color: 0x8a3ad0, desc: 'O Vazio consome o alvo (220%) e devolve metade como HP.' },
      { id: 'silencioV', name: 'Silêncio', icon: '🌘', lv: 12, sp: 46, cd: 13, type: 'nova', r: 8, mult: 3.6, magic: true, color: 0x2a0a40, desc: 'Não uma explosão: um silêncio que engole tudo (360%).' },
    ],
  },
  erya: {
    hero: true, sprite: { kind: 'dir', base: 's_erya' }, portrait: 'p_erya', gender: 'f',
    name: { f: 'Erya', m: 'Erya' }, role: 'A quinta marca. Olhos brancos de quem lembra de antes de tudo existir. Golpes de possibilidade e proteção.',
    weapon: 'staff', colors: { cloth: 0x1a2a1a, trim: 0xe8e8e0, accent: 0xf0f0c0 },
    range: 11, dmg: 'int', ranged: true, magic: true, proj: 0xf0f0c0, aspd: 1.0, hp: 0.95, sp: 1.4, crit: 0.05, bonus: { int: 3, agi: 1, luk: 1 },
    skills: [
      { id: 'marca', name: 'Espíritos da Escolha', icon: '👻', lv: 1, sp: 12, cd: 1.4, type: 'bolt', mult: 1.5, magic: true, shots: 3, spread: true, fx: 'espiritos', color: 0xd8f0ff, desc: 'Três espíritos correm pelo chão, ziguezagueando, atrás de alvos diferentes (150% cada).' },
      { id: 'quintaMarca', name: 'Quinta Marca', icon: '🤍', lv: 4, sp: 14, cd: 5, type: 'heal', pct: 0.35, color: 0xffffff, desc: 'A marca da Escolha cura 35% do HP.' },
      { id: 'escolhaLivre', name: 'Escolha Livre', icon: '🕊️', lv: 8, sp: 20, cd: 35, type: 'buff', dur: 30, mods: { def: 18, matk: 1.2 }, color: 0xf0f0c0, desc: 'Ninguém escolhe o seu destino. 30s: +18 de defesa e +20% de magia.' },
      { id: 'possibilidades', name: 'Mil Possibilidades', icon: '🔆', lv: 12, sp: 42, cd: 12, type: 'blast', r: 5, mult: 1.4, hits: 3, magic: true, color: 0xf0f0c0, desc: 'Em cada possibilidade, o golpe acerta (3× 140% em área).' },
    ],
  },
  mae: {
    hero: true, sprite: { kind: 'dir', base: 's_mae' }, portrait: 'p_mae', gender: 'f',
    name: { f: 'Mãe', m: 'Mãe' }, role: 'Passou milênios presa no Entre. Agora carrega de novo a sua lâmina antiga. Linha de frente.',
    weapon: 'sword', colors: { cloth: 0xe8e4f0, trim: 0xb8a8d8, accent: 0xe8e8ff },
    range: 3.2, dmg: 'str', aspd: 0.8, hp: 1.4, sp: 0.9, crit: 0.05, bonus: { str: 3, vit: 2, agi: 1 },
    skills: [
      { id: 'laminaAntiga', name: 'Lâmina Antiga', icon: '⚔️', lv: 1, sp: 6, cd: 1.5, type: 'strike', mult: 2.3, color: 0xffffff, desc: 'A lâmina que ela guardou por milênios (230%).' },
      { id: 'correntesBrancas', name: 'Correntes Brancas', icon: '⛓️', lv: 4, sp: 15, cd: 8, type: 'nova', r: 5, mult: 0.9, stun: 2.5, color: 0xe8e8ff, desc: 'As correntes que a prendiam, agora a favor dela (atordoa 2,5s).' },
      { id: 'abraco', name: 'Abraço de Mãe', icon: '🤍', lv: 8, sp: 18, cd: 20, type: 'heal', pct: 0.45, color: 0xffe0f0, desc: '"Você cresceu." Cura 45% do HP.' },
      { id: 'voltem', name: 'Voltem, os Dois', icon: '🌙', lv: 12, sp: 34, cd: 11, type: 'nova', r: 6, mult: 3.0, heal: 0.15, color: 0xe8e8ff, desc: 'Uma promessa que corta e cura (300% ao redor, cura 15%).' },
    ],
  },
});
// Recarga mais longa (13/11): as habilidades de ataque eram quase sem espera e
// ninguém usava o ataque normal. Agora a 1ª habilidade espera pelo menos 4s,
// as outras de ataque 50% a mais (mínimo 7s) e as curas no mínimo 10s.
function rebalanceCd(list) {
  for (const s of list) {
    if (s.type === 'buff' || s.type === 'summon') continue;
    if (s.type === 'heal') { s.cd = Math.max(s.cd, 10); continue; }
    s.cd = s.lv <= 1 ? Math.max(4, s.cd * 2) : Math.max(7, Math.round(s.cd * 1.5));
  }
}
// saves antigos (classes de raça) viram o herói mais parecido
const OLD_TO_HERO = {
  guerreiro: 'kravenox', berserker: 'kravenox', arruaceiro: 'kravenox', saqueador: 'kravenox', assassino: 'kravenox', monge: 'kravenox', ferreira: 'kravenox',
  paladino: 'mae', sacerdote: 'lyra', mago_luz: 'thornox', mago_negro: 'seraphyne', necromante: 'seraphyne', dancarina: 'erya', arqueira: 'erya', xama: 'thornox',
};

// =====================================================================
//  Evolução de classe (1ª → 2ª → 3ª), estilo Ragnarok: no nível 20 e no 40
//  o herói faz uma provação longa nos lugares mais difíceis e evolui.
//  Cada classe nova libera 2 habilidades (visíveis na árvore desde o início).
// =====================================================================
const TIERS = {
  kravenox: ['Kravenox', 'Espinho Voraz', 'Forma Desperta'],
  thornox: ['Thornox', 'Guardião da Luz', 'Thornox Coroado'],
  lyra: ['Lyra', 'Guardiã da Memória', 'Voz da Fonte'],
  seraphyne: ['Seraphyne', 'Mãos do Vazio', 'Espelho do Vazio'],
  erya: ['Erya', 'Quinta Marca', 'Escolha Livre'],
  mae: ['Mãe', 'Lâmina de Auren', 'Guardiã do Entre'],
};
const TIER_SKILLS = {
  kravenox: [
    { id: 'fome', name: 'Fome do Abismo', icon: '🕳️', tier: 1, lv: 20, sp: 22, cd: 5, type: 'drain', mult: 2.6, steal: 0.45, color: 0xa01020, desc: 'Devora a Essência do alvo (260%) e recupera vida.' },
    { id: 'esmagamento', name: 'Esmagamento', icon: '💥', tier: 1, lv: 24, sp: 38, cd: 10, type: 'nova', r: 7, mult: 3.4, stun: 1.5, fx: 'espinhos2', color: 0xd01a2a, desc: 'Golpeia o chão: espinhos e abismo em volta (340%).' },
    { id: 'sombras', name: 'Pelas Sombras', icon: '🌑', tier: 2, lv: 40, sp: 40, cd: 8, type: 'step', mult: 5.0, color: 0x6a1030, desc: '"Thornox pela frente, Kravenox pelas sombras." Surge atrás do alvo (500%).' },
    { id: 'quarta', name: 'Quarta Essência', icon: '✴️', tier: 2, lv: 46, sp: 80, cd: 18, type: 'blast', r: 8, mult: 6.0, fx: 'espinhos', color: 0xe0e0ff, desc: 'Luz, memória, Vazio e Essência num só golpe (600% em área).' },
  ],
  thornox: [
    { id: 'aurora', name: 'Aurora', icon: '🌅', tier: 1, lv: 20, sp: 30, cd: 10, type: 'heal', pct: 0.6, color: 0xffe9a0, desc: 'Cura 60% do HP.' },
    { id: 'onda', name: 'Onda de Luz', icon: '🌊', tier: 1, lv: 24, sp: 40, cd: 9, type: 'nova', r: 8, mult: 3.8, magic: true, color: 0xffd860, desc: 'Uma onda dourada que desfaz as sombras (380% em volta).' },
    { id: 'muralha', name: 'Muralha de Luz', icon: '🏰', tier: 2, lv: 40, sp: 45, cd: 40, type: 'buff', dur: 30, mods: { def: 60, matk: 1.15 }, heal: 0.3, color: 0xffe9a0, desc: '30s: +60 de defesa, +15% de magia e cura 30%.' },
    { id: 'julgamento', name: 'Julgamento Dourado', icon: '☀️', tier: 2, lv: 46, sp: 80, cd: 16, type: 'blast', r: 7, mult: 7.8, magic: true, stun: 2, color: 0xfff2a0, desc: 'Um pilar de luz cai sobre os inimigos (780%).' },
  ],
  lyra: [
    { id: 'eco', name: 'Eco da Vida', icon: '💗', tier: 1, lv: 20, sp: 26, cd: 30, type: 'buff', dur: 20, mods: { regen: 0.03, def: 10 }, color: 0xffc8e0, desc: '20s: regenera 3% do HP por segundo e +10 de defesa.' },
    { id: 'memoriaColetiva', name: 'Memória Coletiva', icon: '🫂', tier: 1, lv: 24, sp: 44, cd: 12, type: 'nova', r: 7, mult: 2.4, magic: true, heal: 0.25, color: 0xb8d8ff, desc: 'Cada um carrega a lembrança do outro: 240% em volta e cura 25%.' },
    { id: 'canção', name: 'Canção da Fonte', icon: '🎶', tier: 2, lv: 40, sp: 50, cd: 40, type: 'buff', dur: 30, mods: { matk: 1.6, aspd: 1.2 }, color: 0xe8f0ff, desc: '30s: +60% de magia e ataques mais rápidos.' },
    { id: 'ultima', name: 'Última Memória', icon: '🌟', tier: 2, lv: 46, sp: 85, cd: 18, type: 'blast', r: 8, mult: 6.0, magic: true, stun: 3, color: 0xffffff, desc: 'A memória mais antiga da Fonte (600% e prende 3s).' },
  ],
  seraphyne: [
    { id: 'lamina', name: 'Lâmina do Vazio', icon: '🗡️', tier: 1, lv: 20, sp: 24, cd: 3, type: 'bolt', mult: 3.2, magic: true, shots: 2, color: 0xb26bff, desc: 'Duas lâminas de Vazio (320% cada).' },
    { id: 'espelho', name: 'Espelho do Vazio', icon: '🪞', tier: 1, lv: 24, sp: 46, cd: 12, type: 'blast', r: 6, mult: 3.6, magic: true, stun: 2, color: 0x6a2aa0, desc: 'O Vazio reflete a criatura para dentro dela mesma (360%).' },
    { id: 'asas', name: 'Asas de Cristal', icon: '🦋', tier: 2, lv: 40, sp: 50, cd: 40, type: 'buff', dur: 25, mods: { matk: 1.6, speed: 1.3, crit: 0.15 }, color: 0xb8a0ff, desc: '25s: +60% de magia, +30% de velocidade e +15% de crítico.' },
    { id: 'apagar', name: 'Apagar', icon: '⚫', tier: 2, lv: 46, sp: 90, cd: 20, type: 'nova', r: 10, mult: 6.5, magic: true, color: 0x1a0a2a, desc: 'Não destrói: apaga tudo em volta (650%).' },
  ],
  erya: [
    { id: 'novaPorta', name: 'Nova Porta', icon: '🚪', tier: 1, lv: 20, sp: 30, cd: 20, type: 'step', mult: 3.0, color: 0xf0f0c0, desc: 'Cria uma possibilidade: surge atrás do alvo (300%).' },
    { id: 'quintaMaior', name: 'Revoada de Espíritos', icon: '👻', tier: 1, lv: 24, sp: 44, cd: 10, type: 'bolt', mult: 1.8, magic: true, shots: 5, spread: true, fx: 'espiritos', color: 0xfff6c0, desc: 'Cinco espíritos dourados caçam os inimigos (180% cada).' },
    { id: 'antesDeTudo', name: 'Antes de Tudo', icon: '👁️', tier: 2, lv: 40, sp: 50, cd: 40, type: 'buff', dur: 30, mods: { matk: 1.4, def: 30, crit: 0.1 }, heal: 0.25, color: 0xffffff, desc: '30s: +40% de magia, +30 de defesa, +10% de crítico; cura 25%.' },
    { id: 'todasEscolhas', name: 'Todas as Escolhas', icon: '♾️', tier: 2, lv: 46, sp: 90, cd: 18, type: 'blast', r: 8, mult: 2.4, hits: 3, magic: true, color: 0xfff6c0, desc: 'Todas as possibilidades acertam (3× 240% em área).' },
  ],
  mae: [
    { id: 'auren', name: 'Lâmina de Auren', icon: '⚔️', tier: 1, lv: 20, sp: 22, cd: 3, type: 'strike', mult: 2.4, hits: 2, color: 0xe8e8ff, desc: 'Dois cortes da lâmina antiga (240% cada).' },
    { id: 'promessa', name: 'Promessa', icon: '🛡️', tier: 1, lv: 24, sp: 36, cd: 35, type: 'buff', dur: 25, mods: { def: 40, atk: 1.35 }, color: 0xe8e8ff, desc: '25s: +40 de defesa e +35% de dano.' },
    { id: 'entre', name: 'Passagem do Entre', icon: '🌫️', tier: 2, lv: 40, sp: 45, cd: 9, type: 'charge', mult: 5.5, stun: 2, color: 0xd8d8f0, desc: 'Atravessa o Entre até o alvo (550%, atordoa).' },
    { id: 'voltemTodos', name: 'Voltem, Todos', icon: '🌙', tier: 2, lv: 46, sp: 85, cd: 18, type: 'nova', r: 9, mult: 5.5, heal: 0.35, color: 0xe8e8ff, desc: 'A promessa cumprida: 550% em volta e cura 35%.' },
  ],
};
for (const c of Object.values(CLASSES)) if (c.skills) rebalanceCd(c.skills);
for (const l of Object.values(TIER_SKILLS)) rebalanceCd(l);

// =====================================================================
//  Árvores grandes (pedido do Rone): 14 habilidades novas por herói, 6 passivas e 8 ativas,
//  espalhadas pelas três classes. Cada uma vai até o nível 10 e os pontos (1 por nível) não dão
//  para tudo: cada um escolhe o caminho. Passiva: bônus por nível, sempre ligado.
//  pas: atk/matk/aspd/speed/hp/sp (% por nível) · def (pontos) · crit/flee/regen/roubo/cura (fração por nível)
// =====================================================================
const P_ = (id, name, icon, tier, lv, pas, desc) => ({ id, name, icon, tier, lv, type: 'passiva', sp: 0, cd: 0, pas, desc });
const EXTRA_SKILLS = {
  kravenox: [
    P_('garrasAfiadas', 'Garras Afiadas', '🗡️', 0, 2, { atk: 0.03 }, 'Passiva: +3% de ataque por nível.'),
    P_('sedeSangue', 'Sede de Sangue', '🩸', 0, 6, { roubo: 0.006 }, 'Passiva: cada golpe devolve 0,6% do dano como vida, por nível.'),
    P_('couracaEsp', 'Couraça de Espinhos', '🦔', 0, 10, { def: 2, hp: 0.015 }, 'Passiva: +2 de defesa e +1,5% de HP por nível.'),
    { id: 'sanguinarios', name: 'Espinhos Sanguinários', icon: '🔻', lv: 16, sp: 14, cd: 4, type: 'strike', mult: 2.8, heal: 0.06, color: 0xd01a2a, pre: ['espinhos', 3], desc: 'Espinhos que bebem o sangue do alvo (280%) e curam 6%.' },
    P_('instinto', 'Instinto Voraz', '👁️', 1, 21, { crit: 0.01 }, 'Passiva: +1% de crítico por nível.'),
    P_('peleAbismo', 'Pele do Abismo', '🖤', 1, 23, { hp: 0.03 }, 'Passiva: +3% de HP por nível.'),
    { id: 'garrasAbismo', name: 'Garras do Abismo', icon: '🐾', tier: 1, lv: 26, sp: 22, cd: 5, type: 'strike', mult: 1.6, hits: 3, color: 0xa01020, desc: 'Três garradas seguidas (3× 160%).' },
    { id: 'rugido', name: 'Rugido do Abismo', icon: '📢', tier: 1, lv: 30, sp: 26, cd: 12, type: 'nova', r: 7, mult: 1.3, stun: 2, color: 0x6a1030, pre: ['garrasAbismo', 2], desc: 'Um rugido que paralisa todos em volta (130%, atordoa 2s).' },
    { id: 'iraNegra', name: 'Ira Negra', icon: '🔥', tier: 1, lv: 34, sp: 30, cd: 40, type: 'buff', dur: 25, mods: { atk: 1.3, crit: 0.12 }, color: 0xff2030, pre: ['rugido', 2], desc: '25s: +30% de ataque e +12% de crítico.' },
    P_('essDesperta', 'Essência Desperta', '✴️', 2, 41, { atk: 0.03, aspd: 0.015 }, 'Passiva: +3% de ataque e +1,5% de velocidade de golpe por nível.'),
    P_('fomeEterna', 'Fome Eterna', '♾️', 2, 44, { regen: 0.0015, roubo: 0.004 }, 'Passiva: regenera 0,15% do HP por segundo e rouba 0,4% do dano, por nível.'),
    { id: 'coroaEsp', name: 'Coroa de Espinhos', icon: '👑', tier: 2, lv: 50, sp: 55, cd: 14, type: 'nova', r: 8, mult: 4.5, fx: 'espinhos2', color: 0xd01a2a, desc: 'Uma coroa de espinhos explode em volta (450%).' },
    { id: 'chuvaCarmesim', name: 'Chuva Carmesim', icon: '🌧️', tier: 2, lv: 58, sp: 65, cd: 16, type: 'blast', r: 7, mult: 5.4, fx: 'espinhos', color: 0xd01a2a, pre: ['coroaEsp', 3], desc: 'Espinhos caem do céu sobre o alvo e todos perto (540%).' },
    { id: 'despertar', name: 'O Despertar', icon: '🌋', tier: 2, lv: 66, sp: 70, cd: 90, type: 'buff', dur: 25, mods: { atk: 1.8, aspd: 1.4, def: -15 }, fury: true, color: 0xff2030, pre: ['chuvaCarmesim', 3], desc: '25s: a forma verdadeira. +80% de ataque, golpes muito mais rápidos; a defesa cai.' },
  ],
  thornox: [
    P_('luzInterior', 'Luz Interior', '☀️', 0, 2, { matk: 0.03 }, 'Passiva: +3% de magia por nível.'),
    P_('maosCura', 'Mãos que Curam', '🤲', 0, 6, { cura: 0.05 }, 'Passiva: curas +5% por nível (também as do grupo).'),
    P_('escudoVivo', 'Escudo Vivo', '🛡️', 0, 10, { def: 2.5 }, 'Passiva: +2,5 de defesa por nível.'),
    { id: 'raioSol', name: 'Raio de Sol', icon: '🌞', lv: 16, sp: 14, cd: 3, type: 'bolt', mult: 3.1, shots: 2, magic: true, color: 0xffd860, pre: ['rajada', 3], desc: 'Dois raios de sol (2× 310%).' },
    P_('fe', 'Fé Inabalável', '🙏', 1, 21, { hp: 0.025, sp: 0.02 }, 'Passiva: +2,5% de HP e +2% de SP por nível.'),
    P_('auraGuardiao', 'Aura do Guardião', '💫', 1, 23, { regen: 0.001 }, 'Passiva: regenera 0,1% do HP por segundo, por nível.'),
    { id: 'bencaoGuard', name: 'Bênção do Guardião', icon: '🌟', tier: 1, lv: 26, sp: 26, cd: 45, type: 'buff', dur: 40, mods: { atk: 1.15, matk: 1.25, def: 15 }, color: 0xffe9a0, desc: '40s: +15% de ataque, +25% de magia e +15 de defesa (também no grupo).' },
    { id: 'chuvaLuz', name: 'Chuva de Luz', icon: '🌦️', tier: 1, lv: 30, sp: 30, cd: 9, type: 'blast', r: 6, mult: 5.1, magic: true, color: 0xfff2a0, pre: ['bencaoGuard', 2], desc: 'Gotas de luz caem sobre os inimigos (510% em área).' },
    { id: 'renovar', name: 'Renovação', icon: '💚', tier: 1, lv: 34, sp: 32, cd: 12, type: 'heal', pct: 0.5, color: 0x9affb0, pre: ['chuvaLuz', 2], desc: 'Cura 50% do HP (também no grupo).' },
    P_('coroaLuz', 'Coroa de Luz', '👑', 2, 41, { matk: 0.04, cura: 0.04 }, 'Passiva: +4% de magia e +4% de cura por nível.'),
    P_('muralhaViva', 'Muralha Viva', '🏰', 2, 44, { def: 3, hp: 0.02 }, 'Passiva: +3 de defesa e +2% de HP por nível.'),
    { id: 'santuario2', name: 'Santuário Dourado', icon: '⛪', tier: 2, lv: 50, sp: 60, cd: 60, type: 'buff', dur: 30, mods: { def: 40, regen: 0.02, matk: 1.4 }, heal: 0.3, color: 0xffe9a0, desc: '30s: +40 de defesa, +40% de magia e regenera 2% por segundo; cura 30% (também no grupo).' },
    { id: 'lancaCeu', name: 'Lança do Céu', icon: '⚡', tier: 2, lv: 58, sp: 55, cd: 12, type: 'bolt', mult: 15.4, shots: 1, big: true, magic: true, fx: 'lanca', color: 0xffd860, pre: ['santuario2', 2], desc: 'Uma lança enorme de luz (1540%).' },
    { id: 'solNascente', name: 'Sol Nascente', icon: '🌅', tier: 2, lv: 66, sp: 75, cd: 20, type: 'nova', r: 9, mult: 11, magic: true, heal: 0.3, color: 0xffcf40, pre: ['lancaCeu', 3], desc: 'O sol nasce no meio da luta: 1100% em volta e cura 30%.' },
  ],
  lyra: [
    P_('memViva', 'Memória Viva', '💭', 0, 2, { matk: 0.03 }, 'Passiva: +3% de magia por nível.'),
    P_('lembBoas', 'Lembranças Boas', '💗', 0, 6, { cura: 0.06 }, 'Passiva: curas +6% por nível (também as do grupo).'),
    P_('passoLeve', 'Passo Leve', '🍃', 0, 10, { speed: 0.015, flee: 0.008 }, 'Passiva: +1,5% de velocidade e +0,8% de esquiva por nível.'),
    { id: 'fioMemoria', name: 'Fio de Memória', icon: '🧵', lv: 16, sp: 14, cd: 4, type: 'bolt', mult: 1.9, shots: 3, spread: true, magic: true, color: 0xb8d8ff, pre: ['lembranca', 3], desc: 'Três fios de memória atrás de alvos diferentes (3× 190%).' },
    P_('fonteInterna', 'Fonte Interna', '💧', 1, 21, { sp: 0.04 }, 'Passiva: +4% de SP por nível.'),
    P_('coracaoIrma', 'Coração de Irmã', '🤍', 1, 23, { hp: 0.025, regen: 0.0008 }, 'Passiva: +2,5% de HP e regenera 0,08% por segundo, por nível.'),
    { id: 'aguasMem', name: 'Águas da Memória', icon: '🌊', tier: 1, lv: 26, sp: 28, cd: 10, type: 'heal', pct: 0.55, color: 0x9ad8ff, desc: 'Cura 55% do HP (também no grupo).' },
    { id: 'prisaoDourada', name: 'Prisão Dourada', icon: '⛓️', tier: 1, lv: 30, sp: 26, cd: 12, type: 'blast', r: 5, mult: 1.5, stun: 3.5, magic: true, color: 0xffe9a0, pre: ['aguasMem', 2], desc: 'Prende todos em volta do alvo (150%, 3,5s).' },
    { id: 'cancaoCalma', name: 'Canção Calma', icon: '🎵', tier: 1, lv: 34, sp: 30, cd: 45, type: 'buff', dur: 40, mods: { def: 20, regen: 0.01 }, color: 0xb8d8ff, pre: ['prisaoDourada', 2], desc: '40s: +20 de defesa e regenera 1% por segundo (também no grupo).' },
    P_('vozFonte', 'Voz da Fonte', '🎶', 2, 41, { matk: 0.04, aspd: 0.015 }, 'Passiva: +4% de magia e +1,5% de velocidade de golpe por nível.'),
    P_('esquecimento', 'Esquecimento', '🌫️', 2, 44, { flee: 0.012, def: 2 }, 'Passiva: +1,2% de esquiva e +2 de defesa por nível.'),
    { id: 'renascer', name: 'Renascer', icon: '🕊️', tier: 2, lv: 50, sp: 70, cd: 40, type: 'heal', pct: 0.9, color: 0xfff0ff, desc: 'Cura 90% do HP (também no grupo).' },
    { id: 'tempMemorias', name: 'Tempestade de Memórias', icon: '🌪️', tier: 2, lv: 58, sp: 65, cd: 15, type: 'nova', r: 8, mult: 6.2, stun: 1.5, magic: true, color: 0xe8f0ff, pre: ['renascer', 2], desc: 'Todas as memórias ao mesmo tempo (620% em volta, atordoa).' },
    { id: 'eternidade', name: 'Eternidade', icon: '✨', tier: 2, lv: 66, sp: 80, cd: 70, type: 'buff', dur: 30, mods: { matk: 1.8, def: 30 }, heal: 0.4, color: 0xffe9a0, pre: ['tempMemorias', 3], desc: '30s: +80% de magia e +30 de defesa; cura 40% (também no grupo).' },
  ],
  seraphyne: [
    P_('vazioInterior', 'Vazio Interior', '🟣', 0, 2, { matk: 0.035 }, 'Passiva: +3,5% de magia por nível.'),
    P_('menteFria', 'Mente Fria', '🧊', 0, 6, { crit: 0.008, sp: 0.02 }, 'Passiva: +0,8% de crítico e +2% de SP por nível.'),
    P_('armaduraNegra', 'Armadura Negra', '🖤', 0, 10, { def: 2, hp: 0.015 }, 'Passiva: +2 de defesa e +1,5% de HP por nível.'),
    { id: 'esferaVazio', name: 'Esfera do Vazio', icon: '⚫', lv: 16, sp: 16, cd: 4, type: 'blast', r: 3.5, mult: 2.6, magic: true, color: 0x6a2aa0, pre: ['toque', 3], desc: 'Uma esfera de Vazio que apaga em volta do alvo (260%).' },
    P_('fomeVazio', 'Fome do Vazio', '🩸', 1, 21, { roubo: 0.006 }, 'Passiva: rouba 0,6% do dano como vida, por nível.'),
    P_('concentracao', 'Concentração', '🔮', 1, 23, { matk: 0.03 }, 'Passiva: +3% de magia por nível.'),
    { id: 'correntesVazio', name: 'Correntes do Vazio', icon: '⛓️', tier: 1, lv: 26, sp: 26, cd: 11, type: 'blast', r: 5, mult: 1.8, stun: 3, magic: true, color: 0x8a3ad0, desc: 'Correntes que prendem todos perto do alvo (180%, 3s).' },
    { id: 'estilhacos', name: 'Estilhaços de Cristal', icon: '💎', tier: 1, lv: 30, sp: 28, cd: 6, type: 'bolt', mult: 1.8, shots: 4, spread: true, magic: true, color: 0xb26bff, pre: ['correntesVazio', 2], desc: 'Quatro estilhaços atrás de alvos diferentes (4× 180%).' },
    { id: 'mantoVazio', name: 'Manto do Vazio', icon: '🌑', tier: 1, lv: 34, sp: 30, cd: 40, type: 'buff', dur: 20, mods: { def: 25, matk: 1.3 }, color: 0x6a2aa0, pre: ['estilhacos', 2], desc: '20s: +25 de defesa e +30% de magia.' },
    P_('filhaEss', 'Filha da Essência', '👁️', 2, 41, { matk: 0.04, crit: 0.01 }, 'Passiva: +4% de magia e +1% de crítico por nível.'),
    P_('alemVazio', 'Além do Vazio', '♾️', 2, 44, { sp: 0.03, aspd: 0.02 }, 'Passiva: +3% de SP e +2% de velocidade de golpe por nível.'),
    { id: 'buracoNegro', name: 'Buraco Negro', icon: '🕳️', tier: 2, lv: 50, sp: 70, cd: 16, type: 'nova', r: 8, mult: 5, stun: 2, magic: true, color: 0x2a0a40, desc: 'Puxa tudo para o nada (500% em volta, atordoa 2s).' },
    { id: 'raioVazio', name: 'Raio do Vazio', icon: '🟪', tier: 2, lv: 58, sp: 60, cd: 11, type: 'bolt', mult: 7.5, shots: 1, big: true, magic: true, color: 0xb26bff, pre: ['buracoNegro', 2], desc: 'Um raio que não deixa nada para trás (750%).' },
    { id: 'fimDeTudo', name: 'Fim de Tudo', icon: '⚫', tier: 2, lv: 66, sp: 90, cd: 22, type: 'blast', r: 9, mult: 7, magic: true, color: 0x2a0a40, pre: ['raioVazio', 3], desc: 'O Vazio inteiro sobre o alvo e tudo em volta (700%).' },
  ],
  erya: [
    P_('olhosBrancos', 'Olhos Brancos', '👁️', 0, 2, { matk: 0.03 }, 'Passiva: +3% de magia por nível.'),
    P_('espGuia', 'Espírito Guia', '👻', 0, 6, { crit: 0.008, speed: 0.01 }, 'Passiva: +0,8% de crítico e +1% de velocidade por nível.'),
    P_('marcaProtetora', 'Marca Protetora', '🤍', 0, 10, { def: 2, cura: 0.04 }, 'Passiva: +2 de defesa e curas +4% por nível.'),
    { id: 'portaEscolha', name: 'Porta da Escolha', icon: '🚪', lv: 16, sp: 16, cd: 6, type: 'step', mult: 2.6, color: 0xf0f0c0, pre: ['marca', 3], desc: 'Abre uma porta e surge atrás do alvo (260%).' },
    P_('memAntes', 'Memória de Antes', '🌌', 1, 21, { sp: 0.03, hp: 0.02 }, 'Passiva: +3% de SP e +2% de HP por nível.'),
    P_('possibilidade', 'Possibilidade', '🎲', 1, 23, { crit: 0.012 }, 'Passiva: +1,2% de crítico por nível.'),
    { id: 'espGuardioes', name: 'Espíritos Guardiões', icon: '🛡️', tier: 1, lv: 26, sp: 28, cd: 45, type: 'buff', dur: 30, mods: { def: 25, aspd: 1.15 }, color: 0xd8f0ff, desc: '30s: +25 de defesa e golpes mais rápidos (também no grupo).' },
    { id: 'tormenta', name: 'Tormenta de Espíritos', icon: '🌀', tier: 1, lv: 30, sp: 32, cd: 10, type: 'blast', r: 6, mult: 1.3, hits: 3, magic: true, color: 0xd8f0ff, pre: ['espGuardioes', 2], desc: 'Espíritos rodam em volta do alvo (3× 130%).' },
    { id: 'escolhaVida', name: 'Escolha da Vida', icon: '💖', tier: 1, lv: 34, sp: 30, cd: 12, type: 'heal', pct: 0.5, color: 0xffe0f0, pre: ['tormenta', 2], desc: 'Cura 50% do HP (também no grupo).' },
    P_('quintaPlena', 'Quinta Marca Plena', '✨', 2, 41, { matk: 0.04, cura: 0.04 }, 'Passiva: +4% de magia e +4% de cura por nível.'),
    P_('livre', 'Livre', '♾️', 2, 44, { flee: 0.012, regen: 0.001 }, 'Passiva: +1,2% de esquiva e regenera 0,1% por segundo, por nível.'),
    { id: 'milEspiritos', name: 'Mil Espíritos', icon: '👻', tier: 2, lv: 50, sp: 60, cd: 10, type: 'bolt', mult: 2.2, shots: 6, spread: true, magic: true, fx: 'espiritos', color: 0xd8f0ff, desc: 'Seis espíritos caçam alvos diferentes (6× 220%).' },
    { id: 'destinoQuebrado', name: 'Destino Quebrado', icon: '💥', tier: 2, lv: 58, sp: 65, cd: 14, type: 'blast', r: 7, mult: 2.2, hits: 3, magic: true, color: 0xf0f0c0, pre: ['milEspiritos', 2], desc: 'Três possibilidades quebram o destino dos inimigos (3× 220% em área).' },
    { id: 'escolhaFinal', name: 'A Escolha Final', icon: '🕊️', tier: 2, lv: 66, sp: 80, cd: 80, type: 'buff', dur: 30, mods: { matk: 1.7, crit: 0.2, def: 20 }, heal: 0.3, color: 0xffffff, pre: ['destinoQuebrado', 3], desc: '30s: +70% de magia, +20% de crítico e +20 de defesa; cura 30% (também no grupo).' },
  ],
  mae: [
    P_('peleDura', 'Pele Endurecida', '🪨', 0, 2, { def: 2.5 }, 'Passiva: +2,5 de defesa por nível.'),
    P_('bracoForte', 'Braço Forte', '💪', 0, 6, { atk: 0.03 }, 'Passiva: +3% de ataque por nível.'),
    P_('coracaoMae', 'Coração de Mãe', '❤️', 0, 10, { hp: 0.03 }, 'Passiva: +3% de HP por nível.'),
    { id: 'golpeFirme', name: 'Golpe Firme', icon: '🛡️', lv: 16, sp: 12, cd: 5, type: 'strike', mult: 2.4, stun: 1.5, color: 0xe8e8ff, pre: ['laminaAntiga', 3], desc: 'Um golpe que derruba (240%, atordoa 1,5s).' },
    P_('resistencia', 'Resistência', '⛰️', 1, 21, { def: 3, regen: 0.0008 }, 'Passiva: +3 de defesa e regenera 0,08% por segundo, por nível.'),
    P_('furiaMae', 'Fúria de Mãe', '🔥', 1, 23, { atk: 0.03, crit: 0.006 }, 'Passiva: +3% de ataque e +0,6% de crítico por nível.'),
    { id: 'gritoGuardia', name: 'Grito da Guardiã', icon: '📣', tier: 1, lv: 26, sp: 22, cd: 12, type: 'nova', r: 7, mult: 1.2, stun: 2.5, color: 0xe8e8ff, desc: 'Um grito que paralisa todos em volta (120%, 2,5s).' },
    { id: 'laminaGira', name: 'Lâmina Giratória', icon: '🌀', tier: 1, lv: 30, sp: 26, cd: 7, type: 'nova', r: 5, mult: 2.6, color: 0xffffff, pre: ['gritoGuardia', 2], desc: 'Gira a lâmina antiga em volta (260%).' },
    { id: 'protecaoMae', name: 'Proteção de Mãe', icon: '🤱', tier: 1, lv: 34, sp: 30, cd: 40, type: 'buff', dur: 25, mods: { def: 35, atk: 1.2 }, heal: 0.2, color: 0xffe0f0, pre: ['laminaGira', 2], desc: '25s: +35 de defesa, +20% de dano e cura 20% (também no grupo).' },
    P_('guardiaEntre', 'Guardiã do Entre', '🌫️', 2, 41, { hp: 0.03, def: 2 }, 'Passiva: +3% de HP e +2 de defesa por nível.'),
    P_('laminaEterna', 'Lâmina Eterna', '⚔️', 2, 44, { atk: 0.035, aspd: 0.015 }, 'Passiva: +3,5% de ataque e +1,5% de velocidade de golpe por nível.'),
    { id: 'corteEntre', name: 'Corte do Entre', icon: '🌙', tier: 2, lv: 50, sp: 50, cd: 10, type: 'strike', mult: 4, hits: 2, stun: 1, color: 0xe8e8ff, desc: 'Dois cortes que atravessam o Entre (2× 400%, atordoa).' },
    { id: 'passosTremem', name: 'Passos que Tremem', icon: '🌋', tier: 2, lv: 58, sp: 65, cd: 15, type: 'nova', r: 8, mult: 5.5, stun: 2, color: 0xffffff, pre: ['corteEntre', 2], desc: 'Ela pisa e o chão treme (550% em volta, atordoa 2s).' },
    { id: 'ultimaPromessa', name: 'Última Promessa', icon: '🤍', tier: 2, lv: 66, sp: 80, cd: 80, type: 'buff', dur: 30, mods: { def: 60, atk: 1.7 }, heal: 0.5, color: 0xffe0f0, pre: ['passosTremem', 3], desc: '30s: +60 de defesa e +70% de ataque; cura 50% (também no grupo).' },
  ],
};

// 🕊️ Ressuscitar (pedido do Rone): as classes de suporte levantam um amigo caído. 4 níveis: 25%, 50%, 75% e 100% da vida.
// Quem não é dessas classes usa a 🪶 Pena da Fênix (igual ao nível 1). Criado para o jogo.
for (const c of ['lyra', 'seraphyne', 'erya', 'mae']) (EXTRA_SKILLS[c] = EXTRA_SKILLS[c] || []).push({ id: 'ressuscitar', name: 'Ressuscitar', icon: '🕊️', lv: 10, max: 4, sp: 40, cd: 30, type: 'res', color: 0xfff6c0, desc: 'Levanta um amigo caído perto de você (até 10 m). Nv 1: volta com 25% da vida · Nv 2: 50% · Nv 3: 75% · Nv 4: 100%.' });
