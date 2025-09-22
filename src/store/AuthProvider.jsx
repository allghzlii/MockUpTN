import React, { createContext, useContext, useMemo, useState } from 'react'
import { apiPost, setAuth, clearAuth } from '../services/api'

const AuthCtx = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem("user")
    return raw ? JSON.parse(raw) : null
  })

  async function login(email, password) {
    const data = await apiPost("/auth/login", { email, password })
    setAuth(data.token, data.user)
    setUser(data.user)
    return data.user
  }

  async function signup(fullName, email, password, role = "CPMI") {
    // daftar user baru di backend
    await apiPost("/auth/register", { fullName, email, password, role })
    // langsung login
    return await login(email, password)
  }

  function logout() {
    clearAuth()
    setUser(null)
  }

  const value = useMemo(() => ({ user, login, signup, logout }), [user])
  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthCtx)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
