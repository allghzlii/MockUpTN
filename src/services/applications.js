// src/services/applications.js
const KEY = "mitra_applicants"; 
// Struktur di localStorage: { [jobId]: Applicant[] }

function loadAll() {
  try {
    const raw = localStorage.getItem(KEY);
    const data = JSON.parse(raw || "{}");
    return typeof data === "object" && data !== null ? data : {};
  } catch {
    return {};
  }
}

function saveAll(obj) {
  localStorage.setItem(KEY, JSON.stringify(obj || {}));
}

/** Ambil daftar pelamar untuk job tertentu */
export function getApplicantsByJob(jobId) {
  const all = loadAll();
  const arr = all[jobId] || [];
  return Array.isArray(arr) ? arr : [];
}

/** Tambah/update satu pelamar (by id) */
export function upsertApplicant(applicant) {
  const { jobId, id } = applicant;
  if (!jobId) return;
  const all = loadAll();
  const list = Array.isArray(all[jobId]) ? all[jobId] : [];
  const i = list.findIndex(a => a.id === id);
  if (i >= 0) list[i] = { ...list[i], ...applicant };
  else list.unshift(applicant);
  all[jobId] = list;
  saveAll(all);
}

/** Ubah status pipeline pelamar */
export function setApplicantStatus(jobId, applicantId, status) {
  const all = loadAll();
  const list = Array.isArray(all[jobId]) ? all[jobId] : [];
  const i = list.findIndex(a => a.id === applicantId);
  if (i >= 0) {
    list[i] = { ...list[i], status };
    all[jobId] = list;
    saveAll(all);
  }
}
