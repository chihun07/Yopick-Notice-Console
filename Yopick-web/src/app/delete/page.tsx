import Link from "next/link";

export default function NoticedeletePage() {
  return (
    <main className="main-area not-found">
      <section className="card card--center">
        <header className="card__header">
          <h1 className="card__title">삭제 완료</h1>
        </header>
          <div className="card__actions">
            <Link href="/" className="button primary">
              공지 목록으로 돌아가기
            </Link>
          </div>
      </section>
    </main>
  );
}