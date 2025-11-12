import type { Metadata } from "next";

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

export default async function NoticeLayout({ children }: NoticeLayoutProps) {
  return (
    <section className="notice-view">
      <header className="notice-view__toolbar">
        <h1 className="notice-view__toolbar-title">공지 수정</h1>
      </header>
      <div className="notice-view__body">{children}</div>
    </section>
  );
}
