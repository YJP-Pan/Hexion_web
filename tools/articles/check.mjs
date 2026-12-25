// Checks run after build.mjs and before any commit.
//   node tools/articles/check.mjs [slug ...]      (no slugs: every article in tools/articles/log.json from today)
// Exits 1 on an error. Warnings are printed for the author to review by hand.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const R = path.resolve(HERE, '../..') + '/';
const log = JSON.parse(fs.readFileSync(path.join(HERE, 'log.json'), 'utf8'));
const today = new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 10); // Asia/Taipei
const slugs = process.argv.slice(2).length ? process.argv.slice(2) : log.filter((e) => e.date === today).map((e) => e.slug);
if (!slugs.length) { console.error('no articles to check'); process.exit(1); }

let errors = 0, warnings = 0;
const err = (f, m) => { errors++; console.log(`ERROR ${f}: ${m}`); };
const warn = (f, m) => { warnings++; console.log(`warn  ${f}: ${m}`); };
const exists = (href) => {
  const clean = href.split('#')[0].split('?')[0];
  if (!clean.startsWith('/')) return true;
  const p = R + clean.slice(1);
  return fs.existsSync(p.endsWith('/') ? p + 'index.html' : p) || fs.existsSync(p + '/index.html');
};

for (const slug of slugs) {
  for (const pre of ['', 'en/', 'ja/']) {
    const f = `${pre}blog/${slug}/index.html`;
    if (!fs.existsSync(R + f)) { err(f, 'page missing'); continue; }
    const c = fs.readFileSync(R + f, 'utf8');
    for (const m of c.matchAll(/<script type="application\/ld\+json">([^]*?)<\/script>/g)) { try { JSON.parse(m[1]); } catch { err(f, 'invalid JSON-LD'); } }
    for (const t of ['BlogPosting', 'FAQPage', 'BreadcrumbList']) if (!c.includes(`"@type":"${t}"`)) err(f, `missing ${t} schema`);
    if ((c.match(/<h1[\s>]/g) || []).length !== 1) err(f, 'must have exactly one h1');
    for (const m of c.matchAll(/href="(\/[^"]*)"/g)) if (!exists(m[1])) err(f, `broken link ${m[1]}`);
    if (!c.includes(`hreflang`)) err(f, 'missing hreflang alternates');
    // structured data and links must describe this page, not the template it was built from
    const posting = [...c.matchAll(/<script type="application\/ld\+json">([^]*?)<\/script>/g)].map((m) => { try { return JSON.parse(m[1]); } catch { return {}; } }).find((j) => j['@type'] === 'BlogPosting') || {};
    const text = (h) => h.replace(/<br\s*\/?>/g, ' ').replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
    const h1 = text((c.match(/<h1[^>]*>([^]*?)<\/h1>/) || ['', ''])[1]);
    if (posting.headline !== h1) err(f, `BlogPosting headline "${posting.headline}" is not the page heading "${h1}"`);
    for (const m of c.matchAll(/<a href="([^"]*)" id="(?:lang|zh|en|ja)-toggle"/g)) if (!m[1].endsWith(`/blog/${slug}/`)) err(f, `language link goes to ${m[1]}`);
    if (!c.includes('class="article-next"')) err(f, 'no related products / services block (tools/articles/links.mjs)');
    const desc = (c.match(/<meta name="description" content="([^"]*)"/) || ['', ''])[1];
    if (/(…|\.\.\.)$/.test(desc)) err(f, 'meta description is cut off');
    const listing = fs.readFileSync(`${R}${pre}blog/index.html`, 'utf8');
    if (!listing.includes(`/blog/${slug}/"`)) err(f, 'no card on the blog list page');

    // cells, list items and paragraphs are separate statements: end each with a full stop before dropping the tags
    const article = c.slice(c.indexOf('<article'), c.indexOf('</article>'));
    const body = article.replace(/<\/(?:td|th|li|p|h\d|strong|div)>/g, '。').replace(/<[^>]+>/g, ' ');
    const len = article.replace(/<[^>]+>/g, '').replace(/\s+/g, '').length;
    if (pre === '' && len < 2200) warn(f, `article is short (${len} characters of text); aim for 2,500+`);
    // claims the site must not make
    for (const m of body.matchAll(/NT\$\s?[\d,]+/g)) if (!/12,?500/.test(m[0])) err(f, `price "${m[0]}": only Pico-UTM 100 NT$ 12,500 may be published`);
    if (/代購|代買|代為購買|purchasing agent|購入代行/i.test(body)) err(f, 'purchase-agent claim');
    if (/日本(國內)?(出貨|配送|服務據點|據點|現地)|日本国内(での)?(販売|配送|サポート|拠点)|ship(ping)? to Japan|Japan office/i.test(body)) err(f, 'Japan sales / service-area claim');
    if (/(保證|guarantee[sd]?|保証)[^。.]{0,20}(排名|第一|rank|順位|100%)/i.test(body)) err(f, 'guaranteed ranking / result claim');
    // numbers that need a source
    const stats = [...body.matchAll(/\d+(\.\d+)?\s?(%|％|倍|x\b)/g)].map((m) => m[0]);
    if (stats.length) warn(f, `figures to double-check have a named public source or are clearly illustrative: ${[...new Set(stats)].slice(0, 8).join(', ')}`);
  }
  const sm = fs.readFileSync(R + 'sitemap.xml', 'utf8');
  if (!sm.includes(`/blog/${slug}/</loc>`)) err(slug, 'not in sitemap.xml');
  if (!fs.readFileSync(R + 'feed.xml', 'utf8').includes(`/blog/${slug}/</link>`)) warn(slug, 'not in feed.xml (only the newest 30 articles are listed)');
}
console.log(`\n${slugs.length} article(s), ${errors} error(s), ${warnings} warning(s)`);
process.exit(errors ? 1 : 0);
