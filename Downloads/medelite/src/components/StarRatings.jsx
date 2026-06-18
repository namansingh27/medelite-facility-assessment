import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  ResponsiveContainer, Tooltip,
} from 'recharts'
import styles from './StarRatings.module.css'

function StarIcon({ filled, color }) {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill={filled ? color : 'var(--border-default)'}>
      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
    </svg>
  )
}

// bg and border use CSS custom properties so [data-theme="dark"] overrides apply
function getTheme(val) {
  const n = Number(val) || 0
  const label = n === 5 ? 'Excellent' : n === 4 ? 'Good' : n === 3 ? 'Average' : n === 2 ? 'Below Average' : n === 1 ? 'Poor' : 'No Data'
  if (n >= 4) return { color: '#059669', bg: 'var(--rating-green-bg)',   border: 'var(--rating-green-border)',   label }
  if (n === 3) return { color: '#D97706', bg: 'var(--rating-amber-bg)',   border: 'var(--rating-amber-border)',   label }
  if (n >= 1)  return { color: '#DC2626', bg: 'var(--rating-red-bg)',     border: 'var(--rating-red-border)',     label }
  return       { color: '#94A3B8', bg: 'var(--rating-neutral-bg)', border: 'var(--rating-neutral-border)', label }
}

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null
  const d = payload[0]
  return (
    <div style={{
      background: 'var(--bg-surface)',
      border: '1px solid var(--border-default)',
      borderRadius: 8,
      padding: '8px 12px',
      fontSize: 12,
      boxShadow: '0 4px 6px rgba(0,0,0,0.12)',
    }}>
      <div style={{ fontWeight: 700, color: 'var(--text-primary)', marginBottom: 2 }}>{d.payload.fullLabel}</div>
      <div style={{ color: 'var(--text-secondary)' }}>Score: <strong style={{ color: 'var(--blue-500)' }}>{d.value} / 5</strong></div>
    </div>
  )
}

export default function StarRatings({ provider, isDark }) {
  const ratings = [
    { label: 'Overall',          radarLabel: 'Overall',  key: 'overall_rating' },
    { label: 'Health Inspection',radarLabel: 'Health',   key: 'health_inspection_rating' },
    { label: 'Staffing',         radarLabel: 'Staffing', key: 'staffing_rating' },
    { label: 'Quality of Care',  radarLabel: 'Quality',  key: 'qm_rating' },
  ]

  const radarData = ratings.map(r => ({
    label:     r.radarLabel,
    fullLabel: r.label,
    value:     Number(provider?.[r.key]) || 0,
    fullMark:  5,
  }))

  const hasAnyRating = radarData.some(d => d.value > 0)

  const gridStroke    = isDark ? '#253347' : '#E2E8F0'
  const axisTickFill  = isDark ? '#64748B' : '#64748B'

  return (
    <div className={styles.wrap}>
      <div className={styles.header}>
        <span className="label-xs">CMS Five-Star Ratings</span>
        <span className={styles.source}>CMS Provider Data Catalog</span>
      </div>

      <div className={styles.body}>
        {/* 4 stat cards */}
        <div className={styles.cards}>
          {ratings.map((r, i) => {
            const val = provider?.[r.key]
            const num = Number(val) || 0
            const t   = getTheme(num)
            return (
              <div
                key={r.key}
                className={styles.card}
                style={{ '--card-bg': t.bg, '--card-border': t.border, '--card-color': t.color, '--card-bar': t.color, animationDelay: `${i * 60}ms` }}
              >
                <div className={styles.barTop} />
                <div className={styles.cardInner}>
                  <div className={styles.cardLabel}>{r.label}</div>
                  <div className={styles.scoreRow}>
                    <span className={styles.scoreNum}>{num || '—'}</span>
                    {num > 0 && <span className={styles.scoreOf}>/5</span>}
                  </div>
                  {num > 0 && (
                    <div className={styles.stars}>
                      {[1,2,3,4,5].map(i => <StarIcon key={i} filled={i <= num} color={t.color} />)}
                    </div>
                  )}
                  <div className={styles.cardSub}>{t.label}</div>
                </div>
              </div>
            )
          })}
        </div>

        {/* Recharts Radar */}
        {hasAnyRating && (
          <div className={styles.chartWrap}>
            <div className={styles.chartLabel}>Performance radar</div>
            <ResponsiveContainer width="100%" height={200}>
              <RadarChart data={radarData} margin={{ top: 10, right: 38, bottom: 10, left: 38 }}>
                <PolarGrid stroke={gridStroke} />
                <PolarAngleAxis
                  dataKey="label"
                  tick={{ fontSize: 11, fill: axisTickFill, fontFamily: 'Inter, sans-serif' }}
                />
                <PolarRadiusAxis
                  domain={[0, 5]}
                  tick={false}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip content={<CustomTooltip />} />
                <Radar
                  name="Rating"
                  dataKey="value"
                  stroke="#1B4FD8"
                  fill="#1B4FD8"
                  fillOpacity={isDark ? 0.25 : 0.15}
                  strokeWidth={2}
                  dot={{ fill: '#1B4FD8', r: 4, strokeWidth: 0 }}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  )
}
