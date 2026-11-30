// ---------------------------------------------------------------------------
// API kliens a magyarnevek.hu nyilvános API-hoz.
// Az azonosítókat a projekt gyökerében lévő .env fájlból olvassa (lásd .env.example).
// ---------------------------------------------------------------------------
const BASE = (import.meta.env.VITE_API_BASE || '/api/v1').replace(/\/$/, '')
const CLIENT_ID = import.meta.env.VITE_API_CLIENT_ID
const API_KEY = import.meta.env.VITE_API_KEY

export const isConfigured = Boolean(CLIENT_ID && API_KEY)

export class ApiError extends Error {
  constructor(message, status) {
    super(message)
    this.status = status
  }
}

const STATUS_TEXT = {
  400: 'Hibás kérés (400). Ellenőrizd a megadott szűrőket.',
  401: 'Hibás vagy hiányzó ügyfél-azonosító / API-kulcs.',
  403: 'Hozzáférés megtagadva (403). Az Origin domain nincs az engedélyezettek között.',
  404: 'Nincs ilyen adat.',
  429: 'Túl sok kérés (429). Percenként legfeljebb 60 kérés engedélyezett, várj egy kicsit.'
}

/** Az üres értékeket (''/null/undefined) kihagyja a paraméterek közül. */
export function cleanParams(params = {}) {
  const out = {}
  for (const [k, v] of Object.entries(params)) {
    if (v !== '' && v !== null && v !== undefined) out[k] = v
  }
  return out
}

async function request(path, params) {
  const url = new URL(BASE + path, window.location.origin)
  for (const [k, v] of Object.entries(cleanParams(params))) url.searchParams.set(k, v)

  let res
  try {
    res = await fetch(url, {
      headers: {
        Accept: 'application/json',
        'x-client-id': CLIENT_ID ?? '',
        'x-api-key': API_KEY ?? ''
      }
    })
  } catch {
    throw new ApiError('Hálózati hiba: az API nem érhető el (kapcsolat vagy CORS).', 0)
  }

  if (!res.ok) {
    let detail = ''
    try {
      const body = await res.json()
      detail = body.message || body.error || ''
    } catch { /* nem JSON a válasz */ }
    const base = STATUS_TEXT[res.status] || `Az API hibát jelzett (${res.status}).`
    throw new ApiError(typeof detail === 'string' && detail ? `${base} (${detail})` : base, res.status)
  }
  return res.json()
}

const enc = encodeURIComponent

/** GET /names – lapozható névlista (firstLetter, sex, certificate, group, search, searchIn, limit, pageToken, fields) */
export const getNames = (params) => request('/names', params)

/** GET /names/:name – egy név részletei */
export const getName = (name, fields = '*') => request(`/names/${enc(name)}`, { fields })

/** GET /namedays/:name – névnapok */
export const getNamedays = (name) => request(`/namedays/${enc(name)}`)

/** GET /name-forms/:name – történelmi névformák */
export const getNameForms = (name) => request(`/name-forms/${enc(name)}`)

/** GET /stats – népszerűségi statisztika (name, year, compare, sex, limit) */
export const getStats = (params) => request('/stats', params)

/** GET /search – összetett keresés */
export const searchNames = (params) => request('/search', params)

/** Egy névhez tartozó mindhárom adat párhuzamosan. Allsettled: egy hiba nem viszi el a többit. */
export function getFullName(name) {
  return Promise.allSettled([getName(name), getNamedays(name), getNameForms(name)])
}
