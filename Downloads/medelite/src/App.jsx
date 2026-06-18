import { useState, useCallback, useEffect } from 'react'
import Topbar       from './components/Topbar.jsx'
import SearchBar    from './components/SearchBar.jsx'
import InputPanel   from './components/InputPanel.jsx'
import FacilityCard from './components/FacilityCard.jsx'
import StarRatings  from './components/StarRatings.jsx'
import MetricsTable from './components/MetricsTable.jsx'
import EmptyState   from './components/EmptyState.jsx'
import {
  fetchProviderInfo,
  fetchClaimsMetrics,
  fetchStateAverages,
  fetchNationalAverages,
  resolveClaimsMetrics,
  validateCCN,
} from './utils/cms.js'
import { exportPDF  } from './utils/pdf.js'
import { exportDOCX } from './utils/docx.js'
import styles from './App.module.css'

const INITIAL_INPUTS = {
  nameOverride:    '',
  emr:             '',
  currentCensus:   '',
  patientType:     '',
  medicalCoverage: '',
  prevCoverage:    '',
  prevPerformance: '',
}

export default function App() {
  const [ccn,       setCcn]      = useState('')
  const [loading,   setLoading]  = useState(false)
  const [error,     setError]    = useState(null)
  const [provider,  setProvider] = useState(null)
  const [claims,    setClaims]   = useState([])
  const [stateAvg,  setStateAvg] = useState(null)
  const [natAvg,    setNatAvg]   = useState(null)
  const [inputs,    setInputs]   = useState(INITIAL_INPUTS)
  const [exporting, setExporting] = useState(null)
  const [exportError, setExportError] = useState(null)
  // Theme: 'light' | 'dark'. localStorage would persist this across sessions
  // in a real deployment, but is omitted here for environment compatibility.
  const [theme, setTheme] = useState('light')

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
  }, [theme])

  const toggleTheme = () => setTheme(t => t === 'light' ? 'dark' : 'light')

  const handleReset = () => {
    setCcn('')
    setProvider(null)
    setClaims([])
    setStateAvg(null)
    setNatAvg(null)
    setInputs(INITIAL_INPUTS)
    setError(null)
    setExportError(null)
    setExporting(null)
    setLoading(false)
  }

  const setInput = (key, val) => setInputs(p => ({ ...p, [key]: val }))

  const handleCcnChange = (val) => {
    setCcn(val)
    setError(null)
  }

  const handleLookup = useCallback(async () => {
    // ── Advanced validation ───────────────────────────────────────────────
    const validationError = validateCCN(ccn)
    if (validationError) { setError(validationError); return }

    setLoading(true)
    setError(null)
    setProvider(null)
    setClaims([])
    setStateAvg(null)
    setNatAvg(null)
    setInputs(INITIAL_INPUTS)
    setExportError(null)

    // ── Timeout wrapper ───────────────────────────────────────────────────
    const withTimeout = (promise, ms = 12000) =>
      Promise.race([
        promise,
        new Promise((_, reject) =>
          setTimeout(() => reject(new Error('TIMEOUT')), ms)
        ),
      ])

    try {
      const [prov, claimsRaw, nat] = await withTimeout(
        Promise.all([
          fetchProviderInfo(ccn.trim()),
          fetchClaimsMetrics(ccn.trim()),
          fetchNationalAverages(),
        ])
      )

      // ── Advanced: no facility found ───────────────────────────────────
      if (!prov) {
        setError(
          `No facility found for CCN ${ccn.trim()}. ` +
          `Verify the number at medicare.gov/care-compare — ` +
          `CCNs are always 6 digits and may include leading zeros.`
        )
        setLoading(false)
        return
      }

      setProvider(prov)
      setClaims(claimsRaw || [])
      setNatAvg(nat)

      // ── Fetch state averages (non-blocking) ───────────────────────────
      const state = prov['state']
      if (state) {
        try {
          const sa = await fetchStateAverages(state)
          setStateAvg(sa)
        } catch {
          // State averages are bonus — fail silently, show "N/A" in UI
          setStateAvg(null)
        }
      }
    } catch (e) {
      if (e.message === 'TIMEOUT') {
        setError('The CMS database is taking too long to respond. Please try again in a moment.')
      } else if (!navigator.onLine) {
        setError('No internet connection detected. Please check your network and try again.')
      } else {
        setError('Unable to reach the CMS database. This may be a temporary outage — please try again.')
      }
    } finally {
      setLoading(false)
    }
  }, [ccn])

  const claimsMetrics = resolveClaimsMetrics(claims, stateAvg, natAvg)

  const handleExportPDF = async () => {
    if (!provider) return
    setExporting('pdf')
    setExportError(null)
    try {
      const displayName = inputs.nameOverride || provider['provider_name'] || ''
      await exportPDF(provider, inputs, claimsMetrics, displayName)
    } catch (e) {
      console.error('PDF export error:', e)
      setExportError('PDF export failed. Please try again.')
    } finally {
      setTimeout(() => setExporting(null), 800)
    }
  }

  const handleExportDOCX = async () => {
    if (!provider) return
    setExporting('docx')
    setExportError(null)
    try {
      const displayName = inputs.nameOverride || provider['provider_name'] || ''
      await exportDOCX(provider, inputs, claimsMetrics, displayName)
    } catch (e) {
      console.error('DOCX export error:', e)
      setExportError('Word export failed. Please try again.')
    } finally {
      setTimeout(() => setExporting(null), 800)
    }
  }

  return (
    <div className={styles.app}>
      <Topbar isLive={!!provider} state={provider?.['state'] || ''} theme={theme} onToggleTheme={toggleTheme} onReset={handleReset} />
      <main className={styles.main}>
        <div className={styles.container}>
          <SearchBar
            ccn={ccn}
            onChange={handleCcnChange}
            onLookup={handleLookup}
            loading={loading}
            error={error}
            hasResult={!!provider}
            facilityName={inputs.nameOverride || provider?.['provider_name'] || ''}
          />
          {provider ? (
            <div className={styles.layout}>
              <InputPanel
                provider={provider}
                manualInputs={inputs}
                onChange={setInput}
                onExportPDF={handleExportPDF}
                onExportDOCX={handleExportDOCX}
                exporting={exporting}
                exportError={exportError}
              />
              <div className={styles.preview}>
                <FacilityCard provider={provider} manualInputs={inputs} />
                <StarRatings provider={provider} isDark={theme === 'dark'} />
                <MetricsTable metrics={claimsMetrics} />
              </div>
            </div>
          ) : (
            !loading && <EmptyState />
          )}
        </div>
      </main>
      <footer className={styles.footer}>
        Built by Naman Singh
      </footer>
    </div>
  )
}
