// Shared, validated public configuration. No privileged key belongs here.
export function parseSupabaseConfig(rawUrl: string | undefined, rawKey: string | undefined) {
  const url = rawUrl?.trim();
  const key = rawKey?.trim();
  if (!url || !key || !/^sb_publishable_[A-Za-z0-9_-]+$/.test(key)) return null;
  let parsed: URL;
  try { parsed = new URL(url); } catch { return null; }
  if (parsed.protocol !== "https:" || parsed.username || parsed.password || parsed.search || parsed.hash || parsed.pathname !== "/") {
    return null;
  }
  return { url: parsed.origin, key };
}

// Explicit Pulso-only server configuration. Never fall back to the legacy POS or Pass.
export function getSupabaseConfig() {
  return parseSupabaseConfig(process.env.PULSO_SUPABASE_URL, process.env.PULSO_SUPABASE_PUBLISHABLE_KEY);
}
export const authCookieName = "pulso-admin-auth";
