"use client";

import { useState, type FormEvent } from "react";

// AI를 연결하기 전까지 화면을 확인하려고 쓰는 가짜 초안이다.
const SAMPLE_DRAFT =
  "안녕하세요, 맨투맨수학학원입니다. 오늘 [학생]은 이차함수를 공부했고, 수업에 잘 집중했습니다. 다만 이번 숙제를 해 오지 않았습니다.";

export default function MessageWriter() {
  const [memo, setMemo] = useState("");
  const [draft, setDraft] = useState<string | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setDraft(SAMPLE_DRAFT);
  }

  return (
    <>
      <form onSubmit={handleSubmit} className="mt-10">
        <label htmlFor="memo" className="text-lg font-semibold">
          수업 메모
        </label>
        <textarea
          id="memo"
          value={memo}
          onChange={(event) => setMemo(event.target.value)}
          aria-describedby="memo-notice"
          autoComplete="off"
          spellCheck={false}
          placeholder="예: 숙제 안 함, 이차함수, 집중 좋음"
          className="graph-paper mt-3 block w-full resize-y border border-grid-strong px-4 text-lg placeholder:text-ink-soft"
        />
        <p id="memo-notice" className="mt-3 font-semibold text-warning">
          학생 이름, 연락처, 학교명은 적지 마세요.
        </p>
        <button
          type="submit"
          className="mt-5 w-full rounded-lg bg-board px-7 py-3 text-lg font-semibold text-white hover:bg-board-dark sm:w-auto"
        >
          문자 만들기
        </button>
      </form>

      <section aria-labelledby="draft-title" className="mt-12">
        <h2 id="draft-title" className="text-lg font-semibold">
          문자 초안
        </h2>
        <div aria-live="polite" className="mt-3">
          {draft === null ? (
            <p className="text-ink-soft">
              메모를 적고 문자 만들기를 누르면 여기에 초안이 나옵니다.
            </p>
          ) : (
            <>
              <p className="w-full rounded-3xl rounded-bl-sm bg-marker px-6 py-5 text-lg leading-8 break-keep sm:max-w-xl">
                {draft}
              </p>
              <p className="mt-3 text-ink-soft">
                화면 확인용 예시입니다. 적은 메모는 아직 반영되지 않습니다.
              </p>
            </>
          )}
        </div>
      </section>
    </>
  );
}
