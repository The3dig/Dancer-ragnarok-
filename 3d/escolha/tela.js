// =====================================================================
//  Tela de escolha do herói (pedido do Rone, 26/12; no jogo desde 27/12). Dois modos:
//   - entrar: os personagens da conta, na forma e com o chapéu de verdade. Tocar no herói (ou em Entrar no jogo): ele comemora e entra;
//   - criar: os seis heróis. Clicar no herói faz ele atacar; do lado ficam a história e as habilidades; passar o mouse na habilidade
//     diz o que ela faz; apertar solta com a animação completa; Vídeo mostra a apresentação; Escolher pede o nome e cria.
//  No celular não existe "passar o mouse": tocar mostra o que faz e solta; tocar e segurar só mostra.
//  O palco (3D) é o palco.js; aqui é só o que a pessoa lê e aperta. Conta, nome e entrada são com o jogo (PAI, ponte.js).
//  Histórias escritas para esta tela, com palavras nossas, sem trecho do livro e sem contar segredo.
// =====================================================================
'use strict';
(() => {
  const LADO = {
    luz: { nome: 'Luz', cor: '#ffe08a', diz: 'Thornox, Lyra e Erya. O que você faz no jogo soma pontos para a Luz.', svg: '<circle cx="12" cy="12" r="4.6"/><path d="M12 1.5l1.5 4h-3zM12 22.5l-1.5-4h3zM1.5 12l4-1.5v3zM22.5 12l-4 1.5v-3zM4.6 4.6l3.9 1.8-2.1 2.1zM19.4 19.4l-3.9-1.8 2.1-2.1zM19.4 4.6l-1.8 3.9-2.1-2.1zM4.6 19.4l1.8-3.9 2.1 2.1z"/>' },
    escuridao: { nome: 'Escuridão', cor: '#cf9dff', diz: 'Kravenox, Seraphyne e Mãe. O que você faz no jogo soma pontos para a Escuridão.', svg: '<path d="M15.5 2.2a10 10 0 1 0 6.3 14.1A8.6 8.6 0 0 1 15.5 2.2z"/>' },
  };
  /* foto: tamanho e lugar do rosto dentro do hexágono. notas: Força, Defesa, Magia, Cura, Agilidade (de 0 a 5) */
  const GENTE = {
    thornox: { lado: 'luz', luz: '#ffc24a', fundo: '#7a5514', notas: [2, 4, 4, 5, 1], foto: [190, -46, -46], hist: 'Irmão de Kravenox e guardião da luz. Quando o reino se partiu, escolheu ficar entre o perigo e quem não podia correr. Aprendeu que proteger pesa mais do que vencer.' },
    lyra: { lado: 'luz', luz: '#84ccff', fundo: '#1d5583', notas: [1, 2, 4, 5, 3], foto: [240, -73, -38], hist: 'A irmã que todos esqueceram. Lyra guarda a última memória da Fonte e lembra pelos que já não conseguem. O canto dela fecha feridas, e as lembranças que solta cortam como cristal.' },
    erya: { lado: 'luz', luz: '#74f0ac', fundo: '#14603f', notas: [1, 3, 5, 4, 3], foto: [240, -73, -48], hist: 'Uma menina de olhos brancos que se lembra de antes de tudo existir. Traz a quinta marca, a da escolha: por onde ela passa abrem portas, e os espíritos vêm quando ela chama.' },
    kravenox: { lado: 'escuridao', luz: '#ff5a3c', fundo: '#7d1712', notas: [5, 3, 1, 2, 3], foto: [180, -40, -42], hist: 'Acordou num cristal negro do Abismo Carmesim, com fome e a memória em pedaços. Só lembra de um irmão estendendo a mão. Todos o temem. Ele aprendeu a perguntar por quê.' },
    seraphyne: { lado: 'escuridao', luz: '#b677ff', fundo: '#48217f', notas: [1, 2, 5, 2, 4], foto: [250, -76, -40], hist: 'A Filha da Essência: armadura negra, cabelo de prata e o Vazio na palma da mão. Anda por portais, quebra o mundo como espelho e ainda procura o que é só dela.' },
    mae: { lado: 'escuridao', luz: '#ffc2d2', fundo: '#7b4458', notas: [5, 4, 1, 4, 2], foto: [250, -78, -40], hist: 'Passou milênios presa no Entre, longe dos filhos. Voltou com a velha lâmina de Auren na mão, e as correntes que a prendiam agora lutam por ela. Ninguém toca no que é seu.' },
  };
  const ORDEM = ['luz', 'escuridao'], NOTAS = ['Força', 'Defesa', 'Magia', 'Cura', 'Agilidade'], FORMAS = [[0, 'Começo'], [3, 'Nível 110'], [10, 'Nível 300']], VAGAS = 3;
  const ANDAR = [['Primeira classe', '1ª classe'], ['Nível 20', 'Nível 20'], ['Nível 40', 'Nível 40'], ['Renascido', 'Renascido']];
  const TIPO = { strike: 'De perto', charge: 'Investida', step: 'Aparece atrás do inimigo', bolt: 'De longe', drain: 'Rouba vida', blast: 'Em área, em cima do inimigo', nova: 'Em área, em volta do herói', buff: 'Deixa mais forte', heal: 'Cura' };
  const { hypot, min, max } = Math, cria = (t, o = {}, ...f) => { const e = Object.assign(document.createElement(t), o); e.append(...f); return e; }, pinta = c => '#' + (c || 0xffffff).toString(16).padStart(6, '0'), clara = c => '#' + [1, 3, 5].map(i => Math.round(255 - (255 - parseInt(c.slice(i, i + 2), 16)) * .5).toString(16).padStart(2, '0')).join('');
  const reduz = matchMedia('(prefers-reduced-motion: reduce)').matches, emPe = matchMedia('(max-aspect-ratio: 5/4)'), retrato = () => emPe.matches;
  let modo = 'criar', faseC = 3, entrando = false, leu = false, heroi = 'kravenox', fase = 3, vaga = 0, D = { vagas: [], conta: '', versao: '' }, aberto = false, andar = 0, mostra = null, fila = null, some = 0, ligado = false, tocou = false, pronto = false;

  // ---------------------------------------------------------------- montar
  const hexa = (h, rotulo, clica) => { const G = GENTE[h], im = cria('img', { src: `arte/formas/${h}/03_foto.webp`, alt: '', draggable: false }), b = cria('button', { type: 'button', onclick: clica }, cria('span', {}, im), rotulo); b.style.setProperty('--fundo', G.fundo); b.style.setProperty('--cor', G.luz); im.style.cssText = `--z:${G.foto[0]}%;--x:${G.foto[1]}%;--y:${G.foto[2]}%`; return b; };
  let alvo = -1;   /* a vaga vazia em que a pessoa tocou */
  const tenho = () => D.vagas.some(Boolean), livreV = () => { if (alvo >= 0 && !D.vagas[alvo]) return alvo; for (let i = 0; i < VAGAS; i++) if (!D.vagas[i]) return i; return -1; }, meu = () => modo === 'entrar' && D.vagas[vaga] || null;
  /* a coluna da esquerda: os seis heróis (criar) ou as três vagas da conta (entrar) */
  function coluna() {
    const H = $('herois'); H.replaceChildren(); H.setAttribute('aria-label', modo === 'entrar' ? 'Seus personagens' : 'Heróis');
    if (modo === 'criar') { for (const l of ORDEM) { const s = cria('section'); s.style.setProperty('--cor', LADO[l].cor); s.append(cria('h3', { textContent: LADO[l].nome })); for (const h in GENTE) if (GENTE[h].lado === l) { const b = hexa(h, cria('em', { textContent: nome(h) }), () => troca(h)); b.dataset.h = h; b.setAttribute('aria-label', nome(h)); s.append(b); } H.append(s); } return; }
    const s = cria('section'); s.style.setProperty('--cor', '#fff'); for (let i = 0; i < VAGAS; i++) { const E = D.vagas[i]; let b; if (E) { b = hexa(E.cls, cria('em', {}, E.nome, cria('small', { textContent: 'nível ' + E.lv })), () => trocaV(i)); b.setAttribute('aria-label', `${E.nome}, ${nome(E.cls)}, nível ${E.lv}`); } else { b = cria('button', { type: 'button', className: 'vazia', onclick: () => { if (entrando) return; alvo = i; muda2('criar'); } }, cria('span', { textContent: '+' }), cria('em', {}, 'Criar', cria('small', { textContent: 'vaga ' + (i + 1) }))); b.setAttribute('aria-label', 'Criar personagem na vaga ' + (i + 1)); } b.dataset.v = i; s.append(b); } H.append(s);
  }
  for (const [f, t] of FORMAS) { const b = cria('button', { type: 'button', textContent: t, onclick: () => muda(f) }); b.dataset.f = f; $('formas').append(b); }
  function nome(h) { return CLASSES[h].name.m || CLASSES[h].name.f; }

  function ficha() {
    const G = GENTE[heroi], L = LADO[G.lado], r = document.documentElement.style, E = meu(); r.setProperty('--luz', G.luz); $('nome').textContent = E ? E.nome : nome(heroi); $('hist').textContent = E ? `${nome(heroi)}, nível ${E.lv}.` : G.hist; $('escolher').replaceChildren(...(E ? ['Entrar no jogo'] : ['Escolher', cria('i', { textContent: ' ' + nome(heroi) })])); $('palco').setAttribute('aria-label', E ? 'Entrar no jogo com ' + E.nome : 'Ver ' + nome(heroi) + ' atacar'); $('video').setAttribute('aria-label', 'Ver o vídeo de ' + nome(heroi)); desarma();
    $('lado').style.setProperty('--cor', L.cor); $('lado').innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${L.svg}</svg>`; $('lado').append(cria('u', { textContent: L.nome })); $('lado').setAttribute('aria-label', 'Lado da ' + L.nome + ': o que é');
    $('notas').replaceChildren(...NOTAS.map((n, i) => { const v = cria('i'); v.style.width = G.notas[i] * 20 + '%'; const d = cria('dd', {}, v); d.setAttribute('aria-label', G.notas[i] + ' de 5'); return cria('div', {}, cria('dt', { textContent: n }), d); }));
    const abas = cria('div', { id: 'abas' }), linhas = ANDAR.map(([t, c], i) => { const s = cria('section', {}, cria('h3', { textContent: c })), a = cria('button', { type: 'button', textContent: c, title: t, onclick: () => abre(i) }); abas.append(a); HABS[heroi].filter(q => (q.tier || 0) === i).forEach((h, k) => s.append(botao(h, k, i))); return s; }); $('habs').replaceChildren(abas, ...linhas); abre(andar);
    for (const b of $('herois').querySelectorAll('button')) b.setAttribute('aria-pressed', modo === 'entrar' ? +b.dataset.v === vaga && !!E : b.dataset.h === heroi);
  }
  function abre(i) { andar = i; const h = $('habs'); [...h.querySelectorAll('section')].forEach((s, j) => s.classList.toggle('vez', j === i)); [...h.querySelectorAll('#abas button')].forEach((b, j) => b.setAttribute('aria-pressed', j === i)); }
  /* ‹ e › passam pelas onze formas do herói; embaixo ficam as três mais procuradas */
  const seta = (d, r) => { const b = cria('button', { type: 'button', className: 'anda', onclick: () => { const f = fase + d; if (f >= 0 && f <= 10) muda(f); } }); b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d < 0 ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'}"/></svg>`; b.setAttribute('aria-label', r); return b; }, antes = seta(-1, 'Forma anterior'), depoisF = seta(1, 'Próxima forma'), nForma = cria('span'); $('forma').append(antes, nForma, depoisF);
  function formas() { nForma.textContent = NOME_FORMA[heroi][fase]; antes.disabled = !fase; depoisF.disabled = fase === 10; for (const b of $('formas').children) b.setAttribute('aria-pressed', +b.dataset.f === fase); }

  // ---------------------------------------------------------------- a habilidade: passar por cima lê, apertar solta
  function botao(s, col, lin) {
    const b = cria('button', { type: 'button', className: s.soberano ? 'fim' : '' }, cria('i')); b.dataset.s = s.id; b.firstChild.style.cssText = `background-image:url(${new URL(`escolha/hab/${heroi}.webp`, document.baseURI)});background-position:${col * 25}% ${lin * 100 / 3}%`; b.style.setProperty('--k', pinta(s.color)); b.setAttribute('aria-label', s.name + ': ' + s.desc);
    let t0 = 0, x0 = 0, y0 = 0, segura = 0, dedo = false;
    b.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') le(s, b); }); b.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') larga(140); });
    b.addEventListener('focus', () => { if (b.matches(':focus-visible')) le(s, b); }); b.addEventListener('blur', () => larga(200));
    b.addEventListener('pointerdown', e => { acorda(); dedo = e.pointerType !== 'mouse'; t0 = performance.now(); x0 = e.clientX; y0 = e.clientY; if (dedo) { le(s, b); clearTimeout(segura); segura = setTimeout(() => { t0 = -1; }, 380); } });
    b.addEventListener('pointerup', e => { clearTimeout(segura); if (dedo && t0 < 0) larga(3500); }); b.addEventListener('pointercancel', () => { clearTimeout(segura); t0 = -1; larga(900); });
    b.addEventListener('click', e => { if (e.detail && dedo && (t0 < 0 || hypot(e.clientX - x0, e.clientY - y0) > 24)) return; aperta(s, b); }); b.addEventListener('contextmenu', e => e.preventDefault()); return b;
  }
  function le(s, b) { leu = true; clearTimeout(some); mostra = s.id; for (const q of document.querySelectorAll('#habs .le')) q.classList.remove('le'); if (b) b.classList.add('le'); fala(s.name, s.desc, [TIPO[s.type], s.soberano ? 'nível 300' : 'nível ' + s.lv, s.sp + ' de SP', 'recarga ' + String(s.cd).replace('.', ',') + ' s'].join(' · '), pinta(s.color), b); }
  function fala(n, d, m, cor, perto) {
    const f = $('fala'), r = f.style, dedo = TOUCH || retrato(), w = innerWidth, h = innerHeight; $('fNome').textContent = n; $('fDiz').textContent = d; $('fMais').textContent = m || ''; $('fMais').hidden = !m; r.setProperty('--k', cor || '#fff'); r.setProperty('--k2', clara(cor || '#ffffff')); f.classList.toggle('lugar', dedo); $('ficha').classList.toggle('lendo', dedo);
    if (dedo) { const q = $('hist').getBoundingClientRect(); r.setProperty('--fl', q.width + 'px'); r.setProperty('--fx', q.left + 'px'); r.setProperty('--fy', q.top + 'px'); }
    else { const q = (perto || $('lado')).getBoundingClientRect(), x1 = (perto ? $('habs') : $('ficha')).getBoundingClientRect().left - 18, l = min(370, x1 - campo().x0 - 8); r.setProperty('--fl', l + 'px'); r.setProperty('--fx', '0px'); const c = f.getBoundingClientRect(); r.setProperty('--fx', x1 - c.width + 'px'); r.setProperty('--fy', max(10, min(h - c.height - 10, q.top + q.height / 2 - c.height / 2)) + 'px'); }
    f.classList.add('on');
  }
  function larga(ms = 0) { clearTimeout(some); some = setTimeout(() => { mostra = null; $('fala').classList.remove('on'); $('ficha').classList.remove('lendo'); for (const q of document.querySelectorAll('#habs .le')) q.classList.remove('le'); }, ms); }
  let someA = 0; function aviso(t, ms = 5000) { const a = $('aviso'), A = campo(); clearTimeout(someA); if (!t) { a.classList.remove('on'); return; } a.textContent = t; a.style.setProperty('--ax', (A.x0 + A.x1) / 2 + 'px'); a.style.setProperty('--al', min(400, A.x1 - A.x0 - 12) + 'px'); a.style.setProperty('--ab', innerHeight - $('formas').getBoundingClientRect().top + 10 + 'px'); a.classList.add('on'); someA = setTimeout(() => a.classList.remove('on'), ms); }
  function aperta(s, b) { acorda(); aoChegar = null; le(s, b); aviso(); if (PalcoVivo.trocando) { fila = s.id; return; } fila = null; PalcoVivo.usa(s.id); }
  const marca = id => { for (const q of document.querySelectorAll('#habs button.solta')) q.classList.remove('solta'); const b = id && document.querySelector(`#habs button[data-s="${CSS.escape(id)}"]`); if (b) b.classList.add('solta'); };

  // ---------------------------------------------------------------- trocar de herói e de aparência
  /* apertou Vídeo, Escolher ou uma habilidade com o herói ainda chegando: faz assim que ele pisar no palco. Sem nada pedido, ele ataca */
  let aoChegar = null; function chegou() { if (modo === 'entrar' && !aoChegar) return; if (aoChegar) { const f = aoChegar; aoChegar = null; f(); } else if (fila) { const f = fila; fila = null; PalcoVivo.usa(f); } else if (!reduz) PalcoVivo.ataca(); }
  function troca(h) { acorda(); if (entrando) return; if (h === heroi && pronto) { toque(); return; } heroi = h; fila = aoChegar = null; fase = fase === 10 && soberano ? 3 : fase; soberano = false; marca(); larga(); ficha(); formas(); PalcoVivo.entra(h, fase, { depois: chegou }); }
  /* outro personagem da conta: a forma e o chapéu são os dele. Tocar em quem já está no palco entra com ele */
  function trocaV(i) { acorda(); if (entrando) return; const E = D.vagas[i]; if (!E) return; if (i === vaga && pronto && modo === 'entrar') { toque(); return; } vaga = i; heroi = E.cls; fase = E.fase; fila = aoChegar = null; soberano = false; marca(); larga(); aviso(); PalcoVivo.chapeu = E.chapeu; ficha(); formas(); PalcoVivo.entra(heroi, fase, { depois: chegou }); }
  function muda(f) { acorda(); soberano = false; if (f === fase) return; fase = f; marca(); larga(); formas(); PalcoVivo.entra(heroi, f, { depois: chegou }); }
  let soberano = false;
  /* clicar no herói: na criação ele ataca; com o personagem que a pessoa já tem, ele comemora e entra no jogo */
  function toque() { if (modo === 'entrar') entrar(); else PalcoVivo.ataca(); }
  /* 27/12: comemora, faz o som dele e entra. Tocar de novo entra na hora, sem esperar a comemoração */
  let jaVai = null, tardou = 0, faltou = 0;   /* internet lenta: o herói não chegou em 1,8 s, entra sem a comemoração */
  function entrar() { acorda(); if (entrando) { if (jaVai) jaVai(); return; } const E = meu(); if (!E) return; if (PalcoVivo.trocando || !pronto) { aoChegar = entrar; clearTimeout(tardou); tardou = setTimeout(() => { if (aoChegar !== entrar || entrando) return; aoChegar = null; entrando = true; larga(); aviso(); cobre(() => PAI.entra(E.i)); }, 1800); return; } clearTimeout(tardou); aoChegar = null; entrando = true; larga(); aviso(); document.body.classList.add('indo'); PalcoVivo.festeja(() => voz(heroi)); let foi = false; const ir = () => { if (foi) return; foi = true; jaVai = null; cobre(() => PAI.entra(E.i)); }; setTimeout(() => { jaVai = ir; }, 350); setTimeout(ir, 2300); }
  /* a cortina "Entrando no reino": quando ela fecha, o jogo assume (o carregamento dele prende o aparelho por um instante) */
  function cobre(depois) { const E = $('espera'), B = $('eBarra'); $('eTexto').textContent = 'Entrando no reino'; B.style.transition = 'none'; B.style.width = '6%'; E.classList.remove('foi'); setTimeout(() => { B.style.transition = 'width 2.4s'; B.style.width = '92%'; }, 60); setTimeout(depois, 640); }
  function muda2(m) { acorda(); if (m === modo || entrando || m === 'entrar' && !tenho()) return; if (modo === 'criar') faseC = fase; modo = m; const E = meu() || modo === 'entrar' && D.vagas.find(Boolean); if (E) vaga = E.i; const h = E ? E.cls : heroi, f = E ? E.fase : faseC, igual = h === heroi && f === fase && (PalcoVivo.chapeu || null) === (E && E.chapeu || null); heroi = h; fase = f; PalcoVivo.chapeu = E ? E.chapeu : null; cabeca(); fila = aoChegar = null; soberano = false; marca(); larga(); aviso(); coluna(); ficha(); formas(); mede(); if (igual) chegou(); else PalcoVivo.entra(heroi, fase, { depois: chegou }); dica(); }
  function cabeca() { document.body.classList.toggle('entrar', modo === 'entrar'); document.body.classList.toggle('sozinho', !tenho()); for (const b of $('modo').children) b.setAttribute('aria-pressed', b.dataset.m === modo); document.querySelector('#topo h1').textContent = modo === 'entrar' ? 'Seus personagens' : 'Criar novo personagem'; $('usuario').textContent = D.conta || ''; $('versao').textContent = D.versao || ''; }
  const dica = () => { if (modo === 'entrar') aviso(TOUCH ? 'Toque no personagem para entrar com ele' : 'Clique no personagem para entrar com ele', 4600); else if (livreV() < 0) aviso('Suas 3 vagas estão ocupadas. Dá para ver os heróis, mas para criar outro é preciso apagar um personagem.', 6000); };
  for (const b of $('modo').children) b.onclick = () => muda2(b.dataset.m);
  /* o som que ele faz ao ser escolhido. O primeiro toque da pessoa ainda pode estar ligando o som do aparelho: tenta de novo por até 3 s */
  let vozN = 0; function voz(h) { const v = ++vozN, t0 = performance.now(), tenta = () => { if (v !== vozN || !ligado || h !== heroi || Filme.on) return; if (Som.toca('voz_' + h, { vol: 1.2, dono: 1, treme: .03, folga: .6, pri: .5, eco: .5 })) return; if (performance.now() - t0 < 3000) setTimeout(tenta, 90); }; tenta(); }
  $('escolher').onclick = () => { if (modo === 'entrar') { entrar(); return; } acorda(); if (PalcoVivo.trocando || !pronto) { aoChegar = $('escolher').onclick; clearTimeout(tardou); tardou = setTimeout(() => { if (aoChegar !== $('escolher').onclick || modo !== 'criar' || entrando) return; aoChegar = null; if (livreV() < 0) dica(); else batiza(); }, 1800); return; } clearTimeout(tardou); aoChegar = null; marca(); larga(); PalcoVivo.festeja(() => voz(heroi)); if (livreV() < 0) { dica(); return; } aviso(); clearTimeout(batT); batT = setTimeout(batiza, 1250); };

  // ---------------------------------------------------------------- o nome do personagem novo: o servidor confere se está livre, como antes
  let batT = 0, conferindo = false; const bat = $('batismo'), erroB = t => { $('bErro').textContent = t || ''; $('apelido').classList.toggle('err', !!t); };
  function batiza() { if (modo !== 'criar' || Filme.on || entrando) return; bat.hidden = false; bat.querySelector('label').textContent = `Seu herói: ${nome(heroi)}. Como vai se chamar?`; erroB(); document.body.classList.add('batizando'); PAI.digitando(true); $('apelido').focus({ preventScroll: true }); }
  function fechaB() { clearTimeout(batT); if (bat.hidden) return; bat.hidden = true; $('apelido').blur(); document.body.classList.remove('batizando'); PAI.digitando(false); scrollTo(0, 0); mede(); }
  $('desiste').onclick = () => { if (!conferindo) fechaB(); };
  bat.addEventListener('submit', async e => {
    e.preventDefault(); if (conferindo || entrando) return; const v = $('apelido').value.trim().replace(/\s+/g, ' ').slice(0, 16); if (v.length < 2) { erroB('Escreva o apelido, com pelo menos 2 letras.'); $('apelido').focus({ preventScroll: true }); return; }
    const i = livreV(), h = heroi, b = $('comecar'); if (i < 0) { fechaB(); dica(); return; } conferindo = true; erroB(); b.disabled = true; b.textContent = 'Conferindo…'; let r; try { r = await PAI.nome(v, i); } catch (er) { r = er && er.message || 'Não deu para conferir o nome. Tente de novo.'; } conferindo = false; b.disabled = false; b.textContent = 'Começar';
    if (r !== true) { erroB(typeof r === 'string' && r || `"${v}" já existe. Escolha outro.`); $('apelido').select(); return; }
    fechaB(); entrando = true; document.body.classList.add('indo'); cobre(() => PAI.comeca(h, v, i));
  });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !conferindo) fechaB(); });

  // ---------------------------------------------------------------- a conta: apagar (dois toques), sair, voltar
  let armado = false, armT = 0; function desarma() { armado = false; clearTimeout(armT); $('apagar').textContent = 'Apagar personagem'; $('apagar').classList.remove('arma'); }
  $('apagar').onclick = async () => { const E = meu(); if (!E || entrando) return; acorda(); PAI.clique(); if (!armado) { armado = true; $('apagar').textContent = 'Toque de novo para apagar ' + E.nome; $('apagar').classList.add('arma'); armT = setTimeout(desarma, 4000); return; }
    desarma(); entrando = true; $('apagar').textContent = 'Apagando…'; let r; try { r = await PAI.apaga(E.i); } catch (er) { r = er && er.message || 'erro'; } entrando = false; desarma(); if (typeof r === 'string') { aviso('Não deu para apagar: ' + r, 6000); return; }
    D.vagas = r; const q = r.find(Boolean); if (!q) { modo = 'entrar'; muda2('criar'); aviso(E.nome + ' foi apagado.', 4000); return; } vaga = -1; coluna(); trocaV(q.i); aviso(E.nome + ' foi apagado.', 4000); };
  $('sair').onclick = () => { if (entrando) return; $('sair').disabled = true; $('sair').textContent = 'Saindo…'; PAI.sair(); };
  $('jogos').onclick = () => { PAI.clique(); PAI.jogos(); };
  $('volta').onclick = () => { if (entrando) return; acorda(); PAI.clique(); fechaB(); if (modo === 'criar' && tenho()) muda2('entrar'); else PAI.volta(); };
  $('lado').onclick = () => { acorda(); const L = LADO[GENTE[heroi].lado]; clearTimeout(some); fala('Lado da ' + L.nome, L.diz + ' Os dois lados jogam juntos e se enfrentam numa batalha a cada duas semanas, domingo às 20h.', '', L.cor); larga(7000); };

  // ---------------------------------------------------------------- o vídeo do personagem (filme.js): abre pelo botão de baixo
  let faseV = 3; const caixa = $('filme'), abreV = () => { acorda(); if (PalcoVivo.trocando || !pronto) { aoChegar = abreV; return; } aoChegar = null; if (!Filme.on) faseV = fase; fila = null; marca(); larga(); aviso(); caixa.hidden = false; caixa.className = ''; $('vLeg').className = ''; $('vNome').textContent = nome(heroi); $('vForma').textContent = NOME_FORMA[heroi][10]; $('vPreto').className = 'on'; document.body.classList.add('filmando'); fechaB(); Filme.comeca(heroi); PAI.musica(Filme.FILME[heroi].musica); $('vFecha').focus({ preventScroll: true }); };
  const fechaV = () => { if (!Filme.on) return; Filme.sai(faseV); caixa.hidden = true; document.body.classList.remove('filmando'); PAI.musica('t_reino'); mede(); $('video').focus({ preventScroll: true }); };
  $('video').onclick = abreV; $('vNovo').onclick = abreV; $('vVolta').onclick = $('vFecha').onclick = fechaV; addEventListener('keydown', e => { if (e.key === 'Escape') fechaV(); });
  let trocaL = 0; function filme(v) { if (v.fala !== undefined) { const l = $('vLeg'); clearTimeout(trocaL); l.classList.remove('on'); if (v.fala) trocaL = setTimeout(() => { l.textContent = v.fala; l.classList.add('on'); }, 260); } if (v.preto !== undefined) $('vPreto').classList.toggle('on', v.preto); if (v.espera !== undefined) $('vPreto').classList.toggle('demora', v.espera); if (v.espera) $('vPreto').classList.add('on'); if (v.nome) caixa.classList.add('fim'); }

  // ---------------------------------------------------------------- o palco: clicar ataca, arrastar gira, o herói olha para o ponteiro
  const pal = $('palco'); let peg = null;
  pal.addEventListener('pointerdown', e => { acorda(); peg = { id: e.pointerId, x: e.clientX, y: e.clientY, ux: e.clientX, t: performance.now(), v: 0, foi: false }; try { pal.setPointerCapture(e.pointerId); } catch (_) { } });
  pal.addEventListener('pointermove', e => { const A = campo(); PalcoVivo.olha((e.clientX - (A.x0 + A.x1) / 2) / ((A.x1 - A.x0) / 2), (e.clientY - (A.y0 + A.y1) / 2) / ((A.y1 - A.y0) / 2)); if (peg && peg.id === e.pointerId) { const d = e.clientX - peg.ux, n = performance.now(); if (!peg.foi && hypot(e.clientX - peg.x, e.clientY - peg.y) > 9) { peg.foi = true; PalcoVivo.pega = true; } if (peg.foi) { PalcoVivo.gira(-d * .009); peg.v = lerp(peg.v, -d * .009 / max(.008, (n - peg.t) / 1000), .4); } peg.ux = e.clientX; peg.t = n; } else if (e.pointerType === 'mouse') { const q = PalcoVivo.toca(e.clientX, e.clientY); pal.classList.toggle('alvo', q); PalcoVivo.aponta(q); } });
  const solta = e => { if (!peg || peg.id !== e.pointerId) return; const p = peg; peg = null; PalcoVivo.pega = false; if (p.foi) { PalcoVivo.solta(performance.now() - p.t < 90 ? clamp(p.v, -7, 7) : 0); return; } if (e.type === 'pointerup' && PalcoVivo.toca(e.clientX, e.clientY)) { aviso(); marca(); toque(); } };
  pal.addEventListener('pointerup', solta); pal.addEventListener('pointercancel', solta); pal.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') { PalcoVivo.aponta(false); PalcoVivo.olha(0, 0); } });
  pal.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); acorda(); marca(); toque(); } });

  // ---------------------------------------------------------------- medidas: o pedaço livre da tela é o palco
  let livre = null; const campo = () => livre || (livre = conta());
  function conta() { const w = innerWidth, h = innerHeight, H = $('herois').getBoundingClientRect(), F = $('ficha').getBoundingClientRect(), E = $(modo === 'entrar' ? 'escolher' : 'formas').getBoundingClientRect(); return retrato() ? { x0: 8, x1: w - 8, y0: H.bottom + 6, y1: E.top - 2 } : { x0: H.right + 6, x1: F.left + 32, y0: h > 560 ? h * .11 : max(8, h * .06), y1: E.top + (E.height * .2) }; }
  function mede() { livre = null; DPR = min(devicePixelRatio || 1, 2, Math.sqrt(TETO / (innerWidth * innerHeight))); PalcoVivo.mede(); PalcoVivo.area(campo()); }
  let TETO = (TOUCH ? 2.6e6 : 4.2e6) * (MODO_LEVE ? .4 : 1); addEventListener('resize', () => { larga(); aviso(); mede(); }); /* gira o aparelho com o vídeo aberto: a câmera do vídeo se acerta sozinha */ if (window.ResizeObserver) { const ro = new ResizeObserver(() => mede()); ro.observe($('ficha')); ro.observe($('herois')); }

  // ---------------------------------------------------------------- som: os efeitos começam no primeiro toque (o navegador só deixa assim); a música é a do jogo, que já está tocando
  function acorda() { if (tocou) { if (ligado) Som.liga(); return; } tocou = true; som(true); }
  function som(v) { ligado = v; $('som').setAttribute('aria-pressed', v); $('som').setAttribute('aria-label', v ? 'Desligar o som' : 'Ligar o som'); mudo = v ? 0 : 1; PAI.volume(v); try { Audio8.init(); if (v) Som.liga(); } catch (e) { console.warn(e); } }
  $('som').onclick = () => { tocou = true; som(!ligado); };

  // ---------------------------------------------------------------- andar: um quadro por vez; aparelho lento perde nitidez, não movimento
  PalcoVivo.ouve({
    golpe: g => marca(g.s && g.s.id), filme, fase: f => { if (!Filme.on && f !== fase) { fase = f; soberano = f === 10; formas(); } },
    fim: () => { if (Filme.on) return; marca(); if (mostra && TOUCH) larga(2600); if (!adiantou) { adiantou = heroi; } },
    carrega: v => { $('palco').classList.toggle('carrega', v); if (v && aberto) aviso('Chamando ' + (meu() ? meu().nome : nome(heroi)) + '…', 1600); if (!v && !pronto) { pronto = true; PalcoVivo.prepara(); mostra1(); setTimeout(() => { if (modo === 'entrar') { if (!mexeu) dica(); return; } if (!mostra && !mexeu) { aviso(TOUCH ? 'Toque no herói para ele atacar' : 'Clique no herói para ele atacar', 4600); setTimeout(() => { if (!mostra && !leu && modo === 'criar') aviso(TOUCH ? 'Toque numa habilidade para soltar. Segure para só ler o que faz.' : 'Passe o mouse numa habilidade para ler o que faz. Clique para soltar.', 6000); }, 5200); } }, D.aviso ? 6500 : 2600); } },
    /* o modelo não chegou em 14 s: tenta mais duas vezes e, se não der, o jogo abre a tela simples */
    semcorpo: () => { if (entrando) return; if (++faltou > 2) return PAI.falhou('o modelo do herói não chegou'); aviso('A internet está lenta. Chamando o herói de novo…', 5000); setTimeout(() => PalcoVivo.entra(heroi, fase, { depois: chegou }), 60); },
  });
  let mexeu = false; addEventListener('click', () => { mexeu = true; }, true);
  let adiantou = null, ant = performance.now(), sT = 0, sN = 0, nivel = 0, amb = 0, conferiu = 0;
  function quadro(n) {
    if (window.ACABOU) return; requestAnimationFrame(quadro); const dt = min(.05, max(.001, (n - ant) / 1000)), real = n - ant; ant = n; if (document.hidden) return; if (reduz) TREMOR = 0;
    if (typeof Controle !== 'undefined') { running = false; try { Controle.update(dt); } catch (e) { } running = true; }   /* controle de videogame: escolhe os botões daqui, como nas telas do jogo */
    PalcoVivo.quadro(dt); if (adiantou && !PalcoVivo.trocando) { if (adiantou === heroi && !Filme.on && modo === 'criar') for (const f of [10, 0]) if (f !== fase) PalcoVivo.adianta(heroi, f); adiantou = null; }
    if (ligado && (amb -= dt) < 0) { amb = .25; try { Som.ambiente('topo'); } catch (e) { } }
    if (pronto && conferiu < 3 && ++conferiu === 3) { const e = renderer.getContext().getError(); if (e) { PalcoVivo.brilho(false); console.warn('brilho desligado', e); } }
    if (pronto && real < 400 && !window.CONFERE_SHADER) { sT += real; if (++sN >= 70) { const m = sT / sN; sT = sN = 0; if (m > 27 && nivel < 4) { nivel++; if (nivel < 3) { TETO *= .62; mede(); } else if (nivel === 3) PalcoVivo.brilho(false); else sun.castShadow = false; } } }
  }
  document.addEventListener('visibilitychange', () => { ant = performance.now(); try { if (Som.abafa) Som.abafa(document.hidden); } catch (e) { } });
  // ---------------------------------------------------------------- o jogo chama: abre com os personagens da conta, e avisa quando acabou
  /* a cortina sai quando o herói chega ou, com internet lenta, em 2,5 s: os botões já funcionam enquanto ele não vem */
  function mostra1() { if (aberto) return; aberto = true; window.PRONTA = true; $('eBarra').style.width = '100%'; setTimeout(() => { if (!entrando) $('espera').classList.add('foi'); }, 120); PAI.pronta(); if (D.aviso) aviso(D.aviso, 6000); }
  function area(a) { if (!a) return; const r = document.documentElement.style; for (const k of ['L', 'R', 'T', 'B']) r.setProperty('--s' + k, (a[k] || 0) + 'px'); mede(); }
  function abreTela(d) {
    D = d; const E = d.modo === 'entrar' && (D.vagas[d.ultima] || D.vagas.find(Boolean)) || null; modo = E ? 'entrar' : 'criar'; if (E) { vaga = E.i; heroi = E.cls; fase = E.fase; PalcoVivo.chapeu = E.chapeu; } else { fase = faseC; PalcoVivo.chapeu = null; }
    $('eBarra').style.width = '84%'; $('eTexto').textContent = 'Chamando ' + (E ? E.nome : nome(heroi)); cabeca(); coluna(); ficha(); formas(); area(d.area || {}); mede(); if (MODO_LEVE) { nivel = 3; PalcoVivo.brilho(false); }
    ant = performance.now(); PalcoVivo.entra(heroi, fase, { depois: chegou, pausa: .9 }); requestAnimationFrame(quadro); setTimeout(mostra1, 2500);
  }
  /* o jogo assumiu: para de desenhar e devolve a memória de vídeo e o som */
  function fim() { if (window.ACABOU) return; window.ACABOU = true; try { renderer.dispose(); renderer.forceContextLoss(); } catch (e) { } try { if (Audio8.ctx) Audio8.ctx.close(); } catch (e) { } }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (aberto) mede(); });
  window.Tela = { troca, trocaV, muda, muda2, entrar, aperta: id => { const b = document.querySelector(`#habs button[data-s="${CSS.escape(id)}"]`); aperta(HABS[heroi].find(s => s.id === id), b); }, get estado() { return { heroi, fase, mostra, fila, nivel, modo, vaga, entrando }; } };
  if (PAI) PAI.chegou({ abre: abreTela, area, fim });
})();
