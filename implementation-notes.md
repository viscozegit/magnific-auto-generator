# Magnific Auto Generator - 작업일지

## 2026-05-20 작업 내용

### 1. 셀렉터 업데이트 (Magnific 사이트 구조 변경 대응)

**문제:**
- 프롬프트 입력란을 찾을 수 없다는 오류 발생
- Magnific 사이트 HTML 구조가 변경됨

**해결:**
- 브라우저 개발자 도구로 실제 HTML 구조 확인
- 프롬프트 입력란 셀렉터 업데이트:
  - 변경 전: `div[placeholder="Reference your images using @img1"]`
  - 변경 후: `div[contenteditable][placeholder*="Describe your image"]`

**파일:** `content.js:4`

---

### 2. 프롬프트 반복 기능 추가

**요구사항:**
- 각 프롬프트를 원하는 횟수만큼 반복 생성
- 예: 프롬프트 3개 × 반복 2회 = 총 6개 이미지 생성
- 순서: 프롬프트1(2번) → 프롬프트2(2번) → 프롬프트3(2번)

**구현 내용:**

1. **UI 추가 (popup.html)**
   - "프롬프트 반복 생성" 체크박스
   - 반복 횟수 입력 필드 (1~10회)
   - 이미지 자동 저장 섹션 아래 배치

2. **설정 저장 (popup.js)**
   - `enableRepeat`: 반복 기능 활성화 여부
   - `repeatCount`: 반복 횟수
   - Chrome storage에 자동 저장

3. **반복 로직 (content.js)**
   - `start()` 메서드에서 프롬프트 배열 확장
   - 체크박스 활성화 + 반복 횟수 > 1일 때만 작동
   - 각 프롬프트를 지정된 횟수만큼 배열에 추가

**파일:**
- `popup.html:18-30`
- `popup.js:8,13-15,25-27,35-37,47-49,104-106`
- `content.js:34-45`

---

### 3. 타임아웃 게이지 UI 추가

**요구사항:**
- 현재 이미지 생성의 타임아웃까지 남은 시간을 시각적으로 표시
- 로그 섹션 위 상단에 배치
- 진행률 바와 텍스트로 구성

**구현 내용:**

1. **HTML 구조 추가 (popup.html)**
   - `progress-section`: 게이지 컨테이너
   - `progress-bar-container`: 진행률 바 배경
   - `progress-bar`: 실제 진행률 바 (0-100%)
   - `progress-text`: 남은 시간 텍스트

2. **CSS 스타일 (popup.css)**
   - 진행률 바: 파란색 그라데이션
   - 애니메이션: 0.3s ease transition
   - 높이: 24px
   - 둥근 모서리

3. **JavaScript 업데이트 로직 (popup.js)**
   - `updateProgress()` 함수 추가
   - `progress` 타입 메시지 리스너 추가
   - percent: 진행률 (0-100%)
   - text: 표시할 텍스트

**파일:**
- `popup.html:63-71`
- `popup.css:145-168`
- `popup.js:93-96,110-119`

---

### 4. 이미지 생성 완료 체크 로직 변경

**기존 방식:**
- 2초마다 계속 체크
- 새 이미지 등장 또는 버튼 활성화시 즉시 완료 처리

**변경된 방식:**
1. Generate 버튼 클릭
2. **2분 동안 대기** (1초마다 게이지 업데이트)
3. 2분 후 완료 여부 체크:
   - ✅ 새 이미지 등장 → 완료
   - ✅ Generate 버튼 활성화 → 완료
   - ❌ 둘 다 아님 → "아직 생성 중" 로그 → 다시 2분 대기
4. 타임아웃 초과시 실패 처리 후 다음 프롬프트

**게이지 표시:**
- "생성 대기 중... (다음 체크까지: X분 Y초)"
- 1초마다 카운트다운 업데이트
- 완료시: "생성 완료!" (100%)

**파일:** `content.js:123-217`

---

### 5. 이미지 자동저장 개선

**개선 사항:**

1. **여러 방법으로 이미지 카드 찾기**
   - 기본: `[class*="group/item"]` 셀렉터
   - 대체: 최근 이미지 `img[src*="pikaso.cdnpk.net"]`의 부모 요소 탐색

2. **다양한 셀렉터로 다운로드 버튼 탐색**
   - `button[aria-label="Download"]`
   - `button[aria-label*="다운로드"]`
   - `button[title*="Download"]`
   - innerHTML에 "download" 포함된 버튼

3. **마우스 hover 시뮬레이션**
   - `mouseenter`, `mouseover` 이벤트 발생
   - 800ms 대기 후 버튼 클릭

**알려진 제한사항:**
- 우클릭(contextmenu) 이벤트는 아직 미구현
- 다운로드 버튼이 우클릭시에만 나타나는 경우 작동 불가

**파일:** `content.js:219-288`

---

### 6. 진행 상태 메시지 추가

**추가된 메시지:**
- `updateProgress()` 메서드: popup으로 진행률 데이터 전송
- 데이터 형식: `{ percent: number, text: string }`

**파일:** `content.js:343-348`

---

## 테스트 체크리스트

- [x] 프롬프트 입력란 셀렉터 정상 작동
- [x] 반복 기능 UI 표시
- [x] 반복 기능 로직 정상 작동
- [x] 타임아웃 게이지 표시
- [x] 2분 간격 체크 로직 정상 작동
- [ ] 이미지 자동저장 (다운로드 버튼 구조 재확인 필요)

---

## 다음 작업 필요 사항

1. **이미지 자동저장 검증**
   - 실제 이미지 생성 후 다운로드 버튼 구조 확인
   - 우클릭 메뉴 필요시 우클릭 이벤트 추가

2. **오류 처리 개선**
   - 네트워크 오류 처리
   - 예상치 못한 DOM 구조 변경 대응

3. **사용자 피드백**
   - 실제 사용 시나리오에서 테스트
   - 타이밍 조정 필요 여부 확인

---

## 설정 파일

### Chrome Storage 저장 항목
- `prompts`: 프롬프트 리스트 (textarea 값)
- `saveImages`: 이미지 자동 저장 여부 (boolean)
- `enableRepeat`: 반복 기능 활성화 (boolean)
- `repeatCount`: 반복 횟수 (number, 1-10)
- `delayMin`: 최소 딜레이 (초)
- `delayMax`: 최대 딜레이 (초)
- `timeout`: 타임아웃 (분)

---

## 기술 스택

- **Chrome Extension Manifest V3**
- **Vanilla JavaScript** (No frameworks)
- **Content Script**: Magnific 페이지 DOM 조작
- **Popup UI**: 사용자 인터페이스
- **Background Script**: 메시지 중계

---

## 참고사항

### 셀렉터 정보 (2026-05-20 기준)
```javascript
const SELECTORS = {
  promptInput: 'div[contenteditable][placeholder*="Describe your image"]',
  generateButton: 'button:has-text("Generate")',
  resultImage: 'img[src*="pikaso.cdnpk.net"]',
  downloadButton: 'button[aria-label="Download"]'
};
```

### 타이밍 설정
- 프롬프트 입력 후 대기: 800ms
- Generate 클릭 후 대기: 2000ms
- 이미지 생성 체크 간격: 2분 (120000ms)
- 이미지 저장 전 대기: 2000ms
- 다운로드 버튼 hover 후 대기: 800ms
