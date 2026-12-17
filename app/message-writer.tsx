"use client";

import { useRef, useState, type FormEvent } from "react";
import { getDraftNotices, MAX_DRAFT_LENGTH } from "./check-draft";
import { checkMemo, MAX_MEMO_LENGTH } from "./check-memo";
import {
  DRAFT_TIMEOUT_MS,
  isTimeout,
  REQUEST_FAILED,
  TIMED_OUT,
} from "./draft-request";

type CopyResult = "none" | "copied" | "failed";

export default function MessageWriter() {
  const [memo, setMemo] = useState("");
  const [memoError, setMemoError] = useState<string | null>(null);
  // 처음 만들어진 초안을 따로 두어 선생님이 고쳤는지 비교한다.
  const [originalDraft, setOriginalDraft] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  // 초안을 만들 때 쓴 메모다. 다른 학생의 초안을 복사하지 않도록 지금 메모와 비교한다.
  const [draftMemo, setDraftMemo] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const [copyResult, setCopyResult] = useState<CopyResult>("none");
  const memoInput = useRef<HTMLTextAreaElement>(null);
  const confirmDialog = useRef<HTMLDialogElement>(null);

  const isEdited = originalDraft !== null && draft !== originalDraft;
  const isTooLong = draft.length > MAX_DRAFT_LENGTH;
  const draftNotices = getDraftNotices(draft, memo, draftMemo);

  async function createDraft() {
    setIsCreating(true);
    setMemoError(null);
    setCopyResult("none");
    try {
      const response = await fetch("/api/draft", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ memo }),
        signal: AbortSignal.timeout(DRAFT_TIMEOUT_MS),
      });
      const result: { draft?: string; memoError?: string; error?: string } =
        await response.json();
      if (result.draft === undefined) {
        setMemoError(result.memoError ?? result.error ?? REQUEST_FAILED);
        if (result.memoError !== undefined) memoInput.current?.focus();
        return;
      }
      setOriginalDraft(result.draft);
      setDraft(result.draft);
      setDraftMemo(memo);
    } catch (error) {
      setMemoError(isTimeout(error) ? TIMED_OUT : REQUEST_FAILED);
    } finally {
      setIsCreating(false);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const error = checkMemo(memo);
    setMemoError(error);
    if (error !== null) {
      memoInput.current?.focus();
      return;
    }
    if (isEdited) {
      confirmDialog.current?.showModal();
      return;
    }
    createDraft();
  }

  function handleConfirm() {
    confirmDialog.current?.close();
    createDraft();
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(draft);
      setCopyResult("copied");
    } catch {
      setCopyResult("failed");
    }
  }

  // 앞 학생의 내용이 섞이지 않도록 메모와 초안을 함께 비운다.
  function handleNextStudent() {
    setMemo("");
    setMemoError(null);
    setOriginalDraft(null);
    setDraft("");
    setDraftMemo("");
    setCopyResult("none");
    memoInput.current?.focus();
  }

  return (
    <>
      <form onSubmit={handleSubmit} className="mt-10">
        <div className="flex items-baseline justify-between">
          <label htmlFor="memo" className="text-lg font-semibold">
            수업 메모
          </label>
          <span
            className={`tabular-nums ${memo.length > MAX_MEMO_LENGTH ? "font-semibold text-warning" : "text-ink-soft"}`}
          >
            {memo.length}/{MAX_MEMO_LENGTH}자
          </span>
        </div>
        <textarea
          id="memo"
          ref={memoInput}
          value={memo}
          readOnly={isCreating}
          onChange={(event) => {
            setMemo(event.target.value);
            setMemoError(null);
          }}
          aria-invalid={memoError !== null}
          aria-describedby="memo-notice memo-error"
          autoComplete="off"
          spellCheck={false}
          placeholder="예: 숙제 안 함, 이차함수, 집중 좋음"
          className="graph-paper mt-3 block w-full resize-y border border-grid-strong px-4 text-lg placeholder:text-ink-soft"
        />
        <p id="memo-notice" className="mt-3 font-semibold text-warning">
          학생 이름, 연락처, 학교명은 적지 마세요.
        </p>
        <div id="memo-error" role="alert">
          {memoError !== null && (
            <p className="mt-3 rounded-lg bg-warning px-4 py-3 font-semibold text-white">
              {memoError}
            </p>
          )}
        </div>
        <button
          type="submit"
          disabled={isCreating}
          className="mt-5 w-full rounded-lg bg-board px-7 py-3 text-lg font-semibold text-white hover:bg-board-dark disabled:cursor-wait disabled:opacity-60 sm:w-auto"
        >
          {isCreating ? "문자 만드는 중" : "문자 만들기"}
        </button>
      </form>

      <section aria-labelledby="draft-title" className="mt-12">
        <div className="flex items-baseline justify-between">
          <h2 id="draft-title" className="text-lg font-semibold">
            문자 초안
          </h2>
          {originalDraft !== null && (
            <span
              className={`tabular-nums ${isTooLong ? "font-semibold text-warning" : "text-ink-soft"}`}
            >
              {draft.length}/{MAX_DRAFT_LENGTH}자
            </span>
          )}
        </div>

        {originalDraft === null ? (
          <p className="mt-3 text-ink-soft">
            메모를 적고 문자 만들기를 누르면 여기에 초안이 나옵니다.
          </p>
        ) : (
          <>
            <textarea
              value={draft}
              readOnly={isCreating}
              onChange={(event) => {
                setDraft(event.target.value);
                setCopyResult("none");
              }}
              aria-labelledby="draft-title"
              aria-describedby="draft-notice"
              autoComplete="off"
              spellCheck={false}
              rows={4}
              className="field-sizing-content mt-3 block min-h-32 w-full resize-none rounded-3xl rounded-bl-sm bg-marker px-6 py-5 text-lg leading-8 break-keep"
            />
            <div id="draft-notice" aria-live="polite">
              {draftNotices.map((notice) => (
                <p key={notice} className="mt-3 font-semibold text-warning">
                  {notice}
                </p>
              ))}
            </div>
            <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-5">
              <button
                type="button"
                onClick={handleCopy}
                disabled={isCreating || draft.trim() === ""}
                className="w-full rounded-lg border-2 border-board px-7 py-3 text-lg font-semibold text-board hover:bg-grid disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
              >
                복사
              </button>
              {/* 복사하지 않은 초안을 잃지 않도록 복사한 뒤에만 보여 준다. */}
              {copyResult === "copied" && (
                <button
                  type="button"
                  onClick={handleNextStudent}
                  className="w-full rounded-lg bg-board px-7 py-3 text-lg font-semibold text-white hover:bg-board-dark sm:w-auto"
                >
                  다음 학생
                </button>
              )}
              <p role="status" className="font-semibold">
                {copyResult === "copied" &&
                  "복사했습니다. [학생]을 이름으로 바꾸세요."}
                {copyResult === "failed" &&
                  "복사하지 못했습니다. 초안을 직접 선택해 복사하세요."}
              </p>
            </div>
          </>
        )}
      </section>

      <dialog
        ref={confirmDialog}
        aria-labelledby="confirm-title"
        className="m-auto w-[min(26rem,calc(100%-2.5rem))] rounded-lg bg-white p-6 text-ink backdrop:bg-ink/50"
      >
        <h2 id="confirm-title" className="text-xl font-semibold">
          고친 내용이 사라집니다
        </h2>
        <p className="mt-2">새 초안을 만들면 지금 고친 글로 돌아갈 수 없습니다.</p>
        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={() => confirmDialog.current?.close()}
            className="rounded-lg px-5 py-2.5 font-semibold text-board hover:bg-grid"
          >
            취소
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            className="rounded-lg bg-board px-5 py-2.5 font-semibold text-white hover:bg-board-dark"
          >
            새로 만들기
          </button>
        </div>
      </dialog>
    </>
  );
}
