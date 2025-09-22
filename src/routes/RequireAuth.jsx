import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../store/AuthProvider'

export default function RequireAuth({ children }) {
  const { user } = useAuth()
  const loc = useLocation()
  if (!user) {
    const redirect = encodeURIComponent(loc.pathname + loc.search)
    return <Navigate to={`/signin?redirect=${redirect}`} replace />
  }
  return children
}
