/**
 * 호감도 시스템
 * 
 * 대화 내용을 분석하여 호감도를 증감시키고,
 * 엔딩 조건을 체크합니다.
 */

const AFFECTION_LEVELS = {
    cold: { min: 0, max: 30, icon: "🧊", label: "차가움" },
    warm: { min: 31, max: 60, icon: "☀️", label: "친근함" },
    love: { min: 61, max: 100, icon: "💕", label: "연인" }
};

// 키워드별 호감도 변화량
const POSITIVE_KEYWORDS = [
    { words: ["사랑해", "좋아해"], score: 5 },
    { words: ["예뻐", "귀여워", "멋져", "최고"], score: 3 },
    { words: ["보고싶", "좋아", "고마워", "응원", "파이팅"], score: 2 },
    { words: ["ㅎㅎ", "ㅋㅋ", "웃기", "재밌", "행복"], score: 1 }
];

const NEGATIVE_KEYWORDS = [
    { words: ["싫어", "짜증나", "꺼져"], score: -5 },
    { words: ["바보", "못생", "별로", "재미없"], score: -3 },
    { words: ["귀찮", "그만", "안해"], score: -2 }
];

/**
 * 호감도 시스템 클래스
 */
class AffectionSystem {
    constructor(character) {
        this.character = character;
    }

    /**
     * 현재 레벨 정보 반환
     */
    getLevelInfo() {
        const level = this.character.getAffectionLevel();
        return AFFECTION_LEVELS[level];
    }

    /**
     * 사용자 메시지 분석하여 호감도 변화량 계산
     * @param {string} message 
     * @returns {number} -5 ~ +5
     */
    analyzeMessage(message) {
        const lowerMessage = message.toLowerCase();
        let score = 0;

        // 긍정 키워드 체크
        for (const group of POSITIVE_KEYWORDS) {
            for (const word of group.words) {
                if (lowerMessage.includes(word)) {
                    score += group.score;
                    break; // 같은 그룹에서 하나만 카운트
                }
            }
        }

        // 부정 키워드 체크
        for (const group of NEGATIVE_KEYWORDS) {
            for (const word of group.words) {
                if (lowerMessage.includes(word)) {
                    score += group.score;
                    break;
                }
            }
        }

        // 기본 대화도 조금씩 호감도 상승
        if (score === 0 && message.length > 5) {
            score = 1;
        }

        // -5 ~ +5 범위 제한
        return Math.max(-5, Math.min(5, score));
    }

    /**
     * 호감도 변경 및 이벤트 체크
     * @param {number} amount 
     * @returns {{ newAffection: number, event: string | null }}
     */
    changeAffection(amount) {
        const oldLevel = this.character.getAffectionLevel();
        const newAffection = this.character.addAffection(amount);
        const newLevel = this.character.getAffectionLevel();

        let event = null;

        // 레벨 변화 감지
        if (oldLevel !== newLevel) {
            if (newLevel === "warm") {
                event = `💫 ${this.character.name}와(과) 조금 가까워진 것 같아요!`;
            } else if (newLevel === "love") {
                event = `💕 ${this.character.name}이(가) 당신을 특별하게 생각하는 것 같아요...`;
            } else if (newLevel === "cold" && oldLevel === "warm") {
                event = `💔 ${this.character.name}와(과) 거리가 조금 멀어진 것 같아요...`;
            }
        }

        // 엔딩 체크
        if (newAffection >= 100) {
            event = this.getGoodEnding();
        } else if (newAffection <= 0 && amount < 0) {
            event = this.getBadEnding();
        }

        return { newAffection, event };
    }

    /**
     * 굿 엔딩 텍스트
     */
    getGoodEnding() {
        const name = this.character.name;
        return `🎀✨ GOOD ENDING ✨🎀

${name}: "저... 사실 오빠한테 하고 싶은 말이 있어..."

${name}: "그동안 고마웠어. 오빠랑 이야기하면 너무 행복해..."

${name}: "나... 오빠 좋아해. 진심이야... ♥"

💕 축하합니다! ${name}와(과) 연인이 되었습니다! 💕`;
    }

    /**
     * 배드 엔딩 텍스트
     */
    getBadEnding() {
        const name = this.character.name;
        return `💔 BAD ENDING 💔

${name}: "...미안한데, 더 이상 얘기하고 싶지 않아."

${name}: "다음에... 아니, 됐어."

😢 ${name}와(과) 멀어져 버렸습니다...`;
    }

    /**
     * 호감도 진행률 (0-100)
     */
    getProgress() {
        return this.character.affection;
    }
}
