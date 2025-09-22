// src/pages/refer/ReferDashboard.jsx
import { useMemo, useState } from "react";
import { useSearchParams, useNavigate, Link } from "react-router-dom";
import { getLeadsByCode } from "../../services/referral";

function Stepper({ status }) {
  const steps = ["Received","Screening","Contacted HR","Validating","Job Order","Recruitment","Placement","Paid"];
  const idx = Math.max(0, steps.indexOf(status));
  return (
    <div className="flex flex-wrap gap-2 text-xs">
      {steps.map((s, i) => (
        <span
          key={s}
          className={`rounded-full border px-2 py-0.5 ${i <= idx ? "bg-blue-600 text-white border-blue-600" : "bg-white"}`}
        >
          {s}
        </span>
      ))}
    </div>
  );
}

export default function ReferDashboard() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const initialCode = params.get("code") || "";
  const [codeInput, setCodeInput] = useState(initialCode);

  const leads = useMemo(() => {
    if (!initialCode) return [];
    const list = getLeadsByCode(initialCode);
    // terbaru duluan
    return Array.isArray(list) ? list.sort((a,b)=> new Date(b.createdAt)-new Date(a.createdAt)) : [];
  }, [initialCode]);

  const total = leads.length;
  const latest = leads[0];

  return (
    <div className="min-h-[80vh] bg-gray-50 py-6">
      <div className="max-w-5xl mx-auto px-4">
        <div className="mb-4">
          <h1 className="text-2xl md:text-3xl font-bold">Referral Dashboard</h1>
          <p className="text-sm text-gray-600">
            Lihat status lead yang dikirim menggunakan <b>Referral Code</b>.
          </p>
        </div>

        {/* Input kode bila tidak ada / ingin ganti */}
        <div className="bg-white rounded-2xl border shadow-sm p-4 mb-4">
          <div className="flex flex-wrap items-center gap-2">
            <input
              value={codeInput}
              onChange={(e)=>setCodeInput(e.target.value)}
              className="border rounded-xl px-3 py-2 w-64"
              placeholder="Masukkan Referral Code, mis. TN-JP-TOKYO-ABCDE"
            />
            <button
              className="rounded-xl bg-blue-600 text-white px-4 py-2"
              onClick={()=> codeInput && navigate(`/refer/dashboard?code=${encodeURIComponent(codeInput)}`)}
            >
              Lihat
            </button>
            <Link to="/employer" className="rounded-xl border px-4 py-2">Kirim Lead Baru</Link>
          </div>
        </div>

        {!initialCode ? (
          <div className="text-sm text-gray-700">
            Masukkan kode referral Anda untuk melihat dashboard.
          </div>
        ) : total === 0 ? (
          <div className="bg-white rounded-2xl border shadow-sm p-6">
            <div className="text-sm text-gray-700">
              Tidak ditemukan lead untuk kode <b className="font-mono">{initialCode}</b>.
            </div>
            <div className="text-sm text-gray-600 mt-2">
              Pastikan Anda sudah submit lewat halaman <Link to="/employer" className="underline">Daftarkan Lowongan (Diaspora Tokyo)</Link>.
            </div>
          </div>
        ) : (
          <>
            {/* Ringkasan */}
            <div className="bg-white rounded-2xl border shadow-sm p-6 mb-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-xs text-gray-500">Referral Code</div>
                  <div className="text-lg font-mono">{initialCode}</div>
                </div>
                <div>
                  <div className="text-xs text-gray-500">Total Lead</div>
                  <div className="text-lg font-semibold">{total}</div>
                </div>
                <div className="max-w-[60%]">
                  <div className="text-xs text-gray-500">Status Terbaru</div>
                  <div className="mt-1"><Stepper status={latest?.status || "Received"} /></div>
                </div>
              </div>
            </div>

            {/* Daftar lead */}
            <div className="bg-white rounded-2xl border shadow-sm">
              <div className="px-4 py-3 border-b font-semibold">Lead Anda</div>
              <div className="divide-y">
                {leads.map((l) => {
                  const p = l.payload?.job || {};
                  return (
                    <div key={l.id} className="p-4">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="font-medium truncate">{p.posisi || "Posisi"}</div>
                          <div className="text-sm text-gray-600 truncate">
                            {p.perusahaan || "Perusahaan"} • {p.lokasi || "-"}
                          </div>
                          <div className="text-xs text-gray-500 mt-1">
                            Dibuat: {new Date(l.createdAt).toLocaleString()}
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-xs text-gray-500">Status</div>
                          <div className="mt-1"><Stepper status={l.status} /></div>
                        </div>
                      </div>

                      {/* Dokumen ringkas */}
                      <div className="mt-3 text-xs text-gray-700">
                        Dokumen: {l?.payload?.docs?.length || 0} file
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
