import { TrendingDown, TrendingUp, Minus } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, ReferenceLine } from 'recharts'
import styles from './MetricsTable.module.css'

function fmt(v, format) {
  if (v == null || v === '' || isNaN(Number(v))) return '—'
  const n = Number(v)
  if (format === 'pct')  return `${n.toFixed(1)}%`
  if (format === 'rate') return n.toFixed(2)
  return n.toFixed(1)
}

function Trend({ facilityVal, natVal, good }) {
  if (facilityVal == null || natVal == null) return <Minus size={13} className={styles.iconNeutral} />
  const better = good === 'low' ? Number(facilityVal) <= Number(natVal) : Number(facilityVal) >= Number(natVal)
  return better
    ? <TrendingDown size={13} className={styles.iconGood} />
    : <TrendingUp   size={13} className={styles.iconBad}  />
}

const MiniTooltip = ({ active, payload, format }) => {
  if (!active || !payload?.length) return null
  return (
    <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-default)', borderRadius: 6, padding: '6px 10px', fontSize: 11, boxShadow: '0 2px 8px rgba(0,0,0,0.12)' }}>
      <div style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{payload[0]?.name}: {fmt(payload[0]?.value, format)}</div>
    </div>
  )
}

function MiniBarChart({ facilityVal, stateVal, natVal, format, good }) {
  if (facilityVal == null) return <div className={styles.noData}>No data</div>

  const data = [
    { name: 'Facility', value: Number(facilityVal) },
    { name: 'State',    value: stateVal != null ? Number(stateVal) : null },
    { name: "Nat'l",   value: natVal   != null ? Number(natVal)   : null },
  ].filter(d => d.value != null)

  const maxVal = Math.max(...data.map(d => d.value)) * 1.2 || 1

  const getColor = (name) => {
    if (name === 'Facility') {
      const fv = Number(facilityVal)
      const ref = natVal != null ? Number(natVal) : stateVal != null ? Number(stateVal) : null
      if (!ref) return '#1B4FD8'
      const better = good === 'low' ? fv <= ref : fv >= ref
      return better ? '#10B981' : '#EF4444'
    }
    return '#CBD5E1'
  }

  return (
    <ResponsiveContainer width="100%" height={52}>
      <BarChart data={data} margin={{ top: 4, right: 0, bottom: 0, left: 0 }} barSize={14}>
        <XAxis dataKey="name" tick={{ fontSize: 9, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
        <YAxis hide domain={[0, maxVal]} />
        <Tooltip content={<MiniTooltip format={format} />} cursor={{ fill: 'rgba(0,0,0,0.03)' }} />
        <Bar dataKey="value" radius={[3, 3, 0, 0]}>
          {data.map((d) => <Cell key={d.name} fill={getColor(d.name)} />)}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}

export default function MetricsTable({ metrics }) {
  if (!metrics || metrics.length === 0) return null
  const hasAnyData = metrics.some(m => m.facilityVal != null)

  const strMetrics = metrics.filter(m => m.type === 'Short-Stay')
  const ltMetrics  = metrics.filter(m => m.type === 'Long-Stay')

  return (
    <div className={styles.wrap}>
      <div className={styles.header}>
        <div>
          <span className="label-xs">Hospitalization &amp; ED Metrics</span>
          {!hasAnyData && <span className={styles.noDataNote}> — not available for this facility</span>}
        </div>
        <span className={styles.source}>All 12 CMS Claims-Based Measures</span>
      </div>

      {hasAnyData ? (
        <div className={styles.tableWrap}>
          {[
            { label: 'Short-Stay (STR)', rows: strMetrics, badgeClass: styles.typeSTR, badgeText: 'STR' },
            { label: 'Long-Stay (LT)',   rows: ltMetrics,  badgeClass: styles.typeLT,  badgeText: 'LT'  },
          ].map(group => (
            <div key={group.label}>
              <div className={styles.groupHeader}>{group.label}</div>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th className={styles.thMetric}>Metric</th>
                    <th className={styles.thNum}>Facility</th>
                    <th className={styles.thNum}>State</th>
                    <th className={styles.thNum}>Nat&apos;l</th>
                    <th className={styles.thChart}>Visual</th>
                    <th className={styles.thTrend}>vs Nat&apos;l</th>
                  </tr>
                </thead>
                <tbody>
                  {group.rows.map((m, i) => (
                    <tr key={m.key} className={i % 2 === 1 ? styles.rowAlt : ''}>
                      <td className={styles.tdMetric}>{m.fullLabel}</td>
                      <td className={`${styles.tdNum} ${styles.tdFacility}`}>{fmt(m.facilityVal, m.format)}</td>
                      <td className={`${styles.tdNum} ${styles.tdMuted}`}>{fmt(m.stateVal, m.format)}</td>
                      <td className={`${styles.tdNum} ${styles.tdMuted}`}>{fmt(m.natVal, m.format)}</td>
                      <td className={styles.tdChart}>
                        <MiniBarChart
                          facilityVal={m.facilityVal}
                          stateVal={m.stateVal}
                          natVal={m.natVal}
                          format={m.format}
                          good={m.good}
                        />
                      </td>
                      <td className={styles.tdTrend}>
                        <Trend facilityVal={m.facilityVal} natVal={m.natVal} good={m.good} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ))}
        </div>
      ) : (
        <div className={styles.emptyState}>
          Claims-based metrics were not returned by the CMS API for this facility.
          This is common for smaller or newly certified facilities.
        </div>
      )}
    </div>
  )
}
