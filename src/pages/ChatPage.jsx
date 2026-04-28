import { useState, useRef, useEffect } from 'react'
import { useChat } from '../context/ChatContext'
import { useAuth } from '../context/AuthContext'
import api, { fetchThreads, getThreadHistory, deleteThread } from '../services/api'
import ActionCard from '../components/ActionCard'
import {
  MessageSquare, Send, ChevronDown, ChevronUp, Shield, Brain,
  Database, RefreshCw, Zap, AlertCircle, FileText, Bot, User, Plus, Trash2
} from 'lucide-react'

const NODE_ICONS = {
  'Security Check': Shield,
  'Query Planner': Brain,
  'Retrieval': Database,
  'Self-Correction': RefreshCw,
  'Answer Generation': MessageSquare,
  'Action Classifier': Zap,
}

const NODE_COLORS = {
  'passed': 'var(--success)',
  'done': 'var(--info)',
  'blocked': 'var(--danger)',
  'retrying': 'var(--warning)',
  'empty': 'var(--warning)',
  'no_results': 'var(--warning)',
}

function ReasoningSteps({ steps }) {
  const [open, setOpen] = useState(false)
  if (!steps?.length) return null
  return (
    <div style={{ marginTop: 10 }}>
      <div className="accordion-header" onClick={() => setOpen(!open)}>
        <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <Brain size={13} /> Reasoning Steps ({steps.length})
        </span>
        {open ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
      </div>
      {open && (
        <div className="fade-in" style={{
          padding: '12px 14px', background: 'var(--bg-secondary)',
          border: '1px solid var(--border)', borderTop: 'none',
          borderRadius: '0 0 8px 8px',
        }}>
          {steps.map((step, i) => {
            const Icon = NODE_ICONS[step.node] || Zap
            const color = NODE_COLORS[step.status] || 'var(--text-secondary)'
            return (
              <div key={i} style={{ display: 'flex', gap: 10, marginBottom: i < steps.length - 1 ? 10 : 0 }}>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                  <div style={{
                    width: 28, height: 28, borderRadius: '50%',
                    background: color + '22', border: `1px solid ${color}44`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                  }}>
                    <Icon size={13} color={color} />
                  </div>
                  {i < steps.length - 1 && (
                    <div style={{ width: 1, flex: 1, background: 'var(--border)', minHeight: 12, marginTop: 4 }} />
                  )}
                </div>
                <div style={{ paddingBottom: 6 }}>
                  <div style={{ fontSize: 12, fontWeight: 600, color, marginBottom: 2 }}>{step.node}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.5 }}>{step.details}</div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

function SourceChips({ sources }) {
  if (!sources?.length) return null
  return (
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
      {sources.slice(0, 5).map((s, i) => (
        <span key={i} className="source-chip">
          <FileText size={10} />
          {s.source} · {Math.round(s.score * 100)}%
        </span>
      ))}
    </div>
  )
}

const EXAMPLES = [
  'What are the action items from the meeting?',
  'Summarize the key decisions from the documents',
  'Email the project summary to the team',
  'Create tasks from the action items',
  'Schedule a follow-up meeting with the team',
]

function groupThreads(threads) {
  const groups = {
    'Today': [],
    'Yesterday': [],
    'Previous 7 Days': [],
    'Older': []
  };

  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  const sevenDaysAgo = new Date(today);
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

  threads.forEach(t => {
    const date = new Date(t.updated_at || Date.now());
    if (date >= today) groups['Today'].push(t);
    else if (date >= yesterday) groups['Yesterday'].push(t);
    else if (date >= sevenDaysAgo) groups['Previous 7 Days'].push(t);
    else groups['Older'].push(t);
  });

  return Object.entries(groups).filter(([_, items]) => items.length > 0);
}

export default function ChatPage() {
  const { 
    messages, 
    setMessages,
    input, 
    setInput, 
    loading, 
    sendMessage 
  } = useChat()
  const { user } = useAuth()
  
  const [threads, setThreads] = useState([])
  const [currentThreadId, setCurrentThreadId] = useState('default')
  const [fetchingHistory, setFetchingHistory] = useState(false)
  const bottomRef = useRef(null)

  const loadThreads = async () => {
    try {
      const response = await fetchThreads()
      setThreads(response.data.threads || [])
    } catch (e) {
      console.error('Failed to fetch threads', e)
    }
  }

  useEffect(() => {
    loadThreads()
  }, [])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(null, currentThreadId) }
  }

  const handleNewChat = () => {
    const freshId = `thread_${Date.now()}`
    setCurrentThreadId(freshId)
    setMessages([])
  }

  const selectThread = async (tid) => {
    if (tid === currentThreadId) return;
    setCurrentThreadId(tid)
    setMessages([])
    setFetchingHistory(true)
    try {
      const res = await getThreadHistory(tid)
      if (res.data.history) {
        // Map history to our message format
        const formatted = res.data.history.map(m => ({
          role: m.role,
          content: m.content,
          ts: new Date().toLocaleTimeString()
        }))
        setMessages(formatted)
      }
    } catch (e) {
      console.error("Failed to hydrate thread", e)
    } finally {
      setFetchingHistory(false)
    }
  }

  const handleDeleteThread = async (e, tid) => {
    e.stopPropagation()
    if (!window.confirm("Delete this conversation?")) return;
    try {
      await deleteThread(tid)
      if (tid === currentThreadId) {
        handleNewChat()
      }
      loadThreads()
    } catch (e) {
      alert("Failed to delete thread")
    }
  }

  const grouped = groupThreads(threads);

  return (
    <div style={{ display: 'flex', gap: 20, height: 'calc(100vh - 56px)' }} className="fade-in">
      {/* Gemini Sidebar */}
      <div style={{
        width: 260,
        background: 'var(--bg-secondary)',
        border: '1px solid var(--border)',
        borderRadius: 16,
        padding: '20px 12px',
        display: 'flex',
        flexDirection: 'column',
        gap: 16,
        flexShrink: 0
      }}>
        <button className="btn-primary" onClick={handleNewChat} style={{ 
          display: 'flex', alignItems: 'center', gap: 8, justifyContent: 'center', fontSize: 13 
        }}>
          <Plus size={16} /> New Chat
        </button>

        <div style={{ flex: 1, overflowY: 'auto', paddingRight: 4 }}>
          {grouped.length === 0 ? (
            <div style={{ padding: '20px 10px', textAlign: 'center', color: 'var(--text-muted)', fontSize: 12 }}>
              No chat history yet.
            </div>
          ) : (
            grouped.map(([label, items]) => (
              <div key={label} style={{ marginBottom: 20 }}>
                <div style={{ fontSize: 10, color: 'var(--text-muted)', fontWeight: 700, padding: '0 10px 8px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  {label}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  {items.map(t => (
                    <div
                      key={t.thread_id}
                      className="thread-item-container"
                      onClick={() => selectThread(t.thread_id)}
                      style={{
                        position: 'relative',
                        padding: '10px 12px',
                        borderRadius: 10,
                        fontSize: 13,
                        cursor: 'pointer',
                        background: currentThreadId === t.thread_id ? 'var(--accent-glow)' : 'transparent',
                        color: currentThreadId === t.thread_id ? 'var(--accent-bright)' : 'var(--text-secondary)',
                        transition: 'all 0.2s',
                        border: '1px solid transparent',
                        borderColor: currentThreadId === t.thread_id ? 'rgba(139,92,246,0.3)' : 'transparent',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 10,
                        groupHeader: 'thread-item'
                      }}
                    >
                      <MessageSquare size={14} style={{ flexShrink: 0 }} />
                      <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1 }}>
                        {t.title}
                      </span>
                      
                      <button
                        className="delete-thread-btn"
                        onClick={(e) => handleDeleteThread(e, t.thread_id)}
                        style={{
                          background: 'transparent',
                          border: 'none',
                          color: 'var(--text-muted)',
                          cursor: 'pointer',
                          padding: 4,
                          borderRadius: 4,
                          display: 'none', // Shown via CSS hover
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>

        <div style={{ padding: '12px 6px', borderTop: '1px solid var(--border)', fontSize: 11, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 8 }}>
          <Shield size={12} color="var(--success)" /> Personal Workspace
        </div>
      </div>

      {/* Chat area */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        <div style={{ marginBottom: 20, flexShrink: 0, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
          <div>
            <h1 style={{ fontSize: 24, fontWeight: 800, marginBottom: 6, display: 'flex', alignItems: 'center', gap: 10 }}>
              <MessageSquare size={22} color="var(--accent-bright)" /> Agentic reasoning
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>
              Active Thread: <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{currentThreadId}</span>
            </p>
          </div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 6 }}>
            <User size={13} /> {user?.username}
          </div>
        </div>

        <div style={{ flex: 1, overflowY: 'auto', paddingRight: 4, marginBottom: 16 }}>
          {messages.length === 0 && !loading && (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', textAlign: 'center' }}>
              <div style={{
                width: 72, height: 72, borderRadius: 20, marginBottom: 20,
                background: 'linear-gradient(135deg, rgba(139,92,246,0.3), rgba(96,165,250,0.3))',
                border: '1px solid rgba(139,92,246,0.4)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                boxShadow: '0 0 40px rgba(139,92,246,0.2)',
              }}>
                <Bot size={32} color="var(--accent-bright)" />
              </div>
              <div style={{ fontSize: 20, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 8 }}>
                How can I help you today?
              </div>
              <div style={{ fontSize: 14, color: 'var(--text-muted)', marginBottom: 28, maxWidth: 480 }}>
                This is a secure, user-isolated session. I have access to your personal documents and can perform actions like drafting emails or scheduling meetings.
              </div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center', maxWidth: 580 }}>
                {EXAMPLES.map(ex => (
                  <button key={ex} className="btn-secondary" style={{ fontSize: 12, padding: '6px 14px' }}
                    onClick={() => sendMessage(ex, currentThreadId)}>
                    {ex}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {messages.map((msg, i) => (
              <div key={i} className="fade-in" style={{ display: 'flex', flexDirection: 'column', alignItems: msg.role === 'user' ? 'flex-end' : 'flex-start' }}>
                {msg.role === 'user' ? (
                  <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8, flexDirection: 'row-reverse' }}>
                    <div style={{
                      width: 30, height: 30, borderRadius: '50%', flexShrink: 0,
                      background: 'linear-gradient(135deg, var(--accent), #6d28d9)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}>
                      <User size={14} color="#fff" />
                    </div>
                    <div className="chat-user">{msg.content}</div>
                  </div>
                ) : (
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8, maxWidth: '90%' }}>
                    <div style={{
                      width: 30, height: 30, borderRadius: '50%', flexShrink: 0,
                      background: 'linear-gradient(135deg, rgba(139,92,246,0.4), rgba(96,165,250,0.4))',
                      border: '1px solid rgba(139,92,246,0.4)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}>
                      <Bot size={14} color="var(--accent-bright)" />
                    </div>
                    <div style={{ flex: 1 }}>
                      {msg.blocked && (
                        <div style={{
                          display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8,
                          padding: '6px 12px', borderRadius: 8,
                          background: 'rgba(248,81,73,0.1)', border: '1px solid rgba(248,81,73,0.3)',
                          fontSize: 12, color: 'var(--danger)',
                        }}>
                          <Shield size={12} /> Query blocked by security agent
                        </div>
                      )}
                      <div className="chat-assistant" style={{ maxWidth: '100%', whiteSpace: 'pre-wrap' }}>
                        {msg.content}
                      </div>
                      <SourceChips sources={msg.sources} />
                      <ReasoningSteps steps={msg.steps} />
                      {msg.action_cards?.length > 0 && (
                        <div style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 10 }}>
                          <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--accent-bright)', display: 'flex', alignItems: 'center', gap: 5 }}>
                            <Zap size={12} /> Action Cards
                          </div>
                          {msg.action_cards.map((card, ci) => (
                            <ActionCard key={ci} card={card} />
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ))}

            {loading && (
              <div className="fade-in" style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
                <div style={{
                  width: 30, height: 30, borderRadius: '50%', flexShrink: 0,
                  background: 'linear-gradient(135deg, rgba(139,92,246,0.4), rgba(96,165,250,0.4))',
                  border: '1px solid rgba(139,92,246,0.4)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  <Bot size={14} color="var(--accent-bright)" />
                </div>
                <div className="chat-assistant" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span className="pulse" style={{ color: 'var(--text-secondary)', fontSize: 13 }}>Agent is reasoning…</span>
                  <div style={{ display: 'flex', gap: 4 }}>
                    {[0.1, 0.2, 0.3].map(d => (
                      <div key={d} className="pulse" style={{
                        width: 6, height: 6, borderRadius: '50%',
                        background: 'var(--accent-bright)',
                        animationDelay: `${d}s`,
                      }} />
                    ))}
                  </div>
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>
        </div>

        {/* Input bar */}
        <div style={{
          flexShrink: 0,
          background: 'var(--bg-secondary)',
          border: '1px solid var(--border)',
          borderRadius: 16,
          padding: '12px 16px',
          display: 'flex', gap: 10, alignItems: 'flex-end',
          boxShadow: '0 -4px 20px rgba(0,0,0,0.2)',
        }}>
          <textarea
            className="input-field"
            style={{ flex: 1, minHeight: 44, maxHeight: 120, resize: 'none', border: 'none', background: 'transparent', padding: '6px 0', fontSize: 14 }}
            placeholder="Ask a question or give a command…"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKey}
            rows={1}
          />
          <button className="btn-primary" onClick={() => sendMessage(null, currentThreadId)} disabled={loading || !input.trim()}
            style={{ flexShrink: 0, width: 44, height: 44, padding: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 10 }}>
            <Send size={16} />
          </button>
        </div>
      </div>
    </div>
  )
}
