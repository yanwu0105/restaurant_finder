// 監聽快捷鍵命令
chrome.commands.onCommand.addListener(async (command) => {
  if (command === "capture-and-search") {
    await captureAndSearch();
  }
});

// 主要功能：截圖 → 辨識 → 開啟 Google Maps
async function captureAndSearch() {
  try {
    // 1. 取得 API Key
    const { apiKey } = await chrome.storage.sync.get("apiKey");
    if (!apiKey) {
      await showNotification("請先設定 Gemini API Key", "error");
      return;
    }

    // 2. 截取當前分頁畫面
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    const screenshotDataUrl = await chrome.tabs.captureVisibleTab(tab.windowId, {
      format: "jpeg",
      quality: 80
    });

    // 3. 顯示處理中通知
    await showNotification("正在辨識餐廳...", "loading");

    // 4. 呼叫 Gemini API 辨識
    const restaurantInfo = await recognizeRestaurant(apiKey, screenshotDataUrl);

    if (restaurantInfo && restaurantInfo.name) {
      // 5. 組合搜尋關鍵字並開啟 Google Maps
      const searchQuery = restaurantInfo.location
        ? `${restaurantInfo.name} ${restaurantInfo.location}`
        : restaurantInfo.name;

      const mapsUrl = `https://www.google.com/maps/search/${encodeURIComponent(searchQuery)}`;
      await chrome.tabs.create({ url: mapsUrl });

      await showNotification(`找到: ${restaurantInfo.name}`, "success");
    } else {
      await showNotification("無法辨識餐廳資訊", "error");
    }
  } catch (error) {
    console.error("Error:", error);
    await showNotification(`錯誤: ${error.message}`, "error");
  }
}

// 呼叫 Gemini API 進行圖片辨識
async function recognizeRestaurant(apiKey, imageDataUrl) {
  // 移除 data URL 前綴，取得純 base64
  const base64Image = imageDataUrl.replace(/^data:image\/\w+;base64,/, "");

  const requestBody = {
    contents: [
      {
        parts: [
          {
            text: `請分析這張截圖，找出畫面中提到的餐廳、咖啡廳或美食店家資訊。

請用 JSON 格式回覆，只回傳 JSON，不要有其他文字：
{
  "name": "店家名稱",
  "location": "地點（城市、區域或地址，如果有的話）",
  "confidence": "high/medium/low"
}

如果找不到任何餐廳資訊，回傳：
{
  "name": null,
  "location": null,
  "confidence": "none"
}`
          },
          {
            inline_data: {
              mime_type: "image/jpeg",
              data: base64Image
            }
          }
        ]
      }
    ],
    generationConfig: {
      temperature: 0.1,
      maxOutputTokens: 256
    }
  };

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.0-flash:generateContent?key=${apiKey}`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(requestBody)
    }
  );

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.error?.message || "API 請求失敗");
  }

  const data = await response.json();
  const textContent = data.candidates?.[0]?.content?.parts?.[0]?.text;

  if (!textContent) {
    throw new Error("無法取得 API 回應");
  }

  // 解析 JSON 回應
  try {
    // 移除可能的 markdown 格式
    const jsonStr = textContent.replace(/```json\n?|\n?```/g, "").trim();
    return JSON.parse(jsonStr);
  } catch (e) {
    console.error("JSON parse error:", e, textContent);
    throw new Error("無法解析辨識結果");
  }
}

// 顯示通知（透過 badge 和 title）
async function showNotification(message, type) {
  const colors = {
    loading: "#FFA500",
    success: "#4CAF50",
    error: "#F44336"
  };

  const icons = {
    loading: "⏳",
    success: "✓",
    error: "✗"
  };

  // 設定 badge
  await chrome.action.setBadgeBackgroundColor({ color: colors[type] || "#666" });
  await chrome.action.setBadgeText({ text: icons[type] || "" });
  await chrome.action.setTitle({ title: message });

  // 3 秒後清除 badge
  if (type !== "loading") {
    setTimeout(async () => {
      await chrome.action.setBadgeText({ text: "" });
      await chrome.action.setTitle({ title: "Restaurant Finder" });
    }, 3000);
  }
}

// 監聽來自 popup 的訊息
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === "testCapture") {
    captureAndSearch().then(() => sendResponse({ success: true }));
    return true; // 保持 sendResponse 有效
  }
});
