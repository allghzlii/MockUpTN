// src/pages/refer/SubmitJob.jsx
import React, { useMemo, useState } from "react";
import { saveLead } from "../../services/referral";
import { Link, useNavigate, useSearchParams } from "react-router-dom";

/* UI kecil */
const Input = (p) => <input {...p} className={`w-full border rounded-xl px-3 py-2 ${p.className || ""}`} />;
const TextArea = (p) => <textarea {...p} className={`w-full border rounded-xl px-3 py-2 min-h-[88px] ${p.className || ""}`} />;
const Select = (p) => <select {...p} className={`w-full border rounded-xl px-3 py-2 bg-white ${p.className || ""}`} />;
const Card = ({ title, subtitle, children }) => (
  <div className="bg-white rounded-2xl border shadow-sm p-5">
    <div className="mb-3">
      <h2 className="text-lg font-semibold">{title}</h2>
      {subtitle && <p className="text-sm text-gray-600 mt-1">{subtitle}</p>}
    </div>
    {children}
  </div>
);
const Steps = ({ step }) => (
  <div className="grid grid-cols-4 gap-2 mb-4 text-xs">
    {["Referrer","Detail Lowongan","Dokumen","Persetujuan"].map((t,i)=>(
      <div key={t} className={`text-center rounded-full px-2 py-1 border ${i+1<=step? "bg-blue-600 text-white border-blue-600":"bg-white"}`}>{i+1}. {t}</div>
    ))}
  </div>
);

export default function SubmitJob() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);

  const [form, setForm] = useState({
    referrer: {
      nama: "", email: "", whatsapp: "", line: "",
      domisili: params.get("city") || "TOKYO",
      diaspora: true, source: ""
    },
    job: {
      perusahaan: "", url: "", lokasi: "", posisi: "",
      jumlah: "", kontrak: "", gaji: "", jamKerja: "",
      bahasa: "", visa: "", kontakHR: "", deadline: "", catatan: ""
    },
    docs: [], // {name,size,type,dataUrl}
    agree: false, okToContact: true
  });

  const update = (path, val) => {
    const [root, key] = path.split(".");
    setForm(f => ({ ...f, [root]: { ...f[root], [key]: val } }));
  };

  /* Upload files */
  const [err, setErr] = useState("");
  const onFiles = async (files) => {
    setErr("");
    const maxFiles = 10, maxSize = 10*1024*1024;
    const allowed = ["application/pdf","image/jpeg","image/png","image/jpg","image/heic","image/heif"];
    const arr = Array.from(files || []);
    if (arr.length + form.docs.length > maxFiles) return setErr(`Maksimal ${maxFiles} file.`);
    const toRead = [];
    for (const f of arr) {
      if (!allowed.includes(f.type)) return setErr("Hanya pdf/jpg/jpeg/png/heic.");
      if (f.size > maxSize) return setErr("Maks 10MB per file.");
      toRead.push(new Promise(res => {
        const r = new FileReader();
        r.onload = ()=>res({ name: f.name, size: f.size, type: f.type, dataUrl: r.result });
        r.readAsDataURL(f);
      }));
    }
    const list = await Promise.all(toRead);
    setForm(s => ({ ...s, docs: [...s.docs, ...list] }));
  };
  const removeDoc = i => setForm(s => ({ ...s, docs: s.docs.filter((_,idx)=>idx!==i) }));

  /* Validasi per step */
  const canNext = useMemo(() => {
    if (step === 1) {
      const { nama, email, domisili } = form.referrer;
      return !!(nama && /\S+@\S+\.\S+/.test(email) && domisili);
    }
    if (step === 2) {
      const { perusahaan, lokasi, posisi, kontakHR } = form.job;
      return !!(perusahaan && lokasi && posisi && kontakHR);
    }
    if (step === 3) return form.docs.length > 0 || !!form.job.catatan;
    if (step === 4) return !!form.agree;
    return false;
  }, [step, form]);

  /* Submit */
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(null);
  const onSubmit = async () => {
    if (!canNext) return;
    try {
      setSaving(true);
      const result = await saveLead(form); // {code, leadId}
      setDone(result);
    } catch (e) {
      setErr("Gagal menyimpan. Coba lagi.");
      console.error(e);
    } finally {
      setSaving(false);
    }
  };

  if (done) {
    return (
      <div className="min-h-[80vh] bg-gray-50 py-6">
        <div className="max-w-2xl mx-auto px-4">
          <div className="bg-white rounded-2xl border shadow-sm p-6">
            <h1 className="text-2xl font-bold mb-2">Terima kasih! Lead sudah kami terima 🙌</h1>
            <p className="text-sm text-gray-700">Referral Code: <b className="font-mono">{done.code}</b></p>
            <p className="text-xs text-gray-500 mt-1">Kami juga akan mengirim email onboarding (placeholder).</p>
            <div className="flex gap-3 mt-4">
              <Link to={`/refer/dashboard?code=${done.code}`} className="rounded-xl bg-blue-600 text-white px-4 py-2">Buka Referral Dashboard</Link>
              <Link to="/" className="rounded-xl border px-4 py-2">Ke Landing</Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[80vh] bg-gray-50 py-6">
      <div className="max-w-3xl mx-auto px-4">
        <div className="mb-4">
          <h1 className="text-2xl md:text-3xl font-bold">Daftarkan Lowongan (Diaspora Tokyo)</h1>
          <p className="text-sm text-gray-600">Bantu sesama WNI di Jepang: kirim job lead, dapatkan referral code & komisi jika penempatan berhasil.</p>
        </div>

        <Steps step={step} />

        {step === 1 && (
          <Card title="Langkah 1 – Info Pengirim (Referrer)" subtitle="Isi data pengirim.">
            <div className="grid md:grid-cols-2 gap-4">
              <div><label className="text-sm">Nama Lengkap</label>
                <Input value={form.referrer.nama} onChange={e=>update("referrer.nama", e.target.value)} />
              </div>
              <div><label className="text-sm">Email</label>
                <Input type="email" value={form.referrer.email} onChange={e=>update("referrer.email", e.target.value)} />
              </div>
              <div><label className="text-sm">No. WA (opsional)</label>
                <Input value={form.referrer.whatsapp} onChange={e=>update("referrer.whatsapp", e.target.value)} />
              </div>
              <div><label className="text-sm">ID LINE (opsional)</label>
                <Input value={form.referrer.line} onChange={e=>update("referrer.line", e.target.value)} />
              </div>
              <div><label className="text-sm">Domisili (ward/kota)</label>
                <Input value={form.referrer.domisili} onChange={e=>update("referrer.domisili", e.target.value)} placeholder="Contoh: Shinjuku, Tokyo" />
              </div>
              <div><label className="text-sm">Darimana tahu lowongan?</label>
                <Input value={form.referrer.source} onChange={e=>update("referrer.source", e.target.value)} placeholder="Teman, FB, LinkedIn, dll." />
              </div>
            </div>
            <label className="inline-flex items-center gap-2 mt-3">
              <input type="checkbox" checked={form.referrer.diaspora} onChange={(e)=>update("referrer.diaspora", e.target.checked)} />
              <span className="text-sm">Saya diaspora WNI di Jepang</span>
            </label>

            <div className="flex justify-between mt-4">
              <button className="rounded-xl border px-4 py-2" disabled>← Kembali</button>
              <button
                type="button"
                onClick={()=> canNext && setStep(2)}
                className={`rounded-xl px-4 py-2 ${canNext ? "bg-blue-600 text-white" : "bg-gray-200 text-gray-500 cursor-not-allowed"}`}
                disabled={!canNext}
              >Lanjut →</button>
            </div>
          </Card>
        )}

        {step === 2 && (
          <Card title="Langkah 2 – Detail Lowongan (Job Lead)" subtitle="Isi informasi posisi & kebutuhan.">
            <div className="grid md:grid-cols-2 gap-4">
              <div><label className="text-sm">Nama Perusahaan</label>
                <Input value={form.job.perusahaan} onChange={e=>update("job.perusahaan", e.target.value)} /></div>
              <div><label className="text-sm">URL Perusahaan</label>
                <Input value={form.job.url} onChange={e=>update("job.url", e.target.value)} placeholder="https://..." /></div>
              <div><label className="text-sm">Lokasi (prefecture, city/ward)</label>
                <Input value={form.job.lokasi} onChange={e=>update("job.lokasi", e.target.value)} /></div>
              <div><label className="text-sm">Posisi/Jabatan</label>
                <Input value={form.job.posisi} onChange={e=>update("job.posisi", e.target.value)} /></div>
              <div><label className="text-sm">Jumlah Kebutuhan</label>
                <Input value={form.job.jumlah} onChange={e=>update("job.jumlah", e.target.value)} placeholder="misal 20" /></div>
              <div><label className="text-sm">Tipe Kontrak</label>
                <Select value={form.job.kontrak} onChange={e=>update("job.kontrak", e.target.value)}>
                  <option value="">Pilih...</option><option>SSW</option><option>Seishain (Full-time)</option><option>Part-time</option><option>Intern</option>
                </Select></div>
              <div><label className="text-sm">Perkiraan Gaji (JPY/bulan)</label>
                <Input value={form.job.gaji} onChange={e=>update("job.gaji", e.target.value)} /></div>
              <div><label className="text-sm">Range Jam Kerja</label>
                <Input value={form.job.jamKerja} onChange={e=>update("job.jamKerja", e.target.value)} placeholder="misal: 9:00–18:00" /></div>
              <div><label className="text-sm">Bahasa (JP level/EN/ID)</label>
                <Input value={form.job.bahasa} onChange={e=>update("job.bahasa", e.target.value)} placeholder="JLPT N4, basic English" /></div>
              <div><label className="text-sm">Status Visa yang diizinkan</label>
                <Input value={form.job.visa} onChange={e=>update("job.visa", e.target.value)} placeholder="SSW/Engineer/Specified..." /></div>
              <div><label className="text-sm">Kontak HR (nama & email/telepon)</label>
                <Input value={form.job.kontakHR} onChange={e=>update("job.kontakHR", e.target.value)} /></div>
              <div><label className="text-sm">Deadline/Perkiraan Rekrut</label>
                <Input value={form.job.deadline} onChange={e=>update("job.deadline", e.target.value)} placeholder="2025-11 / ASAP" /></div>
              <div className="md:col-span-2"><label className="text-sm">Catatan Tambahan</label>
                <TextArea value={form.job.catatan} onChange={e=>update("job.catatan", e.target.value)} /></div>
            </div>

            <div className="flex justify-between mt-4">
              <button className="rounded-xl border px-4 py-2" onClick={()=>setStep(1)}>← Kembali</button>
              <button
                type="button"
                onClick={()=> canNext && setStep(3)}
                className={`rounded-xl px-4 py-2 ${canNext ? "bg-blue-600 text-white" : "bg-gray-200 text-gray-500 cursor-not-allowed"}`}
                disabled={!canNext}
              >Lanjut →</button>
            </div>
          </Card>
        )}

        {step === 3 && (
          <Card title="Langkah 3 – Dokumen Pendukung" subtitle="Unggah minimal 1 dokumen wajib atau isi alasan di Catatan (langkah 2).">
            <div className="flex flex-col gap-3">
              <label className="rounded-xl border px-4 py-2 inline-block cursor-pointer w-fit bg-white hover:bg-gray-50">
                Pilih Berkas
                <input type="file" className="hidden" multiple accept=".pdf,.jpg,.jpeg,.png,.heic,.heif" onChange={(e)=>onFiles(e.target.files)} />
              </label>
              {err && <div className="text-sm text-red-600">{err}</div>}
              {form.docs.length > 0 ? (
                <ul className="text-sm text-gray-700 space-y-2">
                  {form.docs.map((d, i) => (
                    <li key={i} className="flex items-center justify-between border rounded-xl px-3 py-2">
                      <span className="truncate">{d.name} <span className="text-xs text-gray-500">({Math.round(d.size/1024)} KB)</span></span>
                      <button type="button" onClick={()=>removeDoc(i)} className="text-xs underline">hapus</button>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="text-sm text-gray-600">Belum ada file terpilih.</div>
              )}

              <div className="text-xs text-gray-600">
                <b>Wajib (minimal 1):</b> surat/email intent perusahaan, JD resmi, kontak HR valid. <br />
                <b>Opsional:</b> company profile, draft kontrak/term sheet, bukti legal, kebijakan gaji/akomodasi/jam kerja, ketentuan bahasa/sertifikasi.
              </div>
            </div>

            <div className="flex justify-between mt-4">
              <button className="rounded-xl border px-4 py-2" onClick={()=>setStep(2)}>← Kembali</button>
              <button
                type="button"
                onClick={()=> canNext && setStep(4)}
                className={`rounded-xl px-4 py-2 ${canNext ? "bg-blue-600 text-white" : "bg-gray-200 text-gray-500 cursor-not-allowed"}`}
                disabled={!canNext}
              >Lanjut →</button>
            </div>
          </Card>
        )}

        {step === 4 && (
          <Card title="Langkah 4 – Persetujuan & Submit">
            <div className="space-y-3">
              <label className="flex items-start gap-2">
                <input type="checkbox" checked={form.agree} onChange={(e)=>setForm(f=>({ ...f, agree: e.target.checked }))} />
                <span className="text-sm">Saya menyatakan data yang saya kirim benar dan menyetujui ToS platform Mitra.</span>
              </label>
              <label className="flex items-start gap-2">
                <input type="checkbox" checked={form.okToContact} onChange={(e)=>setForm(f=>({ ...f, okToContact: e.target.checked }))} />
                <span className="text-sm">Saya setuju dihubungi tim Mitra.</span>
              </label>
              <div className="text-xs text-gray-500">Submit akan membuat <b>Referral Code</b> dan (placeholder) mengirim email onboarding.</div>
            </div>

            <div className="flex justify-between mt-4">
              <button className="rounded-xl border px-4 py-2" onClick={()=>setStep(3)}>← Kembali</button>
              <button onClick={onSubmit} className="rounded-xl bg-blue-600 text-white px-4 py-2" disabled={saving}>
                {saving ? "Menyimpan..." : "Submit"}
              </button>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
