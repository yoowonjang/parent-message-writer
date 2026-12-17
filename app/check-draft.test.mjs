import assert from "node:assert/strict";
import { test } from "node:test";
import { getDraftNotices } from "./check-draft.ts";

test("같은 메모로 만든 알맞은 길이의 초안에는 안내가 없다", () => {
  const draft = "계산을 했습니다. ".repeat(8).trim();
  assert.deepEqual(getDraftNotices(draft, "메모", "메모"), []);
});

test("메모를 바꾸면 이전 메모의 초안이라고 알린다", () => {
  const notices = getDraftNotices("초안입니다.", "새 메모", "이전 메모");
  assert.equal(notices.length, 1);
  assert.match(notices[0], /이전 메모/);
});

test("8문장이나 400자를 넘으면 줄여 달라고 알린다", () => {
  const nine = "계산을 했습니다. ".repeat(9).trim();
  assert.match(getDraftNotices(nine, "", "")[0], /9문장/);
  assert.match(getDraftNotices("가".repeat(401), "", "")[0], /401자/);
});

test("소수점은 문장의 끝으로 세지 않는다", () => {
  const draft = "0.5와 1.5를 더했습니다. ".repeat(8).trim();
  assert.deepEqual(getDraftNotices(draft, "", ""), []);
});
