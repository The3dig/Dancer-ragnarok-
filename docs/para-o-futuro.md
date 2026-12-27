# Para o futuro (ideias guardadas, ainda não feitas)

Lista de coisas combinadas com o Rone para fazer mais tarde. Nada daqui está no jogo ainda.

## Organização do código (pedido em 03/12)

Pedido que chegou ao Rone: "separar as classes, os imports de assets bem, e modularizar tudo que der".
O Rone pediu para **não fazer agora**, só guardar.

Como está hoje:
- o jogo já tem uns 80 arquivos em `3d/` (classes.js, catacumbas.js, loja.js, offline.js etc.);
- o que falta dividir é o `3d/game3d.js` (mais de 4 mil linhas), que ainda junta monstros (MOBDEF, SPAWNS),
  itens, mapa, combate, câmera, interface e o salvar/carregar.

Plano sugerido, quando for a hora:
1. Fazer numa atualização só disso, sem novidades junto, testando parte por parte.
2. Tirar primeiro as tabelas de dados (monstros, spawns, itens básicos) para arquivos próprios.
3. Depois combate, câmera, interface (barra, diálogo, log) e salvar/carregar.
4. Juntar o carregamento de imagens e modelos (texturas `tex/`, ícones `arte/icones/`, `models/`, `props/`)
   num lugar só, em vez de cada arquivo carregar do seu jeito.
5. Lembrar das duas listas de cache (`sw.js` e `mmo/sw.js`) a cada arquivo novo.

## Outros
- Competição semanal das Catacumbas (dois lados, como o Seven Signs do Lineage): mexe no servidor, conversar antes.
- Diamantes e validade da Caça offline guardados no servidor (antes do lançamento oficial).
- Texturas da vila: parede de reboco, telhado, madeira, grama; casas de Solmira diferentes umas das outras.
