import Link from "next/link";
import type { NoticePaginationViewModel } from "@/view-models/notice/noticeListViewModel";

type NoticePaginationProps = {
  currentPage: number;
  totalPages: number;
  pagination: NoticePaginationViewModel;
};

export default function NoticePagination({
  currentPage,
  totalPages,
  pagination,
}: NoticePaginationProps) {
  if (totalPages <= 0) return null;

  const { pages, hasPrev, hasNext, firstHref, prevHref, nextHref, lastHref } = pagination;

  return (
    <nav className="pagination" aria-label="페이지 이동">
      {firstHref && (
        <Link href={firstHref} className="icon-btn" aria-label="처음으로">
          &#171;
        </Link>
      )}

      <Link
        href={hasPrev ? prevHref : "#"}
        className="icon-btn"
        aria-label="이전 페이지"
        aria-disabled={!hasPrev}
        tabIndex={hasPrev ? undefined : -1}
      >
        &#8249;
      </Link>

      <ol>
        {pages.map(({ number, href }) => (
          <li key={number}>
            <Link
              href={href}
              className={`pill${number === currentPage + 1 ? " pill--current" : ""}`}
              aria-current={number === currentPage + 1 ? "page" : undefined}
            >
              {number}
            </Link>
          </li>
        ))}
      </ol>

      <Link
        href={hasNext ? nextHref : "#"}
        className="icon-btn"
        aria-label="다음 페이지"
        aria-disabled={!hasNext}
        tabIndex={hasNext ? undefined : -1}
      >
        &#8250;
      </Link>

      {lastHref && (
        <Link href={lastHref} className="icon-btn" aria-label="마지막으로">
          &#187;
        </Link>
      )}
    </nav>
  );
}
