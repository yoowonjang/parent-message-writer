import assert from "node:assert/strict";
import { test } from "node:test";
import {
  buildRequest,
  describeFailure,
  GREETING,
  OpenAIError,
  readDraft,
} from "./draft-message.ts";

function reply(content, status = "completed") {
  return {
    status,
    output: [
      { type: "reasoning" },
      { type: "message", content: [{ type: "output_text", text: content }] },
    ],
  };
}

test("정해진 인사말을 붙여 문자를 완성한다", () => {
  const text = JSON.stringify({
    items: [{ memo: "이차함수", kind: "fact" }],
    question: "",
    message: " [학생]은 이차함수를 공부했습니다. ",
  });
  assert.deepEqual(readDraft(reply(text)), {
    draft: `${GREETING} [학생]은 이차함수를 공부했습니다.`,
  });
});

test("정보가 부족하면 문자를 만들지 않는다", () => {
  const text = JSON.stringify({ items: [], question: "", message: "" });
  const result = readDraft(reply(text));
  assert.equal(Object.hasOwn(result, "draft"), false);
  assert.match(result.memoError, /더 적어 주세요/);
});

test("끊기거나 거절된 응답은 오류로 처리한다", () => {
  assert.throws(() => readDraft(reply("{", "incomplete")));
  assert.throws(() =>
    readDraft({
      status: "completed",
      output: [{ type: "message", content: [{ type: "refusal" }] }],
    }),
  );
});

test("메모를 OpenAI 대화 기록으로 저장하지 않는다", () => {
  assert.equal(buildRequest("숙제 안 함").store, false);
});

test("뜻이 애매하면 AI가 함께 보낸 문자를 버리고 질문을 보여 준다", () => {
  const unclear = (question) =>
    readDraft(
      reply(
        JSON.stringify({
          items: [
            { memo: "숙제 안 함", kind: "concern" },
            { memo: "떠듬", kind: "unclear" },
          ],
          question,
          message: "추측해서 만든 문장은 보여 주지 않습니다.",
        }),
      ),
    );
  assert.deepEqual(unclear("‘떠듬’은 무슨 뜻인가요?"), {
    memoError: "‘떠듬’은 무슨 뜻인가요?",
  });
  // 질문이 비어 있어도 초안 대신 안내가 나온다.
  assert.match(unclear("").memoError, /어떤 뜻인지/);
});

test("성격 평가나 비교가 있으면 문자를 버리고 본 행동을 적어 달라고 한다", () => {
  const text = JSON.stringify({
    items: [
      { memo: "일차함수", kind: "fact" },
      { memo: "의지 없음", kind: "judgment" },
    ],
    question: "",
    message: "의지가 부족한 모습이 있었습니다.",
  });
  const result = readDraft(reply(text));
  assert.equal(Object.hasOwn(result, "draft"), false);
  assert.match(result.memoError, /‘의지 없음’ 대신.*본 행동/);
});

test("로그에 남길 말에는 키와 메모가 들어가지 않는다", () => {
  let headerError;
  try {
    new Headers({ Authorization: "Bearer sk-FAKE\nKEY" });
  } catch (error) {
    headerError = error;
  }
  assert.match(headerError.message, /sk-FAKE/);
  assert.equal(describeFailure(headerError), "요청을 보내지 못함 (TypeError)");

  let jsonError;
  try {
    JSON.parse("가짜 메모 내용");
  } catch (error) {
    jsonError = error;
  }
  assert.equal(describeFailure(jsonError), "AI 응답 형식 오류");
  assert.equal(describeFailure("sk-FAKE"), "알 수 없는 오류");
});

test("OpenAI 응답 코드와 우리가 정한 오류 문구는 로그에 남긴다", () => {
  assert.equal(
    describeFailure(new OpenAIError("OpenAI 응답 코드 401")),
    "OpenAI 응답 코드 401",
  );
  assert.throws(
    () => readDraft({ status: "incomplete" }),
    (error) => describeFailure(error) === "AI 응답이 완성되지 않았습니다.",
  );
});
