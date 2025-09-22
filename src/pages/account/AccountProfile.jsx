// src/pages/account/AccountProfile.jsx
import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";

function Section({ title, children, innerRef, subtitle }) {
  return (
    <div ref={innerRef} className="bg-white rounded-2xl border p-6 mb-6">
      <div className="mb-3">
        <h2 className="text-lg font-semibold">{title}</h2>
        {subtitle && <p className="text-sm text-gray-600 mt-1">{subtitle}</p>}
      </div>
      {children}
    </div>
  );
}
function Field({ label, children, required }) {
  return (
    <label className="block mb-4">
      <span className="block text-sm font-medium text-gray-700">
        {label} {required && <span className="text-red-500">*</span>}
      </span>
      <div className="mt-1">{children}</div>
    </label>
  );
}
const Input = (p) => <input {...p} className={`w-full rounded-xl border px-3 py-2 ${p.className || ""}`} />;
const TextArea = (p) => <textarea {...p} className={`w-full rounded-xl border px-3 py-2 min-h-[80px] ${p.className || ""}`} />;
const Select = (p) => <select {...p} className={`w-full rounded-xl border px-3 py-2 bg-white ${p.className || ""}`} />;

export default function AccountProfile() {
  const [sp, setSp] = useSearchParams();
  const tab = (sp.get("tab") || "profil").toLowerCase();

  // load & init
  const [acc, setAcc] = useState(() => {
    try { return JSON.parse(localStorage.getItem("mitraAccount") || "null") || {}; }
    catch { return {}; }
  });

  const profil = useMemo(() => acc.profil || {}, [acc]);

  const [f, setF] = useState({
    nama: profil?.identitas?.nama || "",
    nik: profil?.identitas?.nik || "",
    email: profil?.identitas?.kontak?.email || "",
    // dsb...
  });

  const set = (k, v) => setF((s) => ({ ...s, [k]: v }));

  // pendidikan & pengalaman → array
  const [pendidikan, setPendidikan] = useState(profil.pendidikan || []);
  const [pengalaman, setPengalaman] = useState(profil.pengalaman || []);

  // dokumen (upload file → hanya simpan filename/base64 dulu)
  const [dok, setDok] = useState(profil.dokumen || {});

  // refs untuk scroll tab
  const refProfil = useRef(null);
  const refPendidikan = useRef(null);
  const refPengalaman = useRef(null);
  const refDokumen = useRef(null);

  useEffect(() => {
    const map = { profil: refProfil, pendidikan: refPendidikan, pengalaman: refPengalaman, dokumen: refDokumen };
    map[tab]?.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [tab]);

  const save = () => {
    const next = {
      ...acc,
      profil: {
        identitas: {
          nama: f.nama, nik: f.nik, email: f.email,
        },
        pendidikan,
        pengalaman,
        dokumen: dok,
      },
    };
    localStorage.setItem("mitraAccount", JSON.stringify(next));
    setAcc(next);
    alert("Profil disimpan ✅");
  };

  // handler tambah / hapus entry dinamis
  const addPendidikan = () => setPendidikan([...pendidikan, { sekolah: "", jurusan: "", tahun: "" }]);
  const addPengalaman = () => setPengalaman([...pengalaman, { perusahaan: "", posisi: "", tahun: "" }]);

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="max-w-5xl mx-auto p-6">
        {/* Header */}
        <div className="bg-white rounded-2xl border p-5 mb-4">
          <div className="flex items-start justify-between">
            <h1 className="text-2xl font-bold">Profil Akun</h1>
            <Link to="/dashboard" className="text-sm underline text-gray-600">Kembali ke Dashboard</Link>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-2xl border p-2 mb-6 flex flex-wrap gap-2">
          {["profil", "pendidikan", "pengalaman", "dokumen"].map((t) => (
            <button
              key={t}
              onClick={() => setSp({ tab: t }, { replace: true })}
              className={`px-3 py-1.5 rounded-xl text-sm border ${tab === t ? "bg-blue-600 text-white border-blue-600" : "bg-white hover:bg-gray-50"}`}
            >
              {t[0].toUpperCase() + t.slice(1)}
            </button>
          ))}
          <div className="ml-auto">
            <button onClick={save} className="px-3 py-1.5 rounded-xl text-sm bg-black text-white">Simpan</button>
          </div>
        </div>

        {/* PROFIL */}
        <Section innerRef={refProfil} title="Profil">
          <Field label="Nama Lengkap"><Input value={f.nama} onChange={(e) => set("nama", e.target.value)} /></Field>
          <Field label="NIK"><Input value={f.nik} onChange={(e) => set("nik", e.target.value)} /></Field>
          <Field label="Email"><Input type="email" value={f.email} onChange={(e) => set("email", e.target.value)} /></Field>
        </Section>

        {/* PENDIDIKAN */}
        <Section innerRef={refPendidikan} title="Pendidikan">
          {pendidikan.map((p, i) => (
            <div key={i} className="border rounded-xl p-3 mb-3">
              <Field label="Sekolah"><Input value={p.sekolah} onChange={(e) => {
                const copy = [...pendidikan]; copy[i].sekolah = e.target.value; setPendidikan(copy);
              }} /></Field>
              <Field label="Jurusan"><Input value={p.jurusan} onChange={(e) => {
                const copy = [...pendidikan]; copy[i].jurusan = e.target.value; setPendidikan(copy);
              }} /></Field>
              <Field label="Tahun Lulus"><Input value={p.tahun} onChange={(e) => {
                const copy = [...pendidikan]; copy[i].tahun = e.target.value; setPendidikan(copy);
              }} /></Field>
            </div>
          ))}
          <button onClick={addPendidikan} className="text-sm px-3 py-1 rounded-xl border">+ Tambah Pendidikan</button>
        </Section>

        {/* PENGALAMAN */}
        <Section innerRef={refPengalaman} title="Pengalaman Kerja">
          {pengalaman.map((p, i) => (
            <div key={i} className="border rounded-xl p-3 mb-3">
              <Field label="Perusahaan"><Input value={p.perusahaan} onChange={(e) => {
                const copy = [...pengalaman]; copy[i].perusahaan = e.target.value; setPengalaman(copy);
              }} /></Field>
              <Field label="Posisi"><Input value={p.posisi} onChange={(e) => {
                const copy = [...pengalaman]; copy[i].posisi = e.target.value; setPengalaman(copy);
              }} /></Field>
              <Field label="Tahun"><Input value={p.tahun} onChange={(e) => {
                const copy = [...pengalaman]; copy[i].tahun = e.target.value; setPengalaman(copy);
              }} /></Field>
            </div>
          ))}
          <button onClick={addPengalaman} className="text-sm px-3 py-1 rounded-xl border">+ Tambah Pengalaman</button>
        </Section>

        {/* DOKUMEN */}
        <Section innerRef={refDokumen} title="Dokumen Wajib">
          {["KTP", "KK", "Paspor", "Ijazah", "SKCK"].map((d) => (
            <Field key={d} label={d}>
              <input
                type="file"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    setDok({ ...dok, [d.toLowerCase()]: file.name }); // sementara simpan nama file
                  }
                }}
              />
              {dok[d.toLowerCase()] && <p className="text-xs text-gray-500 mt-1">File: {dok[d.toLowerCase()]}</p>}
            </Field>
          ))}
        </Section>
      </div>
    </div>
  );
}
