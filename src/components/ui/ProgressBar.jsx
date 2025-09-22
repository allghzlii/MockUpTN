export default function ProgressBar({ value=0 }) {
  return (
    <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
      <div className="bg-blue-600 h-3" style={{ width: `${value}%` }} />
    </div>
  )
}
