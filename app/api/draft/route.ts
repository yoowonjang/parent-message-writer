import { checkMemo, getMemoClarification } from "@/app/check-memo";
import { buildRequest, readDraft } from "@/app/draft-message";
import {
  DRAFT_TIMEOUT_MS,
  isTimeout,
  REQUEST_FAILED,
  TIMED_OUT,
} from "@/app/draft-request";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const memo: unknown = body?.memo;
  if (typeof memo !== "string") {
    return Response.json({ error: REQUEST_FAILED }, { status: 400 });
  }

  // 화면에서 검사했더라도 AI에 보내기 전에 서버에서 한 번 더 막는다.
  const memoError = checkMemo(memo);
  if (memoError !== null) {
    return Response.json({ memoError }, { status: 400 });
  }

  const clarification = getMemoClarification(memo);
  if (clarification !== null) {
    return Response.json({ memoError: clarification }, { status: 422 });
  }

  try {
    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      },
      body: JSON.stringify(buildRequest(memo)),
      signal: AbortSignal.timeout(DRAFT_TIMEOUT_MS),
    });
    if (!response.ok) {
      throw new Error(`OpenAI 응답 코드 ${response.status}`);
    }

    const result = readDraft(await response.json());
    return Response.json(result, { status: "draft" in result ? 200 : 422 });
  } catch (error) {
    if (isTimeout(error)) {
      console.error("문자 만들기 실패: 제한 시간 초과");
      return Response.json({ error: TIMED_OUT }, { status: 504 });
    }
    // 메모와 문자 내용은 남기지 않고 오류 종류만 기록한다.
    console.error(
      "문자 만들기 실패:",
      error instanceof SyntaxError
        ? "AI 응답 형식 오류"
        : error instanceof Error
          ? error.message
          : "알 수 없는 오류",
    );
    return Response.json({ error: REQUEST_FAILED }, { status: 502 });
  }
}
