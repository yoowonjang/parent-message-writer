export const MAX_MEMO_LENGTH = 300;

// 010-1234-5678, 010 1234 5678, 01012345678, +82 10-1234-5678 같은 휴대전화 번호를 찾는다.
const MOBILE_PHONE =
  /(?<!\d)(?:\+?82[\s.-]*0?|0)1[016789][\s.-]*\d{3,4}[\s.-]*\d{4}(?!\d)/;

// 메모에 문제가 있으면 안내 문구를, 없으면 null을 돌려준다.
export function checkMemo(memo: string): string | null {
  if (memo.trim() === "") {
    return "메모를 적어 주세요. 예: 숙제 안 함, 이차함수, 집중 좋음";
  }
  if (memo.length > MAX_MEMO_LENGTH) {
    return `지금 ${memo.length}자입니다. ${MAX_MEMO_LENGTH}자 이내로 줄여 주세요.`;
  }
  // 전각 숫자(０１０)로 적은 번호도 찾도록 글자 모양을 통일한 뒤 검사한다.
  if (MOBILE_PHONE.test(memo.normalize("NFKC"))) {
    return "휴대전화 번호가 들어 있습니다. 번호를 지우고 다시 눌러 주세요.";
  }
  return null;
}
