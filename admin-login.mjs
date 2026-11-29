import { json, readBody, makeSessionCookie } from "./_shared.mjs";

export default async (request) => {
  if (request.method !== "POST") return json({ error: "Method not allowed." }, 405, { Allow: "POST" });
  const configuredUser = process.env.ADMIN_USERNAME || "admin";
  const configuredPassword = process.env.ADMIN_PASSWORD;
  if (!configuredPassword || configuredPassword.length < 14) {
    return json({ error: "Admin access is not configured. Set ADMIN_PASSWORD in Netlify environment variables (at least 14 characters)." }, 503);
  }
  const body = await readBody(request);
  const username = String(body.username || "");
  const password = String(body.password || "");
  if (username !== configuredUser || password !== configuredPassword) return json({ error: "Incorrect admin username or password." }, 401);
  try {
    return json({ ok: true, username }, 200, { "Set-Cookie": makeSessionCookie("admin", username) });
  } catch (error) { return json({ error: error.message }, 503); }
};
