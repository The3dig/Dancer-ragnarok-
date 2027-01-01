// =====================================================================
//  🌑 A Noite Vermelha: O Primeiro Devorador (25/12). Do livro I, "O Mundo que Virá" e "A Queda da Primeira Cidade": "A criatura abriu os
//  olhos, e o céu inteiro ficou vermelho. Ela falou, não com uma voz, mas com milhões: Encontramos vocês."
//  Todo dia às 12h, 17h e 22h ele pousa num dos mapas abertos (cada vez em outro) e fica 20 minutos. É o MESMO para todo mundo: a vida
//  dele mora no servidor, contada em UNIDADES. Cada jogo converte para o nível de quem está lutando (vida, dano e defesa), então um
//  nível 30 e um nível 250 batem juntos no mesmo bicho e cada um tira a sua parte.
//    · Carapaça ("seus espinhos não penetraram a carapaça"): só metade do dano entra. De tempos em tempos caem três memórias em volta de
//      você ("Lyra liberou as memórias"): tocou nas três, a carapaça se abre por 20 segundos e o dano entra em dobro.
//    · Golpes: tempestade de sombras (círculos), onda de escuridão (anel que se espalha) e o mergulho.
//  O evento (horas, lugares, prêmios, regras) foi criado para o jogo, não está no livro. A criatura e as frases entre aspas são do livro.
// =====================================================================
'use strict';
const Devorador = (() => {
  const TIPO = 'devorador1', NOME = 'O Primeiro Devorador', HORAS = [12, 17, 22], MIN = 20, UN = 4e6, ALT = 9.4;
  /* 01/01/2027: a vida eram 110 monstros do nível. No 300 um herói comum derrubava em um minuto e um forte em 11 segundos; no 200 um golpe dele tirava quase metade da vida do iniciante. Agora é a
     mesma régua dos outros eventos (forca.js): TEMPO = segundos de luta de um herói comum sozinho batendo sem parar, do nível que for. FERE = quanto da vida o golpe normal tira. */
  const TEMPO = 210, FERE = .052, MINIMO = 12, GENTE = .6; let lutei = 0, n = 1, nT = 0;
  /* onde ele pousa: [nome, x, z] (lugares abertos, longe das cidades; conferidos com scripts/teste/devorador.js) */
  const LUGARES = [['Campos Dourados', -38, 0], ['Vale dos Mortos', 900, -689], ['Areias Rubras', 105, 3], ['Floresta Morta', 417, -721], ['Estrada de Valdora', -23, -764]];
  /* quanto vale um monstro comum em cada nível: [nível, vida, dano, defesa]; no meio, a conta é proporcional */
  const TAB = [[1, 60, 7, 1], [5, 110, 12, 3], [19, 1000, 52, 20], [30, 2600, 95, 24], [40, 4800, 130, 38], [50, 8000, 170, 58], [62, 12000, 240, 66], [72, 18000, 310, 88], [82, 26000, 380, 96], [100, 46000, 500, 140], [110, 60000, 560, 165], [200, 3.2e6, 8500, 460], [300, 7.8e6, 16200, 680]];
  const conta = (L, k) => { let i = 1; while (i < TAB.length - 1 && TAB[i][0] < L) i++; const a = TAB[i - 1], b = TAB[i], u = Math.max(0, Math.min(1, (L - a[0]) / (b[0] - a[0]))); return Math.exp(Math.log(a[k]) + (Math.log(b[k]) - Math.log(a[k])) * u); };
  const dois = n => String(n).padStart(2, '0'), FALAS = ['Filhos da Essência.', 'Eu conheço todos os mundos que ele destruiu.', 'Vocês não podem impedir o fim.', 'Ele escolheu quais deveriam sobreviver. E agora escolherá de novo.'];

  // ---------------- horário e lugar (iguais para todo mundo)
  let forcado = null;   /* teste: Devorador._forca(lugar) */
  const lugarDe = (d, h) => LUGARES[(Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5) * HORAS.length + HORAS.indexOf(h)) * 2 % LUGARES.length];
  function agora() {
    if (forcado) return forcado; const d = new Date(), h = d.getHours(); if (!HORAS.includes(h) || d.getMinutes() >= MIN) return null;
    return { id: `${d.getFullYear()}${dois(d.getMonth() + 1)}${dois(d.getDate())}${dois(h)}`, lugar: lugarDe(d, h), resta: MIN * 60 - d.getMinutes() * 60 - d.getSeconds() };
  }
  /* quando é o próximo e onde vai ser */
  function proximo() { for (let k = 0; k < 4; k++) for (const h of HORAS) { const d = new Date(); d.setDate(d.getDate() + k); d.setHours(h, 0, 0, 0); if (d.getTime() > Date.now()) return { em: d.getTime() - Date.now(), hora: h, lugar: lugarDe(d, h) }; } return null; }
  /* para a Agenda (agenda.js): as noites entre dois instantes */
  function ocasioes(a, b) { const L = []; for (const d = new Date(a); d.setHours(0, 0, 0, 0), +d < b; d.setDate(d.getDate() + 1)) for (const h of HORAS) { const t = new Date(d); t.setHours(h); const n = agora(), t1 = +t + MIN * 60e3; if (t1 > a && +t < b) L.push({ t0: +t, t1, lugar: lugarDe(d, h), caiu: !!n && caiu === n.id && Date.now() >= +t && Date.now() < t1 }); } return L; }

  // ---------------- o monstro
  MOBDEF[TIPO] = { name: NOME, lv: 200, hp: 1e6, atk: 1000, def: 100, xp: 0, zeny: [0, 0], speed: 3.3, aggro: 11, respawn: 1e9, boss: true, rad: 3, semPen: true, drops: [], modelo: r => Modelos3D.mob(TIPO, r, 'ch_devorador') };
  if (typeof cartaDeMonstro === 'function') cartaDeMonstro(TIPO, 'A Noite Vermelha: 12h, 17h e 22h, num mapa aberto');
  let S = null, ceuK = 0, avisado = '', cinco = '', caiu = '';
  function ajusta(m) {   /* no nível de quem joga aqui */
    const L = Math.max(10, P.lv); if (m.devL === L) return; const f = m.maxHp > 1 && m.devL ? m.hp / m.maxHp : null; m.devL = L; const hp = Math.round(Forca.regua(L) * TEMPO);
    m.d = { ...MOBDEF[TIPO], lv: L + 5, hp, atk: Math.round(conta(L, 2) * 1.5), def: Math.round(conta(L, 3) * 1.15), xp: Math.round((typeof Tower !== 'undefined' ? Tower.xpCampo(L) : 1000) * 45), zeny: [L * 700, L * 1100] }; m.fere = FERE; m.maxHp = hp; m.fracao = UN / hp; if (f !== null) m.hp = Math.max(1, f * hp);
  }
  function veste(m) { m.devora = m.evento = true; m.chama = dP => dP < 36 && time - bati < 30; m.noRespawn = true; m.devL = 0; ajusta(m); m.hp = m.maxHp; const sp = m.lab.querySelector('span'); if (sp) sp.innerHTML = `${NOME} <small>do seu nível</small>`; m.aoMorrer = () => premio(m); return m; }
  const pref = id => `dg:cata:*D${id}`;
  function criarRemoto(o) { const a = agora(); if (!a || !String(o.id).startsWith(pref(a.id))) return null; const m = veste(spawnMob(TIPO, null, { x: o.x, z: o.z })); m.nid = o.id; m.dg = pref(a.id); m.dono = o.dono; m.nx = o.x; m.nz = o.z; m.hp = Math.max(1, Math.min(m.maxHp, (o.hp ?? UN) / m.fracao)); if (S) S.m = m; return m; }
  const vivo = () => mobs.find(m => m.devora && !m.dead);

  // ---------------- prêmio: para todo mundo que ajudou (um sorteio para cada um)
  function premio(m) {
    const L = P.lv; if (lutei < MINIMO) { log(`O <b>${NOME}</b> caiu, mas o prêmio é de quem lutou pelo menos ${MINIMO} segundos. Na próxima noite, chegue mais cedo.`, 'sys'); return; }
    const c = L >= 100, [r, b] = Premios.pot(L), o = { cr: L * 3000, frag_cisma: c ? 10 : 5, frag_carta: c ? 14 : 8, nucleo_abismo: L >= 150 ? 4 : L >= 60 ? 2 : 0, ...(c ? { frag_fenda: L >= 200 ? 5 : 3, selo_forja: 1, brasa_ancestral: L >= 200 ? 2 : 1, lagrima_soberano: Math.random() < .3 ? 1 : 0 } : {}), fragmento_dourado: L >= 150 ? 2 : 1, [r]: 4, [b]: 4 };
    const carta = 'carta_' + TIPO; let rara = ''; if (ITEMS[carta] && Math.random() < .05) { rara = typeof Vida !== 'undefined' && Vida.tierCarta ? Vida.tierCarta(carta) : carta; o[rara] = 1; }
    if (typeof CartasPoder !== 'undefined' && CartasPoder && L >= 60) setTimeout(() => CartasPoder.tenta('mestre_devorador'), 5200);
    P.devorou = (P.devorou || 0) + 1; if (typeof Arsenal !== 'undefined' && Arsenal && (Math.random() < .3 || P.devorou % 4 === 0)) setTimeout(() => Arsenal.peca('noitev', 'O Devorador largou'), 1800);   /* conjunto da Noite Vermelha: cresce com o nível de quem veste. No máximo 4 noites sem peça */
    banner('O CÉU VOLTOU A SER AZUL'); log(`<b>${NOME}</b> foi puxado para o Vazio.<br><i>"Você ainda não entende. Eu não sou o Primeiro. Sou apenas o primeiro a chegar."</i>`, 'gold');
    log(`Da <b>Noite Vermelha</b>: ${Premios.da(o)}.`, 'gold'); Premios.aviso({ img: 'chefes_noite', tag: 'NOITE VERMELHA', titulo: 'O Devorador caiu!', seg: 10 }, o);
    if (rara && typeof Anuncio !== 'undefined') Anuncio.global({ cor: 'sangue', tag: 'NOITE VERMELHA', titulo: `${P.name} pegou a carta do Devorador!`, sub: 'O Primeiro Devorador guardava uma memória lá dentro.' });
    Audio8.sfx('level'); try { buildHotbar(); save(); } catch (e) { }
  }

  /* a mesma conta do premio(), só para mostrar na janela dos chefes (mvp.js): [item, chance, quantos]. Mudou o prêmio? Mudar aqui também */
  const premios = (L = P.lv) => [...(typeof Arsenal !== 'undefined' && Arsenal ? Arsenal.DO_SET.noitev.map((i, k, A) => [i, .475 / A.length, 1]) : []), ['carta_' + TIPO, .05, 1], ...(L >= 100 ? [['brasa_ancestral', 1, L >= 200 ? 2 : 1], ['lagrima_soberano', .3, 1], ['selo_forja', 1, 1], ['frag_fenda', 1, L >= 200 ? 5 : 3]] : []), ['fragmento_dourado', 1, L >= 150 ? 2 : 1], ...(L >= 60 ? [['nucleo_abismo', 1, L >= 150 ? 4 : 2]] : []), ['frag_cisma', 1, L >= 100 ? 10 : 5], ['frag_carta', 1, L >= 100 ? 14 : 8]];

  // ---------------- a carapaça e as três memórias
  let aberta = 0, mem = [], memT = 12, achou = 0;
  let bati = -99;   /* quando eu bati nele pela última vez: os golpes grandes só caem em quem está na luta (quem só passa por perto fica em paz) */
  /* o que entra de cada golpe: a carapaça, a força de quem bate (o dobro de equipamento não derruba na metade do tempo) e quanta gente está ali */
  let golpe0 = 0; const escudo = dmg => { bati = time; if (dmg > 0) golpe0 += dmg; return (time < aberta ? 2 : .5) * freio; }; let freio = 1, taxa = 0;
  /* a cada quadro: quanto a pessoa está tirando por segundo, e o freio para isso valer como segundos de luta */
  function regula(dt) { taxa += (golpe0 / Math.max(dt, .001) - taxa) * Math.min(1, dt / 3); golpe0 = 0; const q = Math.max(.35, Math.min(40, taxa / Forca.regua(Math.max(10, P.lv)))); freio = Math.min(1.6, Math.pow(q, -.5)) * Math.pow(n, GENTE - 1); if (time - bati < 2.5 && !P.dead) lutei += dt; if ((nT -= dt) < 0) { nT = 1; const m = vivo(); n = 1 + (m && typeof Net !== 'undefined' && Net.perto ? Net.perto(m.x, m.z, 45) : 0); } }
  /* o automático luta aqui quando a pessoa está perto dele (auto.js, evento()) */
  const brinca = () => { const m = S && S.m; return m && !m.dead && Math.hypot(P.x - m.x, P.z - m.z) < 34 ? { nome: NOME, img: 'chefes_noite' } : null; };
  const txtLuta = () => { const f = Math.ceil(MINIMO - lutei), g = n > 1 ? ` · ${n} lutando aqui` : ''; return f > 0 ? `Lute mais <b>${f} s</b> para ganhar o prêmio${g}` : `Seu prêmio está garantido quando ele cair${g}`; };
  const gMem = new THREE.OctahedronGeometry(.42, 0), mMem = new THREE.MeshBasicMaterial({ color: 0xa8f4ff, toneMapped: false }), mBrilho = new THREE.MeshBasicMaterial({ color: 0x40c8ff, vertexColors: true, transparent: true, opacity: .75, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, side: THREE.DoubleSide }), gCol = (() => { const g = new THREE.CylinderGeometry(.5, .62, 12, 18, 6, true).translate(0, 6, 0), y = g.attributes.position, c = []; for (let i = 0; i < y.count; i++) { const k = Math.pow(1 - y.getY(i) / 12, 1.7); c.push(k, k, k); } g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); return g; })();   /* clara embaixo e sumindo para cima */
  function soltaMem(m) {
    tiraMem(); achou = 0; const a0 = Math.random() * TAU, perto = typeof AUTO !== 'undefined' && AUTO.on; for (let k = 0; k < 3; k++) for (let t = 0; t < 30; t++) { const a = a0 + k * TAU / 3 + (Math.random() - .5) * .7, r = (perto ? 3.5 : 7) + Math.random() * 4, x = P.x + Math.sin(a) * r, z = P.z + Math.cos(a) * r; if (blocked(x, z, .5) || (typeof isWater === 'function' && isWater(x, z))) continue; const g = new THREE.Group(), y = groundY(x, z); g.position.set(x, y, z); const c = new THREE.Mesh(gMem, mMem), b = new THREE.Mesh(gCol, mBrilho); c.position.y = 1.1; c.scale.set(1.25, 2, 1.25); g.add(c, b); scene.add(g); mem.push({ g, c, b, x, z }); break; }
    if (mem.length) { memT = 26; banner('TRÊS MEMÓRIAS CAÍRAM'); log('<b>As memórias da cidade caíram em volta de você.</b> Toque nas três colunas azuis para abrir a carapaça do Devorador!', 'gold'); Audio8.sfx('buff'); }
  }
  function tiraMem() { for (const q of mem) scene.remove(q.g); mem = []; }
  function pegaMem(q, m) {
    scene.remove(q.g); mem = mem.filter(o => o !== q); achou++; burst(new THREE.Vector3(q.x, groundY(q.x, q.z) + 1.2, q.z), 0x9af0ff, 14, 4, .6); Audio8.sfx('coin'); floater(P.x, P.y + 2.4, P.z, `${achou} de 3`, 'magia'); if (mem.length) return;
    aberta = time + 20; memT = 34; TREMOR = Math.max(TREMOR, .6); banner('A CARAPAÇA SE ABRIU'); log('<b>A carapaça se abriu!</b> Por 20 segundos o seu dano entra em dobro.', 'gold'); falaMagia(m.x, groundY(m.x, m.z) + ALT + .6, m.z, '"Não!"'); Audio8.sfx('level'); if (typeof VFX !== 'undefined') { VFX.wave(m.x, m.z, 9, 0x70e8ff, .7); VFX.flash(new THREE.Vector3(m.x, groundY(m.x, m.z) + 5, m.z), 0x9af0ff, 9); }
  }

  // ---------------- os golpes (cada jogo faz os seus, em cima de quem está jogando)
  let golT = 6, falaT = 14, onda = null, falaI = 0;
  const mOnda = new THREE.MeshBasicMaterial({ color: 0xa01030, transparent: true, opacity: .55, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }), gOnda = new THREE.CylinderGeometry(1, 1, 1, 48, 1, true);
  function golpes(m, dt) {
    const d = Math.hypot(P.x - m.x, P.z - m.z), h = groundY(m.x, m.z) + ALT + .5;
    if (onda) { onda.r += dt * 11; onda.g.position.y = groundY(onda.x, onda.z) + .7; onda.g.scale.set(onda.r, 1.4, onda.r); onda.g.material.opacity = .6 * Math.max(0, 1 - onda.r / 26); const e = Math.hypot(P.x - onda.x, P.z - onda.z); if (!onda.bateu && !P.dead && Math.abs(e - onda.r) < 1.1 && !(P.y - groundY(P.x, P.z) > .7)) { onda.bateu = true; hurtPlayer(m, 1.5); } if (onda.r > 26) { scene.remove(onda.g); onda = null; } }
    if (P.dead || d > 42) return; if ((falaT -= dt) < 0) { falaT = 26 + Math.random() * 14; falaMagia(m.x, h, m.z, `"${FALAS[falaI++ % FALAS.length]}"`); }
    if (time - bati > 18 && d > 12) return; if ((golT -= dt) > 0) return; golT = 6.5 + Math.random() * 3; const s = Math.random();
    if (s < .48) { falaMagia(m.x, h, m.z, 'Tempestade de Sombras!'); const n = 6; for (let i = 0; i < n; i++) { const a = Math.random() * TAU, r = i ? 2 + Math.random() * 7 : 0, x = P.x + Math.sin(a) * r, z = P.z + Math.cos(a) * r; Chefes.aviso(x, z, 2.6, 1.2 + i * .22, () => { if (m.dead) return; if (typeof VFX !== 'undefined') VFX.wave(x, z, 3, 0xc01838, .45); burst(new THREE.Vector3(x, groundY(x, z) + .8, z), 0xd02848, 10, 5, .5); Audio8.sfx('hit'); if (Math.hypot(P.x - x, P.z - z) < 2.6) hurtPlayer(m, 1.25); }, m); } }
    else if (s < .78) { falaMagia(m.x, h, m.z, 'Onda de Escuridão! Pule!'); const x = m.x, z = m.z; Chefes.aviso(x, z, 5, 1.1, () => { if (m.dead) return; if (onda) scene.remove(onda.g); onda = { x, z, r: 2, g: new THREE.Mesh(gOnda, mOnda.clone()) }; scene.add(onda.g); TREMOR = Math.max(TREMOR, .7); Audio8.sfx('boom'); }, m); }
    else { const x = P.x, z = P.z; falaMagia(m.x, h, m.z, 'Mergulho!'); m.mergulho = 1.35; Chefes.aviso(x, z, 5, 1.35, () => { if (m.dead) return; if (Partilha.meu(m) || !m.nid) { if (!blocked(x, z, .6)) { m.x = x; m.z = z; } } TREMOR = Math.max(TREMOR, 1); Audio8.sfx('boom'); ring(x, z, 5, 0xff3040, .5); if (typeof VFX !== 'undefined') { VFX.wave(x, z, 6, 0xff3848, .55); VFX.flash(new THREE.Vector3(x, groundY(x, z) + 1.5, z), 0xff4050, 6); } if (Math.hypot(P.x - x, P.z - z) < 5) hurtPlayer(m, 1.9); }, m); }
  }

  // ---------------- o céu (chamado pelo laço do jogo, depois da conta do dia): vermelho no mundo todo, mais forte perto dele
  const _v1 = new THREE.Color(0x8a0c14), _v2 = new THREE.Color(0x24040a), _v3 = new THREE.Color(0xe04a44), _v4 = new THREE.Color(0xff5a3c);
  function ceu(u, hemi, sun) { if (ceuK < .01 || inTower(P.z)) return; u.horizon.value.lerp(_v1, ceuK * .86); u.top.value.lerp(_v2, ceuK * .92); hemi.color.lerp(_v3, ceuK * .72); sun.color.lerp(_v4, ceuK * .85); sun.intensity *= 1 - ceuK * .12; hemi.intensity = Math.max(hemi.intensity * (1 - ceuK * .18), .46); }

  function some(msg) { const m = vivo(); if (m) { if (typeof VFX !== 'undefined') VFX.flash(new THREE.Vector3(m.x, groundY(m.x, m.z) + 4, m.z), 0xff4050, 8); m.dead = true; mobs = mobs.filter(o => o !== m); scene.remove(m.model.g); m.lab.remove(); if (msg) log(msg, 'sys'); } tiraMem(); if (onda) { scene.remove(onda.g); onda = null; } }
  function comeca(a) {
    S = { id: a.id, a, verT: 0, pediu: false }; lutei = 0; taxa = 0; freio = 1; aberta = 0; memT = 12; golT = 6; const [nome] = a.lugar; if (typeof Criaturas3D !== 'undefined') Criaturas3D.carrega('devorador').catch(() => { });
    if (avisado === a.id) return; avisado = a.id; TREMOR = Math.max(TREMOR, 1); Audio8.sfx('boom'); if (typeof Som !== 'undefined' && Som.toca) Som.toca('k_rugido', { vol: .8, tom: .7 });
    if (typeof Anuncio !== 'undefined') Anuncio.mostrar({ ic: '🌑', cor: 'sangue', tag: 'A NOITE VERMELHA', titulo: '"Encontramos vocês."', sub: `${NOME} pousou: ${nome}. A vida dele é uma só para o Reino inteiro, e ele se ajusta ao seu nível: venha com o que tiver!`, som: 'boom', seg: 9 });
    log(`🌑 <b style="color:#ff6a6a">O céu ficou vermelho.</b> <i>"Encontramos vocês."</i><br><b>${NOME}</b> pousou em <b>${nome}</b> e fica ${Math.ceil(a.resta / 60)} minutos. Todo mundo bate no mesmo, em qualquer nível. <small>(botão MVP, aba Noite Vermelha, Ir até lá)</small>`, 'gold');
  }
  let relT = 0, relA = null;
  function update(dt) {
    if ((relT -= dt) < 0) { relT = .5; relA = agora(); } const a = relA; { const alvo = a && caiu !== a.id && S ? 1 : 0; ceuK += (alvo * (S && S.m && !inTower(P.z) ? (Math.hypot(P.x - S.m.x, P.z - S.m.z) < 130 ? 1 : .55) : .55) - ceuK) * Math.min(1, dt * .8); }
    if (!a) { if (S) { some(`🌑 <b>${NOME}</b> abriu as asas e sumiu na fenda. O céu clareou.`); S = null; } const p = running && relT === .5 ? proximo() : null; if (p && p.em < 5 * 60e3 && cinco !== String(p.hora)) { cinco = String(p.hora); if (typeof Anuncio !== 'undefined') Anuncio.mostrar({ ic: '🌑', cor: 'sangue', tag: 'EM 5 MINUTOS', titulo: 'O céu está ficando vermelho', sub: `Às ${p.hora}h, em ${p.lugar[0]}: ${NOME}. Serve para qualquer nível.`, som: 'boom' }); } return; }
    if (!running) return; if (!S || S.id !== a.id) comeca(a); if (caiu === a.id) return; let m = vivo();
    if (S.m && !m) { if (S.m.dead) { caiu = a.id; S.m = null; tiraMem(); if (onda) { scene.remove(onda.g); onda = null; } return; } S.m = null; }
    if (!m) {   /* pergunta ao servidor se ele já está lá (ou se já caiu); se ninguém criou ainda, este jogo cria */
      const [, x, z] = a.lugar, online = typeof Net !== 'undefined' && Net.connected && Net.me; if (!online) { m = S.m = veste(spawnMob(TIPO, null, { x, z })); return; }
      /* some da lista quando a pessoa entra numa masmorra: na volta pergunta de novo */ if (S.teve) { S.teve = false; S.pediu = false; }
      if (!S.pediu) { S.pediu = true; S.verT = time + 2.5; Net.send({ t: 'dgver', pref: pref(a.id) }); return; } if (time < S.verT) return; if ([...Partilha.dgMortos].some(id => id.startsWith(pref(a.id)))) { caiu = a.id; return; }
      const id = pref(a.id) + ':1:0:chefe'; m = veste(spawnMob(TIPO, null, { x, z })); m.nid = id; m.dg = pref(a.id); m.dono = Net.me; m.nx = m.x; m.nz = m.z; S.m = m; Net.send({ t: 'semente+', l: [{ id, type: TIPO, max: UN, hp: UN, resp: 3600, x: +m.x.toFixed(2), z: +m.z.toFixed(2) }] }); Partilha.confere(pref(a.id)); return;
    }
    S.m = m; S.teve = true; ajusta(m); regula(dt); const d = Math.hypot(P.x - m.x, P.z - m.z); golpes(m, dt);
    if (mem.length) { for (const q of [...mem]) { q.c.rotation.y += dt * 2.4; q.c.position.y = 1.1 + Math.sin(time * 3 + q.x) * .16; { const e = Math.hypot(camera.position.x - q.x, camera.position.z - q.z); q.b.visible = e > 4; q.c.visible = e > 2; }   /* colada na câmera, a coluna tampava a tela */ if (!P.dead && Math.hypot(P.x - q.x, P.z - q.z) < 1.7) pegaMem(q, m); } if (mem.length && (memT -= dt) < 0) { tiraMem(); memT = 18; } }
    else if (d < 30 && !P.dead && time > aberta && time - bati < 12 && (memT -= dt) < 0) soltaMem(m);
  }
  function nivel() { const a = agora(), m = S && S.m, p = proximo(); return { ativo: !!a && caiu !== a.id, caiu: !!a && caiu === a.id, lugar: a ? a.lugar : p.lugar, resta: a ? a.resta : 0, prox: p, vida: m && !m.dead ? Math.max(0, Math.round(m.hp / m.maxHp * 100)) : 0, x: m ? m.x : a ? a.lugar[1] : p.lugar[1], z: m ? m.z : a ? a.lugar[2] : p.lugar[2] }; }
  return { premios, brinca, txtLuta, get bati() { return bati; }, chama() { bati = time; }, get _conta() { return { lutei, taxa, freio, n }; }, TIPO, NOME, LUGARES, HORAS, ocasioes, update, ceu, criarRemoto, escudo, info: nivel, conta, _forca: (i, id) => { forcado = i === null ? null : { id: id || 'T' + Date.now().toString(36), lugar: LUGARES[i], resta: MIN * 60 }; caiu = ''; relT = 0; }, _mem: () => soltaMem(vivo()), _golpe: v => { golT = v; } };
})();
