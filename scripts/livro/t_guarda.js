// 31/12: guardar no Livro, os bônus das cartas, o rank e os móveis. Roda DENTRO do jogo aberto (console, ou pelo navegador de teste) e devolve a lista do que deu errado.
// Mexe só na memória do personagem de teste e devolve como estava. Usar num personagem de mentira.
return (() => {
  const R = [], ok = (n, c, x = '') => R.push((c ? 'ok   ' : 'ERRO ') + n + (c ? '' : ' ' + x)), antes = JSON.stringify([P.inv, P.livro, P.chap || null, P.casa || null, P.cos || null, P.zeny, P.hp, P.statPts]), L = Livro, C = L.listas().conta.cartas, n = o => Object.values(o).reduce((a, b) => a + b, 0);
  const novo = () => { P.inv = {}; P.livro = { s: '', n: '', u: [] }; L.mede(); };
  // personagem de antes: o Livro dele não tem g nem r
  novo(); ok('livro antigo sem g não quebra', L.rank() === 0 && L.bonus('hp') === 0 && L.bonus('dano') === 0);
  const a = C.find(id => ITEMS[id + '_t2']), m = C.find(id => ITEMS[id].mestre); P.inv = { [a]: 2, [a + '_t2']: 1 }; L.confere(); ok('ganhar a carta já dá ataque', L.bonus('dano') > 0 && L.bonus('hp') === 0);
  const at0 = stats.atk(), hp0 = stats.maxHp(); ok('guarda', L.guarda(a) && P.inv[a] === 1 && L.guardado(a)); ok('guardar dá vida', L.bonus('hp') > 0 && stats.maxHp() > hp0 && stats.atk() === at0); ok('só uma de cada', !L.guarda(a) && P.inv[a] === 1);
  L.tira(a); ok('tirar devolve a mesma', P.inv[a] === 2 && !L.guardado(a) && L.bonus('hp') === 0); ok('a vida volta ao que era', stats.maxHp() === hp0 && P.hp <= stats.maxHp());
  P.inv = { [a + '_t2']: 1 }; L.guarda(a); ok('só tem a Forte: vai e volta a Forte', P.inv[a + '_t2'] === 0 && P.livro.g[a] === a + '_t2'); L.tira(a); ok('voltou a Forte', P.inv[a + '_t2'] === 1 && !P.inv[a]);
  // duelo
  P._duelo = {}; ok('no duelo não guarda', !L.guarda(a) && P.inv[a + '_t2'] === 1); delete P._duelo;
  // as 98: nada some, bônus no teto
  novo(); for (const id of C) P.inv[id] = 1; L.confere(); const t0 = n(P.inv); L.abre({ aba: 'cartas' }); const b = document.querySelector('#livrowin [data-a=tudo]'); ok('botão de guardar todas', !!b); if (b) b.click(); ok('todas no Livro', n(P.inv) === 0 && Object.keys(P.livro.g).length === t0, Object.keys(P.livro.g).length + ' de ' + t0);
  ok('teto de 12% nos dois', Math.abs(L.bonus('dano') - .12) < .0002 && Math.abs(L.bonus('hp') - .12) < .0002, L.bonus('dano') + ' ' + L.bonus('hp')); for (const id of C) L.tira(id); ok('todas de volta', n(P.inv) === t0 && L.bonus('hp') === 0); 
  // salvar e ler de volta
  novo(); P.inv[a] = 1; L.confere(); L.guarda(a); const s = JSON.parse(JSON.stringify(P.livro)); P.livro = s; ok('continua guardada depois de sair e voltar', L.guardado(a) && L.bonus('hp') > 0);
  // cada carta mais guardada nunca tira bônus
  let q = 0, pior = 1; for (let p = 1; p <= 170; p++) { const v = L.curva(p); pior = Math.min(pior, v - q); q = v; } ok('a curva só sobe', pior >= 0 && !Number.isNaN(q));
  // rank
  novo(); ok('começa no F', L.rank() === 0); for (const [k] of L.ABAS) if (!['chapeus', 'pets', 'reliquias', 'moveis'].includes(k)) for (const id of L.listas().conta[k]) P.inv[id] = 1; L.confere(); L.mede(); const r1 = L.rank(), p1 = L.pontos(); for (const id of C) L.guarda(id); ok('guardar sobe pontos', L.pontos() === p1 + C.length); ok('rank pelo que achou', L.RANKS[r1][2] <= p1 && r1 >= 4, r1 + ' com ' + p1); ok('bônus do rank', Math.abs(L.bonus('xp') - L.rank() * .02) < 1e-9 && Math.abs(L.bonus('drop') - L.rank() * .01) < 1e-9);
  ok('títulos dos ranks', Cos.tem('titulo', 'rank_e') && Cos.tem('titulo', 'rank_' + L.RANKS[P.livro.r][0].toLowerCase().replace('+', 'm')));
  ok('selo aguenta lixo da rede', L.selo(null) === '' && L.selo(99) === '' && L.selo('x"><b>').includes('rank_f') && L.selo(3).includes('rank_c_p'));
  // móveis
  const mv = L.conta('moveis'); ok('48 móveis', mv.de === 48, mv.de); P.casa = P.casa || {}; const cs = P.casa; cs.mov = cs.mov || {}; const k0 = Object.keys(Casa.MOVEIS)[0], tinha = cs.mov[k0], pa = L.pontos(); cs.mov[k0] = 1; L.mede(); ok('móvel feito vale 1 ponto', L.pontos() === pa + (tinha ? 0 : 1)); if (!tinha) delete cs.mov[k0];
  // toda ficha abre, em toda aba
  let ruim = 0, qual = ''; for (const [k] of L.ABAS) { if (['chapeus', 'pets'].includes(k)) continue; L.vai(k); for (const e of [...document.querySelectorAll('#livrowin .lv-c')].filter((_, i) => i % (k === 'cartas' ? 1 : 4) === 0)) { e.click(); const f = document.querySelector('#livrowin .lv-f'); if (!f || f.textContent.length < 8 || /undefined|NaN|\[object/.test(f.innerHTML)) { ruim++; qual = e.dataset.v; } } } ok('todas as fichas', !ruim, ruim + ' ' + qual); L.vai('capa'); ok('página Início', !/undefined|NaN/.test(document.querySelector('#livrowin').innerHTML)); L.fecha();
  [P.inv, P.livro, P.chap, P.casa, P.cos, P.zeny, P.hp, P.statPts] = JSON.parse(antes); L.mede(); return R;
})();
