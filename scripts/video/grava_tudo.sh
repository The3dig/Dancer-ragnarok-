#!/bin/bash
# Filma tudo o que um vídeo precisa, em grupos (o navegador é reaberto entre eles para não encher a memória).
#   bash scripts/video/grava_tudo.sh pasta larg alt porta tipo "id:seg id:seg" "id:seg ..."
P=$1; W=$2; H=$3; PT=$4; TIPO=$5; shift 5; cd "$(dirname "$0")/../.."; mkdir -p "$P"
[ "$H" -gt "$W" ] && export EMPE=1   # em pé: heróis mais juntos e campo de visão maior (tomadas.js); em 25/12 faltou isto e os dois saíram cortados
for G in "$@"; do for vez in 1 2 3; do
  falta=0; for i in $G; do [ -f "$P/${i%%:*}/pronto" ] || falta=1; done; [ $falta = 0 ] && break
  L=/tmp/est$PT.log; rm -f $L; PORTA=$PT node scripts/video/estudio.js $W $H $TIPO $PT > $L 2>&1 & E=$!; for s in $(seq 1 150); do sleep 1; grep -q "PRONTO\|FALHOU" $L && break; done
  PORTA=$PT node scripts/video/filma.js grava "$P" ${FPS:-24} $G; kill $E 2>/dev/null; sleep 2; pkill -f "estudio.js $W $H $TIPO $PT" ; sleep 1
done; done; echo "TUDO FEITO $TIPO"
