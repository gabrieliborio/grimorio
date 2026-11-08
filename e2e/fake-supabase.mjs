// Supabase simulado (auth + PostgREST mínimo) só para teste local do Grimório.
import http from "node:http";
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");
const USER = { id: "11111111-1111-1111-1111-111111111111", aud: "authenticated", role: "authenticated", email: "eu@teste.com", app_metadata: {}, user_metadata: {}, created_at: new Date().toISOString() };
const jwt = () => `${b64({ alg: "HS256", typ: "JWT" })}.${b64({ sub: USER.id, email: USER.email, role: "authenticated", aud: "authenticated", exp: Math.floor(Date.now() / 1000) + 3600 })}.assinatura`;
const tabelas = { rpg_personagens: [], rpg_versoes: [] };
let seqVersao = 1;
const log = [];

const filtros = (url) => {
  const f = [];
  for (const [k, v] of url.searchParams) {
    if (["select", "order", "limit", "offset", "columns"].includes(k)) continue;
    const [op, ...resto] = v.split(".");
    f.push((r) => (op === "eq" ? String(r[k]) === resto.join(".") : op === "not" ? r[k] != null : true));
  }
  return (r) => f.every((fn) => fn(r));
};
const corpo = (req) => new Promise((res) => { let d = ""; req.on("data", (c) => (d += c)); req.on("end", () => res(d ? JSON.parse(d) : null)); });
const json = (res, status, obj, extra = {}) => { res.writeHead(status, { "Content-Type": "application/json", ...extra }); res.end(obj === undefined ? "" : JSON.stringify(obj)); };

http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://x");
  log.push(`${req.method} ${url.pathname}${url.search}`);
  if (url.pathname === "/__log") return json(res, 200, { log, tabelas });
  if (url.pathname === "/__erro") { globalThis.erro = url.searchParams.get("on") === "1"; return json(res, 200, { erro: globalThis.erro }); }
  if (url.pathname === "/auth/v1/token") {
    const b = await corpo(req);
    if (b.password !== "ok") return json(res, 400, { error: "invalid_grant", error_description: "Invalid login credentials", code: "invalid_credentials", msg: "Invalid login credentials" });
    const t = jwt();
    return json(res, 200, { access_token: t, token_type: "bearer", expires_in: 3600, expires_at: Math.floor(Date.now() / 1000) + 3600, refresh_token: "refresh", user: USER });
  }
  if (url.pathname === "/auth/v1/user") return req.headers.authorization ? json(res, 200, USER) : json(res, 401, { msg: "no" });
  if (url.pathname === "/auth/v1/logout") return json(res, 204, undefined);
  const m = url.pathname.match(/^\/rest\/v1\/(\w+)/);
  if (m && tabelas[m[1]]) {
    const nome = m[1], tab = tabelas[nome], ok = filtros(url);
    if (globalThis.erro && req.method !== "GET") return json(res, 500, { message: "banco fora do ar (simulado)" });
    if (req.method === "GET") {
      let rows = tab.filter(ok);
      const ord = url.searchParams.get("order");
      if (ord) { const [c, dir] = ord.split("."); rows = [...rows].sort((a, b) => (a[c] > b[c] ? 1 : -1) * (dir === "desc" ? -1 : 1)); }
      const lim = url.searchParams.get("limit"); if (lim) rows = rows.slice(0, +lim);
      const acc = req.headers.accept || "";
      if (acc.includes("vnd.pgrst.object")) return rows[0] ? json(res, 200, rows[0]) : json(res, 406, { message: "no rows" });
      return json(res, 200, rows);
    }
    const b = await corpo(req), rep = (req.headers.prefer || "").includes("return=representation");
    if (req.method === "POST") {
      const novo = { id: nome === "rpg_versoes" ? seqVersao++ : `p${tab.length + 1}`, user_id: USER.id, criado_em: new Date().toISOString(), atualizado_em: new Date().toISOString(), ...b };
      tab.push(novo); return rep ? json(res, 201, [novo]) : json(res, 201, undefined);
    }
    if (req.method === "PATCH") {
      const alvo = tab.filter(ok);
      for (const r of alvo) {
        if (nome === "rpg_personagens" && b.dados && JSON.stringify(b.dados) !== JSON.stringify(r.dados)) {
          const recente = tabelas.rpg_versoes.some((v) => v.personagem_id === r.id && !v.favorita && Date.now() - Date.parse(v.criado_em) < 5 * 60 * 1000);
          if (!recente) tabelas.rpg_versoes.push({ id: seqVersao++, personagem_id: r.id, user_id: r.user_id, nome: r.nome, nivel: r.nivel, dados: r.dados, favorita: false, rotulo: null, criado_em: new Date().toISOString() });
        }
        Object.assign(r, b, { atualizado_em: new Date().toISOString() });
      }
      return rep ? json(res, 200, alvo) : json(res, 204, undefined);
    }
    if (req.method === "DELETE") { tabelas[nome] = tab.filter((r) => !ok(r)); return json(res, 204, undefined); }
  }
  json(res, 404, { message: "não existe " + url.pathname });
}).listen(54321, "127.0.0.1", () => console.log("fake supabase em 54321"));
