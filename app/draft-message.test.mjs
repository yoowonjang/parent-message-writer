import assert from "node:assert/strict";
import { test } from "node:test";
import { buildRequest, GREETING, readDraft } from "./draft-message.ts";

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
    enoughInfo: true,
    message: " [학생]은 이차함수를 공부했습니다. ",
  });
  assert.equal(
    readDraft(reply(text)),
    `${GREETING} [학생]은 이차함수를 공부했습니다.`,
  );
});

test("정보가 부족하면 문자를 만들지 않는다", () => {
  const text = JSON.stringify({ enoughInfo: false, message: "" });
  assert.equal(readDraft(reply(text)), null);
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
