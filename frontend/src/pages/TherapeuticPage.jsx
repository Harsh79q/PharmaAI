import React, { useState } from 'react'
import { Pill, Sparkles, ChevronDown, ChevronUp, FlaskConical } from 'lucide-react'
import ReactMarkdown from 'react-markdown'
import { therapeuticRecommendation } from '../api'

const FIELD = ({ label, hint, value, onChange, rows = 3 }) => (
  <div style={{ marginBottom: '18px' }}>
    <label style={{ display: 'block', fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: '13px', color: '#000', marginBottom: '6px' }}>
      {label}
      <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 400, fontSize: '11px', color: '#888', marginLeft: '8px' }}>{hint}</span>
    </label>
    <textarea
      value={value}
      onChange={e => onChange(e.target.value)}
      rows={rows}
      placeholder={hint}
      style={{
        width: '100%', padding: '10px 14px', borderRadius: 'var(--radius)',
        background: '#fff', border: '1px solid #e2e2e2',
        color: '#000', fontFamily: 'var(--font-body)', fontSize: '15px',
        lineHeight: 1.6, resize: 'vertical', outline: 'none', transition: 'border-color 0.2s',
      }}
      onFocus={e => e.target.style.borderColor = 'var(--accent-dim)'}
      onBlur={e => e.target.style.borderColor = 'var(--border)'}
    />
  </div>
)

const Section = ({ title, content }) => {
  const [open, setOpen] = useState(true)
  return (
    <div style={{ marginBottom: '14px', border: '1px solid #e2e2e2', borderRadius: 'var(--radius)', overflow: 'hidden' }}>
      <button onClick={() => setOpen(!open)} style={{
        width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        padding: '12px 16px', background: '#fff', border: 'none', cursor: 'pointer',
        color: '#000', fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: '14px',
      }}>
        {title}
        {open ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
      </button>
      {open && (
        <div style={{ padding: '14px 16px', background: '#fafafa', fontFamily: 'var(--font-body)', fontSize: '15px', color: '#444', lineHeight: 1.7 }}>
          <ReactMarkdown components={{
            strong: ({ children }) => <strong style={{ color: '#000', fontWeight: 600 }}>{children}</strong>,
            p: ({ children }) => <p style={{ marginBottom: '8px' }}>{children}</p>,
            ul: ({ children }) => <ul style={{ paddingLeft: '20px', marginBottom: '8px' }}>{children}</ul>,
            li: ({ children }) => <li style={{ marginBottom: '4px' }}>{children}</li>,
          }}>{content}</ReactMarkdown>
        </div>
      )}
    </div>
  )
}

// Parse accuracy % from confidence text
function parseAccuracy(confidenceText) {
  if (!confidenceText) return { overall: 72, compounds: 70, repurposing: 75, combination: 65, breakdown: [] }
  const levels = { high: 88, medium: 68, low: 42 }
  let scores = []
  const lines = confidenceText.toLowerCase().split('\n')
  lines.forEach(line => {
    if (line.includes('high')) scores.push(levels.high)
    else if (line.includes('medium') || line.includes('moderate')) scores.push(levels.medium)
    else if (line.includes('low')) scores.push(levels.low)
  })
  if (scores.length === 0) scores = [72]
  const overall = Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)
  return {
    overall,
    compounds: scores[0] || 72,
    repurposing: scores[1] || 75,
    combination: scores[2] || 65,
  }
}

function AccuracyGauge({ value, label, color = 'var(--accent)', size = 'large' }) {
  const isLarge = size === 'large'
  const r = isLarge ? 54 : 40
  const cx = isLarge ? 64 : 48
  const circumference = 2 * Math.PI * r
  const progress = circumference - (value / 100) * circumference
  const dim = isLarge ? 128 : 96

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: isLarge ? '8px' : '6px' }}>
      <svg width={dim} height={dim} viewBox={`0 0 ${dim} ${dim}`}>
        <circle cx={cx} cy={cx} r={r} fill="none" stroke="#e2e2e2" strokeWidth={isLarge ? 8 : 7} />
        <circle
          cx={cx} cy={cx} r={r} fill="none"
          stroke={color} strokeWidth={isLarge ? 8 : 7}
          strokeDasharray={circumference}
          strokeDashoffset={progress}
          strokeLinecap="round"
          transform={`rotate(-90 ${cx} ${cx})`}
          style={{ transition: 'stroke-dashoffset 1s ease' }}
        />
        <text x={cx} y={cx} textAnchor="middle" dominantBaseline="middle"
          fill={color} fontFamily="'Syne', sans-serif"
          fontWeight="800" fontSize={isLarge ? '22' : '16'}>
          {value}%
        </text>
      </svg>
      <span style={{ fontFamily: 'var(--font-mono)', fontSize: isLarge ? '11px' : '11px', color: '#888', textAlign: 'center', letterSpacing: '0.5px' }}>
        {label}
      </span>
    </div>
  )
}

export default function TherapeuticPage() {
  const [form, setForm] = useState({ disease: '', viralFamily: '', molecular: '', symptoms: '', behavior: '' })
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const set = key => val => setForm(f => ({ ...f, [key]: val }))

  const handleSubmit = async () => {
    if (!form.disease.trim()) { setError('Please enter at least the disease characteristics.'); return }
    setLoading(true); setError(null); setResult(null)
    try {
      const res = await therapeuticRecommendation(form)
      setResult(res.data)
    } catch (e) {
      setError(e.response?.data?.detail || 'Could not reach the backend. Start it on port 8000 and try again.')
    } finally {
      setLoading(false)
    }
  }

  const accuracy = result ? parseAccuracy(result.confidence) : null

  return (
    <div style={{ flex: 1, display: 'flex', height: '100vh', overflow: 'hidden' }}>
      {/* Left — Input Panel */}
      <div style={{ width: '380px', flexShrink: 0, borderRight: '1px solid #e2e2e2', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <div style={{ padding: '24px 24px 18px', borderBottom: '1px solid #e2e2e2', background: '#f9f9f9' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px' }}>
            <Pill size={17} color="var(--accent)" />
            <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '19px', color: '#000' }}>Therapeutic Engine</h1>
          </div>
          <p style={{ fontFamily: 'var(--font-body)', color: '#888', fontSize: '14px' }}>AI-powered drug discovery hypothesis generator</p>
        </div>
        <div style={{ flex: 1, overflowY: 'auto', padding: '20px 24px' }}>
          <FIELD label="Disease Characteristics" hint="e.g. RNA virus, neurotropic, causes encephalitis" value={form.disease} onChange={set('disease')} rows={3} />
          <FIELD label="Viral / Bacterial Family" hint="e.g. Flaviviridae, Coronaviridae" value={form.viralFamily} onChange={set('viralFamily')} rows={2} />
          <FIELD label="Molecular Observations" hint="e.g. spike protein binding, protease activity" value={form.molecular} onChange={set('molecular')} rows={3} />
          <FIELD label="Symptom Patterns" hint="e.g. fever, cytokine storm, respiratory distress" value={form.symptoms} onChange={set('symptoms')} rows={3} />
          <FIELD label="Biological Behavior" hint="e.g. rapid mutation, immune evasion" value={form.behavior} onChange={set('behavior')} rows={3} />
        </div>
        <div style={{ padding: '16px 24px', borderTop: '1px solid #e2e2e2', background: '#f9f9f9' }}>
          {error && <div style={{ marginBottom: '10px', padding: '10px 14px', background: 'rgba(255,100,100,0.08)', border: '1px solid rgba(255,100,100,0.2)', borderRadius: 'var(--radius)', color: '#ff6b6b', fontFamily: 'var(--font-mono)', fontSize: '12px' }}>{error}</div>}
          <button onClick={handleSubmit} disabled={loading} style={{

  width: '100%', padding: '12px', borderRadius: 'var(--radius)',

  background: loading ? 'var(--bg-card)' : 'linear-gradient(135deg, var(--accent2), #2a6fd6)',

  border: 'none', color: loading ? 'var(--text-muted)' : 'white',

  fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '14px',

  cursor: loading ? 'wait' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',

}}>

  {loading ? <><div className="spinner" style={{ width: 16, height: 16 }} /> Generating…</> : <><Sparkles size={15} /> Generate Recommendations</>}

</button>
        </div>
      </div>

      {/* Right — Results */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        {!result && !loading && (
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '14px' }}>
            <div style={{ width: 68, height: 68, borderRadius: '18px', background: 'var(--accent-glow)', border: '1px solid var(--accent-dim)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <FlaskConical size={28} color="var(--accent)" />
            </div>
            <p style={{ fontFamily: 'var(--font-display)', fontSize: '19px', color: '#444', fontWeight: 600 }}>Fill the form to generate</p>
            <p style={{ fontFamily: 'var(--font-body)', fontSize: '15px', color: '#888' }}>AI will suggest compounds, repurposing options & combination therapies</p>
          </div>
        )}

        {loading && (
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '18px' }}>
            <div className="spinner" style={{ width: 38, height: 38, borderWidth: 3 }} />
            <p style={{ fontFamily: 'var(--font-mono)', fontSize: '13px', color: '#888' }}>Analyzing disease profile & generating therapeutic hypotheses…</p>
          </div>
        )}

        {result && accuracy && (
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            {/* Top strip */}
            <div style={{ padding: '14px 28px', borderBottom: '1px solid #e2e2e2', background: '#f9f9f9', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Sparkles size={14} color="var(--accent)" />
              <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '16px', color: '#000' }}>Therapeutic Recommendations</span>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: '#000', background: 'var(--accent-glow)', border: '1px solid var(--accent-dim)', padding: '2px 8px', borderRadius: '20px' }}>AI GENERATED</span>
            </div>

            {/* Main content: left stats + right results */}
            <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>

              {/* LEFT — Accuracy Panel */}
              <div style={{ width: '260px', flexShrink: 0, borderRight: '1px solid #e2e2e2', display: 'flex', flexDirection: 'column', gap: '0', overflowY: 'auto' }}>
                {/* Overall accuracy — top block */}
                <div style={{
                  padding: '28px 20px', borderBottom: '1px solid #e2e2e2',
                  background: '#fff',
                  display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px',
                }}>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: '#888', letterSpacing: '1px' }}>ACCURACY SCORE</div>
                  <AccuracyGauge value={accuracy.overall} label="Overall Confidence" color="var(--accent)" size="large" />
                  <div style={{
                    marginTop: '4px', padding: '7px 16px', borderRadius: '20px',
                    background: accuracy.overall >= 75 ? 'rgba(0,200,160,0.12)' : accuracy.overall >= 55 ? 'rgba(255,200,0,0.1)' : 'rgba(255,100,100,0.1)',
                    border: `1px solid ${accuracy.overall >= 75 ? 'var(--accent-dim)' : accuracy.overall >= 55 ? 'rgba(255,200,0,0.3)' : 'rgba(255,100,100,0.3)'}`,
                    fontFamily: 'var(--font-mono)', fontSize: '12px',
                    color: accuracy.overall >= 75 ? 'var(--accent)' : accuracy.overall >= 55 ? '#ffc800' : '#ff6b6b',
                  }}>
                    {accuracy.overall >= 75 ? 'HIGH CONFIDENCE' : accuracy.overall >= 55 ? 'MODERATE' : 'LOW CONFIDENCE'}
                  </div>
                </div>

                {/* Breakdown — bottom block */}
                <div style={{ padding: '24px 20px', background: '#f9f9f9', flex: 1 }}>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: '#888', letterSpacing: '1px', marginBottom: '20px' }}>BREAKDOWN</div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', alignItems: 'center' }}>
                    <AccuracyGauge value={accuracy.compounds} label="Compounds" color="var(--accent)" size="small" />
                    <AccuracyGauge value={accuracy.repurposing} label="Repurposing" color="var(--accent2)" size="small" />
                    <AccuracyGauge value={accuracy.combination} label="Combination" color="#a78bfa" size="small" />
                  </div>

                  <div style={{ marginTop: '28px', padding: '12px', background: '#fff', borderRadius: 'var(--radius)', border: '1px solid #e2e2e2' }}>
                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: '#888', marginBottom: '8px' }}>NOTE</div>
                    <p style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: '#888', lineHeight: 1.6 }}>
                      Scores reflect AI reasoning confidence. Experimental validation required.
                    </p>
                  </div>
                </div>
              </div>

              {/* RIGHT — Results */}
              <div style={{ flex: 1, overflowY: 'auto', padding: '24px 28px' }}>
                <div style={{ marginBottom: '16px', padding: '10px 14px', background: '#fff', border: '1px solid #e2e2e2', borderRadius: 'var(--radius)', fontFamily: 'var(--font-mono)', fontSize: '11px', color: '#888' }}>
                  ⚠ For research purposes only. All suggestions must be validated experimentally before any clinical consideration.
                </div>
                {result.compounds && <Section title="💊 Potential Compound Suggestions" content={result.compounds} />}
                {result.repurposing && <Section title="🔄 Drug Repurposing Possibilities" content={result.repurposing} />}
                {result.combination && <Section title="🧬 Combination Therapy Hypotheses" content={result.combination} />}
                {result.toxicity && <Section title="⚠️ Toxicity Considerations" content={result.toxicity} />}
                {result.confidence && <Section title="📊 Confidence Estimations" content={result.confidence} />}
                {result.full && <Section title="📋 Full Analysis" content={result.full} />}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
