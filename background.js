// Background service worker for Magnific Auto Generator

chrome.runtime.onInstalled.addListener(() => {
  chrome.sidePanel.setOptions({ enabled: true });
  console.log('[Magnific Auto Generator] Extension installed');
});

// 아이콘 클릭 시 사이드 패널 열기
chrome.action.onClicked.addListener((tab) => {
  chrome.sidePanel.open({ windowId: tab.windowId });
});

// Forward messages between side panel and content scripts
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'status' || message.type === 'log' || message.type === 'complete') {
    chrome.runtime.sendMessage(message).catch(() => {});
  }

  if (message.type === 'download') {
    chrome.downloads.download(
      { url: message.url, filename: message.filename, saveAs: false },
      (downloadId) => {
        if (chrome.runtime.lastError) {
          console.error('[Magnific] 다운로드 실패:', chrome.runtime.lastError.message);
          sendResponse({ error: chrome.runtime.lastError.message });
        } else {
          console.log('[Magnific] 다운로드 시작, ID:', downloadId);
          sendResponse({ ok: true, downloadId });
        }
      }
    );
    return true; // 비동기 응답을 위해 채널 유지
  }
});

console.log('[Magnific Auto Generator] Background service worker loaded');
