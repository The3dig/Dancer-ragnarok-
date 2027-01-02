// =====================================================================
//  ⭐ Monstros Alfa (chefes médios): versões maiores e mais fortes dos bichos comuns, só para você.
//  01/01/2027 (o Rone: "é difícil achar os alfas pra matar eles", "Tudo morto né"). Antes havia um alfa só por vez, com um relógio
//  para todos, e só de oito bichos do começo: acima do nível 31 ninguém via alfa nenhum. Agora:
//   - todo bicho comum dos mapas abertos tem o seu alfa (36), no nível do mapa, sempre na mesma TOCA;
//   - cada um tem o próprio relógio: volta 10 minutos depois de cair (o intervalo é pedido do Rone) e, vivo, espera lá até você chegar;
//   - os relógios ficam no personagem (P.alfas = { tipo: quando volta }), então sair e entrar não zera nada;
//   - o modelo só existe perto de você (longe, o alfa é só um ponto no mapa): não pesa no celular.
//    Alfas.vivos() / falta(t) / pos(t) / aguenta(t)   quem está de pé, quanto falta, onde mora, se dá para você
//    Alfas.ir(t)       vai até ele e ataca; depois volta para a caça em que estava
//    Alfas.ronda()     vai de alfa em alfa até completar a missão que pede alfas
//  Os lugares foram escolhidos por conta: chão alcançável, longe de estrada, de NPC, de portal, de chefe e dos outros alfas.
//  Mudou um mapa? Confira com os roteiros de scripts/teste/alfas/ (o jeito de rodar está no LEIAME de lá).
// =====================================================================
'use strict';
const Alfas = (() => {
  const TOCA = {
    pompom: [-29, -17], zunzum: [-55, 72], fungolino: [31, 44], esferica: [8, -75], besouro: [78, 58], serpe: [69, -35], vermeDentes: [151, -27],
    caranguejo: [-516, -658], medusa: [-518, -718], tartaruga: [-504, -820], serpenteOnda: [-516, -870],
    raizNegra: [-96, -713], ecoCinza: [28, -727], larvaCinza: [112, -707], sentinelaMuralha: [72, -810], servoPrimeiro: [129, -788],
    larvaPernalta: [420, -783], raizOssuda: [384, -675], larvaCristal: [455, -723], larvaAntiga: [546, -776], memoria: [549, -840],
    maoPalida: [846, -727], sussurro: [794, -804], damaSemOlhos: [922, -705], sombraVale: [918, -775], guardaOssos: [882, -830],
    raizSuspensa: [1131, -703], ecoCidade: [1149, -720], sentinelaSubmersa: [1188, -810], cristalVivo: [1242, -708], larvaAbismo: [1258, -724],
    memoriaAfogada: [1504, -707], lumeErrante: [1524, -830], raizRio: [1606, -768], soldadoMemoria: [1582, -752], guardaEspinhos: [1658, -767],
  };
  /* os bichos sem medida própria no sprites.js: o alfa deles cresce menos quando o comum já é alto */
  const BASE = Object.keys(TOCA).filter(t => MOBDEF[t]).sort((a, b) => MOBDEF[a].lv - MOBDEF[b].lv), K = t => 'alfa_' + t;
  const GOLPE = { sentinelaMuralha: 1.45, servoPrimeiro: 1.35 };   /* o golpe é 1,7 vez o do comum; estes dois já batem muito para o nível (medido com roupa comum e poção vermelha) */
  for (const t of BASE) {
    const d = MOBDEF[t], s = SPR_MOBS[t];
    MOBDEF[K(t)] = { ...d, name: d.name + ' Alfa', lv: d.lv + 3, hp: d.hp * 9, atk: Math.round(d.atk * (GOLPE[t] || 1.7)), def: d.def + 3, xp: d.xp * 8, zeny: [d.zeny[0] * 6, d.zeny[1] * 8],
      speed: d.speed * 1.1, aggro: d.aggro ? Math.max(d.aggro, 9) : 0, respawn: 1e9, rad: 0.9, alfa: true, base: t,   /* bicho manso tem alfa manso: ele mora sempre ali e quem está começando passa por perto */
      drops: d.drops.filter(([id]) => !id.startsWith('isca_')).map(([id, ch]) => [id, ITEMS[id] && (ITEMS[id].kind === 'equip' || ITEMS[id].kind === 'carta') ? Math.min(1, ch * (ITEMS[id].kind === 'carta' ? 6 : 5)) : Math.min(1, ch * 2)]) };
    if (s) SPR_MOBS[K(t)] = { ...s, h: s.h * 1.6 };
  }
  const EVERY = 600e3, PERTO = TOUCH ? 58 : 82, ORDEM = ['praia', 'reino', 'valdora', 'floresta', 'vale', 'cidade', 'memorias'];   /* os mapas em fila, do jeito que as passagens ligam */
  const D = t => MOBDEF[K(t)], G0 = () => window.GAME_BASE || '', dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
  const relogio = s => { s = Math.max(0, Math.ceil(s / 1000)); return s >= 60 ? `${Math.floor(s / 60)} min${s % 60 && s < 180 ? ` ${s % 60} s` : ''}` : `${s} s`; };

  // ---------------- ⏳ o relógio de cada um
  const C = () => P.alfas && typeof P.alfas === 'object' ? P.alfas : (P.alfas = {});
  function falta(t) { const c = C(), v = c[t]; if (!v) return 0; const f = v - Date.now(); if (f > EVERY) { c[t] = Date.now() + EVERY; return EVERY; } /* relógio do aparelho voltou no tempo: nunca mais que os 10 minutos */ if (f <= 0) { delete c[t]; return 0; } return f; }
  const vivo = t => falta(t) <= 0;

  // ---------------- 🏠 a toca: o ponto marcado ou, se um mapa novo tapou, o chão livre mais perto
  const TC = {};
  function toca(t) {
    if (TC[t]) return TC[t]; const [x0, z0] = TOCA[t]; let x = x0, z = z0; for (let r = 0, k = 0; r < 14 && (blocked(x, z, 1) || isWater(x, z)); k++) { if (k % 12 === 0) r += 1.5; x = x0 + Math.cos(k * TAU / 12) * r; z = z0 + Math.sin(k * TAU / 12) * r; }
    let nome = ''; try { nome = ZONES[zoneOf(x, z)].name; } catch (e) { } return (TC[t] = { x, z, reg: mapaDe(x, z), nome });
  }
  const corpo = {}, pos = t => corpo[t] && !corpo[t].dead ? corpo[t] : toca(t);

  // ---------------- 💪 dá para você? (nível do bicho comum dele para cima; quem já caiu para ele espera subir mais dois níveis)
  const perdi = {}; const aguenta = t => P.lv >= D(t).lv - 3 && !(perdi[t] && P.lv < perdi[t] + 2);
  const vivos = () => BASE.filter(vivo);
  /* o melhor para ir agora: no mapa em que você está, o mais perto; fora dele, o mapa mais perto e, nele, o do seu nível */
  function melhor(fora) {
    const aqui = inTower(P.z) || emTerra(P.z) ? 'reino' : mapaDe(P.x, P.z), i0 = ORDEM.indexOf(aqui); let b = null, bn = 1e9;
    for (const t of BASE) { if (t === fora || !aguenta(t) || !vivo(t)) continue; const o = pos(t), r = toca(t).reg, h = Math.abs(ORDEM.indexOf(r) - i0), n = h * 1e4 + (h || inTower(P.z) ? Math.abs(P.lv - D(t).lv) : dist(o, P)); if (n < bn) { bn = n; b = t; } }
    return b;
  }
  const proximo = () => BASE.filter(aguenta).map(t => [falta(t), t]).sort((a, b) => a[0] - b[0])[0] || null;
  /* alguma etapa aberta dos amigos ainda pede alfas? */
  let pd = 0, pdT = 0; function pedem() { const a = Date.now(); if (a - pdT < 4000) return pd; pdT = a; pd = false; try { const s = Desafios.S(); pd = Object.values(Desafios.MESTRES).some(M => M.lista.some(d => d.pede.g && d.pede.g.alfa > s.g.alfa && !s.feito[d.id] && !(d.req && !s.feito[d.req]))); } catch (e) { } return pd; }

  // ---------------- 🐾 o corpo: nasce quando você chega perto, some quando você se afasta
  let ML = null;
  function luz(m) {   /* luz dourada que sobe dele, macia nas bordas, para achar no meio dos outros; apaga na luta */
    if (!ML) { const c = document.createElement('canvas'); c.width = 32; c.height = 128; const g = c.getContext('2d'), im = g.createImageData(32, 128); for (let y = 0; y < 128; y++) for (let x = 0; x < 32; x++) { const u = (x - 15.5) / 15.5, v = y / 127, a = Math.exp(-u * u * 7) * (1 - u * u) * Math.pow(v, 1.5) * Math.min(1, (1 - v) * 9), k = (y * 32 + x) * 4; im.data[k] = 255 * a; im.data[k + 1] = 190 * a; im.data[k + 2] = 84 * a; im.data[k + 3] = 255; } g.putImageData(im, 0, 0); ML = new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, opacity: .55, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }); }
    const q = new THREE.Sprite(ML); q.center.set(.5, 0); q.scale.set(3.4, 15, 1); q.position.y = -.1; q.raycast = () => { }; m.model.g.add(q); m.facho = q;
  }
  const apaga = m => { if (m.facho) { m.facho.removeFromParent(); m.facho = null; } };
  function some(t) { const m = corpo[t]; delete corpo[t]; if (!m || m.dead) return; m.dead = true; if (P.caca === m) P.caca = null; if (P.alvo === m) P.alvo = null; apaga(m); mobs = mobs.filter(o => o !== m); scene.remove(m.model.g); m.lab.remove(); }
  function nasce(t) { const o = toca(t), m = spawnMob(K(t), null, { x: o.x, z: o.z }); m.noRespawn = true; corpo[t] = m; luz(m); return m; }

  let tU = 0, dono = null, jaVi = null, solto = 0;
  function update(dt) {
    if (!running || (tU -= dt) > 0) return; tU = .4;
    if (dono !== P.name) { for (const t in corpo) some(t); dono = P.name; jaVi = null; ronda_ = espera = antes = null; for (const t in perdi) delete perdi[t]; }
    const fora = inTower(P.z); let novo = null, nd = PERTO;
    for (const t of BASE) {
      const m = corpo[t];
      if (m) {
        if (m.dead || !mobs.includes(m)) { delete corpo[t]; continue; }
        const d = dist(m, P); if (P.dead && m.state === 'chase' && d < 30) perdi[t] = P.lv;
        if (fora || d > PERTO + 26) { some(t); continue; }
        if (m.facho) m.facho.visible = m.state !== 'chase'; if (m.state === 'chase' && !m.forte && !aguenta(t) && d < 16) { m.forte = 1; log(`⚠️ <b>${D(t).name}</b> (Nv ${D(t).lv}) viu você e ainda é forte demais: afaste-se.`, 'bad'); }
      } else if (!fora && vivo(t)) { const d = dist(toca(t), P); if (d < nd) { nd = d; novo = t; } }
    }
    if (novo) nasce(novo);   /* um por vez: montar o modelo custa um quadro */
    /* quem voltou agora, no mapa em que você está */
    const V = new Set(vivos()); if (jaVi) for (const t of V) if (!jaVi.has(t) && !fora && toca(t).reg === mapaDe(P.x, P.z) && aguenta(t)) { log(`⭐ <b style="color:#ffcf40">${D(t).name}</b> (Nv ${D(t).lv}) voltou, em ${toca(t).nome}.`, 'gold'); volta = t; }
    jaVi = V; { const A = caco(); if (ronda_ && !espera && A && !A.on && !A.esperando) { if (++solto > 5) ronda_ = null; } else solto = 0; }   /* a pessoa parou ou mudou de ideia: a ronda acabou */
    esperando(); radar();
  }

  // ---------------- 🏆 caiu
  let caiuT = 0;
  function onKill(m) {
    if (!m.d.alfa) return; const t = m.d.base; apaga(m); delete corpo[t]; delete perdi[t]; C()[t] = Math.round(Date.now() + EVERY); caiuT = time; if (jaVi) jaVi.delete(t);
    banner(`⭐ ${m.d.name} derrotado!`); P.alfaKills = (P.alfaKills || 0) + 1;
    if (typeof Net !== 'undefined' && Net.send) Net.send({ t: 'mvpmorte', id: 'al:' + t, nome: m.d.name });   // 👑 painel: quem matou por último
    try { save(); } catch (e) { }   /* o relógio já fica guardado: recarregar a página não traz ele de volta */
  }

  // ---------------- 🧭 ir até ele, e a ronda
  let ronda_ = null, espera = null, antes = null, volta = null;   /* ronda_: { falta } indo de um em um. antes: a caça que a pessoa fazia quando tocou no alfa */
  const caco = () => typeof AutoCaca !== 'undefined' ? AutoCaca : null;
  function vai(t) { const o = pos(t); espera = null; caco().cacar(K(t), { x: o.x, z: o.z }); }
  function ir(t) {
    if (!D(t) || P.dead) return; const A = caco(), deAlfa = s => /^alfa_/.test(s || '');
    IrAtras.livre(D(t).name, () => {
      if (!vivo(t)) { const o = toca(t); IrAtras.anda(o.x, o.z, `onde mora ${D(t).name}`); log(`⏳ <b>${D(t).name}</b> volta em <b>${relogio(falta(t))}</b>.`, 'sys'); return; }
      const S = A.on && !deAlfa(A.tarefa) ? A.sessao().bichos.filter(b => !deAlfa(b)) : []; antes = S.length ? { bichos: S, tarefa: A.tarefa, x: P.x, z: P.z, reg: mapaDe(P.x, P.z) } : A.on || deAlfa(A.esperando) ? antes : null; ronda_ = null;
      if (!aguenta(t)) log(`⚠️ <b>${D(t).name}</b> é nível ${D(t).lv}: está forte para você. Leve poções.`, 'bad'); vai(t);
    });
  }
  function ronda() {
    if (P.dead) return; IrAtras.livre('Os alfas', () => { let f = null; try { const k = 'alfa_'; f = IrAtras.pede(k); } catch (e) { } antes = null; ronda_ = { falta: f }; segue(); });
  }
  function segue() {
    const t = melhor(); if (t) { log(`⭐ Próximo alfa: <b>${D(t).name}</b> (Nv ${D(t).lv}), em ${toca(t).nome}.`, 'sys'); return vai(t); }
    const p = proximo(); if (!p) { ronda_ = null; return; } if (caco().on) caco().parar('');
    espera = { t: p[1], x: P.x, z: P.z }; log(`⏳ Os alfas que você aguenta já caíram. <b>${D(p[1]).name}</b> volta em <b>${relogio(p[0])}</b>: fique aqui que eu vou sozinho quando ele voltar. Ande para cancelar.`, 'gold');
  }
  function esperando() {
    if (!espera) return; const A = caco(); if (P.dead || Math.hypot(P.x - espera.x, P.z - espera.z) > 3 || A.on || A.esperando || P.qGo && AUTO.on) { espera = ronda_ = null; return; }
    if (melhor()) { espera = null; segue(); }
  }
  /* auto.js pergunta, com a caça ligada num alfa e sem alvo: o que vem depois? true = eu cuido */
  function depois(tipo) {
    const t = String(tipo).slice(5); if (!D(t) || vivo(t)) return false; if (time - caiuT < 2.8) return true;   /* deixa o que caiu chegar na mochila */
    if (ronda_) { if (ronda_.falta && !ronda_.falta()) { ronda_ = null; caco().parar('✅ Você já derrotou os alfas que a missão pede. Caça automática parada.'); Audio8.sfx('level'); } else segue(); return true; }
    const a = antes; antes = null; if (a && a.reg === mapaDe(P.x, P.z)) { caco().parar(''); caco().cacar(a.bichos[0], { x: a.x, z: a.z }, a); return true; }
    caco().parar(`⭐ <b>${D(t).name}</b> caiu e volta em 10 minutos. Caça automática parada.`); return true;
  }
  /* a caça comum de quem é fraco para um alfa não mexe em bicho colado nele: cair custa XP e a sacola */
  const perigo = (x, z) => { for (const t in corpo) { const m = corpo[t]; if (!m.dead && m.d.aggro && !aguenta(t) && Math.hypot(m.x - x, m.z - z) < m.d.aggro + 3) return true; } return false; };
  /* a linha das missões: onde está o próximo e o botão que leva */
  function missao() { const t = melhor(), n = vivos().filter(aguenta).length, p = t ? null : proximo(); return { onde: t ? `${D(t).name}, em ${toca(t).nome} · ${n} ${n > 1 ? 'vivos' : 'vivo'} agora` : p ? `Todos caíram: o próximo volta em ${relogio(p[0])}` : 'Versões maiores dos bichos, nos mapas abertos', bt: 'Caçar', ir: ronda }; }

  // ---------------- 📡 o aviso na tela, ao lado do minimapa: quem está vivo mais perto, para que lado e a que distância. Um toque leva até ele
  let el = null, alvoR = null, cheioAte = 0, calado = null, txtR = '';
  const vF = new THREE.Vector3(); function lado(o) { camera.getWorldDirection(vF); const x = o.x - P.x, z = o.z - P.z; return Math.atan2(-vF.z * x + vF.x * z, vF.x * x + vF.z * z); }
  function alvoDoAviso() {
    const A = caco(), e = A && /^alfa_/.test(A.esperando || '') ? A.esperando.slice(5) : null; if (e && vivo(e)) return e; if (espera) return espera.t;
    if (inTower(P.z) || naCidadeXZ(P.x, P.z)) return null; const r = mapaDe(P.x, P.z), q = pedem(); let b = null, bd = 1e9;
    for (const t of BASE) { if (toca(t).reg !== r || calado === t || !aguenta(t) || !(q || P.lv - D(t).lv <= 30) || !vivo(t)) continue; const d = dist(pos(t), P) - (t === alvoR ? 12 : 0); if (d < bd) { bd = d; b = t; } }   /* só troca de alvo quando o outro está mesmo mais perto */
    return b;
  }
  function monta() {
    el = document.createElement('div'); el.id = 'alfa-radar'; el.className = 'hidden'; el.innerHTML = '<button type="button" class="ar-b"><span class="ar-f"><img alt=""></span><span class="ar-t"><b></b><small></small></span><span class="ar-s"><svg viewBox="0 0 24 24"><path d="M12 2 20 20 12 15.5 4 20Z"/></svg><em></em></span></button><button type="button" class="ar-x" aria-label="Esconder este alfa">✕</button>'; $('hud').appendChild(el);
    el.addEventListener('pointerdown', e => e.stopPropagation());
    el.addEventListener('click', e => { e.stopPropagation(); Audio8.sfx('click'); const t = alvoR; if (!t) return; if (e.target.closest('.ar-x')) { calado = t; volta = null; radar(); return; }
      const A = caco(); if (A.esperando === K(t) && AUTO.on) { autoStop('🚶 Parou.'); P.qGo = null; ronda_ = null; return; } if (!vivo(t)) return; ir(t); tU = 0; });
  }
  function radar() {
    const t = alvoDoAviso(); if (!t && !el) return; if (!el) monta(); const m = t && corpo[t], o = t && pos(t), d = t ? dist(o, P) : 0, bloqueia = $('placar-ev') && $('placar-ev').style.display !== 'none';
    const ve = id => $(id) && !$(id).classList.contains('hidden'), luta = ve('bossbar'), mira = ve('alvo-hud');   /* na luta ele sai da frente da barra do chefe e encolhe ao lado da barra do alvo */
    const mostra = t && !dialogOpen && !bloqueia && !luta && !P.dead && (espera || d > 9) && !(m && m.state === 'chase' && d < 30); el.classList.toggle('hidden', !mostra); if (!mostra) { if (!t) alvoR = null; return; }
    if (t !== alvoR || volta === t) { const nova = volta === t; alvoR = t; volta = null; cheioAte = time + 9; const I = typeof Icones !== 'undefined' && Icones.retrato(t); el.querySelector('img').src = I || G0() + 'arte/ui/ic_lobo.webp'; el.querySelector('b').textContent = D(t).name; if (nova) Audio8.sfx('warp'); }
    const indo = caco() && caco().esperando === K(t), q = espera && !vivo(t), s = q ? 'volta logo, eu espero aqui' : indo ? 'indo até ele · toque para parar' : `Nv ${D(t).lv} · toque para ir`, v = q ? relogio(falta(t)) : `${Math.round(d)} m`;
    el.classList.toggle('cheio', !mira && (time < cheioAte || !!indo) || !!q); el.classList.toggle('conta', !!q); if (txtR !== s + v) { txtR = s + v; el.querySelector('small').textContent = s; el.querySelector('em').textContent = v; }
  }
  /* a seta gira com a câmera, mais depressa que o resto do aviso */
  setInterval(() => { if (!el || !alvoR || el.classList.contains('hidden') || typeof running === 'undefined' || !running) return; el.querySelector('svg').style.transform = `rotate(${lado(pos(alvoR)).toFixed(2)}rad)`; }, 120);

  const css = document.createElement('style'); css.textContent = `
    #alfa-radar { position: absolute; top: calc(60px + env(safe-area-inset-top)); right: calc(170px + env(safe-area-inset-right)); z-index: 6; display: flex; align-items: center; pointer-events: auto; } #alfa-radar.hidden { display: none; }
    #alfa-radar button { font-family: 'Nunito', sans-serif; cursor: pointer; -webkit-tap-highlight-color: transparent; } #alfa-radar .ar-b { position: relative; display: flex; align-items: center; gap: 7px; height: 38px; padding: 0 9px 0 4px; border-radius: 20px; border: 1.5px solid #d9aa48; background: linear-gradient(180deg, rgba(58,42,26,.93), rgba(22,14,26,.92)); color: #f6ead0; box-shadow: 0 3px 12px rgba(0,0,0,.45); text-shadow: 0 1px 2px #000; }
    #alfa-radar .ar-b::after { content: ''; position: absolute; inset: -6px; } #alfa-radar .ar-f { flex: none; width: 30px; height: 30px; border-radius: 50%; overflow: hidden; border: 1.5px solid #ffd86e; background: #1a1226; } #alfa-radar .ar-f img { display: block; width: 100%; height: 100%; object-fit: cover; object-position: 50% 22%; }
    #alfa-radar .ar-t { display: none; text-align: left; line-height: 1.12; } #alfa-radar.cheio .ar-t { display: block; } #alfa-radar .ar-t b { display: block; max-width: 178px; font: 800 13px/1.12 Cinzel, Georgia, serif; color: #ffe0a0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; } #alfa-radar .ar-t small { display: block; font-size: 11px; font-weight: 700; color: #e2d2b4; white-space: nowrap; }
    #alfa-radar .ar-s { display: flex; align-items: center; gap: 4px; } #alfa-radar svg { flex: none; width: 19px; height: 19px; fill: #ffd23c; stroke: #2a1400; stroke-width: 1.6; stroke-linejoin: round; } #alfa-radar.conta svg { display: none; } #alfa-radar em { font-style: normal; font-weight: 800; font-size: 14px; color: #fff; white-space: nowrap; min-width: 34px; text-align: right; }
    #alfa-radar .ar-x { display: none; position: relative; width: 22px; height: 22px; margin-left: 5px; padding: 0; border-radius: 50%; border: 1px solid rgba(255,255,255,.28); background: rgba(16,10,22,.8); color: #e8dcc4; font-size: 11px; line-height: 1; } #alfa-radar .ar-x::after { content: ''; position: absolute; inset: -9px -8px; } #alfa-radar.cheio:not(.conta) .ar-x { display: block; }
    body.touch #alfa-radar { top: calc(50px + env(safe-area-inset-top)); right: calc(130px + env(safe-area-inset-right)); }
    @media (max-height: 470px) { body.touch #alfa-radar { top: calc(44px + env(safe-area-inset-top)); right: calc(102px + env(safe-area-inset-right)); } #alfa-radar .ar-b { height: 32px; gap: 5px; padding: 0 7px 0 3px; } #alfa-radar .ar-f { width: 25px; height: 25px; } #alfa-radar .ar-t b { font-size: 11.5px; max-width: 136px; } #alfa-radar .ar-t small { font-size: 9.8px; } #alfa-radar svg { width: 16px; height: 16px; } #alfa-radar em { font-size: 12.5px; min-width: 30px; } }`;
  document.head.appendChild(css);

  /* para os mapas: cada alfa vivo daquele mapa, esteja o corpo montado ou não */
  const noMapa = reg => BASE.filter(t => toca(t).reg === reg && vivo(t)).map(t => { const o = pos(t); return { t, x: o.x, z: o.z, lv: D(t).lv, name: D(t).name, ok: aguenta(t) }; });
  return { BASE, EVERY, update, onKill, vivos, vivo, falta, pos, toca, aguenta, melhor, proximo, ir, ronda, depois, perigo, missao, noMapa, relogio, get alvo() { return alvoR; }, get emRonda() { return !!(ronda_ || espera); }, get cur() { return Object.values(corpo).find(m => !m.dead) || null; } };
})();
