// Guards user-supplied links (e.g. a lesson presentation URL) against
// dangerous schemes like `javascript:` and `data:`. A `type="url"` input does
// NOT block these — `javascript:alert(1)` is a spec-valid URL — so any value
// that reaches an href must be checked here, both before saving and before
// rendering.

export function isSafeHttpUrl(value) {
  if (!value) return false
  let url
  try {
    url = new URL(value)
  } catch {
    return false
  }
  return url.protocol === 'http:' || url.protocol === 'https:'
}

// Returns the URL when it is a safe http(s) link, otherwise null — so callers
// can `safeHttpUrl(x) && <a href={...}>` and never render an unsafe scheme.
export function safeHttpUrl(value) {
  return isSafeHttpUrl(value) ? value : null
}
