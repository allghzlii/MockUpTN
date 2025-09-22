export const APPLICATION_STEPS = ["Administrasi","Interview","Medical","Visa","Berangkat"]
export default function Stepper({ current }) {
  const idx = APPLICATION_STEPS.indexOf(current)
  return (
    <div className="flex gap-2 items-center text-xs">
      {APPLICATION_STEPS.map((s,i)=> (
        <div key={s} className="flex items-center gap-1">
          <div className={`h-3 w-3 rounded-full border ${i<=idx? 'bg-green-600 border-green-600':'bg-white border-gray-300'}`} />
          <span className={i<=idx? 'text-gray-800':'text-gray-400'}>{s}</span>
          {i < APPLICATION_STEPS.length-1 && <span className="text-gray-400">→</span>}
        </div>
      ))}
    </div>
  )
}
