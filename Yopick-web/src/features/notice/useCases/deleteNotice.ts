import { fetchNoticeDelete } from "@/services/notice/noticeService";

export async function deleteNotice(noticeId: number) {
  await fetchNoticeDelete(noticeId);
}