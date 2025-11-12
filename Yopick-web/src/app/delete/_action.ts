import { deleteNotice } from "@/features/notice/useCases/deleteNotice";

export async function deleteNoticeAction(noticeId: number) {
  await deleteNotice(noticeId);
  return { ok: true };
}