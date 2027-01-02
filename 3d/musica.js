// =====================================================================
//  A música certa na hora certa (24/12, pedido do Rone: "cada música sua cidade, cada masmorra a sua, batalhas
//  especiais novas músicas"). O lugar toca a música dele (ZONES em game3d.js); quando um chefe entra em luta de
//  verdade perto de você, o tema dele entra por cima; quando ele cai vem a vinheta, e a do lugar volta de onde parou.
//  As partituras estão em scripts/som/musicas*.py; os arquivos, em musica/.
// =====================================================================
'use strict';
const Musica = (() => {
  const TEMA = { kravenox: 'b_kravenox', vermeColosso: 'b_feras', reiCaranguejo: 'b_feras', larvaMae: 'b_feras', raizPetra: 'b_feras', larvaFogo: 'b_feras',
    carrasco: 'b_guardioes', guardiao: 'b_guardioes', primeiroGuardiao: 'b_guardioes', guardiaoBranco: 'b_guardioes', guardiaoBrancoRio: 'b_guardioes', cristalizado: 'b_guardioes', cataGuardiao: 'b_guardioes',
    sombraFonte: 'b_sombra', cataRei: 'b_sombra', fd_guardiao_sino: 'b_sombra', fd_gigante: 'b_feras', fd_rei: 'b_sombra', fd_tenente: 'b_guardioes', cap_caos: 'b_kravenox', tmSentinela: 'b_guardioes', tmFuturo: 'b_kravenox', tmArauto: 'b_sombra', tmOndas: 'b_feras', tmCeifador: 'b_sombra', tmReipedra: 'b_guardioes', tmPrimeirorei: 'b_capitulo', tmOssos: 'b_sombra', tmMao: 'b_kravenox', tmAusencia: 'b_capitulo' };
  const tema = m => m.servoKvx || m.servoVerme || m.d.objeto ? null : TEMA[m.type] || (m.d.facLado ? 'b_bandeiras' : /^cap_.*_chefe$/.test(m.type) ? 'b_capitulo' : m.d.alfa ? 'b_alfa' : m.towerGuard ? 'b_guardioes' : m.d.world ? 'b_sombra' : m.d.boss || m.d.mini || m.d.field ? 'b_alfa' : null);
  /* a trilha de antes de 24/12, para quem preferir (painel de som) */
  const ANTES = { campos: 'reino', sitio: 'escolha', casa: 'semNome', ponte: 'ceus', cidade: 'submersa', fundo: 'devorador', castelo: 'auren', solmira: 'vila', kharum: 'cidade', cidadela: 'fortaleza', acampamento: 'despedida', clareira: 'aveline', praia: 'mar', vigilia: 'antigo', refugio: 'estrelas', margem: 'memoria', abismo: 'abismo', torre: 'torre_epica', topo: 'chefe', minas: 'mina',
    cripta: 'cripta', cata: 'cripta', eco: 'silencio', arena: 'arena', forte: 'batalha', templo: 'primeiro', fsinos: 'silencio', fcinzas: 'origem', ftrono: 'reiVazio', cprisao: 'entre', cespinhos: 'espinhos', cbiblio: 'escolha', cestrada: 'estrelas', csemnome: 'semNome', areias: 'alem', lair: 'origem', abfundo: 'reiVazio', estrada: 'guerra', floresta: 'floresta', vale: 'vale', rio: 'entre', galerias: 'aster', porta: 'espinhos', valdora: 'valdora' };
  const antiga = () => typeof Som !== 'undefined' && !!Som.cfg.antiga;
  const de = z => antiga() && ANTES[z] ? ANTES[z] : ZONES[z] && ZONES[z].music;
  const titulo = () => { const n = Audio8.musica, q = typeof MUSICAS_NOVAS !== 'undefined' && MUSICAS_NOVAS[n]; return q ? q.t : n && ZONES[zone] ? ZONES[zone].name : ''; };
  function troca(v) { Som.cfg.antiga = v; Som.volumes(); alvo = null; qual = null; Audio8.batalha(null); if (zone && ZONES[zone]) Audio8.play(de(zone)); }
  let alvo = null, qual = null, quieto = 0, t = 0, invasao = false; const vida = new WeakMap();
  /* luta de verdade: a vida dele caiu há pouco, ou ele está em cima de você */
  function lutando(m, d) {
    const v = vida.get(m); if (!v) { vida.set(m, { hp: m.hp, em: -99 }); return false; }
    if (m.hp < v.hp - 0.5) v.em = time; v.hp = m.hp;
    return time - v.em < 9 || (m.state === 'chase' && d < (m.d.rad || 1.6) + 9);
  }
  function tick(dt) {
    if ((t -= dt) > 0) return; t = 0.3;
    if (!running || typeof Audio8 === 'undefined' || !Audio8.batalha || antiga()) return;
    let best = null, bd = 1e9, perto = 34, vem = null;
    for (const m of mobs) {
      if (m.dead) continue; const k = tema(m); if (!k) continue;
      const d = Math.hypot(m.x - P.x, m.z - P.z), lim = m === alvo ? 52 : m.d.world ? 48 : 34; if (d > lim) continue;
      if (!lutando(m, d)) { if (d < perto) { perto = d; vem = k; } continue; }
      const peso = d - (m === alvo ? 15 : 0) - (m.d.world ? 30 : m.d.boss ? 8 : 0); if (peso < bd) { bd = peso; best = m; }
    }
    if (!best && !qual && vem) Audio8.prepara(vem); else if (best && best.hp < best.maxHp * 0.3) Audio8.prepara('b_vitoria');
    if (best) { quieto = 0; if (best !== alvo) { alvo = best; const k = tema(best); if (k !== qual) { qual = k; Audio8.batalha(k); } } return; }
    if (invasao) { alvo = null; if (qual !== 'b_bandeiras') { qual = 'b_bandeiras'; Audio8.batalha(qual); } return; }
    if (!qual) return;
    if (alvo && alvo.dead && !P.dead) { alvo = null; qual = null; quieto = 0; Audio8.batalha(null, true); return; }
    quieto += 0.3; if (quieto > (P.dead ? 1.2 : 5)) { alvo = null; qual = null; quieto = 0; Audio8.batalha(null); }
  }
  return { tick, tema, de, titulo, troca, TEMA, ANTES, get agora() { return qual; }, get alvo() { return alvo; }, set invasao(v) { invasao = !!v; }, get invasao() { return invasao; } };
})();
