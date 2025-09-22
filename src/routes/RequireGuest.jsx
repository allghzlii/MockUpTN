import { Navigate } from 'react-router-dom'
import { useAuth } from '../store/AuthProvider'

export default function RequireGuest({ children }) {
  const { user } = useAuth()
  if (user) return <Navigate to="/dashboard" replace />
  return children
}
