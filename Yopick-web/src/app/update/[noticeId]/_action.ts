import { updateNotice } from "@/features/notice/useCases/updateNotice";

export async function updateNoticeAction(
  noticeId: number,
  formData: FormData,
) {
  const updatedData = {
    id: noticeId,
    title: formData.get("title")?.toString() ?? "",
    content: formData.get("content")?.toString() ?? "",
    author: formData.get("author")?.toString() ?? "",
    pinLevel: Number(formData.get("pinLevel") ?? 0),
    isPosted: formData.get("isPosted") === "on",
    postedAt: formData.get("postedAt")?.toString() ?? undefined,
  };

  await updateNotice(updatedData);
  return { ok: true };
}