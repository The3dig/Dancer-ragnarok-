// =====================================================================
//  ☎️ Volta: ligação, notificação ou troca de aplicativo não tira ninguém do jogo
//  (o Rone, 30/12: "Nenhuma notificação ou ligação deve fazer o jogo desligar").
//
//  O iPhone congela a página quando ela vai para trás. Ninguém consegue impedir isso de dentro do jogo; o que dá é voltar
//  ao mesmo lugar. São quatro coisas que derrubavam o jogo, cada uma com o seu cuidado aqui:
//   1. a placa de vídeo é tomada (webglcontextlost): antes ligava o Modo leve e recarregava até a tela de entrada. Agora o jogo
//      espera a imagem voltar, refaz o que só existia na placa (folhas dos heróis, fotos das árvores) e segue;
//   2. o iPhone fecha a página para liberar memória: ao abrir de novo, entra sozinho no mesmo herói, no mesmo lugar, com a caça
//      automática ou a caminhada que estava ligada (na Torre e no Abismo, no mesmo andar);
//   3. a conexão morre calada: na volta pergunta "ping" ao servidor e, sem resposta, abre outra na hora;
//   4. o som fica interrompido: religa sozinho, ou no primeiro toque se o iPhone exigir.
//
//  A marca 'reino-volta' (localStorage) é o que diz "estava jogando": gravada a cada 4 s e na hora de sair da tela. Quem sai por
//  vontade (trocar de herói, sair da conta, caça offline) apaga a marca com Volta.esquece() e cai na tela de sempre.
// =====================================================================
'use strict';
const Volta = window.Volta = (() => {
  const K = 'reino-volta', KN = 'reino-volta-n', LIMITE = 2 * 3600e3;   /* mais de 2 h fora: a abertura de sempre */
  const L = { get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) { } } };
  const joga = () => typeof running !== 'undefined' && running;
  let saindo = false, parado = false, trocouTela = -1e9, saiuEm = 0;

  // ---------------- a marca de "estava jogando"
  function marca() {
    if (saindo || !joga() || typeof P === 'undefined' || !P.name || typeof Nuvem === 'undefined' || !Nuvem.logado || Nuvem.parado) return;
    const m = { u: Nuvem.usuario, v: Contas.slot, n: P.name, t: Date.now() };
    try { if (typeof AutoCaca !== 'undefined' && AutoCaca.on) { m.caca = AutoCaca.sessao().bichos; if (AutoCaca.tarefa) m.tar = AutoCaca.tarefa; } else if (typeof AUTO !== 'undefined' && AUTO.on) m.anda = 1; if (typeof Tower !== 'undefined' && Tower.floor >= 0 && inTower(P.z)) m.andar = Tower.floor; } catch (e) { }
    L.set(K, JSON.stringify(m));
  }
  function esquece() { L.set(K, null); L.set(KN, null); saindo = joga(); }
  /* tem para onde voltar? Três voltas seguidas sem conseguir jogar 25 s: desiste e mostra a tela de sempre (nunca fica preso num vaivém) */
  function tem() {
    let m = null; try { m = JSON.parse(L.get(K)); } catch (e) { } if (!m || !m.n || Date.now() - m.t > LIMITE || m.t > Date.now() + 60e3) return null;
    if (typeof Nuvem === 'undefined' || !Nuvem.logado || Nuvem.usuario !== m.u) return null; if ((+L.get(KN) || 0) >= 3) { L.set(K, null); L.set(KN, null); return null; } return m;
  }
  const comeca = () => L.set(KN, (+L.get(KN) || 0) + 1);
  setInterval(marca, 4000);
  let firme = 0; const ivF = setInterval(() => { if (joga() && !document.hidden && ++firme >= 25) { L.set(KN, null); clearInterval(ivF); } }, 1000);

  /* já dentro do jogo: religa o que estava ligado */
  function retoma(m) {
    saindo = false; if (typeof log === 'function') log('👋 Você voltou para onde estava.', 'gold');
    if (m.andar != null && m.andar !== 99 && typeof Tower !== 'undefined') { try { Tower.enter(m.andar); } catch (e) { console.warn(e); } }
    if (!m.caca && !m.anda) return; let n = 0;
    const iv = setInterval(() => {
      if (!joga() || P.dead || ++n > 20 || (typeof joy !== 'undefined' && (joy.x || joy.y))) return clearInterval(iv);
      if (document.hidden || dialogOpen || typeof Net !== 'undefined' && Net.pausa) return;
      if (m.anda) { clearInterval(iv); if (typeof AUTO !== 'undefined' && !AUTO.on && questTarget()) autoStart(true); return; }
      if (AutoCaca.on || P.qGo || P.caca || P.falarCom || AUTO.on) return clearInterval(iv);   /* já foi fazer outra coisa: a caça antiga não liga por cima */
      /* espera os bichos chegarem do servidor */
      if (!m.caca.some(t => mobs.some(q => q.type === t && !q.dead && Math.hypot(q.x - P.x, q.z - P.z) < 45))) return;
      clearInterval(iv); AutoCaca.retoma(m.caca, m.tar);
    }, 1000);
  }

  // ---------------- a imagem que o aparelho tomou
  const refaz = [];   /* quem guarda desenho feito na própria placa põe aqui a função que refaz */
  let perdas = [], vig = 0;
  function cobre(on) {
    let e = document.getElementById('volta-tela'); if (!on) { if (e) e.remove(); return; } if (e) return;
    e = document.createElement('div'); e.id = 'volta-tela'; e.innerHTML = '<div>Voltando para o jogo…<small>Seu lugar está guardado.</small></div>'; document.body.appendChild(e);
  }
  function recarrega(leve) {
    marca(); try { if (leve) localStorage.setItem('modoLeve', '1'); } catch (e) { } try { if (joga()) save(); } catch (e) { }
    (window.recarregar || (() => location.reload()))();
  }
  function perdeu() {
    marca(); try { if (joga()) save(); } catch (e) { }
    const t = Date.now(), fundo = document.hidden || t - trocouTela < 20e3; perdas = perdas.filter(q => t - q < 120e3); perdas.push(t);
    /* perder com o jogo na frente é falta de memória de vídeo de verdade: aí sim liga o Modo leve e abre de novo (e volta sozinho ao mesmo lugar) */
    if (!fundo || perdas.length > 3) { cobre(true); setTimeout(() => recarrega(!fundo), 1200); return; }
    parado = true; cobre(true); clearInterval(vig); let n = 0;
    vig = setInterval(() => { if (!renderer.getContext().isContextLost()) return clearInterval(vig); if (document.hidden) return; if (++n >= 14) { clearInterval(vig); recarrega(false); } }, 500);   /* 7 s à vista e nada da imagem: abre de novo, já no mesmo lugar */
  }
  function voltouImagem() {
    clearInterval(vig); const espera = []; for (const f of refaz) try { espera.push(f()); } catch (e) { console.warn('volta', e); }
    try { renderer.shadowMap.needsUpdate = true; if (typeof lastFit !== 'undefined') lastFit = ''; fitScreen(); } catch (e) { }
    let foi = false; const mostra = () => { if (foi) return; foi = true; let n = 0; const q = () => { if (++n < 4) return requestAnimationFrame(q); parado = false; cobre(false); }; requestAnimationFrame(q); };
    Promise.all(espera).then(mostra, mostra); setTimeout(mostra, 4000);   /* as imagens dos heróis vêm da memória do aparelho; sem internet, não espera para sempre */
  }
  if (typeof renderer !== 'undefined') renderer.domElement.addEventListener('webglcontextrestored', voltouImagem);

  // ---------------- sair da tela e voltar para ela
  function solta() {   /* o dedo que estava na tela quando o telefone tocou nunca "levanta": o herói sairia andando sozinho */
    if (typeof joy !== 'undefined') { joy.id = null; joy.x = joy.y = 0; const k = document.getElementById('knob'); if (k) k.style.transform = ''; }
    if (typeof keys !== 'undefined') for (const k in keys) keys[k] = false; if (typeof drag !== 'undefined') drag = null; if (typeof stopHold === 'function') stopHold();
  }
  function some() { trocouTela = Date.now(); if (!saiuEm) saiuEm = Date.now(); solta(); marca(); }
  function aparece() {
    if (document.hidden) return; const fora = saiuEm ? Date.now() - saiuEm : 0; saiuEm = 0; if (fora) trocouTela = Date.now(); solta(); marca();
    if (typeof Audio8 !== 'undefined' && Audio8.acorda) Audio8.acorda(); if (typeof Net !== 'undefined' && Net.acorda) Net.acorda(fora);
    if (window.religaDesenho) setTimeout(window.religaDesenho, 900);
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) some(); else aparece(); });
  addEventListener('pagehide', some); addEventListener('pageshow', e => { if (e.persisted) aparece(); });
  addEventListener('blur', solta); addEventListener('focus', () => { if (typeof Audio8 !== 'undefined' && Audio8.acorda) Audio8.acorda(); });

  return { marca, esquece, tem, comeca, retoma, perdeu, refaz, get parado() { return parado; }, LIMITE };
})();
