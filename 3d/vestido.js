// =====================================================================
//  👗 Como cada jogador está vestido (31/12). O Rone, com o print do Ludi de skin branca e gorro: "As skin só os próprios usuários
//  estão vendo e não os outos"; e, sobre o grupo: "tem que ser exatamente cmko estão vestidos que agora o item da cabeça deixam todos diferentes".
//  Um lugar só diz a forma, o chapéu, a skin, o traje, o brilho da Irmandade, a aura e o rastro de alguém. Usam: o mundo (net.js),
//  a janela do grupo (grupo.js) e o menu do jogador (jogadores.js). Janela nova que mostre gente: usar daqui, nunca o desenho antigo da classe.
//   - Vestido.de(s): da presença de outro jogador.   - Vestido.meu(): o seu.   - Vestido.st(v): o que o boneco (formas.js) recebe no update.
//   - Vestido.pres(): o que faltava na presença (aura e rastro da Loja de Visuais, força do traje).
//   - Vestido.solta(v, dono, ...): as partículas de quem está vestido assim, no mundo ou num palco.
// =====================================================================
'use strict';
const Vestido = (() => {
  /* este arquivo carrega antes das lojas: pergunta na hora de usar */
  const temL = () => typeof Loja !== 'undefined', temC = () => typeof Cos !== 'undefined', SK = id => id && temL() && Loja.SKINS[id] || null;
  function monta(cls, fase, o) { const k = SK(o.sk); return { cls, fase: fase ?? 1, gorro: o.gorro || null, sk: k ? o.sk : null, traje: k ? k.brilho : o.tj || 0, trajeK: k ? .24 : o.tk ?? .2, dourado: o.ir | 0, aura: o.au || null, rastro: o.rs || null }; }
  const de = s => { const l = s.look || {}; return monta(l.cls, l.fase, { gorro: s.go || (typeof s.gr === 'string' ? s.gr : null) || s.ch, sk: s.sk, tj: s.tj, tk: s.tk, ir: s.ir, au: s.au, rs: s.rs }); };
  const cosE = () => { const e = P.cos && P.cos.eq || {}, own = P.cos && P.cos.own || {}, v = c => e[c] && own[c + ':' + e[c]] ? e[c] : null; return { au: v('aura'), rs: v('rastro') }; };
  const forca = () => typeof Trajes !== 'undefined' ? Trajes.forca() : .2;
  const meu = () => monta(P.cls, typeof Degraus !== 'undefined' ? Degraus.fase() : 1, { gorro: typeof Chapeus !== 'undefined' ? Chapeus.visual() : null, sk: temL() ? Loja.meu() : null, tj: typeof Trajes !== 'undefined' ? Trajes.cor() : 0, tk: forca(), ir: temC() ? Cos.nivelIrmandade() : 0, ...cosE() });
  const st = v => ({ gorro: v.gorro, dourado: v.dourado, traje: v.traje, trajeK: v.trajeK, skin: v.sk ? SK(v.sk).fx : null });
  const pres = () => { const c = cosE(); return { au: c.au || undefined, rs: c.rs || undefined, tk: typeof Trajes !== 'undefined' && Trajes.cor() ? forca() : undefined }; };
  function solta(v, dono, x, y, z, anda, dt, onde) { if (v.sk) Loja.particulas(dono, v.sk, x, y, z, anda, dt, onde); if (temC() && (v.aura || v.rastro)) Cos.pinga(dono, v, x, y, z, anda, dt, onde); }
  const chave = v => [v.cls, v.fase, v.gorro, v.sk, v.traje, v.dourado, v.aura, v.rastro].join('/');
  return { de, meu, st, pres, solta, chave, SK };
})();
