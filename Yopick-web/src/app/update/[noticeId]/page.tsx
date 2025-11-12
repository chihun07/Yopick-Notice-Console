import NoticeUpdateForm from "@/components/notice/NoticeUpdateForm";
import { getNoticeSelectViewModel } from "@/view-models/notice/noticeSelectViewModel";

type NoticeUpdatePageProps = {
  params: Promise<{
    noticeId: string;
  }>;
};

export default async function NoticeUpdatePage({
  params,
}: NoticeUpdatePageProps) {
  const { noticeId } = await params;
  const { notice } = await getNoticeSelectViewModel(noticeId);

  return (
    <section>
      <NoticeUpdateForm notice={notice} />
    </section>
  );
}
