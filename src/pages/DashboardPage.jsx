import { useEffect, useState } from 'react'
import { getStats, getBlacklist, resetDatabase } from '../services/api'
import { useAuth } from '../context/AuthContext'
import { Database, Shield, FileText, MessageSquare, Zap, TrendingUp, AlertCircle, Trash2, RefreshCw } from 'lucide-react'

function StatCard({ icon: Icon, label, value, color, sub }) {
  return (
    <div className="glass-card" style={{ padding: 24 }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <div>
          <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 8 }}>{label}</div>
          <div style={{ fontSize: 32, fontWeight: 700, color: 'var(--text-primary)', lineHeight: 1 }}>{value}</div>
          {sub && <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 6 }}>{sub}</div>}
        </div>
        <div style={{
          width: 44, height: 44, borderRadius: 12,
          background: color + '22',
          border: `1px solid ${color}44`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <Icon size={20} color={color} />
        </div>
      </div>
    </div>
  )
}

export default function DashboardPage() {
  const { user } = useAuth()
  const [stats, setStats] = useState(null)
  const [blacklistCount, setBlacklistCount] = useState(0)
  const [error, setError] = useState(null)
  const [resetting, setResetting] = useState(false)

  const loadData = () => {
    Promise.all([getStats(), getBlacklist()])
      .then(([statsRes, blRes]) => {
        setStats(statsRes.data)
        setBlacklistCount(blRes.data.entries.length)
      })
      .catch(() => setError('Backend offline — start FastAPI server first.'))
  }

  useEffect(() => {
    loadData()
  }, [])

  const handleReset = async () => {
    if (!window.confirm('Are you sure you want to delete ALL indexed data? This cannot be undone.')) return
    
    setResetting(true)
    try {
      await resetDatabase()
      loadData()
      alert('Knowledge base cleared successfully.')
    } catch (err) {
      alert('Failed to reset database.')
    } finally {
      setResetting(false)
    }
  }

  const phases = [
    { phase: 'Phase 1', title: 'Base RAG + Security', desc: 'Upload docs, blacklist redaction, basic Q&A', status: 'done' },
    { phase: 'Phase 2', title: 'Agentic Tool-Use', desc: 'Query planner, self-correction, action intent', status: 'done' },
    { phase: 'Phase 3', title: 'One-Click Automation', desc: 'Email, task, meeting action cards', status: 'done' },
  ]

  return (
    <div className="fade-in">
      {/* Header */}
      <div style={{ marginBottom: 32 }}>
        <div style={{ fontSize: 13, color: 'var(--accent-bright)', fontWeight: 600, marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          Welcome back, {user?.username || 'User'}
        </div>
        <h1 style={{ fontSize: 28, fontWeight: 800, marginBottom: 6 }}>
          <span className="gradient-text">AgentRAG</span> Dashboard
        </h1>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
          <p style={{ color: 'var(--text-secondary)', fontSize: 14, margin: 0 }}>
            Secure agentic knowledge retrieval &amp; automation platform
          </p>
          <button 
            onClick={handleReset}
            disabled={resetting}
            style={{
              padding: '8px 14px',
              borderRadius: 8,
              background: 'rgba(248,81,73,0.1)',
              border: '1px solid rgba(248,81,73,0.2)',
              color: 'var(--danger)',
              fontSize: 12,
              fontWeight: 600,
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              cursor: 'pointer',
              transition: 'all 0.2s'
            }}
            onMouseOver={(e) => e.currentTarget.style.background = 'rgba(248,81,73,0.2)'}
            onMouseOut={(e) => e.currentTarget.style.background = 'rgba(248,81,73,0.1)'}
          >
            {resetting ? <RefreshCw size={14} className="animate-spin" /> : <Trash2 size={14} />}
            Reset Knowledge Base
          </button>
        </div>
      </div>

      {/* Error banner */}
      {error && (
        <div style={{
          display: 'flex', alignItems: 'center', gap: 10,
          padding: '12px 16px', marginBottom: 24,
          background: 'rgba(248,81,73,0.1)', border: '1px solid rgba(248,81,73,0.3)',
          borderRadius: 10, color: 'var(--danger)', fontSize: 14,
        }}>
          <AlertCircle size={16} /> {error}
        </div>
      )}

      {/* Stats grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16, marginBottom: 32 }}>
        <StatCard
          icon={Database}
          label="Chunks Indexed"
          value={stats ? stats.total_chunks : '—'}
          color="var(--info)"
          sub="In ChromaDB"
        />
        <StatCard
          icon={Shield}
          label="Blacklisted Terms"
          value={blacklistCount}
          color="var(--danger)"
          sub="Active filters"
        />
        <StatCard
          icon={Zap}
          label="LLM Model"
          value={stats ? stats.llm_model : 'qwen3:0.6b'}
          color="var(--accent-bright)"
          sub="via Ollama"
        />
        <StatCard
          icon={TrendingUp}
          label="Embed Model"
          value={stats ? stats.embed_model : 'qwen3-embed'}
          color="var(--success)"
          sub={stats?.embed_model || 'qwen3-embedding:0.6b'}
        />
      </div>

      {/* Architecture flow */}
      <div className="glass-card" style={{ padding: 24, marginBottom: 24 }}>
        <h2 style={{ fontSize: 16, fontWeight: 600, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
          <Zap size={16} color="var(--accent-bright)" /> Security Pipeline Flow
        </h2>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          {['User Query', 'Security Check', 'Query Planner', 'Retrieval (RAG)', 'Self-Correction', 'Output Filter', 'Action Classifier', 'Final Response'].map((step, i, arr) => (
            <div key={step} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{
                padding: '6px 14px', borderRadius: 20,
                background: i === 0 || i === arr.length - 1 ? 'var(--accent-glow)' : 'var(--bg-hover)',
                border: `1px solid ${i === 0 || i === arr.length - 1 ? 'rgba(139,92,246,0.4)' : 'var(--border)'}`,
                fontSize: 12, fontWeight: 500,
                color: i === 0 || i === arr.length - 1 ? 'var(--accent-bright)' : 'var(--text-secondary)',
              }}>
                {step}
              </div>
              {i < arr.length - 1 && <span style={{ color: 'var(--border-light)', fontSize: 14 }}>→</span>}
            </div>
          ))}
        </div>
      </div>

      {/* Phase roadmap */}
      <div className="glass-card" style={{ padding: 24 }}>
        <h2 style={{ fontSize: 16, fontWeight: 600, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
          <FileText size={16} color="var(--success)" /> MVP Roadmap
        </h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {phases.map(({ phase, title, desc, status }) => (
            <div key={phase} style={{
              display: 'flex', alignItems: 'center', gap: 16,
              padding: '12px 16px', borderRadius: 8,
              background: 'var(--bg-hover)', border: '1px solid var(--border)',
            }}>
              <span className="badge badge-success">✓ {phase}</span>
              <div>
                <div style={{ fontWeight: 600, fontSize: 14, color: 'var(--text-primary)' }}>{title}</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
