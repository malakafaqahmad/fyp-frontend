import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Layout from './components/Layout'
import DashboardPage from './pages/DashboardPage'
import IngestPage from './pages/IngestPage'
import ChatPage from './pages/ChatPage'
import BlacklistPage from './pages/BlacklistPage'
import IntegrationsPage from './pages/IntegrationsPage'
import AgentsPage from './pages/AgentsPage'
import AgentDetail from './pages/AgentDetail'
import Orchestrations from './pages/Orchestrations'
import LandingPage from './pages/LandingPage'
import ProtectedRoute from './components/ProtectedRoute'
import { AuthProvider } from './context/AuthContext'
import { ChatProvider } from './context/ChatContext'

export default function App() {
  return (
    <AuthProvider>
      <ChatProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/dashboard" element={<ProtectedRoute><Layout><DashboardPage /></Layout></ProtectedRoute>} />
            <Route path="/ingest" element={<ProtectedRoute><Layout><IngestPage /></Layout></ProtectedRoute>} />
            <Route path="/chat" element={<ProtectedRoute><Layout><ChatPage /></Layout></ProtectedRoute>} />
            <Route path="/blacklist" element={<ProtectedRoute><Layout><BlacklistPage /></Layout></ProtectedRoute>} />
            <Route path="/agents" element={<ProtectedRoute><Layout><AgentsPage /></Layout></ProtectedRoute>} />
            <Route path="/agent/:id" element={<ProtectedRoute><Layout><AgentDetail /></Layout></ProtectedRoute>} />
            <Route path="/orchestrations" element={<ProtectedRoute><Layout><Orchestrations /></Layout></ProtectedRoute>} />
            <Route path="/integrations" element={<ProtectedRoute><Layout><IntegrationsPage /></Layout></ProtectedRoute>} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </ChatProvider>
    </AuthProvider>
  )
}
