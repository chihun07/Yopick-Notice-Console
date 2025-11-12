import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "YOPICK",
  description: "YOPICK Notice Board",
};

type NoticeLayoutProps = {
  children: React.ReactNode;
};

export default function NoticeLayout({ children }: NoticeLayoutProps) {
  return (
    <section className="notice-view">
      <header className="notice-view__toolbar">
        <h1 className="notice-view__toolbar-title">공지 작성</h1>
      </header>
      <div className="notice-view__body">{children}</div>
    </section>
  );
}
