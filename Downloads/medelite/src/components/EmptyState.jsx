import { Fragment } from 'react'
import { Search, ClipboardList, FileDown } from 'lucide-react'
import styles from './EmptyState.module.css'

const STEPS = [
  { icon: <Search size={12} />,        text: 'Enter a 6-digit CCN'     },
  { icon: <ClipboardList size={12} />, text: 'Add operational inputs'  },
  { icon: <FileDown size={12} />,      text: 'Export PDF & Word doc'   },
]

function AssessmentCardIllustration() {
  return (
    <svg
      width="300" height="212"
      viewBox="0 0 300 212"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={styles.svgCard}
      aria-hidden="true"
    >
      {/* ── Back card (stack depth) ── */}
      <g transform="rotate(3 150 103)">
        <rect x="4" y="8" width="292" height="196" rx="12" fill="#EFF6FF" stroke="#DBEAFE" strokeWidth="1"/>
      </g>

      {/* ── Main card shadow ── */}
      <rect x="8" y="12" width="292" height="196" rx="12" fill="rgba(15,23,42,0.09)"/>

      {/* ── Main card ── */}
      <rect x="4" y="6" width="292" height="196" rx="12" fill="white" stroke="#E2E8F0" strokeWidth="1"/>

      {/* ── Header ── */}
      <path d="M16,6 H280 Q296,6 296,22 V54 H4 V22 Q4,6 16,6 Z" fill="#0A1628"/>
      {/* Blue left accent */}
      <rect x="4" y="6" width="5" height="48" rx="2" fill="#1B4FD8"/>
      {/* Brand "I" mark */}
      <rect x="17" y="15" width="20" height="20" rx="5" fill="#1B4FD8"/>
      <text x="27" y="28" textAnchor="middle" fill="white" fontSize="11" fontWeight="800"
            fontFamily="Inter,system-ui,sans-serif">I</text>
      {/* Header text */}
      <text x="45" y="24" fill="#60A5FA" fontSize="6.5" fontWeight="700"
            fontFamily="Inter,system-ui,sans-serif" letterSpacing="1.1">INFINITE — MEDELITE</text>
      <text x="45" y="36" fill="white" fontSize="9" fontWeight="700"
            fontFamily="Inter,system-ui,sans-serif" letterSpacing="0.6">FACILITY ASSESSMENT SNAPSHOT</text>

      {/* ── Facility info ── */}
      <text x="16" y="72" fill="#0F172A" fontSize="10.5" fontWeight="700"
            fontFamily="Inter,system-ui,sans-serif">KENDALL LAKES HEALTHCARE</text>
      <text x="16" y="83" fill="#94A3B8" fontSize="8" fontFamily="Inter,system-ui,sans-serif">Miami, FL · CCN 686123</text>

      {/* Divider */}
      <line x1="16" y1="91" x2="284" y2="91" stroke="#F1F5F9" strokeWidth="1"/>

      {/* ── Star rating boxes ── */}
      {/* Overall 5★ */}
      <rect x="16" y="97" width="60" height="44" rx="6" fill="#ECFDF5" stroke="#A7F3D0" strokeWidth="0.75"/>
      <text x="22" y="107" fill="#059669" fontSize="6.5" fontWeight="700"
            fontFamily="Inter,system-ui,sans-serif" letterSpacing="0.4">OVERALL</text>
      <text x="22" y="121" fill="#059669" fontSize="15" fontWeight="800"
            fontFamily="Inter,system-ui,sans-serif">5</text>
      <text x="37" y="121" fill="#94A3B8" fontSize="8.5" fontFamily="Inter,system-ui,sans-serif">/5</text>
      <text x="22" y="134" fill="#059669" fontSize="8.5" fontFamily="Inter,system-ui,sans-serif">★★★★★</text>

      {/* Health 5★ */}
      <rect x="82" y="97" width="60" height="44" rx="6" fill="#ECFDF5" stroke="#A7F3D0" strokeWidth="0.75"/>
      <text x="88" y="107" fill="#059669" fontSize="6.5" fontWeight="700"
            fontFamily="Inter,system-ui,sans-serif" letterSpacing="0.4">HEALTH</text>
      <text x="88" y="121" fill="#059669" fontSize="15" fontWeight="800"
            fontFamily="Inter,system-ui,sans-serif">5</text>
      <text x="103" y="121" fill="#94A3B8" fontSize="8.5" fontFamily="Inter,system-ui,sans-serif">/5</text>
      <text x="88" y="134" fill="#059669" fontSize="8.5" fontFamily="Inter,system-ui,sans-serif">★★★★★</text>

      {/* Staffing 2★ */}
      <rect x="148" y="97" width="60" height="44" rx="6" fill="#FEF2F2" stroke="#FECACA" strokeWidth="0.75"/>
      <text x="154" y="107" fill="#DC2626" fontSize="6.5" fontWeight="700"
            fontFamily="Inter,system-ui,sans-serif" letterSpacing="0.4">STAFFING</text>
      <text x="154" y="121" fill="#DC2626" fontSize="15" fontWeight="800"
            fontFamily="Inter,system-ui,sans-serif">2</text>
      <text x="169" y="121" fill="#94A3B8" fontSize="8.5" fontFamily="Inter,system-ui,sans-serif">/5</text>
      <text x="154" y="134" fill="#DC2626" fontSize="8.5" fontFamily="Inter,system-ui,sans-serif">★★</text>
      <text x="171" y="134" fill="#E2E8F0" fontSize="8.5" fontFamily="Inter,system-ui,sans-serif">★★★</text>

      {/* Quality 5★ */}
      <rect x="214" y="97" width="60" height="44" rx="6" fill="#ECFDF5" stroke="#A7F3D0" strokeWidth="0.75"/>
      <text x="220" y="107" fill="#059669" fontSize="6.5" fontWeight="700"
            fontFamily="Inter,system-ui,sans-serif" letterSpacing="0.4">QUALITY</text>
      <text x="220" y="121" fill="#059669" fontSize="15" fontWeight="800"
            fontFamily="Inter,system-ui,sans-serif">5</text>
      <text x="235" y="121" fill="#94A3B8" fontSize="8.5" fontFamily="Inter,system-ui,sans-serif">/5</text>
      <text x="220" y="134" fill="#059669" fontSize="8.5" fontFamily="Inter,system-ui,sans-serif">★★★★★</text>

      {/* ── Metrics section ── */}
      <line x1="16" y1="149" x2="284" y2="149" stroke="#F1F5F9" strokeWidth="1"/>

      {/* Metric row 1 — label left, value right-aligned, no bar */}
      <text x="16" y="166" fill="#94A3B8" fontSize="7.5"
            fontFamily="Inter,system-ui,sans-serif">STR Rehospitalization</text>
      <text x="284" y="166" fill="#0F172A" fontSize="7.5" fontWeight="700"
            textAnchor="end" fontFamily="Inter,system-ui,sans-serif">25.6%</text>

      {/* Row divider */}
      <line x1="16" y1="174" x2="284" y2="174" stroke="#F8FAFC" strokeWidth="0.75"/>

      {/* Metric row 2 — label left, value right-aligned, no bar */}
      <text x="16" y="185" fill="#94A3B8" fontSize="7.5"
            fontFamily="Inter,system-ui,sans-serif">LT Hospitalization Rate</text>
      <text x="284" y="185" fill="#0F172A" fontSize="7.5" fontWeight="700"
            textAnchor="end" fontFamily="Inter,system-ui,sans-serif">2.75 / 1k days</text>
    </svg>
  )
}

export default function EmptyState() {
  return (
    <div className={styles.wrap}>
      <div className={styles.left}>
        <div className={styles.brand}>
          <div className={styles.brandMark}>I</div>
          <span className={styles.brandLabel}>INFINITE Platform</span>
        </div>

        <h2 className={styles.heading}>
          Enter a CCN to generate<br />your assessment
        </h2>

        <p className={styles.body}>
          Pull live CMS facility data, star ratings, and hospitalization
          metrics from the CMS Provider Data Catalog — then download a
          polished PDF or Word doc in seconds.
        </p>

        <div className={styles.steps}>
          {STEPS.map((s, i) => (
            <Fragment key={s.text}>
              <div className={styles.step}>
                <span className={styles.stepIcon}>{s.icon}</span>
                <span className={styles.stepText}>{s.text}</span>
              </div>
              {i < STEPS.length - 1 && (
                <span className={styles.stepArrow}>→</span>
              )}
            </Fragment>
          ))}
        </div>
      </div>

      <div className={styles.right}>
        <AssessmentCardIllustration />
      </div>
    </div>
  )
}
