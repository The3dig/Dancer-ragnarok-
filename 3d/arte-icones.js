// =====================================================================
//  🎨 Ícones pintados dos itens (arte do Rone feita no GPT, em folhas 4×4 recortadas por scripts/recortar_icones.py).
//  Cada id da lista tem o arquivo arte/icones/<id>.webp. Itens fora da lista continuam com o ícone antigo.
//  O recortador acrescenta os ids aqui sozinho (entre as marcas abaixo).
// =====================================================================
'use strict';
const ARTE_ICONES = [
  // <ids>
  'red', 'red_m', 'red_g', 'red_x', 'blue', 'blue_m', 'blue_g', 'blue_x', 'seiva_branca', 'luz_suspensa', 'flor_tumulo', 'agua_coco', 'maca', 'mel', 'pena_fenix', 'asa_borboleta',   // folha 01_pocoes_comidas
  'gosma', 'pele_larva', 'nucleo_lumen', 'po_eco', 'asa_eco', 'olho_eco', 'raiz', 'casca', 'muda', 'cristal', 'areia_rubra', 'carapaca', 'cristal_puro', 'fio', 'veu', 'lagrima',   // folha 02_materiais_iniciais
  'presa', 'lasca', 'escama', 'nucleo_ferro', 'essencia', 'estilhaco', 'po_estelar', 'garra', 'concha_rara', 'placa_vazio', 'olho_vazio', 'tentaculo', 'coral', 'fibra', 'seiva', 'espinho_negro',   // folha 03_materiais_medios
  'cinza', 'brasa', 'sino', 'casco', 'pele_cinza', 'ovo_cinza', 'escama_mar', 'perola', 'brasao', 'aco_valdora', 'coroa_caranguejo', 'lamina_carrasco', 'membrana', 'coracao_floresta', 'osso_raiz', 'cristal_carne',   // folha 04_materiais_valdora_praia
  'retalho', 'fragmento_dourado', 'placa_antiga', 'runa_ordem', 'lembranca', 'unha_palida', 'cristal_memoria', 'eco_voz', 'veu_branco', 'sombra_densa', 'osso_ponte', 'raiz_suspensa', 'cristal_tres', 'lasca_cajado', 'estilhaco_vivo', 'eco_cidade', 'placa_submersa',   // folha 05_materiais_memorias
  'ovo_abismo', 'agua_memoria', 'raiz_fonte', 'lume_memoria', 'raiz_rio', 'presa_verme', 'quitina_colossal', 'placa_lembrada', 'espinho_porta', 'selo_forja', 'po_forja', 'minerio', 'tempera', 'frag_cisma', 'nucleo_abismo', 'lagrima_soberano',   // folha 06_materiais_abismo_forja
  'folha', 'erva_vermelha', 'erva_azul', 'figo', 's_trigo', 's_cenoura', 's_flor', 'racao', 'trigo', 'cenoura', 'flor', 'ovo', 'la', 'leite', 'pao', 'asa_mosca',   // folha 07_sitio_horta_comidas
  'reset_hab', 'reset_atr', 'emblema_campeao', 'frag_carta', 'garrafa', 'sardinha', 'tainha', 'robalo', 'polvo', 'lagosta', 'valtrion', 'zeny', 'pocao_sorte', 'cristal_mare', 'anzol', 'perola_negra',   // folha 08_especiais_peixes
  'capuz_couro', 'gibao_couro', 'luvas_couro', 'botas_couro', 'turbante', 'manto_areias', 'luvas_areias', 'sandalias', 'elmo_raiz', 'manto_floresta', 'luvas_cristal', 'botas_raiz', 'elmo_valdora', 'couraca_valdora', 'luvas_valdora', 'botas_valdora',   // folha 09_equip_couro_areias_floresta_valdora
  'capuz_vale', 'manto_vale', 'luvas_vale', 'botas_vale', 'elmo_sentinela', 'couraca_sentinela', 'manoplas_sentinela', 'grevas_sentinela', 'coroa_espinhos', 'manto_cisma', 'garras_cisma', 'passos_cisma', 'elmo_cidade', 'couraca_cidade', 'luvas_cidade', 'botas_cidade',   // folha 10_equip_vale_sentinela_cisma_cidade
  'elmo_memorias', 'couraca_memorias', 'luvas_memorias', 'botas_memorias', 'elmo_campeao', 'couraca_campeao', 'manoplas_campeao', 'grevas_campeao', 'lamina_campeao', 'coroa_soberano', 'manto_soberano', 'arma_soberano', 'olho_kravenox', 'lanca_ordem', 'lanca_guardiao', 'cajado_guardiao',   // folha 11_equip_memorias_campeao_soberano
  'arma_ferro', 'arma_valdora', 'arma_cristal', 'lamina_raiz', 'lamina_miragem', 'lamina_verme', 'arma_cisma', 'arma_essencia', 'manto', 'cota', 'arm_negra', 'armadura_cinzas', 'couraca_verme', 'capa_suspensa', 'manto_lembrancas', 'coroa_raiz',   // folha 12_armas_armaduras
  'anel_cristal', 'anel_raiz', 'anel_valdora', 'anel_vazio', 'anel_ninho', 'anel_kravenox', 'anel_algoz', 'anel_primordial', 'amuleto', 'colar_alfa', 'colar_sombra', 'marca', 'elmo_primordial', 'carapaca_primordial', 'presa_primordial', 'coracao_verme',   // folha 13_aneis_colares_primordial
  'luvas_ludivicki', 'espada_temmer', 'elmo_rivas', 'armadura_nosferatur', 'colar_skye', 'botas_urakin', 'anel_imperium', 'anel_sacer',   // folha 14_amigos
  'oss_kravenox_arma', 'oss_kravenox_capacete', 'oss_kravenox_armadura', 'oss_kravenox_luvas', 'oss_kravenox_botas', 'oss_kravenox_anel_s', 'oss_kravenox_anel_c', 'oss_kravenox_colar', 'oss_thornox_arma', 'oss_thornox_capacete', 'oss_thornox_armadura', 'oss_thornox_luvas', 'oss_thornox_botas', 'oss_thornox_anel_s', 'oss_thornox_anel_c', 'oss_thornox_colar',   // folha 15_ossario_kravenox_thornox
  'oss_lyra_arma', 'oss_lyra_capacete', 'oss_lyra_armadura', 'oss_lyra_luvas', 'oss_lyra_botas', 'oss_lyra_anel_s', 'oss_lyra_anel_c', 'oss_lyra_colar', 'oss_seraphyne_arma', 'oss_seraphyne_capacete', 'oss_seraphyne_armadura', 'oss_seraphyne_luvas', 'oss_seraphyne_botas', 'oss_seraphyne_anel_s', 'oss_seraphyne_anel_c', 'oss_seraphyne_colar',   // folha 16_ossario_lyra_seraphyne
  'oss_erya_arma', 'oss_erya_capacete', 'oss_erya_armadura', 'oss_erya_luvas', 'oss_erya_botas', 'oss_erya_anel_s', 'oss_erya_anel_c', 'oss_erya_colar', 'oss_mae_arma', 'oss_mae_capacete', 'oss_mae_armadura', 'oss_mae_luvas', 'oss_mae_botas', 'oss_mae_anel_s', 'oss_mae_anel_c', 'oss_mae_colar',   // folha 17_ossario_erya_mae
  'tri_vermelho', 'tri_verde', 'tri_amarelo', 'tri_vermelho_pilha', 'tri_verde_pilha', 'tri_amarelo_pilha',   // folha 18_triangulos
  'sk_marca', 'sk_quintaMarca', 'sk_escolhaLivre', 'sk_possibilidades', 'sk_antesDeTudo', 'sk_todasEscolhas', 'sk_milEspiritos', 'sk_destinoQuebrado', 'sk_escolhaFinal', 'sk_escolhaEterna', 'sk_quintaDanca', 'sk_flechaDoCiclo', 'sk_marcaLivre', 'sk_ataque', 'sk_esquiva', 'sk_pulo',   // folha sk_erya
  'an_lanterna', 'an_demonio', 'an_verme', 'an_vento', 'an_coroa', 'an_sol', 'an_espadas', 'an_estrelas', 'an_bau', 'an_castelo', 'an_trofeu', 'an_pergaminho', 'an_lobo', 'an_ampulheta', 'an_caveira', 'an_sino',   // folha avisos
  'sk_novaPorta', 'sk_quintaMaior', 'sk_portaEscolha', 'sk_espGuardioes', 'sk_tormenta', 'sk_escolhaVida',   // folha sk_erya2
  'sk_olhosBrancos', 'sk_espGuia', 'sk_marcaProtetora', 'sk_memAntes', 'sk_possibilidade', 'sk_quintaPlena', 'sk_livre', 'sk_ressuscitar',   // folha erya_passivas
  'sk_espinhos', 'sk_vorazes', 'sk_furia', 'sk_lamina', 'sk_fome', 'sk_esmagamento', 'sk_sombras', 'sk_quarta',   // folha sk_kravenox
  'sk_lembranca', 'sk_memoria', 'sk_prisao', 'sk_milMemorias', 'sk_eco', 'sk_memoriaColetiva', 'sk_ultima', 'sk_memViva',   // folha sk_lyra
  'sk_toque', 'sk_portal', 'sk_absorver', 'sk_silencioV', 'sk_laminaVazio', 'sk_espelho', 'sk_asas', 'sk_apagar',   // folha sk_seraphyne
  'sk_laminaAntiga', 'sk_correntesBrancas', 'sk_abraco', 'sk_voltem', 'sk_auren', 'sk_promessa', 'sk_entre', 'sk_voltemTodos',   // folha sk_mae
  'sk_rajada', 'sk_luz', 'sk_barreira', 'sk_pedras', 'sk_aurora', 'sk_onda', 'sk_muralha', 'sk_julgamento',   // folha sk_thornox
  'sk_garrasAfiadas', 'sk_sedeSangue', 'sk_couracaEsp', 'sk_sanguinarios', 'sk_instinto', 'sk_peleAbismo', 'sk_garrasAbismo', 'sk_rugido', 'sk_iraNegra', 'sk_essDesperta', 'sk_fomeEterna', 'sk_coroaEsp', 'sk_chuvaCarmesim', 'sk_despertar',   // folhas sk_arvore_*
  'sk_luzInterior', 'sk_maosCura', 'sk_escudoVivo', 'sk_raioSol', 'sk_fe', 'sk_auraGuardiao', 'sk_bencaoGuard', 'sk_chuvaLuz', 'sk_renovar', 'sk_coroaLuz', 'sk_muralhaViva', 'sk_santuario2', 'sk_lancaCeu', 'sk_solNascente',   // folhas sk_arvore_*
  'sk_lembBoas', 'sk_passoLeve', 'sk_fioMemoria', 'sk_fonteInterna', 'sk_coracaoIrma', 'sk_aguasMem', 'sk_prisaoDourada', 'sk_cancaoCalma', 'sk_vozFonte', 'sk_esquecimento', 'sk_renascer', 'sk_tempMemorias', 'sk_eternidade', 'sk_vazioInterior',   // folhas sk_arvore_*
  'sk_menteFria', 'sk_armaduraNegra', 'sk_esferaVazio', 'sk_fomeVazio', 'sk_concentracao', 'sk_correntesVazio', 'sk_estilhacos', 'sk_mantoVazio', 'sk_filhaEss', 'sk_alemVazio', 'sk_buracoNegro', 'sk_raioVazio', 'sk_fimDeTudo', 'sk_peleDura',   // folhas sk_arvore_*
  'sk_bracoForte', 'sk_coracaoMae', 'sk_golpeFirme', 'sk_resistencia', 'sk_furiaMae', 'sk_gritoGuardia', 'sk_laminaGira', 'sk_protecaoMae', 'sk_guardiaEntre', 'sk_laminaEterna', 'sk_corteEntre', 'sk_passosTremem', 'sk_ultimaPromessa',   // folhas sk_arvore_*
  'anel_elo', 'anel_intervalo', 'anel_lua_rubra', 'anel_marcador', 'anel_meianoite', 'anel_meiodia', 'anel_orbita', 'anel_sem_nome', 'anel_sepulcral', 'anel_setimo_sino', 'anel_simbolo', 'badalo_silencio',
  'botas_corredor', 'botas_primeiro_passo', 'brasa_ancestral', 'capuz_leitor', 'carapaca_devorada', 'cetro_ultimo', 'chave_entre', 'colar_livro_vazio', 'coroa_sepulcral', 'coroa_templo', 'couraca_branco', 'couraca_brasas',
  'couraca_elos', 'couraca_estatua', 'couraca_primeira_noite', 'couraca_sepulcral', 'elmo_eclipse', 'elmo_entre', 'elmo_escolha', 'elmo_gigante_cinzas', 'elmo_guardiao', 'elmo_sem_boca', 'elmo_semrosto', 'espelho_portador',
  'foice_sepulcral', 'frag_fenda', 'garras_devoto', 'garras_fome', 'grevas_ceu_partido', 'grevas_escadaria', 'grevas_sentinela_vazio', 'grevas_sepulcrais', 'grilhoes_entre', 'lamina_elo', 'lamina_montanha', 'lamina_muda',
  'lamina_rei_vazio', 'lamina_sem_historia', 'luvas_tinta', 'manoplas_cinzas_vivas', 'manoplas_sepulcrais', 'manto_ceu', 'manto_paginas', 'maos_calam', 'maos_escolhem', 'maos_estrela', 'memoria_engolida', 'pagina_livro',
  'passos_estrada', 'passos_nada', 'passos_sem_eco', 'pena_fim', 'pingente_porta', 'presa_noite', 'relicario_sepulcral', 'relogio_estante', 'sino_sem_badalo',   // esculpidos em 25/12 (kit-kravenox/equipamentos)
  'osso_oco', 'pluma_acorrentada', 'pena_espinho', 'pena_tinta', 'cinza_ninho', 'pena_breu', 'pena_estelar', 'lembranca_ninho', 'pena_sem_nome',   // o ninho da Valtrion (kit-kravenox/materiais)
  'krav20_arma', 'krav20_capacete', 'krav20_armadura', 'krav20_luvas', 'krav20_botas', 'krav20_anel', 'krav20_colar',   // nível 20, só de cada herói (31/12, kit-kravenox/equipamentos, fonte/c_?20.py)
  'thor20_arma', 'thor20_capacete', 'thor20_armadura', 'thor20_luvas', 'thor20_botas', 'thor20_anel', 'thor20_colar',
  'lyra20_arma', 'lyra20_capacete', 'lyra20_armadura', 'lyra20_luvas', 'lyra20_botas', 'lyra20_anel', 'lyra20_colar',
  'sera20_arma', 'sera20_capacete', 'sera20_armadura', 'sera20_luvas', 'sera20_botas', 'sera20_anel', 'sera20_colar',
  'erya20_arma', 'erya20_capacete', 'erya20_armadura', 'erya20_luvas', 'erya20_botas', 'erya20_anel', 'erya20_colar',
  'mae20_arma', 'mae20_capacete', 'mae20_armadura', 'mae20_luvas', 'mae20_botas', 'mae20_anel', 'mae20_colar',
  // </ids>
];
function aplicarArteIcones() {
  if (typeof ITEMS === 'undefined') return;
  const base = (window.GAME_BASE || '') + 'arte/icones/';
  for (const id of ARTE_ICONES) if (ITEMS[id]) ITEMS[id].img = base + id + '.webp';   // triângulos das Catacumbas também (arte nova do Rone)
}
aplicarArteIcones(); setTimeout(aplicarArteIcones, 0); addEventListener('load', aplicarArteIcones);   // itens criados depois (vida.js, catacumbas.js…) também ganham

// ícone do item no meio de um texto (missões, prêmios, avisos): o desenho pintado se tiver, senão o emoji
function icoTxt(id) { const I = typeof ITEMS !== 'undefined' && ITEMS[id]; if (!I) return '•'; return I.img ? `<img class="ico-in" src="${I.img}" alt="">` : (I.ic || '•'); }

// ícone pintado da habilidade (folhas sk_<herói> do Gemini): o desenho se tiver, senão o emoji de sempre
const _ARTE_SET = new Set(ARTE_ICONES);
// mesmo id em heróis diferentes (Kravenox e Seraphyne têm 'lamina'): o nome decide qual desenho usar
const _SK_NOME = { 'Lâmina do Vazio': 'laminaVazio' };
const _SK_UI = { soberano_kravenox: 'arte/ui/ic_coroa.webp', soberano_thornox: 'arte/icones/an_sol.webp', soberano_lyra: 'arte/icones/an_estrelas.webp', soberano_seraphyne: 'arte/ui/ic_bola_cristal.webp', soberano_erya: 'arte/icones/an_ampulheta.webp', soberano_mae: 'arte/ui/ic_casa.webp', escolhaFinal4: 'arte/icones/sk_escolhaFinal.webp' };   /* o golpe da última evolução */
/* 25/12 (o Rone: "essas skill aí parece tudo igual, não dá pra saber o que é o que"): cenas novas, uma por habilidade, feitas no nosso estúdio
   (scripts/icones/cinema.glsl + habilidades.js). Borda na cor do tipo e selo da função; passiva é redonda. Um conjunto por herói, em arte/hab/<herói>/ */
const _HAB = { erya: 1, kravenox: 1, thornox: 1, lyra: 1, seraphyne: 1, mae: 1 }, _semAcento = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '');   /* graçaDoCiclo -> gracaDoCiclo.webp */
function skIco(s) { if (s && typeof P !== 'undefined' && _HAB[P.cls]) return `<img class="ico-sk sk2" src="${window.GAME_BASE || ''}arte/hab/${P.cls}/${_semAcento(s.id)}.webp" alt="">`; if (s && _SK_UI[s.id]) return `<img class="ico-sk" src="${window.GAME_BASE || ''}${_SK_UI[s.id]}" alt="">`; const id = s && (_SK_NOME[s.name] || s.id); return s && _ARTE_SET.has('sk_' + id) ? `<img class="ico-sk" src="${window.GAME_BASE || ''}arte/icones/sk_${id}.webp" alt="">` : (s && s.icon) || '•'; }
// botões de toque (ataque, esquiva, pulo) com a arte pintada
function _botoesArte() {
  for (const [id, a] of [['t-atk', 'sk_ataque'], ['t-dash', 'sk_esquiva'], ['t-jump', 'sk_pulo']]) {
    const b = document.getElementById(id); if (b && _ARTE_SET.has(a) && !b.querySelector('img')) b.innerHTML = `<img class="ico-bt" src="${window.GAME_BASE || ''}arte/icones/${a}.webp" alt="">`;
  }
}
/* 🩹 31/12 (o Rone: "tem NPC com ícones quebrados"): figura que a internet do celular deixou cair virava um quadradinho com "?" e ficava assim até recarregar.
   Agora ela some enquanto falta e é pedida de novo três vezes (1, 4 e 12 s) */
document.addEventListener('error', e => {
  const i = e.target; if (!i || i.tagName !== 'IMG' || !/\/arte\//.test(i.src) || i.onerror) return; const n = +(i.dataset.vez || 0); i.style.visibility = 'hidden'; if (n >= 3) return;
  i.dataset.vez = n + 1; const u = i.src.split('?')[0]; setTimeout(() => { if (i.src.split('?')[0] === u) i.src = u + '?vez=' + (n + 1); }, [1000, 4000, 12000][n]);
}, true);
document.addEventListener('load', e => { const i = e.target; if (i && i.tagName === 'IMG' && i.dataset.vez) { delete i.dataset.vez; i.style.visibility = ''; } }, true);
addEventListener('load', _botoesArte); setTimeout(_botoesArte, 0);

/* 🖼️ 25/12: emoji vira o ícone pintado nas conversas e listas do jogo (regra do Rone: nada de emoji em página). Só troca o que tem desenho;
   mexe apenas nos textos já montados na tela, nunca no código da janela. Emoji novo com desenho: pôr aqui */
const EMOJI_ARTE = (() => {
  const u = 'ui/', i = 'icones/', n = 'npc/', M = { '🔨': u + 'ic_forja', '⚒': u + 'ic_forja', '🏗': u + 'ic_forja', '✨': u + 'ic_faisca', '⚡': u + 'ic_faisca', '🔮': u + 'ic_bola_cristal', '⛏': u + 'dg_mina', '👥': u + 'btn_grupo', '👤': u + 'btn_amigos', '🏆': u + 'ic_trofeu', '🎖': u + 'ic_trofeu', '♻': u + 'ic_ciclo', '🔄': u + 'ic_ciclo', '🔁': u + 'ic_ciclo', '⏩': u + 'btn_auto', '🎬': u + 'btn_auto', '💀': u + 'ic_caveira', '☠': u + 'btn_kvx', '👹': u + 'btn_kvx', '🌀': u + 'ic_galaxia', '🗓': u + 'btn_tarefas', '📅': u + 'btn_tarefas', '📜': u + 'btn_missoes2', '📋': u + 'btn_missoes2', '⚠': u + 'ic_aviso', '🔥': u + 'ic_chama', '🎤': u + 'ic_trombeta', '📢': u + 'ic_trombeta', '⚗': u + 'ic_alambique', '🏠': u + 'ic_casa', '🏡': u + 'ic_casa', '🚫': u + 'ic_proibido', '💧': u + 'ic_gota', '🌊': u + 'ic_gota', '📦': u + 'ic_caixote', '💔': u + 'ic_coracao_partido', '🚪': u + 'ic_porta', '🗿': u + 'ic_estatua', '🗡': u + 'ic_adaga', '⚖': u + 'ic_balanca', '🪝': u + 'ic_anzol', '🎣': n + 'pesca', '🌱': u + 'ic_broto', '💰': u + 'ic_moedas', '🪙': u + 'ic_moedas', '🐦': u + 'ic_passaro', '📌': u + 'ic_alfinete', '🎯': u + 'ic_alfinete', '🪤': u + 'ic_isca', '🃏': u + 'inv_cartas', '🐛': u + 'ic_verme', '🗼': u + 'dg_torre', '🏛': u + 'dg_templo', '🏪': u + 'btn_loja', '🛍': u + 'btn_loja', '🛒': u + 'btn_shop', '🤝': u + 'btn_trocar', '🏰': u + 'ic_guilda', '🤖': u + 'ic_engrenagem', '⚙': u + 'ic_engrenagem', '🎟': u + 'ic_bilhete', '👂': u + 'ic_orelha', '🌙': u + 'ic_lua', '☀': u + 'tj_sol', '🎁': u + 'ic_presente', '📨': u + 'ic_carta', '✉': u + 'ic_carta', '🐾': u + 'ic_pegada', '👣': u + 'ic_pegada', '🚶': u + 'ic_pegada', '🏃': u + 'ic_pegada', '📖': u + 'ic_livro', '📚': u + 'ic_livro', '🌍': u + 'ic_globo', '💬': u + 'btn_chat', '🛡': u + 'st_def', '🧭': u + 'ic_mapa', '🗺': u + 'ic_mapa', '👑': u + 'ic_coroa', '🔔': u + 'ic_sino', '📣': u + 'ic_sino', '🎒': u + 'btn_bag', '⚔': u + 'ic_espadas', '⭐': u + 'btn_evo', '💝': u + 'btn_amigos', '👁': u + 'ic_olho_eco', '📈': u + 'btn_stat', '📊': u + 'btn_stat', '🎵': u + 'btn_music', '🪑': u + 'btn_moveis', '🧘': u + 'btn_sit', '🗝': u + 'ic_porta', '📍': u + 'ic_alfinete', '🧳': n + 'mala', '🧪': i + 'red', '❤️‍🩹': i + 'red_m', '🪶': i + 'pena_fenix', '🪰': i + 'asa_mosca', '🦋': i + 'asa_borboleta', '🔺': i + 'tri_amarelo', '🔶': i + 'minerio', '🔷': i + 'tempera', '🔰': i + 'selo_forja', '🌾': i + 'trigo', '🥕': i + 'cenoura', '🌸': i + 'flor', '🥚': i + 'ovo', '🧶': i + 'la', '🥛': i + 'leite', '🍞': i + 'pao', '⏳': i + 'an_ampulheta', '⏱': i + 'an_ampulheta', '💎': i + 'cristal_puro' };
  Object.assign(M, { '🧩': i + 'frag_carta', '✚': n + 'coracao', '🦇': u + 'ic_noite' });   /* 31/12: sobravam como emoji na conversa da Zaíra, dos curandeiros e do Nosferatur */
  Object.assign(M, { '✦': u + 'ic_coroa' });   /* 25/12: relíquias, Herança e Ascensão */
  return M;
})();
const _EMOJI_RE = new RegExp('(' + Object.keys(EMOJI_ARTE).sort((a, b) => b.length - a.length).join('|') + ')\\uFE0F?', 'gu');
function pintaEmojis(el) {
  if (!el) return; const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), L = []; let t; while ((t = w.nextNode())) { _EMOJI_RE.lastIndex = 0; if (_EMOJI_RE.test(t.nodeValue)) L.push(t); }
  for (const t of L) { const f = document.createDocumentFragment(), s = t.nodeValue; let a = 0, m; _EMOJI_RE.lastIndex = 0; while ((m = _EMOJI_RE.exec(s))) { if (m.index > a) f.appendChild(document.createTextNode(s.slice(a, m.index))); const i = document.createElement('img'); i.className = 'ico-in ico-em'; i.alt = ''; i.src = (window.GAME_BASE || '') + 'arte/' + EMOJI_ARTE[m[1]] + '.webp'; f.appendChild(i); a = m.index + m[0].length; } if (a < s.length) f.appendChild(document.createTextNode(s.slice(a))); t.replaceWith(f); }
}
