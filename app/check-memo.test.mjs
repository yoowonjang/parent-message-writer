import assert from "node:assert/strict";
import { test } from "node:test";
import { checkMemo } from "./check-memo.ts";

test("짧은 수업 메모는 통과한다", () => {
  assert.equal(checkMemo("숙제 안 함, 이차함수, 집중 좋음"), null);
});

test("빈 메모와 공백뿐인 메모를 막는다", () => {
  for (const memo of ["", "   ", "\n\t "]) {
    assert.match(checkMemo(memo) ?? "", /적어 주세요/);
  }
});

test("300자까지 받고 301자부터 막는다", () => {
  assert.equal(checkMemo("가".repeat(300)), null);
  assert.match(checkMemo("가".repeat(301)) ?? "", /301자/);
});

test("휴대전화 번호가 있으면 막는다", () => {
  const phones = [
    "010-1234-5678",
    "010 1234 5678",
    "01012345678",
    "010.1234.5678",
    "011-123-4567",
    "+82 10-1234-5678",
    "０１０-１２３４-５６７８",
  ];
  for (const phone of phones) {
    const memo = `${phone}, 숙제 안 함`;
    assert.match(checkMemo(memo) ?? "", /휴대전화 번호/, phone);
  }
});

test("점수, 쪽수, 날짜는 전화번호로 보지 않는다", () => {
  const memos = [
    "시험 85점, 지난번 70점",
    "교재 101쪽부터 1234번까지",
    "2026-12-17 보강, 10문제 중 8개 맞음",
  ];
  for (const memo of memos) {
    assert.equal(checkMemo(memo), null, memo);
  }
});
