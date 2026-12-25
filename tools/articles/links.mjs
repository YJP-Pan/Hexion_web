// "Related products and services" block shown under the FAQ of every article (zh / en / ja).
// One list of links per article (BY_SLUG) or per category (BY_CAT), so an article always leads
// to the pages that sell what it explains, and those pages get internal links.
//   node tools/articles/links.mjs        rewrites the block in every published article (safe to repeat)
// build.mjs uses nextBlock() for new articles and backlink() to add them to older articles.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { cover } from './covers.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const R = path.resolve(HERE, '../..') + '/';
const PRE = { zh: '', en: '/en', ja: '/ja' };

// page: [zh name, zh note, en name, en note, ja name, ja note]
const PAGES = {
  '/products/lionic/': ['LIONIC 防火牆', 'Pico、Ark、Tera、LionFilter 四款型號與報價', 'LIONIC firewalls', 'Pico, Ark, Tera and LionFilter compared', 'LIONIC ファイアウォール', 'Pico、Ark、Tera、LionFilter の 4 機種を比較'],
  '/products/pico-utm-100/': ['Pico-UTM 100', '小型辦公室與門市的 UTM 防火牆', 'Pico-UTM 100', 'UTM firewall for small offices and shops', 'Pico-UTM 100', '小規模オフィス・店舗向けの UTM'],
  '/products/dual-ark-utm-16/': ['Ark-UTM 16', '支援 HA、SSL/TLS 檢測與 VLAN 的企業防火牆', 'Ark-UTM 16', 'Enterprise firewall with HA, SSL/TLS inspection and VLAN', 'Ark-UTM 16', 'HA、SSL/TLS 検査、VLAN 対応の企業向け UTM'],
  '/products/tera-utm-12/': ['Tera-UTM 12', '檢測 Modbus、DNP3 的工業防火牆', 'Tera-UTM 12', 'Industrial firewall that inspects Modbus and DNP3', 'Tera-UTM 12', 'Modbus、DNP3 を検査する産業用ファイアウォール'],
  '/products/edr/': ['EDR 方案比較', 'TeamT5、CyCraft、Endblock 差在哪裡', 'EDR comparison', 'How TeamT5, CyCraft and Endblock differ', 'EDR の比較', 'TeamT5、CyCraft、Endblock の違い'],
  '/products/teamt5/': ['TeamT5', '亞太 APT 威脅情資與勒索軟體防護', 'TeamT5', 'Asia-Pacific APT intelligence and ransomware protection', 'TeamT5', 'アジア太平洋の APT 情報とランサムウェア対策'],
  '/products/cycraft/': ['奧義智慧 CyCraft', 'XCockpit：端點、身分與外部攻擊面管理', 'CyCraft', 'XCockpit for endpoint, identity and external attack surface', 'CyCraft', 'XCockpit によるエンドポイント・ID・外部公開資産の管理'],
  '/products/defender-xdr/': ['Microsoft Defender XDR', '功能、適用授權與導入步驟', 'Microsoft Defender XDR', 'Features, licensing and rollout steps', 'Microsoft Defender XDR', '機能、ライセンス、導入の進め方'],
  '/services/cybersecurity/': ['企業資安顧問', '資安評估、零信任與 SEMI E187 合規', 'Cybersecurity consulting', 'Assessments, zero trust and SEMI E187', 'セキュリティコンサルティング', '診断、ゼロトラスト、SEMI E187 対応'],
  '/services/brand/': ['品牌顧問服務', '定位、訊息架構、視覺識別與品牌重塑', 'Brand consulting', 'Positioning, messaging, identity and rebranding', 'ブランドコンサルティング', 'ポジショニング、メッセージ、リブランディング'],
  '/services/seo/': ['SEO／GEO 搜尋優化', '網站健檢、內容規劃與 AI 能見度', 'SEO & GEO services', 'Site audits, content planning and AI visibility', 'SEO・GEO 対策', 'サイト診断、コンテンツ設計、AI での見え方'],
  '/services/strategy/': ['商業策略顧問', '市場定位、競爭策略與營收模型', 'Business strategy consulting', 'Positioning, competitive strategy and revenue models', 'ビジネス戦略コンサルティング', '市場での位置づけ、競争戦略、収益モデル'],
  '/services/digital/': ['數位轉型顧問', 'IT 架構、雲端遷移與流程數位化', 'Digital transformation consulting', 'IT architecture, cloud migration and process digitization', 'DX コンサルティング', 'IT アーキテクチャ、クラウド移行、業務のデジタル化'],
  '/services/ai/': ['AI 與數據顧問', '數據策略、AI 導入與營運優化', 'AI and data consulting', 'Data strategy and AI adoption', 'AI・データ活用支援', 'データ戦略と AI 導入'],
  '/services/integrated/': ['整合顧問與落地', '從策略規劃到專案執行', 'Integrated consulting', 'From strategy to delivery', '統合コンサルティング', '戦略から実行まで'],
};
const S = '/services/', P = '/products/';
const BY_CAT = {
  security: [P + 'edr/', P + 'lionic/', P + 'defender-xdr/', S + 'cybersecurity/'],
  brand: [S + 'brand/', S + 'strategy/', S + 'seo/', S + 'integrated/'],
  digital: [S + 'seo/', S + 'digital/', S + 'brand/', S + 'ai/'],
  strategy: [S + 'strategy/', S + 'digital/', S + 'ai/', S + 'integrated/'],
};
const BY_SLUG = {
  'ransomware-defense': [P + 'edr/', P + 'teamt5/', P + 'lionic/', S + 'cybersecurity/'],
  'social-engineering-attacks': [P + 'defender-xdr/', P + 'edr/', P + 'pico-utm-100/', S + 'cybersecurity/'],
  'mfa-identity-security': [P + 'cycraft/', P + 'defender-xdr/', P + 'edr/', S + 'cybersecurity/'],
  'zero-trust-implementation': [P + 'lionic/', P + 'defender-xdr/', P + 'cycraft/', S + 'cybersecurity/'],
  'supply-chain-security': [P + 'cycraft/', P + 'teamt5/', P + 'edr/', S + 'cybersecurity/'],
  'cybersecurity-trends-2026': [P + 'teamt5/', P + 'edr/', P + 'lionic/', S + 'cybersecurity/'],
  'cloud-security-misconfigurations': [P + 'cycraft/', P + 'defender-xdr/', S + 'cybersecurity/', S + 'digital/'],
  'generative-ai-usage-policy': [P + 'defender-xdr/', P + 'edr/', S + 'cybersecurity/', S + 'ai/'],
  'incident-response-first-24-hours': [P + 'edr/', P + 'cycraft/', P + 'lionic/', S + 'cybersecurity/'],
  'iot-security-challenges': [P + 'dual-ark-utm-16/', P + 'tera-utm-12/', P + 'lionic/', S + 'cybersecurity/'],
  'ot-ics-security-guide': [P + 'tera-utm-12/', P + 'lionic/', P + 'edr/', S + 'cybersecurity/'],
  'semi-e187-compliance': [P + 'tera-utm-12/', P + 'edr/', P + 'lionic/', S + 'cybersecurity/'],
  'generative-engine-optimization-brand': [S + 'seo/', S + 'brand/', S + 'digital/', S + 'ai/'],
  'local-seo-google-business-profile': [S + 'seo/', S + 'brand/', S + 'digital/', S + 'strategy/'],
  'b2b-website-conversion': [S + 'seo/', S + 'brand/', S + 'strategy/', S + 'digital/'],
  'website-redesign-checklist': [S + 'seo/', S + 'digital/', S + 'brand/', S + 'integrated/'],
  'b2b-content-marketing-strategy': [S + 'seo/', S + 'brand/', S + 'strategy/', S + 'integrated/'],
  'taiwan-brand-digital-transformation': [S + 'digital/', S + 'brand/', S + 'seo/', S + 'strategy/'],
};
const HEAD = {
  zh: ['相關產品與服務', '相關服務'],
  en: ['Related products and services', 'Related services'],
  ja: ['関連する製品・サービス', '関連サービス'],
};
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export function nextBlock(code, slug, cat) {
  const list = BY_SLUG[slug] || BY_CAT[cat] || BY_CAT.brand;
  const at = { zh: 0, en: 2, ja: 4 }[code];
  const head = HEAD[code][list.some((p) => p.startsWith(P)) ? 0 : 1];
  const items = list.map((p) => `    <li><a href="${PRE[code]}${p}">${esc(PAGES[p][at])}</a><span>${esc(PAGES[p][at + 1])}</span></li>`).join('\n');
  return `<section class="article-next" aria-labelledby="next">\n    <h2 id="next">${head}</h2>\n    <ul class="link-list">\n${items}\n    </ul>\n  </section>`;
}

const pageOf = (code, slug) => `${R}${PRE[code] ? PRE[code].slice(1) + '/' : ''}blog/${slug}/index.html`;
const slugsOf = (code) => { const d = path.dirname(path.dirname(pageOf(code, 'x'))); return fs.readdirSync(d).filter((s) => fs.existsSync(`${d}/${s}/index.html`)); };
const relatedOf = (html) => { const i = html.indexOf('<aside class="article-related"'); return i < 0 ? [] : [...html.slice(i, html.indexOf('</aside>', i)).matchAll(/\/blog\/([a-z0-9-]+)\/" class="article-related-card"/g)].map((m) => m[1]); };

// Put a new article on the related panel of each article it names, so it starts with internal links.
// The panel keeps its size (4): the card that leaves is the one whose article has the most links already.
export function backlink(code, slug, related, title, size = 4) {
  const count = {};
  for (const s of slugsOf(code)) for (const r of relatedOf(fs.readFileSync(pageOf(code, s), 'utf8'))) count[r] = (count[r] || 0) + 1;
  let n = 0;
  for (const target of related) {
    const file = pageOf(code, target);
    if (target === slug || !fs.existsSync(file)) continue;
    let h = fs.readFileSync(file, 'utf8');
    const list = relatedOf(h);
    if (!list.length || list.includes(slug)) continue;
    if (list.length >= size) {
      const out = list.reduce((a, b) => ((count[b] || 0) >= (count[a] || 0) ? b : a));
      if ((count[out] || 0) <= 2) continue; // never leave an older article without links
      h = h.replace(new RegExp(`\\s*<a href="[^"]*/blog/${out}/" class="article-related-card">[^]*?</a>`), '');
      count[out] -= 1;
    }
    const card = `<a href="${PRE[code]}/blog/${slug}/" class="article-related-card"><span class="article-related-art">${cover(slug, 400, 200)}</span><span class="article-related-title">${title}</span></a>`;
    h = h.replace(/(<div class="article-related-grid">\s*?\n)/, (m) => `${m}    ${card}\n`);
    fs.writeFileSync(file, h, 'utf8');
    n++;
  }
  return n;
}

export function writeNextBlocks() {
  const log = JSON.parse(fs.readFileSync(path.join(HERE, 'log.json'), 'utf8'));
  let n = 0;
  for (const code of Object.keys(PRE)) for (const slug of slugsOf(code)) {
    const file = pageOf(code, slug), h = fs.readFileSync(file, 'utf8');
    const entry = log.find((e) => e.slug === slug);
    const block = nextBlock(code, slug, entry && entry.cat);
    let out = h.replace(/\s*<section class="article-next"[^]*?<\/section>/, '');
    const i = out.search(/<section class="article-faq/);
    if (i < 0) throw new Error(`${code}/${slug}: no FAQ section`);
    const end = out.indexOf('</section>', i) + '</section>'.length;
    out = `${out.slice(0, end)}\n  ${block}${out.slice(end)}`;
    if (out !== h) { fs.writeFileSync(file, out, 'utf8'); n++; }
  }
  return n;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) console.log({ updated: writeNextBlocks() });
