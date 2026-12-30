// Signed admin session cookie. Uses Web Crypto so it works in middleware and API routes.
export const ADMIN_COOKIE_NAME = "admin_session";
export const ADMIN_SESSION_SECONDS = 60 * 60 * 12;

const encoder = new TextEncoder();

async function getKey() {
  const secret = process.env.NEXTAUTH_SECRET;
  const password = process.env.ADMIN_PASSWORD;
  if (!secret || !password) return null;

  // The password is part of the key, so changing it signs every admin out.
  return crypto.subtle.importKey(
    "raw",
    encoder.encode(JSON.stringify(["jamphy-admin-session", secret, password])),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"]
  );
}

function toHex(buffer) {
  return Array.from(new Uint8Array(buffer), (b) => b.toString(16).padStart(2, "0")).join("");
}

export async function createAdminSessionToken() {
  const key = await getKey();
  if (!key) throw new Error("NEXTAUTH_SECRET and ADMIN_PASSWORD must be set");
  const expiresAt = String(Math.floor(Date.now() / 1000) + ADMIN_SESSION_SECONDS);
  const signature = await crypto.subtle.sign("HMAC", key, encoder.encode(expiresAt));
  return `${expiresAt}.${toHex(signature)}`;
}

export async function verifyAdminSessionToken(token) {
  const match = typeof token === "string" && /^(\d{1,12})\.([0-9a-f]{64})$/.exec(token);
  if (!match) return false;

  const [, expiresAt, signature] = match;
  if (Number(expiresAt) <= Date.now() / 1000) return false;

  const key = await getKey();
  if (!key) return false;

  const bytes = Uint8Array.from(signature.match(/../g), (h) => parseInt(h, 16));
  return crypto.subtle.verify("HMAC", key, bytes, encoder.encode(expiresAt));
}
