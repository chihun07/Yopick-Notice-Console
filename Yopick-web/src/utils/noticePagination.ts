import {
  DEFAULT_PAGE,
  DEFAULT_PAGE_SIZE,
  type NoticeListFilters,
} from "@/features/notice/useCases/getNoticeList";

export type NoticePaginationLinks = {
  pages: Array<{
    number: number;
    href: string;
  }>;
  hasPrev: boolean;
  hasNext: boolean;
  firstHref?: string;
  prevHref: string;
  nextHref: string;
  lastHref?: string;
};

type BuildPaginationArgs = {
  page: number;
  size: number;
  totalPages: number;
  filters: NoticeListFilters;
  basePath?: string;
};

export function buildNoticePagination({
  page,
  size,
  totalPages,
  filters,
  basePath = "/",
}: BuildPaginationArgs): NoticePaginationLinks {
  const pageNumbers = buildPageNumbers(page, totalPages);
  const hasPrev = page > 4;
  const hasNext = page < totalPages - 4;

  const pages = pageNumbers.map((pageNumber) => ({
    number: pageNumber,
    href: buildNoticeListHref({
      page: pageNumber - 1,
      size,
      filters,
      basePath,
    }),
  }));

  const firstHref = hasPrev
    ? buildNoticeListHref({ page: 0, size, filters, basePath })
    : undefined;
  const prevHref = buildNoticeListHref({
    page: Math.max(page - 1, 0),
    size,
    filters,
    basePath,
  });
  const nextHref = buildNoticeListHref({
    page: Math.min(page + 1, Math.max(totalPages - 1, 0)),
    size,
    filters,
    basePath,
  });
  const lastHref = hasNext
    ? buildNoticeListHref({
        page: Math.max(totalPages - 1, 0),
        size,
        filters,
        basePath,
      })
    : undefined;

  return {
    pages,
    hasPrev,
    hasNext,
    firstHref,
    prevHref,
    nextHref,
    lastHref,
  };
}

type BuildHrefArgs = {
  page: number;
  size: number;
  filters: NoticeListFilters;
  basePath?: string;
};

export function buildNoticeListHref({
  page,
  size,
  filters,
  basePath = "/",
}: BuildHrefArgs) {
  const params = new URLSearchParams();

  if (page > DEFAULT_PAGE) {
    params.set("page", String(page));
  }

  if (size !== DEFAULT_PAGE_SIZE) {
    params.set("size", String(size));
  }

  if (filters.startDate) params.set("startDate", filters.startDate);
  if (filters.endDate) params.set("endDate", filters.endDate);
  if (filters.searchType) params.set("searchType", filters.searchType);
  if (filters.searchText) params.set("searchText", filters.searchText);

  const query = params.toString();
  if (query.length === 0) {
    return basePath;
  }

  return `${basePath}?${query}`;
}

export function buildPageNumbers(currentPage: number, totalPages: number) {
  if (totalPages <= 0) return [];
  const MAX = 10;
  const currentIndex = currentPage + 1;
  const half = Math.floor(MAX / 2);

  let start = currentIndex - half;
  let end = currentIndex + half - 1;

  if (start < 1) {
    start = 1;
    end = Math.min(MAX, totalPages);
  } else if (end > totalPages) {
    end = totalPages;
    start = Math.max(1, end - MAX + 1);
  }

  return Array.from({ length: end - start + 1 }, (_, idx) => start + idx);
}

type BuildDetailHrefArgs = {
  noticeId: number;
  page: number;
  size: number;
  filters: NoticeListFilters;
};

export function buildNoticeDetailHref({
  noticeId,
  page,
  size,
  filters,
}: BuildDetailHrefArgs) {
  return buildNoticeListHref({
    page,
    size,
    filters,
    basePath: `/${noticeId}`,
  });
}
