import React, { useState, useRef, useEffect } from 'react'
import { Send, MessageSquare, Bot, User, Sparkles, RotateCcw } from 'lucide-react'
import ReactMarkdown from 'react-markdown'
import { chatWithAI } from '../api'

const STARTERS = [
  'What are the latest mechanisms of CRISPR-Cas9 in cancer gene editing?',
  'Explain the drug-target interaction for kinase inhibitors in oncology',
  'What are potential therapeutic targets for Alzheimer\'s disease?',
  'How do mRNA vaccines achieve cellular immunity?',
  'What challenges exist in antibiotic development for ESKAPE pathogens?',
]

export default function ChatPage() {
  const [messages, setMessages] = useState([{
    role: 'assistant',
    content: `Welcome to **PharmaAI Research Assistant**. I'm here to help you with pharmaceutical research, drug discovery insights, therapeutic hypotheses, and biomedical literature interpretation.\n\nAsk me anything about pharmacology, mechanisms of action, emerging therapeutics, or research strategies.`,
  }])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef(null)
  const inputRef = useRef(null)

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages])

  const sendMessage = async (text) => {
    const msg = text || input
    if (!msg.trim() || loading) return
    setInput('')
    setMessages(prev => [...prev, { role: 'user', content: msg }])
    setLoading(true)
    const context = messages.filter(m => m.role === 'assistant').slice(-2).map(m => m.content).join('\n')
    try {
      const res = await chatWithAI(msg, context)
      setMessages(prev => [...prev, { role: 'assistant', content: res.data.response }])
    } catch {
      setMessages(prev => [...prev, { role: 'assistant', content: '⚠ Could not reach the backend. Please ensure the server is running on port 8000.' }])
    } finally {
      setLoading(false)
      setTimeout(() => inputRef.current?.focus(), 100)
    }
  }

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', height: '100vh', background: '#fff' }}>
      {/* Header */}
      <div style={{ padding: '22px 40px', borderBottom: '1px solid #e2e2e2', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexShrink: 0 }}>
        <div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '22px', color: '#000', marginBottom: '3px' }}>AI Research Assistant</h1>
          <p style={{ fontFamily: 'var(--font-body)', color: '#888', fontSize: '15px' }}>Powered by Groq · Drug discovery · Therapeutic insights</p>
        </div>
        <button onClick={() => setMessages([{ role: 'assistant', content: 'Welcome back! How can I assist your research today?' }])}
          style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 14px', borderRadius: 'var(--radius)', background: '#fff', border: '1px solid #ddd', color: '#555', fontFamily: 'var(--font-display)', fontSize: '13px', cursor: 'pointer', transition: 'all var(--transition)' }}
          onMouseEnter={e => { e.currentTarget.style.borderColor = '#000'; e.currentTarget.style.color = '#000' }}
          onMouseLeave={e => { e.currentTarget.style.borderColor = '#ddd'; e.currentTarget.style.color = '#555' }}
        >
          <RotateCcw size={13} /> Clear
        </button>
      </div>

      {/* Messages */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '24px 40px', display: 'flex', flexDirection: 'column', gap: '18px', background: '#fafafa' }}>
        {messages.map((msg, i) => (
          <div key={i} style={{ display: 'flex', gap: '12px', flexDirection: msg.role === 'user' ? 'row-reverse' : 'row', animation: i === messages.length - 1 ? 'fadeUp 0.3s ease' : 'none' }}>
            <div style={{ width: 34, height: 34, borderRadius: '8px', flexShrink: 0, background: msg.role === 'assistant' ? '#000' : '#f0f0f0', border: msg.role === 'user' ? '1px solid #ddd' : 'none', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {msg.role === 'assistant' ? <Bot size={15} color="#fff" strokeWidth={2.2} /> : <User size={15} color="#000" strokeWidth={2.2} />}
            </div>
            <div style={{
              maxWidth: '70%', padding: '14px 18px',
              borderRadius: msg.role === 'user' ? '10px 2px 10px 10px' : '2px 10px 10px 10px',
              background: msg.role === 'user' ? '#000' : '#fff',
              border: msg.role === 'user' ? 'none' : '1px solid #e2e2e2',
              color: msg.role === 'user' ? '#fff' : '#444',
              fontFamily: 'var(--font-body)', fontSize: '16px', lineHeight: 1.7,
              boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
            }}>
              {msg.role === 'assistant' ? (
                <ReactMarkdown components={{
                  strong: ({ children }) => <strong style={{ color: '#000', fontWeight: 600 }}>{children}</strong>,
                  p: ({ children }) => <p style={{ marginBottom: '8px' }}>{children}</p>,
                  ul: ({ children }) => <ul style={{ paddingLeft: '20px', marginBottom: '8px' }}>{children}</ul>,
                  li: ({ children }) => <li style={{ marginBottom: '4px' }}>{children}</li>,
                  code: ({ children }) => <code style={{ fontFamily: 'var(--font-mono)', fontSize: '13px', background: '#f4f4f4', padding: '1px 6px', borderRadius: '4px', color: '#000' }}>{children}</code>,
                }}>{msg.content}</ReactMarkdown>
              ) : <span>{msg.content}</span>}
            </div>
          </div>
        ))}

        {loading && (
          <div style={{ display: 'flex', gap: '12px', animation: 'fadeUp 0.3s ease' }}>
            <div style={{ width: 34, height: 34, borderRadius: '8px', background: '#000', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Bot size={15} color="#fff" strokeWidth={2.2} />
            </div>
            <div style={{ padding: '14px 18px', borderRadius: '2px 10px 10px 10px', background: '#fff', border: '1px solid #e2e2e2', display: 'flex', alignItems: 'center', gap: '10px', boxShadow: '0 1px 3px rgba(0,0,0,0.06)' }}>
              <div className="spinner" style={{ width: 15, height: 15 }} />
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: '#999' }}>Analyzing research data…</span>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Starters */}
      {messages.length <= 1 && (
        <div style={{ padding: '0 40px 12px', background: '#fafafa', display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {STARTERS.map(s => (
            <button key={s} onClick={() => sendMessage(s)} style={{
              padding: '6px 13px', borderRadius: '20px', background: '#fff',
              border: '1px solid #ddd', color: '#555', fontFamily: 'var(--font-body)',
              fontSize: '13px', cursor: 'pointer', transition: 'all var(--transition)',
            }}
              onMouseEnter={e => { e.currentTarget.style.background = '#000'; e.currentTarget.style.color = '#fff'; e.currentTarget.style.borderColor = '#000' }}
              onMouseLeave={e => { e.currentTarget.style.background = '#fff'; e.currentTarget.style.color = '#555'; e.currentTarget.style.borderColor = '#ddd' }}
            >
              <Sparkles size={11} style={{ marginRight: '5px', verticalAlign: 'middle' }} />{s}
            </button>
          ))}
        </div>
      )}

      {/* Input */}
      <div style={{ padding: '14px 40px 22px', borderTop: '1px solid #e2e2e2', background: '#fff', flexShrink: 0 }}>
        <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-end', background: '#fff', border: '1px solid #d0d0d0', borderRadius: 'var(--radius-lg)', padding: '4px 4px 4px 16px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)', transition: 'border-color var(--transition)' }}
          onFocusCapture={e => e.currentTarget.style.borderColor = '#000'}
          onBlurCapture={e => e.currentTarget.style.borderColor = '#d0d0d0'}
        >
          <textarea ref={inputRef} value={input} onChange={e => setInput(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage() } }}
            placeholder="Ask about drug mechanisms, therapeutic targets, research methodology…"
            rows={1} style={{ flex: 1, background: 'transparent', border: 'none', outline: 'none', color: '#000', fontFamily: 'var(--font-body)', fontSize: '16px', lineHeight: 1.6, resize: 'none', padding: '10px 0', minHeight: '44px', maxHeight: '120px' }}
            onInput={e => { e.target.style.height = 'auto'; e.target.style.height = Math.min(e.target.scrollHeight, 120) + 'px' }}
          />
          <button onClick={() => sendMessage()} disabled={loading || !input.trim()} style={{
            width: 42, height: 42, borderRadius: '8px', flexShrink: 0,
            background: input.trim() && !loading ? '#000' : '#f0f0f0',
            border: 'none', color: input.trim() && !loading ? '#fff' : '#aaa',
            cursor: input.trim() && !loading ? 'pointer' : 'not-allowed',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            transition: 'all var(--transition)',
          }}>
            <Send size={15} strokeWidth={2.5} />
          </button>
        </div>
      </div>
    </div>
  )
}