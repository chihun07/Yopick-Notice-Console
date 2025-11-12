"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import type { NoticeSelect } from "@/models/notice";
import { updateNoticeAction } from "@/app/update/[noticeId]/_action";

type NoticeUpdateFormProps = {
  notice: NoticeSelect;
};

export default function NoticeUpdateForm({ notice }: NoticeUpdateFormProps) {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);

    setSubmitting(true);
    setError(null);
    try {
      const result = await updateNoticeAction(notice.id, formData);
      if (result.ok) {
        router.replace(`/${notice.id}`);
        return;
      }
      setError("공지 수정에 실패했습니다.");
    } catch (err) {
      console.error(err);
      setError("공지 수정 중 오류가 발생했습니다.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="notice-form">
      <div className="notice-form__field">
        <label>제목</label>
        <input name="title" defaultValue={notice.title} required />
      </div>
      <div className="notice-form__field">
        <label>내용</label>
        <textarea
          name="content"
          defaultValue={notice.content ?? ""}
          rows={6}
          required
        />
      </div>
      <div className="notice-form__field">
        <label>작성자</label>
        <input name="author" defaultValue={notice.author} required />
      </div>

      <div className="notice-form__field">
        <label>고정 레벨</label>
        <input name="pinLevel" type="number" defaultValue={notice.pinLevel} />
      </div>

      <div className="notice-form__field notice-form__field--inline">
        <input
          id="isPosted"
          name="isPosted"
          type="checkbox"
          defaultChecked={notice.isPosted}
        />
        <label htmlFor="isPosted">게시 여부</label>
      </div>

      <div className="notice-form__field">
        <label htmlFor="postedAt">개시일</label>
        <input
          id="postedAt"
          name="postedAt"
          type="date"
          defaultValue={formatDateInput(notice.postedAt)}
        />
      </div>

      <div className="actions">
        <button type="submit" disabled={submitting} className="primary">
          {submitting ? "저장 중…" : "저장"}
        </button>
        <button type="button" onClick={() => router.back()}>
          취소
        </button>
      </div>
      {error && <p className="error">{error}</p>}
    </form>
  );
}

function formatDateInput(value?: string | null) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60 * 1000);
  return local.toISOString().slice(0, 10);
}
