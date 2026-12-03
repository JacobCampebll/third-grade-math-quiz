// This device is either the child's iPad or a parent's view-only phone.
// The flag stays on this device. Signing out here does not change other devices.

import { sanitizeGym } from "./gym.js";

export const DEVICE_ROLE_KEY = "g3-device-role-v1";

export function readDeviceRole(storage) {
  const value = storage.getItem(DEVICE_ROLE_KEY);
  return value === "kid" || value === "parent" ? value : "";
}

export function writeDeviceRole(storage, role) {
  if (role !== "kid" && role !== "parent") return "";
  storage.setItem(DEVICE_ROLE_KEY, role);
  return role;
}

export function isParentDevice(storage) {
  return readDeviceRole(storage) === "parent";
}

export function picturesDone(gym) {
  const clean = sanitizeGym(gym);
  return (clean.dinos?.done?.length || 0) + (clean.colors?.done?.length || 0);
}

// True when the copy about to upload is clearly behind the saved backup.
export function backupIsSmaller(existingData, nextData) {
  if (!existingData || typeof existingData !== "object") return false;
  const saved = sanitizeGym(existingData);
  const next = sanitizeGym(nextData);
  if (next.stars < saved.stars) return true;
  if (next.sessions < saved.sessions) return true;
  if (picturesDone(next) < picturesDone(saved)) return true;
  return false;
}

export function shouldSaveBackup({ role, quiet, existing, next, fetchFailed, confirmed }) {
  if (role === "parent") return { save: false, reason: "parent" };
  if (fetchFailed) return { save: true, reason: "fetch-failed" };
  if (backupIsSmaller(existing, next)) {
    if (quiet) return { save: false, reason: "smaller" };
    if (confirmed !== true) return { save: false, reason: "confirm" };
    return { save: true, reason: "confirmed" };
  }
  return { save: true, reason: "ok" };
}

// Parent devices return before any read or write. A failed fetch still uploads.
export async function performBackup({ role, quiet, confirmed, next, fetchRow, upsert }) {
  if (role === "parent") return { save: false, reason: "parent", wrote: false };
  let existing = null;
  let fetchFailed = false;
  try {
    const result = await fetchRow();
    if (!result || result.error) fetchFailed = true;
    else existing = result.data ?? null;
  } catch {
    fetchFailed = true;
  }
  const decision = shouldSaveBackup({
    role,
    quiet: quiet === true,
    existing,
    next,
    fetchFailed,
    confirmed: confirmed === true,
  });
  if (!decision.save) return { ...decision, existing, wrote: false };
  await upsert(next);
  return { ...decision, existing, wrote: true };
}

export function remoteGymReport(row, childName, formatTime = (iso) => iso) {
  if (!row?.data || typeof row.data !== "object") return null;
  const gym = sanitizeGym(row.data);
  const when = row.updated_at ? formatTime(row.updated_at) : "earlier";
  const name = childName || "Jackson";
  return {
    gym,
    stars: gym.stars,
    sessions: gym.sessions,
    updated_at: row.updated_at || "",
    heading: `From ${name}'s iPad backup (last saved ${when})`,
    note: "Quiz scores and the streak live on the iPad only.",
  };
}
