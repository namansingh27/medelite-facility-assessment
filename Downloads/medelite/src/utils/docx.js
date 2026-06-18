import {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  HeadingLevel, AlignmentType, BorderStyle, ShadingType,
  WidthType, TableLayoutType, VerticalAlign,
} from 'docx'
import { getMedicareUrl, safeField } from './cms.js'

function fmtVal(v, format) {
  if (v == null || v === '' || isNaN(Number(v))) return 'N/A'
  const n = Number(v)
  if (format === 'pct')  return `${n.toFixed(1)}%`
  if (format === 'rate') return n.toFixed(2)
  return n.toFixed(1)
}

// Navy color for header
const NAVY   = '0A1628'
const BLUE   = '1B4FD8'
const GRAY50 = 'F8FAFC'
const GRAY   = '64748B'
const WHITE  = 'FFFFFF'

function headerCell(text) {
  return new TableCell({
    shading: { type: ShadingType.SOLID, color: NAVY },
    verticalAlign: VerticalAlign.CENTER,
    children: [new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [new TextRun({ text, color: WHITE, bold: true, size: 18, font: 'Calibri' })],
    })],
  })
}

function dataCell(text, center = false, bold = false) {
  return new TableCell({
    shading: { type: ShadingType.SOLID, color: WHITE },
    verticalAlign: VerticalAlign.CENTER,
    children: [new Paragraph({
      alignment: center ? AlignmentType.CENTER : AlignmentType.LEFT,
      children: [new TextRun({ text: String(text || '—'), bold, size: 18, font: 'Calibri' })],
    })],
  })
}

function sectionHeading(text) {
  return new Paragraph({
    spacing: { before: 280, after: 80 },
    children: [new TextRun({
      text: text.toUpperCase(),
      bold: true,
      size: 17,
      color: GRAY,
      font: 'Calibri',
      characterSpacing: 40,
    })],
    border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: 'E2E8F0' } },
  })
}

function infoRow(label, value) {
  return new TableRow({
    children: [
      new TableCell({
        width: { size: 35, type: WidthType.PERCENTAGE },
        shading: { type: ShadingType.SOLID, color: GRAY50 },
        children: [new Paragraph({
          children: [new TextRun({ text: label, bold: true, size: 18, color: GRAY, font: 'Calibri' })],
        })],
      }),
      new TableCell({
        width: { size: 65, type: WidthType.PERCENTAGE },
        children: [new Paragraph({
          children: [new TextRun({ text: value || '—', size: 18, font: 'Calibri' })],
        })],
      }),
    ],
  })
}

export async function exportDOCX(provider, manualInputs, claimsMetrics, displayName) {
  const name    = displayName || safeField(provider, 'provider_name')
  const address = safeField(provider, 'provider_address', '')
  const city    = safeField(provider, 'citytown', '')
  const state   = safeField(provider, 'state', '')
  const zip     = safeField(provider, 'zip_code', '')
  const ccn     = safeField(provider, 'cms_certification_number_ccn', '')
  const beds    = safeField(provider, 'number_of_certified_beds', '—')
  const today   = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
  const url     = getMedicareUrl(ccn)
  const location = [address, city, state, zip].filter(Boolean).join(', ')

  // ── HEADER BLOCK ──────────────────────────────────────────────────────────
  const headerTable = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    layout: TableLayoutType.FIXED,
    rows: [
      new TableRow({
        children: [
          new TableCell({
            shading: { type: ShadingType.SOLID, color: NAVY },
            children: [
              new Paragraph({
                children: [new TextRun({
                  text: 'INFINITE — MANAGED BY MEDELITE',
                  color: '60A5FA', bold: true, size: 16, font: 'Calibri',
                  characterSpacing: 60,
                })],
                spacing: { before: 200, after: 60 },
              }),
              new Paragraph({
                children: [new TextRun({
                  text: 'FACILITY ASSESSMENT SNAPSHOT',
                  color: WHITE, bold: true, size: 36, font: 'Calibri',
                })],
                spacing: { after: 60 },
              }),
              new Paragraph({
                children: [
                  new TextRun({ text: `State: `, color: '94A3B8', size: 18, font: 'Calibri' }),
                  new TextRun({ text: state || '—', color: '60A5FA', bold: true, size: 18, font: 'Calibri' }),
                  new TextRun({ text: `   |   CCN: `, color: '94A3B8', size: 18, font: 'Calibri' }),
                  new TextRun({ text: ccn, color: '60A5FA', bold: true, size: 18, font: 'Calibri' }),
                  new TextRun({ text: `   |   Generated: ${today}`, color: '64748B', size: 16, font: 'Calibri' }),
                ],
                spacing: { after: 200 },
              }),
            ],
          }),
        ],
      }),
    ],
  })

  // ── FACILITY INFO TABLE ───────────────────────────────────────────────────
  const facilityTable = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [
      infoRow('Facility Name',              name),
      infoRow('Location',                   location || '—'),
      infoRow('CCN',                        ccn),
      infoRow('Census Capacity',            beds ? `${beds} beds` : '—'),
      infoRow('Current Census',             manualInputs.currentCensus || '—'),
      infoRow('EMR System',                 manualInputs.emr || '—'),
      infoRow('Patient Type',               manualInputs.patientType || '—'),
      infoRow('Medical Coverage',           manualInputs.medicalCoverage || '—'),
      infoRow('Previous Medelite Coverage', manualInputs.prevCoverage || '—'),
      infoRow('Provider Performance',       manualInputs.prevPerformance || '—'),
    ],
  })

  // ── STAR RATINGS TABLE ────────────────────────────────────────────────────
  const ratings = [
    { label: 'Overall Rating',    key: 'overall_rating' },
    { label: 'Health Inspection', key: 'health_inspection_rating' },
    { label: 'Staffing',          key: 'staffing_rating' },
    { label: 'Quality of Care',   key: 'qm_rating' },
  ]

  const starTable = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [
      new TableRow({
        tableHeader: true,
        children: ratings.map(r => headerCell(r.label)),
      }),
      new TableRow({
        children: ratings.map(r => {
          const val = provider?.[r.key]
          const n   = Number(val) || 0
          const stars = n ? ('★'.repeat(n) + '☆'.repeat(5 - n)) : '—'
          return new TableCell({
            shading: { type: ShadingType.SOLID, color: n >= 4 ? 'ECFDF5' : n === 3 ? 'FFFBEB' : n >= 1 ? 'FEF2F2' : GRAY50 },
            verticalAlign: VerticalAlign.CENTER,
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [new TextRun({
                  text: val ? `${val} / 5` : '—',
                  bold: true, size: 28,
                  color: n >= 4 ? '059669' : n === 3 ? 'D97706' : n >= 1 ? 'DC2626' : '94A3B8',
                  font: 'Calibri',
                })],
              }),
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [new TextRun({
                  text: stars, size: 20,
                  color: n >= 4 ? '059669' : n === 3 ? 'D97706' : n >= 1 ? 'DC2626' : 'E2E8F0',
                  font: 'Calibri',
                })],
              }),
            ],
          })
        }),
      }),
    ],
  })

  // ── CLAIMS METRICS TABLE ─────────────────────────────────────────────────
  const hasClaimsData = claimsMetrics.some(m => m.facilityVal != null)
  const claimsRows = claimsMetrics.map((m, i) =>
    new TableRow({
      children: [
        new TableCell({
          shading: { type: ShadingType.SOLID, color: m.type === 'Short-Stay' ? 'EFF6FF' : '0A1628' },
          children: [new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [new TextRun({
              text: m.type === 'Short-Stay' ? 'STR' : 'LT',
              bold: true, size: 16,
              color: m.type === 'Short-Stay' ? '1D4ED8' : WHITE,
              font: 'Calibri',
            })],
          })],
        }),
        dataCell(m.fullLabel),
        dataCell(fmtVal(m.facilityVal, m.format), true, true),
        dataCell(fmtVal(m.stateVal, m.format), true),
        dataCell(fmtVal(m.natVal, m.format), true),
      ],
    })
  )

  const claimsTable = hasClaimsData ? new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [
      new TableRow({
        tableHeader: true,
        children: [
          headerCell('Type'),
          headerCell('Metric'),
          headerCell('Facility'),
          headerCell('State Avg'),
          headerCell("Nat'l Avg"),
        ],
      }),
      ...claimsRows,
    ],
  }) : null

  // ── MEDICARE HYPERLINK PARAGRAPH ─────────────────────────────────────────
  const footerParagraph = new Paragraph({
    spacing: { before: 280 },
    children: [
      new TextRun({ text: 'Medicare Source: ', size: 18, color: GRAY, font: 'Calibri' }),
      new TextRun({ text: url, size: 18, color: BLUE, underline: {}, font: 'Calibri' }),
    ],
    border: { top: { style: BorderStyle.SINGLE, size: 4, color: 'E2E8F0' } },
  })

  const confidentialityParagraph = new Paragraph({
    spacing: { before: 80 },
    children: [new TextRun({
      text: 'INFINITE Platform — Confidential & Proprietary | Medelite',
      size: 16, color: '94A3B8', italics: true, font: 'Calibri',
    })],
  })

  // ── ASSEMBLE DOCUMENT ─────────────────────────────────────────────────────
  const children = [
    headerTable,
    new Paragraph({ spacing: { after: 0 } }),
    sectionHeading('Facility Information'),
    facilityTable,
    new Paragraph({ spacing: { after: 0 } }),
    sectionHeading('CMS Five-Star Ratings'),
    starTable,
  ]

  if (claimsTable) {
    children.push(new Paragraph({ spacing: { after: 0 } }))
    children.push(sectionHeading('Hospitalization & ED Metrics (All 12)'))
    children.push(claimsTable)
  }

  children.push(footerParagraph)
  children.push(confidentialityParagraph)

  const doc = new Document({
    creator: 'Medelite INFINITE Platform',
    title: `Facility Assessment — ${name}`,
    description: `Medelite facility assessment for ${name} (CCN: ${ccn})`,
    sections: [{
      properties: {
        page: {
          margin: { top: 720, right: 720, bottom: 720, left: 720 },
        },
      },
      children,
    }],
  })

  // ── SAVE ──────────────────────────────────────────────────────────────────
  const blob = await Packer.toBlob(doc)
  const blobUrl = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = blobUrl
  const safe = (displayName || 'facility').replace(/[^a-z0-9]/gi, '_').toLowerCase()
  a.download = `medelite_assessment_${safe}_${ccn}.docx`
  a.click()
  URL.revokeObjectURL(blobUrl)
}
