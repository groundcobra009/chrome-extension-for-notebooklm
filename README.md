# NotebookLM Helper

> YouTube・Google検索・ウェブページのURLをワンクリックで収集し、NotebookLMへ一括登録するChrome拡張

---

## 概要

**NotebookLM Helper** は、情報収集の手間を徹底的に省くためのChrome拡張です。

YouTube検索結果の動画URL・Google検索結果のURL・閲覧中のページURLを自動で収集し、クリップボードにコピーするだけで [NotebookLM](https://notebooklm.google.com) に一括登録できます。

---

## 機能

| タブ | 機能 |
|------|------|
| **ウェブページ** | 現在閲覧中のページURLを取得 |
| **YouTube** | YouTube検索結果ページを自動スクロールして動画URLを一括収集 |
| **ノート** | 自由記述テキストをそのままコピー |
| **検索** | Google検索結果ページのURLを一覧取得 |

---

## インストール

### 方法1: ソースコードから読み込む（開発者向け）

```bash
git clone https://github.com/groundcobra009/chrome-extension-for-notebooklm.git
```

1. Chrome を開き `chrome://extensions` にアクセス
2. 右上の **「デベロッパーモード」** をオン
3. **「パッケージ化されていない拡張機能を読み込む」** をクリック
4. クローンしたフォルダ `chrome-extension-for-notebooklm` を選択

### 方法2: ZIPからインストール

1. [Releases](https://github.com/groundcobra009/chrome-extension-for-notebooklm/releases) からZIPをダウンロード
2. 解凍して上記の手順3〜4を実施

---

## 使い方

### YouTube 動画URLを一括収集

1. YouTube で調べたいキーワードを検索
2. ツールバーのアイコンをクリックしてポップアップを開く
3. **「YouTube」** タブ → **「動画一覧を取得」** をクリック
4. ページが自動スクロールされ、表示されたすべての動画URLを収集（最大約10秒）
5. **「クリップボードにコピー」** をクリック
6. [NotebookLM](https://notebooklm.google.com) を開き、「ソースを追加」→「URL」欄に貼り付けて登録

```
例: 「claude code」で検索 → 80件以上の動画URLを10秒で収集
```

### Google 検索結果URLを一括収集

1. Google で調べたいキーワードを検索
2. ポップアップを開き **「検索」** タブ → **「検索結果を取得」**
3. 表示されている検索結果のURLを一覧取得
4. クリップボードにコピー → NotebookLM へ貼り付け

### 閲覧中のページURLを取得

1. 任意のページを開く
2. ポップアップ → **「ウェブページ」** タブ → **「ページを取得」**
3. そのページのURLをコピー → NotebookLM へ

### テキストメモをノートとして追加

1. ポップアップ → **「ノート」** タブ
2. 自由にテキストを入力
3. 「整形してプレビュー」→「クリップボードにコピー」
4. NotebookLM のノート欄に貼り付け

---

## 推奨ワークフロー

```
【収集】
Google検索 ──→ 検索タブで一括URL収集
YouTube検索 ──→ YouTubeタブで動画URL一括収集
個別記事 ────→ ウェブページタブでURL取得

        ↓ NotebookLM に貼り付け

【整理】
NotebookLM がソースを自動解析・要約

        ↓

【思考】
AI チャットで横断的に質問・深掘り
ノートタブで仮説・気づきを随時追加

        ↓

【アウトプット】
レポート・まとめ・FAQを自動生成
```

---

## ファイル構成

```
chrome-extension-for-notebooklm/
├── manifest.json              # Manifest V3
├── popup.html                 # ポップアップ UI
├── popup.js                   # メインロジック
├── popup.css                  # スタイル
├── content_script.js          # DOM解析（全ページ注入）
├── service_worker.js          # バックグラウンド処理
├── parsers/
│   ├── webpage_parser.js      # ウェブページ本文抽出
│   ├── youtube_parser.js      # YouTube情報取得
│   ├── note_parser.js         # ノート整形
│   └── search_parser.js       # Google検索スクレイピング
├── utils/
│   ├── formatter.js           # 出力テキスト整形
│   └── clipboard.js           # クリップボード書き込み
└── icons/
    ├── icon16.png
    ├── icon48.png
    └── icon128.png
```

---

## 権限について

| 権限 | 用途 |
|------|------|
| `activeTab` | 現在のタブのURLとDOM取得 |
| `scripting` | ページへのスクリプト注入 |
| `clipboardWrite` | クリップボードへのコピー |
| `storage` | 設定の保存 |

---

## 注意事項

- **YouTube**: 検索結果ページ（`youtube.com/results?search_query=...`）を開いた状態で使用してください
- **Google検索**: 検索結果ページ（`google.com/search?q=...`）を開いた状態で使用してください
- Google・YouTubeのDOM構造変更により、セレクタが動作しなくなる場合があります。その際はIssueでご報告ください

---

## 今後の予定

- [ ] 収集URLの重複除去
- [ ] 収集履歴のローカル保存
- [ ] NotebookLM API連携（API公開後）
- [ ] Chrome Web Store への公開

---

## ライセンス

MIT License

---

## 作者

[@groundcobra009](https://github.com/groundcobra009)
