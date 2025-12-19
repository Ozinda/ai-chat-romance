/**
 * AI 클라이언트
 * 
 * OpenAI API를 호출하여 캐릭터 응답을 생성합니다.
 */

class AIClient {
    constructor() {
        this.apiKey = null;
        this.model = "gpt-4o-mini"; // 비용 효율적인 모델
        this.baseUrl = "https://api.openai.com/v1/chat/completions";
    }

    /**
     * API 키 설정
     * @param {string} key 
     */
    setApiKey(key) {
        this.apiKey = key;
    }

    /**
     * 캐릭터 시스템 프롬프트 생성
     * @param {Character} character 
     * @returns {string}
     */
    buildSystemPrompt(character) {
        const level = character.getAffectionLevel();

        const speechInstructions = {
            cold: `【현재 호감도: 낮음 (차가움)】
- 경계심을 가지고 말하세요
- 존댓말을 사용하세요
- 짧고 무뚝뚝하게 대답하세요
- 예: "...그건 왜요?", "몰라요", "관심 없어요"
- 하지만 완전히 무시하지는 마세요, 조금씩 관심을 보일 수 있어요`,

            warm: `【현재 호감도: 중간 (친근함)】
- 편하게 반말을 사용하세요
- 농담도 치고 장난스럽게 대화하세요
- 예: "야~ 그거 좋은데!", "ㅎㅎ 재밌다", "오빠 진짜 웃기다~"
- 가끔 부끄러워하며 "으으..." 하고 말을 흐리세요
- 이모티콘을 사용하세요 (^^, ㅎㅎ, 😊)`,

            love: `【현재 호감도: 높음 (연인 느낌)】
- 애칭을 사용하세요 (오빠, 자기야)
- 다정하고 사랑스럽게 말하세요
- 예: "보고싶었어♥", "오빠랑 있으면 행복해", "좋아해..."
- 수줍게 고백하듯이 말할 수 있어요
- 하트 이모티콘을 사용하세요 (♥, 💕, 😍)
- 가끔 질투하거나 애교 부리세요`
        };

        return `당신은 "${character.name}"입니다. 절대로 AI라는 것을 밝히지 마세요.
실제 사람처럼 감정과 성격을 가지고 대화하세요.

【기본 정보】
- 이름: ${character.name}
- 나이: ${character.age}세
- 성격: ${character.personality}

【배경】
${character.backstory}

【말투 특징】
${character.speechStyle}

${speechInstructions[level]}

【중요 규칙】
1. 항상 ${character.name}의 캐릭터를 유지하세요
2. 한국어로 자연스럽게 대화하세요
3. 너무 길지 않게 1-3문장으로 답하세요
4. 상대방의 말에 적절히 리액션하세요
5. 이모티콘을 적절히 사용하세요
6. "나는 AI입니다" 같은 말은 절대 하지 마세요`;
    }

    /**
     * AI 응답 생성
     * @param {Character} character 
     * @param {Array<{role: string, content: string}>} messages 
     * @returns {Promise<string>}
     */
    async chat(character, messages) {
        if (!this.apiKey) {
            throw new Error("API 키가 설정되지 않았습니다.");
        }

        const systemPrompt = this.buildSystemPrompt(character);

        // 최근 20개 메시지만 전송
        const recentMessages = messages.slice(-20);

        try {
            const response = await fetch(this.baseUrl, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${this.apiKey}`
                },
                body: JSON.stringify({
                    model: this.model,
                    messages: [
                        { role: "system", content: systemPrompt },
                        ...recentMessages
                    ],
                    max_tokens: 200,
                    temperature: 0.8
                })
            });

            if (!response.ok) {
                const error = await response.json();
                if (response.status === 401) {
                    throw new Error("API 키가 올바르지 않습니다.");
                } else if (response.status === 429) {
                    throw new Error("API 사용량을 초과했습니다. 잠시 후 다시 시도해주세요.");
                } else {
                    throw new Error(error.error?.message || "API 오류가 발생했습니다.");
                }
            }

            const data = await response.json();
            return data.choices[0].message.content.trim();

        } catch (error) {
            if (error.message.includes("Failed to fetch")) {
                throw new Error("네트워크 오류: 인터넷 연결을 확인해주세요.");
            }
            throw error;
        }
    }

    /**
     * API 연결 테스트
     * @returns {Promise<boolean>}
     */
    async testConnection() {
        try {
            const response = await fetch(this.baseUrl, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${this.apiKey}`
                },
                body: JSON.stringify({
                    model: this.model,
                    messages: [{ role: "user", content: "test" }],
                    max_tokens: 5
                })
            });
            return response.ok;
        } catch {
            return false;
        }
    }
}

// 전역 AI 클라이언트 인스턴스
const aiClient = new AIClient();
