import { useState, useEffect } from 'react'
import { getBlacklist, addBlacklistEntry, deleteBlacklistEntry } from '../services/api'
import { Shield, Plus, Trash2, Search, AlertCircle, CheckCircle } from 'lucide-react'

export default function BlacklistPage() {
  const [entries, setEntries] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [newTerm, setNewTerm] = useState('')
  const [newDesc, setNewDesc] = useState('')
  const [adding, setAdding] = useState(false)
  const [search, setSearch] = useState('')
  const [toast, setToast] = useState(null)

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 3000)
  }

  const load = async () => {
    try {
      const res = await getBlacklist()
      setEntries(res.data.entries)
    } catch {
      setError('Backend offline — start FastAPI server.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const handleAdd = async (e) => {
    e.preventDefault()
    if (!newTerm.trim()) return
    setAdding(true)
    try {
      await addBlacklistEntry(newTerm.trim(), newDesc.trim())
      setNewTerm('')
      setNewDesc('')
      await load()
      showToast(`"${newTerm}" added to blacklist`)
    } catch (e) {
      showToast(e.response?.data?.detail || 'Failed to add entry', 'error')
    } finally {
      setAdding(false)
    }
  }

  const handleDelete = async (id, term) => {
    try {
      await deleteBlacklistEntry(id)
      setEntries(prev => prev.filter(e => e.id !== id))
      showToast(`"${term}" removed from blacklist`)
    } catch {
      showToast('Failed to delete entry', 'error')
    }
  }

  const filtered = entries.filter(e =>
    e.term.toLowerCase().includes(search.toLowerCase()) ||
    e.description?.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="fade-in">
      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 24, fontWeight: 800, marginBottom: 6, display: 'flex', alignItems: 'center', gap: 10 }}>
          <Shield size={22} color="var(--danger)" /> Blacklist Manager
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>
          Add restricted terms or project codes. Documents containing these terms will be automatically redacted during ingestion.
        </p>
      </div>

      {/* Toast */}
      {toast && (
        <div className="fade-in" style={{
          position: 'fixed', top: 24, right: 24, zIndex: 1000,
          padding: '12px 18px', borderRadius: 10,
          background: toast.type === 'success' ? 'rgba(63,185,80,0.15)' : 'rgba(248,81,73,0.15)',
          border: `1px solid ${toast.type === 'success' ? 'rgba(63,185,80,0.4)' : 'rgba(248,81,73,0.4)'}`,
          color: toast.type === 'success' ? 'var(--success)' : 'var(--danger)',
          fontSize: 14, fontWeight: 500,
          display: 'flex', alignItems: 'center', gap: 8,
          boxShadow: '0 8px 24px rgba(0,0,0,0.3)',
        }}>
          {toast.type === 'success' ? <CheckCircle size={14} /> : <AlertCircle size={14} />}
          {toast.msg}
        </div>
      )}

      {/* Add form */}
      <div className="glass-card" style={{ padding: 24, marginBottom: 24 }}>
        <h2 style={{ fontSize: 15, fontWeight: 600, marginBottom: 16, color: 'var(--text-secondary)' }}>Add New Entry</h2>
        <form onSubmit={handleAdd} style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
          <input
            className="input-field"
            style={{ flex: '1 1 180px', minWidth: 160 }}
            placeholder="Blacklisted term (e.g. Project X-Ray)"
            value={newTerm}
            onChange={e => setNewTerm(e.target.value)}
          />
          <input
            className="input-field"
            style={{ flex: '2 1 240px', minWidth: 200 }}
            placeholder="Description (optional)"
            value={newDesc}
            onChange={e => setNewDesc(e.target.value)}
          />
          <button className="btn-primary" type="submit" disabled={adding || !newTerm.trim()}
            style={{ display: 'flex', alignItems: 'center', gap: 6, whiteSpace: 'nowrap', flexShrink: 0 }}>
            <Plus size={14} /> {adding ? 'Adding…' : 'Add Term'}
          </button>
        </form>
      </div>

      {/* Search + Table */}
      <div className="glass-card" style={{ padding: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16, flexWrap: 'wrap', gap: 10 }}>
          <h2 style={{ fontSize: 15, fontWeight: 600, color: 'var(--text-secondary)', margin: 0 }}>
            Active Terms ({entries.length})
          </h2>
          <div style={{ position: 'relative' }}>
            <Search size={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input
              className="input-field"
              style={{ paddingLeft: 32, width: 220, fontSize: 13 }}
              placeholder="Search terms…"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
        </div>

        {error && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 14px', borderRadius: 8, background: 'rgba(248,81,73,0.1)', border: '1px solid rgba(248,81,73,0.3)', color: 'var(--danger)', fontSize: 14, marginBottom: 16 }}>
            <AlertCircle size={14} /> {error}
          </div>
        )}

        {loading ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {[1,2,3].map(i => (
              <div key={i} className="shimmer" style={{ height: 52, borderRadius: 8 }} />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--text-muted)' }}>
            <Shield size={32} style={{ marginBottom: 12, opacity: 0.4 }} />
            <div>{search ? 'No matching terms found.' : 'No blacklisted terms yet. Add one above.'}</div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {/* Header row */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr auto', gap: 12, padding: '6px 14px', fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              <span>Term</span>
              <span>Description</span>
              <span>Action</span>
            </div>
            {filtered.map(entry => (
              <div key={entry.id} className="fade-in" style={{
                display: 'grid', gridTemplateColumns: '1fr 2fr auto', gap: 12,
                padding: '12px 14px', background: 'var(--bg-hover)',
                border: '1px solid var(--border)', borderRadius: 8,
                alignItems: 'center', transition: 'border-color 0.15s',
              }}>
                <div>
                  <span className="badge badge-danger" style={{ fontSize: 13, fontFamily: 'monospace' }}>
                    {entry.term}
                  </span>
                </div>
                <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                  {entry.description || '—'}
                </div>
                <button className="btn-danger" onClick={() => handleDelete(entry.id, entry.term)}
                  style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                  <Trash2 size={12} /> Remove
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
