import { MapPin, Building2, Users, Cpu, Heart, ExternalLink } from 'lucide-react'
import { getMedicareUrl } from '../utils/cms.js'
import styles from './FacilityCard.module.css'

function Chip({ children, variant = 'default' }) {
  return <span className={`${styles.chip} ${styles['chip_' + variant]}`}>{children}</span>
}

function InfoTile({ icon: Icon, label, value, highlight }) {
  if (!value) return null
  return (
    <div className={`${styles.tile} ${highlight ? styles.tileHighlight : ''}`}>
      <Icon size={14} className={styles.tileIcon} />
      <div>
        <div className={styles.tileLabel}>{label}</div>
        <div className={styles.tileValue}>{value}</div>
      </div>
    </div>
  )
}

export default function FacilityCard({ provider, manualInputs }) {
  const name     = manualInputs.nameOverride || provider?.['provider_name'] || '—'
  const address  = provider?.['provider_address'] || ''
  const city     = provider?.['citytown'] || ''
  const state    = provider?.['state'] || ''
  const zip      = provider?.['zip_code'] || ''
  const ccn      = provider?.['cms_certification_number_ccn'] || ''
  const beds     = provider?.['number_of_certified_beds']
  const overrideActive = !!manualInputs.nameOverride

  const locationParts = [address, city, state, zip].filter(Boolean)
  const location = locationParts.join(', ')

  return (
    <div className={styles.card}>
      <div className={styles.top}>
        <div className={styles.nameBlock}>
          {overrideActive && (
            <div className={styles.overrideBanner}>
              <span>Custom name active</span>
              <span className={styles.overrideOriginal}>CMS: {provider?.['provider_name']}</span>
            </div>
          )}
          <h1 className={styles.name}>{name}</h1>
          {location && (
            <div className={styles.location}>
              <MapPin size={13} className={styles.locationIcon} />
              {location}
            </div>
          )}
        </div>

        <div className={styles.chips}>
          <Chip variant="ccn">CCN {ccn}</Chip>
          {state && <Chip variant="state">{state}</Chip>}
          {provider?.['ownership_type'] && (
            <Chip variant="default">{provider['ownership_type']}</Chip>
          )}
          {ccn && (
            <a
              href={getMedicareUrl(ccn)}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.medicareLink}
            >
              <ExternalLink size={11} />
              Medicare.gov
            </a>
          )}
        </div>
      </div>

      <div className={styles.tiles}>
        <InfoTile icon={Building2} label="Census Capacity" value={beds ? `${beds} beds` : null} highlight />
        <InfoTile icon={Users}     label="Current Census"  value={manualInputs.currentCensus ? `${manualInputs.currentCensus} residents` : null} highlight />
        <InfoTile icon={Cpu}       label="EMR System"      value={manualInputs.emr || null} />
        <InfoTile icon={Heart}     label="Patient Type"    value={manualInputs.patientType || null} />
        {manualInputs.medicalCoverage && (
          <InfoTile icon={Heart} label="Medical Coverage" value={manualInputs.medicalCoverage} />
        )}
        {manualInputs.prevCoverage && (
          <InfoTile icon={Building2} label="Medelite History" value={`Previously covered: ${manualInputs.prevCoverage}`} />
        )}
        {manualInputs.prevPerformance && (
          <InfoTile icon={Users} label="Provider Performance" value={manualInputs.prevPerformance} />
        )}
      </div>
    </div>
  )
}
