// service_worker.js — Manifest V3 バックグラウンド処理

// インストール時の初期化
chrome.runtime.onInstalled.addListener(async () => {
  const { youtubeApiKey } = await chrome.storage.sync.get('youtubeApiKey');
  if (!youtubeApiKey) {
    // 初回インストール時: キー未設定を記録
    await chrome.storage.sync.set({ youtubeApiKey: '' });
  }
  console.log('NotebookLM Helper: インストール完了');
});

// ストレージ読み書きヘルパー
async function getStorageValue(key) {
  return new Promise(resolve => {
    chrome.storage.sync.get(key, result => resolve(result[key]));
  });
}

async function setStorageValue(key, value) {
  return new Promise(resolve => {
    chrome.storage.sync.set({ [key]: value }, resolve);
  });
}

// メッセージリスナー（popup.js からの要求に応答）
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'getApiKey') {
    getStorageValue('youtubeApiKey').then(key => sendResponse({ key: key || '' }));
    return true;
  }
  if (message.action === 'setApiKey') {
    setStorageValue('youtubeApiKey', message.key).then(() => sendResponse({ ok: true }));
    return true;
  }
});
