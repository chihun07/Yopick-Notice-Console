import NoticeListView from "@/components/notice/NoticeListView";
import {
  getNoticeListViewModel,
  type NoticePageFilters,
} from "@/view-models/notice/noticeListViewModel";

type NoticeListPageProps = {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

export const dynamic = "force-dynamic";

export default async function NoticeListPage({
  searchParams,
}: NoticeListPageProps) {
  const resolvedSearchParams = searchParams ? await searchParams : {};

  const pageParam = extractValue(resolvedSearchParams.page);
  const sizeParam = extractValue(resolvedSearchParams.size);

  const page = safeNumber(pageParam, 0);
  const size = Math.max(safeNumber(sizeParam, 10), 1);

  const filters: NoticePageFilters = {
    startDate: extractValue(resolvedSearchParams.startDate),
    endDate: extractValue(resolvedSearchParams.endDate),
    searchType: extractValue(resolvedSearchParams.searchType),
    searchText: extractValue(resolvedSearchParams.searchText),
  };

  const viewModel = await getNoticeListViewModel(page, size, filters);

  return (
    <main className="main-area">
      <NoticeListView
        notices={viewModel.notices}
        page={viewModel.page}
        size={viewModel.size}
        totalPages={viewModel.totalPages}
        pagination={viewModel.pagination}
        filters={viewModel.filters}
        filterBadges={viewModel.filterBadges}
      />
    </main>
  );
}

function extractValue(value: string | string[] | undefined) {
  if (Array.isArray(value)) return value[0];
  return value;
}

function safeNumber(value: string | undefined, fallback: number) {
  if (!value) return fallback;
  const parsed = Number(value);
  return Number.isNaN(parsed) ? fallback : parsed;
}
