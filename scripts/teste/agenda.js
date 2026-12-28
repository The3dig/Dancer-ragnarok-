/* 🗓️ Confere a Agenda: três semanas, minuto a minuto, com o relógio de mentira. A cada minuto pergunta a cada evento se ele está aberto e
   compara com o que a agenda diz. Roda DENTRO do jogo já aberto (corpo de função; devolve o texto do resultado): colar no console entre
   (async () => { ... })(), ou pelo scripts/missoes/f.py: T(9101).js(open('scripts/teste/agenda.js').read(), 60). Trocar o fuso: TZ=... ao abrir o navegador. */
const RD = Date, INI = RD.now(); let T = INI; const erros = {}, abertos = {};
class FD extends RD { constructor(...a) { a.length ? super(...a) : super(T); } static now() { return T; } }
const pl = await Faccoes.buscar(true);
try {
  window.Date = FD; const d0 = new RD(INI); d0.setHours(0, 0, 0, 0); const A = Agenda.lista(+d0 - 864e5, +d0 + 23 * 864e5);
  for (let i = 0; i < 21 * 1440; i++) {
    T = +d0 + i * 60e3 + 30e3; const na = {}; for (const o of A) if (o.t0 <= T && T < o.t1) na[o.k] = o;
    const dv = Devorador.info(), ca = Castelo.agora(), ev = Eventos.agora(), ch = i % 5 ? null : Chefes.agenda().find(c => c.vivo), br = new RD(T - 3 * 3600e3), min = br.getUTCHours() * 60 + br.getUTCMinutes(), sd = br.getUTCDay();
    const real = { devorador: dv.ativo && dv.lugar[0], castelo: ca.ativo && ca.tipo, guerra: Guerra.aberta(), silencio: sd === 6 && min >= 1200 || sd === 0 && min < 120, invasao: sd === 6 && min >= 1260 && min < 1290, verme: Verme.acordado(T), surpresa: ev.ativo && ev.tipo + ev.cid.n,
      faccoes: pl ? ((T - RD.UTC(2026, 11, 20, 23)) % (14 * 864e5) + 14 * 864e5) % (14 * 864e5) < 2 * 3600e3 : undefined, festa: Festas.festa().nome, morbio: Catacumba.DIAS_MORBIO[new Date().getDay()][1] };
    const diz = { devorador: na.devorador && na.devorador.lugar[0], castelo: na.castelo && na.castelo.tipo, surpresa: na.surpresa && na.surpresa.tipo + na.surpresa.cid.n, festa: na.festa && na.festa.nome, morbio: na.morbio && na.morbio.onde };
    if (!(i % 5)) { real.campo = ch ? ch.k : false; diz.campo = na.campo && na.campo.k && na.campo.B.name; real.campo = ch ? ch.B.name : false; }
    for (const k in real) { if (real[k] === undefined) continue; const x = real[k] || false, y = (k in diz ? diz[k] : !!na[k]) || false; if (x) abertos[k] = (abertos[k] || 0) + 1; if (x !== y) { const E = erros[k] = erros[k] || { n: 0, ex: [] }; E.n++; if (E.ex.length < 3) E.ex.push([new RD(T).toString().slice(0, 24), String(x), String(y)]); } }
  }
} finally { window.Date = RD; }
return JSON.stringify({ fuso: -new RD().getTimezoneOffset() / 60, facc: !!pl, minutosAbertos: abertos, erros });
