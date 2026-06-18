import { FileDown, FileText, Loader2, ChevronDown, AlertCircle } from 'lucide-react'
import styles from './InputPanel.module.css'

function Field({ label, hint, children }) {
  return (
    <div className={styles.field}>
      <label className={styles.fieldLabel}>{label}</label>
      {hint && <span className={styles.fieldHint}>{hint}</span>}
      {children}
    </div>
  )
}

function TextInput({ value, onChange, placeholder, disabled }) {
  return (
    <input
      value={value}
      onChange={e => onChange(e.target.value)}
      placeholder={placeholder}
      disabled={disabled}
      className={styles.input}
    />
  )
}

function SelectInput({ value, onChange, options }) {
  return (
    <div className={styles.selectWrap}>
      <select value={value} onChange={e => onChange(e.target.value)} className={styles.select}>
        {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
      <ChevronDown size={14} className={styles.chevron} />
    </div>
  )
}

export default function InputPanel({ provider, manualInputs, onChange, onExportPDF, onExportDOCX, exporting, exportError }) {
  const hasProvider   = !!provider
  const isPDF         = exporting === 'pdf'
  const isDOCX        = exporting === 'docx'
  const isExporting   = isPDF || isDOCX

  return (
    <aside className={styles.panel}>
      <div className={styles.panelHeader}>
        <span className={styles.panelTitle}>Manual Inputs</span>
        <span className={styles.panelBadge}>Internal data</span>
      </div>

      <div className={styles.body}>
        <div className={styles.section}>
          <div className={styles.sectionLabel}>Facility Override</div>
          <Field label="Custom Display Name" hint="Overrides legal CMS name in report">
            <TextInput
              value={manualInputs.nameOverride}
              onChange={v => onChange('nameOverride', v)}
              placeholder={provider?.['provider_name'] || 'Optional override…'}
              disabled={!hasProvider}
            />
            {manualInputs.nameOverride && (
              <div className={styles.overrideActive}>✓ Name override active</div>
            )}
          </Field>
        </div>

        <div className={styles.section}>
          <div className={styles.sectionLabel}>Operations</div>
          <Field label="EMR System">
            <TextInput value={manualInputs.emr} onChange={v => onChange('emr', v)} placeholder="e.g. PCC, MatrixCare" disabled={!hasProvider} />
          </Field>
          <Field label="Current Census">
            <TextInput value={manualInputs.currentCensus} onChange={v => onChange('currentCensus', v.replace(/\D/g, ''))} placeholder="e.g. 112" disabled={!hasProvider} />
          </Field>
          <Field label="Type of Patient">
            <TextInput value={manualInputs.patientType} onChange={v => onChange('patientType', v)} placeholder="e.g. Long-term & Short-term" disabled={!hasProvider} />
          </Field>
          <Field label="Medical Coverage">
            <TextInput value={manualInputs.medicalCoverage} onChange={v => onChange('medicalCoverage', v)} placeholder="e.g. Optometry, PCP, Podiatry" disabled={!hasProvider} />
          </Field>
        </div>

        <div className={styles.section}>
          <div className={styles.sectionLabel}>Medelite History</div>
          <Field label="Previous Coverage from Medelite">
            <SelectInput
              value={manualInputs.prevCoverage}
              onChange={v => onChange('prevCoverage', v)}
              options={[
                { value: '',    label: 'Select…' },
                { value: 'Yes', label: 'Yes — Previously covered' },
                { value: 'No',  label: 'No — Not previously covered' },
              ]}
            />
          </Field>
          <Field label="Previous Provider Performance">
            <TextInput value={manualInputs.prevPerformance} onChange={v => onChange('prevPerformance', v)} placeholder="e.g. ~30 patients/day" disabled={!hasProvider} />
          </Field>
        </div>
      </div>

      <div className={styles.exportArea}>
        {exportError && (
          <div className={styles.exportError}>
            <AlertCircle size={13} />
            {exportError}
          </div>
        )}

        {/* Primary: PDF */}
        <button
          onClick={onExportPDF}
          disabled={!hasProvider || isExporting}
          className={`${styles.exportBtn} ${styles.exportPrimary} ${isPDF ? styles.exporting : ''}`}
        >
          {isPDF
            ? <><Loader2 size={15} className={styles.spinning} /> Rendering PDF…</>
            : <><FileDown size={15} /> Download PDF</>
          }
        </button>

        {isPDF && (
          <div className={styles.exportProgress}>
            <div className={styles.progressBar}><div className={styles.progressFill} /></div>
            <span className={styles.progressText}>Capturing report layout…</span>
          </div>
        )}

        {/* Secondary: Word Doc */}
        <button
          onClick={onExportDOCX}
          disabled={!hasProvider || isExporting}
          className={`${styles.exportBtn} ${styles.exportSecondary} ${isDOCX ? styles.exporting : ''}`}
        >
          {isDOCX
            ? <><Loader2 size={15} className={styles.spinning} /> Building Word doc…</>
            : <><FileText size={15} /> Download Word Doc</>
          }
        </button>

        <p className={styles.exportNote}>
          PDF · Pixel-perfect with clickable Medicare link<br/>
          Word · Fully editable .docx for internal use
        </p>
      </div>
    </aside>
  )
}
