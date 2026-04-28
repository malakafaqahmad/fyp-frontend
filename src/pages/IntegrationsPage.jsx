import React, { useState, useEffect } from 'react';
import { 
  Mail, Video, RefreshCw, CheckCircle, AlertCircle, 
  ExternalLink, Settings, Save, X, MessagesSquare, 
  Linkedin, Facebook, Instagram, Hash 
} from 'lucide-react';
import api, { fetchGmail, fetchZoom, configureIntegration } from '../services/api';

const IntegrationCard = ({ title, icon: Icon, description, lastSync, status, onSync, onConfigure, loading }) => {
  return (
    <div className="card" style={{
      padding: '24px',
      borderRadius: '16px',
      background: 'var(--bg-secondary)',
      border: '1px solid var(--border)',
      display: 'flex',
      flexDirection: 'column',
      gap: '16px',
      transition: 'transform 0.2s, box-shadow 0.2s',
      cursor: 'default',
      position: 'relative'
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div style={{
          width: '48px',
          height: '48px',
          borderRadius: '12px',
          background: 'rgba(139, 92, 246, 0.1)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'var(--accent-bright)'
        }}>
          <Icon size={24} />
        </div>
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          {onConfigure && (
            <button 
              onClick={onConfigure}
              style={{
                background: 'transparent',
                border: 'none',
                color: 'var(--text-muted)',
                cursor: 'pointer',
                padding: '4px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: '6px',
                transition: 'background 0.2s'
              }}
              title="Configure"
            >
              <Settings size={18} />
            </button>
          )}
          <div style={{
            padding: '4px 10px',
            borderRadius: '20px',
            fontSize: '12px',
            fontWeight: 500,
            background: status === 'Connected' ? 'rgba(34, 197, 94, 0.1)' : 'rgba(239, 68, 68, 0.1)',
            color: status === 'Connected' ? '#22c55e' : '#ef4444',
            display: 'flex',
            alignItems: 'center',
            gap: '4px'
          }}>
            {status === 'Connected' ? <CheckCircle size={12} /> : <AlertCircle size={12} />}
            {status}
          </div>
        </div>
      </div>

      <div>
        <h3 style={{ margin: '0 0 4px 0', fontSize: '18px', fontWeight: 600 }}>{title}</h3>
        <p style={{ margin: 0, fontSize: '14px', color: 'var(--text-muted)', lineHeight: '1.5' }}>
          {description}
        </p>
      </div>

      <div style={{ marginTop: 'auto', paddingTop: '16px', borderTop: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
          Last sync: <span style={{ color: 'var(--text-secondary)' }}>{lastSync}</span>
        </div>
        <button 
          onClick={onSync}
          disabled={loading}
          className="btn-primary"
          style={{
            padding: '8px 16px',
            fontSize: '13px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            opacity: loading ? 0.7 : 1
          }}
        >
          {loading ? <RefreshCw size={14} className="animate-spin" /> : <RefreshCw size={14} />}
          Sync Now
        </button>
      </div>
    </div>
  );
};

export default function IntegrationsPage() {
  const [loading, setLoading] = useState({});
  const [showConfig, setShowConfig] = useState(null);
  const [credentials, setCredentials] = useState({
    gmail_user: '',
    gmail_app_password: '',
    zoom_account_id: '',
    zoom_client_id: '',
    zoom_client_secret: '',
    zoom_secret_token: '',
    ms_client_id: '',
    ms_client_secret: '',
    ms_tenant_id: '',
    meta_access_token: '',
    linkedin_client_id: ''
  });
  const [stats, setStats] = useState({
    gmail: { lastSync: 'Never', status: 'Connected' },
    zoom: { lastSync: 'Never', status: 'Connected' },
    outlook: { lastSync: 'Never', status: 'Disconnected' },
    teams: { lastSync: 'Never', status: 'Disconnected' },
    linkedin: { lastSync: 'Never', status: 'Disconnected' },
    facebook: { lastSync: 'Never', status: 'Disconnected' },
    instagram: { lastSync: 'Never', status: 'Disconnected' }
  });
  const [notification, setNotification] = useState(null);

  const handleSync = async (service) => {
    setLoading(prev => ({ ...prev, [service]: true }));
    try {
      let response;
      if (service === 'gmail') {
        response = await fetchGmail();
      } else if (service === 'zoom') {
        response = await fetchZoom();
      } else {
        // Generic call for new platforms
        response = await api.post(`/integrations/${service}/fetch`);
      }
      
      const { data } = response;
      
      if (data.status === 'ok') {
        setStats(prev => ({
          ...prev,
          [service]: { ...prev[service], lastSync: new Date().toLocaleTimeString() }
        }));
        setNotification({
          type: 'success',
          message: `Successfully synced ${data.fetched} items from ${service.toUpperCase()}.`
        });
      } else {
        throw new Error(data.detail || 'Failed to sync');
      }
    } catch (err) {
      setNotification({
        type: 'error',
        message: `Error syncing ${service}: ${err.response?.data?.detail || err.message}`
      });
    } finally {
      setLoading(prev => ({ ...prev, [service]: false }));
      setTimeout(() => setNotification(null), 5000);
    }
  };

  const handleSaveConfig = async () => {
    setLoading(prev => ({ ...prev, config: true }));
    try {
      const { data } = await configureIntegration(credentials);
      if (data.status === 'ok') {
        setNotification({ type: 'success', message: `${showConfig === 'gmail' ? 'Gmail' : 'Zoom'} configuration updated!` });
        setShowConfig(null);
      } else {
        throw new Error(data.detail || 'Failed to update config');
      }
    } catch (err) {
      setNotification({ type: 'error', message: err.response?.data?.detail || err.message });
    } finally {
      setLoading(prev => ({ ...prev, config: false }));
      setTimeout(() => setNotification(null), 5000);
    }
  };

  return (
    <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
      <header style={{ marginBottom: '32px' }}>
        <h1 style={{ fontSize: '32px', fontWeight: 700, marginBottom: '8px' }}>Integrations</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '16px' }}>
          Connect your external data sources to automatically build your knowledge base.
        </p>
      </header>

      {notification && (
        <div style={{
          padding: '12px 16px',
          borderRadius: '12px',
          marginBottom: '24px',
          background: notification.type === 'success' ? 'rgba(34, 197, 94, 0.1)' : 'rgba(239, 68, 68, 0.1)',
          border: `1px solid ${notification.type === 'success' ? '#22c55e' : '#ef4444'}`,
          color: notification.type === 'success' ? '#22c55e' : '#ef4444',
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          fontSize: '14px'
        }}>
          {notification.type === 'success' ? <CheckCircle size={18} /> : <AlertCircle size={18} />}
          {notification.message}
        </div>
      )}

      {showConfig === 'gmail' && (
        <div style={{
          background: 'var(--bg-secondary)',
          border: '1px solid var(--border)',
          borderRadius: '16px',
          padding: '24px',
          marginBottom: '24px',
          animation: 'fadeIn 0.3s ease'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Settings size={20} /> Gmail IMAP Configuration
            </h3>
            <button onClick={() => setShowConfig(null)} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
              <X size={20} />
            </button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', color: 'var(--text-secondary)' }}>Gmail Email</label>
              <input 
                type="email" 
                value={credentials.gmail_user}
                onChange={(e) => setCredentials(prev => ({ ...prev, gmail_user: e.target.value }))}
                placeholder="example@gmail.com"
                style={{
                  width: '100%',
                  padding: '10px 14px',
                  borderRadius: '8px',
                  background: 'var(--bg-primary)',
                  border: '1px solid var(--border)',
                  color: 'var(--text-primary)',
                  outline: 'none'
                }}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', color: 'var(--text-secondary)' }}>App Password</label>
              <input 
                type="password" 
                value={credentials.gmail_app_password}
                onChange={(e) => setCredentials(prev => ({ ...prev, gmail_app_password: e.target.value }))}
                placeholder="•••• •••• •••• ••••"
                style={{
                  width: '100%',
                  padding: '10px 14px',
                  borderRadius: '8px',
                  background: 'var(--bg-primary)',
                  border: '1px solid var(--border)',
                  color: 'var(--text-primary)',
                  outline: 'none'
                }}
              />
              <p style={{ marginTop: '8px', fontSize: '12px', color: 'var(--text-muted)' }}>
                Use a Google App Password, not your regular password. Ensure IMAP is enabled in Gmail settings.
              </p>
            </div>
            <button 
              onClick={handleSaveConfig}
              disabled={loading.config}
              style={{
                background: 'var(--accent-bright)',
                color: 'white',
                border: 'none',
                padding: '12px',
                borderRadius: '8px',
                fontWeight: 600,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px'
              }}
            >
              {loading.config ? <RefreshCw size={18} className="animate-spin" /> : <Save size={18} />}
              Save Configuration
            </button>
          </div>
        </div>
      )}
      {showConfig === 'zoom' && (
        <div style={{
          background: 'var(--bg-secondary)',
          border: '1px solid var(--border)',
          borderRadius: '16px',
          padding: '24px',
          marginBottom: '24px',
          animation: 'fadeIn 0.3s ease'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Settings size={20} /> Zoom Server-to-Server OAuth Configuration
            </h3>
            <button onClick={() => setShowConfig(null)} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
              <X size={20} />
            </button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', color: 'var(--text-secondary)' }}>Account ID</label>
              <input 
                type="text" 
                value={credentials.zoom_account_id}
                onChange={(e) => setCredentials(prev => ({ ...prev, zoom_account_id: e.target.value }))}
                placeholder="Zoom Account ID"
                style={{
                  width: '100%',
                  padding: '10px 14px',
                  borderRadius: '8px',
                  background: 'var(--bg-primary)',
                  border: '1px solid var(--border)',
                  color: 'var(--text-primary)',
                  outline: 'none'
                }}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', color: 'var(--text-secondary)' }}>Client ID</label>
              <input 
                type="text" 
                value={credentials.zoom_client_id}
                onChange={(e) => setCredentials(prev => ({ ...prev, zoom_client_id: e.target.value }))}
                placeholder="Zoom Client ID"
                style={{
                  width: '100%',
                  padding: '10px 14px',
                  borderRadius: '8px',
                  background: 'var(--bg-primary)',
                  border: '1px solid var(--border)',
                  color: 'var(--text-primary)',
                  outline: 'none'
                }}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', color: 'var(--text-secondary)' }}>Client Secret</label>
              <input 
                type="password" 
                value={credentials.zoom_client_secret}
                onChange={(e) => setCredentials(prev => ({ ...prev, zoom_client_secret: e.target.value }))}
                placeholder="Zoom Client Secret"
                style={{
                  width: '100%',
                  padding: '10px 14px',
                  borderRadius: '8px',
                  background: 'var(--bg-primary)',
                  border: '1px solid var(--border)',
                  color: 'var(--text-primary)',
                  outline: 'none'
                }}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', color: 'var(--text-secondary)' }}>Secret Token</label>
              <input 
                type="password" 
                value={credentials.zoom_secret_token}
                onChange={(e) => setCredentials(prev => ({ ...prev, zoom_secret_token: e.target.value }))}
                placeholder="Zoom Secret Token (Verification)"
                style={{
                  width: '100%',
                  padding: '10px 14px',
                  borderRadius: '8px',
                  background: 'var(--bg-primary)',
                  border: '1px solid var(--border)',
                  color: 'var(--text-primary)',
                  outline: 'none'
                }}
              />
              <p style={{ marginTop: '8px', fontSize: '12px', color: 'var(--text-muted)' }}>
                This token is used by Zoom to verify event notifications.
              </p>
            </div>
            <button 
              onClick={handleSaveConfig}
              disabled={loading.config}
              style={{
                background: 'var(--accent-bright)',
                color: 'white',
                border: 'none',
                padding: '12px',
                borderRadius: '8px',
                fontWeight: 600,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px'
              }}
            >
              {loading.config ? <RefreshCw size={18} className="animate-spin" /> : <Save size={18} />}
              Save Configuration
            </button>
          </div>
        </div>
      )}

      {/* --- Microsoft Cluster Configuration --- */}
      {(showConfig === 'outlook' || showConfig === 'teams') && (
        <div className="fade-in" style={{
          background: 'var(--bg-secondary)',
          border: '1px solid var(--border)',
          borderRadius: '16px',
          padding: '24px',
          marginBottom: '24px'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Settings size={20} /> Microsoft Graph Configuration
            </h3>
            <button onClick={() => setShowConfig(null)} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
              <X size={20} />
            </button>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div style={{ gridColumn: 'span 2' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', color: 'var(--text-secondary)' }}>Tenant ID</label>
              <input 
                className="input-field" 
                value={credentials.ms_tenant_id} 
                onChange={(e) => setCredentials(prev => ({ ...prev, ms_tenant_id: e.target.value }))} 
                placeholder="common or your-tenant-uuid" 
                style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', background: 'var(--bg-primary)', border: '1px solid var(--border)', color: 'var(--text-primary)', outline: 'none' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', color: 'var(--text-secondary)' }}>Client ID</label>
              <input 
                className="input-field" 
                value={credentials.ms_client_id} 
                onChange={(e) => setCredentials(prev => ({ ...prev, ms_client_id: e.target.value }))} 
                placeholder="Azure Client ID" 
                style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', background: 'var(--bg-primary)', border: '1px solid var(--border)', color: 'var(--text-primary)', outline: 'none' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', color: 'var(--text-secondary)' }}>Client Secret</label>
              <input 
                className="input-field" 
                type="password" 
                value={credentials.ms_client_secret} 
                onChange={(e) => setCredentials(prev => ({ ...prev, ms_client_secret: e.target.value }))} 
                placeholder="••••••••" 
                style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', background: 'var(--bg-primary)', border: '1px solid var(--border)', color: 'var(--text-primary)', outline: 'none' }}
              />
            </div>
          </div>
          <button onClick={handleSaveConfig} className="btn-primary" style={{ width: '100%', marginTop: '20px', padding: '12px', borderRadius: '8px', fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
            <Save size={18} /> Save Microsoft Credentials
          </button>
        </div>
      )}

      {/* --- Meta / Social Configuration --- */}
      {(showConfig === 'facebook' || showConfig === 'instagram' || showConfig === 'linkedin') && (
        <div className="fade-in" style={{
          background: 'var(--bg-secondary)',
          border: '1px solid var(--border)',
          borderRadius: '16px',
          padding: '24px',
          marginBottom: '24px'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Settings size={20} /> API Access Token Configuration
            </h3>
            <button onClick={() => setShowConfig(null)} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
              <X size={20} />
            </button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', color: 'var(--text-secondary)' }}>
                {showConfig.toUpperCase()} Access Token
              </label>
              <textarea 
                className="input-field" 
                style={{ width: '100%', height: '80px', padding: '10px 14px', borderRadius: '8px', background: 'var(--bg-primary)', border: '1px solid var(--border)', color: 'var(--text-primary)', outline: 'none', resize: 'none' }} 
                value={credentials.meta_access_token} 
                onChange={(e) => setCredentials(prev => ({ ...prev, meta_access_token: e.target.value }))} 
                placeholder="Paste your long-lived access token here..." 
              />
            </div>
          </div>
          <button onClick={handleSaveConfig} className="btn-primary" style={{ width: '100%', marginTop: '20px', padding: '12px', borderRadius: '8px', fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
            <Save size={18} /> Update Token
          </button>
        </div>
      )}

      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', 
        gap: '24px' 
      }}>
        <IntegrationCard
          title="Gmail"
          icon={Mail}
          description="Sync emails via IMAP to index discussions, decisions, and project updates."
          status={stats.gmail.status}
          lastSync={stats.gmail.lastSync}
          loading={loading.gmail}
          onSync={() => handleSync('gmail')}
          onConfigure={() => setShowConfig('gmail')}
        />
        <IntegrationCard
          title="Zoom"
          icon={Video}
          description="Automatically ingest meeting transcripts and summaries using Server-to-Server OAuth."
          status={stats.zoom.status}
          lastSync={stats.zoom.lastSync}
          loading={loading.zoom}
          onSync={() => handleSync('zoom')}
          onConfigure={() => setShowConfig('zoom')}
        />
        <IntegrationCard
          title="Outlook"
          icon={Mail}
          description="Index corporate emails and calendar invites via Microsoft Graph API."
          status={stats.outlook.status}
          lastSync={stats.outlook.lastSync}
          loading={loading.outlook}
          onSync={() => handleSync('outlook')}
          onConfigure={() => setShowConfig('outlook')}
        />
        <IntegrationCard
          title="Teams"
          icon={MessagesSquare}
          description="Ingest channel messages, chats, and shared files from Microsoft Teams."
          status={stats.teams.status}
          lastSync={stats.teams.lastSync}
          loading={loading.teams}
          onSync={() => handleSync('teams')}
          onConfigure={() => setShowConfig('teams')}
        />
        <IntegrationCard
          title="LinkedIn"
          icon={Linkedin}
          description="Track brand mentions and corporate social performance metrics."
          status={stats.linkedin.status}
          lastSync={stats.linkedin.lastSync}
          loading={loading.linkedin}
          onSync={() => handleSync('linkedin')}
          onConfigure={() => setShowConfig('linkedin')}
        />
        <IntegrationCard
          title="Facebook"
          icon={Facebook}
          description="Monitor Page activity, ad performance, and customer comments."
          status={stats.facebook.status}
          lastSync={stats.facebook.lastSync}
          loading={loading.facebook}
          onSync={() => handleSync('facebook')}
          onConfigure={() => setShowConfig('facebook')}
        />
        <IntegrationCard
          title="Instagram"
          icon={Instagram}
          description="Ingest visual content metadata and brand engagement analytics."
          status={stats.instagram.status}
          lastSync={stats.instagram.lastSync}
          loading={loading.instagram}
          onSync={() => handleSync('instagram')}
          onConfigure={() => setShowConfig('instagram')}
        />
      </div>

      <div style={{ 
        marginTop: '48px', 
        padding: '32px', 
        borderRadius: '16px', 
        background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.05), rgba(59, 130, 246, 0.05))',
        border: '1px dashed var(--border)',
        textAlign: 'center'
      }}>
        <h4 style={{ margin: '0 0 8px 0', fontSize: '18px', fontWeight: 600 }}>Request more integrations?</h4>
        <p style={{ margin: '0 0 20px 0', color: 'var(--text-muted)' }}>
          We're constantly adding new data sources. Slack, Notion, and Google Drive are coming soon.
        </p>
        <button style={{ 
          background: 'transparent', 
          border: '1px solid var(--border)', 
          color: 'var(--text-primary)',
          padding: '10px 24px',
          borderRadius: '8px',
          cursor: 'pointer',
          display: 'inline-flex',
          alignItems: 'center',
          gap: '8px',
          fontSize: '14px'
        }}>
          Vote for next integration <ExternalLink size={14} />
        </button>
      </div>
    </div>
  );
}
