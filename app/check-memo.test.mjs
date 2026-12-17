import assert from "node:assert/strict";
import { test } from "node:test";
import { checkMemo, getMemoClarification } from "./check-memo.ts";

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

test("떠듬은 두 가지 뜻을 보여 주고 메모 수정을 요청한다", () => {
  const question = getMemoClarification("숙제 안 함, 떠듬, 수학 문제 잘 풀었음");
  assert.match(question ?? "", /떠들었음/);
  assert.match(question ?? "", /말을 더듬었음/);
  assert.match(question ?? "", /메모/);
});

test("뜻이 분명한 수업 행동은 추가 확인 없이 통과한다", () => {
  assert.equal(getMemoClarification("숙제 안 함, 떠들었음, 산만함"), null);
  assert.equal(getMemoClarification("말을 더듬었음"), null);
});

test("괄호나 다른 기호로 나눈 휴대전화 번호도 막는다", () => {
  const phones = [
    "(010)1234-5678",
    "010)1234-5678",
    "010–1234–5678",
    "010/1234/5678",
    "010·1234·5678",
    "010,1234,5678",
    "010_1234_5678",
    "010 - 1234 - 5678",
    "010    1234    5678",
    "010 ---- 1234 ---- 5678",
    "+82 (0)10-1234-5678",
  ];
  for (const phone of phones) {
    assert.match(checkMemo(`숙제 안 함 ${phone}`) ?? "", /번호를 지우고/, phone);
  }
});

test("숫자가 많은 수업 메모는 전화번호로 보지 않는다", () => {
  for (const memo of [
    "단원평가 82점, 10문제 중 8개, 교재 1234쪽",
    "점수 82, 100, 95, 교재 110~115쪽",
    "2026-12-17 시험 범위 101~160쪽, 1600번부터 1650번",
  ]) {
    assert.equal(checkMemo(memo), null, memo);
  }
});
