// =====================================================================
//  🎂 Festa de 50 anos da Lady Ingrid (o Rone), 14 de dezembro (hora de Brasília).
//  Criada pelo jogo (não é do livro). Na praça de Solmira: fogos o dia inteiro, um bolo com a faixa
//  "Feliz 50, Lady Ingrid!" e um presente para cada personagem que encostar no bolo (uma vez por ano).
//  Os bots também dão parabéns no chat. Para testar antes: ?festa=1 no endereço.
// =====================================================================
'use strict';
const Aniversario = (() => {
  const teste = /[?&]festa=(1|presente)/.test(location.search);
  function hoje() { const d = new Date(Date.now() - 3 * 3600e3); return teste || (d.getUTCMonth() === 11 && d.getUTCDate() === 14); }
  const ano = () => new Date(Date.now() - 3 * 3600e3).getUTCFullYear();
  const idade = () => 50 + (ano() - 2026);
  const BOLO = () => ({ x: VIL.x + 7, z: VIL.z + 7 });
  let g = null, avisou = false, fx = null;

  // ---------------- bolo de três andares, velas e a faixa
  function montar() {
    if (g || typeof scene === 'undefined') return;
    g = new THREE.Group(); const b = BOLO(); g.position.set(b.x, groundY(b.x, b.z), b.z); scene.add(g);
    const M = (c, e) => new THREE.MeshPhongMaterial({ color: c, emissive: e || 0, shininess: 70 });
    [[1.6, 0.9, 0xf6e6f0], [1.15, 0.8, 0xffd0e0], [0.75, 0.7, 0xf6e6f0]].reduce((y, [r, h, c]) => {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 28), M(c, 0x2a1a22)); m.position.y = y + h / 2; g.add(m);
      const f = new THREE.Mesh(new THREE.TorusGeometry(r, 0.07, 6, 28), M(0xd84a8a, 0x3a0a1a)); f.rotation.x = Math.PI / 2; f.position.y = y + h; g.add(f);
      return y + h; }, 0.3);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(2, 2.1, 0.3, 28), M(0xd8b060, 0x2a1a00)); base.position.y = 0.15; g.add(base);
    const chama = new THREE.MeshBasicMaterial({ color: 0xffc040, toneMapped: false }), vela = M(0xfff4c0);
    for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2, x = Math.cos(a) * 0.5, z = Math.sin(a) * 0.5;
      const v = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.35, 6), vela); v.position.set(x, 2.88, z); g.add(v);
      const c = new THREE.Mesh(new THREE.SphereGeometry(0.06, 6, 4), chama); c.scale.y = 1.6; c.position.set(x, 3.12, z); c.userData.ch = i; g.add(c); }
    const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 256; const x = cv.getContext('2d'); x.textAlign = 'center'; x.lineWidth = 12; x.strokeStyle = '#3a0a1a';
    x.font = 'bold 96px Cinzel, Georgia, serif'; x.strokeText(`Feliz ${idade()}, Lady Ingrid!`, 512, 110); x.fillStyle = '#ffe08a'; x.fillText(`Feliz ${idade()}, Lady Ingrid!`, 512, 110);
    x.font = 'bold 54px Nunito, sans-serif'; x.strokeText('🎂 encoste no bolo e pegue o seu presente', 512, 205); x.fillStyle = '#ffd0e8'; x.fillText('🎂 encoste no bolo e pegue o seu presente', 512, 205);
    const pl = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv), transparent: true, depthWrite: false, toneMapped: false })); pl.scale.set(10, 2.5, 1); pl.position.y = 5.6; g.add(pl);
    if (typeof addOb === 'function') try { addOb(b.x, b.z, 2.1); } catch (e) { }
  }

  // ---------------- fogos (um só desenho de pontos, leve)
  const N = 700;
  function fogos() {
    if (fx) return fx;
    const geo = new THREE.BufferGeometry(), pos = new Float32Array(N * 3), cor = new Float32Array(N * 3);
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(cor, 3));
    const pts = new THREE.Points(geo, new THREE.PointsMaterial({ size: 0.55, vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
    pts.frustumCulled = false; scene.add(pts);
    fx = { pts, pos, cor, v: new Float32Array(N * 3), vida: new Float32Array(N), base: new Float32Array(N * 3), k: 0, t: 0 }; return fx;
  }
  const CORES = [[1, 0.35, 0.6], [1, 0.85, 0.3], [0.4, 0.8, 1], [0.6, 1, 0.5], [0.9, 0.5, 1], [1, 1, 1]];
  function estoura() {
    const f = fogos(), c = CORES[(Math.random() * CORES.length) | 0], a = Math.random() * Math.PI * 2, r = 8 + Math.random() * 16;
    const cx = VIL.x + Math.cos(a) * r, cz = VIL.z + Math.sin(a) * r, cy = groundY(VIL.x, VIL.z) + 16 + Math.random() * 10;
    for (let n = 0; n < 70; n++) { const i = f.k = (f.k + 1) % N, u = Math.random() * 2 - 1, th = Math.random() * Math.PI * 2, s = Math.sqrt(1 - u * u), sp = 6 + Math.random() * 3;
      f.pos[i * 3] = cx; f.pos[i * 3 + 1] = cy; f.pos[i * 3 + 2] = cz; f.v[i * 3] = s * Math.cos(th) * sp; f.v[i * 3 + 1] = u * sp; f.v[i * 3 + 2] = s * Math.sin(th) * sp;
      f.base[i * 3] = c[0]; f.base[i * 3 + 1] = c[1]; f.base[i * 3 + 2] = c[2]; f.vida[i] = 1.4 + Math.random() * 0.6; }
    if (typeof Audio8 !== 'undefined' && Math.hypot(P.x - VIL.x, P.z - VIL.z) < 60) try { Audio8.sfx('buff'); } catch (e) { }
  }

  // os títulos da festa existem sempre (quem ganhou continua usando depois do dia 14)
  function registrar() { if (typeof Cos !== 'undefined' && Cos.exclusivo) { Cos.exclusivo('titulo', 'festa50', '« Convidado dos 50 »', '🎂'); Cos.exclusivo('titulo', 'aniv50', '« Aniversariante do Reino »', '👑'); } }
  addEventListener('load', registrar); setTimeout(registrar, 0);
  // ---------------- presente (uma vez por ano para cada personagem)
  function presente() {
    if (teste && !/[?&]festa=presente/.test(location.search)) return;   /* espiar a festa antes (?festa=1) não gasta o presente do dia 14 */
    const chave = 'aniv' + ano(); P.festas = P.festas || {}; if (P.festas[chave]) return; P.festas[chave] = 1;
    const ela = String(P.name || '').toLowerCase().includes('lady ingrid');
    P.zeny += 50000; if (typeof Loja !== 'undefined' && Loja.darDiam) Loja.darDiam(50);
    registrar(); if (typeof Cos !== 'undefined' && Cos.dar) Cos.dar('titulo', ela ? 'aniv50' : 'festa50');
    const tit = ela ? '« Aniversariante do Reino »' : '« Convidado dos 50 »';
    if (typeof Loja !== 'undefined' && Loja.celebrar) Loja.celebrar(ela ? 'Feliz aniversário, Lady Ingrid!' : 'Presente da festa!', '+50', '💎 Diamantes', `+50.000 cr e o título ${tit}`);
    log(ela ? `🎂 <b>Feliz aniversário, Rone!</b> ${idade()} anos de história, e o Reino inteiro veio para a festa. Ganhou 50 💎, 50.000 cr e o título <b>${tit}</b> (vista na loja de visuais).`
      : `🎂 Você comeu um pedaço do bolo da <b>Lady Ingrid</b>! Ganhou 50 💎, 50.000 cr e o título <b>${tit}</b> (vista na loja de visuais).`, 'gold');
    try { save(); } catch (e) { }
  }

  function update(dt) {
    if (!hoje() || typeof running === 'undefined' || !running) return;
    montar();
    if (!avisou && typeof Anuncio !== 'undefined') { avisou = true; setTimeout(() => Anuncio.mostrar({ ic: '🎂', cor: 'ouro', tag: 'FESTA NO REINO', titulo: `Hoje é o aniversário da Lady Ingrid!`, sub: `${idade()} anos! Venha à praça de Solmira: fogos, bolo e um presente para todo mundo.`, acao: () => { const b = BOLO(); P.qGo = { x: b.x, z: b.z + 3, name: 'o bolo da festa' }; }, botao: '🎂 Ir à festa' }), 3500); }
    const perto = Math.hypot(P.x - VIL.x, P.z - VIL.z) < 160 && !(typeof inTower === 'function' && inTower(P.z));
    if (g) { g.visible = perto; const t = performance.now() / 1000; for (const o of g.children) if (o.userData.ch !== undefined) o.scale.y = 1.4 + Math.sin(t * 14 + o.userData.ch) * 0.3; }
    if (perto) { const f = fogos(); f.t -= dt; if (f.t <= 0) { f.t = 0.7 + Math.random() * 1.1; estoura(); } }
    if (fx) {
      fx.pts.visible = perto;
      for (let i = 0; i < N; i++) { if (fx.vida[i] <= 0) { fx.cor[i * 3] = fx.cor[i * 3 + 1] = fx.cor[i * 3 + 2] = 0; continue; }
        fx.vida[i] -= dt; fx.v[i * 3 + 1] -= 4 * dt; fx.v[i * 3] *= 0.985; fx.v[i * 3 + 2] *= 0.985;
        fx.pos[i * 3] += fx.v[i * 3] * dt; fx.pos[i * 3 + 1] += fx.v[i * 3 + 1] * dt; fx.pos[i * 3 + 2] += fx.v[i * 3 + 2] * dt;
        const l = Math.min(1, fx.vida[i]); fx.cor[i * 3] = fx.base[i * 3] * l; fx.cor[i * 3 + 1] = fx.base[i * 3 + 1] * l; fx.cor[i * 3 + 2] = fx.base[i * 3 + 2] * l; }
      fx.pts.geometry.attributes.position.needsUpdate = true; fx.pts.geometry.attributes.color.needsUpdate = true;
    }
    const b = BOLO(); if (Math.hypot(P.x - b.x, P.z - b.z) < 3.4) presente();
  }
  // liga no laço do jogo como os bots (sem mexer no resto)
  if (typeof Net !== 'undefined') { const u = Net.update; Net.update = dt => { u(dt); try { update(dt); } catch (e) { console.warn('festa', e); } }; }
  return { hoje, idade };
})();
