import { json, readBody, verifySession, store, hashKey, newAccessKey } from "./_shared.mjs";

const INDEX_KEY = "members:index";
async function readIndex() { return (await store.get(INDEX_KEY, { type: "json" })) || []; }

export default async (request) => {
  if (!verifySession(request, "admin")) return json({ error: "Please sign in as admin again." }, 401);
  if (request.method === "GET") {
    const index = await readIndex();
    return json({ members: index.sort((a,b) => b.createdAt.localeCompare(a.createdAt)) });
  }
  if (request.method === "POST") {
    const body = await readBody(request);
    const username = String(body.username || "").trim();
    const tier = String(body.tier || "Classic");
    const days = Number(body.days);
    if (!/^[a-zA-Z0-9_.-]{3,30}$/.test(username)) return json({ error: "Username must be 3–30 characters and use letters, numbers, dots, underscores or hyphens." }, 400);
    if (!Number.isInteger(days) || days < 1 || days > 3650) return json({ error: "Membership duration must be between 1 and 3650 days." }, 400);
    if (!["Classic", "Elite", "Royal"].includes(tier)) return json({ error: "Choose a valid membership package." }, 400);
    const index = await readIndex();
    if (index.some(member => member.username.toLowerCase() === username.toLowerCase())) return json({ error: "That username already exists." }, 409);
    const accessKey = newAccessKey();
    const now = new Date();
    const expiresAt = new Date(now.getTime() + days * 86400000).toISOString();
    const record = { id: crypto.randomUUID(), username, tier, createdAt: now.toISOString(), expiresAt, active: true, keyHash: hashKey(accessKey) };
    await store.setJSON(`member:${record.id}`, record);
    index.push({ id: record.id, username, tier, createdAt: record.createdAt, expiresAt, active: true });
    await store.setJSON(INDEX_KEY, index);
    return json({ member: index[index.length - 1], accessKey }, 201);
  }
  if (request.method === "PATCH") {
    const body = await readBody(request);
    const id = String(body.id || "");
    const index = await readIndex();
    const item = index.find(member => member.id === id);
    if (!item) return json({ error: "Member not found." }, 404);
    item.active = Boolean(body.active);
    const record = await store.get(`member:${id}`, { type: "json" });
    if (record) { record.active = item.active; await store.setJSON(`member:${id}`, record); }
    await store.setJSON(INDEX_KEY, index);
    return json({ member: item });
  }
  return json({ error: "Method not allowed." }, 405, { Allow: "GET, POST, PATCH" });
};
