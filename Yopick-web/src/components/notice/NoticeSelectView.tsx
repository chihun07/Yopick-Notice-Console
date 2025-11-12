import type { NoticeSelect } from "@/models/notice";

type NoticeDetailViewProps = {
  notice: NoticeSelect;
};

export default function NoticeSelectView({ notice }: NoticeDetailViewProps) {
  const postedLabel = formatDate(notice.postedAt ?? notice.createdAt);

  return (
    <article className="notice-view__article">
      <header className="notice-view__header">
        <h2 className="notice-view__title">{notice.title}</h2>
        <p className="notice-view__timestamp">{postedLabel}</p>
      </header>
      <section className="notice-view__content">
        {notice.content ? (
          <p className="notice-view__paragraph">{notice.content}</p>
        ) : (
          <p className="notice-view__empty">등록된 내용이 없습니다.</p>
        )}
      </section>
    </article>
  );
}

function formatDate(value?: string | null) {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value ?? "-";
  const pad = (num: number) => String(num).padStart(2, "0");
  return `${date.getFullYear()}.${pad(date.getMonth() + 1)}.${pad(
    date.getDate(),
  )} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}
