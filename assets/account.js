import { ANON_KEY_PLACEHOLDER, SUPABASE_ANON_KEY, SUPABASE_URL } from "./supabase-config.js?v=study7";

// New key for the child chosen on this device. Existing score, history, streak,
// and PIN keys are not read or written here.
export const ACTIVE_PROFILE_KEY = "g3-active-profile-v1";

// Supabase Auth stores the session under this key (localStorage). It is not a score key.
export const AUTH_STORAGE_KEY = "sb-tefhwaibxjbvlkpkqtfj-auth-token";

export const PROFILE_TABLE = "profiles";

export const STUDY_AUTH_OPTIONS = {
  persistSession: true,
  autoRefreshToken: true,
  detectSessionInUrl: true,
  flowType: "implicit",
  storageKey: AUTH_STORAGE_KEY,
};

const FIRST_NAME = /^\p{L}[\p{L}'’-]*$/u;

export function isSupabaseConfigured(config = { url: SUPABASE_URL, anonKey: SUPABASE_ANON_KEY }) {
  const url = String(config?.url || "").trim();
  const anonKey = String(config?.anonKey || "").trim();
  let parsed;
  try {
    parsed = new URL(url);
  } catch {
    return false;
  }
  if (parsed.protocol !== "https:" || !parsed.hostname.endsWith(".supabase.co") || parsed.pathname !== "/") {
    return false;
  }
  if (!anonKey || anonKey === ANON_KEY_PLACEHOLDER) return false;
  if (anonKey.startsWith("sb_secret_") || anonKey.startsWith("sb_service_")) return false;
  if (jwtRole(anonKey) === "service_role") return false;
  if (anonKey.startsWith("sb_publishable_")) return anonKey.length > "sb_publishable_".length;
  return anonKey.startsWith("eyJ") && anonKey.split(".").length === 3;
}

export function normalizeEmail(value) {
  const email = String(value ?? "").trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false, reason: "email" };
  return { ok: true, email };
}

export function normalizeEmailCode(value) {
  const token = String(value ?? "").replace(/\s/g, "");
  if (!/^\d{6}$/.test(token)) return { ok: false, reason: "code" };
  return { ok: true, token };
}

const OTP_TYPES = new Set(["signup", "invite", "magiclink", "recovery", "email_change", "email"]);

// The default magic-link email contains a verify URL, not a numeric code.
export function magicLinkToken(value) {
  const text = String(value ?? "").trim();
  if (!text) return { ok: false, reason: "link" };
  const embedded = text.match(/https?:\/\/[^\s<>"']+/i);
  const href = (embedded ? embedded[0] : text).replace(/[),.;]+$/, "");
  let url;
  try {
    url = new URL(href);
  } catch {
    return { ok: false, reason: "link" };
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") return { ok: false, reason: "link" };
  const tokenHash = url.searchParams.get("token") || url.searchParams.get("token_hash");
  if (!tokenHash || tokenHash.length < 8 || tokenHash.length > 2048) return { ok: false, reason: "link" };
  const type = (url.searchParams.get("type") || "magiclink").toLowerCase();
  if (!OTP_TYPES.has(type)) return { ok: false, reason: "link" };
  return { ok: true, tokenHash, type };
}

export function normalizeFirstName(value) {
  const firstName = String(value ?? "").replace(/^[\s\u00a0]+|[\s\u00a0]+$/g, "");
  if (!firstName) return { ok: false, reason: "empty" };
  if (firstName.length > 40) return { ok: false, reason: "long" };
  if (/[\s\u00a0]/u.test(firstName)) return { ok: false, reason: "space" };
  if (firstName.includes("@") || /[0-9]/.test(firstName)) return { ok: false, reason: "personal" };
  if (!FIRST_NAME.test(firstName)) return { ok: false, reason: "letters" };
  return { ok: true, firstName };
}

export function firstNameError(reason) {
  if (reason === "empty") return "Type a first name.";
  if (reason === "long") return "Use 40 letters or fewer.";
  if (reason === "space") return "Use a first name only, with no spaces.";
  return "Use a first name only, with letters.";
}

export function magicLinkRedirect(href) {
  const url = new URL(href);
  url.search = "";
  url.hash = "";
  return url.href;
}

export function stripAuthParams(href) {
  const url = new URL(href);
  url.hash = "";
  for (const key of ["code", "error", "error_code", "error_description"]) {
    url.searchParams.delete(key);
  }
  return url.href;
}

export function readActiveProfile(storage) {
  try {
    const parsed = JSON.parse(storage.getItem(ACTIVE_PROFILE_KEY) || "null");
    const name = normalizeFirstName(parsed?.first_name);
    if (!name.ok || !isUuid(parsed.id)) return null;
    return { id: parsed.id, first_name: name.firstName };
  } catch {
    return null;
  }
}

export function writeActiveProfile(storage, profile) {
  const name = normalizeFirstName(profile?.first_name);
  if (!name.ok || !isUuid(profile?.id)) return { ok: false, reason: "profile" };
  storage.setItem(ACTIVE_PROFILE_KEY, JSON.stringify({ id: profile.id, first_name: name.firstName }));
  return { ok: true, profile: { id: profile.id, first_name: name.firstName } };
}

export function clearActiveProfile(storage) {
  storage.removeItem(ACTIVE_PROFILE_KEY);
}

export function accountView({
  configured = false,
  libraryReady = false,
  session = null,
  linkSent = false,
  active = null,
} = {}) {
  const childName = active?.first_name || "";
  if (!configured) {
    return { status: "unconfigured", childName, showEmail: false, showCode: false, showProfiles: false, showCreate: false, showSignOut: false };
  }
  if (!libraryReady) {
    return { status: "library-missing", childName, showEmail: false, showCode: false, showProfiles: false, showCreate: false, showSignOut: false };
  }
  if (!session) {
    return {
      status: linkSent ? "check-email" : "signed-out",
      childName,
      showEmail: true,
      showCode: true,
      showProfiles: false,
      showCreate: false,
      showSignOut: false,
    };
  }
  return {
    status: "signed-in",
    childName,
    email: session.user?.email || "",
    showEmail: false,
    showCode: false,
    showProfiles: true,
    showCreate: true,
    showSignOut: true,
  };
}

export function createStudyClient(createClient, config = { url: SUPABASE_URL, anonKey: SUPABASE_ANON_KEY }) {
  if (typeof createClient !== "function") return { client: null, reason: "library-missing" };
  if (!isSupabaseConfigured(config)) return { client: null, reason: "unconfigured" };
  try {
    const client = createClient(config.url, config.anonKey, { auth: { ...STUDY_AUTH_OPTIONS } });
    return { client, reason: "ready" };
  } catch {
    return { client: null, reason: "init-failed" };
  }
}

export function sendMagicLink(client, { email, redirectTo }) {
  const parsed = normalizeEmail(email);
  if (!parsed.ok) return Promise.resolve({ data: null, error: { message: "Type the parent email address." } });
  return client.auth.signInWithOtp({
    email: parsed.email,
    options: {
      emailRedirectTo: redirectTo,
      // The first link creates the parent account. Turn off new sign-ups in the
      // Supabase dashboard after that account exists. The email is whatever the
      // parent types; it is not stored in this file.
      shouldCreateUser: true,
    },
  });
}

export async function verifyEmailCode(client, { email, token }) {
  const parsedEmail = normalizeEmail(email);
  const parsedToken = normalizeEmailCode(token);
  if (!parsedEmail.ok) return { data: null, error: { message: "Type the parent email address." } };
  if (!parsedToken.ok) return { data: null, error: { message: "That code should be 6 digits." } };
  const first = await client.auth.verifyOtp({
    email: parsedEmail.email,
    token: parsedToken.token,
    type: "email",
  });
  if (!first.error) return first;
  // The first message for a new address is a signup confirmation, which uses a different type.
  if (first.error.code === "otp_expired" || /signup/i.test(first.error.message || "")) {
    return client.auth.verifyOtp({
      email: parsedEmail.email,
      token: parsedToken.token,
      type: "signup",
    });
  }
  return first;
}

export function verifyPastedLink(client, pasted) {
  const parsed = magicLinkToken(pasted);
  if (!parsed.ok) {
    return Promise.resolve({ data: null, error: { message: "Paste the sign-in link from the email." } });
  }
  return client.auth.verifyOtp({ token_hash: parsed.tokenHash, type: parsed.type });
}

export function fetchProfiles(client) {
  return client.from(PROFILE_TABLE).select("id, first_name, created_at").order("created_at", { ascending: true });
}

export function createProfile(client, firstName) {
  const parsed = normalizeFirstName(firstName);
  if (!parsed.ok) return Promise.resolve({ data: null, error: { message: firstNameError(parsed.reason) } });
  // parent_id is omitted so the database default auth.uid() stamps the signed-in parent.
  return client.from(PROFILE_TABLE).insert({ first_name: parsed.firstName }).select("id, first_name, created_at").single();
}

export function deleteProfile(client, id) {
  if (!isUuid(id)) return Promise.resolve({ data: null, error: { message: "That name could not be removed." } });
  return client.from(PROFILE_TABLE).delete().eq("id", id);
}

export const BACKUP_TABLE = "gym_backups";

// Saves one copy of the Brain Gym progress for a child profile, replacing the last copy.
export function saveBackup(client, profileId, data, now = new Date().toISOString()) {
  if (!client || !profileId || !data || typeof data !== "object") return Promise.resolve({ data: null, error: { message: "nothing to back up" } });
  return client.from(BACKUP_TABLE)
    .upsert({ profile_id: profileId, data, updated_at: now }, { onConflict: "profile_id" })
    .select("updated_at")
    .single();
}

export function fetchBackup(client, profileId) {
  if (!client || !profileId) return Promise.resolve({ data: null, error: { message: "no profile" } });
  return client.from(BACKUP_TABLE).select("data, updated_at").eq("profile_id", profileId).maybeSingle();
}

export function signOutLocal(client) {
  return client.auth.signOut({ scope: "local" });
}

export function safeAuthMessage(error, fallback) {
  const message = String(error?.message || fallback);
  if (message.length > 180 || /bearer|jwt|access_token|refresh_token/i.test(message)) return fallback;
  return message;
}

function isUuid(value) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(value || ""));
}

function jwtRole(key) {
  const parts = String(key).split(".");
  if (parts.length !== 3 || !parts[0].startsWith("eyJ")) return "";
  try {
    const json = JSON.parse(decodeBase64Url(parts[1]));
    return json?.role || "";
  } catch {
    return "";
  }
}

function decodeBase64Url(value) {
  const padded = value.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((value.length + 3) % 4);
  if (typeof atob === "function") return atob(padded);
  return Buffer.from(padded, "base64").toString("utf8");
}
