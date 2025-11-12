import Link from "next/link";

export default function NotFoundPage() {
  return (
    <main className="main-area not-found">
      <section className="card card--center">
        <header className="card__header">
          <p className="card__eyebrow">404</p>
          <h1 className="card__title">페이지를 찾을 수 없어요</h1>
        </header>
        <div className="card__body card__body--center">
          <p className="card__lead">
            요청하신 주소가 맞는지 다시 확인해 주세요.
            <br />
            다른 경로에서 이동했거나, 삭제된 페이지일 수도 있습니다.
          </p>
          <div className="card__actions">
            <Link href="/" className="button primary">
              공지 목록으로 돌아가기
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
