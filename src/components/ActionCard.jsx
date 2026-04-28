import { useState } from 'react'
import { sendEmail, createTask, scheduleMeeting } from '../services/api'
import { Mail, CheckSquare, Calendar, Send, Plus, Clock, User } from 'lucide-react'

export function EmailCard({ data, onSent }) {
  const [to, setTo] = useState(data.to || '')
  const [subject, setSubject] = useState(data.subject || '')
  const [body, setBody] = useState(data.body || '')
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState(false)

  const handleSend = async () => {
    setSending(true)
    try {
      await sendEmail({ to, subject, body })
      setSent(true)
      onSent?.()
    } catch {
      alert('Failed to send email.')
    } finally {
      setSending(false)
    }
  }

  if (sent) return (
    <div className="action-card action-card-email fade-in">
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--success)', fontWeight: 600 }}>
        <Mail size={16} /> Email sent successfully!
      </div>
    </div>
  )

  return (
    <div className="action-card action-card-email fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, fontSize: 14, color: 'var(--info)' }}>
          <Mail size={15} /> Draft Email
        </div>
        {data.agent && <span style={{ fontSize: 10, background: 'rgba(59,130,246,0.1)', color: 'var(--info)', padding: '2px 8px', borderRadius: 10, fontWeight: 600 }}>{data.agent}</span>}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 14 }}>
        <input className="input-field" style={{ fontSize: 13 }} placeholder="To" value={to} onChange={e => setTo(e.target.value)} />
        <input className="input-field" style={{ fontSize: 13 }} placeholder="Subject" value={subject} onChange={e => setSubject(e.target.value)} />
        <textarea className="input-field" style={{ fontSize: 13, minHeight: 80, resize: 'vertical' }}
          placeholder="Email body" value={body} onChange={e => setBody(e.target.value)} />
      </div>
      <button className="btn-primary" onClick={handleSend} disabled={sending} style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
        <Send size={13} /> {sending ? 'Sending…' : 'Review & Send'}
      </button>
    </div>
  )
}

export function TaskCard({ data, onCreated }) {
  const [title, setTitle] = useState(data.title || '')
  const [desc, setDesc] = useState(data.description || '')
  const [assignee, setAssignee] = useState(data.assignee || '')
  const [priority, setPriority] = useState(data.priority || 'Medium')
  const [creating, setCreating] = useState(false)
  const [ticket, setTicket] = useState(null)

  const handleCreate = async () => {
    setCreating(true)
    try {
      const res = await createTask({ title, description: desc, assignee, priority })
      setTicket(res.data.ticket_id)
      onCreated?.()
    } catch {
      alert('Failed to create ticket.')
    } finally {
      setCreating(false)
    }
  }

  if (ticket) return (
    <div className="action-card action-card-task fade-in">
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--success)', fontWeight: 600 }}>
        <CheckSquare size={16} /> Ticket <code style={{ background: 'var(--bg-hover)', padding: '2px 8px', borderRadius: 6, fontSize: 12 }}>{ticket}</code> created!
      </div>
    </div>
  )

  return (
    <div className="action-card action-card-task fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, fontSize: 14, color: 'var(--success)' }}>
          <CheckSquare size={15} /> Create Task Ticket
        </div>
        {data.agent && <span style={{ fontSize: 10, background: 'rgba(34,197,94,0.1)', color: 'var(--success)', padding: '2px 8px', borderRadius: 10, fontWeight: 600 }}>{data.agent}</span>}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 14 }}>
        <input className="input-field" style={{ fontSize: 13 }} placeholder="Title" value={title} onChange={e => setTitle(e.target.value)} />
        <textarea className="input-field" style={{ fontSize: 13, minHeight: 60, resize: 'vertical' }}
          placeholder="Description" value={desc} onChange={e => setDesc(e.target.value)} />
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          <input className="input-field" style={{ fontSize: 13 }} placeholder="Assignee" value={assignee} onChange={e => setAssignee(e.target.value)} />
          <select className="input-field" style={{ fontSize: 13 }} value={priority} onChange={e => setPriority(e.target.value)}>
            {['Low', 'Medium', 'High', 'Critical'].map(p => <option key={p} value={p}>{p}</option>)}
          </select>
        </div>
      </div>
      <button className="btn-primary" style={{ background: 'linear-gradient(135deg, #22c55e, #16a34a)', width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}
        onClick={handleCreate} disabled={creating}>
        <Plus size={13} /> {creating ? 'Creating…' : 'Create Ticket'}
      </button>
    </div>
  )
}

export function ScheduleCard({ data, onBooked }) {
  const [slots] = useState(data.slots || [])
  const [selected, setSelected] = useState(0)
  const [booking, setBooking] = useState(false)
  const [booked, setBooked] = useState(false)

  const handleBook = async () => {
    const slot = slots[selected]
    setBooking(true)
    try {
      await scheduleMeeting({ attendees: slot.attendees || [], duration_minutes: parseInt(slot.duration) || 30 })
      setBooked(true)
      onBooked?.()
    } catch {
      alert('Failed to schedule meeting.')
    } finally {
      setBooking(false)
    }
  }

  if (booked) return (
    <div className="action-card action-card-schedule fade-in">
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--accent-bright)', fontWeight: 600 }}>
        <Calendar size={16} /> Meeting booked!
      </div>
    </div>
  )

  return (
    <div className="action-card action-card-schedule fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, fontSize: 14, color: 'var(--accent-bright)' }}>
          <Calendar size={15} /> Schedule Meeting
        </div>
        {data.agent && <span style={{ fontSize: 10, background: 'rgba(139,92,246,0.1)', color: 'var(--accent-bright)', padding: '2px 8px', borderRadius: 10, fontWeight: 600 }}>{data.agent}</span>}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 14 }}>
        {slots.map((slot, i) => (
          <div key={i} onClick={() => setSelected(i)} style={{
            padding: '10px 12px', borderRadius: 8, cursor: 'pointer',
            border: `1px solid ${selected === i ? 'var(--accent)' : 'var(--border)'}`,
            background: selected === i ? 'var(--accent-glow)' : 'var(--bg-hover)',
            display: 'flex', alignItems: 'center', gap: 10, fontSize: 13,
          }}>
            <Clock size={13} color={selected === i ? 'var(--accent-bright)' : 'var(--text-muted)'} />
            <span style={{ color: selected === i ? 'var(--text-primary)' : 'var(--text-secondary)' }}>
              {slot.date} at {slot.time} · {slot.duration}
            </span>
          </div>
        ))}
      </div>
      <button className="btn-primary" style={{ background: 'linear-gradient(135deg, #8b5cf6, #6d28d9)', width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}
        onClick={handleBook} disabled={booking || slots.length === 0}>
        <Calendar size={13} /> {booking ? 'Booking…' : 'Book Meeting'}
      </button>
    </div>
  )
}

export function GenericCard({ data, type, onAction }) {
  const Icon = type === 'summary' ? FileText : type === 'translate' ? Globe : type === 'analyze' ? BarChart : Zap
  const color = type === 'summary' ? 'var(--info)' : type === 'translate' ? 'var(--accent)' : 'var(--success)'

  return (
    <div className="action-card fade-in" style={{ borderLeft: `4px solid ${color}` }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, fontSize: 13, color }}>
          <Icon size={14} /> {data.brand_label || type.toUpperCase()}
        </div>
        {data.agent && <span style={{ fontSize: 9, background: 'var(--bg-secondary)', color: 'var(--text-muted)', padding: '2px 6px', borderRadius: 4, fontWeight: 700 }}>{data.agent}</span>}
      </div>
      <div style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: 12, background: 'rgba(0,0,0,0.1)', padding: 10, borderRadius: 8 }}>
        {data.content || data.result}
      </div>
      <button 
        className="btn-secondary" 
        style={{ width: '100%', fontSize: 12, padding: '6px' }}
        onClick={() => {
          navigator.clipboard.writeText(data.content || data.result)
          alert('Copied to clipboard!')
          onAction?.()
        }}
      >
        Copy Result
      </button>
    </div>
  )
}

export default function ActionCard({ card, onAction }) {
  if (card.type === 'email')    return <EmailCard    data={card.data} onSent={onAction} />
  if (card.type === 'task')     return <TaskCard     data={card.data} onCreated={onAction} />
  if (card.type === 'schedule') return <ScheduleCard data={card.data} onBooked={onAction} />
  
  // Handlers for new types
  if (['summary', 'translate', 'analyze', 'search', 'data'].includes(card.type)) {
    return <GenericCard data={card.data} type={card.type} onAction={onAction} />
  }
  
  return null
}
