// =====================================================================
//  🗿 NPCs esculpidos (31/12). O Rone, sobre o Guardião do Limiar: "ficou sensacional vamos fazer mais pra frente mais coisas daquela".
//  São os MESMOS personagens (nome, rosto, roupa, cores e o que carregam): só o corpo é esculpido, no lugar do boneco de peças do povo3d.js.
//   - A escultura sai de scripts/npcs/<arq>.py e o exporta.py grava arte/npcs/<arq>.bin (duas formas: perto e longe), _cor, _relevo e _brilho.
//   - Usa os MESMOS ossos do boneco: pose, passo, tamanho, lugar, placa e toque não mudam. Só o rosto tem ossos a mais (queixo, olhos, pálpebras, sobrancelhas).
//   - A boca abre com o som da voz (voz_npc.js); ele pisca, os olhos acompanham o herói e, quando fala, faz o gesto dele (ajusta).
//   - Só desce da internet quando o herói chega perto. De longe, ou se o arquivo não vier, fica o boneco de sempre.
//  NPC novo: escultura + uma linha em LISTA. Desligar um: tirar a linha.
// =====================================================================
'use strict';
const Esculpidos3D = (() => {
  const { sin, cos, min, max, abs, atan2 } = Math, V3 = THREE.Vector3, BASE = (window.GAME_BASE || '') + 'arte/npcs/', LEVE = TOUCH && MODO_LEVE, PALP = -1.30;
  /* luz: [quanto a luz clareia, quanto ele aparece no escuro] · ganho: o volume da gravação dele · abre: até onde o queixo desce · alcance: até onde ele olha para o herói · depois(ossos, t, f, g): mexe por cima da rotina dele · voz: os apelidos dele em som/npcs.js · borda: a luz da beirada · ajusta(s, t, k, f, g): pose dele (f: a voz agora, g: 1 enquanto fala) */
  const LISTA = {
    'Vigia Morvan': { arq: 'morvan', voz: /^morvan/, borda: [.42, .30, .80], busto: { w: 720, h: 1040, fw: 1365, fh: 448, boca: [202, 374, 273, 333, 0, 5], olhos: [245, 270, 201, 115, 333, 2] }, ajusta(s, t, k, f, g) {
      s.D = [-.452, 1.17 + .006 * sin(t * 1.3), .262]; const a = g * (.5 + .5 * sin(t * 1.15)), b = sin(t * 1.4) * .5; s.E = [.37 + .03 * a, 1.10 + .13 * a + .012 * sin(t * 1.1), .20 + .07 * a]; s.rE = [-1.25, -1.45, 0];   /* a mão do lampião por cima da alça; falando, ele ergue a luz */
      s.solto2 = { p: [s.E[0], s.E[1] - .040, s.E[2] + .085], r: [.07 * b, 0, .09 * sin(t * 1.2) + .05 * a] }; s.cabeca = [(s.cabeca ? s.cabeca[0] : 0) + .05 * g * sin(t * 2.1) + .05 * f, (s.cabeca ? s.cabeca[1] : 0) * (1 - .8 * g), (s.cabeca ? s.cabeca[2] : 0) + .035 * g * sin(t * 1.3)]; const p = s.peito || [0, 0, 0]; s.peito = [p[0] + .03 * g, p[1], p[2]];
    } },
    'Mestra Odete': { arq: 'odete', voz: /^odete/, borda: [.46, .34, .58], luz: [1.2, .20], ganho: .9, abre: .24, busto: { w: 720, h: 1040, fw: 885, fh: 264, boca: [333, 393, 177, 179, 0, 5], olhos: [288, 305, 256, 85, 179, 2] } },
    'Cartomante Zaíra': { arq: 'zaira', voz: /^zaira/, borda: [.55, .28, .70], luz: [1.2, .24], ganho: .9, abre: .19, busto: { w: 720, h: 1040, fw: 990, fh: 299, boca: [270, 351, 198, 182, 0, 5], olhos: [234, 247, 270, 117, 182, 2] } },
    /* o corpo dele é da ferraria.js, com ossos e rotina próprios: aqui só se troca a pele e se mexe o rosto */
    'Ferreiro Doran': { arq: 'doran', voz: /^doran/, borda: [.55, .32, .16], luz: [1.22, .26], alcance: 5, ganho: .78, abre: .29, busto: { w: 720, h: 1040, fw: 1580, fh: 625, boca: [202, 374, 316, 500, 0, 5], olhos: [238, 270, 244, 125, 500, 2] }, depois(O, t, f, g) { O.cabeca.rotation.x += g * (.05 * sin(t * 2.3) + .05 * f); O.cabeca.rotation.z += .04 * g * sin(t * 1.5); } },
  };

  // ---------------- o arquivo: cabeçalho em texto e as duas formas (posições de 16 bits, pesos de 8)
  const pron = {};
  function le(buf) {
    const n = new DataView(buf).getUint32(0, true), C = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))), o = 4 + n, A = (T, p, q) => new T(buf.slice(o + p, o + p + q * T.BYTES_PER_ELEMENT));
    C.geos = C.formas.map(f => { const g = new THREE.BufferGeometry(), p = A(Int16Array, f.o_p, f.n * 3), P = new Float32Array(p.length), k = C.raio / 32767; for (let i = 0; i < p.length; i++) P[i] = p[i] * k; g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(A(Int8Array, f.o_nn, f.n * 4), 4, true)); g.setAttribute('uv', new THREE.BufferAttribute(A(Uint16Array, f.o_u, f.n * 2), 2, true)); g.setAttribute('skinIndex', new THREE.BufferAttribute(A(Uint8Array, f.o_q, f.n * 4), 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(A(Uint8Array, f.o_w, f.n * 4), 4, true)); g.setIndex(new THREE.BufferAttribute(A(Uint16Array, f.o_i, f.t * 3), 1)); g.boundingSphere = new THREE.Sphere(new V3(0, 1, 0), 1.9); return g; }); return C;
  }
  const textura = (url, lado, cor) => new Promise((ok, no) => { const im = new Image(); im.crossOrigin = 'anonymous'; im.onload = () => { const k = min(1, lado / im.width), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, c.width, c.height); const t = new THREE.CanvasTexture(c); t.flipY = false; if (cor) t.encoding = THREE.sRGBEncoding; t.anisotropy = 4; ok(t); }; im.onerror = () => no(new Error(url)); im.src = url; });
  function carrega(F) {
    const a = F.arq; if (pron[a]) return pron[a]; const u = BASE + a, L = LEVE ? 512 : 1024;
    return pron[a] = Promise.all([fetch(u + '.bin').then(r => { if (!r.ok) throw new Error(u); return r.arrayBuffer(); }).then(le), textura(u + '_cor.webp', L, 1), textura(u + '_brilho.webp', L / 2), LEVE ? null : textura(u + '_relevo.webp', L)]).then(([C, cor, brilho, relevo]) => (F.X = { C, mat: material(F, cor, brilho, relevo) }))
      .catch(e => { F.falhou = time; setTimeout(() => { delete pron[a]; }, 30000); console.warn('npc esculpido ' + a, e); return null; });
  }
  /* a luz do jogo, o relevo da escultura, o metal que reflete (vermelho da folha de brilho), o que é aceso (verde) e uma beirada na cor dele */
  function material(F, cor, brilho, relevo) {
    const m = new THREE.MeshPhongMaterial({ map: cor, normalMap: relevo, specularMap: brilho, specular: 0x6e6a86, shininess: 34, side: THREE.FrontSide }); if (relevo) m.normalScale.set(.95, -.95);
    m.onBeforeCompile = sh => { sh.uniforms.uBorda = { value: new THREE.Color(...F.borda) }; sh.fragmentShader = 'uniform vec3 uBorda;\n' + sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n vec3 cor0 = diffuseColor.rgb; diffuseColor.rgb *= ' + (F.luz ? F.luz[0] : 1.14).toFixed(3) + ';').replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += cor0 * (' + (F.luz ? F.luz[1] : .13).toFixed(3) + ' + 1.15 * texture2D(specularMap, vUv).g);')
      .replace('#include <output_fragment>', '{ float fr = 1. - saturate(abs(dot(normalize(vViewPosition), normalize(normal)))); outgoingLight += uBorda * pow(fr, 3.2) * .22; }\n#include <output_fragment>'); }; m.customProgramCacheKey = () => 'npcEsculpido'; return m;
  }

  // ---------------- a voz dele agora: 0 calado, 1 boca toda aberta
  const an = { no: null, de: null, buf: null };
  function voz(F) {
    const e = typeof VozNpc !== 'undefined' && VozNpc.atual; if (!e || !e.s || !e.g || !F.voz.test(e.npc)) return -1;
    if (an.de !== e) { try { if (!an.no) { an.no = Audio8.ctx.createAnalyser(); an.no.fftSize = 512; an.buf = new Uint8Array(512); } e.g.connect(an.no); an.de = e; } catch (x) { return 0; } }
    an.no.getByteTimeDomainData(an.buf); let s = 0; for (let i = 0; i < 512; i++) { const v = (an.buf[i] - 128) / 128; s += v * v; } const g = max(.05, e.g.gain.value); return max(0, min(1, (Math.sqrt(s / 512) / g - .015) * 4.3 * (F.ganho || 1)));
  }

  // ---------------- pôr a escultura nos ossos do boneco
  function veste(q, F, C) {
    const sk = q.sk, dentro = sk.parent, ct = dentro.children.find(o => o !== sk && o.isSkinnedMesh); let X = null, M = null, B = {}, pisca = 1 + Math.random() * 3, pal = 0, fala = 0, falando = 0, ox = 0, oy = 0, salto = 0, sx = 0, sy = 0, sobr0 = 0; const up = q.update; q.esculpido = false;
    function monta() {
      const os = X.C.ossos, bones = os.map(([n, pai, x, y, z], i) => { if (q.O[n]) return q.O[n]; const b = new THREE.Bone(), p = os[pai]; b.name = n; b.position.set(x - p[2], y - p[3], z - p[4]); q.O[p[0]].add(b); B[n] = b; return b; });
      sobr0 = B.sobr.position.y; B.palpD.rotation.x = B.palpE.rotation.x = PALP; M = new THREE.SkinnedMesh(X.C.geos[1], X.mat); M.bind(new THREE.Skeleton(bones, os.map(([, , x, y, z]) => new THREE.Matrix4().makeTranslation(-x, -y, -z))), new THREE.Matrix4()); M.castShadow = sk.castShadow; M.receiveShadow = sk.receiveShadow; M.frustumCulled = sk.frustumCulled; M.renderOrder = sk.renderOrder; M.userData = { ...M.userData, ...sk.userData, g0: undefined, gE: F }; dentro.add(M);
    }
    /* cam: distância até a câmera. A forma de perto só quando o rosto aparece grande na tela */
    q.update = (dt, dx = 1e3, dz = 1e3, cam = 0) => {
      const d = cam || 1; if (!X && d < (TOUCH ? 34 : 46) && !(F.falhou > time - 30)) { if (F.X) { X = F.X; monta(); } else carrega(F); }
      const mostra = !!M && d < (TOUCH ? 40 : 54); F.vivo = mostra; F.fala = fala; F.falando = falando; up(dt, dx, dz, cam); if (M) { M.visible = mostra; sk.visible = !mostra; } if (!mostra) return; q.esculpido = true; F.uso = time; if (ct) ct.visible = false; const px = 1.95 * C.alt * .9 / (2 * Math.tan(camera.fov * Math.PI / 360) * d) * innerHeight, perto = px > (LEVE ? 210 : TOUCH ? 88 : 130) * (F.pertinho ? .86 : 1); F.pertinho = perto;   /* a folga não deixa a forma trocar de lá para cá na beirada */ const g = X.C.geos[perto ? 0 : 1]; if (M.geometry !== g) M.geometry = g;
      const v = voz(F), a = max(0, v); fala += (a - fala) * min(1, dt * (a > fala ? 26 : 15)); falando += ((v >= 0 ? 1 : 0) - falando) * min(1, dt * 3.2); B.queixo.rotation.x = .03 * falando + (F.abre || .34) * fala; B.sobr.position.y = sobr0 + .0035 * falando * (.4 + fala); B.sobr.rotation.x = -.02 * falando;
      if ((pisca -= dt) < 0) { pisca = Math.random() < .16 ? .24 : 2.2 + Math.random() * 3.6; pal = 1; } pal = max(0, pal - dt * 7); const f = pal > 0 ? sin(min(1, pal) * Math.PI) : 0; B.palpD.rotation.x = B.palpE.rotation.x = PALP * (1 - f);
      if (F.depois) F.depois(q.O, time, fala, falando);
      if (B.barba) { const c = q.O.cabeca.rotation; B.barba.rotation.set(-c.x * (c.x > 0 ? 1.05 : .8), -c.y * .75, -c.z * .8); }   /* a barba comprida fica deitada no peito quando a cabeça baixa ou vira */
      const dd = Math.hypot(dx, dz), olha = dd < (F.alcance || 16), vira = q.O.cabeca.rotation.y + q.O.peito.rotation.y + q.O.quadril.rotation.y; if ((salto -= dt) < 0) { salto = .7 + Math.random() * 2.4; sx = (Math.random() - .5) * (olha ? .07 : .5); sy = (Math.random() - .5) * .07; } const ax = (olha ? max(-.42, min(.42, atan2(sin(atan2(dx, dz) - vira), cos(atan2(dx, dz) - vira)))) : 0) + sx, ay = (olha && dd > .5 ? min(.22, .10 / dd * 1.6) : 0) + sy; ox += (ax - ox) * min(1, dt * 16); oy += (ay - oy) * min(1, dt * 16); for (const L of ['D', 'E']) { B['olho' + L].rotation.set(oy, ox, 0); }
    };
  }
  const cria0 = Gente3D.cria, quem = {};
  for (const nome in LISTA) { const id = 'povo_' + nome, C = Gente3D.GENTE[id]; if (!C) continue; const F = quem[id] = LISTA[nome]; const p0 = C.pose; C.pose = (t, k, ps, fz) => { const s = p0(t, k, ps, fz); if (F.vivo && F.ajusta && !(ps > .05)) F.ajusta(s, t, k, F.fala || 0, F.falando || 0); return s; }; }
  Gente3D.cria = id => { const q = cria0(id), F = quem[id]; if (q && F) try { veste(q, F, Gente3D.GENTE[id]); } catch (e) { console.warn('npc esculpido', e); } return q; };
  /* o Doran: a oficina dele é que o anima; depois dela, o rosto */
  if (typeof Ferraria !== 'undefined') { const up0 = Ferraria.update, F = LISTA['Ferreiro Doran'], v = new V3(); let q = null, de = null; Ferraria.update = dt => { up0(dt); const D = Ferraria.D; if (!D || !F || !D.g.visible) return; try { if (de !== D) { de = D; q = { g: D.g, O: D.O, sk: D.g.children.find(o => o.isSkinnedMesh), update() { } }; let r = D.O.cabeca; while (r.parent && r.parent !== q.sk && r.parent !== D.g) r = r.parent; if (r.parent === q.sk) D.g.add(r);   /* os ossos saem de dentro da pele antiga: ela some e a lâmina em brasa, que pende da mão, não pode sumir junto */
      veste(q, F, { alt: 1.1 }); quem.doran = F; }
    D.g.getWorldPosition(v); const a = D.g.rotation.y + (D.g.parent ? D.g.parent.rotation.y : 0), c = cos(a), s = sin(a), dx = P.x - v.x, dz = P.z - v.z; q.update(min(.1, dt), dx * c - dz * s, dx * s + dz * c, Math.hypot(camera.position.x - v.x, camera.position.z - v.z) + .1); } catch (e) { if (!F.erro) { F.erro = 1; console.warn('npc esculpido doran', e); } } }; }
  /* longe há mais de um minuto: devolve a memória da placa de vídeo */
  setInterval(() => { for (const id in quem) { const F = quem[id]; if (!F.X || time - F.uso < 60) continue; const X = F.X; F.X = null; F.vivo = false; delete pron[F.arq]; X.C.geos.forEach(g => g.dispose()); for (const k of ['map', 'normalMap', 'specularMap']) if (X.mat[k]) X.mat[k].dispose(); X.mat.dispose(); } }, 15000);

  // ================================================================ a figura da conversa (retratos.js) também fala: por cima dela vai o pedaço do rosto
  // que muda, tirado da folha <apelido>_boca.webp (scripts/npcs/busto.py), no mesmo lugar e na mesma luz
  const css = document.createElement('style'); css.textContent = '#dlg-retrato .esc-q { position: absolute; background-repeat: no-repeat; opacity: 0; }'; document.head.appendChild(css);
  const B2 = { F: null, el: [], roda: 0, t: 0, v: 0, pisca: 2, pal: 0 };
  function quadro(e, [x, y, w, h, y0, n], J, i) { const s = e.style; if (e.J !== J) { e.J = J; s.left = x / J.w * 100 + '%'; s.top = y / J.h * 100 + '%'; s.width = w / J.w * 100 + '%'; s.height = h / J.h * 100 + '%'; s.backgroundSize = J.fw / w * 100 + '% ' + J.fh / h * 100 + '%'; e.i = null; } if (e.i === i) return; e.i = i; s.opacity = i < 0 ? 0 : 1; if (i >= 0) s.backgroundPosition = `${i * w / (J.fw - w) * 100}% ${J.fh > h ? y0 / (J.fh - h) * 100 : 0}%`; }
  function passo(agora) {
    const d = document.getElementById('dialog'), F = B2.F, N = typeof Retratos !== 'undefined' && Retratos.quem; if (!F || !d || d.classList.contains('hidden') || !N || LISTA[N] !== F) { B2.roda = 0; B2.F = null; B2.el.forEach(e => { e.style.opacity = 0; e.i = null; }); return; }
    requestAnimationFrame(passo); const dt = min(.1, (agora - B2.t) / 1000 || 0); if (dt < .028) return; B2.t = agora; const J = F.busto, a = max(0, voz(F)); B2.v += (a - B2.v) * min(1, dt * (a > B2.v ? 24 : 14));
    const n = J.boca[5], q = Math.round(min(1, B2.v * 1.15) * (n - 1)); quadro(B2.el[0], J.boca, J, q); if ((B2.pisca -= dt) < 0) { B2.pisca = Math.random() < .16 ? .26 : 2.2 + Math.random() * 3.4; B2.pal = .17; } B2.pal -= dt; quadro(B2.el[1], J.olhos, J, B2.pal <= 0 ? -1 : B2.pal > .13 || B2.pal < .04 ? 0 : 1);
  }
  if (typeof Retratos !== 'undefined') { const fala0 = Retratos.fala; Retratos.fala = t => { const r = fala0(t), F = LISTA[Retratos.quem], el = document.getElementById('dlg-retrato'); if (!F || !F.busto || !el) { B2.F = null; B2.el.forEach(e => { e.style.opacity = 0; e.i = null; }); return r; }
    if (!B2.el.length || B2.el[0].parentNode !== el) B2.el = [0, 1].map(() => { const e = document.createElement('span'); e.className = 'esc-q'; el.appendChild(e); return e; }); const u = `url("${Retratos.de(Retratos.quem).replace('.webp', '_boca.webp')}")`; if (B2.F !== F) B2.el.forEach(e => { e.style.backgroundImage = u; e.J = null; }); B2.F = F; if (!B2.roda) { B2.roda = 1; B2.v = 0; setTimeout(() => requestAnimationFrame(passo), 300); }   /* depois que a figura entrou */ return r; }; }
  return { LISTA, carrega, voz };
})();
