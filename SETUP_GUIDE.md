# e-Gov MCP Apps SDK セットアップガイド

このガイドでは、e-Gov MCPサーバーをOpenAI Apps SDKを使ってChatGPTで使用するための完全な手順を説明します。

## 📦 完了済みの準備

すでに以下の作業は完了しています：

✅ プロジェクト構造の作成  
✅ UIコンポーネントのビルド  
✅ MCPサーバーのビルド  
✅ 依存関係のインストール

## 🚀 使い方（3ステップ）

### ステップ1: サーバーを起動

ターミナルを開いて、以下のコマンドを実行します：

```bash
cd /Users/hiroshimago/Documents/MCP-folder/e-gov-mcp-apps-sdk
npm start
```

以下のような出力が表示されれば成功です：

```
🚀 e-Gov MCP server listening on http://localhost:8000
  SSE stream: GET http://localhost:8000/mcp
  Message post endpoint: POST http://localhost:8000/mcp/messages?sessionId=...

📦 Assets base URL: http://localhost:4444

💡 Make sure to build UI assets with: npm run build:ui
💡 Or serve them in dev mode with: npm run serve (in another terminal)
```

**重要:** このターミナルはサーバーが起動したまま、閉じずに開いたままにしておいてください。

### ステップ2: ngrokでインターネットに公開

ChatGPTから使うためには、ローカルサーバーをインターネットに公開する必要があります。

#### ngrokのインストール（初回のみ）

1. **ngrokをダウンロード:**
   - https://ngrok.com/ にアクセス
   - 「Sign up」をクリックして無料アカウントを作成
   - ダウンロードページから macOS 用の ngrok をダウンロード

2. **ngrokをインストール:**
   ```bash
   # ダウンロードしたファイルを解凍
   unzip ~/Downloads/ngrok-v3-stable-darwin-amd64.zip
   
   # /usr/local/bin に移動（どこからでも使えるようにする）
   sudo mv ngrok /usr/local/bin/
   
   # 実行権限を付与
   chmod +x /usr/local/bin/ngrok
   ```

3. **ngrokを認証:**
   - ngrokのダッシュボード（https://dashboard.ngrok.com/get-started/your-authtoken）から認証トークンをコピー
   - 以下のコマンドで設定（YOUR_AUTH_TOKEN_HEREの部分を実際のトークンに置き換え）:
   ```bash
   ngrok config add-authtoken YOUR_AUTH_TOKEN_HERE
   ```

#### ngrokを起動

新しいターミナルウィンドウを開いて、以下を実行：

```bash
ngrok http 8000
```

以下のような出力が表示されます：

```
ngrok                                                                                                              
                                                                                                                   
Session Status                online                                                                               
Account                       あなたの名前 (Plan: Free)                                                              
Version                       3.x.x                                                                               
Region                        Japan (jp)                                                                          
Latency                       -                                                                                   
Web Interface                 http://127.0.0.1:4040                                                               
Forwarding                    https://abc123.ngrok-free.app -> http://localhost:8000                              
                                                                                                                   
Connections                   ttl     opn     rt1     rt5     p50     p90                                         
                             0       0       0.00    0.00    0.00    0.00                                        
```

**重要:** `Forwarding` の行にある `https://abc123.ngrok-free.app` があなたの公開URLです。  
この URL をコピーしてください（次のステップで使います）。

**注意:**
- この URL は ngrok を起動するたびに変わります
- 無料プランでは2時間でセッションが切れます
- セッションが切れたら、再度 `ngrok http 8000` を実行して新しいURLを取得してください

### ステップ3: ChatGPTに接続

1. **ChatGPT（有料版）にログイン**
   - ChatGPT Plus、Team、または Enterprise が必要です
   - https://chat.openai.com/ にアクセス

2. **Developer Mode を有効化**
   - 設定（Settings）を開く
   - 「Developer」セクションを探す
   - 「Developer mode」をオンにする

3. **コネクタを追加**
   - 設定（Settings）→ Connectors を開く
   - 「Add connector」または「新しいコネクタを追加」をクリック
   - 以下の情報を入力：

   ```
   名前: e-Gov 法令検索
   URL: https://abc123.ngrok-free.app/mcp
   説明: 日本の法令データベースから法令を検索・閲覧できます
   ```

   **重要:** URLの末尾に必ず `/mcp` を付けてください。

4. **保存して有効化**
   - 「Save」をクリック
   - コネクタの横にあるトグルをオンにする

## 💬 使ってみる

ChatGPTで以下のように質問してください：

### 例1: 法令を検索
```
法人税法を検索して
```

→ 美しいUIで検索結果が表示されます！

### 例2: 特定の条文を取得
```
法人税法の第22条第4項を表示して
```

→ 条文が見やすく整形されて表示されます！

### 例3: 他の法令も検索
```
消費税法を検索して
```

```
所得税法の第36条を表示して
```

## 🛑 サーバーを停止するとき

### MCPサーバーを停止:
サーバーが起動しているターミナルで `Ctrl + C` を押す

### ngrokを停止:
ngrokが起動しているターミナルで `Ctrl + C` を押す

## 🔄 次回起動するとき

1. ターミナル1: `cd /Users/hiroshimago/Documents/MCP-folder/e-gov-mcp-apps-sdk && npm start`
2. ターミナル2: `ngrok http 8000`
3. 新しいngrok URLをChatGPTのコネクタ設定で更新

## 🎨 開発モード（UI開発時）

UIを変更したい場合は、以下のワークフローを使用します：

### ターミナル1: MCPサーバー
```bash
cd /Users/hiroshimago/Documents/MCP-folder/e-gov-mcp-apps-sdk
npm run dev:server
```

### ターミナル2: UI開発サーバー
```bash
cd /Users/hiroshimago/Documents/MCP-folder/e-gov-mcp-apps-sdk
npm run dev
```

ブラウザで http://localhost:4444 を開くと、開発中のUIをプレビューできます。

### UIを変更したら

1. `ui-src/e-gov-search/` または `ui-src/e-gov-article/` のファイルを編集
2. 保存すると自動的にブラウザがリロードされます
3. 完成したら：
   ```bash
   npm run build:ui
   ```
4. 生成されたハッシュ（例: `9252`）を確認
5. `.env` ファイルを更新：
   ```bash
   echo "ASSETS_VERSION=9252" > .env
   ```
6. サーバーを再ビルド：
   ```bash
   npm run build:server
   ```
7. サーバーを再起動

## 📁 プロジェクト構造

```
e-gov-mcp-apps-sdk/
├── ui-src/                      # UIコンポーネントのソースコード
│   ├── e-gov-search/           # 法令検索ウィジェット
│   └── e-gov-article/          # 条文表示ウィジェット
├── server/                      # MCPサーバーのソースコード
│   └── index.ts                # メインサーバーファイル
├── assets/                      # ビルド済みアセット（自動生成）
│   ├── e-gov-search-9252.html
│   ├── e-gov-search-9252.js
│   ├── e-gov-search-9252.css
│   ├── e-gov-article-9252.html
│   └── ...
├── build/                       # サーバービルド出力（自動生成）
│   └── server/
│       └── index.js
├── .env                         # 環境変数設定
├── package.json                 # プロジェクト設定
├── README.md                    # プロジェクト概要
└── SETUP_GUIDE.md              # このファイル
```

## 🔍 トラブルシューティング

### Q: サーバーが起動しない

**A:** ポート8000が既に使用されている可能性があります。

```bash
# 別のポートを使用
PORT=8001 npm start

# ngrokも変更したポートで起動
ngrok http 8001
```

### Q: ngrok URLが変わってしまった

**A:** 無料プランでは起動ごとにURLが変わります。  
→ ChatGPTのコネクタ設定で新しいURLに更新してください。  
→ 有料プラン（ngrok Pro）では固定URLが使えます。

### Q: ChatGPTでUIが表示されない

**A:** 以下を確認してください：

1. MCPサーバーが起動している
2. `.env` の `ASSETS_VERSION` が正しい（`ls assets/` で確認）
3. ビルドが完了している（`npm run build`）

### Q: e-Gov APIでエラーが出る

**A:** 
- インターネット接続を確認
- e-Gov APIが稼働しているか確認: https://laws.e-gov.go.jp/

### Q: UIを変更したのに反映されない

**A:** ビルドプロセスを確認：
```bash
# UIをビルド
npm run build:ui

# 新しいハッシュを確認
ls assets/

# .envを更新（新しいハッシュに変更）
echo "ASSETS_VERSION=新しいハッシュ" > .env

# サーバーを再ビルド
npm run build:server

# サーバーを再起動
npm start
```

## 📞 サポート

問題が発生した場合は、以下を確認してください：

1. `README.md` - プロジェクト概要
2. このファイル（`SETUP_GUIDE.md`）- セットアップ手順
3. GitHubリポジトリ: https://github.com/Go-555/e-gov-mcp

## 🎉 完了！

これで、ChatGPTで日本の法令を美しいUIで検索・閲覧できるようになりました！

楽しんでください！🎊

