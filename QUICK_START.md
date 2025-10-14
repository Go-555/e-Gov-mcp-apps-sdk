# クイックスタートガイド（最短手順）

すぐに使い始めたい方向けの最短手順です。

## 準備（すでに完了済み）

✅ ビルド完了  
✅ 依存関係インストール済み

## 🚀 3ステップで起動

### 1️⃣ MCPサーバーを起動

```bash
cd /Users/hiroshimago/Documents/MCP-folder/e-gov-mcp-apps-sdk
npm start
```

→ `🚀 e-Gov MCP server listening on http://localhost:8000` と表示されたらOK  
→ **このターミナルは閉じないでください**

### 2️⃣ ngrokで公開（別のターミナル）

```bash
# 初回のみ: ngrokをインストール＆認証
# https://ngrok.com/ でアカウント作成
# ngrok config add-authtoken YOUR_TOKEN

# ngrok起動
ngrok http 8000
```

→ `Forwarding https://●●●.ngrok-free.app -> http://localhost:8000` の  
   `https://●●●.ngrok-free.app` をコピー

### 3️⃣ ChatGPTに接続

1. ChatGPT（有料版）にログイン
2. 設定 → Connectors → Add connector
3. 入力：
   - **名前**: e-Gov 法令検索
   - **URL**: `https://●●●.ngrok-free.app/mcp` （末尾に `/mcp` を忘れずに！）
   - **説明**: 日本の法令を検索
4. 保存 → トグルをオン

## ✨ 使ってみる

ChatGPTで質問：

```
法人税法を検索して
```

```
法人税法の第22条第4項を表示して
```

## 🛑 停止

どちらのターミナルでも `Ctrl + C`

---

詳しい手順は `SETUP_GUIDE.md` をご覧ください。

