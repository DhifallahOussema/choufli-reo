import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import './styles/legacy.css'
import App from './App'
import { ToastProvider } from './app/Toast'
import { AuthProvider } from './app/Auth'
import { ContentProvider } from './features/content/ContentProvider'
import AdminPage from './features/announcements/AdminPage'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <Routes>
            <Route path="/admin" element={<AdminPage />} />
            <Route path="*" element={<ContentProvider><App /></ContentProvider>} />
          </Routes>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  </StrictMode>,
)
