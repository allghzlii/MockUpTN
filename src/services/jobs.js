// src/services/jobs.js
// Versi terhubung ke backend (bukan localStorage)

import { API_URL, apiGet, apiPost, apiPatch, getToken } from "./api";

// helper header untuk endpoint yang belum dibungkus api.js (mis. DELETE)
function authHeaders(extra = {}) {
  const t = getToken();
  return {
    "Content-Type": "application/json",
    ...(t ? { Authorization: `Bearer ${t}` } : {}),
    ...extra,
  };
}

// ========== BACA DATA ==========

// Ambil semua job dari DB (Neon) via backend
export function getJobs() {
  return apiGet("/jobs");
}

// Ambil 1 job by id
export function getJobById(id) {
  return apiGet(`/jobs/${id}`);
}

// ========== TULIS/UBAH DATA ==========
// Catatan: butuh login (token). Disarankan hanya ADMIN yang pakai.

// Create / Update sederhana.
// - jika ada input.id -> PATCH /jobs/:id
// - jika tidak ada -> POST /jobs
export function upsertJob(input) {
  if (input?.id) {
    return apiPatch(`/jobs/${input.id}`, input); // pastikan backend mendukung PATCH
  }
  return apiPost("/jobs", input);
}

// Update sebagian field (mis. status)
export function updateJob(id, patch) {
  return apiPatch(`/jobs/${id}`, patch);
}

// Set status (open | full | closed)
export function setJobStatus(id, status) {
  return apiPatch(`/jobs/${id}`, { status });
}

// Hapus job (jika endpoint DELETE tersedia di backend)
export async function deleteJob(id) {
  const res = await fetch(`${API_URL}/jobs/${id}`, {
    method: "DELETE",
    headers: authHeaders(),
  });
  if (!res.ok) throw new Error(await res.text());
  return true;
}

// ========== FUNGSI DUMMY (tidak dipakai lagi) ==========
// Disisakan agar tidak mematahkan import lama di bagian lain aplikasi.
export function clearJobs() {
  // gak ada konsep "clear all" di server; biarkan no-op
  return Promise.resolve();
}
export function importJobs() {
  // tidak relevan di server
  throw new Error("Import massal tidak didukung di server.");
}
export function seedIfEmpty() {
  // untuk server, cukup ambil dari DB
  return getJobs();
}
export function exportJobs() {
  // untuk server, sama saja ambil dari DB
  return getJobs();
}
