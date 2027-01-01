// =====================================================================
//  🏃 Desvio (01/01/2027): o automático sai do círculo. Com chefe que dura minutos, quem joga no automático ficava parado na poça até cair (regra do
//  Rone: "muita gente joga no automático", o AUTO tem que dar conta). Só vale com a caça automática ligada, e com meio segundo de atraso: quem joga à
//  mão continua desviando melhor.
//    Desvio.fontes.push(() => [zonas])    zona = { tem(x, z), falta, idade, seguro }   (falta: segundos até bater; seguro: lugar para onde correr)
//    Desvio.para(m, alcance)              { x, z } para onde ir agora, ou null (pode bater)
// =====================================================================
'use strict';
const Desvio = (() => {
  const fontes = [], ATRASO = .5; let S = null, S_t = -9;
  function zonas() { const L = []; for (const f of fontes) { try { L.push(...(f() || [])); } catch (e) { } } return L.filter(z => z.idade > ATRASO); }
  function para(m, alc) {
    const Z = zonas(); if (!Z.length) { S = null; return null; }
    const ruim = Z.filter(z => !z.seguro), bom = Z.filter(z => z.seguro), mau = (x, z) => ruim.some(q => q.tem(x, z)) && !bom.some(q => q.tem(x, z)), d = Math.hypot(m.x - P.x, m.z - P.z);
    if (!mau(P.x, P.z) && (d <= alc || !mau(m.x + (P.x - m.x) / (d || 1) * alc * .9, m.z + (P.z - m.z) / (d || 1) * alc * .9))) { S = null; return null; }
    if (S && time - S_t < .7 && !mau(S.x, S.z) && !(Math.hypot(S.x - P.x, S.z - P.z) < .5 && mau(P.x, P.z))) return S;
    let melhor = null, bp = 1e9; const tenta = (x, z, extra) => { if (mau(x, z) || blocked(x, z, .5)) return; const c = Math.hypot(x - P.x, z - P.z) + extra; if (c < bp) { bp = c; melhor = { x, z }; } };
    for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 2, s = Math.sin(a), c = Math.cos(a); for (const r of [alc * .88, alc * .55]) tenta(m.x + s * r, m.z + c * r, 0); for (const r of [2, 4, 6.5, 9, 12]) { const x = P.x + s * r, z = P.z + c * r; tenta(x, z, Math.max(0, Math.hypot(x - m.x, z - m.z) - alc) * .6 + 1); } }
    for (const q of bom) tenta(q.x, q.z, 0); S = melhor; S_t = time; return S;
  }
  return { fontes, para, zonas };
})();
