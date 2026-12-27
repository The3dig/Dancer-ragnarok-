#!/bin/bash
# liga um roteiro na simulação do jogo. uso: bash scripts/mascotes/laboratorio/roda.sh t_captura.js   (LIB = pasta com os pacotes; ver LEIAME.md)
cd "$(dirname "$0")"; export NODE_PATH="${LIB:-/tmp/lab/node_modules}"; xvfb-run -a node jogo.js "$@" 2>&1 | grep -v "^!function\|WARN\|^ERROR" | cut -c1-${C:-400}
