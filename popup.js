// popup.js — ポップアップのメインロジック

document.addEventListener('DOMContentLoaded', async () => {
  // タブ切替
  const tabBtns = document.querySelectorAll('.tab-btn');
  const tabPanels = document.querySelectorAll('.tab-panel');

  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.tab;
      tabBtns.forEach(b => b.classList.remove('active'));
      tabPanels.forEach(p => p.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById(`tab-${target}`).classList.add('active');
      hideError();
    });
  });

  // === ウェブページ ===
  document.getElementById('btn-extract-webpage').addEventListener('click', async () => {
    showLoading();
    hideError();
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      const results = await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: extractWebPageContent,
      });
      const data = results[0].result;
      if (!data) throw new Error('ページ内容を取得できませんでした。');
      const text = formatWebPage(data);
      showPreview('webpage', text);
    } catch (e) {
      showError(e.message);
    } finally {
      hideLoading();
    }
  });

  document.getElementById('btn-copy-webpage').addEventListener('click', () => {
    copyToClipboard('webpage');
  });

  // === YouTube ===
  document.getElementById('btn-extract-youtube').addEventListener('click', async () => {
    showLoading('スクロール読み込み中... (最大10秒)');
    hideError();
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      const url = tab.url || '';
      if (!url.includes('youtube.com')) {
        throw new Error('YouTube のページを開いてください。');
      }
      const results = await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: extractYouTubeSearchResults,
      });
      const data = results[0].result;
      if (!data || data.items.length === 0) {
        throw new Error('動画一覧を取得できませんでした。YouTube の検索結果ページを開いてください。');
      }
      const text = formatYouTube(data);
      showPreview('youtube', text);
    } catch (e) {
      showError(e.message);
    } finally {
      hideLoading();
    }
  });

  document.getElementById('btn-copy-youtube').addEventListener('click', () => {
    copyToClipboard('youtube');
  });

  // === note.com ===
  document.getElementById('btn-extract-note').addEventListener('click', async () => {
    showLoading();
    hideError();
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      const url = tab.url || '';
      if (!url.includes('note.com')) {
        throw new Error('note.com のページを開いてください。');
      }
      const results = await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: extractNoteSearchResults,
      });
      const data = results[0].result;
      if (!data || data.items.length === 0) {
        throw new Error('記事一覧を取得できませんでした。note.com の検索結果ページを開いてください。');
      }
      const text = formatNote(data);
      showPreview('note', text);
    } catch (e) {
      showError(e.message);
    } finally {
      hideLoading();
    }
  });

  document.getElementById('btn-copy-note').addEventListener('click', () => {
    copyToClipboard('note');
  });

  // === 検索 ===
  document.getElementById('btn-extract-search').addEventListener('click', async () => {
    showLoading();
    hideError();
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (!tab.url || !tab.url.includes('google.com/search')) {
        throw new Error('Google 検索結果ページを開いてください。');
      }
      const results = await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: extractGoogleSearchContent,
      });
      const data = results[0].result;
      if (!data || !data.items || data.items.length === 0) {
        throw new Error('検索結果を取得できませんでした。');
      }
      const text = formatSearch(data);
      showPreview('search', text);
    } catch (e) {
      showError(e.message);
    } finally {
      hideLoading();
    }
  });

  document.getElementById('btn-copy-search').addEventListener('click', () => {
    copyToClipboard('search');
  });
});

// -------- ヘルパー関数 --------

function showPreview(tab, text) {
  const previewEl = document.getElementById(`preview-${tab}`);
  const textEl = document.getElementById(`text-${tab}`);
  textEl.value = text;
  previewEl.style.display = 'flex';
}

function showLoading(msg = '取得中...') {
  const el = document.getElementById('loading');
  el.querySelector('span').textContent = msg;
  el.style.display = 'flex';
}

function hideLoading() {
  document.getElementById('loading').style.display = 'none';
}

function showError(msg) {
  const el = document.getElementById('error-msg');
  el.textContent = msg;
  el.style.display = 'block';
}

function hideError() {
  document.getElementById('error-msg').style.display = 'none';
}

function showToast(msg = 'クリップボードにコピーしました！') {
  const toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2500);
}

async function copyToClipboard(tab) {
  const textEl = document.getElementById(`text-${tab}`);
  const text = textEl.value;
  if (!text) return;
  try {
    await writeToClipboard(text);
    showToast();
  } catch (e) {
    showError('クリップボードへのコピーに失敗しました: ' + e.message);
  }
}

// -------- executeScript 注入関数 --------

function extractWebPageContent() {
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

async function extractYouTubeSearchResults() {
  // 検索クエリ取得
  const queryEl = document.querySelector('input#search');
  const query = queryEl ? queryEl.value.trim() : document.title;

  function collectItems() {
    const seen = new Set();
    const items = [];
    const renderers = document.querySelectorAll('ytd-video-renderer, ytd-compact-video-renderer');
    renderers.forEach(el => {
      const titleEl = el.querySelector('#video-title');
      if (!titleEl) return;
      const title = titleEl.textContent.trim();
      const href = titleEl.getAttribute('href') || '';
      if (!href) return;
      const url = href.startsWith('http') ? href : 'https://www.youtube.com' + href;
      if (seen.has(url)) return;
      seen.add(url);
      const channelEl = el.querySelector('#channel-name a, .ytd-channel-name a');
      const channel = channelEl ? channelEl.textContent.trim() : '';
      items.push({ title, url, channel });
    });
    return items;
  }

  // スクロールして追加読み込みを促す (最大10回 × 1秒待機)
  const wait = ms => new Promise(r => setTimeout(r, ms));
  let prevCount = 0;
  for (let i = 0; i < 10; i++) {
    window.scrollTo(0, document.body.scrollHeight);
    await wait(1000);
    const current = collectItems().length;
    // 2回連続で増えなければ終了
    if (current === prevCount && i > 0) break;
    prevCount = current;
  }
  // スクロール位置を先頭に戻す
  window.scrollTo(0, 0);

  return { query, items: collectItems() };
}

function extractNoteSearchResults() {
  const items = [];
  const seen = new Set();

  // note.com 記事カードのリンクを取得
  // 記事URL は /n/ または /@username/ から始まるパス
  const links = document.querySelectorAll('a[href]');
  links.forEach(a => {
    const href = a.getAttribute('href') || '';
    const url = href.startsWith('http') ? href : 'https://note.com' + href;
    // 記事URLパターン: note.com/*/n/* または note.com/n/*
    if (!/note\.com\/.+\/n\//.test(url) && !/note\.com\/n\//.test(url)) return;
    if (seen.has(url)) return;
    seen.add(url);
    items.push({ url });
  });

  return { items };
}

function extractGoogleSearchContent() {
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
