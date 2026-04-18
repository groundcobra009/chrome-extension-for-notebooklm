// parsers/youtube_parser.js — YouTube 動画情報・字幕取得

/**
 * URL から videoId を抽出する
 * @param {string} url
 * @returns {string|null}
 */
function extractVideoId(url) {
  try {
    const u = new URL(url);
    // 通常URL: youtube.com/watch?v=...
    if (u.hostname.includes('youtube.com')) {
      return u.searchParams.get('v');
    }
    // 短縮URL: youtu.be/<id>
    if (u.hostname === 'youtu.be') {
      return u.pathname.slice(1);
    }
  } catch (_) {}
  return null;
}

/**
 * YouTube Data API v3 で動画情報と字幕を取得する
 * @param {string} videoId
 * @param {string} apiKey
 * @returns {Promise<Object>}
 */
async function fetchYouTubeData(videoId, apiKey) {
  // 1. 動画メタデータ取得
  const videoRes = await fetch(
    `https://www.googleapis.com/youtube/v3/videos?part=snippet&id=${videoId}&key=${apiKey}`
  );
  if (!videoRes.ok) {
    const err = await videoRes.json().catch(() => ({}));
    throw new Error(`YouTube API エラー: ${err?.error?.message || videoRes.status}`);
  }
  const videoData = await videoRes.json();
  const snippet = videoData.items?.[0]?.snippet;
  if (!snippet) throw new Error('動画情報が見つかりませんでした。');

  const result = {
    videoId,
    title: snippet.title || '',
    channelTitle: snippet.channelTitle || '',
    publishedAt: snippet.publishedAt || '',
    description: snippet.description || '',
    url: `https://www.youtube.com/watch?v=${videoId}`,
    captions: '',
  };

  // 2. 字幕取得 (timedtext エンドポイント経由、APIキー不要)
  try {
    result.captions = await fetchCaptions(videoId);
  } catch (_) {
    result.captions = '';
  }

  return result;
}

/**
 * YouTube の timedtext API から字幕テキストを取得する
 * @param {string} videoId
 * @returns {Promise<string>}
 */
async function fetchCaptions(videoId) {
  // 字幕リスト取得 (言語: ja → en → 最初のトラック)
  const langs = ['ja', 'en', ''];
  for (const lang of langs) {
    const langParam = lang ? `&lang=${lang}` : '';
    const url = `https://www.youtube.com/api/timedtext?v=${videoId}&fmt=json3${langParam}`;
    try {
      const res = await fetch(url);
      if (!res.ok) continue;
      const data = await res.json();
      const events = data.events || [];
      const text = events
        .filter(e => e.segs)
        .map(e => e.segs.map(s => s.utf8 || '').join(''))
        .join(' ')
        .replace(/\s+/g, ' ')
        .trim();
      if (text.length > 0) return text;
    } catch (_) {
      continue;
    }
  }

  // フォールバック: XML 形式
  try {
    const res = await fetch(`https://www.youtube.com/api/timedtext?v=${videoId}&lang=ja`);
    if (res.ok) {
      const xml = await res.text();
      const parser = new DOMParser();
      const doc = parser.parseFromString(xml, 'text/xml');
      const texts = Array.from(doc.querySelectorAll('text'))
        .map(el => el.textContent)
        .join(' ')
        .replace(/\s+/g, ' ')
        .trim();
      if (texts.length > 0) return texts;
    }
  } catch (_) {}

  return '';
}
