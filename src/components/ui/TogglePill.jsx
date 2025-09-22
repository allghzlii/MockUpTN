import { useState } from 'react'
export default function TogglePill({ icon, label, desc }) {
  const [open,setOpen]=useState(false)
  return (
    <div className="inline-flex flex-col items-start">
      <button type="button" onClick={()=>setOpen(o=>!o)} aria-pressed={open}
        className="inline-flex items-center gap-2 rounded-full border bg-white text-blue-900 font-medium px-4 py-2 text-sm shadow hover:shadow-md active:scale-95 transition focus:outline-none focus:ring-2 focus:ring-white/60">
        <span className="text-base">{icon}</span>
        <span>{label}</span>
      </button>
      <div className={`overflow-hidden transition-all duration-300 ${open? 'max-h-24 mt-2':'max-h-0'}`}> 
        {desc && <div className="text-xs bg-white/90 text-blue-900 rounded-xl p-3 shadow-inner">{desc}</div>}
      </div>
    </div>
  )
}
