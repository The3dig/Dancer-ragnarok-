// Service worker: guarda os arquivos do jogo no aparelho (abre rápido e gasta menos internet).
const CACHE = 'dancarina-v655';
const FILES = [
  './', './index.html', './2d.html', './manifest.webmanifest', './css/style.css',
  './js/compat.js', './js/audio.js', './js/maps.js', './js/sprites.js', './js/game.js',
  './3d/index.html', './3d/style3d.css', './3d/classes.js', './3d/avatar.js', './3d/skins_vivas.js', './3d/formas.js', './3d/formas_cena.js', './3d/entradas.js', './3d/montarias_raras.js', './3d/raras_bichos.js', './3d/gestos.js', './3d/armas_raras.js', './3d/nomes_raros.js', './3d/casas_raras.js', './3d/som/npcs.js', './3d/voz_npc.js', './3d/esculpidos.js', './3d/degraus.js', './3d/niveis.js', './3d/criaturas.js', './3d/carmesim_cena.js', './3d/carmesim.js', './3d/carmesim_invasao.js', './3d/praia_pecas.js', './3d/portais.js', './3d/masmorras_pecas.js', './3d/templo_pecas.js', './3d/torre_pecas.js', './3d/limiar_pecas.js', './3d/limiar_ilha.js', './3d/gente3d.js', './3d/arena_pecas.js', './3d/fendas_pecas.js', './3d/solmira_pecas.js', './3d/pintura3d.js', './3d/modelos3d.js', './3d/monstros3d.js', './3d/chefes3d.js', './3d/golpes.js', './3d/cenas.js', './3d/ferraria.js', './3d/deserto.js', './3d/templo_raiz.js', './3d/vale_mortos.js', './3d/cidade_submersa.js', './3d/caminho.js', './3d/som.js', './3d/bosque.js', './3d/floresta_morta.js', './3d/campos.js', './3d/cisma_pecas.js', './3d/cisma.js', './3d/musica.js', './3d/som/musicas.js', './3d/som/banco.js', './3d/som/mvps.js', './3d/som/banco.bin', './3d/neblina.js', './3d/valdora_cinzas.js', './3d/rio_memorias.js', './3d/casas3d.js', './3d/mural3d.js', './3d/moveis3d.js', './3d/brasoes.js', './3d/modelos-ia.js', './3d/models/guerreiro_ia.js', './3d/game3d.js', './3d/kravenox.js', './3d/net.js', './3d/bots.js', './3d/aniversario.js', './3d/partilha.js', './3d/guilda.js', './3d/grupo.js', './3d/verme.js', './3d/nuvem.js', './3d/avisos.js', './3d/maisjogos.js', './3d/controle.js', './3d/tower.js', './3d/valdora.js', './3d/floresta.js', './3d/props.js', './3d/icones.js', './3d/vida.js', './3d/casa.js', './3d/comodos.js', './3d/livros-txt.js', './3d/livros.js', './3d/premios.js', './3d/chefes_uso.js', './3d/forca.js', './3d/desvio.js', './3d/castelo.js', './3d/jogadores.js', './3d/anuncio.js', './3d/solmira.js', './3d/cidades.js', './3d/festas.js', './3d/conversas.js', './3d/minas.js', './3d/cartas.js', './3d/templo.js', './3d/ranking.js', './3d/desempenho.js', './3d/padrao.js', './3d/tarefas.js', './3d/faccoes.js', './3d/tutorial.js', './3d/eventos.js', './3d/trajes.js', './3d/arena.js', './3d/guerra.js', './3d/vr.js', './3d/barra.js', './3d/auto.js', './3d/montaria.js', './3d/cata_pecas.js', './3d/cata_formas.js', './3d/cata_celas.js', './3d/cata_andar.js', './3d/cata_poco.js', './3d/nado.js', './3d/catacumbas.js', './3d/fendas.js', './3d/jogos.js', './3d/capitulos_cena.js', './3d/capitulos.js', './3d/central.js', './3d/arena_faccoes.js', './3d/loja.js', './3d/offline.js', './3d/arte-icones.js', './3d/arte/compra.webp', './3d/arte/diam_100.webp', './3d/arte/diam_500.webp', './3d/arte/diam_1200.webp', './3d/arte/passe.webp', './3d/arte/passe_faixa.webp', './3d/arte/offline.webp', './3d/arte/offline_faixa.webp', './3d/arte/faixa_ouro.webp', './3d/arte/faixa_sangue.webp', './3d/arte/faixa_azul.webp', './3d/arte/faixa_verde.webp', './3d/forja.js', './3d/encolher.js', './3d/cosmeticos.js', './3d/vitrine.js', './3d/jornada_ave.js', './3d/conjuntos.js', './3d/livro.js', './3d/pvp.js', './3d/evolucao.js', './3d/renascer.js', './3d/chefes.js', './3d/efeitos.js', './3d/quests.js', './3d/desafios.js', './3d/mascotes.js', './3d/presenca.js', './3d/jornada.js', './3d/praia.js', './3d/vale.js', './3d/cidade.js', './3d/memorias.js', './3d/alfas.js', './3d/contas.js', './3d/modelkit.js', './3d/sprites.js', './3d/sprites-extra.js', './3d/spritekit.js', './3d/lib/gltf-loader.js', './3d/lib/three.min.js',
  './3d/models/adventurer.js', './3d/models/bee.js', './3d/models/crab.js', './3d/models/hooded_adventurer.js', './3d/models/mushroom_imp.js', './3d/models/orc_brute.js', './3d/models/raptor.js', './3d/models/skeleton.js', './3d/models/slime_pink.js', './3d/models/worker.js',
  './musica/title.mp4', './musica/vila.mp4', './musica/floresta.mp4', './musica/vale.mp4', './musica/abismo.mp4', './musica/cidade.mp4', './musica/fortaleza.mp4', './musica/masmorra.mp4', './musica/chefe.mp4',
  './3d/tex/areia.jpg', './3d/tex/calcada.jpg', './3d/tex/capim.png', './3d/tex/capim_seco.png', './3d/tex/casca.jpg', './3d/tex/folhas.png', './3d/tex/grama.jpg', './3d/tex/madeira.jpg', './3d/tex/musgo.jpg', './3d/tex/palha.jpg', './3d/tex/palmeira.png', './3d/tex/pedra.jpg', './3d/tex/pinheiro.png', './3d/tex/pinheiro_silhueta.png', './3d/tex/reboco.jpg', './3d/tex/rocha.jpg', './3d/tex/rocha_clara.jpg', './3d/tex/telha.jpg', './3d/tex/terra.jpg',
  './icons/icon-192.png', './icons/icon-512.png', './icons/maskable-512.png', './icons/apple-touch-icon.png',
];
// Mídia pesada (músicas, texturas, modelos 3D, ícones) quase nunca muda: fica num cache próprio,
// que NÃO é apagado a cada versão e é usado direto, sem ir à internet. Poupa a internet móvel.
const MIDIA = CACHE.replace(/-v\d+$/, '') + '-midia-v1';   // trocou textura/modelo/ícone? suba este número
const EH_MIDIA = u => /\/(3d\/tex|3d\/models|3d\/props|icons)\//.test(u);
const EH_MUSICA = u => /\/(musica|video)\//.test(u);      // música: fica com o navegador (o iPhone toca melhor assim e não baixa de novo a cada versão)
self.addEventListener('install', e => {
  e.waitUntil(Promise.all([
    caches.open(CACHE).then(c => Promise.all(FILES.filter(f => !EH_MIDIA(f) && !EH_MUSICA(f)).map(f => c.add(f).catch(() => { })))),   /* um arquivo faltando (ex.: 2d.html no site do MMO) não pode travar a versão nova */
    caches.open(MIDIA).then(async c => { for (const f of FILES.filter(EH_MIDIA)) if (!(await c.match(f))) await c.add(f).catch(() => { }); }),
  ]).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && k !== MIDIA).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || EH_MUSICA(e.request.url)) return;
  if (EH_MIDIA(e.request.url) && !/\.md$/.test(e.request.url)) {                        // mídia: do aparelho primeiro
    e.respondWith(caches.open(MIDIA).then(c => c.match(e.request, { ignoreSearch: true }).then(hit => hit || fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; }))));
    return;
  }
  // código do jogo: rede primeiro (pega atualizações), cache se estiver sem internet
  e.respondWith(
    fetch(e.request, { cache: 'no-cache' }).then(r => {
      const copy = r.clone();
      caches.open(CACHE).then(c => c.put(e.request, copy));
      return r;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
