// 화면과 서버가 함께 쓰는 제한 시간과 안내 문구다.
export const DRAFT_TIMEOUT_MS = 30_000;

export const TIMED_OUT =
  "30초 안에 답이 오지 않아 멈췄습니다. 메모는 그대로 있으니 다시 눌러 주세요.";

export const REQUEST_FAILED =
  "문자를 만들지 못했습니다. 메모는 그대로 있으니 인터넷 연결을 확인하고 다시 눌러 주세요.";

export function isTimeout(error: unknown): boolean {
  return error instanceof Error && error.name === "TimeoutError";
}
