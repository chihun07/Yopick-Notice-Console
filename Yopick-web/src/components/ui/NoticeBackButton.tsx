"use client";

import { useRouter, useSearchParams } from "next/navigation";
import type { ReadonlyURLSearchParams } from "next/navigation";
import {
  DEFAULT_PAGE,
  DEFAULT_PAGE_SIZE,
  type NoticePageFilters,
} from "@/view-models/notice/noticeListViewModel";
import { buildNoticeListHref } from "@/utils/noticePagination";

type Props = {
  className?: string;
};

export default function NoticeBackButton({ className }: Props) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const handleClick = () => {
    const page = parseNumber(searchParams.get("page"), DEFAULT_PAGE, 0);
    const size = parseNumber(searchParams.get("size"), DEFAULT_PAGE_SIZE, 1);
    const filters = extractFilters(searchParams);

    const href = buildNoticeListHref({
      page,
      size,
      filters,
    });
    router.push(href);
  };

  const classes = ["notice-view__toolbar-button"];
  if (className) classes.push(className);

  return (
    <button
      type="button"
      onClick={handleClick}
      className={classes.join(" ")}
      aria-label="목록으로"
    >
      <img
        src="/icons/chevron-left.svg"
        alt=""
        width={24}
        height={24}
        aria-hidden="true"
      />
    </button>
  );
}

function extractFilters(
  params: ReadonlyURLSearchParams,
): NoticePageFilters {
  return {
    startDate: sanitizeParam(params.get("startDate")),
    endDate: sanitizeParam(params.get("endDate")),
    searchType: sanitizeParam(params.get("searchType")),
    searchText: sanitizeParam(params.get("searchText")),
  };
}

function sanitizeParam(value: string | null | undefined) {
  if (!value) return undefined;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

function parseNumber(
  value: string | null,
  fallback: number,
  minimum: number,
) {
  if (!value) return fallback;
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return fallback;
  return Math.max(parsed, minimum);
}
