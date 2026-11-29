import { getStore } from "@netlify/blobs";
import { createHmac, createHash, randomBytes, timingSafeEqual } from "node:crypto";

export const store = getStore("llv-membership-access");
const SESSION_SECONDS = 8 * 60 * 60;

export function json(body, status = 200, headers = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...headers }
  });
}

export async function readBody(request) {
  try { return await request.json(); } catch { return {}; }
}

export function hashKey(value) {
  return createHash("sha256").update(String(value)).digest("hex");
}

function secret() {
  const value = process.env.SESSION_SECRET;
  if (!value || value.length < 32) throw new Error("SESSION_SECRET must be set to a random value of at least 32 characters.");
  return value;
}

function sign(value) {
  return createHmac("sha256", secret()).update(value).digest("base64url");
}

export function makeSessionCookie(role, subject) {
  const payload = Buffer.from(JSON.stringify({ role, subject, exp: Math.floor(Date.now() / 1000) + SESSION_SECONDS })).toString("base64url");
  const token = `${payload}.${sign(payload)}`;
  return `llv_session=${token}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${SESSION_SECONDS}`;
}

export function clearSessionCookie() {
  return "llv_session=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0";
}

export function verifySession(request, requiredRole) {
  const cookie = request.headers.get("cookie") || "";
  const match = cookie.match(/(?:^|;\s*)llv_session=([^;]+)/);
  if (!match) return null;
  const [payload, signature] = match[1].split(".");
  if (!payload || !signature) return null;
  let expected;
  try { expected = sign(payload); } catch { return null; }
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const session = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    if (session.exp < Math.floor(Date.now() / 1000) || session.role !== requiredRole) return null;
    return session;
  } catch { return null; }
}

export function newAccessKey() {
  return `LLV-${randomBytes(4).toString("hex").toUpperCase()}-${randomBytes(4).toString("hex").toUpperCase()}`;
}
