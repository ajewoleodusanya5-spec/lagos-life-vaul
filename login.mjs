import { json, readBody, store, hashKey, makeSessionCookie } from "./_shared.mjs";
export default async (request) => {
  if (request.method !== "POST") return json({ error: "Method not allowed." }, 405, { Allow: "POST" });
  const body = await readBody(request);
  const username = String(body.username || "").trim();
  const accessKey = String(body.accessKey || "");
  if (!username || !accessKey) return json({ error: "Enter your username and access key." }, 400);
  const index = (await store.get("members:index", { type: "json" })) || [];
  const member = index.find(item => item.username.toLowerCase() === username.toLowerCase());
  if (!member || !member.active) return json({ error: "Invalid or inactive username/access key." }, 401);
  const record = await store.get(`member:${member.id}`, { type: "json" });
  if (!record || record.keyHash !== hashKey(accessKey)) return json({ error: "Invalid or inactive username/access key." }, 401);
  if (new Date(record.expiresAt).getTime() <= Date.now()) return json({ error: "Your membership has expired. Contact support." }, 403);
  try {
    return json({ user: { username: record.username, tier: record.tier, expiresAt: record.expiresAt } }, 200,
      { "Set-Cookie": makeSessionCookie("member", record.username) });
  } catch (error) { return json({ error: error.message }, 503); }
};
