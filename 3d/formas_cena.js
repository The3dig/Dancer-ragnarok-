// =====================================================================
//  🐉 A cena da evolução (24/12): o corpo antigo racha, fica branco de luz, estoura e a forma nova abre as asas.
//  Vale para os seis heróis; quem ainda não tem corpo em 3D faz a mesma cena com o desenho atual.
//  Formas.cena(cls, fase, troca, nome, poder, texto): "troca" muda o personagem de verdade, no meio do clarão.
//  Criado para o jogo, não está no livro.
// =====================================================================
'use strict';
(() => {
  const V = (x, y, z) => new THREE.Vector3(x, y, z), T2 = Math.PI * 2, li = (a, b, k) => a + (b - a) * k, sv = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  /* cresce passando um pouco do ponto e volta (asas abrindo) */
  const mola = x => x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.pow(2, -9 * x) * Math.cos(x * 9.5);
  const css = document.createElement('style'); css.textContent = `
    #evocena { position: fixed; inset: 0; z-index: 70; pointer-events: none; opacity: 0; transition: opacity .6s; background: radial-gradient(ellipse at 50% 46%, transparent 24%, color-mix(in srgb, var(--c) 16%, rgba(6,2,10,.72)) 62%, rgba(4,1,8,.94) 100%); }
    #evocena.on { opacity: 1; } #evocena::before, #evocena::after { content: ''; position: absolute; left: 0; right: 0; height: 0; background: #050208; transition: height .8s cubic-bezier(.2,.8,.2,1); } #evocena::before { top: 0; } #evocena::after { bottom: 0; } #evocena.on::before, #evocena.on::after { height: 9vh; }
    #evocena .ec-luz { position: absolute; inset: 0; background: radial-gradient(circle at 50% 46%, #fff 0%, #fff7e6 30%, color-mix(in srgb, var(--c) 70%, #fff) 70%, var(--c) 100%); opacity: 0; }
    #evocena .ec-t { position: absolute; left: 0; right: 0; bottom: calc(12vh + env(safe-area-inset-bottom)); text-align: center; color: #fff4da; opacity: 0; transform: translateY(16px); transition: opacity .7s, transform .9s cubic-bezier(.2,.8,.2,1); padding: 0 6vw; }
    #evocena .ec-t.on { opacity: 1; transform: none; } #evocena .ec-t small { display: block; font: 800 13px Nunito, sans-serif; letter-spacing: .24em; color: color-mix(in srgb, var(--c) 18%, #ffeec4); text-shadow: 0 1px 3px #000, 0 0 8px #000; }
    #evocena .ec-t b { display: block; font: 900 clamp(24px, min(6vw, 11.5vh), 58px)/1.12 Cinzel, Georgia, serif; text-shadow: 0 0 22px var(--c), 0 0 5px var(--c), 0 3px 8px #000; margin: 4px 0 6px; }
    #evocena .ec-t p { margin: 0 auto; max-width: 640px; font: 700 clamp(12px, 2vw, 17px)/1.35 Nunito, sans-serif; text-shadow: 0 1px 4px #000, 0 0 10px #000; } #evocena .ec-t p b { display: inline; font: inherit; font-weight: 900; color: color-mix(in srgb, var(--c) 40%, #fff); text-shadow: inherit; margin: 0; }
    body.touch #evocena .ec-t { bottom: calc(10vh + env(safe-area-inset-bottom)); } body.touch #evocena .ec-t small { font-size: 10px; }`; document.head.appendChild(css);

  let on = false; const ehGente = g => { if (g.userData.ator || g.userData.gente) return true; for (const c of g.children) if (c.isSprite || c.isGroup && c.children.some(q => q.isSprite)) return true; return false; };
  Formas.emCena = () => on;
  Formas.cena = (cls, f, troca, nome, poder, texto, fim) => {   /* fim: chamado quando a cena termina (31/12) */
    if (on) { if (fim) return; try { troca(); } catch (e) { console.warn(e); } return; } on = true; closeDialog(); if (typeof fecharJanelas === 'function') try { fecharJanelas(''); } catch (e) { }
    const d3 = Formas.tem(cls), C0 = CLASSES[cls] || {}, acc = (C0.colors && C0.colors.accent) || 0xffc860, I0 = d3 ? Formas.info(cls, f - 1) : { luz: acc, asa: acc, tam: 1 }, I = d3 ? Formas.info(cls, f) : { luz: acc, asa: acc, tam: 1 + f * .02 };
    const cor = I.luz, hex = '#' + new THREE.Color(cor).getHexString(), ov = document.createElement('div'); ov.id = 'evocena'; ov.style.setProperty('--c', hex);
    ov.innerHTML = `<div class="ec-luz"></div><div class="ec-t"><small>${f}ª EVOLUÇÃO</small><b>${nome}</b><p><b>${poder}</b>${texto ? ' · ' + texto : ''}</p></div>`; document.body.appendChild(ov); const luz = ov.querySelector('.ec-luz'), tx = ov.querySelector('.ec-t');
    /* o corpo novo já vai carregando enquanto o antigo racha */
    let pronto = !d3, pc = null; if (d3) { pc = Formas.peca(cls, f, true); pc.pronto.then(() => { pronto = true; }).catch(() => { pronto = true; }); }
    const y0 = camS.yaw, d0 = camS.dist, p0 = camS.pitch, x = P.x, z = P.z, face = y0 + .42, rel = () => performance.now() * (Formas.lenta || 1), ini = rel(); let t1 = 0, ult = ini, trocou = false, marcas = {}, raf = 0; const uma = (k, fn) => { if (!marcas[k]) { marcas[k] = 1; try { fn(); } catch (e) { console.warn(e); } } };
    document.body.classList.add('em-cena'); requestAnimationFrame(() => ov.classList.add('on')); P.sit = false; P.qGo = P.qGo || null; if (P.montado && typeof Montaria !== 'undefined') Montaria.descer(); if (typeof autoStop === 'function') autoStop('');
    const at = () => L && L.sprite, tam = Math.max(I.tam, 1), som = (n, o) => { try { Som.toca(n, o); } catch (e) { } }, meus = [], fx = (n, o) => { try { meus.push(Golpes.luz(n, o)); } catch (e) { } }, broto = (...q) => { meus.push(Golpes.broto(...q)); };   /* meus: as luzes e os cristais da cena; acabou a cena, acabam todos (num aparelho lento sobravam em volta do herói) */
    /* quem está por perto sai da frente da câmera enquanto dura a cena (só aqui, no meu aparelho) */
    const saiu = new Map(), some = () => { for (const g of scene.children) if (g !== lyra && g.isGroup && !saiu.has(g) && Math.hypot(g.position.x - x, g.position.z - z) < 9 && g.scale.x > .01 && ehGente(g)) saiu.set(g, g.scale.clone()); for (const g of saiu.keys()) g.scale.setScalar(.0001); }, volta = () => { for (const [g, s] of saiu) g.scale.copy(s); saiu.clear(); };
    const poe = (map, c, o) => { try { VFX.particle(o.p, c, { map, ...o }); } catch (e) { } };
    const passo = () => {
      const ag = rel(), dt = Math.min(.05, (ag - ult) / 1000); ult = ag; let t = (ag - ini) / 1000; const RACHA = 2.7;
      if (!trocou && t > RACHA + .22 && (pronto || t > RACHA + 7)) { trocou = true; t1 = t; try { troca(); } catch (e) { console.warn(e); } if (pc) Formas.solta(pc); const a = at(); if (a) { a.branco = 1; a.abre = .02; a.cresce = I0.tam / I.tam; } }
      const s = trocou ? t - t1 : -1, a = at(); some(); P.x = x; P.z = z; P.vy = 0; P.dead = false; P.face = face; P.protT = time + 2; P.moving = false;
      /* 1ª parte: junta luz, sobe do chão e racha */
      if (!trocou) {
        const k = sv(0, RACHA, t); P.flutua = .75 * sv(.5, RACHA, t); if (a) { a.branco = .62 * k * k * (.72 + .28 * Math.sin(t * (10 + t * 9))); a.abre = 1 - .7 * k; }
        camS.yaw = li(y0, face - .30, sv(0, 1.2, t)) + .10 * Math.sin(t * .8); camS.pitch = li(p0, .10, sv(0, 1.3, t)); camS.dist = li(d0, 4.4 * tam, sv(0, 1.5, t)) - 1.2 * sv(1.6, RACHA, t); camS.sobe = -.25 * sv(0, 1.4, t); luz.style.opacity = sv(RACHA - .25, RACHA + .1, t);
        uma('s0', () => { som('carga', { vol: .9 }); som('sombra', { vol: .6 }); }); if (t > 1.1) uma('s1', () => { som('terra', { vol: .8 }); TREMOR = Math.max(TREMOR, .4); fx('fenda', { x, y: P.y + .08, z, h: 6.5, cor, life: 3.4, p: [9, .08, 1] }); }); if (t > 1.9) uma('s2', () => { som('vazio', { vol: .8 }); TREMOR = Math.max(TREMOR, .7); });
        for (let i = 0; i < (TOUCH ? 1 : 2); i++) if (Math.random() < .35 + k * .6) { const an = Math.random() * T2, r = 2.2 + Math.random() * 2.4, h = Math.random() * 2.4, vv = 2.2 + 3.4 * k; poe(VFX.T.spark, Math.random() < .6 ? cor : I.asa, { p: V(x + Math.sin(an) * r, P.y + h, z + Math.cos(an) * r), size: .26 + .2 * k, v: V(-Math.sin(an) * vv, (1.2 + P.flutua - h) * .9, -Math.cos(an) * vv), drag: .1, life: r / vv * .9 }); }
      } else {
        /* 2ª parte: estoura; as asas abrem; o branco esfria até virar o corpo novo */
        if (a) { a.branco = 1 - sv(.35, 1.7, s); a.abre = s < .55 ? .02 : Math.max(.02, mola((s - .55) / 1.1)); a.cresce = li(I0.tam / I.tam, 1, mola((s - .30) / .9)); if (!a.B && d3 && a.forma3d && s < 3) a.branco = 1; }
        luz.style.opacity = 1 - sv(.12, .95, s); P.flutua = .75 * (1 - sv(3.3, 4.2, s)) + .06 * Math.sin(t * 2.2) * (s < 3.3 ? 1 : 0);
        camS.yaw = face - .30 + s * .12; camS.pitch = li(.04, .16, sv(0, 3, s)); camS.dist = li(3.5 * tam, 5.3 * tam, sv(.2, 2.2, s)); camS.sobe = li(-.10, -.46 * tam, sv(1., 2.6, s));
        if (s > .05) uma('b0', () => { som('explode_magico', { vol: 1 }); som('pilar', { vol: .7 }); TREMOR = Math.max(TREMOR, 1.1); }); if (s > .58) uma('b1', () => { som('asas', { vol: 1, tom: .8 }); som('trombeta', { vol: .8 }); TREMOR = Math.max(TREMOR, .8); for (let i = 0; i < 4; i++) fx('onda', { x, y: P.y + .14 + i * .02, z, h: (5 + i * 3.4) * 1.6, cor: i % 2 ? I.asa : cor, life: .8, atraso: i * .09 }); fx('coluna', { x, y: P.y, z, w: 3.2, h: 9, cor, life: 1.1, frente: -.9 });
          if (cls === 'thornox') { fx('sol', { x, y: P.y + 1.6, z, h: 5.6 * tam, cor: 0xffb030, life: 2.2, frente: -1.1 }); fx('circulo', { x, y: P.y + .12, z, h: 7, cor, life: 2.4, p: [1, 1, 1] }); }
          if (cls === 'lyra' && Golpes.broto) { for (let i = 0; i < 14; i++) { const an = i / 14 * T2; broto('cristal', x + Math.sin(an) * 2.6, z + Math.cos(an) * 2.6, { h: .9 + Math.random() * .9, cor: i % 4 ? 0x8fd0ff : 0xffe9a8, v: i, inc: .5, gira: an, atraso: .03 * (i % 4), life: 2 }); } fx('circulo', { x, y: P.y + .12, z, h: 6.4, cor, life: 2.6, p: [1, 1, 1] }); }
          if (cls === 'kravenox' && Golpes.broto) for (let i = 0; i < 12; i++) { const an = i / 12 * T2; broto('espinho', x + Math.sin(an) * 2.7, z + Math.cos(an) * 2.7, { h: 1.1 + Math.random() * .9, v: i, inc: .5, gira: an, atraso: .03 * (i % 4), life: 1.8 }); } });
        if (Math.random() < .5 && s < 4) { const an = Math.random() * T2, r = .5 + Math.random() * 1.6; poe(VFX.T.spark, Math.random() < .5 ? cor : I.asa, { p: V(x + Math.sin(an) * r, P.y + Math.random() * .6, z + Math.cos(an) * r), size: .3, v: V(0, 1.4 + Math.random() * 1.8, 0), drag: .2, life: 1.2 }); }
        if (s > 1.15) uma('t', () => { tx.classList.add('on'); som('subiu', { vol: .9 }); });
        if (s > 4.5) uma('fim', () => { ov.classList.remove('on'); tx.classList.remove('on'); document.body.classList.remove('em-cena'); });
        if (s > 4.5) { const k = sv(4.5, 5.5, s); camS.yaw = li(camS.yaw, y0, k); camS.dist = li(camS.dist, d0, k); camS.pitch = li(camS.pitch, p0, k); camS.sobe *= 1 - k; volta(); }
        if (s > 5.5) { P.flutua = 0; if (a) { a.branco = 0; a.abre = 1; a.cresce = 1; } camS.yaw = y0; camS.dist = d0; camS.pitch = p0; camS.sobe = 0; volta(); ov.remove(); on = false; for (const q of meus) if (q) q.t = q.max; if (fim) try { fim(); } catch (e) { console.warn(e); } return; }
      }
      raf = requestAnimationFrame(passo);
    }; raf = requestAnimationFrame(passo);
  };
})();
