import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import {
  ACTIVE_PROFILE_KEY,
  AUTH_STORAGE_KEY,
  STUDY_AUTH_OPTIONS,
  accountView,
  clearActiveProfile,
  createProfile,
  createStudyClient,
  deleteProfile,
  fetchProfiles,
  firstNameError,
  isSupabaseConfigured,
  magicLinkRedirect,
  magicLinkToken,
  normalizeEmail,
  normalizeEmailCode,
  normalizeFirstName,
  readActiveProfile,
  safeAuthMessage,
  sendMagicLink,
  signOutLocal,
  stripAuthParams,
  verifyEmailCode,
  verifyPastedLink,
  writeActiveProfile,
} from "../assets/account.js";
import { ANON_KEY_PLACEHOLDER, SUPABASE_ANON_KEY, SUPABASE_URL } from "../assets/supabase-config.js";

const SCORE_KEYS = [
  "g3-math-quiz-v1",
  "g3-math-quiz-r2",
  "g3-math-quiz-r3",
  "g3-math-quiz-r4",
  "g3-reading-hw9",
  "g3-vocab-hw9",
  "g3-study-history-v1",
  "g3-practice-days-v1",
  "g3-parent-pin",
];

const PROFILE_ID = "11111111-1111-4111-8111-111111111111";

function memoryStorage(seed = {}) {
  return {
    data: { ...seed },
    getItem(key) { return Object.prototype.hasOwnProperty.call(this.data, key) ? this.data[key] : null; },
    setItem(key, value) { this.data[key] = String(value); },
    removeItem(key) { delete this.data[key]; },
  };
}

function fakeJwt(payload) {
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  return `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.${body}.signature`;
}

test("config keeps the project URL and a publishable key", () => {
  assert.equal(SUPABASE_URL, "https://tefhwaibxjbvlkpkqtfj.supabase.co");
  assert.equal(ANON_KEY_PLACEHOLDER, "YOUR_SUPABASE_ANON_KEY");
  assert.equal(SUPABASE_ANON_KEY === ANON_KEY_PLACEHOLDER, false);
  assert.equal(SUPABASE_ANON_KEY.startsWith("sb_publishable_"), true);
  assert.equal(isSupabaseConfigured(), true);
  assert.equal(isSupabaseConfigured({ url: SUPABASE_URL, anonKey: "sb_publishable_example" }), true);
  assert.equal(isSupabaseConfigured({ url: SUPABASE_URL, anonKey: fakeJwt({ role: "anon" }) }), true);
  assert.equal(isSupabaseConfigured({ url: SUPABASE_URL, anonKey: fakeJwt({ role: "service_role" }) }), false);
  assert.equal(isSupabaseConfigured({ url: SUPABASE_URL, anonKey: "sb_secret_example" }), false);
  assert.equal(isSupabaseConfigured({ url: "http://tefhwaibxjbvlkpkqtfj.supabase.co", anonKey: "sb_publishable_example" }), false);
  assert.equal(isSupabaseConfigured({ url: "https://example.com", anonKey: "sb_publishable_example" }), false);
  const configSource = readFileSync(new URL("../assets/supabase-config.js", import.meta.url), "utf8");
  assert.equal(configSource.includes("@"), false);
  assert.doesNotMatch(configSource, /sb_secret_[A-Za-z0-9]/);
  assert.doesNotMatch(configSource, /eyJ/);
  assert.equal(SUPABASE_ANON_KEY.includes("service_role"), false);
});

test("a study client is not created until a real publishable key is present", () => {
  const calls = [];
  const createClient = (url, key, options) => {
    calls.push({ url, key, options });
    return { created: true };
  };
  assert.deepEqual(
    createStudyClient(createClient, { url: SUPABASE_URL, anonKey: ANON_KEY_PLACEHOLDER }),
    { client: null, reason: "unconfigured" },
  );
  assert.equal(calls.length, 0);
  assert.deepEqual(createStudyClient(undefined, { url: SUPABASE_URL, anonKey: "sb_publishable_example" }), {
    client: null,
    reason: "library-missing",
  });
  const ready = createStudyClient(createClient, { url: SUPABASE_URL, anonKey: "sb_publishable_example" });
  assert.equal(ready.reason, "ready");
  assert.equal(ready.client.created, true);
  assert.equal(calls[0].url, SUPABASE_URL);
  assert.equal(calls[0].options.auth.persistSession, true);
  assert.equal(calls[0].options.auth.autoRefreshToken, true);
  assert.equal(calls[0].options.auth.detectSessionInUrl, true);
  assert.equal(calls[0].options.auth.flowType, "implicit");
  assert.equal(calls[0].options.auth.storageKey, AUTH_STORAGE_KEY);
  assert.equal(STUDY_AUTH_OPTIONS.persistSession, true);
  assert.equal(STUDY_AUTH_OPTIONS.autoRefreshToken, true);
  assert.equal(SCORE_KEYS.includes(AUTH_STORAGE_KEY), false);
  assert.equal(SCORE_KEYS.includes(ACTIVE_PROFILE_KEY), false);
  assert.equal(createStudyClient(createClient).reason, "ready");
});

test("first names are a single name and emails are whatever the parent types", () => {
  assert.deepEqual(normalizeFirstName("  Jackson "), { ok: true, firstName: "Jackson" });
  assert.deepEqual(normalizeFirstName("José"), { ok: true, firstName: "José" });
  assert.deepEqual(normalizeFirstName("Mary-Jane"), { ok: true, firstName: "Mary-Jane" });
  assert.deepEqual(normalizeFirstName("O'Neil"), { ok: true, firstName: "O'Neil" });
  assert.equal(normalizeFirstName("Mary Ann").reason, "space");
  assert.equal(normalizeFirstName("parent@example.com").reason, "personal");
  assert.equal(normalizeFirstName("J3").reason, "personal");
  assert.equal(normalizeFirstName("").reason, "empty");
  assert.equal(normalizeFirstName("A".repeat(41)).reason, "long");
  assert.equal(normalizeFirstName("A".repeat(40)).ok, true);
  assert.equal(firstNameError("space"), "Use a first name only, with no spaces.");
  assert.deepEqual(normalizeEmail("  Parent@Example.com "), { ok: true, email: "parent@example.com" });
  assert.equal(normalizeEmail("not-an-email").ok, false);
  assert.deepEqual(normalizeEmailCode(" 123 456 "), { ok: true, token: "123456" });
  assert.equal(normalizeEmailCode("12345").ok, false);
});

test("magic-link redirects drop tokens already in the address", () => {
  assert.equal(
    magicLinkRedirect("https://jackson-study.netlify.app/index.html?code=abc#access_token=secret"),
    "https://jackson-study.netlify.app/index.html",
  );
  assert.equal(
    stripAuthParams("https://jackson-study.netlify.app/?code=abc&error=access_denied#access_token=secret"),
    "https://jackson-study.netlify.app/",
  );
  assert.equal(
    magicLinkRedirect("http://127.0.0.1:8765/"),
    "http://127.0.0.1:8765/",
  );
});

test("the chosen child is stored without touching score keys", () => {
  const storage = memoryStorage(Object.fromEntries(SCORE_KEYS.map((key) => [key, `saved:${key}`])));
  const before = { ...storage.data };
  assert.equal(readActiveProfile(storage), null);
  const written = writeActiveProfile(storage, { id: PROFILE_ID, first_name: " Jackson " });
  assert.equal(written.ok, true);
  assert.deepEqual(readActiveProfile(storage), { id: PROFILE_ID, first_name: "Jackson" });
  assert.equal(Object.keys(storage.data).filter((key) => key !== ACTIVE_PROFILE_KEY).length, SCORE_KEYS.length);
  for (const key of SCORE_KEYS) assert.equal(storage.data[key], before[key]);
  assert.equal(writeActiveProfile(storage, { id: "nope", first_name: "Jackson" }).ok, false);
  clearActiveProfile(storage);
  assert.equal(readActiveProfile(storage), null);
  for (const key of SCORE_KEYS) assert.equal(storage.data[key], before[key]);
  assert.equal(storage.getItem(ACTIVE_PROFILE_KEY), null);
});

test("sign-in calls use the typed email and do not upload a last name", async () => {
  const calls = [];
  const client = {
    auth: {
      signInWithOtp(args) {
        calls.push(["otp", args]);
        return Promise.resolve({ data: { user: null, session: null }, error: null });
      },
      verifyOtp(args) {
        calls.push(["verify", args]);
        return Promise.resolve({ data: { session: { user: { email: args.email } } }, error: null });
      },
      signOut(args) {
        calls.push(["out", args]);
        return Promise.resolve({ error: null });
      },
    },
    from(table) {
      return {
        insert(row) {
          calls.push(["insert", table, row]);
          return {
            select() {
              return {
                single: () => Promise.resolve({
                  data: { id: PROFILE_ID, first_name: row.first_name, created_at: "2026-12-03T00:00:00Z" },
                  error: null,
                }),
              };
            },
          };
        },
        select(columns) {
          calls.push(["select", table, columns]);
          return { order: () => Promise.resolve({ data: [], error: null }) };
        },
        delete() {
          return {
            eq(column, value) {
              calls.push(["delete", table, column, value]);
              return Promise.resolve({ error: null });
            },
          };
        },
      };
    },
  };

  const redirectTo = magicLinkRedirect("https://jackson-study.netlify.app/#access_token=nope");
  const sent = await sendMagicLink(client, { email: "Parent@Example.com", redirectTo });
  assert.equal(sent.error, null);
  assert.deepEqual(calls[0], ["otp", {
    email: "parent@example.com",
    options: { emailRedirectTo: "https://jackson-study.netlify.app/", shouldCreateUser: true },
  }]);

  const verified = await verifyEmailCode(client, { email: "Parent@Example.com", token: "123456" });
  assert.equal(verified.error, null);
  assert.equal(calls[1][0], "verify");
  assert.equal(calls[1][1].type, "email");
  assert.equal(calls[1][1].token, "123456");

  const skipped = await verifyEmailCode(client, { email: "parent@example.com", token: "12" });
  assert.equal(skipped.error.message, "That code should be 6 digits.");
  assert.equal(calls.length, 2);

  const created = await createProfile(client, " Jackson ");
  assert.equal(created.data.first_name, "Jackson");
  assert.deepEqual(calls[2], ["insert", "profiles", { first_name: "Jackson" }]);
  assert.deepEqual(Object.keys(calls[2][2]), ["first_name"]);

  const rejected = await createProfile(client, "Mary Ann");
  assert.equal(rejected.error.message, firstNameError("space"));

  await fetchProfiles(client);
  assert.equal(calls[3][0], "select");
  assert.equal(calls[3][1], "profiles");

  await deleteProfile(client, PROFILE_ID);
  assert.deepEqual(calls[4], ["delete", "profiles", "id", PROFILE_ID]);

  await signOutLocal(client);
  assert.deepEqual(calls[5], ["out", { scope: "local" }]);
  assert.equal(safeAuthMessage({ message: "Bearer secret-token" }, "Try again."), "Try again.");
});

test("a pasted magic link is checked with its token hash", async () => {
  const calls = [];
  const client = {
    auth: {
      verifyOtp(args) {
        calls.push(args);
        return Promise.resolve({ data: { session: {} }, error: null });
      },
    },
  };
  const href = "https://tefhwaibxjbvlkpkqtfj.supabase.co/auth/v1/verify?token=abcDEF123456&type=magiclink&redirect_to=https%3A%2F%2Fjackson-study.netlify.app%2F";
  assert.deepEqual(magicLinkToken(`Open this link: ${href}`), {
    ok: true,
    tokenHash: "abcDEF123456",
    type: "magiclink",
  });
  assert.equal(magicLinkToken("https://tefhwaibxjbvlkpkqtfj.supabase.co/auth/v1/verify?token=signupToken1&type=signup").type, "signup");
  const result = await verifyPastedLink(client, href);
  assert.equal(result.error, null);
  assert.deepEqual(calls, [{ token_hash: "abcDEF123456", type: "magiclink" }]);
  assert.equal(magicLinkToken("https://jackson-study.netlify.app/").ok, false);
  assert.equal(magicLinkToken("https://example.com/verify?token=short&type=other").ok, false);
  const skipped = await verifyPastedLink(client, "not a link");
  assert.equal(skipped.error.message, "Paste the sign-in link from the email.");
  assert.equal(calls.length, 1);
});

test("the account screen stays optional when nobody is signed in", () => {
  const unsigned = accountView({ configured: false, libraryReady: true, active: null });
  assert.equal(unsigned.status, "unconfigured");
  assert.equal(unsigned.showEmail, false);
  assert.equal(unsigned.childName, "");

  const ready = accountView({ configured: true, libraryReady: true, session: null, active: { first_name: "Jackson" } });
  assert.equal(ready.status, "signed-out");
  assert.equal(ready.showEmail, true);
  assert.equal(ready.childName, "Jackson");
  assert.equal(ready.showProfiles, false);

  const signedIn = accountView({
    configured: true,
    libraryReady: true,
    session: { user: { email: "parent@example.com" } },
    active: { id: PROFILE_ID, first_name: "Jackson" },
  });
  assert.equal(signedIn.status, "signed-in");
  assert.equal(signedIn.showCreate, true);
  assert.equal(signedIn.showSignOut, true);
  assert.equal(signedIn.email, "parent@example.com");
});

test("the profiles migration locks rows to the signed-in parent", () => {
  const sql = readFileSync(new URL("../supabase/migrations/0001_profiles.sql", import.meta.url), "utf8");
  assert.match(sql, /create table public\.profiles/);
  assert.match(sql, /id uuid primary key default gen_random_uuid\(\)/);
  assert.match(sql, /parent_id uuid not null default auth\.uid\(\) references auth\.users \(id\)/);
  assert.match(sql, /first_name text not null/);
  assert.match(sql, /created_at timestamptz not null default now\(\)/);
  assert.match(sql, /char_length\(first_name\) between 1 and 40/);
  assert.match(sql, /enable row level security/);
  assert.match(sql, /force row level security/);
  for (const name of ["profiles_select_own", "profiles_insert_own", "profiles_update_own", "profiles_delete_own"]) {
    assert.match(sql, new RegExp(name));
  }
  assert.equal(sql.match(/\(select auth\.uid\(\)\) = parent_id/g).length, 5);
  assert.match(sql, /grant select, insert, update, delete on table public\.profiles to authenticated/);
  assert.match(sql, /revoke all on table public\.profiles from public, anon/);
  assert.doesNotMatch(sql, /to anon/);
  assert.doesNotMatch(sql, /service_role/);
  assert.doesNotMatch(sql, /last_name|birthdate|school|email|photo/i);
});

test("the page vendors supabase-js and does not call a CDN", () => {
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  const library = readFileSync(new URL("../assets/supabase.js", import.meta.url), "utf8");
  assert.match(html, /src="assets\/supabase\.js\?v=study6"/);
  assert.doesNotMatch(html, /cdn\.jsdelivr|unpkg\.com|cdnjs|googleapis/);
  assert.match(library, /@supabase\/supabase-js v2\.120\.0/);
  assert.match(library, /supabase-js\/2\.120\.0/);
  assert.doesNotMatch(library, /posthog|google-analytics|mixpanel|segment\.io/);
});
