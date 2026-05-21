# CSS Selector 찾기 가이드

이 확장 프로그램이 Magnific UI와 상호작용하려면 정확한 CSS selector가 필요합니다.

## 단계별 가이드

### 1. 개발자 도구 열기

1. Magnific Image Generator 페이지 열기
2. F12 키 누르기 (또는 우클릭 → 검사)
3. "Elements" 탭 선택

### 2. Selector 찾는 방법

#### 방법 1: Element Picker 사용 (추천)

1. 개발자 도구 좌측 상단의 화살표 아이콘 클릭 (또는 Ctrl+Shift+C)
2. 페이지에서 원하는 요소에 마우스 오버
3. 클릭하여 선택
4. Elements 탭에서 해당 요소가 하이라이트됨
5. 요소에 우클릭 → Copy → Copy selector

#### 방법 2: 수동으로 찾기

1. Elements 탭에서 요소 찾기
2. 요소의 속성 확인:
   - `id` 속성이 있으면: `#id-name`
   - `class` 속성이 있으면: `.class-name`
   - 고유한 속성이 있으면: `[attribute="value"]`

### 3. 각 요소 찾기

아래 요소들을 찾아서 `content.js`의 `SELECTORS` 객체에 업데이트하세요.

#### promptTextarea
프롬프트를 입력하는 textarea

**찾는 방법:**
- 프롬프트 입력란 클릭
- Element Picker로 선택
- Copy selector

**예시:**
```javascript
promptTextarea: 'textarea[placeholder="Describe what you want to create"]'
promptTextarea: 'textarea.prompt-input'
promptTextarea: '#prompt-textarea'
```

#### generateButton
"Generate" 또는 "생성" 버튼

**찾는 방법:**
- Generate 버튼 위에 마우스 오버
- Element Picker로 선택
- Copy selector

**예시:**
```javascript
generateButton: 'button[type="submit"]'
generateButton: 'button.generate-btn'
generateButton: 'button:contains("Generate")'
```

#### resultImage
생성된 이미지

**찾는 방법:**
- 이미지를 먼저 하나 생성
- 생성된 이미지에 Element Picker 사용
- img 태그의 selector 확인

**예시:**
```javascript
resultImage: 'img.generated-image'
resultImage: '.result-container img'
resultImage: '[data-testid="generated-image"]'
```

#### loadingIndicator
이미지 생성 중 표시되는 로딩 인디케이터

**찾는 방법:**
- 이미지 생성 시작
- 빠르게 로딩 인디케이터에 Element Picker 사용
- 또는 Elements 탭에서 검색

**예시:**
```javascript
loadingIndicator: '.loading-spinner'
loadingIndicator: '[data-loading="true"]'
loadingIndicator: '.progress-indicator'
```

#### errorMessage
에러 발생 시 표시되는 메시지

**찾는 방법:**
- 의도적으로 에러 발생시키기 (예: 빈 프롬프트로 생성)
- 에러 메시지에 Element Picker 사용

**예시:**
```javascript
errorMessage: '.error-message'
errorMessage: '[role="alert"]'
errorMessage: '.alert-danger'
```

#### downloadButton
이미지 다운로드 버튼

**찾는 방법:**
- 이미지 생성 후 다운로드 버튼 찾기
- Element Picker로 선택

**예시:**
```javascript
downloadButton: 'button[download]'
downloadButton: 'a.download-link'
downloadButton: 'button:contains("Download")'
```

## Selector 업데이트하기

`content.js` 파일 열기:

```javascript
const SELECTORS = {
  promptTextarea: '여기에-찾은-selector',
  generateButton: '여기에-찾은-selector',
  resultImage: '여기에-찾은-selector',
  loadingIndicator: '여기에-찾은-selector',
  errorMessage: '여기에-찾은-selector',
  downloadButton: '여기에-찾은-selector'
};
```

## Selector 테스트하기

### 콘솔에서 테스트

개발자 도구 Console 탭에서:

```javascript
// Selector가 요소를 찾는지 확인
document.querySelector('your-selector-here')

// 여러 요소를 찾는 경우
document.querySelectorAll('your-selector-here')
```

결과가 `null`이면 selector가 잘못되었습니다.

## 자주 발생하는 문제

### 동적 class 이름
```javascript
// 잘못된 예 (동적으로 생성되는 class)
'button.css-abc123'  // 페이지 로드마다 변경됨

// 올바른 예 (안정적인 속성 사용)
'button[type="submit"]'
'button[aria-label="Generate"]'
```

### 너무 구체적인 selector
```javascript
// 너무 구체적 (DOM 구조 변경 시 깨짐)
'div > div > div > button'

// 더 나은 방법
'button.generate-btn'
```

### 여러 selector 시도
```javascript
// 여러 selector를 쉼표로 구분하여 시도
promptTextarea: 'textarea#prompt, textarea.prompt-input, textarea[placeholder*="prompt"]'
```

## 도움말

selector를 찾기 어려운 경우:

1. 페이지 새로고침 후 다시 시도
2. 브라우저 캐시 삭제
3. Magnific UI가 업데이트되었는지 확인
4. 개발자 도구에서 `$$('textarea')` 실행하여 모든 textarea 확인

## 예시 스크린샷 활용

Magnific UI 스크린샷이 있다면:

1. 스크린샷에서 각 요소의 위치 파악
2. 실제 페이지에서 해당 위치의 요소 찾기
3. Element Picker로 selector 추출
4. `content.js` 업데이트
