"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  DEFAULT_PAGE,
  type NoticePageFilters,
} from "@/view-models/notice/noticeListViewModel";
import { buildNoticeListHref } from "@/utils/noticePagination";

type NoticeFilterFormProps = {
  filters: NoticePageFilters;
  size: number;
};

export default function NoticeFilterForm({
  filters,
  size,
}: NoticeFilterFormProps) {
  const router = useRouter();
  const [isPending, setIsPending] = useState(false);
  const [formState, setFormState] = useState(() => createFormState(filters));

  const handleChange =
    (name: keyof typeof formState) =>
    (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      const { value } = event.target;
      setFormState((prev) => ({
        ...prev,
        [name]: value,
      }));
    };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isPending) return;

    const nextFilters = buildFilters(formState);
    setIsPending(true);
    try {
      const href = buildNoticeListHref({
        page: DEFAULT_PAGE,
        size,
        filters: nextFilters,
      });
      router.push(href);
      router.refresh();
    } finally {
      setIsPending(false);
    }
  };

  const handleReset = async () => {
    if (isPending) return;

    setFormState(createFormState({}));
    setIsPending(true);
    try {
      const href = buildNoticeListHref({
        page: DEFAULT_PAGE,
        size,
        filters: {},
      });
      router.push(href);
      router.refresh();
    } finally {
      setIsPending(false);
    }
  };

  return (
    <form className="notice-filter-form" onSubmit={handleSubmit}>
      <div className="notice-filter-form__fields">
        <div className="notice-filter-form__field">
          <label htmlFor="filter-startDate">시작일</label>
          <input
            id="filter-startDate"
            name="startDate"
            type="date"
            value={formState.startDate}
            onChange={handleChange("startDate")}
          />
        </div>
        <div className="notice-filter-form__field">
          <label htmlFor="filter-endDate">종료일</label>
          <input
            id="filter-endDate"
            name="endDate"
            type="date"
            value={formState.endDate}
            onChange={handleChange("endDate")}
          />
        </div>
        <div className="notice-filter-form__field">
          <label htmlFor="filter-searchType">검색 구분</label>
          <select
            id="filter-searchType"
            name="searchType"
            className="search-type"
            value={formState.searchType}
            onChange={handleChange("searchType")}
          >
            <option value="">전체</option>
            <option value="1">제목</option>
            <option value="2">내용</option>
            <option value="3">제목+내용</option>
          </select>
        </div>
        <div className="notice-filter-form__field notice-filter-form__field--grow">
          <label htmlFor="filter-searchText">검색어</label>
          <input
            id="filter-searchText"
            name="searchText"
            type="text"
            placeholder="검색어 입력"
            value={formState.searchText}
            onChange={handleChange("searchText")}
          />
        </div>
      </div>

      <div className="notice-filter-form__actions">
        <button
          type="submit"
          className="notice-filter-form__submit"
          disabled={isPending}
        >
          적용
        </button>
        <button
          type="button"
          className="notice-filter-form__reset"
          onClick={handleReset}
          disabled={isPending}
        >
          초기화
        </button>
      </div>
    </form>
  );
}

function mapSearchTypeToFormValue(value?: string | null) {
  switch (value) {
    case "1":
    case "title":
      return "1";
    case "2":
    case "content":
      return "2";
    case "3":
    case "author":
    case "titleContent":
    case "title+content":
      return "3";
    default:
      return "";
  }
}

function mapFormValueToSearchType(value: string) {
  switch (value) {
    case "1":
      return "1";
    case "2":
      return "2";
    case "3":
      return "3";
    default:
      return undefined;
  }
}

function createFormState(filters: NoticePageFilters) {
  return {
    startDate: filters.startDate ?? "",
    endDate: filters.endDate ?? "",
    searchType: mapSearchTypeToFormValue(filters.searchType),
    searchText: filters.searchText ?? "",
  };
}

function buildFilters(formState: ReturnType<typeof createFormState>): NoticePageFilters {
  const trim = (value: string) => value.trim();

  const searchType = mapFormValueToSearchType(formState.searchType);
  const startDate = trim(formState.startDate);
  const endDate = trim(formState.endDate);
  const searchText = trim(formState.searchText);

  return {
    startDate: startDate.length > 0 ? startDate : undefined,
    endDate: endDate.length > 0 ? endDate : undefined,
    searchType: searchType && searchType.length > 0 ? searchType : undefined,
    searchText: searchText.length > 0 ? searchText : undefined,
  };
}
