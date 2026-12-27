#!/bin/bash
# Liga os dois servidores do teste local e espera ficarem prontos:
#   8765 = o jogo (arquivos da raiz do Dancer)   8790 = o servidor do MMO (servidor/, wrangler dev)
# Os servidores caem entre uma conversa e outra: rode isto antes de cada teste.
RAIZ="$(cd "$(dirname "$0")/../.." && pwd)"
LOG="${TMPDIR:-/tmp}/kvx-teste"; mkdir -p "$LOG"
if ! curl -s -o /dev/null localhost:8765/3d/index.html; then
  (cd "$RAIZ" && nohup python3 -m http.server 8765 >"$LOG/jogo.log" 2>&1 &)
fi
if ! curl -s -o /dev/null localhost:8790/; then
  (cd "$RAIZ/servidor" && nohup npx --yes wrangler@4 dev --port 8790 --ip 127.0.0.1 >"$LOG/servidor.log" 2>&1 &)
fi
for i in $(seq 1 90); do
  curl -s -o /dev/null localhost:8765/3d/index.html && curl -s -o /dev/null localhost:8790/ && { echo "servidores prontos"; exit 0; }
  sleep 2
done
echo "não subiu: veja $LOG"; exit 1
