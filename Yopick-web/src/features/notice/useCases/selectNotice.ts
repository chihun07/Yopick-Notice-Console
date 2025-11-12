import { fetchNoticeSelect } from "@/services/notice/noticeService";
import type { NoticeSelect } from "@/models/notice";

export async function selectNotice(noticeId: number): Promise<NoticeSelect> {
  return fetchNoticeSelect(noticeId);
}
