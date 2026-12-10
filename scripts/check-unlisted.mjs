import assert from 'node:assert/strict'
import { readFile, readdir } from 'node:fs/promises'
import path from 'node:path'

const root = '.vercel/output/static/blog'
const slug = 'relvo-alternativa-sequence-latam'
const draft = await readFile(`${root}/${slug}/index.html`, 'utf8')
assert.match(draft, /name="robots" content="noindex, nofollow"/)
assert.match(draft, /Borrador no listado/)
assert.match(draft, /FIGURA PENDIENTE/)
assert.equal((draft.match(/<h1\b/g) ?? []).length, 1)
assert.equal((draft.match(/<table\b/g) ?? []).length, 2)
assert.doesNotMatch(draft, /"@type":"BlogPosting"/)
assert.doesNotMatch(draft, /aria-label="Más artículos"/)
for (const filename of ['index.html', 'sitemap.xml', 'rss.xml']) {
  const publicContent = await readFile(`${root}/${filename}`, 'utf8')
  assert.ok(!publicContent.includes(slug), `${filename} exposes the draft`)
}
for (const entry of await readdir(root, { withFileTypes: true })) {
  if (!entry.isDirectory() || entry.name === slug || entry.name.startsWith('_')) continue
  let html
  try { html = await readFile(path.join(root, entry.name, 'index.html'), 'utf8') } catch { continue }
  assert.ok(!html.includes(slug), `${entry.name} links to the draft`)
  assert.match(html, /name="robots" content="index, follow"/, `${entry.name} lost production indexing`)
}
console.log('Unlisted draft checks passed: noindex, two tables, placeholders, no discovery links; published articles remain indexable.')
