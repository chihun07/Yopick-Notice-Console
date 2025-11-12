"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { deleteNoticeAction } from "@/app/delete/_action";

type Props = {
  noticeId: number;
  className?: string;
};


export default function NoticeDeleteButton({ noticeId, className }: Props) {
  const router = useRouter();
  const [isPending, setIsPending] = useState(false);

  const handleDelete = async () => {
    if (isPending) return;
    if (!confirm("정말 삭제하시겠습니까?")) return;

    setIsPending(true);
    try {
      const result = await deleteNoticeAction(noticeId);
      if (result.ok) {
        router.refresh();
      }
    } finally {
      setIsPending(false);
      router.push("/delete")
    }
  };
  

  const classes = ["notice-view__toolbar-button"];
  if (className) classes.push(className);

  return (
    <button
      type="button"
      className={classes.join(" ")}
      onClick={handleDelete}
      disabled={isPending}
      aria-label="공지 삭제"
    >
      ✖
    </button>
  );
}
