// =====================================================================
//  🌊 Nado e mergulho (24/12). Pedido do Rone para as Catacumbas: "pra entrar nela não vai ser fácil, tem que nadar pra
//  baixo e não só pôr o pé na água rasinha". O jogo não tinha nado; aqui ele vale para qualquer água funda que se registre:
//   Nado.aguas.push({ dentro(x, z) → está em cima dessa água?, sup: altura da superfície, fundo(x, z) → chão embaixo,
//                     bate(x, z, y, r) → parede para quem nada, tampa(x, z, y, ny) → altura em que bate a cabeça ou o pé (ou null),
//                     ar: [[x, y, z, r]] colunas de bolhas que enchem o fôlego, rota: [[x, y, z]] caminho do AUTO,
//                     margem() → acorda aqui quando o ar acaba, dica: texto na superfície, folego: segundos })
//  Quem joga: botão grande (ou Shift) mergulha, pulo (ou Espaço) sobe. Sem apertar nada o corpo volta devagar para cima.
//  Com o AUTO ligado o herói nada sozinho pela rota. Acabou o fôlego: desmaia e acorda na margem.
// =====================================================================
'use strict';
const Nado = (() => {
  const aguas = [], S = { ativo: false, sob: false, camSob: false, ar: 40, max: 40, desce: false, sobe: false, vy: 0, vx: 0, vz: 0, ang: 0, i: 0, forca: 0, bolha: 0, some: 0, W: null, quer: 0, dica: 0 };
  const ALT = 1.05, liso = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const css = document.createElement('style'); css.textContent = `
    #nado { position: fixed; left: 50%; bottom: calc(58px + env(safe-area-inset-bottom)); transform: translateX(-50%); z-index: 30; display: none; pointer-events: none; text-align: center; font: 800 12px Nunito, sans-serif; color: #dff6ff; text-shadow: 0 1px 3px #000, 0 0 8px #000; }
    #nado.on { display: block; } #nado .bs { display: flex; gap: 4px; justify-content: center; margin-bottom: 4px; }
    #nado .bs i { width: 15px; height: 15px; border-radius: 50%; background: radial-gradient(circle at 34% 30%, #fff 0 12%, #b8f0ff 22%, rgba(70,170,210,.75) 58%, rgba(150,230,255,.95) 100%); box-shadow: 0 0 6px rgba(120,220,255,.6), 0 1px 3px rgba(0,0,0,.7); transition: transform .25s, opacity .25s; }
    #nado .bs i.v { transform: scale(.25); opacity: .25; } #nado.falta .bs i:not(.v) { background: radial-gradient(circle at 34% 30%, #fff 0 12%, #ffc0b0 24%, rgba(220,70,50,.85) 62%); animation: nadoP .5s infinite alternate; } @keyframes nadoP { to { transform: scale(1.22); } }
    #nado button { pointer-events: auto; margin-top: 2px; padding: 6px 16px; border-radius: 16px; border: 1.5px solid #c9a24a; background: linear-gradient(#14384a, #0a1c28); color: #fff2cc; font: 800 13px Nunito, sans-serif; box-shadow: 0 2px 8px rgba(0,0,0,.6); }
    #nado-veu { position: fixed; inset: 0; pointer-events: none; z-index: 2; opacity: 0; transition: opacity .3s; background: radial-gradient(ellipse at 50% 30%, rgba(60,170,170,.10), rgba(4,40,52,.34) 70%, rgba(0,12,20,.72)); } #nado-veu.on { opacity: 1; }
    #tbtns .nado-ic { position: absolute; inset: 0; width: 100%; height: 100%; border-radius: 50%; pointer-events: none; display: none; } body.nadando #tbtns .nado-ic { display: block; } body.nadando #t-dash, body.nadando #t-talk { display: none !important; } body.nadando #tbtns .ico-bt { visibility: hidden; } body.nadando #t-atk, body.nadando #t-jump { color: transparent; }`; document.head.appendChild(css);
  const el = document.createElement('div'); el.id = 'nado'; el.innerHTML = '<div class="bs">' + '<i></i>'.repeat(10) + '</div><span></span><br><button>Descer sozinho</button>'; document.body.appendChild(el);
  const veu = document.createElement('div'); veu.id = 'nado-veu'; document.body.appendChild(veu);
  const bot = el.querySelector('button'); bot.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); if (AUTO.on) autoStop(''); else sozinho(); });

  // ---------------- botões: o grande vira MERGULHAR, o do pulo vira SUBIR (desenhos feitos aqui, no jeito dos pintados)
  function icone(baixo) {
    const c = document.createElement('canvas'), N = 144; c.width = c.height = N; const g = c.getContext('2d'), q = g.createRadialGradient(N * .4, N * .3, 6, N / 2, N / 2, N * .56); q.addColorStop(0, baixo ? '#2f8fa8' : '#7fd8e8'); q.addColorStop(.55, baixo ? '#0e4a60' : '#2c8aa6'); q.addColorStop(1, baixo ? '#031a26' : '#0c3c50'); g.fillStyle = q; g.beginPath(); g.arc(N / 2, N / 2, N / 2 - 2, 0, 7); g.fill();
    g.save(); g.beginPath(); g.arc(N / 2, N / 2, N / 2 - 5, 0, 7); g.clip(); for (let i = 0; i < 4; i++) { g.strokeStyle = `rgba(190,245,255,${.30 - i * .05})`; g.lineWidth = 5; g.beginPath(); for (let x = -4; x <= N + 4; x += 4) g.lineTo(x, 28 + i * 9 + Math.sin(x * .09 + i * 1.7) * 5); g.stroke(); }
    for (const [x, y, r] of [[30, 98, 7], [40, 78, 4], [112, 92, 6], [104, 112, 9], [116, 70, 4], [28, 116, 4]]) { g.fillStyle = 'rgba(210,250,255,.30)'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.strokeStyle = 'rgba(230,252,255,.85)'; g.lineWidth = 1.6; g.stroke(); g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.arc(x - r * .3, y - r * .35, r * .22, 0, 7); g.fill(); } g.restore();
    g.save(); g.translate(N / 2, N / 2 + (baixo ? 6 : 2)); if (!baixo) g.scale(1, -1); g.beginPath(); g.moveTo(-13, -38); g.quadraticCurveTo(0, -31, 13, -38); g.lineTo(12, 4); g.lineTo(33, 1); g.quadraticCurveTo(14, 20, 0, 44); g.quadraticCurveTo(-14, 20, -33, 1); g.lineTo(-12, 4); g.closePath(); const f = g.createLinearGradient(-20, -40, 20, 40); f.addColorStop(0, '#fffdf0'); f.addColorStop(.5, '#ffe6a0'); f.addColorStop(1, '#d89a34'); g.shadowColor = 'rgba(0,0,0,.7)'; g.shadowBlur = 8; g.shadowOffsetY = 3; g.fillStyle = f; g.fill(); g.shadowColor = 'transparent'; g.lineWidth = 3; g.strokeStyle = '#5a3410'; g.stroke(); g.restore(); return c.toDataURL();
  }
  function botoes() { for (const [id, b] of [['t-atk', true], ['t-jump', false]]) { const o = document.getElementById(id); if (!o || o.querySelector('.nado-ic')) continue; const i = document.createElement('img'); i.className = 'nado-ic'; i.alt = ''; i.src = icone(b); o.appendChild(i); const nome = b ? 'desce' : 'sobe', larga = () => { S[nome] = false; }; o.addEventListener('pointerdown', () => { if (S.ativo) { S[nome] = true; if (AUTO.on) autoStop(''); } }); for (const e of ['pointerup', 'pointercancel', 'pointerleave']) o.addEventListener(e, larga); } }

  // ---------------- começar, parar, desmaiar
  function sozinho() { const W = S.W; if (!W || !W.rota) return; S.i = 0; let bd = 1e9; W.rota.forEach((q, i) => { const d = Math.hypot(q[0] - P.x, q[2] - P.z, (q[1] - P.y) * 1.3) + (W.tampa && W.tampa(P.x, P.z, P.y, q[1]) !== null ? 40 : 0); if (d < bd) { bd = d; S.i = i; } }); S.guia = true; AUTO.on = true; document.body.classList.add('walking'); }
  function entra(W) { S.ativo = true; S.W = W; S.vy = Math.max(-3, P.vy * .4); S.max = W.folego || 40; S.ar = S.max; S.i = 0; S.guia = AUTO.on && !!W.rota && !!P.qGo && W.dentro(P.qGo.x, P.qGo.z);   /* veio andando sozinho para dentro do poço: continua sozinho até o fundo */ P.sit = false; botoes(); document.body.classList.add('nadando'); el.classList.add('on'); S.dica = 7; if (P.montado && typeof Montaria !== 'undefined' && Montaria.descer) Montaria.descer(); espirra(P.x, W.sup, P.z, 26); if (typeof Som !== 'undefined') Som.toca('onda_agua', { vol: .75, tom: .9 }); }
  function sai() { S.ativo = S.sob = false; S.W = null; S.desce = S.sobe = false; document.body.classList.remove('nadando'); el.classList.remove('on', 'falta'); }
  function desmaia() { const W = S.W; if (typeof blackout === 'function') blackout(); log('🫧 O ar acabou e tudo escureceu. As águas te devolveram à margem. Procure as <b>colunas de bolhas</b>: elas enchem os pulmões.', 'bad'); P.hp = Math.max(1, Math.min(P.hp, stats.maxHp() * .4)); if (AUTO.on) autoStop(''); sai(); veu.classList.remove('on'); if (W.margem) W.margem(); }

  // ---------------- bolhas e respingos (um desenho de pontos só)
  const NB = 90, pB = new Float32Array(NB * 3).fill(-999), vB = new Float32Array(NB * 4), gB = new THREE.BufferGeometry(); gB.setAttribute('position', new THREE.BufferAttribute(pB, 3).setUsage(THREE.DynamicDrawUsage)); let iB = 0;
  const tB = (() => { const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d'); g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 2.4; g.beginPath(); g.arc(16, 16, 12, 0, 7); g.stroke(); g.fillStyle = 'rgba(255,255,255,.18)'; g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(11, 11, 3, 0, 7); g.fill(); return new THREE.CanvasTexture(c); })();
  const mB = new THREE.Points(gB, new THREE.PointsMaterial({ map: tB, size: .2, color: 0xc8f4ff, transparent: true, depthWrite: false, opacity: .85, toneMapped: false })); mB.frustumCulled = false; mB.visible = false; mB.userData._nc = false; scene.add(mB);
  function gota(x, y, z, vx, vy, vz, tipo) { const i = iB++ % NB; pB.set([x, y, z], i * 3); vB.set([vx, vy, vz, tipo], i * 4); }
  function espirra(x, y, z, n) { mB.visible = true; for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = 1 + Math.random() * 2.4; gota(x + Math.sin(a) * .4, y + .05, z + Math.cos(a) * .4, Math.sin(a) * v, 2 + Math.random() * 2.6, Math.cos(a) * v, 2); } }
  function pontos(dt) {
    const sup = S.W ? S.W.sup : S.some > 0 ? S.supA : -999; let v = false;
    for (let i = 0; i < NB; i++) { const j = i * 3, k = i * 4, t = vB[k + 3]; if (!t) continue; v = true; if (t === 1) { vB[k + 1] += (1.9 - vB[k + 1]) * dt * 3; pB[j] += (vB[k] + Math.sin(time * 5 + i) * .3) * dt; pB[j + 1] += vB[k + 1] * dt; pB[j + 2] += (vB[k + 2] + Math.cos(time * 4 + i) * .3) * dt; if (pB[j + 1] > sup) vB[k + 3] = 0; } else { vB[k + 1] -= 9 * dt; pB[j] += vB[k] * dt; pB[j + 1] += vB[k + 1] * dt; pB[j + 2] += vB[k + 2] * dt; if (pB[j + 1] < sup - .1) vB[k + 3] = 0; } if (!vB[k + 3]) pB[j + 1] = -999; }
    mB.visible = v; if (v) gB.attributes.position.needsUpdate = true;
  }

  // ---------------- o corpo na água: chamado no lugar da gravidade. Devolve true quando está nadando
  function passo(dt, vx, vz) {
    const W = S.W && S.W.dentro(P.x, P.z) ? S.W : aguas.find(a => a.dentro(P.x, P.z)); if (!W) { if (S.ativo) sai(); return false; }
    const chao = W.fundo(P.x, P.z), fundo = W.sup - chao; if (fundo < ALT + .1 || P.y > W.sup + .3) { if (S.ativo) { sai(); P.vy = 0; } return false; }   /* raso: anda; caindo de fora: cai */
    if (!S.ativo) entra(W); else if (W !== S.W) { S.W = W; S.max = W.folego || 40; S.ar = Math.max(S.ar, S.max * .5); S.i = 0; }   /* saiu de uma água direto em outra */
    const tona = W.sup - ALT; if (P.y < chao - .5 || P.y < -900) P.y = tona;
    const quer = AUTO.on && S.guia && S.quer ? S.quer : (S.desce || keys.shift ? -1 : 0) + (S.sobe || keys[' '] ? 1 : 0); S.quer = 0;
    let alvo = quer < 0 ? 4.4 * quer : quer > 0 ? 4.6 * quer : P.y < tona - .06 ? .5 : 0; if (S.forca > 0) { S.forca -= dt; alvo = 3.4; } S.vy += (alvo - S.vy) * Math.min(1, dt * 3.6); if (P.buraco) S.vy = 0;
    let ny = P.y + S.vy * dt; if (W.tampa) { const t = W.tampa(P.x, P.z, P.y, ny); if (t !== null) { ny = t; S.vy = 0; } } if (ny < chao + .1) { ny = chao + .1; S.vy = Math.max(0, S.vy); } if (ny > tona) { if (S.sob && S.vy > 2) espirra(P.x, W.sup, P.z, 18); ny = tona + Math.sin(time * 2.1) * .05; S.vy = 0; }
    P.y = ny; P.vy = 0; P.onGround = false; const antes = S.sob; S.sob = P.y < tona - .55; if (S.sob && !antes) { espirra(P.x, W.sup, P.z, 14); if (typeof Som !== 'undefined') Som.toca('onda_agua', { vol: .55, tom: .7 }); }
    /* fôlego */ if (!S.sob) S.ar = Math.min(S.max, S.ar + dt * 16); else { S.ar -= dt; for (const [x, y, z, r, h] of W.ar || []) if (Math.hypot(P.x - x, P.z - z) < r && P.y > y - 2 && P.y < y + (h || 8)) { S.ar = Math.min(S.max, S.ar + dt * 14); if (Math.random() < dt * 14) gota(P.x + rand(-.5, .5), P.y + rand(0, 1.4), P.z + rand(-.5, .5), 0, 1.4, 0, 1); } if (S.ar <= 0) { desmaia(); return true; } }
    if (S.sob && (S.bolha -= dt) <= 0) { S.bolha = S.ar < 8 ? .45 : 1.5; for (let i = 0; i < 3; i++) gota(P.x + Math.sin(P.face) * .3, P.y + 1.4, P.z + Math.cos(P.face) * .3, rand(-.3, .3), .8, rand(-.3, .3), 1); if (typeof Som !== 'undefined') Som.toca('a_gota', { vol: .35, tom: .7 + Math.random() * .7 }); }
    /* braçada */ if (S.mexe && (S.rema = (S.rema || 0) - dt) <= 0) { S.rema = S.sob ? .95 : .62; if (typeof Som !== 'undefined') Som.toca('p_agua', { vol: S.sob ? .5 : .7, tom: S.sob ? .6 : .85 }); if (!S.sob) espirra(P.x, W.sup, P.z, 3); }
    /* inclinação do corpo na tela: a cabeça aponta para onde ele nada */
    const cy = camS.yaw, dir = vx * Math.cos(cy) - vz * Math.sin(cy), frente = -(vx * Math.sin(cy) + vz * Math.cos(cy)), cima = S.vy + (S.sob ? frente * Math.sin(camS.pitch) * .7 : 0), vel = Math.hypot(dir, cima); let a = 0; if (S.sob ? vel > .8 : Math.abs(dir) > .8) a = S.sob ? Math.atan2(-dir, cima) : -Math.sign(dir) * .95; let df = ((a - S.ang + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI; S.ang += df * Math.min(1, dt * 5); if (Math.abs(S.ang) > Math.PI) S.ang -= Math.sign(S.ang) * 2 * Math.PI; S.mexe = Math.hypot(vx, vz) > .5 || Math.abs(S.vy) > 1; S.dx = vx; S.dz = vz;
    return true;
  }
  /* o AUTO na água: segue a rota em 3D */
  function auto() {
    const W = S.W; if (!W || !W.rota) return null; if (!S.guia) return null; const q = W.rota[Math.min(S.i, W.rota.length - 1)], dx = q[0] - P.x, dz = q[2] - P.z, dy = q[1] - P.y, d = Math.hypot(dx, dz); if (d < .8 && Math.abs(dy) < 1.1) { if (S.i < W.rota.length - 1) S.i++; else { AUTO.on = false; document.body.classList.remove('walking'); return { x: 0, z: 0 }; } }
    S.quer = Math.max(-1, Math.min(1, dy / 1.2)); const k = d > .5 ? Math.min(1, d / 1.5) : 0, l = d || 1; return { x: dx / l * k, z: dz / l * k };
  }
  /* câmera: ou toda fora ou toda dentro da água */
  function camera2(cy) { if (!S.ativo) return cy; const sup = S.W.sup; return S.sob && P.y < sup - 2.1 ? Math.min(cy, sup - .45) : Math.max(cy, sup + .4); }
  function update(dt) {
    pontos(dt); if (S.W) { S.supA = S.W.sup; S.some = 1; } else S.some = Math.max(0, S.some - dt); const cs = S.ativo && camera.position.y < S.W.sup; if (cs !== S.camSob) { S.camSob = cs; veu.classList.toggle('on', cs); if (typeof Som !== 'undefined' && Som.abafa) Som.abafa(cs); }
    if (typeof POST !== 'undefined' && POST && POST.onda) { POST.onda.value += ((cs ? 1 : 0) - POST.onda.value) * Math.min(1, dt * 4); POST.t.value = time % 1000; }
    if (!S.ativo) return; const n = Math.ceil(S.ar / S.max * 10 - .001); if (S.nB !== n) { S.nB = n; el.querySelectorAll('i').forEach((b, i) => b.classList.toggle('v', i >= n)); el.classList.toggle('falta', n <= 3); }
    const tx = AUTO.on && S.guia ? 'Nadando sozinho…' : S.sob ? (S.ar < S.max * .3 ? 'O ar está acabando!' : '') : S.W.dica ? S.W.dica : TOUCH ? 'Segure o botão grande para mergulhar' : 'Segure Shift para mergulhar · Espaço sobe'; if (S.tx !== tx) { S.tx = tx; el.querySelector('span').textContent = tx; } const bt = S.W.rota ? (AUTO.on ? 'Parar' : S.W.botao || 'Descer sozinho') : ''; if (S.bt !== bt) { S.bt = bt; bot.textContent = bt; bot.style.display = bt ? '' : 'none'; }
  }
  return { aguas, S, passo, auto, get guiado() { return S.ativo && S.guia; }, camera: camera2, update, sozinho, espirra, gota, get ativo() { return S.ativo; }, get sob() { return S.sob; }, get camSob() { return S.camSob; }, impulso(t) { S.forca = t; S.sob = true; } };
})();
