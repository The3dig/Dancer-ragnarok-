// =====================================================================
//  ⚖️ FACÇÕES: Luz x Escuridão (ideia do Rone, 06/12, que veio de um sonho)
//  Cada herói pertence a um lado: Kravenox, Seraphyne e Mãe são da Escuridão;
//  Thornox, Lyra e Erya são da Luz. Todos jogam juntos, normalmente, mas tudo o
//  que se faz soma pontos para o próprio lado: bicho, chefe, masmorra e tempo
//  on-line. O ciclo dura 14 dias: os pontos vão de segunda às 7h até o segundo
//  domingo às 15h (Brasília), e a batalha na Arena é nesse domingo às 20h (etapa 2). O placar fica no painel
//  grande da Central das Masmorras.
//  Criado para o jogo, não está no livro.
// =====================================================================
'use strict';
const Faccoes = (() => {
  const LADO = { kravenox: 'escuridao', seraphyne: 'escuridao', mae: 'escuridao', thornox: 'luz', lyra: 'luz', erya: 'luz' };
  const HEROIS = { escuridao: ['kravenox', 'seraphyne', 'mae'], luz: ['thornox', 'lyra', 'erya'] };
  const NOME = { luz: 'Luz', escuridao: 'Escuridão' }, COR = { luz: '#ffe08a', escuridao: '#c48cff' };
  const VALOR = { mata: 1, chefe: 10, masmorra: 30 };    /* tempo on-line: 1 ponto por minuto */
  const lado = (cls) => LADO[cls || (typeof P !== 'undefined' && P && P.cls)] || null;
  const logado = () => typeof Nuvem !== 'undefined' && Nuvem.logado;
  let fila = 0, placar = null, ultBusca = 0, avisou = false, avisoBat = null;
  const SELO = (window.GAME_BASE || '') + 'arte/ui/selo_dg_facc.webp', ditos = {};
  const ouvintes = [];
  const avisar = () => { for (const f of ouvintes) { try { f(placar); } catch (e) { } } };

  function evento(k, v = 1) { const n = VALOR[k]; if (n && lado() && aberto()) fila += n * Math.max(1, Math.min(5, v)); }
  const agora = () => Date.now() + (placar ? placar.dif : 0);
  const aberto = () => !placar || (agora() >= placar.inicio && agora() < placar.fimPontos);

  /* para a Agenda (agenda.js): as batalhas entre dois instantes. O ciclo vem do servidor: sem o placar, ainda não se sabe */
  function ocasioes(a, b) {
    const L = []; if (!placar) return L; const S = placar.proximo - placar.inicio, dura = placar.fimBatalha - placar.batalha;
    for (let m = placar.batalha; m - placar.dif < b; m += S) { const t0 = m - placar.dif, t1 = t0 + dura; if (t1 > a) L.push({ t0, t1, m0: m, brasilia: true, fimPontos: m - (placar.batalha - placar.fimPontos), caiu: m === placar.batalha && !!placar.resultado }); }
    return L;
  }

  async function buscar(forca) {
    if (!logado() || (!forca && Date.now() - ultBusca < 60e3)) return placar;
    ultBusca = Date.now();
    try { const j = await Nuvem.api('GET', '/conta/faccao'); placar = { ...j, dif: j.agora - Date.now() }; avisar(); } catch (e) { }
    return placar;
  }
  async function enviar() {
    if (!fila || !lado() || !logado() || !P.name) return;
    const n = Math.min(600, fila); fila -= n;
    try { const j = await Nuvem.api('POST', '/conta/faccao', { vaga: typeof Contas !== 'undefined' ? Contas.slot || 0 : 0, nome: P.name, lado: lado(), n }); if (j && j.fechado) fila = 0; else if (j && j.n < n) fila += n - j.n; }   /* o servidor limita por tempo: o resto vai no próximo envio */
    catch (e) { fila += n; }
  }
  /* a cada minuto: 1 ponto por estar jogando (com a tela aberta) e envio do que juntou */
  setInterval(() => {
    if (typeof running === 'undefined' || !running || !P || document.hidden) return;
    if (!avisou && lado()) {
      avisou = true; const l = lado();
      log(`⚖️ Você luta pela <b style="color:${COR[l]}">${NOME[l]}</b>. Bichos, chefes, masmorras e tempo on-line somam pontos para o seu lado. O placar fica no painel da <b>Central das Masmorras</b>.`, 'gold');
      buscar(true).then(() => { if (venceu()) log(`🏆 A <b style="color:${COR[l]}">${NOME[l]}</b> venceu a última batalha: você ganha <b>+10% de XP e de drop</b> até o fim deste ciclo.`, 'gold'); });
    }
    if (!P.dead) fila += 1;
    enviar();
    /* ⚔️ hora da batalha: aviso grande para todo mundo, esteja onde estiver */
    if (placar) { const t = agora();
      if (typeof ArenaFac !== 'undefined' && ArenaFac && ArenaFac.confere) ArenaFac.confere(placar);   /* o prêmio de quem lutou e saiu antes do fim */
      for (const m of [15, 5]) { const falta = placar.batalha - t; if (falta <= m * 60e3 && falta > (m - 2) * 60e3 && !ditos[placar.ciclo + '|' + m]) { ditos[placar.ciclo + '|' + m] = 1; const q = Math.max(1, Math.round(falta / 60e3)); if (typeof Anuncio !== 'undefined') Anuncio.mostrar({ img: SELO, cor: 'sangue', tag: `EM ${q} MINUTOS`, titulo: 'Batalha das Facções', sub: 'Luz contra Escuridão, na arena ao sul do Limiar. Vale para qualquer nível, e cair não custa nada.' }); } }
      if (t >= placar.batalha - 35 * 60e3 && t < placar.fimBatalha) buscar();
      if (t >= placar.batalha && t < placar.fimBatalha && !placar.resultado && avisoBat !== placar.ciclo) {
        avisoBat = placar.ciclo;
        if (typeof Anuncio !== 'undefined') Anuncio.mostrar({ img: SELO, cor: 'sangue', tag: 'BATALHA DAS FACÇÕES', titulo: 'A batalha começou!', sub: 'Arena das Facções: na Central das Masmorras, siga a ponte ao sul.' });
        log('⚔️ <b>A Batalha das Facções começou!</b> Vá à <b>Central das Masmorras</b> e siga a ponte ao sul até a Arena.', 'gold');
      } }
  }, 60e3);

  // ---------------------------------------------------------------- desenho do painel (canvas)
  const fotos = {};
  function foto(cls) {
    const C = typeof CLASSES !== 'undefined' && CLASSES[cls]; if (!C || !window.SPR || !SPR[C.portrait]) return null;
    if (!fotos[cls]) { const im = new Image(); im.onload = avisar; im.src = 'data:image/png;base64,' + SPR[C.portrait]; fotos[cls] = im; }
    return fotos[cls].complete && fotos[cls].naturalWidth ? fotos[cls] : null;
  }
  const num = (n) => Math.round(n || 0).toLocaleString('pt-BR');
  function falta(ms) {
    if (ms <= 0) return '0 min';
    const d = Math.floor(ms / 86400e3), h = Math.floor(ms / 3600e3) % 24, m = Math.floor(ms / 60e3) % 60;
    return d ? `${d}d ${h}h` : h ? `${h}h ${m}min` : `${m} min`;
  }
  function estado() {
    if (!placar) return 'Conectando ao placar…';
    const t = agora();
    if (t < placar.inicio) return `Começa em ${falta(placar.inicio - t)} (segunda, 7h)`;
    if (t < placar.fimPontos) return `Pontos até domingo às 15h · faltam ${falta(placar.fimPontos - t)}`;
    if (t < placar.batalha) return `Pontos encerrados · batalha hoje às 20h (em ${falta(placar.batalha - t)})`;
    if (t < placar.fimBatalha) return 'A BATALHA COMEÇOU!';
    return `Novo ciclo em ${falta(placar.proximo - t)}`;
  }
  /* fundo nosso desde 31/12 (scripts/icones/menu/faixas3.py, placar): moldura de pedra, Escuridão à esquerda e Luz à direita */
  const FUNDO = new Image(); FUNDO.onload = avisar; FUNDO.src = (window.GAME_BASE || '') + 'arte/painel_faccoes.webp';
  /* desenha o placar num canvas 2048x968 (áreas internas: esquerda x 128-1000, direita 1048-1920, y 120-832) */
  function desenhar(c) {
    const g = c.getContext('2d'), W = c.width, H = c.height;
    if (FUNDO.complete && FUNDO.naturalWidth) g.drawImage(FUNDO, 0, 0, W, H); else { g.fillStyle = '#1c1426'; g.fillRect(0, 0, W, H); }
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    const txt = (s, x, y, font, cor, borda = 14) => { g.font = font; g.lineWidth = borda; g.strokeStyle = 'rgba(14,8,20,.92)'; g.strokeText(s, x, y); g.fillStyle = cor; g.fillText(s, x, y); };
    /* faixa do título no alto */
    g.fillStyle = 'rgba(14,8,20,.72)'; g.fillRect(128, 128, 1792, 190);
    txt('GUERRA DAS FACÇÕES', W / 2, 192, '900 96px Cinzel, Georgia, serif', '#ffe8b0');
    txt(estado(), W / 2, 270, '800 50px Nunito, sans-serif', '#f0e0c0', 10);
    const pts = (placar && placar.pontos) || { luz: 0, escuridao: 0 }, tot = Math.max(1, pts.luz + pts.escuridao);
    /* barra do cabo de guerra */
    const bx = 180, by = 340, bw = W - 360, bh = 46, ke = pts.luz + pts.escuridao ? pts.escuridao / tot : 0.5;
    g.fillStyle = 'rgba(14,8,20,.8)'; g.fillRect(bx - 8, by - 8, bw + 16, bh + 16);
    g.fillStyle = '#8a44e0'; g.fillRect(bx, by, bw * ke, bh); g.fillStyle = '#f0c850'; g.fillRect(bx + bw * ke, by, bw * (1 - ke), bh);
    for (const [l, cx] of [['escuridao', 564], ['luz', 1484]]) {
      const cor = COR[l];
      txt(NOME[l].toUpperCase(), cx, 450, '900 80px Cinzel, Georgia, serif', cor);
      txt(num(pts[l]), cx, 545, '900 104px Nunito, sans-serif', '#ffffff', 16);
      HEROIS[l].forEach((h, i) => { const im = foto(h), x = cx - 175 + i * 125, y = 610;
        g.fillStyle = 'rgba(14,8,20,.75)'; g.fillRect(x - 4, y - 4, 108, 108); if (im) { g.imageSmoothingEnabled = false; g.drawImage(im, x, y, 100, 100); g.imageSmoothingEnabled = true; }
        g.strokeStyle = cor; g.lineWidth = 4; g.strokeRect(x - 4, y - 4, 108, 108); });
      const top = ((placar && placar.top && placar.top[l]) || []).slice(0, 3);
      if (!top.length) txt('ninguém pontuou ainda', cx, 755, '800 42px Nunito, sans-serif', '#f4ecdc', 10);
      top.forEach((p, i) => txt(`${i + 1}. ${p.nome}  ${num(p.pontos)}`, cx, 745 + i * 40, '800 38px Nunito, sans-serif', '#f4ecdc', 9));
    }
    if (placar && placar.anterior) txt(`Vencedor do ciclo passado: ${NOME[placar.anterior]} (+10% de XP e drop)`, W / 2, 900, '800 38px Nunito, sans-serif', COR[placar.anterior], 9);
  }
  const ouvir = (f) => ouvintes.push(f);
  /* ⚖️ vantagem do lado vencedor (Rone 06/12, "1 ok"): quem venceu a batalha do ciclo passado ganha +10% de XP e de drop
     durante as 2 semanas do ciclo seguinte */
  const venceu = () => !!(placar && placar.anterior && lado() === placar.anterior);
  const bonus = () => venceu() ? 1.1 : 1;

  return { ocasioes, LADO, HEROIS, NOME, COR, lado, evento, bonus, venceu, buscar, desenhar, ouvir, get placar() { return placar; } };
})();
