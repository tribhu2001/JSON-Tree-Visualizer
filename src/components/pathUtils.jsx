export function normalizePath(p) {
  if (!p) return ""
  let s = p.trim()
  if (!s.startsWith("$")) s = s.startsWith("[") ? `$${s}` : `$${s}`
  return s.replace(/\s+/g, "")
}
