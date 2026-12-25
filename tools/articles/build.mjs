// Build blog articles (zh / en / ja) from a batch file onto the site's own article template.
//   node tools/articles/build.mjs tools/articles/batches/2026-12-11.json
// Writes the three article pages per entry, list cards, sitemap entries with hreflang,
// llms.txt lines, RSS feeds, the cover art, a share image (when a Chrome binary is available), log.json,
// and a card for each new article on the related panels of the articles it names.
// Rules for the content itself: tools/articles/AUTHORING.md
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { cover, COVERS, EXTRA, saveExtra, COVER_CSS } from './covers.mjs';
import { updateHomeLatest } from './home-latest.mjs';
import { updateFeeds } from './feeds.mjs';
import { nextBlock, backlink } from './links.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const R = path.resolve(HERE, '../..') + '/';
const SITE = 'https://hexionnetworks.com';
const TEMPLATE_SLUG = 'brand-identity-design-guide';
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTH = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const ymd = (d) => d.split('-').map(Number);

// category: list filter value, card label, byline, CTA
const CAT = {
  security: { zh: ['資安', 'Hexion Networks 資安研究團隊'], en: ['Cybersecurity', 'Hexion Networks Security Research Team'], ja: ['サイバーセキュリティ', 'Hexion Networks セキュリティ研究チーム'], topic: 'security', svc: '/services/cybersecurity/' },
  strategy: { zh: ['商業策略', 'Hexion Networks 商業策略團隊'], en: ['Business Strategy', 'Hexion Networks Strategy Team'], ja: ['ビジネス戦略', 'Hexion Networks ビジネス戦略チーム'], topic: 'strategy', svc: '/services/strategy/' },
  brand: { zh: ['品牌顧問', 'Hexion Networks 品牌行銷研究團隊'], en: ['Brand Consulting', 'Hexion Networks Brand Marketing Research Team'], ja: ['ブランドコンサルティング', 'Hexion Networks ブランドマーケティング研究チーム'], topic: 'marketing', svc: '/services/brand/' },
  digital: { zh: ['數位轉型', 'Hexion Networks 數位行銷團隊'], en: ['Digital Transformation', 'Hexion Networks Digital Marketing Team'], ja: ['デジタルトランスフォーメーション', 'Hexion Networks デジタルマーケティングチーム'], topic: 'seo', svc: '/services/seo/' },
};
const CTA = {
  zh: { security: ['想確認公司的資安防護夠不夠？', '告訴 Hexion Networks 你的環境，我們會建議從哪裡開始補強。'], strategy: ['正在規劃下一步的成長策略？', '告訴 Hexion Networks 你的目標，我們會協助你排出優先順序。'], brand: ['正在找品牌或行銷的合作夥伴？', '告訴 Hexion Networks 你的目標，我們會建議從哪裡開始。'], digital: ['想讓更多客戶在搜尋與 AI 回答中找到你？', '告訴 Hexion Networks 你的網站與目標，我們會建議從哪裡開始優化。'], a: '免費諮詢', b: '了解相關服務' },
  en: { security: ['Want to know whether your defences are enough?', 'Tell Hexion Networks about your environment and we will suggest where to start.'], strategy: ['Planning your next stage of growth?', 'Tell Hexion Networks about your goals and we will help you set priorities.'], brand: ['Looking for a brand or marketing partner?', 'Tell Hexion Networks about your goals and we will suggest where to start.'], digital: ['Want more customers to find you in search and AI answers?', 'Tell Hexion Networks about your site and goals and we will suggest where to start.'], a: 'Free Consultation', b: 'See the related service' },
  ja: { security: ['自社のセキュリティ対策は十分ですか？', '環境をお聞かせください。Hexion Networks がどこから強化すべきかをご提案します。'], strategy: ['次の成長戦略を検討中ですか？', '目標をお聞かせください。Hexion Networks が優先順位づけをお手伝いします。'], brand: ['ブランド・マーケティングのパートナーをお探しですか？', '目標をお聞かせください。Hexion Networks がどこから始めるべきかをご提案します。'], digital: ['検索や AI の回答で見つけてもらいたいですか？', 'サイトと目標をお聞かせください。Hexion Networks が改善の出発点をご提案します。'], a: '無料相談', b: '関連サービスを見る' },
};
const LANG = {
  zh: { pre: '', inLang: 'zh-TW', hreflang: 'zh-TW', home: '首頁', blog: '部落格', tldr: '重點摘要', faq: '常見問題', related: '相關文章', all: '查看全部', toc: '本文目錄',
    read: (n) => `${n} 分鐘閱讀`, date: (d) => d, card: (d, n) => { const [y, m, dd] = ymd(d); return `${y} 年 ${m} 月 ${dd} 日 &nbsp;·&nbsp; 閱讀需 ${n} 分鐘`; } },
  en: { pre: '/en', inLang: 'en', hreflang: 'en', home: 'Home', blog: 'Blog', tldr: 'Key takeaways', faq: 'Frequently asked questions', related: 'Related articles', all: 'View all', toc: 'In this article',
    read: (n) => `${n} min read`, date: (d) => { const [y, m, dd] = ymd(d); return `${MONTH[m - 1]} ${dd}, ${y}`; }, card: (d, n) => { const [y, m, dd] = ymd(d); return `${MON[m - 1]} ${dd}, ${y} &nbsp;·&nbsp; ${n} min read`; } },
  ja: { pre: '/ja', inLang: 'ja', hreflang: 'ja', home: 'ホーム', blog: 'ブログ', tldr: 'この記事の要点', faq: 'よくある質問', related: '関連記事', all: 'すべて見る', toc: '目次',
    read: (n) => `読了 ${n} 分`, date: (d) => { const [y, m, dd] = ymd(d); return `${y}年${m}月${dd}日`; }, card: (d, n) => { const [y, m, dd] = ymd(d); return `${y}年${m}月${dd}日 &nbsp;·&nbsp; 読了 ${n}分`; } },
};
const dirOf = (code) => (LANG[code].pre ? LANG[code].pre.slice(1) + '/' : '') + 'blog/';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const plain = (s) => s.replace(/\*\*(.+?)\*\*/g, '$1').replace(/\[(.+?)\]\((.+?)\)/g, '$1');
function inline(s, pre) {
  return esc(s)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\[(.+?)\]\((\/[^)]*)\)/g, (m, t, href) => `<a href="${pre}${href}">${t}</a>`);
}
function block(b, pre) {
  const [k, ...a] = b;
  if (k === 'p') return `<p>${inline(a[0], pre)}</p>`;
  if (k === 'ul') return `<ul>${a[0].map((x) => `<li>${inline(x, pre)}</li>`).join('')}</ul>`;
  if (k === 'ol') return `<ol class="article-steps">${a[0].map(([t, d]) => `<li><strong>${inline(t, pre)}</strong><span>${inline(d, pre)}</span></li>`).join('')}</ol>`;
  if (k === 'table') return `<div class="article-table"><table><thead><tr>${a[0].map((h) => `<th scope="col">${esc(h)}</th>`).join('')}</tr></thead><tbody>${a[1].map((r) => `<tr>${r.map((c, i) => (i === 0 ? `<th scope="row">${inline(c, pre)}</th>` : `<td>${inline(c, pre)}</td>`)).join('')}</tr>`).join('')}</tbody></table></div>`;
  if (k === 'note') return `<aside class="article-note"><strong>${esc(a[0])}</strong><p>${inline(a[1], pre)}</p></aside>`;
  throw new Error('unknown block type: ' + k);
}

// ---- input ----
const batchPath = process.argv[2];
if (!batchPath) { console.error('usage: node tools/articles/build.mjs <batch.json>'); process.exit(1); }
const batch = JSON.parse(fs.readFileSync(path.resolve(batchPath), 'utf8'));
const date = batch.date;
if (!/^\d{4}-\d{2}-\d{2}$/.test(date || '')) throw new Error('batch.date must be YYYY-MM-DD');
const arts = batch.articles || [];
if (!arts.length) throw new Error('batch.articles is empty');

// validate before touching any file
const fail = (a, msg) => { throw new Error(`[${a.slug || '?'}] ${msg}`); };
for (const a of arts) {
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(a.slug || '')) fail(a, 'slug must be lowercase words joined by hyphens');
  if (fs.existsSync(`${R}blog/${a.slug}`)) fail(a, 'an article with this slug already exists');
  if (!CAT[a.cat]) fail(a, `cat must be one of ${Object.keys(CAT).join(', ')}`);
  if (!COVERS[a.slug] && !EXTRA[a.slug] && !a.cover) fail(a, 'cover (SVG markup in a 400x200 box) is required');
  if (a.cover && /<script|on\w+=|href=|xlink|<image|<foreignObject|style=/i.test(a.cover)) fail(a, 'cover may only use plain shapes with cv-* classes');
  if (!Array.isArray(a.related) || a.related.length !== 3) fail(a, 'related must list exactly 3 slugs');
  for (const code of Object.keys(LANG)) {
    const t = a[code];
    if (!t) fail(a, `missing ${code} content`);
    for (const k of ['title', 'short', 'desc', 'keywords', 'tldr']) if (!t[k] || typeof t[k] !== 'string') fail(a, `${code}.${k} is required`);
    if (!Array.isArray(t.tags) || t.tags.length < 3) fail(a, `${code}.tags needs 3+ tags`);
    if (!(t.read > 0)) fail(a, `${code}.read (minutes) is required`);
    if (!Array.isArray(t.sections) || t.sections.length < 4) fail(a, `${code}.sections needs 4+ sections`);
    if (!Array.isArray(t.faq) || t.faq.length < 3) fail(a, `${code}.faq needs 3+ questions`);
    if (code === 'en' && t.title.length + ' | Hexion'.length > 70) fail(a, 'en.title is too long for search results (keep it under ~55 characters)');
    if (code === 'en' && t.desc.length > 160) fail(a, 'en.desc must be 160 characters or fewer');
    if (code !== 'en' && t.desc.length > 120) fail(a, `${code}.desc must be 120 characters or fewer`);
    t.sections.forEach((s) => s.blocks.forEach((b) => block(b, '')));
  }
}
for (const a of arts) if (a.cover) saveExtra(a.slug, a.cover.trim());

// titles of every article per language (list page + this batch), for the related panel
function titlesFor(code) {
  const h = fs.readFileSync(`${R}${dirOf(code)}index.html`, 'utf8');
  const map = {};
  for (const m of h.matchAll(/href="\/(?:en\/|ja\/)?blog\/([a-z0-9-]+)\/"[^]*?class="ins-title[^"]*">([^]*?)<\/div>/g)) if (!map[m[1]]) map[m[1]] = m[2].trim();
  for (const a of arts) map[a.slug] = esc(a[code].short);
  return map;
}

function page(code, a, titles, ogImage) {
  const L = LANG[code], C = CAT[a.cat], t = a[code], pre = L.pre;
  const [catLabel, author] = C[code];
  const tpl = fs.readFileSync(`${R}${dirOf(code)}${TEMPLATE_SLUG}/index.html`, 'utf8');
  const url = `${SITE}${pre}/blog/${a.slug}/`;
  const head0 = tpl.slice(0, tpl.indexOf('</head>'));
  const bodyStart = tpl.indexOf('<div class="page-hero"');
  const footerAt = tpl.indexOf('<footer>');
  if (bodyStart < 0 || footerAt < 0) throw new Error('template markers missing in ' + code);

  let head = head0.split(TEMPLATE_SLUG).join(a.slug);
  const fullTitle = `${t.title} | Hexion`;
  head = head.replace(/<title>[^]*?<\/title>/, `<title>${esc(fullTitle)}</title>`)
    .replace(/(<meta name="description" content=")[^"]*(")/, `$1${esc(t.desc)}$2`)
    .replace(/(<meta name="keywords" content=")[^"]*(")/, `$1${esc(t.keywords)}$2`)
    .replace(/(<meta property="og:title" content=")[^"]*(")/, `$1${esc(fullTitle)}$2`)
    .replace(/(<meta property="og:description" content=")[^"]*(")/, `$1${esc(t.desc)}$2`)
    .replace(/(<meta name="twitter:title" content=")[^"]*(")/, `$1${esc(fullTitle)}$2`)
    .replace(/(<meta name="twitter:description" content=")[^"]*(")/, `$1${esc(t.desc)}$2`)
    .replace(/(<meta (?:property="og:image"|name="twitter:image") content=")[^"]*(")/g, `$1${ogImage}$2`)
    .replace(/<meta property="article:(?:published_time|modified_time|section)"[^>]*>\s*/g, '')
    .replace(/(<meta property="og:type" content="article" \/>)/, `$1\n  <meta property="article:published_time" content="${date}" />\n  <meta property="article:modified_time" content="${date}" />\n  <meta property="article:section" content="${esc(catLabel)}" />`);
  const posting = {
    '@context': 'https://schema.org', '@type': 'BlogPosting', headline: t.title, description: t.desc, inLanguage: L.inLang,
    datePublished: date, dateModified: date, url, mainEntityOfPage: { '@type': 'WebPage', '@id': url },
    image: ogImage, articleSection: catLabel, keywords: t.keywords, about: t.tags,
    author: { '@type': 'Organization', name: 'Hexion Networks', url: SITE },
    publisher: { '@type': 'Organization', name: 'Hexion Networks', url: SITE, logo: { '@type': 'ImageObject', url: `${SITE}/brand_assets/logo.png` } },
  };
  const faq = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: t.faq.map(([q, ans]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: plain(ans) } })) };
  const crumbs = { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
    { '@type': 'ListItem', position: 1, name: L.home, item: `${SITE}${pre}/` },
    { '@type': 'ListItem', position: 2, name: L.blog, item: `${SITE}${pre}/blog/` },
    { '@type': 'ListItem', position: 3, name: t.short, item: url },
  ] };
  // drop the template's own article JSON-LD, then add this article's
  head = head.replace(/<script type="application\/ld\+json">([^]*?)<\/script>\s*/g, (m, j) => (/"@type":\s*"(BlogPosting|Article|FAQPage|BreadcrumbList)"/.test(j) ? '' : m));
  head = head.replace(/\s*$/, '') + `\n  <script type="application/ld+json">${JSON.stringify(posting)}</script>\n  <script type="application/ld+json">${JSON.stringify(faq)}</script>\n  <script type="application/ld+json">${JSON.stringify(crumbs)}</script>\n`;

  const ids = t.sections.map((_, i) => `s${i + 1}`);
  const [ctaH, ctaP] = CTA[code][a.cat];
  const svc = pre + C.svc;
  const body = `<div class="page-hero article-hero">
  <div class="article-head">
    <div class="article-crumb" role="navigation" aria-label="Breadcrumb"><a href="${pre}/blog/">${L.blog}</a><span aria-hidden="true">/</span><span>${catLabel}</span></div>
    <h1>${esc(t.title)}</h1>
    <p class="article-lead">${esc(t.desc)}</p>
    <div class="article-byline"><span>${author}</span><time datetime="${date}">${L.date(date)}</time><span>${L.read(t.read)}</span></div>
  </div>
</div>

<article class="article-body article-geo">
  <div class="article-cover">${cover(a.slug, 800, 350)}</div>
  <section class="article-summary" aria-labelledby="tldr">
    <h2 id="tldr">${L.tldr}</h2>
    <p>${inline(t.tldr, pre)}</p>
  </section>
  <div class="article-toc" role="navigation" aria-label="${L.toc}">
    <strong>${L.toc}</strong>
    <ol>${t.sections.map((s, i) => `<li><a href="#${ids[i]}">${esc(s.h)}</a></li>`).join('')}<li><a href="#faq">${L.faq}</a></li></ol>
  </div>
${t.sections.map((s, i) => `  <section aria-labelledby="${ids[i]}">
    <h2 id="${ids[i]}">${esc(s.h)}</h2>
    ${s.blocks.map((b) => block(b, pre)).join('\n    ')}
  </section>`).join('\n')}
  <section class="article-faq" aria-labelledby="faq">
    <h2 id="faq">${L.faq}</h2>
${t.faq.map(([q, ans]) => `    <div class="article-qa"><h3>${esc(q)}</h3><p>${inline(ans, pre)}</p></div>`).join('\n')}
  </section>
  ${nextBlock(code, a.slug, a.cat)}
  <ul class="article-tags">${t.tags.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
  <div class="article-cta">
    <h2>${ctaH}</h2>
    <p>${ctaP}</p>
    <div class="article-cta-actions"><a href="${pre}/contact/?topic=${C.topic}" class="btn btn-orange">${CTA[code].a}</a><a href="${svc}" class="btn btn-ghost">${CTA[code].b}</a></div>
  </div>
</article>

<aside class="article-related" aria-labelledby="related">
  <div class="article-related-head"><h2 id="related">${L.related}</h2><a href="${pre}/blog/">${L.all}</a></div>
  <div class="article-related-grid">
${a.related.map((s) => { if (!titles[s]) throw new Error(`[${a.slug}] related slug "${s}" is not a published article (${code})`); return `    <a href="${pre}/blog/${s}/" class="article-related-card"><span class="article-related-art">${cover(s, 400, 200)}</span><span class="article-related-title">${titles[s]}</span></a>`; }).join('\n')}
  </div>
</aside>

`;
  // the language links in the top bar carry the template's own address
  const chrome = tpl.slice(tpl.indexOf('</head>') + 7, bodyStart).split(TEMPLATE_SLUG).join(a.slug);
  const out = head + '</head>' + chrome + body + tpl.slice(footerAt);
  fs.mkdirSync(`${R}${dirOf(code)}${a.slug}`, { recursive: true });
  fs.writeFileSync(`${R}${dirOf(code)}${a.slug}/index.html`, out, 'utf8');
}

function listCards(code) {
  const L = LANG[code], p = `${R}${dirOf(code)}index.html`;
  let h = fs.readFileSync(p, 'utf8');
  const fresh = arts.filter((a) => !h.includes(`href="${L.pre}/blog/${a.slug}/"`));
  if (!fresh.length) return 0;
  const cards = fresh.map((a) => `      <a href="${L.pre}/blog/${a.slug}/" style="text-decoration:none" class="ins-card reveal" data-cat="${a.cat}">
        <div class="ins-img">${cover(a.slug, 400, 200)}</div>
        <div class="ins-body">
          <span class="ins-tag" style="color:var(--color-accent-ink)">${CAT[a.cat][code][0]}</span>
          <div class="ins-title">${esc(a[code].title)}</div>
          <div class="ins-meta">${L.card(date, a[code].read)}</div>
        </div>
      </a>
`).join('\n');
  const at = h.indexOf('<div class="blog-grid" id="blog-grid">');
  if (at < 0) throw new Error('blog grid not found in ' + p);
  const ins = h.indexOf('\n', at) + 1;
  h = h.slice(0, ins) + '\n' + cards + '\n' + h.slice(ins);
  fs.writeFileSync(p, h, 'utf8');
  return fresh.length;
}

function sitemap() {
  const p = R + 'sitemap.xml';
  let x = fs.readFileSync(p, 'utf8');
  const add = [];
  for (const a of arts) for (const code of Object.keys(LANG)) {
    const loc = `${SITE}${LANG[code].pre}/blog/${a.slug}/`;
    if (x.includes(`<loc>${loc}</loc>`)) continue;
    const alts = Object.keys(LANG).map((c) => `    <xhtml:link rel="alternate" hreflang="${LANG[c].hreflang}" href="${SITE}${LANG[c].pre}/blog/${a.slug}/" />`).join('\n');
    add.push(`  <url>\n    <loc>${loc}</loc>\n    <lastmod>${date}</lastmod>\n    <priority>0.7</priority>\n${alts}\n    <xhtml:link rel="alternate" hreflang="x-default" href="${SITE}/blog/${a.slug}/" />\n  </url>`);
  }
  if (add.length) fs.writeFileSync(p, x.replace('</urlset>', add.join('\n') + '\n</urlset>'), 'utf8');
  return add.length;
}

function llms() {
  const p = R + 'llms.txt';
  let x = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
  const head = '## Recent articles';
  if (!x.includes(head)) x = x.replace(/\s*$/, '') + `\n\n${head}\n`;
  const lines = arts.filter((a) => !x.includes(`/blog/${a.slug}/`)).map((a) => `- [${a.en.title}](${SITE}/blog/${a.slug}/) (${date}; also /en/ and /ja/): ${a.en.desc}`);
  if (lines.length) x = x.replace(head + '\n', `${head}\n${lines.join('\n')}\n`);
  fs.writeFileSync(p, x, 'utf8');
  return lines.length;
}

// share images: render the cover at 1200x630 when a Chrome binary is around, otherwise use the site card
async function shareImages() {
  const out = {};
  const exe = [process.env.CHROME_PATH, 'C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser'].find((p) => p && fs.existsSync(p));
  let browser = null;
  if (exe) {
    try {
      const { createRequire } = await import('node:module');
      const puppeteer = createRequire(R + 'package.json')('puppeteer-core');
      browser = await puppeteer.launch({ executablePath: exe, args: ['--no-sandbox'] });
    } catch (e) { console.warn('share image renderer unavailable:', e.message); }
  }
  const css = fs.readFileSync(R + 'style.css', 'utf8');
  const root = css.slice(css.indexOf(':root {'), css.indexOf('\n}', css.indexOf(':root {')) + 2);
  for (const a of arts) {
    const file = `brand_assets/og/${a.slug}.png`;
    let done = false;
    // Chrome can drop a tab right after launch: retry, then fall back to the site card rather than stop the batch
    for (let n = 0; browser && !done && n < 3; n++) {
      try {
        const p = await browser.newPage(); await p.setViewport({ width: 1200, height: 630 });
        await p.setContent(`<!doctype html><style>${root} ${COVER_CSS} html,body{margin:0;width:1200px;height:630px;overflow:hidden;background:var(--color-paper-2)}</style><div style="width:1200px;height:630px">${cover(a.slug, 1200, 630)}</div>`);
        await p.screenshot({ path: R + file, clip: { x: 0, y: 0, width: 1200, height: 630 } });
        await p.close();
        done = true;
      } catch (e) { console.warn(`share image ${a.slug}, try ${n + 1}:`, e.message); }
    }
    for (const code of Object.keys(LANG)) out[a.slug + code] = done ? `${SITE}/${file}` : `${SITE}/brand_assets/og/site-${code}.png`;
  }
  if (browser) await browser.close().catch(() => {});
  return out;
}

const og = await shareImages();
let pages = 0, cards = 0, backlinks = 0;
for (const code of Object.keys(LANG)) {
  const titles = titlesFor(code);
  for (const a of arts) { page(code, a, titles, og[a.slug + code]); pages++; }
  cards += listCards(code);
  for (const a of arts) backlinks += backlink(code, a.slug, a.related, esc(a[code].short));
}
const sm = sitemap(), ll = llms();
const homepages = updateHomeLatest(), feeds = updateFeeds();
const logPath = path.join(HERE, 'log.json');
const log = fs.existsSync(logPath) ? JSON.parse(fs.readFileSync(logPath, 'utf8')) : [];
for (const a of arts) if (!log.some((e) => e.slug === a.slug)) log.push({ date, slug: a.slug, cat: a.cat, topic: a.topic || null, title: a.zh.title, keywords: a.zh.keywords });
fs.writeFileSync(logPath, JSON.stringify(log, null, 2) + '\n');
console.log({ pages, cards, backlinks, homepages, feeds, sitemap: sm, llms: ll, shareImages: Object.values(og).some((u) => !u.includes('/site-')) ? 'rendered' : 'site card' });
