import { ApiError } from "@/services/httpClient";
import { notFound } from "next/navigation";
import { selectNotice } from "@/features/notice/useCases/selectNotice";

export async function getNoticeSelectViewModel(noticeId: string) {
  const numericId = Number(noticeId);
  if (!Number.isFinite(numericId) || numericId <= 0) {
    notFound();
  }

  try {
    const notice = await selectNotice(numericId);
    return { notice };
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      notFound();
    }
    throw error;
  }
}