// Reino Quebrado Online: servidor (Cloudflare Workers + Durable Objects, plano grátis).
//
// O jogo é todo on-line:
//  - CONTAS (um Durable Object "principal", SQLite): usuário e senha, sessões,
//    as 3 vagas de personagem de cada conta e os nomes únicos dos personagens.
//  - MUNDO (um Durable Object por mundo, "reino"): junta os jogadores por
//    WebSocket. Repassa o estado de cada um (como a sala do link do Claude) e
//    guarda os MONSTROS COMPARTILHADOS: a vida de cada monstro fica aqui, quem
//    está mais perto "controla" o monstro (a IA roda no jogo dele e a posição
//    vem para cá), o dano de todos chega aqui e o servidor diz quem matou.
//
// Mensagens do jogo para o mundo:
//   {t:"p", s}                         meu estado
//   {t:"semente", l:[{id,type,max,resp,x,z}]}  monstros iniciais (o 1º jogador manda)
//   {t:"m", l:[[id,x,z,f,st]]}         posições dos monstros que eu controlo
//   {t:"d", id, v}                     dei v de dano no monstro id
//   {t:"cura", id, hp}                 (dono) o monstro voltou para casa e se curou
//   {t:"nasceu", id, x, z}             (dono) o monstro renasceu aqui
//   {t:"hb"}                           ainda estou aqui
// Do mundo para o jogo:
//   {t:"eu", peer} · {t:"todos", peers, mobs} · {t:"p", peer, s} · {t:"saiu", peer}
//   {t:"mundo", mobs}                  lista completa de monstros (depois da semente)
//   {t:"m", l}                         posições (de quem controla)
//   {t:"hp", id, hp, by}               vida nova de um monstro
//   {t:"morre", id, by, dano:{peer:v}} o monstro morreu (by = último golpe)
//   {t:"nasce", id}                    (para o dono) faça o monstro renascer
//   {t:"dono", l:[[id, peer]]}         quem controla cada monstro agora
//   {t:"semente?"}                     o mundo está vazio: mande os monstros
//   {t:"erro", msg}

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
};
const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { ...CORS, "content-type": "application/json; charset=utf-8" } });
const MAX = 50;          // jogadores por mundo
const CHEFES_FIXOS = new Set(["guardiao", "carrasco", "guardiaoBranco", "reiCaranguejo", "primeiroGuardiao", "sombraFonte", "guardiaoBrancoRio"]);   // mini-chefes e chefes fixos dos mapas (painel 👑 MVP)
const MAX_MSG = 24000;   // tamanho máximo de uma mensagem (bytes)
const MAX_VOZ = 160000;  // recado de voz do grupo (até ~10 s de áudio comprimido)

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const partes = url.pathname.split("/").filter(Boolean);
    if (req.method === "OPTIONS") return new Response(null, { headers: CORS });
    if (partes.length === 0) return new Response("Reino Quebrado Online: servidor ok", { headers: { ...CORS, "content-type": "text/plain; charset=utf-8" } });
    const contas = env.CONTAS.get(env.CONTAS.idFromName("principal"));
    if (partes[0] === "conta") return contas.fetch(req);
    if (partes[0] === "mundo") {
      const nome = (partes[1] || "reino").toLowerCase();
      if (!/^[a-z0-9_-]{2,32}$/.test(nome)) return json({ erro: "nome de mundo inválido" }, 400);
      const obj = env.MUNDOS.get(env.MUNDOS.idFromName(nome));
      if (partes[2] === "online") return obj.fetch(new Request(url.origin + "/online"));
      if (req.headers.get("Upgrade") !== "websocket") return json({ erro: "use WebSocket" }, 426);
      // só entra quem está logado
      const r = await contas.fetch(new Request(url.origin + "/conta/valida", { headers: { Authorization: "Bearer " + (url.searchParams.get("token") || "") } }));
      if (!r.ok) return json({ erro: "faça login de novo" }, 401);
      const { usuario } = await r.json();
      const u2 = new URL(req.url); u2.searchParams.set("usuario", usuario); u2.searchParams.delete("token");
      return obj.fetch(new Request(u2, req));
    }
    return json({ erro: "não encontrado" }, 404);
  },
};

// =====================================================================
//  Contas
// =====================================================================
const hex = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
async function hashSenha(senha, sal) {
  const k = await crypto.subtle.importKey("raw", new TextEncoder().encode(senha), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: new TextEncoder().encode(sal), iterations: 20000 }, k, 256);
  return hex(bits);
}

// ---------------- Kravenox: acorda todo sábado às 20h (horário de Brasília, UTC-3) e fica 6 horas
const BR = 3 * 3600e3, DIA_KVX = 6, HORA_KVX = 20, HORAS_KVX = 6;
// ⚖️ ciclo das facções: 14 dias, de segunda às 7h (Brasília) até o segundo domingo às 15h (fim dos pontos);
// a batalha na Arena é sempre no domingo à noite, às 20h (Rone 06/12)
const FAC_INICIO = Date.UTC(2026, 11, 7, 10), FAC_DIAS = 14, FAC_BATALHA_H = 2;
function faccaoCiclo(t = Date.now()) {
  const ciclo = Math.max(0, Math.floor((t - FAC_INICIO) / (FAC_DIAS * 86400e3))), inicio = FAC_INICIO + ciclo * FAC_DIAS * 86400e3;
  const dom = inicio + (FAC_DIAS - 1) * 86400e3, fimPontos = dom + 8 * 3600e3, batalha = dom + 13 * 3600e3;   // 7h + 8h = 15h; 7h + 13h = 20h
  return { ciclo, inicio, fimPontos, batalha, fimBatalha: batalha + FAC_BATALHA_H * 3600e3, proximo: inicio + FAC_DIAS * 86400e3 };
}

function kvxAgora(t = Date.now()) {
  const d = new Date(t - BR);                                    // "relógio de Brasília" nos campos UTC
  const s = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), HORA_KVX));
  s.setUTCDate(s.getUTCDate() - ((s.getUTCDay() - DIA_KVX + 7) % 7)); if (s > d) s.setUTCDate(s.getUTCDate() - 7);   // último sábado 20h
  const inicio = s.getTime() + BR, fim = inicio + HORAS_KVX * 3600e3;
  return { agora: t, acordado: t < fim, inicio, fim, proximo: inicio + 7 * 86400e3, semana: `${s.getUTCFullYear()}-${s.getUTCMonth() + 1}-${s.getUTCDate()}` };
}

// ---------------- 📇 banco de jogadores (pedido do Rone, 24/12: "a gente tinha que saber que level o jogador está")
/* a evolução (0 a 10) que está no personagem salvo: a mesma conta do Degraus.fase() do jogo (3d/degraus.js) */
const inteiro = (v, max = 9e15) => Math.max(0, Math.min(max, Math.round(Number(v) || 0)));
function evolucaoDe(j) {
  const t = Number(j.tier) || 0, b = t >= 3 ? 4 + Math.min(6, Number(j.degrau) || 0) : j.renasceu ? 3 : Math.min(2, t);
  return Math.max(0, Math.min(10, Math.max(b, Number(j.formaMin) || 0)));
}
const diaBR = (t = Date.now()) => new Date(t - BR).toISOString().slice(0, 10);   // o dia vira à meia-noite de Brasília

export class Contas {
  constructor(state, env) {
    this.sql = state.storage.sql; this.env = env || {};
    /* jogadores: uma linha por personagem, atualizada quando ele salva. historico: uma linha por dia em que ele entrou */
    this.fichas = new Map(); this.cacheNiveis = null;
    this.sql.exec(`CREATE TABLE IF NOT EXISTS jogadores (usuario TEXT, vaga INTEGER, nome TEXT, cls TEXT, gender TEXT, lv INTEGER, xp REAL, tier INTEGER, fase INTEGER, renasceu INTEGER, titulo TEXT, coroas INTEGER, diam INTEGER, abates INTEGER, tempo INTEGER, criado INTEGER, visto INTEGER, PRIMARY KEY (usuario, vaga));
      CREATE INDEX IF NOT EXISTS jog_lv ON jogadores (lv, xp);
      CREATE TABLE IF NOT EXISTS historico (dia TEXT, usuario TEXT, vaga INTEGER, lv0 INTEGER, lv INTEGER, tempo0 INTEGER, tempo INTEGER, PRIMARY KEY (dia, usuario, vaga));
      CREATE TABLE IF NOT EXISTS config (chave TEXT PRIMARY KEY, valor TEXT);`);
    this.sql.exec(`CREATE TABLE IF NOT EXISTS contas (usuario TEXT PRIMARY KEY, sal TEXT, hash TEXT, criado INTEGER);
      CREATE TABLE IF NOT EXISTS sessoes (token TEXT PRIMARY KEY, usuario TEXT, criado INTEGER);
      CREATE TABLE IF NOT EXISTS vagas (usuario TEXT, vaga INTEGER, jogo TEXT, vida TEXT, atualizado INTEGER, PRIMARY KEY (usuario, vaga));
      CREATE TABLE IF NOT EXISTS nomes (nome TEXT PRIMARY KEY, usuario TEXT, vaga INTEGER);
      CREATE TABLE IF NOT EXISTS guildas (id INTEGER PRIMARY KEY AUTOINCREMENT, nome TEXT UNIQUE, nomebaixo TEXT UNIQUE, sigla TEXT, emblema TEXT, aviso TEXT, criada INTEGER);
      CREATE TABLE IF NOT EXISTS membros (nome TEXT PRIMARY KEY, exibe TEXT, guilda INTEGER, cargo TEXT, entrou INTEGER);
      CREATE TABLE IF NOT EXISTS convites (nome TEXT, guilda INTEGER, de TEXT, quando INTEGER, PRIMARY KEY (nome, guilda));`);
    try { this.sql.exec("ALTER TABLE guildas ADD COLUMN xp INTEGER DEFAULT 0"); } catch (e) { }      // XP da guilda (nível 1 a 10)
    this.sql.exec("CREATE TABLE IF NOT EXISTS kvx (semana TEXT PRIMARY KEY, por TEXT, quando INTEGER)");
    // ⚖️ facções (Luz x Escuridão): pontos de cada lado em cada ciclo de 15 dias e os de cada personagem
    this.sql.exec(`CREATE TABLE IF NOT EXISTS faccao (ciclo INTEGER, lado TEXT, pontos INTEGER, PRIMARY KEY (ciclo, lado));
      CREATE TABLE IF NOT EXISTS faccao_jog (ciclo INTEGER, usuario TEXT, vaga INTEGER, nome TEXT, lado TEXT, pontos INTEGER, ultimo INTEGER, PRIMARY KEY (ciclo, usuario, vaga));
      CREATE TABLE IF NOT EXISTS faccao_res (ciclo INTEGER PRIMARY KEY, vencedor TEXT, quando INTEGER);`);
    this.sql.exec("CREATE TABLE IF NOT EXISTS offline (usuario TEXT, vaga INTEGER, inicio INTEGER, dia TEXT, usado REAL, PRIMARY KEY (usuario, vaga))");   // 🌙 caça offline: hora de saída e segundos usados no dia (hora do servidor)   // quem derrubou o Kravenox em cada semana
    // ranking das masmorras, da Torre e da Cratera: o melhor tempo (menor) e o maior dano de cada personagem
    /* 🔨 leilão (26/12, pedido do Rone): estado = aberto, vendido ou voltou. comp_ok e vend_ok viram 1 quando o jogo de cada lado confirma que recebeu
       (o item, as coroas ou a devolução), então nada se perde se a internet cair no meio e nada é entregue duas vezes */
    this.sql.exec(`CREATE TABLE IF NOT EXISTS leilao (id INTEGER PRIMARY KEY AUTOINCREMENT, chave TEXT UNIQUE, item TEXT, preco INTEGER, estado TEXT, posto INTEGER, vend_u TEXT, vend_v INTEGER, vend_n TEXT, vend_ok INTEGER DEFAULT 0, comp_u TEXT, comp_v INTEGER, comp_n TEXT, comp_ok INTEGER DEFAULT 0, vendido INTEGER);
      CREATE INDEX IF NOT EXISTS leilao_e ON leilao (estado, posto); CREATE INDEX IF NOT EXISTS leilao_v ON leilao (vend_u, vend_v, estado); CREATE INDEX IF NOT EXISTS leilao_c ON leilao (comp_u, comp_v, comp_ok);`);
    /* 🧾 01/01/2027 (o Ludi perdeu uma skin comprada, num salvamento antigo que voltou por cima): o que é comprado na loja fica anotado também aqui, e o jogo devolve o que faltar na entrada */
    this.sql.exec("CREATE TABLE IF NOT EXISTS posses (usuario TEXT, vaga INTEGER, chave TEXT, quando INTEGER, PRIMARY KEY (usuario, vaga, chave))"); this.temPosse = new Map();
    this.sql.exec("CREATE TABLE IF NOT EXISTS guerra (semana TEXT PRIMARY KEY, gid TEXT, sigla TEXT, quando INTEGER)");   // 🏰 guilda que venceu cada Guerra de Guildas
    this.sql.exec("CREATE TABLE IF NOT EXISTS ranking (cat TEXT, usuario TEXT, vaga INTEGER, nome TEXT, tempo REAL, dano INTEGER, quando INTEGER, PRIMARY KEY (cat, usuario, vaga))");
    // nível de dificuldade (1 a 5) em que foi feito o melhor tempo e o maior dano: nível mais alto vale mais
    for (const c of ["tnivel", "dnivel"]) { try { this.sql.exec(`ALTER TABLE ranking ADD COLUMN ${c} INTEGER DEFAULT 1`); } catch (e) { } }
  }
  um(q, ...a) { const r = this.sql.exec(q, ...a).toArray(); return r[0] || null; }
  quem(req) {
    const t = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
    if (!/^[a-f0-9]{48}$/.test(t)) return null;
    const s = this.um("SELECT usuario FROM sessoes WHERE token = ?", t);
    return s ? s.usuario : null;
  }
  // ---------------- 📇 banco de jogadores
  /* lê o personagem salvo e atualiza a ficha dele. Grava só quando muda algo que importa ou a cada 5 minutos (o plano grátis conta as gravações) */
  ficha(usuario, vaga, jogo, quando = Date.now(), forca = false) {
    let j; try { j = JSON.parse(jogo); } catch (e) { return false; } if (!j || typeof j !== "object" || !j.name) return false;
    const res = this.um("SELECT nome FROM nomes WHERE usuario = ? AND vaga = ?", usuario, vaga), escrito = String(j.name).trim().replace(/\s+/g, " ").slice(0, 16);
    /* vale o nome reservado no servidor (único); o do salvamento só serve para as maiúsculas */
    const nome = !res || res.nome === escrito.toLowerCase() ? escrito : res.nome, cls = String(j.cls || "").slice(0, 20), lv = Math.max(1, inteiro(j.lv, 300)), tier = inteiro(j.tier, 3), fase = evolucaoDe(j), tempo = inteiro(j.tempo);
    const ch = usuario + "|" + vaga, marca = [nome, cls, lv, tier, fase].join("|"), ant = this.fichas.get(ch); if (!forca && ant && ant.marca === marca && quando - ant.t < 5 * 60e3) return true;
    this.fichas.set(ch, { marca, t: quando }); if (this.fichas.size > 2000) this.fichas.clear();
    const c = this.um("SELECT criado FROM contas WHERE usuario = ?", usuario);
    this.sql.exec("INSERT INTO jogadores (usuario, vaga, nome, cls, gender, lv, xp, tier, fase, renasceu, titulo, coroas, diam, abates, tempo, criado, visto) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT (usuario, vaga) DO UPDATE SET " +
      "nome = excluded.nome, cls = excluded.cls, gender = excluded.gender, lv = excluded.lv, xp = excluded.xp, tier = excluded.tier, fase = excluded.fase, renasceu = excluded.renasceu, titulo = excluded.titulo, coroas = excluded.coroas, diam = excluded.diam, abates = excluded.abates, tempo = excluded.tempo, visto = excluded.visto",
      usuario, vaga, nome, cls, String(j.gender || "").slice(0, 2), lv, Math.max(0, Number(j.xp) || 0), tier, fase, inteiro(j.renasceu, 99), String(j.title || "").slice(0, 40), inteiro(j.zeny), inteiro(j.loja && j.loja.diam), inteiro(j.kills), tempo, c ? c.criado : quando, quando);
    this.sql.exec("INSERT INTO historico (dia, usuario, vaga, lv0, lv, tempo0, tempo) VALUES (?, ?, ?, ?, ?, ?, ?) ON CONFLICT (dia, usuario, vaga) DO UPDATE SET lv = excluded.lv, tempo = excluded.tempo", diaBR(quando), usuario, vaga, lv, lv, tempo, tempo);
    return true;
  }
  /* as compras de beleza do personagem: skins (s:), raros (r:) e visuais (c:). Só anota o que é novo, e nunca apaga (menos quando o personagem é apagado) */
  posses(usuario, vaga, jogo) {
    let j; try { j = JSON.parse(jogo); } catch (e) { return; } if (!j || typeof j !== "object") return; const ch = usuario + "|" + vaga, L = [], limpa = k => /^[a-z0-9_:-]{1,48}$/i.test(k);
    for (const [k, v] of Object.entries((j.loja && j.loja.skins) || {})) if (v === 1 && limpa(k)) L.push("s:" + k);
    for (const [k, v] of Object.entries((j.loja && j.loja.raros) || {})) if (v && limpa(k)) L.push("r:" + k);
    for (const [k, v] of Object.entries((j.cos && j.cos.own) || {})) if (v && limpa(k) && !/^gorro/.test(k)) L.push("c:" + k);   /* o gorro de festa tem prazo */
    let T = this.temPosse.get(ch); if (!T) { T = new Set(this.sql.exec("SELECT chave FROM posses WHERE usuario = ? AND vaga = ?", usuario, vaga).toArray().map(r => r.chave)); if (this.temPosse.size > 2000) this.temPosse.clear(); this.temPosse.set(ch, T); }
    for (const k of L.slice(0, 400)) if (!T.has(k)) { this.sql.exec("INSERT OR IGNORE INTO posses (usuario, vaga, chave, quando) VALUES (?, ?, ?, ?)", usuario, vaga, k, Date.now()); T.add(k); }
  }
  /* personagens salvos antes desta tabela existir: entram aos poucos, com a data em que foram vistos de verdade */
  completa(max = 60) {
    if (this.completo) return 0; const l = this.sql.exec("SELECT v.usuario, v.vaga, v.atualizado FROM vagas v LEFT JOIN jogadores j ON j.usuario = v.usuario AND j.vaga = v.vaga WHERE j.usuario IS NULL AND v.jogo IS NOT NULL LIMIT ?", max).toArray(); let ok = 0;
    for (const r of l) { const v = this.um("SELECT jogo FROM vagas WHERE usuario = ? AND vaga = ?", r.usuario, r.vaga); if (v && this.ficha(r.usuario, r.vaga, v.jogo, r.atualizado || Date.now(), true)) ok++; }
    if (l.length < max) this.completo = true; return ok;
  }
  /* a conta do dono do jogo é a que tem o personagem escrito em DONO_PERSONAGEM (wrangler.toml); fica guardada na 1ª vez, para ninguém herdar o nome */
  dono(usuario) {
    const alvo = String(this.env.DONO_PERSONAGEM || "").trim().toLowerCase(); if (!alvo) return false;
    const c = this.um("SELECT valor FROM config WHERE chave = ?", "dono:" + alvo); if (c) return c.valor === usuario;
    const n = this.um("SELECT usuario FROM nomes WHERE nome = ?", alvo); if (!n) return false;
    this.sql.exec("INSERT OR REPLACE INTO config (chave, valor) VALUES (?, ?)", "dono:" + alvo, n.usuario); return n.usuario === usuario;
  }
  /* contas dos testes automáticos (teste + 6 números): não são gente, ficam fora das listas */
  get gente() { return "j.usuario NOT GLOB 'teste[0-9][0-9][0-9][0-9][0-9][0-9]'"; }
  get gentePr() { return this.gente + " AND j.nome NOT GLOB 'Pr[0-9][0-9][0-9][0-9][0-9][0-9]'"; }
  /* quem renasceu voltou ao nível 1 depois de chegar no 110: esses 110 contam (o Rone: "tô 51 mas já fiz transclasse") */
  /* 📈 maiores níveis: só o que qualquer um já vê no jogo (nome, classe, nível, evolução e guilda). Guardado por 1 minuto */
  niveis() {
    const agora = Date.now(); if (this.cacheNiveis && agora - this.cacheNiveis.t < 60e3) return this.cacheNiveis.r;
    this.completa(); const lista = this.sql.exec("SELECT j.nome, j.cls, j.gender, j.lv, j.fase, j.tier, j.renasceu, g.sigla FROM jogadores j LEFT JOIN membros m ON m.nome = LOWER(j.nome) LEFT JOIN guildas g ON g.id = m.guilda WHERE " + this.gentePr + " ORDER BY j.lv + 110 * COALESCE(j.renasceu, 0) DESC, j.xp DESC LIMIT 100").toArray();
    const r = { lista, total: this.um("SELECT COUNT(*) AS n FROM jogadores j WHERE " + this.gentePr).n, agora }; this.cacheNiveis = { t: agora, r }; return r;
  }
  /* 📇 tudo de todos, só para o dono: quando entrou, quanto jogou, quanto subiu na semana */
  todos(agora = Date.now()) {
    const faltam = this.completa(300), DIA = 86400e3, sem = diaBR(agora - 6 * DIA);
    const lista = this.sql.exec("SELECT j.usuario, j.vaga, j.nome, j.cls, j.gender, j.lv, j.xp, j.fase, j.tier, j.renasceu, j.titulo, j.coroas, j.diam, j.abates, j.tempo, j.criado, j.visto, g.sigla, h.lv0, h.t0, h.dias FROM jogadores j LEFT JOIN membros m ON m.nome = LOWER(j.nome) LEFT JOIN guildas g ON g.id = m.guilda " +
      "LEFT JOIN (SELECT usuario, vaga, MIN(lv0) AS lv0, MIN(tempo0) AS t0, COUNT(*) AS dias FROM historico WHERE dia >= ? GROUP BY usuario, vaga) h ON h.usuario = j.usuario AND h.vaga = j.vaga WHERE " + this.gentePr + " ORDER BY j.lv + 110 * COALESCE(j.renasceu, 0) DESC, j.xp DESC LIMIT 500", sem).toArray();
    const g = this.gente, n = (q, ...a) => this.um(q, ...a).n, hoje = diaBR(agora);
    return { agora, faltam, lista, resumo: { contas: n("SELECT COUNT(*) AS n FROM contas j WHERE " + g), personagens: n("SELECT COUNT(*) AS n FROM jogadores j WHERE " + this.gentePr), hoje: n("SELECT COUNT(DISTINCT usuario) AS n FROM historico j WHERE dia = ? AND " + g, hoje), semana: n("SELECT COUNT(DISTINCT usuario) AS n FROM jogadores j WHERE visto > ? AND " + g, agora - 7 * DIA), mes: n("SELECT COUNT(DISTINCT usuario) AS n FROM jogadores j WHERE visto > ? AND " + g, agora - 30 * DIA), novos: n("SELECT COUNT(*) AS n FROM contas j WHERE criado > ? AND " + g, agora - 7 * DIA), testes: n("SELECT COUNT(*) AS n FROM contas j WHERE NOT (" + g + ")") } };
  }
  novaSessao(usuario) {
    const t = hex(crypto.getRandomValues(new Uint8Array(24)));
    this.sql.exec("INSERT INTO sessoes (token, usuario, criado) VALUES (?, ?, ?)", t, usuario, Date.now());
    return t;
  }

  // ---------------- guildas
  // o personagem que está agindo: a vaga da conta e o nome (reserva o nome se o personagem é antigo e não tinha)
  personagem(usuario, vaga, nome) {
    vaga = Number(vaga) || 0; nome = String(nome || "").trim().replace(/\s+/g, " ").slice(0, 16);
    let r = this.um("SELECT nome FROM nomes WHERE usuario = ? AND vaga = ?", usuario, vaga);
    if (!r && nome.length >= 2 && !this.um("SELECT nome FROM nomes WHERE nome = ?", nome.toLowerCase())) { this.sql.exec("INSERT INTO nomes (nome, usuario, vaga) VALUES (?, ?, ?)", nome.toLowerCase(), usuario, vaga); r = { nome: nome.toLowerCase() }; }
    return r ? { baixo: r.nome, exibe: nome && nome.toLowerCase() === r.nome ? nome : r.nome } : null;
  }
  infoGuilda(gid) {
    const g = this.um("SELECT id, nome, sigla, emblema, aviso, criada, COALESCE(xp, 0) AS xp FROM guildas WHERE id = ?", gid); if (!g) return null;
    const membros = this.sql.exec("SELECT nome, exibe, cargo, entrou FROM membros WHERE guilda = ? ORDER BY CASE cargo WHEN 'lider' THEN 0 WHEN 'oficial' THEN 1 ELSE 2 END, entrou", gid).toArray();
    return { ...g, membros };
  }
  async guilda(req, usuario, p, b) {
    const eu = this.personagem(usuario, b.vaga ?? new URL(req.url).searchParams.get("vaga"), b.nome ?? new URL(req.url).searchParams.get("nome"));
    if (!eu) return json({ erro: "Personagem sem nome registrado." }, 400);
    const m = this.um("SELECT guilda, cargo FROM membros WHERE nome = ?", eu.baixo);
    const acao = p[0] || "";
    const pode = (...c) => m && c.includes(m.cargo);
    const alvoDe = (n) => { const a = this.um("SELECT nome, exibe, guilda, cargo FROM membros WHERE nome = ?", String(n || "").toLowerCase()); return a && m && a.guilda === m.guilda ? a : null; };
    if (req.method === "GET" || acao === "ver") {
      const convites = this.sql.exec("SELECT c.guilda AS id, g.nome, g.sigla, g.emblema, c.de FROM convites c JOIN guildas g ON g.id = c.guilda WHERE c.nome = ?", eu.baixo).toArray();
      return json({ eu: eu.exibe, cargo: m ? m.cargo : null, guilda: m ? this.infoGuilda(m.guilda) : null, convites });
    }
    if (acao === "criar") {
      if (m) return json({ erro: "Você já está numa guilda." }, 409);
      const nome = String(b.gnome || "").trim().replace(/\s+/g, " "), sigla = String(b.sigla || "").trim().toUpperCase(), emb = String(b.emblema || "🛡️").slice(0, 4);
      if (nome.length < 3 || nome.length > 20) return json({ erro: "O nome da guilda precisa ter de 3 a 20 letras." }, 400);
      if (!/^[A-Z0-9]{2,4}$/.test(sigla)) return json({ erro: "A sigla precisa ter de 2 a 4 letras ou números." }, 400);
      if (this.um("SELECT id FROM guildas WHERE nomebaixo = ?", nome.toLowerCase())) return json({ erro: "Já existe uma guilda com esse nome." }, 409);
      if (this.um("SELECT id FROM guildas WHERE sigla = ?", sigla)) return json({ erro: "Essa sigla já é de outra guilda." }, 409);
      this.sql.exec("INSERT INTO guildas (nome, nomebaixo, sigla, emblema, aviso, criada) VALUES (?, ?, ?, ?, ?, ?)", nome, nome.toLowerCase(), sigla, emb, "", Date.now());
      const gid = this.um("SELECT id FROM guildas WHERE nomebaixo = ?", nome.toLowerCase()).id;
      this.sql.exec("INSERT INTO membros (nome, exibe, guilda, cargo, entrou) VALUES (?, ?, ?, 'lider', ?)", eu.baixo, eu.exibe, gid, Date.now());
      this.sql.exec("DELETE FROM convites WHERE nome = ?", eu.baixo);
      return json({ ok: true });
    }
    if (acao === "aceitar" || acao === "recusar") {
      const gid = Number(b.guilda), c = this.um("SELECT guilda FROM convites WHERE nome = ? AND guilda = ?", eu.baixo, gid);
      if (!c) return json({ erro: "Esse convite não existe mais." }, 404);
      this.sql.exec("DELETE FROM convites WHERE nome = ? AND guilda = ?", eu.baixo, gid);
      if (acao === "recusar") return json({ ok: true });
      if (m) return json({ erro: "Saia da sua guilda antes de entrar em outra." }, 409);
      if (!this.um("SELECT id FROM guildas WHERE id = ?", gid)) return json({ erro: "Essa guilda acabou." }, 404);
      if (this.um("SELECT COUNT(*) AS n FROM membros WHERE guilda = ?", gid).n >= 50) return json({ erro: "A guilda está cheia (50)." }, 409);
      this.sql.exec("INSERT INTO membros (nome, exibe, guilda, cargo, entrou) VALUES (?, ?, ?, 'membro', ?)", eu.baixo, eu.exibe, gid, Date.now());
      this.sql.exec("DELETE FROM convites WHERE nome = ?", eu.baixo);
      return json({ ok: true });
    }
    if (!m) return json({ erro: "Você não está numa guilda." }, 400);
    if (acao === "convidar") {
      if (!pode("lider", "oficial")) return json({ erro: "Só o líder e os oficiais convidam." }, 403);
      const alvo = String(b.alvo || "").trim().toLowerCase(), existe = this.um("SELECT nome FROM nomes WHERE nome = ?", alvo);
      if (!existe) return json({ erro: "Não existe personagem com esse nome." }, 404);
      if (this.um("SELECT nome FROM membros WHERE nome = ?", alvo)) return json({ erro: "Esse personagem já está numa guilda." }, 409);
      this.sql.exec("INSERT OR REPLACE INTO convites (nome, guilda, de, quando) VALUES (?, ?, ?, ?)", alvo, m.guilda, eu.exibe, Date.now());
      return json({ ok: true });
    }
    if (acao === "sair") {
      this.sql.exec("DELETE FROM membros WHERE nome = ?", eu.baixo);
      if (m.cargo === "lider") {                                   // passa a liderança: oficial mais antigo, senão membro mais antigo; ninguém → acaba
        const prox = this.um("SELECT nome FROM membros WHERE guilda = ? ORDER BY CASE cargo WHEN 'oficial' THEN 0 ELSE 1 END, entrou LIMIT 1", m.guilda);
        if (prox) this.sql.exec("UPDATE membros SET cargo = 'lider' WHERE nome = ?", prox.nome);
        else { this.sql.exec("DELETE FROM guildas WHERE id = ?", m.guilda); this.sql.exec("DELETE FROM convites WHERE guilda = ?", m.guilda); }
      }
      return json({ ok: true });
    }
    if (acao === "desfazer") {
      if (!pode("lider")) return json({ erro: "Só o líder desfaz a guilda." }, 403);
      this.sql.exec("DELETE FROM membros WHERE guilda = ?", m.guilda); this.sql.exec("DELETE FROM convites WHERE guilda = ?", m.guilda); this.sql.exec("DELETE FROM guildas WHERE id = ?", m.guilda);
      return json({ ok: true });
    }
    if (acao === "xp") {                                            // 10% do XP de monstro dos membros vai para a guilda
      const v = Math.max(0, Math.min(200000, Math.round(Number(b.v) || 0)));
      if (v) this.sql.exec("UPDATE guildas SET xp = COALESCE(xp, 0) + ? WHERE id = ?", v, m.guilda);
      return json({ ok: true });
    }
    if (acao === "aviso") {
      if (!pode("lider", "oficial")) return json({ erro: "Só o líder e os oficiais mudam o aviso." }, 403);
      this.sql.exec("UPDATE guildas SET aviso = ? WHERE id = ?", String(b.texto || "").slice(0, 200), m.guilda);
      return json({ ok: true });
    }
    if (acao === "expulsar" || acao === "cargo") {
      const a = alvoDe(b.alvo); if (!a || a.nome === eu.baixo) return json({ erro: "Membro não encontrado." }, 404);
      if (acao === "expulsar") {
        if (!(pode("lider") || (pode("oficial") && a.cargo === "membro"))) return json({ erro: "Você não pode expulsar esse membro." }, 403);
        this.sql.exec("DELETE FROM membros WHERE nome = ?", a.nome); return json({ ok: true });
      }
      if (!pode("lider")) return json({ erro: "Só o líder muda cargos." }, 403);
      const c = String(b.cargo);
      if (c === "lider") { this.sql.exec("UPDATE membros SET cargo = 'lider' WHERE nome = ?", a.nome); this.sql.exec("UPDATE membros SET cargo = 'oficial' WHERE nome = ?", eu.baixo); return json({ ok: true }); }
      if (c !== "oficial" && c !== "membro") return json({ erro: "cargo inválido" }, 400);
      this.sql.exec("UPDATE membros SET cargo = ? WHERE nome = ?", c, a.nome); return json({ ok: true });
    }
    return json({ erro: "ação desconhecida" }, 404);
  }

  // ---------------- 🔨 leilão do pregoeiro: o jogo define o preço, o servidor guarda o lote e o dinheiro
  leilao(req, usuario, p, b, url) {
    const LOTES = 10, DIAS = 7, TAXA = 0.05, agora = Date.now(), acao = p[0] || "lista", get = req.method === "GET", vaga = Number(get ? url.searchParams.get("vaga") : b.vaga);
    if (!(vaga >= 0 && vaga < 3)) return json({ erro: "vaga inválida" }, 400);
    if (!this.leilaoT || agora - this.leilaoT > 10 * 60e3) {       // de 10 em 10 minutos: o que passou do prazo volta para o dono, e o que já acabou há um mês sai da tabela
      this.leilaoT = agora; this.sql.exec("UPDATE leilao SET estado = 'voltou' WHERE estado = 'aberto' AND posto < ?", agora - DIAS * 86400e3);
      this.sql.exec("DELETE FROM leilao WHERE posto < ? AND vend_ok = 1 AND (estado = 'voltou' OR comp_ok = 1)", agora - 37 * 86400e3);
    }
    const nome = () => { const r = this.um("SELECT nome FROM jogadores WHERE usuario = ? AND vaga = ?", usuario, vaga) || this.um("SELECT nome FROM nomes WHERE usuario = ? AND vaga = ?", usuario, vaga); return r ? r.nome : "?"; };
    const recebe = (v) => Math.floor(v * (1 - TAXA));
    if (acao === "lista" && get) {
      const l = this.sql.exec("SELECT id, item, preco, posto, vend_n AS nome, vend_u, vend_v FROM leilao WHERE estado = 'aberto' ORDER BY posto DESC LIMIT 600").toArray();
      return json({ agora, dias: DIAS, taxa: TAXA, max: LOTES, lotes: l.map((o) => ({ id: o.id, item: o.item, preco: o.preco, posto: o.posto, nome: o.nome, ...(o.vend_u === usuario && o.vend_v === vaga ? { meu: 1 } : {}) })) });
    }
    if (acao === "meu" && get) {
      const vend = this.sql.exec("SELECT id, item, preco, estado, posto, comp_n AS nome, vendido, vend_ok AS ok FROM leilao WHERE vend_u = ? AND vend_v = ? ORDER BY COALESCE(vendido, posto) DESC LIMIT 60", usuario, vaga).toArray();
      const comp = this.sql.exec("SELECT id, item, preco, vend_n AS nome, vendido, comp_ok AS ok FROM leilao WHERE comp_u = ? AND comp_v = ? ORDER BY vendido DESC LIMIT 30", usuario, vaga).toArray(), entregas = [];
      for (const o of comp) if (!o.ok) entregas.push({ id: o.id, tipo: "compra", item: o.item, preco: o.preco, nome: o.nome });
      for (const o of vend) if (!o.ok) { if (o.estado === "vendido") entregas.push({ id: o.id, tipo: "venda", item: o.item, coroas: recebe(o.preco), nome: o.nome }); else if (o.estado === "voltou") entregas.push({ id: o.id, tipo: "volta", item: o.item }); }
      return json({ agora, entregas, vendas: vend, compras: comp });
    }
    if (get) return json({ erro: "ação desconhecida" }, 404);
    if (acao === "por") {
      const chave = String(b.chave || ""), item = String(b.item || ""), preco = Math.round(Number(b.preco) || 0);
      if (!/^[a-z0-9]{12,40}$/.test(chave) || !/^[A-Za-z0-9_]{2,120}$/.test(item) || !(preco >= 1 && preco <= 100000000)) return json({ erro: "lote inválido" }, 400);
      const ja = this.um("SELECT id, vend_u FROM leilao WHERE chave = ?", chave); if (ja) return ja.vend_u === usuario ? json({ ok: true, id: ja.id }) : json({ erro: "lote inválido" }, 400);   // o mesmo pedido repetido não vira dois lotes
      if (this.um("SELECT COUNT(*) AS n FROM leilao WHERE vend_u = ? AND vend_v = ? AND estado = 'aberto'", usuario, vaga).n >= LOTES) return json({ erro: `Você já tem ${LOTES} lotes no leilão. Espere vender ou retire um.` }, 409);
      this.sql.exec("INSERT INTO leilao (chave, item, preco, estado, posto, vend_u, vend_v, vend_n) VALUES (?, ?, ?, 'aberto', ?, ?, ?, ?)", chave, item, preco, agora, usuario, vaga, nome());
      return json({ ok: true, id: this.um("SELECT id FROM leilao WHERE chave = ?", chave).id });
    }
    if (acao === "comprar") {
      const id = Number(b.id) || 0, o = this.um("SELECT * FROM leilao WHERE id = ?", id);
      if (o && o.estado === "vendido" && o.comp_u === usuario && o.comp_v === vaga) return json({ ok: true, id, item: o.item, preco: o.preco });   // resposta que se perdeu: a compra já é sua
      if (!o || o.estado !== "aberto") return json({ erro: "Este lote já foi vendido ou retirado." }, 409);
      if (o.vend_u === usuario && o.vend_v === vaga) return json({ erro: "Este lote é seu." }, 400);
      if (Math.round(Number(b.preco) || 0) !== o.preco) return json({ erro: "O preço mudou. Abra o leilão de novo." }, 409);
      this.sql.exec("UPDATE leilao SET estado = 'vendido', comp_u = ?, comp_v = ?, comp_n = ?, vendido = ? WHERE id = ? AND estado = 'aberto'", usuario, vaga, nome(), agora, id);
      return json({ ok: true, id, item: o.item, preco: o.preco });
    }
    if (acao === "retirar") {
      const id = Number(b.id) || 0, o = this.um("SELECT estado, vend_u, vend_v FROM leilao WHERE id = ?", id);
      if (!o || o.vend_u !== usuario || o.vend_v !== vaga) return json({ erro: "Este lote não é seu." }, 400);
      if (o.estado === "vendido") return json({ erro: "Tarde demais: já foi vendido." }, 409);
      this.sql.exec("UPDATE leilao SET estado = 'voltou' WHERE id = ? AND estado = 'aberto'", id); return json({ ok: true, id });
    }
    if (acao === "recebi") {
      for (const [tipo, id] of (Array.isArray(b.l) ? b.l : []).slice(0, 100)) {
        if (tipo === "compra") this.sql.exec("UPDATE leilao SET comp_ok = 1 WHERE id = ? AND comp_u = ? AND comp_v = ?", Number(id) || 0, usuario, vaga);
        else this.sql.exec("UPDATE leilao SET vend_ok = 1 WHERE id = ? AND vend_u = ? AND vend_v = ? AND estado <> 'aberto'", Number(id) || 0, usuario, vaga);
      }
      return json({ ok: true });
    }
    return json({ erro: "ação desconhecida" }, 404);
  }

  async fetch(req) {
    const url = new URL(req.url);
    const p = url.pathname.split("/").filter(Boolean).slice(1);     // depois de /conta
    const corpo = async () => { try { return await req.json(); } catch (e) { return {}; } };
    try {
      if (p[0] === "criar" && req.method === "POST") {
        const b = await corpo(), usuario = String(b.usuario || "").trim().toLowerCase(), senha = String(b.senha || "");
        if (!/^[a-z0-9_.-]{3,20}$/.test(usuario)) return json({ erro: "O usuário precisa ter de 3 a 20 letras ou números (sem espaço nem acento)." }, 400);
        if (senha.length < 4 || senha.length > 64) return json({ erro: "A senha precisa ter pelo menos 4 caracteres." }, 400);
        if (this.um("SELECT usuario FROM contas WHERE usuario = ?", usuario)) return json({ erro: "Esse usuário já existe. Escolha outro ou entre com a senha." }, 409);
        const sal = hex(crypto.getRandomValues(new Uint8Array(16)));
        this.sql.exec("INSERT INTO contas (usuario, sal, hash, criado) VALUES (?, ?, ?, ?)", usuario, sal, await hashSenha(senha, sal), Date.now());
        return json({ usuario, token: this.novaSessao(usuario) });
      }
      if (p[0] === "entrar" && req.method === "POST") {
        const b = await corpo(), usuario = String(b.usuario || "").trim().toLowerCase(), senha = String(b.senha || "");
        const c = this.um("SELECT sal, hash FROM contas WHERE usuario = ?", usuario);
        if (!c || (await hashSenha(senha, c.sal)) !== c.hash) return json({ erro: "Usuário ou senha errados." }, 401);
        return json({ usuario, token: this.novaSessao(usuario) });
      }
      if (p[0] === "niveis" && req.method === "GET") return json(this.niveis());   // 📈 público: maiores níveis
      const usuario = this.quem(req);
      if (!usuario) return json({ erro: "Faça login de novo." }, 401);
      if (p[0] === "jogadores" && req.method === "GET") return this.dono(usuario) ? json(this.todos()) : json({ erro: "só o dono do jogo" }, 403);
      if (p[0] === "souodono" && req.method === "GET") return json({ dono: this.dono(usuario) });
      if (p[0] === "valida") return json({ usuario });
      if (p[0] === "sair" && req.method === "POST") { this.sql.exec("DELETE FROM sessoes WHERE token = ?", (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "")); return json({ ok: true }); }
      if (p[0] === "eu" && req.method === "GET") {
        const vagas = this.sql.exec("SELECT vaga, jogo, vida, atualizado FROM vagas WHERE usuario = ? ORDER BY vaga", usuario).toArray();
        const posses = {}; try { for (const r of this.sql.exec("SELECT vaga, chave FROM posses WHERE usuario = ?", usuario).toArray()) (posses[r.vaga] = posses[r.vaga] || []).push(r.chave); } catch (e) { }
        return json({ usuario, vagas, posses });
      }
      if (p[0] === "vaga") {
        const i = Number(p[1]);
        if (!(i >= 0 && i < 3)) return json({ erro: "vaga inválida" }, 400);
        if (req.method === "PUT") {
          const b = await corpo(), jogo = typeof b.jogo === "string" ? b.jogo : null, vida = typeof b.vida === "string" ? b.vida : null;
          if (!jogo || jogo.length > 400000 || (vida && vida.length > 400000)) return json({ erro: "dados grandes demais" }, 413);
          this.sql.exec("INSERT INTO vagas (usuario, vaga, jogo, vida, atualizado) VALUES (?, ?, ?, ?, ?) ON CONFLICT (usuario, vaga) DO UPDATE SET jogo = excluded.jogo, vida = COALESCE(excluded.vida, vagas.vida), atualizado = excluded.atualizado", usuario, i, jogo, vida, Date.now());
          try { this.ficha(usuario, i, jogo); } catch (e) { }                 // 📇 a ficha nunca pode atrapalhar o salvamento
          try { this.posses(usuario, i, jogo); } catch (e) { }
          return json({ ok: true });
        }
        if (req.method === "DELETE") {
          this.sql.exec("DELETE FROM vagas WHERE usuario = ? AND vaga = ?", usuario, i);
          this.sql.exec("DELETE FROM nomes WHERE usuario = ? AND vaga = ?", usuario, i);
          /* 🔨 leilão: o lote aberto do personagem apagado sai; o que ele tinha a receber não passa para quem nascer na mesma vaga */
          this.sql.exec("DELETE FROM leilao WHERE vend_u = ? AND vend_v = ? AND estado = 'aberto'", usuario, i); this.sql.exec("UPDATE leilao SET vend_ok = 1 WHERE vend_u = ? AND vend_v = ?", usuario, i); this.sql.exec("UPDATE leilao SET comp_ok = 1 WHERE comp_u = ? AND comp_v = ?", usuario, i);
          this.sql.exec("DELETE FROM jogadores WHERE usuario = ? AND vaga = ?", usuario, i); this.fichas.delete(usuario + "|" + i); this.cacheNiveis = null;
          this.sql.exec("DELETE FROM posses WHERE usuario = ? AND vaga = ?", usuario, i); this.temPosse.delete(usuario + "|" + i);
          return json({ ok: true });
        }
      }
      if (p[0] === "offline" && req.method === "POST") {             // 🌙 caça offline: a conta do tempo é feita aqui (o relógio do celular não vale)
        const b = await corpo(), vaga = Number(b.vaga) || 0, acao = String(b.acao || ""), agora = Date.now();
        const MAXS = Math.max(0, Math.min(12 * 3600, Number(b.max) || 6 * 3600));
        if (!(vaga >= 0 && vaga < 3)) return json({ erro: "vaga inválida" }, 400);
        const hoje = new Date(agora - BR).toISOString().slice(0, 10);   // o dia vira à meia-noite de Brasília
        let o = this.um("SELECT inicio, dia, usado FROM offline WHERE usuario = ? AND vaga = ?", usuario, vaga);
        if (o && o.dia !== hoje) o = { ...o, dia: hoje, usado: 0 };
        const grava = (inicio, usado) => this.sql.exec("INSERT INTO offline (usuario, vaga, inicio, dia, usado) VALUES (?, ?, ?, ?, ?) ON CONFLICT (usuario, vaga) DO UPDATE SET inicio = excluded.inicio, dia = excluded.dia, usado = excluded.usado", usuario, vaga, inicio, hoje, usado);
        const resta = (u) => Math.max(0, MAXS - (u || 0));
        if (acao === "ligar") { const u = o ? o.usado : 0; grava(agora, u); return json({ ok: true, resta: resta(u), agora }); }
        if (acao === "desligar") { if (o) grava(0, o.usado); return json({ ok: true, resta: resta(o && o.usado), agora }); }
        if (!o || !o.inicio) return json({ ok: true, ligado: false, seg: 0, fora: 0, resta: resta(o && o.usado), agora });
        if (acao === "vivo") { grava(agora, o.usado); return json({ ok: true, resta: resta(o.usado), agora }); }
        if (acao === "voltar") {
          const fora = Math.max(0, (agora - o.inicio) / 1000), seg = fora >= 90 ? Math.min(fora, resta(o.usado)) : 0, usado = (o.usado || 0) + seg;
          grava(agora, usado); return json({ ok: true, fora: Math.round(fora), seg: Math.round(seg), resta: resta(usado), agora });
        }
        return json({ ok: true, resta: resta(o.usado), agora });
      }
      if (p[0] === "guilda") return this.guilda(req, usuario, p.slice(1), await corpo());
      if (p[0] === "leilao") return this.leilao(req, usuario, p.slice(1), req.method === "GET" ? {} : await corpo(), url);
      if (p[0] === "equip" && req.method === "GET") {                 // 🗡️ ver os equipamentos de outro personagem pelo nome (painel de MVP, pedido do Rone 04/12)
        const nm = String(url.searchParams.get("nome") || "").trim().toLowerCase().slice(0, 24), r = nm && this.um("SELECT usuario, vaga FROM nomes WHERE nome = ?", nm);
        const v = r && this.um("SELECT jogo FROM vagas WHERE usuario = ? AND vaga = ?", r.usuario, r.vaga);
        if (!v || !v.jogo) return json({ erro: "Personagem não encontrado." }, 404);
        let j; try { j = JSON.parse(v.jogo); } catch (e) { return json({ erro: "Ficha ilegível." }, 500); }
        const equip = j.equip && typeof j.equip === "object" ? j.equip : {}, refine = {}, encanto = {};
        for (const id of Object.values(equip)) { if (j.refine && j.refine[id]) refine[id] = j.refine[id]; if (j.encanto && j.encanto[id]) encanto[id] = j.encanto[id]; }
        return json({ nome: j.name, lv: j.lv, cls: j.cls, gender: j.gender, tier: j.tier, title: j.title, equip, refine, encanto, cards: j.cards || {} });
      }
      if (p[0] === "kvx") {                                          // Kravenox: horário oficial (Brasília) e quem já derrubou nesta semana
        const k = kvxAgora();
        if (p[1] === "morto" && req.method === "POST") {
          const b = await corpo();
          if (k.acordado && b.semana === k.semana) this.sql.exec("INSERT OR IGNORE INTO kvx (semana, por, quando) VALUES (?, ?, ?)", k.semana, String(b.nome || "?").slice(0, 16), Date.now());
        }
        const m = this.um("SELECT por, quando FROM kvx WHERE semana = ?", k.semana);
        return json({ ...k, morto: m });
      }
      if (p[0] === "guerra") {                                       // 🏰 quem domina a Fortaleza (a última guerra vencida)
        if (req.method === "POST") {
          const b = await corpo(), semana = String(b.semana || "").slice(0, 12), gid = String(b.gid || "").slice(0, 20), sigla = String(b.sigla || "?").slice(0, 6);
          if (/^\d{4}-\d{1,2}-\d{1,2}$/.test(semana) && gid) this.sql.exec("INSERT OR IGNORE INTO guerra (semana, gid, sigla, quando) VALUES (?, ?, ?, ?)", semana, gid, sigla, Date.now());
        }
        const u = this.um("SELECT semana, gid, sigla, quando FROM guerra ORDER BY quando DESC LIMIT 1");
        return json(u || {});
      }
      if (p[0] === "faccao") {                                       // ⚖️ facções: placar do ciclo e pontos de cada um
        const c = faccaoCiclo(), agora = Date.now();
        if (req.method === "POST") {
          const b = await corpo(), vaga = Number(b.vaga) || 0, lado = b.lado === "luz" ? "luz" : b.lado === "escuridao" ? "escuridao" : null;
          if (!(vaga >= 0 && vaga < 3) || !lado) return json({ erro: "dados inválidos" }, 400);
          if (b.acao === "caiu") {                                   // ⚔️ o protetor deste lado caiu na Arena: o outro lado vence (vale o primeiro aviso)
            if (agora < c.batalha - 60e3 || agora >= c.fimBatalha + 600e3) return json({ ok: false, fora: true });
            this.sql.exec("INSERT OR IGNORE INTO faccao_res (ciclo, vencedor, quando) VALUES (?, ?, ?)", c.ciclo, lado === "luz" ? "escuridao" : "luz", agora);
            const r = this.um("SELECT vencedor FROM faccao_res WHERE ciclo = ?", c.ciclo);
            return json({ ok: true, resultado: r && r.vencedor });
          }
          if (agora < c.inicio || agora >= c.fimPontos) return json({ ok: false, fechado: true });
          const pj = this.personagem(usuario, vaga, b.nome); if (!pj) return json({ erro: "personagem sem nome" }, 400);
          const ant = this.um("SELECT ultimo FROM faccao_jog WHERE ciclo = ? AND usuario = ? AND vaga = ?", c.ciclo, usuario, vaga);
          const seg = ant ? Math.max(0, (agora - ant.ultimo) / 1000) : 60;
          const n = Math.max(0, Math.min(Math.round(Number(b.n) || 0), 600, Math.round(seg * 8)));   // teto: 8 pontos por segundo desde o último envio
          if (n > 0) {
            this.sql.exec("INSERT INTO faccao (ciclo, lado, pontos) VALUES (?, ?, ?) ON CONFLICT (ciclo, lado) DO UPDATE SET pontos = faccao.pontos + excluded.pontos", c.ciclo, lado, n);
            this.sql.exec("INSERT INTO faccao_jog (ciclo, usuario, vaga, nome, lado, pontos, ultimo) VALUES (?, ?, ?, ?, ?, ?, ?) ON CONFLICT (ciclo, usuario, vaga) DO UPDATE SET pontos = faccao_jog.pontos + excluded.pontos, nome = excluded.nome, lado = excluded.lado, ultimo = excluded.ultimo", c.ciclo, usuario, vaga, pj.exibe, lado, n, agora);
          }
          return json({ ok: true, n });
        }
        const pts = { luz: 0, escuridao: 0 };
        for (const r of this.sql.exec("SELECT lado, pontos FROM faccao WHERE ciclo = ?", c.ciclo).toArray()) pts[r.lado] = r.pontos;
        const top = {};
        for (const l of ["luz", "escuridao"]) top[l] = this.sql.exec("SELECT nome, pontos FROM faccao_jog WHERE ciclo = ? AND lado = ? ORDER BY pontos DESC LIMIT 5", c.ciclo, l).toArray();
        /* ninguém derrubou o protetor até o fim da batalha: vence quem fez mais pontos */
        if (agora >= c.fimBatalha && !this.um("SELECT vencedor FROM faccao_res WHERE ciclo = ?", c.ciclo) && (pts.luz || pts.escuridao))
          this.sql.exec("INSERT OR IGNORE INTO faccao_res (ciclo, vencedor, quando) VALUES (?, ?, ?)", c.ciclo, pts.luz >= pts.escuridao ? "luz" : "escuridao", agora);
        const ant = this.um("SELECT vencedor FROM faccao_res WHERE ciclo = ?", c.ciclo - 1), res = this.um("SELECT vencedor FROM faccao_res WHERE ciclo = ?", c.ciclo);
        return json({ ...c, agora, pontos: pts, top, anterior: ant ? ant.vencedor : null, resultado: res ? res.vencedor : null });
      }
      if (p[0] === "ranking") {                                      // 🏆 ranking: tempo e dano por lugar
        const RANK_CATS = ["minas", "cripta", "templo", "torre", "abismo"], cat = String(p[1] || "");
        const arena = /^arena\d{6}$/.test(cat);                       // ⚔️ Arena: vitórias da temporada (um mês) vão no campo "dano"
        if (!RANK_CATS.includes(cat) && !arena) return json({ erro: "ranking desconhecido" }, 400);
        if (req.method === "POST") {
          const b = await corpo(), nome = String(b.nome || "").trim().slice(0, 16), vaga = Number(b.vaga) || 0;
          const tempo = Number(b.tempo), dano = Math.round(Number(b.dano) || 0), nivel = Math.max(1, Math.min(5, Math.round(Number(b.nivel) || 1)));
          const dono = this.um("SELECT usuario FROM nomes WHERE nome = ? AND usuario = ? AND vaga = ?", nome.toLowerCase(), usuario, vaga);
          if (!dono) return json({ erro: "personagem não é desta conta" }, 403);
          if (!((tempo >= 20 && tempo <= 6 * 3600) || (arena && tempo === 999999)) || !(dano >= 0 && dano <= 5e8)) return json({ erro: "valores inválidos" }, 400);
          this.sql.exec("INSERT INTO ranking (cat, usuario, vaga, nome, tempo, dano, quando, tnivel, dnivel) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT (cat, usuario, vaga) DO UPDATE SET nome = excluded.nome, " +
            "tempo = CASE WHEN excluded.tnivel > COALESCE(ranking.tnivel, 1) OR (excluded.tnivel = COALESCE(ranking.tnivel, 1) AND excluded.tempo < ranking.tempo) THEN excluded.tempo ELSE ranking.tempo END, " +
            "tnivel = MAX(COALESCE(ranking.tnivel, 1), excluded.tnivel), " +
            "dano = CASE WHEN excluded.dnivel > COALESCE(ranking.dnivel, 1) OR (excluded.dnivel = COALESCE(ranking.dnivel, 1) AND excluded.dano > ranking.dano) THEN excluded.dano ELSE ranking.dano END, " +
            "dnivel = MAX(COALESCE(ranking.dnivel, 1), excluded.dnivel), quando = excluded.quando",
            cat, usuario, vaga, nome, tempo, dano, Date.now(), nivel, nivel);
        }
        const porTempo = this.sql.exec("SELECT nome, tempo, COALESCE(tnivel, 1) AS nivel FROM ranking WHERE cat = ? ORDER BY COALESCE(tnivel, 1) DESC, tempo ASC LIMIT 10", cat).toArray();
        const porDano = this.sql.exec("SELECT nome, dano, COALESCE(dnivel, 1) AS nivel FROM ranking WHERE cat = ? AND dano > 0 ORDER BY COALESCE(dnivel, 1) DESC, dano DESC LIMIT 10", cat).toArray();
        return json({ cat, tempo: porTempo, dano: porDano });
      }
      if (p[0] === "nome" && req.method === "POST") {                // reserva o nome do personagem (único no mundo)
        const b = await corpo(), nome = String(b.nome || "").trim().replace(/\s+/g, " ").slice(0, 16), low = nome.toLowerCase(), vaga = Number(b.vaga) || 0;
        if (nome.length < 2) return json({ erro: "Nome curto demais." }, 400);
        const d = this.um("SELECT usuario, vaga FROM nomes WHERE nome = ?", low);
        if (d && !(d.usuario === usuario && d.vaga === vaga)) return json({ erro: `"${nome}" já existe. Escolha outro nome.` }, 409);
        this.sql.exec("DELETE FROM nomes WHERE usuario = ? AND vaga = ?", usuario, vaga);
        this.sql.exec("INSERT OR REPLACE INTO nomes (nome, usuario, vaga) VALUES (?, ?, ?)", low, usuario, vaga);
        return json({ ok: true });
      }
      return json({ erro: "não encontrado" }, 404);
    } catch (e) {
      return json({ erro: "erro no servidor: " + String(e && e.message || e).slice(0, 120) }, 500);
    }
  }
}

// =====================================================================
//  Mundo: jogadores e monstros compartilhados
// =====================================================================
export class Mundo {
  constructor(state) {
    this.state = state;
    this.state.setWebSocketAutoResponse(new WebSocketRequestResponsePair("ping", "pong"));
    this.mobs = new Map();       // id -> {id,type,max,hp,resp,x,z,f,st,vivo,volta,dono,dano:{}}
    this.donoT = 0;
    // 👑 quem matou cada chefe por último fica GUARDADO (antes só na memória: o servidor dormia e esquecia; pedido da Lady Ingrid)
    try { this.sql = state.storage.sql; this.sql.exec("CREATE TABLE IF NOT EXISTS mvp_hist (id TEXT PRIMARY KEY, matou TEXT, quando INTEGER, slot INTEGER)"); } catch (e) { this.sql = null; }
  }
  histDe(id) {
    if (!this.hist) this.hist = new Map();
    if (this.hist.has(id)) return this.hist.get(id);
    let h = null; try { const r = this.sql && this.sql.exec("SELECT matou, quando, slot FROM mvp_hist WHERE id = ?", id).toArray()[0]; if (r) h = { matou: r.matou, quando: r.quando, slot: r.slot }; } catch (e) {}
    this.hist.set(id, h); return h;
  }
  // 📣 um MVP de verdade caiu: o jogo todo fica sabendo (pedido do Rone: quem quiser vai lá e rola PvP)
  avisaMvp(m, quem) { this.todos({ t: "mvpcaiu", id: m.id, matou: quem, nome: String(m.nome || "Um MVP").slice(0, 40), lugar: String(m.lugar || "").slice(0, 40), x: Number(m.x) || 0, z: Number(m.z) || 0 }); }
  marcaMvp(id, matou, quando, slot) {
    if (!this.hist) this.hist = new Map(); this.hist.set(id, { matou, quando, slot });
    try { if (this.sql) this.sql.exec("INSERT OR REPLACE INTO mvp_hist (id, matou, quando, slot) VALUES (?, ?, ?, ?)", id, matou, quando, slot || 0); } catch (e) {}
  }
  vivos() { return this.state.getWebSockets(); }
  dados(ws) { try { return ws.deserializeAttachment() || {}; } catch (e) { return {}; } }
  enviar(ws, o) { try { ws.send(typeof o === "string" ? o : JSON.stringify(o)); } catch (e) {} }
  todos(o, menos) { const t = JSON.stringify(o); for (const ws of this.vivos()) if (ws !== menos) this.enviar(ws, t); }
  listaMobs() { return [...this.mobs.values()].map((m) => ({ id: m.id, type: m.type, max: m.max, hp: m.hp, x: m.x, z: m.z, f: m.f, vivo: m.vivo, dono: m.dono })); }
  wsDe(peer) { for (const ws of this.vivos()) if (this.dados(ws).peer === peer) return ws; return null; }

  async fetch(req) {
    const url = new URL(req.url);
    if (url.pathname === "/online") return json({ online: this.vivos().length, monstros: this.mobs.size });
    const par = new WebSocketPair();
    const [cliente, servidor] = Object.values(par);
    if (this.vivos().length >= MAX) {
      servidor.accept(); this.enviar(servidor, { t: "erro", msg: "O mundo está cheio agora. Tente de novo daqui a pouco." }); servidor.close(1000, "cheio");
      return new Response(null, { status: 101, webSocket: cliente });
    }
    const usuario = url.searchParams.get("usuario") || "";
    // a mesma conta entrando de novo derruba a conexão antiga
    for (const ws of this.vivos()) if (this.dados(ws).usuario === usuario) {
      // a conexão velha da mesma conta sai: avisa todo mundo (antes ela ficava na lista e virava um "fantasma" do jogador)
      const d = this.dados(ws); if (d.peer) this.todos({ t: "saiu", peer: d.peer }, ws);
      try { ws.serializeAttachment({ ...d, peer: null, s: null }); } catch (e) {}
      this.enviar(ws, { t: "erro", msg: "Sua conta entrou em outro aparelho." }); try { ws.close(4001, "outro aparelho"); } catch (e) {}
    }
    const peer = crypto.randomUUID().slice(0, 8);
    this.state.acceptWebSocket(servidor);
    servidor.serializeAttachment({ peer, usuario, s: null });
    this.enviar(servidor, { t: "eu", peer });
    const peers = [];
    for (const ws of this.vivos()) { if (ws === servidor) continue; const d = this.dados(ws); if (d.peer && d.s) peers.push({ peer: d.peer, s: d.s }); }
    this.enviar(servidor, { t: "todos", peers, mobs: this.mobs.size ? this.listaMobs() : null });
    if (!this.mobs.size) this.enviar(servidor, { t: "semente?" });
    return new Response(null, { status: 101, webSocket: cliente });
  }

  async webSocketMessage(ws, msg) {
    if (typeof msg !== "string" || msg.length > (msg.startsWith('{"t":"voz"') ? MAX_VOZ : MAX_MSG)) return;
    let m; try { m = JSON.parse(msg); } catch (e) { return; }
    if (!m || typeof m.t !== "string") return;
    const d = this.dados(ws); if (!d.peer) return;
    const agora = Date.now();
    if (m.t === "p" && m.s && typeof m.s === "object") {
      d.s = m.s; try { ws.serializeAttachment(d); } catch (e) { return; }
      this.todos({ t: "p", peer: d.peer, s: m.s }, ws);
    } else if (m.t === "semente" && Array.isArray(m.l)) {
      const vazio = !this.mobs.size;
      for (const o of m.l.slice(0, 600)) {
        if (!o || typeof o.id !== "string" || typeof o.type !== "string" || o.id.startsWith("dg:")) continue;   // Torre/masmorra não entra pela semente do mundo
        const max = Math.max(1, Math.min(5e6, Number(o.max) || 1));
        if (this.mobs.has(o.id) || this.mobs.size >= 1500) continue;                    // já conhecia: fica como está
        this.mobs.set(o.id, { id: o.id, type: o.type, max, hp: Math.min(max, Number(o.hp) || max), resp: Math.max(5, Math.min(3600, Number(o.resp) || 20)), x: +o.x || 0, z: +o.z || 0, f: 0, st: 0, vivo: o.vivo !== false, volta: 0, dono: d.peer, dano: {} });
      }
      if (vazio) this.todos({ t: "mundo", mobs: this.listaMobs() });
    } else if (m.t === "semente+" && Array.isArray(m.l)) {      // também num mundo vazio (a semente chegou antes dos monstros existirem)
      // monstros de lugares novos (versão nova do jogo) num mundo que já estava rodando: entram sem apagar os outros
      for (const o of m.l.slice(0, 300)) {
        if (!o || typeof o.id !== "string" || typeof o.type !== "string" || this.mobs.has(o.id) || this.mobs.size >= 1500) continue;
        if (o.id.startsWith("dg:") && o.hp !== undefined && !(Number(o.hp) > 0)) continue;   // morto não volta
        // 💀 Catacumbas: o Rei do 10º andar passa de 80 milhões de vida (o limite de 5 milhões cortava a vida dos chefes de lá)
        const max = Math.max(1, Math.min(o.id.startsWith("dg:cata:") ? 2e8 : 5e6, Number(o.max) || 1));
        const mob = { id: o.id, type: o.type, max, hp: Math.min(max, Number(o.hp) || max), resp: Math.max(5, Math.min(3600, Number(o.resp) || 20)), x: +o.x || 0, z: +o.z || 0, f: 0, st: 0, vivo: true, volta: 0, dono: d.peer, dano: {} };
        // monstro de masmorra em grupo ("dg:<zona>:<grupo>:..."): só o grupo controla, some quando morre e expira em 20 min
        if (o.id.startsWith("dg:")) { mob.gp = o.id.split(":")[2] || ""; mob.criado = agora; }
        this.mobs.set(o.id, mob);
        this.todos({ t: "mundo1", mob: { id: mob.id, type: mob.type, max: mob.max, hp: mob.hp, x: mob.x, z: mob.z, f: 0, vivo: true, dono: mob.dono } });   // também para quem mandou (os que ele não tinha mais na tela voltam)
      }
    } else if (m.t === "voz" && typeof m.a === "string" && Array.isArray(m.para)) {
      // recado de voz do grupo: vai só para os companheiros escolhidos (no máximo 7), um a cada 2 s por jogador
      if (d.vozT && agora - d.vozT < 2000) return; d.vozT = agora; try { ws.serializeAttachment(d); } catch (e) {}
      const para = new Set(m.para.slice(0, 7).filter((x) => typeof x === "string"));
      const out = JSON.stringify({ t: "voz", de: d.peer, n: String(m.n || "").slice(0, 24), a: m.a, mime: String(m.mime || "").slice(0, 40), seg: Math.min(15, Number(m.seg) || 0) });
      for (const w of this.vivos()) if (para.has(this.dados(w).peer)) this.enviar(w, out);
    } else if (m.t === "m" && Array.isArray(m.l)) {
      const out = [];
      for (const e of m.l.slice(0, 300)) {
        const mob = Array.isArray(e) && this.mobs.get(e[0]);
        if (!mob || mob.dono !== d.peer || !mob.vivo) continue;
        mob.x = +e[1] || mob.x; mob.z = +e[2] || mob.z; mob.f = +e[3] || 0; mob.st = e[4] | 0; out.push(e);
      }
      if (out.length) this.todos({ t: "m", l: out }, ws);
    } else if (m.t === "d" && typeof m.id === "string") {
      const mob = this.mobs.get(m.id), v = Math.max(0, Math.min(1e6, Number(m.v) || 0));
      // monstro que o servidor não conhece (o servidor dormiu e esqueceu a lista, ou ela chegou incompleta):
      // pede a lista de novo em vez de sumir com o monstro (antes ele sumia sem dar drop)
      // monstro de Torre/masmorra que o servidor não tem mais: já morreu (o servidor apaga). Só some no jogo de quem bateu.
      // (antes pedia a lista de novo e o jogo mandava de volta os que já tinham morrido, quase sem vida, e o grupo matava de novo sem parar)
      if (!mob && m.id.startsWith("dg:")) { this.enviar(ws, { t: "some", id: m.id }); return; }
      if (!mob) { if (!d.pediu || agora - d.pediu > 5000) { d.pediu = agora; try { ws.serializeAttachment(d); } catch (e) {} this.enviar(ws, { t: "semente?" }); } return; }
      if (!mob.vivo) { this.enviar(ws, { t: "some", id: m.id }); return; }        // já morreu aqui: o jogo de quem bateu tira o monstro
      if (!v) return;
      mob.hp -= v; mob.dano[d.peer] = (mob.dano[d.peer] || 0) + v;
      if (mob.hp <= 0) {
        mob.hp = 0; mob.vivo = false; mob.volta = agora + mob.resp * 1000;
        mob.ultimoPeer = d.peer; mob.morreuEm = agora;   // 👑 se for chefe, o jogo de quem matou avisa (mvpmorte) e o servidor confere aqui
        // 👑 pedido do Rone ("os minis estão sem nome de quem mata"): o próprio servidor anota quem deu o golpe final nos chefes fixos do mapa
        // (antes dependia só do aviso do jogo de quem matou; se ele estava desatualizado ou a internet piscou, o nome se perdia)
        if (/^\d{1,4}-\d{1,3}$/.test(mob.id) && CHEFES_FIXOS.has(mob.type)) this.marcaMvp(mob.id, String((d.s && d.s.n) || 'alguém').slice(0, 24), agora, 0);
        this.todos({ t: "morre", id: mob.id, by: d.peer, dano: mob.dano });
        mob.dano = {};
        if (mob.gp !== undefined && !mob.id.endsWith(":chefe")) this.mobs.delete(mob.id);   // o chefe do castelo fica como "morto" até expirar (não renasce na mesma rodada)                // masmorra: não renasce, sai da lista

      } else this.todos({ t: "hp", id: mob.id, hp: mob.hp, by: d.peer });
    } else if (m.t === "mvpmorte" && typeof m.id === "string" && /^\d{1,4}-\d{1,3}$/.test(m.id)) {
      // 👑 chefe fixo do mapa: só vale se foi este jogador que deu o golpe final agora há pouco
      const mob = this.mobs.get(m.id);
      if (mob && !mob.vivo && mob.ultimoPeer === d.peer && agora - (mob.morreuEm || 0) < 30000 && !mob.avisado) { mob.avisado = 1; setTimeout(() => { mob.avisado = 0; }, 60000); const quem = String((d.s && d.s.n) || 'alguém').slice(0, 24); this.marcaMvp(m.id, quem, agora, 0); if (m.mvp) this.avisaMvp(m, quem); }
    } else if (m.t === "mvpmorte" && typeof m.id === "string" && /^fb:[A-Za-z]{1,30}$/.test(m.id)) {
      // 👑 chefe de campo derrotado (a vida é dividida entre os jogadores, então quem viu cair avisa): fica o 1º aviso de cada aparição
      const slot = Math.floor(Number(m.s) || 0), h = this.histDe(m.id);
      if (!slot || Math.abs(slot - Math.floor(agora / 1800000)) > 1 || (h && h.slot === slot)) return;
      { const quem = String((d.s && d.s.n) || 'alguém').slice(0, 24); this.marcaMvp(m.id, quem, agora, slot); if (m.mvp) this.avisaMvp(m, quem); }
    } else if (m.t === "mvpmorte" && typeof m.id === "string" && /^(vm|cx):[A-Za-z]{1,30}$/.test(m.id)) {
      // 🐛 Verme e ⚰️ chefes da Catacumba (painel de MVP, pedido do Rone 04/12): guarda quem matou; o Verme fica com o 1º aviso de cada despertar
      if (d.alfaT && agora - d.alfaT < 20000) return; d.alfaT = agora; try { ws.serializeAttachment(d); } catch (e) {}
      const h = this.histDe(m.id); if (m.id.startsWith("vm:") && h && agora - h.quando < 3 * 3600e3) return;
      this.marcaMvp(m.id, String((d.s && d.s.n) || 'alguém').slice(0, 24), agora, 0);
    } else if (m.t === "mvpmorte" && typeof m.id === "string" && /^al:[A-Za-z]{1,30}$/.test(m.id)) {
      // ⭐ Alfa (é de cada um): guarda só quem matou por último, no máximo um aviso a cada 20 s por jogador
      if (d.alfaT && agora - d.alfaT < 20000) return; d.alfaT = agora; try { ws.serializeAttachment(d); } catch (e) {}
      this.marcaMvp(m.id, String((d.s && d.s.n) || 'alguém').slice(0, 24), agora, 0);
    } else if (m.t === "mvps" && Array.isArray(m.ids)) {
      // 👑 painel de MVP (ideia do Ludi): vivo ou não, quando renasce, quem matou por último
      if (d.mvpT && agora - d.mvpT < 1500) return; d.mvpT = agora; try { ws.serializeAttachment(d); } catch (e) {}
      const l = []; for (const id of m.ids.slice(0, 120)) { if (typeof id !== "string") continue; const mob = this.mobs.get(id), h = this.histDe(id);
        l.push({ id, existe: !!mob, vivo: !!(mob && mob.vivo), volta: mob && !mob.vivo ? mob.volta : 0, hp: mob ? Math.round(mob.hp / mob.max * 100) : 0, matou: h ? h.matou : null, quando: h ? h.quando : 0 }); }
      this.enviar(ws, { t: "mvps", l, agora });
    } else if (m.t === "dgver" && typeof m.pref === "string" && m.pref.startsWith("dg:") && m.pref.length > 8) {
      // quem chegou agora na Torre/masmorra pede os monstros que já estão lá (de outros jogadores)
      if (d.dgverT && agora - d.dgverT < 500) return; d.dgverT = agora; try { ws.serializeAttachment(d); } catch (e) {}
      const l = []; for (const [id, mob] of this.mobs) if (id.startsWith(m.pref) && (mob.vivo || id.endsWith(":chefe"))) l.push({ id, type: mob.type, max: mob.max, hp: mob.hp, x: mob.x, z: mob.z, f: 0, vivo: !!mob.vivo, dono: mob.dono });
      for (let i = 0; i < l.length; i += 120) this.enviar(ws, { t: "dgl", l: l.slice(i, i + 120) });
      if (!l.length) this.enviar(ws, { t: "dgl", l: [], pref: m.pref });
    } else if (m.t === "dgfim" && typeof m.pref === "string" && m.pref.startsWith("dg:") && m.pref.length > 6) {
      // a corrida da masmorra em grupo acabou: tira os monstros que sobraram
      const fora = []; for (const id of this.mobs.keys()) if (id.startsWith(m.pref)) fora.push(id);
      for (const id of fora) this.mobs.delete(id);
      if (fora.length) this.todos({ t: "dgfim", pref: m.pref });
    } else if (m.t === "cura" && typeof m.id === "string") {
      const mob = this.mobs.get(m.id);
      if (mob && mob.vivo && mob.dono === d.peer) { mob.hp = Math.max(1, Math.min(mob.max, Number(m.hp) || mob.hp)); mob.dano = {}; this.todos({ t: "hp", id: mob.id, hp: mob.hp, by: null }); }
    } else if (m.t === "nasceu" && typeof m.id === "string") {
      const mob = this.mobs.get(m.id);
      if (mob && !mob.vivo && mob.dono === d.peer && mob.volta && agora >= mob.volta - 2000) {
        mob.vivo = true; mob.hp = mob.max; mob.x = +m.x || mob.x; mob.z = +m.z || mob.z; mob.volta = 0; mob.dano = {};
        this.todos({ t: "mundo1", mob: { id: mob.id, type: mob.type, max: mob.max, hp: mob.hp, x: mob.x, z: mob.z, f: 0, vivo: true, dono: mob.dono } });
      }
    }
    // a cada pouco: monstros que voltam e quem controla cada um
    if (agora - this.donoT > 1000) { this.donoT = agora; this.tique(agora); }
  }

  tique(agora) {
    const gente = [];
    for (const ws of this.vivos()) { const d = this.dados(ws); if (d.peer && d.s && typeof d.s.x === "number" && d.s.st !== "d") gente.push({ peer: d.peer, x: d.s.x, z: d.s.z, gp: d.s.gp || null, gid: d.s.gid || null }); }
    const todosPeers = new Set(this.vivos().map((ws) => this.dados(ws).peer));
    if (!gente.length) return;
    const perto = (x, z) => { let b = null, bd = 1e9; for (const g of gente) { const dd = Math.hypot(g.x - x, g.z - z); if (dd < bd) { bd = dd; b = g; } } return [b, bd]; };
    const mud = [];
    for (const [id, mob] of this.mobs) {
      if (mob.gp !== undefined) {                                         // masmorra em grupo: expira e só passa entre o grupo
        if (agora - mob.criado > (mob.id.endsWith(":chefe") ? 40 : 20) * 60e3) {   // o chefe do castelo dura a brincadeira toda (30 min)
          this.mobs.delete(id); this.todos({ t: "some", id }); continue; }
        // "*..." = aberto para todos (Torre, Abismo e masmorras: o mundo é o mesmo, pedido do Rone); senão só o grupo
        const gp = String(mob.gp), doGrupo = gp.startsWith("*") ? gente : gp.startsWith("#") ? gente.filter((g) => String(g.gid) === gp.slice(1)) : gente.filter((g) => g.gp === mob.gp); if (!doGrupo.length) continue;   // "#<guilda>": só quem é da guilda (chefe do castelo)
        let b = null, bd = 1e9; for (const g of doGrupo) { const dd = Math.hypot(g.x - mob.x, g.z - mob.z); if (dd < bd) { bd = dd; b = g; } }
        if (!doGrupo.some((g) => g.peer === mob.dono) || (b.peer !== mob.dono && bd + 8 < Math.hypot((doGrupo.find((g) => g.peer === mob.dono) || b).x - mob.x, (doGrupo.find((g) => g.peer === mob.dono) || b).z - mob.z))) { mob.dono = b.peer; mud.push([mob.id, b.peer]); }
        continue;
      }
      const [g, dd] = perto(mob.x, mob.z);
      let dono = mob.dono;
      if (!todosPeers.has(dono)) dono = g.peer;
      else if (g.peer !== dono) { const atual = gente.find((o) => o.peer === dono); const da = atual ? Math.hypot(atual.x - mob.x, atual.z - mob.z) : 1e9; if (dd + 8 < da) dono = g.peer; }
      if (dono !== mob.dono) { mob.dono = dono; mud.push([mob.id, dono]); }
      if (!mob.vivo && mob.volta && agora >= mob.volta && !mob.pedido) {
        mob.pedido = agora; const w = this.wsDe(mob.dono); if (w) this.enviar(w, { t: "nasce", id: mob.id });
      }
      if (mob.pedido && agora - mob.pedido > 8000) mob.pedido = 0;      // o dono não respondeu: pede de novo
      if (mob.vivo) mob.pedido = 0;
    }
    if (mud.length) this.todos({ t: "dono", l: mud });
  }

  async webSocketClose(ws, code) { this.saiu(ws); try { ws.close(code === 1005 ? 1000 : code, "tchau"); } catch (e) {} }
  async webSocketError(ws) { this.saiu(ws); }
  saiu(ws) {
    const d = this.dados(ws); if (!d.peer) return;
    this.todos({ t: "saiu", peer: d.peer }, ws);
    if (this.vivos().filter((w) => w !== ws).length === 0) this.mobs.clear();      // mundo vazio: o próximo a entrar manda a semente de novo
    else this.tique(Date.now());
  }
}
