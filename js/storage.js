/**
 * 저장/불러오기 관리
 * 
 * localStorage를 사용하여 대화 기록과 게임 상태를 저장합니다.
 */

const STORAGE_KEYS = {
    API_KEY: "romance_chat_api_key",
    CURRENT_SAVE: "romance_chat_current",
    SAVE_SLOTS: "romance_chat_saves"
};

class StorageManager {
    /**
     * API 키 저장
     * @param {string} key 
     */
    saveApiKey(key) {
        try {
            localStorage.setItem(STORAGE_KEYS.API_KEY, key);
        } catch (e) {
            console.warn("API 키 저장 실패:", e);
        }
    }

    /**
     * API 키 불러오기
     * @returns {string | null}
     */
    loadApiKey() {
        try {
            return localStorage.getItem(STORAGE_KEYS.API_KEY);
        } catch (e) {
            return null;
        }
    }

    /**
     * 현재 게임 상태 저장 (자동 저장)
     * @param {Object} state 
     */
    saveCurrentState(state) {
        try {
            const saveData = {
                character: state.character.toJSON(),
                chatHistory: state.chatHistory,
                savedAt: new Date().toISOString()
            };
            localStorage.setItem(STORAGE_KEYS.CURRENT_SAVE, JSON.stringify(saveData));
        } catch (e) {
            console.warn("상태 저장 실패:", e);
        }
    }

    /**
     * 현재 게임 상태 불러오기
     * @returns {Object | null}
     */
    loadCurrentState() {
        try {
            const data = localStorage.getItem(STORAGE_KEYS.CURRENT_SAVE);
            if (!data) return null;
            return JSON.parse(data);
        } catch (e) {
            return null;
        }
    }

    /**
     * 슬롯에 저장
     * @param {string} slotName 
     * @param {Object} state 
     */
    saveToSlot(slotName, state) {
        try {
            const slots = this.getAllSlots();
            slots[slotName] = {
                character: state.character.toJSON(),
                chatHistory: state.chatHistory,
                savedAt: new Date().toISOString(),
                displayName: `${state.character.name} - 호감도 ${state.character.affection}`
            };
            localStorage.setItem(STORAGE_KEYS.SAVE_SLOTS, JSON.stringify(slots));
            return true;
        } catch (e) {
            console.warn("슬롯 저장 실패:", e);
            return false;
        }
    }

    /**
     * 슬롯에서 불러오기
     * @param {string} slotName 
     * @returns {Object | null}
     */
    loadFromSlot(slotName) {
        try {
            const slots = this.getAllSlots();
            return slots[slotName] || null;
        } catch (e) {
            return null;
        }
    }

    /**
     * 모든 저장 슬롯 조회
     * @returns {Object}
     */
    getAllSlots() {
        try {
            const data = localStorage.getItem(STORAGE_KEYS.SAVE_SLOTS);
            if (!data) return {};
            return JSON.parse(data);
        } catch (e) {
            return {};
        }
    }

    /**
     * 슬롯 삭제
     * @param {string} slotName 
     */
    deleteSlot(slotName) {
        try {
            const slots = this.getAllSlots();
            delete slots[slotName];
            localStorage.setItem(STORAGE_KEYS.SAVE_SLOTS, JSON.stringify(slots));
        } catch (e) {
            console.warn("슬롯 삭제 실패:", e);
        }
    }

    /**
     * 현재 상태 초기화
     */
    clearCurrentState() {
        try {
            localStorage.removeItem(STORAGE_KEYS.CURRENT_SAVE);
        } catch (e) {
            console.warn("상태 초기화 실패:", e);
        }
    }

    /**
     * 모든 데이터 초기화 (API 키 제외)
     */
    clearAllData() {
        try {
            localStorage.removeItem(STORAGE_KEYS.CURRENT_SAVE);
            localStorage.removeItem(STORAGE_KEYS.SAVE_SLOTS);
        } catch (e) {
            console.warn("데이터 초기화 실패:", e);
        }
    }
}

// 전역 저장 관리자 인스턴스
const storageManager = new StorageManager();
