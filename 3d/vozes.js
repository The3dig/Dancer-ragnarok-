// =====================================================================
//  📖 As vozes do livro (25/12): em cada Capítulo mora agora um personagem do livro II, com quatro missões e as falas dele.
//    I Aster (cap. 11) · II A Velha do Templo (cap. 16) · III O Bibliotecário (caps. 21, 22 e 26) · IV A Mulher sem Rosto, da Cidade
//    dos Nomes (cap. 27) · V Liora, a menina que lembrava (cap. 33)
//  O que está entre aspas ou em itálico é do livro (conferido por scripts/teste/vozes_livro.py). As missões, as páginas e os prêmios
//  foram criados para o jogo, não estão no livro. A quarta missão de cada um dá uma Página do Fim; as cinco, com a Cronista Ilda, fecham o livro.
//  O corpo deles fica em povo3d.js, a figura da conversa em arte/falas (a mesma dos outros jogos do Rone).
// =====================================================================
'use strict';
const Vozes = (() => {
  if (typeof Capitulos === 'undefined' || typeof Quests === 'undefined' || !Quests.junta) return null;
  const SALAS = Capitulos.SALAS, R = SALAS[0].M.r, sala = k => SALAS.find(S => S.C.k === k), px = n => Math.round((typeof xpNeed === 'function' ? xpNeed(Math.min(n, 298)) : 3e7) * .22);
  if (!ITEMS.pagina_fim) ITEMS.pagina_fim = { name: 'Página do Fim', ic: '📜', desc: 'Uma das cinco páginas arrancadas da Biblioteca do Fim. A Cronista Ilda, no Limiar, sabe juntar todas.', rar: 4, img: (window.GAME_BASE || '') + 'arte/icones/an_pergaminho.webp' };
  /* uma missão de "ande e ache": três lugares do Capítulo, cada um com um pedaço da história */
  const acha = (k, textos) => textos.map(([label, txt]) => ({ reach: [0, -9999, 4.5], label, acha: txt }));
  const VOZ = {
    cprisao: { nome: 'Aster', ref: 'Livro II, cap. 11', fala: [
      '"O lugar onde sua mãe está é chamado de Entre."<br>Entre o quê? "Entre tudo."', '"Depois que você tocou nos Devoradores, todos os mundos perceberam sua presença. Agora eles sabem que você existe."'], q: [
      { t: 'Entre tudo', txt: '<i>"Não pertence ao Primeiro Mundo. Não pertence ao Reino da Escolha. Não pertence ao Abismo Carmesim."</i> Aster conhece este lugar e sabe que ninguém sai dele com as correntes acordadas. Abra caminho.', m: { elo: 50, prisioneiro: 50 } },
      { t: 'Um mapa sem continentes', txt: 'O mapa de Aster se partiu na chegada. <i>"Suas regiões não eram continentes, mas dimensões."</i> Ache os três pedaços que ficaram presos nas correntes.', acha: [
        ['Ache o pedaço do Primeiro Mundo', 'No primeiro pedaço do mapa há uma cidade com estrelas artificiais. Alguém escreveu na beirada, com letra apressada:<br><br><i>"Quando existe entre realidades, sim."</i>'],
        ['Ache o pedaço do Abismo', 'O segundo pedaço está quente. No lugar do Abismo Carmesim o papel ficou preto, e no meio do preto há uma porta desenhada.<br><br><i>"O Entre não possui coordenadas."</i>'],
        ['Ache o pedaço vazio', 'No terceiro pedaço não há nada desenhado. É a região vazia que Aster mostrou aos irmãos.<br><br><i>"Entre tudo."</i>']] },
      { t: 'Quando ela chamar', txt: 'Como achar alguém num lugar que muda de lugar? <i>"Ela encontra vocês." "E como saberemos?" "Quando ela chamar."</i> As Vozes Presas e as Sentinelas abafam o chamado. Cale as que não são dela.', m: { sussurro: 60, sentinela: 40 } },
      { t: 'O primeiro filho', txt: '<i>"Ele foi o primeiro." "Então por que nunca ouvimos falar dele?" "Porque ele não nasceu como vocês."</i> A sombra dele ronda este Capítulo, com quatro braços e seis asas. Derrube a Sombra de Seis Asas.', chefe: 2, lore: 'A sombra se desfaz em correntes, e uma voz de mulher atravessa o Entre, muito perto:<br><br><i>"Então ele é a morte?"<br>"Não. Ele é a vontade de nunca morrer."</i><br><br>No chão ficou uma página que não estava aqui antes. <b>Guarde a Página do Fim.</b>' }] },
    cespinhos: { nome: 'A Velha do Templo', ref: 'Livro II, cap. 16', fala: [
      '"Finalmente."<br>Finalmente o quê? "Você voltou." Eu nunca estive aqui. "Não nesta vida."', '"Demorou mais do que esperávamos." Esperavam? "Há quatrocentos e vinte e sete anos."'], q: [
      { t: 'Não nesta vida', txt: '<i>"Eu nunca estive aqui." "Este você, não. Mas aquele que vive dentro de você esteve."</i> A cidade inteira se ajoelha, e o que se ajoelha há tempo demais esquece como levantar. Derrube as estátuas que piscam e os devotos que não aceitam ir embora.', m: { estatua: 50, devoto: 50 } },
      { t: 'As pinturas do templo', txt: 'As paredes do templo contavam uma história, e alguém levou as pinturas para a montanha. Ache as três que faltam.', acha: [
        ['Ache a primeira pintura', '<i>"A primeira mostrava uma criança sozinha."</i><br><br>Na pedra, a criança olha para fora do quadro, como quem espera que alguém chegue.'],
        ['Ache a terceira pintura', '<i>"A terceira pintura mostrava quatro figuras: uma feita de luz, outra de sombra, uma terceira segurando uma marca, e uma criança no centro."</i>'],
        ['Ache a quarta pintura', 'A criança está diante de uma porta, e do outro lado há uma figura enorme.<br><br><i>"Mas a figura não parecia ameaçadora. Parecia triste."</i>']] },
      { t: 'A pergunta errada', txt: '<i>"Então quem criou o Primeiro?" "Essa é a pergunta errada." "Qual é a certa?" "Quem ensinou o Primeiro a existir?"</i> Os Guardas do Templo matam quem faz perguntas. Tire-os do caminho.', m: { guardatemplo: 60, espinho: 40 } },
      { t: 'A última linha', txt: 'No altar havia um livro. <i>"Não era grande, não tinha joias, não parecia importante."</i> O Guardião do Livro Vazio não deixa ninguém ler a última linha. Derrube-o.', chefe: 2, lore: 'O livro se abre sozinho, e as palavras aparecem uma a uma:<br><br><i>"Quando o portador da sombra retornar, a cidade despertará."<br>"Quando a luz caminhar ao lado dele, a prisão será quebrada."<br>"Quando a Escolha aceitar a Origem, o ciclo terminará."</i><br><br>A última linha continua em branco. A velha arranca a página e a entrega a você. <b>Guarde a Página do Fim.</b>' }] },
    cbiblio: { nome: 'O Bibliotecário', ref: 'Livro II, caps. 21, 22 e 26', fala: [
      '"O Bibliotecário." Isso é um título. "Para alguns." E seu nome? "Eu já tive muitos."', '"Toda história precisa de alguém que a escreva."'], q: [
      { t: 'Eu já tive muitos', txt: 'Os livros aprenderam a voar para fugir de quem os lê, e os leitores viraram tinta. <i>"Todos os nomes são escolhas"</i>, diz ele, e alguns livros escolheram morder.', m: { livro: 50, tinta: 50 } },
      { t: 'Dois livros lado a lado', txt: '<i>"Não toque. Ainda não."</i> Três livros saíram da estante sem ninguém pedir. Ache os três antes que terminem de se escrever.', acha: [
        ['Ache o livro de Kravenox', 'Na capa, uma palavra só: <i>KRAVENOX.</i><br><br><i>"Cada página mostrava uma versão diferente de Kravenox: rei, monstro, salvador, tirano, pai, filho, vítima, carrasco."</i>'],
        ['Ache o livro de Thornox', 'Na capa, uma palavra só: <i>THORNOX.</i><br><br>Alguém escreveu uma palavra na primeira página e depois a riscou. Por cima do risco, com outra letra, está escrito <i>ESCOLHA.</i>'],
        ['Ache o livro sem nome', 'A capa está em branco. Você abre, e a primeira frase é o que você acabou de fazer.<br><br>O livro se fecha sozinho.']] },
      { t: 'Uma história precisa de limites', txt: '<i>"Uma história precisa de limites." "Não. Uma prisão precisa de limites."</i> As páginas rasgadas voltaram atrás de quem as rasgou, e os guardas do corredor fecham as portas. Abra a biblioteca.', m: { pagina: 60, corredor: 40 } },
      { t: 'Cansei de assistir', txt: '<i>"Você não vai lutar?" "Não." "Por quê?" "Porque esta batalha não é minha."</i> Desta vez ele mudou de ideia: o Escriba de Tinta está reescrevendo o fim. Derrube-o.', chefe: 2, lore: '<i>"Traidor"</i>, escreve o Escriba, com a última tinta que tem.<br><br>O Bibliotecário levanta os olhos.<br><br><i>"Não. Apenas cansei de assistir."</i><br><br>Ele tira uma página do próprio livro e a dobra na sua mão. <b>Guarde a Página do Fim.</b>' }] },
    cestrada: { nome: 'A Mulher sem Rosto', ref: 'Livro II, cap. 27', fala: [
      '"Visitantes."<br>"Qual é o seu nome?" Ela escreve a resposta num livro.', '"Aqui vocês descobrem quem podem ser."'], q: [
      { t: 'Visitantes', txt: 'Esta é a Cidade dos Nomes, <i>"o lugar onde todos descobrem quem são"</i>. Quem não aguentou a resposta ficou na estrada, sem rosto. Leve-os de volta para dentro do espelho.', m: { semrosto: 50, espelho: 50 } },
      { t: 'Então ficamos todos', txt: 'Há portas soltas na estrada, sem parede e sem casa, e todas pedem a mesma coisa. Ache as três e responda como os irmãos responderam.', acha: [
        ['Ache a primeira porta', 'Na madeira está escrito:<br><br><i>PARA CONTINUAR, UM DE VOCÊS PRECISA FICAR.</i>'],
        ['Ache a segunda porta', 'Uma voz sai de trás da porta: <i>"Então ninguém passará."</i><br><br>E você se lembra do que o Kravenox disse: <i>"Ótimo."</i>'],
        ['Ache a terceira porta', '<i>"Então ficamos todos."</i><br><br>A porta pensa um pouco. Depois some, como se nunca tivesse estado ali, e a estrada brilha debaixo dos seus pés.']] },
      { t: 'Toda escolha é uma armadilha', txt: '<i>"Parece uma armadilha." "É." "Você admite?" "Claro." "Por quê?" "Porque toda escolha é uma armadilha."</i> E <i>"algumas armadilhas precisam ser atravessadas"</i>. Atravesse as estrelas que caem e os vigias das torres.', m: { estrela: 60, vigia: 40 } },
      { t: 'Kravenox, o Último', txt: 'Na praça há uma estátua do Rei do Último Mundo. <i>"Porque ele foi o primeiro a chegar"</i>, diz ela. A estátua levantou. Derrube-a e veja o que tem dentro.', chefe: 2, lore: 'A pedra se parte. Por dentro não havia pedra: havia um livro.<br><br><i>EU NÃO ERA O ÚLTIMO.<br>EU APENAS ACREDITEI QUE ERA.<br>E FOI ASSIM QUE O FIM COMEÇOU.</i><br><br>"Isso não é uma história", você diz. A mulher sem rosto parece sorrir. <b>Guarde a Página do Fim.</b>' }] },
    csemnome: { nome: 'Liora', ref: 'Livro II, cap. 33', fala: [
      '"Eu precisava encontrar vocês." Como sabia para onde ir? "Eu lembro." Lembra do quê? "De tudo."', '"Alguém precisava lembrar."'], q: [
      { t: 'Casa', txt: 'Este mundo não tem nome. <i>"Então como chamam o lugar onde vivem?" "Casa."</i> As portas perdidas e as possibilidades que ninguém escolheu estão entrando nas casas das pessoas. Tire-as de lá.', m: { porta: 50, possib: 50 } },
      { t: 'O caderno de Liora', txt: 'Liora desenhou tudo o que lembra, e o vento levou três folhas do caderno. O livro da Erya só dizia: <i>NÃO OLHE PARA TRÁS.</i> Olhe para trás e ache as folhas.', acha: [
        ['Ache o desenho das quatro figuras', 'Um desenho de criança: Kravenox, Thornox, a Origem e uma quarta pessoa.<br><br><i>"Quem é essa?"<br>"Eu."</i>'],
        ['Ache o desenho do fim', 'Só há um risco preto, de um lado ao outro da folha.<br><br><i>"Eu fui a última pessoa que vocês encontraram antes de o mundo acabar."</i>'],
        ['Ache o desenho da estrela', 'Uma estrela vermelha em cima das montanhas.<br><br><i>"Uma possibilidade?"<br>"Não. Uma pessoa."</i>']] },
      { t: 'Alguém precisava lembrar', txt: '<i>"Por que não lembramos?" "Porque vocês escolheram esquecer."</i> O que foi esquecido não vai embora: vira eco e sombra. Liora sabe o nome de todos eles, e pede que você os deixe descansar.', m: { ecosem: 60, sombrasem: 40 } },
      { t: 'O Primeiro Leitor mentiu', txt: '<i>"O Primeiro Leitor mentiu." "Sobre o quê?" "Sobre o fim."</i> O Que Não Foi Escrito nasceu dessa mentira. Derrube-o.', chefe: 2, lore: '<i>"Não foi um recomeço. Foi uma passagem."<br>"Para onde?"<br>"Para o último mundo."</i><br><br>Liora fecha o caderno, arranca a última folha e a põe na sua mão. É a que ela não tinha mostrado a ninguém. <b>Guarde a Página do Fim.</b>' }] },
  };
  const PREMIO = [{ frag_fenda: 2, red_g: 10 }, { frag_carta: 6, blue_m: 10 }, { frag_fenda: 3, frag_cisma: 4 }, { fragmento_dourado: 1, pagina_fim: 1 }], LISTA = [];
  for (const [k, V] of Object.entries(VOZ)) { const C = sala(k).C; V.S = sala(k); V.q.forEach((q, i) => { const steps = q.acha ? acha(k, q.acha) : q.chefe ? [{ kill: C.tipoChefe, n: q.chefe }] : Object.entries(q.m).map(([m, n]) => ({ kill: `cap_${k}_${m}`, n })); q.id = `cap_${k}_${i + 1}`; LISTA.push({ id: q.id, type: 'capitulo', cap: k, giver: V.nome, req: i ? `cap_${k}_${i}` : undefined, lv: C.lv, title: q.t, txt: q.txt, steps, lore: q.lore, rw: { xp: px(C.lv + i * 5), zeny: C.lv * (i === 3 ? 4000 : 1200), items: Object.fromEntries(Object.entries(PREMIO[i]).filter(([id]) => ITEMS[id])) } }); }); }
  const FIM = { id: 'cap_fim', type: 'capitulo', giver: 'Cronista Ilda', req: Object.keys(VOZ).map(k => `cap_${k}_4`), lv: 280, title: 'O que Fica Depois do Fim', txt: 'Você juntou as cinco Páginas do Fim: a de Aster, a da velha, a do Bibliotecário, a da mulher sem rosto e a de Liora. A Cronista Ilda separou uma capa vazia para elas.', steps: [{ item: 'pagina_fim', n: 5 }], rw: { xp: px(290), zeny: 3000000, items: { fragmento_dourado: 3 } }, lore: 'Ilda costura as cinco páginas numa capa sem nome. Quando dá o último nó, a primeira página se escreve sozinha, e é a sua história, do primeiro dia até este.<br><br><i>"Alguém precisava lembrar."</i><br><br>🏷️ Você ganhou o título <b>« Leitor do Fim »</b> e a aura <b>Páginas do Fim</b>.' };
  Quests.junta([...LISTA, FIM]);
  setTimeout(() => { if (typeof Cos === 'undefined' || !Cos.exclusivo) return; const d = { desafio: 'Junte as cinco Páginas do Fim (Capítulos do Livro)' }; Cos.exclusivo('titulo', 'leitor_fim', '« Leitor do Fim »', '📖', d); Cos.exclusivo('aura', 'paginas_fim', 'Páginas do Fim', '📖', { c: [0xffe2a8, 0xc08aff], ...d }); }, 0);

  // ---------------- as pessoas dentro de cada Capítulo: perto de onde se chega, à direita
  const placa = (nome, sub, css) => { const cv = document.createElement('canvas'); cv.width = 512; cv.height = 96; const x = cv.getContext('2d'); x.textAlign = 'center'; x.lineWidth = 7; x.strokeStyle = '#000'; for (const [t, f, y, c] of [[nome, 'bold 40px Nunito, sans-serif', 44, '#ffe2a0'], [sub, 'bold 26px Nunito, sans-serif', 84, css]]) { x.font = f; x.strokeText(t, 256, y); x.fillStyle = c; x.fillText(t, 256, y); } const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv), transparent: true, depthWrite: false, toneMapped: false })); s.scale.set(3.0, .5625, 1); return s; };
  for (const [k, V] of Object.entries(VOZ)) {
    const S = V.S, g = new THREE.Group(), alt = 1.95 * ((Povo3D.POVO[V.nome] || {}).alt || 1), n = { id: 'voz_' + k, name: V.nome, x: S.M.x + 4.2, z: S.M.z + R - 23.5, g, look: [0x3a3a4a, 0x2a2a2a, null], voz: V, raio: 3.4 }; g.position.set(n.x, 0, n.z); g.rotation.y = -.62; g.visible = false; scene.add(g);
    n.bang = typeof bangSprite === 'function' ? bangSprite() : new THREE.Object3D(); g.add(n.bang); n.papel = placa(V.nome, S.C.nome, S.C.css); g.add(n.papel); n.bangY = alt; n.falar = () => fala(V, S); n.capitulo = k; NPCS.push(n); V.n = n;
  }
  let vezF = 0;
  function fala(V, S) {
    const act = V.q.find(q => Quests.ativa(q.id)), feitas = V.q.filter(q => Quests.feita(q.id)).length, C = S.C; let extra = '';
    if (act) { const Q = Quests.byId[act.id]; extra = `<br><br><small>🟠 <b>${act.t}</b>: ${Q.steps.map((st, i) => `${st.kill ? MOBDEF[st.kill].name : st.label.replace(/^Ache /, '')} <b>${Quests.prog(act.id, i)}/${st.n || 1}</b>`).join(' · ')}</small>`; } else if (feitas === 4) extra = '<br><br><small>📜 Você já tem a Página do Fim deste Capítulo.</small>';
    dialog(`💬 ${V.nome}`, V.fala[vezF++ % V.fala.length] + `<br><br><small>${V.ref}</small>` + extra, [...(act ? [{ label: '🧭 Mostrar o caminho', fn: () => { Quests.follow(act.id); } }] : []), { label: 'Até logo' }]);
  }

  // ---------------- as pistas: uma folha brilhando num fio de luz, em três lugares longe da entrada
  const gFio = (() => { const g = new THREE.CylinderGeometry(.45, .6, 13, 18, 6, true).translate(0, 6.5, 0), y = g.attributes.position, c = []; for (let i = 0; i < y.count; i++) { const k = Math.pow(1 - y.getY(i) / 13, 1.6); c.push(k, k, k); } g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); return g; })(), gFolha = new THREE.PlaneGeometry(.62, .84);
  let mFolha = null; const folha = () => mFolha || (mFolha = (() => { const cv = document.createElement('canvas'); cv.width = 96; cv.height = 128; const x = cv.getContext('2d'); x.fillStyle = '#f6ead0'; x.beginPath(); x.moveTo(6, 4); x.lineTo(90, 8); x.lineTo(92, 118); x.lineTo(70, 124); x.lineTo(48, 116); x.lineTo(24, 125); x.lineTo(5, 119); x.fill(); x.fillStyle = 'rgba(70,40,20,.75)'; for (let i = 0; i < 9; i++) x.fillRect(16, 20 + i * 10, 40 + (i * 37) % 26, 3); const t = new THREE.CanvasTexture(cv); t.encoding = THREE.sRGBEncoding; return new THREE.MeshBasicMaterial({ map: t, transparent: true, alphaTest: .3, side: THREE.DoubleSide, toneMapped: false, fog: false }); })());
  /* escolhe os três lugares depois que o cenário está montado (as pedras mudam de lugar a cada vez): longe da entrada e longe entre si */
  function prepara(V) {
    const S = V.S, L = []; for (const [ax, az] of [[-.62, .12], [.62, -.06], [-.10, -.74]]) { let b = null; for (let t = 0; t < 90 && !b; t++) { const e = t * .22, a = t * 2.4, x = S.M.x + ax * R + Math.cos(a) * e, z = S.M.z + az * R + Math.sin(a) * e; if (Math.hypot(x - S.M.x, z - S.M.z) < R - 6 && !blocked(x, z, 1.4)) b = [x, z]; } L.push(b || [S.M.x + ax * R, S.M.z + az * R]); }
    const Q = Quests.byId[V.q[1].id]; V.pistas = L.map(([x, z], i) => { const st = Q.steps[i]; st.reach[0] = x; st.reach[1] = z; const g = new THREE.Group(), f = new THREE.Mesh(gFolha, folha()), c = new THREE.Mesh(gFio, new THREE.MeshBasicMaterial({ color: S.C.cor, vertexColors: true, transparent: true, opacity: .7, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, fog: false })); f.position.y = 1.3; g.add(c, f); g.position.set(x, 0, z); g.visible = false; scene.add(g); return { g, f, c, i, x, z }; });
  }
  let tk = 0;
  function update(dt) {
    let V = null; for (const v of Object.values(VOZ)) { const d = v.S.dentro(); if (v.n.g.visible !== d) v.n.g.visible = d; if (d) V = v; else if (v.pistas && v.pistas[0].g.visible) for (const q of v.pistas) q.g.visible = false; }
    if (!V || !V.S.feito) return; if (!V.pistas || V.montado !== V.S.g.uuid) { if (!V.pistas) { addOb(V.n.x, V.n.z, .7); prepara(V); } V.montado = V.S.g.uuid; }
    const id = V.q[1].id, on = Quests.ativa(id); for (const q of V.pistas) { const v = on && !Quests.prog(id, q.i); if (q.g.visible !== v) q.g.visible = v; if (v) { q.f.rotation.y += dt * 1.3; q.f.position.y = 1.3 + Math.sin(time * 2 + q.i) * .12; q.c.visible = Math.hypot(camera.position.x - q.x, camera.position.z - q.z) > 4; } }
    if ((tk -= dt) < 0) { tk = 2; if (P.qs && P.qs.done && P.qs.done.cap_fim && typeof Cos !== 'undefined' && Cos.tem && !Cos.tem('titulo', 'leitor_fim')) premioFim(); }
  }
  function premioFim() { if (typeof Cos === 'undefined') return; Cos.ganhar('titulo', 'leitor_fim'); Cos.ganhar('aura', 'paginas_fim'); }
  /* a missão final termina no Limiar, fora dos Capítulos: confere o prêmio também de lá */
  setInterval(() => { if (typeof running !== 'undefined' && running && P.qs && P.qs.done && P.qs.done.cap_fim && typeof Cos !== 'undefined' && Cos.tem && !Cos.tem('titulo', 'leitor_fim')) premioFim(); }, 3000);
  /* no mapinha do Capítulo: a pessoa em laranja e as pistas em branco */
  function minimapa(mg, S, s, cx, cz) { const V = VOZ[S.C.k]; if (!V) return; mg.fillStyle = '#ffa05a'; mg.beginPath(); mg.arc(cx + (V.n.x - S.M.x) * s, cz + (V.n.z - S.M.z) * s, 4, 0, TAU); mg.fill(); for (const q of V.pistas || []) if (q.g.visible) { mg.fillStyle = '#fff'; mg.beginPath(); mg.arc(cx + (q.x - S.M.x) * s, cz + (q.z - S.M.z) * s, 3.4, 0, TAU); mg.fill(); mg.strokeStyle = '#ffa05a'; mg.lineWidth = 1.5; mg.stroke(); } }
  return { VOZ, LISTA, update, minimapa };
})();
