import Link from "next/link";
import type {
  NoticeFilterBadgeViewModel,
  NoticeListItemViewModel,
  NoticePaginationViewModel,
  NoticePageFilters,
} from "@/view-models/notice/noticeListViewModel";
import NoticeFilterForm from "./NoticeFilterForm";
import NoticePagination from "../ui/NoticePagination";

type NoticeListViewProps = {
  notices: NoticeListItemViewModel[];
  page: number;
  size: number;
  totalPages: number;
  pagination: NoticePaginationViewModel;
  filters: NoticePageFilters;
  filterBadges: NoticeFilterBadgeViewModel[];
};

export default function NoticeListView({
  notices,
  page,
  size,
  totalPages,
  pagination,
  filters,
  filterBadges,
}: NoticeListViewProps) {
  const hasActiveFilters = filterBadges.length > 0;
  const filtersKey = [
    filters.startDate ?? "",
    filters.endDate ?? "",
    filters.searchType ?? "",
    filters.searchText ?? "",
  ].join("|");

  return (
    <section className="section-notice">
      <div className="card" role="region" aria-labelledby="notice-title">
        <header className="card__header">
          <h2 id="notice-title" className="card__title">
            공지사항
          </h2>
          {hasActiveFilters && (
            <div className="notice-filters" aria-live="polite">
              <span className="notice-filters__label">적용된 필터</span>
              <ul className="notice-filters__list">
                {filterBadges.map(({ label, value }) => (
                  <li key={`${label}-${value}`} className="notice-filters__pill">
                    <span className="notice-filters__pill-label">{label}</span>
                    <span className="notice-filters__pill-value">{value}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <div className="notice-toolbar">
            <Link href="/create" className="notice-get">
              공지사항 등록
            </Link>
          </div>
        </header>

        <NoticeFilterForm key={filtersKey} filters={filters} size={size} />

        <div className="soft-panel">
          {notices.length === 0 ? (
            <p className="empty-text">등록된 공지사항이 없습니다.</p>
          ) : (
            <ul className="notice-list" role="list">
              {notices.map((notice) => (
                <li key={notice.id}>
                  <div className="notice-row">
                    <Link
                      className="notice-item"
                      href={notice.detailHref}
                    >
                      <div className="notice-main">
                        <div className="title-row">
                          <span className="notice-title">{notice.title}</span>
                          {notice.isNew && (
                            <span className="pill pill--new" aria-label="새 글">
                              NEW
                            </span>
                          )}
                        </div>
                        <time
                          dateTime={notice.timestamp ?? undefined}
                          className="notice-date"
                        >
                          {notice.displayDate}
                        </time>
                      </div>
                      <span className="notice-right" aria-hidden="true">
                        <img
                          src="/icons/chevron-right.svg"
                          alt=""
                          width={24}
                          height={24}
                          aria-hidden="true"
                        />
                      </span>
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
          )}

          <NoticePagination
            currentPage={page}
            totalPages={totalPages}
            pagination={pagination}
          />
        </div>
      </div>
    </section>
  );
}
