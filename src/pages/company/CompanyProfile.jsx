import React, { useEffect, useState } from "react";

/**
 * Company Profile – Talenta Nusantara
 * - Hero pills: high contrast + interactive (tap to reveal)
 * - Keep full company profile sections below hero
 * - Small smoke tests to catch regressions
 */

const DATA = {
  company: {
    name: "Talenta Nusantara",
    tagline: "Dari Nusantara untuk Dunia",
    values: ["Terampil", "Modern", "Terpercaya"],
    website: "https://www.talentanusantara.com",
    phone: "+62 812 9668 7788",
    email: "talentanusantara.id@gmail.com",
    socials: { instagram: "@talentanusantara", linktree: "https://linktr.ee/talentanusantara" },
  },
  team: {
    executive: ["Dirgayuza Setiawan"],
    advisory: ["Rachmat Pambudy", "Glory Harimas Sihombing", "Alfatehan Septianta"],
    governing: ["Anthony Halamonangan", "Beniqno Joe Prasetyo", "Muhammad Al-Ghazali", "Taufiq Pangestu"],
  },
  roadmap: [
    { date: "Q4 2025", title: "Pilot Batch Jepang (±25 orang)", detail: "Validasi seleksi, pelatihan, CSR & monitoring; legalisasi JO, rekrutmen, interview, COE/visa, keberangkatan akhir Des 2025." },
    { date: "2026", title: "Skala 4 batch/tahun", detail: "Perluasan sektor (caregiver, manufaktur, agrikultur, konstruksi) & negara tujuan (Taiwan, Korea, Malaysia)." },
  ],
  differentiators: [
    { icon: "💰", title: "Zero-Cost Placement", text: "Seluruh pembiayaan ditanggung employer/CSR → tanpa beban utang bagi CPMI." },
    { icon: "🎓", title: "Pelatihan Terstruktur", text: "Bahasa, teknis, dan budaya kerja (kolaborasi universitas/LPK)." },
    { icon: "🛰️", title: "Monitoring MITRA", text: "Pengawasan end-to-end: rekrutmen – pelatihan – keberangkatan – pasca-penempatan." },
    { icon: "🌍", title: "Jejaring Internasional", text: "Akses JO & kolaborasi receiving organizations di Jepang." },
  ],
  partnership: {
    steps: [
      { no: 1, title: "Komitmen & Penandatanganan MoU", text: "MoU sponsor–Talenta: jumlah batch/orang, branding batch, dan laporan dampak." },
      { no: 2, title: "Seleksi & Rekrutmen", text: "Rekrutmen transparan prioritas pekerja PHK/fresh graduate; verifikasi dokumen di sistem." },
      { no: 3, title: "Pelatihan & Pembekalan", text: "Bahasa Jepang, keahlian sektor (caregiving/manufaktur/agrikultur), budaya kerja; biaya oleh CSR." },
      { no: 4, title: "Keberangkatan & Monitoring", text: "Urus paspor, visa, CoE, kontrak, medical; pelepasan batch & monitoring via MITRA/Jendela PMI." },
      { no: 5, title: "Laporan Dampak & Branding CSR", text: "Laporan komprehensif (jumlah pekerja, status, estimasi remitansi) & publikasi CSR." },
    ],
  },
  platform: {
    bullets: [
      "Transparansi proses (rekrutmen, pelatihan, keberangkatan)",
      "Keamanan pekerja (kanal pengaduan & laporan real-time)",
      "Laporan CSR otomatis (status pelatihan, keberangkatan, remitansi)",
      "Efisiensi komunikasi (pekerja, keluarga, P3MI, employer, sponsor)",
      "Data terintegrasi (koordinasi BP2MI/Disnaker & mitra internasional)",
    ],
  },
  legal: ["MoU", "PKS (Perjanjian Kerja Sama)", "Dokumen BP2MI", "CoE", "Visa"],
};

const HIGHLIGHTS = [
  { icon: "💸", title: "Zero-Cost Placement", desc: "Seluruh pembiayaan ditanggung employer/CSR, tanpa beban utang bagi CPMI." },
  { icon: "🎓", title: "Pelatihan Terstruktur", desc: "Bahasa, teknis, dan budaya kerja, bekerja sama dengan universitas/LPK." },
  { icon: "🛰️", title: "Monitoring End-to-End", desc: "Pengawasan penuh: rekrutmen – pelatihan – keberangkatan – pasca-penempatan." },
];

function SmokeTests() {
  useEffect(() => {
    console.assert(HIGHLIGHTS.length === 3, "3 hero highlights");
    console.assert(DATA.company.name?.length > 0, "company name exists");
    console.assert(DATA.platform.bullets.length >= 3, ">=3 platform bullets");
  }, []);
  return null;
}

function Section({ id, title, children, subtitle }) {
  return (
    <section id={id} className="scroll-mt-24">
      <div className="mb-4">
        <h2 className="text-xl md:text-2xl font-semibold">{title}</h2>
        {subtitle && <p className="text-sm text-gray-500 mt-1">{subtitle}</p>}
      </div>
      {children}
    </section>
  );
}

function TogglePill({ item }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="inline-flex flex-col items-start">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="inline-flex items-center gap-2 rounded-full border bg-white text-blue-900 font-medium px-4 py-2 text-sm shadow hover:shadow-md active:scale-95 transition focus:outline-none focus:ring-2 focus:ring-white/60"
        title={open ? item.title : "Klik untuk lihat"}
        aria-pressed={open}
      >
        <span className="text-base">{item.icon}</span>
        <span>{item.title}</span>
      </button>
      <div className={`overflow-hidden transition-all duration-300 ${open ? "max-h-24 mt-2" : "max-h-0"}`}>
        <div className="text-xs bg-white/90 text-blue-900 rounded-xl p-3 shadow-inner">
          {item.desc}
        </div>
      </div>
    </div>
  );
}

export default function CompanyProfile() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 to-yellow-100">
      <SmokeTests />

      {/* HERO */}
      <div className="max-w-6xl mx-auto px-4 pt-8 pb-8 text-white">
        <h1 className="text-3xl md:text-4xl font-bold mb-2">{DATA.company.tagline}</h1>
        <p className="text-sm opacity-90 mb-5">{DATA.company.values.join(" • ")}</p>
        <div className="flex flex-wrap gap-4">
          {HIGHLIGHTS.map((h) => (
            <TogglePill key={h.title} item={h} />
          ))}
        </div>
      </div>

      <main className="max-w-6xl mx-auto px-4 pb-20">
        {/* About */}
        <Section id="about" title="Tentang Kami" subtitle="P3MI berkomitmen Zero-Cost Placement">
          <div className="bg-white rounded-2xl border p-6">
            <p className="text-sm text-gray-700">
              Talenta Nusantara menghadirkan penempatan kerja tanpa biaya. Seluruh pembiayaan ditanggung employer/dukungan CSR.
              Kami membangun sistem transparan dari rekrutmen, pelatihan, pengurusan dokumen hingga monitoring lewat platform MITRA,
              serta reintegrasi setelah kembali ke tanah air.
            </p>
          </div>
        </Section>

        {/* Vision & Mission */}
        <Section id="vision" title="Visi & Misi">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="bg-white rounded-2xl border p-6">
              <h3 className="font-medium mb-2">Visi</h3>
              <p className="text-sm text-gray-700">Menjadi jembatan utama bagi tenaga kerja Indonesia menuju kesempatan global yang bermartabat dan berkelanjutan.</p>
            </div>
            <div className="bg-white rounded-2xl border p-6">
              <h3 className="font-medium mb-2">Misi</h3>
              <ul className="list-disc pl-5 text-sm text-gray-700 space-y-1">
                <li>Rekrutmen adil, transparan, dan bebas biaya (didukung CSR).</li>
                <li>Peningkatan kapasitas melalui pelatihan bahasa, keterampilan, dan budaya.</li>
                <li>Penempatan & perlindungan optimal dengan monitoring penuh.</li>
                <li>Reintegrasi & peluang berkelanjutan pasca-kembali.</li>
              </ul>
            </div>
          </div>
        </Section>

        {/* Strategic Context */}
        <Section id="context" title="Konteks Strategis – Peluang Jepang">
          <div className="bg-white rounded-2xl border p-6 text-sm text-gray-700">
            <p className="mb-3">
              Kekurangan tenaga kerja di Jepang bersifat struktural (penuaan populasi, basis usia produktif menyusut).
              Employment rate naik tipis namun supply domestik tidak cukup; rasio lowongan aktif &gt; 1× menandakan under-supplied.
              Ini momentum strategis bagi PMI terampil.
            </p>
            <div className="grid md:grid-cols-3 gap-4">
              <div className="rounded-xl border p-4">
                <div className="text-xs text-gray-500">Employment</div>
                <div className="font-semibold">Stagnan 2019→2024</div>
                <div className="text-xs text-gray-500">Kenaikan terbatas, butuh tenaga kerja asing.</div>
              </div>
              <div className="rounded-xl border p-4">
                <div className="text-xs text-gray-500">Active Job Ratio</div>
                <div className="font-semibold">&gt;1,0× konsisten</div>
                <div className="text-xs text-gray-500">Pelamar ≥ 1 lowongan.</div>
              </div>
              <div className="rounded-xl border p-4">
                <div className="text-xs text-gray-500">New Job Ratio</div>
                <div className="font-semibold">≥2,0×</div>
                <div className="text-xs text-gray-500">Permintaan tinggi sektor padat karya.</div>
              </div>
            </div>
          </div>
        </Section>

        {/* Value Creation */}
        <Section id="value" title="Dampak & Nilai" subtitle="Ekonomi • Sosial • Diplomasi">
          <div className="grid md:grid-cols-3 gap-4">
            <div className="bg-white rounded-2xl border p-6 text-sm text-gray-700">
              <h4 className="font-medium mb-2">Penguatan Ekonomi</h4>
              <p>Potensi remitansi signifikan; diversifikasi pasar; peningkatan daya saing tenaga kerja terampil.</p>
            </div>
            <div className="bg-white rounded-2xl border p-6 text-sm text-gray-700">
              <h4 className="font-medium mb-2">Peningkatan SDM & Sosial</h4>
              <p>Transfer keterampilan (Kaizen), LPK jadi pusat unggulan, pemberdayaan kelompok rentan.</p>
            </div>
            <div className="bg-white rounded-2xl border p-6 text-sm text-gray-700">
              <h4 className="font-medium mb-2">Keunggulan Diplomatik</h4>
              <p>Penguatan hubungan RI–Jepang, posisi strategis ASEAN, soft power PMI.</p>
            </div>
          </div>
        </Section>

        {/* Team */}
        <Section id="team" title="Tim Talenta Nusantara">
          <div className="grid md:grid-cols-3 gap-4 text-sm">
            <div className="bg-white rounded-2xl border p-6">
              <div className="font-medium mb-2">Executive Board</div>
              <ul className="list-disc pl-5 space-y-1 text-gray-700">
                {DATA.team.executive.map((n) => (
                  <li key={n}>{n}</li>
                ))}
              </ul>
            </div>
            <div className="bg-white rounded-2xl border p-6">
              <div className="font-medium mb-2">Advisory Board</div>
              <ul className="list-disc pl-5 space-y-1 text-gray-700">
                {DATA.team.advisory.map((n) => (
                  <li key={n}>{n}</li>
                ))}
              </ul>
            </div>
            <div className="bg-white rounded-2xl border p-6">
              <div className="font-medium mb-2">Governing Board</div>
              <ul className="list-disc pl-5 space-y-1 text-gray-700">
                {DATA.team.governing.map((n) => (
                  <li key={n}>{n}</li>
                ))}
              </ul>
            </div>
          </div>
        </Section>

        {/* Roadmap */}
        <Section id="roadmap" title="Roadmap Eksekusi Batch">
          <div className="grid md:grid-cols-2 gap-4">
            {DATA.roadmap.map((r) => (
              <div key={r.date} className="bg-white rounded-2xl border p-6">
                <div className="text-xs text-gray-500">{r.date}</div>
                <div className="font-medium mb-1">{r.title}</div>
                <p className="text-sm text-gray-700">{r.detail}</p>
              </div>
            ))}
          </div>
        </Section>

        {/* Differentiators */}
        <Section id="edge" title="Keunggulan Kami (dibanding P3MI konvensional)">
          <div className="grid md:grid-cols-4 gap-4">
            {DATA.differentiators.map((d) => (
              <div key={d.title} className="bg-white rounded-2xl border p-6 text-sm text-gray-700">
                <div className="text-2xl">{d.icon}</div>
                <div className="font-medium mt-2">{d.title}</div>
                <p className="mt-1">{d.text}</p>
              </div>
            ))}
          </div>
        </Section>

        {/* Platform MITRA */}
        <Section id="mitra" title="Platform MITRA – Monitoring Integratif Tenaga Kerja Nusantara">
          <div className="bg-white rounded-2xl border p-6">
            <ul className="list-disc pl-5 text-sm text-gray-700 space-y-1">
              {DATA.platform.bullets.map((b, i) => (
                <li key={i}>{b}</li>
              ))}
            </ul>
          </div>
        </Section>

        {/* Partnership & CSR */}
        <Section id="partnership" title="Skema Kemitraan & Dukungan CSR">
          <div className="bg-white rounded-2xl border p-6">
            <ol className="list-decimal pl-5 space-y-2 text-sm text-gray-700">
              {DATA.partnership.steps.map((s) => (
                <li key={s.no}>
                  <span className="font-medium">{s.title}: </span>
                  <span>{s.text}</span>
                </li>
              ))}
            </ol>
            <div className="mt-4 text-xs text-gray-500">Paket dukungan CSR (Tumbuh • Berkembang • Mandiri) dapat disesuaikan dengan kapasitas sponsor untuk pembiayaan batch & eksposur branding.</div>
          </div>
        </Section>

        {/* Legal & Documents */}
        <Section id="legal" title="Dokumen & Legalitas">
          <div className="bg-white rounded-2xl border p-6 flex flex-wrap gap-2">
            {DATA.legal.map((d) => (
              <span key={d} className="inline-block text-xs px-4 py-2 rounded-full border bg-white text-blue-900 shadow-sm">{d}</span>
            ))}
          </div>
        </Section>

        {/* Contact */}
        <Section id="contact" title="Kontak">
          <div className="bg-white rounded-2xl border p-6 text-sm text-gray-700">
            <div>Telepon/WA: {DATA.company.phone}</div>
            <div>Email: {DATA.company.email}</div>
            <div>Website: <a className="underline" href={DATA.company.website} target="_blank" rel="noreferrer">talentanusantara.com</a></div>
            <div>Instagram: {DATA.company.socials.instagram}</div>
            <div>Linktree: <a className="underline" href={DATA.company.socials.linktree} target="_blank" rel="noreferrer">linktr.ee/talentanusantara</a></div>
          </div>
        </Section>
      </main>
    </div>
  );
}
