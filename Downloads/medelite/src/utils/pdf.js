import jsPDF from 'jspdf'
import html2canvas from 'html2canvas'
import { getMedicareUrl } from './cms.js'

function fmtVal(v, format) {
  if (v == null || v === '' || isNaN(Number(v))) return 'N/A'
  const n = Number(v)
  if (format === 'pct')  return `${n.toFixed(1)}%`
  if (format === 'rate') return n.toFixed(2)
  return n.toFixed(1)
}

function starsSVG(val, color) {
  const n = Number(val) || 0
  return Array.from({ length: 5 }, (_, i) =>
    `<span style="color:${i < n ? color : '#E2E8F0'};font-size:16px;">★</span>`
  ).join('')
}

function getStarTheme(val) {
  const n = Number(val) || 0
  const label = n === 5 ? 'Excellent' : n === 4 ? 'Good' : n === 3 ? 'Average' : n === 2 ? 'Below Average' : n === 1 ? 'Poor' : 'No Data'
  if (n >= 4) return { color: '#059669', bg: '#ECFDF5', border: '#A7F3D0', label }
  if (n === 3) return { color: '#D97706', bg: '#FFFBEB', border: '#FDE68A', label }
  if (n >= 1)  return { color: '#DC2626', bg: '#FEF2F2', border: '#FECACA', label }
  return       { color: '#94A3B8', bg: '#F8FAFC', border: '#E2E8F0', label }
}

// Returns the HTML string for the hidden off-screen report div
// Also returns metadata needed to place the PDF hyperlink overlay
function buildReportHTML(provider, manualInputs, claimsMetrics, displayName) {
  const name     = displayName || provider?.['provider_name'] || '—'
  const address  = provider?.['provider_address'] || ''
  const city     = provider?.['citytown'] || ''
  const state    = provider?.['state'] || ''
  const zip      = provider?.['zip_code'] || ''
  const ccn      = provider?.['cms_certification_number_ccn'] || ''
  const beds     = provider?.['number_of_certified_beds'] || '—'
  const today    = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
  const url      = getMedicareUrl(ccn)
  const location = [address, city, state, zip].filter(Boolean).join(', ')

  const ratings = [
    { label: 'Overall Rating',    key: 'overall_rating' },
    { label: 'Health Inspection', key: 'health_inspection_rating' },
    { label: 'Staffing',          key: 'staffing_rating' },
    { label: 'Quality of Care',   key: 'qm_rating' },
  ]

  const infoItems = [
    { label: 'Census Capacity',           value: beds ? `${beds} beds` : '—' },
    { label: 'Current Census',            value: manualInputs.currentCensus || '—' },
    { label: 'EMR System',                value: manualInputs.emr || '—' },
    { label: 'Patient Type',              value: manualInputs.patientType || '—' },
    { label: 'Medical Coverage',          value: manualInputs.medicalCoverage || '—' },
    { label: 'Previous Medelite Coverage',value: manualInputs.prevCoverage || '—' },
    { label: 'Provider Performance',      value: manualInputs.prevPerformance || '—' },
  ]

  const infoGrid = `
    <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-bottom:24px;">
      ${infoItems.map(item => `
        <div style="background:#F8FAFC;border:1px solid #E2E8F0;border-radius:8px;padding:12px 14px;">
          <div style="font-size:9px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:#94A3B8;margin-bottom:5px;">${item.label}</div>
          <div style="font-size:13px;font-weight:600;color:#0F172A;word-break:break-word;">${item.value}</div>
        </div>
      `).join('')}
    </div>`

  const starCards = ratings.map(r => {
    const val = provider?.[r.key]
    const t   = getStarTheme(val)
    return `
      <div style="flex:1;background:${t.bg};border:1px solid ${t.border};border-radius:10px;overflow:hidden;">
        <div style="height:4px;background:${t.color};"></div>
        <div style="padding:16px;">
          <div style="font-size:9px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#64748B;margin-bottom:10px;">${r.label}</div>
          <div style="font-size:36px;font-weight:800;color:${t.color};line-height:1;margin-bottom:8px;">
            ${val || '—'}<span style="font-size:13px;font-weight:500;color:#94A3B8;margin-left:3px;">${val ? '/5' : ''}</span>
          </div>
          <div style="margin-bottom:6px;">${val ? starsSVG(val, t.color) : ''}</div>
          <div style="font-size:10px;color:${t.color};font-weight:600;">${t.label}</div>
        </div>
      </div>`
  }).join('')

  const hasClaimsData = claimsMetrics.some(m => m.facilityVal != null)
  const claimsSection = hasClaimsData ? `
    <div style="margin-bottom:28px;">
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px;">
        <div style="font-size:9px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:#94A3B8;">Hospitalization &amp; ED Metrics</div>
        <div style="font-size:9px;color:#94A3B8;">CMS Claims-Based Quality Measures</div>
      </div>
      <table style="width:100%;border-collapse:collapse;font-size:12px;">
        <thead>
          <tr style="background:#0A1628;">
            <th style="padding:9px 12px;text-align:left;font-size:9px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:white;width:60px;">Type</th>
            <th style="padding:9px 12px;text-align:left;font-size:9px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:white;">Metric</th>
            <th style="padding:9px 12px;text-align:center;font-size:9px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:white;width:90px;">Facility</th>
            <th style="padding:9px 12px;text-align:center;font-size:9px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:white;width:90px;">State Avg</th>
            <th style="padding:9px 12px;text-align:center;font-size:9px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:white;width:90px;">Nat&apos;l Avg</th>
          </tr>
        </thead>
        <tbody>
          ${claimsMetrics.map((m, i) => {
            const bg        = i % 2 === 1 ? '#F8FAFC' : 'white'
            const typeBg    = m.type === 'Short-Stay' ? '#EFF6FF' : '#0A1628'
            const typeColor = m.type === 'Short-Stay' ? '#1D4ED8' : 'white'
            return `
              <tr style="background:${bg};border-bottom:1px solid #E2E8F0;">
                <td style="padding:10px 12px;">
                  <span style="display:inline-block;padding:3px 8px;border-radius:4px;font-size:9px;font-weight:800;letter-spacing:0.06em;background:${typeBg};color:${typeColor};">
                    ${m.type === 'Short-Stay' ? 'STR' : 'LT'}
                  </span>
                </td>
                <td style="padding:10px 12px;font-size:12px;font-weight:500;color:#334155;">${m.fullLabel}</td>
                <td style="padding:10px 12px;text-align:center;font-size:13px;font-weight:700;color:#0F172A;font-family:monospace;">${fmtVal(m.facilityVal, m.format)}</td>
                <td style="padding:10px 12px;text-align:center;font-size:12px;color:#94A3B8;font-family:monospace;">${fmtVal(m.stateVal, m.format)}</td>
                <td style="padding:10px 12px;text-align:center;font-size:12px;color:#94A3B8;font-family:monospace;">${fmtVal(m.natVal, m.format)}</td>
              </tr>`
          }).join('')}
        </tbody>
      </table>
    </div>` : ''

  // IMPORTANT: id="pdf-link-anchor" marks the Medicare URL text so we can
  // measure its position after render and overlay a real PDF hyperlink on it
  const html = `
    <div id="pdf-report" style="
      width:850px;
      background:white;
      font-family:'Inter',-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;
      color:#0F172A;
      box-sizing:border-box;
      position:absolute;
      left:-9999px;
      top:0;
    ">
      <div style="background:#0A1628;position:relative;overflow:hidden;">
        <div style="position:absolute;left:0;top:0;bottom:0;width:5px;background:#1B4FD8;"></div>
        <div style="padding:24px 32px 24px 40px;display:flex;justify-content:space-between;align-items:flex-end;">
          <div>
            <div style="font-size:9px;font-weight:700;letter-spacing:0.18em;text-transform:uppercase;color:#60A5FA;margin-bottom:6px;">
              INFINITE — MANAGED BY MEDELITE
            </div>
            <div style="font-size:22px;font-weight:800;color:white;letter-spacing:0.04em;margin-bottom:6px;">
              FACILITY ASSESSMENT SNAPSHOT
            </div>
            <div style="font-size:11px;color:#94A3B8;display:flex;gap:16px;">
              <span>State: <strong style="color:#60A5FA;">${state || '—'}</strong></span>
              <span>CCN: <strong style="color:#60A5FA;font-family:monospace;letter-spacing:0.08em;">${ccn}</strong></span>
            </div>
          </div>
          <div style="text-align:right;">
            <div style="font-size:10px;color:#64748B;margin-bottom:4px;">Generated</div>
            <div style="font-size:12px;font-weight:600;color:#94A3B8;">${today}</div>
          </div>
        </div>
      </div>

      <div style="padding:28px 32px;">

        <div style="margin-bottom:20px;padding-bottom:20px;border-bottom:1px solid #E2E8F0;">
          <div style="font-size:9px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:#94A3B8;margin-bottom:8px;">Facility Information</div>
          <div style="font-size:22px;font-weight:800;color:#0F172A;margin-bottom:5px;letter-spacing:-0.2px;">${name}</div>
          <div style="font-size:12px;color:#64748B;">${location || '—'}</div>
        </div>

        <div style="font-size:9px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:#94A3B8;margin-bottom:10px;">Operational Details</div>
        ${infoGrid}

        <div style="font-size:9px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:#94A3B8;margin-bottom:10px;">CMS Five-Star Ratings</div>
        <div style="display:flex;gap:10px;margin-bottom:28px;">
          ${starCards}
        </div>

        ${claimsSection}

        <div id="pdf-footer" style="border-top:1px solid #E2E8F0;padding-top:16px;display:flex;justify-content:space-between;align-items:center;">
          <div style="font-size:10px;color:#94A3B8;">
            INFINITE Platform — Confidential &amp; Proprietary | Medelite
          </div>
          <div style="font-size:10px;color:#94A3B8;">
            Medicare Source:
            <span id="pdf-link-anchor" style="color:#1B4FD8;text-decoration:underline;cursor:pointer;">${url}</span>
          </div>
        </div>

      </div>
    </div>`

  return { html, url }
}

export async function exportPDF(provider, manualInputs, claimsMetrics, displayName) {
  const ccn      = provider?.['cms_certification_number_ccn'] || 'export'
  const safeName = (displayName || 'facility').replace(/[^a-z0-9]/gi, '_').toLowerCase()

  // ── 1. Inject hidden report HTML ──────────────────────────────────────────
  const { html, url } = buildReportHTML(provider, manualInputs, claimsMetrics, displayName)
  const container = document.createElement('div')
  container.innerHTML = html
  document.body.appendChild(container)

  const reportEl  = document.getElementById('pdf-report')
  const linkAnchor = document.getElementById('pdf-link-anchor')

  try {
    // ── 2. Capture element positions BEFORE canvas render ──────────────────
    // We need the link anchor's position relative to the report element
    // so we can overlay a real PDF hyperlink on top of the rendered image
    const reportRect = reportEl.getBoundingClientRect()
    const linkRect   = linkAnchor ? linkAnchor.getBoundingClientRect() : null

    // ── 3. html2canvas at 2x scale ─────────────────────────────────────────
    const canvas = await html2canvas(reportEl, {
      scale: 2,
      useCORS: true,
      allowTaint: true,
      backgroundColor: '#ffffff',
      logging: false,
      windowWidth: 850,
    })

    // ── 4. Build PDF dimensions ────────────────────────────────────────────
    const pdfW     = 215.9   // mm — US Letter width
    const pdfH     = 279.4   // mm — US Letter height
    const imgW     = pdfW
    const imgH     = (canvas.height / canvas.width) * imgW
    const scale    = imgW / reportEl.offsetWidth  // mm per pixel (CSS px)

    const doc = new jsPDF({ unit: 'mm', format: 'letter', orientation: 'portrait' })

    // ── 5. Embed image — multi-page if needed ─────────────────────────────
    const imgData = canvas.toDataURL('image/png', 1.0)

    if (imgH <= pdfH) {
      // Single page
      doc.addImage(imgData, 'PNG', 0, 0, imgW, imgH, '', 'FAST')

      // Overlay clickable hyperlink using jsPDF .link()
      // .link(x, y, w, h, { url }) — coordinates in mm
      if (linkRect && reportRect) {
        const linkX = (linkRect.left - reportRect.left) * scale
        const linkY = (linkRect.top  - reportRect.top)  * scale
        const linkW = linkRect.width  * scale
        const linkH = linkRect.height * scale
        doc.link(linkX, linkY, linkW, linkH, { url })
      }
    } else {
      // Multi-page: slice canvas into page-height chunks
      const pageHeightPx = Math.floor((pdfH / imgW) * canvas.width)
      let yOffsetPx = 0
      let pageNum   = 0

      while (yOffsetPx < canvas.height) {
        if (pageNum > 0) doc.addPage()

        const sliceH      = Math.min(pageHeightPx, canvas.height - yOffsetPx)
        const pageCanvas  = document.createElement('canvas')
        pageCanvas.width  = canvas.width
        pageCanvas.height = sliceH

        const ctx = pageCanvas.getContext('2d')
        ctx.fillStyle = '#ffffff'
        ctx.fillRect(0, 0, pageCanvas.width, pageCanvas.height)
        ctx.drawImage(canvas, 0, yOffsetPx, canvas.width, sliceH, 0, 0, canvas.width, sliceH)

        const pageImg  = pageCanvas.toDataURL('image/png', 1.0)
        const pageImgH = (sliceH / canvas.width) * imgW
        doc.addImage(pageImg, 'PNG', 0, 0, imgW, pageImgH, '', 'FAST')

        // Overlay hyperlink on the page where the footer lives
        if (linkRect && reportRect) {
          const linkAbsTopPx = (linkRect.top - reportRect.top) * 2  // ×2 for 2x scale
          if (linkAbsTopPx >= yOffsetPx && linkAbsTopPx < yOffsetPx + sliceH) {
            const linkX      = (linkRect.left  - reportRect.left) * scale
            const linkRelTop = ((linkRect.top - reportRect.top) * scale) - (yOffsetPx / canvas.width * imgW)
            const linkW      = linkRect.width  * scale
            const linkH      = linkRect.height * scale
            doc.link(linkX, linkRelTop, linkW, linkH, { url })
          }
        }

        yOffsetPx += sliceH
        pageNum++
      }
    }

    // ── 6. Save ────────────────────────────────────────────────────────────
    doc.save(`medelite_assessment_${safeName}_${ccn}.pdf`)

  } finally {
    // ── 7. Always clean up injected DOM ───────────────────────────────────
    document.body.removeChild(container)
  }
}
