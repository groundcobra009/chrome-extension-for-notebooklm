// parsers/note_parser.js — ユーザーノートの処理

/**
 * ノート入力テキストをフォーマッタ用オブジェクトへ変換する
 * @param {string} input
 * @returns {{ content: string, timestamp: string }}
 */
function parseNote(input) {
  return {
    content: input.trim(),
    timestamp: new Date().toLocaleString('ja-JP', {
      year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit',
    }),
  };
}
