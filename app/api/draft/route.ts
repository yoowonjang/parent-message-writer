import { checkMemo, getMemoClarification } from "@/app/check-memo";
import {
  buildRequest,
  describeFailure,
  OpenAIError,
  readDraft,
} from "@/app/draft-message";
import {
  DRAFT_TIMEOUT_MS,
  isTimeout,
  REQUEST_FAILED,
  TIMED_OUT,
} from "@/app/draft-request";
import { createRateLimiter, TOO_MANY_REQUESTS } from "@/app/rate-limit";

// 여러 선생님이 같은 인터넷을 써도 불편하지 않도록 10분에 30번까지 받는다.
const allowRequest = createRateLimiter({ limit: 30, windowMs: 10 * 60_000 });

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

  // AI를 부르기 직전에만 센다. 주소는 세는 데만 쓰고 로그에 남기지 않는다.
  const address =
    request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  if (!allowRequest(address)) {
    return Response.json({ error: TOO_MANY_REQUESTS }, { status: 429 });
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
      throw new OpenAIError(`OpenAI 응답 코드 ${response.status}`);
    }

    const result = readDraft(await response.json());
    return Response.json(result, { status: "draft" in result ? 200 : 422 });
  } catch (error) {
    if (isTimeout(error)) {
      console.error("문자 만들기 실패: 제한 시간 초과");
      return Response.json({ error: TIMED_OUT }, { status: 504 });
    }
    // 키, 메모, 문자 내용은 남기지 않고 오류 종류만 기록한다.
    console.error("문자 만들기 실패:", describeFailure(error));
    return Response.json({ error: REQUEST_FAILED }, { status: 502 });
  }
}
