# e-Gov MCP with Apps SDK

日本のe-Gov法令データベースAPIにアクセスできるMCPサーバーに、OpenAI Apps SDKを統合したプロジェクトです。ChatGPTで美しいUIを使って法令を検索・閲覧できます。

## 🎯 主な機能

- 🔍 **法令検索** - キーワードで日本の法令を検索（法人税法、消費税法など）
- 📄 **条文表示** - 特定の条や項を見やすいUIで表示
- 🎨 **リッチUI** - React + Tailwind CSSで構築された美しいウィジェット
- 🌐 **ChatGPT連携** - Apps SDKによるシームレスなChatGPT統合

## 📋 前提条件

- **Node.js 18以上** - [nodejs.org](https://nodejs.org/)からインストール
- **npm** - Node.jsに同梱されています
- **ngrok** (オプション) - ローカルサーバーを外部公開する場合 [ngrok.com](https://ngrok.com/)

## 🚀 クイックスタート（非エンジニア向け）

### ステップ1: プロジェクトのセットアップ

```bash
# 1. プロジェクトフォルダに移動
cd /Users/hiroshimago/Documents/MCP-folder/e-gov-mcp-apps-sdk

# 2. 依存関係をインストール
npm install

# 3. UIコンポーネントをビルド
npm run build

# ※ または、UIだけ先にビルドする場合
# npm run build:ui
```

### ステップ2: サーバーを起動

#### オプションA: 本番モード

```bash
npm start
```

サーバーが `http://localhost:8000` で起動します。

#### オプションB: 開発モード（2つのターミナルが必要）

**ターミナル1 - UIの開発サーバー:**
```bash
npm run serve
# または
npm run dev
```

**ターミナル2 - MCPサーバー:**
```bash
npm run dev:server
```

### ステップ3: ngrokで外部公開（ChatGPTで使う場合）

ChatGPTから使うには、ローカルサーバーをインターネットに公開する必要があります。

#### 3-1. ngrokのインストール

1. [ngrok.com](https://ngrok.com/)にアクセス
2. アカウントを作成（無料）
3. お使いのOSに対応したngrokをダウンロード
4. ダウンロードしたファイルを解凍
5. ターミナルから使えるように設定：

**macOS/Linux:**
```bash
# 解凍したngrokをPATHに追加
sudo mv ngrok /usr/local/bin/
```

**Windows:**
- ngrok.exeをダウンロード
- 任意のフォルダに配置
- システム環境変数のPATHに追加

#### 3-2. ngrokの認証設定

ngrokのダッシュボードから認証トークンを取得して設定：

```bash
ngrok config add-authtoken YOUR_AUTH_TOKEN_HERE
```

#### 3-3. ngrokでサーバーを公開

別のターミナルウィンドウで：

```bash
ngrok http 8000
```

以下のような出力が表示されます：

```
Session Status                online
Account                       あなたの名前 (Plan: Free)
Version                       3.x.x
Region                        Japan (jp)
Latency                       -
Web Interface                 http://127.0.0.1:4040
Forwarding                    https://abc123.ngrok-free.app -> http://localhost:8000
```

**重要:** `https://abc123.ngrok-free.app` の部分があなたの公開URLです。この URL は ngrok を起動するたびに変わります（有料プランでは固定可能）。

### ステップ4: ChatGPTに接続

1. ChatGPT（有料版）にログイン
2. 設定 → Connectors（コネクタ）を開く
3. 「新しいコネクタを追加」をクリック
4. 以下の情報を入力：

```
名前: e-Gov 法令検索
URL: https://abc123.ngrok-free.app/mcp
説明: 日本の法令を検索・閲覧できます
```

5. 保存して有効化

### ステップ5: 使ってみる

ChatGPTで以下のように質問してみてください：

```
法人税法を検索して
```

```
法人税法の第22条第4項を表示して
```

```
消費税法を検索して
```

## 🛠️ 開発者向け情報

### プロジェクト構造

```
e-gov-mcp-apps-sdk/
├── server/              # MCPサーバー（TypeScript）
│   └── index.ts        # メインサーバーファイル
├── ui-src/             # UIコンポーネント（React + TypeScript）
│   ├── e-gov-search/   # 法令検索ウィジェット
│   └── e-gov-article/  # 条文表示ウィジェット
├── assets/             # ビルド済みアセット（自動生成）
├── build/              # サーバービルド出力（自動生成）
├── vite.config.mts     # Viteビルド設定
├── build-all.mts       # ビルドスクリプト
└── package.json        # プロジェクト設定
```

### 利用可能なスクリプト

```bash
# すべてをビルド（UI + サーバー）
npm run build

# UIのみビルド
npm run build:ui

# サーバーのみビルド
npm run build:server

# UI開発サーバー起動（ポート4444）
npm run dev

# UIの静的ファイルサーブ（ビルド後）
npm run serve

# サーバー開発モード（ホットリロード）
npm run dev:server

# 本番サーバー起動
npm start
```

### 環境変数

プロジェクトルートに `.env` ファイルを作成できます：

```env
# MCPサーバー名（オプション）
MCP_NAME=e-gov-mcp

# サーバーポート（デフォルト: 8000）
PORT=8000

# アセットのベースURL
# ローカル開発: http://localhost:4444
# 本番環境: あなたのCDNまたはホスティングURL
ASSETS_BASE_URL=http://localhost:4444
```

### アーキテクチャ

#### 1. MCPサーバー (server/index.ts)

- **SSE（Server-Sent Events）** を使用したHTTPサーバー
- e-Gov API v2との通信
- ツールレスポンスにウィジェットメタデータを含める

#### 2. UIウィジェット (ui-src/)

- **React 19** + **TypeScript**
- **Tailwind CSS** でスタイリング
- **Lucide React** でアイコン
- **Vite** でビルド

#### 3. データフロー

```
ChatGPT → MCP Server → e-Gov API
                    ↓
                Widget HTML + Data
                    ↓
            ChatGPT UI (表示)
```

### カスタマイズ

#### ウィジェットの見た目を変更

`ui-src/e-gov-search/EGovSearchWidget.tsx` または `ui-src/e-gov-article/EGovArticleWidget.tsx` を編集後：

```bash
npm run build:ui
```

#### 新しいウィジェットを追加

1. `ui-src/new-widget/` フォルダを作成
2. `index.tsx` と `YourWidget.tsx` を作成
3. `npm run build:ui` で自動的に検出されます
4. `server/index.ts` に新しいツール定義を追加

## 📚 API仕様

### 利用可能なツール

#### 1. search_laws - 法令検索

**パラメータ:**
- `keyword` (string, optional): 法令名（部分一致）
- `lawNum` (string, optional): 法令番号
- `lawType` (string, optional): 法令種別
- `limit` (number, optional): 最大取得件数（デフォルト: 10）

**例:**
```json
{
  "keyword": "法人税法",
  "limit": 5
}
```

#### 2. get_law_data - 法令データ取得

**パラメータ:**
- `lawId` (string, required): Law ID
- `articleNum` (string, optional): 条番号
- `paragraphNum` (string, optional): 項番号

**例:**
```json
{
  "lawId": "340AC0000000034",
  "articleNum": "22",
  "paragraphNum": "4"
}
```

### 主要な法令のLaw ID

| 法令名 | Law ID |
|--------|---------|
| 法人税法 | 340AC0000000034 |
| 消費税法 | 363AC0000000108 |
| 所得税法 | 322AC0000000033 |
| 相続税法 | 325AC0000000073 |
| 国税通則法 | 337AC0000000066 |

## 🔧 トラブルシューティング

### ポートが既に使用されている

```bash
# ポート8000が使われている場合
PORT=8001 npm start
```

### UIが表示されない

1. UIがビルドされているか確認:
   ```bash
   npm run build:ui
   ls assets/
   ```

2. アセットサーバーが起動しているか確認（開発モード）:
   ```bash
   npm run serve
   ```

### ngrokの接続が切れる

無料プランでは2時間でセッションが切れます。再度 `ngrok http 8000` を実行し、ChatGPTのコネクタURLを更新してください。

### e-Gov APIエラー

- インターネット接続を確認
- e-Gov APIが稼働しているか確認: https://laws.e-gov.go.jp/

## 📖 参考リンク

- [OpenAI Apps SDK Examples](https://github.com/openai/openai-apps-sdk-examples)
- [Model Context Protocol (MCP)](https://modelcontextprotocol.io/)
- [e-Gov 法令API](https://laws.e-gov.go.jp/api/2/redoc/)
- [ngrok Documentation](https://ngrok.com/docs)

## 🎓 学習リソース

- [ChatGPT Apps SDK の使い方 - note](https://note.com/npaka/n/n978ab63bd4fb)
- [ChatGPT Apps SDK 導入ガイド](https://azukiazusa.dev/blog/chatgpt-apps-sdk/)

## 📝 ライセンス

MIT

## 🤝 貢献

バグ報告や機能要望は Issue でお願いします。

---

**作成日:** 2025年10月  
**バージョン:** 1.0.0

## 💡 よくある質問

### Q: 無料で使えますか？

A: はい、以下は無料です：
- e-Gov API（無料の公開API）
- ngrok（無料プラン、2時間制限あり）
- このMCPサーバー（MIT ライセンス）

ただし、ChatGPTのApps SDK機能は有料プラン（Plus以上）が必要です。

### Q: デプロイできますか？

A: はい。以下のサービスにデプロイ可能です：
- Render
- Railway
- Heroku
- AWS/GCP/Azure

デプロイ後は環境変数 `ASSETS_BASE_URL` をデプロイ先のURLに変更してください。

### Q: UIをカスタマイズできますか？

A: はい。`ui-src/` 内のReactコンポーネントを自由に編集できます。Tailwind CSSでスタイリングされています。
