/** The old file names encode the hierarchy: `section[-group[-item]]`. */
export function parentOf(name: string, all: Set<string>): string | null {
  // Culture's item pages use a short prefix: pol-grammata-x belongs to politismos-grammata
  const parts = name.replace(/^pol-/, 'politismos-').split('-')
  if (parts.length === 1) return null
  const direct = parts.slice(0, -1).join('-')
  return all.has(direct) ? direct : parts[0]!
}

export function slugOf(name: string, parent: string | null): string {
  return parent === null ? name : name.split('-').slice(parent.split('-').length).join('-')
}
