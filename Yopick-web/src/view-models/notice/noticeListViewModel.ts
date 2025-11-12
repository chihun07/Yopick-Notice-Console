import type { NoticeSummary } from "@/models/notice";
import {
  DEFAULT_PAGE,
  DEFAULT_PAGE_SIZE,
  getNoticeList,
  type NoticeListFilters,
} from "@/features/notice/useCases/getNoticeList";
import {
  buildNoticeDetailHref,
  buildNoticePagination,
  type NoticePaginationLinks,
} from "@/utils/noticePagination";
import { getNoticeTimestamp, isNoticeNew } from "@/utils/notice";

export { DEFAULT_PAGE, DEFAULT_PAGE_SIZE };

export type NoticePageFilters = NoticeListFilters;

export type NoticeListItemViewModel = {
  id: number;
  title: string;
  author: string;
  detailHref: string;
  timestamp: string | null;
  displayDate: string;
  isNew: boolean;
};

export type NoticeFilterBadgeViewModel = {
  label: string;
  value: string;
};

export type NoticePaginationViewModel = NoticePaginationLinks;

export type NoticePageViewModel = {
  notices: NoticeListItemViewModel[];
  page: number;
  size: number;
  total: number;
  totalPages: number;
  hasMore: boolean;
  filters: NoticePageFilters;
  filterBadges: NoticeFilterBadgeViewModel[];
  pagination: NoticePaginationViewModel;
};

export async function getNoticeListViewModel(
  page = DEFAULT_PAGE,
  size = DEFAULT_PAGE_SIZE,
  filters: NoticePageFilters = {},
): Promise<NoticePageViewModel> {
  const result = await getNoticeList(page, size, filters);
  const now = Date.now();

  return {
    notices: buildNoticeItems(result.notices, result.page, result.size, result.filters, now),
    page: result.page,
    size: result.size,
    total: result.total,
    totalPages: result.totalPages,
    hasMore: result.hasMore,
    filters: result.filters,
    filterBadges: buildFilterBadges(result.filters),
    pagination: buildNoticePagination({
      page: result.page,
      size: result.size,
      totalPages: result.totalPages,
      filters: result.filters,
    }),
  };
}

function buildNoticeItems(
  notices: NoticeSummary[],
  page: number,
  size: number,
  filters: NoticePageFilters,
  now: number,
): NoticeListItemViewModel[] {
  return notices.map((notice) => {
    const timestamp = getNoticeTimestamp(notice);
    return {
      id: notice.id,
      title: notice.title,
      author: notice.author,
      detailHref: buildNoticeDetailHref({
        noticeId: notice.id,
        page,
        size,
        filters,
      }),
      timestamp,
      displayDate: formatTimestamp(timestamp),
      isNew: isNoticeNew(notice, now),
    };
  });
}

function buildFilterBadges(
  filters: NoticePageFilters,
): NoticeFilterBadgeViewModel[] {
  const entries: NoticeFilterBadgeViewModel[] = [];

  if (filters.startDate) {
    entries.push({ label: "시작일", value: filters.startDate });
  }
  if (filters.endDate) {
    entries.push({ label: "종료일", value: filters.endDate });
  }
  if (filters.searchType) {
    entries.push({
      label: "검색 구분",
      value: mapSearchTypeLabel(filters.searchType),
    });
  }
  if (filters.searchText) {
    entries.push({ label: "검색어", value: filters.searchText });
  }

  return entries;
}

function mapSearchTypeLabel(value: string) {
  switch (value) {
    case "1":
    case "title":
      return "제목";
    case "2":
    case "content":
      return "내용";
    case "3":
    case "titleContent":
    case "title+content":
      return "제목+내용";
    default:
      return value;
  }
}

function formatTimestamp(value?: string | null) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value ?? "";
  const pad = (num: number) => String(num).padStart(2, "0");
  return `${date.getFullYear()}.${pad(date.getMonth() + 1)}.${pad(
    date.getDate(),
  )} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}
