import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getJobs as getJobsFromStorage } from "../../services/jobs";

/** ---------- UI kecil ---------- */
function Pill({ children }) {
  return (
    <span className="inline-block rounded-full border border-gray-300 bg-white px-3 py-1 text-xs text-gray-800 shadow-sm hover:bg-gray-50 transition">
      {children}
    </span>
  );
}

function Tile({ to, icon, label, sub }) {
  return (
    <Link
      to={to}
      className="group focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-2xl"
      aria-label={`${label} – ${sub}`}
    >
      <div className="h-full rounded-2xl border border-gray-200 bg-white p-4 md:p-5 shadow-sm ring-1 ring-black/5 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:shadow-md">
        <div className="flex items-center gap-3">
          <div className="text-2xl md:text-3xl" aria-hidden>{icon}</div>
          <div>
            <div className="font-semibold text-gray-900">{label}</div>
            <div className="text-[11px] md:text-xs text-gray-600">{sub}</div>
          </div>
        </div>
      </div>
    </Link>
  );
}

function Section({ title, children, action }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-200 ring-1 ring-black/5 shadow-sm">
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200 bg-gray-50 rounded-t-2xl">
        <h2 className="font-semibold text-gray-900">{title}</h2>
        {action}
      </div>
      <div className="p-4 text-gray-800">{children}</div>
    </div>
  );
}

function Stat({ value, label }) {
  return (
    <div className="rounded-2xl border border-gray-200 ring-1 ring-black/5 p-4 hover:shadow-sm transition">
      <div className="text-2xl font-extrabold tracking-tight text-gray-900">{value}</div>
      <div className="text-xs text-gray-600">{label}</div>
    </div>
  );
}

/** ---------- Komponen Landing ---------- */
export default function Landing() {
  const navigate = useNavigate();

  /** Ambil 2 lowongan terbaru dari storage (fallback seed) */
  const [allJobs, setAllJobs] = useState([]);
  const [q, setQ] = useState("");

  useEffect(() => {
    const storage = getJobsFromStorage() || [];
    if (storage.length) {
      setAllJobs(storage);
    } else {
      // seed contoh agar layout tidak kosong saat awal
      setAllJobs([
        {
          id: "AGRI-JPN-2025-001",
          title: "Pekerja Agrikultur Jepang",
          employer: "GreenFarm Co., Ltd.",
          location: "Hokkaido, Jepang",
          contractType: "SSW",
          deadline: "2025-10-15",
          highlight: "Gaji mulai Rp18jt • Akomodasi",
          createdAt: "2025-09-01T00:00:00.000Z",
          status: "open",
        },
        {
          id: "CARE-JPN-2025-002",
          title: "Caregiver – Lansia",
          employer: "Hikari Care Network",
          location: "Saitama, Jepang",
          contractType: "SSW",
          deadline: "2025-11-01",
          highlight: "Zero-cost • Training disediakan",
          createdAt: "2025-09-05T00:00:00.000Z",
          status: "open",
        },
      ]);
    }
  }, []);

  const latestTwo = useMemo(() => {
    const list = [...allJobs];
    list.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
    return list.slice(0, 2);
  }, [allJobs]);

  const onSearch = (e) => {
    e.preventDefault();
    // sederhana: arahkan ke /jobs (bisa ditambah query param di masa depan)
    navigate("/jobs");
  };

  return (
    <div className="min-h-[100vh] relative">
      {/* Background dekoratif */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-br from-blue-900 via-blue-700/50 to-yellow-100" />
      <div className="absolute -top-24 -right-24 -z-10 h-72 w-72 rounded-full bg-white/10 blur-3xl" />
      <div className="absolute top-1/3 -left-24 -z-10 h-72 w-72 rounded-full bg-yellow-300/20 blur-3xl" />

      <div className="max-w-7xl mx-auto px-4 py-10 md:py-12">
        {/* HERO */}
        <div className="mb-6 md:mb-10">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
            <div className="text-slate-900">
              <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">
                MITRA – Talenta Nusantara
              </h1>
              <p className="text-sm text-slate-700 mt-1">
                Jembatan talenta Indonesia ke peluang global. Mulai dari sini.
              </p>
            </div>

            {/* Quick CTA */}
            <div className="flex gap-2">
              <Link
                to="/jobs"
                className="rounded-xl bg-blue-600 text-white px-4 py-2 text-sm font-semibold shadow-sm hover:bg-blue-700"
              >
                Telusuri Lowongan
              </Link>
              <Link
                to="/refer/submit-job"
                className="rounded-xl border border-blue-600 text-blue-700 px-4 py-2 text-sm font-semibold hover:bg-blue-50"
              >
                Submit Job (Diaspora)
              </Link>
            </div>
          </div>

          {/* Search bar (dummy redirect ke /jobs) */}
          <form onSubmit={onSearch} className="mt-4 md:mt-6">
            <div className="flex items-center gap-2 max-w-2xl">
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Cari posisi, lokasi, perusahaan…"
                className="flex-1 rounded-xl border border-gray-300 bg-white text-gray-900 placeholder:text-gray-500 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-200"
              />
              <button
                type="submit"
                className="rounded-xl bg-yellow-400 text-gray-900 px-4 py-2 text-sm font-semibold shadow-sm hover:bg-yellow-300"
              >
                Cari
              </button>
            </div>
          </form>
        </div>

        {/* QUICK ACTIONS */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4 mb-6 md:mb-8">
          <Tile to="/jobs" icon="🧾" label="Katalog Lowongan" sub="Cari & filter job, lihat detail" />
          <Tile to="/dashboard" icon="📊" label="Dashboard CPMI" sub="Profil, status lamaran, dokumen" />
          <Tile to="/employer" icon="💼" label="Employer Panel" sub="Tambah & kelola lowongan" />
          <Tile to="/refer/submit-job" icon="🤝" label="Referral (Diaspora)" sub="Kirim job lead & dapat kode" />
        </div>

        {/* LAYOUT 2 KOLOM */}
        <div className="grid lg:grid-cols-3 gap-4 md:gap-6">
          {/* KIRI: Profil / About */}
          <div className="lg:col-span-1 space-y-4 md:space-y-6">
            {/* About card with hover-reveal */}
            <div className="group relative overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm ring-1 ring-black/5 transition-shadow hover:shadow-md">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-600/5 to-yellow-500/5 pointer-events-none" />
              <div className="p-5 text-gray-800">
                <h2 className="font-semibold mb-2 text-gray-900">Talenta Nusantara</h2>
                <p className="text-sm text-gray-700">
                  Jembatan talenta Indonesia ke peluang global. Fokus sektor: Agrikultur, Caregiving, Manufaktur.
                </p>

                {/* hover: muncul badges */}
                <div className="mt-4 flex flex-wrap gap-2 opacity-95 group-hover:opacity-100 transition">
                  <Pill>Zero-Cost Placement</Pill>
                  <Pill>Pelatihan Terstruktur</Pill>
                  <Pill>Monitoring End-to-End</Pill>
                </div>

                {/* klik: accordion sederhana */}
                <details className="mt-4">
                  <summary className="cursor-pointer text-sm font-medium select-none text-gray-900">
                    Lihat layanan & keunggulan
                  </summary>
                  <div className="mt-3 grid grid-cols-1 gap-2 text-sm">
                    <div className="rounded-xl border border-gray-200 p-3 hover:bg-gray-50 transition">
                      <div className="font-medium text-gray-900">Screening & Matching</div>
                      <div className="text-gray-600 text-xs">AI-assisted matching berdasarkan skill & bahasa.</div>
                    </div>
                    <div className="rounded-xl border border-gray-200 p-3 hover:bg-gray-50 transition">
                      <div className="font-medium text-gray-900">Training & Language</div>
                      <div className="text-gray-600 text-xs">JLPT N5/N4, budaya kerja Jepang, safety.</div>
                    </div>
                    <div className="rounded-xl border border-gray-200 p-3 hover:bg-gray-50 transition">
                      <div className="font-medium text-gray-900">Legal & Departure</div>
                      <div className="text-gray-600 text-xs">BP2MI, CoE/Visa, flight & penempatan.</div>
                    </div>
                  </div>
                </details>
              </div>
            </div>

            {/* Small stats */}
            <Section title="Stat singkat">
              <div className="grid grid-cols-3 gap-3 text-center">
                <Stat value="10+" label="Mitra Employer" />
                <Stat value="500+" label="CPMI Terverifikasi" />
                <Stat value="6" label="Negara Tujuan" />
              </div>
            </Section>

            {/* Info interaktif kecil */}
            <Section title="Kenapa pilih kami?">
              <ul className="text-sm text-gray-800 space-y-2">
                <li className="group">
                  ✅ <b>Transparan biaya</b>
                  <span className="ml-1 text-gray-600 group-hover:text-gray-800 transition">
                    – breakdown jelas dari awal.
                  </span>
                </li>
                <li className="group">
                  ✅ <b>Pelatihan siap kerja</b>
                  <span className="ml-1 text-gray-600 group-hover:text-gray-800 transition">
                    – kurikulum sesuai employer.
                  </span>
                </li>
                <li className="group">
                  ✅ <b>Support pasca-penempatan</b>
                  <span className="ml-1 text-gray-600 group-hover:text-gray-800 transition">
                    – monitoring & hotline.
                  </span>
                </li>
              </ul>
            </Section>
          </div>

          {/* KANAN (2 kolom): Job list – scrollable seperti JobStreet */}
          <div className="lg:col-span-2 space-y-4 md:space-y-6">
            <Section
              title="Lowongan Terbaru"
              action={<Link to="/jobs" className="text-sm underline text-blue-700 hover:text-blue-800">Lihat semua</Link>}
            >
              <div className="max-h-[60vh] overflow-y-auto pr-1">
                {latestTwo.length === 0 ? (
                  <div className="text-sm text-gray-800">
                    Belum ada lowongan. Employer bisa menambah dari{" "}
                    <Link to="/employer" className="underline text-blue-700 hover:text-blue-800">panel employer</Link>.
                  </div>
                ) : (
                  <div className="grid gap-3">
                    {latestTwo.map((j) => (
                      <Link
                        key={j.id}
                        to={`/jobs/${j.id}`}
                        className="group rounded-2xl border border-gray-200 bg-white p-4 ring-1 ring-black/5 hover:bg-gray-50 transition flex items-start justify-between gap-4"
                      >
                        <div className="min-w-0">
                          <div className="font-medium text-gray-900 truncate group-hover:underline">{j.title}</div>
                          <div className="text-sm text-gray-700 truncate">
                            {j.employer} • {j.location} • {j.contractType}
                          </div>
                          <div className="text-xs text-gray-600 mt-1">
                            {(j.status === "open" ? "🟢 Dibuka" : j.status === "full" ? "🟡 Penuh" : "🔴 Ditutup")}
                            {j.deadline ? ` • Deadline ${j.deadline}` : ""}
                          </div>
                          {j.highlight && (
                            <div className="text-[11px] text-gray-800 mt-1">{j.highlight}</div>
                          )}
                        </div>
                        <div className="shrink-0">
                          <span className="inline-flex items-center rounded-xl border border-gray-300 px-3 py-1 text-xs bg-gray-50 text-gray-800 group-hover:bg-blue-600 group-hover:text-white transition">
                            Lihat Detail →
                          </span>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </Section>

            {/* Tips bar bawah */}
            <div className="bg-white rounded-2xl p-4 border border-gray-200 ring-1 ring-black/5">
              <div className="text-sm text-gray-800">
                <b>Tips:</b> Simpan profil & dokumen kamu dulu di menu{" "}
                <Link to="/dashboard" className="underline text-blue-700 hover:text-blue-800">Dashboard</Link>, supaya apply ke banyak lowongan bisa 1-klik.
              </div>
            </div>
          </div>
        </div>

        {/* Footer mini */}
        <div className="mt-10 text-center text-xs text-gray-600">
          © {new Date().getFullYear()} Talenta Nusantara • All rights reserved
        </div>
      </div>
    </div>
  );
}
