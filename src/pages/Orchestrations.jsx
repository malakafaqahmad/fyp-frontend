import { useState, useEffect, useRef } from 'react'
import { 
  Plus, Play, Clock, Save, Trash2, 
  ChevronRight, Settings, Activity, Workflow,
  CheckCircle2, Loader2, ArrowLeft, MoreVertical,
  Zap, AlertCircle, X
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'

const AVAILABLE_AGENTS = [
  { id: 'orch', name: 'Orchestrator', color: '#8b5cf6' },
  { id: 'email', name: 'Email Bot', color: '#3b82f6' },
  { id: 'task', name: 'Task Master', color: '#10b981' },
  { id: 'time', name: 'Time Keeper', color: '#f59e0b' },
  { id: 'scout', name: 'Knowledge Scout', color: '#ec4899' },
  { id: 'abstract', name: 'Abstractor', color: '#6366f1' },
  { id: 'linguist', name: 'Linguist', color: '#14b8a6' },
  { id: 'harvester', name: 'Data Harvester', color: '#8b5cf6' },
  { id: 'gate', name: 'Gatekeeper', color: '#ef4444' },
  { id: 'explorer', name: 'Web Explorer', color: '#3b82f6' },
  { id: 'influencer', name: 'Influencer', color: '#f43f5e' },
  { id: 'care', name: 'Care Agent', color: '#06b6d4' },
  { id: 'controller', name: 'Controller', color: '#22c55e' },
  { id: 'counsel', name: 'Counsel', color: '#64748b' },
  { id: 'ops', name: 'Ops Guard', color: '#475569' },
  { id: 'talent', name: 'Talent Scout', color: '#a855f7' },
  { id: 'closer', name: 'Closer', color: '#f97316' },
  { id: 'logistics', name: 'Logistics Hub', color: '#0ea5e9' },
  { id: 'scribe', name: 'Ghost Writer', color: '#d946ef' },
  { id: 'audit', name: 'Audit Bot', color: '#334155' },
  { id: 'minutes', name: 'Scribe', color: '#6d28d9' },
  { id: 'archivist', name: 'Archivist', color: '#a1a1aa' },
  { id: 'creative', name: 'Creative Lead', color: '#f43f5e' },
  { id: 'code', name: 'Code Pilot', color: '#2dd4bf' },
  { id: 'debate', name: 'Debate Master', color: '#fb923c' },
  { id: 'event', name: 'Event Planner', color: '#818cf8' },
  { id: 'falcon', name: 'Falcon', color: '#b91c1c' },
  { id: 'grammarian', name: 'Grammarian', color: '#4ade80' },
  { id: 'headline', name: 'Headline Hero', color: '#facc15' },
  { id: 'invest', name: 'Investment Aide', color: '#059669' },
  { id: 'journal', name: 'Journalist', color: '#1d4ed8' },
  { id: 'keynote', name: 'Keynote Pro', color: '#6366f1' },
  { id: 'layout', name: 'Layout Logic', color: '#0ea5e9' },
  { id: 'media', name: 'Media Maven', color: '#f472b6' },
  { id: 'nav', name: 'Navigator', color: '#0891b2' },
  { id: 'omni', name: 'Omni-Search', color: '#fbbf24' },
  { id: 'pattern', name: 'Pattern Finder', color: '#8b5cf6' },
  { id: 'quick', name: 'Quick Responder', color: '#f59e0b' },
  { id: 'sentry', name: 'Sentiment Sentry', color: '#4ade80' },
  { id: 'tracker', name: 'Trend Tracker', color: '#3b82f6' },
  { id: 'uxr', name: 'UX Researcher', color: '#6366f1' }
]

export default function Orchestrations() {
  const navigate = useNavigate()
  const [orchestrations, setOrchestrations] = useState([])
  const [isBuilding, setIsBuilding] = useState(false)
  const [activeRun, setActiveRun] = useState(null)
  const [newFlow, setNewFlow] = useState({ name: '', steps: [], schedule_time: '' })
  const [currentStep, setCurrentStep] = useState(-1)
  
  useEffect(() => {
    fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:8000'}/api/orchestrations/`)
      .then(res => res.json())
      .then(data => setOrchestrations(data))
  }, [])

  const handleCreate = async () => {
    const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:8000'}/api/orchestrations/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newFlow)
    })
    const data = await res.json()
    setOrchestrations([...orchestrations, data])
    setIsBuilding(false)
    setNewFlow({ name: '', steps: [], schedule_time: '' })
  }

  const addStep = () => {
    setNewFlow({
      ...newFlow,
      steps: [...newFlow.steps, { agent_id: AVAILABLE_AGENTS[0].id, instruction: '' }]
    })
  }

  const deleteFlow = async (id) => {
    await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:8000'}/api/orchestrations/${id}`, {
      method: 'DELETE'
    })
    setOrchestrations(orchestrations.filter(f => f.id !== id))
  }

  const runFlow = (flow) => {
    setActiveRun(flow)
    setCurrentStep(0)
    
    // Simulate sequential execution
    let step = 0
    const interval = setInterval(() => {
      step++
      if (step >= flow.steps.length) {
        clearInterval(interval)
        setTimeout(() => {
          setCurrentStep(-1)
          setActiveRun(null)
        }, 2000)
      } else {
        setCurrentStep(step)
      }
    }, 2500)
  }

  return (
    <div className="fade-in" style={{ height: '100%', display: 'flex', flexDirection: 'column', gap: 24, position: 'relative' }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: 32, fontWeight: 900, letterSpacing: '-0.02em', marginBottom: 4, background: 'linear-gradient(to right, #fff, #888)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            Flow Orchestration
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>Assemble multi-agent pipelines for high-precision autonomous reasoning.</p>
        </div>
        <button className="btn-primary" onClick={() => setIsBuilding(true)} style={{ padding: '10px 24px', borderRadius: 12, display: 'flex', alignItems: 'center', gap: 10, fontWeight: 600 }}>
          <Plus size={18} strokeWidth={3} /> Create Pipeline
        </button>
      </header>

      <div style={{ flex: 1, display: 'flex', gap: 24, overflow: 'hidden' }}>
        {/* Saved Library */}
        <div style={{ flex: 1, overflowY: 'auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 16, height: 'fit-content' }}>
          {orchestrations.length === 0 && !isBuilding && (
            <div className="card" style={{ gridColumn: '1/-1', padding: 100, textAlign: 'center', background: 'var(--bg-secondary)', border: '1px dashed var(--border)' }}>
              <div style={{ opacity: 0.5, marginBottom: 20 }}><Workflow size={64} style={{ margin: '0 auto' }} /></div>
              <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 8 }}>Ecosystem Library Empty</h2>
              <p style={{ color: 'var(--text-muted)' }}>Start by building your first automated multi-agent sequence.</p>
            </div>
          )}
          {orchestrations.map(flow => (
            <div key={flow.id} className="card glass-card hover-glow" style={{ padding: 24, position: 'relative', border: '1px solid var(--border)', transition: 'all 0.3s' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
                <div style={{ width: 44, height: 44, borderRadius: 12, background: 'var(--accent-glow)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Activity size={20} color="var(--accent-bright)" />
                </div>
                <button className="btn-secondary" style={{ padding: 6, opacity: 0.5 }}><MoreVertical size={16} /></button>
              </div>
              <h3 style={{ fontSize: 18, fontWeight: 800, marginBottom: 12 }}>{flow.name}</h3>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 20 }}>
                {flow.steps.map((s, i) => (
                  <div key={i} style={{ fontSize: 10, fontWeight: 800, padding: '3px 8px', borderRadius: 6, background: 'var(--bg-hover)', color: 'var(--text-muted)', border: '1px solid var(--border)' }}>
                    {AVAILABLE_AGENTS.find(a => a.id === s.agent_id)?.name || s.agent_id}
                  </div>
                ))}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 12, color: 'var(--text-muted)', marginBottom: 24 }}>
                <Clock size={14} /> {flow.schedule_time ? new Date(flow.schedule_time).toLocaleDateString() : 'Manual Trigger'}
                <span style={{ opacity: 0.2 }}>|</span>
                <Settings size={14} /> {flow.steps.length} Nodes
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                <button className="btn-primary" style={{ flex: 1, padding: '8px', fontSize: 13, background: 'var(--accent)' }} onClick={() => runFlow(flow)}>
                  <Play size={14} fill="currentColor" /> Run Now
                </button>
                <button className="btn-secondary" style={{ padding: '8px', color: 'var(--error)' }} onClick={() => deleteFlow(flow.id)}>
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Builder Canvas (Side Overlay) */}
        {isBuilding && (
          <div className="fade-in" style={{ width: 480, height: '100%', background: 'var(--bg-secondary)', borderLeft: '1px solid var(--border)', display: 'flex', flexDirection: 'column', overflow: 'hidden', borderTopLeftRadius: 24, borderBottomLeftRadius: 24, boxShadow: '-20px 0 50px rgba(0,0,0,0.5)' }}>
            <div style={{ padding: '24px 32px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={{ fontSize: 20, fontWeight: 800 }}>Pipeline Designer</h2>
              <button onClick={() => setIsBuilding(false)} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}><X size={20} /></button>
            </div>
            
            <div style={{ flex: 1, overflowY: 'auto', padding: '32px' }}>
              <div style={{ marginBottom: 32 }}>
                <label style={{ display: 'block', fontSize: 11, fontWeight: 800, color: 'var(--accent)', textTransform: 'uppercase', marginBottom: 8 }}>Internal Alias</label>
                <input 
                  className="input-field" 
                  placeholder="e.g. Q4 Growth Analysis Pipeline" 
                  style={{ fontSize: 16, padding: '12px 16px', borderRadius: 12 }}
                  value={newFlow.name}
                  onChange={e => setNewFlow({...newFlow, name: e.target.value})}
                />
              </div>

              <div style={{ position: 'relative' }}>
                <div style={{ position: 'absolute', left: 18, top: 0, bottom: 0, width: 2, background: 'linear-gradient(to bottom, var(--accent), transparent)', opacity: 0.3 }} />
                <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
                  {newFlow.steps.map((step, i) => {
                    const agent = AVAILABLE_AGENTS.find(a => a.id === step.agent_id)
                    return (
                      <div key={i} className="fade-in" style={{ display: 'flex', gap: 20, position: 'relative' }}>
                        <div style={{ width: 38, height: 38, borderRadius: '50%', background: agent?.color || 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, fontWeight: 900, color: '#000', zIndex: 1, boxShadow: `0 0 15px ${agent?.color}50` }}>
                          {i + 1}
                        </div>
                        <div className="card" style={{ flex: 1, padding: 16, background: 'var(--bg-primary)', border: '1px solid var(--border)', borderRadius: 16 }}>
                          <select 
                            className="input-field" 
                            style={{ marginBottom: 12, padding: '4px 8px', height: 32, fontSize: 12, fontWeight: 700 }}
                            value={step.agent_id}
                            onChange={e => {
                              const steps = [...newFlow.steps]
                              steps[i].agent_id = e.target.value
                              setNewFlow({...newFlow, steps})
                            }}
                          >
                            {AVAILABLE_AGENTS.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
                          </select>
                          <textarea 
                            className="input-field" 
                            style={{ fontSize: 12, height: 70, padding: 10, background: 'var(--bg-secondary)' }} 
                            placeholder="Behavioral logic for this node..."
                            value={step.instruction}
                            onChange={e => {
                              const steps = [...newFlow.steps]
                              steps[i].instruction = e.target.value
                              setNewFlow({...newFlow, steps})
                            }}
                          />
                        </div>
                      </div>
                    )
                  })}
                  <button className="btn-secondary" style={{ marginLeft: 58, padding: '10px', fontSize: 12, borderRadius: 10, border: '1px dashed var(--border)', background: 'transparent' }} onClick={addStep}>
                    <Plus size={14} /> Attach Sequence Node
                  </button>
                </div>
              </div>

              <div style={{ marginTop: 40, padding: 24, background: 'var(--bg-hover)', borderRadius: 16, border: '1px solid var(--border)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                  <Clock size={16} color="var(--accent)" />
                  <span style={{ fontSize: 13, fontWeight: 700 }}>Execution Trigger</span>
                </div>
                <input 
                  type="datetime-local" 
                  className="input-field"
                  style={{ background: 'var(--bg-primary)', fontSize: 12 }}
                  value={newFlow.schedule_time}
                  onChange={e => setNewFlow({...newFlow, schedule_time: e.target.value})}
                />
                <p style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 8 }}>Leave empty for manual trigger-only execution.</p>
              </div>
            </div>

            <div style={{ padding: '24px 32px', borderTop: '1px solid var(--border)', display: 'flex', gap: 12, background: 'var(--bg-primary)' }}>
              <button className="btn-primary" style={{ flex: 1, padding: 12, fontWeight: 700, borderRadius: 12 }} onClick={handleCreate} disabled={!newFlow.name || newFlow.steps.length === 0}>
                <Save size={18} /> Initialize Pipeline
              </button>
              <button className="btn-secondary" style={{ flex: 1, padding: 12, borderRadius: 12 }} onClick={() => setIsBuilding(false)}>Discard</button>
            </div>
          </div>
        )}
      </div>

      {/* Live Execution Monitor Overlay */}
      {activeRun && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(12px)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 40 }}>
          <div className="card fade-in" style={{ width: 600, padding: 40, background: 'var(--bg-secondary)', border: '1px solid var(--accent)', borderRadius: 24, boxShadow: '0 0 100px rgba(139, 92, 246, 0.2)' }}>
            <div style={{ textAlign: 'center', marginBottom: 40 }}>
              <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'var(--accent-glow)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
                <Loader2 size={32} className="spin" color="var(--accent-bright)" />
              </div>
              <h2 style={{ fontSize: 24, fontWeight: 800, marginBottom: 8 }}>{activeRun.name} in Progress</h2>
              <p style={{ color: 'var(--text-secondary)' }}>Ecosystem is currently processing sequence logic...</p>
            </div>

            <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', gap: 32 }}>
              <div style={{ position: 'absolute', left: 19, top: 0, bottom: 0, width: 2, background: 'var(--border)', opacity: 0.3 }} />
              <div style={{ position: 'absolute', left: 19, top: 0, width: 2, height: `${(currentStep / (activeRun.steps.length - 1)) * 100}%`, background: 'var(--accent)', transition: 'height 0.8s ease' }} />
              
              {activeRun.steps.map((step, i) => {
                const agent = AVAILABLE_AGENTS.find(a => a.id === step.agent_id)
                const isDone = i < currentStep
                const isActive = i === currentStep
                
                return (
                  <div key={i} style={{ display: 'flex', gap: 24, alignItems: 'center', opacity: isActive || isDone ? 1 : 0.3, transition: 'opacity 0.4s' }}>
                    <div style={{ width: 40, height: 40, borderRadius: '50%', background: isDone ? 'var(--success)' : isActive ? 'var(--accent)' : 'var(--bg-hover)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1, boxShadow: isActive ? `0 0 20px ${agent?.color}50` : 'none' }}>
                      {isDone ? <CheckCircle2 size={24} color="#000" /> : <div style={{ fontSize: 14, fontWeight: 900, color: '#000' }}>{i + 1}</div>}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 14, fontWeight: 700 }}>{agent?.name}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{isActive ? 'Processing instructions...' : isDone ? 'Output verified and cached.' : 'Waiting in queue...'}</div>
                    </div>
                    {isActive && <Zap size={18} color="var(--accent-bright)" className="pulse" />}
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      )}

      <style dangerouslySetInnerHTML={{ __html: `
        .glass-card { background: rgba(255,255,255,0.02); backdrop-filter: blur(8px); }
        .hover-glow:hover { border-color: var(--accent) !important; box-shadow: 0 0 30px rgba(139, 92, 246, 0.1); }
        .spin { animation: spin 2s linear infinite; }
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        .pulse { animation: pulse 1.5s ease-in-out infinite; }
        @keyframes pulse { 0%, 100% { opacity: 0.5; transform: scale(1); } 50% { opacity: 1; transform: scale(1.1); } }
      `}} />
    </div>
  )
}
