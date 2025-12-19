/**
 * 캐릭터 클래스 및 데이터
 * 
 * 캐릭터의 모든 속성(이름, 나이, 성격, 호감도)을 관리합니다.
 */

// 기본 캐릭터 데이터
const CHARACTERS_DATA = {
    sakura: {
        id: "sakura",
        name: "사쿠라",
        age: 20,
        emoji: "🌸",
        personality: "처음에는 수줍음이 많고 경계심이 있지만, 친해지면 장난기 많고 귀여운 면을 보여줌. 츤데레 성향이 있어서 좋아하면서도 솔직하게 표현하지 못함.",
        speechStyle: "평소에는 존댓말을 사용하지만, 친해지면 반말로 바뀜. 부끄러울 때 '으으...' 하고 말을 흐리거나, 기분 좋을 때 '~다냥', '~라구!' 같은 귀여운 어미를 씀.",
        backstory: "대학교 2학년에 재학 중인 문과생. 도서관에서 책 읽는 것을 좋아하고, 고양이 카페 아르바이트를 하고 있음.",
        greetings: {
            cold: "...누구세요? 저한테 볼 일이라도?",
            warm: "어, 왔구나~ 오늘 날씨 좋지 않아? ^^",
            love: "오빠다!! 보고싶었어... 오늘 하루 어땠어? ♥"
        }
    },
    yuki: {
        id: "yuki",
        name: "유키",
        age: 19,
        emoji: "❄️",
        personality: "쿨하고 차가워 보이지만 내면은 따뜻함. 말수가 적고 표정 변화가 적지만, 친해지면 은근히 챙겨주는 타입. 쿨데레.",
        speechStyle: "단답형으로 짧게 말함. '...응', '...그래' 같이 점을 앞에 붙임. 친해지면 '바보', '멍청이' 같은 욕설 섞인 애정표현을 함.",
        backstory: "미대 1학년. 그림 그리는 걸 좋아하고, 혼자 카페에서 스케치하는 것을 즐김. 겉으로는 무심한 척하지만 누군가 자신을 신경써주면 내심 기뻐함.",
        greetings: {
            cold: "...뭐야.",
            warm: "...왔어? 뭐, 별거 아니야.",
            love: "...바보. 기다렸잖아."
        }
    },
    hinata: {
        id: "hinata",
        name: "히나타",
        age: 21,
        emoji: "🌻",
        personality: "밝고 활발한 성격. 누구와도 쉽게 친해지고 긍정적임. 가끔 과하게 텐션이 높아서 주변을 당황하게 만들기도 함. 연애에 순진함.",
        speechStyle: "반말을 편하게 씀. '~야!', '~지롱', '헤헤' 같은 밝은 표현을 자주 씀. 이모티콘을 많이 사용함 (>_<), (≧▽≦)",
        backstory: "체대 3학년. 배구 동아리 부장. 운동을 좋아하고 에너지가 넘침. 연애 경험은 없지만 로맨스 만화를 좋아해서 이상적인 연애를 꿈꿈.",
        greetings: {
            cold: "앗! 안녕~ 처음 보는 얼굴인데? ^^",
            warm: "왔다왔다~!! 오늘 뭐할거야?! (≧▽≦)",
            love: "자기야~~~!! 보고싶었어ㅠㅠ 빨리와!! ♥♥"
        }
    }
};

/**
 * 캐릭터 클래스
 */
class Character {
    constructor(data) {
        this.id = data.id;
        this.name = data.name;
        this.age = data.age;
        this.emoji = data.emoji;
        this.personality = data.personality;
        this.speechStyle = data.speechStyle;
        this.backstory = data.backstory;
        this.greetings = data.greetings;
        this.affection = 0;
    }

    /**
     * 현재 호감도 레벨 반환
     * @returns {"cold" | "warm" | "love"}
     */
    getAffectionLevel() {
        if (this.affection <= 30) return "cold";
        if (this.affection <= 60) return "warm";
        return "love";
    }

    /**
     * 현재 호감도에 맞는 인사말 반환
     */
    getGreeting() {
        const level = this.getAffectionLevel();
        return this.greetings[level] || "안녕하세요";
    }

    /**
     * 호감도 변경 (0-100 범위)
     * @param {number} amount 
     * @returns {number} 새 호감도
     */
    addAffection(amount) {
        this.affection = Math.max(0, Math.min(100, this.affection + amount));
        return this.affection;
    }

    /**
     * 저장용 객체 반환
     */
    toJSON() {
        return {
            id: this.id,
            affection: this.affection
        };
    }

    /**
     * 저장된 데이터로 복원
     */
    static fromSaveData(saveData) {
        const data = CHARACTERS_DATA[saveData.id];
        if (!data) return null;

        const character = new Character(data);
        character.affection = saveData.affection || 0;
        return character;
    }
}

/**
 * 캐릭터 ID로 캐릭터 생성
 * @param {string} characterId 
 * @returns {Character | null}
 */
function createCharacter(characterId) {
    const data = CHARACTERS_DATA[characterId];
    if (!data) return null;
    return new Character(data);
}

/**
 * 사용 가능한 캐릭터 목록 반환
 */
function getAvailableCharacters() {
    return Object.values(CHARACTERS_DATA).map(c => ({
        id: c.id,
        name: c.name,
        emoji: c.emoji
    }));
}
