#!/usr/bin/env python3
# Pede uma imagem ao Gemini direto da sessão (a chave é posta pelo proxy da máquina, cabeçalho Bearer).
# Uso: python3 scripts/gemini.py "prompt" saida.png [modelo]
# O original vai como veio para 3d/arte/originais/ (regra da arte); recortar depois para a pasta de uso.
# Observação (22/12): com a chave no plano grátis, os modelos de imagem dão 429 (limite 0).
import json, sys, base64, re, urllib.request
prompt, saida = sys.argv[1], sys.argv[2]
modelo = sys.argv[3] if len(sys.argv) > 3 else 'gemini-3-pro-image'
corpo = json.dumps({'model': modelo, 'messages': [{'role': 'user', 'content': prompt}], 'modalities': ['image', 'text']}).encode()
req = urllib.request.Request('https://generativelanguage.googleapis.com/v1beta/openai/chat/completions', corpo,
                             {'Authorization': 'Bearer proxy-injected', 'Content-Type': 'application/json'})
try:
    r = json.load(urllib.request.urlopen(req, timeout=300))
except urllib.error.HTTPError as e:
    sys.exit('erro %s: %s' % (e.code, e.read().decode()[:400]))
s = json.dumps(r)
m = re.search(r'data:image/[a-z]+;base64,([A-Za-z0-9+/=]+)', s) or re.search(r'"(?:b64_json|data)": "([A-Za-z0-9+/=]{200,})"', s)
if not m: sys.exit('sem imagem na resposta: ' + s[:400])
open(saida, 'wb').write(base64.b64decode(m.group(1))); print('ok', saida)
