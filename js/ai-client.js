/**
 * AI 클라이언트
 * 
 * OpenAI, Google Gemini, 또는 Groq API를 호출하여 캐릭터 응답을 생성합니다.
 * 
 * 💡 Groq API - 완전 무료, 초고속!
 * 💡 Gemini API - 무료 티어 분당 60회!
 */

// API 제공자 타입
const API_PROVIDERS = {
    OPENAI: "openai",
    GEMINI: "gemini",
    GROQ: "groq"
};

class AIClient {
    constructor() {
        this.apiKey = null;
        this.provider = API_PROVIDERS.GROQ; // 기본값: Groq (무료 + 빠름!)

        // OpenAI 설정
        this.openaiModel = "gpt-4o-mini";
        this.openaiUrl = "https://api.openai.com/v1/chat/completions";

        // Gemini 설정 (무료!)
        this.geminiModel = "gemini-2.0-flash-exp";
        this.geminiUrl = "https://generativelanguage.googleapis.com/v1beta/models";

        // Groq 설정 (무료 + 초고속!)
        this.groqModel = "llama-3.3-70b-versatile";
        this.groqUrl = "https://api.groq.com/openai/v1/chat/completions";
    }

    /**
     * API 제공자 설정
     */
    setProvider(provider) {
        this.provider = provider;
    }

    /**
     * API 키 설정
     * @param {string} key 
     */
    setApiKey(key) {
        this.apiKey = key;
        // API 키 형식으로 제공자 자동 감지
        if (key.startsWith("sk-")) {
            this.provider = API_PROVIDERS.OPENAI;
        } else if (key.startsWith("AIza")) {
            this.provider = API_PROVIDERS.GEMINI;
        } else if (key.startsWith("gsk_")) {
            this.provider = API_PROVIDERS.GROQ;
        }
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
     */
    async chat(character, messages) {
        if (!this.apiKey) {
            throw new Error("API 키가 설정되지 않았습니다.");
        }

        if (this.provider === API_PROVIDERS.GEMINI) {
            return this.chatWithGemini(character, messages);
        } else if (this.provider === API_PROVIDERS.GROQ) {
            return this.chatWithGroq(character, messages);
        } else {
            return this.chatWithOpenAI(character, messages);
        }
    }

    /**
     * Groq API로 채팅 (무료 + 초고속!)
     */
    async chatWithGroq(character, messages) {
        const systemPrompt = this.buildSystemPrompt(character);
        const recentMessages = messages.slice(-20);

        try {
            const response = await fetch(this.groqUrl, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${this.apiKey}`
                },
                body: JSON.stringify({
                    model: this.groqModel,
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
     * Gemini API로 채팅 (무료!)
     */
    async chatWithGemini(character, messages) {
        const systemPrompt = this.buildSystemPrompt(character);
        const recentMessages = messages.slice(-20);

        // Gemini 형식으로 메시지 변환
        const contents = [];

        // 시스템 프롬프트를 첫 번째 사용자 메시지로 포함
        contents.push({
            role: "user",
            parts: [{ text: `[시스템 지시사항]\n${systemPrompt}\n\n이제부터 대화를 시작합니다. 위의 캐릭터로 응답해주세요.` }]
        });
        contents.push({
            role: "model",
            parts: [{ text: character.getGreeting() }]
        });

        // 실제 대화 내용 추가
        for (const msg of recentMessages) {
            contents.push({
                role: msg.role === "user" ? "user" : "model",
                parts: [{ text: msg.content }]
            });
        }

        try {
            const url = `${this.geminiUrl}/${this.geminiModel}:generateContent?key=${this.apiKey}`;

            const response = await fetch(url, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    contents: contents,
                    generationConfig: {
                        temperature: 0.8,
                        maxOutputTokens: 200
                    }
                })
            });

            if (!response.ok) {
                const error = await response.json();
                if (response.status === 400) {
                    throw new Error("API 키가 올바르지 않습니다.");
                } else if (response.status === 429) {
                    throw new Error("API 사용량을 초과했습니다. 잠시 후 다시 시도해주세요.");
                } else {
                    throw new Error(error.error?.message || "API 오류가 발생했습니다.");
                }
            }

            const data = await response.json();

            if (data.candidates && data.candidates[0]?.content?.parts?.[0]?.text) {
                return data.candidates[0].content.parts[0].text.trim();
            } else {
                throw new Error("응답을 생성할 수 없습니다.");
            }

        } catch (error) {
            if (error.message.includes("Failed to fetch")) {
                throw new Error("네트워크 오류: 인터넷 연결을 확인해주세요.");
            }
            throw error;
        }
    }

    /**
     * OpenAI API로 채팅
     */
    async chatWithOpenAI(character, messages) {
        const systemPrompt = this.buildSystemPrompt(character);
        const recentMessages = messages.slice(-20);

        try {
            const response = await fetch(this.openaiUrl, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${this.apiKey}`
                },
                body: JSON.stringify({
                    model: this.openaiModel,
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
     */
    async testConnection() {
        try {
            if (this.provider === API_PROVIDERS.GROQ) {
                const response = await fetch(this.groqUrl, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": `Bearer ${this.apiKey}`
                    },
                    body: JSON.stringify({
                        model: this.groqModel,
                        messages: [{ role: "user", content: "test" }],
                        max_tokens: 5
                    })
                });
                return response.ok;
            } else if (this.provider === API_PROVIDERS.GEMINI) {
                const url = `${this.geminiUrl}/${this.geminiModel}:generateContent?key=${this.apiKey}`;
                const response = await fetch(url, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        contents: [{ role: "user", parts: [{ text: "test" }] }],
                        generationConfig: { maxOutputTokens: 5 }
                    })
                });
                return response.ok;
            } else {
                const response = await fetch(this.openaiUrl, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": `Bearer ${this.apiKey}`
                    },
                    body: JSON.stringify({
                        model: this.openaiModel,
                        messages: [{ role: "user", content: "test" }],
                        max_tokens: 5
                    })
                });
                return response.ok;
            }
        } catch {
            return false;
        }
    }

    /**
     * 현재 사용 중인 제공자 이름 반환
     */
    getProviderName() {
        if (this.provider === API_PROVIDERS.GROQ) return "Groq (무료)";
        if (this.provider === API_PROVIDERS.GEMINI) return "Google Gemini (무료)";
        return "OpenAI";
    }
}

// 전역 AI 클라이언트 인스턴스
const aiClient = new AIClient();
