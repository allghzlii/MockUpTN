// src/services/referral.js

const KEY_REFERRERS = "mitra_referrers";
const KEY_LEADS = "mitra_leads";

/** Helpers LocalStorage */
function read(key, fallback) {
  try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; }
  catch { return fallback; }
}
function write(key, val) {
  localStorage.setItem(key, JSON.stringify(val));
}

/** Generate Referral Code: TN-JP-<CITY>-<5char> */
export function genReferral(email, city = "TOKYO") {
  const prefix = `TN-JP-${String(city).toUpperCase().replace(/[^A-Z]/g, "") || "TOKYO"}`;
  // simple stable-ish part
  const base = btoa(email + Date.now()).replace(/[^A-Z0-9]/gi, "").toUpperCase();
  return `${prefix}-${base.slice(0, 5)}`;
}

/** Save Lead:
 * - jika referrer (email) sudah ada → pakai code existing
 * - jika baru → buat code baru
 * - simpan lead + docs (base64)
 */
export async function saveLead(payload) {
  const referrers = read(KEY_REFERRERS, []);
  const leads = read(KEY_LEADS, []);

  const email = payload?.referrer?.email?.trim().toLowerCase();
  const city = payload?.referrer?.domisili?.toUpperCase()?.split(/[,\s]/)[0] || "TOKYO";
  if (!email) throw new Error("Email referrer kosong.");

  let ref = referrers.find((r) => r.email === email);
  if (!ref) {
    ref = { email, code: genReferral(email, city), createdAt: new Date().toISOString() };
    referrers.push(ref);
    write(KEY_REFERRERS, referrers);
  }

  const leadId = `LEAD-${Date.now().toString(36).toUpperCase()}`;
  const record = {
    id: leadId,
    code: ref.code,
    payload,
    status: "Received",
    createdAt: new Date().toISOString(),
  };

  leads.unshift(record);
  write(KEY_LEADS, leads);

  // (Placeholder) kirim email via backend nanti
  // await apiSendReferralEmail(email, ref.code)

  return { code: ref.code, leadId };
}

/** Optional helpers untuk dashboard nanti */
export function getLeadsByCode(code) {
  const leads = read(KEY_LEADS, []);
  return leads.filter((l) => l.code === code);
}
