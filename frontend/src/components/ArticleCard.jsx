import React, { useState } from 'react'
import { ExternalLink, Sparkles, ChevronDown, ChevronUp, Users, Calendar, BookMarked } from 'lucide-react'
import ReactMarkdown from 'react-markdown'
import { summarizeArticle } from '../api'

export default function ArticleCard({ article, index }) {
  const [expanded, setExpanded] = useState(false)
  const [summary, setSummary] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const handleSummarize = async (e) => {
    e.stopPropagation()
    if (summary) { setExpanded(true); return }
    setLoading(true); setError(null)
    try {
      const res = await summarizeArticle(article.pmid, article.title, article.abstract)
      setSummary(res.data.summary); setExpanded(true)
    } catch {
      setError('Failed to summarize. Check your API key.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{
      background: '#fff', border: '1px solid #e2e2e2', borderRadius: 'var(--radius-lg)',
      padding: '22px 24px', marginBottom: '12px',
      boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
      transition: 'box-shadow var(--transition), border-color var(--transition)',
      animation: `fadeUp 0.35s ease ${index * 0.05}s both`,
    }}
      onMouseEnter={e => { e.currentTarget.style.boxShadow = '0 3px 12px rgba(0,0,0,0.10)'; e.currentTarget.style.borderColor = '#bbb' }}
      onMouseLeave={e => { e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.05)'; e.currentTarget.style.borderColor = '#e2e2e2' }}
    >
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: '16px', marginBottom: '10px' }}>
        <div style={{ flex: 1 }}>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: '#aaa', marginBottom: '6px' }}>PMID: {article.pmid}</div>
          <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: '16px', color: '#000', lineHeight: 1.4 }}>{article.title}</h3>
        </div>
        <a href={article.url} target="_blank" rel="noopener noreferrer"
          style={{ color: '#aaa', flexShrink: 0, marginTop: '4px', transition: 'color var(--transition)' }}
          onMouseEnter={e => e.currentTarget.style.color = '#000'}
          onMouseLeave={e => e.currentTarget.style.color = '#aaa'}
        >
          <ExternalLink size={14} />
        </a>
      </div>

      {/* Meta */}
      <div style={{ display: 'flex', gap: '18px', marginBottom: '12px', flexWrap: 'wrap' }}>
        {article.authors.length > 0 && (
          <span style={{ display: 'flex', alignItems: 'center', gap: '5px', fontFamily: 'var(--font-mono)', fontSize: '11px', color: '#777' }}>
            <Users size={11} /> {article.authors.join(', ')}{article.authors.length === 3 ? ' et al.' : ''}
          </span>
        )}
        <span style={{ display: 'flex', alignItems: 'center', gap: '5px', fontFamily: 'var(--font-mono)', fontSize: '11px', color: '#777' }}>
          <Calendar size={11} /> {article.year}
        </span>
        <span style={{ display: 'flex', alignItems: 'center', gap: '5px', fontFamily: 'var(--font-mono)', fontSize: '11px', color: '#aaa', fontStyle: 'italic' }}>
          <BookMarked size={11} /> {article.journal}
        </span>
      </div>

      {/* Abstract */}
      <p style={{ fontFamily: 'var(--font-body)', fontSize: '15px', color: '#555', lineHeight: 1.65, marginBottom: '16px', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
        {article.abstract}
      </p>

      {/* Actions */}
      <div style={{ display: 'flex', gap: '8px' }}>
        <button onClick={handleSummarize} disabled={loading} style={{
          display: 'flex', alignItems: 'center', gap: '6px',
          padding: '7px 16px', borderRadius: 'var(--radius)',
          background: loading ? '#f4f4f4' : '#000', border: '1px solid #000',
          color: loading ? '#999' : '#fff',
          fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: '13px',
          cursor: loading ? 'wait' : 'pointer', transition: 'all var(--transition)',
        }}
          onMouseEnter={e => { if (!loading) { e.currentTarget.style.background = '#222' } }}
          onMouseLeave={e => { if (!loading) { e.currentTarget.style.background = '#000' } }}
        >
          {loading ? <><div className="spinner" style={{ width: 13, height: 13 }} /> Summarizing…</> : <><Sparkles size={12} /> AI Summary</>}
        </button>

        {summary && (
          <button onClick={() => setExpanded(!expanded)} style={{
            display: 'flex', alignItems: 'center', gap: '5px',
            padding: '7px 12px', borderRadius: 'var(--radius)',
            background: '#fff', border: '1px solid #ddd', color: '#555',
            fontFamily: 'var(--font-display)', fontSize: '13px',
            cursor: 'pointer', transition: 'all var(--transition)',
          }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = '#000'; e.currentTarget.style.color = '#000' }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = '#ddd'; e.currentTarget.style.color = '#555' }}
          >
            {expanded ? <><ChevronUp size={13} /> Hide</> : <><ChevronDown size={13} /> Show</>}
          </button>
        )}
      </div>

      {error && <div style={{ marginTop: '12px', padding: '10px 14px', background: '#fff5f5', border: '1px solid #fcc', borderRadius: 'var(--radius)', color: '#c00', fontFamily: 'var(--font-mono)', fontSize: '12px' }}>{error}</div>}

      {summary && expanded && (
        <div style={{ marginTop: '16px', padding: '18px 20px', background: '#f9f9f9', border: '1px solid #e2e2e2', borderRadius: 'var(--radius)', animation: 'fadeUp 0.25s ease' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '7px', marginBottom: '12px' }}>
            <Sparkles size={12} color="#000" />
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: '#000', letterSpacing: '1px' }}>AI RESEARCH SUMMARY</span>
          </div>
          <div style={{ fontFamily: 'var(--font-body)', fontSize: '15px', color: '#444', lineHeight: 1.7 }}>
            <ReactMarkdown components={{
              strong: ({ children }) => <strong style={{ color: '#000', fontWeight: 600 }}>{children}</strong>,
              p: ({ children }) => <p style={{ marginBottom: '8px' }}>{children}</p>,
            }}>{summary}</ReactMarkdown>
          </div>
        </div>
      )}
    </div>
  )
}