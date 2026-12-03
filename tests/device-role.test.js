import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { signOutLocal } from "../assets/account.js";
import {
  DEVICE_ROLE_KEY,
  backupIsSmaller,
  isParentDevice,
  performBackup,
  readDeviceRole,
  remoteGymReport,
  writeDeviceRole,
} from "../assets/device-role.js";
import { GYM_KEY, blankGym } from "../assets/gym.js";

function memory(data = {}) {
  return {
    data: { ...data },
    getItem(key) { return Object.prototype.hasOwnProperty.call(this.data, key) ? this.data[key] : null; },
    setItem(key, value) { this.data[key] = String(value); },
  };
}

test("a device starts unset and can be marked kid or parent", () => {
  const storage = memory();
  assert.equal(readDeviceRole(storage), "");
  assert.equal(isParentDevice(storage), false);
  assert.equal(writeDeviceRole(storage, "parent"), "parent");
  assert.equal(storage.getItem(DEVICE_ROLE_KEY), "parent");
  assert.equal(isParentDevice(storage), true);
  writeDeviceRole(storage, "kid");
  assert.equal(isParentDevice(storage), false);
  assert.equal(writeDeviceRole(storage, "teacher"), "");
  assert.equal(readDeviceRole(storage), "kid");
});

test("parent mode never calls upsert, and a view of the backup does not write the gym", async () => {
  const storage = memory({ [GYM_KEY]: JSON.stringify({ stars: 1, sessions: 0 }) });
  let upserts = 0;
  let fetches = 0;
  const plan = await performBackup({
    role: "parent",
    quiet: true,
    next: blankGym(),
    fetchRow: async () => { fetches += 1; return { data: { stars: 9 } }; },
    upsert: async () => { upserts += 1; },
  });
  assert.equal(plan.reason, "parent");
  assert.equal(plan.wrote, false);
  assert.equal(upserts, 0);
  assert.equal(fetches, 0);
  assert.equal(storage.getItem(GYM_KEY), JSON.stringify({ stars: 1, sessions: 0 }));

  const report = remoteGymReport(
    { data: { stars: 40, sessions: 3, dinos: { done: ["hatchlings"] } }, updated_at: "2026-12-03T18:00:00Z" },
    "Jackson",
    () => "Dec 3, 1:00 PM",
  );
  assert.equal(report.stars, 40);
  assert.equal(report.sessions, 3);
  assert.equal(report.heading, "From Jackson's iPad backup (last saved Dec 3, 1:00 PM)");
  assert.match(report.note, /Quiz scores and the streak live on the iPad only/);
  assert.equal(storage.getItem(GYM_KEY), JSON.stringify({ stars: 1, sessions: 0 }));
  assert.equal(report.gym.dinos.done[0], "hatchlings");
});

test("a kid device still auto-backs up, and a thinner copy waits", async () => {
  const saved = { stars: 20, sessions: 4, dinos: { done: ["hatchlings", "stego"] }, colors: { done: ["decor-ornament"] } };
  const smaller = { stars: 2, sessions: 1, dinos: { done: [] }, colors: { done: [] } };
  assert.equal(backupIsSmaller(saved, smaller), true);
  assert.equal(backupIsSmaller(saved, { stars: 20, sessions: 4, dinos: { done: ["hatchlings"] }, colors: { done: ["decor-ornament"] } }), true);
  assert.equal(backupIsSmaller(null, smaller), false);
  assert.equal(backupIsSmaller(smaller, saved), false);

  let upserts = 0;
  const kid = await performBackup({
    role: "kid",
    quiet: true,
    next: saved,
    fetchRow: async () => ({ data: null }),
    upsert: async (gym) => { upserts += 1; assert.equal(gym.stars, 20); },
  });
  assert.equal(kid.wrote, true);
  assert.equal(upserts, 1);

  const skipped = await performBackup({
    role: "",
    quiet: true,
    next: smaller,
    fetchRow: async () => ({ data: saved }),
    upsert: async () => { upserts += 1; },
  });
  assert.equal(skipped.reason, "smaller");
  assert.equal(skipped.wrote, false);
  assert.equal(upserts, 1);

  const ask = await performBackup({
    role: "kid",
    quiet: false,
    confirmed: false,
    next: smaller,
    fetchRow: async () => ({ data: saved }),
    upsert: async () => { upserts += 1; },
  });
  assert.equal(ask.reason, "confirm");
  assert.equal(upserts, 1);
  const replaced = await performBackup({
    role: "kid",
    quiet: false,
    confirmed: true,
    next: smaller,
    fetchRow: async () => ({ data: saved }),
    upsert: async () => { upserts += 1; },
  });
  assert.equal(replaced.wrote, true);
  assert.equal(upserts, 2);

  const open = await performBackup({
    role: "kid",
    quiet: true,
    next: smaller,
    fetchRow: async () => { throw new Error("offline"); },
    upsert: async () => { upserts += 1; },
  });
  assert.equal(open.reason, "fetch-failed");
  assert.equal(open.wrote, true);
  assert.equal(upserts, 3);
});

test("local sign-out stays on this device, and the parent screen is view only", async () => {
  const calls = [];
  await signOutLocal({ auth: { signOut(args) { calls.push(args); return Promise.resolve({ error: null }); } } });
  assert.deepEqual(calls, [{ scope: "local" }]);
  const quiz = readFileSync(new URL("../assets/quiz.js", import.meta.url), "utf8");
  assert.match(quiz, /This is Jackson's iPad \(kid device\)/);
  assert.match(quiz, /This is a parent phone \(view only\)/);
  assert.match(quiz, /View backup/);
  assert.match(quiz, /Quiz scores and the streak live on the iPad only/);
  assert.match(quiz, /isParentDevice\(localStorage\)\) return/);
  assert.match(quiz, /if \(isParentDevice\(localStorage\) \|\| !account\.backupFound\?\.data\) return/);
});
