document.addEventListener("DOMContentLoaded", async () => {
  const apiKeyInput = document.getElementById("apiKey");
  const saveBtn = document.getElementById("saveBtn");
  const testBtn = document.getElementById("testBtn");
  const status = document.getElementById("status");

  // 載入已儲存的 API Key
  const { apiKey } = await chrome.storage.sync.get("apiKey");
  if (apiKey) {
    apiKeyInput.value = apiKey;
    showStatus("API Key 已設定 ✓", "success");
  }

  // 儲存 API Key
  saveBtn.addEventListener("click", async () => {
    const key = apiKeyInput.value.trim();
    
    if (!key) {
      showStatus("請輸入 API Key", "error");
      return;
    }

    // 驗證 API Key 格式（簡單檢查）
    if (!key.startsWith("AIza")) {
      showStatus("API Key 格式似乎不正確", "error");
      return;
    }

    await chrome.storage.sync.set({ apiKey: key });
    showStatus("已儲存 ✓", "success");
  });

  // 測試截圖辨識
  testBtn.addEventListener("click", async () => {
    const { apiKey } = await chrome.storage.sync.get("apiKey");
    
    if (!apiKey) {
      showStatus("請先設定 API Key", "error");
      return;
    }

    testBtn.textContent = "⏳ 處理中...";
    testBtn.disabled = true;

    try {
      await chrome.runtime.sendMessage({ action: "testCapture" });
      showStatus("已送出辨識請求", "success");
    } catch (error) {
      showStatus(`錯誤: ${error.message}`, "error");
    } finally {
      testBtn.textContent = "📸 測試截圖辨識";
      testBtn.disabled = false;
    }
  });

  function showStatus(message, type) {
    status.textContent = message;
    status.className = `status ${type}`;
    
    // 5 秒後隱藏成功訊息
    if (type === "success") {
      setTimeout(() => {
        status.className = "status";
      }, 5000);
    }
  }
});
