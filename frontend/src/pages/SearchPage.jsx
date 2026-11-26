import React, { useState } from 'react'
import { Search, TrendingUp } from 'lucide-react'
import ArticleCard from '../components/ArticleCard'
import { searchLiterature } from '../api'

const SUGGESTED = [
  'CRISPR cancer therapy 2024',
  'COVID-19 antiviral drug resistance',
  'Alzheimer neurodegeneration mechanisms',
  'mRNA vaccine delivery systems',
  'antibiotic resistance ESKAPE pathogens',
]

export default function SearchPage() {
  const [query, setQuery] = useState('')
  const [articles, setArticles] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [searched, setSearched] = useState(false)
  const [total, setTotal] = useState(0)

  const handleSearch = async (q) => {
    const searchQ = q || query
    if (!searchQ.trim()) return
    setLoading(true); setError(null); setSearched(true)
    try {
      const res = await searchLiterature(searchQ.trim(), 8)
      setArticles(res.data.articles)
      setTotal(res.data.total)
      setQuery(searchQ)
    } catch {
      setError('Could not connect to backend. Make sure the server is running on port 8000.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', height: '100vh', overflow: 'hidden', background: '#fff' }}>
      {/* Header */}
      <div style={{ padding: '28px 40px 22px', borderBottom: '1px solid #e2e2e2', background: '#fff' }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '22px', color: '#000', marginBottom: '4px' }}>
          Biomedical Literature Search
        </h1>
        <p style={{ fontFamily: 'var(--font-body)', color: '#888', fontSize: '15px' }}>
          Search 35M+ PubMed articles · AI-powered summarization
        </p>

        {/* Search bar */}
        <div style={{ marginTop: '18px', display: 'flex', gap: '10px' }}>
          <div style={{
            flex: 1, position: 'relative', display: 'flex', alignItems: 'center',
            background: '#fff', border: '1px solid #d0d0d0', borderRadius: 'var(--radius)',
            boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
          }}
            onFocusCapture={e => e.currentTarget.style.borderColor = '#000'}
            onBlurCapture={e => e.currentTarget.style.borderColor = '#d0d0d0'}
          >
            <Search size={15} color="#aaa" style={{ position: 'absolute', left: 14 }} />
            <input
              value={query}
              onChange={e => setQuery(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSearch()}
              placeholder="Search biomedical literature… (e.g. 'BRCA1 breast cancer therapy')"
              style={{
                flex: 1, padding: '12px 14px 12px 40px',
                background: 'transparent', border: 'none', outline: 'none',
                color: '#000', fontFamily: 'var(--font-body)', fontSize: '16px',
              }}
            />
          </div>
          <button
            onClick={() => handleSearch()}
            disabled={loading}
            style={{
              padding: '12px 28px', background: '#000', border: 'none',
              borderRadius: 'var(--radius)', color: '#fff',
              fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: '14px',
              cursor: loading ? 'wait' : 'pointer', opacity: loading ? 0.6 : 1,
              transition: 'opacity var(--transition)',
            }}
          >
            {loading ? 'Searching…' : 'Search'}
          </button>
        </div>

        {/* Suggestions */}
        {!searched && (
          <div style={{ marginTop: '12px', display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
            <TrendingUp size={12} color="#aaa" />
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: '#aaa' }}>Try:</span>
            {SUGGESTED.map(s => (
              <button key={s} onClick={() => { setQuery(s); handleSearch(s) }}
                style={{
                  padding: '4px 11px', borderRadius: '20px',
                  background: 'transparent', border: '1px solid #ddd',
                  color: '#666', fontFamily: 'var(--font-mono)', fontSize: '11px',
                  cursor: 'pointer', transition: 'all var(--transition)',
                }}
                onMouseEnter={e => { e.currentTarget.style.background = '#000'; e.currentTarget.style.color = '#fff'; e.currentTarget.style.borderColor = '#000' }}
                onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#666'; e.currentTarget.style.borderColor = '#ddd' }}
              >{s}</button>
            ))}
          </div>
        )}
      </div>

      {/* Results */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '24px 40px', background: '#fafafa' }}>
        {error && <div style={{ padding: '14px 18px', background: '#fff5f5', border: '1px solid #fcc', borderRadius: 'var(--radius)', color: '#c00', fontFamily: 'var(--font-mono)', fontSize: '13px', marginBottom: '16px' }}>⚠ {error}</div>}

        {loading && (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '80px 0', gap: '16px' }}>
            <div className="spinner" style={{ width: 32, height: 32, borderWidth: 3 }} />
            <p style={{ fontFamily: 'var(--font-mono)', fontSize: '13px', color: '#999' }}>Querying PubMed database…</p>
          </div>
        )}

        {!loading && searched && articles.length === 0 && !error && (
          <div style={{ textAlign: 'center', padding: '80px 0', color: '#aaa' }}>
            <p style={{ fontFamily: 'var(--font-display)', fontSize: '18px' }}>No articles found</p>
            <p style={{ fontFamily: 'var(--font-mono)', fontSize: '13px', marginTop: '8px' }}>Try a different search term</p>
          </div>
        )}

        {!loading && articles.length > 0 && (
          <>
            <div style={{ marginBottom: '16px', fontFamily: 'var(--font-mono)', fontSize: '12px', color: '#999' }}>
              <span style={{ color: '#000', fontWeight: 600 }}>{total}</span> articles found for "<span style={{ color: '#444' }}>{query}</span>"
            </div>
            {articles.map((article, i) => <ArticleCard key={article.pmid} article={article} index={i} />)}
          </>
        )}

        {!searched && !loading && (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', minHeight: '300px' }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ width: 64, height: 64, borderRadius: '14px', margin: '0 auto 18px', background: '#f4f4f4', border: '1px solid #e2e2e2', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Search size={26} color="#000" />
              </div>
              <p style={{ fontFamily: 'var(--font-display)', fontSize: '20px', color: '#000', fontWeight: 600 }}>Search 35M+ biomedical articles</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}