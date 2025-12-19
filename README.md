# AI Chat Romance - 미소녀 연애 AI 채팅

🌸 웹 브라우저에서 AI 캐릭터와 대화하는 연애 시뮬레이션 채팅 앱

## 🎮 데모
[라이브 데모 바로가기](https://YOUR_USERNAME.github.io/ai-chat-romance/)

## ✨ 기능
- 💬 AI 캐릭터와 자연스러운 대화
- 🌸 3명의 캐릭터 선택 (사쿠라, 유키, 히나타)
- 💕 호감도 시스템 (차가움 → 친근함 → 연인)
- 🎀 엔딩 시스템 (Good/Bad Ending)
- 💾 대화 저장/불러오기
- 🎨 모던 다크 테마 UI

## 🚀 실행 방법

### 온라인
1. [데모 링크](https://YOUR_USERNAME.github.io/ai-chat-romance/) 접속
2. OpenAI API 키 입력
3. 대화 시작!

### 로컬
```bash
git clone https://github.com/YOUR_USERNAME/ai-chat-romance.git
cd ai-chat-romance
python -m http.server 8080
# http://localhost:8080 접속
```

## 🔑 API 키 안내
- [OpenAI Platform](https://platform.openai.com/api-keys)에서 API 키 발급
- 앱 시작 시 입력 (브라우저에만 저장, 외부 전송 없음)

## 📁 프로젝트 구조
```
├── index.html       # 메인 페이지
├── style.css        # 다크 테마 스타일
└── js/
    ├── app.js       # 메인 로직
    ├── character.js # 캐릭터 데이터
    ├── affection.js # 호감도 시스템
    ├── ai-client.js # OpenAI API 연동
    └── storage.js   # 저장/불러오기
```

## 🎭 캐릭터 추가하기
`js/character.js`의 `CHARACTERS_DATA`에 새 캐릭터 추가:

```javascript
newChar: {
    id: "newChar",
    name: "이름",
    age: 20,
    emoji: "🎀",
    personality: "성격 설명",
    speechStyle: "말투 설명",
    ...
}
```

## 📄 라이선스
MIT License
