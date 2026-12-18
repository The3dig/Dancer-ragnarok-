# Estado do jogo (atualizar ao fim de cada trabalho)

Última atualização: 18/12/2026.

## Versões publicadas

- Tela de entrada: **versão 10/12 · 332**
- `sw.js`: dancarina-v483 · site (`kravenox-jogar/mmo/sw.js`): kravenox-mmo-v472
- Último aviso em `3d/avisos.js`: **n342**

(O `scripts/publicar.sh` sobe tudo isso sozinho; aqui é só para conferir.)

## Feito recentemente (07 a 10/12)

- Torre do Cisma com 90 andares + topo; o chefe do topo agora é o **Primeiro
  Silêncio** (id interno continua `kravenox`). Curva lisa de vida, ataque e XP
  do 31º ao 90º (`curva()` em `tower.js`). Falas, missões e desafios falam
  dos 90 andares; desafios "topo da Torre" pedem o andar 90.
- Facções: Arena das Facções no Limiar (ponte, portão aberto no muro de fora,
  corredor), bônus de +10% XP e drop para o lado vencedor.
- Central das Masmorras no Limiar com portais (Mina da Forja incluída); portal
  amarelo antigo de volta à cidade removido (volta pelo botão Sair).
- Arena de Solmira (PvP) refeita, com estandartes pintados do Gemini.
- Presença do mês: tela nova com ícones pintados e festas da semana.
- Bicho voltando para casa não fica mais preso no vaivém; o AUTO larga bicho
  que desvia ou que passa 8 s sem perder vida.

## Pendente

- **Kravenox e Thornox em 3D**: o Rone vai gerar no Gemini e passar no TRELLIS.
  O prompt do Kravenox já foi dado; falta mandar o do Thornox (mesmo corpo,
  versão azul de luz: rosto claro, olhos pretos, sorriso aberto, espinhos azuis
  arredondados; ficha em `kravenox/universo/personagens/thornox.md`).
- **Primeiro Silêncio em 3D**: imagem em `3d/arte/para3d/silencio_corpo.jpg`,
  esperando o `.glb` do TRELLIS. Hoje usa `silencioModel` em `kravenox.js`.
- **Revisão de ícones no jogo todo**, tela por tela, com foto (o Rone pediu
  várias vezes). Começar pelas telas que abrem sozinhas ao entrar.
- Ícone de **jarro** para a Feira dos Jarros (hoje usa o alambique): próxima
  folha do Gemini.
- **Lote 3** (antigo): fumaça, pedras do Vale, porta da biblioteca, cartas de
  anel, tela por tamanho, painel MVP, res, magias com nome.
- O motivo de o bicho ainda ficar "Desviou" às vezes não foi achado; o AUTO só
  aprendeu a largar. Se o Rone reclamar de novo, investigar com vídeo.
