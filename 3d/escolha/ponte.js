// =====================================================================
//  A ponte entre o jogo e a tela de escolha do herói (27/12, pedido do Rone).
//  A tela nova (escolha/index.html) abre numa página à parte, POR CIMA do login, com a cena e os golpes dela: nada do mundo, das lutas,
//  dos sons ou dos modelos do jogo é mexido. Daqui ela recebe os personagens da conta e pede o que só o jogo faz: conferir o nome,
//  criar, entrar, apagar, sair da conta e voltar.
//  A tela antiga (palco.js) continua inteira e é a reserva: aparelho fraco, arquivo que não veio, falta de memória ou tela que travou
//  caem nela sozinhos. Para testar a antiga: abrir o jogo com #telaantiga no endereço (ou localStorage 'reino-tela-antiga' = '1').
// =====================================================================
'use strict';
const EscolhaPonte = window.EscolhaPonte = (() => {
  const V = 1, MARCA = 'reino-escolha-abrindo', N = 3, raiz = () => (window.GAME_BASE || '') + 'escolha/index.html?jafoi=1';
  const versao = () => { const v = document.querySelector('#title .ver'); return v ? v.textContent.trim() : ''; }, L = { get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) { } } };
  let desisti = '', quadro = null, api = null, dados = null, viva = false, saindo = false, relogios = [], volume0 = null, ultima = 0;

  /* a marca só fica guardada se o aparelho fechou o jogo com a tela aberta: nesta versão, ele passa a usar a tela simples */
  let presa = !!L.get(MARCA) && L.get(MARCA) === versao(); if (presa) desisti = 'o jogo fechou nesta tela'; else L.set(MARCA, null);
  const marca = on => { if (!presa && (!on || viva && !document.hidden)) L.set(MARCA, on ? versao() : null); };
  addEventListener('pagehide', () => marca(false)); document.addEventListener('visibilitychange', () => marca(!document.hidden));

  /* se quem ficou sem memória foi o jogo aqui embaixo, ele recarrega sozinho (game3d.js): na volta, tela simples, para não repetir */
  if (typeof renderer !== 'undefined') renderer.domElement.addEventListener('webglcontextlost', () => { if (viva) { marca(true); presa = true; } });
  if (typeof renderer !== 'undefined') renderer.domElement.addEventListener('webglcontextrestored', () => { if (viva && presa) { presa = false; marca(true); } });   /* 31/12: a imagem voltou sem recarregar (volta.js): não conta como falha da tela */

  function pode() {
    if (desisti || /telaantiga/.test(location.hash) || L.get('reino-tela-antiga') === '1') return false;   /* os testes de scripts/teste entram pela antiga */
    try { if (MODO_LEVE && localStorage.getItem('leveAuto') === 'fraco') return false; } catch (e) { }   /* celular fraco: a tela simples, que é bem mais leve */
    return typeof WebGLRenderingContext !== 'undefined';
  }
  const relogio = (f, ms) => { relogios.push(setTimeout(f, ms)); }, para = () => { for (const t of relogios) clearTimeout(t); relogios = []; };

  /* começa a baixar a tela enquanto a conta abre: quando a pessoa chega nela, já está pronta ou quase */
  function prepara() {
    if (quadro || !pode()) return; api = null; saindo = false;
    const f = document.createElement('iframe'); f.id = 'escolha'; f.title = 'Escolha do herói'; f.setAttribute('allow', 'autoplay; gamepad'); f.src = raiz();
    f.style.cssText = 'position:fixed;left:0;top:0;width:100%;height:100%;border:0;z-index:21;background:#07040c;visibility:hidden;opacity:0;transition:opacity .35s'; f.onload = () => { if (quadro === f && !api) falhou('a página não veio inteira'); }; quadro = f; document.body.appendChild(f);
  }
  /* o que a tela mostra de cada vaga: nome, herói, nível, forma e chapéu de verdade */
  function vagas() {
    return [0, 1, 2].map(i => { let s = null; try { s = JSON.parse(localStorage.getItem('reino-slot-' + i)); } catch (e) { } if (!s || !s.name) return null; const cls = CLASSES[s.cls] && CLASSES[s.cls].hero ? s.cls : OLD_TO_HERO[s.cls] || 'kravenox', t = { ...s, cls };
      let fase = 0, chapeu = null; try { fase = Math.max(0, Math.min(10, Degraus.fase(t) | 0)); } catch (e) { } try { chapeu = typeof Chapeus !== 'undefined' && Chapeus.de(t) || null; } catch (e) { } return { i, nome: String(s.name), cls, lv: s.lv || 1, fase, chapeu }; });
  }
  /* o recorte e a barrinha do iPhone: a página de dentro não enxerga, então recebe os números */
  function area() { const d = document.createElement('div'); d.style.cssText = 'position:fixed;visibility:hidden;padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px)'; document.body.appendChild(d); const c = getComputedStyle(d), n = k => parseFloat(c[k]) || 0, r = { T: n('paddingTop'), R: n('paddingRight'), B: n('paddingBottom'), L: n('paddingLeft') }; d.remove(); return r; }
  addEventListener('resize', () => { if (viva && api) setTimeout(() => { if (viva && api) api.area(area()); }, 60); });

  /* devolve false quando é para usar a tela antiga */
  function abre(aviso) {
    if (viva) return true; if (!pode()) return false; prepara(); if (!quadro) return false;
    const v = vagas(); viva = true; window.ESCOLHA = true; marca(true); dados = { modo: v.some(Boolean) ? 'entrar' : 'criar', conta: Nuvem.usuario || '', aviso: String(aviso || '').replace(/<[^>]*>/g, '').replace(/^[^\wÀ-ú]+/, ''), versao: versao(), vagas: v, ultima, area: area() };
    if (typeof Palco !== 'undefined') Palco.fecha(); for (const id of ['slots', 'title', 'intro']) { const e = document.getElementById(id); if (e) e.classList.add('hidden'); }
    window.INTRO = true; volume0 = null; quadro.style.visibility = 'visible'; quadro.style.opacity = 1; try { quadro.focus(); } catch (e) { }
    /* nada responde em 30 s, ou não fica pronta em 60 s: tela simples. Aos 9 s a pessoa já pode escolher isso sozinha */
    relogio(() => { if (!api) falhou('a página não respondeu'); }, 30000); relogio(() => falhou('demorou demais'), 60000); relogio(simples, 9000);
    if (api) api.abre(dados); return true;
  }
  function simples() { if (!viva || document.getElementById('escolha-simples')) return; const b = document.createElement('button'); b.id = 'escolha-simples'; b.type = 'button'; b.textContent = 'Está demorando? Abrir a tela simples'; b.style.cssText = 'position:fixed;z-index:22;left:50%;bottom:12%;transform:translateX(-50%);min-height:46px;padding:0 22px;border-radius:99px;border:0;background:#2b2038;color:#fff;font:800 15px Nunito,sans-serif'; b.onclick = () => falhou('a pessoa pediu'); document.body.appendChild(b); }
  const semSimples = () => { const b = document.getElementById('escolha-simples'); if (b) b.remove(); };

  /* fecha a tela e devolve a memória dela. O quadro só sai depois que ela para de desenhar */
  function fecha(suave) {
    para(); semSimples(); marca(false); viva = false; window.ESCOLHA = false; window.__recarregou = false; if (volume0 !== null) { try { Audio8.volume(volume0); } catch (e) { } volume0 = null; } const f = quadro, a = api; quadro = api = null; if (!f) return;
    f.style.pointerEvents = 'none'; const tira = () => { try { if (a) a.fim(); } catch (e) { } f.remove(); }; if (!suave) return tira(); f.style.opacity = 0; setTimeout(tira, 420);
  }
  /* algo deu errado: a pessoa continua de onde estava, na tela antiga */
  function falhou(m) { if (desisti || saindo) return; desisti = m || 'erro'; if (/memória/.test(desisti)) { marca(true); presa = true; } console.warn('tela de escolha: usando a simples:', desisti); const estava = viva; fecha(false); if (estava) Contas.mostrar(); }
  const pronto = f => { const b = document.getElementById('btn-new'); if (b && b.disabled) return setTimeout(() => pronto(f), 200); f(); };
  /* espera o jogo desenhar o mundo antes de a cortina sair */
  const doisQuadros = f => { let n = 0; const t = setTimeout(() => { n = 9; f(); }, 1500), q = () => { if (n > 8) return; if (++n >= 3) { clearTimeout(t); n = 9; return f(); } requestAnimationFrame(q); }; requestAnimationFrame(q); };
  function assume(f) { if (saindo) return; saindo = true; para(); semSimples(); pronto(() => { window.ESCOLHA = false; try { f(); } catch (e) { console.error(e); } doisQuadros(() => { fecha(true); saindo = false; }); }); }

  return {
    V, pode, prepara, abre, falhou, get aberta() { return viva; }, get motivo() { return desisti; }, get leve() { return typeof MODO_LEVE !== 'undefined' && MODO_LEVE; },
    larga() { if (!viva && quadro) fecha(false); },                         /* a conta não abriu: joga fora o que estava preparando */
    // ---------- o que a tela chama
    chegou(a) { api = a; if (viva) a.abre(dados); },
    pronta() { para(); semSimples(); },
    clique() { try { Audio8.sfx('click'); } catch (e) { } },
    musica(n) { try { Audio8.play(n); } catch (e) { } },
    volume(liga) { try { const v = typeof Som !== 'undefined' && Som.cfg ? Som.cfg.m : .8; if (volume0 === null) volume0 = v; Audio8.volume(liga ? v : 0); } catch (e) { } },
    digitando(v) { window.__recarregou = !!v; },                            /* não recarrega por versão nova no meio do nome */
    jogos() { try { MaisJogos.mostrar(); } catch (e) { } },
    volta() { fecha(true); Contas.voltar(); },
    sair() { para(); Nuvem.sair(); },                                       /* o jogo recarrega sozinho, já no login */
    async nome(n, i) { Contas.usar(i); return nameFree(n); },
    async apaga(i) { try { await Contas.apagar(i); } catch (e) { return e.message || 'tente de novo'; } if (ultima === i) ultima = 0; return vagas(); },
    entra(i) { ultima = i; assume(() => Contas.jogar(i)); },
    comeca(cls, n, i) { ultima = i; assume(() => { Contas.usar(i); window.INTRO = false; CREATE.cls = cls; CREATE.gender = CLASSES[cls].gender; Object.assign(P, CREATE); refreshSkills(); document.getElementById('name-in').value = n; start(false); setTimeout(() => { save(); Nuvem.enviar(i); }, 2500); }); },
  };
})();
