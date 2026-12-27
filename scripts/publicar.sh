#!/bin/bash
# Publica o jogo de uma vez (Dancer + site do MMO no kravenox-jogar).
#
#   bash scripts/publicar.sh "mensagem do commit"
#   bash scripts/publicar.sh "mensagem do commit" "Título do aviso" "Texto do aviso (pode ter <b>negrito</b>)"
#   IMAGEM=mapa bash scripts/publicar.sh ...   (capa da novidade: 3d/arte/novas/mapa.webp; sem ela, escolhe pelo assunto)
#
# O que ele faz, na ordem:
#   1. sobe a versão do cache (sw.js: dancarina-vN) e o rótulo da tela de entrada ("versão DD/MM · NNN");
#   2. se vier título e texto, põe uma novidade no topo de 3d/avisos.js com o id seguinte (nNNN);
#   3. gera artifact.html e as docs, faz commit e push no ramo atual do Dancer;
#   4. no kravenox-jogar: puxa, copia para mmo/3d/ tudo o que mudou em 3d/ (menos originais e provas),
#      copia artifact.html para mmo/index.html, sobe kravenox-mmo-vN, faz commit e push.
# Os commits levam as linhas de autoria exigidas (Co-Authored-By e Claude-Session) se a variável
# RODAPE estiver definida; sem ela, vai só a mensagem.
set -e
MSG="$1"; AV_T="$2"; AV_D="$3"
[ -z "$MSG" ] && { echo 'uso: bash scripts/publicar.sh "mensagem" ["título do aviso" "texto do aviso"]'; exit 1; }
RAIZ="$(cd "$(dirname "$0")/.." && pwd)"; JOGAR="${JOGAR:-$RAIZ/../kravenox-jogar}"
cd "$RAIZ"
RAMO=$(git rev-parse --abbrev-ref HEAD)
git fetch -q origin "$RAMO" && git merge -q --ff-only "origin/$RAMO" 2>/dev/null || true

# 1. versões
N=$(grep -o 'dancarina-v[0-9]*' sw.js | head -1 | tr -dc 0-9); sed -i "s/dancarina-v$N/dancarina-v$((N+1))/" sw.js
V=$(grep -o '<span class="ver">versão [0-9/]* · [0-9]*' 3d/index.html | grep -o '[0-9]*$')
HOJE=$(TZ=America/Sao_Paulo date +%d/%m)
sed -i -E "s#(<span class=\"ver\">versão )[0-9/]+ · $V#\1$HOJE · $((V+1))#" 3d/index.html
grep -q "versão $HOJE · $((V+1))" 3d/index.html || { echo "não achei o rótulo da versão em 3d/index.html"; exit 1; }

# 2. aviso de novidade (o aviso de uso de internet fica fixo no topo da tela; a lista NOVIDADES vai logo abaixo)
if [ -n "$AV_T" ]; then
  ULT=$(grep -o "id: 'n[0-9]*'" 3d/avisos.js | tr -dc '0-9\n' | sort -n | tail -1)
  LINHA=$(grep -n "const NOVIDADES = \[" 3d/avisos.js | cut -d: -f1)
  T_ESC=$(printf '%s' "$AV_T" | sed "s/'/\\\\'/g"); D_ESC=$(printf '%s' "$AV_D" | sed "s/'/\\\\'/g")
  python3 - "$LINHA" "n$((ULT+1))" "$HOJE" "$T_ESC" "$D_ESC" "$IMAGEM" <<'PY'
import sys
l, i, d, t, x = int(sys.argv[1]), sys.argv[2], sys.argv[3], sys.argv[4], sys.argv[5]
f = '3d/avisos.js'; L = open(f).read().split('\n')
im = f", im: '{sys.argv[6]}'" if len(sys.argv) > 6 and sys.argv[6] else ''   # IMAGEM=mapa: capa da janela de novidades (3d/arte/novas/mapa.webp)
L.insert(l, f"    {{ id: '{i}', data: '{d}'{im}, t: '{t}', d: '{x}' }},")
open(f, 'w').write('\n'.join(L))
PY
  echo "aviso n$((ULT+1)) criado"
  python3 scripts/avisos_velhos.py   # passou de 40: os antigos vão para 3d/avisos_antigos.js
fi

# 3. Dancer
# a tela de escolha dos heróis lê nomes, textos e ícones das habilidades de uma cópia pequena: refaz com o que mudou (se falhar, fica a anterior)
node scripts/escolha/gera.js || echo "aviso: a tela de escolha ficou com os dados de antes (scripts/escolha/gera.js)"
node scripts/build-artifact.js >/dev/null && node scripts/gerar_docs.js >/dev/null
CORPO="$MSG"; [ -n "$RODAPE" ] && CORPO="$MSG"$'\n\n'"$RODAPE"
git add -A && git commit -qm "$CORPO" && git push -q origin "$RAMO"
echo "Dancer: versão $HOJE · $((V+1)) publicada no ramo $RAMO"

# 4. site do MMO
cd "$JOGAR"
git pull -q --rebase --autostash
cd "$RAIZ/3d"
find . -type f ! -path './arte/originais/*' ! -path './arte/para3d/*' ! -path '*/sprites-origem/*' ! -name '*_prova_*' ! -name '*.md' | while read -r f; do
  d="$JOGAR/mmo/3d/${f#./}"
  if [ ! -f "$d" ] || ! cmp -s "$f" "$d"; then mkdir -p "$(dirname "$d")"; cp "$f" "$d"; echo "  copiado: ${f#./}"; fi
done
# som e ajudantes de fora da pasta 3d (só os que o site já tem)
for f in "$RAIZ"/js/*.js; do d="$JOGAR/mmo/js/$(basename "$f")"; if [ -f "$d" ] && ! cmp -s "$f" "$d"; then cp "$f" "$d"; echo "  copiado: js/$(basename "$f")"; fi; done
# músicas novas ou refeitas
for f in "$RAIZ"/musica/*.mp4; do d="$JOGAR/mmo/musica/$(basename "$f")"; if [ ! -f "$d" ] || ! cmp -s "$f" "$d"; then cp "$f" "$d"; echo "  copiado: musica/$(basename "$f")"; fi; done
cp "$RAIZ/artifact.html" "$JOGAR/mmo/index.html"
cd "$JOGAR"
M=$(grep -o 'kravenox-mmo-v[0-9]*' mmo/sw.js | head -1 | tr -dc 0-9)
# impressão digital de cada arquivo: o aparelho só baixa o que mudou (scripts/site/sw_modelo.js; teste: scripts/teste/site.js)
python3 "$RAIZ/scripts/site/lista.py" "$JOGAR/mmo" "kravenox-mmo-v$((M+1))"
git add -A && git commit -qm "MMO: $CORPO"
# o Quadros do Cisma (outra sessão) publica no mesmo repositório: se ele enviou antes, junta e envia de novo (nunca força)
git push -q 2>/dev/null || { git fetch -q origin "$(git branch --show-current)" && git merge -q --no-edit FETCH_HEAD && git push -q; }
echo "site do MMO publicado (kravenox-mmo-v$((M+1)))"
