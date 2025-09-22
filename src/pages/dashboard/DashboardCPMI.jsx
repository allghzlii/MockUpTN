import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";

/** UI kecil */
function ProgressBar({ value = 0 }) {
  return (
    <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
      <div className="bg-blue-600 h-3" style={{ width: `${value}%` }} />
    </div>
  );
}

function Stepper({ current }) {
  const steps = ["Administrasi", "Interview", "Medical", "Visa", "Berangkat"];
  const idx = steps.indexOf(current);
  return (
    <div className="flex gap-2 items-center text-xs">
      {steps.map((s, i) => (
        <div key={s} className="flex items-center gap-1">
          <div className={`h-3 w-3 rounded-full border ${i <= idx ? "bg-green-600 border-green-600" : "bg-white border-gray-300"}`} />
          <span className={i <= idx ? "text-gray-800" : "text-gray-400"}>{s}</span>
          {i < steps.length - 1 && <span className="text-gray-400">→</span>}
        </div>
      ))}
    </div>
  );
}

function Card({ title, children, action }) {
  return (
    <div className="bg-white rounded-2xl border shadow p-5">
      <div className="flex justify-between items-center mb-3">
        <h2 className="text-lg font-semibold">{title}</h2>
        {action}
      </div>
      {children}
    </div>
  );
}

/** Badge status dokumen */
function DocBadge({ status }) {
  const map = {
    "✅ Valid": "bg-green-50 text-green-700 border-green-200",
    "⚠️ Perlu Revisi": "bg-yellow-50 text-yellow-700 border-yellow-200",
    "❌ Belum Upload": "bg-red-50 text-red-700 border-red-200",
  };
  return <span className={`inline-block rounded-full border px-2 py-0.5 text-xs ${map[status] || "bg-gray-50 text-gray-700 border-gray-200"}`}>{status}</span>;
}

export default function DashboardCPMI() {
  // (opsional) coba ambil nama & foto dari localStorage session
  const [profile, setProfile] = useState({
    nama: "Budi Santoso",
    foto: "https://via.placeholder.com/80",
    kelengkapan: 85,
  });

  useEffect(() => {
    try {
      const session = JSON.parse(localStorage.getItem("mitra_auth"));
      const akun = JSON.parse(localStorage.getItem("mitraAccount"));
      setProfile((p) => ({
        ...p,
        nama: session?.name || akun?.profil?.identitas?.nama || p.nama,
        foto: akun?.profil?.identitas?.foto_url || p.foto,
      }));
    } catch {}
  }, []);

  const [activeApps] = useState([
    { id: "AGRI-JPN-2025-001", title: "Pekerja Agrikultur Jepang", employer: "GreenFarm Co., Ltd.", lokasi: "Hokkaido, Jepang", status: "Interview" },
    { id: "CARE-JPN-2025-002", title: "Caregiver – Lansia", employer: "Hikari Care Network", lokasi: "Saitama, Jepang", status: "Administrasi" },
  ]);

  const [history] = useState([
    { id: "FOOD-JPN-2024-007", title: "Operator Produksi – Food Processing", employer: "Nippon Foods", lokasi: "Osaka, Jepang", final: "Tidak Lolos Interview" },
    { id: "FISH-JPN-2024-003", title: "Nelayan – Perikanan", employer: "Seafood Corp.", lokasi: "Fukuoka, Jepang", final: "Diterima (Berangkat Juli 2024)" },
  ]);

  const [notifikasi] = useState([
    { id: 1, text: "Panggilan Interview Agrikultur – 25 Sep 2025 (Zoom link tersedia)" },
    { id: 2, text: "Deadline upload SKCK sebelum 10 Okt 2025" },
    { id: 3, text: "Batch Caregiver dijadwalkan berangkat Des 2025" },
  ]);

  const [dokumen] = useState([
    { nama: "KTP", status: "✅ Valid" },
    { nama: "Paspor", status: "⚠️ Perlu Revisi" },
    { nama: "Ijazah", status: "✅ Valid" },
    { nama: "SKCK", status: "❌ Belum Upload" },
  ]);

  const [jadwal] = useState([
    { tanggal: "2025-09-25", kegiatan: "Interview Agrikultur (Zoom)" },
    { tanggal: "2025-10-05", kegiatan: "Pelatihan Budaya Jepang" },
    { tanggal: "2025-10-20", kegiatan: "Medical Check-up" },
  ]);

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-6xl mx-auto grid gap-6">
        {/* 1) Profil Singkat */}
        <Card
          title="Profil Singkat"
          action={<Link to="/account?tab=profil" className="text-sm underline">Edit Profil</Link>}
        >
          <div className="flex items-center gap-4">
            <img src={profile.foto} alt="foto" className="h-16 w-16 rounded-full object-cover" />
            <div className="flex-1">
              <div className="font-semibold text-lg">{profile.nama}</div>
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <ProgressBar value={profile.kelengkapan} />
                <span>{profile.kelengkapan}%</span>
              </div>
              <Link to="/account?tab=dokumen" className="text-xs underline text-blue-600 mt-1 inline-block">
                Lengkapi Dokumen
              </Link>
            </div>
          </div>
        </Card>

        {/* 2) Status Lamaran Aktif */}
        <Card title="Status Lamaran Aktif">
          {activeApps.length === 0 ? (
            <div className="text-sm text-gray-600">
              Belum ada lamaran aktif. <Link to="/jobs" className="underline text-blue-600">Cari lowongan</Link> untuk mulai melamar.
            </div>
          ) : (
            <div className="space-y-4">
              {activeApps.map((app) => (
                <div key={app.id} className="p-4 border rounded-xl">
                  <div className="font-medium">{app.title}</div>
                  <div className="text-sm text-gray-600">{app.employer} • {app.lokasi}</div>
                  <div className="mt-2"><Stepper current={app.status} /></div>
                  <div className="mt-2 flex gap-3">
                    <Link to={`/jobs/${app.id}`} className="text-xs underline text-blue-600">Lihat Detail</Link>
                    <Link to={`/apply?job=${app.id}`} className="text-xs underline text-blue-600">Lanjutkan Apply</Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* 3) Riwayat Lamaran */}
        <Card title="Riwayat Lamaran">
          {history.length === 0 ? (
            <div className="text-sm text-gray-600">Belum ada riwayat lamaran.</div>
          ) : (
            <ul className="list-disc pl-5 text-sm text-gray-700 space-y-1">
              {history.map((h) => (
                <li key={h.id}>
                  <Link to={`/jobs/${h.id}`} className="underline">{h.title}</Link> – {h.employer} ({h.lokasi}) → <b>{h.final}</b>
                </li>
              ))}
            </ul>
          )}
        </Card>

        {/* 4) Notifikasi Penting */}
        <Card title="Notifikasi Penting" action={<Link to="/dashboard" className="text-sm underline">Refresh</Link>}>
          {notifikasi.length === 0 ? (
            <div className="text-sm text-gray-600">Belum ada notifikasi.</div>
          ) : (
            <ul className="list-disc pl-5 text-sm text-gray-700 space-y-1">
              {notifikasi.map((n) => (<li key={n.id}>{n.text}</li>))}
            </ul>
          )}
        </Card>

        {/* 5) Dokumen & Sertifikat */}
        <Card title="Dokumen & Sertifikat" action={<Link to="/account?tab=dokumen" className="text-sm underline">Upload Baru</Link>}>
          {dokumen.length === 0 ? (
            <div className="text-sm text-gray-600">Belum ada dokumen diunggah.</div>
          ) : (
            <ul className="text-sm text-gray-700 space-y-2">
              {dokumen.map((d, i) => (
                <li key={i} className="flex items-center justify-between">
                  <span>{d.nama}</span>
                  <DocBadge status={d.status} />
                </li>
              ))}
            </ul>
          )}
        </Card>

        {/* 6) Informasi & Jadwal */}
        <Card title="Informasi & Jadwal">
          {jadwal.length === 0 ? (
            <div className="text-sm text-gray-600">Tidak ada jadwal.</div>
          ) : (
            <ul className="text-sm text-gray-700 space-y-1">
              {jadwal.map((j, i) => (
                <li key={i}><span className="font-medium">{j.tanggal}</span>: {j.kegiatan}</li>
              ))}
            </ul>
          )}
          <div className="mt-3 text-xs text-gray-500">
            Update berita: Regulasi BP2MI terbaru tentang SSW diumumkan.
          </div>
        </Card>

        {/* 7) Aksi Cepat */}
        <Card title="Aksi Cepat">
          <div className="flex flex-wrap gap-3 text-sm">
            <Link to="/jobs" className="rounded-xl border px-3 py-2 hover:bg-gray-50">Apply Lowongan Baru</Link>
            <button className="rounded-xl border px-3 py-2 hover:bg-gray-50">Unduh CV versi MITRA</button>
            <a href="https://wa.me/6281296687788" target="_blank" rel="noreferrer" className="rounded-xl border px-3 py-2 hover:bg-gray-50">
              Hubungi Admin
            </a>
          </div>
        </Card>
      </div>
    </div>
  );
}
