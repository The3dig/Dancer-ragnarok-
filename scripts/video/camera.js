/* Roda DENTRO do jogo (filma.js injeta). O relógio do jogo passa a andar só quando a filmadora manda: cada quadro é exato, não importa
   quanto a máquina demora para desenhar. FILMA.liga(); FILMA.passo(ms, desenha); FILMA.quadro(W, H, por cima) → imagem do quadro */
window.FILMA = window.FILMA || (() => {
  let vt = 0, tim = [], rafs = [], id = 1e6, on = false, pula = false; const F = { cam: null, limpo: true, heroi: false, exposicao: 1 }, now0 = performance.now.bind(performance);
  const some = o => { if (o) o.visible = false; };
  function liga() {
    if (on) return; on = true; vt = now0(); window.VR_ATIVO = true; performance.now = () => vt; Date.now0 = Date.now;
    window.setTimeout = (f, ms = 0, ...a) => { const k = ++id; tim.push({ k, t: vt + (ms || 0), f, a }); return k; }; window.clearTimeout = k => { tim = tim.filter(q => q.k !== k); }; window.setInterval = (f, ms = 50, ...a) => { const k = ++id; tim.push({ k, t: vt + ms, f, a, cada: Math.max(16, ms) }); return k; }; window.clearInterval = window.clearTimeout; window.requestAnimationFrame = f => { rafs.push(f); return ++id; };
    const r0 = renderer.render.bind(renderer); renderer.render = (s, c) => { if (pula) return; if (c === camera && s === scene) prepara(); const f = s === scene && F.nevoa > 1 && s.fog, a = f && [f.near, f.far, f.density]; if (f) { if (f.density) f.density /= F.nevoa; else { f.near *= F.nevoa; f.far *= F.nevoa; } } const r = r0(s, c); if (f) { [f.near, f.far] = a; if (a[2]) f.density = a[2]; } return r; };   /* nevoa: afasta a neblina só na hora de filmar */
  }
  /* antes de desenhar a cena: tira os sinais do jogo e põe a câmera no lugar */
  function prepara() {
    if (F.limpo) { for (const n of NPCS) { some(n.bang); some(n.papel); } some(typeof qArrow !== 'undefined' && qArrow); some(typeof alvoMarca !== 'undefined' && alvoMarca); if (F.some) for (const o of F.some) some(o); }
    if (F.cam) { const c = F.cam; camera.clearViewOffset(); camera.position.set(c[0], c[1], c[2]); if (c[6] && Math.abs(camera.fov - c[6]) > .01) { camera.fov = c[6]; camera.updateProjectionMatrix(); } camera.up.set(Math.sin(c[7] || 0), Math.cos(c[7] || 0), 0); camera.lookAt(c[3], c[4], c[5]); camera.updateMatrixWorld(true); if (typeof sky !== 'undefined') sky.position.copy(camera.position); }
    if (!F.heroi && running) lyra.scale.setScalar(.001); else if (running) lyra.scale.setScalar(1);
  }
  function passo(ms, desenha) {
    vt += ms; pula = !desenha; for (let k = 0; k < 400; k++) { let q = null; for (const x of tim) if (x.t <= vt && (!q || x.t < q.t)) q = x; if (!q) break; if (q.cada) q.t += q.cada; else tim.splice(tim.indexOf(q), 1); try { q.f(...q.a); } catch (e) { console.warn('timer', e); } }
    const r = rafs; rafs = []; for (const f of r) try { f(vt); } catch (e) { console.warn('raf', e); } if (running) { P.dead = false; P.hurtT = 0; P.hp = stats.maxHp(); dialogOpen = false; } loop(vt); pula = false;
  }
  /* espera de verdade (carregar modelo, textura), sem andar o relógio do jogo */
  const espera = ms => new Promise(r => { const c = new MessageChannel(), t0 = now0(); c.port1.onmessage = () => now0() - t0 > ms ? r() : c.port2.postMessage(0); c.port2.postMessage(0); });
  const cv = document.createElement('canvas'), g = cv.getContext('2d');
  function quadro(W, H, por) { cv.width = W; cv.height = H; g.imageSmoothingQuality = 'high'; g.drawImage(renderer.domElement, 0, 0, W, H); if (por) por(g, W, H); return cv.toDataURL('image/jpeg', .95).slice(23); }
  return Object.assign(F, { liga, passo, quadro, espera, get t() { return vt; }, get ligada() { return on; } });
})();
