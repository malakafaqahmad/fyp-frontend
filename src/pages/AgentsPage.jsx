import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { 
  Bot, Zap, Send, Mail, CheckCircle, Calendar, 
  Search, FileText, Globe, Database, Shield, 
  Cpu, Activity, Briefcase, DollarSign, Scale, 
  Settings, Users, BarChart, Truck, PenTool, 
  Lock, Mic, LayoutGrid, List, Share2, Archive,
  Palette, Code, MessageCircle, Flag, ShieldAlert,
  Type, Hash, TrendingUp, Newspaper, Presentation,
  Layout, Radio, Navigation, Fingerprint, Smile,
  LineChart, Glasses, Workflow
} from 'lucide-react'
import { useChat } from '../context/ChatContext'
import ActionCard from '../components/ActionCard'

const AGENTS = [
  // --- Wave 1 ---
  { id: 'orch', name: 'Orchestrator', role: 'Core Engine', cat: 'Core', icon: Bot, color: '#8b5cf6', desc: 'Central reasoning unit that delegates tasks to specialized sub-agents.' },
  { id: 'email', name: 'Email Bot', role: 'Communications', cat: 'Productivity', icon: Mail, color: '#3b82f6', desc: 'Drafts and manages secure email correspondence.' },
  { id: 'task', name: 'Task Master', role: 'Management', cat: 'Productivity', icon: CheckCircle, color: '#10b981', desc: 'Deploys tickets and tracks project action items.' },
  { id: 'time', name: 'Time Keeper', role: 'Scheduling', cat: 'Productivity', icon: Calendar, color: '#f59e0b', desc: 'Autonomous calendar coordination and meeting booking.' },
  { id: 'scout', name: 'Knowledge Scout', role: 'RAG Search', cat: 'Analysis', icon: Search, color: '#ec4899', desc: 'Performs deep vector search across all ingested documents.' },
  { id: 'abstract', name: 'Abstractor', role: 'Summarization', cat: 'Analysis', icon: FileText, color: '#6366f1', desc: 'Distills complex documents into concise executive summaries.' },
  { id: 'linguist', name: 'Linguist', role: 'Translation', cat: 'Operations', icon: Globe, color: '#14b8a6', desc: 'Neural machine translation supporting 50+ languages.' },
  { id: 'harvester', name: 'Data Harvester', role: 'Extraction', cat: 'Analysis', icon: Database, color: '#8b5cf6', desc: 'Extracts structured data and tables from unstructured files.' },
  { id: 'gate', name: 'Gatekeeper', role: 'Compliance', cat: 'Security', icon: Shield, color: '#ef4444', desc: 'Monitors workflows for policy and regulatory compliance.' },
  { id: 'explorer', name: 'Web Explorer', role: 'Research', cat: 'Operations', icon: Globe, color: '#3b82f6', desc: 'Performs real-time information gathering from the web.' },
  { id: 'influencer', name: 'Influencer', role: 'Social Media', cat: 'Productivity', icon: Share2, color: '#f43f5e', desc: 'Crafts high-impact social media copy and strategies.' },
  { id: 'care', name: 'Care Agent', role: 'Support', cat: 'Operations', icon: Users, color: '#06b6d4', desc: 'Automates customer responses and sentiment tracking.' },
  { id: 'controller', name: 'Controller', role: 'Finance', cat: 'Operations', icon: DollarSign, color: '#22c55e', desc: 'Audits financial documents and processes invoices.' },
  { id: 'counsel', name: 'Counsel', role: 'Legal', cat: 'Operations', icon: Scale, color: '#64748b', desc: 'Reviews contracts for risks and legal terminology.' },
  { id: 'ops', name: 'Ops Guard', role: 'Monitoring', cat: 'Security', icon: Settings, color: '#475569', desc: 'Vigilant monitoring of system health and security logs.' },
  { id: 'talent', name: 'Talent Scout', role: 'HR', cat: 'Operations', icon: Briefcase, color: '#a855f7', desc: 'Screens candidates and automates recruitment cycles.' },
  { id: 'closer', name: 'Closer', role: 'Sales', cat: 'Operations', icon: BarChart, color: '#f97316', desc: 'Optimizes sales funnels and drafts outreach sequences.' },
  { id: 'logistics', name: 'Logistics Hub', role: 'Supply Chain', cat: 'Operations', icon: Truck, color: '#0ea5e9', desc: 'Tracks shipments and optimizes delivery workflows.' },
  { id: 'scribe', name: 'Ghost Writer', role: 'Marketing', cat: 'Productivity', icon: PenTool, color: '#d946ef', desc: 'Generates creative marketing and long-form content.' },
  { id: 'audit', name: 'Audit Bot', role: 'Security', cat: 'Security', icon: Lock, color: '#334155', desc: 'Performs deep security audits and anomaly detection.' },
  { id: 'minutes', name: 'Scribe', role: 'Transcription', cat: 'Analysis', icon: Mic, color: '#6d28d9', desc: 'Converts meeting recordings to structured minutes.' },

  // --- Wave 2 (New 20 Agents) ---
  { id: 'archivist', name: 'Archivist', role: 'Storage', cat: 'Analysis', icon: Archive, color: '#a1a1aa', desc: 'Long-term cold storage and retrieval optimization for old data.' },
  { id: 'creative', name: 'Creative Lead', role: 'Design', cat: 'Creative', icon: Palette, color: '#f43f5e', desc: 'High-level design concepts and visual strategy ideation.' },
  { id: 'code', name: 'Code Pilot', role: 'Development', cat: 'Intelligence', icon: Code, color: '#2dd4bf', desc: 'Generates code snippets and technical documentation logic.' },
  { id: 'debate', name: 'Debate Master', role: 'Critical Thinking', cat: 'Intelligence', icon: MessageCircle, color: '#fb923c', desc: 'Critical thinking and counter-argument simulation for decision making.' },
  { id: 'event', name: 'Event Planner', role: 'Events', cat: 'Operations', icon: Flag, color: '#818cf8', desc: 'Comprehensive logistics for planning and executing large events.' },
  { id: 'falcon', name: 'Falcon', role: 'Incident Response', cat: 'Security', icon: ShieldAlert, color: '#b91c1c', desc: 'Rapid security response and incident mitigation for breaches.' },
  { id: 'grammarian', name: 'Grammarian', role: 'Editing', cat: 'Productivity', icon: Type, color: '#4ade80', desc: 'Deep copy editing, proofreading, and style consistency checks.' },
  { id: 'headline', name: 'Headline Hero', role: 'Copywriting', cat: 'Productivity', icon: Hash, color: '#facc15', desc: 'Strategic hook and catchy title generation for articles/ads.' },
  { id: 'invest', name: 'Investment Aide', role: 'Finance', cat: 'Analysis', icon: TrendingUp, color: '#059669', desc: 'Simulated financial market trends and portfolio risk analysis.' },
  { id: 'journal', name: 'Journalist', role: 'News', cat: 'Creative', icon: Newspaper, color: '#1d4ed8', desc: 'Investigative reporting and source verification for stories.' },
  { id: 'keynote', name: 'Keynote Pro', role: 'Presentation', cat: 'Creative', icon: Presentation, color: '#6366f1', desc: 'Presentation structure and slide content ideation for speeches.' },
  { id: 'layout', name: 'Layout Logic', role: 'UI/UX', cat: 'Creative', icon: Layout, color: '#0ea5e9', desc: 'UI/UX design suggestions and wireframe flow logic for products.' },
  { id: 'media', name: 'Media Maven', role: 'PR', cat: 'Creative', icon: Radio, color: '#f472b6', desc: 'Press release drafting and high-level PR strategy management.' },
  { id: 'nav', name: 'Navigator', role: 'Travel', cat: 'Operations', icon: Navigation, color: '#0891b2', desc: 'Travel logistics, pathfinding, and itinerary coordination.' },
  { id: 'omni', name: 'Omni-Search', role: 'Aggregation', cat: 'Intelligence', icon: Search, color: '#fbbf24', desc: 'Cross-platform search orchestration across multiple data silos.' },
  { id: 'pattern', name: 'Pattern Finder', role: 'Data Science', cat: 'Analysis', icon: Fingerprint, color: '#8b5cf6', desc: 'Anomaly detection and trend identification in complex datasets.' },
  { id: 'quick', name: 'Quick Responder', role: 'Triage', cat: 'Productivity', icon: Zap, color: '#f59e0b', desc: 'Ultra-fast acknowledgment and triage for incoming messages.' },
  { id: 'sentry', name: 'Sentiment Sentry', role: 'Mood Analysis', cat: 'Intelligence', icon: Smile, color: '#4ade80', desc: 'Real-time mood and tone monitoring across communications.' },
  { id: 'tracker', name: 'Trend Tracker', role: 'Roadmap', cat: 'Analysis', icon: LineChart, color: '#3b82f6', desc: 'Future-proofing and roadmap suggestions based on data trends.' },
  { id: 'uxr', name: 'UX Researcher', role: 'User Insights', cat: 'Intelligence', icon: Glasses, color: '#6366f1', desc: 'User persona creation and feedback analysis for research.' },
]

const CATEGORIES = ['All', 'Core', 'Productivity', 'Analysis', 'Operations', 'Security', 'Creative', 'Intelligence'];

export default function AgentsPage() {
  const { input, setInput, loading, sendMessage, messages } = useChat()
  const navigate = useNavigate()
  const [filter, setFilter] = useState('All')
  const [search, setSearch] = useState('')
  const [view, setView] = useState('grid')
  const [selectedAgent, setSelectedAgent] = useState(null)
  const [selectedAgentConfig, setSelectedAgentConfig] = useState(null)
  
  const [logs, setLogs] = useState([
    { ts: new Date().toLocaleTimeString(), text: 'Agentic Enterprise Ecosystem V3.0 initialized.', type: 'info' },
    { ts: new Date().toLocaleTimeString(), text: 'All 41 specialized entries heartbeating...', type: 'info' }
  ])
  const feedRef = useRef(null)

  useEffect(() => {
    const interval = setInterval(() => {
      if (Math.random() > 0.8) {
        const agent = AGENTS[Math.floor(Math.random() * AGENTS.length)]
        const actions = ['heartbeat sent', 'cache indexed', 'security scan passed', 'resource synced', 'logic branch verified']
        const action = actions[Math.floor(Math.random() * actions.length)]
        setLogs(prev => [...prev.slice(-40), { 
          ts: new Date().toLocaleTimeString(), 
          text: `[${agent.name}]: ${action}`, 
          type: 'agent' 
        }])
      }
    }, 3000)
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    feedRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [logs, loading])

  useEffect(() => {
    if (selectedAgent) {
      setSelectedAgentConfig(null)
      fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:8000'}/api/agents/${selectedAgent.id}`)
        .then(res => res.json())
        .then(data => setSelectedAgentConfig(data))
        .catch(() => setSelectedAgentConfig({ system_prompt: 'High-fidelity logic not initialized.' }))
    }
  }, [selectedAgent])

  const lastMsg = messages[messages.length - 1]
  const actions = lastMsg?.role === 'assistant' ? lastMsg.action_cards : []
  const reasoning = lastMsg?.role === 'assistant' ? lastMsg.steps : []

  useEffect(() => {
    if (reasoning?.length > 0) {
      const newLogs = reasoning.map(step => ({
        ts: new Date().toLocaleTimeString(),
        text: `${step.node}: ${step.details}`,
        type: step.status === 'blocked' ? 'error' : 'agent'
      }))
      setLogs(prev => [...prev.slice(-100), ...newLogs])
    }
  }, [reasoning])

  const handleTrigger = async () => {
    if (!input.trim()) return
    setLogs(prev => [...prev, { ts: new Date().toLocaleTimeString(), text: `User request received. Activating Enterprise Orchestrator.`, type: 'user' }])
    await sendMessage(null, 'enterprise-ecosystem-v3')
  }

  const filteredAgents = AGENTS.filter(a => 
    (filter === 'All' || a.cat === filter) &&
    (a.name.toLowerCase().includes(search.toLowerCase()) || a.desc.toLowerCase().includes(search.toLowerCase()))
  )

  return (
    <div className="fade-in" style={{ height: '100%', display: 'flex', flexDirection: 'column', gap: 20 }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1 style={{ fontSize: 28, fontWeight: 800, marginBottom: 4, display: 'flex', alignItems: 'center', gap: 12 }}>
            <Zap size={28} color="var(--accent-bright)" /> Enterprise Ecosystem
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>
            Manage and orchestrate **41 specialized autonomous entities** for any enterprise workload.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button 
            className="btn-secondary" 
            onClick={() => navigate('/orchestrations')}
            style={{ display: 'flex', alignItems: 'center', gap: 8, height: 36, fontSize: 13, border: '1px solid var(--accent)' }}
          >
            <Workflow size={16} color="var(--accent-bright)" /> Orchestrations
          </button>
          <div style={{ position: 'relative' }}>
            <Search size={14} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input className="input-field" placeholder="Search 41 skills..." style={{ paddingLeft: 34, fontSize: 13, width: 200, height: 36 }} value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <div style={{ display: 'flex', background: 'var(--bg-secondary)', padding: 4, borderRadius: 8, border: '1px solid var(--border)' }}>
            <button onClick={() => setView('grid')} style={{ padding: '4px 8px', borderRadius: 6, background: view === 'grid' ? 'var(--bg-hover)' : 'transparent', border: 'none', color: view === 'grid' ? 'var(--accent-bright)' : 'var(--text-muted)', cursor: 'pointer' }}>
              <LayoutGrid size={16} />
            </button>
            <button onClick={() => setView('list')} style={{ padding: '4px 8px', borderRadius: 6, background: view === 'list' ? 'var(--bg-hover)' : 'transparent', border: 'none', color: view === 'list' ? 'var(--accent-bright)' : 'var(--text-muted)', cursor: 'pointer' }}>
              <List size={16} />
            </button>
          </div>
        </div>
      </header>

      <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 4 }}>
        {CATEGORIES.map(cat => (
          <button key={cat} onClick={() => setFilter(cat)}
            style={{
              padding: '6px 14px', borderRadius: 20, fontSize: 12, fontWeight: 600,
              background: filter === cat ? 'var(--accent-glow)' : 'var(--bg-secondary)',
              color: filter === cat ? 'var(--accent-bright)' : 'var(--text-secondary)',
              border: `1px solid ${filter === cat ? 'var(--accent)' : 'var(--border)'}`,
              cursor: 'pointer', whiteSpace: 'nowrap', transition: 'all 0.2s'
            }}
          >
            {cat}
          </button>
        ))}
      </div>

      <div style={{ flex: 1, display: 'flex', gap: 20, minHeight: 0 }}>
        {/* Agent Roster */}
        <div style={{ flex: 1, overflowY: 'auto', paddingRight: 4, display: 'grid', gridTemplateColumns: view === 'grid' ? 'repeat(auto-fill, minmax(200px, 1fr))' : '1fr', gap: 12 }}>
          {filteredAgents.map(agent => (
            <div key={agent.id} className={`card ${selectedAgent?.id === agent.id ? 'active-agent' : ''}`} 
              onClick={() => setSelectedAgent(agent)}
              style={{ 
                padding: 16, display: 'flex', flexDirection: view === 'grid' ? 'column' : 'row', 
                alignItems: view === 'grid' ? 'flex-start' : 'center', gap: 12, position: 'relative', 
                overflow: 'hidden', cursor: 'pointer', border: selectedAgent?.id === agent.id ? '1px solid var(--accent)' : '1px solid var(--border)'
              }}>
              <div style={{ width: 34, height: 34, borderRadius: 8, background: agent.color + '15', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <agent.icon size={16} color={agent.color} />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 1 }}>
                  <h3 style={{ fontSize: 13, fontWeight: 700 }}>{agent.name}</h3>
                  <div style={{ fontSize: 8, fontWeight: 800, padding: '1px 5px', borderRadius: 4, background: 'var(--bg-hover)', color: 'var(--text-muted)', textTransform: 'uppercase' }}>{agent.cat}</div>
                </div>
                <div style={{ fontSize: 10, color: agent.color, fontWeight: 600, marginBottom: 2 }}>{agent.role}</div>
                {view === 'grid' && <p style={{ fontSize: 11, color: 'var(--text-secondary)', lineHeight: 1.4, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{agent.desc}</p>}
              </div>
              {selectedAgent?.id === agent.id && <div style={{ position: 'absolute', top: 6, right: 6, width: 6, height: 6, borderRadius: '50%', background: 'var(--accent-bright)', boxShadow: '0 0 10px var(--accent)' }} />}
              <div style={{ position: 'absolute', bottom: 0, left: 0, width: '100%', height: 2, background: agent.color, opacity: selectedAgent?.id === agent.id ? 1 : 0.2 }} />
            </div>
          ))}
        </div>

        {/* Detailed Pane / Control Center */}
        <div style={{ width: 440, display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Agent Inspector */}
          {selectedAgent && (
            <div className="card fade-in" style={{ padding: 20, background: 'var(--bg-secondary)', border: '1px solid var(--accent)' }}>
              <div style={{ display: 'flex', gap: 16, marginBottom: 16 }}>
                <div style={{ width: 56, height: 56, borderRadius: 14, background: selectedAgent.color + '22', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <selectedAgent.icon size={32} color={selectedAgent.color} />
                </div>
                <div>
                  <h2 style={{ fontSize: 20, fontWeight: 800 }}>{selectedAgent.name}</h2>
                  <div style={{ fontSize: 13, color: selectedAgent.color, fontWeight: 600 }}>{selectedAgent.role}</div>
                </div>
              </div>
              <p style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: 20 }}>{selectedAgent.desc}</p>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Capabilities</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {(selectedAgentConfig?.capabilities || ['Autonomous Logic', 'Secure Handoff']).map(cap => (
                    <span key={cap} style={{ fontSize: 11, padding: '4px 10px', borderRadius: 6, background: 'var(--bg-primary)', border: '1px solid var(--border)' }}>{cap}</span>
                  ))}
                </div>
              </div>

              <div style={{ marginTop: 20 }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--accent-bright)', textTransform: 'uppercase', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Fingerprint size={12} /> Autonomous Persona Logic
                </div>
                <div style={{ 
                  background: 'rgba(0,0,0,0.3)', padding: 12, borderRadius: 8, border: '1px solid #333', 
                  maxHeight: 120, overflowY: 'auto', fontSize: 12, lineHeight: 1.5, color: '#aaa', fontStyle: 'italic'
                }}>
                  {selectedAgentConfig?.system_prompt || 'Syncing persona from backend...'}
                </div>
              </div>
              
              <div style={{ marginTop: 24, display: 'flex', gap: 10 }}>
                <button 
                  className="btn-primary" 
                  style={{ flex: 1, height: 36, fontSize: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}
                  disabled={loading}
                  onClick={async () => {
                    const goal = prompt(`Instructions for ${selectedAgent.name}:`, `Manual ${selectedAgent.role} sequence...`)
                    if (goal) {
                      setLogs(prev => [...prev, { ts: new Date().toLocaleTimeString(), text: `Manual Triggered on ${selectedAgent.name}: "${goal}"`, type: 'user' }])
                      await sendMessage(goal, `enterprise-${selectedAgent.id}`)
                    }
                  }}
                >
                  <Zap size={14} /> Run Quick Action
                </button>
                <button 
                  className="btn-secondary" 
                  style={{ flex: 1, height: 36, fontSize: 12 }} 
                  onClick={() => navigate(`/agent/${selectedAgent.id}`)}
                >
                  Full Configuration
                </button>
              </div>
            </div>
          )}

          <div className="card" style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--bg-secondary)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14, fontWeight: 700 }}>
                <Cpu size={16} color="var(--accent-bright)" /> Enterprise Stream
              </div>
              {loading && <div style={{ fontSize: 10, background: 'var(--accent-glow)', color: 'var(--accent-bright)', padding: '2px 8px', borderRadius: 6, fontWeight: 700 }}>ORCHESTRATING...</div>}
            </div>
            <div style={{ flex: 1, overflowY: 'auto', padding: 16, background: '#0a0a0a', display: 'flex', flexDirection: 'column', gap: 8 }}>
              {logs.map((log, i) => (
                <div key={i} style={{ display: 'flex', gap: 10, fontSize: 12, fontFamily: 'monospace' }}>
                  <span style={{ color: '#555', flexShrink: 0 }}>[{log.ts}]</span>
                  <span style={{ 
                    color: log.type === 'user' ? '#8b5cf6' : log.type === 'error' ? '#ef4444' : log.type === 'agent' ? '#10b981' : '#ccc',
                    wordBreak: 'break-word'
                  }}>
                    {log.text}
                  </span>
                </div>
              ))}
              <div ref={feedRef} />
            </div>
            <div style={{ padding: 12, borderTop: '1px solid var(--border)', background: 'var(--bg-secondary)' }}>
              <div style={{ display: 'flex', gap: 8 }}>
                <textarea 
                  className="input-field"
                  placeholder="Ask the Enterprise Ecosystem..."
                  style={{ flex: 1, height: 40, resize: 'none', fontSize: 13 }}
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleTrigger()}
                />
                <button className="btn-primary" onClick={handleTrigger} disabled={loading || !input.trim()} style={{ width: 40, height: 40, padding: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Send size={16} />
                </button>
              </div>
            </div>
          </div>

          <div className="card" style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', maxHeight: '30%' }}>
            <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 8, fontSize: 14, fontWeight: 700 }}>
              <Activity size={16} color="var(--success)" /> Output
            </div>
            <div style={{ flex: 1, overflowY: 'auto', padding: 12, display: 'flex', flexDirection: 'column', gap: 10 }}>
              {actions?.length > 0 ? (
                actions.map((card, i) => (
                  <ActionCard key={i} card={card} />
                ))
              ) : (
                <div style={{ height: '100%', display: 'flex', flexDir: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontSize: 12 }}>
                  Standby...
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
