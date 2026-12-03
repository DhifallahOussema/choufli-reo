// Run: node --experimental-strip-types --test supabase/functions/scan-reo/parse.test.ts
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { extractLinks, matchReo, parseDget, parseRss, parseWpJson } from './parse.ts'

test('matches French, Arabic and transliterated slugs', () => {
  assert.equal(matchReo('Ouverture des candidatures au concours de Réorientation 2027', 'https://x.tn/a'), 'réorientation')
  assert.equal(matchReo('مناظــــرة إعادة التوجيه الجامعي (دورة 2026)', 'https://x.tn/a'), 'إعادة التوجيه')
  assert.equal(matchReo('LIRE LA SUITE', 'https://uma.rnu.tn/fr/article/706/shb-btakat-altaayyn-alkhas-bmnathr-aaaad-altogyh-algamaay'), 'إعادة التوجيه (slug)')
  assert.equal(matchReo('', 'https://um.rnu.tn/fr/actualit%C3%A9s/%D8%A5%D8%B9%D8%A7%D8%AF%D8%A9-%D8%A7%D9%84%D8%AA%D9%88%D8%AC%D9%8A%D9%87/'), 'إعادة التوجيه')
  assert.equal(matchReo('Avis REO mars 2027', 'https://x.tn/a'), 'REO')
})

test('ignores unrelated posts', () => {
  assert.equal(matchReo('Appel à candidature Erasmus+', 'https://x.tn/article/1/erasmus'), null)
  assert.equal(matchReo('Plan d’Orientation Stratégique', 'https://x.tn/qualite/plan'), null)
  assert.equal(matchReo('Vidéo de présentation', 'https://x.tn/video'), null)
})

test('extractLinks picks a real title over "Lire la suite" and filters by pattern', () => {
  const html = `<h3>Concours de réorientation 2027</h3><a href="/fr/article/9/x">LIRE LA SUITE</a>
    <a href="/fr/article/8/y"><span>Erasmus</span></a><a href="/fr/article/8/y">Lire la suite</a><a href="/fr/contact">Contact</a>`
  const items = extractLinks(html, 'https://u.rnu.tn/fr/categories/1/actualites', '/article/\\d+/')
  assert.deepEqual(items, [
    { url: 'https://u.rnu.tn/fr/article/9/x', title: 'Concours de réorientation 2027' },
    { url: 'https://u.rnu.tn/fr/article/8/y', title: 'Erasmus' },
  ])
})

test('parses WordPress JSON and RSS', () => {
  assert.deepEqual(parseWpJson('[{"date":"2026-11-24T13:00:51","link":"https://ucar.rnu.tn/p/","title":{"rendered":"Avis &#8211; R&eacute;o"}}]'),
    [{ url: 'https://ucar.rnu.tn/p/', title: 'Avis – Réo', publishedAt: '2026-11-24T13:00:51' }])
  const rss = '<rss><channel><title>x</title><item><title><![CDATA[إعادة التوجيه]]></title><link>https://www.uvt.rnu.tn/news/1</link><pubDate>Tue, 01 Dec 2026 10:00:00 +0100</pubDate></item></channel></rss>'
  assert.deepEqual(parseRss(rss), [{ url: 'https://www.uvt.rnu.tn/news/1', title: 'إعادة التوجيه', publishedAt: '2026-12-01T09:00:00.000Z' }])
})

test('parses DGET announcement cards into stable URLs', () => {
  const card = (d: string, t: string) => `<article class="announcement-card"><div class="announcement-date">${d}</div><h2 class="announcement-title">${t}</h2><div class="announcement-content"><p>نص</p></div></article>`
  const page = 'https://concours-isets.rnu.tn/annonce.php'
  const a = parseDget(card('2027-02-10 09:00:00', 'مناظرة إعادة التوجيه') + card('2026-11-09 17:50:20', 'مناظرة انتداب'), page)
  assert.equal(a.length, 2)
  assert.match(a[0].url, /^https:\/\/concours-isets\.rnu\.tn\/annonce\.php#a-/)
  assert.equal(a[0].url, parseDget(card('2027-02-10 09:00:00', 'مناظرة إعادة التوجيه'), page)[0].url)
  assert.equal(matchReo(a[0].title, a[0].url), 'إعادة التوجيه')
  assert.equal(matchReo(a[1].title, a[1].url), null)
})
