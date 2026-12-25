# Daily articles: how to write and publish them

This is the rule book for the scheduled agent that publishes three articles a day to
hexionnetworks.com (zh-TW at `/blog/`, English at `/en/blog/`, Japanese at `/ja/blog/`).
Pushing to `main` deploys the site through GitHub Pages, so everything pushed is public within minutes.

## 1. Pick today's three topics

The five topics rotate: **SEO, GEO, marketing, security, business**.

1. Read `tools/articles/log.json`. It lists every published article with its `topic`.
2. Choose the three topics whose most recent article is oldest. Break ties in the order SEO, GEO, marketing, security, business.
3. For each topic, pick one subject that is **not** already covered: compare against every `title` and `keywords` in the log. A new angle on an old subject is fine only if the title and search intent clearly differ.
4. Choose subjects a Taiwanese B2B buyer (SME owner, IT lead, marketing lead) would search for: questions, how-tos, checklists, comparisons, cost and planning guides.

| topic | `cat` | what it covers |
|---|---|---|
| SEO | `digital` | technical SEO, content SEO, local SEO, site structure, Search Console |
| GEO | `digital` | generative engine optimization: being cited by ChatGPT, Gemini, Perplexity, Google AI Overviews; structured data, llms.txt, entity clarity |
| marketing | `brand` | brand, positioning, content, B2B marketing channels, campaigns, budgets |
| security | `security` | practical cybersecurity for companies: threats, controls, compliance, incident response, firewalls / UTM / EDR concepts |
| business | `strategy` | business strategy, growth, pricing, digital transformation planning, operations |

## 2. Content rules (must follow)

- **No invented facts.** No made-up statistics, survey results, percentages, customers, case studies, quotes, awards or dates. Use a figure only if it is widely known and you name its public source in the sentence (e.g. a law, a standard, an official guideline). Otherwise write qualitatively. Examples with numbers must be clearly labelled as illustrative.
- **Hexion facts only as stated on the site.** Hexion Networks is an authorized LIONIC reseller in Taiwan (Kaohsiung) and offers EDR solutions and consulting. LIONIC specifications may only be quoted from `llms.txt` (taken from the official datasheets).
- **Prices:** the only price that may appear is `Pico-UTM 100 NT$ 12,500 起` (from NT$ 12,500). No other prices, discounts or quotes.
- **Do not claim:** purchasing-agent services; sales, shipping, offices or service in Japan; guaranteed rankings or results; that a product replaces or beats a named competitor.
- **Laws and standards:** name them correctly (e.g. 資通安全管理法, 個人資料保護法, ISO/IEC 27001, SEMI E187, NIST CSF). Do not state article numbers, fines or deadlines unless you are certain.
- **Useful, not filler.** Concrete steps, checklists, decision criteria and trade-offs. No keyword stuffing and no generic AI phrasing ("in today's fast-paced digital world").
- **Voice:** professional, plain, direct. zh-TW in Traditional Chinese with Taiwanese usage (資安, 網站, 客戶, 企業). The en and ja versions are natural rewrites for those readers, not word-for-word translations, with the same facts.

## 3. Shape of each article (per language)

- `title`: the question or promise a searcher types. en under ~55 characters.
- `short`: 2–6 word name for breadcrumbs and related cards.
- `desc`: meta description, en ≤ 160 characters, zh / ja ≤ 120 characters. Says what the reader gets.
- `keywords`: comma-separated, 5–8 terms, main keyword first.
- `tags`: 4–6 short tags.
- `tldr`: 2–3 sentences that directly answer the title (AI answer engines quote this).
- `read`: minutes to read (zh ~ 400 characters per minute).
- `sections`: 5–7 sections, each `{ "h": "...", "blocks": [...] }`. Headings phrased as the sub-questions a reader has. zh body 2,500–4,000 characters in total.
- At least one `table` or `ol` (steps) per article, and at least one checklist (`ul`).
- `faq`: 4–5 `[question, answer]` pairs, answers 1–3 sentences, self-contained.
- 2–4 internal links written as `[text](/path/)` (no language prefix; the builder adds `/en` or `/ja`). Only link pages that exist: `/blog/<slug>/` from the log, `/products/lionic/`, `/products/pico-utm-100/`, `/products/dual-ark-utm-16/`, `/products/tera-utm-12/`, `/products/lionfilter-200/`, `/products/edr/`, `/products/teamt5/`, `/products/cycraft/`, `/products/defender-xdr/`, `/services/`, `/services/seo/`, `/services/brand/`, `/services/strategy/`, `/services/digital/`, `/services/cybersecurity/`, `/services/ai/`, `/services/integrated/`, `/contact/`. All of them exist in zh, en and ja.
- The "related products and services" block under the FAQ is added by the builder from `tools/articles/links.mjs` (by category, or by slug in `BY_SLUG`). Do not write it in the batch.

Block types: `["p", "text"]`, `["ul", ["item", ...]]`, `["ol", [["step title", "step text"], ...]]`,
`["table", ["head", ...], [["row head", "cell", ...], ...]]`, `["note", "title", "text"]`.
Inline `**bold**` and `[link](/path/)` work inside any text.

## 4. Batch file

Write `tools/articles/batches/<YYYY-MM-DD>.json` (today's date in Asia/Taipei):

```json
{
  "date": "2026-12-11",
  "articles": [
    {
      "slug": "english-words-joined-by-hyphens",
      "cat": "digital",
      "topic": "SEO",
      "related": ["slug-from-log", "slug-from-log", "slug-from-log"],
      "cover": "<rect class=\"cv-card\" x=\"110\" y=\"40\" width=\"180\" height=\"120\" rx=\"6\"/><circle class=\"cv-acc\" cx=\"200\" cy=\"100\" r=\"12\"/>",
      "zh": { "title": "", "short": "", "desc": "", "keywords": "", "tags": [], "tldr": "", "read": 8, "sections": [], "faq": [] },
      "en": { "...": "same fields" },
      "ja": { "...": "same fields" }
    }
  ]
}
```

- `slug`: English, 3–6 words, describes the subject; must not exist yet.
- `related`: exactly 3 published slugs from the log, closest in subject.
- `cover`: a wordless SVG drawing inside a 400×200 box (no `<svg>` wrapper). Simple geometric shapes only (`rect`, `circle`, `ellipse`, `path`, `line`, `polygon`, `g`) with these classes: `cv-ln` (ink line), `cv-mu` (muted line), `cv-card` (paper card with ink border), `cv-soft` (soft fill), `cv-ink`, `cv-dot`, `cv-acc` (orange fill), `cv-accl` (orange line), `cv-accs` (pale orange), `cv-wh`, `cv-wf`, `cv-thick`, `cv-dash`. One orange element, the rest ink and paper; a simple metaphor for the subject. No text, no `style`, no images.

## 5. Build, check, publish

```bash
node tools/articles/build.mjs tools/articles/batches/<date>.json
node tools/articles/check.mjs
```

- `build.mjs` validates the batch first; fix the batch and run it again until it passes. It writes the article pages, blog list cards, the three newest-article cards on each homepage (`index.html`, `en/index.html`, `ja/index.html`, via `home-latest.mjs`), sitemap entries, llms.txt lines, covers, the RSS feeds (`feed.xml`, `en/feed.xml`, `ja/feed.xml`) and `log.json`. It also puts a card for each new article on the related panel of the three articles it names, so older article pages change too.
- `check.mjs` must report **0 errors**. Read every warning: each listed figure must have a named source in its sentence or be removed.
- If a build half-ran and you need to start over: `git checkout -- . && git clean -fd blog en/blog ja/blog brand_assets/og`.
- Then commit everything (pages, older articles that now link to the new ones, list pages, homepages, sitemap.xml, feeds, llms.txt, tools/articles/*, brand_assets/og/*) in one commit and push to `main`:

```bash
git add -A
git commit -m "Daily articles <date>: <three zh titles>"
git push origin main
```

If the push is rejected because `main` moved, `git pull --rebase origin main` and push again. Never force-push, never edit files outside the ones the builder touches.
