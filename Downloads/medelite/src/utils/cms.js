// Always use /cms-api — proxied by Vite in dev, by Vercel rewrites in production
const CMS_BASE = '/cms-api'

// ─────────────────────────────────────────────────────────────────────────────
// CMS Provider Data Catalog — Verified Dataset IDs (June 2026)
// Fields use snake_case: cms_certification_number_ccn, provider_name, etc.
// ─────────────────────────────────────────────────────────────────────────────
const DS = {
  PROVIDER:  '4pq5-n9py',  // ✅ NH Provider Information — verified 200
  CLAIMS:    'ijh5-nb2v',  // ✅ NH Claims Quality Measures (4 hospitalization/ED rows)
  MDS:       'djen-97ju',  // ✅ MDS Quality Measures (vaccines, antipsychotic, falls, UTI, pressure ulcers)
  STATE_AVG: 'xcdc-v8bm',  // ✅ NH State & National Averages — verified June 2026
  // state_or_nation field: 2-letter state code OR 'NATION' for national row
}

// CMS DKAN requires raw brackets — do NOT use URLSearchParams (encodes [ → %5B)
function buildUrl(datasetId, property, value, limit = 1) {
  const base  = `${CMS_BASE}/provider-data/api/1/datastore/query/${datasetId}/0`
  const query = [
    `conditions[0][property]=${encodeURIComponent(property)}`,
    `conditions[0][value]=${encodeURIComponent(value)}`,
    `conditions[0][operator]=%3D`,
    `limit=${limit}`,
  ].join('&')
  return `${base}?${query}`
}

function parseResponse(data) {
  if (Array.isArray(data)) return data
  if (data?.results) return data.results
  return []
}

export async function fetchProviderInfo(ccn) {
  const url = buildUrl(DS.PROVIDER, 'cms_certification_number_ccn', ccn)
  const res  = await fetch(url)
  if (!res.ok) {
    const body = await res.text().catch(() => '')
    throw new Error(`CMS Provider API ${res.status}: ${body.slice(0, 300)}`)
  }
  const data = await res.json()
  return parseResponse(data)[0] ?? null
}

export async function fetchClaimsMetrics(ccn) {
  try {
    const [claimsRes, mdsRes] = await Promise.all([
      fetch(buildUrl(DS.CLAIMS, 'cms_certification_number_ccn', ccn, 100)),
      fetch(buildUrl(DS.MDS,    'cms_certification_number_ccn', ccn, 100)),
    ])
    const claimsRows = claimsRes.ok ? parseResponse(await claimsRes.json()) : []
    const mdsRows    = mdsRes.ok    ? parseResponse(await mdsRes.json())    : []
    return [...claimsRows, ...mdsRows]
  } catch {
    return []
  }
}

export async function fetchStateAverages(state) {
  try {
    const url = buildUrl(DS.STATE_AVG, 'state_or_nation', state)
    const res = await fetch(url)
    if (!res.ok) return null
    const data = await res.json()
    return parseResponse(data)[0] ?? null
  } catch {
    return null
  }
}

export async function fetchNationalAverages() {
  try {
    const url = buildUrl(DS.STATE_AVG, 'state_or_nation', 'NATION')
    const res = await fetch(url)
    if (!res.ok) return null
    const data = await res.json()
    return parseResponse(data)[0] ?? null
  } catch {
    return null
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Field name mapping — CMS now uses snake_case keys
// Raw API key → display label used in components
// ─────────────────────────────────────────────────────────────────────────────
export const F = {
  CCN:            'cms_certification_number_ccn',
  NAME:           'provider_name',
  ADDRESS:        'provider_address',
  CITY:           'citytown',
  STATE:          'state',
  ZIP:            'zip_code',
  BEDS:           'number_of_certified_beds',
  OVERALL:        'overall_rating',
  HEALTH:         'health_inspection_rating',
  STAFFING:       'staffing_rating',
  QUALITY:        'qm_rating',
  OWNERSHIP:      'ownership_type',
  AVG_RESIDENTS:  'average_number_of_residents_per_day',
}

// ─────────────────────────────────────────────────────────────────────────────
// ALL 12 HOSPITALIZATION/ED METRICS
// STR = Short-Stay | LT = Long-Stay (per CMS Technical Hint in spec)
// ─────────────────────────────────────────────────────────────────────────────
export const CLAIMS_MAP = [
  // SHORT-STAY (STR)
  {
    key: 'str_rehospitalization', label: 'STR Rehospitalization',
    fullLabel: 'Rehospitalized after NH admission',
    type: 'Short-Stay', residentType: 'Short-Stay', format: 'pct', good: 'low',
    descFragment: 'short-stay residents who were rehospitalized after a nursing home admission',
    stateKey: 'percentage_of_short_stay_residents_who_were_rehospitalized__1d02',
  },
  {
    key: 'str_ed_visit', label: 'STR ED Visit',
    fullLabel: 'Outpatient ED visit',
    type: 'Short-Stay', residentType: 'Short-Stay', format: 'pct', good: 'low',
    descFragment: 'short-stay residents who had an outpatient emergency department visit',
    stateKey: 'percentage_of_short_stay_residents_who_had_an_outpatient_em_d911',
  },
  {
    key: 'str_pneumo_vaccine', label: 'STR Pneumococcal Vaccine',
    fullLabel: 'Assessed & given pneumococcal vaccine',
    type: 'Short-Stay', residentType: 'Short-Stay', format: 'pct', good: 'high',
    descFragment: 'short-stay residents assessed and appropriately given the pneumococcal vaccine',
    stateKey: 'percentage_of_short_stay_residents_who_were_assessed_and_ap_c838',
  },
  {
    key: 'str_flu_vaccine', label: 'STR Flu Vaccine',
    fullLabel: 'Assessed & given seasonal flu vaccine',
    type: 'Short-Stay', residentType: 'Short-Stay', format: 'pct', good: 'high',
    descFragment: 'short-stay residents who were assessed and appropriately given the seasonal influenza vaccine',
    stateKey: 'percentage_of_short_stay_residents_assessed_and_appropriate_7ebd',
  },
  {
    key: 'str_new_antipsychotic', label: 'STR New Antipsychotic',
    fullLabel: 'Newly received antipsychotic medication',
    type: 'Short-Stay', residentType: 'Short-Stay', format: 'pct', good: 'low',
    descFragment: 'short-stay residents who newly received an antipsychotic medication',
    stateKey: 'percentage_of_short_stay_residents_who_newly_received_an_an_a60a',
  },
  {
    key: 'str_pressure_ulcer', label: 'STR Pressure Ulcer',
    fullLabel: 'New or worsened pressure ulcer',
    type: 'Short-Stay', residentType: 'Short-Stay', format: 'pct', good: 'low',
    descFragment: 'short-stay residents with pressure ulcers',
    stateKey: null, // not present in xcdc-v8bm state averages dataset
  },
  // LONG-STAY (LT)
  {
    key: 'lt_hospitalization_rate', label: 'LT Hospitalization Rate',
    fullLabel: 'Hospitalizations per 1,000 resident days',
    type: 'Long-Stay', residentType: 'Long-Stay', format: 'rate', good: 'low',
    descFragment: 'number of hospitalizations per 1000 long-stay resident days',
    stateKey: 'number_of_hospitalizations_per_1000_longstay_resident_days',
  },
  {
    key: 'lt_ed_rate', label: 'LT ED Rate',
    fullLabel: 'ED visits per 1,000 resident days',
    type: 'Long-Stay', residentType: 'Long-Stay', format: 'rate', good: 'low',
    descFragment: 'number of outpatient emergency department visits per 1000 long-stay resident days',
    stateKey: 'number_of_outpatient_emergency_department_visits_per_1000_l_de9d',
  },
  {
    key: 'lt_antipsychotic', label: 'LT Antipsychotic',
    fullLabel: 'Received antipsychotic medication',
    type: 'Long-Stay', residentType: 'Long-Stay', format: 'pct', good: 'low',
    descFragment: 'long-stay residents who received an antipsychotic medication',
    stateKey: 'percentage_of_long_stay_residents_who_received_an_antipsych_9fac',
  },
  {
    key: 'lt_falls_injury', label: 'LT Falls — Major Injury',
    fullLabel: 'Falls with major injury',
    type: 'Long-Stay', residentType: 'Long-Stay', format: 'pct', good: 'low',
    descFragment: 'long-stay residents experiencing one or more falls with major injury',
    stateKey: 'percentage_of_long_stay_residents_experiencing_one_or_more__1b06',
  },
  {
    key: 'lt_uti', label: 'LT Urinary Tract Infection',
    fullLabel: 'Urinary tract infection',
    type: 'Long-Stay', residentType: 'Long-Stay', format: 'pct', good: 'low',
    descFragment: 'long-stay residents with a urinary tract infection',
    stateKey: 'percentage_of_long_stay_residents_with_a_urinary_tract_infection',
  },
  {
    key: 'lt_pressure_ulcer', label: 'LT Pressure Ulcers',
    fullLabel: 'Pressure ulcers (high risk)',
    type: 'Long-Stay', residentType: 'Long-Stay', format: 'pct', good: 'low',
    descFragment: 'long-stay residents with pressure ulcers',
    stateKey: 'percentage_of_long_stay_residents_with_pressure_ulcers',
  },
]

export function resolveClaimsMetrics(rawClaims, stateAvg, natAvg) {
  return CLAIMS_MAP.map(m => {
    // Strategy 1: match on measure_description field (snake_case)
    let matched = rawClaims.find(row => {
      const desc = (
        row['measure_description'] ??
        row['Measure Description'] ?? ''
      ).toLowerCase().trim()
      return desc.includes(m.descFragment.toLowerCase().slice(0, 45))
    })

    // Strategy 2: resident_type + keyword fallback
    if (!matched) {
      const keyword = m.descFragment.toLowerCase().split(' ').slice(-3).join(' ')
      matched = rawClaims.find(row => {
        const resType = (
          row['resident_type'] ?? row['Resident type'] ?? ''
        ).toLowerCase()
        const desc = (
          row['measure_description'] ?? row['Measure Description'] ?? ''
        ).toLowerCase()
        return resType.includes(m.residentType.toLowerCase().split('-')[0].trim()) &&
               desc.includes(keyword)
      })
    }

    const facilityVal = matched
      ? (matched['adjusted_score']           ?? matched['Adjusted Score'] ??
         matched['observed_score']            ?? matched['Observed Score'] ??
         matched['four_quarter_average_score'] ?? null)
      : null

    const stateVal = (stateAvg && m.stateKey) ? (stateAvg[m.stateKey] ?? null) : null
    const natVal   = (natAvg   && m.stateKey) ? (natAvg[m.stateKey]   ?? null) : null

    return { ...m, facilityVal, stateVal, natVal }
  })
}

export function getMedicareUrl(ccn) {
  return `https://www.medicare.gov/care-compare/details/nursing-home/${ccn}`
}

export function validateCCN(ccn) {
  if (!ccn || ccn.trim().length === 0) return 'Please enter a CCN.'
  if (!/^\d{6}$/.test(ccn.trim())) return 'CCN must be exactly 6 digits (numbers only).'
  return null
}

export function safeField(provider, key, fallback = '—') {
  const val = provider?.[key]
  if (val === null || val === undefined || val === '' || val === 'N/A') return fallback
  return val
}
