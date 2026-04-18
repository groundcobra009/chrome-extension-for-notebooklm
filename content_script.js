// content_script.js — 全ページに注入されるスクリプト
// popup.js の chrome.scripting.executeScript で直接関数を注入するため、
// このファイルはメッセージリスナーのみ保持する（将来の拡張用）

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'extractWebPage') {
    const result = extractWebPage();
    sendResponse(result);
    return true;
  }
  if (message.action === 'extractGoogleSearch') {
    const result = extractGoogleSearch();
    sendResponse(result);
    return true;
  }
});

function extractWebPage() {
  const title = document.title || '';
  const url = location.href || '';
  const metaDesc = document.querySelector('meta[name="description"]')?.content || '';

  let body = '';
  const candidates = ['article', 'main', '[role="main"]', '.post-content', '.entry-content', 'body'];
  for (const sel of candidates) {
    const el = document.querySelector(sel);
    if (el) {
      const clone = el.cloneNode(true);
      clone.querySelectorAll('script, style, nav, header, footer, aside, iframe, noscript').forEach(n => n.remove());
      body = clone.innerText || clone.textContent || '';
      body = body.replace(/\s{3,}/g, '\n\n').trim();
      if (body.length > 100) break;
    }
  }

  return { title, url, metaDesc, body: body.substring(0, 8000) };
}

function extractGoogleSearch() {
  const queryEl = document.querySelector('input[name="q"], textarea[name="q"]');
  const query = queryEl ? queryEl.value : '';

  const selectors = ['div.g', 'div[data-hveid]', '.MjjYud > div'];
  let items = [];

  for (const sel of selectors) {
    const elements = document.querySelectorAll(sel);
    if (elements.length > 0) {
      elements.forEach(el => {
        const titleEl = el.querySelector('h3');
        const linkEl = el.querySelector('a[href]');
        const snippetEl = el.querySelector('.VwiC3b, .yXK7lf, [data-sncf], .IsZvec');
        if (titleEl && linkEl) {
          items.push({
            title: titleEl.textContent.trim(),
            url: linkEl.href,
            snippet: snippetEl ? snippetEl.textContent.trim() : '',
          });
        }
      });
      if (items.length > 0) break;
    }
  }

  return { query, items: items.slice(0, 20) };
}
