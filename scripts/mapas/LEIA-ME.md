# Mapas pintados (31/12, no ar desde a 460)
O mapa do mundo e o de cada terra montados com **miniaturas do próprio jogo**: cada figura (castelo, casas, torres, árvores, túmulos, ponte) é uma foto do modelo 3D, de lado e de cima, com fundo transparente.
- `python3 scripts/mapas/mundo.py [saida.webp]` (Q=.5 faz pela metade, em 8 s) e `python3 scripts/mapas/vale.py [saida.webp]`. Precisa de numpy, scipy e pillow. O chão, o mar, a estrada e a névoa são pintados pelas contas; as posições usam a mesma conta do jogo (`pt`), então nada sai do lugar.
- `mundo_figuras.py`: onde vai cada figura. `figuras/`: as fotos. `pedras.py`: os montes de pedra das serras, tirados do farol.
- Fotografar outra figura: `carimbo.js` + `carimba.py` (navegador do laboratório aberto na porta 9102), exemplos em `tomadas.txt`; árvore sozinha: `arvores.py x z raio nome`.
- **Onde entram:** `mundo.py 3d/arte/mapas/mundo2.webp` e `vale.py 3d/arte/mapas/vale_g.webp`. O jogo usa o desenho novo dos nomes que estão em `PINTADO` (`3d/mapas.js`), só no mapa grande; o minimapa segue com a foto de cima. Tirar o nome da lista volta para a arte antiga.
- `regioes.py floresta|valdora|praia|reino [saida.webp]` (uns 20 s cada): os outros mapas de perto, com as ferramentas de `pintura.py` (chão, estrada, serra, figura, sombra). Terra nova: copiar uma das funções.
