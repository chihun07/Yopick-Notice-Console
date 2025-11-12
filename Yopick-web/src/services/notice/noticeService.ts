import type { Notice, NoticeDraft, NoticePageResult, NoticeUpdate } from "@/models/notice";
import type { PagingSearch } from "@/models/paging";
import { request } from "@/services/httpClient";

export async function fetchNoticeAll(): Promise<Notice[]> {
  return request<Notice[]>("GET","/api/Notices");
}

export async function fetchNoticePage(
  queryString?: string,
): Promise<NoticePageResult> {
  const searchParams = queryString ? new URLSearchParams(queryString) : undefined;
  const response = await request<PagingSearch<Notice[]> | Notice[]>(
    "GET",
    "/api/Notices/page",
    { searchParams },
  );

  if (Array.isArray(response)) {
    return {
      data: response,
      meta: {
        total: response.length,
      },
    };
  }

  return {
    data: Array.isArray(response.data) ? response.data : [],
    meta: {
      page: response.no,
      size: response.size,
      total: response.total,
      hasMore: response.hasMore,
      startDate: response.startDate,
      endDate: response.endDate,
      searchType: response.searchType,
      searchText: response.searchText,
    },
  };
}

export async function fetchNoticeSelect(id: number): Promise<Notice> {
  return request<Notice>("GET",`/api/Notices/${id}`);
}

export async function fetchNoticeCreate(draft: NoticeDraft): Promise<number> {
  return request<number>("POST", "/api/Notices", { body: draft });
}

export async function fetchNoticeUpdate(notice: NoticeUpdate): Promise<Notice> {
  return request<Notice>("PUT", `/api/Notices/${notice.id}`, { body: notice });
}

export async function fetchNoticeDelete(id: number): Promise<void> {
  await request<void>("DELETE", `/api/Notices/${id}`);
}
