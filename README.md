# 🍜 Restaurant Finder - Chrome Extension

截圖辨識餐廳，一鍵開啟 Google Maps 搜尋。

## 功能

- **快捷鍵觸發**: 按 `Alt+S` 即可截圖當前畫面
- **AI 辨識**: 使用 Gemini 3.0 Flash 辨識餐廳名稱與地點
- **自動搜尋**: 辨識成功後自動開啟 Google Maps 搜尋頁面

## 安裝步驟

### 1. 取得 Gemini API Key

1. 前往 [Google AI Studio](https://aistudio.google.com/app/apikey)
2. 登入 Google 帳號
3. 點擊「Create API Key」
4. 複製產生的 API Key

### 2. 安裝 Extension

1. 開啟 Chrome，前往 `chrome://extensions/`
2. 開啟右上角的「開發人員模式」(Developer mode)
3. 點擊「載入未封裝項目」(Load unpacked)
4. 選擇這個 `restaurant-finder-extension` 資料夾

### 3. 設定 API Key

1. 點擊 Chrome 工具列上的 Extension 圖示 🍜
2. 在輸入框中貼上你的 Gemini API Key
3. 點擊「儲存」

## 使用方式

1. 打開任何有餐廳資訊的頁面（例如 YouTube 美食影片）
2. 按下 `Alt+S`
3. Extension 會自動：
   - 截取當前畫面
   - 辨識餐廳名稱和地點
   - 開啟 Google Maps 搜尋頁面

## 快捷鍵

| 快捷鍵 | 功能 |
|--------|------|
| `Alt+S` | 截圖並搜尋餐廳 |

## 檔案結構

```
restaurant-finder-extension/
├── manifest.json      # Extension 設定檔
├── background.js      # 背景服務 (處理截圖和 API 呼叫)
├── popup.html         # 彈出視窗 UI
├── popup.js           # 彈出視窗邏輯
├── icons/             # Extension 圖示
│   ├── icon16.png
│   ├── icon48.png
│   └── icon128.png
└── README.md          # 說明文件
```

## 注意事項

- API Key 會儲存在 Chrome 的 sync storage 中，跨裝置同步
- 截圖只會傳送到 Google Gemini API，不會儲存在其他地方
- 目前使用 `gemini-2.0-flash` 模型（如需更換可修改 background.js）

## 疑難排解

### 快捷鍵沒反應？
- 前往 `chrome://extensions/shortcuts` 檢查快捷鍵是否有衝突
- 可以在該頁面自訂其他快捷鍵

### API 呼叫失敗？
- 確認 API Key 是否正確
- 檢查是否有啟用 Gemini API
- 查看 Console (F12) 的錯誤訊息
