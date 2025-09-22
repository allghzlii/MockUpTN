import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import Card from '../../components/ui/Card'
import { getJobs as fetchJobs } from '../../services/jobs'   // <-- ambil dari backend

// Fallback contoh (dipakai kalau DB kosong/endpoint error)
const JOBS_SEED = [
  { id:'AGRI-JPN-2025-001', title:'Pekerja Agrikultur Jepang', employer:'GreenFarm Co., Ltd.', lokasi:'Hokkaido', kontrak:'SSW', deadline:'2025-10-15', highlight:'Gaji mulai Rp18jt, Akomodasi disediakan', status:'dibuka', sektor:'Agriculture', createdAt: '2025-09-01T00:00:00.000Z' },
]

// normalisasi supaya struktur UI kamu tetap sama, apapun bentuk dari API
function normalizeJob(j) {
  if (!j) return null
  return {
    id: j.id,
    title: j.title,
    employer: j.employer,
    lokasi: j.lokasi || j.location || '-',               // API pakai "location"
    kontrak: j.kontrak || j.contract || j.contractType || '-', // API pakai "contract"
    deadline: typeof j.deadline === 'string' ? j.deadline
             : j.deadline ? new Date(j.deadline).toISOString().slice(0,10) : '',
    highlight: j.highlight || j.description || '',       // kalau tak ada highlight, ambil ringkas deskripsi
    status: (j.status === 'dibuka' ? 'open' : (j.status || 'open')),
    sektor: j.sektor || j.sector || '',
    createdAt: j.createdAt || null,
  }
}

export default function JobListing(){
  const [allJobs, setAllJobs] = useState([])

  useEffect(() => {
    (async () => {
      try {
        // ambil dari backend
        const apiJobs = await fetchJobs()
        const list = (apiJobs || []).map(normalizeJob).filter(Boolean)
        if (list.length > 0) {
          setAllJobs(list)
        } else {
          // fallback kalau DB kosong
          setAllJobs(JOBS_SEED.map(normalizeJob))
        }
      } catch {
        // kalau request gagal, tampilkan seed agar UI tetap ada
        setAllJobs(JOBS_SEED.map(normalizeJob))
      }
    })()
  }, [])

  // sort terbaru (createdAt desc)
  const jobs = useMemo(() => {
    const list = [...allJobs]
    list.sort((a,b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
    return list
  }, [allJobs])

  return (
    <div className="space-y-4">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold mb-1">Lowongan</h1>
          {/* sumber data tidak perlu disebut localStorage lagi */}
          <p className="text-sm text-gray-600">Data lowongan aktif.</p>
        </div>
        <Link to="/employer" className="text-sm underline text-blue-600 hidden md:inline">
          + Buat Lowongan (Employer)
        </Link>
      </div>

      {jobs.length === 0 ? (
        <Card>
          <div className="text-sm text-gray-600">
            Belum ada lowongan. Silakan buat dari halaman <Link to="/employer" className="underline">Employer</Link>.
          </div>
        </Card>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {jobs.map(j=> (
            <Card key={j.id}>
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <div className="font-medium truncate">{j.title}</div>
                  <div className="text-sm text-gray-600 truncate">
                    {j.employer} • {j.lokasi} • {j.kontrak}
                  </div>
                  {j.deadline && <div className="text-xs text-gray-500 mt-1">Deadline: {j.deadline}</div>}
                  {j.highlight && <div className="text-xs text-gray-700 mt-1">{j.highlight}</div>}
                </div>
                <div className="flex flex-col gap-2 shrink-0">
                  <Link to={`/jobs/${j.id}`} className="rounded-xl border px-3 py-2 text-sm hover:bg-gray-50 text-center">Lihat Detail</Link>
                  <Link to={`/apply?job=${j.id}`} className="rounded-xl bg-blue-600 text-white px-3 py-2 text-sm text-center">Apply</Link>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
