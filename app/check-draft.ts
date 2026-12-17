export const MAX_DRAFT_LENGTH = 400;
export const MAX_DRAFT_SENTENCES = 8;

// 문장 부호 뒤가 띄어쓰기이거나 글의 끝일 때만 나눈다. 0.5 같은 숫자는 나누지 않는다.
function countSentences(text: string): number {
  return text.split(/[.!?]+(?=\s|$)/).filter((part) => part.trim() !== "")
    .length;
}

// 복사하기 전에 선생님이 알아야 할 안내를 모은다. draftMemo는 초안을 만들 때 쓴 메모다.
export function getDraftNotices(
  draft: string,
  memo: string,
  draftMemo: string,
): string[] {
  const notices: string[] = [];
  if (memo !== draftMemo) {
    notices.push("이 초안은 이전 메모로 만든 것입니다. 복사하기 전에 확인하세요.");
  }
  const sentences = countSentences(draft);
  if (draft.length > MAX_DRAFT_LENGTH) {
    notices.push(`지금 ${draft.length}자입니다. 길어요, 줄여 주세요.`);
  } else if (sentences > MAX_DRAFT_SENTENCES) {
    notices.push(`지금 ${sentences}문장입니다. 길어요, 줄여 주세요.`);
  }
  return notices;
}
