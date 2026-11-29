import { json, clearSessionCookie } from "./_shared.mjs";
export default async (request) => request.method === "POST"
  ? json({ ok: true }, 200, { "Set-Cookie": clearSessionCookie() })
  : json({ error: "Method not allowed." }, 405, { Allow: "POST" });
