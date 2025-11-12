import type { Notice, NoticePageResult, NoticeSummary } from "@/models/notice";
import { fetchNoticePage } from "@/services/notice/noticeService";
import { orderNotices } from "@/utils/notice";

export const DEFAULT_PAGE = 0;
export const DEFAULT_PAGE_SIZE = 10;
const MAX_PAGE_FETCH = 100;

export type NoticeListFilters = {
  startDate?: string;
  endDate?: string;
  searchType?: string;
  searchText?: string;
};

export type NoticeListResult = {
  notices: NoticeSummary[];
  page: number;
  size: number;
  total: number;
  totalPages: number;
  hasMore: boolean;
  filters: NoticeListFilters;
};

type NoticePageMeta = NoticePageResult["meta"];

export async function getNoticeList(
  page = DEFAULT_PAGE,
  size = DEFAULT_PAGE_SIZE,
  filters: NoticeListFilters = {},
): Promise<NoticeListResult> {
  const normalizedPage = Math.max(page, 0);
  const normalizedSize = Math.max(size, 1);

  const collection = await collectNoticePages(normalizedSize, filters);
  const effectiveTotal = Math.max(collection.total, collection.notices.length);
  const resolvedSize = Math.max(collection.pageSize, 1);
  const now = Date.now();
  const orderedNotices = orderNotices(collection.notices, now);
  const computedTotalPages =
    resolvedSize > 0
      ? Math.ceil(effectiveTotal / resolvedSize)
      : orderedNotices.length > 0
        ? 1
        : 0;

  const resolvedPage =
    computedTotalPages > 0
      ? Math.min(normalizedPage, computedTotalPages - 1)
      : 0;

  const sliceStart = resolvedPage * resolvedSize;
  const currentPageNotices =
    resolvedSize > 0
      ? orderedNotices.slice(sliceStart, sliceStart + resolvedSize)
      : orderedNotices;

  const hasMore = resolvedPage + 1 < computedTotalPages;

  return {
    notices: currentPageNotices,
    page: resolvedPage,
    size: resolvedSize,
    total: effectiveTotal,
    totalPages: computedTotalPages,
    hasMore,
    filters: collection.filters,
  };
}

async function collectNoticePages(
  requestedSize: number,
  filters: NoticeListFilters,
) {
  const notices: NoticeSummary[] = [];
  let pageSize = Math.max(requestedSize, 1);
  let pageIndex = 0;
  let total: number | undefined;
  let baseMeta: NoticePageMeta | undefined;

  while (pageIndex < MAX_PAGE_FETCH) {
    const query = buildNoticePageQuery({
      page: pageIndex,
      size: pageSize,
      filters,
    });
    const { data, meta } = await fetchNoticePage(query);
    const summaries = data.map(toNoticeSummary);

    if (pageIndex === 0) {
      baseMeta = meta;
      pageSize = normalizeNumber(meta.size, pageSize) || pageSize;
      total = normalizeNumber(meta.total, summaries.length) ?? summaries.length;
    } else {
      if (typeof meta.size === "number" && !Number.isNaN(meta.size)) {
        pageSize = meta.size;
      }
      if (typeof meta.total === "number" && !Number.isNaN(meta.total)) {
        total = meta.total;
      } else if (total === undefined) {
        total = notices.length + summaries.length;
      }
    }

    notices.push(...summaries);

    const shouldContinue = shouldFetchNextPage({
      meta,
      pageSize,
      total,
      received: summaries.length,
      aggregated: notices.length,
      nextPage: pageIndex + 1,
    });

    pageIndex += 1;

    if (!shouldContinue) {
      break;
    }
  }

  const effectiveTotal = Math.max(total ?? 0, notices.length);
  const resolvedFilters: NoticeListFilters = {
    startDate: sanitizeDate(baseMeta?.startDate ?? filters.startDate),
    endDate: sanitizeDate(baseMeta?.endDate ?? filters.endDate),
    searchType: sanitizeText(baseMeta?.searchType ?? filters.searchType),
    searchText: sanitizeText(baseMeta?.searchText ?? filters.searchText),
  };

  return {
    notices,
    pageSize,
    total: effectiveTotal,
    filters: resolvedFilters,
  };
}

function shouldFetchNextPage({
  meta,
  pageSize,
  total,
  received,
  aggregated,
  nextPage,
}: {
  meta: NoticePageMeta;
  pageSize: number;
  total: number | undefined;
  received: number;
  aggregated: number;
  nextPage: number;
}) {
  if (pageSize <= 0) return false;
  if (received === 0) return false;

  if (typeof meta.hasMore === "boolean") {
    return meta.hasMore;
  }

  if (typeof total === "number" && !Number.isNaN(total)) {
    if (aggregated >= total) {
      return false;
    }
    const totalPages = pageSize > 0 ? Math.ceil(total / pageSize) : 0;
    return totalPages === 0 ? false : nextPage < totalPages;
  }

  return received >= pageSize;
}

function buildNoticePageQuery({
  page,
  size,
  filters,
}: {
  page: number;
  size: number;
  filters: NoticeListFilters;
}) {
  const params = new URLSearchParams();
  params.set("no", String(page));
  params.set("size", String(size));

  if (filters.startDate) params.set("startDate", filters.startDate);
  if (filters.endDate) params.set("endDate", filters.endDate);
  if (filters.searchType) params.set("searchType", filters.searchType);
  if (filters.searchText) params.set("searchText", filters.searchText);

  return params.toString();
}

function toNoticeSummary(notice: Notice): NoticeSummary {
  return {
    id: notice.id,
    title: notice.title,
    author: notice.author,
    pinLevel: notice.pinLevel,
    postedAt: notice.postedAt ?? null,
    createdAt: notice.createdAt,
    isModified: notice.isModified,
  };
}

function normalizeNumber(value: number | undefined, fallback: number) {
  if (typeof value === "number" && !Number.isNaN(value)) {
    return value;
  }
  return fallback;
}

function sanitizeDate(value?: string) {
  if (!value) return undefined;
  const trimmed = value.trim();
  if (
    trimmed === "" ||
    trimmed.startsWith("0001-01-01") ||
    trimmed.startsWith("1970-01-01")
  ) {
    return undefined;
  }
  return trimmed;
}

function sanitizeText(value?: string) {
  if (!value) return undefined;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}
