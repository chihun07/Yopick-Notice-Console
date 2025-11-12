"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createNoticeAction } from "@/app/create/_action";

export default function NoticeCreateForm() {
  const router = useRouter();
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (formData: FormData) => {
    setIsPending(true);
    try {
      const result = await createNoticeAction(formData);
      if (result.ok) {
        router.push(`/${result.noticeId}`);
        return;
      }
      setError("공지 등록에 실패했습니다.");
    } catch (cause) {
      setError("공지 등록에 실패했습니다.");
      console.error("Failed to create notice", cause);
    } finally {
      setIsPending(false);
    }
  };

  return (
    <form action={handleSubmit} className="notice-form">
      <div className="notice-form__field">
        <label>제목</label>
        <input name="title" required />
      </div>
      <div className="notice-form__field">
        <label>내용</label>
        <textarea name="content" rows={6} required />
      </div>
      <div className="notice-form__field">
        <label>작성자</label>
        <input name="author" required />
      </div>
      <div className="notice-form__field">
        <label>고정 레벨</label>
        <input name="pinLevel" type="number" defaultValue={0} />
      </div>
      <div className="notice-form__field notice-form__field--inline">
        <input id="isPosted" name="isPosted" type="checkbox" defaultChecked />
        <label htmlFor="isPosted">게시 여부</label>
      </div>
      <div className="notice-form__field">
        <label htmlFor="postedAt">개시일</label>
        <input
          id="postedAt"
          name="postedAt"
          type="date"
          defaultValue=""
        />
      </div>
      <div className="actions">
        <button type="submit" disabled={isPending} className="primary">
          {isPending ? "저장 중…" : "저장"}
        </button>
        <Link href="/" className="button">
          취소
        </Link>
      </div>
      {error && <p className="error">{error}</p>}
    </form>
  );
}
