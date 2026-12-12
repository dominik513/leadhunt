import { HashRouter, Navigate, Route, Routes } from 'react-router-dom'
import { ToastProvider } from './components/ui/toast'
import { AppProvider } from './store/AppContext'
import { AppLayout } from './components/layout/app-layout'
import { DashboardPage } from './pages/dashboard'
import { SettingsPage } from './pages/settings'
import { TemplatesPage } from './pages/templates'
import { AnalyticsPage } from './pages/analytics'

export function App() {
  return (
    <ToastProvider>
      <AppProvider>
        <HashRouter>
          <AppLayout>
            <Routes>
              <Route path="/" element={<DashboardPage />} />
              <Route path="/settings" element={<SettingsPage />} />
              <Route path="/templates" element={<TemplatesPage />} />
              <Route path="/analytics" element={<AnalyticsPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </AppLayout>
        </HashRouter>
      </AppProvider>
    </ToastProvider>
  )
}
