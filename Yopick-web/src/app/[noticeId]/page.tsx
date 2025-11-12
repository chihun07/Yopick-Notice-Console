import NoticeSelectView from "@/components/notice/NoticeSelectView";
import { getNoticeSelectViewModel } from "@/view-models/notice/noticeSelectViewModel";

type NoticeDetailPageProps = {
  params: Promise<{
    noticeId: string;
  }>;
};

export default async function NoticeSelectPage({
  params,
}: NoticeDetailPageProps) {
  const { noticeId } = await params;
  const { notice } = await getNoticeSelectViewModel(noticeId);

  return <NoticeSelectView notice={notice} />;
}
