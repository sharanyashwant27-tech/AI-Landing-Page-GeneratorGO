import { lazy } from 'react'
import { Routes, Route } from 'react-router-dom'
import AppLayout from './layouts/AppLayout'

const BuilderPage = lazy(() => import('./pages/BuilderPage'))
const PreviewPage = lazy(() => import('./pages/PreviewPage'))
const AdminPage = lazy(() => import('./pages/AdminPage'))

export default function App() {
  return (
    <AppLayout>
      <Routes>
        <Route path="/" element={<BuilderPage />} />
        <Route path="/admin" element={<AdminPage />} />
        <Route path="/preview/:id" element={<PreviewPage />} />
      </Routes>
    </AppLayout>
  )
}
