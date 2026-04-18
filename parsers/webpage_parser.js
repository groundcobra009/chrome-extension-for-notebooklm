// parsers/webpage_parser.js — ウェブページ本文抽出ロジック
// (content_script.js / popup.js の executeScript 経由で呼ばれる関数の定義置き場)
// このファイルは直接 DOM にアクセスする関数をまとめる。

/**
 * 現在のページから本文を抽出する
 * (content_script 環境または executeScript で実行)
 * @returns {{ title: string, url: string, metaDesc: string, body: string }}
 */
function extractWebPageContent() {
  const title = document.title || '';
  const url = location.href || '';
  const metaDesc = document.querySelector('meta[name="description"]')?.content || '';

  let body = '';
  const candidates = [
    'article',
    'main',
    '[role="main"]',
    '.post-content',
    '.entry-content',
    '.article-body',
    '#content',
    'body',
  ];

  for (const sel of candidates) {
    const el = document.querySelector(sel);
    if (!el) continue;
    const clone = el.cloneNode(true);
    clone.querySelectorAll(
      'script, style, nav, header, footer, aside, iframe, noscript, .ad, [aria-hidden="true"]'
    ).forEach(n => n.remove());
    const raw = clone.innerText || clone.textContent || '';
    body = raw.replace(/[ \t]{2,}/g, ' ').replace(/\n{3,}/g, '\n\n').trim();
    if (body.length > 200) break;
  }

  return { title, url, metaDesc, body: body.substring(0, 8000) };
}
