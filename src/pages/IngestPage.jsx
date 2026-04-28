import { useState, useCallback } from 'react'
import { useAuth } from '../context/AuthContext'
import { ingestFile } from '../services/api'
import { Upload, File, CheckCircle, AlertCircle, Loader2, Shield, X, Plus } from 'lucide-react'

export default function IngestPage() {
  const { user } = useAuth()
  const [dragOver, setDragOver] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [results, setResults] = useState([])
  const [error, setError] = useState(null)

  const handleFile = async (file) => {
    setUploading(true)
    setError(null)
    try {
      const res = await ingestFile(file)
      setResults(prev => [{ ...res.data.data, filename: file.name, ts: new Date().toLocaleTimeString() }, ...prev])
    } catch (e) {
      setError(e.response?.data?.detail || 'Ingestion failed. Check backend.')
    } finally {
      setUploading(false)
    }
  }

  const onDrop = useCallback((e) => {
    e.preventDefault()
    setDragOver(false)
    const file = e.dataTransfer.files[0]
    if (file) handleFile(file)
  }, [])

  const onFileInput = (e) => {
    const file = e.target.files[0]
    if (file) handleFile(file)
    e.target.value = ''
  }

  return (
    <div className="fade-in">
      <div style={{ marginBottom: 28 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 10 }}>
          <h1 style={{ fontSize: 24, fontWeight: 800, margin: 0, display: 'flex', alignItems: 'center', gap: 10 }}>
            <Upload size={22} color="var(--accent-bright)" /> Secure Ingestion Pipeline
          </h1>
          <div style={{
            display: 'flex', alignItems: 'center', gap: 5, padding: '4px 10px',
            background: 'var(--accent-glow)', border: '1px solid rgba(139,92,246,0.3)',
            borderRadius: 20, fontSize: 11, fontWeight: 600, color: 'var(--accent-bright)'
          }}>
            <Shield size={12} /> Personal Workspace: {user?.username}
          </div>
        </div>
        <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>
          Documents are blacklist-filtered before being indexed. Supports PDF, DOCX, JSON, CSV.
        </p>
      </div>

      {/* Drop zone */}
      <div
        onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
        onDragLeave={() => setDragOver(false)}
        onDrop={onDrop}
        onClick={() => document.getElementById('file-input').click()}
        style={{
          border: `2px dashed ${dragOver ? 'var(--accent)' : 'var(--border)'}`,
          borderRadius: 16,
          padding: '48px 32px',
          textAlign: 'center',
          cursor: 'pointer',
          background: dragOver ? 'var(--accent-glow)' : 'var(--bg-secondary)',
          transition: 'all 0.2s',
          marginBottom: 24,
        }}
      >
        <input id="file-input" type="file" style={{ display: 'none' }} onChange={onFileInput}
          accept=".pdf,.docx,.doc,.json,.csv" />
        {uploading ? (
          <div>
            <div className="shimmer" style={{ width: 64, height: 64, borderRadius: 12, margin: '0 auto 16px' }} />
            <div style={{ color: 'var(--text-secondary)', fontSize: 15 }}>Processing document…</div>
            <div style={{ color: 'var(--text-muted)', fontSize: 12, marginTop: 6 }}>
              Redacting blacklisted terms, chunking, embedding…
            </div>
          </div>
        ) : (
          <div>
            <div style={{
              width: 64, height: 64, borderRadius: 16, margin: '0 auto 16px',
              background: dragOver ? 'var(--accent-glow)' : 'var(--bg-hover)',
              border: `1px solid ${dragOver ? 'var(--accent)' : 'var(--border)'}`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <Upload size={28} color={dragOver ? 'var(--accent-bright)' : 'var(--text-muted)'} />
            </div>
            <div style={{ fontSize: 16, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 6 }}>
              Drop file here or <span style={{ color: 'var(--accent-bright)' }}>click to browse</span>
            </div>
            <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>PDF · DOCX · JSON · CSV</div>
          </div>
        )}
      </div>

      {/* Error */}
      {error && (
        <div style={{
          display: 'flex', alignItems: 'center', gap: 10, padding: '12px 16px', marginBottom: 20,
          background: 'rgba(248,81,73,0.1)', border: '1px solid rgba(248,81,73,0.3)',
          borderRadius: 10, color: 'var(--danger)', fontSize: 14,
        }}>
          <AlertCircle size={16} /> {error}
        </div>
      )}

      {/* Results */}
      {results.length > 0 && (
        <div>
          <h2 style={{ fontSize: 15, fontWeight: 600, marginBottom: 12, color: 'var(--text-secondary)' }}>
            Ingestion History
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {results.map((r, i) => (
              <div key={i} className="glass-card fade-in" style={{ padding: 20 }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 12 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <File size={18} color="var(--info)" />
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 15, color: 'var(--text-primary)' }}>{r.filename}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{r.ts} · {r.source_type}</div>
                    </div>
                  </div>
                  <span className="badge badge-success"><CheckCircle size={11} /> Indexed</span>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 12 }}>
                  {[
                    ['Chars Processed', r.total_chars?.toLocaleString()],
                    ['Chunks Created', r.chunks_created],
                    ['Source Type', r.source_type],
                  ].map(([k, v]) => (
                    <div key={k} style={{
                      background: 'var(--bg-hover)', borderRadius: 8, padding: '10px 12px',
                      border: '1px solid var(--border)',
                    }}>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 2 }}>{k}</div>
                      <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-primary)' }}>{v}</div>
                    </div>
                  ))}
                </div>

                {/* Redacted terms */}
                {r.redacted_terms?.length > 0 ? (
                  <div style={{
                    padding: '10px 14px', borderRadius: 8,
                    background: 'rgba(248,81,73,0.08)', border: '1px solid rgba(248,81,73,0.25)',
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8, fontSize: 13, fontWeight: 600, color: 'var(--danger)' }}>
                      <Shield size={14} /> {r.redacted_terms.length} term(s) redacted
                    </div>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      {r.redacted_terms.map(t => (
                        <span key={t} className="badge badge-danger">{t}</span>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div style={{
                    padding: '8px 12px', borderRadius: 8,
                    background: 'rgba(63,185,80,0.08)', border: '1px solid rgba(63,185,80,0.25)',
                    fontSize: 13, color: 'var(--success)',
                    display: 'flex', alignItems: 'center', gap: 6,
                  }}>
                    <CheckCircle size={13} /> No blacklisted terms detected
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
