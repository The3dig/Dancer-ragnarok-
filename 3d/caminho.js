// =====================================================================
//  🧭 Caminho pelo mapa inteiro (pedido do Rone, 24/12: "os players andam no automático... os mapas têm que acertar
//  esses caminhos"). Antes o AUTO calculava só um pedaço de 45 m na direção do alvo; em mapa de ilhas, muro ou rio essa
//  direção cai no vazio e ele travava. Aqui o mapa todo vira uma grade de 1 m (guardada, preenchida aos poucos) e o
//  caminho sai de ponta a ponta (A*), preferindo passar longe das quinas.
//   - Caminho.acha(x, z, tx, tz)        → lista de pontos; .custo (metros) e .chegou (false = foi só até onde dava)
//   - Caminho.maisPerto(x, z, lista, m) → qual da lista está mais perto ANDANDO (null = nenhum a menos de m metros)
//   - Caminho.sujo(x, z, r)             → um obstáculo entrou ali: refaz esse pedaço (o addOb chama)
//  Teste: scripts/teste/caminhos.js
// =====================================================================
'use strict';
const Caminho = (() => {
  const FOLGA = 0.5, regs = new Map();
  /* portais e bocas que abrem conversa ou levam para outro mapa só de passar perto: o caminho dá a volta neles, a não ser que
     o destino seja lá (24/12: o AUTO cruzava a Cratera pelo meio e abria a conversa do Abismo) */
  let EV = null; function evita() {
    if (!EV) { EV = []; const p = (f, r) => { try { const q = f(); if (q) EV.push({ x: q.x, z: q.z, r }); } catch (e) { } };
      p(() => LAIR, 3.9); p(() => ({ x: TOWER.x, z: TOWER.z + 11.8 }), 4.2); for (const f of [() => VGATE_R, () => RGATE_P, () => VGATE_V, () => PGATE, () => VGATE_VF, () => FGATE, () => FGATE_V, () => VALE_GATE, () => VGATE_C, () => CGATE, () => MGATE_C, () => MGATE]) p(f, 4.2); if (typeof Terras !== 'undefined') for (const q of [...Terras.FORA, ...Terras.FI.flatMap(L => L.portas)]) p(() => q, 4.2); }
    return EV;
  }
  function cruza(ax, az, bx, bz) {
    for (const e of evita()) {
      if (Math.hypot(bx - e.x, bz - e.z) < e.r + 0.6 || Math.hypot(ax - e.x, az - e.z) < e.r) continue;
      const dx = bx - ax, dz = bz - az, l = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((e.x - ax) * dx + (e.z - az) * dz) / l)); if (Math.hypot(ax + dx * t - e.x, az + dz * t - e.z) < e.r - 0.3) return true;
    } return false;
  }
  let cap = 0, G, DE, VER, FE, gen = 0, HK, HF, hn = 0;
  const mapaXZ = x => (x >= 1400 ? typeof Memorias !== 'undefined' && Memorias : x > 1000 ? typeof Cidade !== 'undefined' && Cidade : x > 650 ? typeof Vale !== 'undefined' && Vale : x > 250 ? typeof Floresta !== 'undefined' && Floresta : x < -250 ? typeof Praia !== 'undefined' && Praia : typeof Valdora !== 'undefined' && Valdora) || null;
  /* a região (mapa ou andar) de um ponto: [nome, x0, z0, largura, altura] */
  function caixa(x, z) {
    if (inTower(z)) { const f = floorAt(x, z); if (!f) return null; const r = Math.ceil(f.r) + 2; return ['a' + Math.round(f.x) + ',' + Math.round(f.z), Math.floor(f.x) - r, Math.floor(f.z) - r, r * 2, r * 2]; }
    if (z < -1250) { const L = typeof Terras !== 'undefined' && Terras.de(x, z); return L ? [L.id, L.x0, L.z0, L.w, L.h_] : null; }
    if (z > -300) return ['reino', -WX, -WZ, WX * 2, WZ * 2];
    const M = mapaXZ(x), m = M && M.map; return m ? ['m' + m.x0, m.x0, m.z0, m.w, m.h] : null;
  }
  function regiao(x, z) {
    const c = caixa(x, z); if (!c) return null; let R = regs.get(c[0]);
    if (!R) { if (regs.size > 5) { let v = null; for (const q of regs.values()) if (!v || q.uso < v.uso) v = q; regs.delete(v.k); } R = { k: c[0], x0: c[1], z0: c[2], W: c[3], H: c[4], L: new Int8Array(c[3] * c[4]).fill(-1), p: 0, feito: false, uso: 0, nao: null }; regs.set(R.k, R); }
    R.uso = performance.now(); const n = R.W * R.H; if (n > cap) { cap = n; G = new Float32Array(n); DE = new Int32Array(n); VER = new Uint32Array(n); FE = new Uint32Array(n); HK = new Int32Array(n * 3); HF = new Float32Array(n * 3); gen = 0; }
    return R;
  }
  /* 3 = boca ou portal (dá para passar, mas custa caro). 0 fechado, 1 livre com sobra, 2 livre mas apertado (aí confere também o meio do passo: um poste fino pode caber entre dois quadrados) */
  const mede = (R, k) => { const x = R.x0 + k % R.W + 0.5, z = R.z0 + Math.floor(k / R.W) + 0.5; return R.L[k] = blocked(x, z, FOLGA) ? 0 : evita().some(e => Math.hypot(x - e.x, z - e.z) < e.r) ? 3 : blocked(x, z, FOLGA + 0.15) ? 2 : 1; };
  const livre = (R, i, j) => { if (i < 0 || j < 0 || i >= R.W || j >= R.H) return false; const k = j * R.W + i, v = R.L[k]; return (v < 0 ? mede(R, k) : v) > 0; };
  const passa = (R, k, i, j, a, b) => (R.L[k] === 1 && R.L[b * R.W + a] === 1) || !blocked(R.x0 + (i + a) / 2 + 0.5, R.z0 + (j + b) / 2 + 0.5, 0.46);
  /* fila de prioridade */
  function entra(k, f) { if (hn >= HK.length) return; let i = hn++; while (i > 0) { const p = (i - 1) >> 1; if (HF[p] <= f) break; HF[i] = HF[p]; HK[i] = HK[p]; i = p; } HF[i] = f; HK[i] = k; }
  function sai() { const k = HK[0], f = HF[--hn], q = HK[hn]; let i = 0; for (;;) { let c = 2 * i + 1; if (c >= hn) break; if (c + 1 < hn && HF[c + 1] < HF[c]) c++; if (HF[c] >= f) break; HF[i] = HF[c]; HK[i] = HK[c]; i = c; } HF[i] = f; HK[i] = q; return k; }
  const VIZ = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.4142], [1, -1, 1.4142], [-1, 1, 1.4142], [-1, -1, 1.4142]];
  /* perto de quina custa um pouco mais: o herói passa pelo meio, não raspando */
  const quina = (R, i, j) => (R.L[j * R.W + i] === 3 ? 14 : 0) + (livre(R, i + 1, j) && livre(R, i - 1, j) && livre(R, i, j + 1) && livre(R, i, j - 1) ? 0 : 0.7);
  function pertoLivre(R, i, j, n, si, sj) { if (livre(R, i, j)) return [i, j]; for (let r = 1; r <= n; r++) { let b = null, bd = 1e9; for (let a = -r; a <= r; a++) for (const [x, y] of [[i + a, j - r], [i + a, j + r], [i - r, j + a], [i + r, j + a]]) if (livre(R, x, y)) { const d = Math.hypot(x - i, y - j) + 0.01 * Math.hypot(x - si, y - sj); if (d < bd) { bd = d; b = [x, y]; } } if (b) return b; } return null; }
  function acha(sx, sz, tx, tz, lim = 1e9) {
    const R = regiao(sx, sz); if (!R) return null; const W = R.W, si = Math.floor(sx - R.x0), sj = Math.floor(sz - R.z0); if (si < 0 || sj < 0 || si >= W || sj >= R.H) return null;
    const T = pertoLivre(R, Math.max(0, Math.min(W - 1, Math.floor(tx - R.x0))), Math.max(0, Math.min(R.H - 1, Math.floor(tz - R.z0))), 7, si, sj); if (!T) return null; const [ti, tj] = T, tk = tj * W + ti, sk = sj * W + si;
    const h = k => { const a = Math.abs(k % W - ti), b = Math.abs(Math.floor(k / W) - tj); return a > b ? a + 0.4142 * b : b + 0.4142 * a; };
    /* já se sabe que não dá para chegar lá: não procura no mapa inteiro de novo a cada instante */
    if (R.nao && R.nao.tk === tk && performance.now() - R.nao.t < 9000 && Math.abs(R.nao.sk % W - si) + Math.abs(Math.floor(R.nao.sk / W) - sj) < 5) return R.nao.pts ? Object.assign(R.nao.pts.slice(), { custo: R.nao.pts.custo, chegou: false }) : null;
    gen++; hn = 0; G[sk] = 0; VER[sk] = gen; DE[sk] = -1; entra(sk, h(sk)); let fim = -1, mk = sk, mh = h(sk);
    while (hn) {
      const k = sai(); if (FE[k] === gen) continue; FE[k] = gen; if (k === tk) { fim = k; break; } const hk = h(k); if (hk < mh) { mh = hk; mk = k; } if (G[k] > lim) break;
      const i = k % W, j = (k - i) / W;
      for (let v = 0; v < 8; v++) { const [di, dj, c] = VIZ[v], a = i + di, b = j + dj; if (!livre(R, a, b) || (v > 3 && (!livre(R, i + di, j) || !livre(R, i, j + dj)))) continue; const n = b * W + a; if (FE[n] === gen || !passa(R, k, i, j, a, b)) continue; const g = G[k] + c + quina(R, a, b); if (VER[n] !== gen || g < G[n]) { VER[n] = gen; G[n] = g; DE[n] = k; entra(n, g + h(n)); } }
    }
    const chegou = fim >= 0; if (!chegou) { if (mk === sk || mh > h(sk) - 3) { R.nao = { tk, sk, t: performance.now(), pts: null }; return null; } fim = mk; }
    const pts = []; for (let k = fim; k >= 0 && k !== sk; k = DE[k]) pts.push({ x: R.x0 + k % W + 0.5, z: R.z0 + Math.floor(k / W) + 0.5 }); pts.reverse(); pts.custo = G[fim]; pts.chegou = chegou; if (!chegou) R.nao = { tk, sk, t: performance.now(), pts: Object.assign(pts.slice(), { custo: pts.custo }) }; return pts;
  }
  function maisPerto(sx, sz, lista, lim) {
    const R = regiao(sx, sz); if (!R || !lista.length) return null; const W = R.W, si = Math.floor(sx - R.x0), sj = Math.floor(sz - R.z0), alvo = new Map(); if (si < 0 || sj < 0 || si >= W || sj >= R.H) return null;
    for (const o of lista) { const i = Math.floor(o.x - R.x0), j = Math.floor(o.z - R.z0); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) if (i + a >= 0 && j + b >= 0 && i + a < W && j + b < R.H) { const k = (j + b) * W + i + a; if (!alvo.has(k) || !(a || b)) alvo.set(k, o); } }
    gen++; hn = 0; const sk = sj * W + si; G[sk] = 0; VER[sk] = gen; entra(sk, 0);
    while (hn) { const k = sai(); if (FE[k] === gen) continue; FE[k] = gen; if (G[k] > lim) return null; const o = alvo.get(k); if (o) return { o, custo: G[k] }; const i = k % W, j = (k - i) / W; for (let v = 0; v < 8; v++) { const [di, dj, c] = VIZ[v], a = i + di, b = j + dj; if (!livre(R, a, b) || (v > 3 && (!livre(R, i + di, j) || !livre(R, i, j + dj)))) continue; const n = b * W + a; if (FE[n] === gen || !passa(R, k, i, j, a, b)) continue; const g = G[k] + c; if (VER[n] !== gen || g < G[n]) { VER[n] = gen; G[n] = g; entra(n, g); } } }
    return null;
  }
  function sujo(x, z, r) { for (const R of regs.values()) { const a = Math.floor(x - r - 1 - R.x0), b = Math.ceil(x + r + 1 - R.x0), c = Math.floor(z - r - 1 - R.z0), d = Math.ceil(z + r + 1 - R.z0); if (b < 0 || d < 0 || a >= R.W || c >= R.H) continue; for (let j = Math.max(0, c); j <= Math.min(R.H - 1, d); j++) for (let i = Math.max(0, a); i <= Math.min(R.W - 1, b); i++) R.L[j * R.W + i] = -1; R.nao = null; } }
  /* a cada quadro: preenche o mapa aos poucos (até 0,8 ms) e, depois de pronto, fica conferindo devagar se algo mudou (porta que abriu, muro que caiu) */
  function tick() { const R = regiao(P.x, P.z); if (!R) return; const t0 = performance.now(), n = R.W * R.H; if (!R.feito) { do { for (let q = 0; q < 60; q++) { if (R.L[R.p] < 0) mede(R, R.p); if (++R.p >= n) { R.p = 0; R.feito = true; return; } } } while (performance.now() - t0 < 0.8); } else for (let q = 0; q < 90; q++) { mede(R, R.p); if (++R.p >= n) { R.p = 0; R.nao = null; } } }
  /* o herói empacou indo para lá: esse quadrado fica fechado até a próxima conferência e o caminho dá a volta */
  function entupiu(q) { const R = regiao(q.x, q.z); if (!R) return; const i = Math.floor(q.x - R.x0), j = Math.floor(q.z - R.z0); if (i >= 0 && j >= 0 && i < R.W && j < R.H) R.L[j * R.W + i] = 0; }
  const cobre = (a, b) => { const p = caixa(a.x, a.z), q = p && caixa(b.x, b.z); return !!q && p[0] === q[0]; };
  return { acha, maisPerto, cruza, evita, sujo, tick, cobre, entupiu, regiao, /* a grade do andar também desenha a planta no minimapa (mapas.js) */ limpa(x, z) { const R = regiao(x, z); if (R) { R.L.fill(-1); R.feito = false; R.p = 0; R.nao = null; } }, regs };
})();
