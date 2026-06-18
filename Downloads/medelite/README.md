# INFINITE — Facility Assessment Report Generator
### Powered by Medelite

> **Note:** This repository was built as a technical case study submission
> for Medelite. It is shared publicly per the assignment's requirements
> ("a live, working URL alongside your public code repository") for
> evaluation purposes only. See [LICENSE](./LICENSE) for usage terms.

---

## Live Demo

🔗 **[Live App — Vercel](https://medelite-facility-assessment-plum.vercel.app)**

📁 **[GitHub Repository](https://github.com/namansingh27/medelite-facility-assessment)**

---

## Project Description

A production-quality web application that allows Medelite Directors to evaluate skilled nursing facilities before outreach or partnership discussions. Enter any valid 6-digit CMS Certification Number (CCN) to instantly pull live CMS data, add internal operational context, and download a polished PDF or Word Doc report — all client-side, no backend required.

---

## Setup Instructions

```bash
# 1. Clone the repository
git clone https://github.com/namansingh27/medelite-facility-assessment.git
cd medelite

# 2. Install dependencies
npm install

# 3. Start development server (runs on localhost:5173)
npm run dev

# 4. Build for production
npm run build
# Output: /dist — deploy to Vercel, Netlify, or any static host
```

---

## Architecture

```
src/
├── components/
│   ├── Topbar.jsx          # Sticky header — brand, state badge, home/theme controls
│   ├── SearchBar.jsx       # CCN input, collapse/expand, sample hint
│   ├── InputPanel.jsx      # Manual fields (7 inputs) + PDF/DOCX export buttons
│   ├── FacilityCard.jsx    # Facility name, location, tiles, Medicare.gov link
│   ├── StarRatings.jsx     # 4 CMS star cards + Recharts radar chart
│   ├── MetricsTable.jsx    # 12 hospitalization/ED metrics with mini bar charts
│   └── EmptyState.jsx      # Illustrated idle/onboarding state
├── utils/
│   ├── cms.js              # All CMS API calls, CLAIMS_MAP, resolveClaimsMetrics
│   ├── pdf.js              # html2canvas → jsPDF export with clickable hyperlink
│   └── docx.js             # Structured Word doc export via docx library
├── App.jsx                 # All state management + theme + reset logic
└── index.css               # Design tokens (light + dark mode CSS custom properties)
```

---

## Features Implemented

### Core MVP
- **Dynamic CCN Lookup** — Live query against CMS Provider Data Catalog API (`data.cms.gov`)
- **Facility Name Override** — Optional field replaces CMS legal name in all outputs
- **Manual Operational Inputs** — EMR system, current census, patient type, medical coverage, Medelite history (previous coverage dropdown + provider performance)
- **Polished PDF Export** — html2canvas renders to jsPDF; includes a real clickable Medicare hyperlink via `doc.link()`
- **Medicare Source Hyperlink** — Dynamic URL in every PDF export and DOCX footer
- **INFINITE Branding** — `INFINITE — Managed by MEDELITE` / `FACILITY ASSESSMENT SNAPSHOT` hardcoded across web UI, PDF, and DOCX; never overwritten by facility name

### Bonus Features (all implemented)
- **All 12 Hospitalization/ED Metrics** — Full STR + LT suite from CMS claims dataset, with state and national averages for 11 of 12 metrics
- **Word Doc Export (.docx)** — Structured, fully editable `.docx` via the `docx` library
- **Complex Charts/Cards** — Recharts radar chart (star ratings) + mini bar charts per metric with trend indicators (↑/↓ vs. national)
- **Advanced Error Handling** — Timeout wrapper (12s), offline detection, CCN format validation, field-level null guards throughout

### UI/UX
- **Dark / Light mode** — Full CSS custom property token system; toggle in Topbar
- **Collapsed search bar** — Compresses to a summary pill after a result loads; Edit to expand
- **Performance radar** — Fixed domain `[0, 5]`, shortened axis labels, no clipping
- **Accurate star labels** — 5 = Excellent, 4 = Good, 3 = Average, 2 = Below Average, 1 = Poor

---

## Test Case (Spec Validation)

Use **CCN `686123`** to verify all outputs:

| Field | Expected Value |
|---|---|
| Facility | Kendall Lakes Healthcare and Rehab Center |
| Location | 5280 SW 157 Avenue, Miami, FL 33185 |
| State | FL |
| Overall ★ | 5 — Excellent |
| Health Inspection ★ | 5 — Excellent |
| Staffing ★ | 2 — Below Average |
| Quality of Care ★ | 5 — Excellent |
| STR Rehospitalization | 25.6% (FL avg: 26.2%, Nat'l avg: 23.9%) |
| LT Hospitalization Rate | 2.75 per 1k days |
| Medicare profile | https://www.medicare.gov/care-compare/details/nursing-home/686123 |

---

## Engineering Assumptions

1. **CMS Dataset IDs (verified June 2026)**
   - Provider Info: `4pq5-n9py` ✅
   - Claims Quality Measures: `ijh5-nb2v` ✅ (4 rows: hospitalization + ED metrics)
   - MDS Quality Measures: `djen-97ju` ✅ (17 rows: vaccines, antipsychotic, falls, UTI, pressure ulcers)
   - State & National Averages: `xcdc-v8bm` ✅ (`state_or_nation` field; `NATION` row for national)

2. **CMS API query format** — CMS DKAN requires raw bracket notation (`conditions[0][property]=...`). Using `URLSearchParams` encodes `[` → `%5B`, which returns HTTP 400. Query strings are built manually.

3. **Field name migration** — CMS migrated from display names to snake_case keys (e.g., `cms_certification_number_ccn`, `provider_name`, `citytown`). All field references use the current snake_case API format.

4. **Two-dataset claims fetch** — The Claims dataset (`ijh5-nb2v`) only contains 4 hospitalization/ED rows per facility. The remaining 8 MDS-based metrics (vaccines, antipsychotic, falls, UTI, pressure ulcers) live in the MDS dataset (`djen-97ju`). Both are fetched in parallel and merged before matching.

5. **State averages** — Dataset `xcdc-v8bm` covers 11 of 12 metrics as state/national averages. STR Pressure Ulcer has no corresponding state average column in this dataset; that cell shows N/A.

6. **DOCX Medicare hyperlink** — The Word export renders the Medicare URL as blue underlined text (`TextRun` with `underline: {}`). A true `<w:hyperlink>` element would require XML-level docx manipulation beyond the current library abstraction. The spec only requires a clickable hyperlink in the PDF (fully implemented); the DOCX URL is styled text.

7. **CORS** — The Vite dev proxy (`/cms-api → https://data.cms.gov`) bypasses browser CORS restrictions in development. In production (Vercel), the app queries `data.cms.gov` directly — CMS serves permissive CORS headers on their public API.

8. **Theme persistence** — Dark/light mode preference is held in React state and resets on page reload. `localStorage` would persist it across sessions in a standard deployment but is omitted here for environment compatibility.

---

## Branding Compliance

Per spec §6: `INFINITE — Managed by MEDELITE` is a hardcoded string literal in all three surfaces (Topbar, PDF template, DOCX header table). The `displayName` / `nameOverride` variable is only ever placed in the facility info body — it cannot reach the brand banner.
