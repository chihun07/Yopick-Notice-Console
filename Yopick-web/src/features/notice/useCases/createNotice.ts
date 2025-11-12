import type { NoticeDraft } from "@/models/notice";
import { fetchNoticeCreate } from "@/services/notice/noticeService";

export async function createNotice(draft: NoticeDraft) {
  return fetchNoticeCreate(draft); 
}
