#!/bin/bash
# Faz os ícones de uma vez, em 3 partes ao mesmo tempo:  bash scripts/icones/faz.sh pasta_png pasta_webp lado_final [filtro] [lado do desenho]
cd "$(dirname "$0")/../.."; P="$1"; W="$2"; L="${3:-160}"; F="$4"; N="${5:-384}"
for k in 0 1 2; do PARTE=$k/3 timeout 110 node scripts/icones/assa.js "$P" "$F" "$N" > "/tmp/assa$k.log" 2>&1 & done; wait; cat /tmp/assa0.log /tmp/assa1.log /tmp/assa2.log
IDS=$(node -e "const {RECEITAS}=require('./scripts/icones/receitas.js');const f=process.argv[1]||'';let i=Object.keys(RECEITAS);if(f){const r=f.startsWith('/')?new RegExp(f.slice(1,-1)):null;i=i.filter(q=>r?r.test(q):f.split(',').includes(q))}console.log(i.join(' '))" "$F")
[ -n "$W" ] && python3 scripts/icones/pinta.py "$P" "$W" "$L" $IDS
