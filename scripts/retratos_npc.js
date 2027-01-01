// Fotografa o busto de cada NPC (os modelos do jogo) para aparecer ao lado da conversa (3d/retratos.js).
//   bash /caminho/estudio: PORTA=9333 com o jogo aberto (scripts/teste/vivo.js) ; PORTA=9333 node scripts/retratos_npc.js [nome ...]
// Grava 3d/arte/falas/<apelido>.webp (360x520, fundo transparente, pé sumindo) e a lista de nomes dentro de 3d/retratos.js.
// Os personagens do livro usam a figura do kit do Quadros do Cisma (kit-kravenox/personagens): KIT, no fim. Não refazer por cima.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), { execFileSync } = require('child_process'), R = path.join(__dirname, '..'), OUT = path.join(R, '3d/arte/falas');
const apelido = n => n.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const KIT = new Set(['Lira', 'Aster', 'A Velha do Templo', 'O Bibliotecário', 'Liora']);
(async () => {
  fs.mkdirSync(OUT, { recursive: true }); const b = await chromium.connectOverCDP('http://localhost:' + (process.env.PORTA || 9333), { timeout: 60000 }), p = b.contexts()[0].pages()[0], pede = process.argv.slice(2);
  const nomes = await p.evaluate(() => { const L = Object.keys(Povo3D.POVO).filter(n => !/^s_/.test(n)).map(n => [n, 'povo_' + n]); for (const [k, q] of Object.entries(Central.PREG || {})) if (Gente3D.GENTE[k]) L.push([q.nome, k]); L.push(['Ferreiro Doran', '@doran']);   /* o corpo dele é da ferraria */ return L; });
  let n = 0; for (const [nome, chave] of nomes) {
    if (pede.length && !pede.includes(nome)) continue; if (KIT.has(nome) || fs.existsSync(path.join(OUT, apelido(nome) + '_boca.webp'))) continue;   /* os esculpidos têm a figura deles (scripts/npcs/busto.py) */
    const d = await p.evaluate(async ([chave]) => {
      const q = chave === '@doran' ? { g: Ferraria.boneco().g, alt: 2.3, update() { } } : Gente3D.cria(chave); if (!q) return null; const W = 720, H = 1040, cena = new THREE.Scene(), g = q.g; g.scale.setScalar(1); g.position.set(0, 0, 0); g.rotation.y = -.20; cena.add(g);
      /* luz de retrato: sombra fria, chave quente de um lado e dois fios de luz por trás */ cena.add(new THREE.HemisphereLight(0xc4ccec, 0x3a3040, .52)); for (const [k, i, x, y, z] of [[0xffe6c4, 1.32, 2.8, 3.0, 3.2], [0x88a8ff, 1.5, -3.2, 2.6, -2.6], [0xffb878, .8, 3.4, 2.2, -2.8]]) { const s = new THREE.DirectionalLight(k, i); s.position.set(x, y, z); cena.add(s); }
      const C = Povo3D.POVO[chave.slice(5)], haste = /^(cajado|lanca|alabarda|pa|vassoura|vara|setas|estandarte|bengala|tocha|arco)$/; for (let i = 0; i < 30; i++) q.update(.05, 0, 6, 3); if (C) g.traverse(o => { if (o.isBone && ((o.name === 'solto' && C.d && haste.test(C.d[0])) || (o.name === 'solto2' && C.e && haste.test(C.e[0])))) o.scale.setScalar(.0001); }); g.updateMatrixWorld(true);   /* cabo comprido aparecia cortado na beirada */
      /* enquadra pela cabeça: do meio do peito até acima do cabelo (ou do chapéu) */
      const alt = q.alt || 1.9, cabeca = []; g.traverse(o => { if (o.isBone && /cabeca/.test(o.name)) cabeca.push(o.getWorldPosition(new THREE.Vector3())); }); const hy = cabeca.length ? cabeca[0].y : alt * .8, hx = cabeca.length ? cabeca[0].x : 0;
      const e = alt / 1.95, topo = hy + .76 * e, base = hy - .74 * e, vao = topo - base, cam = new THREE.PerspectiveCamera(20, W / H, .1, 40), dist = vao / 2 / Math.tan(10 * Math.PI / 180); cam.position.set(hx * .5, (topo + base) / 2 + .08, dist); cam.lookAt(hx * .5, (topo + base) / 2, 0); cam.updateMatrixWorld();
      const rt = new THREE.WebGLRenderTarget(W, H); rt.texture.encoding = THREE.sRGBEncoding; const r0 = renderer.getRenderTarget(), c0 = renderer.getClearColor(new THREE.Color()), a0 = renderer.getClearAlpha(), au = renderer.autoClear, no = Pintura3D.NOITE.value; Pintura3D.NOITE.value = 0; renderer.setRenderTarget(rt); renderer.setClearColor(0, 0); renderer.autoClear = true; renderer.render(cena, cam); const px = new Uint8Array(W * H * 4); renderer.readRenderTargetPixels(rt, 0, 0, W, H, px); renderer.setRenderTarget(r0); renderer.setClearColor(c0, a0); renderer.autoClear = au; Pintura3D.NOITE.value = no; rt.dispose();
      let str = ''; for (let i = 0; i < px.length; i += 0x8000) str += String.fromCharCode.apply(null, px.subarray(i, i + 0x8000)); return { W, H, d: btoa(str) };
    }, [chave]);
    if (!d) { console.log('sem modelo:', nome); continue; } const raw = '/tmp/npc.raw'; fs.writeFileSync(raw, Buffer.from(d.d, 'base64'));
    execFileSync('python3', [path.join(__dirname, 'retratos_npc.py'), raw, String(d.W), String(d.H), path.join(OUT, apelido(nome) + '.webp')]); n++;
  }
  /* a lista do jogo: nome → arquivo */
  const lista = {}; for (const [nome] of nomes) if (fs.existsSync(path.join(OUT, apelido(nome) + '.webp'))) lista[nome] = apelido(nome); const f = path.join(R, '3d/retratos.js'); if (fs.existsSync(f)) { const s = fs.readFileSync(f, 'utf8'), s2 = s.replace(/const TEM = .*;   \/\* gerado \*\//, () => `const TEM = ${JSON.stringify(lista)};   /* gerado */`); if (s2 !== s) fs.writeFileSync(f, s2); }
  console.log('RETRATOS', n, 'na lista', Object.keys(lista).length); process.exit(0);
})().catch(e => { console.log('FALHOU', e.message.slice(0, 700)); process.exit(1); });
