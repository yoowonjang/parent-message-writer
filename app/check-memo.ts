export const MAX_MEMO_LENGTH = 300;

// 010-1234-5678, (010)1234-5678, 010/1234/5678, +82 10-1234-5678 같은 휴대전화 번호를 찾는다.
// 번호 사이에는 글자와 숫자가 아닌 기호를 세 개까지 허용한다.
const MOBILE_PHONE =
  /(?<!\d)(?:82[^\p{L}\p{N}]{0,3}0?[^\p{L}\p{N}]{0,3}|0)1[016789][^\p{L}\p{N}]{0,3}\d{3,4}[^\p{L}\p{N}]{0,3}\d{4}(?!\d)/u;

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

// 두 가지 뜻으로 읽히는 표현은 AI에 보내기 전에 선생님께 확인한다.
export function getMemoClarification(memo: string): string | null {
  if (/(?<![\p{L}\p{N}])떠듬(?![\p{L}\p{N}])/u.test(memo.normalize("NFC"))) {
    return "‘떠듬’은 ‘수업 중 떠들었음’인가요, ‘말을 더듬었음’인가요? 뜻에 맞게 메모를 고쳐 주세요.";
  }
  return null;
}
