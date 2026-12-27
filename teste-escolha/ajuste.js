// Fica entre os golpes e as cenas: espinho, pedra ou cristal que nasceria entre a câmera e o herói sai baixinho,
// para o golpe não esconder quem bate. Só vale nesta tela de teste; os desenhos dos golpes são os do jogo.
(() => {
  const de = Golpes.broto, sv = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
  const fator = (x, z) => { const cx = camera.position.x - P.x, cz = camera.position.z - P.z, d = Math.hypot(cx, cz) || 1, dx = x - P.x, dz = z - P.z, f = (dx * cx + dz * cz) / d, l = Math.abs(dx * cz - dz * cx) / d; if (f < -.1) return 1; return lerp(.24, 1, sv(.8, 2.2, l - f * .16)) * lerp(.30, 1, sv(.30, .80, Math.hypot(camera.position.x - x, camera.position.z - z) / d)); };
  Golpes.broto = (tipo, x, z, o = {}) => de(tipo, x, z, { ...o, h: (o.h || 2) * fator(x, z) });
  Golpes.brotos = (x, z, n, r, cor, tipo, life = .9, h = 1.6) => { const q = Math.max(1, Math.round(n / 1.7)); for (let i = 0; i < q; i++) { const a = i / q * 6.283 + Math.random() * .7, d = n === 1 ? 0 : r * (.28 + Math.random() * .62); Golpes.broto(tipo, x + Math.cos(a) * d, z + Math.sin(a) * d, { h: h * (.75 + Math.random() * .6), cor, v: i, life, po: i === 0 }); } };
  /* o que é grande e escuro (vazio) ou tapa como parede (portal, espelho) passa para trás do herói: ele aparece na frente */
  const luz = Golpes.luz, curta = new THREE.Vector3(), base0 = new THREE.Vector3(); Golpes.luz = (tipo, o) => {
    if (P.cls === 'mae' && ['onda', 'fenda', 'coluna', 'estalo'].includes(tipo) && (o.h || 2) > 9) o = { ...o, forca: (o.forca || 1) * .52 };   /* a Mãe é toda branca: os clarões grandes dela somados viravam um branco só */
    const h = o.h || 2, lado = (x, z) => { const cx = camera.position.x - P.x, cz = camera.position.z - P.z, d = Math.hypot(cx, cz) || 1, dx = x - P.x, dz = z - P.z; return [(dx * cx + dz * cz) / d, Math.abs(dx * cz - dz * cx) / d, cx / d, cz / d]; };
    if (tipo === 'vazio' && h > 2.2 && Math.hypot((o.x || 0) - P.x, (o.z || 0) - P.z) < 1.3) o = { ...o, frente: -1.4, y: Math.max(o.y || 0, h * .44) };
    else if (tipo === 'vazio' && h > 6) o = { ...o, h: 6 + (h - 6) * .45 };
    else if ((tipo === 'estalo' || tipo === 'explosao') && h > 5) o = { ...o, h: 5 + (h - 5) * .6, w: o.w && 5 + Math.max(0, o.w - 5) * .6, forca: (o.forca || 1) * .62 };   /* clarão grande sem virar uma bola branca */
    else if (tipo === 'portal' || tipo === 'espelho') {
      if (o.upd) { const u0 = o.upd; o = { ...o, upd: (k, dt, f) => { u0(k, dt, f); const [q, l] = lado(f.m.position.x, f.m.position.z), v = 1 - sv(.2, 1.1, q) * (1 - sv(2.6, 4, l)); f.u.uForca.value = v; f.m.visible = v > .45; } }; }
      else if (o.x !== undefined && !o.de) { const [q, l, cx, cz] = lado(o.x, o.z); if (q > .3 && l < 2.4) o = { ...o, x: o.x - cx * 2 * q, z: o.z - cz * 2 * q }; }
    }
    else if (tipo === 'coluna' && (o.w || 0) > 3.4) o = { ...o, forca: (o.forca || 1) * .60, frente: Math.min(o.frente === undefined ? .3 : o.frente, -.7) };
    else if (tipo === 'sol' && h > 6) o = { ...o, forca: (o.forca || 1) * .72 };
    else if (tipo === 'espada' && o.de) { const u0 = o.upd, f0 = o.forca || 1, deitada = h > 1.8 && Math.abs(o.de.y - o.para.y) < .3; if (deitada) o = { ...o, h: h * .34, forca: f0 * .8, cobre: (o.cobre || .72) * .5 }; o = { ...o, upd: (k, dt, f) => { if (u0) u0(k, dt, f); const a = f.u.uDe.value, b = f.u.uPara.value, d = Math.hypot(camera.position.x - P.x, camera.position.z - P.z); const l = v => Math.hypot(camera.position.x - v.x, camera.position.z - v.z); f.m.visible = Math.min(l(a), l(b)) > d * .60; if (deitada) { curta.lerpVectors(a, b, .32); base0.copy(a); f.pontos(base0, curta); f.m.visible = l(curta) > d * .96; } } }; }
    return luz(tipo, o);
  };
})();
