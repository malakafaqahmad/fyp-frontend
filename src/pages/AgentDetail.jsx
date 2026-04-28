import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { 
  Bot, Save, Play, ArrowLeft, Settings, 
  Cpu, Send, CheckCircle, AlertCircle 
} from 'lucide-react'
import { useChat } from '../context/ChatContext'

export default function AgentDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { sendMessage, loading, messages } = useChat()
  const [config, setConfig] = useState({
    model: 'gpt-4o',
    temperature: 0.7,
    system_prompt: '',
    capabilities: [],
    custom_config: {}
  })
  const [testInput, setTestInput] = useState('')
  const [saving, setSaving] = useState(false)
  const [msg, setMsg] = useState(null)

  useEffect(() => {
    fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:8000'}/api/agents/${id}`)
      .then(res => res.json())
      .then(data => setConfig(data))
  }, [id])

  const handleSave = async () => {
    setSaving(true)
    try {
      await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:8000'}/api/agents/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config)
      })
      setMsg({ type: 'success', text: 'Configuration saved successfully!' })
    } catch (e) {
      setMsg({ type: 'error', text: 'Failed to save configuration.' })
    }
    setSaving(false)
    setTimeout(() => setMsg(null), 3000)
  }

  const handleTest = async () => {
    if (!testInput.trim()) return
    await sendMessage(testInput, `test-${id}`)
  }

  const lastTestResponse = messages.filter(m => m.id?.includes(`test-${id}`)).pop()

  return (
    <div className="fade-in" style={{ padding: 20 }}>
      <header style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 32 }}>
        <button onClick={() => navigate('/agents')} className="btn-secondary" style={{ padding: 8, borderRadius: '50%' }}>
          <ArrowLeft size={20} />
        </button>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 800, textTransform: 'capitalize' }}>{id.replace('-', ' ')} Configuration</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: 13 }}>Tweak behavioral parameters and test agent logic in isolation.</p>
        </div>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 400px', gap: 24 }}>
        {/* Config Form */}
        <div className="card" style={{ padding: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
            <Settings size={20} color="var(--accent)" />
            <h2 style={{ fontSize: 18, fontWeight: 700 }}>Agent Parameters</h2>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 700, marginBottom: 8, color: 'var(--text-muted)' }}>MODEL ENDPOINT</label>
              <select 
                className="input-field" 
                value={config.model}
                onChange={e => setConfig({...config, model: e.target.value})}
              >
                <option value="gpt-4o">GPT-4o (Standard)</option>
                <option value="claude-3-5-sonnet">Claude 3.5 Sonnet</option>
                <option value="llama-3-70b">Llama 3 70B</option>
              </select>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 700, marginBottom: 8, color: 'var(--text-muted)' }}>TEMPERATURE ({config.temperature})</label>
              <input 
                type="range" min="0" max="1" step="0.1" 
                style={{ width: '100%' }}
                value={config.temperature}
                onChange={e => setConfig({...config, temperature: parseFloat(e.target.value)})}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 700, marginBottom: 8, color: 'var(--text-muted)' }}>SYSTEM INSTRUCTIONS</label>
              <textarea 
                className="input-field"
                style={{ height: 100, padding: 12, lineHeight: 1.6 }}
                placeholder="Direct behavior, tone, and constraints..."
                value={config.system_prompt}
                onChange={e => setConfig({...config, system_prompt: e.target.value})}
              />
            </div>

            {/* --- Specialized Config Sections --- */}
            <hr style={{ border: 'none', borderTop: '1px solid var(--border)', margin: '10px 0' }} />
            
            {id === 'email' && (
              <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <h3 style={{ fontSize: 14, fontWeight: 700, color: 'var(--accent)' }}>Email Specifics</h3>
                <div>
                  <label style={{ display: 'block', fontSize: 11, fontWeight: 700, marginBottom: 6 }}>DEFAULT RECIPIENT</label>
                  <input className="input-field" value={config.custom_config?.default_recipient || ''} onChange={e => setConfig({...config, custom_config: {...config.custom_config, default_recipient: e.target.value}})} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: 11, fontWeight: 700, marginBottom: 6 }}>SIGNATURE</label>
                  <textarea className="input-field" style={{ height: 60 }} value={config.custom_config?.signature || ''} onChange={e => setConfig({...config, custom_config: {...config.custom_config, signature: e.target.value}})} />
                </div>
              </div>
            )}

            {id === 'scout' && (
              <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <h3 style={{ fontSize: 14, fontWeight: 700, color: 'var(--accent)' }}>Search Strategy</h3>
                <div>
                  <label style={{ display: 'block', fontSize: 11, fontWeight: 700, marginBottom: 6 }}>TOP K RESULTS ({config.custom_config?.n_results || 3})</label>
                  <input type="range" min="1" max="10" value={config.custom_config?.n_results || 3} onChange={e => setConfig({...config, custom_config: {...config.custom_config, n_results: parseInt(e.target.value)}})} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: 11, fontWeight: 700, marginBottom: 6 }}>RETRIEVAL TYPE</label>
                  <select className="input-field" value={config.custom_config?.ret_type || 'semantic'} onChange={e => setConfig({...config, custom_config: {...config.custom_config, ret_type: e.target.value}})}>
                    <option value="semantic">Semantic (Vector)</option>
                    <option value="keyword">Keyword (BM25)</option>
                    <option value="hybrid">Hybrid</option>
                  </select>
                </div>
              </div>
            )}

            {id === 'abstract' && (
              <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <h3 style={{ fontSize: 14, fontWeight: 700, color: 'var(--accent)' }}>Summarization Tone</h3>
                <div>
                  <label style={{ display: 'block', fontSize: 11, fontWeight: 700, marginBottom: 6 }}>DETAIL LEVEL</label>
                  <select className="input-field" value={config.custom_config?.detail_level || 'medium'} onChange={e => setConfig({...config, custom_config: {...config.custom_config, detail_level: e.target.value}})}>
                    <option value="concise">Concise (One-liner)</option>
                    <option value="medium">Standard Executive</option>
                    <option value="high">Deep Technical</option>
                  </select>
                </div>
              </div>
            )}

            {id === 'task' && (
              <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <h3 style={{ fontSize: 14, fontWeight: 700, color: 'var(--accent)' }}>Task Management</h3>
                <div>
                  <label style={{ display: 'block', fontSize: 11, fontWeight: 700, marginBottom: 6 }}>DEFAULT PRIORITY</label>
                  <select className="input-field" value={config.custom_config?.priority || 'medium'} onChange={e => setConfig({...config, custom_config: {...config.custom_config, priority: e.target.value}})}>
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="critical">Critical</option>
                  </select>
                </div>
              </div>
            )}

            {id === 'explorer' && (
              <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <h3 style={{ fontSize: 14, fontWeight: 700, color: 'var(--accent)' }}>Search & Research</h3>
                <div>
                  <label style={{ display: 'block', fontSize: 11, fontWeight: 700, marginBottom: 6 }}>SEARCH ENGINE</label>
                  <select className="input-field" value={config.custom_config?.engine || 'google'} onChange={e => setConfig({...config, custom_config: {...config.custom_config, engine: e.target.value}})}>
                    <option value="google">Google Search (Verified)</option>
                    <option value="bing">Bing</option>
                    <option value="duckduckgo">DuckDuckGo (Privacy)</option>
                  </select>
                </div>
                <div style={{ display: 'flex', gap: 10 }}>
                  <div style={{ flex: 1 }}>
                    <label style={{ display: 'block', fontSize: 11, fontWeight: 700, marginBottom: 6 }}>REGION</label>
                    <input className="input-field" placeholder="US, UK, PK..." value={config.custom_config?.region || ''} onChange={e => setConfig({...config, custom_config: {...config.custom_config, region: e.target.value}})} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <label style={{ display: 'block', fontSize: 11, fontWeight: 700, marginBottom: 6 }}>SAFE SEARCH</label>
                    <select className="input-field" value={config.custom_config?.safe || 'moderate'} onChange={e => setConfig({...config, custom_config: {...config.custom_config, safe: e.target.value}})}>
                      <option value="off">Off</option>
                      <option value="moderate">Moderate</option>
                      <option value="strict">Strict</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            {id === 'linguist' && (
              <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <h3 style={{ fontSize: 14, fontWeight: 700, color: 'var(--accent)' }}>Neural Translation</h3>
                <div>
                  <label style={{ display: 'block', fontSize: 11, fontWeight: 700, marginBottom: 6 }}>TARGET LANGUAGE</label>
                  <input className="input-field" placeholder="English, Urdu, French..." value={config.custom_config?.target_lang || ''} onChange={e => setConfig({...config, custom_config: {...config.custom_config, target_lang: e.target.value}})} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: 11, fontWeight: 700, marginBottom: 6 }}>TRANSLATION TONE</label>
                  <select className="input-field" value={config.custom_config?.tone || 'formal'} onChange={e => setConfig({...config, custom_config: {...config.custom_config, tone: e.target.value}})}>
                    <option value="formal">Formal / Business</option>
                    <option value="informal">Informal / Casual</option>
                    <option value="technical">Technical / Precise</option>
                  </select>
                </div>
              </div>
            )}

            {id === 'counsel' && (
              <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <h3 style={{ fontSize: 14, fontWeight: 700, color: 'var(--accent)' }}>Legal Governance</h3>
                <div>
                  <label style={{ display: 'block', fontSize: 11, fontWeight: 700, marginBottom: 6 }}>JURISDICTION</label>
                  <input className="input-field" placeholder="US-NY, International, etc." value={config.custom_config?.law || ''} onChange={e => setConfig({...config, custom_config: {...config.custom_config, law: e.target.value}})} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: 11, fontWeight: 700, marginBottom: 6 }}>RISK SENSITIVITY</label>
                  <input type="range" min="1" max="10" value={config.custom_config?.risk || 5} onChange={e => setConfig({...config, custom_config: {...config.custom_config, risk: parseInt(e.target.value)}})} />
                </div>
              </div>
            )}

            {id === 'ops' && (
              <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <h3 style={{ fontSize: 14, fontWeight: 700, color: 'var(--accent)' }}>System Monitoring</h3>
                <div>
                  <label style={{ display: 'block', fontSize: 11, fontWeight: 700, marginBottom: 6 }}>LOG RETENTION (DAYS)</label>
                  <input className="input-field" type="number" value={config.custom_config?.retention || 30} onChange={e => setConfig({...config, custom_config: {...config.custom_config, retention: parseInt(e.target.value)}})} />
                </div>
              </div>
            )}

            <button 
              className="btn-primary" 
              style={{ padding: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}
              onClick={handleSave}
              disabled={saving}
            >
              <Save size={18} /> {saving ? 'Saving...' : 'Update Configuration'}
            </button>
            {msg && (
              <div style={{ 
                padding: '10px 16px', borderRadius: 8, fontSize: 13, display: 'flex', alignItems: 'center', gap: 8,
                background: msg.type === 'success' ? 'var(--success-glow)' : 'var(--error-glow)',
                color: msg.type === 'success' ? 'var(--success)' : 'var(--error)',
                border: `1px solid ${msg.type === 'success' ? 'var(--success)' : 'var(--error)'}`
              }}>
                {msg.type === 'success' ? <CheckCircle size={16} /> : <AlertCircle size={16} />}
                {msg.text}
              </div>
            )}
          </div>
        </div>

        {/* Playground */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          <div className="card" style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            <div style={{ padding: 16, background: 'var(--bg-secondary)', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 8 }}>
              <Play size={16} color="var(--success)" />
              <span style={{ fontSize: 14, fontWeight: 700 }}>Isolation Playground</span>
            </div>
            <div style={{ flex: 1, padding: 16, overflowY: 'auto', background: '#0a0a0a', fontSize: 13 }}>
              {lastTestResponse ? (
                <div className="fade-in">
                  <div style={{ color: 'var(--accent)', fontWeight: 700, marginBottom: 8 }}>Thinking / Response:</div>
                  <div style={{ color: '#ccc', lineHeight: 1.6, marginBottom: 16 }}>{lastTestResponse.content}</div>
                  
                  {lastTestResponse.execution_results?.length > 0 && (
                    <div style={{ borderTop: '1px solid #333', paddingTop: 16 }}>
                      <div style={{ color: 'var(--success)', fontWeight: 700, marginBottom: 10, fontSize: 11, textTransform: 'uppercase' }}>Functional Execution Results:</div>
                      {lastTestResponse.execution_results.map((res, i) => (
                        <div key={i} style={{ background: '#111', padding: 12, borderRadius: 8, border: '1px solid #222', marginBottom: 10 }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                            <span style={{ fontWeight: 800, color: 'var(--accent-bright)' }}>{res.action_type || 'Result'}</span>
                            <span style={{ fontSize: 10, color: '#555' }}>Status: {res.status}</span>
                          </div>
                          <pre style={{ margin: 0, whiteSpace: 'pre-wrap', color: '#888', fontSize: 11 }}>
                            {JSON.stringify(res.data, null, 2)}
                          </pre>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', textAlign: 'center' }}>
                  Send a test message to see how the agent responds with current settings.
                </div>
              )}
            </div>
            <div style={{ padding: 16, background: 'var(--bg-secondary)', borderTop: '1px solid var(--border)' }}>
              <div style={{ display: 'flex', gap: 8 }}>
                <input 
                  className="input-field" 
                  placeholder="Test prompt..."
                  value={testInput}
                  onChange={e => setTestInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleTest()}
                />
                <button className="btn-primary" style={{ padding: 8 }} onClick={handleTest} disabled={loading || !testInput.trim()}>
                  <Send size={18} />
                </button>
              </div>
            </div>
          </div>

          <div className="card" style={{ padding: 20 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
              <Cpu size={20} color="var(--text-muted)" />
              <h3 style={{ fontSize: 15, fontWeight: 700 }}>Active Capabilities</h3>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {['Logic Tree V2', 'Knowledge RAG', 'Tool Access', 'Chain of Thought'].map(c => (
                <span key={c} style={{ fontSize: 11, padding: '4px 10px', background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: 6 }}>{c}</span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
