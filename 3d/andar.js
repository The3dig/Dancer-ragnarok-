// =====================================================================
//  👣 O jeito de andar e de correr dos heróis (25/12). O Rone: "eles tão andando igual João bobo, não tá um andar normal".
//  O movimento que vinha com os modelos balançava o corpo 8,5 graus para cada lado e quase não abria as pernas. Aqui os dois
//  movimentos são calculados para cada esqueleto, uma vez, quando o modelo chega:
//   - o PÉ manda: fica preso no chão enquanto apoia, sai pela ponta, passa dobrado por baixo do corpo e volta a pisar na frente; a
//     coxa e a canela saem de uma conta (o joelho dobra para a frente);
//   - o quadril sobe e desce com o apoio, gira um pouco com a passada e NÃO tomba de lado; o peito gira ao contrário; a cabeça fica firme;
//   - o braço vai ao contrário da perna do mesmo lado; a mão que segura arma vai e vem sem virar a arma;
//   - cabelo, cauda e saia vão atrás, com atraso.
//  Andar.troca(cls, cena, malha, clipes) devolve os clipes do modelo com 'andando' e 'correndo' novos (1 segundo = duas passadas).
//  Teste: node scripts/teste/passarela.js (fotos em fila, de lado e de frente).
// =====================================================================
'use strict';
const Andar = (() => {
  const PI = Math.PI, T2 = PI * 2, G = PI / 180, S = Math.sin, C = Math.cos, N = 24, X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1);
  /* o que cada um carrega (a mão não pode virar a arma ou o livro) e quem usa vestido comprido */
  const JEITO = { kravenox: {}, thornox: { arma: 'd' }, lyra: { arma: 'd', vestido: 1 }, seraphyne: { arma: 'd', vestido: 1 }, erya: { arma: 'd', livro: 'e', vestido: 1 }, mae: { arma: 'd', vestido: 1 } };
  /* apoio: parte da volta com o pé no chão; a, b: quanto o pé vai na frente e atrás (em pernas); sobe: altura do pé na volta; alto e pula: altura do quadril e o sobe e desce; o resto em graus */
  const MODO = {
    andando: { apoio: .60, a: .36, b: .38, sobe: .17, pico: 1.0, alto: .962, pula: .016, desce: 1, inclina: 1.5, peito: 1.5, cabeca: -2.5, gira: 3.6, giraP: 7.5, tomba: 1.0, braco: 21, cot: 10, cotV: 7, cauda: 1, solta: 3 },
    correndo: { apoio: .36, a: .42, b: .56, sobe: .50, pico: .74, alto: .868, pula: .050, desce: -1, inclina: 7, peito: 6.5, cabeca: -10, gira: 5.5, giraP: 12.5, tomba: 1.2, braco: 41, cot: 52, cotV: 16, cauda: 2, solta: 12 },
  };
  /* caminho do pé (para a frente, altura), em pernas; p de 0 a 1, 0 = encosta na frente */
  function pe(M, p) {
    p = ((p % 1) + 1) % 1; if (p < M.apoio) return [M.a - (M.a + M.b) * p / M.apoio, 0];
    const u = (p - M.apoio) / (1 - M.apoio), m = -(M.a + M.b) / M.apoio * (1 - M.apoio) * .52, u2 = u * u, u3 = u2 * u; return [(2 * u3 - 3 * u2 + 1) * -M.b + (u3 - 2 * u2 + u) * m + (-2 * u3 + 3 * u2) * M.a + (u3 - u2) * m, M.sobe * Math.pow(S(PI * Math.pow(u, M.pico)), 1.15)];
  }
  /* coxa e canela (ângulos para a frente, em radianos) que levam a sola até o ponto (z, y) com o quadril na altura h */
  function perna(L1, L2, z, y) { const d = Math.min((L1 + L2) * .9985, Math.max(Math.abs(L1 - L2) * 1.05 + .001, Math.hypot(z, y))), g = Math.atan2(z, y), A = Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d)))), B = Math.acos(Math.max(-1, Math.min(1, (L2 * L2 + d * d - L1 * L1) / (2 * L2 * d)))); return [g + A, g - B]; }

  /* tamanho do pé a partir da canela: quanto tem na frente (dedos) e atrás (calcanhar) */
  function medePe(cena, B) { let f = 0, h = 0; cena.traverse(o => { if (!o.isSkinnedMesh) return; const i = o.skeleton.bones.findIndex(b => b.name === 'pe_e'), P = o.geometry.attributes.position, J = o.geometry.attributes.skinIndex, W = o.geometry.attributes.skinWeight; if (i < 0) return; const z0 = B.pe_e.w.z; for (let v = 0; v < P.count; v++) { let w = 0; for (let k = 0; k < 4; k++) { const j = k === 0 ? J.getX(v) : k === 1 ? J.getY(v) : k === 2 ? J.getZ(v) : J.getW(v); if (j === i) w += k === 0 ? W.getX(v) : k === 1 ? W.getY(v) : k === 2 ? W.getZ(v) : W.getW(v); } if (w > .85 && P.getY(v) < .07) { f = Math.max(f, P.getZ(v) - z0); h = Math.max(h, z0 - P.getZ(v)); } } }); return [Math.min(.20, f * .8), Math.min(.12, h * .8)]; }
  function gera(cls, nome, B, PE) {
    const M = MODO[nome], J = JEITO[cls] || {}, trilhas = {}, qy = {}, q = new THREE.Quaternion(), r = new THREE.Quaternion(), pos = [], tempos = Array.from({ length: N + 1 }, (_, i) => i / N), H0 = B.perna_e.w.y - 0, L2 = B.pe_e.w.y, L1 = H0 - L2, dress = J.vestido ? 1 : 0;
    /* gira o osso nos eixos do modelo (x: frente e trás, y: torção, z: de lado), por cima do descanso */
    const poe = (n, x, y = 0, z = 0) => { const b = B[n]; if (!b) return; q.setFromAxisAngle(Y, y * G).multiply(r.setFromAxisAngle(X, x * G)).multiply(r.setFromAxisAngle(Z, z * G)); const o = b.pw.clone().invert().multiply(q).multiply(b.pw).multiply(b.q); (trilhas[n] = trilhas[n] || []).push(o.x, o.y, o.z, o.w); };
    for (let i = 0; i <= N; i++) {
      const p = i / N, w = T2 * p, ma = M.apoio / 2, alt = H0 * (M.alto + M.desce * M.pula * C(2 * (w - T2 * ma))), incl = M.inclina * (dress ? .8 : 1), peitoI = M.peito * (dress ? .85 : 1), g = C(w + .25), k2 = 2 * w;
      B.quadril && pos.push(B.quadril.p.x, B.quadril.p.y + (alt - H0) + (H0 - H0), B.quadril.p.z);
      const tb = -M.tomba * C(w - T2 * ma); poe('quadril', incl, M.gira * g, tb); poe('tronco', peitoI + .8 * S(k2), -(M.gira + M.giraP) * g, -tb * 1.3); poe('cabeca', M.cabeca * (dress ? .85 : 1) - .8 * S(k2 - .5), M.giraP * g * .96, tb * .3);
      for (const [L, f] of [['e', 0], ['d', .5]]) {
        const amp = dress ? .84 : 1, [z, y] = pe(M, p + f), Y0 = y * H0 * (dress ? .72 : 1); let cx = 0, cn = 0, sobe = 0; for (let k = 0; k < 4; k++) { [cx, cn] = perna(L1, L2, z * H0 * amp, alt - Math.max(Y0, sobe)); sobe = cn < 0 ? -PE[0] * S(cn) : PE[1] * S(cn); }   /* a ponta (ou o calcanhar) encosta no chão, não entra nele */ poe('perna_' + L, -cx / G - incl, 0, 0); poe('pe_' + L, (cx - cn) / G, 0, 0);
        /* braços: ao contrário da perna do mesmo lado */
        const c = C(w + T2 * f + .1), arma = J.arma === L, livro = J.livro === L; if (arma) { poe('braco_' + L, M.braco * .40 * c - 4, 0, 0); poe('mao_' + L, -M.braco * .34 * c - incl - peitoI + 4, 0, 0); } else if (livro) { poe('braco_' + L, 3 * c - 6, 0, 0); poe('mao_' + L, -3 * c - 4, 0, 0); } else { poe('braco_' + L, M.braco * c * (c > 0 ? 1 : .86) - M.cot * .10, 0, 0); poe('mao_' + L, -M.cot + M.cotV * c, 0, 0); }
      }
      /* o que vai atrás */
      const at = k => S(k2 - k * .8), la = k => S(w - k * .7);
      if (dress) for (const k of [1, 2, 3]) poe('cauda' + k, M.solta * (k === 1 ? .9 : .6) + M.cauda * 1.6 * at(k), M.cauda * .7 * la(k), 0); else for (const k of [1, 2, 3]) poe('cauda' + k, (k === 1 ? M.solta * .7 : 0) + M.cauda * 1.7 * at(k), M.cauda * 2.6 * la(k), 0);
      poe('saia', M.solta * .30 + M.cauda * 1.1 * at(1), M.gira * .4 * g, 0); poe('asa_e', M.cauda * 1.5 * at(1), M.cauda * 1.6 * S(k2 - .4), 0); poe('asa_d', M.cauda * 1.5 * at(1), -M.cauda * 1.6 * S(k2 - .4), 0);
    }
    const tr = Object.entries(trilhas).map(([n, v]) => new THREE.QuaternionKeyframeTrack(n + '.quaternion', tempos, v)); tr.push(new THREE.VectorKeyframeTrack('quadril.position', tempos, pos)); return new THREE.AnimationClip(nome, 1, tr);
  }
  /* o descanso de cada osso: a pose média do andar que veio no modelo (braços e mãos já no jeito de cada um segurar as coisas) */
  function descanso(cena, clipes) {
    const B = {}, velho = clipes.find(c => c.name === 'andando'), med = {}; if (velho) for (const t of velho.tracks) { const [n, o] = t.name.split('.'); if (o !== 'quaternion') continue; const v = t.values, a = [v[0], v[1], v[2], v[3]], s = [0, 0, 0, 0]; for (let i = 0; i < v.length - 4; i += 4) { const k = v[i] * a[0] + v[i + 1] * a[1] + v[i + 2] * a[2] + v[i + 3] * a[3] < 0 ? -1 : 1; for (let j = 0; j < 4; j++) s[j] += k * v[i + j]; } med[n] = new THREE.Quaternion(...s).normalize(); }
    const anda = (o, pw, pp) => { const q = (o.isBone && !/^(perna|pe|quadril|tronco|cabeca)/.test(o.name) && med[o.name]) || o.quaternion.clone(), w = pw.clone().multiply(q), p = o.position.clone().multiply(o.scale.x === 1 ? new THREE.Vector3(1, 1, 1) : new THREE.Vector3(1, 1, 1)).applyQuaternion(pw).add(pp); if (o.isBone) B[o.name] = { q, pw: pw.clone(), w: p, p: o.position.clone() }; for (const f of o.children) anda(f, w, p); };
    anda(cena, new THREE.Quaternion(), new THREE.Vector3()); return B;
  }
  function troca(cls, cena, clipes) {
    try { const B = descanso(cena, clipes); if (!B.perna_e || !B.pe_e || !B.quadril) return clipes; const PE = medePe(cena, B), novos = ['andando', 'correndo'].map(n => gera(cls, n, B, PE)); if (window.ANDAR_DIZ) console.log('pé', cls, PE); return [...clipes.filter(c => c.name !== 'andando' && c.name !== 'correndo'), ...novos]; } catch (e) { console.warn('andar', cls, e); return clipes; }
  }
  /* voltas por segundo para a velocidade (m/s) e o tamanho: quanto mais rápido, mais passadas, sem virar desenho acelerado */
  const ritmo = (vel, tam, r) => { const e = Math.pow(tam, .7); return (1 - r) * Math.max(.75, Math.min(1.5, vel / (1.32 * e))) + r * Math.max(1.55, Math.min(2.75, 1.05 + vel / (4.6 * e))); };
  const corre = vel => { const t = Math.max(0, Math.min(1, (vel - 2.3) / 1.3)); return t * t * (3 - 2 * t); };
  return { troca, ritmo, corre, MODO, JEITO };
})();
