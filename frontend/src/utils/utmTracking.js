const UTM_STORAGE_KEY = 'blck_utm_attribution_v1';

const UTM_KEYS = [
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_term',
  'utm_content',
  'gclid',
  'fbclid',
];

/**
 * Capture UTM and ad click attribution parameters from URL search string
 * into sessionStorage (first-touch preserved unless new UTMs arrive).
 */
export function captureUtmParams(search = '') {
  if (typeof window === 'undefined' || !search) return;

  try {
    const params = new URLSearchParams(search);
    const incoming = {};
    let hasAny = false;

    for (const key of UTM_KEYS) {
      const value = params.get(key);
      if (value && value.trim()) {
        incoming[key] = value.trim();
        hasAny = true;
      }
    }

    if (!hasAny) return;

    const existingRaw = sessionStorage.getItem(UTM_STORAGE_KEY);
    const existing = existingRaw ? JSON.parse(existingRaw) : {};
    const merged = {
      ...existing,
      ...incoming,
      landing_path: existing.landing_path || window.location.pathname || '/',
      captured_at: new Date().toISOString(),
    };
    sessionStorage.setItem(UTM_STORAGE_KEY, JSON.stringify(merged));
  } catch {
    // Ignore storage errors in private browsing modes
  }
}

/**
 * Return stored UTM attribution formatted for Shopflo note_attributes.
 */
export function getStoredUtmNoteAttributes() {
  if (typeof window === 'undefined') return [];

  try {
    const raw = sessionStorage.getItem(UTM_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return [];

    return Object.entries(parsed)
      .filter(([key, value]) => typeof value === 'string' && value.trim() && key !== 'captured_at')
      .map(([name, value]) => ({ name, value: value.trim() }));
  } catch {
    return [];
  }
}
