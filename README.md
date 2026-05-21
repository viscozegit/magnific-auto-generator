# Magnific Auto Generator

Magnific Image Generator에서 프롬프트 리스트를 자동으로 처리하는 크롬 확장 프로그램입니다.

## 기능

- 프롬프트 리스트를 미리 준비해두고 자동으로 순차 실행
- 생성 완료 감지 (DOM 변화 모니터링)
- 랜덤 딜레이로 계정 밴 방지 (기본값: 30-60초)
- 타임아웃 설정 (기본값: 5분)
- 이미지 자동 저장 옵션
- 실시간 진행 상황 표시
- 성공/실패 통계
- 상세 로그

## 설치 방법

### 1. 아이콘 준비 (선택사항)

`icons/` 디렉토리에 다음 파일을 추가하세요:
- `icon16.png` (16x16)
- `icon48.png` (48x48)
- `icon128.png` (128x128)

아이콘 없이도 작동하지만, 크롬에서 경고가 표시될 수 있습니다.

### 2. 크롬에 확장 프로그램 로드

1. 크롬 브라우저 열기
2. 주소창에 `chrome://extensions/` 입력
3. 우측 상단의 "개발자 모드" 활성화
4. "압축해제된 확장 프로그램을 로드합니다" 클릭
5. 이 프로젝트 폴더 선택

## 사용 방법

### 1. CSS Selector 업데이트 (중요!)

첫 사용 전에 **반드시** Magnific UI의 실제 selector를 확인하고 업데이트해야 합니다.

1. Magnific Image Generator 페이지 열기
2. F12 (개발자 도구) 열기
3. 다음 요소들의 실제 selector 찾기:
   - 프롬프트 입력 textarea
   - Generate 버튼
   - 생성된 이미지
   - 로딩 인디케이터
   - 에러 메시지
   - 다운로드 버튼

4. `content.js` 파일의 `SELECTORS` 객체 업데이트:

```javascript
const SELECTORS = {
  promptTextarea: '실제-selector',
  generateButton: '실제-selector',
  resultImage: '실제-selector',
  loadingIndicator: '실제-selector',
  errorMessage: '실제-selector',
  downloadButton: '실제-selector'
};
```

5. 크롬 확장 프로그램 페이지에서 "새로고침" 버튼 클릭

### 2. 프롬프트 준비

1. Magnific Image Generator 페이지 열기
2. Magnific에 로그인 (확장 프로그램은 로그인하지 않음)
3. 확장 프로그램 아이콘 클릭
4. 프롬프트 리스트 입력 (한 줄에 하나씩)

예시:
```
a beautiful sunset over mountains
futuristic city with neon lights
cute cat playing with yarn
abstract geometric patterns
```

### 3. 설정 조정

- **이미지 자동 저장**: 생성된 이미지를 자동으로 다운로드할지 선택
- **생성 사이 딜레이**: 계정 밴 방지를 위한 랜덤 대기 시간 (초)
- **타임아웃**: 각 이미지 생성의 최대 대기 시간 (분)

### 4. 실행

1. "시작" 버튼 클릭
2. 자동화가 진행되는 동안 브라우저 창을 닫지 마세요
3. 진행 상황은 팝업에서 실시간으로 확인 가능
4. 언제든지 "정지" 버튼으로 중단 가능

## 주의사항

### 계정 보안
- 너무 빠르게 생성하면 계정이 밴될 수 있습니다
- 딜레이를 최소 30초 이상으로 설정하세요
- 하루에 너무 많은 이미지를 생성하지 마세요

### 브라우저 상태
- 확장 프로그램 실행 중에는 Magnific 탭을 닫지 마세요
- 컴퓨터가 절전 모드로 들어가지 않도록 설정하세요
- 브라우저를 최소화해도 작동합니다

### 에러 처리
- 생성 실패 시 자동으로 다음 프롬프트로 넘어갑니다
- 모든 에러는 로그에 기록됩니다
- 타임아웃 발생 시에도 자동으로 다음으로 진행됩니다

## 문제 해결

### "프롬프트 입력란을 찾을 수 없습니다"
- `content.js`의 `SELECTORS.promptTextarea` 업데이트 필요
- F12로 실제 selector 확인

### "Generate 버튼을 찾을 수 없습니다"
- `content.js`의 `SELECTORS.generateButton` 업데이트 필요
- F12로 실제 selector 확인

### 생성이 완료되지 않음
- `SELECTORS.resultImage` 또는 `SELECTORS.loadingIndicator` 확인
- 타임아웃 설정을 늘려보세요

### 이미지가 저장되지 않음
- `SELECTORS.downloadButton` 확인
- 브라우저 다운로드 설정 확인
- "다운로드 전 각 파일의 저장 위치 묻기" 비활성화 권장

## 파일 구조

```
Magnific_ImageGenerator/
├── manifest.json       # 확장 프로그램 설정
├── popup.html          # 팝업 UI
├── popup.js            # 팝업 로직
├── popup.css           # 팝업 스타일
├── content.js          # DOM 조작 (핵심 로직)
├── background.js       # 백그라운드 서비스 워커
├── icons/              # 아이콘 파일
│   ├── icon16.png
│   ├── icon48.png
│   └── icon128.png
└── README.md
```

## 개발자 정보

### 디버깅

콘솔 로그 확인:
- 팝업: 팝업에서 우클릭 → 검사
- Content Script: F12 → Console 탭
- Background: chrome://extensions/ → "서비스 워커" 클릭

### 수정 후 적용

파일 수정 후:
1. `chrome://extensions/` 열기
2. 확장 프로그램 옆의 새로고침 버튼 클릭
3. Magnific 페이지 새로고침

## 라이선스

개인 사용 목적으로 자유롭게 사용하세요.
