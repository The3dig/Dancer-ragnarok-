#!/bin/bash
# Do vídeo montado (monta.py) para as versões que se usam. Cada uma leva 1 a 3 minutos; dá para rodar várias ao mesmo tempo.
#   bash scripts/video/versoes.sh abertura.mp4 site  saida.mp4      1280x720, ~1,6 Mb/s (computador)
#   bash scripts/video/versoes.sh abertura.mp4 leve  saida.mp4      854x480, ~0,7 Mb/s (celular; o jogo escolhe sozinho pelo nome _leve)
#   bash scripts/video/versoes.sh trailer.mp4  mandar saida.mp4     tamanho cheio, para postar ou mandar no WhatsApp
# Trocou o vídeo do site? Subir a VERSAO em 3d/abertura.js (quem já viu a abertura não vê de novo sozinho).
E=$1; S=$3; COR="-pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -movflags +faststart"; L=$(mktemp -d)
dois() { ffmpeg -v error -y -i "$E" -an -vf scale=$1:flags=lanczos -c:v libx264 -preset medium -b:v $2 -maxrate $3 -bufsize $4 -g 48 -pass 1 -passlogfile $L/p -f null - && ffmpeg -v error -y -i "$E" -vf scale=$1:flags=lanczos -c:v libx264 -preset medium -b:v $2 -maxrate $3 -bufsize $4 -g 48 -pass 2 -passlogfile $L/p $COR $5 -c:a aac -b:a $6 "$S"; }
case $2 in
  site) dois 1280:720 1500k 3300k 5100k "-profile:v high -level 4.1" 128k;;
  leve) dois 854:480 630k 1500k 2600k "-profile:v main -level 3.1" 96k;;
  mandar) ffmpeg -v error -y -i "$E" -c:v libx264 -preset medium -crf 23 -maxrate 6500k -bufsize 10000k -g 48 $COR -profile:v high -level 4.1 -c:a aac -b:a 192k "$S";;
esac
echo "pronto $S $(du -k "$S" | cut -f1) KB"
