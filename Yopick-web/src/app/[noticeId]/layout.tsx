import NoticeBackButton from "@/components/ui/NoticeBackButton";
import NoticeDeleteButton from "@/components/ui/NoticeDeleteButton";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "YOPICK",
  description: "YOPICK Notice Board",
};

type NoticeLayoutProps = {
  children: React.ReactNode;
  params: Promise<{
    noticeId: string;
  }>;
};

export default async function NoticeLayout({ children, params }: NoticeLayoutProps) {
  const { noticeId } = await params;
  const noticeIdNumber = Number(noticeId);
  

  return (
    <section className="notice-view">
      <header className="notice-view__toolbar">
        <NoticeBackButton />
        <h1 className="notice-view__toolbar-title">공지사항</h1>

        <div className="notice-view__toolbar-actions">
          {Number.isFinite(noticeIdNumber) && (
            <><Link
              href={`/update/${noticeIdNumber}`}
              className="notice-view__toolbar-button notice-view__toolbar-edit"
              aria-label="공지 수정"
            >
              ✎
            </Link>
            <NoticeDeleteButton
            noticeId={noticeIdNumber}
            className="notice-view__toolbar-delete" /></>
          )}
        </div>
      </header>
      <div className="notice-view__body">{children}</div>
    </section>
  );
}
