// parsers/search_parser.js — Google 検索結果スクレイピング
// DOM セレクタを外部化して変更に対応しやすくする

/**
 * Google 検索結果セレクタ設定
 * Google のアップデートでセレクタが変わった場合ここだけ修正する
 */
const SEARCH_SELECTORS = {
  // 検索クエリ
  query: ['input[name="q"]', 'textarea[name="q"]'],
  // 検索結果コンテナ
  resultContainers: ['div.g', '.MjjYud > div', 'div[data-hveid]'],
  // タイトル
  title: ['h3'],
  // リンク
  link: ['a[href]'],
  // スニペット
  snippet: ['.VwiC3b', '.yXK7lf', '[data-sncf]', '.IsZvec', '.lEBKkf'],
};

/**
 * 現在の Google 検索結果ページから結果を抽出する
 * (content_script 環境または executeScript で実行)
 * @returns {{ query: string, items: Array<{title: string, url: string, snippet: string}> }}
 */
function extractGoogleSearchContent() {
  // クエリ取得
  let query = '';
  for (const sel of SEARCH_SELECTORS.query) {
    const el = document.querySelector(sel);
    if (el && el.value) { query = el.value; break; }
  }

  // 検索結果取得
  let items = [];
  for (const containerSel of SEARCH_SELECTORS.resultContainers) {
    const containers = document.querySelectorAll(containerSel);
    if (containers.length === 0) continue;

    containers.forEach(container => {
      let titleText = '';
      for (const sel of SEARCH_SELECTORS.title) {
        const el = container.querySelector(sel);
        if (el) { titleText = el.textContent.trim(); break; }
      }
      if (!titleText) return;

      let linkUrl = '';
      for (const sel of SEARCH_SELECTORS.link) {
        const el = container.querySelector(sel);
        if (el && el.href && !el.href.startsWith('javascript')) {
          linkUrl = el.href;
          break;
        }
      }
      if (!linkUrl) return;

      let snippetText = '';
      for (const sel of SEARCH_SELECTORS.snippet) {
        const el = container.querySelector(sel);
        if (el) { snippetText = el.textContent.trim(); break; }
      }

      items.push({ title: titleText, url: linkUrl, snippet: snippetText });
    });

    if (items.length > 0) break;
  }

  return { query, items: items.slice(0, 20) };
}
