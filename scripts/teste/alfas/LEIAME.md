# Testes dos alfas, sem navegador

O jogo roda no Node com a página e a placa de vídeo de mentira. Não entra no servidor de verdade.

1. `mkdir -p /tmp/lab/fotos && cp scripts/teste/alfas/* /tmp/lab/`
2. Em `/tmp/lab`, ter `jsdom`, `gl` e `@napi-rs/canvas` em `node_modules`, e o `xvfb-run` na máquina.
3. `cd /tmp/lab && RAIZ=<pasta do Dancer> bash roda.sh <roteiro>`. Tamanho da tela: `LARG=844 ALT=390` (iPhone) ou `LARG=1366 ALT=700 CEL=0` (Mac).

Roteiros:
- `tocas.js`: confere se algum lugar de alfa ficou bloqueado (rodar quando mudar um mapa).
- `duelo.js`: herói com roupa comum do nível contra cada alfa. `FAIXA=0,12` escolhe quais, `CLS=erya` troca o herói.
- `ronda.js`: quanto leva ir de alfa em alfa. `NV=95 INI=-504,-800 N=12`.
- `relogio.js`: os 10 minutos, o que é salvo, longe e na Torre.
- `janela.js`: aba Alfas, aviso na tela, botão que leva, caça automática e recarregar. `NV=14`.

A linha `RES` do fim conta também as imagens que o laboratório não acha: não são defeito do jogo.
