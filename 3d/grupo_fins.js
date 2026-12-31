// =====================================================================
//  🚩 Para que é um grupo aberto (31/12). O Rone: "cria um botão pra tipo a pessoa ver se tem outros grupos solicitando pra outras masmorras",
//  "Party para matar Boss, party pra eventos party pra matar o chefe da torre essas coisas".
//  Só o catálogo: o líder escolhe uma linha daqui e o código dela ("mvp:kharzun", "tg:9"...) vai na presença (grupo.js, gb). O nome, a figura, o nível e a hora
//  são lidos de onde o jogo já os tem (masmorras, painel de MVP, guardiões da Torre, Agenda), então chefe ou evento novo entra aqui sozinho.
//   - GrupoFins.CATS          as cinco abas da escolha     - GrupoFins.lista(cat)   as linhas de uma aba
//   - GrupoFins.de(codigo)    { f, cat, nome, sub, img, lv, lado } ou null (código que este jogo não conhece)
//   - GrupoFins.serve(fim)    '' ou por que esta pessoa não pode ir (nível, lado da batalha)
//  De fora: o que é só da guilda (Castelo e Guerra), porque grupo não entra lá, e os presentes das vilas, que cada um acha sozinho.
// =====================================================================
'use strict';
const GrupoFins = (() => {
  const B = () => window.GAME_BASE || '', ui = n => `${B()}arte/${n.includes('/') ? n : 'ui/' + n}.webp`;
  const CATS = [['dg', 'Masmorras', 'btn_masmorras'], ['boss', 'Chefes', 'btn_mvp'], ['torre', 'Torre e Abismo', 'dg_torre'], ['ev', 'Eventos', 'btn_agenda'], ['livre', 'Caça e missões', 'ic_caveira']];
  const DG = { minas: ['Mina da Forja', 'dg_mina', 1], cripta: ['Cripta das Cartas', 'dg_cartas', 20], eco: ['Templo do Eco Selado', 'dg_templo', 1], catacumbas: ['Catacumbas do Ossário', 'dg_catacumbas', 110], fsinos: ['Campanário do Vazio', 'selo_dg_fsinos', 140], fcinzas: ['Cidade das Cinzas', 'selo_dg_fcinzas', 200], ftrono: ['Trono do Rei do Vazio', 'selo_dg_ftrono', 300] };
  const EV = ['silencio', 'invasao', 'devorador', 'verme', 'faccoes'], LIVRE = { cacada: ['Caçar monstros', 'ic_caveira', 'Subir de nível e juntar itens'], missao: ['Fazer missões', 'btn_missoes2', 'Ajudar um ao outro no Diário'], subir: ['Subir a Torre', 'dg_torre', 'Andar por andar, com o grupo puxado junto'], descer: ['Descer o Abismo', 'dg_cratera', 'Andar por andar, a partir do nível 58', 58] };
  const lvTxt = lv => lv > 1 ? `Nível ${lv} em diante` : 'Para todos os níveis', nivel = lv => `Nível ${lv}`;
  const foto = t => { try { return (typeof MVP !== 'undefined' && MVP.foto(t)) || ui('btn_mvp'); } catch (e) { return ui('btn_mvp'); } };
  function evento(k) { try { const o = Agenda.lista(Date.now(), Date.now() + 15 * 864e5, [k]).find(x => !x.foi); return o || null; } catch (e) { return null; } }
  function de(f) {
    if (typeof f !== 'string' || f.length > 40) return null; const [c, k] = f.split(':');
    if (c === 'dg') { const d = DG[k]; return d && { f, cat: 'dg', nome: d[0], sub: lvTxt(d[2]), img: ui(d[1]), min: d[2] }; }
    if (c === 'mvp') { const o = typeof MVP !== 'undefined' && MVP.lista().find(x => x.type === k); return o ? { f, cat: 'boss', nome: o.D.name, sub: `${nivel(o.D.lv)} · ${o.mapa}`, tipo: k, lv: o.D.lv } : null; }
    if (c === 'campo') { const b = typeof Chefes !== 'undefined' && Chefes.BOSSES[k]; return b ? { f, cat: 'boss', nome: b.name, sub: `${nivel(b.lv)} · chefe de campo`, tipo: k, lv: b.lv } : null; }
    if (c === 'tg') { const i = +k, n = typeof Tower !== 'undefined' && Tower.guardaDe(i); return n ? { f, cat: 'torre', nome: n, sub: `${Tower.nomeAndar(i)} · nível ${Tower.lvOf(i)}`, img: ui(i >= 100 ? 'dg_cratera' : 'dg_torre'), min: i >= 100 ? 58 : 1 } : null; }
    if (c === 'ev') { const o = EV.includes(k) && evento(k); return o ? { f, cat: 'ev', nome: o.curto || o.nome, sub: `${o.onde} · ${Agenda.quando(o)}`, img: ui(o.img), lado: k === 'faccoes' ? 1 : 0 } : null; }
    if (c === 'livre') { const d = LIVRE[k]; return d && { f, cat: 'livre', nome: d[0], sub: d[2], img: ui(d[1]), min: d[3] || 1 }; }
    return null;
  }
  /* a figura de chefe é desenhada na hora em que aparece (fotografar os 40 de uma vez travaria) */
  const img = x => x.img || (x.tipo ? foto(x.tipo) : ui('btn_grupo'));
  function lista(cat) {
    const P0 = f => de(f), ok = L => L.filter(Boolean);
    if (cat === 'dg') return ok(Object.keys(DG).map(k => P0('dg:' + k))); if (cat === 'ev') return ok(EV.map(k => P0('ev:' + k))); if (cat === 'livre') return ok(Object.keys(LIVRE).map(k => P0('livre:' + k)));
    if (cat === 'torre') return ok(Tower.guardas().map(i => P0('tg:' + i)));
    if (cat === 'boss') { const t = new Set(); return ok([...MVP.lista().filter(o => !t.has(o.type) && t.add(o.type)).map(o => P0('mvp:' + o.type)), ...Object.keys(Chefes.BOSSES).map(k => P0('campo:' + k))]).sort((a, b) => Math.abs(a.lv - P.lv) - Math.abs(b.lv - P.lv)); }   /* os do nível da pessoa primeiro */
    return [];
  }
  /* por que não dá para ir: nível baixo demais, ou o outro lado da Batalha das Facções (o herói do líder diz o lado) */
  function serve(x, clsLider) { if (x.min > P.lv) return `Nível ${x.min} em diante`; if (x.lado && clsLider && typeof Faccoes !== 'undefined' && Faccoes.lado(clsLider) !== Faccoes.lado()) return 'É do outro lado'; return ''; }
  return { CATS, lista, de, img, serve };
})();
