#!/usr/bin/env node
// Generates invitation SQL for the SoKe 4 Life wedding site.
//
// Usage:
//   node scripts/generate-invites.mjs <guests.csv> [familyColumn]
//
// CSV format (first line is a header, columns are indexed by name):
//   family,guest[,note]
//   Kemi's Family,Ada,Head of household
//
// The script prints an INSERT statement with deterministic, human-friendly
// invitation codes (e.g. ADATEST1, TUNDE2) plus a preview table on stderr.
//
// Redirect stdout to a .sql file to paste into the Supabase SQL editor:
//   node scripts/generate-invites.mjs data/guests.csv > data/invites.sql

import { createReadStream } from 'node:fs'
import { createInterface } from 'node:readline'

const [csvPath, familyColumn = 'family'] = process.argv.slice(2)

if (!csvPath) {
  console.error('Usage: node scripts/generate-invites.mjs <guests.csv>')
  process.exit(1)
}

function slugify(name) {
  return name
    .toUpperCase()
    .replace(/[^A-Z]/g, '')
    .slice(0, 6)
}

async function readCsv(path) {
  const rows = []
  const rl = createInterface({ input: createReadStream(path) })
  for await (const line of rl) {
    if (!line.trim()) continue
    rows.push(line.split(',').map((cell) => cell.trim()))
  }
  if (rows.length === 0) {
    console.error('Empty CSV file.')
    process.exit(1)
  }
  const header = rows[0]
  const body = rows.slice(1).filter((r) => r.some((cell) => cell !== ''))
  return { header, body }
}

function buildCode(guestName, index) {
  const stem = slugify(guestName)
  if (!stem) return `GUEST${index}`
  return `${stem}${index}`
}

const { header, body } = await readCsv(csvPath)

const famIdx = header.indexOf(familyColumn)
if (famIdx === -1) {
  console.error(`Column "${familyColumn}" not found in CSV header: ${header.join(', ')}`)
  process.exit(1)
}
const guestIdx = header.indexOf('guest')
const noteIdx = header.indexOf('note')

const rows = body.map((row, i) => {
  const guest = guestIdx >= 0 ? row[guestIdx] : `Guest ${i + 1}`
  const family = row[famIdx]
  const note = noteIdx >= 0 && noteIdx < row.length ? row[noteIdx] : null
  const code = buildCode(guest, i + 1)
  return { code, family, guest, note }
})

const lines = [
  `-- Invitations generated ${new Date().toISOString()}`,
  `-- ${rows.length} invitations from ${csvPath}`,
  '',
  "insert into public.invitations (code, family_id, guest_name, note)",
  "select",
  "  inv.code,",
  "  f.id,",
  "  inv.guest_name,",
  "  inv.note",
  "from (",
  "  values",
  ...rows.map(
    (r, i) =>
      `    ('${r.code}', '${r.family.replace(/'/g, "''")}', '${r.guest.replace(/'/g, "''")}', ${
        r.note ? `'${r.note.replace(/'/g, "''")}'` : 'null'
      })${i < rows.length - 1 ? ',' : ''}`,
  ),
  ") as inv(code, family_name, guest_name, note)",
  "join public.families f on f.name = inv.family_name",
  "on conflict (code) do nothing;",
  '',
].join('\n')

console.log(lines)
console.error('Preview:')
console.error(rows.map((r) => `  ${r.code.padEnd(10)} ${r.family.padEnd(22)} ${r.guest}`).join('\n'))