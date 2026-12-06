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
  let fila = 0, placar = null, ultBusca = 0, avisou = false;
  const ouvintes = [];
  const avisar = () => { for (const f of ouvintes) { try { f(placar); } catch (e) { } } };

  function evento(k, v = 1) { const n = VALOR[k]; if (n && lado() && aberto()) fila += n * Math.max(1, Math.min(5, v)); }
  const agora = () => Date.now() + (placar ? placar.dif : 0);
  const aberto = () => !placar || (agora() >= placar.inicio && agora() < placar.fimPontos);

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
      buscar(true);
    }
    if (!P.dead) fila += 1;
    enviar();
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
  /* desenha o placar num canvas 2048x1024 */
  function desenhar(c) {
    const g = c.getContext('2d'), W = c.width, H = c.height;
    const fundo = g.createLinearGradient(0, 0, W, 0);
    fundo.addColorStop(0, '#12061e'); fundo.addColorStop(0.48, '#1c0c2a'); fundo.addColorStop(0.52, '#2a2210'); fundo.addColorStop(1, '#3a2e12');
    g.fillStyle = fundo; g.fillRect(0, 0, W, H);
    g.strokeStyle = '#c8a050'; g.lineWidth = 24; g.strokeRect(12, 12, W - 24, H - 24);
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = '900 104px Cinzel, Georgia, serif'; g.fillStyle = '#fff4d8'; g.fillText('GUERRA DAS FACÇÕES', W / 2, 110);
    g.font = '800 64px Nunito, sans-serif'; g.fillStyle = '#e8d8b0'; g.fillText(estado(), W / 2, 200);
    const pts = (placar && placar.pontos) || { luz: 0, escuridao: 0 }, tot = Math.max(1, pts.luz + pts.escuridao);
    /* barra do cabo de guerra */
    const bx = 120, by = 260, bw = W - 240, bh = 70, ke = pts.luz + pts.escuridao ? pts.escuridao / tot : 0.5;
    g.fillStyle = '#7a3ac8'; g.fillRect(bx, by, bw * ke, bh); g.fillStyle = '#e8c050'; g.fillRect(bx + bw * ke, by, bw * (1 - ke), bh);
    g.strokeStyle = '#fff4d8'; g.lineWidth = 6; g.strokeRect(bx, by, bw, bh);
    for (const [l, x0] of [['escuridao', 0], ['luz', W / 2]]) {
      const cx = x0 + W / 4, cor = COR[l];
      g.font = '900 92px Cinzel, Georgia, serif'; g.fillStyle = cor; g.fillText(NOME[l].toUpperCase(), cx, 410);
      g.font = '900 120px Nunito, sans-serif'; g.fillStyle = '#ffffff'; g.fillText(num(pts[l]), cx, 530);
      HEROIS[l].forEach((h, i) => { const im = foto(h), x = cx - 270 + i * 190, y = 610;
        g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(x, y, 160, 160); if (im) { g.imageSmoothingEnabled = false; g.drawImage(im, x, y, 160, 160); }
        g.strokeStyle = cor; g.lineWidth = 5; g.strokeRect(x, y, 160, 160); });
      const top = (placar && placar.top && placar.top[l]) || [];
      g.font = '800 56px Nunito, sans-serif'; g.fillStyle = '#e8e0d0';
      top.slice(0, 3).forEach((p, i) => g.fillText(`${i + 1}. ${p.nome}  ${num(p.pontos)}`, cx, 825 + i * 64));
      if (!top.length) g.fillText('ninguém pontuou ainda', cx, 830);
    }
    g.fillStyle = '#c8a050'; g.fillRect(W / 2 - 3, 380, 6, 600);
    if (placar && placar.anterior) { g.font = '700 40px Nunito, sans-serif'; g.fillStyle = COR[placar.anterior]; g.fillText(`Vencedor do ciclo passado: ${NOME[placar.anterior]}`, W / 2, H - 50); }
  }
  const ouvir = (f) => ouvintes.push(f);

  return { LADO, HEROIS, NOME, COR, lado, evento, buscar, desenhar, ouvir, get placar() { return placar; } };
})();
