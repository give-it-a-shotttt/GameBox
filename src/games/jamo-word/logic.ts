export const CHO = [...'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'], JUNG = [...'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ'], JONG = ['', ...'ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ'];
export const CONS = [...'ㄱㄴㄷㄹㅁㅂㅅㅇㅈㅊㅋㅌㅍㅎ'], VOW = [...'ㅏㅑㅓㅕㅗㅛㅜㅠㅡㅣ'];
export const split = (w: string) => [...w].flatMap(c => { const n = c.charCodeAt(0) - 0xac00; return [CHO[Math.floor(n / 588)]!, JUNG[Math.floor((n % 588) / 28)]!, JONG[n % 28]!].filter(Boolean); });
export function join(j: string[]): string { let o = ''; for (let i = 0; i + 2 < j.length + 0; i += 3) { const a = CHO.indexOf(j[i]!), b = JUNG.indexOf(j[i + 1]!), c = JONG.indexOf(j[i + 2]!); if (a < 0 || b < 0 || c < 1) return ''; o += String.fromCharCode(0xac00 + a * 588 + b * 28 + c); } return o; }
/** 받침 있는 두 글자 낱말(자모 여섯 개, 겹자모 없음) */
export const WORDS = `감정 강산 건강 결정 경험 공간 공룡 공연 공원 공항 관심 구멍 국민 군밤 궁궐 극장 기쁨 김장 낙엽 난간 남극 남산 냉장 농담 농업 눈물 단풍 달님 달걀 담장 당근 덕담 동굴 동산 동전 동물 등산 등불 땅콩 만남 만약 말씀 명절 목장 목욕 문장 문학 물건 물결 물감 물병 민속 믿음 반찬 발견 발명 발음 밥상 방송 방학 벌집 법원 별빛 병원 보석 볼링 북극 분홍 불꽃 불빛 비밀 산골 산삼 살림 삼촌 상품 색깔 생일 생각 생선 선물 선생 설날 설탕 성공 성장 손길 손님 손목 손톱 송편 수박 숙면 순간 숨결 식물 식당 신발 신문 심장 쌀밥 악단 안녕 안전 약국 약속 양말 양념 언덕 얼굴 얼음 여행 연필 열쇠 영웅 영혼 옥상 온천 용감 용궁 우정 운명 운전 울산 웃음 월급 윤곽 음식 음악 응원 인간 인형 일출 일몰 입맛 입술 작업 작품 잔디 잠옷 장난 장갑 장독 전통 전등 절약 점심 정답 정문 정말 정성 종각 종일 중심 증손 직업 진실 질문 집안 찜질 참견 창문 청춘 청년 촛불 축복 출발 출석 충전 친척 칠판 칭찬 탐험 태양 통일 통신 특별 판단 팥죽 평균 폭발 풍선 풍경 필통 학문 학습 학급 한글 한복 한강 할인 합격 항공 행복 현관 현실 형님 활짝 황금 회장 효능 흥분 흙탕 희망`.split(/\s+/)
  .filter(w => { const j = split(w); return j.length === 6 && j.every(c => CONS.includes(c) || VOW.includes(c)); });
export type Mark = 'hit' | 'near' | 'miss';
export function judge(guess: string[], ans: string[]): Mark[] {
  const m: Mark[] = guess.map((g, i) => (g === ans[i] ? 'hit' : 'miss')), left = ans.filter((_, i) => m[i] !== 'hit');
  guess.forEach((g, i) => { if (m[i] === 'hit') return; const k = left.indexOf(g); if (k >= 0) { left.splice(k, 1); m[i] = 'near'; } }); return m;
}
