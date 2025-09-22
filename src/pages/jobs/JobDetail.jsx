import { useParams, Link } from 'react-router-dom'
import Card from '../../components/ui/Card'

export default function JobDetail(){
  const { jobId } = useParams()
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Detail Lowongan</h1>
      <Card title={`ID: ${jobId}`}>
        <p className="text-sm text-gray-700">Deskripsi pekerjaan, persyaratan, benefit, proses seleksi, dan timeline.</p>
        <div className="mt-3 flex gap-2">
          <Link to={`/apply?job=${jobId}`} className="rounded-xl bg-blue-600 text-white px-4 py-2 text-sm">Apply Sekarang</Link>
          <Link to="/jobs" className="rounded-xl border px-4 py-2 text-sm">Kembali</Link>
        </div>
      </Card>
    </div>
  )
}
