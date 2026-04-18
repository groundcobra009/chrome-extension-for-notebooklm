// utils/formatter.js — 各ソース種別の構造化テキスト生成

function formatWebPage(data) {
  return data.url;
}

function formatYouTube(data) {
  return data.items.map(item => item.url).join('\n');
}

function formatNote(input) {
  return input.trim();
}

function formatSearch(data) {
  return data.items.map(item => item.url).join('\n');
}
