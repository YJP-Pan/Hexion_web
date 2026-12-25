// RSS feeds of the newest articles: /feed.xml, /en/feed.xml, /ja/feed.xml
//   node tools/articles/feeds.mjs        (build.mjs also runs this after every batch)
// Everything comes from the article pages themselves, so the feed always matches the site.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const R = path.resolve(HERE, '../..') + '/';
const SITE = 'https://hexionnetworks.com';
const FEEDS = {
  '': { lang: 'zh-TW', title: 'Hexion 合續科技部落格', desc: '企業資安、品牌行銷、SEO 與 GEO 的實作指南' },
  'en/': { lang: 'en', title: 'Hexion Networks Blog', desc: 'Practical guides on cybersecurity, B2B marketing, SEO and GEO' },
  'ja/': { lang: 'ja', title: 'Hexion Networks ブログ', desc: '企業セキュリティ、BtoB マーケティング、SEO・GEO の実践ガイド' },
};
const x = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// articles carry a date, not a time: publish at 07:00 Asia/Taipei
const rfc = (d) => new Date(`${d}T07:00:00+08:00`).toUTCString();

export function updateFeeds(limit = 30) {
  let n = 0;
  for (const [pre, F] of Object.entries(FEEDS)) {
    const dir = `${R}${pre}blog/`;
    const posts = [];
    for (const slug of fs.readdirSync(dir)) {
      const file = `${dir}${slug}/index.html`;
      if (!fs.existsSync(file)) continue;
      const html = fs.readFileSync(file, 'utf8');
      for (const m of html.matchAll(/<script type="application\/ld\+json">([^]*?)<\/script>/g)) {
        const j = JSON.parse(m[1]);
        if (j['@type'] === 'BlogPosting') posts.push({ slug, title: j.headline, desc: j.description, date: String(j.datePublished).slice(0, 10), cat: j.articleSection });
      }
    }
    if (!posts.length) throw new Error(`${pre}blog: no articles found`);
    posts.sort((a, b) => (a.date === b.date ? (a.slug < b.slug ? -1 : 1) : a.date < b.date ? 1 : -1));
    const items = posts.slice(0, limit).map((p) => {
      const url = `${SITE}/${pre}blog/${p.slug}/`;
      return `    <item>\n      <title>${x(p.title)}</title>\n      <link>${url}</link>\n      <guid isPermaLink="true">${url}</guid>\n      <pubDate>${rfc(p.date)}</pubDate>\n${p.cat ? `      <category>${x(p.cat)}</category>\n` : ''}      <description>${x(p.desc)}</description>\n    </item>`;
    }).join('\n');
    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">\n  <channel>\n    <title>${x(F.title)}</title>\n    <link>${SITE}/${pre}blog/</link>\n    <description>${x(F.desc)}</description>\n    <language>${F.lang}</language>\n    <lastBuildDate>${rfc(posts[0].date)}</lastBuildDate>\n    <atom:link href="${SITE}/${pre}feed.xml" rel="self" type="application/rss+xml" />\n${items}\n  </channel>\n</rss>\n`;
    fs.writeFileSync(`${R}${pre}feed.xml`, xml, 'utf8');
    n++;
  }
  return n;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) console.log({ feeds: updateFeeds() });
