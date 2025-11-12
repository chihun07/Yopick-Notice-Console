"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  DEFAULT_PAGE,
  DEFAULT_PAGE_SIZE,
  type NoticePageFilters,
} from "@/view-models/notice/noticeListViewModel";
import { buildNoticeListHref } from "@/utils/noticePagination";
import { Fallback } from "next/dist/client/components/segment-cache-impl/cache-map";

type NoticeFilterBarProps = {
  filters: NoticePageFilters;
};

const SEARCH_TYPES = [
  { value: "", label: "전체" },
  { value: "1", label: "제목" },
  { value: "2", label: "내용" },
  { value: "3", label: "작성자" },
];

export default function NoticeFilterBar({ filters }: NoticeFilterBarProps) {
  const router = useRouter();
  const [isPending, setIsPending] = useState(false);
  const [formState, setFormState] = useState(() => createFormState(filters));

  const handleChange =
    (name: keyof typeof formState) =>
    (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      setFormState((prev) => ({
        ...prev,
        [name]: event.target.value,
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
        size: DEFAULT_PAGE_SIZE,
        filters: nextFilters,
      });
      await router.push(href);     
      await router.refresh();      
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
        size: DEFAULT_PAGE_SIZE,
        filters: {},
      });
      await router.push(href);
      await router.refresh();
    } finally {
      setIsPending(false);
    }
  };

  return (
    <form className="notice-filter-bar" onSubmit={handleSubmit}>
      <div className="notice-filter-bar__group">
        <label htmlFor="startDate">시작일</label>
        <input
          id="startDate"
          type="date"
          value={formState.startDate}
          onChange={handleChange("startDate")}
        />
      </div>

      <div className="notice-filter-bar__group">
        <label htmlFor="endDate">종료일</label>
        <input
          id="endDate"
          type="date"
          value={formState.endDate}
          onChange={handleChange("endDate")}
        />
      </div>

      <div className="notice-filter-bar__group">
        <label htmlFor="searchType">분류</label>
        <select
          id="searchType"
          value={formState.searchType}
          onChange={handleChange("searchType")}
        >
          {SEARCH_TYPES.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </select>
      </div>

      <div className="notice-filter-bar__group notice-filter-bar__group--grow">
        <label htmlFor="searchText">검색어</label>
        <input
          id="searchText"
          type="text"
          placeholder="검색어 입력"
          value={formState.searchText}
          onChange={handleChange("searchText")}
        />
      </div>

      <div className="notice-filter-bar__actions">
        <button type="submit" disabled={isPending}>
          적용
        </button>
        <button type="button" onClick={handleReset} disabled={isPending}>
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
