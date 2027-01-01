// =====================================================================
//  Nuvem: contas (usuário e senha) e personagens guardados no servidor.
//  O jogo é todo on-line: entra com a conta, baixa as 3 vagas do servidor
//  para a memória do aparelho e manda de volta sozinho enquanto joga.
//  A memória do aparelho vira só uma cópia (se o celular quebrar, nada se perde).
// =====================================================================
'use strict';
const Nuvem = (() => {
  /* 24/12: o endereço de teste vinha "codificado" (ws%3A%2F%2F...) e não era reconhecido: os testes automáticos entravam no servidor de verdade, com contas
     "Pr" + números. Agora lê dos dois jeitos, e a cópia que roda no computador (localhost) nunca vai para o servidor de verdade sem pedir (?servidor=real) */
  const REAL = 'wss://kravenox-mmo.kravenox.workers.dev', LOCAL = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
  const pedido = (() => { try { return new URLSearchParams(location.search).get('servidor') || ''; } catch (e) { return ''; } })();
  const WS = /^wss?:\/\//.test(pedido) ? pedido.replace(/\/mundo.*$/, '').replace(/\/+$/, '') : LOCAL && pedido !== 'real' ? 'ws://localhost:8790' : REAL;
  const BASE = WS.replace(/^ws/, 'http');
  const get = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const set = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) { } };
  let token = get('reino-token'), usuario = get('reino-usuario');
  const enviado = {};
  let parado = false;                                  // a conta entrou em outro aparelho: este para de salvar                                  // o que já foi para o servidor (para não mandar igual)

  /* 27/12 (o Ludi: "os hat não fica guardado no livro [...] toda vez que sai do jogo e volta"): o jogo podia voltar para um salvamento antigo, e aí o que a
     pessoa tinha acabado de fazer sumia. Agora cada salvamento leva a marca (_b) do salvamento do servidor de onde ele continua. Com ela:
      - ao entrar, se o último envio não chegou, a cópia do aparelho que continua a do servidor vale (e sobe);
      - uma aba velha, ou um aparelho que dormiu enquanto a pessoa jogava em outro, não grava mais por cima do que é mais novo. */
  const PRAZO = 30e3, SONO = 90e3;
  const digital = t => { let a = 0xdeadbeef, b = 0x41c6ce57; for (let n = 0; n < t.length; n++) { const c = t.charCodeAt(n); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); } a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909); b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909); return ((b >>> 0).toString(36) + (a >>> 0).toString(36)); };
  const marca = (i, jogo) => digital(usuario + '|' + i + '|' + jogo), base = [[], [], []], veio = [null, null, null];   /* base: o salvamento do servidor de onde este jogo continua, e o que ele mandou depois; veio: as vagas como vieram nesta entrada */
  const segue = (t, m) => { try { const o = JSON.parse(t); return !!(o && Array.isArray(o._b) && o._b.includes(m)); } catch (e) { return false; } }, nomeDe = t => { try { return JSON.parse(t).name; } catch (e) { return null; } };
  let posses = {};   /* vaga -> o que já foi comprado (o servidor anota à parte); a loja devolve o que faltar (loja.js, devolveCompras) */
  let visto = 0, conferido = false;                    // última conversa boa com o servidor sobre a vaga; e se já conferiu a vaga depois de entrar

  async function api(metodo, caminho, corpo, extra = {}) {
    let r;
    try {
      r = await fetch(BASE + caminho, { method: metodo, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) }, body: corpo ? JSON.stringify(corpo) : undefined, ...extra });
    } catch (e) { const er = new Error('Sem conexão com o servidor do Reino. Confira a internet.'); er.rede = true; throw er; }
    let j = {}; try { j = await r.json(); } catch (e) { }
    if (!r.ok) { const er = new Error(j.erro || 'Erro ' + r.status); er.status = r.status; throw er; }
    return j;
  }
  async function entrar(u, s, criar) {
    const j = await api('POST', criar ? '/conta/criar' : '/conta/entrar', { usuario: u, senha: s });
    token = j.token; usuario = j.usuario; set('reino-token', token); set('reino-usuario', usuario);
    return j;
  }
  // baixa as vagas da conta para o aparelho. Na 1ª vez, os personagens que já
  // estavam neste aparelho (de antes do jogo ser on-line) sobem para a conta.
  async function baixar() {
    let j = await api('GET', '/conta/eu');
    const dono = get('reino-dono'), locais = [0, 1, 2].filter(i => get('reino-slot-' + i));
    let subiu = 0;
    if (!dono && locais.length) {                       // personagens de antes do jogo ser on-line: sobem para vagas livres da conta
      const livres = [0, 1, 2].filter(i => !j.vagas.some(v => v.vaga === i)), sobra = [];
      for (const i of locais) {
        const k = livres.includes(i) ? i : (livres.find(x => !locais.includes(x)) ?? livres[0]);
        if (k == null) { sobra.push(i); continue; }
        livres.splice(livres.indexOf(k), 1);
        await api('PUT', '/conta/vaga/' + k, { jogo: get('reino-slot-' + i), vida: get('reino-vida-v1-' + i) }); subiu++;
      }
      for (const i of sobra) { set('reino-reserva-' + i, get('reino-slot-' + i)); set('reino-reserva-vida-' + i, get('reino-vida-v1-' + i)); }   // sem vaga livre: guarda uma cópia
      j = await api('GET', '/conta/eu');
    }
    posses = j.posses || {}; for (let i = 0; i < 3; i++) { base[i] = []; veio[i] = null; delete enviado[i]; }
    for (const v of j.vagas) {
      const i = v.vaga, m = marca(i, v.jogo), eu = get('reino-slot-' + i), sitio = get('reino-vida-v1-' + i); let jogo = v.jogo, vida = v.vida || null; base[i] = [m]; enviado[i] = jogo + '|' + (vida || '');
      if (eu && eu !== jogo && segue(eu, m) && nomeDe(eu) === nomeDe(jogo)) {   /* saiu do jogo e o último envio não chegou: a cópia do aparelho é a continuação exata da do servidor */
        jogo = eu; if (sitio && segue(sitio, m)) vida = sitio; base[i] = [marca(i, jogo), m];
        try { await api('PUT', '/conta/vaga/' + i, { jogo, vida }); base[i] = [marca(i, jogo)]; enviado[i] = jogo + '|' + (vida || ''); } catch (e) { }   /* não subiu agora: sobe no primeiro envio do jogo */
      }
      veio[i] = { jogo, vida, quando: v.atualizado || 0 };
    }
    for (let i = 0; i < 3; i++) repoe(i);
    visto = Date.now(); conferido = false; set('reino-dono', usuario);
    return { subiu };
  }
  /* a vaga no aparelho fica igual à que veio do servidor. O jogo chama de novo na hora de entrar: outra aba aberta pode ter gravado por cima enquanto a pessoa escolhia o herói */
  function repoe(i) { const v = veio[i]; set('reino-slot-' + i, v ? v.jogo : null); set('reino-vida-v1-' + i, v ? v.vida : null); }
  // manda a vaga para o servidor se mudou
  let indo = null, semSalvar = 0, avisou = false;
  function enviar(i, sair) {
    if (!token || i == null || parado) return Promise.resolve();
    const jogo = get('reino-slot-' + i); if (!jogo) return Promise.resolve();
    const vida = get('reino-vida-v1-' + i), k = jogo + '|' + (vida || '');
    if (enviado[i] === k) return Promise.resolve();
    if (indo) { if (!sair || indo.k === k) return indo.fim; indo.ctl.abort(); }   /* saindo do jogo com um envio no meio: larga o velho e manda o de agora (antes o de agora era esquecido) */
    const eu = indo = { k, ctl: new AbortController() }; return eu.fim = manda(eu, i, jogo, vida, sair);
  }
  async function manda(eu, i, jogo, vida, sair) {
    const signal = eu.ctl.signal, relogio = setTimeout(() => eu.ctl.abort(), PRAZO);   /* envio que nunca responde (celular que dormiu no meio) não prende mais os próximos */
    try {
      const dormiu = Date.now() - visto > SONO; if (dormiu && sair) return;            /* acabou de acordar e já está saindo: não dá tempo de conferir; a cópia do aparelho guarda */
      if ((dormiu || !conferido && !sair) && (!await aindaEu(i, signal) || indo !== eu)) return;
      const m = marca(i, jogo), corpo = { jogo, vida }; base[i] = base[i].length ? [m, ...base[i].slice(0, -1).slice(0, 11), base[i][base[i].length - 1]] : [m];   /* o último da lista é sempre o que o servidor confirmou */
      await api('PUT', '/conta/vaga/' + i, corpo, { signal, ...(sair ? { keepalive: new Blob([JSON.stringify(corpo)]).size < 60000 } : {}) });
      enviado[i] = eu.k; base[i] = [m]; visto = Date.now(); semSalvar = 0; if (avisou) { avisou = false; if (typeof log === 'function') log('✅ O jogo voltou a salvar. Está tudo guardado.', 'gold'); }
    } catch (e) {
      if (e.status === 401) return avisoLogin(); if (indo !== eu) return; const t = Date.now(); semSalvar = semSalvar || t;
      if (!avisou && t - semSalvar > 40e3 && typeof log === 'function') { avisou = true; log('⚠️ O jogo não está conseguindo salvar no servidor. Confira a internet e <b>não troque de aparelho agora</b>: o que você fez está guardado neste aqui.', 'bad'); }
    } finally { clearTimeout(relogio); if (indo === eu) indo = null; }
  }
  /* antes do primeiro envio e depois de dormir: a vaga do servidor ainda é a que este jogo conhece? Se a pessoa jogou em outro lugar depois, este para */
  async function aindaEu(i, signal) {
    const v = (await api('GET', '/conta/eu', null, { signal })).vagas.find(q => q.vaga === i), novo = !conferido;
    if (v && !base[i].includes(marca(i, v.jogo)) && !(novo && veio[i] && v.atualizado - veio[i].quando < SONO)) {   /* a outra tela ainda salvou uma vez enquanto esta abria: segue */
      parado = true; if (typeof Net !== 'undefined' && Net.fora) Net.fora('Este personagem foi jogado em outro lugar depois deste.'); return false; }
    visto = Date.now(); return conferido = true;
  }
  const atual = () => typeof Contas !== 'undefined' ? Contas.slot : 0;
  setInterval(() => { if (typeof running !== 'undefined' && running) { try { save(); } catch (e) { } enviar(atual()); } }, 15000);
  addEventListener('visibilitychange', () => { if (typeof running === 'undefined' || !running) return; if (!document.hidden && Date.now() - visto < SONO) return; try { save(); } catch (e) { } enviar(atual(), document.hidden); });   /* saiu: salva; voltou depois de um tempo: confere */
  addEventListener('pagehide', () => { if (typeof running !== 'undefined' && running) { try { save(); } catch (e) { } enviar(atual(), true); } });

  async function apagar(i) { await api('DELETE', '/conta/vaga/' + i); delete enviado[i]; base[i] = []; veio[i] = null; }
  async function nome(n, vaga) { await api('POST', '/conta/nome', { nome: n, vaga }); }
  async function sair() { if (window.Volta) Volta.esquece(); try { await enviar(atual(), true); await api('POST', '/conta/sair'); } catch (e) { } token = null; set('reino-token', null); set('reino-usuario', null); (window.recarregar || (() => location.reload()))(); }
  function avisoLogin() { token = null; set('reino-token', null); if (typeof log === 'function') log('🔑 Sua sessão acabou. Entre de novo com usuário e senha.', 'bad'); setTimeout(() => (window.recarregar || (() => location.reload()))(), 2500); }
  async function valida() { try { await api('GET', '/conta/valida'); return true; } catch (e) { if (e.status === 401) return false; return null; } }
  return { api, parar() { parado = true; }, get parado() { return parado; }, base: i => base[i] || [], posses: i => posses[i] || [], repoe, entrar, baixar, enviar, apagar, nome, sair, valida, avisoLogin, WS, get logado() { return !!token; }, get token() { return token; }, get usuario() { return usuario; } };
})();
