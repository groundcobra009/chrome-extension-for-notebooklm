// utils/clipboard.js — クリップボード書き込みユーティリティ

/**
 * テキストをクリップボードに書き込む
 * navigator.clipboard が失敗した場合は execCommand にフォールバック
 * @param {string} text
 * @returns {Promise<void>}
 */
async function writeToClipboard(text) {
  // 1. Clipboard API (推奨)
  if (navigator.clipboard && navigator.clipboard.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return;
    } catch (_) {
      // フォールバックへ
    }
  }

  // 2. execCommand フォールバック
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.style.position = 'fixed';
  textarea.style.left = '-9999px';
  textarea.style.top = '-9999px';
  document.body.appendChild(textarea);
  textarea.focus();
  textarea.select();
  const ok = document.execCommand('copy');
  document.body.removeChild(textarea);
  if (!ok) throw new Error('クリップボードへの書き込みに失敗しました。');
}
