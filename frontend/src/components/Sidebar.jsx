import React, { useEffect, useState } from 'react'
import { FlaskConical, BookOpen, MessageSquare, Activity, Pill, Bug } from 'lucide-react'
import { getHealth } from '../api'

const NAV = [
  { id: 'search', icon: BookOpen, label: 'Literature Search' },
  { id: 'therapeutic', icon: Pill, label: 'Therapeutic Engine' },
  { id: 'pathogen', icon: Bug, label: 'Pathogen Targeting' },
  { id: 'chat', icon: MessageSquare, label: 'AI Assistant' },
]

export default function Sidebar({ active, onNavigate }) {
  const [service, setService] = useState('checking')

  useEffect(() => {
    let mounted = true
    getHealth()
      .then(({ data }) => { if (mounted) setService(data.ai_configured ? 'ready' : 'ai-unconfigured') })
      .catch(() => { if (mounted) setService('offline') })
    return () => { mounted = false }
  }, [])

  const status = service === 'ready' ? 'Systems Online' : service === 'ai-unconfigured' ? 'AI Key Required' : service === 'offline' ? 'Backend Offline' : 'Checking Systems'
  const statusColor = service === 'ready' ? '#22c55e' : service === 'checking' ? '#eab308' : '#ef4444'

  return (
    <aside style={{
      width: '230px',
      minHeight: '100vh',
      background: '#ffffff',
      borderRight: '1px solid #e2e2e2',
      display: 'flex',
      flexDirection: 'column',
      flexShrink: 0,
    }}>
      {/* Logo */}
      <div style={{ padding: '28px 24px 22px', borderBottom: '1px solid #e2e2e2' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{ width: 34, height: 34, background: '#000', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <FlaskConical size={17} color="#ffffff" strokeWidth={2.2} />
          </div>
          <div>
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '17px', letterSpacing: '-0.5px', color: '#000' }}>
              PharmaAI
            </div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', color: '#999', letterSpacing: '1.5px', marginTop: '-1px' }}>
              RESEARCH PLATFORM
            </div>
          </div>
        </div>
      </div>

      {/* Status */}
      <div style={{ padding: '14px 20px', borderBottom: '1px solid #e2e2e2' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '7px', background: '#f4f4f4', border: '1px solid #e2e2e2', borderRadius: '5px', padding: '7px 12px' }}>
          <div style={{ width: 7, height: 7, borderRadius: '50%', background: statusColor, flexShrink: 0 }} />
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: '#444' }}>{status}</span>
        </div>
      </div>

      {/* Nav */}
      <nav style={{ padding: '14px 12px', flex: 1 }}>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: '#aaa', letterSpacing: '1.5px', padding: '0 10px 10px' }}>MODULES</div>
        {NAV.map(({ id, icon: Icon, label }) => {
          const isActive = active === id
          return (
            <button
              key={id}
              onClick={() => onNavigate(id)}
              style={{
                width: '100%', display: 'flex', alignItems: 'center', gap: '10px',
                padding: '10px 12px', borderRadius: 'var(--radius)',
                background: isActive ? '#000' : 'transparent',
                border: 'none',
                color: isActive ? '#fff' : '#444',
                fontFamily: 'var(--font-display)', fontWeight: isActive ? 600 : 400,
                fontSize: '14px', cursor: 'pointer', marginBottom: '2px',
                transition: 'all var(--transition)', textAlign: 'left',
              }}
              onMouseEnter={e => { if (!isActive) { e.currentTarget.style.background = '#f0f0f0'; e.currentTarget.style.color = '#000' } }}
              onMouseLeave={e => { if (!isActive) { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#444' } }}
            >
              <Icon size={15} strokeWidth={isActive ? 2.5 : 1.8} />
              {label}
            </button>
          )
        })}
      </nav>

      {/* Footer */}
      <div style={{ padding: '16px 24px', borderTop: '1px solid #e2e2e2' }}>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: '#aaa', lineHeight: 1.8 }}>
          PubMed® + Groq AI<br />
          Live Data · Research Support
        </div>
      </div>
    </aside>
  )
}
