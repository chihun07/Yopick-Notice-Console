import type { NoticeUpdate } from "@/models/notice";
import { fetchNoticeUpdate } from "@/services/notice/noticeService";

export async function updateNotice(notice: NoticeUpdate) {
  return fetchNoticeUpdate(notice);
}
