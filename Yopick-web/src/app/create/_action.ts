import { createNotice } from "@/features/notice/useCases/createNotice";

export async function createNoticeAction(formData: FormData) {
  const draft = {
    title: formData.get("title")?.toString() ?? "",
    content: formData.get("content")?.toString() ?? "",
    author: formData.get("author")?.toString() ?? "",
    pinLevel: Number(formData.get("pinLevel") ?? 0),
    isPosted: formData.get("isPosted") === "on",
  };

  const noticeId = await createNotice(draft);
  return { ok: true, noticeId };
}