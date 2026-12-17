import assert from "node:assert/strict";
import { test } from "node:test";
import { createRateLimiter } from "./rate-limit.ts";

test("정한 횟수까지 받고 그다음 요청은 막는다", () => {
  const allow = createRateLimiter({ limit: 3, windowMs: 1000 });
  assert.deepEqual(
    [0, 1, 2, 3].map((now) => allow("가", now)),
    [true, true, true, false],
  );
});

test("다른 곳에서 온 요청은 따로 센다", () => {
  const allow = createRateLimiter({ limit: 1, windowMs: 1000 });
  assert.equal(allow("가", 0), true);
  assert.equal(allow("가", 1), false);
  assert.equal(allow("나", 1), true);
});

test("정한 시간이 지나면 다시 받는다", () => {
  const allow = createRateLimiter({ limit: 1, windowMs: 1000 });
  assert.equal(allow("가", 0), true);
  assert.equal(allow("가", 999), false);
  assert.equal(allow("가", 1000), true);
});

test("기억하는 주소가 가득 차면 새 주소를 막고, 시간이 지나면 비운다", () => {
  const allow = createRateLimiter({ limit: 1, windowMs: 1000, maxKeys: 2 });
  assert.equal(allow("가", 0), true);
  assert.equal(allow("나", 0), true);
  assert.equal(allow("다", 1), false);
  assert.equal(allow("다", 1000), true);
});
