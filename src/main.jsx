import React from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router-dom'
import './index.css'
import { router } from './routes/router'
import { AuthProvider } from './store/AuthProvider'   // ⬅️ path sesuai rename tadi

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <AuthProvider>   {/* bungkus RouterProvider dengan AuthProvider */}
      <RouterProvider router={router} />
    </AuthProvider>
  </React.StrictMode>
)
