// src/services/referrals.js
const KEY = "mitra_referrals"; // Array<Referral>

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    const data = JSON.parse(raw || "[]");
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}
function save(arr) {
  localStorage.setItem(KEY, JSON.stringify(Array.isArray(arr) ? arr : []));
}

export function getReferrals() {
  return load();
}

export function upsertReferral(ref) {
  const list = load();
  const i = list.findIndex(r => r.id === ref.id);
  if (i >= 0) list[i] = { ...list[i], ...ref };
  else list.unshift({ ...ref });
  save(list);
}

export function setReferralStatus(id, status) {
  const list = load();
  const i = list.findIndex(r => r.id === id);
  if (i >= 0) {
    list[i] = { ...list[i], status };
    save(list);
  }
}
