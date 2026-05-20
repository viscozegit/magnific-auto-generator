let isRunning = false;

document.addEventListener('DOMContentLoaded', () => {
  const startBtn = document.getElementById('startBtn');
  const stopBtn = document.getElementById('stopBtn');
  const promptsTextarea = document.getElementById('prompts');
  const saveImagesCheckbox = document.getElementById('saveImages');
  const enableRepeatCheckbox = document.getElementById('enableRepeat');
  const repeatCountInput = document.getElementById('repeatCount');
  const delayMinInput = document.getElementById('delayMin');
  const delayMaxInput = document.getElementById('delayMax');
  const timeoutInput = document.getElementById('timeout');

  // Load saved settings
  chrome.storage.local.get(['prompts', 'saveImages', 'enableRepeat', 'repeatCount', 'delayMin', 'delayMax', 'timeout'], (result) => {
    if (result.prompts) promptsTextarea.value = result.prompts;
    if (result.saveImages !== undefined) saveImagesCheckbox.checked = result.saveImages;
    if (result.enableRepeat !== undefined) enableRepeatCheckbox.checked = result.enableRepeat;
    if (result.repeatCount) repeatCountInput.value = result.repeatCount;
    if (result.delayMin) delayMinInput.value = result.delayMin;
    if (result.delayMax) delayMaxInput.value = result.delayMax;
    if (result.timeout) timeoutInput.value = result.timeout;
  });

  // Save settings on change
  const saveSettings = () => {
    chrome.storage.local.set({
      prompts: promptsTextarea.value,
      saveImages: saveImagesCheckbox.checked,
      enableRepeat: enableRepeatCheckbox.checked,
      repeatCount: parseInt(repeatCountInput.value),
      delayMin: parseInt(delayMinInput.value),
      delayMax: parseInt(delayMaxInput.value),
      timeout: parseInt(timeoutInput.value)
    });
  };

  promptsTextarea.addEventListener('input', saveSettings);
  saveImagesCheckbox.addEventListener('change', saveSettings);
  enableRepeatCheckbox.addEventListener('change', saveSettings);
  repeatCountInput.addEventListener('input', saveSettings);
  delayMinInput.addEventListener('input', saveSettings);
  delayMaxInput.addEventListener('input', saveSettings);
  timeoutInput.addEventListener('input', saveSettings);

  // Start button
  startBtn.addEventListener('click', async () => {
    const prompts = promptsTextarea.value.trim().split('\n').filter(p => p.trim());

    if (prompts.length === 0) {
      addLog('프롬프트를 입력해주세요', 'error');
      return;
    }

    const config = {
      prompts,
      saveImages: saveImagesCheckbox.checked,
      enableRepeat: enableRepeatCheckbox.checked,
      repeatCount: parseInt(repeatCountInput.value),
      delayMin: parseInt(delayMinInput.value),
      delayMax: parseInt(delayMaxInput.value),
      timeout: parseInt(timeoutInput.value)
    };

    // Get active tab
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

    if (!tab.url.includes('magnific.com')) {
      addLog('Magnific 페이지에서 실행해주세요', 'error');
      return;
    }

    // Send start message to content script
    try {
      await chrome.tabs.sendMessage(tab.id, { action: 'start', config });
    } catch (e) {
      addLog('페이지를 새로고침 후 다시 시도해주세요 (F5)', 'error');
      return;
    }

    isRunning = true;
    updateUI();
    addLog('자동화 시작', 'info');
  });

  // Stop button
  stopBtn.addEventListener('click', async () => {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

    chrome.tabs.sendMessage(tab.id, { action: 'stop' }).catch(() => {});

    isRunning = false;
    updateUI();
    addLog('자동화 정지', 'info');
  });

  // Listen for status updates from content script
  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.type === 'status') {
      updateStatus(message.data);
    } else if (message.type === 'log') {
      addLog(message.message, message.level);
    } else if (message.type === 'complete') {
      isRunning = false;
      updateUI();
      addLog('전체 작업 완료', 'success');
    } else if (message.type === 'progress') {
      updateProgress(message.data);
    }
  });

  function updateUI() {
    startBtn.disabled = isRunning;
    stopBtn.disabled = !isRunning;
    promptsTextarea.disabled = isRunning;
    saveImagesCheckbox.disabled = isRunning;
    enableRepeatCheckbox.disabled = isRunning;
    repeatCountInput.disabled = isRunning;
    delayMinInput.disabled = isRunning;
    delayMaxInput.disabled = isRunning;
    timeoutInput.disabled = isRunning;
  }

  function updateStatus(data) {
    document.getElementById('statusText').textContent = data.status || '대기 중';
    document.getElementById('progressText').textContent = `${data.current || 0} / ${data.total || 0}`;
    document.getElementById('successText').textContent = data.success || 0;
    document.getElementById('failText').textContent = data.failed || 0;
  }

  function updateProgress(data) {
    const progressBar = document.getElementById('progressBar');
    const progressTimeText = document.getElementById('progressTimeText');

    if (data.percent !== undefined) {
      progressBar.style.width = `${data.percent}%`;
    }

    if (data.text) {
      progressTimeText.textContent = data.text;
    }
  }

  function addLog(message, level = 'info') {
    const logContainer = document.getElementById('logContainer');
    const logEntry = document.createElement('div');
    logEntry.className = `log-entry log-${level}`;

    const timestamp = new Date().toLocaleTimeString('ko-KR');
    logEntry.textContent = `[${timestamp}] ${message}`;

    logContainer.insertBefore(logEntry, logContainer.firstChild);

    // Keep only last 50 logs
    while (logContainer.children.length > 50) {
      logContainer.removeChild(logContainer.lastChild);
    }
  }
});
