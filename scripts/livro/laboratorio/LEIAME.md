# Abrir o jogo no WebKit de verdade, sem servidor

Precisa do `WebKitWebDriver` (pacote `webkit2gtk-driver` do Ubuntu) e do `xvfb-run`. Copiar a pasta para `/tmp/lab` e rodar `bash liga.sh`.

- `serve.py` serve o jogo e põe o `inj.js` no começo da página: celular de mentira (`?cel=1`), servidor de mentira e um amigo por perto.
- `wd.py`: abre, redimensiona, fotografa e roda código dentro do jogo. `save.py`: o personagem de teste.
- `t4.py` entra no jogo; `t7.py` roda o `../t_guarda.js` e mostra o que falhou. A sessão fica aberta: `q.py` volta a ela.
- No celular a janela aberta cobre o mundo e a foto sai na hora; no computador ela demora uns 10 s, porque o mundo é desenhado sem placa de vídeo.
