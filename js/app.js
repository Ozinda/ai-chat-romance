/**
 * 메인 앱 로직
 * 
 * UI 이벤트 핸들링 및 전체 앱 흐름을 관리합니다.
 */

class ChatApp {
    constructor() {
        this.character = null;
        this.affectionSystem = null;
        this.chatHistory = [];
        this.isWaitingResponse = false;

        // DOM 요소 캐시
        this.elements = {
            // 모달
            apiModal: document.getElementById("api-modal"),
            apiKeyInput: document.getElementById("api-key-input"),
            apiSubmitBtn: document.getElementById("api-submit-btn"),
            endingModal: document.getElementById("ending-modal"),
            endingText: document.getElementById("ending-text"),
            endingCloseBtn: document.getElementById("ending-close-btn"),

            // 메인 앱
            app: document.getElementById("app"),

            // 사이드바
            characterAvatar: document.getElementById("character-avatar"),
            characterName: document.getElementById("character-name"),
            characterAge: document.getElementById("character-age"),
            affectionValue: document.getElementById("affection-value"),
            affectionFill: document.getElementById("affection-fill"),
            affectionLevel: document.getElementById("affection-level"),
            characterSelect: document.getElementById("character-select"),
            saveBtn: document.getElementById("save-btn"),
            loadBtn: document.getElementById("load-btn"),
            resetBtn: document.getElementById("reset-btn"),

            // 채팅
            headerName: document.getElementById("header-name"),
            chatMessages: document.getElementById("chat-messages"),
            chatForm: document.getElementById("chat-form"),
            messageInput: document.getElementById("message-input"),
            sendBtn: document.getElementById("send-btn"),
            typingIndicator: document.getElementById("typing-indicator")
        };

        this.init();
    }

    /**
     * 앱 초기화
     */
    init() {
        this.bindEvents();
        this.checkSavedApiKey();
    }

    /**
     * 이벤트 바인딩
     */
    bindEvents() {
        // API 키 입력
        this.elements.apiSubmitBtn.addEventListener("click", () => this.handleApiKeySubmit());
        this.elements.apiKeyInput.addEventListener("keypress", (e) => {
            if (e.key === "Enter") this.handleApiKeySubmit();
        });

        // 채팅 폼
        this.elements.chatForm.addEventListener("submit", (e) => this.handleSendMessage(e));

        // 캐릭터 선택
        this.elements.characterSelect.addEventListener("change", (e) => {
            this.changeCharacter(e.target.value);
        });

        // 저장/불러오기
        this.elements.saveBtn.addEventListener("click", () => this.handleSave());
        this.elements.loadBtn.addEventListener("click", () => this.handleLoad());
        this.elements.resetBtn.addEventListener("click", () => this.handleReset());

        // 엔딩 모달 닫기
        this.elements.endingCloseBtn.addEventListener("click", () => {
            this.elements.endingModal.classList.add("hidden");
        });
    }

    /**
     * 저장된 API 키 확인
     */
    checkSavedApiKey() {
        const savedKey = storageManager.loadApiKey();
        if (savedKey) {
            this.elements.apiKeyInput.value = savedKey;
        }
    }

    /**
     * API 키 제출 처리
     */
    async handleApiKeySubmit() {
        const apiKey = this.elements.apiKeyInput.value.trim();

        if (!apiKey) {
            alert("API 키를 입력해주세요.");
            return;
        }

        // API 키 형식 검증 (Groq: gsk_..., Gemini: AIza..., OpenAI: sk-...)
        if (!apiKey.startsWith("sk-") && !apiKey.startsWith("AIza") && !apiKey.startsWith("gsk_")) {
            alert("올바른 API 키 형식이 아닙니다.\n\n• Groq: gsk_로 시작\n• Gemini: AIza로 시작\n• OpenAI: sk-로 시작");
            return;
        }

        // API 키 설정 및 저장 (자동으로 제공자 감지)
        aiClient.setApiKey(apiKey);
        storageManager.saveApiKey(apiKey);

        // 모달 숨기고 앱 표시
        this.elements.apiModal.classList.add("hidden");
        this.elements.app.classList.remove("hidden");

        // 게임 시작
        this.startGame();
    }

    /**
     * 게임 시작
     */
    startGame() {
        // 저장된 상태 확인
        const savedState = storageManager.loadCurrentState();

        if (savedState) {
            // 저장된 상태로 복원
            this.character = Character.fromSaveData(savedState.character);
            this.chatHistory = savedState.chatHistory || [];

            if (this.character) {
                this.elements.characterSelect.value = this.character.id;
            } else {
                this.character = createCharacter("sakura");
            }
        } else {
            // 새 게임
            this.character = createCharacter("sakura");
        }

        this.affectionSystem = new AffectionSystem(this.character);
        this.updateUI();
        this.renderChatHistory();

        // 첫 방문이면 인사말 추가
        if (this.chatHistory.length === 0) {
            this.addAIMessage(this.character.getGreeting());
        }
    }

    /**
     * 캐릭터 변경
     * @param {string} characterId 
     */
    changeCharacter(characterId) {
        if (this.chatHistory.length > 0) {
            if (!confirm("캐릭터를 변경하면 현재 대화가 초기화됩니다. 계속하시겠습니까?")) {
                this.elements.characterSelect.value = this.character.id;
                return;
            }
        }

        this.character = createCharacter(characterId);
        this.affectionSystem = new AffectionSystem(this.character);
        this.chatHistory = [];

        this.updateUI();
        this.elements.chatMessages.innerHTML = "";

        // 새 캐릭터 인사말
        this.addAIMessage(this.character.getGreeting());
        this.saveCurrentState();
    }

    /**
     * UI 업데이트
     */
    updateUI() {
        const levelInfo = this.affectionSystem.getLevelInfo();

        this.elements.characterAvatar.textContent = this.character.emoji;
        this.elements.characterName.textContent = this.character.name;
        this.elements.characterAge.textContent = `${this.character.age}세`;
        this.elements.headerName.textContent = this.character.name;

        this.elements.affectionValue.textContent = this.character.affection;
        this.elements.affectionFill.style.width = `${this.character.affection}%`;
        this.elements.affectionLevel.textContent = `${levelInfo.icon} ${levelInfo.label}`;
    }

    /**
     * 채팅 기록 렌더링
     */
    renderChatHistory() {
        this.elements.chatMessages.innerHTML = "";

        for (const msg of this.chatHistory) {
            this.addMessageToUI(msg.role === "user" ? "user" : "ai", msg.content, false);
        }

        this.scrollToBottom();
    }

    /**
     * 메시지 전송 처리
     * @param {Event} e 
     */
    async handleSendMessage(e) {
        e.preventDefault();

        if (this.isWaitingResponse) return;

        const message = this.elements.messageInput.value.trim();
        if (!message) return;

        // 입력창 비우기
        this.elements.messageInput.value = "";

        // 사용자 메시지 추가
        this.addUserMessage(message);

        // 호감도 분석
        const affectionChange = this.affectionSystem.analyzeMessage(message);

        // AI 응답 요청
        this.isWaitingResponse = true;
        this.elements.sendBtn.disabled = true;
        this.showTypingIndicator();

        try {
            const response = await aiClient.chat(this.character, this.chatHistory);

            // 호감도 변경
            const { event } = this.affectionSystem.changeAffection(affectionChange);

            // AI 응답 추가
            this.addAIMessage(response);

            // 호감도 변화 표시
            if (affectionChange !== 0) {
                this.showAffectionChange(affectionChange);
            }

            // 이벤트 처리 (레벨 변화, 엔딩 등)
            if (event) {
                if (event.includes("ENDING")) {
                    this.showEnding(event);
                } else {
                    this.addSystemMessage(event);
                }
            }

            this.updateUI();
            this.saveCurrentState();

        } catch (error) {
            this.addSystemMessage(`⚠️ ${error.message}`);
        } finally {
            this.isWaitingResponse = false;
            this.elements.sendBtn.disabled = false;
            this.hideTypingIndicator();
        }
    }

    /**
     * 사용자 메시지 추가
     * @param {string} content 
     */
    addUserMessage(content) {
        this.chatHistory.push({ role: "user", content });
        this.addMessageToUI("user", content);
    }

    /**
     * AI 메시지 추가
     * @param {string} content 
     */
    addAIMessage(content) {
        this.chatHistory.push({ role: "assistant", content });
        this.addMessageToUI("ai", content);
    }

    /**
     * 시스템 메시지 추가
     * @param {string} content 
     */
    addSystemMessage(content) {
        this.addMessageToUI("system", content);
    }

    /**
     * UI에 메시지 추가
     * @param {"user" | "ai" | "system"} type 
     * @param {string} content 
     * @param {boolean} animate 
     */
    addMessageToUI(type, content, animate = true) {
        const messageDiv = document.createElement("div");
        messageDiv.className = `message ${type}`;

        if (!animate) {
            messageDiv.style.animation = "none";
        }

        if (type === "system") {
            messageDiv.innerHTML = `<div class="message-bubble">${content}</div>`;
        } else {
            const avatar = type === "user" ? "👤" : this.character.emoji;
            messageDiv.innerHTML = `
                <div class="message-avatar">${avatar}</div>
                <div class="message-bubble">${this.escapeHtml(content)}</div>
            `;
        }

        this.elements.chatMessages.appendChild(messageDiv);
        this.scrollToBottom();
    }

    /**
     * HTML 이스케이프
     * @param {string} text 
     */
    escapeHtml(text) {
        const div = document.createElement("div");
        div.textContent = text;
        return div.innerHTML;
    }

    /**
     * 스크롤 맨 아래로
     */
    scrollToBottom() {
        this.elements.chatMessages.scrollTop = this.elements.chatMessages.scrollHeight;
    }

    /**
     * 타이핑 인디케이터 표시
     */
    showTypingIndicator() {
        this.elements.typingIndicator.classList.remove("hidden");
    }

    /**
     * 타이핑 인디케이터 숨기기
     */
    hideTypingIndicator() {
        this.elements.typingIndicator.classList.add("hidden");
    }

    /**
     * 호감도 변화 알림 표시
     * @param {number} change 
     */
    showAffectionChange(change) {
        const notification = document.createElement("div");
        notification.className = `affection-change ${change > 0 ? "positive" : "negative"}`;
        notification.textContent = change > 0
            ? `💕 호감도 +${change}`
            : `💔 호감도 ${change}`;

        document.body.appendChild(notification);

        setTimeout(() => {
            notification.remove();
        }, 2000);
    }

    /**
     * 엔딩 표시
     * @param {string} endingText 
     */
    showEnding(endingText) {
        this.elements.endingText.textContent = endingText;
        this.elements.endingModal.classList.remove("hidden");
    }

    /**
     * 저장 처리
     */
    handleSave() {
        const slotName = prompt("저장 슬롯 이름을 입력하세요:", `save_${Date.now()}`);
        if (!slotName) return;

        const success = storageManager.saveToSlot(slotName, {
            character: this.character,
            chatHistory: this.chatHistory
        });

        if (success) {
            alert("저장되었습니다! 💾");
        } else {
            alert("저장에 실패했습니다.");
        }
    }

    /**
     * 불러오기 처리
     */
    handleLoad() {
        const slots = storageManager.getAllSlots();
        const slotNames = Object.keys(slots);

        if (slotNames.length === 0) {
            alert("저장된 데이터가 없습니다.");
            return;
        }

        const slotList = slotNames.map(name => {
            const slot = slots[name];
            return `${name}: ${slot.displayName}`;
        }).join("\n");

        const slotName = prompt(`불러올 슬롯을 입력하세요:\n\n${slotList}`);
        if (!slotName) return;

        const saveData = storageManager.loadFromSlot(slotName);
        if (!saveData) {
            alert("해당 슬롯을 찾을 수 없습니다.");
            return;
        }

        this.character = Character.fromSaveData(saveData.character);
        if (!this.character) {
            alert("캐릭터 데이터를 복원할 수 없습니다.");
            return;
        }

        this.chatHistory = saveData.chatHistory || [];
        this.affectionSystem = new AffectionSystem(this.character);
        this.elements.characterSelect.value = this.character.id;

        this.updateUI();
        this.renderChatHistory();
        this.saveCurrentState();

        alert("불러오기 완료! 📂");
    }

    /**
     * 리셋 처리
     */
    handleReset() {
        if (!confirm("정말 처음부터 다시 시작하시겠습니까? 현재 대화가 삭제됩니다.")) {
            return;
        }

        this.character = createCharacter(this.character.id);
        this.affectionSystem = new AffectionSystem(this.character);
        this.chatHistory = [];

        storageManager.clearCurrentState();

        this.updateUI();
        this.elements.chatMessages.innerHTML = "";
        this.addAIMessage(this.character.getGreeting());
    }

    /**
     * 현재 상태 저장 (자동 저장)
     */
    saveCurrentState() {
        storageManager.saveCurrentState({
            character: this.character,
            chatHistory: this.chatHistory
        });
    }
}

// 앱 시작
document.addEventListener("DOMContentLoaded", () => {
    new ChatApp();
});
