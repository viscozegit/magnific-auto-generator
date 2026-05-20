// Magnific Auto Generator - Content Script

const SELECTORS = {
  promptInput: 'div[contenteditable][placeholder*="Describe your image"]',
  generateButton: 'button:has-text("Generate")',
  // 아래 3개는 이미지 생성 후 실제 UI 확인 후 업데이트 필요
  resultImage: 'img[src*="pikaso.cdnpk.net"]',
  downloadButton: 'button[aria-label="Download"]'
};

class MagnificAutomation {
  constructor() {
    this.isRunning = false;
    this.config = null;
    this.prompts = [];
    this.currentIndex = 0;
    this.stats = {
      total: 0,
      current: 0,
      success: 0,
      failed: 0
    };
  }

  start(config) {
    if (this.isRunning) {
      this.log('이미 실행 중입니다', 'warning');
      return;
    }

    this.isRunning = true;
    this.config = config;

    // 반복 기능 적용
    if (config.enableRepeat && config.repeatCount > 1) {
      this.prompts = [];
      config.prompts.forEach(prompt => {
        for (let i = 0; i < config.repeatCount; i++) {
          this.prompts.push(prompt);
        }
      });
      this.log(`반복 기능 활성화: 각 프롬프트를 ${config.repeatCount}번씩 반복`, 'info');
    } else {
      this.prompts = config.prompts;
    }

    this.currentIndex = 0;
    this.stats = {
      total: this.prompts.length,
      current: 0,
      success: 0,
      failed: 0
    };

    this.log(`${this.prompts.length}개의 이미지 생성 시작`, 'info');
    this.updateStatus('실행 중');
    this.processNext();
  }

  stop() {
    this.isRunning = false;
    this.currentIndex = 0;
    this.prompts = [];
    this.log('자동화 중지됨', 'info');
    this.updateStatus('중지됨');
  }

  async processNext() {
    if (!this.isRunning) {
      return;
    }

    if (this.currentIndex >= this.prompts.length) {
      this.complete();
      return;
    }

    const prompt = this.prompts[this.currentIndex];
    this.stats.current = this.currentIndex + 1;
    this.updateStatus(`처리 중 (${this.stats.current}/${this.stats.total})`);
    this.log(`[${this.stats.current}/${this.stats.total}] 프롬프트: ${prompt.substring(0, 50)}${prompt.length > 50 ? '...' : ''}`, 'info');

    try {
      await this.generateImage(prompt);
      this.stats.success++;
      this.log(`[${this.stats.current}/${this.stats.total}] 성공`, 'success');
    } catch (error) {
      this.stats.failed++;
      this.log(`[${this.stats.current}/${this.stats.total}] 실패: ${error.message}`, 'error');
    }

    this.currentIndex++;

    // Random delay before next prompt
    if (this.currentIndex < this.prompts.length && this.isRunning) {
      const delay = this.getRandomDelay();
      this.log(`다음 프롬프트까지 ${delay}초 대기...`, 'info');
      await this.sleep(delay * 1000);
      this.processNext();
    } else if (this.currentIndex >= this.prompts.length) {
      this.complete();
    }
  }

  async generateImage(prompt) {
    // Step 1: Find and fill prompt input (contenteditable div)
    const promptInput = await this.waitForElementAsync(SELECTORS.promptInput, 5000);
    if (!promptInput) {
      throw new Error('프롬프트 입력란을 찾을 수 없습니다.');
    }

    this.fillContentEditable(promptInput, prompt);
    await this.sleep(800);

    // Step 2: Wait for Generate button to become enabled, then click
    const generateBtn = await this.waitForElementAsync(
      SELECTORS.generateButton, 5000, el => !el.disabled
    );
    if (!generateBtn) {
      throw new Error('Generate 버튼을 찾을 수 없거나 비활성화 상태입니다.');
    }

    generateBtn.click();
    this.log('Generate 버튼 클릭', 'info');
    await this.sleep(2000);

    // Step 3: Wait for generation to complete
    await this.waitForGeneration();

    // Step 4: Save image if enabled
    if (this.config.saveImages) {
      await this.saveImage();
    }
  }

  async waitForGeneration() {
    const timeoutMs = this.config.timeout * 60 * 1000;
    const checkIntervalMs = 2 * 60 * 1000; // 2분
    const startTime = Date.now();

    // Magnific 생성 이미지만 카운트 (CDN: pikaso.cdnpk.net)
    const countFeedImages = () =>
      document.querySelectorAll('img[src*="pikaso.cdnpk.net"]').length;

    const initialCount = countFeedImages();
    this.log(`생성 시작... (현재 이미지 수: ${initialCount})`, 'info');

    // 이미지 생성 완료 체크 함수
    const checkCompletion = () => {
      const currentCount = countFeedImages();
      const newImageAppeared = currentCount > initialCount;

      if (newImageAppeared) {
        this.log(`이미지 생성 완료 감지 (${initialCount} → ${currentCount})`, 'success');
        return true;
      }

      // 대체 신호: Generate 버튼이 다시 활성화됨
      const btn = this.findElement(SELECTORS.generateButton);
      if (btn && !btn.disabled) {
        this.log('생성 완료 (버튼 활성화 감지)', 'success');
        return true;
      }

      return false;
    };

    // 2분마다 체크하는 루프
    while (true) {
      const elapsed = Date.now() - startTime;

      // 타임아웃 체크
      if (elapsed > timeoutMs) {
        this.updateProgress({ percent: 0, text: '대기 중' });
        throw new Error(`타임아웃 (${this.config.timeout}분)`);
      }

      // 사용자 중지 체크
      if (!this.isRunning) {
        this.updateProgress({ percent: 0, text: '대기 중' });
        throw new Error('사용자에 의해 중지됨');
      }

      // 2분 대기 (1초마다 게이지 업데이트)
      const waitStartTime = Date.now();
      while (Date.now() - waitStartTime < checkIntervalMs) {
        if (!this.isRunning) {
          this.updateProgress({ percent: 0, text: '대기 중' });
          throw new Error('사용자에 의해 중지됨');
        }

        const waitElapsed = Date.now() - waitStartTime;
        const waitRemaining = checkIntervalMs - waitElapsed;
        const waitPercent = Math.min((waitElapsed / checkIntervalMs) * 100, 100);

        const remainingSec = Math.floor(waitRemaining / 1000);
        const remainingMin = Math.floor(remainingSec / 60);
        const remainingSecDisplay = remainingSec % 60;

        this.updateProgress({
          percent: waitPercent,
          text: `생성 대기 중... (다음 체크까지: ${remainingMin}분 ${remainingSecDisplay}초)`
        });

        await this.sleep(1000);
      }

      // 2분 후 완료 체크
      this.log('이미지 생성 완료 여부 체크 중...', 'info');
      if (checkCompletion()) {
        this.updateProgress({ percent: 100, text: '생성 완료!' });
        await this.sleep(1000);
        this.updateProgress({ percent: 0, text: '대기 중' });
        return;
      }

      this.log('아직 생성 중... 2분 후 재체크', 'info');
    }
  }

  async saveImage() {
    try {
      // 생성된 이미지 대기
      await this.sleep(2000);

      // 여러 방법으로 이미지 카드 찾기
      let cards = document.querySelectorAll('[class*="group/item"]');

      if (!cards.length) {
        // 대체 방법: 최근 이미지로 찾기
        const images = document.querySelectorAll('img[src*="pikaso.cdnpk.net"]');
        if (images.length > 0) {
          // 가장 최근 이미지의 부모 요소들 탐색
          let parent = images[0].parentElement;
          for (let i = 0; i < 5; i++) {
            if (parent.querySelector('button[aria-label*="Download"], button[aria-label*="다운로드"]')) {
              cards = [parent];
              break;
            }
            parent = parent.parentElement;
            if (!parent) break;
          }
        }
      }

      this.log(`이미지 카드 수: ${cards.length}`, 'info');

      if (!cards.length) {
        this.log('이미지 카드를 찾을 수 없습니다', 'warning');
        return;
      }

      const card = cards[0];

      // 마우스 hover 시뮬레이션 → 다운로드 버튼 활성화
      card.dispatchEvent(new MouseEvent('mouseenter', { bubbles: true }));
      card.dispatchEvent(new MouseEvent('mouseover', { bubbles: true }));
      await this.sleep(800);

      // 다양한 셀렉터로 다운로드 버튼 찾기
      let downloadBtn = card.querySelector('button[aria-label="Download"]');
      if (!downloadBtn) {
        downloadBtn = card.querySelector('button[aria-label*="다운로드"]');
      }
      if (!downloadBtn) {
        downloadBtn = card.querySelector('button[title*="Download"], button[title*="다운로드"]');
      }
      if (!downloadBtn) {
        // 아이콘으로 찾기
        const buttons = card.querySelectorAll('button');
        for (const btn of buttons) {
          if (btn.innerHTML.includes('download') || btn.innerHTML.includes('Download')) {
            downloadBtn = btn;
            break;
          }
        }
      }

      if (!downloadBtn) {
        this.log('다운로드 버튼을 찾을 수 없습니다. 수동으로 다운로드해주세요.', 'warning');
        // hover 해제
        card.dispatchEvent(new MouseEvent('mouseleave', { bubbles: true }));
        return;
      }

      downloadBtn.click();
      this.log('다운로드 버튼 클릭', 'success');
      await this.sleep(1000);

      // hover 해제
      card.dispatchEvent(new MouseEvent('mouseleave', { bubbles: true }));

    } catch (error) {
      this.log(`이미지 저장 실패: ${error.message}`, 'error');
    }
  }

  complete() {
    this.isRunning = false;
    this.log(`전체 작업 완료 - 성공: ${this.stats.success}, 실패: ${this.stats.failed}`, 'success');
    this.updateStatus('완료');

    chrome.runtime.sendMessage({
      type: 'complete',
      stats: this.stats
    });
  }

  // Helper functions
  findElement(selector) {
    // Try multiple selector strategies
    const selectors = selector.split(',').map(s => s.trim());

    for (const sel of selectors) {
      // Handle :has-text() pseudo-selector
      if (sel.includes(':has-text(')) {
        const match = sel.match(/^(.+):has-text\("(.+)"\)$/);
        if (match) {
          const [, baseSelector, text] = match;
          const elements = document.querySelectorAll(baseSelector);
          for (const el of elements) {
            if (el.textContent.toLowerCase().includes(text.toLowerCase())) {
              return el;
            }
          }
        }
      } else {
        const element = document.querySelector(sel);
        if (element) return element;
      }
    }

    return null;
  }

  // 비동기 방식으로 요소 대기 (조건 함수 옵션 지원)
  waitForElementAsync(selector, timeoutMs = 5000, condition = null) {
    return new Promise((resolve) => {
      const check = () => {
        const el = this.findElement(selector);
        if (el && (!condition || condition(el))) return resolve(el);
      };
      check();
      const interval = setInterval(check, 200);
      setTimeout(() => {
        clearInterval(interval);
        resolve(null);
      }, timeoutMs);
    });
  }

  // contenteditable div에 텍스트 입력 (React 감지 트리거 포함)
  fillContentEditable(el, text) {
    el.focus();

    // 기존 내용 전체 선택 후 삭제
    const sel = window.getSelection();
    const range = document.createRange();
    range.selectNodeContents(el);
    sel.removeAllRanges();
    sel.addRange(range);
    document.execCommand('delete', false, null);

    // 방법 1: clipboard paste (React에서 가장 안정적)
    const dt = new DataTransfer();
    dt.setData('text/plain', text);
    el.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true }));

    if (el.textContent.trim() === text.trim()) return;

    // 방법 2: execCommand insertText
    document.execCommand('insertText', false, text);

    if (el.textContent.trim() === text.trim()) return;

    // 방법 3: 직접 설정
    el.textContent = text;
    el.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertText', data: text }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  }

  getRandomDelay() {
    const min = this.config.delayMin;
    const max = this.config.delayMax;
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  log(message, level = 'info') {
    console.log(`[Magnific Auto] ${message}`);
    chrome.runtime.sendMessage({
      type: 'log',
      message,
      level
    });
  }

  updateStatus(status) {
    chrome.runtime.sendMessage({
      type: 'status',
      data: {
        status,
        ...this.stats
      }
    });
  }

  updateProgress(data) {
    chrome.runtime.sendMessage({
      type: 'progress',
      data
    });
  }
}

// Initialize automation
const automation = new MagnificAutomation();

// Listen for messages from popup
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'start') {
    automation.start(message.config);
  } else if (message.action === 'stop') {
    automation.stop();
  }
});

console.log('[Magnific Auto Generator] Content script loaded');
