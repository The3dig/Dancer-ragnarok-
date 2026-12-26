// Junta a prévia da tela de escolha em teste-escolha/pronto/ (nada daqui vai para o jogo).
//   node teste-escolha/monta.js
// Os arquivos do jogo entram SEM MUDANÇA; as listas de habilidades saem do classes.js, renascer.js e degraus.js de agora,
// então o texto mostrado é sempre o que vale no jogo.
const fs = require('fs'), path = require('path'), vm = require('vm'), RAIZ = path.join(__dirname, '..'), J = path.join(RAIZ, '3d'), OUT = path.join(__dirname, 'pronto');
const HEROIS = ['kravenox', 'thornox', 'lyra', 'mae', 'seraphyne', 'erya'], FASES = [0, 3, 10], le = f => fs.readFileSync(path.join(J, f), 'utf8');
const copia = (de, para) => { const p = path.join(OUT, para); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.copyFileSync(path.join(RAIZ, de), p); };
fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(OUT, { recursive: true });

// ---------------- dados do jogo: habilidades, nomes das formas, som
const c = { console }; c.window = c; vm.createContext(c); vm.runInContext(le('classes.js') + ';Object.assign(globalThis,{CLASSES,EX:EXTRA_SKILLS,TS:typeof TIER_SKILLS!=="undefined"?TIER_SKILLS:{}});', c);
{ const r = le('renascer.js'), i = r.indexOf('const SK4 ='), f = r.indexOf('\n  };', i), p = r.match(/const P4 = [^\n]*/); vm.runInContext(`{ const P4 = (id, name, icon, lv, pas, desc) => ({ id, name, icon, lv, pas, desc, type: 'passiva', tier: 3 }); ${r.slice(i, f + 5)}; for (const k in SK4) (EX[k] = EX[k] || []).push(...SK4[k]); }`, c); }
{ const d = le('degraus.js'), i = d.indexOf('  const H = {'), f = d.indexOf('\n  };', i); vm.runInContext(`${d.slice(i, f + 5).replace('const H', 'globalThis.DH')}`, c); }
const SK = {}, FORMA = {}; for (const h of HEROIS) { const C = c.CLASSES[h], g = c.DH[h].golpe, l = [...C.skills, ...(c.TS[h] || []), ...(c.EX[h] || []), { id: 'soberano_' + h, name: g[0], tier: 3, fase: 10, lv: 300, sp: 120, cd: 60, type: 'nova', r: 13, mult: 16, stun: 2.5, magic: !!C.magic, color: g[2], soberano: true, desc: g[3] + ' Só na última forma.' }]; SK[h] = l.filter(s => s.type !== 'passiva' && s.type !== 'res').map(s => { const o = { ...s, ...(s.mult && C.magic ? { magic: true } : {}) }; delete o.icon; return o; }); FORMA[h] = c.DH[h].forma; }
const CL = Object.fromEntries(HEROIS.map(h => { const { skills, sprite, portrait, ...r } = c.CLASSES[h]; return [h, { ...r, sprite: {}, skills: [] }]; }));
fs.mkdirSync(path.join(OUT, 'j'), { recursive: true }); fs.writeFileSync(path.join(OUT, 'j/dados.js'), `// Tirado do jogo pelo monta.js: não editar aqui.\n'use strict';\nconst CLASSES = ${JSON.stringify(CL)};\nconst HABS = ${JSON.stringify(SK)};\nconst NOME_FORMA = ${JSON.stringify(FORMA)};\n`);

// ---------------- arquivos do jogo, como estão
for (const f of ['lib/three.min.js', 'lib/gltf-loader.js', 'andar.js', 'formas.js', 'pintura3d.js', 'modelos3d.js', 'golpes.js', 'efeitos.js', 'cenas.js', 'som.js']) copia('3d/' + f, 'j/' + path.basename(f));
copia('js/audio.js', 'j/audio.js'); copia('3d/som/musicas.js', 'j/musicas.js'); copia('musica/t_reino.mp4', 'musica/t_reino.mp4');
for (const f of ['nucleo.js', 'ajuste.js', 'coreografia.js', 'palco.js', 'tela.js', 'tela.css', 'index.html']) if (fs.existsSync(path.join(__dirname, f))) copia('teste-escolha/' + f, f === 'index.html' ? f : 'j/' + f);
for (const h of HEROIS) { copia(`3d/arte/formas/${h}/corpo.glb`, `arte/formas/${h}/corpo.glb`); for (const n of [...new Set(FASES.map(f => Math.max(1, f)))]) for (const q of ['cor.webp', 'brilho.webp', 'asas.glb', 'foto.webp']) { const a = `3d/arte/formas/${h}/${String(n).padStart(2, '0')}_${q}`; if ((q !== 'foto.webp' || n === 3) && fs.existsSync(path.join(RAIZ, a))) copia(a, a.slice(3)); } }
/* os ícones, na ordem em que a tela mostra: primeira classe, nível 20, nível 40, renascido */
fs.mkdirSync(path.join(OUT, 'arte/hab'), { recursive: true }); for (const h of HEROIS) { const l = [0, 1, 2, 3].flatMap(i => SK[h].filter(s => (s.tier || 0) === i)).map(s => path.join(J, `arte/hab/${h}/${s.id.normalize('NFD').replace(/[\u0300-\u036f]/g, '')}.webp`)); require('child_process').execFileSync('python3', [path.join(__dirname, 'junta_icones.py'), path.join(OUT, `arte/hab/${h}.webp`), ...l]); }

// ---------------- só os sons que esta tela usa (o banco inteiro tem 6 MB)
{ const b = {}; vm.createContext(b); vm.runInContext(le('som/banco.js') + ';globalThis.B=SOM_BANCO', b); const bin = fs.readFileSync(path.join(J, 'som/banco.bin')), quer = /^([ktlsem]_|clique|erro|corte|asas|carga|impacto|critico|carne|metal|osso|espirito|pedra|espinho|terra|gelo|luz|runa|vento|sombra|vazio|portal|corrente|escudo|raio|feixe|fogo|explode|tiro_magico|pilar|onda_agua|bencao|cura|salto|corre|arco|caiu|b_vazio|b_humano|b_espirito)/, novo = {}, partes = []; let pos = 0;
  for (const [n, L] of Object.entries(b.B)) { if (!quer.test(n)) continue; const M = L.filter(v => !v[3]).map(([ini, q, g]) => { const tam = Math.ceil(q / 2); partes.push(bin.subarray(ini, ini + tam)); const r = [pos, q, g]; pos += tam; return r; }); if (M.length) novo[n] = M; }
  fs.mkdirSync(path.join(OUT, 'som'), { recursive: true }); fs.writeFileSync(path.join(OUT, 'som/banco.bin'), Buffer.concat(partes)); fs.writeFileSync(path.join(OUT, 'j/banco.js'), `'use strict';\nconst SOM_BANCO = ${JSON.stringify(novo)};\n`); console.log('sons', Object.keys(novo).length, (pos / 1e6).toFixed(1) + ' MB'); }
let n = 0, t = 0; const anda = d => { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); if (f.isDirectory()) anda(p); else { n++; t += fs.statSync(p).size; } } }; anda(OUT); console.log(n, 'arquivos,', (t / 1e6).toFixed(1), 'MB'); for (const h of HEROIS) console.log(h, SK[h].length, SK[h].map(s => s.id).join(' '));
