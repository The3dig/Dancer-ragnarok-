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
  /* o retrato de alguém como está vestido (cartões da janela do grupo, menu do jogador). Sem chapéu nem skin é a foto pronta da forma; com eles, tira uma
     vez e guarda (até 40). depois() é chamado quando a foto nova fica pronta. A pose e o corte são os da foto pronta: serve o mesmo CSS */
  const FT = new Map(); let filaR = [], tirando = false; const pronta = v => typeof Formas !== 'undefined' && Formas.tem(v.cls) ? `${Formas.URL0}${v.cls}/${Formas.n2(Math.max(1, v.fase))}_foto.webp` : '';
  function foto(v, depois) {
    const f0 = pronta(v); if (!f0) return ''; if (!v.gorro && !v.sk && !v.ouro) return `<img src="${f0}" alt="">`; const k = [v.cls, v.fase, v.gorro || '', v.sk || '', ...(v.ouro ? ['ouro'] : [])].join('/'), f = FT.get(k); if (f) return `<img src="${f}" alt="">`;
    if (!filaR.some(q => q.k === k) && f === undefined) { filaR.push({ k, v, depois }); if (!tirando) { tirando = true; setTimeout(proximo, 300); } } return `<img src="${f0}" alt="">`;
  }
  function proximo() {
    const q = filaR[0]; if (!q) { tirando = false; return; } const { k, v, depois } = q, at = Formas.ator(v.cls, v.fase, true, { limpo: 1, outro: 1 }); let n = 0;
    const fim = u => { FT.set(k, u); if (FT.size > 40) { const [k0, u0] = FT.entries().next().value; if (u0) URL.revokeObjectURL(u0); FT.delete(k0); } at.root.traverse(o => { if (o.skeleton) o.skeleton.dispose(); }); at.dispose(); filaR.shift(); if (u && depois) try { depois(); } catch (e) { } setTimeout(proximo, 120); };
    (function tenta() {
      const x = { face: 0, moving: false, atk: 0, vel: 6, ...st(v), ...(v.ouro ? { dourado: 2 } : {}) };   /* ouro: a Irmandade completa, na aba Conjuntos */ if (at.B) for (let i = 0; i < 3; i++) at.update(.3, x); const ok = at.B && (typeof SkinsVivas === 'undefined' || SkinsVivas.pronta(at)) && !(v.gorro && at.gorro && at.gorro.pronto && !at.gorro.pronto()); if (!ok && n++ < 50) return void setTimeout(tenta, 120); if (!at.B) return fim('');
      try {
        const W = TOUCH ? 200 : 300, rt = new THREE.WebGLRenderTarget(W, W, { samples: 4 }), cn = new THREE.Scene(), z = v.fase, L = z >= 8 ? 1.75 : z >= 5 ? 1.45 : z >= 3 ? 1.25 : 1.12, h = at.h, m = Math.max(L * h / 1.8, h * .68), cam = new THREE.OrthographicCamera(-m, m, m, -m, .1, 40); rt.texture.encoding = THREE.sRGBEncoding; cn.add(at.root); at.root.rotation.y = .22; cn.add(new THREE.HemisphereLight(0xfff2e0, 0x3a2a50, .95)); const s1 = new THREE.DirectionalLight(0xfff4e4, 1.3); s1.position.set(-3, 5, 5); cn.add(s1); cam.position.set(0, h * .62, 9); cam.lookAt(0, h * .60, 0);
        const r0 = renderer.getRenderTarget(), c0 = renderer.getClearColor(new THREE.Color()), a0 = renderer.getClearAlpha(), px = new Uint8Array(W * W * 4); renderer.setRenderTarget(rt); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(cn, cam); renderer.readRenderTargetPixels(rt, 0, 0, W, W, px); renderer.setRenderTarget(r0); renderer.setClearColor(c0, a0); rt.dispose();
        const c = document.createElement('canvas'); c.width = c.height = W; const g = c.getContext('2d'), im = g.createImageData(W, W); for (let y = 0; y < W; y++) im.data.set(px.subarray((W - 1 - y) * W * 4, (W - y) * W * 4), y * W * 4); g.putImageData(im, 0, 0); c.toBlob(b => fim(b ? URL.createObjectURL(b) : ''), 'image/png');
      } catch (e) { console.warn('retrato vestido', e); fim(''); }
    })();
  }
  const chave = v => [v.cls, v.fase, v.gorro, v.sk, v.traje, v.dourado, v.aura, v.rastro].join('/');
  return { de, meu, st, pres, solta, chave, foto, SK };
})();
