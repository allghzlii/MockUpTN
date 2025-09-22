// src/pages/employer/EmployerJobs.jsx
import { useEffect, useMemo, useState } from "react";
import { getJobs, upsertJob, deleteJob } from "../../services/jobs";
import {
  getApplicantsByJob,
  setApplicantStatus,
  upsertApplicant,
} from "../../services/applications";
import {
  getReferrals,
  upsertReferral,
  setReferralStatus,
} from "../../services/referrals";

/** UI kecil */
const Input = (p) => <input {...p} className={`w-full border rounded-xl px-3 py-2 ${p.className||""}`} />;
const TextArea = (p) => <textarea {...p} className={`w-full border rounded-xl px-3 py-2 min-h-[80px] ${p.className||""}`} />;
const Select = (p) => <select {...p} className={`w-full border rounded-xl px-3 py-2 bg-white ${p.className||""}`} />;
const Card = ({ title, action, children }) => (
  <div className="bg-white rounded-2xl border p-5">
    <div className="flex items-center justify-between mb-3">
      <h2 className="text-lg font-semibold">{title}</h2>
      {action}
    </div>
    {children}
  </div>
);

const PIPE_STEPS = ["Administrasi", "Interview", "Medical", "Visa", "Berangkat"];
function StepBadge({ value }) {
  const idx = PIPE_STEPS.indexOf(value);
  return (
    <div className="flex items-center gap-1 text-xs">
      {PIPE_STEPS.map((s, i) => (
        <span key={s} className={`px-2 py-0.5 rounded-full border ${i<=idx?"bg-green-600 text-white border-green-600":"bg-gray-50 text-gray-600 border-gray-200"}`}>
          {s}
        </span>
      ))}
    </div>
  );
}

export default function EmployerJobs() {
  const [tab, setTab] = useState("overview"); // overview | jobs | applicants | referrals
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  // form job (buat/edit)
  const emptyJob = { id:"", title:"", employer:"", location:"", contractType:"SSW", deadline:"", highlight:"", status:"open" };
  const [form, setForm] = useState(emptyJob);

  // data turunan
  const [selectedJobId, setSelectedJobId] = useState(""); // untuk tab Applicants
  const [applicants, setApplicants] = useState([]);       // pelamar per job terpilih
  const [referrals, setReferrals] = useState([]);         // referral leads

  // ===== LOAD =====
  const loadJobs = async () => {
    try {
      setLoading(true);
      const data = await getJobs();
      setJobs(Array.isArray(data) ? data : []);
      setErr("");
    } catch (e) {
      setErr(e.message || "Gagal memuat data");
    } finally {
      setLoading(false);
    }
  };

  const loadReferrals = () => {
    setReferrals(getReferrals());
  };

  const loadApplicantsFor = (jobId) => {
    if (!jobId) { setApplicants([]); return; }
    setApplicants(getApplicantsByJob(jobId));
  };

  useEffect(() => {
    loadJobs();
    loadReferrals();
  }, []);

  useEffect(() => {
    loadApplicantsFor(selectedJobId);
  }, [selectedJobId]);

  const totalOpen = useMemo(() => jobs.filter(j=>j.status==="open").length, [jobs]);
  const totalApplicants = useMemo(() => jobs.reduce((sum,j)=> sum+ getApplicantsByJob(j.id).length, 0), [jobs]);
  const totalReferrals = referrals.length;

  // ===== ACTIONS (Jobs) =====
  const saveJob = async () => {
    try {
      if (!form.title || !form.employer) return alert("Judul & Employer wajib diisi");
      await upsertJob(form);
      await loadJobs();
      setForm(emptyJob);
      alert("Job order tersimpan ✅");
    } catch (e) {
      alert("Gagal simpan: " + (e.message || e));
    }
  };
  const editJob = (j) => setForm({ ...j });
  const removeJob = async (id) => {
    if (!confirm("Hapus job order ini?")) return;
    await deleteJob(id);
    await loadJobs();
    if (selectedJobId === id) setSelectedJobId("");
  };

  // ===== ACTIONS (Applicants) =====
  const updateApplicantStatus = (jobId, applicantId, status) => {
    setApplicantStatus(jobId, applicantId, status);
    loadApplicantsFor(jobId);
  };
  const addDummyApplicant = () => {
    if (!selectedJobId) return alert("Pilih job dulu.");
    const name = prompt("Nama pelamar (demo):", "Budi Santoso");
    if (!name) return;
    upsertApplicant({
      jobId: selectedJobId,
      id: "APP-" + Math.random().toString(36).slice(2,7).toUpperCase(),
      name,
      phone: "0812xxxxxxx",
      email: "budi@example.com",
      status: "Administrasi",
      createdAt: new Date().toISOString(),
    });
    loadApplicantsFor(selectedJobId);
  };

  // ===== ACTIONS (Referrals) =====
  const addDummyReferral = () => {
    const company = prompt("Nama perusahaan (demo):", "Tokyo Seiko Co., Ltd.");
    if (!company) return;
    upsertReferral({
      id: "REF-" + Math.random().toString(36).slice(2,7).toUpperCase(),
      referrerName: "Diaspora Tokyo",
      referrerEmail: "diaspora@example.com",
      company,
      city: "Tokyo",
      notes: "Lead dari komunitas KBRI",
      status: "Received", // Received → Screening → Contacted HR → Validating → Job Order → Recruitment → Placement → Paid
      createdAt: new Date().toISOString(),
    });
    loadReferrals();
  };

  const changeReferralStatus = (id, status) => {
    setReferralStatus(id, status);
    loadReferrals();
  };

  // ===== UI =====
  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Mitra Panel – Job Order, Pelamar, Referral</h1>
        <div className="flex gap-2">
          {["overview","jobs","applicants","referrals"].map(t=>(
            <button key={t}
              onClick={()=>setTab(t)}
              className={`px-3 py-1.5 rounded-xl text-sm border ${tab===t? "bg-blue-600 text-white border-blue-600":"bg-white hover:bg-gray-50"}`}>
              {t==="overview"?"Overview":t==="jobs"?"Job Orders":t==="applicants"?"Pelamar":"Referrals"}
            </button>
          ))}
        </div>
      </div>

      {/* OVERVIEW */}
      {tab==="overview" && (
        <div className="grid md:grid-cols-3 gap-4">
          <Card title="Job Aktif">
            <div className="text-3xl font-bold">{totalOpen}</div>
            <div className="text-sm text-gray-600">Status: dibuka</div>
          </Card>
          <Card title="Total Pelamar">
            <div className="text-3xl font-bold">{totalApplicants}</div>
            <div className="text-sm text-gray-600">Akumulasi semua job</div>
          </Card>
          <Card title="Referral Leads">
            <div className="text-3xl font-bold">{totalReferrals}</div>
            <div className="text-sm text-gray-600">Dari diaspora/partner</div>
          </Card>

          <div className="md:col-span-3 grid md:grid-cols-2 gap-4">
            <Card title="Job terbaru" action={<button onClick={loadJobs} className="text-sm underline">Refresh</button>}>
              {loading ? <div className="text-sm text-gray-600">Memuat…</div> :
               err ? <div className="text-sm text-red-600">{err}</div> :
               jobs.slice(0,5).map(j=>(
                <div key={j.id} className="border rounded-xl p-3 mb-2">
                  <div className="font-medium">{j.title}</div>
                  <div className="text-xs text-gray-600">{j.employer} • {j.location} • {j.contractType}</div>
                  <div className="text-xs text-gray-500">Status: {j.status} {j.deadline?`• Deadline ${j.deadline}`:""}</div>
                </div>
               ))
              }
            </Card>

            <Card title="Referral terbaru" action={<button onClick={addDummyReferral} className="text-sm rounded-xl border px-2 py-1">+ Tambah (demo)</button>}>
              {referrals.length===0 ? <div className="text-sm text-gray-600">Belum ada referral.</div> :
                referrals.slice(0,5).map(r=>(
                  <div key={r.id} className="border rounded-xl p-3 mb-2">
                    <div className="font-medium">{r.company}</div>
                    <div className="text-xs text-gray-600">{r.referrerName} • {r.referrerEmail} • {r.city}</div>
                    <div className="text-xs text-gray-500">Status: {r.status}</div>
                  </div>
                ))
              }
            </Card>
          </div>
        </div>
      )}

      {/* JOB ORDERS */}
      {tab==="jobs" && (
        <>
          <Card title={form.id? "Edit Job Order":"Buat Job Order Baru"}>
            <div className="grid md:grid-cols-2 gap-4">
              <Input placeholder="Judul Lowongan" value={form.title} onChange={e=>setForm(f=>({...f,title:e.target.value}))}/>
              <Input placeholder="Nama Employer" value={form.employer} onChange={e=>setForm(f=>({...f,employer:e.target.value}))}/>
              <Input placeholder="Lokasi (pref/kota)" value={form.location} onChange={e=>setForm(f=>({...f,location:e.target.value}))}/>
              <Select value={form.contractType} onChange={e=>setForm(f=>({...f,contractType:e.target.value}))}>
                <option>SSW</option><option>TITP</option><option>Full-time</option><option>Part-time</option><option>Contract</option>
              </Select>
              <Input type="date" placeholder="Deadline" value={form.deadline} onChange={e=>setForm(f=>({...f,deadline:e.target.value}))}/>
              <Select value={form.status} onChange={e=>setForm(f=>({...f,status:e.target.value}))}>
                <option value="open">dibuka</option><option value="full">penuh</option><option value="closed">ditutup</option>
              </Select>
              <TextArea placeholder="Highlight singkat (gaji/jam kerja/akomodasi…)" value={form.highlight} onChange={e=>setForm(f=>({...f,highlight:e.target.value}))}/>
            </div>
            <div className="mt-3 flex gap-2">
              <button onClick={saveJob} className="rounded-xl bg-blue-600 text-white px-4 py-2">Simpan</button>
              {form.id && <button onClick={()=>setForm(emptyJob)} className="rounded-xl border px-4 py-2">Batal Edit</button>}
            </div>
          </Card>

          <Card title="Daftar Job Order" action={<button onClick={loadJobs} className="text-sm underline">Refresh</button>}>
            {loading ? <div className="text-sm text-gray-600">Memuat…</div> :
             err ? <div className="text-sm text-red-600">{err}</div> :
             jobs.length===0 ? <div className="text-sm text-gray-600">Belum ada job order.</div> :
             <div className="grid gap-3">
              {jobs.map(j=>(
                <div key={j.id} className="border rounded-xl p-4 flex items-start justify-between gap-3">
                  <div>
                    <div className="font-medium">{j.title}</div>
                    <div className="text-sm text-gray-600">{j.employer} • {j.location} • {j.contractType}</div>
                    <div className="text-xs text-gray-500 mt-1">Status: {j.status} {j.deadline?`• Deadline ${j.deadline}`:""}</div>
                    {j.highlight && <div className="text-xs text-gray-700 mt-1">{j.highlight}</div>}
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <button onClick={()=>setSelectedJobId(j.id) || setTab("applicants")} className="rounded-xl border px-3 py-1.5 text-sm">Lihat Pelamar</button>
                    <button onClick={()=>editJob(j)} className="rounded-xl border px-3 py-1.5 text-sm">Edit</button>
                    <button onClick={()=>removeJob(j.id)} className="rounded-xl border px-3 py-1.5 text-sm hover:bg-red-50">Hapus</button>
                  </div>
                </div>
              ))}
             </div>
            }
          </Card>
        </>
      )}

      {/* APPLICANTS */}
      {tab==="applicants" && (
        <>
          <Card title="Pilih Job">
            <div className="grid md:grid-cols-2 gap-3">
              <Select value={selectedJobId} onChange={e=>setSelectedJobId(e.target.value)}>
                <option value="">— pilih job —</option>
                {jobs.map(j=><option key={j.id} value={j.id}>{j.title} — {j.employer}</option>)}
              </Select>
              <button onClick={addDummyApplicant} className="rounded-xl border px-3 py-2 text-sm">+ Tambah Pelamar (demo)</button>
            </div>
          </Card>

          <Card title="Daftar Pelamar">
            {!selectedJobId ? (
              <div className="text-sm text-gray-600">Pilih job dulu untuk melihat pelamar.</div>
            ) : applicants.length===0 ? (
              <div className="text-sm text-gray-600">Belum ada pelamar untuk job ini.</div>
            ) : (
              <div className="grid gap-3">
                {applicants.map(a=>(
                  <div key={a.id} className="border rounded-xl p-4">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <div className="font-medium">{a.name}</div>
                        <div className="text-xs text-gray-600">{a.email} • {a.phone}</div>
                        <div className="text-xs text-gray-500">Diajukan: {new Date(a.createdAt).toLocaleString()}</div>
                      </div>
                      <div className="w-48">
                        <Select value={a.status} onChange={e=>updateApplicantStatus(selectedJobId, a.id, e.target.value)}>
                          {PIPE_STEPS.map(s=> <option key={s} value={s}>{s}</option>)}
                        </Select>
                      </div>
                    </div>
                    <div className="mt-3">
                      <StepBadge value={a.status} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </>
      )}

      {/* REFERRALS */}
      {tab==="referrals" && (
        <>
          <Card title="Referral Leads" action={<button onClick={addDummyReferral} className="text-sm rounded-xl border px-3 py-1.5">+ Tambah (demo)</button>}>
            {referrals.length===0 ? (
              <div className="text-sm text-gray-600">Belum ada referral.</div>
            ) : (
              <div className="grid gap-3">
                {referrals.map(r=>(
                  <div key={r.id} className="border rounded-xl p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="font-medium">{r.company}</div>
                        <div className="text-xs text-gray-600">{r.referrerName} • {r.referrerEmail} • {r.city}</div>
                        {r.notes && <div className="text-xs text-gray-700 mt-1">{r.notes}</div>}
                        <div className="text-xs text-gray-500 mt-1">Masuk: {new Date(r.createdAt).toLocaleString()}</div>
                      </div>
                      <div className="w-56">
                        <Select value={r.status} onChange={e=>changeReferralStatus(r.id, e.target.value)}>
                          {["Received","Screening","Contacted HR","Validating","Job Order","Recruitment","Placement","Paid"].map(s=> <option key={s} value={s}>{s}</option>)}
                        </Select>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </>
      )}
    </div>
  );
}
