import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Shield, Lock, User, AtSign, Loader2, Bot, Zap, ArrowRight } from 'lucide-react';

export default function LandingPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (isLogin) {
        await login(username, password);
      } else {
        await register(username, password);
      }
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.detail || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'radial-gradient(circle at top right, rgba(139, 92, 246, 0.15), transparent), radial-gradient(circle at bottom left, rgba(59, 130, 246, 0.1), transparent), var(--bg-primary)',
      padding: '20px',
      position: 'relative',
      overflow: 'hidden'
    }}>
      {/* Animated background blobs */}
      <div style={{
        position: 'absolute',
        width: '400px',
        height: '400px',
        background: 'var(--accent)',
        filter: 'blur(150px)',
        opacity: 0.15,
        top: '-10%',
        right: '-5%',
        borderRadius: '50%',
        zIndex: 0
      }} />
      <div style={{
        position: 'absolute',
        width: '300px',
        height: '300px',
        background: 'var(--info)',
        filter: 'blur(120px)',
        opacity: 0.1,
        bottom: '5%',
        left: '2%',
        borderRadius: '50%',
        zIndex: 0
      }} />

      <div style={{ width: '100%', maxWidth: '1000px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '60px', alignItems: 'center', zIndex: 1 }}>
        
        {/* Left Side: Branding */}
        <div style={{ display: 'none', md: 'block' } && { paddingRight: '20px' }} className="fade-in">
          <div style={{
            width: '56px', height: '56px', borderRadius: '16px',
            background: 'linear-gradient(135deg, var(--accent), #6d28d9)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            marginBottom: '24px', boxShadow: '0 8px 24px rgba(139, 92, 246, 0.3)'
          }}>
            <Bot size={32} color="#fff" />
          </div>
          <h1 style={{ fontSize: '48px', fontWeight: 800, marginBottom: '16px', lineHeight: 1.1 }}>
            Secure <span className="gradient-text">Agentic RAG</span> for Enterprise
          </h1>
          <p style={{ fontSize: '18px', color: 'var(--text-secondary)', marginBottom: '32px', lineHeight: 1.6 }}>
            The ultimate multi-tenant knowledge base. Redact sensitive data, automate workflows, and keep your intellectual property isolated.
          </p>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {[
              { icon: Shield, text: 'Metadata Level Isolation', color: 'var(--success)' },
              { icon: Zap, text: 'One-Click Automations', color: 'var(--accent-bright)' },
              { icon: Lock, text: 'Strict Blacklist Redaction', color: 'var(--danger)' }
            ].map((item, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ color: item.color }}><item.icon size={20} /></div>
                <span style={{ fontSize: '15px', fontWeight: 500, color: 'var(--text-primary)' }}>{item.text}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Right Side: Auth Card */}
        <div className="glass-card fade-in" style={{ padding: '40px', position: 'relative' }}>
          <div style={{ marginBottom: '32px', textAlign: 'center' }}>
            <h2 style={{ fontSize: '24px', fontWeight: 700, marginBottom: '8px' }}>
              {isLogin ? 'Welcome Back' : 'Create Account'}
            </h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>
              {isLogin ? 'Access your private knowledge base.' : 'Start your journey towards secure automation.'}
            </p>
          </div>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {error && (
              <div style={{
                padding: '12px', background: 'rgba(248, 81, 73, 0.1)', border: '1px solid rgba(248, 81, 73, 0.2)',
                borderRadius: '8px', color: 'var(--danger)', fontSize: '13px', textAlign: 'center'
              }}>
                {error}
              </div>
            )}
            
            <div style={{ position: 'relative' }}>
              <div style={{ position: 'absolute', left: 14, top: 14, color: 'var(--text-muted)' }}>
                <User size={18} />
              </div>
              <input
                type="text"
                placeholder="Username"
                className="input-field"
                style={{ paddingLeft: '44px' }}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </div>

            <div style={{ position: 'relative' }}>
              <div style={{ position: 'absolute', left: 14, top: 14, color: 'var(--text-muted)' }}>
                <Lock size={18} />
              </div>
              <input
                type="password"
                placeholder="Password"
                className="input-field"
                style={{ paddingLeft: '44px' }}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <button type="submit" className="btn-primary" disabled={loading} style={{
              height: '48px', marginTop: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', fontSize: '16px'
            }}>
              {loading ? <Loader2 size={20} className="animate-spin" /> : (isLogin ? 'Sign In' : 'Create Account')}
              {!loading && <ArrowRight size={18} />}
            </button>
          </form>

          <div style={{ marginTop: '24px', textAlign: 'center', fontSize: '14px', color: 'var(--text-muted)' }}>
            {isLogin ? "Don't have an account?" : "Already have an account?"}
            <button
              onClick={() => setIsLogin(!isLogin)}
              style={{
                marginLeft: '8px', background: 'none', border: 'none', color: 'var(--accent-bright)',
                fontWeight: 600, cursor: 'pointer', padding: 0
              }}
            >
              {isLogin ? 'Sign Up' : 'Log In'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
