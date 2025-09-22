import React, { useEffect, useMemo, useState } from "react";

/**
 * Admin Dashboard – MITRA (Yayasan & P3MI)
 * Single-file demo with:
 * - Overview panel
 * - Job Order management
 * - CPMI management
 * - Batch & Timeline management
 * - Documents & Legal
 * - Reports & Monitoring
 * - Users & Roles
 *
 * Notes:
 * - Demo uses localStorage keys: mitraJobs, mitraCandidates, mitraBatches, mitraDocs, mitraUsers
 * - Replace with real API on production
 */

function Card({ title, action, children }) {
  return (
    <div className="bg-white rounded-2xl border shadow p-5">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-lg font-semibold">{title}</h2>
        {action}
      </div>
      {children}
    </div>
  );
}

function Stat({ label, value, hint }) {
  return (
    <div className="rounded-2xl border p-4 bg-gray-50">
      <div className="text-sm text-gray-600">{label}</div>
      <div className="text-2xl font-semibold">{value}</div>
      {hint && <div className="text-xs text-gray-500 mt-1">{hint}</div>}
    </div>
  );
}

function Pill({ children }) {
  return <span className="inline-block text-xs px-3 py-1 rounded-full border bg-gray-50">{children}</span>;
}

const demoJobs = [
  { id: "AGRI-JPN-2025-001", title: "Pekerja Agrikultur Jepang", employer: "GreenFarm Co., Ltd.", location: "Hokkaido", sector: "Agriculture", quota: 20, deadline: "2025-10-15", status: "open", applicants: 13 },
  { id: "CARE-JPN-2025-002", title: "Caregiver – Lansia", employer: "Hikari Care Network", location: "Saitama", sector: "Caregiving", quota: 30, deadline: "2025-11-01", status: "open", applicants: 7 },
  { id: "FOOD-JPN-2025-003", title: "Operator Produksi – Food", employer: "Nippon Foods", location: "Osaka", sector: "Manufacturing", quota: 10, deadline: "2025-09-30", status: "full", applicants: 10 },
];

const demoCandidates = [
  { id: "CPMI-001", nama: "Budi Santoso", usia: 24, pendidikan: "SMA", skill: ["JLPT N5", "Operator Mesin"], status: "Administrasi", applied: ["AGRI-JPN-2025-001"] },
  { id: "CPMI-002", nama: "Sari Wulandari", usia: 27, pendidikan: "D3 Keperawatan", skill: ["JLPT N4", "Caregiving"], status: "Interview", applied: ["CARE-JPN-2025-002"] },
  { id: "CPMI-003", nama: "Andi Pratama", usia: 22, pendidikan: "SMK", skill: ["Food Processing"], status: "Medical", applied: ["FOOD-JPN-2025-003"] },
];

const demoBatches = [
  { id: "BATCH-AGRI-2025Q4", name: "Batch Agrikultur Okt–Des 2025", jobId: "AGRI-JPN-2025-001", size: 20, filled: 13, timeline: [
    { date: "2025-10-20", note: "Interview employer" },
    { date: "2025-11-10", note: "Medical check-up" },
    { date: "2025-12-05", note: "Pengajuan CoE/Visa" },
  ]},
];

const demoDocs = [
  { id: "DOC-001", type: "MoU", title: "MoU GreenFarm – PT Talenta", status: "Signed", jobId: "AGRI-JPN-2025-001" },
  { id: "DOC-002", type: "PKS", title: "PKS Caregiver Hikari", status: "Draft", jobId: "CARE-JPN-2025-002" },
  { id: "DOC-003", type: "BP2MI", title: "Draft Pengajuan BP2MI – Agrikultur", status: "Submitted", jobId: "AGRI-JPN-2025-001" },
];

const demoUsers = [
  { id: "U-001", name: "Admin Utama", role: "admin" },
  { id: "U-002", name: "Staff Rekrutmen", role: "recruiter" },
  { id: "U-003", name: "Staff Legal", role: "legal" },
];

export default function AdminDashboard() {
  // State simulating DB
  const [jobs, setJobs] = useState(() => demoJobs);
  const [candidates, setCandidates] = useState(() => demoCandidates);
  const [batches, setBatches] = useState(() => demoBatches);
  const [docs, setDocs] = useState(() => demoDocs);
  const [users, setUsers] = useState(() => demoUsers);

  // Derived stats
  const registered = candidates.length;
  const activeJobs = jobs.filter(j => j.status === "open").length;

  // Simple forms
  const [jobForm, setJobForm] = useState({ id: "", title: "", employer: "", location: "", sector: "", quota: 0, deadline: "", status: "open" });
  const [filterCPMI, setFilterCPMI] = useState({ usia: "", pendidikan: "", skill: "", status: "" });

  const onCreateJob = () => {
    const id = jobForm.id || `${jobForm.sector?.slice(0,4).toUpperCase()}-${jobForm.location?.slice(0,3).toUpperCase()}-${new Date().getFullYear()}-${String(jobs.length+1).padStart(3,'0')}`;
    const newJob = { ...jobForm, id, applicants: 0 };
    setJobs(prev => [newJob, ...prev]);
    setJobForm({ id: "", title: "", employer: "", location: "", sector: "", quota: 0, deadline: "", status: "open" });
  };

  const filteredCPMI = useMemo(() => {
    return candidates.filter(c => {
      if (filterCPMI.pendidikan && c.pendidikan !== filterCPMI.pendidikan) return false;
      if (filterCPMI.status && c.status !== filterCPMI.status) return false;
      if (filterCPMI.skill && !c.skill.some(s => s.toLowerCase().includes(filterCPMI.skill.toLowerCase()))) return false;
      if (filterCPMI.usia) {
        const [min, max] = filterCPMI.usia.split("-").map(Number);
        if (min && c.usia < min) return false;
        if (max && c.usia > max) return false;
      }
      return true;
    });
  }, [candidates, filterCPMI]);

  const assignToBatch = (cpmiId, batchId) => {
    setBatches(prev => prev.map(b => b.id === batchId ? { ...b, filled: Math.min(b.size, b.filled + 1) } : b));
    setCandidates(prev => prev.map(c => c.id === cpmiId ? { ...c, status: "Interview" } : c));
  };

  const exportJSON = (label, data) => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `${label}.json`; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-7xl mx-auto grid gap-6">
        {/* Overview */}
        <Card title="Ringkasan Utama" action={<button className="text-sm underline" onClick={() => exportJSON('overview', { jobs, candidates, batches })}>Export Overview</button>}>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Stat label="CPMI Terdaftar" value={registered} />
            <Stat label="Lowongan Aktif" value={activeJobs} />
            <Stat label="Batch Berjalan" value={batches.length} />
            <Stat label="Notifikasi Penting" value={3} hint="Interview, dokumen, visa" />
          </div>
          <div className="mt-4 grid md:grid-cols-3 gap-3 text-sm">
            {batches.map(b => (
              <div key={b.id} className="rounded-xl border p-3 bg-white">
                <div className="font-medium">{b.name}</div>
                <div className="text-gray-600">{b.filled}/{b.size} orang</div>
                <div className="text-xs text-gray-500 mt-1">Agenda terdekat: {b.timeline[0]?.note} ({b.timeline[0]?.date})</div>
              </div>
            ))}
          </div>
        </Card>

        {/* Job Orders */}
        <Card title="Manajemen Job Order" action={<button className="text-sm underline" onClick={() => exportJSON('job_orders', jobs)}>Export</button>}>
          <div className="grid md:grid-cols-5 gap-2 mb-3">
            <input className="rounded-xl border px-3 py-2" placeholder="Judul" value={jobForm.title} onChange={e=>setJobForm({...jobForm, title:e.target.value})} />
            <input className="rounded-xl border px-3 py-2" placeholder="Employer" value={jobForm.employer} onChange={e=>setJobForm({...jobForm, employer:e.target.value})} />
            <input className="rounded-xl border px-3 py-2" placeholder="Lokasi" value={jobForm.location} onChange={e=>setJobForm({...jobForm, location:e.target.value})} />
            <input className="rounded-xl border px-3 py-2" placeholder="Sektor" value={jobForm.sector} onChange={e=>setJobForm({...jobForm, sector:e.target.value})} />
            <input className="rounded-xl border px-3 py-2" placeholder="Kuota" type="number" value={jobForm.quota} onChange={e=>setJobForm({...jobForm, quota:Number(e.target.value)})} />
            <input className="rounded-xl border px-3 py-2" placeholder="Deadline" type="date" value={jobForm.deadline} onChange={e=>setJobForm({...jobForm, deadline:e.target.value})} />
            <select className="rounded-xl border px-3 py-2" value={jobForm.status} onChange={e=>setJobForm({...jobForm, status:e.target.value})}>
              <option value="open">Dibuka</option>
              <option value="closed">Ditutup</option>
              <option value="full">Penuh</option>
            </select>
            <button className="rounded-xl border px-3 py-2 hover:bg-gray-50" onClick={onCreateJob}>Buat / Update</button>
          </div>

          <div className="grid md:grid-cols-2 gap-3">
            {jobs.map(j => (
              <div key={j.id} className="border rounded-xl p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="font-medium">{j.title}</div>
                    <div className="text-sm text-gray-600">{j.employer} • {j.location} • {j.sector}</div>
                    <div className="text-xs text-gray-500 mt-1">Kuota {j.quota} • Deadline {j.deadline}</div>
                    <div className="mt-2 flex flex-wrap gap-2">
                      <Pill>{j.status}</Pill>
                      <Pill>{j.applicants} pelamar</Pill>
                    </div>
                  </div>
                  <div className="text-right">
                    <button className="text-xs underline text-blue-600">Lihat Pelamar</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Candidate Management */}
        <Card title="Manajemen CPMI" action={<button className="text-sm underline" onClick={() => exportJSON('candidates', candidates)}>Export</button>}>
          <div className="grid md:grid-cols-5 gap-2 mb-3">
            <input className="rounded-xl border px-3 py-2" placeholder="Filter usia (18-30)" value={filterCPMI.usia} onChange={e=>setFilterCPMI({...filterCPMI, usia:e.target.value})} />
            <input className="rounded-xl border px-3 py-2" placeholder="Pendidikan (SMA/D3/S1)" value={filterCPMI.pendidikan} onChange={e=>setFilterCPMI({...filterCPMI, pendidikan:e.target.value})} />
            <input className="rounded-xl border px-3 py-2" placeholder="Skill (JLPT, Welding)" value={filterCPMI.skill} onChange={e=>setFilterCPMI({...filterCPMI, skill:e.target.value})} />
            <select className="rounded-xl border px-3 py-2" value={filterCPMI.status} onChange={e=>setFilterCPMI({...filterCPMI, status:e.target.value})}>
              <option value="">Status</option>
              <option>Administrasi</option>
              <option>Interview</option>
              <option>Medical</option>
              <option>Visa</option>
              <option>Berangkat</option>
            </select>
            <button className="rounded-xl border px-3 py-2 hover:bg-gray-50" onClick={()=>setFilterCPMI({ usia:"", pendidikan:"", skill:"", status:"" })}>Reset</button>
          </div>

          <div className="grid md:grid-cols-2 gap-3">
            {filteredCPMI.map(c => (
              <div key={c.id} className="border rounded-xl p-4">
                <div className="font-medium">{c.nama} <span className="text-xs text-gray-500">({c.usia} th)</span></div>
                <div className="text-sm text-gray-600">{c.pendidikan} • Skill: {c.skill.join(', ')}</div>
                <div className="mt-1 text-xs text-gray-500">Status: {c.status}</div>
                <div className="mt-2 flex gap-2">
                  <select className="rounded-xl border px-2 py-1 text-xs" onChange={e=>setCandidates(prev=>prev.map(x=>x.id===c.id?{...x,status:e.target.value}:x))}>
                    <option>Administrasi</option>
                    <option>Interview</option>
                    <option>Medical</option>
                    <option>Visa</option>
                    <option>Berangkat</option>
                  </select>
                  <select className="rounded-xl border px-2 py-1 text-xs" onChange={e=>assignToBatch(c.id, e.target.value)}>
                    <option>Assign ke Batch…</option>
                    {batches.map(b=> (<option key={b.id} value={b.id}>{b.name}</option>))}
                  </select>
                  <button className="rounded-xl border px-2 py-1 text-xs hover:bg-gray-50">Generate CV</button>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Batch & Timeline */}
        <Card title="Batch & Timeline" action={<button className="text-sm underline" onClick={() => exportJSON('batches', batches)}>Export</button>}>
          <div className="grid md:grid-cols-2 gap-3">
            {batches.map(b => (
              <div key={b.id} className="border rounded-xl p-4">
                <div className="font-medium">{b.name}</div>
                <div className="text-sm text-gray-600">{b.filled}/{b.size} CPMI</div>
                <div className="mt-2">
                  <div className="text-xs text-gray-500 mb-1">Timeline:</div>
                  <ul className="text-sm text-gray-700 list-disc pl-5 space-y-1">
                    {b.timeline.map((t,i)=>(<li key={i}>{t.date} – {t.note}</li>))}
                  </ul>
                </div>
                <button className="mt-3 rounded-xl border px-3 py-2 text-xs hover:bg-gray-50">Tambah Update</button>
              </div>
            ))}
          </div>
        </Card>

        {/* Documents & Legal */}
        <Card title="Dokumen & Legalitas" action={<button className="text-sm underline" onClick={() => exportJSON('documents', docs)}>Export</button>}>
          <div className="grid md:grid-cols-2 gap-3">
            {docs.map(d => (
              <div key={d.id} className="border rounded-xl p-4">
                <div className="font-medium">{d.title}</div>
                <div className="text-sm text-gray-600">{d.type} • Job {d.jobId}</div>
                <div className="text-xs text-gray-500 mt-1">Status: {d.status}</div>
                <div className="mt-2 flex gap-2">
                  <button className="rounded-xl border px-3 py-1 text-xs hover:bg-gray-50">Upload/Replace</button>
                  <button className="rounded-xl border px-3 py-1 text-xs hover:bg-gray-50">Checklist</button>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Reports */}
        <Card title="Laporan & Monitoring" action={<button className="text-sm underline" onClick={() => exportJSON('report_all', {jobs, candidates, batches})}>Export All</button>}>
          <div className="grid md:grid-cols-3 gap-4">
            <Stat label="Apply (bulan ini)" value={20} hint="Naik 12%" />
            <Stat label="Lolos seleksi" value={9} hint="45% dari apply" />
            <Stat label="Berangkat" value={3} hint="Batch Q4" />
          </div>
          <div className="mt-3 text-xs text-gray-500">Untuk laporan keuangan & CSR, sambungkan ke modul akuntansi (biaya vs revenue per batch).</div>
        </Card>

        {/* Users & Roles */}
        <Card title="User & Role Management" action={<button className="text-sm underline" onClick={() => exportJSON('users', users)}>Export</button>}>
          <div className="grid md:grid-cols-3 gap-2">
            {users.map(u => (
              <div key={u.id} className="border rounded-xl p-3 text-sm">
                <div className="font-medium">{u.name}</div>
                <div className="text-gray-600">Role: {u.role}</div>
                <div className="mt-2 flex gap-2">
                  <select className="rounded-xl border px-2 py-1 text-xs" value={u.role} onChange={e=>setUsers(prev=>prev.map(x=>x.id===u.id?{...x, role:e.target.value}:x))}>
                    <option value="admin">Admin</option>
                    <option value="recruiter">Recruiter</option>
                    <option value="legal">Legal</option>
                  </select>
                  <button className="rounded-xl border px-2 py-1 text-xs hover:bg-gray-50">Reset Password</button>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
