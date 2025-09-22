import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";

/**
 * Apply Page – versi dengan support query params:
 * - ?job=<JOB_ID> untuk memilih lowongan
 * - ?tab=<profil|pendidikan|pengalaman|dokumen|tambahan|status> untuk lompat ke bagian
 *
 * Penyimpanan:
 * - mitraAccount        : profil akun (auto-fill)
 * - mitraApplications   : { [jobId]: { ... } }
 */

const MOCK_JOBS = [
  { id: "AGRI-JPN-2025-001", title: "Pekerja Agrikultur Jepang", employer: "GreenFarm Co., Ltd.", location: "Hokkaido, Jepang", contractType: "SSW (Tokutei Ginou)", deadline: "2025-10-15" },
  { id: "CARE-JPN-2025-002", title: "Caregiver – Perawatan Lansia", employer: "Hikari Care Network", location: "Saitama, Jepang", contractType: "SSW (Tokutei Ginou)", deadline: "2025-11-01" },
  { id: "FOOD-JPN-2025-003", title: "Operator Produksi – Food Processing", employer: "Nippon Foods", location: "Osaka, Jepang", contractType: "TITP (kenshusei)", deadline: "2025-09-30" },
];

function Section({ title, children, subtitle, innerRef }) {
  return (
    <div ref={innerRef} className="bg-white rounded-2xl shadow p-6 mb-6 border">
      <div className="mb-4">
        <h2 className="text-lg font-semibold">{title}</h2>
        {subtitle ? <p className="text-sm text-gray-500 mt-1">{subtitle}</p> : null}
      </div>
      {children}
    </div>
  );
}

function Field({ label, required, children }) {
  return (
    <label className="block mb-4">
      <span className="block text-sm font-medium text-gray-700">
        {label} {required && <span className="text-red-500">*</span>}
      </span>
      <div className="mt-1">{children}</div>
    </label>
  );
}

function TextInput(props) {
  return (
    <input
      {...props}
      className={`w-full rounded-xl border px-3 py-2 focus:outline-none focus:ring-2 focus:ring-black/10 ${props.className || ""}`}
    />
  );
}
function TextArea(props) {
  return (
    <textarea
      {...props}
      className={`w-full rounded-xl border px-3 py-2 min-h-[88px] focus:outline-none focus:ring-2 focus:ring-black/10 ${props.className || ""}`}
    />
  );
}
function Select(props) {
  return (
    <select
      {...props}
      className={`w-full rounded-xl border px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-black/10 ${props.className || ""}`}
    />
  );
}

const STATUS_STEPS = [
  { key: "submitted", label: "Diajukan" },
  { key: "admin", label: "Lolos Admin" },
  { key: "interview", label: "Menunggu/Proses Interview" },
  { key: "medical", label: "Lolos Medical" },
  { key: "visa", label: "Proses CoE/Visa" },
  { key: "depart", label: "Siap Berangkat" },
];

function Stepper({ currentKey }) {
  const idx = STATUS_STEPS.findIndex((s) => s.key === currentKey);
  return (
    <div className="flex flex-col gap-3">
      {STATUS_STEPS.map((s, i) => (
        <div key={s.key} className="flex items-center gap-3">
          <div className={`h-3 w-3 rounded-full border ${i <= idx ? "bg-green-600 border-green-600" : "bg-white border-gray-300"}`} />
          <div className={`text-sm ${i <= idx ? "text-gray-900" : "text-gray-400"}`}>{s.label}</div>
        </div>
      ))}
    </div>
  );
}

function Info({ label, value }) {
  return (
    <div>
      <div className="text-gray-500 text-xs">{label}</div>
      <div className="text-gray-800 text-sm">{String(value || "-")}</div>
    </div>
  );
}

function TagAdder({ k, form, update }) {
  const [v, setV] = useState("");
  const add = () => {
    const val = v.trim();
    if (!val) return;
    const arr = Array.from(new Set([...(form[k] || []), val]));
    update(k, arr);
    setV("");
  };
  const remove = (idx) => update(k, (form[k] || []).filter((_, i) => i !== idx));
  return (
    <div>
      <div className="flex gap-2">
        <TextInput value={v} onChange={(e) => setV(e.target.value)} placeholder="tulis dan klik Tambah" />
        <button type="button" className="rounded-xl border px-3 py-2 hover:bg-gray-50" onClick={add}>Tambah</button>
      </div>
      <div className="flex flex-wrap gap-2 mt-2">
        {(form[k] || []).map((item, idx) => (
          <span key={idx} className="inline-flex items-center gap-2 px-3 py-1 rounded-full border bg-gray-50 text-sm">
            {item}
            <button type="button" className="text-gray-500 hover:text-red-600" onClick={() => remove(idx)}>×</button>
          </span>
        ))}
      </div>
    </div>
  );
}

export default function ApplyPage() {
  const [sp] = useSearchParams();
  const jobId = sp.get("job");
  const tab = (sp.get("tab") || "").toLowerCase(); // profil|pendidikan|pengalaman|dokumen|tambahan|status

  const job = useMemo(() => {
    if (!jobId) return MOCK_JOBS[0];
    return MOCK_JOBS.find((j) => j.id === jobId) || MOCK_JOBS[0];
  }, [jobId]);

  // Load account profile
  const [account] = useState(() => {
    try { return JSON.parse(localStorage.getItem("mitraAccount") || "null"); } catch { return null; }
  });

  // Load application state
  const [apps, setApps] = useState(() => {
    try { return JSON.parse(localStorage.getItem("mitraApplications") || "{}"); } catch { return {}; }
  });

  const app = apps[job.id];
  const [isSubmitted, setIsSubmitted] = useState(!!app);
  const [statusKey, setStatusKey] = useState(app?.status || "submitted");

  // Form model – auto-fill dari profil, editable
  const init = () => {
    const p = account?.profil || {};
    const ident = p.identitas || {};
    const pend = p.pendidikan_kompetensi || {};
    const exp = p.pengalaman_aktivitas || {};
    const extra = p.catatan_tambahan || {};
    return {
      nama: ident.nama || "",
      nik: ident.nik || "",
      paspor: ident.paspor || "",
      tanggal_lahir: ident.tanggal_lahir || "",
      jenis_kelamin: ident.jenis_kelamin || "",
      alamat: ident.alamat || "",
      wa: ident?.kontak?.wa || "",
      email: ident?.kontak?.email || account?.akun?.email || "",
      status_perkawinan: ident.status_perkawinan || "",

      pendidikan_terakhir: pend.pendidikan_terakhir || "",
      jurusan: pend.jurusan || "",
      tahun_lulus: pend.tahun_lulus || "",
      sertifikasi: pend.sertifikasi || [],
      keahlian_teknis: pend.keahlian_teknis || [],
      keahlian_non_teknis: pend.keahlian_non_teknis || [],

      pengalaman_kerja: exp.pengalaman_kerja || "",
      pengalaman_magang: exp.pengalaman_magang || "",
      pengalaman_organisasi: exp.pengalaman_organisasi || "",
      kegiatan_sosial: exp.kegiatan_sosial || "",

      motivasi: extra.motivasi || "",
      kontak_darurat_nama: extra?.kontak_darurat?.nama || "",
      kontak_darurat_hubungan: extra?.kontak_darurat?.hubungan || "",
      kontak_darurat_hp: extra?.kontak_darurat?.hp || "",

      motivasi_spesifik: "",
      pertanyaan_employer: "",
    };
  };

  const [form, setForm] = useState(init());
  const [msg, setMsg] = useState("");
  const [tmpText, setTmpText] = useState("");

  const update = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const addToArray = (k, v) => {
    const val = (v || "").trim();
    if (!val) return;
    setForm((f) => ({ ...f, [k]: Array.from(new Set([...(f[k] || []), val])) }));
  };
  const removeFromArray = (k, idx) => {
    setForm((f) => ({ ...f, [k]: (f[k] || []).filter((_, i) => i !== idx) }));
  };

  // Refs untuk scroll ke section
  const refProfil = useRef(null);
  const refPendidikan = useRef(null);
  const refPengalaman = useRef(null);
  const refDokumen = useRef(null);
  const refTambahan = useRef(null);
  const refStatus = useRef(null);

  const scrollToTab = (name) => {
    const map = {
      profil: refProfil,
      pendidikan: refPendidikan,
      pengalaman: refPengalaman,
      dokumen: refDokumen,
      tambahan: refTambahan,
      status: refStatus,
    };
    const r = map[name]?.current;
    if (r) r.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  // Scroll otomatis bila ada ?tab=
  useEffect(() => {
    if (tab) scrollToTab(tab);
  }, [tab]);

  // Submit
  const submit = () => {
    const errs = [];
    if (!form.nama) errs.push("Nama wajib diisi");
    if (!/^\d{16}$/.test(form.nik || "")) errs.push("NIK harus 16 digit");
    if (!form.wa) errs.push("Nomor WA wajib diisi");
    if (!/.+@.+\..+/.test(form.email || "")) errs.push("Email tidak valid");
    if (errs.length) { setMsg(errs.join(" \n")); return; }

    const record = {
      jobId: job.id,
      jobTitle: job.title,
      submittedAt: new Date().toISOString(),
      status: "submitted",
      formSnapshot: form,
    };
    const next = { ...apps, [job.id]: record };
    setApps(next);
    localStorage.setItem("mitraApplications", JSON.stringify(next));
    setStatusKey("submitted");
    setIsSubmitted(true);
    setMsg("Lamaran dikirim. Anda dapat memantau status di halaman ini.");
  };

  // Admin demo advance
  const [showAdmin, setShowAdmin] = useState(false);
  const advance = () => {
    const i = STATUS_STEPS.findIndex((s) => s.key === statusKey);
    const nextKey = STATUS_STEPS[Math.min(i + 1, STATUS_STEPS.length - 1)].key;
    setStatusKey(nextKey);
    const next = { ...apps, [job.id]: { ...(apps[job.id] || {}), status: nextKey } };
    setApps(next);
    localStorage.setItem("mitraApplications", JSON.stringify(next));
  };

  const PillList = ({ k }) => (
    <div className="flex flex-wrap gap-2">
      {(form[k] || []).map((v, i) => (
        <span key={i} className="inline-flex items-center gap-2 px-3 py-1 rounded-full border bg-gray-50 text-sm">
          {v}
          <button type="button" className="text-gray-500 hover:text-red-600" onClick={() => removeFromArray(k, i)}>×</button>
        </span>
      ))}
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="max-w-5xl mx-auto p-6">
        {/* Header: Job summary */}
        <div className="bg-white rounded-2xl border shadow p-5 mb-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h1 className="text-2xl font-bold">Lamaran – {job.title}</h1>
              <p className="text-gray-600 text-sm mt-1">
                {job.employer} • {job.location} • {job.contractType}
              </p>
              <p className="text-xs text-gray-500 mt-1">Deadline: {job.deadline}</p>
              <p className="text-xs text-gray-500 mt-2">Data Anda otomatis terisi dari akun, bisa diedit bila perlu.</p>
            </div>
            <Link to="/jobs" className="text-sm underline text-gray-600 hover:text-gray-900">Kembali ke Katalog</Link>
          </div>
        </div>

        {/* Status view after submit */}
        {isSubmitted ? (
          <div className="grid md:grid-cols-3 gap-6">
            <div className="md:col-span-2">
              <Section title="Ringkasan Lamaran" subtitle="Anda telah mengirim lamaran untuk lowongan ini.">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                  <Info label="Nama" value={form.nama} />
                  <Info label="NIK" value={form.nik} />
                  <Info label="Nomor WA" value={form.wa} />
                  <Info label="Email" value={form.email} />
                  <Info label="Pendidikan" value={form.pendidikan_terakhir} />
                  <Info label="Jurusan" value={form.jurusan} />
                </div>
                <div className="mt-4">
                  <div className="text-xs text-gray-500">Dikirim: {new Date(apps[job.id]?.submittedAt || Date.now()).toLocaleString()}</div>
                </div>
              </Section>
            </div>
            <div>
              <Section title="Status Lamaran" innerRef={refStatus}>
                <Stepper currentKey={statusKey} />
                <div className="mt-4 text-xs text-gray-500">Perbarui info via WhatsApp resmi jika ada perubahan jadwal.</div>
                <button className="mt-3 text-xs text-gray-500 underline" onClick={() => setShowAdmin((v) => !v)}>
                  {showAdmin ? "Sembunyikan kontrol admin (demo)" : "Tampilkan kontrol admin (demo)"}
                </button>
                {showAdmin && (
                  <div className="mt-2 flex items-center gap-2">
                    <button onClick={advance} className="rounded-xl border px-3 py-2 hover:bg-gray-50 text-sm">Naikkan ke tahap berikutnya →</button>
                  </div>
                )}
              </Section>
            </div>
          </div>
        ) : (
          <>
            {/* Formulir Aplikasi (auto-filled & editable) */}
            <Section title="Data Pribadi" subtitle="Data terisi otomatis dari akun Anda. Silakan perbarui jika ada perubahan." innerRef={refProfil}>
              <div className="grid md:grid-cols-2 gap-4">
                <Field label="Nama Lengkap" required>
                  <TextInput value={form.nama} onChange={(e) => update("nama", e.target.value)} />
                </Field>
                <Field label="NIK" required>
                  <TextInput
                    inputMode="numeric"
                    pattern="\\d*"
                    maxLength={16}
                    value={form.nik}
                    onChange={(e) => update("nik", e.target.value.replace(/[^0-9]/g, ""))}
                  />
                </Field>
                <Field label="Nomor Paspor (jika ada)">
                  <TextInput value={form.paspor} onChange={(e) => update("paspor", e.target.value)} />
                </Field>
                <Field label="Tanggal Lahir">
                  <TextInput type="date" value={form.tanggal_lahir} onChange={(e) => update("tanggal_lahir", e.target.value)} />
                </Field>
                <Field label="Jenis Kelamin">
                  <Select value={form.jenis_kelamin} onChange={(e) => update("jenis_kelamin", e.target.value)}>
                    <option value="">Pilih...</option>
                    <option value="Laki-laki">Laki-laki</option>
                    <option value="Perempuan">Perempuan</option>
                    <option value="Lainnya">Lainnya</option>
                  </Select>
                </Field>
                <Field label="Status Perkawinan">
                  <Select value={form.status_perkawinan} onChange={(e) => update("status_perkawinan", e.target.value)}>
                    <option value="">Pilih...</option>
                    <option value="Belum menikah">Belum menikah</option>
                    <option value="Menikah">Menikah</option>
                    <option value="Cerai">Cerai</option>
                  </Select>
                </Field>
              </div>
              <Field label="Alamat Domisili">
                <TextArea value={form.alamat} onChange={(e) => update("alamat", e.target.value)} />
              </Field>
              <div className="grid md:grid-cols-2 gap-4">
                <Field label="Nomor Telepon (WA)" required>
                  <TextInput value={form.wa} onChange={(e) => update("wa", e.target.value)} />
                </Field>
                <Field label="Email" required>
                  <TextInput type="email" value={form.email} onChange={(e) => update("email", e.target.value)} />
                </Field>
              </div>
              <div className="flex items-center gap-3">
                <button type="button" onClick={saveProfileBack} className="rounded-xl border px-4 py-2 hover:bg-gray-50 text-sm">
                  Simpan perubahan ke Profil Akun
                </button>
              </div>
            </Section>

            <Section title="Pendidikan & Kompetensi" innerRef={refPendidikan}>
              <div className="grid md:grid-cols-3 gap-4">
                <Field label="Pendidikan Terakhir">
                  <Select value={form.pendidikan_terakhir} onChange={(e) => update("pendidikan_terakhir", e.target.value)}>
                    <option value="">Pilih...</option>
                    <option value="SMP">SMP</option>
                    <option value="SMA/SMK">SMA/SMK</option>
                    <option value="D1">D1</option>
                    <option value="D2">D2</option>
                    <option value="D3">D3</option>
                    <option value="D4/S1">D4/S1</option>
                    <option value="S2">S2</option>
                  </Select>
                </Field>
                <Field label="Jurusan / Bidang Studi">
                  <TextInput value={form.jurusan} onChange={(e) => update("jurusan", e.target.value)} />
                </Field>
                <Field label="Tahun Lulus">
                  <TextInput
                    inputMode="numeric"
                    pattern="\\d*"
                    maxLength={4}
                    placeholder="YYYY"
                    value={form.tahun_lulus}
                    onChange={(e) => update("tahun_lulus", e.target.value.replace(/[^0-9]/g, ""))}
                  />
                </Field>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <div className="text-sm font-medium text-gray-700 mb-2">Sertifikasi</div>
                  <div className="flex gap-2 mb-2">
                    <TextInput value={tmpText} onChange={(e) => setTmpText(e.target.value)} placeholder="Misal: JLPT N4" />
                    <button type="button" className="rounded-xl border px-3 py-2 hover:bg-gray-50" onClick={() => { addToArray("sertifikasi", tmpText); setTmpText(""); }}>Tambah</button>
                  </div>
                  <PillList k="sertifikasi" />
                </div>
                <div className="grid grid-cols-1 gap-6">
                  <div>
                    <div className="text-sm font-medium text-gray-700 mb-2">Keahlian Teknis</div>
                    <TagAdder k="keahlian_teknis" form={form} update={update} />
                  </div>
                  <div>
                    <div className="text-sm font-medium text-gray-700 mb-2">Keahlian Non-Teknis</div>
                    <TagAdder k="keahlian_non_teknis" form={form} update={update} />
                  </div>
                </div>
              </div>
            </Section>

            <Section title="Pengalaman & Aktivitas" innerRef={refPengalaman}>
              <Field label="Pengalaman Kerja (nama perusahaan, posisi, periode, tugas utama)">
                <TextArea value={form.pengalaman_kerja} onChange={(e) => update("pengalaman_kerja", e.target.value)} placeholder="Contoh: PT ABC – Operator Produksi (2022–2024). Tugas: operasikan mesin, quality check, laporan harian." />
              </Field>
              <div className="grid md:grid-cols-2 gap-4">
                <Field label="Pengalaman Magang / Freelance (jika ada)">
                  <TextArea value={form.pengalaman_magang} onChange={(e) => update("pengalaman_magang", e.target.value)} />
                </Field>
                <Field label="Pengalaman Organisasi (nama organisasi, jabatan, periode, kegiatan utama)">
                  <TextArea value={form.pengalaman_organisasi} onChange={(e) => update("pengalaman_organisasi", e.target.value)} />
                </Field>
              </div>
              <Field label="Kegiatan Sosial / Volunteer (jika ada)">
                <TextArea value={form.kegiatan_sosial} onChange={(e) => update("kegiatan_sosial", e.target.value)} />
              </Field>
            </Section>

            <Section title="Dokumen (ringkas)" innerRef={refDokumen}>
              <p className="text-sm text-gray-600 mb-3">Dokumen yang sudah Anda unggah di akun akan digunakan. Jika ada tambahan khusus untuk lowongan ini, unggah melalui menu akun. (Demo ini tidak mengunggah berkas.)</p>
              <ul className="text-sm text-gray-700 list-disc pl-5">
                <li>KTP, KK, Paspor (jika ada), Ijazah, SKCK (opsional), Sertifikat (opsional).</li>
              </ul>
            </Section>

            <Section title="Tambahan untuk Lowongan Ini" innerRef={refTambahan}>
              <Field label="Motivasi khusus untuk lowongan ini (singkat)">
                <TextArea value={form.motivasi_spesifik} onChange={(e) => update("motivasi_spesifik", e.target.value)} />
              </Field>
              <Field label="Pertanyaan untuk employer (opsional)">
                <TextArea value={form.pertanyaan_employer} onChange={(e) => update("pertanyaan_employer", e.target.value)} />
              </Field>
            </Section>

            {msg && (
              <div className={`whitespace-pre-wrap rounded-xl border p-4 ${msg.includes("berhasil") || msg.includes("dikirim") ? "border-green-200 bg-green-50 text-green-700" : "border-red-200 bg-red-50 text-red-700"}`}>{msg}</div>
            )}

            {/* Review & Submit */}
            <div className="flex items-center justify-between sticky bottom-0 bg-gray-100 py-4">
              <button type="button" onClick={saveProfileBack} className="rounded-xl border px-4 py-2 hover:bg-gray-50">Simpan ke Profil Akun</button>
              <button type="button" onClick={submit} className="rounded-xl bg-black text-white px-5 py-2 hover:opacity-90">Kirim Lamaran</button>
            </div>
          </>
        )}
      </div>
    </div>
  );

  // --- helper di bawah (biar tetap di file yang sama seperti punyamu) ---

  function saveProfileBack() {
    try {
      const current = JSON.parse(localStorage.getItem("mitraAccount") || "null") || {};
      const next = {
        ...current,
        profil: {
          identitas: {
            nama: form.nama,
            nik: form.nik,
            paspor: form.paspor,
            tanggal_lahir: form.tanggal_lahir,
            jenis_kelamin: form.jenis_kelamin,
            alamat: form.alamat,
            kontak: { wa: form.wa, email: form.email },
            status_perkawinan: form.status_perkawinan,
          },
          pendidikan_kompetensi: {
            pendidikan_terakhir: form.pendidikan_terakhir,
            jurusan: form.jurusan,
            tahun_lulus: form.tahun_lulus,
            sertifikasi: form.sertifikasi,
            keahlian_teknis: form.keahlian_teknis,
            keahlian_non_teknis: form.keahlian_non_teknis,
          },
          pengalaman_aktivitas: {
            pengalaman_kerja: form.pengalaman_kerja,
            pengalaman_magang: form.pengalaman_magang,
            pengalaman_organisasi: form.pengalaman_organisasi,
            kegiatan_sosial: form.kegiatan_sosial,
          },
          catatan_tambahan: {
            motivasi: form.motivasi,
            kontak_darurat: {
              nama: form.kontak_darurat_nama,
              hubungan: form.kontak_darurat_hubungan,
              hp: form.kontak_darurat_hp,
            },
          },
        },
      };
      localStorage.setItem("mitraAccount", JSON.stringify(next));
      setMsg("Profil akun berhasil diperbarui dari formulir ini.");
    } catch {
      setMsg("Gagal menyimpan ke profil.");
    }
  }
}
