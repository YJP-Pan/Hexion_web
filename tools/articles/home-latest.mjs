// Keep the homepage "latest insights" cards (zh / en / ja) in step with the blog list:
// the three newest articles on each language's /blog/ page become the three homepage cards.
//   node tools/articles/home-latest.mjs        (build.mjs also runs this after every batch)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const R = path.resolve(HERE, '../..') + '/';
const LANGS = {
  '': { all: '查看全部文章' },
  'en/': { all: 'View All Articles' },
  'ja/': { all: '記事をすべて見る' },
};
const DELAY = ['', 'transition-delay:.08s;', 'transition-delay:.16s;'];

export function updateHomeLatest(n = 3) {
  let updated = 0;
  for (const [pre, L] of Object.entries(LANGS)) {
    const list = fs.readFileSync(`${R}${pre}blog/index.html`, 'utf8');
    const cards = [];
    for (const m of list.matchAll(/<a href="(\/(?:en\/|ja\/)?blog\/[a-z0-9-]+\/)"[^>]*class="ins-card[^"]*"[^>]*>([^]*?)<\/a>/g)) {
      if (cards.some((c) => c.href === m[1])) continue;
      cards.push({ href: m[1], inner: m[2].trim() });
      if (cards.length === n) break;
    }
    if (cards.length < n) throw new Error(`${pre}blog/index.html: found only ${cards.length} article cards`);

    const homePath = `${R}${pre}index.html`;
    let home = fs.readFileSync(homePath, 'utf8');
    const grid = /(<section class="insights-sec[^"]*">[^]*?<div class="insights-grid">)[^]*?(\n  <\/div>\n\n  <div style="margin-top:2rem" class="reveal">)/;
    if (!grid.test(home)) throw new Error(`${pre}index.html: insights grid not found`);
    const html = cards.map((c, i) => {
      const inner = c.inner.replace(/class="ins-title[^"]*"/, i === 0 ? 'class="ins-title lg"' : 'class="ins-title"');
      return `\n\n    <a href="${c.href}" class="ins-card reveal" style="${DELAY[i] || ''}text-decoration:none;display:block">\n      ${inner}\n    </a>`;
    }).join('') + '\n';
    home = home.replace(grid, (m, a, b) => a + html + b);
    // the button under the cards opens the full list, since the cards now cover every category
    home = home.replace(/(<section class="insights-sec[^]*?<a href=")[^"]*(" class="btn btn-ghost">)[^<]*(<\/a>)/, `$1/${pre}blog/$2${L.all}$3`);
    fs.writeFileSync(homePath, home);
    updated++;
  }
  return updated;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  console.log({ homepages: updateHomeLatest() });
}
