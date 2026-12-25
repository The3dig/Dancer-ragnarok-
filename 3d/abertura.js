// =====================================================================
//  Abertura em vídeo: o prólogo do livro I e os dois lados da história,
//  filmada dentro do próprio jogo (scripts/video). Toca sozinha na primeira
//  entrada deste aparelho, sempre com o botão de pular; depois fica nos
//  botões da tela inicial, junto com o trailer. O vídeo só é baixado
//  quando vai tocar.
// =====================================================================
'use strict';
const Abertura = (() => {
  const CHAVE = 'kvx_abertura', VERSAO = '2', mao = 'ontouchend' in document, de = n => (window.GAME_BASE || '') + 'video/' + n + (mao ? '_leve' : '') + '.mp4?v=' + VERSAO;   /* no celular vai a versão leve (480p, metade do tamanho) */
  let no = null, pronto = null;
  /* quem já viu uma vez (qualquer versão) não vê de novo sozinho: em 25/12 a troca do vídeo fez todo mundo baixar 9 MB no meio da entrada do jogo */
  const vista = () => { try { return !!localStorage.getItem(CHAVE); } catch (e) { return true; } };
  const marca = () => { try { localStorage.setItem(CHAVE, VERSAO); } catch (e) { } };
  function video(n) { const v = document.createElement('video'); v.playsInline = true; v.setAttribute('playsinline', ''); v.setAttribute('webkit-playsinline', ''); v.disableRemotePlayback = true; v.preload = 'metadata'; v.src = de(n); return v; }
  /* só abre a conexão do vídeo quando a página já terminou de carregar: ele toca enquanto baixa, não precisa vir inteiro antes */
  function prepara() { if (vista() || pronto || (navigator.connection && navigator.connection.saveData)) return; const vai = () => setTimeout(() => { if (!pronto && !no && !vista()) pronto = video('abertura'); }, 1500); if (document.readyState === 'complete') vai(); else addEventListener('load', vai, { once: true }); }
  /* toca o vídeo por cima de tudo; depois() roda uma vez só, quando ele acaba, é pulado ou não consegue tocar */
  function toca(n, depois) {
    if (no) return; const v = n === 'abertura' && pronto ? pronto : video(n); if (n === 'abertura') pronto = null;
    no = document.createElement('div'); no.id = 'abertura'; no.innerHTML = '<div class="ab-esp">Abrindo o livro…</div><button class="ab-som hidden">🔊 Tocar o som</button><button class="ab-pula">Pular ▸</button><i class="ab-fio"></i>'; no.prepend(v); document.body.appendChild(no);
    const q = s => no.querySelector(s), fio = q('.ab-fio'), ant = typeof Audio8 !== 'undefined' && Audio8.cala ? Audio8.cala(true) : 0; let fim = false, andou = false;
    const cabe = () => { v.style.objectFit = innerWidth / innerHeight > 1.8 ? 'cover' : 'contain'; }; cabe(); addEventListener('resize', cabe);
    const acaba = () => { if (fim) return; fim = true; clearTimeout(guarda); removeEventListener('resize', cabe); if (typeof Audio8 !== 'undefined' && Audio8.cala) Audio8.cala(false); if (n === 'abertura') marca(); const d = no; no = null; d.classList.add('some'); try { v.pause(); } catch (e) { } setTimeout(() => { v.removeAttribute('src'); try { v.load(); } catch (e) { } d.remove(); }, 450); if (depois) depois(); };
    const guarda = setTimeout(() => { if (!andou) acaba(); }, 12000);                       // internet ruim: não deixa ninguém preso aqui
    v.addEventListener('playing', () => { andou = true; if (no) no.classList.add('anda'); }); v.addEventListener('timeupdate', () => { fio.style.width = (v.duration ? v.currentTime / v.duration * 100 : 0) + '%'; }); v.addEventListener('ended', acaba); v.addEventListener('error', acaba);
    q('.ab-pula').addEventListener('click', e => { e.stopPropagation(); acaba(); }); q('.ab-som').addEventListener('click', e => { e.stopPropagation(); v.muted = false; e.target.classList.add('hidden'); });
    no.addEventListener('click', e => e.stopPropagation());
    const p = v.play(); if (p && p.catch) p.catch(() => { if (fim) return; v.muted = true; if (no) q('.ab-som').classList.remove('hidden'); const p2 = v.play(); if (p2 && p2.catch) p2.catch(acaba); });
  }
  /* primeira vez neste aparelho: abertura e depois segue; nas outras, segue direto */
  function primeira(segue) { if (vista()) return segue(); toca('abertura', segue); }
  return { toca, primeira, prepara, get vista() { return vista(); }, get tocando() { return !!no; } };
})();
