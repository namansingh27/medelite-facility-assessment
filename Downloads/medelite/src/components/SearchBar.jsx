import { useState, useEffect } from 'react'
import { Search, AlertCircle, Loader2, PencilLine } from 'lucide-react'
import styles from './SearchBar.module.css'

export default function SearchBar({
  ccn, onChange, onLookup, loading, error,
  hasResult, facilityName,
}) {
  const [focused,   setFocused]   = useState(false)
  const [collapsed, setCollapsed] = useState(false)
  const isReady = ccn.length === 6

  // Auto-collapse on result load; auto-expand on reset
  useEffect(() => {
    setCollapsed(hasResult)
  }, [hasResult])

  const handleKey = (e) => {
    if (e.key === 'Enter' && isReady) onLookup()
  }

  return (
    <div className={styles.wrap}>
      <div className={styles.card}>

        {/* ── Collapsed summary bar ─────────────────────────── */}
        {collapsed && (
          <div className={styles.collapsedBar} onClick={() => setCollapsed(false)}>
            <div className={styles.collapsedLeft}>
              <span className={styles.collapsedCcn}>CCN {ccn}</span>
              <span className={styles.collapsedSep}>·</span>
              <span className={styles.collapsedName}>{facilityName}</span>
            </div>
            <button
              className={styles.editBtn}
              onClick={e => { e.stopPropagation(); setCollapsed(false) }}
            >
              <PencilLine size={12} />
              Edit
            </button>
          </div>
        )}

        {/* ── Full search form ──────────────────────────────── */}
        {!collapsed && (
          <div className={styles.top}>
            <div className={styles.inputGroup}>
              <label className={styles.label}>CMS Certification Number (CCN)</label>
              <div className={styles.inputRow}>
                <div className={`${styles.inputWrap} ${focused ? styles.focused : ''} ${error ? styles.errored : ''}`}>
                  <Search size={16} className={styles.searchIcon} />
                  <input
                    value={ccn}
                    onChange={e => onChange(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    onKeyDown={handleKey}
                    onFocus={() => setFocused(true)}
                    onBlur={() => setFocused(false)}
                    placeholder="e.g. 686123"
                    maxLength={6}
                    className={styles.input}
                    autoComplete="off"
                    spellCheck={false}
                  />
                  {ccn.length > 0 && (
                    <span className={`${styles.counter} ${isReady ? styles.counterReady : ''}`}>
                      {ccn.length}/6
                    </span>
                  )}
                </div>

                <button
                  onClick={onLookup}
                  disabled={loading || !isReady}
                  className={`${styles.btn} ${loading || !isReady ? styles.btnDisabled : styles.btnReady}`}
                >
                  {loading
                    ? <><Loader2 size={15} className={styles.spinning} /> Fetching data…</>
                    : <><Search size={15} /> Look up facility</>
                  }
                </button>
              </div>

              {error && (
                <div className={styles.errorBanner}>
                  <AlertCircle size={14} />
                  {error}
                </div>
              )}

              {loading ? (
                <div className={styles.loadingHint}>
                  <span className={styles.loadingDot} />
                  Querying CMS Provider Data Catalog…
                </div>
              ) : !hasResult ? (
                <p className={styles.sampleHint}>
                  No CCN handy? Try{' '}
                  <button className={styles.sampleCcn} onClick={() => onChange('686123')}>
                    686123
                  </button>
                  {' '}— Kendall Lakes Healthcare, FL
                </p>
              ) : null}
            </div>
          </div>
        )}

      </div>
    </div>
  )
}
