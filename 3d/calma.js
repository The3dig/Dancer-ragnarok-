// =====================================================================
//  🌫️ Os efeitos das habilidades de quem joga: quanto acendem e de que cor (01/01/2027, dois pedidos do Ludi).
//   1. "tem muita poluição visual as skill, pode deixar mais suave?": o GOLPE (garra, corte, lâmina, raio, mordida) continua nítido; o que é
//      enfeite (círculo no chão, onda, símbolo na cabeça, asas, clarão, coluna) baixa. E quanto mais coisa já está acesa, mais baixo entra o
//      próximo: dez habilidades seguidas no automático não viram um borrão. A pessoa escolhe em Mais, Tela e efeitos: Suaves, Mínimos ou Cheios.
//   2. "as skins influenciar nas imagens das skill saindo": com uma skin vestida, a cor da família do herói vira a cor da skin.
//  Só vale para o que sai da mão de quem joga (useSkill, attack e os poderes de evolução, carta e equipamento, no game3d.js). Aviso de chefe, perigo no chão e golpe de bicho passam direto:
//  isso a pessoa PRECISA ver. Quem cria o efeito carrega o contexto (cx) para o que acontece depois (espera, fim, quadro a quadro).
//  A tela de escolha (3d/escolha) não carrega este arquivo: lá é vitrine, e fica tudo cheio.
// =====================================================================
'use strict';
const Calma = (() => {
  const CH = 'reino-efeitos', JEITOS = [['suave', 'Suaves'], ['minimo', 'Mínimos'], ['cheio', 'Cheios']]; let jeito = 'suave'; try { const v = localStorage.getItem(CH); if (JEITOS.some(j => j[0] === v)) jeito = v; } catch (e) { }
  /* quanto fica de cada peça no Suave. O que não está aqui é golpe, e fica quase inteiro */
  const ENFEITE = { onda: .5, circulo: .45, fenda: .58, coluna: .42, explosao: .6, estalo: .58, simbolo: .6, asas: .46, fogo: .6, helice: .55, domo: .55, gaiola: .7, sol: .6, vazio: .8, portal: .8 }, GOLPE = .9;
  const TAM = { simbolo: .74, asas: .84, estalo: .8, explosao: .84, coluna: .8 };   /* o enfeite também encolhe um pouco */
  const QTD = { cheio: 1, suave: .62, minimo: .34 }, PO = { cheio: 1, suave: .6, minimo: .25 }, TREME = { cheio: 1, suave: .5, minimo: .15 };
  let carga = 0;   /* quanto já está aceso agora (golpes.js soma a cada quadro) */
  const folga = () => 1 / (1 + Math.max(0, carga - 90) / 110), C = { cx: null };

  // ---------------- 🎨 a cor da skin
  const PRINCIPAL = { kravenox: .99, thornox: .12, lyra: .58, seraphyne: .76, erya: .4, mae: .69 }, hsl = { h: 0, s: 0, l: 0 }, c = new THREE.Color(), tons = new Map();
  const tom = hex => { c.setHex(hex); c.getHSL(hsl, THREE.SRGBColorSpace); return { h: hsl.h, s: hsl.s, l: hsl.l }; };
  /* as duas cores da skin: a do brilho dela (principal) e a da aura ou do rastro (segundo tom) */
  function paleta(id) {
    const k = typeof Loja !== 'undefined' && Loja.SKINS && Loja.SKINS[id]; if (!k) return null; const a = k.brilho || 0xffffff, L = [...(k.aura || []), ...(k.rastro || []), a], da = tom(a);
    const b = L.find(q => { const t = tom(q); return Math.abs(t.h - da.h) > .06 || Math.abs(t.l - da.l) > .12; }) || a; return { id, a: da, b: tom(b), base: PRINCIPAL[P.cls] ?? .99 };
  }
  let guardada = null, deQuem = '';
  function minha() { const u = P.loja && P.loja.usa && P.loja.skins && P.loja.skins[P.loja.usa] ? P.loja.usa : '', ch = P.cls + '|' + u; if (ch !== deQuem) { deQuem = ch; guardada = u ? paleta(u) : null; } return guardada; }
  function cor(v, p) {
    if (!p) return v; const hex = typeof v === 'number' ? v : v && v.isColor ? v.getHex() : v === undefined ? 0xff1c2c : new THREE.Color(v).getHex(), ch = p.id + '|' + p.base + '|' + hex; let r = tons.get(ch); if (r !== undefined) return r;
    const t = tom(hex); if (t.s < .2 || t.l < .09) r = hex;   /* branco, cinza, pedra e fumaça preta ficam como são */
    else { const d = Math.abs(t.h - p.base), q = Math.min(d, 1 - d) < .11 ? p.a : p.b; c.setHSL(q.h, Math.min(1, q.s * (1 - Math.max(0, q.l - .8) * 3.4) * (.55 + .45 * t.s)),   /* cor quase branca vira prata, não azul vivo */ Math.max(.2, Math.min(.82, t.l * .45 + q.l * .55)), THREE.SRGBColorSpace); r = c.getHex(); }
    if (tons.size > 600) tons.clear(); tons.set(ch, r); return r;
  }

  // ---------------- o contexto: liga durante o golpe de quem joga e acompanha o que ele deixou marcado para depois
  const novo = () => ({ p: minha() });
  function com(cx, f) { const a = C.cx; C.cx = cx; try { return f(); } finally { C.cx = a; } }
  const meu = f => com(novo(), f);
  /* setTimeout que lembra de quem era o golpe (cenas.js, efeitos.js e golpes.js usam no lugar do comum) */
  const espera = (f, ms, ...r) => { const cx = C.cx; return window.setTimeout(cx ? () => com(cx, f) : f, ms, ...r); };
  /* uma peça de luz (golpes.js): devolve as opções com a força, o tamanho e a cor certas */
  function luz(tipo, o) {
    const cx = C.cx; if (!cx) return o; const e = ENFEITE[tipo], n = { ...o }, f0 = o.forca === undefined ? 1 : o.forca;
    n.forca = f0 * (jeito === 'cheio' ? 1 : jeito === 'suave' ? e || GOLPE : (e || .85) * (e ? .5 : .8)) * (jeito === 'cheio' ? Math.max(.6, folga()) : e ? Math.max(.3, folga()) : Math.max(.62, folga()));
    if (jeito !== 'cheio' && TAM[tipo]) { const k = TAM[tipo]; n.h = (o.h || 2) * k; if (o.w) n.w = o.w * k; }
    if (jeito !== 'cheio' && e && o.life > 1) n.life = 1 + (o.life - 1) * .45;   /* enfeite não fica parado na tela */
    if (cx.p) n.cor = cor(o.cor, cx.p); return n;
  }
  /* quantas peças de um punhado (espinhos, pedras, faíscas) */
  const qtd = n => C.cx ? Math.max(1, Math.round(n * QTD[jeito] * (.55 + .45 * folga()))) : n;
  /* partícula solta: entra ou não entra, de que cor e com quanta força */
  const passa = () => !C.cx || Math.random() < PO[jeito] * (.5 + .5 * folga());
  const treme = k => C.cx ? k * TREME[jeito] : k, altura = () => jeito === 'cheio' ? 1 : .8;   /* altura: espinho e cristal que brotam do chão */
  function muda(v) { if (!JEITOS.some(j => j[0] === v)) return; jeito = v; try { localStorage.setItem(CH, v); } catch (e) { } }
  return Object.assign(C, { JEITOS, com, meu, espera, luz, qtd, passa, treme, altura, muda, corDe: v => C.cx && C.cx.p ? cor(v, C.cx.p) : v, paleta, _cor: cor, get jeito() { return jeito; }, set carga(v) { carga = v; }, get carga() { return carga; } });
})();
