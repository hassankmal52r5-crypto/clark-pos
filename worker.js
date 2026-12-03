// Clark Pos gate: access codes with a device limit. Needs: KV binding CODES, secret ADMIN (owner code).
const CORS = {
  "access-control-allow-origin": "*",
  "access-control-allow-methods": "GET,POST,OPTIONS",
  "access-control-allow-headers": "content-type,x-admin",
};
const json = (o, s = 200) =>
  new Response(JSON.stringify(o), { status: s, headers: { ...CORS, "content-type": "application/json" } });
const norm = (v) => String(v || "").toUpperCase().replace(/[\s-]/g, "");
const AL = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
function newCode() {
  const a = new Uint8Array(8);
  crypto.getRandomValues(a);
  return Array.from(a, (x) => AL[x % AL.length]).join("");
}
const fmt = (c) => c.slice(0, 4) + "-" + c.slice(4);
function isAdmin(req, env) {
  const k = req.headers.get("x-admin") || "";
  const a = String(env.ADMIN || "");
  if (!a || k.length !== a.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= k.charCodeAt(i) ^ a.charCodeAt(i);
  return d === 0;
}
export default {
  async fetch(req, env) {
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
    const url = new URL(req.url);
    let body = {};
    if (req.method === "POST") {
      try { body = await req.json(); } catch (e) { body = {}; }
    }
    const p = url.pathname;
    if (p === "/claim" && req.method === "POST") {
      const code = norm(body.code);
      const dev = String(body.dev || "").slice(0, 64);
      if (!code || !dev) return json({ status: "bad" });
      const raw = await env.CODES.get("c:" + code);
      if (!raw) return json({ status: "bad" });
      const rec = JSON.parse(raw);
      if (rec.revoked) return json({ status: "revoked" });
      if (rec.devs.indexOf(dev) > -1) return json({ status: "ok" });
      if (rec.devs.length >= rec.max) return json({ status: "full" });
      rec.devs.push(dev);
      await env.CODES.put("c:" + code, JSON.stringify(rec));
      return json({ status: "ok" });
    }
    if (p.startsWith("/admin/")) {
      if (!isAdmin(req, env)) return json({ status: "denied" }, 401);
      if (p === "/admin/list") {
        const l = await env.CODES.list({ prefix: "c:", limit: 1000 });
        const codes = [];
        for (const k of l.keys) {
          const r = JSON.parse((await env.CODES.get(k.name)) || "null");
          if (r) codes.push({ code: fmt(k.name.slice(2)), label: r.label || "", used: r.devs.length, max: r.max, revoked: !!r.revoked, created: r.created });
        }
        codes.sort((a, b) => (b.created || 0) - (a.created || 0));
        return json({ status: "ok", codes });
      }
      if (p === "/admin/new" && req.method === "POST") {
        const max = Math.max(1, Math.min(20, parseInt(body.max) || 1));
        let code = newCode();
        while (await env.CODES.get("c:" + code)) code = newCode();
        const rec = { label: String(body.label || "").slice(0, 60), max, devs: [], revoked: false, created: Date.now() };
        await env.CODES.put("c:" + code, JSON.stringify(rec));
        return json({ status: "ok", code: fmt(code) });
      }
      if (p === "/admin/revoke" && req.method === "POST") {
        const code = norm(body.code);
        const raw = await env.CODES.get("c:" + code);
        if (!raw) return json({ status: "bad" });
        const rec = JSON.parse(raw);
        rec.revoked = true;
        await env.CODES.put("c:" + code, JSON.stringify(rec));
        return json({ status: "ok" });
      }
    }
    return json({ status: "bad" }, 404);
  },
};
