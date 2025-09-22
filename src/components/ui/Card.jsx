export default function Card({ title, action, children }) {
  return (
    <div className="bg-white rounded-2xl border shadow p-5">
      {(title || action) && (
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-semibold">{title}</h2>
          {action}
        </div>
      )}
      {children}
    </div>
  )
}
