import MessageWriter from "./message-writer";

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-2xl px-5 py-10 sm:py-16">
      <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
        학부모 상담 문자 작성기
      </h1>
      <p className="mt-2 text-ink-soft">
        수업 메모를 짧게 적으면 학부모께 보낼 문자 초안을 써 드립니다.
      </p>
      <MessageWriter />
    </main>
  );
}
