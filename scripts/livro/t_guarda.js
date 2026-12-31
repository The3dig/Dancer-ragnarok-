// 31/12: guardar no Livro, os bônus das cartas, o rank e os móveis. Roda DENTRO do jogo aberto (console, ou pelo navegador de teste) e devolve a lista do que deu errado.
// Mexe só na memória do personagem de teste e devolve como estava. Usar num personagem de mentira.
return (() => {
  const R = [], ok = (n, c, x = '') => R.push((c ? 'ok   ' : 'ERRO ') + n + (c ? '' : ' ' + x)), antes = JSON.stringify([P.inv, P.livro, P.chap || null, P.casa || null, P.cos || null, P.zeny, P.hp, P.statPts, P.refine || {}, P.desp || {}, P.asc || {}]), L = Livro, C = L.listas().conta.cartas, n = o => Object.values(o).reduce((a, b) => a + b, 0);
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
  // armas, armaduras e joias
  for (const k of ['armas', 'armaduras', 'joias']) { novo(); const X = L.listas().conta[k], solta = X.filter(i => !Pecas.vestida(i)), x = solta[0], y = solta[1], q = L.DA[k][0], v0 = q === 'dano' ? stats.atk() + stats.matk() : q === 'hp' ? stats.maxHp() : stats.maxSp(); P.inv[x] = 2; P.inv[y] = 1; P.refine = { [y]: 7 }; P.desp = { [y]: 2 }; P.asc = { [y]: 1 }; Pecas.arruma(); const z = Pecas.irmas(y)[0], junto = () => P.refine[z] === 7 && P.desp[z] === 2 && P.asc[z] === 1; ok(k + ': a melhorada tem nome só dela', Pecas.una(z) && P.inv[z] === 1 && junto(), z); L.confere(); L.mede(); const b0 = L.bonus(q); L.guarda(x); ok(k + ': guarda uma', P.inv[x] === 1 && L.guardado(x) && L.bonus(q) > b0);
    L.abre({ aba: k }); const t = document.querySelector('#livrowin [data-a=tudo]'); ok(k + ': a refinada não vai no guardar de uma vez', !t && P.inv[z] === 1); L.vai(k); document.querySelector(`#livrowin .lv-c[data-v="${y}"]`).click(); ok(k + ': a ficha avisa que vai a melhorada', /\+7/.test(document.querySelector('#livrowin .lv-f').textContent));
    P.inv[y] = 1; L.guarda(z); ok(k + ': com uma comum e uma +7, vai a comum', P.livro.g[y] === y && P.inv[z] === 1 && !P.inv[y]); L.tira(y); P.inv[y] = 0;
    L.guarda(y); Vida.update(3); Vida.update(3); ok(k + ': refino, estrelas e ascensão continuam com a guardada', junto() && P.livro.g[y].id === z && P.livro.g[y].r === 7 && !P.inv[z]); P.livro = JSON.parse(JSON.stringify(P.livro)); L.mede(); L.tira(y); Vida.update(3); ok(k + ': volta com tudo', P.inv[z] === 1 && junto() && !L.guardado(y)); delete P.inv[z]; Vida.update(3); ok(k + ': sem a peça, o refino some', !P.refine[z]);
    for (const id of X) P.inv[id] = 1; L.confere(); for (const id of X) L.guarda(id); ok(k + ': teto', L.curvaP(k, L.guardados(k)) <= L.DA[k][2] + 1e-9 && L.curvaP(k, L.guardados(k)) > L.DA[k][2] * .9, L.curvaP(k, L.guardados(k))); for (const id of X) L.tira(id); ok(k + ': todas de volta', X.every(id => P.inv[id] >= 1) && !L.guardados(k)); }
  { novo(); const x = L.listas().conta.armas[0]; P.inv[x] = 0; const eq = P.equip.arma; P.equip.arma = x; L.confere(); ok('a que está no corpo não sai', !L.guarda(x) && P.equip.arma === x); P.equip.arma = eq; }
  // móveis
  const mv = L.conta('moveis'); ok('48 móveis', mv.de === 48, mv.de); P.casa = P.casa || {}; const cs = P.casa; cs.mov = cs.mov || {}; const k0 = Object.keys(Casa.MOVEIS)[0], tinha = cs.mov[k0], pa = L.pontos(); cs.mov[k0] = 1; L.mede(); ok('móvel feito vale 1 ponto', L.pontos() === pa + (tinha ? 0 : 1)); if (!tinha) delete cs.mov[k0];
  // toda ficha abre, em toda aba
  let ruim = 0, qual = ''; for (const [k] of L.ABAS) { if (['chapeus', 'pets'].includes(k)) continue; L.vai(k); for (const e of [...document.querySelectorAll('#livrowin .lv-c')].filter((_, i) => i % (k === 'cartas' ? 1 : 4) === 0)) { e.click(); const f = document.querySelector('#livrowin .lv-f'); if (!f || f.textContent.length < 8 || /undefined|NaN|\[object/.test(f.innerHTML)) { ruim++; qual = e.dataset.v; } } } ok('todas as fichas', !ruim, ruim + ' ' + qual); L.vai('capa'); ok('página Início', !/undefined|NaN/.test(document.querySelector('#livrowin').innerHTML)); L.fecha();
  [P.inv, P.livro, P.chap, P.casa, P.cos, P.zeny, P.hp, P.statPts, P.refine, P.desp, P.asc] = JSON.parse(antes); L.mede(); return R;
})();
